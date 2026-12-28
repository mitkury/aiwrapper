# Tests

Run commands from the repository root after [setup](build.md). All checks
below use local fixtures unless explicitly marked as live.

## Commands

| Command | Scope |
| --- | --- |
| `cargo fmt --all -- --check` | Formatting |
| `cargo clippy --locked --workspace --all-targets -- -D warnings` | Lints |
| `cargo test --locked --workspace` | Rust runtime, integrations and catalog |
| `cargo test --locked --no-default-features` | Runtime without catalog defaults |
| `cargo test --locked --example cascade` | Adaptive interruptions, listening cues and host errors |
| `npm --prefix client run check` | Browser SDK build, tests and clean tarball install |
| `npm --prefix playground run check` | Svelte diagnostics, Vitest and catalog update tests |
| `npm --prefix playground run build` | Production playground build |
| `cargo build --locked --examples` followed by `npm --prefix playground run test:hosts` | Chat tools, streaming, voice, playback and interruption history against loopback fixtures |

## Rust provider tests

These make billable requests. Export `OPENAI_API_KEY` and `GOOGLE_API_KEY`
for live voice. The language suite also requires `ANTHROPIC_API_KEY`.
The OpenAI voice tests send text turns. Leave `OPENAI_SPEECH_TO_SPEECH_MODEL`
unset or choose a Realtime model. Use the [playground](../../playground/README.md)
to check GPT-Live with a microphone and video.

```sh
cargo test --locked --test provider_live -- --ignored
cargo test --locked --test live_provider -- --ignored
```
