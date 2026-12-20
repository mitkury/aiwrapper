//! Batch transcription and PCM synthesis. Capture, resampling, playback and
//! realtime media transports belong to the host.
use crate::speech_stream::{SpeechEvent, SpeechTiming};
use crate::*;
use base64::{Engine, engine::general_purpose::STANDARD};
use futures_util::{StreamExt, stream::BoxStream};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use std::{collections::BTreeMap, sync::Arc};

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PcmFrame {
    pub samples: Vec<i16>,
    pub sample_rate: u32,
}
impl PcmFrame {
    pub fn bytes(&self) -> Vec<u8> {
        self.samples.iter().flat_map(|s| s.to_le_bytes()).collect()
    }
    pub fn validate(&self) -> Result<()> {
        if !(8000..=192000).contains(&self.sample_rate) {
            return Err(Error::Invalid("invalid PCM sample rate".into()));
        }
        Ok(())
    }
    pub fn wav(&self) -> Result<Vec<u8>> {
        self.validate()?;
        let bytes = self.bytes();
        let length =
            u32::try_from(bytes.len()).map_err(|_| Error::Invalid("audio too large".into()))?;
        let size = length
            .checked_add(36)
            .ok_or_else(|| Error::Invalid("audio too large".into()))?;
        let mut out = b"RIFF".to_vec();
        out.extend(size.to_le_bytes());
        out.extend(b"WAVEfmt ");
        out.extend(16u32.to_le_bytes());
        out.extend(1u16.to_le_bytes());
        out.extend(1u16.to_le_bytes());
        out.extend(self.sample_rate.to_le_bytes());
        out.extend((self.sample_rate * 2).to_le_bytes());
        out.extend(2u16.to_le_bytes());
        out.extend(16u16.to_le_bytes());
        out.extend(b"data");
        out.extend(length.to_le_bytes());
        out.extend(bytes);
        Ok(out)
    }
}

