# Usage callbacks

Share one `UsageHandler` across providers using `Arc`.

```rust,no_run
use aiwrapper::*;
use std::sync::Arc;

async fn example(openai_key: String, google_key: String) -> Result<()> {
    let record: UsageHandler = Arc::new(|event| {
        println!("{} {} {:?}", event.provider, event.model, event.usage);
    });
    let lang = Lang::new(
        ProviderConfig::new(Provider::Openai, "gpt-4.1-mini")
            .with_api_key(openai_key)
            .with_usage_handler(record.clone()),
    )?;
    lang.ask("Hello", &ChatOptions::default()).await?;
    let mut live = live::LiveConfig::new(live::LiveProvider::Google, "gemini-live-1", &google_key);
    live.on_usage = Some(record.clone());
    let speech = speech::Speech::new(google_key, Provider::Google.base_url())?
        .with_usage_handler(record);
    let _ = (live, speech);
    Ok(())
}
```

## Event contract

Serialized usage reports contain `id`, `provider`, `model`, `operation`,
optional `requestId`, `usage` and `rawUsage`. Rust field names use snake_case.
Operations are `chat`, `live`, `transcription` and `speech-synthesis`.
The model is the one reported by the provider when available, otherwise the
model selected for the request. Live input transcription names its separate
transcription model.

`usage` projects understood units into optional nonnegative fields:

- `inputTokens`, `outputTokens`, `totalTokens`;
- `cachedTokens`, `cacheWriteTokens`, `reasoningTokens`;
- `inputAudioTokens`, `outputAudioTokens`, `inputImageTokens`, `outputImageTokens`,
  `cachedAudioTokens`, `cachedImageTokens`;
- `audioSeconds`, `characters`, and provider-reported `costUsd`.

Missing fields mean **not reported**. Modality, cached and reasoning counts are
subsets of totals, not extra tokens to add to them. Anthropic input
totals include separately reported cache reads and writes. Cohere uses billed
units. `rawUsage` keeps the original usage fields, including unfamiliar fields,
so a consumer can audit or re-price a report. Rust exposes the normalized fields
in `Usage.counts`.

## Coverage and delivery

| API | Reports |
| --- | --- |
| Rust language providers | OpenAI Responses, compatible Chat Completions presets including OpenRouter, Anthropic, Google, Ollama, Cohere |
| Live voice | Gemini usage, OpenAI Realtime response and transcription usage, GPT-Live voice seconds and delegated Responses tokens |
| Transcription | OpenAI batch, Gemini and Google Cloud billed duration |
| Synthesis | ElevenLabs HTTP `character-cost` header when supplied |

A language HTTP operation emits once with the latest merged usage snapshot.
Partial snapshots are not summed. Reports received before a stream failure,
abort, malformed output or schema rejection are still emitted. Rust also emits
observed usage when the caller drops the in-flight operation. Agent tool rounds
and compression use the same provider boundary and need no metering wrapper.

Live usage is emitted as reports arrive, including cancelled/failed OpenAI
responses. Gemini Bidi reports each billed turn. Duplex reports cumulative usage on provider completion or cancellation when a terminal event is received. Closing the socket locally can skip that final report. Continue polling the live receiver in Rust.

GPT-Live `live-usage` provider events carry cumulative snapshots. Use the latest
value for display. The usage callback receives final `audioSeconds` once on
`session.closed` and a separate `responses` report for each delegated response
with usage. A `live-finalization-incomplete` event means the socket closed before
the final voice report arrived. `LiveAgent::close` returns an error if the
session ends without `session.closed` or the two-second wait expires.

No callback is emitted without a usage report. In particular, OpenAI PCM TTS,
ElevenLabs WebSocket TTS, and the current Deepgram/ElevenLabs realtime
transcription protocols do not provide a per-call usage report through these
adapters. Local audio lengths and input character counts are not invoices.
Provider-owned tool charges and discounts may require separate provider billing
records. Token totals alone do not establish the complete monetary charge.

## Persistence and costs

Callbacks run synchronously at the reporting boundary. They should enqueue work
quickly. Rust isolates callback panics from inference. The host must make failed
persistence visible, drain its queue at shutdown and decide its retry policy.

Persist `id` with a unique constraint when forwarding/replaying an event. The ID
is retained when an event is serialized. OpenAI live reports use their provider
response, item or session ID. Reports without a provider report ID receive a generated ID.
A fresh call is a new operation; this is not an exactly-once delivery guarantee
across provider reconnections or process crashes.

The callback does not calculate prices, charge credits, enforce quotas, attach
customer identity or contact a billing service. OpenRouter's `usage.cost` is
preserved as `costUsd`. Other providers generally need a dated external price
table. Preserve unknown prices as unknown rather than zero.

Provider references: [Anthropic stream usage](https://platform.claude.com/docs/en/build-with-claude/streaming),
[OpenRouter usage](https://openrouter.ai/docs/use-cases/usage-accounting),
[ElevenLabs response headers](https://elevenlabs.io/docs/api-reference/introduction#tracking-generation-costs).
