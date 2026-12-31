# Android computer use

Give a local vision model a goal and an Android screen. Review each proposed action, or use `--auto` on a dedicated test device. The same driver controls an emulator or a phone over [Android Debug Bridge](https://developer.android.com/tools/adb). The model and controller run on the host. This first version needs an active connection and an awake, unlocked device.

## Try it without a device

Follow the [local model setup](../README.md#run-with-a-local-vision-model), including `npm --prefix examples/computer ci` and `cargo build --locked --example computer`. Run commands from the AIWrapper root.

```sh
./examples/computer/local.sh --android --practice
```

Click **Run agent** and approve the two taps. The goal is to open Display and turn on Dark theme. Practice uses a two-screen browser fixture. It exercises the real model and review UI and never connects to ADB.

## Boot a virtual phone

For an existing SDK, set `ANDROID_HOME` to the SDK root. If your emulator is already running, skip to the connection step.

To create an isolated Android 15 device on macOS or Linux, install the [Android command-line tools](https://developer.android.com/tools/sdkmanager), put `sdkmanager` on PATH and configure a JDK. Run the installer once and review the license when prompted.

```sh
./examples/computer/android/emulator.sh --install
./examples/computer/android/emulator.sh
```

With no SDK configured the installer uses `.cache/android-sdk`. The [emulator](https://developer.android.com/studio/run/emulator-commandline) uses a dedicated `aiwrapper_35` AVD in `.cache/android-user/avd`. It keeps its app data between runs. For a clean test, start this AVD with `-wipe-data` only if you intend to erase its data. Wait for the launcher, then open another terminal.

## Connect and drive

```sh
node examples/computer/android/run.mjs --list
./examples/computer/local.sh --android --serial emulator-5554
```

Replace `emulator-5554` with the listed serial. A single recognized emulator can omit `--serial`. For a physical phone use a spare device without personal accounts or a SIM. Enable developer options and USB debugging, connect by USB, authorize only your trusted computer on the handset and specify its serial. Disable debugging when finished. If the transport disconnects, restart the controller.

Try “Open Settings and find the Android version.” Review the marked target and press **Approve** for each action. **Escape** stops new actions. A dispatched gesture can still finish. While idle, tap, drag or hold the screen, use the navigation buttons, or type into a focused field. Edit the goal and run again to continue from the current screen.

For questions about the current screen, type the question in the goal field and press **Read screen**. This captures one screenshot and returns an answer. It cannot send taps, navigation or text to the device. Check important answers against the screenshot. The small model sometimes fills in missing details.

```sh
./examples/computer/local.sh --android --serial emulator-5554 --read "What is the page title?"
```

To run unattended on a disposable emulator, pass `--auto`. Add `--headless` and a goal to run one task and exit. Ctrl+C stops the run.

```sh
./examples/computer/local.sh --android --serial emulator-5554 --auto --headless \
  --steps 8 --goal "Go to the Home screen."
```

The final line reports the model's result. Exit code 0 means the model reported completion, 2 means blocked or out of steps, and 1 means an error or cancellation. Verify the result independently. For example, the model may stop on a downloaded APK before the app is installed. The default limit is 12 decisions, adjustable from 1 to 100.

## Scope

- AIWrapper sends a scaled screenshot, goal and six recent action summaries to local Qwen3-VL on loopback. The model chooses one action per observation. The driver maps coordinates to the actual screen, checks for changes and dispatches only supported input commands.
- Actions include tap, long press, swipe, select all, type, Back, Home, Recents, Enter, Delete and wait. Typing uses Android key events and accepts up to 240 printable ASCII characters, excluding literal `%s`. The agent must perform another input action between text entries to avoid appending the same text twice. Some keyboards and apps may handle punctuation differently.
- This is cross-app control. Screen text can mislead a model. The change check is approximate and there is a race before input. Automatic mode can make real changes. Keep sensitive accounts, credentials, payments and messages off test devices. Protected screens and lock screens may require manual intervention.
- No on-device service, custom firmware, persistent task scheduler or remote control port is installed. With an existing local model server, run `node examples/computer/android/run.mjs --serial ID` directly. Manual controls work without a model.

## Checks

```sh
npm --prefix examples/computer test
./examples/computer/local.sh --android-test
```

The second command also runs the local vision model and checks the actual practice screen after two taps. To exercise ADB separately, run the following against the unlocked example AVD, using its actual serial. The test opens Settings, presses Home and checks the foreground app and screenshot.

```sh
ANDROID_EMULATOR_TEST=emulator-5554 node --test --test-name-pattern 'real AIWrapper emulator' examples/computer/android/android.test.mjs
```
