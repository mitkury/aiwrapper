# Rust backend and thin clients

[The browser SDK](../../../client/README.md) handles Cascade, Simulator and Live voice.
SvelteKit still validates requests and relays streams to Rust subprocesses.
Chat uses plain Rust message snapshots. Model selection reads
the generated catalog.

## Proposed shape

| Part | Responsibility |
| --- | --- |
| Rust crate | Providers, messages, tool execution, conversation state, cascade/live orchestration, cancellation and diagnostics. Embed directly in any Rust backend. |
| Rust host example | Serve the browser client over streaming HTTP. Own credentials, session lifetimes, request limits and application integration. Start with one runnable example; extract a reusable hosting crate only when needed. |
| Thin JavaScript client | Typed requests/events, connection lifecycle, streaming and cancellation. Optional browser helpers capture media, resample audio, play output and report what actually played. |
| Playground | UI, simulator, permissions, timeline and request inspection. Use the client as an ordinary consumer. |

The client owns no provider protocols, server tools, model history or provider
keys. Keep UI/simulator code out of it. Rust applications need neither this client
nor Node bindings or a WASM runtime.

Existing Rust backends supply their own authentication, tools and persistence.
The example host starts on loopback; remote hosting needs application authorization
and tool policy. Editable prompts and raw payloads remain explicit debug features.

## Small migration steps

1. **Move Chat and recorded speech to the client.** Keep plain messages and
   events. Get model configuration from the host.
2. **Replace the development bridge.** Build one Rust host example with streamed
   HTTP chat, speech and the existing browser session protocol. Import the crate
   directly instead of spawning a process per request. Preserve session IDs,
   request/frame inspection, playback acknowledgements and cancellation. Use a
   small versioned wire protocol. Vite can proxy to Rust during development; built
   static assets must work without a Node server.
3. **Switch the playground and remove old paths.** Delete SvelteKit API handlers,
   server configuration loaders, subprocess adapters and their launch plumbing
   after the Rust host passes the same flows. Node may remain an asset-build and
   test tool.

## Provider replay

Replaying the original provider response can override edits to persisted messages.
Detect or reconcile those edits before exposing general history editing.

## WebRTC and frontend integration

Keep the streaming HTTP contract when replacing the bridge. WebRTC can later adapt
the same PCM/frame session interface. Keep signaling and media routing outside
the core. A server crate, durable recovery and remote tool execution can wait.

## Done when

A separate Rust application can embed the crate without JavaScript. The built
playground runs all five supported pages against Rust with no Node backend or
imports from the retired runtime. Tests cover tools (including `keep_silent`),
provider failures, cancellation/reconnect, interrupted history, bounded media and
matching request/frame inspection. Keep deterministic protocol tests and optional
real-provider smoke tests separate. Delete replaced code as each step passes;
do not maintain parallel inference implementations.
