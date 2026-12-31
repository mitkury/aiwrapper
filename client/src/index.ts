import { LiveRtc } from './live-rtc.js';
import { CascadePlayer, type Cursor, type PlaybackMoment } from './cascade-player.js';
import { camera, microphone, type CameraOptions, type MicStats } from './media.js';
import { Session, type Packet } from './transport.js';

export type { CameraOptions, MicStats, Packet, PlaybackMoment };
export type SessionConfig = {
	offline?: boolean;
	live?: boolean;
	/** Negotiate WebRTC audio and video with a compatible Rust host. */
	webRTC?: boolean;
	provider?: string;
	model?: string;
	instructions?: string;
	microphone?: boolean;
	sttModel?: string;
	tts?: 'openai' | 'elevenlabs' | 'deepgram';
	ttsModel?: string;
	voice?: string;
	listenerInstructions?: string;
	adaptiveInterruptions?: boolean;
	cameraContext?: 'latest' | 'recent';
	cameraFrameLimit?: number;
};
export type Transcript = {
	input: boolean;
	id?: string | null;
	text: string;
	final_result: boolean;
	text_output: boolean;
};
export type ForwardedFrame = { id: number; capturedAtMs: number; data: string };
type ProviderState = {
	kind: string;
	itemId?: string;
	id?: number;
	inputSampleRate?: number | null;
	continuousAudio?: boolean;
	textInput?: boolean;
	frameReceipts?: boolean;
	finalizeOnClose?: boolean;
	sdp?: string;
};
type ModelEvent =
	| ({ type: 'transcript' } & Transcript)
	| {
			type: 'audio';
			item_id?: string;
			content_index?: number;
			frame: { samples: number[]; sampleRate: number };
	  }
	| { type: 'provider-state'; state: ProviderState }
	| { type: 'response-started' | 'response-ended' | 'interrupted' }
	| { type: 'closed'; reason?: string };

type Events = {
	event: Packet;
	transcript: Transcript;
	error: Error;
	playback: PlaybackMoment;
	responding: boolean;
	playing: boolean;
	microphone: MicStats;
	level: number;
	frame: number;
	frameForwarded: ForwardedFrame;
};
export class SessionError extends Error {
	readonly stage?: 'speech' | 'language' | 'transcription' | 'live';
	readonly status?: number;
	readonly body?: unknown;
	constructor(packet: Packet) {
		super(String(packet.message || 'Session failed'));
		const { stage, status } = packet;
		if (stage === 'speech' || stage === 'language' || stage === 'transcription' || stage === 'live')
			this.stage = stage;
		if (typeof status === 'number') this.status = status;
		this.body = packet.body;
	}
}

/** One browser session. Create a fresh client to reconnect. */
export class AgentClient {
	private readonly session = new Session();
	private readonly listeners: { [K in keyof Events]: Set<(value: Events[K]) => void> } = {
		event: new Set(),
		transcript: new Set(),
		error: new Set(),
		playback: new Set(),
		responding: new Set(),
		playing: new Set(),
		microphone: new Set(),
		level: new Set(),
		frame: new Set(),
		frameForwarded: new Set()
	};
	private closing?: Promise<void>;
	private phase: 'new' | 'connecting' | 'active' | 'closed' = 'new';
	private config: SessionConfig = {};
	private player?: CascadePlayer;
	private rtc?: LiveRtc;
	private listening?: Promise<void>;
	private timer?: ReturnType<typeof setInterval>;
	private response = 0;
	private responding = false;
	private cursor?: Cursor;
	private input?: ProviderState;
	private pendingFrame?: ForwardedFrame;
	private mic?: AbortController;
	private track?: MediaStreamTrack;
	private video?: AbortController;
	private snapshot?: () => Promise<void>;
	private frame = 0;
	private started = 0;

	constructor(private readonly options: { url: string }) {}

	on<K extends keyof Events>(name: K, listener: (value: Events[K]) => void) {
		const listeners = this.listeners[name];
		listeners.add(listener);
		return () => listeners.delete(listener);
	}

	private emit<K extends keyof Events>(name: K, value: Events[K]) {
		this.listeners[name].forEach((listener) => listener(value));
	}

	private fail = (error: unknown) => {
		if (this.phase === 'closed') return;
		void this.close().catch(console.error);
		if (!this.listeners.error.size) console.error(error);
		this.emit('error', error instanceof Error ? error : new Error(String(error)));
	};

