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
and runs up to eight model rounds by default.

Each agent accepts an exclusive mutable borrow. Share an `Arc<Lang>` across
agents to reuse the HTTP client; keep one agent per active conversation.
`run` appends input. Replace `agent.conversation` explicitly to restore history.

Handlers receive a call ID, name and cancellation token. Arguments are validated
before invocation. Tool errors become structured results. Completed results
remain in history if another tool is cancelled. The library does not drop a
running tool future on cancellation because it may have performed a side effect;
handlers must cooperate. Calls not started before cancellation get an explicit
cancelled result, so the history can resume. Calls left unresolved in history
from elsewhere require explicit results before resumption. AIWrapper never
silently replays a tool or invents its outcome.

Use `agent.refresh_tools` for tools that change between rounds. The callback
runs before compression and inference. Cancellation can stop discovery. A
failed refresh leaves the previous tools intact.

Use `agent.on_message` to persist a completed assistant message before tools
run. After each tool finishes, upsert the accumulated results at the supplied
message index. A write failure stops further execution. Each synchronous
`Streaming` event contains the latest message at that index. Replace the
previous snapshot when rendering it.

### Provider replay

Assistant messages may include original provider output in `meta` to preserve
signed reasoning and tool calls. Keep those messages intact when restoring a
conversation. Editing only `items` can leave stale text in the replay data.
User messages and tool results always use their own items. For interrupted
speech, [Cascade](native-cascade.md#playback-and-interruptions) updates the
visible text and replay data together.

### Request options

`ChatOptions.tools = Some(vec![])` disables tools for one run. `None` uses agent
registrations. `schema` accepts JSON Schema. Final JSON is parsed and validated.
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

For text, Cascade and WebSocket sessions, route model traffic through the host.

```text
Browser or mobile frontend
    -> application's authenticated HTTP / SSE / WebSocket / WebRTC interface
    -> Rust application: credentials, tool services, storage, cancellation
    -> AIWrapper crate
    -> provider HTTPS or WebSocket connection
```

[GPT-Live video](live.md#gpt-live) uses a different media path. The browser
connects its WebRTC tracks directly to the provider. Rust sets up the session
and handles transcripts, tools and usage on a separate connection.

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

Use [Cascade](native-cascade.md#runtime-boundaries) to combine your own
transcriber, language model and speech output. Use [native live sessions](live.md)
to connect to a conversational model directly. Both expose a `LiveSession`.
Read the [input profile](live.md#connect-and-drive-a-session) before starting
capture. Some models require continuous audio or a video track.

For one recording or a line of text, see [speech clients](live.md#speech-clients).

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
