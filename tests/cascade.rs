use aiwrapper::{live::*, speech::*, speech_stream::*, *};
use async_trait::async_trait;
use futures_util::{StreamExt, stream::BoxStream};
use serde_json::json;
use std::{
    sync::{Arc, Mutex},
    time::Duration,
};

async fn next(session: &mut LiveSession) -> Vec<LiveEvent> {
    tokio::time::timeout(Duration::from_secs(3), session.receiver.next_events())
        .await
        .unwrap()
        .unwrap()
        .unwrap()
}
async fn next_state(session: &mut LiveSession, kind: &str) -> serde_json::Value {
    loop {
        for event in next(session).await {
            if let LiveEvent::ProviderState { state } = event
                && state["kind"] == kind
            {
                return state;
            }
        }
    }
}

async fn failure_before(session: &mut LiveSession, unexpected: fn(&LiveEvent) -> bool) -> Error {
    tokio::time::timeout(Duration::from_secs(3), async {
        loop {
            match session.receiver.next_events().await {
                Ok(Some(events)) => assert!(!events.iter().any(unexpected)),
                Ok(None) => panic!("session closed without an error"),
                Err(error) => return error,
            }
        }
    })
    .await
    .unwrap()
}

async fn synthesized(session: &mut LiveSession) {
    next_state(session, "synthesis-complete").await;
}

#[tokio::test]
async fn embedded_sessions_deliver_audio_without_request_capture_by_default() {
    let language = MockLang::from_fn(|_, options| {
        assert!(options.on_request.is_none());
        Ok(Message::assistant("Hello."))
    });
    let mut session = CascadeConfig::new(Arc::new(language), Arc::new(MockSpeechOutput))
        .connect()
        .unwrap();
    session.sender.send_realtime_text("hi").await.unwrap();
    let mut heard_audio = false;
    'session: loop {
        for event in next(&mut session).await {
            match event {
                LiveEvent::Audio { .. } => heard_audio = true,
                LiveEvent::ProviderState { state } => match state["kind"].as_str() {
                    Some("request" | "provider-request" | "history" | "tts-input") => {
                        panic!("unexpected capture event: {}", state["kind"])
                    }
                    Some("synthesis-complete") => break 'session,
                    _ => {}
                },
                _ => {}
            }
        }
    }
    assert!(heard_audio);
    session.sender.close().await.unwrap();
}

#[tokio::test]
async fn playback_cut_keeps_only_fully_heard_segments_and_cannot_replay_raw_text() {
    let seen = Arc::new(Mutex::new(vec![]));
    let requests = seen.clone();
    let language = MockLang::from_fn(move |conversation, _| {
        requests.lock().unwrap().push(conversation.clone());
        let mut m = Message::assistant("Heard. Unheard.");
        m.meta = Some(json!({"anthropicContent":[{"type":"text","text":"Heard. Unheard."}]}));
        Ok(m)
    });
    let mut session = CascadeConfig::new(Arc::new(language), Arc::new(MockSpeechOutput))
        .connect()
        .unwrap();
    session.sender.send_realtime_text("hello").await.unwrap();
    let mut first = None;
    loop {
        let events = next(&mut session).await;
        for event in &events {
            if let LiveEvent::Audio {
                item_id,
                content_index: Some(0),
                ..
            } = event
            {
                first = item_id.clone();
            }
        }
        if events.iter().any(
            |e| matches!(e,LiveEvent::ProviderState{state} if state["kind"]=="synthesis-complete"),
        ) {
            break;
        }
    }
    session
        .sender
        .truncate_audio(first.as_ref().unwrap(), 0, 200)
        .await
        .unwrap();
    session.sender.interrupt().await.unwrap();
    session.sender.send_realtime_text("continue").await.unwrap();
    synthesized(&mut session).await;
    {
        let requests = seen.lock().unwrap();
        let previous = &requests[1].messages[1];
        assert_eq!(previous.answer(), "Heard.");
        assert!(
            !serde_json::to_string(&previous.meta)
                .unwrap()
                .contains("Unheard")
        );
    }
    session.sender.close().await.unwrap();
}

struct GatedLanguage {
    gate: CancellationToken,
}

struct PausingLanguage;
#[async_trait]
impl LanguageProvider for PausingLanguage {
    async fn complete(
        &self,
        _: &Conversation,
        options: &ChatOptions,
        update: &mut (dyn for<'m> FnMut(&'m Message) + Send),
    ) -> Result<Message> {
        update(&Message::assistant(
            "Those are the food stalls you're standing in front of no",
        ));
        tokio::select! {
            _ = tokio::time::sleep(Duration::from_millis(350)) => {},
            _ = options.cancellation.cancelled() => return Err(Error::Cancelled),
        }
        Ok(Message::assistant(
            "Those are the food stalls you're standing in front of now.",
        ))
    }
}
struct RecordedSpeech(Arc<Mutex<Vec<String>>>);
#[async_trait]
impl SpeechOutput for RecordedSpeech {
    async fn synthesize(
        &self,
        text: &str,
        cancellation: CancellationToken,
    ) -> Result<BoxStream<'static, Result<PcmFrame>>> {
        self.0.lock().unwrap().push(text.into());
        MockSpeechOutput.synthesize(text, cancellation).await
    }
}
#[tokio::test]
async fn a_pause_before_the_last_word_keeps_the_sentence_in_one_speech_request() {
    let inputs = Arc::new(Mutex::new(vec![]));
    let mut config = CascadeConfig::new(
        Arc::new(PausingLanguage),
        Arc::new(RecordedSpeech(inputs.clone())),
    );
    config.capture_requests = true;
    let mut session = config.connect().unwrap();
    session.sender.send_realtime_text("hi").await.unwrap();
    let mut reported = vec![];
    loop {
        let events = next(&mut session).await;
        for event in &events {
            if let LiveEvent::ProviderState { state } = event
                && state["kind"] == "tts-input"
            {
                reported.push(state["text"].as_str().unwrap().to_owned());
            }
        }
        if events.iter().any(|e| matches!(e, LiveEvent::ProviderState {state} if state["kind"] == "synthesis-complete")) {
            break;
        }
    }
    assert_eq!(
        reported,
        ["Those are the food stalls you're standing in front of now."]
    );
    assert_eq!(reported, *inputs.lock().unwrap());
    session.sender.close().await.unwrap();
}

