# Computer use

[Run one assistant across a Linux VM and an Android emulator](workspace/README.md). Watch both screens, review actions and transfer visible text between them.

For an Android emulator or a dedicated USB phone, see the [Android agent](android/README.md). Run `./examples/computer/local.sh --android --practice` after local model setup to try the controller without a phone.

## Postcard in one browser tab

Watch an agent make a postcard. It clicks the editor, enters a title, chooses a scene and stamp setting, reviews the card and saves a draft in memory. Change the request or press Escape to stop. The next run starts with a blank editor.

To try the Skydive-style target experiment, follow the local model setup below, then run `./examples/computer/local.sh --live`. The [live demo](live/README.md) uses a separate headless browser, raw pixels, typed corrections and an optional synthetic speech test. The [research note](../../docs/dev/proposals/computer-use.md) covers Skydive, Claude and the design choices.

## Run without a model

Use Node.js 22.12+ and an installed Google Chrome. From the AIWrapper root, run

```sh
npm --prefix examples/computer ci
node examples/computer/run.mjs
```

Click **Run agent**. Look for **Verified** and the matching saved title, scene and stamp. The default uses deterministic rules. It works without Rust, a model or API keys. Add `--headless` to run the default card once at full speed. The visible demo pauses 380 ms per target so you can follow the red marker.

## Run with a local vision model

Build the Rust example with Rust 1.88+ and install a multimodal build of [llama.cpp](https://github.com/ggml-org/llama.cpp). This test used build 12110. Get the [Qwen3-VL 2B Instruct weights](https://huggingface.co/Qwen/Qwen3-VL-2B-Instruct-GGUF) once, about 1.55 GB. Skip the downloads if these files are already in `.cache/computer`.

```sh
git submodule update --init aimodels
cargo build --locked --example computer
mkdir -p .cache/computer
base=https://huggingface.co/Qwen/Qwen3-VL-2B-Instruct-GGUF/resolve/52d6c8ffea26cc873ac5ad116f8631268d7eb503
for file in Qwen3VL-2B-Instruct-Q4_K_M.gguf mmproj-Qwen3VL-2B-Instruct-Q8_0.gguf; do
  curl -fL "$base/$file" -o ".cache/computer/$file"
done
```

On macOS or Linux, start the model and the demo together. Closing the window stops the server. The launcher binds to loopback on port 18998 and writes `.cache/computer/server.log`.

```sh
./examples/computer/local.sh --input screen
```

For an existing llama-server on that port, run `node examples/computer/run.mjs --local --input screen`. The model path runs [AIWrapper in Rust](main.rs) for each decision. It passes the request and the observation to `Lang::chat` and requires structured output. No model executes JavaScript.

| Option | What changes |
| --- | --- |
| `--input controls` | Numbered names and current states from the editor DOM. This is the default. |
| `--input screen` | Cropped PNG with numbered controls. The model gets the allowed numbers in its schema, with no mapping from numbers to names. |
| `--input both` | Control list and marked PNG. |
| `--single` | Ask for one target per decision. |
| `--goal-only` | Supply the desired card without enumerating the editor controls to choose. Use with batches. |
| `--headless` | Run once without the visual pauses and print timings. |

In the guided modes the host breaks the form request into named targets. The model maps names to numbers and chooses what to do on review. In goal-only mode the model also chooses the sequence, with instructions about how the editor works. Every mode gives the driver the requested title to insert. The model has no general text-entry or system keyboard permission.

To try another provider, export `COMPUTER_PROVIDER`, `COMPUTER_MODEL` and its [server configuration](../support/mod.rs), then run `node examples/computer/run.mjs --model`. Select a model that handles the requested images and JSON schema. A remote provider receives the task and selected observations and may charge for each decision. The example reads exported variables only. The default mode never opts into a provider.

## How the click happens

For the default card the model can return `{"actions":[1,3,5,6]}`. The [driver](driver.mjs) checks the whole batch against the observation. It measures the center of each control in CSS pixels, checks what is under the point, then sends real browser input with Playwright. The title action uses click, Select All, text insertion and Tab. Review changes the screen, so the next decision uses a fresh observation. Only the review screen offers button 8, **Save draft**. The driver checks the review against the request before allowing the click and checks the visible receipt afterwards.

The browser has a temporary profile. The fixture is in memory with page network requests blocked. The driver accepts only visible editor IDs. It does not take a URL, capture the desktop or expose shell commands. There is a small race between checking a target and sending input. This is a test fixture for trusted code. Do not point it at a signed-in browser. Stopping drops future input and cannot undo an event already delivered.

## Reproduce the checks

```sh
cargo build --locked --example computer
npm --prefix examples/computer test
./examples/computer/local.sh --compare
```

The tests use local rules and a loopback streaming provider. The comparison runs three different requests in five modes with the local model, then moves Dunes from button 3 to button 4 and repeats the first request in three modes. It prints a JSON line per attempt, including rejected actions, and exits nonzero if any attempt fails. `steps` records what the model proposed, including any actions the driver blocked.

Two headless runs on Apple silicon on December 28, 2026 produced the results below. Each pair gives total milliseconds for the first and second run. We used the same three cards while developing the prompt. Timings include process startup per decision, observation, inference, browser input and verification. Initial model and browser startup are excluded.

| Mode | Dunes, stamped | Alpine, plain | Coast, stamped | Verified |
| --- | ---: | ---: | ---: | ---: |
| Controls, batched | 1,831 / 561 | 586 / 356 | 858 / 1,021 | 6/6 |
| Screen, batched | 979 / 949 | 1,671 / 718 | 1,010 / 1,184 | 6/6 |
| Both, batched | 1,501 / 964 | 1,478 / 873 | 1,367 / 1,516 | 6/6 |
| Controls, single | 2,033 / 1,203 | 1,806 / 1,113 | 2,384 / 2,030 | 6/6 |
| Controls, goal only | Wrong stamp twice | Invalid batch twice | 825 / 892 | 2/6 |

Batched guidance took two decisions per card. Single guidance took four or five. Median total time with the control list was 722 ms batched and 1,918 ms single. The prompts also differ, so this does not isolate the effect of batching.

The goal-only runs failed in two ways. The model asked to save a card missing its stamp, or requested a click after Review in the same batch. The driver blocked the incorrect saves and rejected the invalid batches before dispatch. The comparison exits with status 1 in this case.

In the second run we also swapped the Dunes and Alpine buttons. All three guided batch modes changed the first response from `[1,3,5,6]` to `[1,4,5,6]` and saved the requested card. This checks that the model can follow a moved target in this fixture. The sample is too small to estimate general desktop accuracy or compare speed with Skydive.
