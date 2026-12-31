//! From cumulative model text to speech segments and the part actually played.
use super::*;

/// The same cutoff is used for conversation history and host transcript display.
/// `provider-timed` refers to provider alignment, not proof of human perception.
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PlaybackCut {
    pub item_id: String,
    pub played_ms: u64,
    pub generated_ms: u64,
    pub retained_text: String,
    pub unplayed_text: String,
    pub accuracy: String,
    pub playback_confirmed: bool,
}

pub(super) struct Segment {
    start: usize,
    end: usize,
    timing: Vec<SpeechTiming>,
    audio: SegmentAudio,
    played_ms: u64,
}
enum SegmentAudio {
    Pending,
    Streaming { samples: u64, rate: u32 },
    Finished { duration_ms: u64 },
}

impl Segment {
    pub(super) fn audio(&mut self, frame: &PcmFrame) -> Result<()> {
        let count = frame.samples.len() as u64;
        match &mut self.audio {
            SegmentAudio::Pending => {
                self.audio = SegmentAudio::Streaming {
                    samples: count,
                    rate: frame.sample_rate,
                }
            }
            SegmentAudio::Streaming { samples, rate } if *rate == frame.sample_rate => {
                *samples += count
            }
            SegmentAudio::Streaming { .. } => {
                return Err(
                    Error::Protocol("speech sample rate changed within a segment".into())
                        .at_stage(ProviderStage::Speech),
                );
            }
            SegmentAudio::Finished { .. } => {
                return Err(Error::Protocol("audio after segment completion".into())
                    .at_stage(ProviderStage::Speech));
            }
        }
        Ok(())
    }

    pub(super) fn timing(&mut self, text: &str, points: Vec<SpeechTiming>) -> Result<()> {
        for point in points {
            let previous = self.timing.last();
            if point.text_end > self.end - self.start
                || !text.is_char_boundary(self.start + point.text_end)
                || previous.is_some_and(|p| point.text_end <= p.text_end || point.end_ms < p.end_ms)
                || self.timing.len() >= 65536
            {
                return Err(Error::Protocol("invalid speech alignment".into())
                    .at_stage(ProviderStage::Speech));
            }
            self.timing.push(point);
        }
        Ok(())
    }

    pub(super) fn finish(&mut self) -> Result<u64> {
        if !matches!(self.audio, SegmentAudio::Streaming { .. }) {
            return Err(Error::Protocol("speech provider returned no audio".into())
                .at_stage(ProviderStage::Speech));
        }
        let duration_ms = self.duration_ms();
        self.audio = SegmentAudio::Finished { duration_ms };
        Ok(duration_ms)
    }

    fn duration_ms(&self) -> u64 {
        match self.audio {
            SegmentAudio::Pending => 0,
            SegmentAudio::Streaming { samples, rate } => samples * 1000 / u64::from(rate),
            SegmentAudio::Finished { duration_ms } => duration_ms,
        }
    }

    pub(super) fn record_playback(&mut self, ms: u64) -> Result<()> {
        if ms > self.duration_ms() {
            return Err(Error::Invalid(
                "playback cursor exceeds generated audio".into(),
            ));
        }
        self.played_ms = self.played_ms.max(ms);
        Ok(())
    }

    fn played_in_full(&self) -> bool {
        matches!(self.audio, SegmentAudio::Finished { duration_ms } if self.played_ms >= duration_ms)
    }
}

impl Round {
    pub(super) fn played_in_full(&self) -> bool {
        matches!(self.phase, RoundPhase::Playing)
            && self.segments.iter().all(Segment::played_in_full)
    }

    pub(super) fn partial(
        &mut self,
        answer: &str,
        cues: &BTreeMap<String, Option<String>>,
    ) -> Result<Option<LiveEvent>> {
        let (delivery, text) = split_cue(answer, cues, false);
        if text == self.text {
            return Ok(None);
        }
        self.update_text(text, delivery, SegmentTrigger::Update)
            .map(Some)
    }

    pub(super) fn complete(
        &mut self,
        message: &mut Message,
        cues: &BTreeMap<String, Option<String>>,
    ) -> Result<LiveEvent> {
        let answer = message.answer();
        let (delivery, text) = split_cue(&answer, cues, true);
        if delivery.is_some() {
            // Signed replay must keep its original text, even when the transcript hides a cue.
            if signed_text(message) {
                set_text_items(message, text);
            } else {
                replace_visible_text(message, text)?;
            }
        }
        let event = self.update_text(text, delivery, SegmentTrigger::Finished)?;
        self.phase = RoundPhase::DrainingSpeech;
        Ok(event)
    }

