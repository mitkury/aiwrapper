//! A bounded STT → language provider → speech pipeline. LiveAgent executes tools.
use super::camera::{CameraBuffer, CameraInput, MAX_FRAMES, prune};
use super::*;
use crate::ProviderStage;
use crate::speech_stream::{
    SpeechEvent, SpeechOutput, SpeechTiming, TranscriptionEvent, TranscriptionSession,
};
use futures_util::StreamExt;
use serde_json::json;
use std::{
    collections::{BTreeMap, HashSet, VecDeque},
    sync::{
        Arc,
        atomic::{AtomicU64, Ordering},
    },
    time::Duration,
};
use tokio::sync::{mpsc, oneshot};

pub struct CascadeConfig {
    pub language: Arc<dyn LanguageProvider>,
    pub speech: Arc<dyn SpeechOutput>,
    pub transcription: Option<TranscriptionSession>,
    pub conversation: Conversation,
    pub tools: Vec<ToolDefinition>,
    pub cancellation: CancellationToken,
    pub camera_context: CameraContext,
    /// Maximum frames per recent-history request (1–12). Latest always sends at most one.
    pub camera_frame_limit: usize,
    /// Emit request, provider-request, history and tts-input snapshots for inspection.
    /// These can include full conversations, tool results and camera images. Defaults to false.
    pub capture_requests: bool,
}
impl CascadeConfig {
    pub fn new(language: Arc<dyn LanguageProvider>, speech: Arc<dyn SpeechOutput>) -> Self {
        Self {
            language,
            speech,
            transcription: None,
            camera_context: CameraContext::Latest,
            camera_frame_limit: MAX_FRAMES,
            capture_requests: false,
            conversation: Conversation::default(),
            tools: vec![],
            cancellation: CancellationToken::new(),
        }
    }
    pub fn connect(self) -> Result<LiveSession> {
        self.connect_with_speech_cues(BTreeMap::new())
    }

    /// The host supplies the prompt and a map of leading cues such as `[laughs]`.
    /// A `None` value forwards the cue inline. A `Some` value supplies the
    /// separate voice instruction. Only the first speech segment gets the cue.
    pub fn connect_with_speech_cues(
        self,
        cues: BTreeMap<String, Option<String>>,
    ) -> Result<LiveSession> {
        let camera = CameraBuffer::new(self.camera_context, self.camera_frame_limit)?;
        let seen_calls = self
            .conversation
            .validated_tool_call_ids()?
            .into_iter()
            .map(str::to_owned)
            .collect();
        let cancellation = self.cancellation.child_token();
        let (commands, rx) = mpsc::channel(32);
        let (events, output) = mpsc::channel(128);
        let generation = Arc::new(AtomicU64::new(0));
        let failure = Arc::new(std::sync::Mutex::new(None));
        let input = self.transcription.as_ref().map(|s| s.input.clone());
        let sender = CascadeSender {
            commands,
            cancellation: cancellation.clone(),
            input: input.clone(),
        };
        let receiver = CascadeReceiver {
            events: output,
            failure: failure.clone(),
            queued: VecDeque::new(),
            cancellation: cancellation.clone(),
            generation: generation.clone(),
        };
        let offered = self.tools.iter().map(|tool| tool.name.clone()).collect();
        tokio::spawn(async move {
            let mut actor = Actor::new(
                self,
                events,
                cancellation.clone(),
                generation,
                seen_calls,
                camera,
                cues,
            );
            let result = actor.run(rx).await;
            actor.cancel_work();
            if let Err(error) = result {
                *failure.lock().unwrap() = Some(error);
            }
            cancellation.cancel();
            if let Some(input) = input {
                let _ = tokio::time::timeout(Duration::from_secs(1), input.close()).await;
            }
        });
        Ok(LiveSession {
            sender: LiveSender {
                backend: SenderBackend::Cascade(sender),
            },
            receiver: LiveReceiver {
                backend: ReceiverBackend::Cascade(receiver),
            },
            offered,
        })
    }
}
#[derive(Clone)]
pub(super) struct CascadeSender {
    commands: mpsc::Sender<(Command, oneshot::Sender<Result<()>>)>,
    cancellation: CancellationToken,
    input: Option<Arc<dyn crate::speech_stream::SpeechInput>>,
}
enum Command {
    Text(String, Role, bool),
    Camera(CameraInput),
    Results(Vec<LiveToolResult>),
    Interrupt,
    Played(String, usize, u64),
    PlaybackStopped(String),
}
impl CascadeSender {
    async fn request(&self, command: Command) -> Result<()> {
        crate::error::check_cancel(&self.cancellation)?;
        let (tx, rx) = oneshot::channel();
        self.commands
            .try_send((command, tx))
            .map_err(|_| Error::Protocol("cascade command queue full or closed".into()))?;
        tokio::select! {
            biased;
            result = rx => result.map_err(|_| Error::Cancelled)?,
            _ = self.cancellation.cancelled() => Err(Error::Cancelled),
        }
    }

