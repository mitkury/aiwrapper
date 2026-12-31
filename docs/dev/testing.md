# Tests

Run commands from the repository root after [setup](build.md). All checks
below use local fixtures unless explicitly marked as live.

## Commands

| Command | Scope |
| --- | --- |
| `cargo fmt --all -- --check` | Formatting |
| `cargo clippy --locked --workspace --all-targets -- -D warnings` | Lints |
| `cargo test --locked --workspace` | Rust runtime, integrations and catalog |
| `cargo test --locked -p aiwrapper --no-default-features` | Runtime without catalog defaults |
| `cargo test --locked --example cascade` | Adaptive interruptions, listening cues and host errors |
| `npm --prefix client run check` | Browser SDK build, tests and clean tarball install |
| `npm --prefix playground run check` | Svelte diagnostics, Vitest and catalog update tests |
| `npm --prefix playground run build` | Production playground build |
| `cargo build --locked --examples` followed by `npm --prefix playground run test:hosts` | Chat tools, streaming, voice, playback and interruption history against loopback fixtures |
| `npm --prefix examples/computer test` | Local browser demo and device controller fixtures. See [computer use](#computer-use) below. |
| `cargo package --locked --workspace` | Build and verify the release archives without publishing |

## Optional Cascade proofs

The [proof workflow](../../.github/workflows/cascade-proofs.yml) runs Kani
0.68.0. After installing it and running `cargo kani setup`, run
`cargo kani -p aiwrapper --lib --output-format terse` to check the same
properties locally.

## Computer use

Install [the demo dependencies](../../examples/computer/README.md#run-without-a-model)
and Chrome, then run `cargo build --locked --examples`. CI runs the default
suite without a phone, VM or model. Tests that use a running model,
emulator or workspace are opt-in. See the
[Android](../../examples/computer/android/README.md) and
[workspace](../../examples/computer/workspace/README.md) guides before
enabling them.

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
