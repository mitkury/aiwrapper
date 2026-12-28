//! Persistent development host: one process per browser session, bounded NDJSON I/O.
#[path = "support/backchannel.rs"]
mod backchannel;
#[path = "support/listener.rs"]
mod listener;
#[path = "support/speech.rs"]
mod speech_config;
mod support;

use aiwrapper::{live::*, speech::*, speech_stream::*, *};
use serde::Deserialize;
use serde_json::{Value, json};
use speech_config::SpeechProvider;
use std::{collections::BTreeMap, sync::Arc, time::Duration};
use support::{env, language_config};
use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader};

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Config {
    offline: bool,
    #[serde(default)]
    camera_context: CameraContext,
    camera_frame_limit: Option<usize>,
    #[serde(default)]
    live: bool,
    sdp: Option<String>,
    #[serde(default)]
    microphone: bool,
    #[serde(default)]
    adaptive_interruptions: bool,
    listener_instructions: Option<String>,
    provider: Provider,
    model: String,
    #[serde(default)]
    stt_model: String,
    tts: Option<SpeechProvider>,
    #[serde(default)]
    tts_model: String,
    #[serde(default)]
    voice: String,
    #[serde(default)]
    instructions: Option<String>,
}
#[derive(Deserialize)]
#[serde(tag = "type", rename_all = "kebab-case")]
enum Command {
    Text {
        text: String,
    },
    Audio {
        samples: Vec<i16>,
        #[serde(default)]
        playing: bool,
    },
    Image {
        data: String,
        mime: String,
        #[serde(default)]
        id: Option<u64>,
        #[serde(default, rename = "capturedAtMs")]
        captured_at_ms: Option<u64>,
    },
    Interrupt,
    Played {
        item: String,
        index: usize,
        ms: u64,
    },
    PlaybackStopped {
        item: String,
    },
    EndAudio,
    Close,
}
fn key(name: &str) -> Result<String> {
    env(name).ok_or_else(|| Error::Invalid(format!("{name} is not configured")))
}
async fn write(value: Value) -> Result<()> {
    let mut bytes = serde_json::to_vec(&value)?;
    bytes.push(b'\n');
    tokio::time::timeout(Duration::from_secs(5), async {
        let mut stdout = tokio::io::stdout();
        stdout.write_all(&bytes).await?;
        stdout.flush().await
    })
    .await
    .map_err(|_| Error::Protocol("browser stopped reading events".into()))?
    .map_err(|e| Error::Protocol(e.to_string()))
}
async fn line(reader: &mut BufReader<tokio::io::Stdin>) -> Result<Option<String>> {
    let mut bytes = vec![];
    loop {
        let available = reader
            .fill_buf()
            .await
            .map_err(|e| Error::Protocol(e.to_string()))?;
        if available.is_empty() {
            return if bytes.is_empty() {
                Ok(None)
            } else {
                Err(Error::Invalid("truncated host command".into()))
            };
        }
        let end = available.iter().position(|b| *b == b'\n');
        let count = end.map_or(available.len(), |i| i + 1);
        if bytes.len() + count > 3 * 1024 * 1024 {
            return Err(Error::Invalid("host command exceeds 3 MiB".into()));
        }
        bytes.extend_from_slice(&available[..count]);
        reader.consume(count);
        if end.is_some() {
            return String::from_utf8(bytes)
                .map(Some)
                .map_err(|_| Error::Invalid("host command is not UTF-8".into()));
        }
    }
}
#[tokio::main]
async fn main() {
    if let Err(error) = run().await {
        let _ = write(error_packet(&error)).await;
        std::process::exit(1);
    }
}
fn error_packet(error: &Error) -> Value {
    let (stage, cause) = match error {
        Error::Provider { stage, source } => (Some(stage), source.as_ref()),
        other => (None, other),
    };
    match cause {
        Error::Http { status, body } => {
            let mut body = serde_json::from_str::<Value>(body).unwrap_or_else(|_| json!(body));
            // Some authentication failures echo part of the credential in the message.
            if body["error"]["code"] == "invalid_api_key" {
                body["error"]["message"] = json!("The service rejected the configured API key.");
            }
            json!({
                "type": "error", "stage": stage, "message": format!("HTTP {status}"),
                "status": status, "body": body
            })
        }
        _ => json!({"type":"error", "stage":stage, "message":cause.to_string()}),
    }
}