    fn update_text(
        &mut self,
        text: &str,
        mut delivery: Option<Delivery>,
        trigger: SegmentTrigger,
    ) -> Result<LiveEvent> {
        if !text.starts_with(&self.text) || text.len() > 65536 {
            return Err(Error::Protocol(
                "language text revised or exceeded 64 KiB".into(),
            ));
        }
        self.text.push_str(&text[self.text.len()..]);

        let RoundPhase::Generating(synthesis) = &self.phase else {
            return Err(Error::Protocol("text after response completion".into()));
        };
        loop {
            let remaining = &self.text[self.segmented..];
            let end = segment_end(remaining, trigger);
            if end == 0 {
                break;
            }
            let text = &remaining[..end];
            let start = self.segmented;
            self.segmented += end;
            if text.trim().is_empty() {
                continue;
            }
            let index = self.segments.len();
            synthesis
                .try_send(SpeechInput {
                    index,
                    text: text.to_owned(),
                    delivery: if index == 0 { delivery.take() } else { None },
                })
                .map_err(|_| Error::Protocol("speech text queue overflow".into()))?;
            self.segments.push(Segment {
                start,
                timing: vec![],
                end: self.segmented,
                audio: SegmentAudio::Pending,
                played_ms: 0,
            });
        }
        Ok(LiveEvent::Transcript {
            input: false,
            text: text.to_owned(),
            final_result: trigger == SegmentTrigger::Finished,
            id: Some(self.id.to_string()),
            text_output: true,
        })
    }

    pub(super) fn cut(&self, message: &mut Message, confirmed: bool) -> Result<PlaybackCut> {
        let cut = self.playback_cut(confirmed);
        replace_visible_text(message, &cut.retained_text)?;
        // The unplayed tail goes to the host only.
        if !cut.unplayed_text.is_empty() {
            let meta = message.meta.get_or_insert_with(|| json!({}));
            meta["cascadeInterruption"] = json!({
                "itemId": cut.item_id,
                "playedMs": cut.played_ms,
                "accuracy": cut.accuracy,
                "playbackConfirmed": cut.playback_confirmed,
            });
        }
        Ok(cut)
    }

    fn playback_cut(&self, confirmed: bool) -> PlaybackCut {
        let mut end = 0;
        let mut accuracy = "segment-boundary";
        for segment in &self.segments {
            if segment.played_in_full() {
                end = segment.end;
                continue;
            }
            if segment.played_ms == 0 {
                break;
            }
            let text = &self.text[segment.start..segment.end];
            let aligned_through = segment.timing.last().map_or(0, |p| p.end_ms);
            if aligned_through >= segment.played_ms {
                let at = segment
                    .timing
                    .iter()
                    .take_while(|p| p.end_ms <= segment.played_ms)
                    .last()
                    .map_or(0, |p| p.text_end);
                end = segment.start + word_boundary(text, at);
                accuracy = "provider-timed";
            } else if matches!(segment.audio, SegmentAudio::Finished { .. })
                && segment.duration_ms() > 0
            {
                let count = text.chars().count() as u64 * segment.played_ms / segment.duration_ms();
                let at = text
                    .char_indices()
                    .nth(count as usize)
                    .map_or(text.len(), |(at, _)| at);
                end = segment.start + word_boundary(text, at);
                accuracy = "estimated";
            } else {
                // Incomplete synthesis has no known total duration. Do not
                // extrapolate a word position from a growing audio denominator.
                accuracy = "segment-boundary";
            }
            break;
        }
        PlaybackCut {
            item_id: self.id.to_string(),
            played_ms: self.segments.iter().map(|s| s.played_ms).sum(),
            generated_ms: self.segments.iter().map(Segment::duration_ms).sum(),
            retained_text: self.text[..end].to_owned(),
            unplayed_text: self.text[end..].to_owned(),
            accuracy: accuracy.into(),
            playback_confirmed: confirmed,
        }
    }
}
// Back out of a partially spoken whitespace-delimited word. Scripts without
// spaces use character boundaries; this is not a linguistic word tokenizer.
fn word_boundary(text: &str, at: usize) -> usize {
    if at == 0 || at == text.len() {
        return at;
    }
    let left = &text[..at];
    if left.chars().last().is_some_and(char::is_whitespace)
        || text[at..]
            .chars()
            .next()
            .is_some_and(|c| c.is_whitespace() || c.is_ascii_punctuation())
    {
        return at;
    }
    left.char_indices()
        .rev()
        .find(|(_, c)| c.is_whitespace())
        .map(|(i, c)| i + c.len_utf8())
        .unwrap_or_else(|| if text.is_ascii() { 0 } else { at })
}

