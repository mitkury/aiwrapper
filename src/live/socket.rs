//! Gemini/OpenAI socket protocols and their connection state.
mod duplex;
mod gpt_live;
mod setup;

use super::{CameraFrame, LiveEvent, LiveInputProfile, LiveSession, LiveToolResult};
use crate::{speech::PcmFrame, *};
use async_trait::async_trait;
use base64::{Engine, engine::general_purpose::STANDARD};
use futures_util::{Sink, SinkExt, StreamExt, stream::BoxStream};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use std::{
    collections::{BTreeMap, HashSet, VecDeque},
    pin::Pin,
    sync::Arc,
    time::Duration,
};
use tokio::sync::{Mutex, Notify};
use tokio_tungstenite::tungstenite::{Message as WsMessage, client::IntoClientRequest};

type JsonSink = Pin<Box<dyn Sink<Value, Error = Error> + Send>>;
pub struct LiveSocket {
    pub sender: JsonSink,
    pub receiver: BoxStream<'static, Result<Value>>,
}
#[async_trait]
pub trait LiveTransport: Send + Sync {
    async fn connect(&self, url: String, headers: BTreeMap<String, String>) -> Result<LiveSocket>;
}
pub struct WebSocketTransport;
#[async_trait]
impl LiveTransport for WebSocketTransport {
    async fn connect(&self, url: String, headers: BTreeMap<String, String>) -> Result<LiveSocket> {
        let mut request = url
            .into_client_request()
            .map_err(|_| Error::Invalid("invalid WebSocket URL".into()))?;
        for (name, value) in headers {
            request.headers_mut().insert(
                tokio_tungstenite::tungstenite::http::HeaderName::from_bytes(name.as_bytes())
                    .map_err(|_| Error::Invalid("invalid WebSocket header".into()))?,
                value
                    .parse()
                    .map_err(|_| Error::Invalid("invalid WebSocket header value".into()))?,
            );
        }
        // Do not include the URL in errors: some protocols put credentials in its query.
        let (socket, _) = tokio_tungstenite::connect_async(request)
            .await
            .map_err(|error| match error {
                tokio_tungstenite::tungstenite::Error::Http(response) => Error::Http {
                    status: response.status().as_u16(),
                    body: response
                        .status()
                        .canonical_reason()
                        .unwrap_or("WebSocket handshake failed")
                        .into(),
                },
                _ => Error::Protocol("WebSocket handshake failed".into()),
            })?;
        let (sender, receiver) = socket.split();
        let sender = sender
            .sink_map_err(|_| Error::Protocol("WebSocket send failed".into()))
            .with(|value: Value| {
                futures_util::future::ready(Ok::<_, Error>(WsMessage::Text(
                    value.to_string().into(),
                )))
            });
        let receiver = receiver.filter_map(|message| async move {
            match message {
                Ok(WsMessage::Text(text)) => Some(serde_json::from_str(&text).map_err(Error::from)),
                Ok(WsMessage::Binary(bytes)) => {
                    Some(serde_json::from_slice(&bytes).map_err(Error::from))
                }
                Ok(WsMessage::Close(frame)) => Some(Ok(json!({
                    "__closed": true,
                    "code": frame.as_ref().map(|f| u16::from(f.code)),
                    "reason": frame.map(|f| f.reason.to_string())
                }))),
                Ok(_) => None,
                Err(_) => Some(Err(Error::Protocol("WebSocket receive failed".into()))),
            }
        });
        Ok(LiveSocket {
            sender: Box::pin(sender),
            receiver: receiver.boxed(),
        })
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum LiveProvider {
    Google,
    Openai,
}
pub struct LiveConfig {
    pub on_usage: Option<UsageHandler>,
    pub provider: LiveProvider,
    pub model: String,
    pub api_key: String,
    pub voice: String,
    /// Full WebSocket endpoint, without a key or model query parameter.
    pub endpoint: String,
    pub instructions: String,
    pub tools: Vec<ToolDefinition>,
    /// Additional setup/session fields; provider-specific controls stay at the edge.
    pub settings: BTreeMap<String, Value>,
    pub headers: BTreeMap<String, String>,
    pub cancellation: CancellationToken,
    pub connect_timeout: Duration,
    /// Restore only state exported from the same Gemini resumption handle.
    pub resumption: Option<LiveResumption>,
    /// Use a Gemini short-lived auth token instead of an API key.
    pub ephemeral: bool,
}

#[derive(Clone, Copy, PartialEq)]
enum Protocol {
    Gemini,
    Duplex,
    Realtime,
    GptLive(gpt_live::Media),
}

impl Protocol {
    fn for_model(provider: LiveProvider, model: &str) -> Self {
        match provider {
            LiveProvider::Google if duplex::matches(model) => Self::Duplex,
            LiveProvider::Google => Self::Gemini,
            LiveProvider::Openai if gpt_live::matches(model) => Self::GptLive(gpt_live::Media::Pcm),
            LiveProvider::Openai => Self::Realtime,
        }
    }

    fn provider(self) -> LiveProvider {
        match self {
            Self::Gemini | Self::Duplex => LiveProvider::Google,
            Self::Realtime | Self::GptLive(_) => LiveProvider::Openai,
        }
    }

    fn is_gpt_live(self) -> bool {
        matches!(self, Self::GptLive(_))
    }
}

enum SocketStatus {
    Open(JsonSink),
    Closing,
    Closed,
    Finalized,
}

impl SocketStatus {
    // Only an open connection owns a writable sink. A cancelled or failed
    // write must never leave that sink available to another sender clone.
    fn take_sender(&mut self) -> Option<JsonSink> {
        match std::mem::replace(self, Self::Closed) {
            Self::Open(sender) => Some(sender),
            status => {
                *self = status;
                None
            }
        }
    }

    fn closed(&self) -> bool {
        matches!(self, Self::Closed | Self::Finalized)
    }
}

fn realtime_message(role: Role, content: Vec<Value>) -> Value {
    let mut message = json!({
        "type": "conversation.item.create",
        "item": {"type": "message", "role": role}
    });
    message["item"]["content"] = Value::Array(content);
    message
}

fn realtime_image(data: &str, mime: &str) -> Value {
    json!({"type": "input_image", "image_url": format!("data:{mime};base64,{data}")})
}

#[derive(Clone)]
pub(super) struct SocketSender {
    connection: Arc<LiveConnection>,
}
impl SocketSender {
    pub(super) async fn inherit_pending_calls(&self, previous: &Self) -> Result<bool> {
        let previous = previous.connection.state.lock().await;
        let resumed = match &self.connection.resumed_from {
            Some(handle) if previous.resume_handle.as_ref() == Some(handle) => true,
            Some(_) => {
                return Err(Error::Invalid(
                    "replacement resumption belongs to another session".into(),
                ));
            }
            None => false,
        };
        if resumed {
            self.connection
                .state
                .lock()
                .await
                .calls
                .extend(previous.calls.clone());
        }
        Ok(resumed)
    }
    pub fn input_profile(&self) -> LiveInputProfile {
        let protocol = self.connection.protocol;
        let sample_rate = match protocol {
            Protocol::Gemini | Protocol::Duplex => Some(16000),
            Protocol::Realtime | Protocol::GptLive(gpt_live::Media::Pcm) => Some(24000),
            Protocol::GptLive(gpt_live::Media::WebRtc) => None,
        };
        let continuous = matches!(protocol, Protocol::Duplex | Protocol::GptLive(_));
        LiveInputProfile {
            sample_rate,
            continuous_audio: continuous,
            text_input: !continuous,
            streaming_video: matches!(
                protocol,
                Protocol::Gemini | Protocol::Duplex | Protocol::GptLive(gpt_live::Media::WebRtc)
            ),
        }
    }
    async fn send(&self, value: Value) -> Result<()> {
        self.connection
            .state
            .lock()
            .await
            .send(value, &self.connection.cancellation)
            .await
    }
    pub async fn append_audio(&self, frame: &PcmFrame) -> Result<()> {
        let Some(rate) = self.input_profile().sample_rate else {
            return Err(Error::Unsupported("Use the WebRTC microphone track".into()));
        };
        frame.validate()?;
        if frame.sample_rate != rate {
            return Err(Error::Invalid(format!(
                "live input requires {rate} Hz mono PCM"
            )));
        }
        if frame.samples.is_empty() {
            return Ok(());
        }
        let data = STANDARD.encode(frame.bytes());
        self.send(match self.connection.protocol {
            Protocol::GptLive(_) => json!({"type":"session.input_audio.append","audio":data}),
            Protocol::Duplex => json!({"event_type":"input.audio.append","data":data}),
            Protocol::Gemini => {
                json!({"realtimeInput":{"audio":{"data":data,"mimeType":"audio/pcm;rate=16000"}}})
            }
            Protocol::Realtime => json!({"type":"input_audio_buffer.append","audio":data}),
        })
        .await
    }
    pub async fn end_audio(&self) -> Result<()> {
        if self.input_profile().continuous_audio {
            return Err(Error::Unsupported(
                "Duplex requires continuous audio. Send zero PCM while muted.".into(),
            ));
        }
        self.send(
            if self.connection.protocol.provider() == LiveProvider::Google {
                json!({"realtimeInput":{"audioStreamEnd":true}})
            } else {
                json!({"type":"input_audio_buffer.commit"})
            },
        )
        .await
    }
    pub async fn send_text(&self, text: &str, role: Role, turn_complete: bool) -> Result<()> {
        if self.input_profile().continuous_audio {
            return Err(Error::Unsupported("Duplex requires audio input".into()));
        }
        if role == Role::ToolResults {
            return Err(Error::Invalid(
                "send_text requires user or assistant role".into(),
            ));
        }
        if self.connection.protocol.provider() == LiveProvider::Google {
            let author = if role == Role::Assistant {
                "model"
            } else {
                "user"
            };
            self.send(json!({"clientContent": {
                "turns": [{"role": author, "parts": [{"text": text}]}],
                "turnComplete": turn_complete
            }}))
            .await
        } else {
            let kind = if role == Role::Assistant {
                "output_text"
            } else {
                "input_text"
            };
            let message = realtime_message(role, vec![json!({"type": kind, "text": text})]);
            let mut state = self.connection.state.lock().await;
            state.send(message, &self.connection.cancellation).await?;
            if turn_complete {
                state.interrupt(true, &self.connection.cancellation).await?;
                state.next_response = NextResponse::User;
                state
                    .continue_response(&self.connection.cancellation)
                    .await?;
                self.connection.changed.notify_one();
            }
            Ok(())
        }
    }
    /// User activity input; silent context uses send_text(..., false) instead.
    pub async fn send_realtime_text(&self, text: &str) -> Result<()> {
        if self.connection.protocol == Protocol::Gemini {
            self.send(json!({"realtimeInput":{"text":text}})).await
        } else {
            self.send_text(text, Role::User, true).await
        }
    }
    pub async fn resumption(&self) -> Option<LiveResumption> {
        let state = self.connection.state.lock().await;
        state.resume_handle.as_ref().map(|handle| LiveResumption {
            handle: handle.clone(),
            calls: state
                .calls
                .iter()
                .filter(|(_, call)| !matches!(call, ToolState::Sent))
                .map(|(id, call)| (id.clone(), call.clone()))
                .collect(),
        })
    }
    fn image_message(&self, data: &str, mime: &str) -> Result<Value> {
        match self.connection.protocol {
            Protocol::GptLive(_) => Err(Error::Unsupported(
                "GPT-Live video requires an H.264 WebRTC track".into(),
            )),
            Protocol::Duplex if mime != "image/jpeg" => {
                Err(Error::Unsupported("Duplex video requires JPEG".into()))
            }
            _ if !matches!(mime, "image/jpeg" | "image/png") => {
                Err(Error::Invalid("live image must be JPEG or PNG".into()))
            }
            Protocol::Duplex => {
                Ok(json!({"event_type":"input.video.append","data":data,"mime_type":mime}))
            }
            Protocol::Gemini => {
                Ok(json!({"realtimeInput":{"video":{"data":data,"mimeType":mime}}}))
            }
            Protocol::Realtime => Ok(realtime_message(
                Role::User,
                vec![realtime_image(data, mime)],
            )),
        }
    }
    pub async fn append_image(&self, data: &str, mime: &str) -> Result<()> {
        self.send(self.image_message(data, mime)?).await
    }
    pub async fn append_camera_frame(&self, frame: &CameraFrame) -> Result<()> {
        let message = self.image_message(&frame.image.data, &frame.image.mime_type)?;
        let mut state = self.connection.state.lock().await;
        state.send(message, &self.connection.cancellation).await?;
        // Keep only the latest consecutive update if the host polls slowly.
        if matches!(state.events.back(), Some(LiveEvent::ProviderState { state }) if state["kind"] == "frame-forwarded")
        {
            state.events.pop_back();
        }
        state.events.push_back(LiveEvent::ProviderState {
            state: json!({
                "kind":"frame-forwarded", "id":frame.id, "capturedAtMs":frame.captured_at_ms,
                "encodedBytes":frame.image.data.len()
            }),
        });
        self.connection.changed.notify_one();
        Ok(())
    }
    pub async fn send_tool_results(
        &self,
        results: &[LiveToolResult],
        is_error: bool,
    ) -> Result<()> {
        for result in results {
            if result.call_id.is_empty() || result.name.is_empty() {
                return Err(Error::Invalid(
                    "live tool result requires a call id and name".into(),
                ));
            }
            for image in &result.images {
                image.validate()?;
            }
            if result.result["type"] == "tool-content" {
                return Err(Error::Unsupported(
                    "live results use JSON and an images list, not the text tool-content envelope"
                        .into(),
                ));
            }
        }
        let mut state = self.connection.state.lock().await;
        crate::error::check_cancel(&self.connection.cancellation)?;
        // Validate the whole batch before writing anything, including across sender clones.
        let mut ids = HashSet::new();
        let mut active = Vec::new();
        for result in results {
            if !ids.insert(&result.call_id) {
                return Err(Error::Invalid("duplicate live tool result in batch".into()));
            }
            match state.calls.get(&result.call_id) {
                Some(ToolState::Cancelled) => continue,
                Some(ToolState::Pending(name)) if name == &result.name => active.push(result),
                _ => {
                    return Err(Error::Invalid(
                        "live tool result must match a pending call id and name".into(),
                    ));
                }
            }
        }
        if active.is_empty() {
            return Ok(());
        }
        let cancellation = &self.connection.cancellation;
        match self.connection.protocol {
            Protocol::GptLive(_) => {
                return state.gpt_results(&active, is_error, cancellation).await;
            }
            Protocol::Duplex => {
                if active.iter().any(|r| !r.images.is_empty()) {
                    return Err(Error::Unsupported(
                        "Duplex tool results require JSON".into(),
                    ));
                }
                for r in &active {
                    let message = json!({
                        "event_type": "function_result",
                        "call_id": r.call_id,
                        "name": r.name,
                        "is_error": is_error,
                        "result": r.result
                    });
                    state.send(message, cancellation).await?;
                }
            }
            Protocol::Gemini => {
                let responses: Vec<_> = active.iter().map(|r| state.gemini_result(r)).collect();
                let message = json!({"toolResponse": {"functionResponses": responses}});
                state.send(message, cancellation).await?;
            }
            Protocol::Realtime => {
                for r in &active {
                    let message = json!({
                        "type": "conversation.item.create",
                        "item": {
                            "type": "function_call_output",
                            "call_id": r.call_id,
                            "output": crate::provider::output_text(&r.result)
                        }
                    });
                    state.send(message, cancellation).await?;
                    if !r.images.is_empty() {
                        let images = r
                            .images
                            .iter()
                            .map(|image| realtime_image(&image.data, &image.mime_type))
                            .collect();
                        state
                            .send(realtime_message(Role::User, images), cancellation)
                            .await?;
                    }
                }
            }
        }
        for result in active {
            state.calls.insert(result.call_id.clone(), ToolState::Sent);
        }
        if self.connection.protocol == Protocol::Realtime {
            state.continue_response(cancellation).await?;
        }
        Ok(())
    }
    pub async fn interrupt(&self) -> Result<()> {
        if self.connection.protocol.is_gpt_live() {
            return Err(Error::Unsupported(
                "GPT-Live manages overlapping speech".into(),
            ));
        }
        if self.connection.protocol.provider() == LiveProvider::Google {
            return Err(Error::Unsupported(
                "Gemini interruptions follow input activity detection".into(),
            ));
        }
        let mut state = self.connection.state.lock().await;
        crate::error::check_cancel(&self.connection.cancellation)?;
        state.interrupt(true, &self.connection.cancellation).await?;
        self.connection.changed.notify_one();
        Ok(())
    }
    pub async fn truncate_audio(
        &self,
        item_id: &str,
        content_index: usize,
        played_ms: u64,
    ) -> Result<()> {
        if self.connection.protocol != Protocol::Realtime {
            return Err(Error::Unsupported(
                "This model does not expose audio truncation".into(),
            ));
        }
        self.send(json!({
            "type": "conversation.item.truncate",
            "item_id": item_id,
            "content_index": content_index,
            "audio_end_ms": played_ms
        }))
        .await
    }
    pub(super) fn needs_final_usage(&self) -> bool {
        self.connection.protocol.is_gpt_live()
    }
    pub(super) async fn check_finalized(&self) -> Result<()> {
        if !matches!(
            self.connection.state.lock().await.status,
            SocketStatus::Finalized
        ) {
            return Err(Error::Protocol(
                "GPT-Live ended before session.closed confirmed final usage".into(),
            ));
        }
        Ok(())
    }
    pub async fn close(&self) -> Result<()> {
        if self.needs_final_usage() {
            return tokio::time::timeout(Duration::from_secs(2), async {
                let mut state = self.connection.state.lock().await;
                if matches!(state.status, SocketStatus::Open(_)) {
                    state
                        .send(
                            json!({"type":"session.close"}),
                            &self.connection.cancellation,
                        )
                        .await?;
                    state.status = SocketStatus::Closing;
                }
                Ok(())
            })
            .await
            .map_err(|_| {
                self.connection.cancellation.cancel();
                Error::Protocol("GPT-Live close timed out".into())
            })?;
        }
        // Wake blocked readers/writers before waiting for the transport's close handshake.
        self.connection.cancellation.cancel();
        let result = tokio::time::timeout(Duration::from_secs(2), async {
            let mut state = self.connection.state.lock().await;
            state.events.clear();
            let Some(mut sender) = state.status.take_sender() else {
                return Ok(());
            };
            if self.connection.protocol == Protocol::Duplex {
                sender
                    .send(json!({"event_type":"interaction.cancel"}))
                    .await?;
            }
            sender.close().await
        })
        .await;
        result.map_err(|_| Error::Protocol("WebSocket close timed out".into()))?
    }
}
/// Opaque replay state exported by a sender. A fresh connection cannot import it.
#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct LiveResumption {
    handle: String,
    calls: BTreeMap<String, ToolState>,
}
// One lock orders state changes with socket writes. There is no background task:
// the host must keep polling the receiver while sending input and running tools.
struct LiveConnection {
    protocol: Protocol,
    resumed_from: Option<String>,
    state: Mutex<LiveState>,
    cancellation: CancellationToken,
    changed: Notify,
}
#[derive(PartialEq, Eq)]
enum ResponsePhase {
    Idle,
    Requested,
    Active,
    Cancelling,  // Suppress output until response.done.
    Interrupted, // Suppress late output until the next response starts.
}
impl ResponsePhase {
    fn interrupted(&self) -> bool {
        matches!(self, Self::Cancelling | Self::Interrupted)
    }
}
#[derive(PartialEq, Eq)]
enum NextResponse {
    None,
    User,
    AfterTools,
}
#[derive(Clone, Debug, Serialize, Deserialize)]
enum ToolState {
    Pending(String),
    Sent,
    Cancelled,
}
struct LiveState {
    captions: gpt_live::Captions,
    transcripts: BTreeMap<String, bool>,
    phase: ResponsePhase,
    next_response: NextResponse,
    /// Tools whose calls end the turn without a reply ([`ToolDefinition::silent`]).
    silent_tools: HashSet<String>,
    calls: BTreeMap<String, ToolState>,
    resume_handle: Option<String>,
    events: VecDeque<LiveEvent>,
    status: SocketStatus,
    model: String,
    transcription_model: Option<String>,
    on_usage: Option<UsageHandler>,
}
pub(super) struct SocketReceiver {
    receiver: BoxStream<'static, Result<Value>>,
    connection: Arc<LiveConnection>,
    // Retain a consumed message while waiting for a concurrent send or provider
    // continuation. Cancelling a poll must not discard part of the protocol.
    processing: Option<tokio::task::JoinHandle<Result<()>>>,
}
impl SocketReceiver {
    pub(super) fn cancel_pending_receive(&mut self) {
        if let Some(processing) = self.processing.take() {
            processing.abort();
        }
    }
    /// Drain the normalized events from one provider message as an ordered batch.
    /// Useful when an application forwards events across a process boundary and
    /// needs to preserve tool batches and transcript/response boundaries.
    pub async fn next_events(&mut self) -> Result<Option<Vec<LiveEvent>>> {
        self.receive(true).await
    }
    async fn finish_processing(&mut self) -> Result<()> {
        if let Some(processing) = &mut self.processing {
            let result = processing.await;
            self.processing = None;
            result
                .map_err(|error| Error::Protocol(format!("live receive task failed: {error}")))??;
        }
        Ok(())
    }

