//! A bounded STT → language provider → speech pipeline. LiveAgent executes tools.
mod round;
mod workers;

use super::camera::{CameraBuffer, CameraInput, MAX_FRAMES, prune};
use super::*;
use crate::ProviderStage;
use crate::speech_stream::{SpeechOutput, SpeechTiming, TranscriptionEvent, TranscriptionSession};
use futures_util::StreamExt;
pub use round::PlaybackCut;
use round::Segment;
use serde_json::json;
use std::{
    collections::{BTreeMap, HashSet, VecDeque},
    sync::Arc,
    time::Duration,
};
use tokio::sync::{mpsc, oneshot};
use workers::SpeechInput;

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
        let (fail, failure) = oneshot::channel();
        let input = self.transcription.as_ref().map(|s| s.input.clone());
        let sender = CascadeSender {
            commands,
            cancellation: cancellation.clone(),
            input: input.clone(),
        };
        let receiver = CascadeReceiver {
            events: output,
            failure,
            queued: VecDeque::new(),
            cancellation: cancellation.clone(),
        };
        let offered = self.tools.iter().map(|tool| tool.name.clone()).collect();
        tokio::spawn(async move {
            let mut actor = Actor {
                config: self,
                output: events,
                cancel: cancellation.clone(),
                last_id: 0,
                round: None,
                pending: BTreeMap::new(),
                seen_calls,
                queued: Vec::new(),
                camera,
                cues,
                started: tokio::time::Instant::now(),
                last_committed_turn: None,
                rounds: 0,
                next_reply: NextReply::None,
            };
            let result = actor.run(rx).await;
            if let Err(error) = result {
                let _ = fail.send(error);
            }
            cancellation.cancel();
            drop(actor);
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
    Played(u64, usize, u64),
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

    pub fn input_sample_rate(&self) -> Option<u32> {
        self.input.as_ref().map(|i| i.sample_rate())
    }
    pub async fn append_audio(&self, frame: &PcmFrame) -> Result<()> {
        let input = self
            .input
            .as_ref()
            .ok_or_else(|| Error::Invalid("this session has no transcription provider".into()))?;
        tokio::select! {
            biased;
            _ = self.cancellation.cancelled() => Err(Error::Cancelled),
            result = input.append(frame) => result.map_err(|e| e.at_stage(ProviderStage::Transcription)),
        }
    }
    pub async fn end_audio(&self) -> Result<()> {
        let input = self
            .input
            .as_ref()
            .ok_or_else(|| Error::Invalid("this session has no transcription provider".into()))?;
        tokio::select! {
            biased;
            _ = self.cancellation.cancelled() => Err(Error::Cancelled),
            result = input.end_turn() => result.map_err(|e| e.at_stage(ProviderStage::Transcription)),
        }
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
        if data.len() > 2 * 1024 * 1024 {
            return Err(Error::Invalid("camera image exceeds 2 MiB".into()));
        }
        let image = LiveImage {
            data: data.into(),
            mime_type: mime.into(),
        };
        image.validate()?;
        self.request(Command::Camera(CameraInput::Image(image)))
            .await
    }
    pub async fn append_camera_frame(&self, frame: &CameraFrame) -> Result<()> {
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
        let id = id
            .parse()
            .map_err(|_| Error::Invalid("unknown playback item".into()))?;
        self.request(Command::Played(id, index, ms)).await
    }
    pub async fn playback_stopped(&self, id: &str) -> Result<()> {
        self.request(Command::PlaybackStopped(id.into())).await
    }
    pub async fn close(&self) -> Result<()> {
        self.cancellation.cancel();
        Ok(())
    }
}
// Streaming output expires with its reply. Committed history survives interruptions.
type Output = (Option<CancellationToken>, Vec<LiveEvent>);
pub(super) struct CascadeReceiver {
    events: mpsc::Receiver<Output>,
    failure: oneshot::Receiver<Error>,
    queued: VecDeque<LiveEvent>,
    cancellation: CancellationToken,
}
impl CascadeReceiver {
    pub async fn next_events(&mut self) -> Result<Option<Vec<LiveEvent>>> {
        if let Ok(error) = self.failure.try_recv() {
            return Err(error);
        }
        if !self.queued.is_empty() {
            return Ok(Some(self.queued.drain(..).collect()));
        }
        loop {
            let output = tokio::select! {
                biased;
                value = self.events.recv() => value,
                _ = self.cancellation.cancelled() => self.events.try_recv().ok(),
            };
            let Some((cancel, result)) = output else {
                if let Ok(error) = self.failure.try_recv() {
                    return Err(error);
                }
                return Ok(None);
            };
            if cancel.is_none_or(|token| !token.is_cancelled()) {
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
        while let Ok((cancel, result)) = self.events.try_recv() {
            if cancel.is_none_or(|token| !token.is_cancelled()) {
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
enum Delivery {
    Inline(String),
    Instructions(String),
}

enum RoundPhase {
    Generating(mpsc::Sender<SpeechInput>),
    DrainingSpeech,
    Playing,
    AwaitingStop { deadline: tokio::time::Instant },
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
    segments: Vec<Segment>,
    phase: RoundPhase,
    cancel: CancellationToken,
    updates: mpsc::Receiver<Work>,
}

struct Actor {
    config: CascadeConfig,
    output: mpsc::Sender<Output>,
    cancel: CancellationToken,
    last_id: u64,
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
    fn emit(&self, cancel: Option<CancellationToken>, events: Vec<LiveEvent>) -> Result<()> {
        self.output.try_send((cancel, events)).map_err(|_| {
            Error::Protocol("cascade output overflow; consumer must keep polling".into())
        })
    }
    fn stream(&self, event: LiveEvent) -> Result<()> {
        let cancel = self.round.as_ref().map(|r| r.cancel.clone());
        self.emit(cancel, vec![event])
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
        self.diagnostic(json!({"kind":"connected","runtime":"rust","inputSampleRate":input_rate}))?;
        loop {
            let phase = self.round.as_ref().map(|r| &r.phase);
            let deadline = match (phase, self.next_reply) {
                (Some(RoundPhase::AwaitingStop { deadline }), _) => Some(*deadline),
                (_, NextReply::AwaitingPlayback { since }) => {
                    Some(self.started + since + Duration::from_secs(30))
                }
                _ => None,
            };
            let updates = async {
                if let Some(round) = &mut self.round
                    && matches!(
                        round.phase,
                        RoundPhase::Generating(_) | RoundPhase::DrainingSpeech
                    )
                {
                    return round.updates.recv().await;
                }
                std::future::pending().await
            };
            tokio::select! {
                biased;
                _ = self.cancel.cancelled() => return Ok(()),
                command = commands.recv() => {
                    let Some((command, reply)) = command else { return Ok(()) };
                    let result = self.command(command);
                    let _ = reply.send(result);
                }
                _ = wait_until(deadline) => {
                    if matches!(self.next_reply, NextReply::AwaitingPlayback { .. }) {
                        return Err(Error::Protocol("playback acknowledgement timed out before tool continuation".into()));
                    }
                    self.finish_cut(false)?;
                }
                event = transcription.next() => {
                    let event = event.unwrap_or_else(|| Err(Error::Protocol("transcription stream ended".into())))
                        .map_err(|e| e.at_stage(ProviderStage::Transcription))?;
                    self.transcription(event)?;
                }
                work = updates => {
                    let work = work.ok_or_else(|| Error::Protocol("cascade worker stopped unexpectedly".into()))?;
                    self.work(work)?;
                }
            }
        }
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
                if id == 0 || id > self.last_id {
                    return Err(Error::Invalid("unknown playback item".into()));
                }
                let Some(round) = self.round.as_mut().filter(|r| r.id == id) else {
                    // A final cursor may arrive after this reply was released.
                    return Ok(());
                };
                let segment = round
                    .segments
                    .get_mut(index)
                    .ok_or_else(|| Error::Invalid("unknown audio segment".into()))?;
                segment.record_playback(ms)?;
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
        let Some(round) = &mut self.round else {
            return Ok(());
        };
        if matches!(round.phase, RoundPhase::AwaitingStop { .. }) {
            return Ok(());
        }
        round.cancel.cancel();
        round.phase = RoundPhase::AwaitingStop {
            deadline: tokio::time::Instant::now() + Duration::from_millis(500),
        };
        let id = round.id.to_string();
        self.emit(None, vec![LiveEvent::Interrupted])?;
        self.diagnostic(json!({"kind":"playback-stop-requested","itemId":id}))
    }

    fn finish_cut(&mut self, confirmed: bool) -> Result<()> {
        if let Some(round) = &self.round {
            let cut = round.cut(
                &mut self.config.conversation.messages[round.message],
                confirmed,
            )?;
            self.round = None;
            if !cut.unplayed_text.is_empty() {
                self.diagnostic(json!({"kind":"playback-cut","cut":cut}))?;
            }
            self.report_history()?;
        }
        self.advance()
    }
    fn advance(&mut self) -> Result<()> {
        // Playback can finish on either the final cursor or the synthesis event.
        if self.round.as_ref().is_some_and(Round::played_in_full) {
            self.round = None;
        }
        if !self.next_reply.take_ready(
            self.pending.is_empty(),
            self.round.is_none(),
            self.started.elapsed(),
        ) {
            return Ok(());
        }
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
        let round = self.start_round(self.last_id + 1, conversation, last_user)?;
        self.last_id = round.id;
        self.round = Some(round);
        self.config
            .conversation
            .messages
            .push(Message::assistant(""));
        self.stream(LiveEvent::ResponseStarted)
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
                if let Some(event) = round.partial(&text, &self.cues)? {
                    self.stream(event)?;
                }
                Ok(())
            }
            Work::Done(result) => {
                let mut message = result.map_err(|e| e.at_stage(ProviderStage::Language))?;
                let calls = message.validated_calls(&mut self.seen_calls)?;
                let mut events = vec![round.complete(&mut message, &self.cues)?];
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
                round.segments[index].audio(&frame)?;
                self.stream(LiveEvent::Audio {
                    frame,
                    item_id: Some(id.to_string()),
                    content_index: Some(index),
                })
            }
            Work::SynthesisText(index, text, instructions) => {
                let mut input = json!({
                    "kind": "tts-input",
                    "itemId": id.to_string(),
                    "contentIndex": index,
                    "text": text,
                });
                if let Some(direction) = instructions {
                    input["instructions"] = json!(direction);
                }
                self.diagnostic(input)
            }
            Work::Timing(index, points) => round.segments[index].timing(&round.text, points),
            Work::SegmentDone(index) => {
                let duration_ms = round.segments[index].finish()?;
                self.diagnostic(json!({
                    "kind": "segment-done",
                    "itemId": id.to_string(),
                    "contentIndex": index,
                    "durationMs": duration_ms,
                }))
            }
            Work::Synthesized => {
                round.phase = RoundPhase::Playing;
                self.diagnostic(json!({"kind":"synthesis-complete","itemId":id.to_string()}))?;
                self.advance()
            }
            Work::Failed(error) => Err(error.at_stage(ProviderStage::Speech)),
        }
    }
}

#[cfg(kani)]
mod proofs {
    use super::*;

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
}
