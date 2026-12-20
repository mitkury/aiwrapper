//! Streaming speech boundaries. Devices and resampling remain host-owned.
use crate::{
    speech::{PcmFrame, Speech},
    *,
};
use async_trait::async_trait;
use futures_util::{SinkExt, StreamExt, stream::BoxStream};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use std::{sync::Arc, time::Duration};
use tokio::sync::Mutex;
use tokio_tungstenite::tungstenite::{
    Error as WsError, Message as WsMessage, client::IntoClientRequest,
};

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "kebab-case")]
pub enum TranscriptionEvent {
    Started {
        id: String,
    },
    Transcript {
        id: String,
        text: String,
        committed: bool,
    },
    Observation {
        event: Value,
    },
}
#[async_trait]
pub trait SpeechInput: Send + Sync {
    fn sample_rate(&self) -> u32;
    async fn append(&self, frame: &PcmFrame) -> Result<()>;
    /// Ask the provider to finish the active turn; no interim text is promoted.
    async fn end_turn(&self) -> Result<()>;
    async fn close(&self) -> Result<()> {
        Ok(())
    }
}
pub struct TranscriptionSession {
    pub input: Arc<dyn SpeechInput>,
    pub events: BoxStream<'static, Result<TranscriptionEvent>>,
}

pub struct DeepgramFlux {
    pub api_key: String,
    pub model: String,
    pub sample_rate: u32,
}
fn flux_connection_error(error: WsError, key: &str) -> Error {
    let response = match error {
        WsError::Http(response) => response,
        WsError::Io(e) => {
            return Error::Protocol(format!("Deepgram connection failed ({})", e.kind()));
        }
        WsError::Tls(_) => {
            return Error::Protocol("Deepgram secure connection failed (TLS)".into());
        }
        _ => {
            return Error::Protocol(
                "Deepgram WebSocket connection failed. Try reconnecting.".into(),
            );
        }
    };
    // The upgrade response may arrive without a body. Only forward diagnostic fields.
    let header = |name: &str| response.headers().get(name).and_then(|h| h.to_str().ok());
    let body = response
        .body()
        .as_deref()
        .and_then(|bytes| serde_json::from_slice::<Value>(bytes).ok())
        .unwrap_or_default();
    let clean = |s: &str| {
        s.replace(key, "[redacted]")
            .chars()
            .take(512)
            .collect::<String>()
    };
    let detail = json!({
        "code": body["err_code"].as_str().map(clean),
        "message": body["err_msg"].as_str().or_else(|| header("dg-error")).map(clean),
        "request_id": header("dg-request-id").or_else(|| body["request_id"].as_str()).map(clean),
    });
    Error::Http {
        status: response.status().as_u16(),
        body: detail.to_string(),
    }
}

impl DeepgramFlux {
    pub async fn connect(&self, cancellation: CancellationToken) -> Result<TranscriptionSession> {
        self.connect_to(
            reqwest::Url::parse("wss://api.deepgram.com/v2/listen").unwrap(),
            cancellation,
        )
        .await
    }

