# One assistant, two devices

Watch a local vision model operate a Debian desktop and an Android 15 emulator side by side. Start from the AIWrapper root on an Apple Silicon Mac.

```sh
./examples/computer/workspace/start.sh
```

The first launch downloads a Debian image and installs Openbox, Firefox, Mousepad and a calculator in the guest. The launcher starts the example phone, the local model and a Chrome window. Closing the window stops the processes it started. A guest that was already running stays up. Guest disks persist, so save work before closing.

## First-time setup

1. Follow the [local model setup](../README.md#run-with-a-local-vision-model). Build the Rust example, install the npm dependencies, Chrome and llama.cpp, and download both Qwen files. No cloud API key is needed.
2. Install [Lima](https://lima-vm.io/docs/installation/) with `brew install lima` or put the distribution under `.cache/linux/` with `bin/limactl` inside. Tested with Lima 2.3.2 and Apple's VZ driver.
3. Follow [Boot a virtual phone](../android/README.md#boot-a-virtual-phone) through `emulator.sh --install`. Leave startup to the workspace. It expects the project AVD `aiwrapper_35` on port 5584 and a free local model port 18998.

## Using the two screens

- **Read screens** answers from visible content and cannot send input. Ask “What is the bill amount on Linux?” Leave the device out for separate answers from both screens.
- **Run task** can navigate and type. Name one device to stay on it. If you leave the device out, the planner picks one. Use short English commands. Simple questions and requests starting with “Read” usually take the read-only path. Use **Read screens** for a guarantee.
- **Activity** shows the focused apps, plan and current step. Check the highlighted screen before approving. **Esc** stops the task. Input already sent can still finish.
- Click, long-press or drag on a preview while idle. **Type** enters one line in the focused field. Android has Back, Home and Apps. Linux has app shortcuts and a **URL** button for the browser address bar.

## Try a handoff

Click inside the Linux editor where you want text to appear. Open an app with a visible title on Android. Ask “Copy the visible app name from Android to Linux.” Check the source app, destination app and extracted text. Press **Approve action** to type it.

For a round trip, open a tip calculator on the phone with a blank focused bill field and a 15% button. Put the cursor after Total in the Linux receipt. Ask “Read the bill amount on Linux, paste it into Android, tap 15% on Android, then read the total on Android and paste it back into Linux.” The calculator is optional and isn't installed by the launcher.

## How the devices connect

The local controller connects to the Linux desktop over Lima SSH and to the project emulator over ADB. It pins the Android transport and checks the virtual device name. The guests have independent screens, focus and clipboards. The model can request a fixed set of actions. Only the controller sends input.

The planner gets the request, focused app identifiers and, for unnamed follow-ups, the last successfully used device. It gets no screenshots, window titles or previous conversation. A cancelled task leaves that hint alone. The vision model sees one screen at a time. A task has up to three planned actions. Navigation can take up to ten decisions per action.

For a transfer, name both devices and say “copy”, “paste” or “transfer”. The controller reads the visible value, then types it into the other guest. It checks both screens and focused windows again before typing. A change can cancel a transfer, even if it was just an animation. Android also checks for an active text input connection. Linux can identify the window but cannot confirm the exact field. Check the cursor and value yourself. Typing supports 1–240 printable ASCII characters with the [Android restrictions](../android/README.md#scope).

## Automation and isolation

Interactive mode asks before each agent action. For one headless task, use `--read-only` to inspect screens or `--auto` to allow input on disposable test machines.

```sh
./examples/computer/workspace/start.sh --read-only --headless --goal "Read the bill amount on Linux."
```

The guests have network access. Keep personal accounts and secrets off them. The VM uses 2 CPUs, 2 GiB of RAM and an 8 GiB sparse disk under `.cache/l`. It shares no host folders or SSH agent. The Linux desktop runs as an unprivileged account. The Linux driver passes text on stdin. For a dedicated physical phone, use the [Android example](../android/README.md).

Run `npm --prefix examples/computer test` for offline checks with fixtures. Set `WORKSPACE_LOCAL_TEST=1` with the local model running on port 18998 to also check the planner against sample tasks. To use already running guests and a local model on port 18998, run `node examples/computer/workspace/run.mjs`.
