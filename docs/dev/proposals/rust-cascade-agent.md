# Cascade follow-up experiments

Start with the [current runtime and playground](../../native-cascade.md).
Keep hosting and browser transport in the [Rust host proposal](native-rust.md).
Use the experiments below to decide which changes justify extra complexity.

## Measure the conversation first

Replay the same spoken turns through Cascade and a native live model. Mark the
last voiced sample in each fixture. Measure time from that sample to first PCM
delivery in the Rust harness and to first playback in the browser separately.
Use one clock per measurement. For live input, label estimated speech boundaries
and distinguish them from the provider’s turn decision.

Report sample count, median, p95 and failures by model, voice, cold or warm
connection, tool use and [image budget](visual-context.md). Listen for awkward
phrase breaks and score answer quality alongside latency. Include cancelled
work in usage totals when the provider reports it.

## Test speech and interruption tradeoffs

- Compare streaming text into ElevenLabs with the current HTTP segments.
  Measure time to first playback, request count and speech quality. Test flush,
  end of input and cancellation. Map alignment back to submitted text and use
  the playback cursor to determine what the user heard.
- Test a second streaming transcriber without native turn events. Bound the wait
  for a final transcript and discard stale revisions. A timeout must never
  promote an interim transcript to a committed turn.
- Try pausing playback during [ambiguous interruptions](interruption-detection.md).
  Limit paused audio and time. A confirmed turn or disconnect cancels any pending
  resume. Exercise late callbacks, full queues and failed consumers using the
  [framework review](rust-cascade-source-review.md) as a test checklist.

## Preserve history and diagnostic evidence

Test restoring interrupted sessions with real tool outcomes and missing playback
reports. Keep durable history separate from compressed requests. Invalidate
checkpoints after edits and reject changes that would replay stale text or
invalidate signed provider metadata.

For [trace export](session-debugging-research.md), bound retention and omit
credentials. Make transcripts, media and provider bodies opt-in. Opening a trace
must never execute a tool or resend a request.

## Consider speculative generation only if endpointing dominates

Buffer a provisional reply privately with a deadline and a memory limit.
Discard it if the utterance, transcript, conversation, instructions, tool options
or frozen images change. Wait for confirmation before running tools, synthesizing
audio, showing text or committing history. Compare latency savings with wasted
requests and cancelled tokens.