struct PendingFirstReply {
    started: CancellationToken,
    requests: Arc<Mutex<Vec<Conversation>>>,
}
#[async_trait]
impl LanguageProvider for PendingFirstReply {
    async fn complete(
        &self,
        conversation: &Conversation,
        options: &ChatOptions,
        _: &mut (dyn for<'m> FnMut(&'m Message) + Send),
    ) -> Result<Message> {
        let first = {
            let mut requests = self.requests.lock().unwrap();
            requests.push(conversation.clone());
            requests.len() == 1
        };
        if first {
            self.started.cancel();
            options.cancellation.cancelled().await;
            return Err(Error::Cancelled);
        }
        Ok(Message::assistant("Still listening."))
    }
}
#[tokio::test]
async fn interrupt_before_first_token_does_not_replay_an_empty_assistant() {
    let started = CancellationToken::new();
    let requests = Arc::new(Mutex::new(vec![]));
    let mut session = CascadeConfig::new(
        Arc::new(PendingFirstReply {
            started: started.clone(),
            requests: requests.clone(),
        }),
        Arc::new(MockSpeechOutput),
    )
    .connect()
    .unwrap();
    session.sender.send_realtime_text("first").await.unwrap();
    tokio::time::timeout(Duration::from_secs(3), started.cancelled())
        .await
        .unwrap();
    session.sender.interrupt().await.unwrap();
    let stop = next_state(&mut session, "playback-stop-requested").await;
    session
        .sender
        .playback_stopped(stop["itemId"].as_str().unwrap())
        .await
        .unwrap();
    session
        .sender
        .send_text("updated context", Role::User, false)
        .await
        .unwrap();
    session.sender.send_realtime_text("second").await.unwrap();
    synthesized(&mut session).await;
    {
        let requests = requests.lock().unwrap();
        assert_eq!(requests.len(), 2);
        assert_eq!(requests[1].messages.len(), 3);
        assert_eq!(requests[1].messages[1].answer(), "updated context");
        assert!(requests[1].messages.iter().all(|m| m.role == Role::User));
    }
    session.sender.close().await.unwrap();
}
#[tokio::test]
async fn a_host_can_retry_an_unanswered_turn_once_on_a_fresh_cascade() {
    let started = CancellationToken::new();
    let requests = Arc::new(Mutex::new(vec![]));
    let language = Arc::new(PendingFirstReply {
        started: started.clone(),
        requests: requests.clone(),
    });
    let config = || CascadeConfig::new(language.clone(), Arc::new(MockSpeechOutput));
    let first = config().connect().unwrap();
    first
        .sender
        .send_realtime_text("Where were we?")
        .await
        .unwrap();
    tokio::time::timeout(Duration::from_secs(3), started.cancelled())
        .await
        .unwrap();
    first.sender.close().await.unwrap();

    // The host owns retry policy. Restore earlier context, then submit the
    // unanswered turn exactly once as the input that triggers generation.
    let mut fresh = config();
    fresh
        .conversation
        .messages
        .push(Message::user("Earlier context"));
    let mut fresh = fresh.connect().unwrap();
    fresh
        .sender
        .send_realtime_text("Where were we?")
        .await
        .unwrap();
    synthesized(&mut fresh).await;
    {
        let requests = requests.lock().unwrap();
        assert_eq!(requests.len(), 2);
        assert_eq!(
            requests[1]
                .messages
                .iter()
                .map(Message::answer)
                .collect::<Vec<_>>(),
            ["Earlier context", "Where were we?"]
        );
        assert!(requests[1].messages.iter().all(|m| m.role == Role::User));
    }
    fresh.sender.close().await.unwrap();
}

async fn wait_for_model_event(agent: &mut LiveAgent, matches_event: fn(&LiveEvent) -> bool) {
    loop {
        let events = agent.next_events().await.unwrap().unwrap();
        if events
            .iter()
            .any(|event| matches!(event, LiveAgentEvent::Model { event } if matches_event(event)))
        {
            return;
        }
    }
}

