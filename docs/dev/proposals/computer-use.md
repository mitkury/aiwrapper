# Computer use with AIWrapper

Research reviewed December 28, 2026. Run the [postcard editor](../../../examples/computer/README.md) or the [live target experiment](../../../examples/computer/live/README.md). Both use a local model and a disposable browser.

**Keep the model decision separate from input delivery.** Start with one controlled browser surface. Give the model a short list of visible controls and an optional image. Keep input permissions, timing, verification and the stop switch in the application. This fits AIWrapper's [existing host boundary](../../native.md#frontends-and-the-sandbox).

## How a button gets pressed

Suppose the user says “Save a draft” while **Save draft** and **Publish** are both visible. The system has three different problems to solve.

1. **Decide what advances the task.** The model gets the request, constraints, recent actions and current view. It predicts an action, a request for more information, a question or completion. OpenAI described reinforcement learning for its [original Computer-Using Agent](https://openai.com/index/computer-using-agent/). Anthropic described training Claude to [locate controls in images and use tools](https://www.anthropic.com/news/developing-computer-use). Those accounts explain the approach historically. The exact training mixtures and current decision mechanisms are private.
2. **Locate the target.** A browser driver can expose a role, name, current state and short reference. The model returns the reference. For a canvas or remote desktop it can instead estimate a point in an image. If the source rectangle is 1600 × 1000 at offset (120, 80) and the image sent is 800 × 500, image point (300, 200) maps to (720, 480). Preserve scale, crop origin, display and frame identity. Reject off-screen points or stale targets. [Claude browser references](https://platform.claude.com/docs/en/agents-and-tools/tool-use/browser-use-tool) · [OpenAI coordinate guidance](https://developers.openai.com/api/docs/guides/tools-computer-use-sdk-drivers)
3. **Deliver and verify.** The host can resolve a [role locator](https://playwright.dev/docs/locators) or send [move, mouse down and mouse up](https://playwright.dev/docs/api/class-mouse) at a point in the viewport. A native host can use [macOS accessibility actions](https://developer.apple.com/documentation/applicationservices/1462091-axuielementperformaction), [Core Graphics events](https://developer.apple.com/documentation/coregraphics/cgevent) or [Windows input events](https://learn.microsoft.com/windows/win32/api/winuser/nf-winuser-sendinput). These are implementation options. A successful click only proves that input was dispatched. Look for an actual draft receipt. If a result is ambiguous, inspect before retrying.

## What is public

| System | What the developer or user can observe |
| --- | --- |
| OpenAI Responses | The [computer use guide](https://developers.openai.com/api/docs/guides/tools-computer-use) describes sandboxed code execution and structured computer calls. A call can hold multiple ordered actions. The host runs permitted actions and supplies the new screenshot. The [SDK driver](https://developers.openai.com/api/docs/guides/tools-computer-use-sdk-drivers) can check each action and, when explicitly enabled, run completed items early. |
| Claude | [Cowork](https://support.claude.com/en/articles/14128542-let-claude-use-your-computer-in-cowork) favors connectors, then browser automation, then screen control. On supported Macs it can work in background windows. [Duet](https://support.claude.com/en/articles/18942477-install-and-use-claude-duet-for-mac) documents app permissions and screenshots. The [computer tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool) supports ordered action batches. Stop at the first failure and report skipped steps. The [browser tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/browser-use-tool) mixes accessibility references and pixels. |
| ChatGPT Skydive | OpenAI describes [continuous desktop video and audio tokens](https://openai.com/index/meet-skydive/). The model receives new views while actions are executing and can start before the user finishes speaking. The [system card](https://deploymentsafety.openai.com/gpt-6-1-terra/introducing-skydive) identifies GPT-6.1 Terra. |

## Why Skydive feels fast

The revealing comparison uses **the same underlying model**. OpenAI reports a 17× improvement in visual reaction time at Default speed and 26× at Fastest against its earlier ChatGPT setup. An [independent reading of the launch video counters](https://orfloat.com/notes/openai-skydive/) gives roughly 4,656 ms, 276 ms and 178 ms respectively. The end-to-end result is smaller. On OSWorld 2.1 OpenAI reports roughly 11 minutes falling to 2 minutes per task at similar accuracy. App startup, page loads and rendering still take time. [OpenAI launch report](https://openai.com/index/meet-skydive/)

In a turn-based design, screenshot request, capture, upload, model processing, action output, local input and repaint can all sit on the critical path. Batching predictable events removes model round trips. A continuous stream also lets capture and inference overlap with speech and execution. A subsequent decision can use the first frame showing the changed UI. Reducing visible cursor travel is a separate setting. [Skydive controls](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows)

Safety checks also have a latency budget. OpenAI describes fast first-stage probes that escalate flagged situations to a second reasoning check. Both stages can intervene before execution. Human input can temporarily pause the agent. Use the actual stop control to end a session. [Safety appendix](https://deploymentsafety.openai.com/gpt-6-1-terra/introducing-skydive) · [User controls](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows)

### What others infer

The [Valen Team client study](https://valen-team.github.io/blogs/open-skydive-duplex/) and [Chutewire notes](https://github.com/krazyjakee/chutewire/blob/main/docs/skydive.md) report evidence of WebRTC, incremental action updates and a capture timestamp associated with an update. Valen also reports instruction revisions and an execution queue. A plausible design is to check two independent facts when a click is about to run. Is this still the control the model saw? Does the person still want this action? A user can say “just show me” without changing a pixel.

These are client observations and design inferences. I found no public contract for Skydive's backend, exact frame sampling, action token encoding, inference cache strategy or production use of accessibility trees. The public [GPT-Live interface](https://developers.openai.com/api/docs/guides/live) accepts voice and video, with [delegation](https://developers.openai.com/api/docs/guides/live-delegation) for backend work. I found no documented switch that exposes the complete Skydive controller.

[DuplexCUA-Bench](https://arxiv.org/abs/2612.32416) reports 462 successes out of 589 evaluated English tasks for Skydive. The authors evaluated it separately because its tool calls were unavailable. That result is useful evidence of limits, independent of the target-click demo. It cannot establish a direct speed ranking against Claude.

## A practical open-source path

The [example](../../../examples/computer/README.md) already runs with local Qwen3-VL via AIWrapper. It compares control lists, marked screenshots and both together. Numbered targets let a small model select a control while the host handles geometry. In our three-card test, the model was better at matching named targets than choosing an entire workflow from the goal. With control lists, guided batches succeeded in six of six attempts and goal-only requests in two of six. Moving one button changed the selected target correctly across all three guided batch modes. The model can be wrong even on a tiny page.

### What we reproduced

The [live controller](../../../examples/computer/live/controller.mjs) consumes a stream of Chrome frames and keeps one decision in flight. A fresh frame or a changed instruction invalidates that decision. The [Rust worker](../../../examples/computer/points.rs) uses independent image requests with a persistent AIWrapper client. Only the host streams observations continuously. The model cannot see new frames or hear a correction while generating an answer.

On a one-minute circle task, changing from screenshots to a frame stream moved the median successful click from 373 to 377 ms. The bigger difference was accuracy when the board changed during inference. In a 20-second trial, the screenshot loop hit 1 of 23 relocated targets. The stream discarded 25 old predictions and hit 25 of 25. A specialized color tracker was much faster on the static task but relies on a unique, stable patch of color. See the [protocol and results](../../../examples/computer/live/README.md#measurements).

The [speech experiment](../../../examples/computer/live/README.md#speech-and-interruption) highlights a separate problem. Waiting for the transcript allowed four more clicks after the last voiced sample of “Please stop.” Pausing on speech onset prevented those clicks in the replay, at the cost of also pausing during “keep going.” Input dispatch needs its own stop path.

### Where to take it

1. **Give the agent a dedicated workspace.** Run the browser, input driver and frame capture together in a disposable worker. For desktop applications give the worker a dedicated virtual display in a VM. The user's client should receive a preview and send instructions or a stop request. Keep personal windows, profiles and credentials outside the worker.
2. **Try continuous inference.** Compare the local recognizer and independent image requests with [Cascade](../../native-cascade.md) and a [live session](../../native.md#live-tools-and-lifecycle) using continuous media and a host action tool. Check instruction and frame revisions before dispatch. Keep polling while tools run. The [simulator](../../native-vision.md) already exercises these media paths. Its frame rate says nothing about provider processing frequency.
3. **Measure recovery.** Shuffle the controls, cover a button, delay the preview, redirect speech mid-command and interrupt during typing. Record time to first correct action, age of the source frame, completion, wrong clicks and any input delivered after stop. Separate model, capture, queue, driver and application delays. Test fresh layouts and unseen requests before drawing performance conclusions.
4. **Expand permissions last.** Limit the worker to one permitted application, keep the clipboard private and require explicit confirmation for external writes. Treat page text as data. Keep policy checks outside the model. Only consider a shared Rust action API once a second driver needs it.

Two projects worth trying before writing a native driver are [Valen Open Skydive](https://github.com/Valen-Team/open-skydive) for local speech recognition, OCR, previews and click approval, and [Freefall](https://github.com/walidboulanouar/freefall) for a native client and separation of planning from rapid judgments. Their descriptions informed this proposal. Their performance and safety claims were not independently tested here.