async fn run() -> Result<()> {
    let mut reader = BufReader::new(tokio::io::stdin());
    let config: Config = serde_json::from_str(
        &line(&mut reader)
            .await?
            .ok_or_else(|| Error::Invalid("missing configuration".into()))?,
    )?;
    let cancel = CancellationToken::new();
    let tools = vec![
        Tool::new(
            "keep_silent",
            "Stay silent for this turn when no reply is needed, for example a filler, background remark, or a request to wait. Call this tool alone without spoken text. Keep listening for the next user input.",
            json!({"type":"object","properties":{},"additionalProperties":false}),
            |_, _| async { Ok(json!({"silent":true})) },
        ).silent(),
        support::get_time(),
        support::add(),
    ];
    let live = config.live;
    let definitions = tools.iter().map(|tool| tool.definition.clone()).collect();
    let mut detector =
        if config.adaptive_interruptions && config.microphone && !live && !config.offline {
            if config.stt_model != "flux-general-en" {
                return Err(Error::Invalid(
                    "Adaptive interruptions require English transcription".into(),
                ));
            }
            Some(backchannel::Detector::load()?)
        } else {
            None
        };
    let (session, mut listener, answer) =
        connect(config, definitions, cancel.clone(), detector.as_ref()).await?;
    let mut agent = LiveAgent::new(session, tools, Default::default())?;
    let sender = agent.sender();
    let profile = sender.input_profile();
    let finalize = sender.requires_finalization();
    if live {
        write(
            json!({"type":"model","event":{"type":"provider-state","state":{
                "kind":"connected", "runtime":"rust", "inputSampleRate":profile.sample_rate,
                "finalizeOnClose":finalize,
                "continuousAudio":profile.continuous_audio, "textInput":profile.text_input,
                "frameReceipts":profile.streaming_video && answer.is_none(), "sdp":answer
            }}}),
        )
        .await?;
    }
    // Input has its own task: waiting for a command reply must not stop event polling.
    let mut input = tokio::spawn(async move {
        loop {
            let Some(text) = line(&mut reader).await? else {
                break;
            };
            let command: Command = serde_json::from_str(&text)?;
            let result = match command {
                Command::Text { text } => sender.send_realtime_text(&text).await,
                Command::Audio { samples, playing } => {
                    if let Some(detector) = &mut detector {
                        detector.feed(&samples, playing)?;
                    }
                    sender
                        .append_audio(&PcmFrame {
                            samples,
                            sample_rate: profile
                                .sample_rate
                                .ok_or_else(|| Error::Invalid("microphone disabled".into()))?,
                        })
                        .await
                }
                Command::Image {
                    data,
                    mime,
                    id,
                    captured_at_ms,
                } => match (id, captured_at_ms) {
                    (Some(id), Some(captured_at_ms)) => {
                        sender
                            .append_camera_frame(&CameraFrame {
                                id,
                                captured_at_ms,
                                image: LiveImage {
                                    data,
                                    mime_type: mime,
                                },
                            })
                            .await
                    }
                    (None, None) => sender.append_image(&data, &mime).await,
                    _ => Err(Error::Invalid(
                        "camera frame requires both id and capturedAtMs".into(),
                    )),
                },
                Command::Interrupt => sender.interrupt().await,
                Command::Played { item, index, ms } => {
                    sender.truncate_audio(&item, index, ms).await
                }
                Command::PlaybackStopped { item } => sender.playback_stopped(&item).await,
                Command::EndAudio => sender.end_audio().await,
                Command::Close => break,
            };
            // A malformed command terminates this development session explicitly.
            result?;
        }
        Ok::<(), Error>(())
    });
    let result = async {
        loop {
            let events = tokio::select! {
                biased;
                result = &mut input => return result.map_err(|_| Error::Protocol("host input task failed".into()))?,
                events = agent.next_events() => events.map_err(|e| if live { e.at_stage(ProviderStage::Live) } else { e })?,
                packet = listener::next(&mut listener) => {
                    write(packet).await?;
                    continue;
                }
                _ = tokio::time::sleep(Duration::from_secs(1800)) => return Err(Error::Protocol("session idle timeout".into())),
            };
            let Some(events) = events else { return Ok(()) };
            for event in events {
                if let (Some(listener), LiveAgentEvent::Model { event }) = (&mut listener, &event)
                    && let Some(info) = listener.observe(event) {
                    write(info).await?;
                }
                write(serde_json::to_value(event)?).await?;
            }
        }
    }.await;
    input.abort();
    let closed = tokio::time::timeout(Duration::from_secs(3), agent.close()).await;
    cancel.cancel();
    result?;
    if finalize {
        closed
            .map_err(|_| Error::Protocol("Live shutdown timed out".into()))
            .and_then(|result| result)
            .map_err(|e| e.at_stage(ProviderStage::Live))?;
        write(json!({"type":"finalized"})).await?;
    }
    Ok(())
}