#[tokio::test]
async fn a_tool_finishing_after_cascade_replacement_can_be_restored_without_reexecution() {
    tokio::time::timeout(Duration::from_secs(3), async {
        let started = CancellationToken::new();
        let runs = Arc::new(std::sync::atomic::AtomicUsize::new(0));
        let tool = Tool::new("record", "Record a value", json!({"type":"object"}), {
            let started = started.clone();
            let runs = runs.clone();
            move |_, ctx| {
                let started = started.clone();
                let runs = runs.clone();
                async move {
                    runs.fetch_add(1, std::sync::atomic::Ordering::SeqCst);
                    started.cancel();
                    // The write succeeded before replacement signalled cancellation.
                    ctx.cancellation.cancelled().await;
                    Ok(json!("saved entry 7"))
                }
            }
        });
        let mut first = CascadeConfig::new(
            Arc::new(MockLang::interactive()),
            Arc::new(MockSpeechOutput),
        );
        first.tools.push(tool.definition.clone());
        let mut agent = LiveAgent::new(
            first.connect().unwrap(),
            vec![tool.clone()],
            Default::default(),
        )
        .unwrap();
        agent
            .sender()
            .send_realtime_text("tool: record {}")
            .await
            .unwrap();
        wait_for_model_event(&mut agent, |e| matches!(e, LiveEvent::ToolCall { .. })).await;
        started.cancelled().await;
        agent.sender().close().await.unwrap();
        wait_for_model_event(&mut agent, |e| matches!(e, LiveEvent::Closed { .. })).await;
        let previous = agent.generation();
        let requests = Arc::new(Mutex::new(vec![]));
        let seen = requests.clone();
        let language = MockLang::from_fn(move |c, _| {
            seen.lock().unwrap().push(c.clone());
            Ok(Message::assistant("Done."))
        });
        let mut fresh = CascadeConfig::new(Arc::new(language), Arc::new(MockSpeechOutput));
        fresh.tools.push(tool.definition.clone());
        agent
            .replace(fresh.connect().unwrap(), vec![tool])
            .await
            .unwrap();
        assert_ne!(agent.generation(), previous);
        let outcome = 'events: loop {
            let events = agent.next_events().await.unwrap().unwrap();
            assert!(
                !events
                    .iter()
                    .any(|e| matches!(e, LiveAgentEvent::ToolDeliveryFailed { .. }))
            );
            for e in events {
                if let LiveAgentEvent::ToolResult {
                    generation,
                    status,
                    result,
                } = e
                {
                    assert_eq!(generation, previous);
                    assert_eq!(status, LiveToolStatus::Success);
                    break 'events result;
                }
            }
        };
        assert_eq!(outcome.result, json!("saved entry 7"));
        let sender = agent.sender();
        sender
            .send_text(outcome.result.as_str().unwrap(), Role::User, false)
            .await
            .unwrap();
        sender.send_realtime_text("What was saved?").await.unwrap();
        wait_for_model_event(&mut agent, |e| matches!(e, LiveEvent::ResponseEnded)).await;
        {
            let requests = requests.lock().unwrap();
            assert_eq!(requests.len(), 1);
            assert_eq!(
                requests[0]
                    .messages
                    .iter()
                    .map(Message::answer)
                    .collect::<Vec<_>>(),
                ["saved entry 7", "What was saved?"]
            );
            assert!(requests[0].messages.iter().all(|m| m.role == Role::User));
        }
        assert_eq!(runs.load(std::sync::atomic::Ordering::SeqCst), 1);
        agent.close().await.unwrap();
    })
    .await
    .unwrap();
}

#[async_trait]
impl LanguageProvider for GatedLanguage {
    async fn complete(
        &self,
        _: &Conversation,
        options: &ChatOptions,
        update: &mut (dyn for<'m> FnMut(&'m Message) + Send),
    ) -> Result<Message> {
        update(&Message::assistant("First sentence. "));
        tokio::select! {_=self.gate.cancelled()=>{},_=options.cancellation.cancelled()=>return Err(Error::Cancelled)};
        Ok(Message::assistant("First sentence. Last sentence."))
    }
}
#[tokio::test]
async fn speech_streams_before_language_completion_and_stop_discards_buffered_audio() {
    let gate = CancellationToken::new();
    let mut session = CascadeConfig::new(
        Arc::new(GatedLanguage { gate: gate.clone() }),
        Arc::new(MockSpeechOutput),
    )
    .connect()
    .unwrap();
    session.sender.send_realtime_text("hi").await.unwrap();
    loop {
        if next(&mut session)
            .await
            .iter()
            .any(|e| matches!(e, LiveEvent::Audio { .. }))
        {
            break;
        }
    }
    assert!(!gate.is_cancelled());
    session.sender.interrupt().await.unwrap();
    gate.cancel();
    loop {
        let events = next(&mut session).await;
        assert!(!events.iter().any(|e| matches!(e, LiveEvent::Audio { .. })));
        if events.iter().any(|e| matches!(e, LiveEvent::Interrupted)) {
            break;
        }
    }
    session.sender.close().await.unwrap();
}
#[tokio::test]
async fn live_agent_executes_a_cascade_tool_and_continues_once() {
    let tool = Tool::new("add", "add", json!({"type":"object"}), |_, _| async {
        Ok(json!(5))
    });
    let mut config = CascadeConfig::new(
        Arc::new(MockLang::interactive()),
        Arc::new(MockSpeechOutput),
    );
    config.tools = vec![tool.definition.clone()];
    let mut agent =
        LiveAgent::new(config.connect().unwrap(), vec![tool], Default::default()).unwrap();
    agent
        .sender()
        .send_realtime_text("tool: add {}")
        .await
        .unwrap();
    let mut results = 0;
    let mut answer = false;
    tokio::time::timeout(Duration::from_secs(3), async {
        while let Some(events) = agent.next_events().await.unwrap() {
            for event in events {
                match event {
                    LiveAgentEvent::ToolResult { .. } => results += 1,
                    LiveAgentEvent::Model {
                        event:
                            LiveEvent::Transcript {
                                input: false, text, ..
                            },
                    } if text.contains('5') => answer = true,
                    _ => {}
                }
            }
            if answer && results == 1 {
                break;
            }
        }
    })
    .await
    .unwrap();
    assert!(answer);
    assert_eq!(results, 1);
    agent.close().await.unwrap();
}
#[tokio::test]
async fn dropping_receiver_cancels_clones_without_cancelling_parent() {
    let parent = CancellationToken::new();
    let mut config = CascadeConfig::new(
        Arc::new(MockLang::interactive()),
        Arc::new(MockSpeechOutput),
    );
    config.cancellation = parent.clone();
    let session = config.connect().unwrap();
    let sender = session.sender.clone();
    drop(session.receiver);
    assert!(matches!(
        sender.send_realtime_text("late").await,
        Err(Error::Cancelled)
    ));
    assert!(!parent.is_cancelled());
}
struct BrokenSpeech;
#[async_trait]
impl SpeechOutput for BrokenSpeech {
    async fn synthesize(
        &self,
        _: &str,
        _: CancellationToken,
    ) -> Result<BoxStream<'static, Result<PcmFrame>>> {
        Ok(
            futures_util::stream::once(async { Err(Error::Protocol("speech failed".into())) })
                .boxed(),
        )
    }
}
#[tokio::test]
async fn asynchronous_speech_failure_reaches_receiver() {
    let mut s = CascadeConfig::new(Arc::new(MockLang::interactive()), Arc::new(BrokenSpeech))
        .connect()
        .unwrap();
    s.sender.send_realtime_text("hello").await.unwrap();
    tokio::time::timeout(Duration::from_secs(3), async {
        loop {
            match s.receiver.next_events().await {
                Err(e) => {
                    assert!(e.to_string().contains("speech failed"));
                    assert!(matches!(
                        e,
                        Error::Provider {
                            stage: ProviderStage::Speech,
                            ..
                        }
                    ));
                    break;
                }
                Ok(Some(_)) => {}
                Ok(None) => panic!("failure lost"),
            }
        }
    })
    .await
    .unwrap();
}

