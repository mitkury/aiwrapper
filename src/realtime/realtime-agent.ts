import { Agent } from "../agents/agent.js";
import { ChatAgent } from "../agents/ChatAgent.js";
import type { LanguageProvider } from "../lang/language-provider.js";
import {
  LangMessage,
  type LangContentImage,
  type LangMessageItem,
  type LangMessageItemImage,
  type LangMessages,
  type LangTool,
} from "../lang/messages.js";
import { isAbortError, normalizeError } from "../errors.js";
import { encodeBytesAsBase64 } from "../base64.js";
import type {
  PcmAudioFrame,
  SpeechToTextProvider,
  SpeechToTextSession,
  TextToSpeechProvider,
  TranscriptEvent,
} from "../speech/types.js";
import {
  StreamingTextSegmenter,
  type StreamingTextSegmenterOptions,
} from "./text-segmenter.js";
import type { RealtimeAgentEvent } from "./types.js";

export type RealtimeAgentOptions = {
  speechToText: SpeechToTextProvider;
  textToSpeech: TextToSpeechProvider;
  instructions?: string;
  tools?: LangTool[];
  maxIterations?: number;
  textSegmenter?: StreamingTextSegmenterOptions;
};

type InterruptedReason = Extract<
  RealtimeAgentEvent,
  { type: "interrupted" }
>["reason"];

type Connection =
  | { phase: "idle" | "connecting" | "closing" | "closed" }
  | { phase: "connected"; session: SpeechToTextSession };

type ResponseTask = Promise<LangMessages | undefined>;
// The tail may include turns queued behind the response currently speaking.
type ResponseQueue =
  | { phase: "idle" | "queued"; tail: ResponseTask }
  | { phase: "responding"; controller: AbortController; tail: ResponseTask };

export class RealtimeAgent extends Agent<
  void,
  LangMessages,
  RealtimeAgentEvent
