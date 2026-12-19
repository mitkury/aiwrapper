//! Optional English overlap detector for the playground. The model and its
//! recurrent state belong to one session. Only the normal STT stream leaves it.
use aiwrapper::{
    Error, Result,
    speech_stream::{TranscriptionEvent as Event, TranscriptionSession},
};
use futures_util::{StreamExt, stream};
use ort::{
    session::Session,
    value::{DynValue, Tensor},
};
use serde_json::json;
use std::{collections::VecDeque, time::Duration};
use tokio::{sync::watch, time::Instant};

const CONFIDENCE: f32 = 0.7;

#[derive(Clone, Copy, Default)]
struct Scores {
    playing: bool,
    acknowledgement: f32,
    interruption: f32,
}

pub struct Detector {
    model: Session,
    state: Vec<(String, DynValue)>,
    samples: VecDeque<f32>,
    speaking: f32,
    quiet: f32,
    since_pause: f32,
    recent: VecDeque<Scores>,
    scores: watch::Sender<Scores>,
}

fn failure(e: impl std::fmt::Display) -> Error {
    Error::Protocol(format!(
        "Pipecat interruption detector failed ({e}). Select immediate interruptions to retry."
    ))
}

impl Detector {
    pub fn load() -> Result<Self> {
        let runtime = std::env::var("ORT_DYLIB_PATH").map_err(failure)?;
        let path = std::env::var("AIWRAPPER_BACKCHANNEL_MODEL").map_err(failure)?;
        ort::init_from(runtime).map_err(failure)?.commit();
        let model = Session::builder()
            .map_err(failure)?
            .with_intra_threads(1)
            .map_err(failure)?
            .commit_from_file(path)
            .map_err(failure)?;
        let mut state = Vec::new();
        for input in model.inputs().iter().skip(2) {
            let shape = input
                .dtype()
                .tensor_shape()
                .ok_or_else(|| failure("expected tensor"))?;
            let zeros = vec![0f32; shape.num_elements()];
            let tensor = Tensor::from_array((shape.to_vec(), zeros)).map_err(failure)?;
            state.push((input.name().to_owned(), tensor.into_dyn()));
        }
        Ok(Self {
            model,
            state,
            samples: VecDeque::new(),
            speaking: 0.,
            quiet: 5.,
            since_pause: 0.,
            recent: VecDeque::new(),
            scores: watch::channel(Scores::default()).0,
        })
    }

    pub fn feed(&mut self, samples: &[i16], playing: bool) -> Result<()> {
        self.samples
            .extend(samples.iter().map(|&v| v as f32 / 32768.));
        while self.samples.len() >= 640 {
            let chunk = self.samples.drain(..640).collect::<Vec<_>>();
            let mut bot = [0f32; 16];
            // Pipecat takes two 20 ms playback observations per 16 kHz chunk.
            for frame in bot.as_chunks_mut::<8>().0 {
                if playing {
                    if self.quiet >= 0.2 {
                        self.since_pause = 0.;
                    }
                    self.speaking += 0.02;
                    self.since_pause += 0.02;
                    self.quiet = 0.;
                } else {
                    self.quiet += 0.02;
                    self.speaking = 0.;
                }
                frame[0] = u8::from(playing) as f32;
                frame[1] = self.speaking.min(5.) / 5.;
                frame[2] = self.since_pause.min(5.) / 5.;
                frame[3] = self.quiet.min(5.) / 5.;
            }
            let mut inputs = ort::inputs![
                "chunk" => Tensor::from_array(([1,640], chunk)).map_err(failure)?,
                "bot_state" => Tensor::from_array(([1,2,8], bot.to_vec())).map_err(failure)?,
            ];
            for (name, value) in &self.state {
                inputs.push((name.as_str().into(), value.into()));
            }
            let mut outputs = self.model.run(inputs).map_err(failure)?;
            for (name, value) in &mut self.state {
                *value = outputs
                    .remove(format!("{name}_out"))
                    .ok_or_else(|| failure("missing model state"))?;
            }
            let (_, intent) = outputs
                .get("intent")
                .ok_or_else(|| failure("missing intent"))?
                .try_extract_tensor::<f32>()
                .map_err(failure)?;
            let mut peak = Scores {
                playing,
                ..Scores::default()
            };
            if !playing {
                self.recent.clear();
            } else {
                for p in intent.as_chunks::<5>().0 {
                    self.recent.push_back(Scores {
                        playing,
                        acknowledgement: p[0] + p[1],
                        interruption: p[2] + p[3],
                    });
                    // STT starts arrive after the corresponding audio.
                    if self.recent.len() > 25 {
                        self.recent.pop_front();
                    }
                }
                for s in &self.recent {
                    peak.acknowledgement = peak.acknowledgement.max(s.acknowledgement);
                    peak.interruption = peak.interruption.max(s.interruption);
                }
            }
            self.scores.send_replace(peak);
        }
        Ok(())
    }