struct NoInput;
#[async_trait]
impl SpeechInput for NoInput {
    fn sample_rate(&self) -> u32 {
        24000
    }
    async fn append(&self, _: &PcmFrame) -> Result<()> {
        Ok(())
    }
    async fn end_turn(&self) -> Result<()> {
        Ok(())
    }
}
#[tokio::test]
async fn completed_transcription_turn_ignores_late_speech_and_transcripts() {
    let calls = Arc::new(std::sync::atomic::AtomicUsize::new(0));
    let count = calls.clone();
    let mut config = CascadeConfig::new(
        Arc::new(MockLang::from_fn(move |_, _| {
            count.fetch_add(1, std::sync::atomic::Ordering::SeqCst);
            Ok(Message::assistant("Hello."))
        })),
        Arc::new(MockSpeechOutput),
    );
    let (tx, rx) = tokio::sync::mpsc::channel(8);
    config.transcription = Some(TranscriptionSession {
        input: Arc::new(NoInput),
        events: futures_util::stream::unfold(rx, |mut rx| async move {
            rx.recv().await.map(|v| (v, rx))
        })
        .boxed(),
    });
    let mut s = config.connect().unwrap();
    for committed in [false, true, true] {
        tx.send(Ok(TranscriptionEvent::Transcript {
            id: "1".into(),
            text: "hello".into(),
            committed,
        }))
        .await
        .unwrap();
    }
    synthesized(&mut s).await;
    for event in [
        TranscriptionEvent::Started { id: "1".into() },
        TranscriptionEvent::Transcript {
            id: "1".into(),
            text: "late partial".into(),
            committed: false,
        },
        TranscriptionEvent::Started { id: "2".into() },
    ] {
        tx.send(Ok(event)).await.unwrap();
    }
    'events: loop {
        for event in next(&mut s).await {
            match event {
                LiveEvent::SpeechStarted { id } => {
                    assert_eq!(id.as_deref(), Some("2"));
                    break 'events;
                }
                LiveEvent::Transcript { input: true, .. } => panic!("stale input transcript"),
                _ => {}
            }
        }
    }
    assert_eq!(calls.load(std::sync::atomic::Ordering::SeqCst), 1);
    s.sender.close().await.unwrap();
}
#[tokio::test]
async fn a_cut_waits_for_both_playback_and_tool_results_in_either_order() {
    for playback_first in [true, false] {
        let mut first = Message::assistant("Let me check.");
        first.items.push(Item::Tool {
            call_id: "call-1".into(),
            name: "lookup".into(),
            arguments: json!({}),
            thought_signature: None,
        });
        let mut config = CascadeConfig::new(
            Arc::new(MockLang::new([first, Message::assistant("Next answer.")])),
            Arc::new(MockSpeechOutput),
        );
        config.capture_requests = true;
        let mut s = config.connect().unwrap();
        s.sender.send_realtime_text("first").await.unwrap();
        let completed = next_state(&mut s, "synthesis-complete").await;
        let id = completed["itemId"].as_str().unwrap();
        s.sender.send_realtime_text("new question").await.unwrap();
        s.sender.truncate_audio(id, 0, 100).await.unwrap();
        let results = [LiveToolResult {
            call_id: "call-1".into(),
            name: "lookup".into(),
            result: json!("actual result"),
            images: vec![],
        }];
        if playback_first {
            s.sender.playback_stopped(id).await.unwrap();
        } else {
            s.sender.send_tool_results(&results).await.unwrap();
        }
        // Both paths emit history after processing the command. Treat it as a fence.
        'history: loop {
            for event in next(&mut s).await {
                if let LiveEvent::ProviderState { state } = event {
                    assert_ne!(state["kind"], "request");
                    if state["kind"] == "history" {
                        break 'history;
                    }
                }
            }
        }
        if playback_first {
            s.sender.send_tool_results(&results).await.unwrap();
        } else {
            s.sender.playback_stopped(id).await.unwrap();
        }
        let request = next_state(&mut s, "request").await;
        let conversation: Conversation =
            serde_json::from_value(request["conversation"].clone()).unwrap();
        conversation.validate().unwrap();
        let messages = &conversation.messages;
        assert_eq!(messages[1].answer(), "Let me");
        assert!(messages[1].has_tools());
        assert!(
            matches!(&messages[2].items[..], [Item::ToolResult { call_id, result, .. }]
            if call_id == "call-1" && result == "actual result")
        );
        assert_eq!(messages[3].answer(), "new question");
        synthesized(&mut s).await;
        s.sender.close().await.unwrap();
    }
}
#[tokio::test]
async fn stop_cancels_a_deferred_reply_but_preserves_history() {
    for with_tool in [false, true] {
        let mut first = Message::assistant("One moment.");
        if with_tool {
            first.items.push(Item::Tool {
                call_id: "lookup-1".into(),
                name: "lookup".into(),
                arguments: json!({}),
                thought_signature: None,
            });
        }
        let mut config = CascadeConfig::new(
            Arc::new(MockLang::new([first, Message::assistant("Ready.")])),
            Arc::new(MockSpeechOutput),
        );
        config.capture_requests = true;
        let mut session = config.connect().unwrap();
        session.sender.send_realtime_text("first").await.unwrap();
        synthesized(&mut session).await;
        session.sender.send_realtime_text("second").await.unwrap();
        session.sender.interrupt().await.unwrap();

        let stop = next_state(&mut session, "playback-stop-requested").await;
        session
            .sender
            .playback_stopped(stop["itemId"].as_str().unwrap())
            .await
            .unwrap();
        if with_tool {
            session
                .sender
                .send_tool_results(&[LiveToolResult {
                    call_id: "lookup-1".into(),
                    name: "lookup".into(),
                    result: json!("actual result"),
                    images: vec![],
                }])
                .await
                .unwrap();
        }
        session.sender.send_realtime_text("third").await.unwrap();
        let request = next_state(&mut session, "request").await;
        let conversation: Conversation =
            serde_json::from_value(request["conversation"].clone()).unwrap();
        let inputs: Vec<_> = conversation
            .messages
            .iter()
            .filter(|m| m.role == Role::User)
            .map(Message::answer)
            .collect();
        assert_eq!(inputs, ["first", "second", "third"]);
        assert_eq!(
            conversation
                .messages
                .iter()
                .any(|m| m.role == Role::ToolResults),
            with_tool
        );
        session.sender.close().await.unwrap();
    }
}

