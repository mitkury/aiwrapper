/** Browser-owned playback cursors; queued audio is never reported as played. */
export type Cursor = { type: 'played'; item: string; index: number; ms: number };
type Chunk = {
	source: AudioBufferSourceNode;
	start: number;
	samples: number;
	rate: number;
	offset: number;
	item: string;
	index: number;
	observed: boolean;
};
export type PlaybackMoment = { item: string; kind: 'start' | 'end' | 'stop'; at: number };
export class CascadePlayer {
	readonly context = new AudioContext();
	private next = 0;
	private chunks = new Set<Chunk>();
	private cursors = new Map<string, Cursor>();
	private segments = new Map<string, { samples: number }>();
	private bufferedBytes = 0;
	private cue?: AudioBufferSourceNode;
	constructor(
		private report: (cursor: Cursor) => void,
		private moment: (event: PlaybackMoment) => void = () => {}
	) {}
	/** Observe the render clock, not the time an audio packet was received. */
	poll() {
		this.observePlayback();
		this.flushCursors();
	}
	private flushCursors() {
		for (const cursor of this.cursors.values()) this.report(cursor);
		this.cursors.clear();
	}
	private observePlayback() {
		if (this.context.state !== 'running') return;
		for (const chunk of this.chunks) {
			if (this.context.currentTime < chunk.start) break;
			if (!chunk.observed) {
				chunk.observed = true;
				this.moment({ item: chunk.item, kind: 'start', at: this.wallTime(chunk.start) });
			}
		}
	}
	private wallTime(audioTime: number) {
		return performance.now() - Math.max(0, this.context.currentTime - audioTime) * 1000;
	}
	get bufferedSeconds() {
		return Math.max(0, this.next - this.context.currentTime);
	}
	get playing() {
		if (this.context.state !== 'running') return false;
		const now = this.context.currentTime;
		for (const chunk of this.chunks) {
			if (now >= chunk.start && now < chunk.start + chunk.samples / chunk.rate) return true;
		}
		return false;
	}
	async resume() {
		await this.context.resume();
	}
	// Listening sounds have no assistant item or playback cursor in Cascade.
	playCue(samples: number[], rate: number, onEnd: (seconds: number) => void) {
		if (this.cue || this.bufferedSeconds || this.context.state !== 'running') return false;
		const buffer = this.context.createBuffer(1, samples.length, rate);
		buffer.copyToChannel(
			Float32Array.from(samples, (s) => (s / 32768) * 0.65),
			0
		);
		const source = this.context.createBufferSource();
		source.buffer = buffer;
		source.connect(this.context.destination);
		const start = this.context.currentTime;
		source.onended = () => {
			source.disconnect();
			if (this.cue === source) this.cue = undefined;
			onEnd(Math.min(buffer.duration, this.context.currentTime - start));
		};
		source.start();
		this.cue = source;
		return true;
	}
	stopCue() {
		this.cue?.stop();
		this.cue = undefined;
	}
	enqueue(item: string, index: number, samples: number[], rate: number) {
		if (!samples.length) return;
		this.stopCue();
		// Synthesis routinely runs faster than playback. Bound a burst of speech,
		// rather than treating an ordinary answer longer than ten seconds as fatal.
		// Only prime an empty queue. Adding lead time to a continuation
		// would insert a gap even when the next packet arrived in time.
		const now = this.context.currentTime;
		const start = this.next > now ? this.next : now + 0.015;
		const bytes = samples.length * Float32Array.BYTES_PER_ELEMENT;
		if (
			start + samples.length / rate - now > 120 ||
			this.bufferedBytes + bytes > 16 * 1024 * 1024 ||
			this.chunks.size >= 4096
		)
			throw new Error('Playback buffer limit reached. Reconnect to start a new session.');
		const key = `${item}:${index}`;
		const segment = this.segments.get(key) ?? { samples: 0 };
		const offset = segment.samples;
		segment.samples += samples.length;
		this.segments.set(key, segment);
		const buffer = this.context.createBuffer(1, samples.length, rate);
		buffer.copyToChannel(
			Float32Array.from(samples, (s) => s / 32768),
			0
		);
		const source = this.context.createBufferSource();
		source.buffer = buffer;
		source.connect(this.context.destination);
		const chunk = {
			source,
			start,
			samples: samples.length,
			rate,
			offset,
			item,
			index,
			observed: false
		};
		this.chunks.add(chunk);
		this.bufferedBytes += bytes;
		source.onended = () => {
			this.observePlayback();
			if (!this.chunks.delete(chunk)) return;
			this.bufferedBytes -= bytes;
			source.disconnect();
			// A short reply can have hundreds of chunks. Progress is cumulative
			// per segment, so send it on the playback clock and flush the last chunk.
			const end = offset + samples.length;
			const ms = Math.floor((end * 1000) / rate);
			if (ms > (this.cursors.get(key)?.ms ?? -1))
				this.cursors.set(key, { type: 'played', item, index, ms });
			if (end === segment.samples) this.flushCursors();
			for (const pending of this.chunks) if (pending.item === item) return;
			this.moment({ item, kind: 'end', at: this.wallTime(start + buffer.duration) });
		};
		source.start(start);
		this.next = start + buffer.duration;
	}
	// Scheduled chunks retain their own segment until the last cursor is sent.
	finishReply() {
		this.segments.clear();
	}
	clear() {
		this.finishReply();
		this.stopCue();
		this.observePlayback();
		const items = new Set([...this.chunks].map((c) => c.item));
		for (const c of this.chunks) {
			const played = Math.min(
				c.samples,
				Math.max(0, Math.floor((this.context.currentTime - c.start) * c.rate))
			);
			const key = `${c.item}:${c.index}`;
			// Future chunks must not count their offset as played.
			if (this.context.currentTime >= c.start)
				this.cursors.set(key, {
					type: 'played',
					item: c.item,
					index: c.index,
					ms: Math.floor(((c.offset + played) * 1000) / c.rate)
				});
			c.source.onended = null;
			c.source.stop();
			c.source.disconnect();
		}
		this.chunks.clear();
		this.bufferedBytes = 0;
		this.next = this.context.currentTime;
		this.flushCursors();
		for (const item of items) this.moment({ item, kind: 'stop', at: performance.now() });
	}
	async close() {
		this.clear();
		await this.context.close();
	}
}
