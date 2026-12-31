#!/bin/sh
# Start a private model for this demo and release it when the window closes.
set -eu
cd "$(dirname "$0")/../.."
if [ ! -x target/debug/examples/computer ] || ! command -v llama-server >/dev/null; then
  echo 'Build the computer example and install llama-server as described in examples/computer/README.md.' >&2
  exit 1
fi
if [ "${1:-}" = --voice-test ]; then
  if ! command -v whisper-cli >/dev/null || ! command -v say >/dev/null || [ ! -s .cache/computer/ggml-tiny.en.bin ]; then
    echo 'The voice test needs macOS say, whisper-cli and the English model. See examples/computer/live/README.md.' >&2
    exit 1
  fi
fi
model=.cache/computer/Qwen3VL-2B-Instruct-Q4_K_M.gguf
vision=.cache/computer/mmproj-Qwen3VL-2B-Instruct-Q8_0.gguf
if [ ! -s "$model" ] || [ ! -s "$vision" ]; then
  echo 'Download the two Qwen files as described in examples/computer/README.md.' >&2
  exit 1
fi
if curl -s --max-time 1 -o /dev/null http://127.0.0.1:18998/health; then
  echo 'Port 18998 is in use. See examples/computer/README.md for existing server commands.' >&2
  exit 1
fi
llama-server -m "$model" --mmproj "$vision" --host 127.0.0.1 --port 18998 \
  --parallel 1 -c 4096 --temp 0 --seed 1 >.cache/computer/server.log 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true; wait "$pid" 2>/dev/null || true' EXIT
trap 'exit 1' INT TERM
echo 'Loading the local model…' >&2
for i in $(seq 1 90); do
  if ! kill -0 "$pid" 2>/dev/null; then break; fi
  if curl -fs --max-time 1 -o /dev/null http://127.0.0.1:18998/health; then
    case "${1:-}" in
      --workspace) shift; node examples/computer/workspace/run.mjs "$@" ;;
      --android-test) ANDROID_LOCAL_TEST=1 node --test examples/computer/android/android.test.mjs ;;
      --android) shift; node examples/computer/android/run.mjs "$@" ;;
      --bench) shift; node examples/computer/live/bench.mjs "$@" ;;
      --live) shift; node examples/computer/live/watch.mjs "$@" ;;
      --voice-test) node examples/computer/live/record.mjs ;;
      --compare) node examples/computer/compare.mjs ;;
      *) node examples/computer/run.mjs --local "$@" ;;
    esac
    exit 0
  fi
  sleep 1
done
echo 'Model startup failed. Check .cache/computer/server.log.' >&2
exit 1