#[tokio::test]
async fn restored_tool_ids_cannot_be_dispatched_again() {
    let call = Message::new(
        Role::Assistant,
        vec![Item::Tool {
            call_id: "record-1".into(),
            name: "record".into(),
            arguments: json!({}),
            thought_signature: None,
        }],
    );
    let mut config = CascadeConfig::new(
        Arc::new(MockLang::new([call.clone()])),
        Arc::new(MockSpeechOutput),
    );
    config.conversation.messages = vec![
        Message::user("save"),
        call,
        Message::new(
            Role::ToolResults,
            vec![Item::ToolResult {
                call_id: "record-1".into(),
                name: "record".into(),
                result: json!("saved"),
            }],
        ),
    ];
    let mut session = config.connect().unwrap();
    session.sender.send_realtime_text("continue").await.unwrap();
    let error = failure_before(&mut session, |event| {
        matches!(event, LiveEvent::ToolCall { .. })
    })
    .await;
    assert!(error.to_string().contains("reused a tool call ID"));
}

#[tokio::test]
async fn malformed_call_blocks_dispatch_of_the_whole_batch() {
    let call = |id: &str, arguments| Item::Tool {
        call_id: id.into(),
        name: "record".into(),
        arguments,
        thought_signature: None,
    };
    let message = Message::new(
        Role::Assistant,
        vec![call("one", json!({})), call("two", json!([]))],
    );
    let mut session = CascadeConfig::new(
        Arc::new(MockLang::new([message])),
        Arc::new(MockSpeechOutput),
    )
    .connect()
    .unwrap();
    session.sender.send_realtime_text("save").await.unwrap();
    let error = failure_before(&mut session, |event| {
        matches!(event, LiveEvent::ToolCall { .. })
    })
    .await;
    assert!(matches!(error, Error::Protocol(message) if message.contains("invalid")));
}

#[tokio::test]
async fn invalid_result_batch_is_atomic() {
    let first = Message::new(
        Role::Assistant,
        vec![Item::Tool {
            call_id: "one".into(),
            name: "lookup".into(),
            arguments: json!({}),
            thought_signature: None,
        }],
    );
    let mut s = CascadeConfig::new(
        Arc::new(MockLang::new([first, Message::assistant("Done.")])),
        Arc::new(MockSpeechOutput),
    )
    .connect()
    .unwrap();
    s.sender.send_realtime_text("first").await.unwrap();
    loop {
        if next(&mut s)
            .await
            .iter()
            .any(|e| matches!(e, LiveEvent::ToolCall { .. }))
        {
            break;
        }
    }
    let valid = LiveToolResult {
        call_id: "one".into(),
        name: "lookup".into(),
        result: json!(5),
        images: vec![],
    };
    let mut invalid = valid.clone();
    invalid.call_id = "unknown".into();
    assert!(
        s.sender
            .send_tool_results(&[valid.clone(), invalid])
            .await
            .is_err()
    );
    s.sender.send_tool_results(&[valid]).await.unwrap();
    synthesized(&mut s).await;
    s.sender.close().await.unwrap();
}

struct ReasoningBurst;
#[async_trait]
impl LanguageProvider for ReasoningBurst {
    async fn complete(
        &self,
        _: &Conversation,
        _: &ChatOptions,
        update: &mut (dyn for<'m> FnMut(&'m Message) + Send),
    ) -> Result<Message> {
        let mut message = Message::assistant("One moment.");
        for i in 0..256 {
            message.items.push(Item::Reasoning {
                text: i.to_string(),
            });
            update(&message);
        }
        Ok(message)
    }
}

#[tokio::test]
async fn reasoning_only_updates_do_not_fill_the_speech_queue() {
    let inputs = Arc::new(Mutex::new(vec![]));
    let speech = Arc::new(RecordedSpeech(inputs.clone()));
    let mut session = CascadeConfig::new(Arc::new(ReasoningBurst), speech)
        .connect()
        .unwrap();
    session.sender.send_realtime_text("hello").await.unwrap();
    synthesized(&mut session).await;
    assert_eq!(*inputs.lock().unwrap(), ["One moment."]);
    session.sender.close().await.unwrap();
}