// The provider streams cumulative snapshots. Hold a partial cue until we can
// distinguish it from ordinary bracketed text, before emitting any transcript.
fn split_cue<'a>(
    text: &'a str,
    cues: &BTreeMap<String, Option<String>>,
    finished: bool,
) -> (Option<Delivery>, &'a str) {
    let start = text.trim_start();
    for (cue, instruction) in cues {
        if let Some(rest) = start.strip_prefix(cue) {
            let delivery = match instruction {
                Some(direction) => Delivery::Instructions(direction.clone()),
                None => Delivery::Inline(cue.clone()),
            };
            return (Some(delivery), rest.trim_start());
        }
        if !finished && cue.starts_with(start) {
            return (None, "");
        }
    }
    (None, text)
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum SegmentTrigger {
    Update,
    Finished,
}

fn segment_end(text: &str, trigger: SegmentTrigger) -> usize {
    // Each split starts a new synthesis request. Keep enough words after a
    // mid-sentence split for the voice to deliver the ending as a phrase.
    let mut word_starts = [0; 4];
    let mut after_space = false;
    let mut clause = None;
    let mut chars = text.char_indices().peekable();
    let mut count = 0;
    while let Some((index, c)) = chars.next() {
        count += 1;
        let end = index + c.len_utf8();
        let followed_by_space = chars.peek().is_some_and(|(_, next)| next.is_whitespace());
        let final_character = trigger == SegmentTrigger::Finished && end == text.len();
        // A trailing period can still become part of a decimal or URL.
        if "。！？\n".contains(c) || (".!?".contains(c) && (followed_by_space || final_character))
        {
            return end;
        }
        if ",;:".contains(c) && count >= 40 && followed_by_space {
            clause.get_or_insert(end);
        }
        if after_space && !c.is_whitespace() {
            word_starts.rotate_left(1);
            word_starts[3] = index;
        }
        after_space = c.is_whitespace();
        if let Some(boundary) = clause
            && word_starts[0] >= boundary
        {
            return boundary;
        }
        if count >= 160 && word_starts[0] > 0 {
            return word_starts[0];
        }
    }
    match trigger {
        SegmentTrigger::Finished => text.len(),
        SegmentTrigger::Update => 0,
    }
}

/// Edit only visible text, retaining opaque reasoning and tool replay fields.
fn replace_visible_text(message: &mut Message, text: &str) -> Result<()> {
    // Even an unchanged empty answer must lose its placeholder text item.
    // Otherwise an interruption before the first token replays an empty block.
    if !text.is_empty() && message.answer() == text {
        return Ok(());
    }
    if signed_text(message) {
        return Err(Error::Invalid(
            "cannot truncate signed Gemini text; reconnect the session".into(),
        ));
    }
    if let Some(meta) = message.meta.as_mut() {
        for key in ["anthropicContent", "googleParts", "openaiOutput"] {
            if let Some(blocks) = meta.get_mut(key).and_then(Value::as_array_mut) {
                match key {
                    "anthropicContent" => {
                        blocks.retain(|b| b["type"] != "text");
                        if !text.is_empty() {
                            blocks.push(json!({"type":"text","text":text}));
                        }
                    }
                    "googleParts" => {
                        blocks.retain(|b| b.get("text").is_none() || b["thought"] == true);
                        if !text.is_empty() {
                            blocks.push(json!({"text":text}));
                        }
                    }
                    _ => {
                        blocks.retain(|b| b["type"] != "message");
                        if !text.is_empty() {
                            blocks.push(json!({"type":"message","role":"assistant","content":[{"type":"output_text","text":text}]}));
                        }
                    }
                }
            }
        }
    }
    set_text_items(message, text);
    Ok(())
}

fn signed_text(message: &Message) -> bool {
    message
        .meta
        .as_ref()
        .and_then(|meta| meta["googleParts"].as_array())
        .is_some_and(|blocks| {
            blocks.iter().any(|b| {
                b["thought"] != true
                    && b.get("text").is_some()
                    && b.get("thoughtSignature").is_some()
            })
        })
}

fn set_text_items(message: &mut Message, text: &str) {
    message.items.retain(|i| !matches!(i, Item::Text { .. }));
    if !text.is_empty() {
        message.items.push(Item::Text { text: text.into() });
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn cue_prefix_is_hidden_across_stream_updates_and_literal_brackets_survive() {
        let cues = BTreeMap::from([("[laughs]".into(), None)]);
        for partial in [" ", " [", " [lau", " [laughs]", " [laughs] "] {
            assert_eq!(split_cue(partial, &cues, false).1, "");
        }
        assert_eq!(split_cue(" [laughs] Добро!", &cues, true).1, "Добро!");
        assert_eq!(split_cue("[law]", &cues, false).1, "[law]");
        assert_eq!(split_cue("[la", &cues, true).1, "[la");
        assert_eq!(
            split_cue("[laughs] Hi", &BTreeMap::new(), true).1,
            "[laughs] Hi"
        );
    }
    #[test]
    fn playback_edit_preserves_opaque_reasoning_and_tool_replay() {
        for (key, raw) in [
            (
                "openaiOutput",
                json!([{"type":"reasoning","encrypted_content":"opaque"},{"type":"function_call","call_id":"a","name":"f","arguments":"{}"},{"type":"message","content":[{"type":"output_text","text":"unplayed"}]}]),
            ),
            (
                "anthropicContent",
                json!([{"type":"thinking","thinking":"private","signature":"opaque"},{"type":"tool_use","id":"a","name":"f","input":{}},{"type":"text","text":"unplayed"}]),
            ),
            (
                "googleParts",
                json!([{"thought":true,"text":"private","thoughtSignature":"signed reasoning"},{"functionCall":{"id":"a","name":"f","args":{}},"thoughtSignature":"opaque"},{"text":"unplayed"}]),
            ),
        ] {
            let mut message = Message::assistant("unplayed");
            message.meta = Some(json!({key:raw}));
            replace_visible_text(&mut message, "heard").unwrap();
            let serialized = message.meta.unwrap().to_string();
            assert!(serialized.contains("opaque"));
            if key == "googleParts" {
                assert!(serialized.contains("signed reasoning"));
            }
            assert!(serialized.contains("heard"));
            assert!(!serialized.contains("unplayed"));
        }
    }
    #[test]
    fn signed_text_is_rejected_without_mutating_history() {
        let mut message = Message::assistant("signed");
        message.meta = Some(json!({"googleParts":[{"text":"signed","thoughtSignature":"opaque"}]}));
        let original = message.clone();
        assert!(replace_visible_text(&mut message, "").is_err());
        assert_eq!(message, original);
    }
    #[test]
    fn short_endings_stay_with_the_sentence_even_after_a_comma() {
        let text = "Those are the food stalls you're standing in front of, right now.";
        for (index, _) in text.char_indices() {
            assert_eq!(segment_end(&text[..index], SegmentTrigger::Update), 0);
        }
        assert_eq!(segment_end(text, SegmentTrigger::Finished), text.len());
        let clause = "Those are the food stalls you're standing in front of,";
        let longer = format!("{clause} and the bakery is just around the corner");
        assert_eq!(segment_end(&longer, SegmentTrigger::Update), clause.len());
    }
    #[test]
    fn long_unpunctuated_speech_keeps_a_tail_without_splitting_words() {
        let long = format!("{}contemplative", "word ".repeat(31));
        let end = segment_end(&long, SegmentTrigger::Update);
        assert_eq!(&long[end..], "word word word contemplative");
        let token = "x".repeat(300);
        assert_eq!(segment_end(&token, SegmentTrigger::Update), 0);
        assert_eq!(segment_end(&token, SegmentTrigger::Finished), token.len());
    }
    #[test]
    fn segmentation_preserves_decimals_contractions_and_unicode() {
        assert_eq!(
            segment_end("你好。再见", SegmentTrigger::Update),
            "你好。".len()
        );
        assert_eq!(segment_end("It costs 3.", SegmentTrigger::Update), 0);
        assert_eq!(
            segment_end("It costs 3.14. Next", SegmentTrigger::Update),
            "It costs 3.14.".len()
        );
        assert_eq!(
            segment_end("It's thought-provok", SegmentTrigger::Update),
            0
        );
        let text = "界".repeat(300);
        assert_eq!(segment_end(&text, SegmentTrigger::Finished), text.len());
    }
}

#[cfg(kani)]
mod proofs {
    use super::*;

    fn segment(audio: SegmentAudio, played_ms: u64) -> Segment {
        Segment {
            start: 0,
            end: 0,
            timing: vec![],
            audio,
            played_ms,
        }
    }

    #[kani::proof]
    #[kani::unwind(3)]
    fn cumulative_playback_is_bounded_and_monotonic() {
        let duration_ms = kani::any();
        let previous: u64 = kani::any();
        kani::assume(previous <= duration_ms);
        let mut finished = segment(SegmentAudio::Finished { duration_ms }, previous);
        let report: u64 = kani::any();
        let accepted = finished.record_playback(report).is_ok();

        assert_eq!(accepted, report <= duration_ms);
        if accepted && report > previous {
            assert_eq!(finished.played_ms, report);
        } else {
            assert_eq!(finished.played_ms, previous);
        }
        assert_eq!(finished.played_in_full(), finished.played_ms == duration_ms);
    }

    #[kani::proof]
    fn unfinished_audio_cannot_be_fully_played() {
        let audio = if kani::any() {
            SegmentAudio::Pending
        } else {
            SegmentAudio::Streaming {
                samples: kani::any(),
                rate: kani::any(),
            }
        };
        assert!(!segment(audio, kani::any()).played_in_full());
    }
}
