# Rust cascade playground

The first cascade runs Deepgram Flux transcription, a Rust `LanguageProvider`,
and Deepgram Aura, OpenAI or ElevenLabs HTTP streaming synthesis. Speech starts from bounded
text segments while the language model continues. `LiveAgent` is the only tool
executor. TypeScript handles browser media and the development process bridge.

## Run locally

From the repository root, with Node.js 20+ and Rust installed:

```sh
git submodule update --init aimodels
npm ci
npm ci --prefix playground
cp .env.example .env # only if .env does not already exist
npm run sandbox:native -- --host 127.0.0.1
```

Open `/cascade` at the URL printed by Vite. The launch command builds both native
example binaries. All playground AI operations use Rust. `/realtime` redirects
to this page; the duplicate TypeScript pipeline has been removed. Native
OpenAI/Gemini audio models are available at `/speech-to-speech`.

When the default language provider and Deepgram are configured, the page starts
with real speech and Microphone selected. The initial synthesis choice prefers
ElevenLabs, then OpenAI, then Deepgram Aura, according to configured keys.
Cascade and Simulator default to Eleven v4 Turbo (`eleven_v4_turbo`) for
ElevenLabs. Select `eleven_flash_v2_5` under **Speech output** to try Flash.
Capture begins only on **Start session**.
Otherwise it starts in **Offline test** mode. Start a session and send
`tool: add {"a":2,"b":3}` to exercise real local tool execution and PCM playback.
Offline output is a tone, not synthesized speech. No microphone transcription or
provider requests occur in offline mode.

For real speech, disable Offline test, choose providers, and enable Microphone
before connecting. With Microphone disabled, typed input needs only language
and synthesis providers; no transcription connection is opened. Keys stay in the root `.env` on the server:

| Component | Required configuration |
| --- | --- |
| Transcription | `DEEPGRAM_API_KEY`; select English or multilingual Flux |
| Language | The selected provider's key, such as `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `GOOGLE_API_KEY`, `GROQ_API_KEY`, or `OPENROUTER_API_KEY` |
| ElevenLabs output | `ELEVENLABS_API_KEY`; a voice ID in the page or `ELEVENLABS_VOICE_ID` |
| Deepgram Aura output | `DEEPGRAM_API_KEY`; the model ID selects the voice, e.g. `aura-2-thalia-en` |
| OpenAI output | `OPENAI_API_KEY`; model and voice in the page |

## Compare cloud voice in the simulator

| Experiment | Playground route | Server keys |
| --- | --- | --- |
| Talk to Gemini about the current room view | `/speech-to-speech?input=room` | `GOOGLE_API_KEY` |
| Talk to OpenAI Realtime, audio only in the current UI | `/speech-to-speech` | `OPENAI_API_KEY` |
| Talk to a selected vision model about recent room views | `/simulator` with Microphone enabled and Offline test disabled | `DEEPGRAM_API_KEY`, the selected language provider's key, and the output provider's key (Aura reuses the Deepgram key) |

For example, choose OpenRouter and enter `thinkingmachines/inkling-2-mini` to
use Inkling for room understanding. Select **Deepgram Aura** under **Speech output**
to use the same Deepgram key for Flux microphone input and spoken replies.
The link `/simulator?tts=deepgram` preselects Aura.
Keep the language model, frame selection and prompt fixed and switch only the
synthesis provider to compare voices. To compare a native live model with the
cascade, include interruption and visual recall tests because the routes handle
turns and images differently. [Room and camera behavior](native-vision.md)

The Rust simulator currently offers Deepgram Flux for streaming cascade
transcription. The JavaScript package also has OpenAI Realtime and ElevenLabs
realtime transcription adapters. Making either selectable in this playground
requires a Rust speech-input adapter and a session setting. [Speech interfaces](speech.md)

## Provider setup

Cascade and the Voice page both honor `OPENAI_BASE_URL` and `ELEVENLABS_BASE_URL`
for speech requests.

