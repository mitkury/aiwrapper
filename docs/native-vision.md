# Camera context and the 3D simulator

Cascade can attach a bounded batch of camera frames when a user turn commits.
Selection, retention and request construction run in Rust. Browsers supply
rendered images and capture timestamps; there is no TypeScript inference or
frame-selection backend.

## Explore the simulator

[Start the playground](../README.md#run-the-playground) and open `/simulator`. You can
also choose **3D simulator** in the Cascade toolbar before starting a session.

Choose a conversation mode in the toolbar before starting. End the session
to switch modes in the same room. Each mode keeps its prompt until reload.

| Mode | What the agent receives |
| --- | --- |
| Cascade (default) | A transcript and selected images per turn. Use **Inspect request** to see them. |
| GPT-Live 1.2 | Continuous speech with an H.264 WebRTC video track for the room or webcam. Choose No video for voice over WebSocket. |
| Gemini Live 1 | Streaming microphone audio or typed messages, plus up to one JPEG per second. |
| Gemini Live Duplex 1 | Continuous microphone audio plus up to one JPEG per second. Both speakers can talk at once. |

Open `/simulator?mode=gpt-live-1.2` with `OPENAI_API_KEY` configured.
The room canvas streams at up to 12 fps. OpenAI samples the video internally.
The simulator cannot show which individual frames the model processed.
Test with “What color is the vase?” in Sun Gallery, then switch rooms
and ask what changed. End the session to stop billing.

Both Gemini modes use `GOOGLE_API_KEY`. Open `/simulator?mode=gemini-live-1`
or `/simulator?mode=gemini-live-duplex-1` to preselect one. Duplex sends
silence while muted. End the session to stop usage.

Choose a thumbnail to enter a space. Switching resets the viewpoint and keeps
the conversation and frame history. End the session and start another for an
independent test. In modes with text input, select a suggested question to edit it.

| Space | Try this |
| --- | --- |
| Sun Gallery | Compare the seven paintings. Turn away and ask which one hangs between the flowers and the sailboat. |
| Glasshouse | Walk around the fountain, then ask what grows beside the path. |
| Harbor | Look at the pier sign, turn toward the sailboats and ask for the pier number. |
| Night Market | Run between the stalls and ask which food signs you passed. |
| Orbital Lab | Compare the console labels on the left and right. Turn around to find the airlock. |

### Inspect Cascade turns

1. Open **Session settings** to choose a vision-capable model and speech
   output. **Recent history** is selected by default; choose **Latest frame
   only** for comparison. Keys stay in the server's `.env`.
2. Click the frame settings shortcut above the room to change capture rate
   (0.5, 1 or 2 fps), selection and the maximum frames per request. These
   settings apply when you start a session and reset on reload.
   Press **Start session**. The simulator captures one frame per second by default.
   Capture continues during assistant speech. Nothing is sent before connecting.
3. Use W/A/S/D to move, hold Shift to run and drag to look. Focus the view
   to use the arrow keys. Tap or hold the movement buttons on touchscreens.
   **Reset view** returns to the entrance and preserves session history.
4. Speak naturally, or type in the conversation panel. The microphone is on by
   default; the browser requests access only after **Start session**. Toggle
   **Mic on** off before starting if you want typed input only. The simulated
   camera needs no webcam permission. Speech input uses
   Deepgram; typed input does not need a transcription key.
5. Check the **Model input** strip above the room for the latest request.
   It shows the selected frames in order, session timestamps and the size of
   their base64 data, excluding text and JSON. Click a frame to enlarge it.
   **Offline preview** shows the selection without contacting a provider.
6. Expand **Turn timeline** below the conversation to review response timing
   alongside the selected frames. **Frames sent to the model** provides the
   dedicated image inspector. It displays the exact images attached to each Rust request, with IDs, capture times, selection counts and evictions.
   **End session** stops capture but retains the review. Starting again clears it.
   Opening a thumbnail pins its request so the preview stays on the same frame
   when a new turn arrives. Press Escape to close the preview. In the frame
   inspector, choose **Follow latest request** to resume automatic updates.

The model sees pixels from the 3D view. The space picker, controls, scene names,
object lists and collision geometry stay in the browser.
Walk past something, turn away, then ask what you passed. One-FPS sampling can
miss a brief view; the inspector makes that failure visible.

**Offline test** runs real Rust selection and tools with mock language output and
a short tone. It does not recognize objects. Use a configured vision model for
actual visual understanding. `tool: add {"a":2,"b":3}` also works with frames.
When `DEEPGRAM_API_KEY` is missing, Cascade starts in typed offline mode.
For the Cascade pipeline, configure
Deepgram for transcription and choose Deepgram Aura, OpenAI or ElevenLabs for speech output.
Open `/simulator?tts=deepgram` to select Flux input and Aura output with the same key.

All spaces use WebGL 2. The browser builds one scene at a time from local geometry and textures.

The same visual-input selector offers a webcam on `/cascade`. Gemini Live streams
each room view as a 960×540 JPEG. Webcam frames fit within 640 px on the long
edge. The next capture waits one second after the browser finishes its previous
upload. Switching rooms updates the next scheduled frame. The upload counter
tracks browser requests completed by the host. **Forwarded** shows the latest
JPEG written to the provider socket, with its capture time and encoded size.
Gemini supplies no confirmation that the model processed a particular frame.

Gemini Live 1 uses `realtimeInput.video`. Duplex uses `input.video.append`.
Neither path includes Cascade's timestamp captions or batches. The batch
inspector is for Cascade requests.

## Selection policy

The library defaults to `CameraContext::Latest` for compatibility. The playground
selects `Recent` by default. Capture frequency and selected-image count are
separate settings. The browser captures 640-pixel-wide JPEGs, including an
immediate capture on a space change. Set `CascadeConfig::camera_frame_limit`
to 1–12 in Rust (default 12). The playground offers 2–12 for recent history
and a separate latest-only option.

At each committed turn, `Recent` considers frames received since the previous
turn, within the retention window:

- Include all candidates up to the configured limit, subject to the byte budget.
- Otherwise, reserve up to half the slots (rounded down) for frames from
  the last six seconds. At the default limit this means six frames. Include the
  latest available frame even if capture has paused.
- Fill remaining slots with frames nearest evenly spaced timestamps across the
  remaining interval. Selection uses timestamps, not array positions. Return
  the selected images in chronological order, without duplicates.
- If no new frame arrived, reuse the latest retained frame and explicitly mark
  `reusedLatest`. A frame older than the retention window is not reused.

| Limit | Behavior |
| --- | --- |
| Five minutes, 300 frames, 32 MiB encoded image data | Evict oldest buffered frames when any limit is reached |
| 2 MiB encoded data per image | Reject oversized input |
| Up to 12 selected images, 4 MiB encoded image data per request | Prefer newer selected frames when the byte budget is exhausted |
| 8 inspected requests, 16 MiB shared across text, images, tools and provider bodies | Remove oldest inspected requests and display a removed-request count |

These budgets are starting points for experiments, not measured optima. Large
images can shorten temporal coverage. The inspector distinguishes candidates
omitted by sampling/size from frames evicted from the input buffer. Capture times
remain visible so gaps cannot be confused with continuous motion.

Selection freezes at turn commit, including turns waiting on a tool. Tool
continuations see that same batch. On later turns the runtime removes old camera
images and their timestamp captions from conversation storage; original user
text, caller-supplied images and tool results remain. Historical camera selection
metadata remains, marked `pruned`. This avoids retaining many copies of the camera
stream in conversation history.

This is short-term visual context. It is not permanent visual memory: historical
frame IDs do not let a provider fetch images that have been removed. Earlier
assistant text can still contain observations, but the underlying pixels are no
longer attached. Provider token cost depends on the model and image resolution;
multiple JPEG attachments do not have the same accounting as a video-file API.

## Rust integration

```rust,no_run
use aiwrapper::live::{CameraFrame, LiveImage};

async fn send_view(
    sender: &aiwrapper::live::LiveSender,
    id: u64,
    captured_at_ms: u64,
    jpeg_base64: String,
) -> aiwrapper::Result<()> {
    let frame = CameraFrame {
        id,
        captured_at_ms,
        image: LiveImage { data: jpeg_base64, mime_type: "image/jpeg".into() },
    };
    sender.append_camera_frame(&frame).await
}
```

Use this helper for Cascade, Gemini and OpenAI Realtime. For GPT-Live use
the [WebRTC video track](native.md#gpt-live). Keep a single
increasing frame ID and a nondecreasing capture clock per session. Use JPEG
for compatibility across modes.

**Gemini and OpenAI Realtime.** A successful call writes the image to the socket. The ID and
time stay local. The receiver emits `frame-forwarded` with `id`, `capturedAtMs`
and `encodedBytes`. Consecutive unread updates collapse to the latest frame.
For `input_profile().streaming_video`, keep one upload in flight and sample
a fresh view when it finishes. The provider socket still serializes writes.

**Cascade.** A successful call buffers the image. Set `config.camera_context`
to `CameraContext::Recent` before connecting for multi-frame selection. Keep
frame submissions ordered with turn commits. The legacy `append_image` method
uses runtime IDs and receipt timestamps. Use one clock type throughout the
session. Runtime receipt age also expires stale frames.

Each image is preceded in model input by its frame ID and session-relative time.
`image-received` events carry capture/receipt provenance. `request.camera` carries
selection metadata when `config.capture_requests` is enabled.
`request.conversation` holds the exact neutral message
projection with images. This is not the provider's final wire encoding. Frame
metadata is stored under the reserved `Message.meta.cascadeCamera` key.

## Check a missed observation

1. Select **Inspect request** under the question. Check the times and contents
   of the selected images. A brief view can fall between captures.
2. Compare candidate, omission and eviction counts. A captured image can age out
   or miss the selection budget. Reusing the latest image has its own marker.
3. Open [Provider JSON](native-cascade.md#turn-timeline) for a real provider
   request. Find the timestamp caption, image and user text in order. If the
   image contains the detail and the answer misses it, compare a different
   model with the same view and prompt.

See [visual context experiments](dev/proposals/visual-context.md) for proposed
comparisons and [testing](dev/testing.md) for deterministic checks.