    pub(super) async fn drain_received(&mut self) -> Result<Vec<LiveEvent>> {
        self.finish_processing().await?;
        Ok(self
            .connection
            .state
            .lock()
            .await
            .events
            .drain(..)
            .collect())
    }
    pub async fn next_event(&mut self) -> Result<Option<LiveEvent>> {
        Ok(self
            .receive(false)
            .await?
            .and_then(|mut events| events.pop()))
    }
    async fn receive(&mut self, batch: bool) -> Result<Option<Vec<LiveEvent>>> {
        loop {
            self.finish_processing().await?;
            let deadline = {
                let mut state = self.connection.state.lock().await;
                if !state.status.closed() {
                    crate::error::check_cancel(&self.connection.cancellation)?;
                }
                if !state.events.is_empty() {
                    // Remove and return under one lock, with no intervening
                    // await after consuming an event.
                    let count = if batch { state.events.len() } else { 1 };
                    return Ok(Some(state.events.drain(..count).collect()));
                }
                if state.status.closed() {
                    return Ok(None);
                }
                state.captions.deadline()
            };
            let value = tokio::select! {
                biased;
                _ = self.connection.cancellation.cancelled() => continue,
                _ = self.connection.changed.notified() => continue,
                // Consume buffered fragments before interpreting a delayed poll as silence.
                value = self.receiver.next() => value.unwrap_or_else(|| Ok(json!({"__closed":true}))),
                _ = super::wait_until(deadline) => {
                    self.connection.state.lock().await.flush_captions(false);
                    continue;
                }
            };
            let connection = self.connection.clone();
            let mut processing = Box::pin(async move {
                let mut state = connection.state.lock().await;
                let result = state.process(&connection, value).await;
                if result.is_err() {
                    connection.cancellation.cancel();
                    state.status = SocketStatus::Closed;
                    state.events.clear();
                }
                result
            });
            // Most packets decode immediately. A blocked receive must keep progressing
            // if the host cancels this poll while we hold the send lock.
            match futures_util::poll!(&mut processing) {
                std::task::Poll::Ready(result) => result?,
                std::task::Poll::Pending => self.processing = Some(tokio::spawn(processing)),
            }
        }
    }
}

impl Drop for SocketReceiver {
    fn drop(&mut self) {
        self.connection.cancellation.cancel();
        self.cancel_pending_receive();
    }
}

impl LiveState {
    async fn process(&mut self, connection: &LiveConnection, value: Result<Value>) -> Result<()> {
        crate::error::check_cancel(&connection.cancellation)?;
        let value = value?;
        let protocol = connection.protocol;
        self.report_usage(protocol.provider(), &value);

        if value["__closed"] == true
            || (protocol.is_gpt_live() && value["type"] == "session.closed")
        {
            if protocol.is_gpt_live() {
                self.finish_gpt(&value);
            } else {
                self.status = SocketStatus::Closed;
                connection.cancellation.cancel();
            }
            self.events.push_back(LiveEvent::Closed {
                code: value["code"].as_u64().and_then(|v| v.try_into().ok()),
                reason: value["reason"].as_str().map(str::to_owned),
            });
            return Ok(());
        }

        match protocol {
            Protocol::GptLive(media) => self.gpt_event(value, media),
            Protocol::Realtime => self.openai(value, &connection.cancellation).await,
            _ if value.get("error").is_some() => Err(Error::Protocol(value["error"].to_string())),
            Protocol::Gemini => self.google(value),
            Protocol::Duplex => self.duplex_event(value),
        }
    }

