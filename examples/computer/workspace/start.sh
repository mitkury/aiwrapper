#!/bin/sh
# Start only the example's guests. Reuse running ones without taking ownership.
set -eu
cd "$(dirname "$0")/../../.."
export LIMA_HOME="$PWD/.cache/l"
export ANDROID_HOME="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$PWD/.cache/android-sdk}}"
export ANDROID_USER_HOME="$PWD/.cache/android-user"
export PATH="$PWD/.cache/linux/bin:$ANDROID_HOME/platform-tools:$PATH"
workspace=examples/computer/workspace
if ! command -v limactl >/dev/null || ! command -v adb >/dev/null || ! command -v llama-server >/dev/null ||
   ! command -v node >/dev/null || [ ! -x target/debug/examples/computer ]; then
  echo "Check the prerequisites in $workspace/README.md." >&2
  exit 1
fi
mkdir -p .cache/computer
emulator=
started_vm=
cleanup() {
  if [ -n "$emulator" ]; then
    kill "$emulator" 2>/dev/null || true
    wait "$emulator" 2>/dev/null || true
  fi
  if [ -n "$started_vm" ]; then limactl stop desk; fi
}
trap cleanup EXIT
trap 'exit 1' INT TERM

if [ ! -f "$LIMA_HOME/desk/lima.yaml" ]; then
  limactl create --tty=false --name=desk "$workspace/linux.yaml"
fi
if [ "$(limactl list --format '{{.Status}}' desk)" != Running ]; then
  started_vm=yes
  limactl start --tty=false desk
fi
guest() {
  ssh -T -F "$LIMA_HOME/desk/ssh.config" lima-desk "$@"
}
if ! guest systemctl is-active --quiet desk.service; then
  guest sudo sh -s <"$workspace/provision.sh"
fi
for i in $(seq 1 30); do
  if guest 'sudo -Hu deskuser env DISPLAY=:1 xdpyinfo >/dev/null 2>&1'; then break; fi
  if [ "$i" = 30 ]; then echo 'Linux desktop did not start.' >&2; exit 1; fi
  sleep 1
done

serial=emulator-5584
adb start-server
if ! adb devices | grep -q "^$serial[[:space:]]"; then
  ./examples/computer/android/emulator.sh -port 5584 -no-window -gpu software >.cache/computer/emulator.log 2>&1 &
  emulator=$!
fi
for i in $(seq 1 120); do
  if [ -n "$emulator" ] && ! kill -0 "$emulator" 2>/dev/null; then
    echo 'Android failed to start. Check .cache/computer/emulator.log.' >&2
    exit 1
  fi
  if [ "$(adb -s "$serial" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ]; then break; fi
  if [ "$i" = 120 ]; then echo 'Android did not finish booting.' >&2; exit 1; fi
  sleep 1
done
./examples/computer/local.sh --workspace "$@"
