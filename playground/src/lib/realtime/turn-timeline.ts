/** Small timing records only. Image payloads remain in the separately bounded frame store. */
type StopReason = 'interrupted' | 'session-ended' | 'error';
export type RoundTiming = {
	id: string;
	request: number;
	text?: number;
	tts?: number;
	audio?: number;
	play?: number;
	end?: number;
	modelEnd?: number;
	synthesisEnd?: number;
	stopped?: number;
	stopReason?: StopReason;
	frames: number;
};
export type TurnTiming = {
	id: number;
	inputId?: string;
	kind: 'speech' | 'typed';
	label: string;
	start: number;
	ready?: number;
	acknowledgement?: boolean;
	cues?: { text: string; start: number; end?: number }[];
	stopped?: number;
	stopReason?: StopReason;
	rounds: RoundTiming[];
};
export function roundPhase(round: RoundTiming) {
	if (round.stopped !== undefined) return 'stopped';
	if (round.end !== undefined) {
		return round.synthesisEnd === undefined ? 'waiting-for-audio' : 'complete';
	}
	if (round.synthesisEnd !== undefined && round.audio === undefined && round.modelEnd !== undefined)
		return 'complete';
	if (round.play !== undefined) return 'playing';
	return 'processing';
}
export function finished(round: RoundTiming) {
	const phase = roundPhase(round);
	return phase === 'complete' || phase === 'stopped';
}
export const duration = (ms: number) =>
	ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(2)} s`;

export class TurnTimeline {
	private sequence = 0;
	private committedTurn?: number;
	private currentRound?: string;
	constructor(readonly turns: TurnTiming[] = []) {}

	begin(kind: TurnTiming['kind'], at: number, inputId?: string, label = '') {
		if (inputId && this.turns.some((t) => t.inputId === inputId)) return;
		if (this.turns.length >= 80) this.turns.shift();
		this.turns.push({
			id: ++this.sequence,
			inputId,
			kind,
			label: label.slice(0, 200),
			start: at,
			rounds: []
		});
	}

	input(
		id: string | null | undefined,
		text: string,
		final: boolean,
		at: number,
		acknowledgement = false
	) {
		// Typed echoes arrive in send order. A speech transcript can arrive without a start event.
		let turn = id
			? this.turns.findLast((t) => t.inputId === id)
			: this.turns.find((t) => t.kind === 'typed' && t.ready === undefined);
		if (!turn) {
			this.begin(id ? 'speech' : 'typed', at, id ?? undefined, text);
			turn = this.turns.at(-1)!;
		}
		turn.label = text.slice(0, 200);
		if (acknowledgement) turn.acknowledgement = true;
		if (final) {
			turn.ready ??= at;
			if (!turn.acknowledgement && text.trim()) this.committedTurn = turn.id;
		}
		return turn.id;
	}

	cue(inputId: string, text: string, start: number, end?: number) {
		const turn = this.turns.findLast((t) => t.inputId === inputId);
		if (!turn) return;
		turn.cues ??= [];
		const cue = turn.cues.find((c) => c.start === start);
		if (cue) cue.end = end;
		else turn.cues.push({ text, start, end });
	}

	request(id: string, at: number, frames: number) {
		// A new utterance may have started while the last committed turn was waiting.
		const turn = this.turns.findLast((t) => t.id === this.committedTurn);
		if (!turn || turn.rounds.some((r) => r.id === id) || turn.rounds.length >= 12) return;
		turn.rounds.push({ id, request: at, frames });
		this.currentRound = id;
	}

	private activeRound(id = this.currentRound) {
		if (!id) return;
		for (let i = this.turns.length - 1; i >= 0; i--) {
			const round = this.turns[i].rounds.findLast((r) => r.id === id);
			if (round) return round.stopped === undefined ? round : undefined;
		}
	}

	mark(
		id: string | undefined,
		key: 'text' | 'tts' | 'audio' | 'modelEnd' | 'synthesisEnd',
		at: number
	) {
		const round = this.activeRound(id);
		if (!round) return;
		if (key === 'audio' && round.end !== undefined) round.end = undefined;
		round[key] ??= at;
	}

	playback(id: string, kind: 'start' | 'end' | 'stop', at: number) {
		const round = this.activeRound(id);
		if (!round) return;
		if (kind === 'start') round.play ??= at;
		else if (kind === 'end') round.end = at;
		else round.stopped = at;
	}

	stop(at: number, includePending = true, reason: StopReason = 'interrupted') {
		for (const turn of this.turns) {
			if (turn.acknowledgement) continue;
			if (
				!turn.rounds.length &&
				(!includePending || (turn.ready !== undefined && !turn.label.trim()))
			)
				continue;
			for (const round of turn.rounds) {
				if (round.stopped !== undefined) round.stopReason ??= reason;
			}
			if (turn.stopped !== undefined || (turn.rounds.length && turn.rounds.every(finished)))
				continue;
			turn.stopped = at;
			turn.stopReason = reason;
			for (const round of turn.rounds) {
				if (finished(round)) continue;
				round.stopped = at;
				round.stopReason = reason;
			}
		}
	}
}
