use aiwrapper::{live::*, speech::PcmFrame, *};
use async_trait::async_trait;
use futures_util::{SinkExt, StreamExt};
use serde_json::{Value, json};
use std::{
    collections::BTreeMap,
    sync::{Arc, Mutex},
    time::Duration,
};

struct SocketFixture {
    sent: Arc<Mutex<Vec<Value>>>,
    events: Vec<Value>,
    stay_open: bool,
    fail_writes_after_setup: bool,
    block_writes_after_setup: bool,
    connection: Mutex<Option<(String, BTreeMap<String, String>)>>,
}
impl SocketFixture {
    fn new(events: Vec<Value>) -> Self {
        Self {
            sent: Arc::new(Mutex::new(vec![])),
            events,
            stay_open: false,
            fail_writes_after_setup: false,
            block_writes_after_setup: false,
            connection: Mutex::new(None),
        }
    }
    fn count(&self, kind: &str) -> usize {
        self.sent
            .lock()
            .unwrap()
            .iter()
            .filter(|v| v["type"] == kind)
            .count()
    }
}

fn tool_call(id: &str) -> Value {
    json!({"type":"response.function_call_arguments.done","call_id":id,"name":"add","arguments":"{}"})
}
fn tool_result(id: &str) -> LiveToolResult {
    LiveToolResult {
        call_id: id.into(),
        name: "add".into(),
        result: json!(3),
        images: vec![],
    }
}
async fn openai_session(events: Vec<Value>) -> (LiveSession, SocketFixture) {
    let fixture = SocketFixture::new(
        std::iter::once(json!({"type":"session.updated"}))
            .chain(events)
            .collect(),
    );
    let session = LiveConfig::new(LiveProvider::Openai, "test", "key")
        .connect_with(&fixture)
        .await
        .unwrap();
    (session, fixture)
}

#[tokio::test]
async fn fast_tool_results_wait_for_done_and_all_calls_before_continuing() {
    let (mut session, fixture) = openai_session(vec![
        json!({"type":"response.created"}),
        tool_call("a"),
        tool_call("b"),
        json!({"type":"response.done","response":{"status":"completed","output":[
            {"type":"function_call","call_id":"a","name":"add","arguments":"{}"},
            {"type":"function_call","call_id":"b","name":"add","arguments":"{}"}
        ]}}),
    ])
    .await;
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::ResponseStarted)
    ));
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::ToolCall { .. })
    ));
    session
        .sender
        .send_tool_results(&[tool_result("a")])
        .await
        .unwrap();
    assert_eq!(fixture.count("response.create"), 0);
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::ToolCall { .. })
    ));
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::ResponseEnded)
    ));
    assert_eq!(fixture.count("response.create"), 0);
    session
        .sender
        .send_tool_results(&[tool_result("b")])
        .await
        .unwrap();
    assert_eq!(fixture.count("response.create"), 1);
    assert!(
        session
            .sender
            .send_tool_results(&[tool_result("b")])
            .await
            .is_err()
    );
    assert_eq!(fixture.count("conversation.item.create"), 2);
}

#[tokio::test]
async fn done_discovers_calls_and_concurrent_results_resume_once() {
    let (mut session, fixture) = openai_session(vec![
        json!({"type":"response.created"}),
        json!({"type":"response.done","response":{"status":"completed","output":[
            {"type":"function_call","call_id":"a","name":"add","arguments":"{}"},
            {"type":"function_call","call_id":"b","name":"add","arguments":"{}"}
        ]}}),
    ])
    .await;
    for _ in 0..4 {
        session.receiver.next_event().await.unwrap().unwrap();
    }
    let other = session.sender.clone();
    let a = [tool_result("a")];
    let b = [tool_result("b")];
    let (a, b) = tokio::join!(
        session.sender.send_tool_results(&a),
        other.send_tool_results(&b)
    );
    a.unwrap();
    b.unwrap();
    assert_eq!(fixture.count("response.create"), 1);
}

#[tokio::test]
async fn explicit_interrupt_before_created_suppresses_output_and_cancels_once() {
    let (mut session, fixture) = openai_session(vec![
        json!({"type":"response.created"}),
        json!({"type":"response.output_audio.delta","delta":"AQD//w=="}),
        tool_call("late"),
        json!({"type":"response.done","response":{"status":"cancelled"}}),
    ])
    .await;
    session.sender.interrupt().await.unwrap(); // Idle is harmless.
    assert_eq!(fixture.count("response.cancel"), 0);
    session
        .sender
        .send_text("Hello", Role::User, true)
        .await
        .unwrap();
    session.sender.interrupt().await.unwrap();
    session.sender.interrupt().await.unwrap();
    assert_eq!(fixture.count("response.cancel"), 1);
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::Interrupted)
    ));
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::ResponseEnded)
    ));
    session
        .sender
        .send_tool_results(&[tool_result("late")])
        .await
        .unwrap();
    assert_eq!(fixture.count("response.create"), 1);
}

#[tokio::test]
async fn stop_during_cancellation_clears_the_queued_text_response() {
    let (mut session, fixture) = openai_session(vec![
        json!({"type":"response.created"}),
        json!({"type":"response.done","response":{"status":"cancelled"}}),
        json!({"type":"response.output_audio.delta","delta":"AQD//w=="}),
        json!({"type":"input_audio_buffer.speech_started"}),
    ])
    .await;
    let sender = &session.sender;
    sender.send_text("first", Role::User, true).await.unwrap();
    sender.send_text("second", Role::User, true).await.unwrap();
    sender.interrupt().await.unwrap();
    let receiver = &mut session.receiver;
    assert!(matches!(
        receiver.next_event().await.unwrap(),
        Some(LiveEvent::Interrupted)
    ));
    assert!(matches!(
        receiver.next_event().await.unwrap(),
        Some(LiveEvent::ResponseEnded)
    ));
    assert!(matches!(
        receiver.next_event().await.unwrap(),
        Some(LiveEvent::SpeechStarted { .. })
    ));
    assert_eq!(fixture.count("response.cancel"), 1);
    assert_eq!(fixture.count("response.create"), 1);
    sender.send_text("third", Role::User, true).await.unwrap();
    assert_eq!(fixture.count("response.create"), 2);
}

#[tokio::test]
async fn new_text_cancels_active_response_and_waits_before_starting_another() {
    let (mut session, fixture) = openai_session(vec![
        json!({"type":"response.created"}),
        tool_call("a"),
        json!({"type":"response.output_audio.delta","delta":"AQD//w=="}),
        json!({"type":"response.done","response":{"status":"cancelled"}}),
        json!({"type":"error","error":{"code":"response_cancel_not_active"}}),
        json!({"type":"response.created"}),
        json!({"type":"response.output_audio.delta","delta":"AQD//w=="}),
    ])
    .await;
    session.receiver.next_event().await.unwrap();
    session.receiver.next_event().await.unwrap();
    session
        .sender
        .send_text("New question", Role::User, true)
        .await
        .unwrap();
    assert_eq!(fixture.count("response.cancel"), 1);
    assert_eq!(fixture.count("response.create"), 0);
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::Interrupted)
    ));
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::ToolsCancelled { .. })
    ));
    session
        .sender
        .send_tool_results(&[tool_result("a")])
        .await
        .unwrap();
    assert_eq!(fixture.count("response.create"), 0);
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::ResponseEnded)
    ));
    assert_eq!(fixture.count("response.create"), 1);
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::ResponseStarted)
    ));
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::Audio { .. })
    ));
}

#[tokio::test]
async fn invalid_tool_result_batches_send_nothing() {
    let (mut session, fixture) =
        openai_session(vec![json!({"type":"response.created"}), tool_call("a")]).await;
    session.receiver.next_event().await.unwrap();
    session.receiver.next_event().await.unwrap();
    for batch in [
        vec![tool_result("a"), tool_result("unknown")],
        vec![tool_result("a"), tool_result("a")],
        vec![LiveToolResult {
            name: "wrong".into(),
            ..tool_result("a")
        }],
    ] {
        assert!(session.sender.send_tool_results(&batch).await.is_err());
    }
    assert_eq!(fixture.count("conversation.item.create"), 0);
}

