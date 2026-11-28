import { emitUsage, type UsageHandler } from "../usage.js";
import {
  assertPcmFrame,
  createAbortError,
  decodeBase64Pcm,
  encodePcmAsBase64,
  linkAbortSignal,
  throwIfAborted,
} from "../speech/audio.js";
import type { PcmAudioFormat, PcmAudioFrame } from "../speech/types.js";
import {
  socketDataToText,
  type RealtimeSpeechWebSocket,
  type RealtimeSpeechWebSocketFactory,
} from "../speech/realtime-websocket.js";
import type {
  LiveAudioReference,
  LiveImageInput,
  LiveTextOptions,
  LiveToolResult,
  SpeechToSpeechProvider,
  SpeechToSpeechSession,
  SpeechToSpeechSessionOptions,
} from "./types.js";
import { createObservableSpeechToSpeechSession } from "./session-events.js";
import {
  executeSpeechToSpeechToolCall,
  parseSpeechToSpeechToolCall,
  serializeSpeechToSpeechToolResult,
} from "./live-lang-tools.js";
import type { LangToolExecutionResult } from "../lang/tool-execution.js";

type SocketEvent = {
  data?: unknown;
  error?: unknown;
  code?: unknown;
  reason?: unknown;
};

export type OpenAICompatibleRealtimeSpeechToSpeechConfig = {
  usageProvider?: string;
  model?: string;
  transcriptionModel?: string;
  onUsage?: UsageHandler;
  providerName: string;
  audioLabel: string;
  url: string;
  headers: Record<string, string>;
  createWebSocket: RealtimeSpeechWebSocketFactory;
  createSessionUpdate: (
    options: SpeechToSpeechSessionOptions,
  ) => Record<string, unknown>;
  recoverableServerErrors?: boolean;
  conversationControl?: boolean;
};

const pcm24k: PcmAudioFormat = {
  encoding: "pcm_s16le",
  channels: 1,
  sampleRate: 24000,
};

export class OpenAICompatibleRealtimeSpeechToSpeech implements SpeechToSpeechProvider {
  readonly inputFormat = pcm24k;
  readonly outputFormat = pcm24k;

  constructor(
    private readonly config: OpenAICompatibleRealtimeSpeechToSpeechConfig,
  ) {}

  async createSession(
    options: SpeechToSpeechSessionOptions = {},
  ): Promise<SpeechToSpeechSession> {
    return createObservableSpeechToSpeechSession(options, async (events) => {
      const session = new OpenAICompatibleRealtimeSpeechToSpeechSession(
        this.config,
        events,
      );
      try {
        await session.connect();
        if (!this.config.conversationControl) {
          return { appendAudio: session.appendAudio.bind(session), close: session.close.bind(session) };
        }
        return session;
      } catch (error) {
        await session.close();
        throw error;
      }
    }, this.config.conversationControl);
  }
}

class OpenAICompatibleRealtimeSpeechToSpeechSession {
  private readonly controller = new AbortController();
  private readonly unlinkAbort: () => void;
  private socket?: RealtimeSpeechWebSocket;
  private state: "connecting" | "open" | "closed" = "connecting";
  private configurationSent = false;
  // The server can finish generating while playback or tool handling is still active.
  private responsePhase: "idle" | "requested" | "generating" | "canceling" | "done" = "idle";
  private playback: "idle" | "active" | "interrupted" = "idle";
  private responseGeneration = 0;
  private manualContinuationGeneration = -1;
  private textResponsePending = false;
  private readonly manualCalls = new Map<string, { name: string; generation: number }>();
  private messageTask: Promise<void> = Promise.resolve();
  private readonly seenToolCallIds = new Set<string>();
  private readonly pendingToolCalls = new Map<
    string,
    Promise<LangToolExecutionResult>
  >();
  private resolveConfigured?: () => void;
  private rejectConfigured?: (error: Error) => void;

  private readonly onOpen = (): void => {
    if (this.configurationSent) return;
    try {
      this.send(this.provider.createSessionUpdate(this.session));
      this.configurationSent = true;
    } catch (error) {
      this.fail(toError(error));
    }
  };

  private readonly onMessage = (event: SocketEvent): void => {
    this.messageTask = this.messageTask
      .then(() => this.handleMessage(event.data))
      .catch((error) => this.fail(toError(error)));
  };

  private readonly onError = (event: SocketEvent): void => {
    this.fail(
      toError(
        event.error,
        `${this.provider.providerName} speech-to-speech failed`,
      ),
    );
  };

