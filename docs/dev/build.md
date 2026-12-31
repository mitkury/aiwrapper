# Build from source

Run commands from the repository root. Contributors can also initialize the
[shared guidance](../airul/README.md) with `git submodule update --init docs/airul`.

## Rust

Use Rust 1.88 or later. The workspace includes the pinned [AIModels](aimodels.md)
crate even when the catalog feature is disabled.

```sh
git submodule update --init aimodels
cargo build --locked
cargo test --locked
cargo build --locked --examples
```

Embed the [crate](../native.md) directly or run the [playground](../../README.md#run-the-playground).

## Browser SDK

Use Node.js 22.12+ for the JavaScript tooling. The SDK builds independently
of Cargo, the playground and the catalog.

```sh
npm --prefix client ci
npm --prefix client run check
```

The check compiles `client/src/` to ESM and declarations, tests the source
and installs the tarball in a temporary app offline.

## Playground

Run `npm --prefix playground ci`. The playground imports the SDK source
and has its own lockfile. See [test commands](testing.md) for CI checks.

## Computer use examples

The [browser and device demos](../../examples/computer/README.md) run from
source. Their Node dependencies, guest setup and device drivers stay outside
the Rust and npm packages. The rule-based browser demo requires only Chrome
and Node. To let a model drive the browser, build the Rust host with
`cargo build --locked --example computer`.

## Check package contents

Run `cargo package --list --locked -p aiwrapper` to inspect the Rust crate.
It includes the library, integration tests and the Chat, speech and voice
example hosts. Keep the `include` list in `Cargo.toml` in sync with their
source files and fixtures. See [tests](testing.md#commands) for archive
verification.