#[tokio::test]
async fn fast_results_continue_on_done_and_later_turns_start_normally() {
    let (mut session, fixture) = openai_session(vec![
        json!({"type":"response.created"}),
        tool_call("a"),
        json!({"type":"response.done","response":{"status":"completed"}}),
        json!({"type":"response.created"}),
        json!({"type":"response.done","response":{"status":"completed"}}),
    ])
    .await;
    session.receiver.next_event().await.unwrap();
    session.receiver.next_event().await.unwrap();
    session
        .sender
        .send_tool_results(&[tool_result("a")])
        .await
        .unwrap();
    assert_eq!(fixture.count("response.create"), 0);
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::ResponseEnded)
    ));
    assert_eq!(fixture.count("response.create"), 1);
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::ResponseStarted)
    ));
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::ResponseEnded)
    ));
    assert_eq!(fixture.count("response.create"), 1);
    session
        .sender
        .send_text("Next question", Role::User, true)
        .await
        .unwrap();
    assert_eq!(fixture.count("response.create"), 2);
    assert_eq!(fixture.count("response.cancel"), 0);
}

#[tokio::test]
async fn interrupt_wakes_a_waiting_receiver_and_clears_undelivered_tool_calls() {
    let mut fixture = SocketFixture::new(vec![
        json!({"type":"session.updated"}),
        json!({"type":"response.created"}),
    ]);
    fixture.stay_open = true;
    let mut session = LiveConfig::new(LiveProvider::Openai, "test", "key")
        .connect_with(&fixture)
        .await
        .unwrap();
    session.receiver.next_event().await.unwrap();
    let (event, result) = tokio::join!(
        tokio::time::timeout(Duration::from_secs(1), session.receiver.next_event()),
        async {
            tokio::task::yield_now().await;
            session.sender.interrupt().await
        }
    );
    result.unwrap();
    assert!(matches!(
        event.unwrap().unwrap(),
        Some(LiveEvent::Interrupted)
    ));

    let (mut session, fixture) = openai_session(vec![
        json!({"type":"response.created"}),
        json!({"type":"response.done","response":{"status":"completed","output":[
            {"type":"function_call","call_id":"a","name":"add","arguments":"{}"},
            {"type":"function_call","call_id":"b","name":"add","arguments":"{}"}
        ]}}),
    ])
    .await;
    session.receiver.next_event().await.unwrap();
    assert!(
        matches!(session.receiver.next_event().await.unwrap(), Some(LiveEvent::ToolCall { call_id, .. }) if call_id == "a")
    );
    session.sender.interrupt().await.unwrap();
    // Generation already ended, so cancellation is local and b is never delivered.
    assert_eq!(fixture.count("response.cancel"), 0);
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::ResponseEnded)
    ));
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::Interrupted)
    ));
    assert!(
        matches!(session.receiver.next_event().await.unwrap(), Some(LiveEvent::ToolsCancelled { call_ids }) if call_ids == vec!["a", "b"])
    );
    session
        .sender
        .send_tool_results(&[tool_result("a")])
        .await
        .unwrap();
    assert_eq!(fixture.count("response.create"), 0);
}

#[tokio::test]
async fn remote_close_and_protocol_errors_stop_both_halves() {
    for event in [
        json!({"__closed":true,"code":1000,"reason":"bye"}),
        json!({"error":{"message":"invalid session"}}),
        json!({"type":"response.output_audio.delta","delta":"invalid!"}),
        json!({"type":"response.done","response":{"status":"failed","status_details":{"error":"failed"}}}),
    ] {
        let closed = event["__closed"] == true;
        let (mut session, fixture) = openai_session(vec![event]).await;
        let result = session.receiver.next_event().await;
        if closed {
            assert!(matches!(
                result.unwrap(),
                Some(LiveEvent::Closed {
                    code: Some(1000),
                    ..
                })
            ));
        } else {
            assert!(result.is_err());
        }
        assert!(
            session
                .sender
                .send_text("Too late", Role::User, true)
                .await
                .is_err()
        );
        assert!(session.receiver.next_event().await.unwrap().is_none());
        assert_eq!(fixture.count("response.create"), 0);
    }
}
#[async_trait]
impl LiveTransport for SocketFixture {
    async fn connect(&self, url: String, headers: BTreeMap<String, String>) -> Result<LiveSocket> {
        *self.connection.lock().unwrap() = Some((url, headers));
        let sent = self.sent.clone();
        let fail_writes = self.fail_writes_after_setup;
        let block_writes = self.block_writes_after_setup;
        let sender = futures_util::sink::unfold(
            sent,
            move |sent: Arc<Mutex<Vec<Value>>>, value: Value| async move {
                if fail_writes && !sent.lock().unwrap().is_empty() {
                    return Err(Error::Protocol("fixture send failed".into()));
                }
                let block = block_writes && !sent.lock().unwrap().is_empty();
                if block {
                    futures_util::future::pending::<()>().await;
                }
                sent.lock().unwrap().push(value);
                Ok::<_, Error>(sent)
            },
        );
        Ok(LiveSocket {
            sender: Box::pin(sender),
            receiver: futures_util::stream::iter(self.events.clone().into_iter().map(Ok))
                .chain(if self.stay_open {
                    futures_util::stream::pending().boxed()
                } else {
                    futures_util::stream::empty().boxed()
                })
                .boxed(),
        })
    }
}

#[tokio::test]
async fn duplex_streams_pcm_and_jpeg_with_overlapping_captions() {
    let fixture = SocketFixture::new(vec![
        json!({"event_type":"interaction.created","interaction_id":"session"}),
        json!({"event_type":"output.transcript.start","transcript_id":"u","source":"user"}),
        json!({"event_type":"output.transcript.delta","transcript_id":"u","transcription_type":"interim","text":"Hi?"}),
        json!({"event_type":"output.audio.start","stream_id":"s"}),
        json!({"event_type":"output.audio.append","data":"AQD//w=="}),
        json!({"event_type":"output.transcript.start","transcript_id":"m","source":"model"}),
        json!({"event_type":"output.transcript.delta","transcript_id":"m","text":"Hello"}),
        json!({"event_type":"output.transcript.delta","transcript_id":"u","text":"Hey!"}),
        json!({"event_type":"output.audio.stop"}),
        json!({"event_type":"output.transcript.stop","transcript_id":"m"}),
        json!({"event_type":"output.transcript.stop","transcript_id":"u"}),
    ]);
    let mut session = LiveConfig::new(LiveProvider::Google, "models/gemini-live-duplex-1", "key")
        .connect_with(&fixture)
        .await
        .unwrap();
    let (url, headers) = fixture.connection.lock().unwrap().clone().unwrap();
    assert_eq!(
        url,
        "wss://generativelanguage.googleapis.com/v1beta/interactions/live"
    );
    assert_eq!(headers["x-goog-api-key"], "key");
    let sender = &session.sender;
    sender
        .append_audio(&PcmFrame {
            samples: vec![1, -1],
            sample_rate: 16000,
        })
        .await
        .unwrap();
    let profile = sender.input_profile();
    assert_eq!(profile.sample_rate, Some(16000));
    assert!(profile.continuous_audio && profile.streaming_video && !profile.text_input);
    let mut frame = CameraFrame {
        id: 9,
        captured_at_ms: 321,
        image: LiveImage {
            data: "invalid!".into(),
            mime_type: "image/jpeg".into(),
        },
    };
    assert!(sender.append_camera_frame(&frame).await.is_err());
    frame.image.data = "AQI=".into();
    sender.append_camera_frame(&frame).await.unwrap();
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::ProviderState { state }) if state == json!({
            "kind":"frame-forwarded", "id":9, "capturedAtMs":321, "encodedBytes":4
        })
    ));
    assert!(sender.append_image("AQI=", "image/png").await.is_err());
    assert!(sender.send_realtime_text("hi").await.is_err());
    assert!(sender.end_audio().await.is_err());
    let receiver = &mut session.receiver;
    assert!(matches!(
        receiver.next_event().await.unwrap(),
        Some(LiveEvent::SpeechStarted { .. })
    ));
    assert!(
        matches!(receiver.next_event().await.unwrap(),Some(LiveEvent::Audio{frame,..}) if frame.sample_rate==24000 && frame.samples==[1,-1])
    );
    assert!(matches!(
        receiver.next_event().await.unwrap(),
        Some(LiveEvent::ResponseStarted)
    ));
    for (id, expected, finished) in [
        ("m", "Hello", false),
        ("u", "Hey!", false),
        ("m", "", true),
        ("u", "", true),
    ] {
        if finished && id == "m" {
            assert!(matches!(
                receiver.next_event().await.unwrap(),
                Some(LiveEvent::ResponseEnded)
            ));
        }
        let Some(LiveEvent::Transcript {
            input,
            text,
            final_result,
            id: Some(key),
            ..
        }) = receiver.next_event().await.unwrap()
        else {
            panic!("expected caption")
        };
        assert_eq!(
            (key.as_str(), input, text.as_str(), final_result),
            (id, id == "u", expected, finished)
        );
    }
    sender.close().await.unwrap();
    let sent = fixture.sent.lock().unwrap();
    assert_eq!(sent[0]["event_type"], "interaction.create");
    assert_eq!(sent[0]["model"], "gemini-live-duplex-1");
    assert_eq!(sent[0]["store"], false);
    assert_eq!(
        sent[1],
        json!({"event_type":"input.audio.append","data":"AQD//w=="})
    );
    assert_eq!(
        sent[2],
        json!({"event_type":"input.video.append","mime_type":"image/jpeg","data":"AQI="})
    );
    assert_eq!(sent[3], json!({"event_type":"interaction.cancel"}));
}

