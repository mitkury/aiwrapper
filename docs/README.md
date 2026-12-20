# AIWrapper documentation

Start with the [quick start](../README.md) or [run the playground](../playground/README.md).
These guides describe this checkout. The npm package and Rust crate release independently.

## Rust and browser SDK

- [Rust setup](../native/README.md) · [Inference and tools](native.md#inference-and-tools) · [Provider coverage](native.md#compatibility-and-remaining-work)
- [Browser client](client.md) · [Rust Cascade](native-cascade.md#runtime-boundaries) · [Live voice](native.md#live-voice-and-speech)
- [Speech clients](native.md#speech-clients) · [Context compression](native.md#context-compression) · [Networking](native.md#injecting-networking) · [Usage](usage.md)

## Standalone JavaScript and TypeScript

These direct provider APIs are in maintenance mode. The [browser SDK](client.md)
is the supported path for new applications using a Rust backend.

- [Language providers](language-provider.md) · [Agents and tools](agent.md) · [Usage](usage.md)
- [Speech and PCM](speech.md) · [LiveLang](live-sessions.md) · [RealtimeAgent](realtime-agent.md)

## Test a voice agent

- [Configure the playground](../playground/README.md#configuration) for offline, typed or spoken sessions.
- [Walk through five simulated spaces](native-vision.md) and check which frames reached each request.
- [Tune interruptions](native-cascade.md#adaptive-interruptions), [listening cues](native-cascade.md#agent-listening-cues) and [language switching](native-cascade.md#switching-languages).
- [Inspect timing and provider JSON](native-cascade.md#turn-timeline) or [check the playback cutoff](native-cascade.md#playback-and-interruptions).

## Develop and maintain

- [Build](dev/build.md) · [Tests and live checks](../tests/README.md) · [Publishing](dev/rules/how-to-publish.md)
- [AIModels catalog](dev/aimodels.md) · [Dependency updates](dev/dependency-updates.md)
- [Development rules](dev/rules/README.md) · [Agent actions](dev/actions-for-agents/README.md) · [Shared guidance](airul/README.md)

## Proposals

These are design notes and experiments. Use the guides above for supported APIs.

- [Rust hosting and thin clients](dev/proposals/native-rust.md)
- [Cascade follow-up work](dev/proposals/rust-cascade-agent.md)
- [Visual context experiments](dev/proposals/visual-context.md)
- [Self-hosted voice pilot](dev/proposals/self-hosted-voice.md)
- [Pluggable interruption detection](dev/proposals/interruption-detection.md)
- [Speaker verification and extraction](dev/proposals/speaker-verification-and-extraction.md)