  private readonly onClose = (event: SocketEvent): void => {
    if (this.state === "closed") return;
    this.fail(providerCloseError(this.provider.providerName, event));
  };

  constructor(
    private readonly provider: OpenAICompatibleRealtimeSpeechToSpeechConfig,
    private readonly session: SpeechToSpeechSessionOptions,
  ) {
    this.unlinkAbort = linkAbortSignal(session.signal, this.controller);
    this.controller.signal.addEventListener(
      "abort",
      () => this.fail(createAbortError()),
      { once: true },
    );
  }

  async connect(): Promise<void> {
    throwIfAborted(this.controller.signal);
    const socket = await this.provider.createWebSocket(
      this.provider.url,
      this.provider.headers,
    );
    this.socket = socket;
    if (this.controller.signal.aborted) {
      socket.close();
      throw createAbortError();
    }
    socket.addEventListener("open", this.onOpen);
    socket.addEventListener("message", this.onMessage);
    socket.addEventListener("error", this.onError);
    socket.addEventListener("close", this.onClose);

    await new Promise<void>((resolve, reject) => {
      this.resolveConfigured = resolve;
      this.rejectConfigured = reject;
      if (socket.readyState === 1) {
        this.onOpen();
      } else if (socket.readyState !== 0) {
        reject(
          new Error(
            `${this.provider.providerName} speech-to-speech connection closed during setup`,
          ),
        );
      }
    });
  }

  async appendAudio(frame: PcmAudioFrame): Promise<void> {
    this.assertOpen();
    throwIfAborted(this.controller.signal);
    assertPcmFrame(frame);
    if (frame.sampleRate !== pcm24k.sampleRate) {
      throw new Error(
        `${this.provider.providerName} speech-to-speech requires ${pcm24k.sampleRate} Hz PCM and cannot accept ${frame.sampleRate} Hz without resampling`,
      );
    }
    if (frame.samples.length === 0) return;
    this.send({
      type: "input_audio_buffer.append",
      audio: encodePcmAsBase64(frame.samples),
    });
  }

  async sendText(text: string, options: LiveTextOptions = {}): Promise<void> {
    this.assertOpen();
    if (options.realtime && (options.role === "assistant" || options.turnComplete !== undefined)) {
      throw new Error("Realtime text must be user activity without turnComplete");
    }
    if (!text.trim()) return;
    this.send({ type: "conversation.item.create", item: {
      type: "message", role: options.role ?? "user",
      content: [{ type: options.role === "assistant" ? "output_text" : "input_text", text }],
    } });
    if (options.turnComplete === false) return;
    this.textResponsePending = true;
    if (this.responsePhase !== "idle" && this.responsePhase !== "done") {
      this.cancelResponse();
    } else {
      if (this.playback === "active") this.emitInterrupted();
      this.requestTextResponse();
    }
  }

  async appendImage(image: LiveImageInput): Promise<void> {
    this.assertOpen();
    assertImage(image);
    this.send(imageMessage([image]));
  }

  async interrupt(): Promise<void> {
    this.assertOpen();
    this.textResponsePending = false;
    if (this.responsePhase === "requested" ||
        (this.responsePhase === "generating" && this.playback === "active")) {
      this.cancelResponse();
    } else if (this.playback === "active") {
      this.emitInterrupted();
    }
  }

  async sendToolResults(results: LiveToolResult[]): Promise<void> {
    this.assertOpen();
    if (this.session.toolHandling !== "manual") throw new Error("Manual tool handling is not enabled");
    const ids = new Set<string>();
    for (const result of results) {
      const call = this.manualCalls.get(result.callId);
      if (!call || call.name !== result.name || ids.has(result.callId)) {
        throw new Error(`Unknown or duplicate live tool result: ${result.callId}`);
      }
      ids.add(result.callId);
      result.images?.forEach(assertImage);
    }
    for (const result of results) {
      this.send({ type: "conversation.item.create", item: {
        type: "function_call_output", call_id: result.callId,
        output: serializeSpeechToSpeechToolResult(result.result),
      } });
      // A function output is text only: its pictures follow it as an image message.
      if (result.images?.length) this.send(imageMessage(result.images));
      this.manualCalls.delete(result.callId);
    }
    this.continueManualResponse();
  }

