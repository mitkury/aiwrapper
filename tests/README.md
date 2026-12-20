# Tests

For setup, see [Build from source](../docs/dev/build.md). Commands run from the repository root.

`npm test` builds the package and runs deterministic unit tests. Live provider
checks end in `.integration.test.ts` and are excluded from that default suite.

## Commands

| Command | Scope |
| --- | --- |
| `npm run test:unit` | Unit tests without rebuilding |
| `npm run test:integration` | Build, then live tests sequentially to reduce rate limits |
| `npm run test:all` | Unit and integration suites |
| `npm run test:lang`, `test:tools`, `test:agents`, `test:speech` | Build, then the named suite, including live tests |
| `npm run test:img-in`, `test:img-out` | Image input or output checks |
| `npm run check` | Build, unit tests, and a clean package-consumer check |
| `npm run check:playground` | Svelte diagnostics, Vitest unit tests and production build |
| `npm run native:check` | Rust formatting, Clippy and workspace tests. Run the Cascade example tests separately |
| `cargo test --locked -p aiwrapper --test mock --test mock_compression` | Offline replies, tools, streaming, compression and restart scenarios |
| `npm run native:test:sandbox` | Native example process, loopback HTTP and interactive mock tool loops |
| `cargo test --locked -p aiwrapper --example cascade` | Adaptive interruptions, listening cues and host errors |
| `npm run native:test:cascade` | Offline host, tools, PCM, playback acknowledgements and interruption history |
| `npm run native:test:media` | Rust processes against local speech and live protocol fixtures |

## Rust provider tests

These tests make billable requests. Export `OPENAI_API_KEY` and `GOOGLE_API_KEY`
for live voice. The language suite also requires `ANTHROPIC_API_KEY`.
Run only the suite you intend to exercise.

```sh
cargo test --locked -p aiwrapper --test provider_live -- --ignored
cargo test --locked -p aiwrapper --test live_provider -- --ignored
```

## JavaScript provider tests

Integration tests use real, potentially billable calls. Missing credentials
skip the corresponding tests; invalid or expired credentials cause failures.
Filter providers or run a specific file after building:

```sh
npm run build
PROVIDERS=openai npx vitest run tests/lang/basic-lang.integration.test.ts
PROVIDERS=openai,anthropic npm run test:tools
```

Use `MODEL=<model-id>@<provider> npm run test:model` to check a catalog entry;
the provider suffix is optional. See [AIModels](../docs/dev/aimodels.md) for
local catalog edits. Generated images under `tests/img-out` are ignored.

## Verify Cascade playback and reply scheduling with Kani

From the repository root with Rust installed through rustup and the `aimodels`
submodule initialized, run the first two commands once and the last after edits.

```sh
cargo install --locked kani-verifier --version 0.68.0
cargo kani setup
cargo kani -p aiwrapper --lib --output-format terse
```

For a finished segment, Kani checks every `u64` duration, valid previous cursor
and incoming report. A delayed report cannot rewind playback. A report past the
end must fail without changing the cursor. A second proof checks that pending
and streaming audio cannot count as fully played.

The reply proof checks every queued state and combination of tool and playback
completion. A reply can start only once, after both finish. A cancelled reply
stays cancelled, and repeated reports cannot extend the playback deadline.

These proofs check synchronous Rust transitions. They assume the host reports
playback accurately. Run `npm run native:check` and `npm run native:test:cascade`
for the async actor, interruption history and offline host. The Cascade proofs
workflow runs on pull requests that touch the verified code or its build inputs.
You can also run it manually.

## Speech checks

Unit tests inject WebSockets or bidirectional streams to check provider
protocols, PCM formats, events, abort, and close without credentials.
OpenAI TTS-to-STT integration uses `OPENAI_API_KEY`; ElevenLabs streaming uses
`ELEVENLABS_API_KEY` and `ELEVENLABS_VOICE_ID`. Select either with `PROVIDERS`.

Gemini Live checks require `GOOGLE_API_KEY` and default to `gemini-3.8-live`;
set `GEMINI_LIVE_MODEL` to override it:

```sh
PROVIDERS=google npx vitest run tests/speech/gemini-live.integration.test.ts
```

The voice check sends a fixed [speech fixture](speech/fixtures/README.md) in
20 ms packets twice on one connection, with explicit VAD settings and no text
trigger. Each turn must produce nonempty input and output transcripts, at least
100 ms of non-silent 24 kHz mono PCM, and a response-end event within 30 seconds.
Errors fail the test; diagnostics report transcript lengths and turn progress.
A separate check sends an image, context, and an application-owned tool result
and expects spoken output. Both close their connections.

To run only voice, append `-t 'transcribes streamed speech'`. These are protocol
checks without a model judge or exact-word assertions; they do not evaluate
answer quality, physical audio devices, or an application's media transport.

OpenAI Realtime has the same two-turn PCM check plus an image/context/manual-tool
check in `tests/speech/openai-live.integration.test.ts`, plus a Stop/truncation
check that verifies the provider acknowledgement and spoken output on the next turn. It uses `OPENAI_API_KEY`,
`PROVIDERS=openai`, and `OPENAI_REALTIME_MODEL` (default `gpt-realtime-2.1`). The
voice fixture is resampled to 24 kHz by the test, outside the provider adapter.

## Language-test helpers

[lang-gatherer.ts](utils/lang-gatherer.ts) selects configured providers and
supports `modelOverrides`, `providers`, and `overrideProviders`. `PROVIDERS`
has final authority; `overrideProviders` is intersected with it. Environment
variables such as `OPENAI_MODEL` set models unless overridden in code.

- `gatherLangs()` returns `LanguageProvider[]`.
- `gatherLangsWithNames()` returns `{ name, lang }[]`.
- `createLangTestRunner(callback, options?)` registers a suite per provider;
  the callback receives the provider and defines its tests.

See [a language test](lang/basic-lang.integration.test.ts) for usage. Supported
providers and defaults live in the helper rather than a second provider list.