    async fn connect_to(
        &self,
        mut url: reqwest::Url,
        cancellation: CancellationToken,
    ) -> Result<TranscriptionSession> {
        if self.api_key.is_empty()
            || ![8000, 16000, 24000, 44100, 48000].contains(&self.sample_rate)
        {
            return Err(Error::Invalid(
                "Deepgram requires a key and a supported PCM sample rate".into(),
            ));
        }
        url.query_pairs_mut()
            .append_pair("model", &self.model)
            .append_pair("encoding", "linear16")
            .append_pair("sample_rate", &self.sample_rate.to_string());
        let mut request = url
            .as_str()
            .into_client_request()
            .map_err(|_| Error::Invalid("invalid speech URL".into()))?;
        request.headers_mut().insert(
            "authorization",
            format!("Token {}", self.api_key)
                .parse()
                .map_err(|_| Error::Invalid("invalid Deepgram key".into()))?,
        );
        let (socket, _) = tokio::select! {
            biased;
            _ = cancellation.cancelled() => return Err(Error::Cancelled),
            result = tokio::time::timeout(Duration::from_secs(15), tokio_tungstenite::connect_async(request)) =>
                result.map_err(|_| Error::Protocol("Deepgram setup timed out".into()))?
                .map_err(|error| flux_connection_error(error, &self.api_key))?,
        };
        let (sink, stream) = socket.split();
        let cancellation = cancellation.child_token();
        let input = FluxInput {
            sink: Mutex::new(Box::pin(
                sink.sink_map_err(|_| Error::Protocol("Deepgram write failed".into())),
            )),
            rate: self.sample_rate,
            cancellation: cancellation.clone(),
        };
        let events = stream
            .filter_map(|event| async move {
                match event {
                    Ok(WsMessage::Text(text)) => {
                        Some(serde_json::from_str(&text).map_err(Error::from))
                    }
                    Ok(WsMessage::Close(_)) => {
                        Some(Err(Error::Protocol("Deepgram connection closed".into())))
                    }
                    Err(_) => Some(Err(Error::Protocol("Deepgram receive failed".into()))),
                    _ => None,
                }
            })
            .flat_map(|value| futures_util::stream::iter(decode_flux_events(value)))
            .take_until(cancellation.cancelled_owned())
            .boxed();
        Ok(TranscriptionSession {
            input: Arc::new(input),
            events,
        })
    }
}
type SpeechSink = std::pin::Pin<Box<dyn futures_util::Sink<WsMessage, Error = Error> + Send>>;
struct FluxInput {
    sink: Mutex<SpeechSink>,
    rate: u32,
    cancellation: CancellationToken,
}
impl FluxInput {
    async fn write(&self, message: WsMessage) -> Result<()> {
        let result = tokio::select! {
            biased;
            _ = self.cancellation.cancelled() => return Err(Error::Cancelled),
            result = tokio::time::timeout(Duration::from_secs(5), async { self.sink.lock().await.send(message).await }) =>
                result.unwrap_or_else(|_| Err(Error::Protocol("Deepgram write timed out".into()))),
        };
        if result.is_err() {
            self.cancellation.cancel();
        }
        result
    }
}
#[async_trait]
impl SpeechInput for FluxInput {
    async fn close(&self) -> Result<()> {
        let result = self.sink.lock().await.close().await;
        self.cancellation.cancel();
        result
    }
    fn sample_rate(&self) -> u32 {
        self.rate
    }
    async fn append(&self, frame: &PcmFrame) -> Result<()> {
        if frame.sample_rate != self.rate
            || frame.samples.is_empty()
            || frame.samples.len() > self.rate as usize
        {
            return Err(Error::Invalid("speech input requires nonempty PCM at the configured rate, at most one second per frame".into()));
        }
        self.write(WsMessage::Binary(frame.bytes().into())).await
    }
    async fn end_turn(&self) -> Result<()> {
        self.write(WsMessage::Text(
            json!({"type":"ForceEndTurn"}).to_string().into(),
        ))
        .await
    }
}
fn decode_flux_events(value: Result<Value>) -> Vec<Result<TranscriptionEvent>> {
    let value = match value {
        Ok(value) => value,
        Err(error) => return vec![Err(error)],
    };
    if matches!(value["type"].as_str(), Some("Error" | "error")) {
        let reason = value["description"]
            .as_str()
            .or(value["message"].as_str())
            .unwrap_or("transcription failed");
        return vec![Err(Error::Protocol(format!("Deepgram: {reason}")))];
    }
    let event = value["event"].as_str().unwrap_or("");
    if !matches!(event, "StartOfTurn" | "Update" | "EndOfTurn") {
        return vec![Ok(TranscriptionEvent::Observation { event: value })];
    }
    let Some(turn) = value["turn_index"].as_u64() else {
        return vec![Err(Error::Protocol("Deepgram turn_index missing".into()))];
    };
    let id = turn.to_string();
    let text = value["transcript"].as_str().unwrap_or("");
    let mut events = Vec::new();
    // Flux can include the first words in the start packet.
    if event == "StartOfTurn" {
        events.push(Ok(TranscriptionEvent::Started { id: id.clone() }));
        if text.is_empty() {
            return events;
        }
    }
    events.push(Ok(TranscriptionEvent::Transcript {
        id,
        text: text.into(),
        committed: event == "EndOfTurn",
    }));
    events
}