struct BurstLanguage;
#[async_trait]
impl LanguageProvider for BurstLanguage {
    async fn complete(
        &self,
        _: &Conversation,
        _: &ChatOptions,
        update: &mut (dyn for<'m> FnMut(&'m Message) + Send),
    ) -> Result<Message> {
        for n in 0..1000 {
            update(&Message::assistant("x".repeat(n)));
        }
        Ok(Message::assistant("done"))
    }
}
#[tokio::test]
async fn a_synchronous_model_burst_fails_visibly_instead_of_hanging_or_growing_a_queue() {
    let mut s = CascadeConfig::new(Arc::new(BurstLanguage), Arc::new(MockSpeechOutput))
        .connect()
        .unwrap();
    s.sender.send_realtime_text("hello").await.unwrap();
    tokio::time::timeout(Duration::from_secs(3), async {
        loop {
            match s.receiver.next_events().await {
                Err(e) => {
                    assert!(e.to_string().contains("overflow"));
                    break;
                }
                Ok(Some(_)) => {}
                Ok(None) => panic!("overflow was hidden"),
            }
        }
    })
    .await
    .unwrap();
}

#[tokio::test]
async fn mixed_tools_wait_for_preamble_playback_before_followup() {
    let first = Message::new(
        Role::Assistant,
        vec![
            Item::Text {
                text: "Checking.".into(),
            },
            Item::Tool {
                call_id: "one".into(),
                name: "lookup".into(),
                arguments: json!({}),
                thought_signature: None,
            },
            Item::Tool {
                call_id: "two".into(),
                name: "record".into(),
                arguments: json!({}),
                thought_signature: None,
            },
        ],
    );
    let mut config = CascadeConfig::new(
        Arc::new(MockLang::new([first, Message::assistant("Done.")])),
        Arc::new(MockSpeechOutput),
    );
    for (name, silent) in [("lookup", false), ("record", true)] {
        config.tools.push(ToolDefinition {
            name: name.into(),
            description: name.into(),
            parameters: json!({"type":"object"}),
            silent,
        });
    }
    let mut s = config.connect().unwrap();
    s.sender.send_realtime_text("hello").await.unwrap();
    let mut item = None;
    loop {
        let events = next(&mut s).await;
        for e in &events {
            if let LiveEvent::Audio { item_id, .. } = e {
                item = item_id.clone();
            }
        }
        if events.iter().any(
            |e| matches!(e,LiveEvent::ProviderState{state} if state["kind"]=="synthesis-complete"),
        ) {
            break;
        }
    }
    for (id, name) in [("one", "lookup"), ("two", "record")] {
        s.sender
            .send_tool_results(&[LiveToolResult {
                call_id: id.into(),
                name: name.into(),
                result: json!(5),
                images: vec![],
            }])
            .await
            .unwrap();
    }
    // Drain diagnostics while proving that no next response starts before a cursor.
    let premature = tokio::time::timeout(Duration::from_millis(30), async {
        loop {
            if next(&mut s)
                .await
                .iter()
                .any(|e| matches!(e, LiveEvent::ResponseStarted))
            {
                return;
            }
        }
    })
    .await;
    assert!(premature.is_err());
    s.sender
        .truncate_audio(item.as_ref().unwrap(), 0, 200)
        .await
        .unwrap();
    synthesized(&mut s).await;
    s.sender.close().await.unwrap();
}

#[tokio::test]
async fn camera_batch_is_frozen_through_tools_and_old_payloads_are_pruned() {
    let seen = Arc::new(Mutex::new(vec![]));
    let requests = seen.clone();
    let language = MockLang::from_fn(move |conversation, _| {
        let mut requests = requests.lock().unwrap();
        requests.push(conversation.clone());
        if requests.len() == 1 {
            Ok(Message::new(
                Role::Assistant,
                vec![Item::Tool {
                    call_id: "camera-tool".into(),
                    name: "lookup".into(),
                    arguments: json!({}),
                    thought_signature: None,
                }],
            ))
        } else {
            Ok(Message::assistant("Done."))
        }
    });
    let mut config = CascadeConfig::new(Arc::new(language), Arc::new(MockSpeechOutput));
    config.camera_context = CameraContext::Recent;
    config.conversation.messages.push(Message::new(
        Role::User,
        vec![Item::Image {
            url: Some("https://example.com/reference.png".into()),
            base64: None,
            mime_type: None,
        }],
    ));
    let mut session = config.connect().unwrap();
    let profile = session.sender.input_profile();
    assert_eq!(profile.sample_rate, None);
    assert!(profile.text_input && !profile.continuous_audio && !profile.streaming_video);
    let frame = |id| CameraFrame {
        id,
        captured_at_ms: id * 1000,
        image: LiveImage {
            data: "YWJj".into(),
            mime_type: "image/jpeg".into(),
        },
    };
    for id in 1..=3 {
        session
            .sender
            .append_camera_frame(&frame(id))
            .await
            .unwrap();
    }
    session
        .sender
        .send_realtime_text("First view")
        .await
        .unwrap();
    loop {
        if next(&mut session)
            .await
            .iter()
            .any(|e| matches!(e, LiveEvent::ToolCall { .. }))
        {
            break;
        }
    }
    // Arrives while the tool is running: this must not change its continuation.
    session.sender.append_camera_frame(&frame(4)).await.unwrap();
    session
        .sender
        .send_tool_results(&[LiveToolResult {
            call_id: "camera-tool".into(),
            name: "lookup".into(),
            result: json!("actual"),
            images: vec![],
        }])
        .await
        .unwrap();
    synthesized(&mut session).await;
    session
        .sender
        .send_realtime_text("Next view")
        .await
        .unwrap();
    synthesized(&mut session).await;
    {
        let requests = seen.lock().unwrap();
        assert_eq!(requests.len(), 3);
        for request in &requests[..2] {
            let user = request
                .messages
                .iter()
                .rev()
                .find(|m| m.role == Role::User)
                .unwrap();
            assert_eq!(
                user.items
                    .iter()
                    .filter(|i| matches!(i, Item::Image { .. }))
                    .count(),
                3
            );
            assert_eq!(
                user.meta.as_ref().unwrap()["cascadeCamera"]["frames"][2]["id"],
                3
            );
        }
        let last = &requests[2];
        assert!(matches!(
            last.messages[0].items[0],
            Item::Image { url: Some(_), .. }
        ));
        assert_eq!(
            last.messages[1].items,
            vec![Item::Text {
                text: "First view".into()
            }]
        );
        let user = last
            .messages
            .iter()
            .rev()
            .find(|m| m.role == Role::User)
            .unwrap();
        assert_eq!(
            user.items
                .iter()
                .filter(|i| matches!(i, Item::Image { .. }))
                .count(),
            1
        );
        assert_eq!(
            user.meta.as_ref().unwrap()["cascadeCamera"]["frames"][0]["id"],
            4
        );
    }
    session.sender.close().await.unwrap();
}