“Configured” means a value is present, not that the provider has validated it.
Provider authentication/model errors appear in the page. There is no automatic
provider fallback. Errors are also retained in the session event list after
disconnect; select `error` to inspect the message alongside preceding events.
HTTP failures can include provider status and response text; some connection
failures use summarized diagnostics.
Edit model IDs to test models available to your account.
Changing `.env` restarts the development server; reconnect afterward.

The default Cascade, Simulator and Live voice prompts ask for short, natural
spoken replies in plain text. They favor everyday words, contractions where
natural, and one thought per breath. Follow-up questions are optional.
They ask the agent to use the camera only for
questions or requests about the view. You can test this by switching rooms,
saying “I’m heading over there” and then asking “What’s in front of me?” Only the
question should prompt a description.

Edit **System instructions** in **Session settings** to replace the defaults.
Edits update page state
immediately, with no Save button, cookies or browser storage. They are used by
the next session; an active session keeps the instructions it started with.
Reloading the page restores defaults. An empty field sends empty instructions.
The Rust host and editor share defaults from `native/examples/voice-instructions.json`.

### Voice delivery

For Cascade and Simulator, the Rust host appends guidance to a nonempty prompt
when the speech provider and model ID match a supported entry. Expand
**Automatic voice instructions** below the editor to preview it. **Sent to model**
shows the combined instructions for a turn. Switching voices leaves edits intact.

