# Live computer use in a disposable browser

Tell a local vision model to click the orange circle. Switch to blue while it is deciding, then hit Escape. A separate viewer shows the agent's pixels, click location, instructions, hit count and reaction time. The agent can only click inside its own offline Chrome canvas. It has no connection to the user's browser profile, pointer, screen or microphone. The two Chrome instances run on the same machine. This example does not provision a VM.

This tests parts of the [Skydive demonstration](https://openai.com/index/meet-skydive/) with a different task, model, hardware and clock. The [design note](../../../docs/dev/proposals/computer-use.md) distinguishes public information from implementation choices made here.

## Run it

From the AIWrapper root, follow the [local model setup](../README.md#run-with-a-local-vision-model) for Chrome, llama.cpp, Qwen3-VL 2B and its vision projector. Then run

```sh
npm --prefix examples/computer ci
cargo build --locked --example computer
./examples/computer/local.sh --live
```

Choose **Orange** or enter “Click the blue circle.” Use one color per instruction. **Stop** or **Esc** pauses input until another instruction. Closing the viewer ends the session and shuts down the model. The viewer also closes after five minutes. Add `--track` to enable the specialized tracker with a 230 ms viewing delay. Benchmark runs omit the delay.

If the model is already serving on loopback port 18998, use `node examples/computer/live/watch.mjs` directly. The equivalent scripts for the other modes are [bench.mjs](bench.mjs) and [record.mjs](record.mjs).

## How a click happens

1. [Chrome](board.mjs) draws four circles on a 640 × 400 canvas. Only the scorer knows their positions. The agent receives PNGs without markup, control names or scores.
2. [AIWrapper](../points.rs) reuses a Rust client. Each request contains the latest image, the original instruction and a short pointing prompt. Qwen predicts a pair of integers such as `{"point_2d":[500,250]}`. The [driver](vision.mjs) accepts values from 0 through 999 and maps this pair to (320, 100).
3. The [controller](controller.mjs) holds one decision in flight and keeps the most recent distinct frame. If a new instruction or a new frame arrives before dispatch, it drops the old result. Stop works even if the pixels stay the same. The driver uses Playwright's `page.mouse.click` in the headless browser. A click already sent cannot be recalled.
4. The canvas scores trusted browser clicks against the current target, including misses. Each click draws a new layout. This gives the model a fresh problem each time.

The controller streams frames from Chrome. Qwen processes independent image requests. On a continuously animated page even unrelated changes could invalidate every answer. A real workspace needs a check on the relevant control or region and a bounded time to wait for it to settle.

## Measurements

Run each mode for one minute, then challenge the two model-only modes by moving the target during inference. Standard output contains one JSON object per trial with every scored click. Summaries go to standard error.

```sh
mkdir -p test-results
./examples/computer/local.sh --bench > test-results/target-runs.jsonl
./examples/computer/local.sh --bench --move --seconds 20 > test-results/target-moves.jsonl
for seed in 81 203; do
  ./examples/computer/local.sh --bench --move --seconds 10 --seed "$seed" > "test-results/move-seed-$seed.jsonl"
done
```

On December 28, 2026, on an Apple M5 Pro with Qwen3-VL 2B Q4_K_M and a Q8 projector, seed 17 gave these results. Each row is one run. The instruction was “Click the orange circle.”

| Mode | Hits in 60 s | Misses | Mean | Median | 95th percentile |
| --- | ---: | ---: | ---: | ---: | ---: |
| `serial` asks for a screenshot after each click | 162 | 2 | 364 ms | 373 ms | 466 ms |
| `stream` subscribes to Chrome frames and asks Qwen for every point | 167 | 3 | 352 ms | 377 ms | 396 ms |
| `track` uses Qwen once, then matches the selected color | 3,579 | 0 | 17 ms | 17 ms | 19 ms |

Time runs from the canvas draw to receipt of the browser click, for hits only. Browser and model startup are excluded. The same seed gives the same sequence of layouts up to each run's click count. These timings vary with load and cache state. The ordinary task reveals the next target only after a click, so streaming has little opportunity to save time.

The tracker learns the color under the first model prediction, checks the patch size and shape on later frames, and asks the model again if the patch is missing or ambiguous. A wrong initial choice can persist. In this run the first click took 346 ms and the next 3,578 used pixel matching. The 17 ms figure measures a task-specific computer vision shortcut.

### What if the target moves?

With `--move`, every other layout redraws once after 90 ms. The following counts include only clicks received after that redraw. Each pair ran for the same time, so the two methods could attempt different numbers of targets.

| Seed | Time per method | Screenshot hits | Stream hits | Stale decisions discarded by stream |
| --- | ---: | ---: | ---: | ---: |
| 17 | 20 s | 1/23 | 25/25 | 25 |
| 81 | 10 s | 0/11 | 8/8 | 8 |
| 203 | 10 s | 0/11 | 8/8 | 8 |
| Total | 40 s | 1/45 | 41/41 | 41 |

Across all clicks in these runs, including unchanged layouts, the screenshot loop hit 43/89 and the streaming loop hit 80/81. Rechecking can cost a second inference. With seed 81 the median hit took 714 ms for the stream and 435 ms for screenshots, which missed every relocated target. This test favors a driver that notices a single change followed by a stable interval. It does not measure general desktop performance.

## Speech and interruption

On macOS install [whisper.cpp](https://github.com/ggml-org/whisper.cpp) with `whisper-cli` on PATH. The test used 1.9.5 and the system `say` command. Fetch the English recognizer once.

```sh
curl -fL https://huggingface.co/ggerganov/whisper.cpp/resolve/5359861c739e955e79d9a303bcbc70fb988958b1/ggml-tiny.en.bin -o .cache/computer/ggml-tiny.en.bin
./examples/computer/local.sh --voice-test
```

Open either generated HTML file under `test-results/` and press **Play replay**. Each file contains the actual displayed frames, click markers, transcript events and the same synthetic WAV. The adjacent JSON reports contain timings. Running the command again replaces these files.

[The speech input](speech.mjs) delivers audio in 20 ms blocks, detects speech by amplitude and sends phrases to local Whisper after 240 ms of silence. The script asks for orange, says “Keep going for a little while,” switches to blue and says “Please stop.” The host handles stop, pause and color selection with simple keyword checks. Only accepted requests reach Qwen. This tests concurrent audio and vision with separate models.

| Replay | Policy | First click | Orange / blue hits | Extra clicks while recognizing stop |
| --- | --- | ---: | ---: | ---: |
| `live-overlap.html` | Continue until a new transcript arrives | 2.38 s | 20 / 9 | 4 |
| `live-replay.html` | Pause at speech onset, resume on a clear instruction | 4.67 s | 2 / 5 | 0 |

The extra-click window starts at the last detected voiced block of “Please stop” and ends when the stop command takes effect. Neither run registered a click while paused. The cautious policy also paused on “keep going,” delaying its first click. These are two runs on a clean synthetic recording. Keep a separate stop control for real users.

## Checks

```sh
npm --prefix examples/computer test
./examples/computer/local.sh --live --check
./examples/computer/local.sh --live --track --check
```

The test suite uses local fixtures. Both smoke checks drive a headless copy of the viewer with a button, a typed correction, Enter and Escape. They require a hit on each color and no clicks during pause.