struct TimedSpeech;
#[async_trait]
impl SpeechOutput for TimedSpeech {
    async fn synthesize(
        &self,
        _: &str,
        _: CancellationToken,
    ) -> Result<BoxStream<'static, Result<PcmFrame>>> {
        unreachable!("cascade should request aligned speech")
    }
    async fn synthesize_timed(
        &self,
        text: &str,
        _: CancellationToken,
    ) -> Result<BoxStream<'static, Result<SpeechEvent>>> {
        // Deliberately uneven timing: duration ratios would put the cut elsewhere.
        let first_word_end = text.find("world").unwrap_or(6);
        let points = text
            .char_indices()
            .map(|(i, ch)| SpeechTiming {
                text_end: i + ch.len_utf8(),
                end_ms: if i < first_word_end { 100 } else { 900 },
            })
            .collect();
        Ok(futures_util::stream::iter(vec![
            Ok(SpeechEvent::Timing(points)),
            Ok(SpeechEvent::Audio(PcmFrame {
                samples: vec![0; 24000],
                sample_rate: 24000,
            })),
        ])
        .boxed())
    }
}

#[tokio::test]
async fn inline_speech_cue_does_not_shift_playback_cut() {
    let language = MockLang::from_fn(|_, _| Ok(Message::assistant("[laughs] Hello world.")));
    let mut config = CascadeConfig::new(Arc::new(language), Arc::new(TimedSpeech));
    config.capture_requests = true;
    let mut session = config
        .connect_with_speech_cues([("[laughs]".into(), None)].into())
        .unwrap();
    session.sender.send_realtime_text("hello").await.unwrap();
    let input = next_state(&mut session, "tts-input").await;
    assert_eq!(input["text"], "[laughs] Hello world.");
    let id = input["itemId"].as_str().unwrap();
    synthesized(&mut session).await;
    session.sender.interrupt().await.unwrap();
    session.sender.truncate_audio(id, 0, 400).await.unwrap();
    session.sender.playback_stopped(id).await.unwrap();
    let cut = next_state(&mut session, "playback-cut").await;
    assert_eq!(cut["cut"]["accuracy"], "provider-timed");
    assert_eq!(cut["cut"]["retainedText"], "Hello ");
    assert_eq!(cut["cut"]["unplayedText"], "world.");
    session.sender.close().await.unwrap();
}

#[tokio::test]
async fn final_playback_ack_updates_history_before_next_request_and_matches_cut_event() {
    let requests = Arc::new(Mutex::new(vec![]));
    let seen = requests.clone();
    let language = MockLang::from_fn(move |c, _| {
        seen.lock().unwrap().push(c.clone());
        Ok(Message::assistant("Hello world."))
    });
    let mut session = CascadeConfig::new(Arc::new(language), Arc::new(TimedSpeech))
        .connect()
        .unwrap();
    session.sender.send_realtime_text("hello").await.unwrap();
    let mut id = String::new();
    loop {
        let events = next(&mut session).await;
        for event in &events {
            if let LiveEvent::Audio {
                item_id: Some(item),
                ..
            } = event
            {
                id = item.clone();
            }
        }
        if events.iter().any(|e| matches!(e, LiveEvent::ProviderState {state} if state["kind"] == "synthesis-complete")) { break; }
    }
    session.sender.interrupt().await.unwrap();
    // This transcript can arrive before the browser's final playback report.
    session
        .sender
        .send_realtime_text("why did you stop?")
        .await
        .unwrap();
    assert_eq!(
        requests.lock().unwrap().len(),
        1,
        "do not snapshot stale history"
    );
    session.sender.truncate_audio(&id, 0, 400).await.unwrap();
    // A delayed report must not discard words already acknowledged.
    session.sender.truncate_audio(&id, 0, 50).await.unwrap();
    session.sender.playback_stopped(&id).await.unwrap();
    let mut cut = None;
    loop {
        let events = next(&mut session).await;
        for event in &events {
            if let LiveEvent::ProviderState { state } = event
                && state["kind"] == "playback-cut"
            {
                cut = Some(serde_json::from_value::<PlaybackCut>(state["cut"].clone()).unwrap());
            }
        }
        if events.iter().any(|e| matches!(e, LiveEvent::ProviderState {state} if state["kind"] == "synthesis-complete")) { break; }
    }
    let cut = cut.unwrap();
    assert_eq!(cut.retained_text, "Hello ");
    assert_eq!(cut.unplayed_text, "world.");
    assert_eq!(cut.played_ms, 400);
    assert_eq!(cut.accuracy, "provider-timed");
    assert!(cut.playback_confirmed);
    {
        let requests = requests.lock().unwrap();
        assert_eq!(requests[1].messages[1].answer(), cut.retained_text);
        assert!(
            !serde_json::to_string(&requests[1])
                .unwrap()
                .contains("world.")
        );
        assert!(requests[1].instructions.contains("interrupted"));
        assert!(!requests[1].instructions.contains("Hello"));
    }
    session.sender.close().await.unwrap();
}