    async fn send(&mut self, value: Value, cancellation: &CancellationToken) -> Result<()> {
        crate::error::check_cancel(cancellation)?;
        let mut sender = self
            .status
            .take_sender()
            .ok_or_else(|| Error::Protocol("live connection is closed".into()))?;
        let guard = cancellation.clone().drop_guard();
        let result = tokio::select! {
            biased;
            _ = cancellation.cancelled() => Err(Error::Cancelled),
            result = sender.send(value) => result,
        };
        if result.is_ok() {
            self.status = SocketStatus::Open(sender);
            guard.disarm();
        } else {
            self.events.clear();
        }
        result
    }
    async fn continue_response(&mut self, cancellation: &CancellationToken) -> Result<()> {
        if !matches!(self.phase, ResponsePhase::Idle | ResponsePhase::Interrupted) {
            return Ok(());
        }
        match self.next_response {
            NextResponse::None => return Ok(()),
            NextResponse::AfterTools
                if self
                    .calls
                    .values()
                    .any(|c| matches!(c, ToolState::Pending(_))) =>
            {
                return Ok(());
            }
            NextResponse::User | NextResponse::AfterTools => {}
        }
        self.send(json!({"type":"response.create"}), cancellation)
            .await?;
        self.phase = ResponsePhase::Requested;
        self.next_response = NextResponse::None;
        Ok(())
    }
    fn cancel_tools(&mut self) {
        let mut ids = Vec::new();
        for (id, call) in &mut self.calls {
            if matches!(call, ToolState::Pending(_)) {
                *call = ToolState::Cancelled;
                ids.push(id.clone());
            }
        }
        if !ids.is_empty() {
            self.events
                .push_back(LiveEvent::ToolsCancelled { call_ids: ids });
        }
    }
    async fn interrupt(
        &mut self,
        send_cancel: bool,
        cancellation: &CancellationToken,
    ) -> Result<()> {
        let waiting_for_tools = self.next_response == NextResponse::AfterTools;
        self.next_response = NextResponse::None;
        self.phase = match self.phase {
            ResponsePhase::Idle if waiting_for_tools => ResponsePhase::Interrupted,
            ResponsePhase::Requested | ResponsePhase::Active => ResponsePhase::Cancelling,
            _ => return Ok(()),
        };
        self.events.retain(|event| {
            !matches!(
                event,
                LiveEvent::Audio { .. }
                    | LiveEvent::Transcript { input: false, .. }
                    | LiveEvent::ToolCall { .. }
            )
        });
        self.events.push_back(LiveEvent::Interrupted);
        self.cancel_tools();
        if send_cancel && self.phase == ResponsePhase::Cancelling {
            self.send(json!({"type":"response.cancel"}), cancellation)
                .await?;
        }
        Ok(())
    }
    fn audio(&mut self, data: &str, value: &Value) -> Result<()> {
        let bytes = STANDARD
            .decode(data)
            .map_err(|_| Error::Protocol("invalid base64 audio".into()))?;
        if bytes.len() % 2 != 0 {
            return Err(Error::Protocol("incomplete live PCM sample".into()));
        }
        self.events.push_back(LiveEvent::Audio {
            frame: PcmFrame {
                samples: crate::speech::pcm_samples(&bytes),
                sample_rate: 24000,
            },
            item_id: value["item_id"].as_str().map(str::to_owned),
            content_index: value["content_index"].as_u64().map(|v| v as usize),
        });
        Ok(())
    }
    fn call(&mut self, id: &str, name: &str, arguments: Value) -> Result<()> {
        if id.is_empty() || name.is_empty() || !arguments.is_object() {
            return Err(Error::Protocol("malformed live tool call".into()));
        }
        if !self.calls.contains_key(id) {
            self.calls
                .insert(id.into(), ToolState::Pending(name.into()));
            if !self.silent_tools.contains(name) {
                self.next_response = NextResponse::AfterTools;
            }
            self.events.push_back(LiveEvent::ToolCall {
                call_id: id.into(),
                name: name.into(),
                arguments,
            });
        }
        Ok(())
    }
    fn report_usage(&self, provider: LiveProvider, value: &Value) {
        if self.on_usage.is_none() {
            return;
        }
        let (raw, model, operation, request_id) = if provider == LiveProvider::Google {
            (
                if matches!(
                    value["event_type"].as_str(),
                    Some("interaction.completed" | "interaction.cancelled")
                ) {
                    value.get("usage")
                } else {
                    value.get("usageMetadata")
                },
                self.model.as_str(),
                "live",
                None,
            )
        } else if value["type"] == "session.closed" {
            (
                value.get("usage"),
                self.model.as_str(),
                "live",
                value["session"]["id"].as_str(),
            )
        } else if value["type"] == "response.event"
            && matches!(
                value["event"]["type"].as_str(),
                Some(
                    "response.completed"
                        | "response.cancelled"
                        | "response.failed"
                        | "response.incomplete"
                )
            )
        {
            let response = &value["event"]["response"];
            (
                response.get("usage"),
                response["model"].as_str().unwrap_or("unknown"),
                "responses",
                response["id"].as_str(),
            )
        } else if value["type"] == "response.done" {
            (
                value["response"].get("usage"),
                value["response"]["model"].as_str().unwrap_or(&self.model),
                "live",
                value["response"]["id"].as_str(),
            )
        } else if value["type"] == "conversation.item.input_audio_transcription.completed" {
            (
                value.get("usage"),
                self.transcription_model.as_deref().unwrap_or(&self.model),
                "transcription",
                value["item_id"].as_str(),
            )
        } else {
            return;
        };
        if let Some(raw) = raw.filter(|u| u.is_object()) {
            let mut event = UsageEvent::new(
                if provider == LiveProvider::Google {
                    "google"
                } else {
                    "openai"
                },
                model,
                operation,
                raw.clone(),
            );
            if let Some(id) = request_id {
                event.request_id = Some(id.into());
                event.id = format!("{}:{operation}:{id}", event.provider);
            }
            crate::usage::emit_usage(&self.on_usage, event);
        }
    }
    fn gemini_result(&self, result: &LiveToolResult) -> Value {
        let mut response = crate::provider::google_function_response(
            &result.call_id,
            &result.name,
            &result.result,
        );
        if self.silent_tools.contains(&result.name) {
            response["scheduling"] = json!("SILENT");
        }
        if !result.images.is_empty() {
            response["parts"] = Value::Array(result.images.iter().map(|image| {
                json!({"inlineData": {"mimeType": image.mime_type, "data": image.data}})
            }).collect());
        }
        response
    }

