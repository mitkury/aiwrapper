//! Duplex live sessions. Hosts own media transport, playback and persistence.
//! Public handles route operations to a backend; tool orchestration does not
//! depend on provider sockets or their connection state.
use crate::{speech::PcmFrame, *};
use base64::{Engine, engine::general_purpose::STANDARD};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::HashSet;

mod agent;
pub use agent::*;
mod camera;
mod cascade;
pub use camera::{CameraContext, CameraFrame};
mod socket;
pub use cascade::{CascadeConfig, PlaybackCut};
use cascade::{CascadeReceiver, CascadeSender};
pub use socket::{
    LiveConfig, LiveProvider, LiveResumption, LiveSocket, LiveTransport, WebSocketTransport,
};
use socket::{SocketReceiver, SocketSender};

pub struct LiveSession {
    pub sender: LiveSender,
    pub receiver: LiveReceiver,
    offered: HashSet<String>,
}
impl LiveSession {
    async fn shutdown(&mut self) -> Result<()> {
        if let SenderBackend::Socket(sender) = &self.sender.backend
            && sender.needs_final_usage()
        {
            return tokio::time::timeout(std::time::Duration::from_secs(2), async {
                sender.close().await?;
                while self.receiver.next_events().await?.is_some() {}
                sender.check_finalized().await
            })
            .await
            .map_err(|_| Error::Protocol("Timed out waiting for final Live usage".into()))?;
        }
        self.receiver.cancel_pending_receive();
        self.sender.close().await
    }

    fn from_socket(
        sender: SocketSender,
        receiver: SocketReceiver,
        tools: Vec<ToolDefinition>,
    ) -> Self {
        Self {
            sender: LiveSender {
                backend: SenderBackend::Socket(sender),
            },
            receiver: LiveReceiver {
                backend: ReceiverBackend::Socket(receiver),
            },
            offered: tools.into_iter().map(|tool| tool.name).collect(),
        }
    }
}

#[derive(Clone)]
enum SenderBackend {
    Socket(SocketSender),
    Cascade(CascadeSender),
}

/// Media rules for the connected session. Hosts can configure capture without model IDs.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
#[non_exhaustive]
pub struct LiveInputProfile {
    /// Mono PCM rate in Hz, or None for WebRTC tracks or text-only sessions.
    pub sample_rate: Option<u32>,
    /// Keep sending PCM while muted (zero the samples).
    pub continuous_audio: bool,
    /// Accepts user turns through `send_realtime_text`.
    pub text_input: bool,
    /// Independent video, via camera frames or a negotiated WebRTC track.
    pub streaming_video: bool,
}

/// Cloneable input handle. Clones remain attached to their original session.
#[derive(Clone)]
pub struct LiveSender {
    backend: SenderBackend,
}
impl LiveSender {
    /// Keep reading after `close` until the provider confirms final usage.
    pub fn requires_finalization(&self) -> bool {
        matches!(&self.backend, SenderBackend::Socket(s) if s.needs_final_usage())
    }

    pub fn input_profile(&self) -> LiveInputProfile {
        match &self.backend {
            SenderBackend::Socket(sender) => sender.input_profile(),
            SenderBackend::Cascade(sender) => LiveInputProfile {
                sample_rate: sender.input_sample_rate(),
                continuous_audio: false,
                text_input: true,
                streaming_video: false,
            },
        }
    }
    /// Use `input_profile().sample_rate` to distinguish sessions with no microphone.
    pub fn input_sample_rate(&self) -> u32 {
        self.input_profile().sample_rate.unwrap_or(24000)
    }
    pub async fn append_audio(&self, frame: &PcmFrame) -> Result<()> {
        match &self.backend {
            SenderBackend::Socket(sender) => sender.append_audio(frame).await,
            SenderBackend::Cascade(sender) => sender.append_audio(frame).await,
        }
    }
    pub async fn end_audio(&self) -> Result<()> {
        match &self.backend {
            SenderBackend::Socket(sender) => sender.end_audio().await,
            SenderBackend::Cascade(sender) => sender.end_audio().await,
        }
    }
    pub async fn send_text(&self, text: &str, role: Role, turn_complete: bool) -> Result<()> {
        match &self.backend {
            SenderBackend::Socket(sender) => sender.send_text(text, role, turn_complete).await,
            SenderBackend::Cascade(sender) => sender.send_text(text, role, turn_complete).await,
        }
    }
    /// User activity input; silent context uses send_text(..., false) instead.
    pub async fn send_realtime_text(&self, text: &str) -> Result<()> {
        match &self.backend {
            SenderBackend::Socket(sender) => sender.send_realtime_text(text).await,
            SenderBackend::Cascade(sender) => sender.send_text(text, Role::User, true).await,
        }
    }
    pub async fn resumption(&self) -> Option<LiveResumption> {
        match &self.backend {
            SenderBackend::Socket(sender) => sender.resumption().await,
            SenderBackend::Cascade(_) => None,
        }
    }
    pub async fn append_image(&self, data: &str, mime: &str) -> Result<()> {
        match &self.backend {
            SenderBackend::Socket(sender) => sender.append_image(data, mime).await,
            SenderBackend::Cascade(sender) => sender.append_image(data, mime).await,
        }
    }
    /// Cascade buffers the frame for turn selection. Socket sessions forward the
    /// image immediately and emit `frame-forwarded` on successful writes. Consecutive
    /// unread updates collapse to the latest one. IDs and capture times stay local.
    pub async fn append_camera_frame(&self, frame: &CameraFrame) -> Result<()> {
        frame.validate()?;
        match &self.backend {
            SenderBackend::Cascade(sender) => sender.append_camera_frame(frame).await,
            SenderBackend::Socket(sender) => sender.append_camera_frame(frame).await,
        }
    }
    pub async fn send_tool_results(&self, results: &[LiveToolResult]) -> Result<()> {
        self.deliver_results(results, false).await
    }
    async fn deliver_results(&self, results: &[LiveToolResult], is_error: bool) -> Result<()> {
        match &self.backend {
            SenderBackend::Socket(sender) => sender.send_tool_results(results, is_error).await,
            SenderBackend::Cascade(sender) => sender.send_tool_results(results).await,
        }
    }
    pub async fn interrupt(&self) -> Result<()> {
        match &self.backend {
            SenderBackend::Socket(sender) => sender.interrupt().await,
            SenderBackend::Cascade(sender) => sender.interrupt().await,
        }
    }
    pub async fn truncate_audio(
        &self,
        item_id: &str,
        content_index: usize,
        played_ms: u64,
    ) -> Result<()> {
        match &self.backend {
            SenderBackend::Socket(sender) => {
                sender
                    .truncate_audio(item_id, content_index, played_ms)
                    .await
            }
            SenderBackend::Cascade(sender) => {
                sender
                    .truncate_audio(item_id, content_index, played_ms)
                    .await
            }
        }
    }
    /// Cascade hosts call this after stopping playback and sending final
    /// `truncate_audio` cursors, in that order. Other backends own their protocol.
    pub async fn playback_stopped(&self, item_id: &str) -> Result<()> {
        match &self.backend {
            SenderBackend::Cascade(sender) => sender.playback_stopped(item_id).await,
            SenderBackend::Socket(_) => Err(Error::Invalid(
                "playback acknowledgement requires a cascade session".into(),
            )),
        }
    }
    /// For GPT-Live, poll the receiver through `Closed` for final usage after requesting close.
    pub async fn close(&self) -> Result<()> {
        match &self.backend {
            SenderBackend::Socket(sender) => sender.close().await,
            SenderBackend::Cascade(sender) => sender.close().await,
        }
    }
    // Called with the tool delivery route locked, before installing the new session.
    async fn inherit_pending_calls(&self, previous: &Self) -> Result<bool> {
        match (&self.backend, &previous.backend) {
            (SenderBackend::Socket(next), SenderBackend::Socket(previous)) => {
                next.inherit_pending_calls(previous).await
            }
            _ => Ok(false),
        }
    }
}