#[tokio::test]
async fn duplex_replies_end_with_their_caption_while_audio_streams_on() {
    let reply = |id: &str| {
        vec![
            json!({"event_type":"output.transcript.start","transcript_id":id,"source":"model"}),
            json!({"event_type":"output.transcript.delta","transcript_id":id,"text":"Yes."}),
            json!({"event_type":"output.audio.append","data":"AQD//w=="}),
            json!({"event_type":"output.transcript.stop","transcript_id":id}),
            json!({"event_type":"output.audio.append","data":"AAAAAA=="}),
        ]
    };
    let mut events = vec![
        json!({"event_type":"interaction.created","interaction_id":"session"}),
        json!({"event_type":"output.audio.start","stream_id":"s"}),
        json!({"event_type":"output.audio.append","data":"AAAAAA=="}),
    ];
    events.extend(reply("m1"));
    events.push(json!({"event_type":"interaction.status_update","status":"idle"}));
    events.extend(reply("m2"));
    let fixture = SocketFixture::new(events);
    let mut session = LiveConfig::new(LiveProvider::Google, "models/gemini-live-duplex-1", "key")
        .connect_with(&fixture)
        .await
        .unwrap();
    let mut kinds = Vec::new();
    while kinds.len() < 13 {
        let event = session.receiver.next_event().await.unwrap().unwrap();
        kinds.push(match event {
            LiveEvent::ResponseStarted => "started",
            LiveEvent::ResponseEnded => "ended",
            LiveEvent::Audio { .. } => "audio",
            LiveEvent::Transcript {
                final_result: true, ..
            } => "caption end",
            LiveEvent::Transcript { .. } => "caption",
            _ => continue,
        });
    }
    let reply = [
        "started",
        "caption",
        "audio",
        "caption end",
        "ended",
        "audio",
    ];
    assert_eq!(kinds, [&["audio"][..], &reply, &reply].concat());
    session.sender.close().await.unwrap();
}

#[cfg(feature = "catalog")]
#[tokio::test]
async fn gemini_live_1_uses_the_embedded_google_model_for_audio() {
    let model = models().id("gemini-live-1").unwrap();
    assert!(model.can(&[
        aimodels::Capability::AudioIn,
        aimodels::Capability::AudioOut
    ]));
    let fixture = SocketFixture::new(vec![json!({"setupComplete":{}})]);
    let session = LiveConfig::new(LiveProvider::Google, model.id_for("google").unwrap(), "key")
        .connect_with(&fixture)
        .await
        .unwrap();
    let setup = fixture.sent.lock().unwrap()[0]["setup"].clone();
    assert_eq!(setup["model"], "models/gemini-live-1");
    assert_eq!(
        setup["generationConfig"]["responseModalities"],
        json!(["AUDIO"])
    );
    session.sender.close().await.unwrap();
}

#[tokio::test]
async fn google_waits_for_setup_then_sends_pcm_context_and_manual_results() {
    let fixture = SocketFixture::new(vec![
        // Early messages must be delivered in order after the handshake.
        json!({"toolCall":{"functionCalls":[{"id":"c","name":"add","args":{"a":2}}]}}),
        json!({"setupComplete":{}}),
        json!({"serverContent":{"modelTurn":{"parts":[{"inlineData":{"mimeType":"audio/pcm;rate=24000","data":"AQD//w=="}}]},"turnComplete":true}}),
    ]);
    let mut config = LiveConfig::new(LiveProvider::Google, "test", "key");
    config.settings.insert(
        "contextWindowCompression".into(),
        json!({"slidingWindow":{}}),
    );
    config
        .settings
        .insert("sessionResumption".into(), json!({"handle":"previous"}));
    let mut session = config.connect_with(&fixture).await.unwrap();
    session
        .sender
        .append_audio(&PcmFrame {
            samples: vec![1, -1],
            sample_rate: 16000,
        })
        .await
        .unwrap();
    session
        .sender
        .send_text("Context", Role::Assistant, false)
        .await
        .unwrap();
    assert!(
        matches!(session.receiver.next_event().await.unwrap(),Some(LiveEvent::ToolCall {call_id,..}) if call_id=="c")
    );
    session
        .sender
        .send_tool_results(&[LiveToolResult {
            call_id: "c".into(),
            name: "add".into(),
            result: json!(3),
            images: vec![],
        }])
        .await
        .unwrap();
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::ResponseStarted)
    ));
    assert!(
        matches!(session.receiver.next_event().await.unwrap(),Some(LiveEvent::Audio {frame,..}) if frame.samples==vec![1,-1])
    );
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::ResponseEnded)
    ));
    let sent = fixture.sent.lock().unwrap();
    assert_eq!(sent[0]["setup"]["sessionResumption"]["handle"], "previous");
    assert_eq!(sent[1]["realtimeInput"]["audio"]["data"], "AQD//w==");
    assert_eq!(sent[2]["clientContent"]["turnComplete"], false);
    assert_eq!(sent[2]["clientContent"]["turns"][0]["role"], "model");
    assert_eq!(
        sent[3]["toolResponse"]["functionResponses"][0]["response"]["result"],
        3
    );
}
#[tokio::test]
async fn cancelled_google_tools_are_not_delivered_and_resumption_events_survive() {
    let fixture = SocketFixture::new(vec![
        json!({"setupComplete":{}}),
        json!({"toolCallCancellation":{"ids":["c"]}}),
        json!({"sessionResumptionUpdate":{"resumable":true,"newHandle":"new"}}),
    ]);
    let mut session = LiveConfig::new(LiveProvider::Google, "test", "key")
        .connect_with(&fixture)
        .await
        .unwrap();
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::ToolsCancelled { .. })
    ));
    session
        .sender
        .send_tool_results(&[LiveToolResult {
            call_id: "c".into(),
            name: "tool".into(),
            result: json!(true),
            images: vec![],
        }])
        .await
        .unwrap();
    assert_eq!(fixture.sent.lock().unwrap().len(), 1);
    assert!(
        matches!(session.receiver.next_event().await.unwrap(),Some(LiveEvent::Resumption {handle:Some(h),..}) if h=="new")
    );
}
#[tokio::test]
async fn openai_deduplicates_calls_suppresses_interrupted_audio_and_truncates() {
    let call = json!({"type":"response.function_call_arguments.done","call_id":"c","name":"add","arguments":"{}"});
    let fixture = SocketFixture::new(vec![
        json!({"type":"session.created"}),
        json!({"type":"session.updated"}),
        json!({"type":"response.created"}),
        call.clone(),
        call,
        json!({"type":"input_audio_buffer.speech_started"}),
        json!({"type":"response.output_audio.delta","delta":"AQD//w=="}),
        json!({"type":"response.done","response":{"status":"cancelled"}}),
    ]);
    let mut session = LiveConfig::new(LiveProvider::Openai, "test", "key")
        .connect_with(&fixture)
        .await
        .unwrap();
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::ResponseStarted)
    ));
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::ToolCall { .. })
    ));
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::SpeechStarted { .. })
    ));
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::Interrupted)
    ));
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::ToolsCancelled { .. })
    ));
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::ResponseEnded)
    ));
    session.sender.truncate_audio("item", 0, 123).await.unwrap();
    assert_eq!(
        fixture.sent.lock().unwrap().last().unwrap()["audio_end_ms"],
        123
    );
    assert!(
        session
            .sender
            .append_audio(&PcmFrame {
                samples: vec![1],
                sample_rate: 16000
            })
            .await
            .is_err()
    );
}
#[tokio::test]
async fn live_setup_identifies_key_rejections_without_echoing_credentials() {
    for (event, rejected, closed) in [
        (
            json!({"__closed":true, "code":1008, "reason":"API key not valid. secret-key"}),
            true,
            true,
        ),
        (
            json!({"error":{"code":"invalid_api_key", "message":"secret-key"}}),
            true,
            false,
        ),
        (
            json!({"__closed":true, "code":1008, "reason":"bad model at ?key=secret-key"}),
            false,
            true,
        ),
    ] {
        let fixture = SocketFixture::new(vec![event]);
        let result = LiveConfig::new(LiveProvider::Google, "test", "secret-key")
            .connect_with(&fixture)
            .await;
        let Err(Error::Protocol(detail)) = result else {
            panic!("expected a failed setup");
        };
        assert_eq!(detail.contains("API key"), rejected);
        assert_eq!(detail.contains("1008"), closed);
        assert!(!detail.contains("secret-key"));
    }
}

