# Rust runtime

Embed the `aiwrapper` crate in your application. It handles provider protocols,
tool execution and conversation state. Your application owns authentication,
storage, media devices and the connection to the frontend.

- [First model call](../README.md#generate-text) · [Offline mock](#offline-mock-providers)
- [Tool loop](#inference-and-tools) · [Compression](#context-compression) · [Usage](usage.md)
- [Live voice](#live-voice-and-speech) · [Cascade](native-cascade.md#runtime-boundaries) · [Provider coverage](#compatibility-and-remaining-work)

## Choose a dependency

[Version 0.3](https://docs.rs/aiwrapper/0.3.0/aiwrapper/) adds Cascade,
streaming transcription, Gemini Live Duplex and timestamped camera input.
When upgrading from 0.2, update exhaustive matches on `Error` to handle
`Error::Provider { stage, source }`. Inspect `source` for the underlying failure.
If you construct `ChatOptions` with every field specified, add `on_request: None`
or supply a callback to inspect requests.

To use the checkout, initialize `aimodels` as described in the
[build guide](dev/build.md#rust). For an application beside the `aiwrapper`
checkout, use this dependency in the application's `Cargo.toml`.

```toml
[dependencies]
aiwrapper = { path = "../aiwrapper" }
tokio = { version = "1", features = ["macros", "rt-multi-thread"] }
serde_json = "1"
```

For the registry release, replace the path line with `aiwrapper = "0.3"`.
The host supplies model IDs and credentials. Only the examples read them from
the environment. The default [catalog](#model-catalog) supplies model metadata.

## Inference and tools

```rust,no_run
use aiwrapper::*;
use serde_json::json;
use std::sync::Arc;

async fn example() -> Result<()> {
    let provider = Arc::new(Lang::new(
        ProviderConfig::new(Provider::Openai, "gpt-4.1-mini")
            .with_api_key(std::env::var("OPENAI_API_KEY").expect("API key")),
    )?);
    let mut agent = ChatAgent::new(provider);
    agent.tools.push(Tool::new(
        "add", "Add two integers",
        json!({
            "type": "object",
            "properties": {"a": {"type": "integer"}, "b": {"type": "integer"}},
            "required": ["a", "b"], "additionalProperties": false
        }),
        |args, _| async move {
            let a = args["a"].as_i64();
            let b = args["b"].as_i64();
            let sum = a.zip(b).and_then(|(a, b)| a.checked_add(b));
            Ok(match sum {
                Some(value) => json!(value),
                None => json!({"error": "Integers or sum out of range"}),
            })
        },
    ));
    let options = ChatOptions::default();
    agent.run(vec![Message::user("Use add to calculate 2 + 3.")], &options, &mut |event| {
        println!("{event:?}");
    }).await?;
    println!("{}", agent.conversation.answer());
    Ok(())
}
```

`Lang::ask` returns a conversation. `Lang::chat` appends one model turn to a
mutable conversation, including partial output on failure. A one-turn provider
call returns tool requests without executing them. `ChatAgent` owns execution
and repeats inference, with an eight-call default limit.

Each agent accepts an exclusive mutable borrow. Share an `Arc<Lang>` across
agents to reuse the HTTP client; keep one agent per active conversation.
`run` appends input; replace `agent.conversation` explicitly to restore history.

Handlers receive a call ID, name and cancellation token. Arguments are validated
before invocation. Tool errors become structured results. Completed results
remain in history if another tool is cancelled. The library does not drop a
running tool future on cancellation because it may have performed a side effect;
handlers must cooperate. Calls not started before cancellation get an explicit
cancelled result, so the history can resume. Calls left unresolved in history
from elsewhere require explicit results before resumption. AIWrapper never
silently replays a tool or invents its outcome.

Set `agent.refresh_tools` to an async callback when declarations and handlers
can change between rounds. It runs before each model request and compression
budget calculation. `agent.on_message` is an async persistence boundary: it
receives a completed assistant message before any tools run, and the accumulated
tool-result message after each outcome. Its index identifies the message in the
conversation. A write failure stops further side effects and inference. Streaming
events remain synchronous snapshots, not text deltas.

`ChatOptions.tools = Some(vec![])` disables tools for one run. `None` uses agent
registrations. `schema` accepts JSON Schema; final JSON is parsed and validated.
Malformed JSON is an error rather than a guessed repair. Anthropic uses
[its native output format](https://platform.claude.com/docs/en/build-with-claude/structured-outputs),
so select a model that supports structured output. `built_in_tools` accepts
provider definitions for Responses, Anthropic and Gemini. `body` and `headers`
are explicit escape hatches and override constructor values. Streaming must stay
enabled. Applications must not accept these overrides from an untrusted browser.

## Model catalog

The default `catalog` feature embeds the [AIModels](https://github.com/mitkury/aimodels)
catalog through the `aimodels` crate and re-exports it as `aiwrapper::models()`
and `aiwrapper::aimodels`. It needs no network access.

```rust
use aiwrapper::{aimodels::Capability, models};

let model = models().id("gpt-5.1").unwrap();
assert_eq!(model.id_for("openrouter"), Some("openai/gpt-5.1"));

let vision_json = models()
    .from_creator("google")
    .can(&[Capability::Chat, Capability::ImgIn, Capability::JsonOut]);
for model in &vision_json {
    println!("{}: {:?} tokens", model.id(), model.context().and_then(|c| c.total));
}
```

Model IDs stay explicit. Requests look the configured model up by catalog ID or
alias, then by the provider's own ID (such as `openai/gpt-5.1` on OpenRouter),
and use the catalog only for models it knows:

- When `ChatOptions::max_tokens` is unset, Anthropic, Gemini, Ollama, Cohere and
  Chat Completions requests ask for the model's output limit. That is the full
  `maxOutput` when the catalog marks output as fixed; otherwise `maxOutput`
  capped by what fits beside the estimated input (four characters per token
  plus four tokens per message; instructions are not counted). When the catalog
  lists no output limit, requests set none and the provider's default applies;
  Anthropic, which requires one, gets 4096. OpenAI Responses requests set no
  output limit unless the caller does.
- OpenAI Responses requests to reasoning models include
  `"reasoning": {"effort": "medium", "summary": "auto"}`. Other models get none,
  because OpenAI rejects reasoning parameters for them. Replace it through
  `ChatOptions::body` or `ProviderConfig::body`, for example to drop the summary
  for accounts without summary access.

Unknown models keep the provider defaults: Anthropic requests 4096 output tokens
and other providers send no limit. Build with `default-features = false` to
leave the catalog out; requests then always use those defaults.

## Context compression

```rust,no_run
use aiwrapper::*;
use std::sync::Arc;
fn example(agent: &mut ChatAgent) -> Result<()> {
    let mut compression = Compression::new(80_000)?;
    compression.on_checkpoint = Some(Arc::new(|checkpoint| Box::pin(async move {
        // Replace this with the host's durable checkpoint transaction.
        let encoded = serde_json::to_vec(&checkpoint)?;
        let _ = encoded;
        Ok(())
    })));
    agent.compression = Some(compression);
    Ok(())
}
```

The budget is model **input**, not the entire context window. Reserve output
space separately. Token counts use UTF-8 bytes divided by three plus overhead
and an image allowance; they are estimates, not a tokenizer or a promise that a
provider will accept a request. Choose conservative budgets for the model.

Compression keeps `agent.conversation` intact and creates a smaller request
projection. It summarizes complete older message groups, preserves instructions
and the latest user message, never splits tool calls from their results, and
folds bounded transcript chunks into a summary with tools disabled. Image bytes
become explicit placeholders. An empty, oversized or insufficient summary fails
without advancing the checkpoint. No request is retried after streamed output
or a tool side effect.

Checkpoints contain the summary, cut position, before/after estimates and a
SHA-256 digest of the covered history. Restoring a checkpoint against edited or
unrelated history fails, as do empty summaries and cut positions inside a tool
group. Summary requests retain the caller's headers and retry policy while
disabling tools and structured output. A configured persistence callback must
succeed before the in-memory checkpoint advances. Without a callback checkpoints
remain in memory. Persist history and checkpoints together in the host; the crate
does not choose a storage format beyond its serializable values.

Compression adds model calls and is opt-in. Context-overflow errors do not
trigger hidden retries. Provider-owned live compression is separate: pass
Gemini `contextWindowCompression` and `sessionResumption` in live settings.

## Injecting networking

`Lang::new` uses a pooled `reqwest` client with rustls, a 15-second connect timeout,
a 180-second idle read timeout (long streams are not cut off) and redirects
disabled. `ReqwestTransport::with_client`
accepts an existing client with the host's timeout, proxy and TLS configuration.

To inject your own HTTP client, implement [`HttpTransport::send`](../src/transport.rs)
and pass the transport to `Lang::with_transport`. Here is the same boundary
using the built-in transport.

```rust,no_run
use aiwrapper::{Lang, ProviderConfig, ReqwestTransport, Result};
use std::sync::Arc;

fn client(config: ProviderConfig) -> Result<Lang> {
    let transport = Arc::new(ReqwestTransport::new()?);
    Lang::with_transport(config, transport)
}
```

A request contains the URL, headers and body bytes. All current requests are
POST. Response header names should be lowercase. Dropping the send future or
response stream must release/cancel its underlying I/O. The provider handles
SSE/NDJSON, including split UTF-8 and multiline SSE. Individual event buffers
are limited to 8 MiB. HTTP retries apply only to rejected 429/502/503/504 requests,
are bounded and cancellation-aware; transport errors and partial streams are
not retried. Set `max_retries` to zero for host-owned retry policy.

Live networking has the corresponding `LiveTransport::connect` boundary,
returning JSON sink/stream halves. The default uses `tokio-tungstenite` over
WebSockets. These two transport traits and `LanguageProvider` are the extension
points; there is no middleware framework, runtime registry or global transport.

## Frontends and the sandbox

The normal application path is:

```text
Browser or mobile frontend
    -> application's authenticated HTTP / SSE / WebSocket / WebRTC interface
    -> Rust application: credentials, tool services, storage, cancellation
    -> AIWrapper crate
    -> provider HTTPS or WebSocket connection
```

The host maps events into its existing API and cancels the token on disconnect.
Avoid unbounded event queues. HTTP callbacks are synchronous; keep them short or
forward into a bounded channel with an explicit slow-consumer policy. Live audio
arrives through a polled stream, so a host can apply backpressure directly.

The [development playground](../playground/README.md) uses a SvelteKit bridge
to run Rust examples. A Rust application imports the crate directly.
See [`sandbox.rs`](../examples/sandbox.rs) for Chat with `add` and
`get_time`, [`speech.rs`](../examples/speech.rs) for recordings and
[`cascade.rs`](../examples/cascade.rs) for persistent voice sessions.

## Live voice and speech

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

### GPT-Live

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

### Gemini Live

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

### Live tools and lifecycle

Live tool results contain JSON plus an optional `images: Vec<LiveImage>`.
Use base64 JPEG/PNG bytes. Gemini Bidi keeps images inside their function response;
OpenAI Realtime sends them as an adjacent user image item before continuing. Cancelled
results suppress both JSON and images. The text API’s `tool-content` envelope
is not a live result format. `LiveSession` leaves execution to the host: respond to `ToolCall` with
`send_tool_results`, while keeping the receiver polled. Results must match
pending call IDs and names; cancelled calls suppress both JSON and images.
Duplicate, unknown or mismatched results fail before writing the batch.

A silent tool (`ToolDefinition::silent`, or `Tool::silent()`) ends the model's
turn: its result is recorded without prompting a reply. Use it for a tool the
model calls when it should say nothing. Gemini Bidi declares it non-blocking and
schedules its result `SILENT`; OpenAI Realtime records the output without
`response.create`. A host that must never play sound after such a call should
still drop audio until the next turn, since the model decides when to call it.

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

Receiver polling is cancellation-safe: a consumed provider message continues
processing even when another task wins the caller's select. Dropping the receiver
cancels its connection and any pending processing.
Failed or abandoned writes also close the connection and discard the sink.
Sender clones then fail promptly; repeated cleanup does not poll a failed sink.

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
retry a failed setup. `ResponseEnded` ends one provider response; tools may still
be running before the conversational turn is complete.
Connection loss is reported even while a tool is pending. `pending_tool_count()`
includes unfinished work from retired generations. `is_stopped()` distinguishes
an executor/persistence failure, which cannot recover through replacement, from
a provider disconnect.

Resumption and expiry events let the host rotate connections without the library inventing a reconnect
policy. Export `sender.resumption().await` with the provider handle and supply
it as `LiveConfig.resumption` only when resuming that same handle. It carries
pending and cancelled calls; completed calls can reach the host’s durable
result cache again. Fresh connections reject unrelated results.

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
`ResponseEnded` marks one provider response, including responses that request
tools; it does not mean a whole tool conversation has finished. New completed
text input interrupts the current response and starts another after it ends.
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

## Compatibility and remaining work

| Area | Rust implementation |
| --- | --- |
| OpenAI Responses | Streaming, function tools, built-in tool passthrough, image output, reasoning replay, structured output |
| OpenAI-compatible services | Streaming chat, tools, image input, structured output where the provider accepts the schema |
| Groq, DeepSeek, Kimi, xAI, Mistral, OpenRouter | Named endpoint presets over Chat Completions |
| Anthropic | Streaming text/thinking/tools, signed-block replay, image input/tool output, native structured output with validation |
| Gemini | SSE inference, tools, signatures, inline images, native JSON Schema output |
| Ollama | Native NDJSON chat, tools, base64 image input, JSON Schema format |
| Cohere | Native v2 SSE, text and tool calls |
| Agent loop | Events, bounded iterations, handler validation, cancellation, preserved partial history |
| Text compression | Opt-in model-input projection and persistable checkpoints |
| Speech | Recorded OpenAI, Google Cloud and Gemini transcription, streaming Deepgram Flux, OpenAI/ElevenLabs/Deepgram Aura synthesis |
| Cascade | Rust STT → LLM → TTS through LiveSession/LiveAgent; browser at `/cascade` |
| Native live models | Gemini Live, OpenAI Realtime and GPT-Live. Media, text and turn controls vary by model. |
| Model catalog | Embedded AIModels catalog (default `catalog` feature): `models()`, default output limits, Responses reasoning gating |
| Image generation | Through OpenAI Responses |

See the [hosting proposal](dev/proposals/native-rust.md) for work under consideration.
Unsupported image tool results are rejected for Chat Completions and Ollama.
Gemini requires inline image bytes. Model-specific capabilities and API access
remain the provider's responsibility.

## Development

### Offline mock providers

`MockLang::new(replies)` consumes a fixed queue and fails when it is exhausted.
`MockLang::interactive()` instead echoes the current input and understands
`tool: <name> <JSON object>`. It requests only offered tools, leaves execution to
`ChatAgent`, and replies with the actual results, including errors. It does not
interpret commands inside tool output. Separate conversations can share it;
restoring saved history does not require restoring provider state.

```rust
use aiwrapper::*;
use std::sync::Arc;

#[tokio::main(flavor = "current_thread")]
async fn main() -> Result<()> {
    let mut agent = ChatAgent::new(Arc::new(MockLang::interactive()));
    agent.tools.push(Tool::new(
        "echo", "Echo inputs", serde_json::json!({"type":"object"}),
        |arguments, _| async move { Ok(arguments) },
    ));
    let input = Message::user(r#"tool: echo {"text":"hello"}"#);
    agent.run(vec![input], &ChatOptions::default(), &mut |_| {}).await?;
    assert!(agent.conversation.answer().contains("hello"));
    Ok(())
}
```

For compression, structured output, errors or a task that needs several tool
turns, use `MockLang::from_fn(|conversation, options| -> Result<Message> { ... })`.
The callback sees the actual projected context and request options; it can assert
what was retained and decide its next reply from tool results and summaries.
All mock modes stream text in Unicode-safe increments and honor cancellation.
Structured answers are checked against the requested schema. The synchronous
callback performs no I/O; capture a mutex or atomics for test recording.

The interactive mode deliberately rejects summary and structured-output requests.
Supply explicit fixtures with `from_fn` instead of treating an echo as a summary.
The [compression scenarios](../tests/mock_compression.rs) simulate a task
that completes numbered reads. Each large tool result forces bounded summaries;
the next read must follow the progress retained in the projected context. Tests
cover repeated compression, Unicode and escaped data, saved-history restart,
failed persistence, cancellation and failure halfway through summarization.
They verify compression mechanics and exact-once tool execution in those
scenarios; they do not evaluate a real model's summary quality.

Run just the mock scenarios with:

```sh
cargo test --locked -p aiwrapper --test mock --test mock_compression
```

For manual offline chat, run `AIWRAPPER_NATIVE_MOCK=1 npm --prefix playground run dev`
and send `tool: add {"a":2,"b":3}`. Leave
`AIWRAPPER_COMPRESSION_TOKENS` unset in this interactive mode; compression uses
the programmable fixtures above. No API key is needed for the native process.

### Checks

See the [test commands](dev/testing.md#commands) for deterministic Rust,
browser and process checks. [Live provider tests](dev/testing.md#rust-provider-tests)
require credentials and can incur charges.