pub struct Speech {
    pub on_usage: Option<UsageHandler>,
    transport: Arc<dyn HttpTransport>,
    pub api_key: String,
    pub base_url: String,
}
impl Speech {
    pub fn new(api_key: impl Into<String>, base_url: impl Into<String>) -> Result<Self> {
        Ok(Self::with_transport(
            api_key,
            base_url,
            Arc::new(ReqwestTransport::new()?),
        ))
    }
    pub fn with_transport(
        api_key: impl Into<String>,
        base_url: impl Into<String>,
        transport: Arc<dyn HttpTransport>,
    ) -> Self {
        Self {
            on_usage: None,
            transport,
            api_key: api_key.into(),
            base_url: base_url.into(),
        }
    }
    pub fn with_usage_handler(mut self, handler: UsageHandler) -> Self {
        self.on_usage = Some(handler);
        self
    }
    fn report(&self, provider: &str, model: &str, raw: Option<&Value>) {
        if let Some(raw) = raw.filter(|u| u.is_object()) {
            crate::usage::emit_usage(
                &self.on_usage,
                UsageEvent::new(provider, model, "transcription", raw.clone()),
            );
        }
    }
    async fn send(
        &self,
        path: &str,
        body: Vec<u8>,
        headers: BTreeMap<String, String>,
        cancellation: &CancellationToken,
    ) -> Result<HttpResponse> {
        let response = tokio::select! {
            biased;
            _ = cancellation.cancelled() => return Err(Error::Cancelled),
            response = self.transport.send(HttpRequest { url:format!("{}{path}",self.base_url.trim_end_matches('/')),body,headers }) => response?,
        };
        if !(200..300).contains(&response.status) {
            let status = response.status;
            let body = tokio::select! {
                _ = cancellation.cancelled() => return Err(Error::Cancelled),
                body = crate::transport::read_body(response,65536) => body?,
            };
            return Err(Error::Http {
                status,
                body: String::from_utf8_lossy(&body).into_owned(),
            });
        }
        Ok(response)
    }
    /// OpenAI-compatible file transcription; model and optional language are explicit.
    pub async fn transcribe(
        &self,
        audio: &PcmFrame,
        model: &str,
        language: Option<&str>,
        cancellation: &CancellationToken,
    ) -> Result<String> {
        if audio.samples.len() > 12_000_000 {
            return Err(Error::Invalid("transcription audio exceeds 24 MB".into()));
        }
        // Boundary has no user-controlled header values. Text fields remain body data.
        let boundary = "aiwrapper-native-wav-6f341b09";
        let mut body = Vec::new();
        for (name, value) in [("model", Some(model)), ("language", language)] {
            if let Some(value) = value {
                body.extend(format!("--{boundary}\r\nContent-Disposition: form-data; name=\"{name}\"\r\n\r\n{value}\r\n").bytes());
            }
        }
        body.extend(format!("--{boundary}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"audio.wav\"\r\nContent-Type: audio/wav\r\n\r\n").bytes());
        body.extend(audio.wav()?);
        body.extend(format!("\r\n--{boundary}--\r\n").bytes());
        let headers = BTreeMap::from([
            ("authorization".into(), format!("Bearer {}", self.api_key)),
            (
                "content-type".into(),
                format!("multipart/form-data; boundary={boundary}"),
            ),
        ]);
        let response = self
            .send("/audio/transcriptions", body, headers, cancellation)
            .await?;
        let bytes = tokio::select! {
            _ = cancellation.cancelled() => return Err(Error::Cancelled),
            bytes = crate::transport::read_body(response,8*1024*1024) => bytes?,
        };
        let value: Value = serde_json::from_slice(&bytes)?;
        self.report("openai", model, value.get("usage"));
        value["text"]
            .as_str()
            .map(str::to_owned)
            .ok_or_else(|| Error::Protocol("transcription text missing".into()))
    }
    /// Google Cloud Speech-to-Text synchronous recognition.
    pub async fn transcribe_google(
        &self,
        audio: &PcmFrame,
        language: &str,
        cancellation: &CancellationToken,
    ) -> Result<String> {
        audio.validate()?;
        if audio.samples.len() > audio.sample_rate as usize * 60 {
            return Err(Error::Invalid(
                "synchronous Google transcription is limited to 60 seconds".into(),
            ));
        }
        let body = json!({"config":{"encoding":"LINEAR16","sampleRateHertz":audio.sample_rate,"languageCode":language},"audio":{"content":STANDARD.encode(audio.bytes())}});
        let headers = BTreeMap::from([
            ("x-goog-api-key".into(), self.api_key.clone()),
            ("content-type".into(), "application/json".into()),
        ]);
        let response = self
            .send(
                "/speech:recognize",
                serde_json::to_vec(&body)?,
                headers,
                cancellation,
            )
            .await?;
        let bytes = tokio::select! {
            _ = cancellation.cancelled() => return Err(Error::Cancelled),
            bytes = crate::transport::read_body(response,8*1024*1024) => bytes?,
        };
        let value: Value = serde_json::from_slice(&bytes)?;
        if let Some(billed) = value.get("totalBilledTime") {
            self.report(
                "google",
                "speech-to-text",
                Some(&json!({"totalBilledTime":billed})),
            );
        }
        Ok(value["results"]
            .as_array()
            .into_iter()
            .flatten()
            .filter_map(|r| r["alternatives"][0]["transcript"].as_str())
            .collect::<Vec<_>>()
            .join(" "))
    }
    /// Gemini file transcription. Accept the recorded encoding without a PCM
    /// conversion; dedicated transcription models return audioTranscription.
    pub async fn transcribe_gemini(
        &self,
        audio: &[u8],
        mime_type: &str,
        model: &str,
        cancellation: &CancellationToken,
    ) -> Result<String> {
        if audio.is_empty() || audio.len() > 10 * 1024 * 1024 {
            return Err(Error::Invalid(
                "transcription requires 1 byte to 10 MiB of audio".into(),
            ));
        }
        let mime_type = mime_type.split(';').next().unwrap_or("");
        if !mime_type.starts_with("audio/")
            || !model
                .bytes()
                .all(|c| c.is_ascii_alphanumeric() || b"-_.".contains(&c))
            || model.is_empty()
        {
            return Err(Error::Invalid(
                "invalid transcription MIME type or model".into(),
            ));
        }
        let body = json!({"contents":[{"role":"user","parts":[
            {"inlineData":{"mimeType":mime_type,"data":STANDARD.encode(audio)}},
            {"text":"Transcribe this audio verbatim. Reply with the transcript only."}
        ]}]});
        let response = self
            .send(
                &format!("/models/{model}:generateContent"),
                serde_json::to_vec(&body)?,
                BTreeMap::from([
                    ("x-goog-api-key".into(), self.api_key.clone()),
                    ("content-type".into(), "application/json".into()),
                ]),
                cancellation,
            )
            .await?;
        let bytes = tokio::select! {
            _ = cancellation.cancelled() => return Err(Error::Cancelled),
            bytes = crate::transport::read_body(response, 8*1024*1024) => bytes?,
        };
        let value: Value = serde_json::from_slice(&bytes)?;
        self.report("google", model, value.get("usageMetadata"));
        let candidate = value["candidates"].get(0).ok_or_else(|| {
            Error::Protocol("transcription response did not include a candidate".into())
        })?;
        let text: String = candidate["content"]["parts"]
            .as_array()
            .into_iter()
            .flatten()
            .filter_map(|part| {
                part["audioTranscription"]["text"]
                    .as_str()
                    .or(part["text"].as_str())
            })
            .collect::<String>()
            .trim()
            .into();
        // Silent audio finishes normally with no content; any other finish
        // without text (SAFETY, RECITATION, ...) is a failure.
        let finish = candidate["finishReason"].as_str();
        if text.is_empty() && finish != Some("STOP") {
            return Err(Error::Protocol(format!(
                "transcription response did not include text (finishReason {})",
                finish.unwrap_or("missing")
            )));
        }
        Ok(text)
    }
    /// OpenAI PCM synthesis, mono 24 kHz. Drop the stream to cancel network I/O.
    pub async fn speak(
        &self,
        text: &str,
        model: &str,
        voice: &str,
        cancellation: CancellationToken,
    ) -> Result<BoxStream<'static, Result<PcmFrame>>> {
        self.speak_with_instructions(text, model, voice, None, cancellation)
            .await
    }
    pub(crate) async fn speak_with_instructions(
        &self,
        text: &str,
        model: &str,
        voice: &str,
        instructions: Option<&str>,
        cancellation: CancellationToken,
    ) -> Result<BoxStream<'static, Result<PcmFrame>>> {
        let headers = BTreeMap::from([
            ("authorization".into(), format!("Bearer {}", self.api_key)),
            ("content-type".into(), "application/json".into()),
        ]);
        let mut body = json!({"model":model,"input":text,"voice":voice,"response_format":"pcm"});
        if let Some(instructions) = instructions {
            body["instructions"] = json!(instructions);
        }
        let response = self
            .send(
                "/audio/speech",
                serde_json::to_vec(&body)?,
                headers,
                &cancellation,
            )
            .await?;
        Ok(pcm_stream(response, 24000, cancellation))
    }
    /// Deepgram Aura chooses the voice through its model ID and streams raw mono PCM.
    pub async fn speak_deepgram(
        &self,
        text: &str,
        model: &str,
        cancellation: CancellationToken,
    ) -> Result<BoxStream<'static, Result<PcmFrame>>> {
        let headers = BTreeMap::from([
            ("authorization".into(), format!("Token {}", self.api_key)),
            ("content-type".into(), "application/json".into()),
        ]);
        if model.is_empty()
            || !model
                .bytes()
                .all(|c| c.is_ascii_alphanumeric() || c == b'-')
        {
            return Err(Error::Invalid("invalid Deepgram voice model ID".into()));
        }
        let path =
            format!("/speak?model={model}&encoding=linear16&sample_rate=24000&container=none");
        let response = self
            .send(
                &path,
                serde_json::to_vec(&json!({"text":text}))?,
                headers,
                &cancellation,
            )
            .await?;
        Ok(pcm_stream(response, 24000, cancellation))
    }
    pub async fn speak_elevenlabs(
        &self,
        text: &str,
        model: &str,
        voice: &str,
        sample_rate: u32,
        cancellation: CancellationToken,
    ) -> Result<BoxStream<'static, Result<PcmFrame>>> {
        let response = self
            .elevenlabs_response(text, model, voice, sample_rate, false, &cancellation)
            .await?;
        Ok(pcm_stream(response, sample_rate, cancellation))
    }
    /// Streaming PCM with original-text timing for playback reconciliation.
    pub async fn speak_elevenlabs_timed(
        &self,
        text: &str,
        model: &str,
        voice: &str,
        sample_rate: u32,
        cancellation: CancellationToken,
    ) -> Result<BoxStream<'static, Result<SpeechEvent>>> {
        let response = self
            .elevenlabs_response(text, model, voice, sample_rate, true, &cancellation)
            .await?;
        Ok(timed_elevenlabs_stream(
            response,
            text.to_owned(),
            sample_rate,
            cancellation,
        ))
    }
    async fn elevenlabs_response(
        &self,
        text: &str,
        model: &str,
        voice: &str,
        sample_rate: u32,
        timed: bool,
        cancellation: &CancellationToken,
    ) -> Result<HttpResponse> {
        if ![8000, 16000, 22050, 24000, 44100, 48000].contains(&sample_rate)
            || !voice
                .bytes()
                .all(|c| c.is_ascii_alphanumeric() || c == b'_')
            || voice.is_empty()
        {
            return Err(Error::Invalid(
                "invalid ElevenLabs voice or PCM rate".into(),
            ));
        }
        let headers = BTreeMap::from([
            ("xi-api-key".into(), self.api_key.clone()),
            ("content-type".into(), "application/json".into()),
        ]);
        let suffix = if timed { "/with-timestamps" } else { "" };
        let path =
            format!("/text-to-speech/{voice}/stream{suffix}?output_format=pcm_{sample_rate}");
        let response = self
            .send(
                &path,
                serde_json::to_vec(&json!({"text":text,"model_id":model}))?,
                headers,
                cancellation,
            )
            .await?;
        if let Some(cost) = response
            .headers
            .get("character-cost")
            .and_then(|c| c.parse::<f64>().ok())
            .filter(|c| c.is_finite() && *c >= 0.0)
        {
            let mut event = UsageEvent::new(
                "elevenlabs",
                model,
                "speech-synthesis",
                json!({"characterCost":cost}),
            );
            event.request_id = response.headers.get("request-id").cloned();
            crate::usage::emit_usage(&self.on_usage, event);
        }
        Ok(response)
    }
}
/// Little-endian 16-bit samples; callers reject or retain an odd trailing byte.
pub(crate) fn pcm_samples(bytes: &[u8]) -> Vec<i16> {
    bytes
        .as_chunks::<2>()
        .0
        .iter()
        .map(|b| i16::from_le_bytes(*b))
        .collect()
}
fn pcm_stream(
    response: HttpResponse,
    sample_rate: u32,
    cancellation: CancellationToken,
) -> BoxStream<'static, Result<PcmFrame>> {
    let state = (response.body, Vec::new(), cancellation);
    futures_util::stream::try_unfold(state, move |(mut body, mut pending, cancel)| async move {
        loop {
            let chunk = tokio::select! {
                biased;
                _ = cancel.cancelled() => return Err(Error::Cancelled),
                chunk = body.next() => chunk,
            };
            let Some(bytes) = chunk else {
                if !pending.is_empty() {
                    return Err(Error::Protocol("truncated PCM sample".into()));
                }
                return Ok(None);
            };
            pending.extend(bytes?);
            if pending.len() >= 2 {
                let samples = pcm_samples(&pending);
                pending.drain(..samples.len() * 2);
                return Ok(Some((
                    PcmFrame {
                        samples,
                        sample_rate,
                    },
                    (body, pending, cancel),
                )));
            }
        }
    })
    .boxed()
}