  async truncateAudio(position: LiveAudioReference & { playedMs: number }): Promise<void> {
    this.assertOpen();
    const { itemId, contentIndex, playedMs } = position;
    if (typeof itemId !== "string" || !itemId.trim()
      || !Number.isInteger(contentIndex) || contentIndex < 0
      || !Number.isFinite(playedMs) || playedMs < 0) {
      throw new Error("Audio truncation requires an itemId, a non-negative contentIndex and finite non-negative playedMs");
    }
    this.send({ type: "conversation.item.truncate", item_id: itemId,
      content_index: contentIndex, audio_end_ms: Math.floor(playedMs) });
  }

  private cancelResponse(): void {
    if (this.responsePhase === "canceling") return;
    this.responsePhase = "canceling";
    this.send({ type: "response.cancel" });
    this.emitInterrupted();
  }

  private requestTextResponse(): void {
    this.textResponsePending = false;
    this.responsePhase = "requested";
    this.send({ type: "response.create" });
  }

  private continueManualResponse(): void {
    if (this.responsePhase !== "done" || this.playback === "interrupted" || this.seenToolCallIds.size === 0
      || this.manualContinuationGeneration === this.responseGeneration) return;
    if ([...this.manualCalls.values()].some(call => call.generation === this.responseGeneration)) return;
    this.manualContinuationGeneration = this.responseGeneration;
    this.playback = "idle";
    this.responsePhase = "requested";
    this.send({ type: "response.create" });
  }

  private cancelManualCalls(): void {
    const callIds = [...this.manualCalls].filter(([, call]) => call.generation === this.responseGeneration).map(([id]) => id);
    for (const id of callIds) this.manualCalls.delete(id);
    if (callIds.length) this.session.onEvent?.({ type: "tool-calls-canceled", callIds });
  }

  async close(): Promise<void> {
    this.terminate(createAbortError());
  }

  private terminate(error: Error): void {
    if (this.state === "closed") return;
    this.state = "closed";
    this.rejectConfigured?.(error);
    this.resolveConfigured = undefined;
    this.rejectConfigured = undefined;
    this.controller.abort();
    this.pendingToolCalls.clear();
    this.manualCalls.clear();
    this.seenToolCallIds.clear();
    this.unlinkAbort();
    this.cleanupSocket();
    this.socket?.close();
  }

