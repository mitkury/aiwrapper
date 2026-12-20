# AIWrapper for Rust

Embed streaming language providers, tool execution and voice sessions in a Rust
application. The host supplies credentials, storage and media transport.

## Generate text

Add these dependencies to `Cargo.toml`. The crate requires Rust 1.88 or later.

```toml
[dependencies]
aiwrapper = "0.2"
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

## Next steps

- [API reference for 0.2.1](https://docs.rs/aiwrapper/0.2.1/aiwrapper/)
- [Rust guide on main](https://github.com/mitkury/aiwrapper/blob/main/docs/native.md) for tools, compression, networking and offline tests
- [Cascade and the voice playground](https://github.com/mitkury/aiwrapper/blob/main/docs/native-cascade.md) for the source checkout

The crate and [npm package](https://www.npmjs.com/package/aiwrapper) release
independently. Guides on `main` can include APIs added after the tagged release.