    pub fn input_sample_rate(&self) -> u32 {
        self.input.as_ref().map_or(24000, |i| i.sample_rate())
    }
    pub async fn append_audio(&self, frame: &PcmFrame) -> Result<()> {
        let input = self
            .input
            .as_ref()
            .ok_or_else(|| Error::Invalid("this session has no transcription provider".into()))?;
        tokio::select! { biased; _ = self.cancellation.cancelled() => Err(Error::Cancelled), result = input.append(frame) => result.map_err(|e| e.at_stage(ProviderStage::Transcription)) }
    }
    pub async fn end_audio(&self) -> Result<()> {
        let input = self
            .input
            .as_ref()
            .ok_or_else(|| Error::Invalid("this session has no transcription provider".into()))?;
        tokio::select! { biased; _ = self.cancellation.cancelled() => Err(Error::Cancelled), result = input.end_turn() => result.map_err(|e| e.at_stage(ProviderStage::Transcription)) }
    }
    pub async fn send_text(&self, text: &str, role: Role, complete: bool) -> Result<()> {
        if text.trim().is_empty() || text.len() > 32768 || role == Role::ToolResults {
            return Err(Error::Invalid(
                "text requires 1–32768 bytes and a user/assistant role".into(),
            ));
        }
        self.request(Command::Text(text.into(), role, complete))
            .await
    }
    pub async fn append_image(&self, data: &str, mime: &str) -> Result<()> {
        let image = LiveImage {
            data: data.into(),
            mime_type: mime.into(),
        };
        if data.len() > 2 * 1024 * 1024 {
            return Err(Error::Invalid("camera image exceeds 2 MiB".into()));
        }
        image.validate()?;
        self.request(Command::Camera(CameraInput::Image(image)))
            .await
    }
    pub async fn append_camera_frame(&self, frame: &CameraFrame) -> Result<()> {
        frame.validate()?;
        self.request(Command::Camera(CameraInput::Frame(frame.clone())))
            .await
    }
    pub async fn send_tool_results(&self, results: &[LiveToolResult]) -> Result<()> {
        self.request(Command::Results(results.to_vec())).await
    }
    pub async fn interrupt(&self) -> Result<()> {
        self.request(Command::Interrupt).await
    }
    pub async fn truncate_audio(&self, id: &str, index: usize, ms: u64) -> Result<()> {
        self.request(Command::Played(id.into(), index, ms)).await
    }
    pub async fn playback_stopped(&self, id: &str) -> Result<()> {
        self.request(Command::PlaybackStopped(id.into())).await
    }
    pub async fn close(&self) -> Result<()> {
        self.cancellation.cancel();
        Ok(())
    }
}
type Output = (Option<u64>, Vec<LiveEvent>);
pub(super) struct CascadeReceiver {
    events: mpsc::Receiver<Output>,
    failure: Arc<std::sync::Mutex<Option<Error>>>,
    queued: VecDeque<LiveEvent>,
    cancellation: CancellationToken,
    generation: Arc<AtomicU64>,
}
impl CascadeReceiver {
    pub async fn next_events(&mut self) -> Result<Option<Vec<LiveEvent>>> {
        if let Some(error) = self.failure.lock().unwrap().take() {
            return Err(error);
        }
        if !self.queued.is_empty() {
            return Ok(Some(self.queued.drain(..).collect()));
        }
        loop {
            let output = tokio::select! { biased; value = self.events.recv() => value, _ = self.cancellation.cancelled() => self.events.try_recv().ok() };
            let Some((generation, result)) = output else {
                if let Some(error) = self.failure.lock().unwrap().take() {
                    return Err(error);
                }
                return Ok(None);
            };
            if generation.is_none_or(|g| g == self.generation.load(Ordering::SeqCst)) {
                return Ok(Some(result));
            }
        }
    }
    pub async fn next_event(&mut self) -> Result<Option<LiveEvent>> {
        if let Some(event) = self.queued.pop_front() {
            return Ok(Some(event));
        }
        if let Some(events) = self.next_events().await? {
            self.queued.extend(events);
        }
        Ok(self.queued.pop_front())
    }
    pub async fn drain_received(&mut self) -> Result<Vec<LiveEvent>> {
        let mut events: Vec<_> = self.queued.drain(..).collect();
        while let Ok((generation, result)) = self.events.try_recv() {
            if generation.is_none_or(|g| g == self.generation.load(Ordering::SeqCst)) {
                events.extend(result);
            }
        }
        Ok(events)
    }
}
impl Drop for CascadeReceiver {
    fn drop(&mut self) {
        self.cancellation.cancel();
    }
}

