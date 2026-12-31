#!/bin/sh
# Keep this example's virtual device separate from Android Studio's device list.
set -eu
cd "$(dirname "$0")/../../.."
export ANDROID_HOME="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$PWD/.cache/android-sdk}}"
export ANDROID_AVD_HOME="$PWD/.cache/android-user/avd"
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools:$PATH"
if [ -z "${JAVA_HOME:-}" ] && [ -x /opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home/bin/java ]; then
  export JAVA_HOME=/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home
fi
case "$(uname -m)" in
  arm64|aarch64) arch=arm64-v8a ;;
  x86_64|amd64) arch=x86_64 ;;
  *) echo 'Unsupported host architecture.' >&2; exit 1 ;;
esac
image="system-images;android-35;default;$arch"
name=aiwrapper_35
if [ "${1:-}" = --install ]; then
  if ! command -v sdkmanager >/dev/null; then
    echo 'Install Android SDK Command-Line Tools and add sdkmanager to PATH.' >&2
    exit 1
  fi
  mkdir -p "$ANDROID_HOME"
  # avdmanager locates images relative to its own installation.
  set -- platform-tools emulator "$image"
  if [ ! -x "$ANDROID_HOME/cmdline-tools/latest/bin/avdmanager" ]; then
    set -- "$@" 'cmdline-tools;latest'
  fi
  sdkmanager --sdk_root="$ANDROID_HOME" "$@"
  exit 0
fi
if [ ! -x "$ANDROID_HOME/emulator/emulator" ] || [ ! -x "$ANDROID_HOME/platform-tools/adb" ]; then
  echo 'Set ANDROID_HOME to your SDK or run examples/computer/android/emulator.sh --install first.' >&2
  exit 1
fi
mkdir -p "$ANDROID_AVD_HOME"
if [ ! -f "$ANDROID_AVD_HOME/$name.ini" ]; then
  echo no | avdmanager create avd --name "$name" --package "$image" --device pixel_5
fi
exec "$ANDROID_HOME/emulator/emulator" -avd "$name" -no-snapshot -no-boot-anim \
  -camera-front none -camera-back none -no-audio "$@"
