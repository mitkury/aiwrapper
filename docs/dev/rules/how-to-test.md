# Testing

Run the relevant [test commands](../testing.md) before committing.
Use deterministic checks in CI. Run billable live tests only when requested.

- Rust changes need formatting, Clippy and workspace tests. Check both
  feature configurations for catalog or dependency changes.
- Browser SDK changes need the client check and the playground build and tests.
- Host or transport changes need the Rust examples and loopback fixtures.
  Run the Cascade example tests separately for voice sessions.
- Follow the [catalog workflow](../aimodels.md) when changing model data.
- For documentation, verify links, commands and code samples.
