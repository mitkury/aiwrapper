//! Persistent development host: one process per browser session, bounded NDJSON I/O.
#[path = "support/speech.rs"]
mod speech_config;
mod support;

use aiwrapper::{live::*, speech::*, speech_stream::*, *};
use serde::Deserialize;
use serde_json::{Value, json};
use speech_config::SpeechProvider;
use std::{sync::Arc, time::Duration};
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
    #[serde(default)]
    microphone: bool,
    provider: Provider,
    model: String,
    stt_model: String,
    tts: SpeechProvider,
    tts_model: String,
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
    tokio::io::stdout()
        .write_all(&bytes)
        .await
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
        Error::Http { status, body } => json!({
            "type": "error",
            "stage": stage,
            "message": format!("HTTP {status}"),
            "status": status,
            "body": serde_json::from_str::<Value>(body).unwrap_or_else(|_| json!(body)),
        }),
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
        Tool::new(
            "get_time",
            "Get the current Unix time",
            json!({"type":"object","properties":{},"additionalProperties":false}),
            |_, _| async {
                Ok(
                    json!({"unixSeconds":std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap_or_default().as_secs()}),
                )
            },
        ),
        Tool::new(
            "add",
            "Add two numbers",
            json!({"type":"object","properties":{"a":{"type":"number"},"b":{"type":"number"}},"required":["a","b"],"additionalProperties":false}),
            |v, _| async move { Ok(json!(v["a"].as_f64().unwrap() + v["b"].as_f64().unwrap())) },
        ),
    ];
    let live = config.live;
    let definitions = tools.iter().map(|tool| tool.definition.clone()).collect();
    let session = connect(config, definitions, cancel.clone()).await?;
    let mut agent = LiveAgent::new(session, tools, Default::default())?;
    let sender = agent.sender();
    let input_sample_rate = sender.input_sample_rate();
    if live {
        write(json!({"type":"model","event":{"type":"provider-state","state":{"kind":"connected","runtime":"rust","inputSampleRate":input_sample_rate}}})).await?;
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
                Command::Audio { samples } => {
                    sender
                        .append_audio(&PcmFrame {
                            samples,
                            sample_rate: input_sample_rate,
                        })
                        .await
                }
                Command::Image {
                    data,
                    mime,
                    id,
                    captured_at_ms,
                } => match (id, captured_at_ms) {
                    (Some(id), Some(captured_at_ms)) if !live => {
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
                    (None, None) | (Some(_), Some(_)) => sender.append_image(&data, &mime).await,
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
                _ = tokio::time::sleep(Duration::from_secs(1800)) => return Err(Error::Protocol("session idle timeout".into())),
            };
            let Some(events) = events else { return Ok(()) };
            for event in events {
                tokio::time::timeout(Duration::from_secs(5), write(serde_json::to_value(event)?))
                    .await.map_err(|_| Error::Protocol("browser stopped reading events".into()))??;
            }
        }
    }.await;
    input.abort();
    cancel.cancel();
    let _ = tokio::time::timeout(Duration::from_secs(3), agent.close()).await;
    result
}

async fn connect(
    config: Config,
    tools: Vec<ToolDefinition>,
    cancel: CancellationToken,
) -> Result<LiveSession> {
    let instructions = match config.instructions {
        Some(text) => text,
        None => {
            let defaults: Value = serde_json::from_str(include_str!("voice-instructions.json"))?;
            defaults[if config.live { "live" } else { "cascade" }]
                .as_str()
                .ok_or_else(|| Error::Invalid("default instructions missing".into()))?
                .to_owned()
        }
    };
    if instructions.encode_utf16().count() > 16000 {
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
        live.voice = config.voice;
        live.instructions = instructions;
        live.tools = tools;
        live.cancellation = cancel;
        if let Ok(endpoint) = std::env::var("AIWRAPPER_LIVE_ENDPOINT") {
            live.endpoint = endpoint;
        }
        return live
            .connect()
            .await
            .map_err(|e| e.at_stage(ProviderStage::Live));
    }
    let mut cascade = if config.offline {
        CascadeConfig::new(
            Arc::new(MockLang::interactive()),
            Arc::new(MockSpeechOutput),
        )
    } else {
        let language = language_config(config.provider, config.model)
            .and_then(Lang::new)
            .map_err(|e| e.at_stage(ProviderStage::Language))?;
        let client = config
            .tts
            .client()
            .map_err(|e| e.at_stage(ProviderStage::Speech))?;
        let speech: Arc<dyn SpeechOutput> = match config.tts {
            SpeechProvider::Deepgram => Arc::new(DeepgramAura {
                speech: client,
                model: config.tts_model,
            }),
            SpeechProvider::Openai | SpeechProvider::Elevenlabs => {
                let elevenlabs = config.tts == SpeechProvider::Elevenlabs;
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
        cascade.transcription = Some(
            DeepgramFlux {
                api_key: key("DEEPGRAM_API_KEY")?,
                model: config.stt_model,
                sample_rate: 24000,
            }
            .connect(cancel.clone())
            .await
            .map_err(|e| e.at_stage(ProviderStage::Transcription))?,
        );
    }
    cascade.connect()
}
