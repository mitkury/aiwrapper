# Build from source

Run commands from the repository root. For a contributor checkout, use
`git submodule update --init aimodels docs/airul` to fetch the recorded
[catalog](aimodels.md) and [shared guidance](../airul/README.md).
Only the catalog is required by Cargo.

## Rust

Use Rust 1.88 or later. The workspace includes the pinned `aimodels/rust`
crate even when you disable the catalog feature.

```sh
git submodule update --init aimodels
cargo build --locked -p aiwrapper
cargo test --locked -p aiwrapper
```

Run `npm run native:build` to build the Chat, Voice and Cascade examples.
The [playground startup command](../../README.md#run-the-playground) also
builds them. Rust applications can [embed the crate](../native.md) directly.

## JavaScript and TypeScript

Use Node.js 22.12+ or 20.19+ on the 20.x line for development. The published
ESM package supports Node.js 20+ and modern browsers.

```sh
npm ci
npm run build
```

The build replaces `dist/`, compiles TypeScript and copies the generated catalog
from `src/aimodels/`. It works without the submodule checkout. Keep explicit
`.js` extensions on relative imports. Shared browser code must guard Node
globals and avoid Node-only imports.

`npm test` runs Vitest directly against `src/`. Use `npm test -- tests/client` for
the browser SDK. `npm run check` builds once, runs unit tests and installs the packed tarball into
a temporary consumer to check runtime imports and TypeScript declarations.
That step needs npm registry access. The package ships `dist/`, `LICENSE`
and npm's standard package files.

## Browser playground

Run `npm ci --prefix playground` after the root install. Use
`npm run check:playground` for Svelte diagnostics, unit tests and a production
build. See [testing](../../tests/README.md) for native host checks and
credential-backed suites.
