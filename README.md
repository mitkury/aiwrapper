# AIWrapper

Build text and voice agents in Rust. Connect a browser with the
[JavaScript and TypeScript client](client/README.md) for streaming transcripts,
microphone input, camera and screen sharing, playback and interruptions.

- [Embed the Rust crate](#generate-text) · [Provider coverage](docs/native.md#compatibility-and-remaining-work)
- [Connect the browser SDK](client/README.md) · [Cascade voice sessions](docs/native-cascade.md)
- [Explore the simulator](docs/native-vision.md) · [Inspect requests and timing](docs/native-cascade.md#turn-timeline)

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

The application selects the model. The default `catalog` feature embeds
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
[Cascade](docs/native-cascade.md) lets you choose transcription, language and
speech models separately. The [simulator](docs/native-vision.md) also streams
rooms to **GPT-Live 1.2**, **Gemini Live 1** or **Gemini Live Duplex 1**. Choose **Live voice** for OpenAI Realtime
or a voice-only Gemini session. Provider credentials stay on the server.

## From TypeScript to Rust

AIWrapper started as a TypeScript library. Its author moved the runtime to Rust
because his projects now compile Rust to WebAssembly or run it as native binaries.

The next major npm release contains only the [browser SDK](client/README.md). If you
use the old provider or agent APIs, pin your existing npm version until you
move those calls to Rust.

## Documentation and development

- [Documentation index](docs/README.md)
- [Build from source](docs/dev/build.md) and [run tests](docs/dev/testing.md)
- [Development rules](docs/dev/rules/README.md) and [agent setup](AGENTS.md)
- [MIT license](LICENSE)
