# AIWrapper

Build text and voice agents in Rust. Connect a browser with the
[JavaScript and TypeScript client](docs/client.md) for streaming transcripts,
microphone input, camera and screen sharing, playback and interruptions.

- [Embed the Rust crate](native/README.md) · [Provider coverage](docs/native.md#compatibility-and-remaining-work)
- [Connect the browser SDK](docs/client.md) · [Cascade voice sessions](docs/native-cascade.md)
- [Explore the simulator](docs/native-vision.md) · [Inspect requests and timing](docs/native-cascade.md#turn-timeline)

## Run the playground

Install Rust 1.88+ and Node.js 22.12+. Run these commands from the repository root.

```sh
git submodule update --init aimodels
npm ci
npm ci --prefix playground
npm run sandbox:native
```

Open the URL printed by Vite and choose **Simulator**. For a first run without
API keys, enable **Offline test** in **Session settings**, start the test and send
`tool: add {"a":2,"b":3}`. The Rust host runs the tool and plays a tone.
Select **Inspect request** to see the frames. Check **Session events** for the tool
result. Offline mode uses a mock model, so it cannot describe the room.

For a spoken conversation, follow the [provider setup](playground/README.md#configuration).
[Cascade](docs/native-cascade.md) lets you choose transcription, language and
speech models separately. **Live voice** connects to OpenAI Realtime or Gemini
Live. Both paths keep provider credentials on the server.

## npm

New browser integrations use `aiwrapper/client`. The client is available in
this checkout pending an npm release. See [setup and examples](docs/client.md).

The standalone JavaScript provider and agent APIs are in maintenance mode.
Existing imports still work. See the [JavaScript guides](docs/README.md#standalone-javascript-and-typescript).
New agent features go into Rust.

## Documentation and development

- [Documentation index](docs/README.md)
- [Build from source](docs/dev/build.md) and [run tests](tests/README.md)
- [Development rules](docs/dev/rules/README.md) and [agent setup](AGENTS.md)
- [MIT license](LICENSE)