#[async_trait]
pub trait SpeechOutput: Send + Sync {
    /// One bounded text segment. Streams PCM while the language model continues.
    async fn synthesize(
        &self,
        text: &str,
        cancellation: CancellationToken,
    ) -> Result<BoxStream<'static, Result<PcmFrame>>>;

    /// Optional delivery instructions sent separately from the spoken words.
    async fn synthesize_directed(
        &self,
        _text: &str,
        _instructions: &str,
        _cancellation: CancellationToken,
    ) -> Result<BoxStream<'static, Result<SpeechEvent>>> {
        Err(Error::Unsupported(
            "speech output does not accept delivery instructions".into(),
        ))
    }

    /// Optional original-text alignment. Times are relative to this synthesis
    /// request, byte offsets are UTF-8 boundaries in the supplied text.
    async fn synthesize_timed(
        &self,
        text: &str,
        cancellation: CancellationToken,
    ) -> Result<BoxStream<'static, Result<SpeechEvent>>> {
        Ok(self
            .synthesize(text, cancellation)
            .await?
            .map(|r| r.map(SpeechEvent::Audio))
            .boxed())
    }
}

#[derive(Clone, Debug)]
pub struct SpeechTiming {
    pub text_end: usize,
    pub end_ms: u64,
}
#[derive(Clone, Debug)]
pub enum SpeechEvent {
    Audio(PcmFrame),
    Timing(Vec<SpeechTiming>),
}
pub struct HttpSpeechOutput {
    pub speech: Speech,
    pub model: String,
    pub voice: String,
    pub elevenlabs: bool,
}
#[async_trait]
impl SpeechOutput for HttpSpeechOutput {
    async fn synthesize_directed(
        &self,
        text: &str,
        instructions: &str,
        cancellation: CancellationToken,
    ) -> Result<BoxStream<'static, Result<SpeechEvent>>> {
        if self.elevenlabs {
            return Err(Error::Unsupported(
                "ElevenLabs uses inline audio tags".into(),
            ));
        }
        Ok(self
            .speech
            .speak_with_instructions(
                text,
                &self.model,
                &self.voice,
                Some(instructions),
                cancellation,
            )
            .await?
            .map(|r| r.map(SpeechEvent::Audio))
            .boxed())
    }

    async fn synthesize_timed(
        &self,
        text: &str,
        cancellation: CancellationToken,
    ) -> Result<BoxStream<'static, Result<SpeechEvent>>> {
        if self.elevenlabs {
            self.speech
                .speak_elevenlabs_timed(text, &self.model, &self.voice, 24000, cancellation)
                .await
        } else {
            Ok(self
                .synthesize(text, cancellation)
                .await?
                .map(|r| r.map(SpeechEvent::Audio))
                .boxed())
        }
    }
    async fn synthesize(
        &self,
        text: &str,
        cancellation: CancellationToken,
    ) -> Result<BoxStream<'static, Result<PcmFrame>>> {
        if self.elevenlabs {
            self.speech
                .speak_elevenlabs(text, &self.model, &self.voice, 24000, cancellation)
                .await
        } else {
            self.speech
                .speak(text, &self.model, &self.voice, cancellation)
                .await
        }
    }
}
pub struct DeepgramAura {
    pub speech: Speech,
    pub model: String,
}
#[async_trait]
impl SpeechOutput for DeepgramAura {
    async fn synthesize(
        &self,
        text: &str,
        cancellation: CancellationToken,
    ) -> Result<BoxStream<'static, Result<PcmFrame>>> {
        self.speech
            .speak_deepgram(text, &self.model, cancellation)
            .await
    }
}
/// A short audible tone per segment; deliberately does not pretend to synthesize speech.
pub struct MockSpeechOutput;
#[async_trait]
impl SpeechOutput for MockSpeechOutput {
    async fn synthesize(
        &self,
        _: &str,
        cancellation: CancellationToken,
    ) -> Result<BoxStream<'static, Result<PcmFrame>>> {
        crate::error::check_cancel(&cancellation)?;
        let samples = (0..4800)
            .map(|i| ((i as f32 * 440.0 * std::f32::consts::TAU / 24000.0).sin() * 1500.0) as i16)
            .collect();
        Ok(futures_util::stream::once(async {
            Ok(PcmFrame {
                samples,
                sample_rate: 24000,
            })
        })
        .boxed())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn flux_upgrade_errors_keep_diagnostics_without_credentials() {
        use tokio_tungstenite::tungstenite::http::Response;
        let response = Response::builder()
            .status(402)
            .header("dg-request-id", "test-request")
            .header("dg-error", "Insufficient credits for test-key")
            .header("authorization", "private")
            .body(None)
            .unwrap();
        let Error::Http { status, body } =
            flux_connection_error(WsError::Http(Box::new(response)), "test-key")
        else {
            panic!("missing status")
        };
        assert_eq!(status, 402);
        assert!(body.contains("Insufficient credits"));
        assert!(body.contains("test-request"));
        assert!(!body.contains("private"));
        assert!(!body.contains("test-key"));
    }

