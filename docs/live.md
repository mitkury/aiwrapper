# Live voice and speech

Use a session for a conversation and a [speech client](#speech-clients) for
individual recordings or lines of text. For browser setup see the
[SDK](../client/README.md) and [playground](../playground/README.md).

| Session | Input | Who controls the conversation |
| --- | --- | --- |
| [Cascade](native-cascade.md) | Typed turns, optional transcription and selected camera frames | Rust runs separate language and speech providers and tracks playback. |
| OpenAI Realtime | Speech, typed turns and still images | The provider creates replies. The host can interrupt and truncate audio. |
| [GPT-Live](#gpt-live) | Continuous audio, plus WebRTC video on 1.2 | The model handles overlapping speech. |
| [Gemini Live](#gemini-live) | Speech, text and streaming JPEGs | Gemini Live 1 accepts typed turns. Duplex requires continuous audio and handles overlap. |

## Connect and drive a session

Use the [checkout dependencies](native.md#choose-a-dependency) for the examples
below. This example starts a typed turn and waits for the reply to finish.

```rust,no_run
use aiwrapper::live::*;
async fn example() -> aiwrapper::Result<()> {
    let mut config = LiveConfig::new(
        LiveProvider::Google, "gemini-live-1",
        std::env::var("GOOGLE_API_KEY").expect("API key"),
    );
    config.instructions = "Keep spoken answers brief.".into();
    config.settings.insert("contextWindowCompression".into(),
        serde_json::json!({"slidingWindow": {}}));
    config.settings.insert("sessionResumption".into(), serde_json::json!({}));
    let mut session = config.connect().await?;
    session.sender.send_realtime_text("Hello").await?;
    while let Some(event) = session.receiver.next_event().await? {
        if matches!(event, LiveEvent::ResponseEnded) { break; }
        // Forward PCM, transcripts and tool calls to the appropriate host task.
    }
    session.sender.close().await?;
    Ok(())
}
```

Connections wait for setup acknowledgement and have a bounded setup timeout.
Both `CascadeConfig::connect` and `LiveConfig::connect` return a `LiveSession`.
The host can use one media loop across modes. Read `session.sender.input_profile()`
on each connection, clone the sender for capture and keep polling the receiver.
The host owns resampling, playback and transport. Over WebSocket, Gemini takes 16 kHz input
and OpenAI takes 24 kHz. Both return 24 kHz audio.

| Profile field | Host behavior |
| --- | --- |
| `sample_rate` | Send mono signed 16-bit PCM at this rate. Skip PCM capture for `None`. |
| `continuous_audio` | When true, send zero samples during mute and skip `end_audio`. |
| `text_input` | Enable typed turns only when true. |
| `streaming_video` | Use the negotiated video track for WebRTC. For streaming JPEGs allow one upload at a time. |

Pass [timestamped frames](native-vision.md#rust-integration) through
`append_camera_frame` for Cascade, Gemini and OpenAI Realtime. To change modes, stop the old capture
tasks, clear queued playback and close the session. Connect again and read
the new profile. Each sender clone belongs to its original session.

## GPT-Live

Use the checkout for this feature. For camera sessions, the host creates a
[WebRTC offer](https://developers.openai.com/api/docs/guides/voice-webrtc?api=live)
with two-way audio, send-only H.264 video and an `oai-events` data channel.

```rust,no_run
use aiwrapper::{Result, live::{LiveConfig, LiveProvider, LiveSession}};

async fn camera_session(key: String, offer: &str) -> Result<(LiveSession, String)> {
    let mut config = LiveConfig::new(LiveProvider::Openai, "gpt-live-1.2", key);
    config.instructions = "Use the camera as context. Describe it only when asked.".into();
    config.connect_webrtc(offer).await
}
```

Apply the returned SDP answer to the peer and send media on its tracks.
Rust authenticates the session and consumes the [sideband](https://developers.openai.com/api/docs/guides/voice-server-controls?api=live)
for transcripts, tools and usage. The browser data channel carries no events
in either direction. The peer plays remote audio directly. On HTTP 502, 503
or 504, Rust retries sideband attachment up to three times using the same
session ID. It sends the session creation request once.
`sample_rate` is `None` and `streaming_video` is true. The sender rejects
PCM and JPEG uploads. Keep the API key and tool execution on the server.

For voice alone use `connect()` with `gpt-live-1.2`, `gpt-live-1.1` or
`gpt-live-1`. Send continuous 24 kHz PCM, including silence during mute,
and play `LiveEvent::Audio` independently of captions.

Both paths accept speech turns only. Track transcript deltas by ID. An empty
final delta completes the accumulated text. Each speaker has a separate
one-second gap threshold on the caption timeline and an idle timeout.
`ResponseStarted` and `ResponseEnded` approximate spoken replies. Overlap
alone never emits `Interrupted`. GPT-Live controls turn taking. Manual
interruption, truncation and silent tools are unavailable.

Providing tools enables [Responses delegation](https://developers.openai.com/api/docs/guides/live-delegation)
with `gpt-6-luna` by default. Override the model using
`config.settings.insert("delegation".into(), serde_json::json!({"type":"responses","responses":{"model":"..."}}))`.
Delegated work is billed separately. Return JSON for every pending call.
After setup, invalid commands and failed delegated responses emit a
`ProviderState` with `kind: "live-error"` and the provider error. Keep polling
for further speech and tool calls.

With `LiveSession` call `sender.close()` and keep polling through `Closed`
before releasing the peer. `LiveAgent::close` drains for up to two seconds.
See [usage](usage.md) for finalization.

## Gemini Live

[Gemini Live 1](https://aistudio.google.com/docs/models/gemini-live-1)
uses `BidiGenerateContent`. Pass `gemini-live-duplex-1` to the same constructor
for [Live Interactions](https://aistudio.google.com/docs/live-api/live-interactions).
For [Duplex](https://aistudio.google.com/docs/live-api/duplex), feed
`append_audio` continuously, including zero PCM during mute. Send at most
one JPEG per second. Track overlapping captions by transcript ID. Play audio independently of
caption timing. `ResponseStarted` follows the first model caption and
`ResponseEnded` follows the last one, audio stop or idle. The stream can
carry silence across multiple replies. Duplex accepts JSON tool results
and handles overlap itself. It has no typed turns, `end_audio`, silent tool
scheduling or Bidi resumption. Call `close` to cancel the interaction.

See the [Rust cascade guide](native-cascade.md) for the browser test path,
provider setup, playback semantics, and current limits.

## Live tools and lifecycle

With `LiveSession`, keep polling the receiver while the host runs each
`ToolCall`. Return results through `send_tool_results`. Match the pending call
ID and name. A duplicate, unknown or mismatched result rejects the whole batch.

Each result carries JSON and optional `images: Vec<LiveImage>` with base64
JPEG or PNG data. Gemini Bidi keeps images inside the function response.
OpenAI Realtime sends them in an adjacent user image before continuing.
Cancellation suppresses both JSON and images. GPT-Live and Gemini Duplex
accept JSON tool results only.

Use `Tool::silent()` for a tool such as `keep_silent` that records a result
without asking the model to continue. Gemini Bidi declares it non-blocking and
schedules its result `SILENT`. OpenAI Realtime skips `response.create`. The model
can start speaking before it decides to call the tool. If silence is essential,
the host must also suppress playback until the next turn.

### Tool execution

For automatic execution, register the same tools with the provider and
`LiveAgent`. Keep polling `agent.next_events().await?` while sending input
through `agent.sender()`. Call `agent.close().await?` on shutdown.

```rust,no_run
use aiwrapper::{Result, Tool, live::{LiveAgent, LiveAgentOptions, LiveConfig}};

async fn connect(mut config: LiveConfig, tools: Vec<Tool>) -> Result<LiveAgent> {
    config.tools = tools.iter().map(|tool| tool.definition.clone()).collect();
    let session = config.connect().await?;
    LiveAgent::new(session, tools, LiveAgentOptions::default())
}
```

`ToolResult` and `ToolDeliveryFailed` report execution and delivery separately.
The agent uses one ordered worker and a bounded queue. Slow tools leave incoming
model events available. Only registered handlers that were offered on the current
connection can run. Arguments are validated before execution. Cancellation stops
queued work cooperatively and never invents an outcome for a running handler.
`on_tool_call` records each accepted request on the worker before validation and
execution. `on_tool_result` receives a `LiveToolOutcome`: the generation, full result and
explicit `Success`, `Error` or `Cancelled` execution status. Status is separate
from JSON content and delivery; successful data may itself contain an `error`
field. The callback persists the outcome before delivery, including work
that completed after cancellation. Persistence failure stops further execution.
The model result budget does not truncate the persisted outcome. Handlers may
return the shared `tool-content` envelope; the agent separates its text and images
into a live result and preserves their delivery/cancellation association.

### Replacing a session

The receiver finishes processing a consumed provider message even when
another task wins the caller's select. Dropping the receiver cancels its
connection and pending processing. A failed or abandoned write also closes
the connection. Further sends fail promptly.

The host connects a replacement while continuing to poll the current agent, then
calls `agent.replace(session, tools)`. Forward its returned events as final events
from the retired connection. For GPT-Live, replacement waits up to two seconds
for final usage. If closing the old session fails, the returned events include
`live-finalization-incomplete` and the new session remains active.

Matching Gemini resumption retains outstanding work
and retries undelivered results without running handlers again. A fresh connection
cancels old work and fences late results. Call IDs belong to a provider conversation: matching resumption retains their
namespace, while a fresh connection advances `generation`. Persistence callbacks
and tool-completion events include that generation so hosts can keep identical
IDs from different conversations separate. Within one generation, seen calls
are never executed twice. Durable deduplication across restarts belongs to the host.
Old sender clones remain tied to their old connection. Obtain `agent.sender()`
after replacement for new input. The library does not choose reconnect timing or
retry a failed setup. `ResponseEnded` marks the end of one provider response.
Tools for that turn may still be running.
Connection loss is reported even while a tool is pending. `pending_tool_count()`
includes unfinished work from retired generations. `is_stopped()` distinguishes
an executor/persistence failure, which cannot recover through replacement, from
a provider disconnect.

Resumption and expiry events let the host rotate connections without the library inventing a reconnect
policy. Export `sender.resumption().await` with the provider handle and supply
it as `LiveConfig.resumption` only when resuming that same handle. It carries
pending and cancelled calls; completed calls can reach the host’s durable
result cache again. Fresh connections reject unrelated results.

### Realtime input and interruption

Use `send_text(context, Role::User, false)` only on models that support silent history. Gemini Live 1 does not accept Bidi history seeding.
`send_realtime_text(input)` instead sends user activity. `SpeechStarted` retains
the provider’s utterance ID; `TranscriptionFailed` is a nonfatal event.
`next_events()` drains the events from one provider message together when
forwarding them over another transport.

Set `LiveConfig.ephemeral = true` for a provisioned Gemini token. The default
Bidi endpoint uses the constrained Live method and `access_token`. Live Interactions uses `auth_token`.
The host still owns provisioning, expiration, permissions and reconnect policy.
Custom transport headers and endpoints support private proxies.

OpenAI Realtime tool results may arrive individually or together. The next response starts
only after the current response ends and all its tools have results. Continue
polling `next_event` during tool execution so these transitions can happen.
New completed text input interrupts the current response and starts another
after it ends.
The adapter follows OpenAI's [Realtime response lifecycle](https://developers.openai.com/api/docs/guides/realtime-conversations).

OpenAI Realtime supports explicit interruption and audio truncation with the host's
actual playback cursor. Gemini interruptions follow provider input-activity
settings. Explicit Realtime interruption is harmless when idle and suppresses
subsequent audio, output transcripts and tool calls for the interrupted response.
It emits `Interrupted` and `ToolsCancelled` for outstanding calls; hosts should
stop those handlers where possible. Generated audio is not evidence of what the
user heard. Hosts must clear queued playback and persist accurate interrupted
history themselves.

Remote closure emits `Closed` once, then `next_event` returns `None`. Transport
and protocol failures terminate the session; the operation that detects one
returns the error and both halves stop. The expected OpenAI error when a response
finishes just before cancellation is ignored. Closing a session cancels its own
work without cancelling the host's parent token. Reconnects remain a host choice.

## Speech clients

Use [`speech::Speech`](../src/speech.rs) for one recording or one text
segment at a time. The host passes a key and base URL for the chosen service.

| Task | Methods |
| --- | --- |
| Transcribe audio | `transcribe` for OpenAI-compatible WAV, `transcribe_google` for Google Cloud PCM, `transcribe_gemini` for encoded clips |
| Stream PCM from text | `speak` for OpenAI, `speak_deepgram` for Aura, `speak_elevenlabs` for ElevenLabs |
| Stream PCM with character timing | `speak_elevenlabs_timed` |

For continuous microphone input, [`speech_stream`](../src/speech_stream.rs)
provides Deepgram Flux and the contracts for custom transcription and speech
providers. See [Cascade](native-cascade.md#runtime-boundaries) for how to
connect these providers and report playback.
