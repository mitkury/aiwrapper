# AIWrapper

Build text and voice agents in Rust or JavaScript. Switch language providers
while keeping the same conversation and tool definitions within each runtime.

| I want to… | Start here |
| --- | --- |
| Embed an agent in a Rust application | [Rust quick start](native/README.md) · [Provider coverage](docs/native.md#compatibility-and-remaining-work) |
| Call a model from JavaScript or TypeScript | [npm quick start](#javascript-and-typescript) · [Agents and tools](docs/agent.md) |
| Test voice and vision in a browser | [Local playground](#run-the-playground) · [3D simulator](docs/native-vision.md) |
| See what a voice agent received and when it spoke | [Turn timeline and provider JSON](docs/native-cascade.md#turn-timeline) |

The Rust crate and npm package have separate releases and APIs. The playground
uses Rust for inference, speech and tools. Its browser client handles the
microphone, camera and playback.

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

## JavaScript and TypeScript

```sh
npm install aiwrapper
```

Set `OPENAI_API_KEY` in the environment and run this as a Node.js ES module.

```js
import { Lang } from "aiwrapper";

const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) throw new Error("Set OPENAI_API_KEY");

const lang = Lang.openai({ apiKey });
const conversation = await lang.ask("Explain closures in one sentence.");
console.log(conversation.answer);

conversation.addUserMessage("Show a JavaScript example.");
const followUp = await lang.chat(conversation);
console.log(followUp.answer);
```

The package supports Node.js 20+ and modern browsers. Browser requests depend
on provider CORS support. Keep long-lived keys on the server.

See [language providers](docs/language-provider.md) for streaming, images,
structured output and custom endpoints. Use [ChatAgent](docs/agent.md) to
run a tool loop or [LiveLang](docs/live-sessions.md) for speech-to-speech sessions.

## Documentation and development

- [Documentation index](docs/README.md)
- [Build from source](docs/dev/build.md) and [run tests](tests/README.md)
- [Development rules](docs/dev/rules/README.md) and [agent setup](AGENTS.md)
- [MIT license](LICENSE)