    pub fn filter(&self, session: &mut TranscriptionSession) {
        let events = std::mem::replace(&mut session.events, stream::empty().boxed());
        session.events = gate(events, self.scores.subscribe());
    }
}

type Events = stream::BoxStream<'static, Result<Event>>;

struct Overlap {
    id: String,
    start: Instant,
    scores: Scores,
}

impl Overlap {
    fn observe(&mut self, scores: Scores) {
        self.scores.acknowledgement = self.scores.acknowledgement.max(scores.acknowledgement);
        self.scores.interruption = self.scores.interruption.max(scores.interruption);
    }

    fn report(&self, decision: &str, text: &str) -> Event {
        Event::Observation {
            event: json!({
                "kind":"overlap", "decision":decision, "id":self.id, "text":text,
                "elapsedMs":self.start.elapsed().as_millis(),
                "acknowledgement":self.scores.acknowledgement, "interruption":self.scores.interruption
            }),
        }
    }

    fn interrupt(self, reason: &str) -> Vec<Result<Event>> {
        vec![
            Ok(self.report(reason, "")),
            Ok(Event::Started { id: self.id }),
        ]
    }
}

fn acknowledgement(text: &str) -> bool {
    let words = text
        .trim()
        .trim_matches(|c: char| c.is_ascii_punctuation() && c != '?')
        .to_ascii_lowercase();
    matches!(
        words.as_str(),
        "uh-huh"
            | "uh huh"
            | "mhm"
            | "mm-hmm"
            | "mm hmm"
            | "mm"
            | "hmm"
            | "yeah"
            | "yep"
            | "okay"
            | "ok"
            | "right"
            | "i see"
            | "got it"
            | "sure"
    )
}

// Defer only the overlapping start. A real turn still follows the normal
// interruption, playback acknowledgement and history path exactly once.
fn gate(events: Events, scores: watch::Receiver<Scores>) -> Events {
    stream::unfold(
        (events, scores, None::<Overlap>),
        |(mut events, mut scores, pending)| async move {
            let Some(mut overlap) = pending else {
                let event = events.next().await?;
                let snapshot = *scores.borrow_and_update();
                if let Ok(Event::Started { id }) = &event
                    && snapshot.playing
                {
                    let overlap = Overlap {
                        id: id.clone(),
                        start: Instant::now(),
                        scores: snapshot,
                    };
                    return Some((
                        vec![Ok(overlap.report("checking", ""))],
                        (events, scores, Some(overlap)),
                    ));
                }
                return Some((vec![event], (events, scores, None)));
            };
            let deadline = overlap.start + Duration::from_millis(1200);
            loop {
                let event = tokio::select! {
                    biased;
                    _ = tokio::time::sleep_until(deadline) => {
                        return Some((overlap.interrupt("timeout"),(events,scores,None)));
                    }
                    event = events.next() => event?,
                    changed = scores.changed() => {
                        if changed.is_err() { return None; }
                        overlap.observe(*scores.borrow_and_update());
                        if overlap.scores.interruption >= CONFIDENCE {
                            return Some((overlap.interrupt("audio"),(events,scores,None)));
                        }
                        continue;
                    }
                };
                if let Ok(Event::Transcript {
                    id,
                    text,
                    committed,
                }) = &event
                    && *id == overlap.id
                {
                    overlap.observe(*scores.borrow_and_update());
                    let ack = acknowledgement(text);
                    let empty = text.trim().is_empty();
                    let interrupt = overlap.scores.interruption >= CONFIDENCE;
                    let confirmed =
                        ack && overlap.scores.acknowledgement >= CONFIDENCE && !interrupt;
                    if *committed && (confirmed || empty) {
                        return Some((
                            vec![Ok(overlap.report("continue", text))],
                            (events, scores, None),
                        ));
                    }
                    if interrupt || (!empty && (!ack || *committed)) {
                        let mut batch = overlap.interrupt(if ack { "audio" } else { "words" });
                        batch.push(event);
                        return Some((batch, (events, scores, None)));
                    }
                }
                if matches!(event, Ok(Event::Started { .. })) {
                    return Some((vec![event], (events, scores, None)));
                }
                return Some((vec![event], (events, scores, Some(overlap))));
            }
        },
    )
    .flat_map(stream::iter)
    .boxed()
}