#[derive(Deserialize)]
struct VoiceInstructions {
    cascade: String,
    live: String,
    duplex: String,
    delivery: Vec<Delivery>,
}

#[derive(Deserialize)]
struct Delivery {
    provider: SpeechProvider,
    models: Vec<String>,
    prompt: String,
    cues: BTreeMap<String, Option<String>>,
}

async fn connect(
    config: Config,
    tools: Vec<ToolDefinition>,
    cancel: CancellationToken,
    detector: Option<&backchannel::Detector>,
) -> Result<(LiveSession, Option<listener::Listener>, Option<String>)> {
    let defaults: VoiceInstructions =
        serde_json::from_str(include_str!("voice-instructions.json"))?;
    if config
        .instructions
        .as_ref()
        .is_some_and(|s| s.encode_utf16().count() > 16000)
    {
        return Err(Error::Invalid(
            "system instructions exceed 16000 characters".into(),
        ));
    }
    if config.live {
        if config.offline {
            return Err(Error::Invalid(
                "native live models require provider access".into(),
            ));
        }
        let (provider, credential) = match config.provider {
            Provider::Openai => (LiveProvider::Openai, "OPENAI_API_KEY"),
            Provider::Google => (LiveProvider::Google, "GOOGLE_API_KEY"),
            _ => {
                return Err(Error::Invalid(
                    "Rust live voice supports OpenAI and Google".into(),
                ));
            }
        };
        let mut live = LiveConfig::new(provider, config.model, key(credential)?);
        if !config.voice.is_empty() {
            live.voice = config.voice;
        }
        live.tools = tools;
        let prompt = if live.is_duplex() || live.is_gpt_live() {
            if !config.microphone {
                return Err(Error::Invalid(format!(
                    "{} requires a microphone",
                    live.model
                )));
            }
            live.tools.retain(|tool| !tool.silent);
            defaults.duplex
        } else {
            defaults.live
        };
        live.instructions = config.instructions.unwrap_or(prompt);
        live.cancellation = cancel;
        if let Ok(endpoint) = std::env::var("AIWRAPPER_LIVE_ENDPOINT") {
            live.endpoint = endpoint;
        }
        if let Some(offer) = config.sdp {
            return live
                .connect_webrtc(&offer)
                .await
                .map(|(session, answer)| (session, None, Some(answer)))
                .map_err(|e| e.at_stage(ProviderStage::Live));
        }
        return live
            .connect()
            .await
            .map(|session| (session, None, None))
            .map_err(|e| e.at_stage(ProviderStage::Live));
    }
    let mut instructions = config.instructions.unwrap_or(defaults.cascade);
    let mut cues = BTreeMap::new();
    let mut cascade = if config.offline {
        CascadeConfig::new(
            Arc::new(MockLang::interactive()),
            Arc::new(MockSpeechOutput),
        )
    } else {
        let tts = config
            .tts
            .ok_or_else(|| Error::Invalid("Cascade requires a speech provider".into()))?;
        if config.tts_model.trim().is_empty()
            || (config.microphone && config.stt_model.trim().is_empty())
        {
            return Err(Error::Invalid(
                "Select a speech model for each enabled Cascade stage".into(),
            ));
        }
        if !instructions.trim().is_empty()
            && let Some(delivery) = defaults
                .delivery
                .into_iter()
                .find(|d| d.provider == tts && d.models.contains(&config.tts_model))
        {
            instructions.push_str("\n\n");
            instructions.push_str(&delivery.prompt);
            cues = delivery.cues;
        }
        let language = language_config(config.provider, config.model)
            .and_then(Lang::new)
            .map_err(|e| e.at_stage(ProviderStage::Language))?;
        let client = tts
            .client()
            .map_err(|e| e.at_stage(ProviderStage::Speech))?;
        let speech: Arc<dyn SpeechOutput> = match tts {
            SpeechProvider::Deepgram => Arc::new(DeepgramAura {
                speech: client,
                model: config.tts_model,
            }),
            SpeechProvider::Openai | SpeechProvider::Elevenlabs => {
                let elevenlabs = tts == SpeechProvider::Elevenlabs;
                let voice = if elevenlabs && config.voice.trim().is_empty() {
                    key("ELEVENLABS_VOICE_ID")?
                } else {
                    config.voice
                };
                Arc::new(HttpSpeechOutput {
                    speech: client,
                    model: config.tts_model,
                    voice,
                    elevenlabs,
                })
            }
        };
        CascadeConfig::new(Arc::new(language), speech)
    };
    cascade.cancellation = cancel.clone();
    cascade.camera_context = config.camera_context;
    if let Some(limit) = config.camera_frame_limit {
        cascade.camera_frame_limit = limit;
    }
    cascade.capture_requests = true;
    cascade.conversation.instructions = instructions;
    cascade.tools = tools;
    if !config.offline && config.microphone {
        let mut transcription = DeepgramFlux {
            api_key: key("DEEPGRAM_API_KEY")?,
            model: config.stt_model.clone(),
            sample_rate: if detector.is_some() { 16000 } else { 24000 },
        }
        .connect(cancel.clone())
        .await
        .map_err(|e| e.at_stage(ProviderStage::Transcription))?;
        if let Some(detector) = detector {
            detector.filter(&mut transcription);
        }
        cascade.transcription = Some(transcription);
    }
    let listener = match config.listener_instructions {
        Some(prompt)
            if !config.offline && config.microphone && config.stt_model == "flux-general-en" =>
        {
            if prompt.trim().is_empty() || prompt.len() > 4096 {
                return Err(Error::Invalid(
                    "Listener instructions must be 1–4096 bytes".into(),
                ));
            }
            Some(listener::Listener::new(&cascade, prompt))
        }
        _ => None,
    };
    Ok((cascade.connect_with_speech_cues(cues)?, listener, None))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn credential_errors_omit_echoed_key_but_keep_provider_diagnostics() {
        let error = Error::Http {
            status: 401,
            body: json!({"error":{"code":"invalid_api_key","message":"bad key example-secret"}})
                .to_string(),
        }
        .at_stage(ProviderStage::Speech);
        let packet = error_packet(&error);
        assert!(!packet.to_string().contains("example-secret"));
        assert_eq!(packet["body"]["error"]["code"], "invalid_api_key");
        assert_eq!(packet["stage"], "speech");
    }
}