  private async handleMessage(data: unknown): Promise<void> {
    const text = await socketDataToText(data);
    if (this.state === "closed") return;
    const event = JSON.parse(text) as Record<string, unknown>;
    const typeForUsage = event.type;
    const responseForUsage = event.response as { id?: string; model?: string; usage?: unknown } | undefined;
    const providerForUsage = this.provider.usageProvider ?? "openai-compatible";
    const handler = this.session.onUsage ?? this.provider.onUsage;
    if (typeForUsage === "response.done") emitUsage(handler, providerForUsage, responseForUsage?.model ?? this.provider.model ?? "unknown", "live", responseForUsage?.usage, responseForUsage?.id,
      responseForUsage?.id ? `${providerForUsage}:live:${responseForUsage.id}` : undefined);
    if (typeForUsage === "conversation.item.input_audio_transcription.completed") {
      const id = typeof event.item_id === "string" ? event.item_id : undefined;
      emitUsage(handler, providerForUsage, this.provider.transcriptionModel ?? "unknown", "transcription", event.usage, id, id ? `${providerForUsage}:transcription:${id}` : undefined);
    }

    const type = typeof event.type === "string" ? event.type : "";

    if (type === "session.updated") {
      this.state = "open";
      this.resolveConfigured?.();
      this.resolveConfigured = undefined;
      this.rejectConfigured = undefined;
      return;
    }
    if (type === "response.created") {
      this.responseGeneration += 1;
      this.seenToolCallIds.clear();
      if (this.responsePhase === "canceling") {
        this.playback = "interrupted";
      } else {
        this.responsePhase = "generating";
        this.playback = "active";
        this.session.onEvent?.({ type: "response-start" });
      }
      return;
    }
    if (
      type === "response.output_audio.delta" ||
      type === "response.audio.delta"
    ) {
      if (this.playback !== "interrupted" && typeof event.delta === "string" && event.delta) {
        this.session.onEvent?.({
          type: "output-audio",
          ...(this.provider.conversationControl && typeof event.item_id === "string" && event.item_id
            && typeof event.content_index === "number" && Number.isInteger(event.content_index) && event.content_index >= 0
            ? { playback: { itemId: event.item_id, contentIndex: event.content_index } } : {}),
          frame: {
            ...pcm24k,
            samples: decodeBase64Pcm(event.delta, this.provider.audioLabel),
          },
        });
      }
      return;
    }
    if (type === "conversation.item.input_audio_transcription.delta") {
      this.emitTranscript("input-transcript", "delta", event.delta, event.item_id);
      return;
    }
    if (type === "conversation.item.input_audio_transcription.completed") {
      this.emitTranscript(
        "input-transcript",
        "final",
        event.transcript,
        event.item_id,
      );
      return;
    }
    if (type === "conversation.item.input_audio_transcription.failed") {
      const error = objectValue(event.error);
      this.session.onEvent?.({
        type: "input-transcript-failed",
        ...(typeof event.item_id === "string" ? { id: event.item_id } : {}),
        error: new Error(typeof error?.message === "string" ? error.message : "Input audio transcription failed"),
      });
      return;
    }
    if (
      type === "response.output_audio_transcript.delta" ||
      type === "response.audio_transcript.delta"
    ) {
      this.emitTranscript("output-transcript", "delta", event.delta);
      return;
    }
    if (
      type === "response.output_audio_transcript.done" ||
      type === "response.audio_transcript.done"
    ) {
      this.emitTranscript(
        "output-transcript",
        "final",
        event.transcript,
        event.item_id,
      );
      return;
    }
    if (type === "input_audio_buffer.speech_started") {
      if (this.provider.conversationControl) this.session.onEvent?.({
        type: "input-speech-start",
        ...(typeof event.item_id === "string" ? { id: event.item_id } : {}),
      });
      if (this.playback === "active") this.emitInterrupted();
      return;
    }
    if (type === "output_audio_buffer.cleared") {
      this.emitInterrupted();
      return;
    }
    if (type === "response.function_call_arguments.done") {
      this.queueToolCall(
        parseSpeechToSpeechToolCall(
          event.call_id,
          event.name,
          event.arguments,
        ),
      );
      return;
    }
    if (type === "response.output_item.done") {
      const item = objectValue(event.item);
      if (item?.type === "function_call") {
        this.queueToolCall(
          parseSpeechToSpeechToolCall(
            item.call_id,
            item.name,
            item.arguments,
          ),
        );
      }
      return;
    }
    if (type === "response.done") {
      const response = event.response as
        | {
            status?: unknown;
            output?: unknown;
            status_details?: {
              error?: { message?: unknown };
            } | null;
          }
        | undefined;
      this.responsePhase = "done";
      if (response?.status === "cancelled" || response?.status === "failed") {
        this.pendingToolCalls.clear();
        this.cancelManualCalls();
      } else {
        this.queueResponseToolCalls(response?.output);
      }
      if (response?.status === "cancelled") this.emitInterrupted();
      else if (response?.status === "failed") {
        this.emitError(
          new Error(
            typeof response.status_details?.error?.message === "string"
              ? response.status_details.error.message
              : `${this.provider.providerName} realtime response failed`,
          ),
        );
      } else if (this.session.toolHandling === "manual" && this.seenToolCallIds.size > 0) {
        this.continueManualResponse();
        if (this.textResponsePending) this.requestTextResponse();
        return;
      } else if (this.pendingToolCalls.size > 0) {
        void this.completeToolCalls(this.responseGeneration).catch((error) =>
          this.fail(toError(error))
        );
        return;
      } else if (this.playback !== "interrupted") {
        this.session.onEvent?.({ type: "response-end" });
      }
      if (this.playback === "active") this.playback = "idle";
      if (this.textResponsePending) this.requestTextResponse();
      return;
    }
    if (type === "error") {
      const providerError = event.error as { message?: unknown } | undefined;
      const error = new Error(
        typeof providerError?.message === "string"
          ? providerError.message
          : `${this.provider.providerName} speech-to-speech returned an error`,
      );
      if (
        this.state === "connecting" ||
        !this.provider.recoverableServerErrors
      ) {
        this.fail(error);
      } else {
        this.emitError(error);
      }
    }
  }

  private emitTranscript(
    type: "input-transcript" | "output-transcript",
    transcriptType: "delta" | "final",
    value: unknown,
    id?: unknown,
  ): void {
    if (type === "output-transcript" && this.playback === "interrupted") return;
    if (typeof value !== "string" || (!value && transcriptType !== "final")) return;
    this.session.onEvent?.({
      type,
      transcript: {
        type: transcriptType,
        text: value,
        ...(typeof id === "string" && id ? { id } : {}),
      },
    });
  }