	async connect(config: SessionConfig = {}) {
		if (this.phase !== 'new') throw new Error('Create a new client to reconnect');
		this.phase = 'connecting';
		this.started = performance.now();
		this.config = { ...config };
		try {
			let sdp: string | undefined;
			if (config.webRTC) {
				if (!config.live) throw new Error('WebRTC requires a live session');
				this.rtc = new LiveRtc(this.session.signal, this.fail);
				sdp = await this.rtc.offer();
			} else {
				const player = new CascadePlayer(
					(cursor) => {
						if (this.phase === 'closed') return;
						if (!this.config.live) void this.command(cursor);
						else if (this.cursor?.item === cursor.item && this.cursor.index === cursor.index)
							this.cursor = cursor;
					},
					(moment) => this.emit('playback', moment)
				);
				this.player = player;
				await player.resume();
				this.session.signal.throwIfAborted();
				this.timer = setInterval(() => {
					player.poll();
					const active = !this.input?.continuousAudio || this.responding;
					this.emit('playing', active && player.bufferedSeconds > 0);
				}, 100);
			}
			const events = this.session.events(this.options.url, { ...this.config, sdp });
			while (this.phase === 'connecting') {
				const packet = await events.next();
				if (packet.done) throw new Error('Session ended before connecting');
				if (this.rtc && packet.value.type === 'model') {
					const event = packet.value.event as ModelEvent;
					if (event.type === 'provider-state' && event.state.kind === 'connected') {
						await this.rtc.accept(event.state.sdp);
						delete event.state.sdp;
					}
				}
				this.receive(packet.value);
				this.session.signal.throwIfAborted();
			}
			this.listening = this.listen(events);
			void this.listening.catch((error) => {
				this.listening = undefined;
				this.fail(error);
			});
		} catch (error) {
			await this.close().catch(console.error);
			throw error;
		}
	}

	private async listen(events: AsyncIterable<Packet>) {
		for await (const packet of events) {
			if (this.phase === 'closed' && this.input?.finalizeOnClose) {
				if (packet.type === 'finalized') return;
				if (packet.type === 'error') throw new SessionError(packet);
			} else this.receive(packet);
		}
	}

	private receive(packet: Packet) {
		if (this.phase === 'closed') return;
		if (packet.type === 'error') throw new SessionError(packet);
		if (packet.type === 'model') {
			const e = packet.event as ModelEvent;
			const state = e.type === 'provider-state' ? e.state : undefined;
			const live = this.config.live;
			if (e.type === 'closed') throw new Error(e.reason || 'Provider closed the session');
			if (state?.kind === 'connected') {
				const rate = state.inputSampleRate;
				if (rate != null && (!Number.isSafeInteger(rate) || rate <= 0))
					throw new Error('Invalid microphone sample rate');
				this.input = { ...state };
				this.phase = 'active';
			}
			if (
				state?.kind === 'frame-forwarded' &&
				this.pendingFrame &&
				state.id === this.pendingFrame.id
			) {
				const frame = this.pendingFrame;
				this.pendingFrame = undefined;
				this.emit('frameForwarded', frame);
			}
			if (e.type === 'transcript') this.emit('transcript', e);
			if (e.type === 'response-started') {
				this.setResponding(true);
				this.response++;
			}
			// Duplex audio can lead or trail captions and carry silence between replies.
			if (e.type === 'audio' && (this.responding || this.input?.continuousAudio)) {
				const item = e.item_id || `live-${this.response}`;
				const index = e.content_index ?? 0;
				if (live && e.item_id && (this.cursor?.item !== item || this.cursor.index !== index))
					this.cursor = { type: 'played', item, index, ms: 0 };
				this.player?.enqueue(item, index, e.frame.samples, e.frame.sampleRate);
			}
			if (e.type === 'interrupted') this.clearPlayback();
			if (live ? e.type === 'response-ended' : state?.kind === 'synthesis-complete') {
				this.setResponding(false);
				this.player?.finishReply();
			}
			if (!live && state?.kind === 'playback-stop-requested') {
				// Final render cursors must reach Rust before the stop acknowledgement.
				this.clearPlayback();
				void this.command({ type: 'playback-stopped', item: state.itemId });
			}
		}
		this.emit('event', packet);
	}

	private setResponding(active: boolean) {
		if (this.responding === active) return;
		this.responding = active;
		this.emit('responding', active);
		if (this.rtc) this.emit('playing', active);
	}

	private clearPlayback() {
		this.setResponding(false);
		this.player?.clear();
		if (this.config.live && this.config.provider === 'openai' && this.cursor)
			void this.command(this.cursor);
		this.cursor = undefined;
	}

	private active() {
		if (this.phase !== 'active') throw new Error('Session is not connected');
	}

	private command(value: unknown, streamingFrame = false) {
		const delivery = this.session.send(value, streamingFrame);
		delivery.catch(this.fail);
		return delivery;
	}