#[tokio::test]
async fn failed_setup_and_cancellation_are_errors() {
    let fixture = SocketFixture::new(vec![json!({"error":{"message":"bad config"}})]);
    assert!(
        LiveConfig::new(LiveProvider::Google, "test", "key")
            .connect_with(&fixture)
            .await
            .is_err()
    );
    let fixture = SocketFixture::new(vec![json!({"type":"session.created"})]);
    assert!(
        LiveConfig::new(LiveProvider::Openai, "test", "key")
            .connect_with(&fixture)
            .await
            .is_err()
    );
    let config = LiveConfig::new(LiveProvider::Openai, "test", "key");
    config.cancellation.cancel();
    assert!(matches!(
        config.connect_with(&fixture).await,
        Err(Error::Cancelled)
    ));
}
#[tokio::test]
async fn default_websocket_transport_completes_a_real_handshake() {
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let addr = listener.local_addr().unwrap();
    let server = tokio::spawn(async move {
        let (stream, _) = listener.accept().await.unwrap();
        let mut socket = tokio_tungstenite::accept_async(stream).await.unwrap();
        let request = socket.next().await.unwrap().unwrap().into_text().unwrap();
        assert!(request.contains("session.update"));
        socket
            .send(tokio_tungstenite::tungstenite::Message::Text(
                json!({"type":"session.updated"}).to_string().into(),
            ))
            .await
            .unwrap();
        socket
            .send(tokio_tungstenite::tungstenite::Message::Text(
                json!({"type":"response.created"}).to_string().into(),
            ))
            .await
            .unwrap();
        socket.close(None).await.unwrap();
    });
    let mut config = LiveConfig::new(LiveProvider::Openai, "test", "key");
    config.endpoint = format!("ws://{addr}");
    config.connect_timeout = Duration::from_secs(2);
    let mut session = config.connect().await.unwrap();
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::ResponseStarted)
    ));
    server.await.unwrap();
}

#[tokio::test]
async fn closing_a_session_does_not_cancel_the_hosts_parent_token() {
    let parent = CancellationToken::new();
    let mut config = LiveConfig::new(LiveProvider::Google, "test", "key");
    config.cancellation = parent.clone();
    let fixture = SocketFixture::new(vec![json!({"setupComplete":{}})]);
    let mut session = config.connect_with(&fixture).await.unwrap();
    session.sender.close().await.unwrap();
    assert!(!parent.is_cancelled());
    assert!(matches!(
        session.sender.send_text("Hi", Role::User, true).await,
        Err(Error::Cancelled)
    ));
    assert!(session.receiver.next_event().await.unwrap().is_none());
}

#[tokio::test]
async fn camera_updates_track_the_last_successful_write() {
    for fail in [false, true] {
        let mut fixture = SocketFixture::new(vec![json!({"setupComplete":{}})]);
        fixture.fail_writes_after_setup = fail;
        let mut session = LiveConfig::new(LiveProvider::Google, "gemini-live-1", "key")
            .connect_with(&fixture)
            .await
            .unwrap();
        for id in 1..=2 {
            let result = session
                .sender
                .append_camera_frame(&CameraFrame {
                    id,
                    captured_at_ms: id * 1000,
                    image: LiveImage {
                        data: "AQI=".into(),
                        mime_type: "image/jpeg".into(),
                    },
                })
                .await;
            assert_eq!(result.is_err(), fail);
        }
        let events = session.receiver.next_events().await.unwrap();
        if fail {
            assert!(events.is_none());
        } else {
            assert!(
                matches!(events.unwrap().as_slice(), [LiveEvent::ProviderState { state }]
                if state["kind"] == "frame-forwarded" && state["id"] == 2)
            );
        }
    }
}

#[tokio::test]
async fn send_failure_wakes_the_receiver_and_stops_sender_clones() {
    let mut fixture = SocketFixture::new(vec![json!({"type":"session.updated"})]);
    fixture.stay_open = true;
    fixture.fail_writes_after_setup = true;
    let mut session = LiveConfig::new(LiveProvider::Openai, "test", "key")
        .connect_with(&fixture)
        .await
        .unwrap();
    let sender = session.sender.clone();
    let (event, result) = tokio::join!(
        tokio::time::timeout(Duration::from_secs(1), session.receiver.next_event()),
        async {
            tokio::task::yield_now().await;
            sender.send_text("Hello", Role::User, true).await
        }
    );
    assert!(result.is_err());
    assert!(event.unwrap().unwrap().is_none());
    assert!(
        session
            .sender
            .send_text("Too late", Role::User, true)
            .await
            .is_err()
    );
}

#[tokio::test]
async fn dropping_the_receiver_stops_all_senders_without_cancelling_the_host() {
    for provider in [LiveProvider::Google, LiveProvider::Openai] {
        let parent = CancellationToken::new();
        let mut config = LiveConfig::new(provider, "test", "key");
        config.cancellation = parent.clone();
        let mut fixture = SocketFixture::new(vec![if provider == LiveProvider::Google {
            json!({"setupComplete":{}})
        } else {
            json!({"type":"session.updated"})
        }]);
        fixture.stay_open = true;
        let session = config.connect_with(&fixture).await.unwrap();
        let cloned = session.sender.clone();
        drop(session.receiver);
        for sender in [session.sender, cloned] {
            assert!(matches!(
                tokio::time::timeout(
                    Duration::from_secs(1),
                    sender.send_text("late", Role::User, false)
                )
                .await
                .unwrap(),
                Err(Error::Cancelled)
            ));
            sender.close().await.unwrap();
        }
        assert!(!parent.is_cancelled());
        assert_eq!(fixture.sent.lock().unwrap().len(), 1, "only setup was sent");
    }
}