enum Work {
    ProviderRequest(crate::ProviderRequest),
    Text(String),
    Done(Result<Message>),
    Audio(usize, PcmFrame),
    SegmentDone(usize),
    Timing(usize, Vec<SpeechTiming>),
    SynthesisText(usize, String, Option<String>),
    Synthesized,
    Failed(Error),
}
struct Segment {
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
enum Delivery {
    Inline(String),
    Instructions(String),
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

enum RoundPhase {
    Generating(mpsc::Sender<(usize, String, Option<Delivery>)>),
    DrainingSpeech,
    Playing,
    AwaitingStop { since: Duration },
    Stopped,
}
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum NextReply {
    None,
    UserTurn,
    AwaitingToolResults,
    AwaitingPlayback { since: Duration },
}

impl NextReply {
    fn take_ready(&mut self, tools_done: bool, playback_done: bool, now: Duration) -> bool {
        if *self == Self::None || !tools_done {
            return false;
        }
        if !playback_done {
            if *self == Self::AwaitingToolResults {
                *self = Self::AwaitingPlayback { since: now };
            }
            return false;
        }
        *self = Self::None;
        true
    }
}

struct Round {
    id: u64,
    message: usize,
    text: String,
    segmented: usize,
    delivery: Option<Delivery>,
    segments: Vec<Segment>,
    phase: RoundPhase,
}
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
impl Segment {
    fn duration_ms(&self) -> u64 {
        match self.audio {
            SegmentAudio::Pending => 0,
            SegmentAudio::Streaming { samples, rate } => samples * 1000 / u64::from(rate),
            SegmentAudio::Finished { duration_ms } => duration_ms,
        }
    }
    fn record_playback(&mut self, ms: u64) -> Result<()> {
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
    // The last playback report can arrive before or after synthesis finishes.
    fn finish_if_played(&mut self) {
        if matches!(self.phase, RoundPhase::Playing)
            && self.segments.iter().all(Segment::played_in_full)
        {
            self.phase = RoundPhase::Stopped;
        }
    }

    fn update_text(&mut self, text: &str, trigger: SegmentTrigger) -> Result<()> {
        if !text.starts_with(&self.text) || text.len() > 65536 {
            return Err(Error::Protocol(
                "language text revised or exceeded 64 KiB".into(),
            ));
        }
        self.text.push_str(&text[self.text.len()..]);

        let RoundPhase::Generating(synthesis) = &self.phase else {
            return Ok(());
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
                .try_send((index, text.to_owned(), self.delivery.take()))
                .map_err(|_| Error::Protocol("speech text queue overflow".into()))?;
            self.segments.push(Segment {
                start,
                timing: vec![],
                end: self.segmented,
                audio: SegmentAudio::Pending,
                played_ms: 0,
            });
        }
        Ok(())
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
struct Actor {
    config: CascadeConfig,
    output: mpsc::Sender<Output>,
    cancel: CancellationToken,
    generation: Arc<AtomicU64>,
    work_cancel: CancellationToken,
    work_tx: mpsc::Sender<(u64, Work)>,
    work_rx: mpsc::Receiver<(u64, Work)>,
    round: Option<Round>,
    pending: BTreeMap<String, String>,
    seen_calls: HashSet<String>,
    queued: Vec<Message>,
    camera: CameraBuffer,
    cues: BTreeMap<String, Option<String>>,
    started: tokio::time::Instant,
    last_committed_turn: Option<u64>,
    rounds: usize,
    next_reply: NextReply,
}
impl Actor {
    fn new(
        config: CascadeConfig,
        output: mpsc::Sender<Output>,
        cancel: CancellationToken,
        generation: Arc<AtomicU64>,
        seen_calls: HashSet<String>,
        camera: CameraBuffer,
        cues: BTreeMap<String, Option<String>>,
    ) -> Self {
        let (work_tx, work_rx) = mpsc::channel(128);
        Self {
            camera,
            cues,
            started: tokio::time::Instant::now(),
            config,
            output,
            cancel,
            generation,
            work_cancel: CancellationToken::new(),
            work_tx,
            work_rx,
            round: None,
            pending: BTreeMap::new(),
            seen_calls,
            queued: Vec::new(),
            last_committed_turn: None,
            rounds: 0,
            next_reply: NextReply::None,
        }
    }
    fn emit(&self, generation: Option<u64>, events: Vec<LiveEvent>) -> Result<()> {
        self.output.try_send((generation, events)).map_err(|_| {
            Error::Protocol("cascade output overflow; consumer must keep polling".into())
        })
    }
    fn diagnostic(&self, state: Value) -> Result<()> {
        self.emit(None, vec![LiveEvent::ProviderState { state }])
    }
    fn report_history(&self) -> Result<()> {
        if self.config.capture_requests {
            self.diagnostic(json!({"kind":"history","conversation":self.config.conversation}))?;
        }
        Ok(())
    }
    fn cancel_work(&mut self) {
        self.generation.fetch_add(1, Ordering::SeqCst);
        self.work_cancel.cancel();
    }
    async fn run(
        &mut self,
        mut commands: mpsc::Receiver<(Command, oneshot::Sender<Result<()>>)>,
    ) -> Result<()> {
        let input_rate = self
            .config
            .transcription
            .as_ref()
            .map(|s| s.input.sample_rate());
        let mut transcription = self
            .config
            .transcription
            .take()
            .map(|session| session.events)
            .unwrap_or_else(|| futures_util::stream::pending().boxed());
        let mut tick = tokio::time::interval(Duration::from_millis(200));
        self.diagnostic(json!({"kind":"connected","runtime":"rust","inputSampleRate":input_rate}))?;
        loop {
            tokio::select! {
                biased;
                _ = self.cancel.cancelled() => return Ok(()),
                command = commands.recv() => {
                    let Some((command,reply)) = command else { return Ok(()) };
                    let result = self.command(command);
                    let _ = reply.send(result);
                }
                event = transcription.next() => {
                    let event = event.unwrap_or_else(|| Err(Error::Protocol("transcription stream ended".into())))
                        .map_err(|e| e.at_stage(ProviderStage::Transcription))?;
                    self.transcription(event)?;
                }
                Some((generation,work)) = self.work_rx.recv() => {
                    if generation == self.generation.load(Ordering::SeqCst) { self.work(work)?; }
                }
                _ = tick.tick() => self.tick()?,
            }
        }
    }
    fn tick(&mut self) -> Result<()> {
        let now = self.started.elapsed();
        if let NextReply::AwaitingPlayback { since } = self.next_reply
            && now.saturating_sub(since) > Duration::from_secs(30)
        {
            return Err(Error::Protocol(
                "playback acknowledgement timed out before tool continuation".into(),
            ));
        }
        if let Some(RoundPhase::AwaitingStop { since }) = self.round.as_ref().map(|r| &r.phase)
            && now.saturating_sub(*since) >= Duration::from_millis(500)
        {
            self.finish_cut(false)?;
        }
        Ok(())
    }

    fn transcription(&mut self, event: TranscriptionEvent) -> Result<()> {
        let is_committed = |turn: u64| self.last_committed_turn.is_some_and(|last| turn <= last);
        match event {
            TranscriptionEvent::Started { id } => {
                if id.parse::<u64>().is_ok_and(is_committed) {
                    return Ok(());
                }
                self.interrupt()?;
                self.emit(None, vec![LiveEvent::SpeechStarted { id: Some(id) }])
            }
            TranscriptionEvent::Transcript {
                id,
                text,
                committed,
            } => {
                let turn = id.parse::<u64>().map_err(|_| {
                    Error::Protocol("transcription turn IDs must be increasing integers".into())
                })?;
                if is_committed(turn) {
                    return Ok(());
                }
                self.emit(
                    None,
                    vec![LiveEvent::Transcript {
                        input: true,
                        text: text.clone(),
                        final_result: committed,
                        id: Some(id),
                        text_output: false,
                    }],
                )?;
                if committed {
                    self.last_committed_turn = Some(turn);
                    if !text.trim().is_empty() {
                        self.commit(Message::user(text))?;
                    }
                }
                Ok(())
            }
            TranscriptionEvent::Observation { event } => {
                self.diagnostic(json!({"kind":"stt","event":event}))
            }
        }
    }
    fn command(&mut self, command: Command) -> Result<()> {
        match command {
            Command::Text(text, role, true) => {
                self.emit(
                    None,
                    vec![LiveEvent::Transcript {
                        input: true,
                        text: text.clone(),
                        final_result: true,
                        id: None,
                        text_output: true,
                    }],
                )?;
                self.commit(Message::text(role, text))
            }
            Command::Text(text, role, false) => {
                if self
                    .round
                    .as_ref()
                    .is_some_and(|r| matches!(r.phase, RoundPhase::Generating(_)))
                    || !self.pending.is_empty()
                {
                    return Err(Error::Invalid(
                        "silent context requires an idle model".into(),
                    ));
                }
                self.config
                    .conversation
                    .messages
                    .push(Message::text(role, text));
                Ok(())
            }
            Command::Camera(input) => {
                let event = self
                    .camera
                    .push(input, self.started.elapsed().as_millis() as u64)?;
                self.diagnostic(event)
            }
            Command::Interrupt => self.interrupt(),
            Command::PlaybackStopped(id) => {
                if self.round.as_ref().is_some_and(|r| {
                    matches!(r.phase, RoundPhase::AwaitingStop { .. }) && r.id.to_string() == id
                }) {
                    self.finish_cut(true)?;
                }
                Ok(())
            }
            Command::Played(id, index, ms) => {
                let Some(round) = self.round.as_mut().filter(|r| r.id.to_string() == id) else {
                    if id
                        .parse::<u64>()
                        .is_ok_and(|n| n < self.generation.load(Ordering::SeqCst))
                    {
                        return Ok(());
                    }
                    return Err(Error::Invalid("unknown playback item".into()));
                };
                if matches!(round.phase, RoundPhase::Stopped) {
                    return Ok(());
                }
                let segment = round
                    .segments
                    .get_mut(index)
                    .ok_or_else(|| Error::Invalid("unknown audio segment".into()))?;
                segment.record_playback(ms)?;
                round.finish_if_played();
                self.advance()
            }
            Command::Results(results) => {
                let mut ids = HashSet::new();
                for result in &results {
                    if self.pending.get(&result.call_id) != Some(&result.name)
                        || !ids.insert(&result.call_id)
                    {
                        return Err(Error::Invalid(
                            "unknown, duplicate or mismatched cascade tool result".into(),
                        ));
                    }
                    for image in &result.images {
                        image.validate()?;
                    }
                }
                if results.is_empty() {
                    return Ok(());
                }
                let mut items = vec![];
                for result in results {
                    self.pending.remove(&result.call_id);
                    let result_value = if result.images.is_empty() {
                        result.result
                    } else {
                        let mut content =
                            vec![json!({"type":"text","text":result.result.to_string()})];
                        content.extend(result.images.iter().map(
                            |i| json!({"type":"image","base64":i.data,"mimeType":i.mime_type}),
                        ));
                        json!({"type":"tool-content","content":content})
                    };
                    items.push(Item::ToolResult {
                        call_id: result.call_id,
                        name: result.name,
                        result: result_value,
                    });
                }
                self.config
                    .conversation
                    .messages
                    .push(Message::new(Role::ToolResults, items));
                if self.pending.is_empty() {
                    // Stop cancels the reply, but queued user input still belongs in history.
                    self.config.conversation.messages.append(&mut self.queued);
                    self.advance()?;
                    self.report_history()?;
                }
                Ok(())
            }
        }
    }
    fn commit(&mut self, mut message: Message) -> Result<()> {
        if self.queued.len() >= 8 {
            return Err(Error::Invalid(
                "too many turns waiting for tool results".into(),
            ));
        }
        self.interrupt()?;
        self.rounds = 0;
        self.next_reply = NextReply::UserTurn;
        self.camera
            .attach(&mut message, self.started.elapsed().as_millis() as u64);
        if !self.pending.is_empty() {
            self.queued.push(message);
            return self.diagnostic(json!({"kind":"waiting-for-tools"}));
        }
        self.config.conversation.messages.push(message);
        self.advance()
    }
    fn interrupt(&mut self) -> Result<()> {
        self.next_reply = NextReply::None;
        self.cancel_work();
        let Some(round) = &mut self.round else {
            return Ok(());
        };
        if matches!(
            round.phase,
            RoundPhase::AwaitingStop { .. } | RoundPhase::Stopped
        ) {
            return Ok(());
        }
        round.phase = RoundPhase::AwaitingStop {
            since: self.started.elapsed(),
        };
        let id = round.id.to_string();
        self.emit(None, vec![LiveEvent::Interrupted])?;
        self.diagnostic(json!({"kind":"playback-stop-requested","itemId":id}))
    }

    fn finish_cut(&mut self, confirmed: bool) -> Result<()> {
        if let Some(round) = &mut self.round {
            let cut = round.playback_cut(confirmed);
            let message = &mut self.config.conversation.messages[round.message];
            replace_visible_text(message, &cut.retained_text)?;
            round.phase = RoundPhase::Stopped;
            // Metadata is diagnostic, not provider replay content. The discarded
            // tail is emitted to the host, never retained in model history.
            if !cut.unplayed_text.is_empty() {
                let meta = message.meta.get_or_insert_with(|| json!({}));
                meta["cascadeInterruption"] = json!({"itemId":cut.item_id,"playedMs":cut.played_ms,"accuracy":cut.accuracy,"playbackConfirmed":cut.playback_confirmed});
                self.diagnostic(json!({"kind":"playback-cut","cut":cut}))?;
            }
            self.report_history()?;
        }
        self.advance()
    }
    fn advance(&mut self) -> Result<()> {
        if self.next_reply == NextReply::None {
            return Ok(());
        }
        let playback_ready = self
            .round
            .as_ref()
            .is_none_or(|r| matches!(r.phase, RoundPhase::Stopped));
        if !self.next_reply.take_ready(
            self.pending.is_empty(),
            playback_ready,
            self.started.elapsed(),
        ) {
            return Ok(());
        }
        self.cancel_work();
        self.rounds += 1;
        if self.rounds > 12 || self.config.conversation.messages.len() > 256 {
            return Err(Error::Invalid(
                "cascade conversation/round limit reached; start a new session".into(),
            ));
        }
        // Keep this turn's frozen images through tool continuations, but release
        // camera payloads from older turns. Caller/tool images are unrelated.
        let last_user = self
            .config
            .conversation
            .messages
            .iter()
            .rposition(|m| m.role == Role::User);
        for (index, message) in self.config.conversation.messages.iter_mut().enumerate() {
            if Some(index) != last_user {
                prune(message);
            }
        }
        let mut conversation = self.config.conversation.clone();
        if let Some(reply) = conversation
            .messages
            .iter()
            .rev()
            .find(|m| m.role == Role::Assistant)
            && let Some(cut) = reply
                .meta
                .as_ref()
                .and_then(|meta| meta.get("cascadeInterruption"))
        {
            let instructions = &mut conversation.instructions;
            instructions.push_str("\nPlayback of the previous assistant reply was interrupted. ");
            if reply.answer().is_empty() {
                instructions.push_str("No spoken text was retained from that reply. ");
            } else {
                instructions.push_str("Its text in the conversation ends at the playback cutoff. ");
            }
            let boundary = match cut["accuracy"].as_str() {
                Some("provider-timed") => "The cutoff uses speech timing.",
                Some("segment-boundary") => {
                    "Only complete speech segments were retained. Additional words may have played."
                }
                _ => "The last word is estimated from audio duration.",
            };
            instructions.push_str(boundary);
            if cut["playbackConfirmed"] != true {
                instructions.push_str(" The final playback position is unconfirmed.");
            }
            instructions.push_str(
                " Respond to the latest input. Mention the interruption only if relevant.",
            );
        }
        conversation.messages.retain(|m| !m.items.is_empty());
        conversation.validate()?;
        if serde_json::to_vec(&self.config.conversation)?.len() > 8 * 1024 * 1024 {
            return Err(Error::Invalid(
                "conversation exceeds 8 MiB; start a new session".into(),
            ));
        }
        let generation = self.generation.load(Ordering::SeqCst);
        self.work_cancel = self.cancel.child_token();
        let cancel = self.work_cancel.clone();
        let language = self.config.language.clone();
        let tx = self.work_tx.clone();
        let mut options = ChatOptions {
            cancellation: cancel.clone(),
            tools: Some(self.config.tools.clone()),
            max_tokens: Some(1024),
            max_retries: 0,
            ..Default::default()
        };
        let capture_requests = self.config.capture_requests;
        if capture_requests {
            let camera = last_user
                .and_then(|i| self.config.conversation.messages[i].meta.as_ref())
                .and_then(|meta| meta.get("cascadeCamera"));
            self.diagnostic(json!({"kind":"request","itemId":generation.to_string(),"camera":camera,"conversation":conversation,"tools":options.tools,"maxTokens":options.max_tokens}))?;
            let request_tx = tx.clone();
            options.on_request = Some(Arc::new(move |request| {
                let _ = request_tx.try_send((generation, Work::ProviderRequest(request)));
            }));
        }
        tokio::spawn(async move {
            let mut overflow = false;
            let mut update = |m: &Message| {
                if tx.try_send((generation, Work::Text(m.answer()))).is_err() {
                    overflow = true;
                    cancel.cancel();
                }
            };
            let result = tokio::select! { biased; _=cancel.cancelled()=>Err(Error::Cancelled), _=tokio::time::sleep(Duration::from_secs(60))=>Err(Error::Protocol("language response timed out".into())), result=language.complete(&conversation,&options,&mut update)=>result };
            let result = if overflow {
                Err(Error::Protocol("language update queue overflow".into()))
            } else {
                result
            };
            let _ = tx.send((generation, Work::Done(result))).await;
        });
        let (synthesis, mut segments) = mpsc::channel::<(usize, String, Option<Delivery>)>(32);
        let speech = self.config.speech.clone();
        let tx = self.work_tx.clone();
        let cancel = self.work_cancel.clone();
        let task_cancel = cancel.clone();
        let synthesis_work = async move {
            let result: Result<()> = async {
                while let Some((index, mut text, delivery)) = segments.recv().await {
                    let mut prefix_len = 0;
                    let mut instructions = None;
                    match delivery {
                        Some(Delivery::Inline(tag)) => {
                            prefix_len = tag.len() + 1;
                            text = format!("{tag} {text}");
                        }
                        Some(Delivery::Instructions(direction)) => instructions = Some(direction),
                        None => {}
                    }
                    if capture_requests {
                        tx.send((
                            generation,
                            Work::SynthesisText(index, text.clone(), instructions.clone()),
                        ))
                        .await
                        .map_err(|_| Error::Cancelled)?;
                    }
                    let mut stream = tokio::time::timeout(Duration::from_secs(15), async {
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
                    while let Some(frame) =
                        tokio::time::timeout(Duration::from_secs(15), stream.next())
                            .await
                            .map_err(|_| Error::Protocol("speech stream timed out".into()))?
                    {
                        let frame = match frame? {
                            SpeechEvent::Audio(frame) => frame,
                            SpeechEvent::Timing(mut points) => {
                                if prefix_len != 0 {
                                    points.retain(|p| p.text_end > prefix_len);
                                    for p in &mut points {
                                        p.text_end -= prefix_len;
                                    }
                                }
                                tx.send((generation, Work::Timing(index, points)))
                                    .await
                                    .map_err(|_| Error::Cancelled)?;
                                continue;
                            }
                        };
                        frame.validate()?;
                        // At most 100 ms per queued frame, independent of provider chunking.
                        for samples in frame.samples.chunks((frame.sample_rate / 10) as usize) {
                            tx.send((
                                generation,
                                Work::Audio(
                                    index,
                                    PcmFrame {
                                        samples: samples.to_vec(),
                                        sample_rate: frame.sample_rate,
                                    },
                                ),
                            ))
                            .await
                            .map_err(|_| Error::Cancelled)?;
                        }
                    }
                    tx.send((generation, Work::SegmentDone(index)))
                        .await
                        .map_err(|_| Error::Cancelled)?;
                }
                tx.send((generation, Work::Synthesized))
                    .await
                    .map_err(|_| Error::Cancelled)?;
                Ok(())
            }
            .await;
            if let Err(error) = result {
                let _ = tx.send((generation, Work::Failed(error))).await;
            }
        };
        tokio::spawn(async move {
            tokio::select! { biased; _=task_cancel.cancelled()=>{}, _=synthesis_work=>{} }
        });
        let message = self.config.conversation.messages.len();
        self.config
            .conversation
            .messages
            .push(Message::assistant(""));
        self.round = Some(Round {
            id: generation,
            message,
            text: String::new(),
            segmented: 0,
            delivery: None,
            segments: vec![],
            phase: RoundPhase::Generating(synthesis),
        });
        self.emit(Some(generation), vec![LiveEvent::ResponseStarted])
    }
    fn work(&mut self, work: Work) -> Result<()> {
        let Some(round) = &mut self.round else {
            return Err(Error::Protocol("cascade update without a response".into()));
        };
        let id = round.id;
        match work {
            Work::ProviderRequest(request) => self.diagnostic(
                json!({"kind":"provider-request","itemId":id.to_string(),"request":request}),
            ),
            Work::Text(text) => {
                let (delivery, text) = split_cue(&text, &self.cues, false);
                if text == round.text {
                    return Ok(());
                }
                if round.segments.is_empty() {
                    round.delivery = delivery;
                }
                round.update_text(text, SegmentTrigger::Update)?;
                self.emit(
                    Some(id),
                    vec![LiveEvent::Transcript {
                        input: false,
                        text: text.to_owned(),
                        final_result: false,
                        id: Some(id.to_string()),
                        text_output: true,
                    }],
                )
            }
            Work::Done(result) => {
                let mut message = result.map_err(|e| e.at_stage(ProviderStage::Language))?;
                let calls = message.validated_calls(&mut self.seen_calls)?;
                let answer = message.answer();
                let (delivery, text) = split_cue(&answer, &self.cues, true);
                if delivery.is_some() {
                    // Preserve the signed provider replay verbatim. The visible
                    // transcript still excludes the cue.
                    if signed_text(&message) {
                        set_text_items(&mut message, text);
                    } else {
                        replace_visible_text(&mut message, text)?;
                    }
                }
                if round.segments.is_empty() {
                    round.delivery = delivery;
                }
                round.update_text(text, SegmentTrigger::Finished)?;
                round.phase = RoundPhase::DrainingSpeech;
                let mut events = vec![LiveEvent::Transcript {
                    input: false,
                    text: round.text.clone(),
                    final_result: true,
                    id: Some(id.to_string()),
                    text_output: true,
                }];
                for (call_id, name, arguments) in calls {
                    self.pending.insert(call_id.clone(), name.clone());
                    if !self.config.tools.iter().any(|t| t.name == name && t.silent) {
                        self.next_reply = NextReply::AwaitingToolResults;
                    }
                    events.push(LiveEvent::ToolCall {
                        call_id,
                        name,
                        arguments,
                    });
                }
                self.config.conversation.messages[round.message] = message;
                events.push(LiveEvent::ResponseEnded);
                self.emit(None, events)?;
                self.report_history()
            }
            Work::Audio(index, frame) => {
                let segment = &mut round.segments[index];
                let count = frame.samples.len() as u64;
                match &mut segment.audio {
                    SegmentAudio::Pending => {
                        segment.audio = SegmentAudio::Streaming {
                            samples: count,
                            rate: frame.sample_rate,
                        }
                    }
                    SegmentAudio::Streaming { samples, rate } if *rate == frame.sample_rate => {
                        *samples += count
                    }
                    SegmentAudio::Streaming { .. } => {
                        return Err(Error::Protocol(
                            "speech sample rate changed within a segment".into(),
                        )
                        .at_stage(ProviderStage::Speech));
                    }
                    SegmentAudio::Finished { .. } => {
                        return Err(Error::Protocol("audio after segment completion".into())
                            .at_stage(ProviderStage::Speech));
                    }
                }
                self.emit(
                    Some(id),
                    vec![LiveEvent::Audio {
                        frame,
                        item_id: Some(id.to_string()),
                        content_index: Some(index),
                    }],
                )
            }
            Work::SynthesisText(index, text, instructions) => {
                let mut input = json!({"kind":"tts-input","itemId":id.to_string(),"contentIndex":index,"text":text});
                if let Some(direction) = instructions {
                    input["instructions"] = json!(direction);
                }
                self.diagnostic(input)
            }
            Work::Timing(index, points) => {
                let segment = &mut round.segments[index];
                for point in points {
                    let previous = segment.timing.last();
                    if point.text_end > segment.end - segment.start
                        || !round.text.is_char_boundary(segment.start + point.text_end)
                        || previous.is_some_and(|p| {
                            point.text_end <= p.text_end || point.end_ms < p.end_ms
                        })
                        || segment.timing.len() >= 65536
                    {
                        return Err(Error::Protocol("invalid speech alignment".into())
                            .at_stage(ProviderStage::Speech));
                    }
                    segment.timing.push(point);
                }
                Ok(())
            }
            Work::SegmentDone(index) => {
                let segment = &mut round.segments[index];
                if !matches!(segment.audio, SegmentAudio::Streaming { .. }) {
                    return Err(Error::Protocol("speech provider returned no audio".into())
                        .at_stage(ProviderStage::Speech));
                }
                let duration_ms = segment.duration_ms();
                segment.audio = SegmentAudio::Finished { duration_ms };
                let state = json!({"kind":"segment-done","itemId":round.id.to_string(),"contentIndex":index,"durationMs":duration_ms});
                self.diagnostic(state)
            }
            Work::Synthesized => {
                round.phase = RoundPhase::Playing;
                round.finish_if_played();
                self.diagnostic(json!({"kind":"synthesis-complete","itemId":id.to_string()}))?;
                self.advance()
            }
            Work::Failed(error) => Err(error.at_stage(ProviderStage::Speech)),
        }
    }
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
    fn reply_waits_for_both_and_starts_once() {
        let since = Duration::from_secs(kani::any());
        let now = Duration::from_secs(kani::any());
        let initial = match kani::any::<u8>() {
            0 => NextReply::None,
            1 => NextReply::UserTurn,
            2 => NextReply::AwaitingToolResults,
            _ => NextReply::AwaitingPlayback { since },
        };
        let mut next = initial;
        let tools_done = kani::any();
        let playback_done = kani::any();
        let started = next.take_ready(tools_done, playback_done, now);
        let queued = initial != NextReply::None;
        assert_eq!(started, queued && tools_done && playback_done);
        if started {
            assert_eq!(next, NextReply::None);
        } else if initial == NextReply::AwaitingToolResults && tools_done {
            assert_eq!(next, NextReply::AwaitingPlayback { since: now });
        } else {
            assert_eq!(next, initial);
        }
        // Duplicates must neither start a second reply nor extend the deadline.
        let after_first = next;
        assert!(!next.take_ready(tools_done, playback_done, Duration::MAX));
        assert_eq!(next, after_first);
        assert_eq!(
            next.take_ready(true, true, Duration::MAX),
            queued && !started
        );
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
