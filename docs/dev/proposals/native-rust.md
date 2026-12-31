# A Rust host for the playground

The [crate](../../native.md) already runs inside a Rust application. The
[playground](../../../playground/README.md#development-bridge) still needs
SvelteKit to validate browser requests and start Rust example processes.
The remaining work is to serve the same UI directly from Rust.

## Scope

1. Build a loopback example that imports the crate and serves static assets.
   Move server configuration and request validation into that host. Keep keys,
   allowed models, tool policy and diagnostic access on the server.
2. Support Chat and recorded speech over HTTP. Preserve indexed message
   updates, complete final history, PCM streaming and cancellation.
3. Implement the [browser session contract](../../../client/README.md#host-contract).
   Preserve bounded queues, playback reports, frame receipts, GPT-Live SDP
   exchange and final usage. Leave WebRTC media on the browser peer.
4. Run the existing [host tests](../testing.md#commands) and try all five
   pages against the built assets. Remove the subprocess bridge and SvelteKit
   API routes once the Rust host passes.

Keep Node for frontend builds and tests. Defer a separate hosting crate until
another application needs the same HTTP interface.
