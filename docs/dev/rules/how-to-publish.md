# Publishing

The crate and browser SDK release independently. Catalog updates publish neither.

## Rust crate

Run the [Rust checks](../testing.md), set the version in `Cargo.toml` and
commit the change. For 0.x use a patch for fixes and additions and a minor
for breaking changes. Check the [catalog dependency](../aimodels.md) first.

```sh
cargo publish -p aiwrapper --dry-run
cargo publish -p aiwrapper
```

Use credentials authorized for the crate. Tag the release `native-v<version>`.
A published crate version cannot be replaced.

## Browser SDK

Confirm [trusted publishing](https://docs.npmjs.com/trusted-publishers/) for
`mitkury/aiwrapper`, workflow `publish.yml`. The workflow uses OIDC.

Set the release version in `client/package.json` and its lockfile. Run
`npm --prefix client run check` and commit the verified changes. Push the
release commit and matching `v<version>` tag to trigger the npm workflow.
The first client-only release is a major version because it removes provider
exports.
