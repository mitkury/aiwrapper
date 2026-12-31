# AIWrapper

AIWrapper is a Rust library for building agents that read, speak, see and call
tools. Embed it in your application and bring your own model credentials, tool
handlers and storage. A [browser client](client/README.md) adds microphone and
camera capture, playback and transcripts.

| What you want to build | Start here |
| --- | --- |
| Make a model call or stream a reply | [`Lang` and provider support](docs/native.md#compatibility-and-remaining-work) |
| Run a conversation with tools | [`ChatAgent`](docs/native.md#inference-and-tools) |
| Transcribe a recording or speak a line | [Speech clients](docs/live.md#speech-clients) |
| Choose transcription, language and voice models separately | [Cascade](docs/native-cascade.md) |
| Use a single live model for conversation | [OpenAI and Gemini live sessions](docs/live.md) |

Both voice paths return a `LiveSession`. You can compare them in the
[playground](#run-the-playground) or connect your own frontend.

## Generate text

Add these dependencies to `Cargo.toml`. The crate requires Rust 1.88 or later.

```toml
[dependencies]
aiwrapper = "0.3"
tokio = { version = "1", features = ["macros", "rt-multi-thread"] }
```

Set `OPENAI_API_KEY` in the environment. Save this as `src/main.rs` and run
`cargo run` to print one model response.

```rust,no_run
use aiwrapper::{ChatOptions, Lang, Provider, ProviderConfig};

#[tokio::main]
async fn main() -> aiwrapper::Result<()> {
    let key = std::env::var("OPENAI_API_KEY").expect("Set OPENAI_API_KEY");
    let config = ProviderConfig::new(Provider::Openai, "gpt-4.1-mini").with_api_key(key);
    let lang = Lang::new(config)?;
    let result = lang.ask("What does a Rust borrow do?", &ChatOptions::default()).await?;
    println!("{}", result.answer());
    Ok(())
}
```

For a local test without credentials, use the [mock agent](docs/native.md#offline-mock-providers).
The default `catalog` feature embeds
[AIModels](https://github.com/mitkury/aimodels) for output limits and reasoning
options. Query it with `aiwrapper::models()`.

## Run the playground

Install Rust 1.88+ and Node.js 22.12+. Run these commands from the repository root.

```sh
git submodule update --init aimodels
npm --prefix playground ci
npm --prefix playground run dev
```

Open the URL printed by Vite and choose **Simulator**. For a first run without
API keys, enable **Offline test** in **Session settings**, start the test and send
`tool: add {"a":2,"b":3}`. The Rust host runs the tool and plays a tone.
Select **Inspect request** to see the frames. Check **Session events** for the tool
result. Offline mode uses a mock model, so it cannot describe the room.

For a spoken conversation, follow the [provider setup](playground/README.md#configuration).
The [simulator guide](docs/native-vision.md) explains how each mode uses video
and what you can verify in the timeline.

## Computer use experiments

The [computer examples](examples/computer/README.md) show how a host can provide
screenshots and input controls to an agent. Try a disposable browser tab,
[Android](examples/computer/android/README.md), or a [Linux VM and Android
together](examples/computer/workspace/README.md). These demos run from a checkout
and have their own setup. Device control stays in the example host.

## From TypeScript to Rust

AIWrapper started as a TypeScript library. Its author moved the runtime to Rust
because his projects now compile Rust to WebAssembly or run it as native binaries.

The npm package at version 5 contains only the [browser SDK](client/README.md). If you
use the old provider or agent APIs, pin your existing npm version until you
move those calls to Rust.

## Documentation and development

- [Documentation index](docs/README.md)
- [Build from source](docs/dev/build.md) and [run tests](docs/dev/testing.md)
- [Development rules](docs/dev/rules/README.md) and [agent setup](AGENTS.md)
- [MIT license](LICENSE)