#[tokio::test]
async fn pending_tools_resume_with_their_handle_but_completed_calls_can_be_replayed() {
    let fixture = SocketFixture::new(vec![
        json!({"setupComplete":{}}),
        json!({"toolCall":{"functionCalls":[{"id":"pending","name":"add","args":{}},{"id":"done","name":"add","args":{}}]}}),
        json!({"sessionResumptionUpdate":{"resumable":true,"newHandle":"resume-1"}}),
    ]);
    let mut session = LiveConfig::new(LiveProvider::Google, "test", "key")
        .connect_with(&fixture)
        .await
        .unwrap();
    assert_eq!(
        session.receiver.next_events().await.unwrap().unwrap().len(),
        2
    );
    session
        .sender
        .send_tool_results(&[tool_result("done")])
        .await
        .unwrap();
    session.receiver.next_event().await.unwrap();
    let snapshot = session.sender.resumption().await.unwrap();
    let encoded = serde_json::to_value(&snapshot).unwrap();
    assert!(encoded["calls"].get("pending").is_some());
    assert!(encoded["calls"].get("done").is_none());
    session.sender.close().await.unwrap();

    let resumed = SocketFixture::new(vec![
        json!({"setupComplete":{}}),
        json!({"toolCall":{"functionCalls":[{"id":"pending","name":"add","args":{}},{"id":"done","name":"add","args":{}}]}}),
    ]);
    let mut config = LiveConfig::new(LiveProvider::Google, "test", "key");
    config.resumption = Some(snapshot.clone());
    assert!(config.connect_with(&resumed).await.is_err());
    let mut config = LiveConfig::new(LiveProvider::Google, "test", "key");
    config.resumption = Some(snapshot.clone());
    config
        .settings
        .insert("sessionResumption".into(), json!({"handle":"different"}));
    assert!(config.connect_with(&resumed).await.is_err());
    let mut config = LiveConfig::new(LiveProvider::Google, "test", "key");
    config.resumption = Some(snapshot.clone());
    config
        .settings
        .insert("sessionResumption".into(), json!({"handle":"resume-1"}));
    let mut session = config.connect_with(&resumed).await.unwrap();
    let events = session.receiver.next_events().await.unwrap().unwrap();
    assert_eq!(
        events.len(),
        1,
        "pending calls stay with their original executor"
    );
    assert!(matches!(&events[0], LiveEvent::ToolCall {call_id,..} if call_id == "done"));
    session
        .sender
        .send_tool_results(&[tool_result("pending"), tool_result("done")])
        .await
        .unwrap();
    assert_eq!(
        resumed.sent.lock().unwrap()[1]["toolResponse"]["functionResponses"]
            .as_array()
            .unwrap()
            .len(),
        2
    );

    let fresh = SocketFixture::new(vec![json!({"setupComplete":{}})]);
    let session = LiveConfig::new(LiveProvider::Google, "test", "key")
        .connect_with(&fresh)
        .await
        .unwrap();
    assert!(
        session
            .sender
            .send_tool_results(&[tool_result("pending")])
            .await
            .is_err()
    );
}

#[tokio::test]
async fn result_images_follow_their_call_and_cancelled_images_are_never_sent() {
    for provider in [LiveProvider::Google, LiveProvider::Openai] {
        let events = if provider == LiveProvider::Google {
            vec![
                json!({"setupComplete":{}}),
                json!({"toolCall":{"functionCalls":[{"id":"picture","name":"add","args":{}}]}}),
                json!({"toolCallCancellation":{"ids":["picture"]}}),
            ]
        } else {
            vec![
                json!({"type":"session.updated"}),
                json!({"type":"response.created"}),
                tool_call("picture"),
                json!({"type":"input_audio_buffer.speech_started"}),
            ]
        };
        let fixture = SocketFixture::new(events);
        let mut session = LiveConfig::new(provider, "test", "key")
            .connect_with(&fixture)
            .await
            .unwrap();
        if provider == LiveProvider::Openai {
            session.receiver.next_event().await.unwrap();
        }
        session.receiver.next_event().await.unwrap();
        let mut result = tool_result("picture");
        result.images.push(LiveImage {
            data: "cGljdHVyZQ==".into(),
            mime_type: "image/png".into(),
        });
        session
            .sender
            .send_tool_results(&[result.clone()])
            .await
            .unwrap();
        let before = fixture.sent.lock().unwrap().clone();
        if provider == LiveProvider::Google {
            assert_eq!(
                before[1]["toolResponse"]["functionResponses"][0]["id"],
                "picture"
            );
            assert_eq!(
                before[1]["toolResponse"]["functionResponses"][0]["parts"][0]["inlineData"]["data"],
                result.images[0].data
            );
        } else {
            assert_eq!(before[1]["item"]["call_id"], "picture");
            assert_eq!(
                before[2]["item"]["content"][0]["image_url"],
                "data:image/png;base64,cGljdHVyZQ=="
            );
        }
        // Already sent calls remain sent on OpenAI; exercise cancellation before delivery separately below.
    }
    let fixture = SocketFixture::new(vec![
        json!({"setupComplete":{}}),
        json!({"toolCallCancellation":{"ids":["picture"]}}),
    ]);
    let mut session = LiveConfig::new(LiveProvider::Google, "test", "key")
        .connect_with(&fixture)
        .await
        .unwrap();
    session.receiver.next_event().await.unwrap();
    let mut result = tool_result("picture");
    result.images.push(LiveImage {
        data: "cGljdHVyZQ==".into(),
        mime_type: "image/png".into(),
    });
    session.sender.send_tool_results(&[result]).await.unwrap();
    assert_eq!(fixture.sent.lock().unwrap().len(), 1);
}

#[tokio::test]
async fn transcript_failures_keep_utterance_identity_and_do_not_end_the_connection() {
    let (mut session, _) = openai_session(vec![
        json!({"type":"input_audio_buffer.speech_started","item_id":"utterance-1"}),
        json!({"type":"conversation.item.input_audio_transcription.failed","item_id":"utterance-1","error":{"message":"audio unavailable"}}),
        json!({"type":"conversation.item.input_audio_transcription.completed","item_id":"utterance-2","transcript":"still here"}),
    ]).await;
    assert!(
        matches!(session.receiver.next_event().await.unwrap(), Some(LiveEvent::SpeechStarted {id:Some(id)}) if id == "utterance-1")
    );
    assert!(
        matches!(session.receiver.next_event().await.unwrap(), Some(LiveEvent::TranscriptionFailed {id:Some(id),..}) if id == "utterance-1")
    );
    assert!(
        matches!(session.receiver.next_event().await.unwrap(), Some(LiveEvent::Transcript {id:Some(id),text,..}) if id == "utterance-2" && text == "still here")
    );
}

#[tokio::test]
async fn realtime_preserves_speaker_roles_and_only_replies_to_complete_turns() {
    let (session, fixture) = openai_session(vec![]).await;
    session
        .sender
        .send_text("Hello", Role::Assistant, false)
        .await
        .unwrap();
    assert_eq!(fixture.count("response.create"), 0);
    session.sender.send_realtime_text("Hi").await.unwrap();

    let sent = fixture.sent.lock().unwrap();
    assert_eq!(
        sent[1]["item"],
        json!({
            "type": "message", "role": "assistant",
            "content": [{"type": "output_text", "text": "Hello"}]
        })
    );
    assert_eq!(
        sent[2]["item"],
        json!({
            "type": "message", "role": "user",
            "content": [{"type": "input_text", "text": "Hi"}]
        })
    );
    assert_eq!(sent[3]["type"], "response.create");
}

#[tokio::test]
async fn realtime_input_and_silent_context_have_distinct_wire_messages() {
    let fixture = SocketFixture::new(vec![json!({"setupComplete":{}})]);
    let session = LiveConfig::new(LiveProvider::Google, "test", "key")
        .connect_with(&fixture)
        .await
        .unwrap();
    session
        .sender
        .send_text("background", Role::User, false)
        .await
        .unwrap();
    session
        .sender
        .send_realtime_text("user activity")
        .await
        .unwrap();
    let sent = fixture.sent.lock().unwrap();
    assert_eq!(sent[1]["clientContent"]["turnComplete"], false);
    assert_eq!(sent[2]["realtimeInput"]["text"], "user activity");
}

#[tokio::test]
async fn live_credentials_and_proxy_headers_reach_the_injected_transport() {
    let fixture = SocketFixture::new(vec![json!({"setupComplete":{}})]);
    let mut config = LiveConfig::new(LiveProvider::Google, "test", "short-lived-token");
    config.ephemeral = true;
    config
        .headers
        .insert("x-proxy-session".into(), "session-scope".into());
    let session = config.connect_with(&fixture).await.unwrap();
    let (url, headers) = fixture.connection.lock().unwrap().clone().unwrap();
    let url = reqwest::Url::parse(&url).unwrap();
    assert!(url.path().ends_with(".BidiGenerateContentConstrained"));
    assert!(
        url.query_pairs()
            .any(|(key, value)| key == "access_token" && value == "short-lived-token")
    );
    assert!(!url.query_pairs().any(|(key, _)| key == "key"));
    assert_eq!(headers["x-proxy-session"], "session-scope");
    session.sender.close().await.unwrap();
}

