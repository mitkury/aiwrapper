//! Gemini Live Interactions. Audio and each speaker's captions progress independently.
use super::*;

pub(super) const ENDPOINT: &str =
    "wss://generativelanguage.googleapis.com/v1beta/interactions/live";

pub(super) fn matches(model: &str) -> bool {
    model.trim_start_matches("models/") == "gemini-live-duplex-1"
}

pub(super) fn setup(config: &LiveConfig) -> Result<Value> {
    if config.resumption.is_some() || config.settings.contains_key("sessionResumption") {
        return Err(Error::Unsupported(
            "Duplex cannot resume a Gemini Bidi session".into(),
        ));
    }
    if config.tools.iter().any(|tool| tool.silent) {
        return Err(Error::Unsupported(
            "Duplex does not support SILENT tool scheduling".into(),
        ));
    }
    let tools: Vec<_> = config.tools.iter().map(|t| json!({
        "type":"function","name":t.name,"description":t.description,"parameters":t.parameters
    })).collect();
    let mut event = json!({
        "event_type":"interaction.create",
        "model":config.model.trim_start_matches("models/"),
        "store":false,
        "system_instruction":config.instructions,
        "generation_config":{
            "speech_config":[{"voice":config.voice}],
            "audio_config":{"input_stream":"audio/pcm;rate=16000"}
        },
        "tools":tools
    });
    for (key, value) in &config.settings {
        if matches!(key.as_str(), "event_type" | "store" | "model" | "tools") {
            return Err(Error::Invalid(format!("reserved Duplex setting: {key}")));
        }
        event[key] = value.clone();
    }
    Ok(event)
}

impl LiveState {
    pub(super) fn duplex_event(&mut self, value: Value) -> Result<()> {
        let kind = value["event_type"].as_str().unwrap_or_default();
        match kind {
            "output.audio.start" | "output.audio.append" => {
                if self.phase != ResponsePhase::Active {
                    self.phase = ResponsePhase::Active;
                    self.events.push_back(LiveEvent::ResponseStarted);
                }
                if kind == "output.audio.append" {
                    let data = value["data"]
                        .as_str()
                        .ok_or_else(|| Error::Protocol("missing Duplex audio".into()))?;
                    self.audio(data, &value)?;
                }
            }
            "output.audio.stop" if self.phase == ResponsePhase::Active => {
                self.phase = ResponsePhase::Idle;
                self.events.push_back(LiveEvent::ResponseEnded);
            }
            "output.transcript.start" | "output.transcript.delta" | "output.transcript.stop" => {
                let id = value["transcript_id"]
                    .as_str()
                    .ok_or_else(|| Error::Protocol("missing transcript id".into()))?;
                if kind == "output.transcript.start" {
                    let input = value["source"] == "user";
                    self.transcripts.insert(id.into(), input);
                    if input {
                        self.events.push_back(LiveEvent::SpeechStarted {
                            id: Some(id.into()),
                        });
                    }
                } else if let Some(&input) = self.transcripts.get(id) {
                    let final_result = kind == "output.transcript.stop";
                    if final_result {
                        self.transcripts.remove(id);
                    } else if value["transcription_type"] == "interim" {
                        // Interim hypotheses replace each other. Emit only committed fragments.
                        return Ok(());
                    }
                    self.events.push_back(LiveEvent::Transcript {
                        input,
                        id: Some(id.into()),
                        text_output: false,
                        final_result,
                        text: value["text"].as_str().unwrap_or_default().into(),
                    });
                }
            }
            "function_call" => self.call(
                value["call_id"].as_str().unwrap_or_default(),
                value["name"].as_str().unwrap_or_default(),
                value.get("arguments").cloned().unwrap_or_else(|| json!({})),
            )?,
            "interaction.requires_reconnection" => self.events.push_back(LiveEvent::Expiring {
                time_left: Value::Null,
            }),
            "interaction.completed" | "interaction.cancelled" => {
                self.closed = true;
                self.events.push_back(LiveEvent::Closed {
                    code: Some(1000),
                    reason: Some(kind.into()),
                });
            }
            "interaction.status_update" if value["status"] == "failed" => {
                return Err(Error::Protocol("Duplex interaction failed".into()));
            }
            _ => {}
        }
        Ok(())
    }
}