  private emitInterrupted(): void {
    if (this.playback === "interrupted") return;
    if (this.playback === "idle" && this.responsePhase !== "requested" && this.responsePhase !== "canceling") return;
    this.playback = "interrupted";
    this.session.onEvent?.({ type: "response-interrupted" });
  }

  private emitError(error: Error): void {
    this.session.onEvent?.({ type: "error", error });
  }

  private queueResponseToolCalls(value: unknown): void {
    if (!Array.isArray(value)) return;
    for (const rawItem of value) {
      const item = objectValue(rawItem);
      if (item?.type !== "function_call") continue;
      this.queueToolCall(
        parseSpeechToSpeechToolCall(
          item.call_id,
          item.name,
          item.arguments,
        ),
      );
    }
  }

  private queueToolCall(
    call: ReturnType<typeof parseSpeechToSpeechToolCall>,
  ): void {
    if (!call || this.playback === "interrupted" || this.seenToolCallIds.has(call.callId)) return;
    this.seenToolCallIds.add(call.callId);
    if (this.session.toolHandling === "manual") {
      this.manualCalls.set(call.callId, { name: call.name, generation: this.responseGeneration });
      this.session.onEvent?.({ type: "tool-call", call });
      return;
    }
    const task = executeSpeechToSpeechToolCall(
      this.session,
      call,
      this.controller.signal,
    );
    // Arguments can arrive before response.done. Observe failure immediately,
    // even if the provider never sends the response completion message.
    void task.catch((error) => this.fail(toError(error)));
    this.pendingToolCalls.set(call.callId, task);
  }

  private async completeToolCalls(generation: number): Promise<void> {
    const calls = [...this.pendingToolCalls.values()];
    this.pendingToolCalls.clear();
    const results = await Promise.all(calls);
    throwIfAborted(this.controller.signal);
    for (const result of results) {
      this.send({
        type: "conversation.item.create",
        item: {
          type: "function_call_output",
          call_id: result.callId,
          output: serializeSpeechToSpeechToolResult(result.result),
        },
      });
    }
    // A newer turn or a barge-in supersedes this continuation. Tool outputs
    // still belong in history, but must not restart an interrupted response.
    if (generation === this.responseGeneration && this.playback !== "interrupted") {
      this.playback = "idle";
      this.responsePhase = "requested";
      this.send({ type: "response.create" });
    }
  }

  private send(event: Record<string, unknown>): void {
    if (!this.socket || this.socket.readyState !== 1) {
      throw new Error(
        `${this.provider.providerName} speech-to-speech connection is not open`,
      );
    }
    this.socket.send(JSON.stringify(event));
  }

  private fail(error: Error): void {
    const shouldNotify = this.state === "open" && error.name !== "AbortError";
    this.terminate(error);
    if (shouldNotify) {
      try {
        this.emitError(error);
      } catch {
        // A consumer callback must not prevent connection cleanup.
      }
    }
  }

  private assertOpen(): void {
    if (this.state !== "open") {
      throw new Error(`Speech-to-speech session is ${this.state}`);
    }
  }

  private cleanupSocket(): void {
    this.socket?.removeEventListener("open", this.onOpen);
    this.socket?.removeEventListener("message", this.onMessage);
    this.socket?.removeEventListener("error", this.onError);
    this.socket?.removeEventListener("close", this.onClose);
  }
}

function objectValue(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === "object"
    ? value as Record<string, unknown>
    : undefined;
}

function providerCloseError(providerName: string, event: SocketEvent): Error {
  const code = typeof event.code === "number" ? String(event.code) : "";
  const reason = typeof event.reason === "string" ? event.reason.trim() : "";
  const details = [code, reason].filter(Boolean).join(": ");
  return new Error(
    `${providerName} speech-to-speech connection closed${details ? ` (${details})` : ""}`,
  );
}

function toError(
  value: unknown,
  fallback = "Realtime speech-to-speech failed",
): Error {
  return value instanceof Error ? value : new Error(fallback);
}

function assertImage(image: LiveImageInput): void {
  if (!image.data || !["image/jpeg", "image/png"].includes(image.mimeType)) {
    throw new Error("Live images require base64 JPEG or PNG data");
  }
}

function imageMessage(images: LiveImageInput[]) {
  return { type: "conversation.item.create", item: {
    type: "message", role: "user",
    content: images.map((image) => ({ type: "input_image", image_url: `data:${image.mimeType};base64,${image.data}` })),
  } };
}
