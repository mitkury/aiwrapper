# Browser client

`aiwrapper/client` connects a browser to a Rust voice session over streaming
HTTP. The host owns credentials, provider calls, history and tools. For
GPT-Live video the browser sends media over WebRTC and keeps the host
connection for session events. The client has no runtime dependencies.

Version 5 removes the standalone TypeScript providers and agents. Both
`aiwrapper` and `aiwrapper/client` export this SDK.

## Start a session

To try the SDK from source, run `npm ci` and `npm pack` in `client/` and install the
resulting tarball in your app. Start the [playground host](../README.md#run-the-playground)
or implement the [HTTP contract](#host-contract). The URL below assumes the host
and app share an origin. Call `connect` from a click to enable playback.

```ts
import { AgentClient } from "aiwrapper/client";

const agent = new AgentClient({ url: "/api/cascade" });
agent.on("transcript", ({ input, text }) => console.log(input ? "You" : "Agent", text));
agent.on("error", console.error);

await agent.connect({ offline: true, provider: "anthropic", model: "mock" });
await agent.sendText('tool: add {"a":2,"b":3}');
```

This uses the [playground host](../playground/README.md) and plays an offline
tone. For voice, supply [configured models](../docs/native-cascade.md#provider-setup),
set `offline: false, microphone: true` and call `await agent.enableMicrophone()`.
A host that supplies its own defaults can accept `agent.connect()`.

| Action | Method |
| --- | --- |
| Mute | `await agent.setMuted(true)`. Use `endAudio()` only for sessions that accept an explicit end of input |
| Stop a reply | `await agent.interrupt()`. Gemini Live 1 stops local playback only. Continuous sessions manage overlap themselves |
| Send a webcam or canvas | `await agent.enableCamera()` or `await agent.enableCamera({ source: canvas, fps: 1 })` |
| Share a display | Call `await agent.shareScreen()` directly from a click |
| Stop sending images | `agent.stopCamera()` |
| End the session | `await agent.close()`. Create a new client to reconnect |

One visual source is active at a time. For sessions that send images, capture defaults to one JPEG per second.
Gemini Live caps automatic and manual capture together at one frame per second.
The long edge is limited to 640 px for cameras, 960 px for Gemini Live canvases
and 1280 px for screen sharing. Smaller sources keep their original size.
Use HTTPS or localhost. Pass an existing `MediaStream` to `enableMicrophone(stream)`
or `enableCamera({ source: stream })` to reuse WebRTC tracks. The client clones
tracks. Your app owns the original tracks. The SDK negotiates its own
WebRTC connection for [GPT-Live video](#gpt-live-video).

`connect` resolves when the host is ready. Await calls to catch startup,
permission and command errors. A failed input POST or background stream emits `error`
and closes the session. `on` returns an unsubscribe function. Use `transcript` for partial
and final text (`final_result`). The `responding` event tracks reply generation
through synthesis in Cascade or through the provider response in live mode.
Use `playing` for playback status, `playback` for rendered audio timing and
`event` for raw packets. Raw packets may contain sensitive session data.

`frame` reports the ID after upload to the host. For streaming JPEGs, `frameForwarded`
provides `{ id, capturedAtMs, data }` after the host writes to the provider socket.
`data` is the original base64 JPEG. The model may still skip a frame.

## GPT-Live video

Create a new client for this example and supply a canvas that your app renders.
With the playground host, connect and attach both media sources.

```ts
import { AgentClient } from "aiwrapper/client";

const canvas = document.querySelector("canvas");
if (!canvas) throw new Error("Mount a canvas before starting video.");

const agent = new AgentClient({ url: "/api/cascade" });
agent.on("error", console.error);
await agent.connect({
  live: true, provider: "openai", model: "gpt-live-1.2",
  microphone: true, webRTC: true
});
await agent.enableMicrophone();
await agent.enableCamera({ source: canvas });
```

Keep drawing the canvas.
WebRTC carries media directly. The SDK receives captions through the host.
JPEG receipts and PCM playback cursors are unavailable. Mute with `setMuted`
and end with `await agent.close()`. Omit `webRTC` for speech alone.

## Host contract

- POST the session settings to the base URL. Return `X-Session-Id` and stream
  newline-delimited JSON. Forward the Rust `connected` state with its input sample rate, or `null` for typed input.
- For WebRTC, pass the posted `sdp` offer to Rust’s `connect_webrtc` and return
  the answer as `connected` state field `sdp`, with `inputSampleRate: null`,
  `continuousAudio: true`, `textInput: false` and `frameReceipts: false`.
- Set `finalizeOnClose` in `connected` from `sender.requires_finalization()`.
  For GPT-Live audio and video, handle `{"type":"close"}` by awaiting
  `LiveAgent::close`. Send `{"type":"finalized"}` on success or an `error`
  packet on failure, then end the stream. The client waits up to 3.5 seconds
  for confirmation and releases media even if `close()` rejects.
- POST one command or an ordered batch to `<url>/<id>`. Playback cursors precede
  the stop acknowledgement so Rust can correct interrupted history.
- For duplex, send `continuousAudio: true` and `textInput: false` in `connected`.
  Use `setMuted(true)` to keep PCM flowing during mute.
- Set `frameReceipts: true` in `connected` only for hosts that accept independent
  streaming image POSTs and relay Rust's `frame-forwarded` events. The client
  waits for the matching ID before uploading another image. Omit this flag to
  keep all commands ordered, including Cascade and OpenAI image turns.
- DELETE `<url>/<id>` to stop. Release the session on stream cancellation too.

See the [HTTP adapter](../playground/src/lib/server/native-cascade.ts) and
[Rust example](../examples/cascade.rs). Authenticate sessions and restrict
provider settings, tool access and debugging data before hosting remotely.