- ElevenLabs `eleven_v4_turbo`, `eleven_v4`, `eleven_v3` and
  `eleven_v3_conversational` receive [inline audio tags](https://elevenlabs.io/docs/eleven-creative/playground/text-to-speech)
  such as `[laughs]`.
- OpenAI `gpt-4o-mini-tts` and its March and December 2025 snapshots receive
  [separate instructions](https://developers.openai.com/api/docs/guides/text-to-speech)
  for cues such as `[amused]`.
- Aura-2, Flash v2.5, unknown model IDs, offline sessions and native Live voice
  receive no additional guidance.

The model can choose one leading cue for the first speech segment. Inspect
`tts-input` in Session events to see the actual speech text and any separate
instructions. Recognized cues stay out of transcripts and playback cutoffs.
The separate listening cue experiment is unchanged.

**Stop reply** clears playback and cancels current inference, synthesis, and any reply
waiting for a playback acknowledgement or tool result. The next turn can still use
the earlier input and completed tool results.
The microphone button mutes or unmutes capture. Muting also asks Flux to finish the active turn.
**Finish speaking manually** in Session events requests a provider turn boundary. **End session** stops
capture, playback, and the native process. On the Cascade page, enable video to capture 640-pixel-wide JPEGs.
Choose 0.5, 1 or 2 fps and either the latest frame or recent history (2–12 frames
per request). The library defaults to latest-only. The playground defaults to
1 fps and up to 12 recent frames. Select a vision-capable language model.
See [camera context and the 3D simulator](native-vision.md) for selection, retention
and exact request-frame inspection.

The microphone meter shows captured input level, independently of transcription.
Its status distinguishes muted/unavailable input, paused or stalled capture, and
audio waiting to send. “Audio sent” means the development host accepted browser
audio; it is not proof that the transcription provider recognized speech.
Capture status changes are retained as `microphone-status` events. A disconnected
microphone ends the session with an explicit error.

The event list retains up to 300 events / 8 MiB after disconnect. Image bytes
are shortened in every event preview; individual previews are capped at 64 Ki
characters. Full retained requests remain available in the request inspector.
Select `request` to inspect the neutral conversation and tools passed to the
language provider,
`playback-cut` to inspect an interruption, `history` to see the corrected context, `tts-input` for each exact text segment
submitted to synthesis, or tool events to inspect results. `microphone-settings`
shows browser-reported echo cancellation and noise suppression settings. The
browser is asked to enable both at capture; effectiveness against speaker
playback still depends on the browser/device and is not measured by this event.
The event list does not show the provider's final wire payload or record microphone audio.

### Adaptive interruptions

Cascade and Simulator offer **Session settings → Interruptions** with English
Flux and the optional [Pipecat backchannel detector](https://huggingface.co/pipecat-ai/backchannel-detector).
When installed, Adaptive runs the model in the Rust playground process on
40 ms chunks of 16 kHz microphone audio and browser playback state. The same
microphone stream still goes to Deepgram. No additional API key is required.

During playback, the host checks for a short acknowledgment such as “yeah”.
It keeps speaking only when the final words and audio agree, or when Flux
returns an empty turn. A correction, high interruption score or 1.2 second
timeout releases the normal interrupt. **Session events** shows the decision
and peak scores. Acknowledgments marked **Agent continued** stay out of model
history. Typed messages and **Stop reply** bypass the detector. Choose
**Immediate** to compare. Multilingual Flux keeps immediate interruption.

To enable this experiment on another machine, set these absolute paths in the
root `.env` and restart the playground.

- `ORT_DYLIB_PATH` points to a trusted [ONNX Runtime 1.24.4](https://github.com/microsoft/onnxruntime/releases/tag/v1.24.4) CPU shared library for your platform.
- `AIWRAPPER_BACKCHANNEL_MODEL` points to the pinned [FP32 ONNX file](https://huggingface.co/pipecat-ai/backchannel-detector/resolve/4896f4774cdf1a9c5b581b0cd4a0c4000e8bb854/backchannel-fp32.onnx) (SHA-256 `3e5d47740e5f75211cc78c5df701be9afe7b76c4115144212a18598766909240`).

The playground also checks for `target/backchannel-fp32.onnx` and
`target/libonnxruntime.dylib` (Linux `libonnxruntime.so`, Windows
`onnxruntime.dll`). These local build files disappear on `cargo clean`.
Run `cargo test --locked -p aiwrapper --example cascade` for the policy tests.

### Agent listening cues

In **Session settings**, enable **Listening cues** for English Flux with the mic
on, or open `/simulator?listen=1`. The experiment is off by default. The editable
listener prompt is separate from the main agent's instructions. A cue is meant
to let the speaker continue. The normal reply still waits for the final transcript.

After two seconds and six words, the Rust host can ask the selected model
whether to acknowledge the speaker. It checks again after at least six more
words and four seconds since the last check. A synthesized cue delays the next
check by five seconds. A timeout or provider error delays it by twelve.
Each check can incur model and synthesis charges. It includes up to 600 of the
most recent transcript characters and the previous suggested cue when available.
It omits conversation history, tools and images.

The model can choose silence or a short acknowledgment such as “Mm-hmm”,
“Okay” or “Got it”. The host abandons unfinished work after four seconds or
when the turn ends. The browser waits up to two seconds for a dip in microphone
volume. Cues play more quietly than replies and stay out of conversation
history and the reply playback cursor.

**Turn timeline** shows each played cue alongside its input. In **Session
events**, select **Listener · checking** to see the prompt and partial transcript.
**Silent** means the model chose silence. **Filtered** means the text or audio
fell outside the allowed cues. **Missed pause** means the browser found no
suitable gap before the cue expired.

### Switching languages

Choose **Deepgram Flux · Multilingual** to switch between languages such as
English and Russian during one session. The default Cascade prompt follows
the latest clear statement or question. Names and short ambiguous phrases
should keep the current language. The voice stays fixed, so choose a speech
model that supports both languages. For example, use
`/simulator?stt=flux-general-multi&tts=elevenlabs` with Eleven v4 Turbo.
Multilingual mode uses immediate interruptions and disables English listening cues.

### Choosing silence

The Rust playground host exposes `keep_silent` in Cascade, Simulator, and Live
voice. Default instructions ask the model to call it alone, without spoken text,
when the current input needs no reply (such as a filler, background remark, or a
request to wait). It uses the existing silent-tool behavior: record the result
without starting a follow-up response, and keep listening. The call and result
remain visible in session events and request history. The model decides when to
use it; silence does not undo audio already generated before the tool call.

### Turn timeline

On Cascade and Simulator, expand **Turn timeline** under **Configure & inspect**.
Select a turn (or follow the latest) to see activities on one shared time axis:
user input, waiting for the first AI text, AI text generation, voice generation,
and the entire voice playback span. Vertically aligned bars happened concurrently.
For example, a one-second AI response can overlap with a five-second spoken reply.
Bars grow while active, then freeze at completion or interruption. A dashed marker
shows interruption, session end, or error; already completed activities keep their
original end times. Select a lane for its start/end times and explanation.

Voice generation spans the first speech request through completion of all phrases,
including waits between phrases. Voice playback runs from first playback through
the last played audio, including streaming gaps. No playback bar is shown if no
audio started. These are activity spans, not measurements of provider CPU time.
The chart updates only while its Timing view is open and the selected activity is
unfinished. **First-audio latency breakdown** retains the detailed stage waits.
The main wait metric runs from the final transcript to first playback, or
from Send to first playback for typed input. Input duration includes the user's
speech and provider turn detection; it is not an isolated transcription benchmark.
Tool continuations appear as additional model requests within the same turn.

Switch to **Sent to model** to inspect the selected request's system instructions,
full conversation in message order, exact image attachments, tool calls/results,
available tool definitions, and output token limit. **Inspect request** beneath a
user message opens this view directly. Images appear in their original message,
with capture times for selected camera frames; click to enlarge. Snapshots preserve
the input at request time, including interruption-adjusted history. Later edits to
the prompt or conversation do not rewrite earlier requests. This is the neutral
input passed to the Rust language provider, not the provider-specific HTTP body.
The expandable request structure omits image bytes to keep JSON readable; image
previews use those exact retained bytes.

**Provider JSON** shows the body captured by `ChatOptions.on_request` immediately
before each HTTP transport attempt, after provider mapping and body overrides.
The capture excludes headers and credentials. A captured attempt does not prove
provider acceptance. Offline mocks have no provider HTTP body. The UI shows the
latest attempt for a request; Cascade currently disables retries.

Image byte strings are shortened by default, preserving the JSON keys and all
text. Enable **Include image bytes in preview** or **Download full JSON** for the
complete body. This is also where to inspect timestamp placement: the runtime
inserts a text item such as `Camera frame 7 at 12.345s (capture clock,
session-relative).` immediately before each image. The user’s words follow the
camera frames in the same message. Adapters map these ordered
text/image items to the provider's content format. Camera selection metadata stays
in the neutral diagnostic payload, not the model's image caption.

**Event times** includes model/synthesis completion, playback drain and interruption
on the session clock. Provider milestones are measured when the browser receives
them, so they include transport. Playback start uses the browser audio render clock,
not PCM receipt; hardware output latency is not measured. Full streaming stages
overlap, and playback span can include gaps between audio chunks.

The embedded visual strip shows exact selected request images in capture order,
with frame IDs and capture timestamps. It has its own time labels so minutes of
visual history do not flatten response latency. Strip spacing is not a time scale.
Click to enlarge a frame. Evicted image previews are identified explicitly.

The viewer retains at most 80 turns with 12 model requests each, holds only timing
metadata and short transcript excerpts. Request snapshots share one 8-request /
16 MiB store for conversation text, tools, images, and provider bodies, counted
using a conservative serialized UTF-16 size. Eviction of a snapshot also evicts
its frame previews. Only the selected request's thumbnails render while the
timeline is open, with lazy image decoding. It keeps no PCM or separate image history. Ending
a session retains the timeline; starting another clears it. Native Live voice uses
a different provider protocol and does not expose this Cascade stage breakdown.

## Runtime boundaries

`live::CascadeConfig::new(language, speech)` returns the usual `LiveSession` via
`connect()`. Supply an optional `speech_stream::TranscriptionSession`, initial
conversation, tools and parent cancellation token. Keep polling the receiver.
`SpeechInput` accepts PCM and provider turn-end requests; `SpeechOutput` streams
PCM for one text segment. Hosts can inject deterministic providers through these
contracts. `DeepgramFlux` supplies the initial persistent STT adapter;
`HttpSpeechOutput` wraps the existing speech clients. `MockSpeechOutput` emits a
tone for offline tests. Transcription turns use increasing numeric IDs. After a
final transcript, Cascade ignores later events for that turn, including delayed
speech starts.

For a request inspector, set `config.capture_requests = true` before calling
`connect()`. The playground host enables this option. It emits the normalized
model input (`request`), provider JSON (`provider-request`), conversation
snapshots (`history`), and speech synthesis text (`tts-input`). These may
contain tool results and camera images. Embedded sessions default to capture off
and still deliver audio, transcripts, tool calls, and playback acknowledgements.

Cascade starts speech at a sentence boundary or when the language model
finishes. A pause in streamed text alone never triggers synthesis. For longer
sentences, a comma, semicolon or colon after at least 40 characters can start
speech once four words of the next phrase have begun. At 160 characters,
Cascade can also split at a word boundary, keeping four words for the next
segment. Each segment uses a separate HTTP request. Inspect `tts-input` in
**Session events** to see exactly where a reply split.

Wrap the session in `LiveAgent` for tools. When interrupted during a tool, its
actual result must resolve before a queued user turn starts. The cascade does
not invent a result or rerun the handler. Silent tools suppress a follow-up when
all calls in that round are silent. A spoken tool preamble must finish playback
before the follow-up model round; missing acknowledgement fails after 30 seconds.
Call IDs must be unique across the session and its restored conversation. A repeated ID stops the session before the host can dispatch the tool again.

A replacement cascade starts a fresh session. If a tool was already running,
its handler can still return the outcome of a completed action. The host can
restore that outcome as silent context before the next user turn. To retry an
unanswered turn, restore the preceding conversation and submit the unanswered
input once. The host owns the decision to retry.

`ResponseEnded` marks the end of model generation. Speech can still be arriving.
Wait for `synthesis-complete` and the playback queue to drain before marking the
agent as finished speaking. If a tool silences the current reply, clear queued
audio and suppress later audio for that reply until synthesis ends or the user
interrupts. A silent reply can finish without producing audio.

Cascade transcript updates replace the previous text for the same speaker and
turn ID.

Audio events identify a response and segment. Hosts report cumulative **played**
milliseconds for each segment through `truncate_audio`; queued audio does not
count. On interruption, stop playback immediately. Rust emits `Interrupted`
followed by a `ProviderState` with `kind: "playback-stop-requested"` and `itemId`.
Send the final cursors, then `LiveSender::playback_stopped(item_id)`, in order.
The next model request waits for that acknowledgement, or up to 500 ms (checked
on the 200 ms runtime tick). Hosts without this acknowledgement still work, but
use the last known cursor; the event reports `playbackConfirmed: false`.
Stop during this wait cancels the queued reply. The user message stays in
history. Late acknowledgements cannot restart a cancelled reply.

A `ProviderState` with `kind: "playback-cut"` contains a public `live::PlaybackCut`
under `cut`: response ID, played/generated milliseconds, retained text, generated
remainder, boundary accuracy and acknowledgement status. It is emitted only
when generated text was removed. Fully played replies are not marked interrupted.
The same retained text is used in model history and the playground transcript.
When the latest assistant reply was cut, the next model request includes its
retained words in the assistant message. A short instruction identifies the
interruption and how the cutoff was derived. If the stop acknowledgement timed
out, the instruction flags the final playback position as unconfirmed. After a
later assistant reply, subsequent requests keep the edited conversation history
and omit the old instruction.

`SpeechOutput::synthesize_timed` optionally supplies `SpeechEvent::Timing` points
alongside audio. Points use UTF-8 byte offsets in the original segment text and
end times relative to that synthesis request. Existing implementations need no
changes: the default wraps their PCM stream. `HttpSpeechOutput` uses ElevenLabs'
[stream-with-timestamps endpoint](https://elevenlabs.io/docs/api-reference/text-to-speech/stream-with-timestamps)
for original-text character alignment. Normalized-text offsets are not treated
as original-text offsets. If an audio chunk lacks alignment or the timestamps
drift from the original text, only the verified prefix keeps provider timing.
The cutoff backs out of a partial word where possible.

Accuracy is `provider-timed` when alignment covers the cutoff, `estimated` when
a completed segment's text is apportioned by audio duration, or `segment-boundary`
when incomplete synthesis has no reliable finer boundary. Estimates are labelled;
they are not word-level measurements. Playback tracks browser scheduling, not
proof that sound reached the listener's ears.

In Cascade and Simulator, interrupted replies show an **Interrupted by user** marker with played time,
timing accuracy and an expandable **Generated remainder · excluded from model
history**. This stays available after End session. Native OpenAI/Gemini Live
voice retains its provider-specific interruption behavior; this cutoff viewer
currently covers the Rust cascade.

Playback edits update visible provider replay text while retaining opaque
reasoning and tool fields. Editing signed Gemini text fails explicitly. General
editing of arbitrary `Message.meta` outside this operation still needs the
follow-up described in the migration proposal.

The runtime bounds input commands, model updates, synthesis text and PCM queues.
Overflow fails the session visibly; it never silently drops microphone or speech
output. Text/model size, 12 model rounds per turn, 256 history messages, and an
8 MiB history cap prevent indefinite accumulation. Start a new session at those
limits. LLM and speech stalls have deadlines. Closing or dropping the receiver
cancels owned work without cancelling the caller's parent token.

Browser playback accepts speech generated ahead of listening, up to 120 seconds,
16 MiB of decoded samples, or 4,096 chunks. Reaching a playback limit stops the
session with an explicit error and requires reconnecting. It is not labeled as
a user interruption. Only audio actually played is acknowledged. Gemini Live stops local playback;
it does not support explicit generation cancellation through this adapter.

The example host uses one persistent Rust process per session over bounded
NDJSON. The playground bridge owns process startup, a maximum of eight sessions,
and a 30-minute lifetime. It is a local development host, not a production
hosting/authentication service. `AIWRAPPER_CASCADE_BINARY` can select an already
built native example binary.

## Validation and current limits

```sh
npm run native:check
npm run native:test:cascade
npm run native:test:sandbox
npm run check:playground
```

On November 17, 2026, credential-backed smoke checks exercised Anthropic
`claude-sonnet-5`, Groq `openai/gpt-oss-20b`, and OpenRouter
`anthropic/claude-sonnet-5`, each with Deepgram Flux and ElevenLabs
`eleven_flash_v2_5`. All produced tool results and PCM. An audio round trip fed
synthesized PCM into Flux, obtained the expected transcript, and generated a
spoken answer. This validates the media protocol, not physical microphone or
echo behavior on every device. Headless Chrome checks covered offline and real-provider connect, tool use,
synthetic microphone/camera capture, Stop, and disconnect.

A repeated-speech browser check also exercised four exchanges in one minute
with Deepgram, Anthropic, and ElevenLabs, including new speech before the first
model token. That exposed and verified a fix for empty assistant placeholders
being replayed after interruption. Capture pause/resume checks verified the
microphone status changes. Synthetic media cannot establish physical-device
reliability or identify an earlier session's cause without its trace.

Incremental text-input TTS, word alignment, context compression, full session
recording, WebRTC, automatic speech reconnect and measured latency comparisons
remain follow-up work. The library still interrupts on speech start. The
optional detector filters those events in the playground host.
