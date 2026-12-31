export type Cue = { text: string; frame: { samples: number[]; sampleRate: number } };

// Match a ready cue to a dip in the most recent speech, before a long silence.
export class ListeningCue {
	private peak = 0;
	private voicedAt = -Infinity;
	private ready?: Cue;
	private expires = 0;
	constructor(readonly inputId: string) {}
	offer(cue: Cue, now: number) {
		this.ready = cue;
		this.expires = now + 2000;
	}
	sample(rms: number, now: number): Cue | 'expired' | undefined {
		this.peak = Math.max(rms, this.peak * 0.94);
		if (rms > Math.max(0.004, this.peak * 0.32)) this.voicedAt = now;
		if (!this.ready) return;
		if (now > this.expires) {
			this.ready = undefined;
			return 'expired';
		}
		const gap = now - this.voicedAt;
		if (gap < 75 || gap > 300) return;
		const cue = this.ready;
		this.ready = undefined;
		return cue;
	}
}
