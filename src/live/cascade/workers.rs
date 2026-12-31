//! One model request and one ordered speech queue per reply.
//! Only the session actor commits their events to conversation history.
use super::*;
use crate::speech_stream::SpeechEvent;
use tokio::time::timeout;

const SPEECH_TIMEOUT: Duration = Duration::from_secs(15);

pub(super) struct SpeechInput {
    pub index: usize,
    pub text: String,
    pub delivery: Option<Delivery>,
}

impl Actor {
    pub(super) fn start_round(
        &self,
        id: u64,
        conversation: Conversation,
        last_user: Option<usize>,
    ) -> Result<Round> {
        let (tx, updates) = mpsc::channel(128);
        let cancel = self.cancel.child_token();
        let language = self.config.language.clone();
        let mut options = ChatOptions {
            cancellation: cancel.clone(),
            tools: Some(self.config.tools.clone()),
            max_tokens: Some(1024),
            max_retries: 0,
            ..Default::default()
        };
        if self.config.capture_requests {
            let camera = last_user
                .and_then(|i| self.config.conversation.messages[i].meta.as_ref())
                .and_then(|meta| meta.get("cascadeCamera"));
            self.diagnostic(json!({
                "kind": "request",
                "itemId": id.to_string(),
                "camera": camera,
                "conversation": conversation,
                "tools": options.tools,
                "maxTokens": options.max_tokens,
            }))?;
            let request_tx = tx.clone();
            options.on_request = Some(Arc::new(move |request| {
                let _ = request_tx.try_send(Work::ProviderRequest(request));
            }));
        }
        let synthesis = self.start_synthesis(tx.clone(), cancel.clone());
        let round = Round {
            id,
            message: self.config.conversation.messages.len(),
            text: String::new(),
            segmented: 0,
            segments: vec![],
            phase: RoundPhase::Generating(synthesis),
            cancel: cancel.clone(),
            updates,
        };
        tokio::spawn(async move {
            let mut previous = String::new();
            let mut overflow = false;
            let mut update = |message: &Message| {
                // Reasoning, usage and tool deltas can all repeat the same spoken text.
                let text = message.answer();
                if text == previous || overflow {
                    return;
                }
                previous.clone_from(&text);
                if tx.try_send(Work::Text(text)).is_err() {
                    overflow = true;
                    cancel.cancel();
                }
            };
            let result = tokio::select! {
                biased;
                _ = cancel.cancelled() => Err(Error::Cancelled),
                _ = tokio::time::sleep(Duration::from_secs(60)) => {
                    Err(Error::Protocol("language response timed out".into()))
                }
                result = language.complete(&conversation, &options, &mut update) => result,
            };
            let result = if overflow {
                Err(Error::Protocol("language update queue overflow".into()))
            } else {
                result
            };
            let _ = tx.send(Work::Done(result)).await;
        });
        Ok(round)
    }

    fn start_synthesis(
        &self,
        tx: mpsc::Sender<Work>,
        cancel: CancellationToken,
    ) -> mpsc::Sender<SpeechInput> {
        let (input, segments) = mpsc::channel(32);
        let speech = self.config.speech.clone();
        let capture = self.config.capture_requests;
        tokio::spawn(async move {
            let result = tokio::select! {
                biased;
                _ = cancel.cancelled() => return,
                result = synthesize(speech.as_ref(), segments, &tx, &cancel, capture) => result,
            };
            if let Err(error) = result {
                let _ = tx.send(Work::Failed(error)).await;
            }
        });
        input
    }
}

async fn synthesize(
    speech: &dyn SpeechOutput,
    mut segments: mpsc::Receiver<SpeechInput>,
    tx: &mpsc::Sender<Work>,
    cancel: &CancellationToken,
    capture: bool,
) -> Result<()> {
    let send = async |work| tx.send(work).await.map_err(|_| Error::Cancelled);
    while let Some(SpeechInput {
        index,
        mut text,
        delivery,
    }) = segments.recv().await
    {
        let mut prefix_len = 0;
        let instructions = match delivery {
            Some(Delivery::Inline(tag)) => {
                prefix_len = tag.len() + 1;
                text = format!("{tag} {text}");
                None
            }
            Some(Delivery::Instructions(direction)) => Some(direction),
            None => None,
        };
        if capture {
            send(Work::SynthesisText(
                index,
                text.clone(),
                instructions.clone(),
            ))
            .await?;
        }
        let mut stream = timeout(SPEECH_TIMEOUT, async {
            match &instructions {
                Some(direction) => {
                    speech
                        .synthesize_directed(&text, direction, cancel.clone())
                        .await
                }
                None => speech.synthesize_timed(&text, cancel.clone()).await,
            }
        })
        .await
        .map_err(|_| Error::Protocol("speech setup timed out".into()))??;
        while let Some(event) = timeout(SPEECH_TIMEOUT, stream.next())
            .await
            .map_err(|_| Error::Protocol("speech stream timed out".into()))?
        {
            match event? {
                SpeechEvent::Timing(mut points) => {
                    if prefix_len != 0 {
                        points.retain(|p| p.text_end > prefix_len);
                        for point in &mut points {
                            point.text_end -= prefix_len;
                        }
                    }
                    send(Work::Timing(index, points)).await?;
                }
                SpeechEvent::Audio(frame) => {
                    frame.validate()?;
                    // Keep queued frames under 100 ms without recopying short provider chunks.
                    let sample_rate = frame.sample_rate;
                    let limit = (sample_rate / 10) as usize;
                    if frame.samples.is_empty() {
                        continue;
                    }
                    if frame.samples.len() <= limit {
                        send(Work::Audio(index, frame)).await?;
                        continue;
                    }
                    for samples in frame.samples.chunks(limit) {
                        send(Work::Audio(
                            index,
                            PcmFrame {
                                samples: samples.to_vec(),
                                sample_rate,
                            },
                        ))
                        .await?;
                    }
                }
            }
        }
        send(Work::SegmentDone(index)).await?;
    }
    send(Work::Synthesized).await
}
