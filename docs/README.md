# AIWrapper documentation

Start with the [quick start](../README.md) or [run the playground](../playground/README.md).
These guides describe this checkout. The npm package and Rust crate release independently.

## Choose a component

| Task | Guide |
| --- | --- |
| Make a model call or run tools | [Rust setup](native.md#choose-a-dependency), [inference and tools](native.md#inference-and-tools), [provider coverage](native.md#compatibility-and-remaining-work) |
| Keep a long conversation | [Context compression](native.md#context-compression), [provider replay](native.md#provider-replay) |
| Connect a voice model | [Live sessions](live.md), [tool execution and lifecycle](live.md#live-tools-and-lifecycle) |
| Combine speech and language providers | [Cascade](native-cascade.md), [standalone speech clients](live.md#speech-clients) |
| Add browser media and controls | [Browser SDK](../client/README.md), [HTTP host contract](../client/README.md#host-contract) |
| Integrate a backend | [Networking](native.md#injecting-networking), [usage reports](usage.md), [component boundaries](dev/rules/how-to-architect.md) |

## Computer use experiments

These run from source and have separate dependencies. Start with the
[keyless browser demo](../examples/computer/README.md#run-without-a-model).

- [Use a Linux VM and Android together](../examples/computer/workspace/README.md) in one local assistant workspace.
- [Drive an Android emulator or USB phone](../examples/computer/android/README.md) with a local vision model and optional action review.
- [Try live computer use](../examples/computer/live/README.md) with moving targets, typed corrections and a repeatable voice test.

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

- [Rust playground host](dev/proposals/native-rust.md)
- [Cascade follow-up work](dev/proposals/rust-cascade-agent.md)
- [Computer use, Skydive and live control](dev/proposals/computer-use.md)
- [Visual context experiments](dev/proposals/visual-context.md)
- [Self-hosted voice pilot](dev/proposals/self-hosted-voice.md)
- [Pluggable interruption detection](dev/proposals/interruption-detection.md)
- [Speaker verification and extraction](dev/proposals/speaker-verification-and-extraction.md)