enum Alignment {
    Tracking {
        text: String,
        offset: usize,
        last_ms: u64,
    },
    Unavailable,
}

impl Alignment {
    fn advance(&mut self, alignment: &Value, has_audio: bool) -> Result<Vec<SpeechTiming>> {
        let Self::Tracking {
            text,
            offset,
            last_ms,
        } = self
        else {
            return Ok(vec![]);
        };
        // After a gap, even matching characters could belong to a later word.
        if alignment.is_null() {
            if has_audio {
                *self = Self::Unavailable;
            }
            return Ok(vec![]);
        }
        let chars = alignment["characters"]
            .as_array()
            .ok_or_else(|| Error::Protocol("ElevenLabs alignment characters missing".into()))?;
        let ends = alignment["character_end_times_seconds"]
            .as_array()
            .ok_or_else(|| Error::Protocol("ElevenLabs alignment times missing".into()))?;
        if chars.len() != ends.len() {
            return Err(Error::Protocol(
                "ElevenLabs alignment lengths differ".into(),
            ));
        }
        let mut points = Vec::with_capacity(chars.len());
        for (ch, end) in chars.iter().zip(ends) {
            let ch = ch
                .as_str()
                .ok_or_else(|| Error::Protocol("invalid alignment character".into()))?;
            let seconds = end
                .as_f64()
                .filter(|n| (0.0..=3600.0).contains(n))
                .ok_or_else(|| Error::Protocol("invalid alignment time".into()))?;
            let ms = (seconds * 1000.0).ceil() as u64;
            if ch.is_empty() || !text[*offset..].starts_with(ch) || ms < *last_ms {
                *self = Self::Unavailable;
                break;
            }
            *offset += ch.len();
            *last_ms = ms;
            points.push(SpeechTiming {
                text_end: *offset,
                end_ms: ms,
            });
        }
        if has_audio && points.is_empty() {
            *self = Self::Unavailable;
        }
        Ok(points)
    }
}

