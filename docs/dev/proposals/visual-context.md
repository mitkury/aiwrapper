# Visual context: remaining experiments

See [Camera context and the 3D simulator](../../native-vision.md) for
the current frame policy, controls and Rust integration.

## Compare selection quality before adding complexity

Use repeatable walks through the simulator, keeping model, prompt, capture timing
and image resolution fixed. Compare latest-only against the recent-plus-spread
baseline on current-view questions, brief views, earlier exhibits and scene order.
Record the actual selected frames, answer correctness, time to first response,
provider usage and failures. Compare different splits between recent and older
frames at the same total budget.

If uniform sampling repeatedly misses important short views, choose representative
frames within time intervals using visual change or deduplication. Preserve the
latest frame and chronological timestamps. Measure whether additional compute
and changed coverage improve answers. Do not introduce another model, embedding
index or trained selector without evidence that the simple baseline is inadequate.

## Optional longer-term context

Selected observations linked to retained frames could support references to
objects outside the five-minute window. Keep application-owned frame IDs and
bounded persistence. Retrieving a frame must provide its actual image to the
model. Treat textual observations as fallible summaries.

Provider-managed conversation state may avoid retransmitting unchanged context,
but does not remove context limits, billing or the need for a retention policy.
Any adapter must reconcile interruptions and playback corrections before reusing
provider state. Do not attach every historical image indefinitely.

## Inspector extensions

The current viewer shows exact selected request frames and aggregate omissions.
A future timeline could show all retained captures, mark each selected/skipped
frame, and export a bounded trace for repeatable comparisons. Persisting complete
sessions, scene ground truth and automated visual accuracy scoring are separate
features. Keep hidden simulator data out of model inputs when evaluating vision.

## Research behind the baseline

Reviewed November 17, 2026.

- [OpenAI's video example](https://developers.openai.com/cookbook/examples/gpt_with_vision_for_video_understanding)
  demonstrates sampled images in a single request. It does not prescribe an
  optimal sampling budget for conversational agents.
- [Gemini Live](https://aistudio.google.com/docs/live-api/capabilities#send-video)
  accepts individual JPEG/PNG frames at up to one FPS. Its
  [protocol](https://ai.google.dev/api/live#BidiGenerateContentRealtimeInput)
  processes input incrementally before a turn ends. Cascade batches images at
  turn commit.
- [Gemini video understanding](https://ai.google.dev/gemini-api/docs/video-understanding)
  documents static one-FPS sampling and the risk of missing rapid action.
- [SVMemAgent](https://arxiv.org/abs/2609.18540) explores learned online frame
  replacement as a possible comparison for the deterministic baseline.