	async sendText(text: string) {
		this.active();
		if (this.input?.textInput === false) throw new Error('This session requires audio input');
		if (!text.trim()) throw new Error('Message is empty');
		this.clearPlayback();
		await this.command({ type: 'text', text });
	}

	async interrupt() {
		this.active();
		if (this.input?.continuousAudio) throw new Error('This session manages overlapping speech');
		this.clearPlayback();
		if (!this.config.live || this.config.provider === 'openai')
			await this.command({ type: 'interrupt' });
	}

	get queued() {
		return this.session.queued;
	}

	async enableMicrophone(stream?: MediaStream) {
		this.active();
		const rate = this.input?.inputSampleRate;
		if ((!this.rtc && !rate) || this.config.offline || this.config.microphone === false)
			throw new Error('Microphone disabled for this session');
		if (this.mic) throw new Error('Microphone already enabled');
		const mic = new AbortController();
		this.mic = mic;
		try {
			this.track = this.rtc
				? await this.rtc.enableMicrophone(mic.signal, stream)
				: await microphone(
						mic.signal,
						this.player!.context,
						rate!,
						stream,
						async (samples, rms) => {
							this.emit('level', rms);
							await this.command({
								type: 'audio',
								samples: Array.from(samples),
								playing: this.config.adaptiveInterruptions && this.player?.playing
							});
						},
						(stats) => this.emit('microphone', stats),
						this.fail
					);
			return this.track.getSettings();
		} catch (error) {
			mic.abort();
			this.mic = undefined;
			throw error;
		}
	}

	async setMuted(muted: boolean) {
		this.active();
		if (!this.track) throw new Error('Microphone is not enabled');
		this.track.enabled = !muted;
		this.player?.stopCue();
		if (muted && !this.config.live && !this.input?.continuousAudio) await this.endAudio();
	}

	async endAudio() {
		this.active();
		if (this.input?.continuousAudio) throw new Error('Use setMuted(true) to keep audio continuous');
		await this.command({ type: 'end-audio' });
	}

	playCue(frame: { samples: number[]; sampleRate: number }, ended: (seconds: number) => void) {
		return this.player?.playCue(frame.samples, frame.sampleRate, ended) ?? false;
	}

	enableCamera(options: CameraOptions = {}) {
		return this.startVideo(options, false);
	}
	shareScreen(options: Omit<CameraOptions, 'source'> = {}) {
		return this.startVideo(options, true);
	}

	private async startVideo(options: CameraOptions, screen: boolean) {
		this.active();
		this.stopCamera();
		const receipts = this.input?.frameReceipts === true;
		const video = new AbortController();
		this.video = video;
		const stop = () => {
			if (this.video === video) this.stopCamera();
		};
		try {
			if (this.rtc) return await this.rtc.enableCamera(video.signal, options, screen, stop);
			const snapshot = await camera(
				video.signal,
				{
					...options,
					screen,
					limitToOneFps: receipts || (this.config.live && this.config.provider === 'google')
				},
				async (data) => {
					if (this.pendingFrame) return;
					const id = ++this.frame;
					const capturedAtMs = Math.floor(performance.now() - this.started);
					const image = { type: 'image', data, mime: 'image/jpeg' };
					if (receipts) this.pendingFrame = { id, capturedAtMs, data };
					const timed = !this.config.live || receipts;
					await this.command(timed ? { ...image, id, capturedAtMs } : image, receipts);
					if (!video.signal.aborted) this.emit('frame', id);
				},
				stop,
				this.fail
			);
			if (!video.signal.aborted) this.snapshot = snapshot;
		} catch (error) {
			stop();
			throw error;
		}
	}

	async captureFrame() {
		await this.snapshot?.();
	}

	stopCamera() {
		this.video?.abort();
		this.video = undefined;
		this.snapshot = undefined;
	}

	close(): Promise<void> {
		return (this.closing ??= this.shutdown());
	}

	private async shutdown() {
		this.phase = 'closed';
		this.pendingFrame = undefined;
		clearInterval(this.timer);
		this.mic?.abort();
		this.stopCamera();
		const player = this.player;
		this.player = undefined;
		let timer: ReturnType<typeof setTimeout> | undefined;
		try {
			if (this.input?.finalizeOnClose && this.listening) {
				await Promise.race([
					Promise.all([this.session.send({ type: 'close' }), this.listening]),
					new Promise<never>((_, reject) => {
						timer = setTimeout(() => reject(new Error('Live session finalization timed out')), 3500);
					})
				]);
			}
		} finally {
			clearTimeout(timer);
			await Promise.all([this.session.close(), player?.close()]).finally(() =>
				this.setResponding(false)
			);
		}
	}
}