#[tokio::test]
async fn failed_or_abandoned_writes_never_poll_the_sink_again() {
    for abandoned in [false, true] {
        let mut fixture = SocketFixture::new(vec![json!({"setupComplete":{}})]);
        fixture.stay_open = true;
        fixture.fail_writes_after_setup = !abandoned;
        fixture.block_writes_after_setup = abandoned;
        let mut session = LiveConfig::new(LiveProvider::Google, "test", "key")
            .connect_with(&fixture)
            .await
            .unwrap();
        let sender = session.sender.clone();
        let (write, received) = tokio::join!(
            tokio::time::timeout(
                Duration::from_millis(10),
                sender.send_text("hello", Role::User, true)
            ),
            tokio::time::timeout(Duration::from_secs(1), session.receiver.next_event())
        );
        if abandoned {
            assert!(write.is_err());
        } else {
            assert!(write.unwrap().is_err());
        }
        assert!(received.unwrap().unwrap().is_none());
        assert!(
            sender
                .send_text("too late", Role::User, true)
                .await
                .is_err()
        );
        sender.close().await.unwrap();
        session.sender.close().await.unwrap();
        assert_eq!(fixture.sent.lock().unwrap().len(), 1);
    }
}

async fn usage_events(provider: LiveProvider, events: Vec<Value>) -> Vec<(String, Value)> {
    let fixture = SocketFixture::new(events);
    let reports = Arc::new(Mutex::new(vec![]));
    let captured = reports.clone();
    let mut config = LiveConfig::new(provider, "models/live-test", "key");
    config.on_usage = Some(Arc::new(move |event: UsageEvent| {
        captured
            .lock()
            .unwrap()
            .push((event.model, event.raw_usage));
    }));
    let mut session = config.connect_with(&fixture).await.unwrap();
    while session.receiver.next_events().await.unwrap().is_some() {}
    reports.lock().unwrap().clone()
}
#[tokio::test]
async fn google_usage_metadata_is_reported_per_message_with_the_model() {
    let usage = usage_events(LiveProvider::Google, vec![
        json!({"setupComplete":{}}),
        json!({"serverContent":{"turnComplete":true},"usageMetadata":{"promptTokenCount":10,"responseTokenCount":4}}),
        json!({"serverContent":{"turnComplete":true}}),
        json!({"usageMetadata":{"promptTokenCount":30,"responseTokenCount":6}}),
    ])
    .await;
    assert_eq!(
        usage,
        vec![
            (
                "live-test".to_string(),
                json!({"promptTokenCount":10,"responseTokenCount":4})
            ),
            (
                "live-test".to_string(),
                json!({"promptTokenCount":30,"responseTokenCount":6})
            ),
        ]
    );
}
#[tokio::test]
async fn openai_usage_covers_cancelled_responses_and_input_transcription() {
    let usage = usage_events(LiveProvider::Openai, vec![
        json!({"type":"session.updated"}),
        json!({"type":"response.created"}),
        json!({"type":"response.done","response":{"status":"cancelled","usage":{"input_tokens":5,"output_tokens":1}}}),
        json!({"type":"conversation.item.input_audio_transcription.completed","item_id":"u","transcript":"hi","usage":{"type":"tokens","input_tokens":3,"output_tokens":1}}),
        json!({"type":"response.created"}),
        json!({"type":"response.done","response":{"status":"completed","usage":null}}),
    ])
    .await;
    assert_eq!(
        usage,
        vec![
            (
                "live-test".to_string(),
                json!({"input_tokens":5,"output_tokens":1})
            ),
            (
                "gpt-4o-mini-transcribe".to_string(),
                json!({"type":"tokens","input_tokens":3,"output_tokens":1})
            ),
        ]
    );
}

#[tokio::test]
async fn usage_callback_survives_failed_responses_and_names_the_transcription_model() {
    let fixture = SocketFixture::new(vec![
        json!({"type":"session.updated"}),
        json!({"type":"conversation.item.input_audio_transcription.completed","item_id":"item-1","transcript":"hi","usage":{"type":"duration","seconds":2}}),
        json!({"type":"response.done","response":{"id":"resp-1","model":"billed-live","status":"failed","usage":{"input_tokens":10,"output_tokens":3}}}),
    ]);
    let reports = Arc::new(Mutex::new(vec![]));
    let output = reports.clone();
    let mut config = LiveConfig::new(LiveProvider::Openai, "configured-live", "key");
    config.on_usage = Some(Arc::new(move |event| output.lock().unwrap().push(event)));
    let mut session = config.connect_with(&fixture).await.unwrap();
    while let Ok(Some(_)) = session.receiver.next_events().await {}
    let reports = reports.lock().unwrap();
    assert_eq!(reports.len(), 2);
    assert_eq!(reports[0].model, "gpt-4o-mini-transcribe");
    assert_eq!(reports[0].usage.counts["audioSeconds"], 2.0);
    assert_eq!(reports[1].model, "billed-live");
    assert_eq!(reports[1].id, "openai:live:resp-1");
}

fn definition(name: &str, silent: bool) -> ToolDefinition {
    ToolDefinition {
        name: name.into(),
        description: name.into(),
        parameters: json!({"type":"object"}),
        silent,
    }
}

#[tokio::test]
async fn google_silent_tools_are_non_blocking_and_their_results_never_prompt_a_reply() {
    let fixture = SocketFixture::new(vec![
        json!({"setupComplete":{}}),
        json!({"toolCall":{"functionCalls":[{"id":"q","name":"pass","args":{}},{"id":"a","name":"add","args":{}}]}}),
    ]);
    let mut config = LiveConfig::new(LiveProvider::Google, "test", "key");
    config.tools = vec![definition("pass", true), definition("add", false)];
    let mut session = config.connect_with(&fixture).await.unwrap();
    session.receiver.next_event().await.unwrap();
    session.receiver.next_event().await.unwrap();
    let result = |id: &str, name: &str| LiveToolResult {
        call_id: id.into(),
        name: name.into(),
        result: json!({}),
        images: vec![],
    };
    session
        .sender
        .send_tool_results(&[result("q", "pass"), result("a", "add")])
        .await
        .unwrap();
    let sent = fixture.sent.lock().unwrap();
    let declarations = &sent[0]["setup"]["tools"][0]["functionDeclarations"];
    assert_eq!(declarations[0]["behavior"], "NON_BLOCKING");
    assert!(declarations[1].get("behavior").is_none());
    let responses = &sent[1]["toolResponse"]["functionResponses"];
    assert_eq!(responses[0]["scheduling"], "SILENT");
    assert!(responses[1].get("scheduling").is_none());
}

#[tokio::test]
async fn openai_silent_tool_results_end_the_turn_without_a_response() {
    let fixture = SocketFixture::new(vec![
        json!({"type":"session.updated"}),
        json!({"type":"response.created"}),
        json!({"type":"response.function_call_arguments.done","call_id":"q","name":"pass","arguments":"{}"}),
        json!({"type":"response.done","response":{"status":"completed"}}),
    ]);
    let mut config = LiveConfig::new(LiveProvider::Openai, "test", "key");
    config.tools = vec![definition("pass", true)];
    let mut session = config.connect_with(&fixture).await.unwrap();
    for _ in 0..3 {
        session.receiver.next_event().await.unwrap();
    }
    session
        .sender
        .send_tool_results(&[LiveToolResult {
            call_id: "q".into(),
            name: "pass".into(),
            result: json!({}),
            images: vec![],
        }])
        .await
        .unwrap();
    assert_eq!(fixture.count("conversation.item.create"), 1);
    assert_eq!(fixture.count("response.create"), 0);
    assert!(
        fixture.sent.lock().unwrap()[0]["session"]["tools"][0]
            .get("silent")
            .is_none()
    );
}

#[test]
fn silent_is_optional_in_tool_definitions() {
    let plain: ToolDefinition =
        serde_json::from_value(json!({"name":"a","description":"","parameters":{}})).unwrap();
    assert!(!plain.silent);
    assert!(
        serde_json::to_value(&plain)
            .unwrap()
            .get("silent")
            .is_none()
    );
    let tool = Tool::new("pass", "", json!({"type":"object"}), |_, _| async {
        Ok(json!({}))
    })
    .silent();
    assert!(tool.definition.silent);
}

#[tokio::test]
async fn google_reports_voice_activity_from_both_wire_shapes() {
    let fixture = SocketFixture::new(vec![
        json!({"setupComplete":{}}),
        json!({"voiceActivity":{"type":"ACTIVITY_START"}}),
        json!({"voiceActivity":{"voiceActivityType":"ACTIVITY_END"}}),
    ]);
    let mut session = LiveConfig::new(LiveProvider::Google, "test", "key")
        .connect_with(&fixture)
        .await
        .unwrap();
    for expected in ["start", "end"] {
        assert!(matches!(
            session.receiver.next_event().await.unwrap(),
            Some(LiveEvent::ProviderState { state }) if state["inputActivity"] == expected
        ));
    }
}