    #[tokio::test]
    async fn closing_a_flux_session_preserves_its_callers_cancellation_token() {
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let endpoint = reqwest::Url::parse(&format!(
            "ws://{}/v2/listen",
            listener.local_addr().unwrap()
        ))
        .unwrap();
        let server = tokio::spawn(async move {
            let (socket, _) = listener.accept().await.unwrap();
            let mut socket = tokio_tungstenite::accept_async(socket).await.unwrap();
            assert!(
                matches!(socket.next().await, Some(Ok(WsMessage::Binary(pcm))) if pcm.len() == 2)
            );
            assert!(matches!(socket.next().await, Some(Ok(WsMessage::Close(_)))));
        });
        let parent = CancellationToken::new();
        let mut session = DeepgramFlux {
            api_key: "test".into(),
            model: "flux".into(),
            sample_rate: 24000,
        }
        .connect_to(endpoint, parent.clone())
        .await
        .unwrap();
        session
            .input
            .append(&PcmFrame {
                sample_rate: 24000,
                samples: vec![1],
            })
            .await
            .unwrap();
        session.input.close().await.unwrap();
        server.await.unwrap();
        assert!(
            !parent.is_cancelled(),
            "closing one transcription stopped its siblings"
        );
        assert!(session.events.next().await.is_none());
        assert!(matches!(
            session.input.end_turn().await,
            Err(Error::Cancelled)
        ));
    }

    #[tokio::test]
    async fn a_stalled_flux_write_stops_subsequent_input() {
        let input = FluxInput {
            sink: Mutex::new(Box::pin(futures_util::sink::unfold(
                (),
                |(), _: WsMessage| std::future::pending::<Result<()>>(),
            ))),
            rate: 24000,
            cancellation: CancellationToken::new(),
        };
        assert!(matches!(input.end_turn().await, Err(Error::Protocol(_))));
        assert!(matches!(input.end_turn().await, Err(Error::Cancelled)));
    }

    #[test]
    fn flux_commits_only_end_of_turn_and_reports_errors() {
        let start = decode_flux_events(Ok(
            json!({"event":"StartOfTurn","turn_index":7,"transcript":"wait"}),
        ));
        assert!(
            matches!(start.as_slice(), [Ok(TranscriptionEvent::Started { .. }), Ok(TranscriptionEvent::Transcript { text, committed: false, .. })] if text == "wait")
        );
        for event in ["Update", "EagerEndOfTurn", "TurnResumed", "EndOfTurn"] {
            let decoded = decode_flux_events(Ok(
                json!({"type":"TurnInfo","event":event,"turn_index":7,"transcript":"hello"}),
            ));
            assert_eq!(
                matches!(
                    decoded.as_slice(),
                    [Ok(TranscriptionEvent::Transcript {
                        committed: true,
                        ..
                    })]
                ),
                event == "EndOfTurn"
            );
        }
        for invalid in [
            json!({"type":"Error","description":"bad format"}),
            json!({"event":"Update"}),
        ] {
            assert!(matches!(
                decode_flux_events(Ok(invalid)).as_slice(),
                [Err(_)]
            ));
        }
        assert!(matches!(
            decode_flux_events(Ok(json!({"event":"StartOfTurn","turn_index":8}))).as_slice(),
            [Ok(TranscriptionEvent::Started { .. })]
        ));
    }
}