    fn google(&mut self, value: Value) -> Result<()> {
        if let Some(update) = value.get("sessionResumptionUpdate") {
            self.resume_handle = if update["resumable"] == true {
                update["newHandle"]
                    .as_str()
                    .filter(|h| !h.is_empty())
                    .map(str::to_owned)
                    .or(self.resume_handle.take())
            } else {
                None
            };
            self.events.push_back(LiveEvent::Resumption {
                resumable: update["resumable"] == true,
                handle: update["newHandle"].as_str().map(str::to_owned),
            });
        }
        if let Some(go) = value.get("goAway") {
            self.events.push_back(LiveEvent::Expiring {
                time_left: go["timeLeft"].clone(),
            });
        }
        if let Some(ids) = value["toolCallCancellation"]["ids"].as_array() {
            let ids: Vec<String> = ids
                .iter()
                .filter_map(|v| v.as_str().map(str::to_owned))
                .collect();
            for id in &ids {
                self.calls.insert(id.clone(), ToolState::Cancelled);
            }
            self.events
                .push_back(LiveEvent::ToolsCancelled { call_ids: ids });
        }
        if let Some(calls) = value["toolCall"]["functionCalls"].as_array() {
            for c in calls {
                let id = c["id"].as_str().unwrap_or("");
                if !matches!(self.calls.get(id), Some(ToolState::Cancelled)) {
                    self.call(
                        id,
                        c["name"].as_str().unwrap_or(""),
                        c.get("args").cloned().unwrap_or_else(|| json!({})),
                    )?;
                }
            }
        }
        let content = &value["serverContent"];
        if content["interrupted"] == true {
            self.phase = ResponsePhase::Idle;
            self.events.push_back(LiveEvent::Interrupted);
        }
        for (key, input) in [("inputTranscription", true), ("outputTranscription", false)] {
            if let Some(text) = content[key]["text"].as_str() {
                self.events.push_back(LiveEvent::Transcript {
                    input,
                    text: text.into(),
                    final_result: content[key]["finished"] == true,
                    id: None,
                    text_output: false,
                });
            }
        }
        if let Some(parts) = content["modelTurn"]["parts"].as_array() {
            if self.phase != ResponsePhase::Active {
                self.events.push_back(LiveEvent::ResponseStarted);
                self.phase = ResponsePhase::Active;
            }
            for part in parts {
                if let Some(data) = part["inlineData"]["data"].as_str() {
                    if part["inlineData"]["mimeType"].as_str() != Some("audio/pcm;rate=24000") {
                        return Err(Error::Unsupported("live output must be 24 kHz PCM".into()));
                    }
                    self.audio(data, &Value::Null)?;
                }
                if let Some(text) = part["text"].as_str() {
                    self.events.push_back(LiveEvent::Transcript {
                        input: false,
                        text: text.into(),
                        final_result: false,
                        id: None,
                        text_output: true,
                    });
                }
            }
        }
        let activity = &value["voiceActivity"];
        if let Some(kind) = activity["voiceActivityType"]
            .as_str()
            .or_else(|| activity["type"].as_str())
        {
            let input = match kind {
                "ACTIVITY_START" => "start",
                "ACTIVITY_END" => "end",
                other => other,
            };
            self.events.push_back(LiveEvent::ProviderState {
                state: json!({"inputActivity":input}),
            });
        }
        if content.get("waitingForInput").is_some() {
            self.events.push_back(LiveEvent::ProviderState {
                state: json!({"waitingForInput":content["waitingForInput"]}),
            });
        }
        if content["turnComplete"] == true {
            self.phase = ResponsePhase::Idle;
            self.events.push_back(LiveEvent::ResponseEnded);
        }
        Ok(())
    }
    fn openai_call(&mut self, item: &Value) -> Result<()> {
        let id = item["call_id"].as_str().unwrap_or("");
        if self.phase.interrupted() {
            self.calls.insert(id.into(), ToolState::Cancelled);
            return Ok(());
        }
        self.call(
            id,
            item["name"].as_str().unwrap_or(""),
            serde_json::from_str(item["arguments"].as_str().unwrap_or("{}"))?,
        )
    }
    async fn openai(&mut self, value: Value, cancellation: &CancellationToken) -> Result<()> {
        if let Some(error) = value.get("error")
            && value["type"] != "conversation.item.input_audio_transcription.failed"
        {
            // The response can end while cancellation is in flight.
            if error["code"] == "response_cancel_not_active" {
                return Ok(());
            }
            return Err(Error::Protocol(error.to_string()));
        }
        let kind = value["type"].as_str().unwrap_or("");
        match kind {
            "response.created" => {
                match self.phase {
                    ResponsePhase::Cancelling => return Ok(()),
                    ResponsePhase::Active => {
                        return Err(Error::Protocol("overlapping live responses".into()));
                    }
                    ResponsePhase::Idle | ResponsePhase::Interrupted => self.cancel_tools(),
                    ResponsePhase::Requested => {}
                }
                self.phase = ResponsePhase::Active;
                self.next_response = NextResponse::None;
                self.events.push_back(LiveEvent::ResponseStarted);
            }
            "response.output_audio.delta" | "response.audio.delta" if !self.phase.interrupted() => {
                self.audio(value["delta"].as_str().unwrap_or(""), &value)?
            }
            "input_audio_buffer.speech_started" => {
                self.events.push_back(LiveEvent::SpeechStarted {
                    id: value["item_id"].as_str().map(str::to_owned),
                });
                // Server VAD owns the next response; do not race it with a queued text request.
                self.interrupt(false, cancellation).await?;
            }
            "response.function_call_arguments.done" => self.openai_call(&value)?,
            "response.output_item.done" if value["item"]["type"] == "function_call" => {
                self.openai_call(&value["item"])?;
            }
            "response.done" => {
                let status = value["response"]["status"].as_str().unwrap_or("");
                if matches!(status, "cancelled" | "failed") {
                    // Acknowledging our own cancellation must preserve the queued user turn.
                    if !self.phase.interrupted() {
                        self.interrupt(false, cancellation).await?;
                    }
                } else if let Some(items) = value["response"]["output"].as_array() {
                    for item in items.iter().filter(|item| item["type"] == "function_call") {
                        self.openai_call(item)?;
                    }
                }
                self.phase = if self.phase.interrupted() {
                    ResponsePhase::Interrupted
                } else {
                    ResponsePhase::Idle
                };
                if status == "failed" {
                    return Err(Error::Protocol(
                        value["response"]["status_details"].to_string(),
                    ));
                }
                self.events.push_back(LiveEvent::ResponseEnded);
                self.continue_response(cancellation).await?;
            }
            "conversation.item.input_audio_transcription.failed" => {
                self.events.push_back(LiveEvent::TranscriptionFailed {
                    id: value["item_id"].as_str().map(str::to_owned),
                    error: value["error"].clone(),
                });
            }
            _ if kind.contains("transcription")
                || kind.contains("transcript")
                || kind.starts_with("response.output_text.") =>
            {
                let input = kind.starts_with("conversation.item.input");
                if self.phase.interrupted() && !input {
                    return Ok(());
                }
                if let Some(text) = value["delta"]
                    .as_str()
                    .or(value["transcript"].as_str())
                    .or(value["text"].as_str())
                {
                    self.events.push_back(LiveEvent::Transcript {
                        input,
                        text: text.into(),
                        final_result: kind.ends_with(".done") || kind.ends_with(".completed"),
                        id: value["item_id"].as_str().map(str::to_owned),
                        text_output: kind.starts_with("response.output_text."),
                    });
                }
            }
            _ => {}
        }
        Ok(())
    }
}
