# AIModels catalog

The [AIModels](https://github.com/mitkury/aimodels) submodule pins the catalog.
Cargo uses `aimodels/rust`. The playground model picker uses a generated copy
of the catalog in `playground/catalog/`. The browser SDK ships neither.

## Update

```sh
git submodule update --init aimodels
node scripts/update-aimodels.mjs
node scripts/build-aimodels.mjs
cargo test --test catalog
npm --prefix playground ci
npm --prefix playground run check
npm --prefix playground run build
```

The updater accepts an optional stable tag or full commit on upstream `main`.
The build installs locked catalog dependencies, runs upstream checks and
replaces the generated copy. Commit the pin, generated files and any Cargo
lockfile change together. See [automation](dependency-updates.md#catalog-automation).

Read `aimodels/AGENTS.md` before editing upstream data or code. Push upstream
changes before committing the pin. For crates.io, publish the corresponding
AIModels release and update the minimum version in the root `Cargo.toml`.