fn timed_elevenlabs_stream(
    response: HttpResponse,
    text: String,
    rate: u32,
    cancel: CancellationToken,
) -> BoxStream<'static, Result<SpeechEvent>> {
    // An extra newline also terminates a final NDJSON record without a delimiter.
    let body = response
        .body
        .chain(futures_util::stream::iter([Ok(vec![b'\n'])]));
    let alignment = Alignment::Tracking {
        text,
        offset: 0,
        last_ms: 0,
    };
    struct State {
        body: BoxStream<'static, Result<Vec<u8>>>,
        chunk: Vec<u8>,
        offset: usize,
        line: Vec<u8>,
        alignment: Alignment,
        audio: Option<PcmFrame>,
        cancel: CancellationToken,
    }
    let state = State {
        body: body.boxed(),
        chunk: vec![],
        offset: 0,
        line: vec![],
        alignment,
        audio: None,
        cancel,
    };
    futures_util::stream::try_unfold(state, move |mut s| async move {
        loop {
            crate::error::check_cancel(&s.cancel)?;
            if let Some(frame) = s.audio.take() {
                return Ok(Some((SpeechEvent::Audio(frame), s)));
            }
            if s.offset == s.chunk.len() {
                let chunk = tokio::select! {
                    biased;
                    _ = s.cancel.cancelled() => return Err(Error::Cancelled),
                    chunk = s.body.next() => chunk,
                };
                let Some(bytes) = chunk else { return Ok(None) };
                s.chunk = bytes?;
                s.offset = 0;
                continue;
            }
            let rest = &s.chunk[s.offset..];
            let end = rest
                .iter()
                .position(|b| *b == b'\n')
                .map_or(rest.len(), |i| i + 1);
            if s.line.len() + end > 8 * 1024 * 1024 {
                return Err(Error::Protocol("speech event exceeds 8 MiB".into()));
            }
            s.line.extend_from_slice(&rest[..end]);
            s.offset += end;
            if s.line.last() != Some(&b'\n') {
                continue;
            }
            if s.line.iter().all(u8::is_ascii_whitespace) {
                s.line.clear();
                continue;
            }
            let v: Value = serde_json::from_slice(&s.line)?;
            s.line.clear();
            if let Some(error) = v.get("error") {
                return Err(Error::Protocol(format!("ElevenLabs: {error}")));
            }
            let audio = v["audio_base64"]
                .as_str()
                .ok_or_else(|| Error::Protocol("ElevenLabs audio missing".into()))?;
            let bytes = STANDARD
                .decode(audio)
                .map_err(|_| Error::Protocol("invalid ElevenLabs audio base64".into()))?;
            if bytes.len() % 2 != 0 {
                return Err(Error::Protocol("truncated PCM sample".into()));
            }
            if !bytes.is_empty() {
                s.audio = Some(PcmFrame {
                    samples: pcm_samples(&bytes),
                    sample_rate: rate,
                });
            }
            let points = s.alignment.advance(&v["alignment"], s.audio.is_some())?;
            if !points.is_empty() {
                return Ok(Some((SpeechEvent::Timing(points), s)));
            }
        }
    })
    .boxed()
}
