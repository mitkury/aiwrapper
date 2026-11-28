import type {
  SpeechToSpeechAnyEventListener,
  SpeechToSpeechEvent,
  SpeechToSpeechEventListener,
  SpeechToSpeechEventType,
  SpeechToSpeechSession,
  SpeechToSpeechSessionOptions,
} from "./types.js";
import { speechToSpeechFunctionDeclarations } from "./live-lang-tools.js";

type Listener = (event: SpeechToSpeechEvent) => void;
type ListenerType = SpeechToSpeechEventType | "event";
type SpeechToSpeechSessionTransport = Pick<
  SpeechToSpeechSession,
  "appendAudio" | "endAudio" | "close" | "sendText" | "appendImage" | "sendToolResults" | "interrupt" | "truncateAudio"
>;

export async function createObservableSpeechToSpeechSession(
  options: SpeechToSpeechSessionOptions,
  createTransport: (
    options: SpeechToSpeechSessionOptions,
  ) => Promise<SpeechToSpeechSessionTransport>,
  supportsManualTools = false,
): Promise<SpeechToSpeechSession> {
  speechToSpeechFunctionDeclarations(options, supportsManualTools);
  const listeners = new Map<ListenerType, Set<Listener>>();
  let state: { status: "open" } | { status: "closed"; completion: Promise<void> } = { status: "open" };
  const dispatch = (event: SpeechToSpeechEvent): void => {
    const recipients = [
      options.onEvent,
      ...(listeners.get("event") ?? []),
      ...(listeners.get(event.type) ?? []),
    ];
    for (const listener of recipients) {
      if (state.status === "closed" || options.signal?.aborted) return;
      callListener(listener, event);
    }
  };
  const transport = await createTransport({ ...options, onEvent: dispatch });
  const assertOpen = () => {
    if (state.status === "closed") throw new Error("Speech-to-speech session is closed");
  };

  return {
    async appendAudio(frame) {
      assertOpen();
      await transport.appendAudio(frame);
    },
    ...(transport.endAudio ? {
      async endAudio() {
        assertOpen();
        await transport.endAudio!();
      },
    } : {}),
    ...(transport.sendText ? {
      async sendText(text, options) {
        assertOpen();
        await transport.sendText!(text, options);
      },
    } : {}),
    ...(transport.appendImage ? {
      async appendImage(image) {
        assertOpen();
        await transport.appendImage!(image);
      },
    } : {}),
    ...(transport.interrupt ? {
      async interrupt() {
        assertOpen();
        await transport.interrupt!();
      },
    } : {}),
    ...(transport.truncateAudio ? {
      async truncateAudio(position) {
        assertOpen();
        await transport.truncateAudio!(position);
      },
    } : {}),
    ...(transport.sendToolResults ? {
      async sendToolResults(results) {
        assertOpen();
        await transport.sendToolResults!(results);
      },
    } : {}),
    close() {
      if (state.status === "closed") return state.completion;
      // Publish the shared result before close can synchronously call back.
      let settle!: (result: Promise<void>) => void;
      const completion = new Promise<void>((resolve) => { settle = resolve; });
      state = { status: "closed", completion };
      listeners.clear();
      settle((async () => transport.close())());
      return completion;
    },
    addEventListener(type: ListenerType, listener: Listener) {
      if (state.status === "closed") return;
      const group = listeners.get(type) ?? new Set<Listener>();
      group.add(listener);
      listeners.set(type, group);
    },
    removeEventListener(type: ListenerType, listener: Listener) {
      listeners.get(type)?.delete(listener);
    },
  } as SpeechToSpeechSession;
}

function callListener(
  listener:
    | SpeechToSpeechAnyEventListener
    | SpeechToSpeechEventListener
    | undefined,
  event: SpeechToSpeechEvent,
): void {
  if (!listener) return;
  try {
    (listener as SpeechToSpeechAnyEventListener)(event);
  } catch {
    // Observers must not terminate a provider stream or block other observers.
  }
}
