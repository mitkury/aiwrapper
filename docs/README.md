# AIWrapper documentation

Start with the [quick start](../README.md) or [run the playground](../playground/README.md).
These guides describe this checkout. The npm package and Rust crate release independently.

## Choose a runtime

| Task | Rust | JavaScript and TypeScript |
| --- | --- | --- |
| Generate text and call tools | [Crate setup](../native/README.md) · [Inference and tools](native.md#inference-and-tools) | [Language providers](language-provider.md) · [Agents and tools](agent.md) |
| Transcribe or synthesize speech | [Speech clients](native.md#speech-clients) | [Speech and PCM](speech.md) |
| Connect to a speech-to-speech model | [Live sessions and agents](native.md#live-voice-and-speech) | [LiveLang](live-sessions.md) |
| Combine separate transcription, language and speech models | [Cascade](native-cascade.md#runtime-boundaries) | [RealtimeAgent](realtime-agent.md) |
| Track provider usage | [Usage callbacks](usage.md) | [Usage callbacks](usage.md) |

For Rust deployments, see [provider coverage](native.md#compatibility-and-remaining-work),
[context compression](native.md#context-compression) and [custom networking](native.md#injecting-networking).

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