#[tokio::test]
async fn gpt_live_replays_overlapping_fragments_and_several_replies() {
    // Protocol fixtures. Audio is a continuous stream, including silent samples.
    let fixture = SocketFixture::new(vec![
        json!({"type":"session.started","session":{"id":"live_1"}}),
        json!({"type":"session.output_audio.delta","delta":"AAA="}),
        json!({"type":"session.output_transcript.delta","start_ms":100,"end_ms":300,"delta":"A"}),
        json!({"type":"session.input_transcript.delta","start_ms":120,"end_ms":240,"delta":"Uh-huh"}),
        json!({"type":"session.output_transcript.delta","start_ms":300,"end_ms":800,"delta":" blue vase."}),
        json!({"type":"session.output_audio.delta","delta":"AAA="}),
        json!({"type":"session.output_transcript.delta","start_ms":2050,"end_ms":2200,"delta":"Two."}),
        json!({"type":"session.output_transcript.delta","start_ms":3400,"end_ms":3600,"delta":"Three."}),
        json!({"type":"session.closed","usage":{"seconds":4}}),
    ]);
    let config = LiveConfig::new(LiveProvider::Openai, "gpt-live-1.2", "key");
    let mut session = config.connect_with(&fixture).await.unwrap();
    assert_eq!(
        fixture.connection.lock().unwrap().as_ref().unwrap().0,
        "wss://api.openai.com/v1/live/sessions"
    );
    let profile = session.sender.input_profile();
    assert_eq!(profile.sample_rate, Some(24000));
    assert!(profile.continuous_audio && !profile.text_input && !profile.streaming_video);
    session
        .sender
        .append_audio(&PcmFrame {
            samples: vec![0],
            sample_rate: 24000,
        })
        .await
        .unwrap();
    assert!(session.sender.send_realtime_text("text").await.is_err());
    assert!(
        session
            .sender
            .append_image("AA==", "image/jpeg")
            .await
            .is_err()
    );
    assert!(session.sender.end_audio().await.is_err());
    assert!(session.sender.interrupt().await.is_err());
    assert!(session.sender.truncate_audio("x", 0, 1).await.is_err());
    let sent = fixture.sent.lock().unwrap().clone();
    assert_eq!(sent.len(), 2);
    assert_eq!(sent[0]["type"], "session.start");
    assert_eq!(sent[0]["session"]["audio"]["format"]["rate"], 24000);
    assert_eq!(
        sent[1],
        json!({"type":"session.input_audio.append","audio":"AAA="})
    );
    let mut markers = Vec::new();
    let mut replies = BTreeMap::<String, String>::new();
    let mut audio = 0;
    while let Some(event) = session.receiver.next_event().await.unwrap() {
        match event {
            LiveEvent::ResponseStarted => markers.push("start"),
            LiveEvent::SpeechStarted { .. } => markers.push("input"),
            LiveEvent::ResponseEnded => markers.push("end"),
            LiveEvent::Transcript {
                input: false,
                id: Some(id),
                text,
                ..
            } => replies.entry(id).or_default().push_str(&text),
            LiveEvent::Audio { .. } => audio += 1,
            LiveEvent::Interrupted => panic!("overlap is not a cancellation"),
            LiveEvent::Closed { .. } => markers.push("closed"),
            _ => {}
        }
    }
    assert_eq!(audio, 2);
    assert_eq!(
        markers,
        [
            "start", "input", "end", "start", "end", "start", "end", "closed"
        ]
    );
    assert_eq!(
        replies.into_values().collect::<Vec<_>>(),
        ["A blue vase.", "Two.", "Three."]
    );
}

#[tokio::test]
async fn gpt_live_finishes_an_idle_caption_while_socket_stays_open() {
    let mut fixture = SocketFixture::new(vec![
        json!({"type":"session.started"}),
        json!({"type":"session.output_transcript.delta","delta":"Hello!"}),
    ]);
    fixture.stay_open = true;
    let mut session = LiveConfig::new(LiveProvider::Openai, "gpt-live-1.1", "key")
        .connect_with(&fixture)
        .await
        .unwrap();
    assert!(matches!(
        session
            .receiver
            .next_events()
            .await
            .unwrap()
            .unwrap()
            .as_slice(),
        [
            LiveEvent::ResponseStarted,
            LiveEvent::Transcript {
                final_result: false,
                ..
            }
        ]
    ));
    let end = tokio::time::timeout(Duration::from_secs(3), session.receiver.next_events())
        .await
        .unwrap()
        .unwrap()
        .unwrap();
    assert!(matches!(
        end.as_slice(),
        [
            LiveEvent::Transcript {
                final_result: true,
                ..
            },
            LiveEvent::ResponseEnded
        ]
    ));
    session.sender.close().await.unwrap();
    session.sender.close().await.unwrap();
    assert_eq!(fixture.count("session.close"), 1);
}

#[tokio::test]
async fn gpt_live_delegates_tools_and_counts_final_seconds_separately() {
    let call = |id| {
        json!({"type":"response.event","delegation_id":"d1","event":{
            "type":"response.output_item.done","item":{"type":"function_call","call_id":id,"name":"add","arguments":"{\"a\":1,\"b\":2}"}
        }})
    };
    let fixture = SocketFixture::new(vec![
        json!({"type":"session.started"}),
        call("a"),
        call("a"),
        call("b"),
        json!({"type":"response.event","event":{"type":"response.completed","response":{
            "model":"test-model","id":"resp_1","usage":{"input_tokens":10,"output_tokens":2}
        }}}),
        json!({"type":"session.usage.updated","usage":{"seconds":3}}),
        json!({"type":"session.closed","session":{"id":"live_1"},"usage":{"seconds":5}}),
    ]);
    let mut config = LiveConfig::new(LiveProvider::Openai, "gpt-live-1.2", "key");
    config.tools = vec![definition("add", false)];
    config.settings.insert(
        "delegation".into(),
        json!({"type":"responses","responses":{"model":"test-model"}}),
    );
    let usage = Arc::new(Mutex::new(Vec::new()));
    let log = usage.clone();
    config.on_usage = Some(Arc::new(move |event| log.lock().unwrap().push(event)));
    let mut session = config.connect_with(&fixture).await.unwrap();
    for id in ["a", "b"] {
        assert!(
            matches!(session.receiver.next_event().await.unwrap(),Some(LiveEvent::ToolCall{call_id,arguments,..}) if call_id==id && arguments["a"]==1)
        );
    }
    session
        .sender
        .send_tool_results(&[tool_result("a")])
        .await
        .unwrap();
    assert_eq!(fixture.count("response.create"), 0);
    session
        .sender
        .send_tool_results(&[tool_result("b")])
        .await
        .unwrap();
    assert_eq!(fixture.count("response.item.create"), 2);
    assert_eq!(fixture.count("response.create"), 1);
    assert!(
        matches!(session.receiver.next_event().await.unwrap(),Some(LiveEvent::ProviderState{state}) if state["usage"]["seconds"]==3)
    );
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::Closed { .. })
    ));
    let sent = fixture.sent.lock().unwrap();
    let backend = &sent[0]["session"]["delegation"]["responses"];
    assert_eq!(backend["model"], "test-model");
    assert_eq!(backend["tools"][0]["name"], "add");
    assert_eq!(
        sent[1]["item"],
        json!({"type":"function_call_output","call_id":"a","output":"3"})
    );
    let reports = usage.lock().unwrap();
    assert_eq!(reports.len(), 2);
    assert_eq!(reports[0].usage.counts["inputTokens"], 10.);
    assert_eq!(reports[1].usage.counts["audioSeconds"], 5.);
}

