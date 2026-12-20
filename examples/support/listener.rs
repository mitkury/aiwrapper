//! A separate, disposable request while the user holds the floor.
use aiwrapper::{
    ChatOptions, Conversation, LanguageProvider, ProviderStage, Result,
    live::{CascadeConfig, LiveEvent},
    speech::PcmFrame,
    speech_stream::SpeechOutput,
};
use futures_util::{StreamExt, future::BoxFuture};
use serde_json::{Value, json};
use std::{future::pending, sync::Arc, time::Duration};
use tokio::time::{Instant, timeout_at};

enum Decision {
    Silent,
    Filtered,
    Ready(String, PcmFrame),
}

enum State {
    Idle,
    Listening {
        id: String,
        checked_words: usize,
    },
    Checking {
        id: String,
        checked_words: usize,
        started: Instant,
        work: BoxFuture<'static, Result<Decision>>,
    },
}

pub struct Listener {
    language: Arc<dyn LanguageProvider>,
    speech: Arc<dyn SpeechOutput>,
    instructions: String,
    state: State,
    next_check: Instant,
    previous_cue: Option<String>,
}

impl Listener {
    pub fn new(config: &CascadeConfig, instructions: String) -> Self {
        Self {
            language: config.language.clone(),
            speech: config.speech.clone(),
            instructions,
            state: State::Idle,
            next_check: Instant::now(),
            previous_cue: None,
        }
    }

    pub fn observe(&mut self, event: &LiveEvent) -> Option<Value> {
        match event {
            LiveEvent::SpeechStarted { id: Some(id) } => {
                self.next_check = self.next_check.max(Instant::now() + Duration::from_secs(2));
                self.state = State::Listening {
                    id: id.clone(),
                    checked_words: 0,
                };
            }
            LiveEvent::Transcript {
                input: true,
                final_result: true,
                ..
            }
            | LiveEvent::Interrupted
            | LiveEvent::ResponseStarted
            | LiveEvent::Closed { .. } => {
                // Dropping the future also drops any in-flight HTTP response.
                let previous = std::mem::replace(&mut self.state, State::Idle);
                if let State::Checking { id, .. } = previous {
                    return Some(
                        json!({"type":"listening-cue","decision":"cancelled","inputId":id}),
                    );
                }
            }
            LiveEvent::Transcript {
                input: true,
                id: Some(id),
                text,
                ..
            } => {
                let State::Listening {
                    id: current,
                    checked_words,
                } = &self.state
                else {
                    return None;
                };
                if current != id || Instant::now() < self.next_check {
                    return None;
                }
                // Flux revises the entire partial transcript, often without new speech.
                let words = text.split_whitespace().count();
                if words < checked_words + 6 {
                    return None;
                }
                self.next_check = Instant::now() + Duration::from_secs(4);
                let start = text.char_indices().rev().nth(599).map_or(0, |(i, _)| i);
                let mut request = Conversation::new(&text[start..]);
                request.instructions.clone_from(&self.instructions);
                if let Some(previous) = &self.previous_cue {
                    request.instructions.push_str(&format!(
                        " Your last suggested cue was “{previous}”. Vary it when natural."
                    ));
                }
                let info = json!({"type":"listening-cue","decision":"checking","inputId":id,"request":request});
                self.state = State::Checking {
                    id: id.clone(),
                    checked_words: words,
                    started: Instant::now(),
                    work: Box::pin(decide(self.language.clone(), self.speech.clone(), request)),
                };
                return Some(info);
            }
            _ => {}
        }
        None
    }
}

pub async fn next(listener: &mut Option<Listener>) -> Value {
    let Some(listener) = listener else {
        return pending().await;
    };
    let State::Checking {
        id,
        checked_words,
        started,
        work,
    } = &mut listener.state
    else {
        return pending().await;
    };
    // The host polls this future alongside STT. Transcript updates must not reset its deadline.
    let mut packet = match timeout_at(*started + Duration::from_secs(4), work).await {
        Ok(Ok(Decision::Ready(text, frame))) => {
            listener.next_check = Instant::now() + Duration::from_secs(5);
            let packet = json!({"decision":"ready","text":text,"frame":frame});
            listener.previous_cue = Some(text);
            packet
        }
        Ok(Ok(Decision::Silent)) => json!({"decision":"silent"}),
        Ok(Ok(Decision::Filtered)) => json!({"decision":"filtered"}),
        failure => {
            listener.next_check = Instant::now() + Duration::from_secs(12);
            if let Ok(Err(error)) = failure {
                json!({"decision":"failed","error":super::error_packet(&error)})
            } else {
                json!({"decision":"timeout"})
            }
        }
    };
    packet["type"] = json!("listening-cue");
    packet["inputId"] = json!(id);
    packet["elapsedMs"] = json!(started.elapsed().as_millis());
    listener.state = State::Listening {
        id: id.clone(),
        checked_words: *checked_words,
    };
    packet
}