// Idle sessions have no timeout until a reply needs a playback or caption deadline.
async fn wait_until(deadline: Option<tokio::time::Instant>) {
    match deadline {
        Some(at) => tokio::time::sleep_until(at).await,
        None => std::future::pending().await,
    }
}

enum ReceiverBackend {
    Socket(SocketReceiver),
    Cascade(CascadeReceiver),
}

/// Ordered output handle. Dropping it cancels its session, including sender clones.
pub struct LiveReceiver {
    backend: ReceiverBackend,
}
impl LiveReceiver {
    /// Drain the normalized events from one backend update as an ordered batch.
    /// Cancelling a pending poll does not discard consumed protocol input.
    pub async fn next_events(&mut self) -> Result<Option<Vec<LiveEvent>>> {
        match &mut self.backend {
            ReceiverBackend::Socket(receiver) => receiver.next_events().await,
            ReceiverBackend::Cascade(receiver) => receiver.next_events().await,
        }
    }
    pub async fn next_event(&mut self) -> Result<Option<LiveEvent>> {
        match &mut self.backend {
            ReceiverBackend::Socket(receiver) => receiver.next_event().await,
            ReceiverBackend::Cascade(receiver) => receiver.next_event().await,
        }
    }
    async fn drain_received(&mut self) -> Result<Vec<LiveEvent>> {
        match &mut self.backend {
            ReceiverBackend::Socket(receiver) => receiver.drain_received().await,
            ReceiverBackend::Cascade(receiver) => receiver.drain_received().await,
        }
    }
    fn cancel_pending_receive(&mut self) {
        match &mut self.backend {
            ReceiverBackend::Socket(receiver) => receiver.cancel_pending_receive(),
            ReceiverBackend::Cascade(_) => {}
        }
    }
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LiveToolResult {
    pub call_id: String,
    pub name: String,
    pub result: Value,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub images: Vec<LiveImage>,
}
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LiveImage {
    pub data: String,
    pub mime_type: String,
}
impl LiveImage {
    fn validate(&self) -> Result<()> {
        if !matches!(self.mime_type.as_str(), "image/jpeg" | "image/png")
            || self.data.is_empty()
            || STANDARD.decode(&self.data).is_err()
        {
            return Err(Error::Invalid(
                "live image requires base64 JPEG or PNG data".into(),
            ));
        }
        Ok(())
    }
}
#[derive(Clone, Debug, Serialize)]
#[serde(tag = "type", rename_all = "kebab-case")]
pub enum LiveEvent {
    Audio {
        frame: PcmFrame,
        item_id: Option<String>,
        content_index: Option<usize>,
    },
    Transcript {
        input: bool,
        text: String,
        final_result: bool,
        id: Option<String>,
        text_output: bool,
    },
    SpeechStarted {
        id: Option<String>,
    },
    TranscriptionFailed {
        id: Option<String>,
        error: Value,
    },
    ResponseStarted,
    ResponseEnded,
    Interrupted,
    ToolCall {
        call_id: String,
        name: String,
        arguments: Value,
    },
    ToolsCancelled {
        call_ids: Vec<String>,
    },
    Resumption {
        resumable: bool,
        handle: Option<String>,
    },
    Expiring {
        time_left: Value,
    },
    ProviderState {
        state: Value,
    },
    Closed {
        code: Option<u16>,
        reason: Option<String>,
    },
}
