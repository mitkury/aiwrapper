# AIWrapper playground

Use the browser to test chat, speech and voice agents against the Rust examples.
SvelteKit handles local HTTP routes and starts the Rust processes. The [browser SDK](../client/README.md)
handles transport and media on Cascade, Simulator and Live voice.

## Run locally

Install Rust 1.88+ and Node.js 22.12+ (the pinned Vite version also accepts
Node 20.19+ on the 20.x line). From the repository root, follow the
[playground setup](../README.md#run-the-playground). The dev command builds
the Rust examples before starting Vite. Keep this development server on loopback.

| Page | Route | What to try |
| --- | --- | --- |
| Chat | `/` | Stream a response, call a local tool and inspect messages |
| Voice | `/speech` | Transcribe a recording or synthesize text |
| Cascade | `/cascade` | Combine transcription, a language model and a voice |
| Simulator | `/simulator` | Compare Cascade, GPT-Live 1.2, Gemini Live 1 and Gemini Live Duplex 1 in five rooms |
| Live voice | `/speech-to-speech` | Use OpenAI Realtime, GPT-Live or Gemini Live directly |

### Without keys

In **Cascade** or **Simulator**, open **Session settings**, enable **Offline test**
and select **Start offline test**. Send `tool: add {"a":2,"b":3}`. Look for the
result in **Session events** and a short playback tone. A mock model handles
typed messages. Frame selection and tool execution run in Rust. Microphone
input and visual recognition require configured providers.

For **Chat**, set `AIWRAPPER_NATIVE_MOCK=1` in the root `.env` and restart
the playground. This flag affects Chat alone. Leave `AIWRAPPER_COMPRESSION_TOKENS`
unset when using the interactive mock.

## Configuration

Copy [`.env.example`](../.env.example) to `.env` at the repository root if
you have no local file. Add only the keys for the path you want. Restart the
dev server after editing the file and start a new session. Real requests can
incur provider charges.

| Path | Server settings |
| --- | --- |
| Chat | Selected language provider's key, a running Ollama server, or `OPENAI_COMPATIBLE_BASE_URL` and optional key |
| Voice | `OPENAI_API_KEY` for recording transcription or OpenAI output. For ElevenLabs output, supply `ELEVENLABS_API_KEY` and a voice ID |
| Cascade or Simulator with a microphone | `DEEPGRAM_API_KEY` for Flux and a language provider. Choose Aura to reuse the Deepgram key, or configure OpenAI or ElevenLabs output |
| Cascade or Simulator with typed input | Turn the mic off and disable **Offline test**. Configure language and speech output only |
| Live voice | `OPENAI_API_KEY` for OpenAI or `GOOGLE_API_KEY` for Gemini. Use Simulator for room video |

For example, set `ANTHROPIC_API_KEY` and `DEEPGRAM_API_KEY` and open
`/simulator?tts=deepgram`. Click **Start session**, allow microphone access,
and ask “What’s in front of me?” Select **Inspect request** to see which
views Rust attached to that turn. See [Cascade settings](../docs/native-cascade.md)
and [simulator controls](../docs/native-vision.md).

Chat uses the browser's selected model, then server defaults, then
[the built-in defaults](src/lib/provider-config.ts). Chat preferences persist
in the browser. Voice session instructions reset on reload. For Ollama,
`OLLAMA_BASE_URL` takes precedence over `OLLAMA_URL`.

## Playback and inspection

- Cascade and Simulator show [timing and request snapshots](../docs/native-cascade.md#turn-timeline). End a session to keep reviewing it. Starting a new session clears the review.
- [GPT-Live 1.2](../docs/live.md#gpt-live) uses WebRTC for video and audio at `/simulator?mode=gpt-live-1.2`. End the session to stop usage.
- WebSocket voice sends 24 kHz input to OpenAI and 16 kHz to Gemini. Both return 24 kHz PCM. OpenAI Realtime supports cancellation and truncation at the played cursor. For Gemini Live 1, **Stop playback** silences local audio. Duplex accepts overlapping speech and requires continuous microphone input. Muting sends silence and still counts toward usage.
- Session events can contain transcripts, tool data and images. Review downloads before sharing them. Check the named service and error details when a request fails.

## Development bridge

Chat and recorded speech use one Rust process per request. Cascade and Live
voice keep one process per session. The bridge relays requests and newline-delimited JSON over
stdin and stdout. During Chat, each update contains a message and its index.
Replace the message at that index or append it if the index is next. The
final record carries the full history and any error. A startup failure can
return just the error and completion flag.
After Rust source changes, restart the dev command to rebuild the examples.

A trusted host can override the executables with `AIWRAPPER_NATIVE_BINARY`,
`AIWRAPPER_SPEECH_BINARY` and `AIWRAPPER_CASCADE_BINARY`. Leave
`AIWRAPPER_LIVE_ENDPOINT` unset outside local protocol fixtures.
See [build instructions](../docs/dev/build.md) and [test commands](../docs/dev/testing.md#commands).
