# AIWrapper documentation

Start with the [quick start](../README.md) or [run the playground](../playground/README.md).
These guides describe this checkout. The npm package and Rust crate release independently.

## Rust and browser SDK

- [Rust setup](../README.md#generate-text) · [Inference and tools](native.md#inference-and-tools) · [Provider coverage](native.md#compatibility-and-remaining-work)
- [Browser client](../client/README.md) · [Rust Cascade](native-cascade.md#runtime-boundaries) · [Live voice](native.md#live-voice-and-speech)
- [Speech clients](native.md#speech-clients) · [Context compression](native.md#context-compression) · [Networking](native.md#injecting-networking) · [Usage](usage.md)

## Computer use experiments

- [Try live computer use](../examples/computer/live/README.md) with moving targets, typed corrections and a repeatable voice test.
- [Run the postcard agent](../examples/computer/README.md) in a disposable browser with rules or a vision model.

## Test a voice agent

- [Configure the playground](../playground/README.md#configuration) for offline, typed or spoken sessions.
- [Walk through five simulated spaces](native-vision.md) and check which frames reached each request.
- [Tune interruptions](native-cascade.md#adaptive-interruptions), [listening cues](native-cascade.md#agent-listening-cues) and [language switching](native-cascade.md#switching-languages).
- [Inspect timing and provider JSON](native-cascade.md#turn-timeline) or [check the playback cutoff](native-cascade.md#playback-and-interruptions).

## Develop and maintain

- [Build](dev/build.md) · [Tests and live checks](dev/testing.md) · [Publishing](dev/rules/how-to-publish.md)
- [AIModels catalog](dev/aimodels.md) · [Dependency updates](dev/dependency-updates.md)
- [Development rules](dev/rules/README.md) · [AIRul actions](airul/README.md#actions) · [Shared rules](airul/README.md#rules)

## Proposals

These are design notes and experiments. Use the guides above for supported APIs.

- [Rust hosting and thin clients](dev/proposals/native-rust.md)
- [Cascade follow-up work](dev/proposals/rust-cascade-agent.md)
- [Computer use, Skydive and live control](dev/proposals/computer-use.md)
- [Visual context experiments](dev/proposals/visual-context.md)
- [Self-hosted voice pilot](dev/proposals/self-hosted-voice.md)
- [Pluggable interruption detection](dev/proposals/interruption-detection.md)
- [Speaker verification and extraction](dev/proposals/speaker-verification-and-extraction.md)