async fn decide(
    language: Arc<dyn LanguageProvider>,
    speech: Arc<dyn SpeechOutput>,
    request: Conversation,
) -> Result<Decision> {
    let options = ChatOptions {
        max_tokens: Some(64),
        max_retries: 0,
        tools: Some(vec![]),
        ..Default::default()
    };
    let response = language
        .complete(&request, &options, &mut |_| {})
        .await
        .map_err(|e| e.at_stage(ProviderStage::Language))?;
    let answer = response.answer();
    let text = answer.trim().trim_matches(['"', '“', '”']);
    // Only a neutral listening signal can reach the speaker from a partial turn.
    let normalized = text
        .trim_end_matches(['.', ',', '…', '!'])
        .replace(['‑', '‐'], "-")
        .to_ascii_lowercase();
    if normalized == "silence" {
        return Ok(Decision::Silent);
    }
    if text.len() > 16
        || !matches!(
            normalized.as_str(),
            "mm-hmm"
                | "mm hmm"
                | "mhm"
                | "mm"
                | "hmm"
                | "uh-huh"
                | "uh huh"
                | "ah"
                | "i see"
                | "ok"
                | "okay"
                | "got it"
                | "i follow"
                | "ah, okay"
                | "oh"
        )
    {
        return Ok(Decision::Filtered);
    }
    let mut stream = speech
        .synthesize(text, options.cancellation)
        .await
        .map_err(|e| e.at_stage(ProviderStage::Speech))?;
    let mut audio = PcmFrame {
        sample_rate: 0,
        samples: vec![],
    };
    while let Some(frame) = stream.next().await {
        let frame = frame.map_err(|e| e.at_stage(ProviderStage::Speech))?;
        if audio.samples.is_empty() {
            audio.sample_rate = frame.sample_rate;
        }
        if frame.sample_rate != audio.sample_rate
            || !(8000..=48000).contains(&audio.sample_rate)
            || audio.samples.len() + frame.samples.len() > audio.sample_rate as usize * 3 / 2
        {
            return Ok(Decision::Filtered);
        }
        audio.samples.extend(frame.samples);
    }
    if audio.samples.is_empty() {
        return Ok(Decision::Filtered);
    }
    Ok(Decision::Ready(text.into(), audio))
}

#[cfg(test)]
mod tests {
    use super::*;
    use aiwrapper::{Message, MockLang, speech_stream::MockSpeechOutput};

    fn partial(text: &str) -> LiveEvent {
        LiveEvent::Transcript {
            input: true,
            text: text.into(),
            final_result: false,
            id: Some("1".into()),
            text_output: false,
        }
    }
    fn listening(answer: &'static str) -> Listener {
        let config = CascadeConfig::new(
            Arc::new(MockLang::from_fn(move |conversation, options| {
                assert_eq!(conversation.messages.len(), 1);
                assert!(conversation.instructions.starts_with("listen"));
                assert!(options.tool_definitions().is_empty());
                Ok(Message::assistant(answer))
            })),
            Arc::new(MockSpeechOutput),
        );
        let mut listener = Listener::new(&config, "listen".into());
        listener.state = State::Listening {
            id: "1".into(),
            checked_words: 0,
        };
        listener
    }
    const STORY: &str = "I took my little brother to a museum for the first time";
    #[tokio::test]
    async fn rechecks_only_after_new_speech_and_cooldown() {
        let mut listener = listening("Mm-hmm.");
        assert!(listener.observe(&partial("I was")).is_none());
        assert_eq!(
            listener.observe(&partial(STORY)).unwrap()["decision"],
            "checking"
        );
        let mut listener = Some(listener);
        let packet = next(&mut listener).await;
        assert_eq!(packet["text"], "Mm-hmm.");
        assert_eq!(packet["inputId"], "1");
        let listener = listener.as_mut().unwrap();
        let longer = partial(&format!(
            "{STORY} and he immediately ran over to the dinosaurs"
        ));
        assert!(listener.observe(&longer).is_none());
        listener.next_check = Instant::now();
        assert!(listener.observe(&partial(STORY)).is_none());
        let info = listener.observe(&longer).unwrap();
        assert!(
            info["request"]["instructions"]
                .as_str()
                .unwrap()
                .contains("Mm-hmm.")
        );
        assert!(listener.observe(&longer).is_none());
    }

    #[tokio::test]
    async fn silence_does_not_end_a_turn_and_rechecks_include_recent_words() {
        let mut listener = Some(listening("SILENCE"));
        listener.as_mut().unwrap().observe(&partial(STORY));
        assert_eq!(next(&mut listener).await["decision"], "silent");
        let listener = listener.as_mut().unwrap();
        listener.next_check = Instant::now();
        let text = format!("old opening {}the newest thought", "café ".repeat(150));
        let info = listener.observe(&partial(&text)).unwrap();
        let request = info["request"].to_string();
        assert!(request.contains("the newest thought"));
        assert!(!request.contains("old opening"));
    }

    #[tokio::test]
    async fn allows_brief_verbal_acknowledgements() {
        for answer in ["Okay.", "Got it", "I follow."] {
            let mut listener = listening(answer);
            listener.observe(&partial(STORY));
            assert_eq!(next(&mut Some(listener)).await["text"], answer);
        }
    }
    #[tokio::test]
    async fn unsolicited_answers_are_distinct_from_silence() {
        for text in ["Yes, do it.", "Here is the answer"] {
            let mut listener = listening(text);
            listener.observe(&partial(STORY));
            let packet = next(&mut Some(listener)).await;
            assert_eq!(packet["decision"], "filtered");
            assert!(packet.get("frame").is_none());
        }
    }
    #[test]
    fn final_input_retires_pending_work_and_next_turn_observes_cooldown() {
        let mut listener = listening("Uh-huh");
        let mut event = partial(STORY);
        listener.observe(&event);
        if let LiveEvent::Transcript { final_result, .. } = &mut event {
            *final_result = true;
        }
        assert_eq!(listener.observe(&event).unwrap()["decision"], "cancelled");
        assert!(matches!(listener.state, State::Idle));
        listener.state = State::Listening {
            id: "1".into(),
            checked_words: 0,
        };
        assert!(listener.observe(&partial(STORY)).is_none());
    }
}