#[tokio::test]
async fn gpt_live_requires_h264_before_starting_a_paid_video_session() {
    let offer = "v=0\r\nm=audio 9 UDP/TLS/RTP/SAVPF 111\r\nm=video 9 UDP/TLS/RTP/SAVPF 96\r\na=rtpmap:96 VP8/90000\r\n";
    let valid = offer.replace("VP8", "H264");
    for invalid in [
        offer.to_owned(),
        valid.replace("rtpmap:96", "rtpmap:97"),
        valid.replace("m=video 9", "m=video 0"),
        valid.replace("m=video", "a=recvonly\r\nm=video"),
        valid.replace("m=audio", "a=sendonly\r\nm=audio"),
        format!("{valid}a=inactive\r\n"),
    ] {
        let mut config = LiveConfig::new(LiveProvider::Openai, "gpt-live-1.2", "key");
        config.endpoint = "ws://127.0.0.1:1".into();
        assert!(matches!(
            config.connect_webrtc(&invalid).await,
            Err(Error::Invalid(_))
        ));
    }
    for model in ["gpt-live-1.1", "gpt-live-1", "gpt-realtime-2.1"] {
        let config = LiveConfig::new(LiveProvider::Openai, model, "key");
        assert!(matches!(
            config.connect_webrtc(offer).await,
            Err(Error::Unsupported(_))
        ));
    }
}

#[tokio::test]
async fn gpt_live_command_and_delegation_errors_leave_media_active() {
    let fixture = SocketFixture::new(vec![
        json!({"type":"session.started"}),
        json!({"type":"error","client_event_id":"cmd_1","error":{"code":"responses_validation_failed"}}),
        json!({"type":"error","error":{"type":"invalid_request_error","message":"Bad input"}}),
        json!({"type":"response.event","delegation_id":"d_1","event":{
            "type":"response.failed","response":{"error":{"message":"Backend unavailable"}}
        }}),
        json!({"type":"session.output_transcript.delta","delta":"Still here."}),
        json!({"type":"session.closed","usage":{"seconds":8}}),
    ]);
    let mut session = LiveConfig::new(LiveProvider::Openai, "gpt-live-1.2", "key")
        .connect_with(&fixture)
        .await
        .unwrap();
    for (key, expected) in [
        ("client_event_id", "cmd_1"),
        ("kind", "live-error"),
        ("delegation_id", "d_1"),
    ] {
        let Some(LiveEvent::ProviderState { state }) = session.receiver.next_event().await.unwrap()
        else {
            panic!("expected a recoverable Live error")
        };
        assert_eq!(state["kind"], "live-error");
        assert_eq!(state[key], expected);
        assert!(state["error"].is_object());
    }
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::ResponseStarted)
    ));
    assert!(
        matches!(session.receiver.next_event().await.unwrap(),Some(LiveEvent::Transcript{text,..}) if text=="Still here.")
    );
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::Transcript {
            final_result: true,
            ..
        })
    ));
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::ResponseEnded)
    ));
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::Closed { .. })
    ));
}

#[tokio::test]
async fn gpt_live_setup_and_transport_failures_remain_fatal() {
    let config = || LiveConfig::new(LiveProvider::Openai, "gpt-live-1.2", "key");
    let rejected = SocketFixture::new(vec![
        json!({"type":"error","error":{"type":"invalid_request_error"}}),
    ]);
    assert!(config().connect_with(&rejected).await.is_err());
    let closed = SocketFixture::new(vec![
        json!({"type":"session.closed"}),
        json!({"type":"session.started"}),
    ]);
    assert!(config().connect_with(&closed).await.is_err());
    let fixture = SocketFixture::new(vec![
        json!({"type":"session.started"}),
        json!({"type":"session.output_audio.delta"}),
    ]);
    let mut session = config().connect_with(&fixture).await.unwrap();
    assert!(session.receiver.next_events().await.is_err());
}

#[tokio::test]
async fn gpt_live_buffered_captions_take_priority_over_idle_timeout() {
    let fixture = SocketFixture::new(vec![
        json!({"type":"session.started"}),
        json!({"type":"session.output_transcript.delta","start_ms":0,"end_ms":300,"delta":"Still"}),
        json!({"type":"session.output_transcript.delta","start_ms":300,"end_ms":600,"delta":" here."}),
        json!({"type":"session.closed","usage":{"seconds":2}}),
    ]);
    let mut session = LiveConfig::new(LiveProvider::Openai, "gpt-live-1.2", "key")
        .connect_with(&fixture)
        .await
        .unwrap();
    let mut events = session.receiver.next_events().await.unwrap().unwrap();
    tokio::time::sleep(Duration::from_millis(1100)).await;
    while let Some(batch) = session.receiver.next_events().await.unwrap() {
        events.extend(batch);
    }
    assert!(matches!(
        events.as_slice(),
        [
            LiveEvent::ResponseStarted,
            LiveEvent::Transcript {
                final_result: false,
                ..
            },
            LiveEvent::Transcript {
                final_result: false,
                ..
            },
            LiveEvent::Transcript {
                final_result: true,
                ..
            },
            LiveEvent::ResponseEnded,
            LiveEvent::Closed { .. }
        ]
    ));
}

#[tokio::test]
async fn gpt_live_agent_requires_close_confirmation_even_if_already_polled() {
    for confirmed in [false, true] {
        for polled in [false, true] {
            let mut events = vec![json!({"type":"session.started"})];
            if confirmed {
                events.push(json!({"type":"session.closed","usage":{"seconds":5}}));
            }
            let fixture = SocketFixture::new(events);
            let usage = Arc::new(Mutex::new(Vec::new()));
            let log = usage.clone();
            let mut config = LiveConfig::new(LiveProvider::Openai, "gpt-live-1.2", "key");
            config.on_usage = Some(Arc::new(move |report| log.lock().unwrap().push(report)));
            let session = config.connect_with(&fixture).await.unwrap();
            assert!(session.sender.requires_finalization());
            let mut agent = LiveAgent::new(session, vec![], Default::default()).unwrap();
            if polled {
                while agent.next_events().await.unwrap().is_some() {}
            }
            let result = agent.close().await;
            assert_eq!(result.is_ok(), confirmed, "{result:?}");
            assert_eq!(usage.lock().unwrap().len(), usize::from(confirmed));
            assert_eq!(fixture.count("session.close"), usize::from(!polled));
        }
    }
}

#[tokio::test]
async fn replacing_gpt_live_settles_retired_usage_without_closing_the_replacement() {
    for confirm in [true, false] {
        let mut events = vec![json!({"type":"session.started"})];
        if confirm {
            events.push(json!({"type":"session.closed","usage":{"seconds":7}}));
        }
        let old = SocketFixture::new(events);
        let usage = Arc::new(Mutex::new(Vec::new()));
        let log = usage.clone();
        let mut config = LiveConfig::new(LiveProvider::Openai, "gpt-live-1.2", "key");
        config.on_usage = Some(Arc::new(move |report| log.lock().unwrap().push(report)));
        let session = config.connect_with(&old).await.unwrap();
        let mut agent = LiveAgent::new(session, vec![], Default::default()).unwrap();
        let (next, fixture) = openai_session(vec![]).await;
        let retired = agent.replace(next, vec![]).await.unwrap();
        assert_eq!(old.count("session.close"), 1);
        if confirm {
            assert!(retired.is_empty());
            let log = usage.lock().unwrap();
            assert_eq!(log.len(), 1);
            assert_eq!(log[0].usage.counts["audioSeconds"], 7.);
        } else {
            assert!(matches!(retired.as_slice(), [
                LiveAgentEvent::Model { event: LiveEvent::ProviderState { state } }
            ] if state["kind"] == "live-finalization-incomplete"));
        }
        agent.sender().send_realtime_text("Hi").await.unwrap();
        assert_eq!(fixture.count("response.create"), 1);
        agent.close().await.unwrap();
    }
}

#[tokio::test]
async fn completed_duplex_session_cannot_be_reopened_by_a_sender_clone() {
    let fixture = SocketFixture::new(vec![
        json!({"event_type":"interaction.created"}),
        json!({"event_type":"interaction.completed"}),
    ]);
    let mut session = LiveConfig::new(LiveProvider::Google, "gemini-live-duplex-1", "key")
        .connect_with(&fixture)
        .await
        .unwrap();
    let sender = session.sender.clone();
    assert!(matches!(
        session.receiver.next_event().await.unwrap(),
        Some(LiveEvent::Closed { .. })
    ));
    assert!(
        sender
            .append_audio(&PcmFrame {
                sample_rate: 16000,
                samples: vec![0]
            })
            .await
            .is_err()
    );
    assert!(session.receiver.next_event().await.unwrap().is_none());
    assert_eq!(fixture.sent.lock().unwrap().len(), 1);
}