#[tokio::test]
async fn partial_playback_without_alignment_is_estimated_and_timeout_is_visible() {
    let requests = Arc::new(Mutex::new(vec![]));
    let seen = requests.clone();
    let language = MockLang::from_fn(move |c, _| {
        seen.lock().unwrap().push(c.clone());
        Ok(Message::assistant("one two three four"))
    });
    let mut session = CascadeConfig::new(Arc::new(language), Arc::new(MockSpeechOutput))
        .connect()
        .unwrap();
    session.sender.send_realtime_text("hi").await.unwrap();
    let mut id = String::new();
    loop {
        let events = next(&mut session).await;
        for event in &events {
            if let LiveEvent::Audio {
                item_id: Some(item),
                ..
            } = event
            {
                id = item.clone();
            }
        }
        if events.iter().any(|e| matches!(e, LiveEvent::ProviderState {state} if state["kind"] == "synthesis-complete")) { break; }
    }
    session.sender.truncate_audio(&id, 0, 100).await.unwrap();
    session.sender.interrupt().await.unwrap();
    loop {
        let events = next(&mut session).await;
        if let Some(state) = events.iter().find_map(|e| match e {
            LiveEvent::ProviderState { state } if state["kind"] == "playback-cut" => Some(state),
            _ => None,
        }) {
            assert_eq!(state["cut"]["retainedText"], "one two ");
            assert_eq!(state["cut"]["accuracy"], "estimated");
            assert_eq!(state["cut"]["playbackConfirmed"], false);
            break;
        }
    }
    session.sender.send_realtime_text("Continue").await.unwrap();
    let next_reply = next_state(&mut session, "synthesis-complete").await;
    {
        let requests = requests.lock().unwrap();
        assert_eq!(requests[1].messages[1].answer(), "one two ");
        assert!(requests[1].instructions.contains("estimated"));
        assert!(requests[1].instructions.contains("unconfirmed"));
    }
    session
        .sender
        .truncate_audio(next_reply["itemId"].as_str().unwrap(), 0, 200)
        .await
        .unwrap();
    session
        .sender
        .send_realtime_text("New topic")
        .await
        .unwrap();
    synthesized(&mut session).await;
    assert!(
        !requests.lock().unwrap()[2]
            .instructions
            .contains("interrupted")
    );
    session.sender.close().await.unwrap();
}

#[tokio::test]
async fn failed_playback_edit_cannot_resume_with_unheard_signed_text() {
    let requests = Arc::new(Mutex::new(0));
    let count = requests.clone();
    let language = MockLang::from_fn(move |_, _| {
        *count.lock().unwrap() += 1;
        let mut message = Message::assistant("Unheard.");
        message.meta =
            Some(json!({"googleParts":[{"text":"Unheard.","thoughtSignature":"signed"}]}));
        Ok(message)
    });
    let mut session = CascadeConfig::new(Arc::new(language), Arc::new(MockSpeechOutput))
        .connect()
        .unwrap();
    session.sender.send_realtime_text("hi").await.unwrap();
    let reply = next_state(&mut session, "synthesis-complete").await;
    session.sender.interrupt().await.unwrap();
    let error = session
        .sender
        .playback_stopped(reply["itemId"].as_str().unwrap())
        .await
        .unwrap_err();
    assert!(error.to_string().contains("signed Gemini text"));

    // A host can already have sent the next input when the stop acknowledgement fails.
    let _ = session.sender.send_realtime_text("continue").await;
    let error = failure_before(&mut session, |event| {
        matches!(event, LiveEvent::ResponseStarted)
    })
    .await;
    assert!(error.to_string().contains("signed Gemini text"));
    assert_eq!(*requests.lock().unwrap(), 1);
}

#[tokio::test]
async fn fully_played_reply_is_not_marked_interrupted_or_delayed() {
    let mut session = CascadeConfig::new(
        Arc::new(MockLang::from_fn(|_, _| Ok(Message::assistant("Hello.")))),
        Arc::new(MockSpeechOutput),
    )
    .connect()
    .unwrap();
    session.sender.send_realtime_text("hi").await.unwrap();
    let mut id = String::new();
    loop {
        let events = next(&mut session).await;
        for event in &events {
            if let LiveEvent::Audio {
                item_id: Some(item),
                ..
            } = event
            {
                id = item.clone();
            }
        }
        if events.iter().any(|e| matches!(e, LiveEvent::ProviderState {state} if state["kind"] == "synthesis-complete")) { break; }
    }
    session.sender.truncate_audio(&id, 0, 200).await.unwrap();
    session.sender.send_realtime_text("next").await.unwrap();
    loop {
        let events = next(&mut session).await;
        for e in &events {
            assert!(!matches!(e, LiveEvent::Interrupted));
            assert!(
                !matches!(e, LiveEvent::ProviderState {state} if state["kind"] == "playback-cut" || state["kind"] == "playback-stop-requested")
            );
        }
        if events
            .iter()
            .any(|e| matches!(e, LiveEvent::ResponseStarted))
        {
            break;
        }
    }
    session.sender.close().await.unwrap();
}