> {
  private readonly chatAgent: ChatAgent;
  private readonly speechToText: SpeechToTextProvider;
  private readonly textToSpeech: TextToSpeechProvider;
  private readonly segmenterOptions?: StreamingTextSegmenterOptions;
  private connection: Connection = { phase: "idle" };
  private latestImage?: LangContentImage;
  private responses: ResponseQueue = {
    phase: "idle",
    tail: Promise.resolve(undefined),
  };
  private resolveClosed!: () => void;
  private readonly closeRequested = new Promise<void>((resolve) => {
    this.resolveClosed = resolve;
  });
  private resolveConnected!: () => void;
  private readonly connected = new Promise<void>((resolve) => {
    this.resolveConnected = resolve;
  });
  private settleRun!: (result: Promise<LangMessages>) => void;
  private readonly completion = new Promise<LangMessages>((resolve) => {
    this.settleRun = resolve;
  });
  private finalTranscriptCount = 0;
  private speechEndedAt?: number;

  constructor(language: LanguageProvider, options: RealtimeAgentOptions) {
    super();
    this.speechToText = options.speechToText;
    this.textToSpeech = options.textToSpeech;
    this.segmenterOptions = options.textSegmenter;
    this.chatAgent = new ChatAgent(language, {
      tools: options.tools,
      maxIterations: options.maxIterations,
    });
    this.chatAgent.messages.instructions = options.instructions;
  }

  get messages(): LangMessages {
    return this.chatAgent.messages;
  }

  async connect(options: { signal?: AbortSignal } = {}): Promise<void> {
    await Promise.race([this.start(undefined, options), this.connected]);
  }

  override async run(
    input?: void,
    options?: { signal?: AbortSignal },
  ): Promise<LangMessages> {
    return this.start(input, options);
  }

  private start(
    input?: void,
    options?: { signal?: AbortSignal },
  ): Promise<LangMessages> {
    if (this.connection.phase !== "idle")
      throw new Error("RealtimeAgent has already been started");
    this.connection = { phase: "connecting" };
    // close() can observe completion even from a synchronous "running" listener.
    this.settleRun(super.run(input, options));
    return this.completion;
  }

  async sendAudio(frame: PcmAudioFrame): Promise<void> {
    if (this.connection.phase !== "connected")
      throw new Error("RealtimeAgent is not connected");
    await this.connection.session.appendAudio(frame);
  }

  async commitAudio(): Promise<LangMessages> {
    if (this.connection.phase !== "connected")
      throw new Error("RealtimeAgent is not connected");
    const connection = this.connection;
    const before = this.finalTranscriptCount;
    const result = await connection.session.commit();
    if (this.connection !== connection) return this.messages;
    // Providers normally invoke onTranscript before commit resolves. Keep this
    // fallback for custom providers that only return the committed transcript.
    if (result.text.trim() && this.finalTranscriptCount === before) {
      this.handleTranscript({ type: "final", ...result });
    }
    return (await this.responses.tail) ?? this.messages;
  }

  async sendText(text: string): Promise<LangMessages> {
    const normalized = text.trim();
    if (!normalized)
      throw new Error("RealtimeAgent text input cannot be empty");
    this.emit({
      type: "transcript",
      speaker: "user",
      text: normalized,
      final: true,
    });
    return (await this.queueResponse(normalized)) ?? this.messages;
  }

  setImage(image: LangContentImage | undefined): void {
    this.latestImage = image;
  }

  interrupt(reason: InterruptedReason = "manual"): void {
    if (
      this.responses.phase !== "responding" ||
      this.responses.controller.signal.aborted
    )
      return;
    this.responses.controller.abort();
    this.emit({ type: "interrupted", reason });
  }

  async close(): Promise<LangMessages> {
    if (this.connection.phase === "idle")
      throw new Error("RealtimeAgent has not been started");
    this.requestClose();
    return this.completion;
  }

  private requestClose(): void {
    if (
      this.connection.phase !== "connecting" &&
      this.connection.phase !== "connected"
    )
      return;
    this.connection = { phase: "closing" };
    this.interrupt("closed");
    this.resolveClosed();
  }

  protected async runInternal(
    _input?: void,
    options?: { signal?: AbortSignal },
  ): Promise<LangMessages> {
    const handleAbort = () => this.requestClose();
    try {
      options?.signal?.throwIfAborted();
      options?.signal?.addEventListener("abort", handleAbort, { once: true });
      const session = await this.speechToText.createSession({
        signal: options?.signal,
        onTranscript: (event) => this.handleTranscript(event),
        onSpeechActivity: (event) => {
          if (
            this.connection.phase !== "connected" &&
            this.connection.phase !== "connecting"
          )
            return;
          const active = event.type === "start";
          this.emit({ type: "speech", speaker: "user", active });
          if (active) {
            this.speechEndedAt = undefined;
            this.interrupt("user_speech");
          } else {
            this.speechEndedAt = performance.now();
          }
        },
      });
      try {
        if (this.connection.phase === "closing") {
          const error = new Error("RealtimeAgent was closed while connecting");
          error.name = "AbortError";
          throw error;
        }
        this.connection = { phase: "connected", session };
        this.resolveConnected();
        this.emit({ type: "connected" });
        await this.closeRequested;
      } finally {
        try {
          await session.close();
        } finally {
          options?.signal?.throwIfAborted();
        }
      }
      await this.responses.tail.catch(() => undefined);
      options?.signal?.throwIfAborted();
      this.emit({ type: "finished", output: this.messages });
      return this.messages;
    } finally {
      this.requestClose();
      this.connection = { phase: "closed" };
      options?.signal?.removeEventListener("abort", handleAbort);
    }
  }

  private handleTranscript(event: TranscriptEvent): void {
    if (
      this.connection.phase !== "connected" &&
      this.connection.phase !== "connecting"
    )
      return;
    const final = event.type === "final";
    if (!final) {
      if (event.text) {
        this.emit({
          type: "transcript",
          speaker: "user",
          text: event.text,
          final: false,
        });
      }
      return;
    }
    const speechEndedAt = this.speechEndedAt;
    this.speechEndedAt = undefined;
    const text = event.text.trim();
    if (!text) return;
    this.emit({ type: "transcript", speaker: "user", text, final: true });
    if (speechEndedAt !== undefined) {
      this.emit({
        type: "latency",
        stage: "stt_final",
        milliseconds: performance.now() - speechEndedAt,
      });
    }
    this.finalTranscriptCount += 1;
    void this.queueResponse(text).catch(() => undefined);
  }

  private queueResponse(text: string): Promise<LangMessages | undefined> {
    if (
      this.connection.phase === "closing" ||
      this.connection.phase === "closed"
    )
      return Promise.resolve(undefined);
    const previous = this.responses;
    const task = previous.tail
      .catch(() => undefined)
      .then(() => {
        if (
          this.connection.phase === "closing" ||
          this.connection.phase === "closed"
        )
          return;
        const controller = new AbortController();
        this.responses = {
          phase: "responding",
          controller,
          tail: this.responses.tail,
        };
        return this.respond(text, controller);
      })
      .catch((error) => {
        if (isAbortError(error)) return undefined;
        this.emit({ type: "error", error: normalizeError(error) });
        throw error;
      })
      .finally(() => {
        const tail = this.responses.tail;
        this.responses = { phase: tail === task ? "idle" : "queued", tail };
      });
    if (previous.phase === "responding") {
      this.responses = { ...previous, tail: task };
      this.interrupt("new_turn");
    } else {
      this.responses = { phase: "queued", tail: task };
    }
    return task;
  }

  private async respond(
    text: string,
    controller: AbortController,
  ): Promise<LangMessages> {
    const segmenter = new StreamingTextSegmenter(this.segmenterOptions);
    const turnStartedAt = performance.now();
    let firstTokenReported = false;
    let firstTtsInputReported = false;
    let firstAudioReported = false;
    let streamIndex = -1;
    let streamedText = "";
    let speechTail = Promise.resolve();
    const createStreamingSession =
      this.textToSpeech.createStreamingSession?.bind(this.textToSpeech);
    const streamingSession = createStreamingSession?.({
      signal: controller.signal,
    });
    let streamingWriteTail = Promise.resolve();

    const reportTtsInput = () => {
      if (firstTtsInputReported) return;
      firstTtsInputReported = true;
      this.emit({
        type: "latency",
        stage: "tts_input",
        milliseconds: performance.now() - turnStartedAt,
      });
    };

    const emitAudio = (frame: PcmAudioFrame) => {
      if (!firstAudioReported) {
        firstAudioReported = true;
        this.emit({
          type: "latency",
          stage: "tts_first_audio",
          milliseconds: performance.now() - turnStartedAt,
        });
        this.emit({ type: "speech", speaker: "assistant", active: true });
      }
      this.emit({ type: "audio", frame });
    };

    const streamingAudio = streamingSession
      ? (async () => {
          const session = await streamingSession;
          for await (const frame of session) {
            if (controller.signal.aborted) return;
            emitAudio(frame);
          }
        })()
      : undefined;
    void streamingAudio?.catch(() => undefined);

    const speak = (segment: string) => {
      reportTtsInput();
      const iterator = this.textToSpeech
        .speak(segment, {
          signal: controller.signal,
        })
        [Symbol.asyncIterator]();
      // Start the provider request now, while the preceding sentence is still
      // playing. Audio remains ordered by speechTail below.
      const firstFrame = iterator.next();
      void firstFrame.catch(() => undefined);
      speechTail = speechTail.then(async () => {
        try {
          if (controller.signal.aborted) return;
          this.emit({ type: "speech", speaker: "assistant", active: true });
          let next = await firstFrame;
          while (!next.done) {
            const frame = next.value;
            if (controller.signal.aborted) return;
            emitAudio(frame);
            next = await iterator.next();
          }
        } finally {
          if (controller.signal.aborted) {
            void iterator.return?.().catch(() => undefined);
          }
        }
      });
    };

    const unsubscribe = this.chatAgent.subscribe((event) => {
      if (event.type !== "streaming" || event.data.msg.role !== "assistant")
        return;
      if (event.data.idx !== streamIndex) {
        streamIndex = event.data.idx;
        streamedText = "";
      }
      const textNow = event.data.msg.text;
      const delta = textNow.startsWith(streamedText)
        ? textNow.slice(streamedText.length)
        : textNow;
      streamedText = textNow;
      if (!delta) return;
      if (!firstTokenReported) {
        firstTokenReported = true;
        this.emit({
          type: "latency",
          stage: "llm_first_token",
          milliseconds: performance.now() - turnStartedAt,
        });
      }
      this.emit({
        type: "transcript",
        speaker: "assistant",
        text: delta,
        final: false,
      });
      const segments = segmenter.push(delta);
      if (streamingSession) {
        reportTtsInput();
        streamingWriteTail = streamingWriteTail.then(async () => {
          const session = await streamingSession;
          if (!controller.signal.aborted) {
            session.appendText(delta);
            if (segments.length > 0) session.flush();
          }
        });
        void streamingWriteTail.catch(() => undefined);
      } else {
        for (const segment of segments) speak(segment);
      }
    });

    try {
      this.removeHistoricImages();
      const input = await this.buildUserMessage(text);
      this.emit({
        type: "latency",
        stage: "input_ready",
        milliseconds: performance.now() - turnStartedAt,
      });
      const output = await this.chatAgent.run([input], {
        signal: controller.signal,
      });
      if (!controller.signal.aborted) {
        if (streamingSession) {
          segmenter.flush();
          await streamingWriteTail;
          (await streamingSession).endInput();
          await streamingAudio;
        } else {
          for (const segment of segmenter.flush()) speak(segment);
          await speechTail;
        }
        if (controller.signal.aborted) return output;
        this.emit({ type: "speech", speaker: "assistant", active: false });
        this.emit({
          type: "transcript",
          speaker: "assistant",
          text: output.answer,
          final: true,
        });
        this.emit({
          type: "latency",
          stage: "turn_complete",
          milliseconds: performance.now() - turnStartedAt,
        });
        this.emit({ type: "turn_complete", output });
      }
      return output;
    } finally {
      unsubscribe();
      segmenter.clear();
      if (streamingSession) {
        await streamingSession
          .then((session) => session.close())
          .catch(() => undefined);
      }
    }
  }

  private removeHistoricImages(): void {
    for (const message of this.chatAgent.messages) {
      if (message.role !== "user") continue;
      message.items = message.items.filter((item) => item.type !== "image");
    }
  }

  private async buildUserMessage(text: string): Promise<LangMessage> {
    const items: LangMessageItem[] = [{ type: "text", text }];
    if (this.latestImage) items.push(await imageMessageItem(this.latestImage));
    return new LangMessage("user", items);
  }
}

async function imageMessageItem(
  image: LangContentImage,
): Promise<LangMessageItemImage> {
  switch (image.kind) {
    case "url":
      return { type: "image", url: image.url };
    case "base64":
      return { type: "image", base64: image.base64, mimeType: image.mimeType };
    case "bytes":
      return {
        type: "image",
        base64: encodeBytesAsBase64(image.bytes),
        mimeType: image.mimeType,
      };
    case "blob":
      return {
        type: "image",
        base64: encodeBytesAsBase64(await image.blob.arrayBuffer()),
        mimeType: image.mimeType || image.blob.type || undefined,
      };
  }
}
