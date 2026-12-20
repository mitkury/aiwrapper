# Browser client

`aiwrapper/client` connects a browser to a Rust voice session over streaming
HTTP. The host owns credentials, provider calls, history and tools. The client
uses browser APIs only. Import the subpath to keep provider code out of the bundle.

## Start a session

Until the next npm release, run `npm pack` in this checkout and install the
resulting tarball in your app. Call `connect` from a click to enable playback.

```ts
import { AgentClient } from "aiwrapper/client";

const agent = new AgentClient({ url: "/api/cascade" });
agent.on("transcript", ({ input, text }) => console.log(input ? "You" : "Agent", text));
agent.on("error", console.error);

await agent.connect({
  offline: true, provider: "anthropic", model: "mock",
  sttModel: "flux-general-en", tts: "elevenlabs", ttsModel: "mock", voice: "mock"
});
await agent.sendText('tool: add {"a":2,"b":3}');
```

This uses the [playground host](../playground/README.md) and plays an offline
tone. For voice, supply [configured models](native-cascade.md#provider-setup),
set `offline: false, microphone: true` and call `await agent.enableMicrophone()`.
A host that supplies its own defaults can accept `agent.connect()`.

| Action | Method |
| --- | --- |
| Mute or finish speaking | `await agent.setMuted(true)` or `await agent.endAudio()` |
| Stop a reply | `await agent.interrupt()`. Gemini Live stops local playback only |
| Send a webcam or canvas | `await agent.enableCamera()` or `await agent.enableCamera({ source: canvas, fps: 1 })` |
| Share a display | Call `await agent.shareScreen()` directly from a click |
| Stop sending images | `agent.stopCamera()` |
| End the session | `await agent.close()`. Create a new client to reconnect |

One visual source is active at a time. Capture defaults to one JPEG per second.
Use HTTPS or localhost. Pass an existing `MediaStream` to `enableMicrophone(stream)`
or `enableCamera({ source: stream })` to reuse WebRTC tracks. The client clones
tracks. Your app owns the originals and WebRTC signaling.

`connect` resolves when the host is ready. Await calls to catch startup,
permission and command errors. Later stream failures emit `error` and close
the session. `on` returns an unsubscribe function. Use `transcript` for partial
and final text (`final_result`), `playback` for rendered audio and `event` for
raw packets. Raw packets may contain sensitive session data.

## Host contract

- POST the session settings to the base URL. Return `X-Session-Id` and stream
  newline-delimited JSON. Forward the Rust `connected` state with its input sample rate.
- POST one command or an ordered batch to `<url>/<id>`. Playback cursors precede
  the stop acknowledgement so Rust can correct interrupted history.
- DELETE `<url>/<id>` to stop. Release the session on stream cancellation too.

See the [HTTP adapter](../playground/src/lib/server/native-cascade.ts) and
[Rust example](../native/examples/cascade.rs). Authenticate sessions and restrict
provider settings, tool access and debugging data before hosting remotely.