#[cfg(test)]
mod tests {
    use super::*;
    fn started() -> Event {
        Event::Started { id: "1".into() }
    }
    fn words(text: &str, committed: bool) -> Event {
        Event::Transcript {
            id: "1".into(),
            text: text.into(),
            committed,
        }
    }
    fn overlap() -> Scores {
        Scores {
            playing: true,
            acknowledgement: 0.9,
            interruption: 0.1,
        }
    }
    async fn run(scores: Scores, events: Vec<Event>) -> Vec<Event> {
        let (_tx, rx) = watch::channel(scores);
        gate(stream::iter(events.into_iter().map(Ok)).boxed(), rx)
            .map(Result::unwrap)
            .collect()
            .await
    }
    #[tokio::test]
    async fn only_suppress_confirmed_acknowledgements_during_playback() {
        let events = || vec![started(), words("Yeah.", true)];
        let kept = run(overlap(), events()).await;
        assert!(
            matches!(kept.as_slice(), [Event::Observation{..}, Event::Observation{event}] if event["decision"]=="continue")
        );
        for scores in [
            Scores::default(),
            Scores {
                interruption: 0.85,
                ..overlap()
            },
            Scores {
                acknowledgement: 0.3,
                ..overlap()
            },
        ] {
            let out = run(scores, events()).await;
            assert!(matches!(
                out.last(),
                Some(Event::Transcript {
                    committed: true,
                    ..
                })
            ));
            assert_eq!(
                out.iter()
                    .filter(|e| matches!(e, Event::Started { .. }))
                    .count(),
                1
            );
        }
    }
    #[tokio::test]
    async fn corrections_override_acknowledgements_before_final_text() {
        for text in ["wait", "no", "stop", "yeah but", "right?"] {
            let out = run(
                overlap(),
                vec![
                    started(),
                    words("yeah", false),
                    words(text, false),
                    words(text, true),
                ],
            )
            .await;
            assert!(matches!(
                &out[out.len() - 3..],
                [
                    Event::Started { .. },
                    Event::Transcript {
                        committed: false,
                        ..
                    },
                    Event::Transcript {
                        committed: true,
                        ..
                    }
                ]
            ));
        }
    }
    #[tokio::test]
    async fn missing_final_transcript_cannot_block_an_interruption_forever() {
        let (_tx, rx) = watch::channel(overlap());
        let events = stream::iter([Ok(started()), Ok(words("uh-huh", false))])
            .chain(stream::pending())
            .boxed();
        let mut out = gate(events, rx);
        out.next().await.unwrap().unwrap();
        out.next().await.unwrap().unwrap();
        let decision = tokio::time::timeout(Duration::from_secs(3), out.next())
            .await
            .unwrap();
        assert!(
            matches!(decision, Some(Ok(Event::Observation { event })) if event["decision"] == "timeout")
        );
        assert!(matches!(out.next().await, Some(Ok(Event::Started { .. }))));
    }
    #[tokio::test]
    async fn audio_can_stop_the_agent_without_another_transcript() {
        let (tx, rx) = watch::channel(overlap());
        let mut out = gate(
            stream::iter([Ok(started())])
                .chain(stream::pending())
                .boxed(),
            rx,
        );
        assert!(matches!(
            out.next().await,
            Some(Ok(Event::Observation { .. }))
        ));
        tx.send(Scores {
            interruption: 0.9,
            ..overlap()
        })
        .unwrap();
        assert!(
            matches!(out.next().await,Some(Ok(Event::Observation{event})) if event["decision"]=="audio")
        );
        assert!(matches!(out.next().await, Some(Ok(Event::Started { .. }))));
    }
}
