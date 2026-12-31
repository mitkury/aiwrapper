import { describe, it, expect } from 'vitest';
import { TurnTimeline, finished, roundPhase } from './turn-timeline';
describe('bounded turn timeline', () => {
	it('keeps tool continuations and playback on the original turn across acknowledgments', () => {
		const t = new TurnTimeline();
		t.begin('typed', 0, undefined, 'look up');
		t.input(undefined, 'look up', true, 5);
		t.request('first', 10, 0);
		t.begin('speech', 100, '2');
		t.input('2', 'yeah', true, 300, true);
		t.request('continuation', 320, 0);
		t.stop(500, true, 'session-ended');
		expect(t.turns[0].rounds.map((r) => r.id)).toEqual(['first', 'continuation']);
		expect(t.turns[1].acknowledgement).toBe(true);
		expect(t.turns[1].stopped).toBeUndefined();
		expect(t.turns[1].rounds).toHaveLength(0);
	});
	it('finishes a sound-only turn without labeling it interrupted on later input or shutdown', () => {
		const t = new TurnTimeline();
		t.begin('speech', 100, 'sound');
		t.input('sound', '', true, 500);
		t.stop(600);
		t.begin('typed', 601, undefined, 'next');
		t.input(undefined, 'next', true, 610);
		t.request('reply', 620, 0);
		t.stop(1000, true, 'error');
		expect(t.turns[0].ready).toBe(500);
		expect(t.turns[0].stopped).toBeUndefined();
		expect(t.turns[1].stopReason).toBe('error');
	});
	it('groups streaming input and tool rounds, without updates for each audio packet', () => {
		const t = new TurnTimeline();
		t.begin('speech', 100, 'voice');
		t.input('voice', 'hello', false, 200);
		t.input('voice', 'hello there', true, 900);
		t.request('r1', 920, 4);
		t.mark('r1', 'text', 1300);
		t.mark('r1', 'text', 1500);
		t.mark('r1', 'tts', 1600);
		t.mark('r1', 'audio', 1900);
		const round = t.turns[0].rounds[0];
		Object.freeze(round);
		// A later packet must not rewrite the first audio time or republish the turn.
		for (let i = 0; i < 1000; i++) t.mark('r1', 'audio', 2000 + i);
		expect(t.turns[0].rounds[0]).toBe(round);
		t.turns[0].rounds[0] = { ...round };
		t.playback('r1', 'start', 1950);
		t.playback('r1', 'end', 2200);
		expect(roundPhase(t.turns[0].rounds[0])).toBe('waiting-for-audio');
		t.mark('r1', 'audio', 2300);
		expect(t.turns[0].rounds[0].end).toBeUndefined();
		t.mark('r1', 'synthesisEnd', 2400);
		t.playback('r1', 'end', 3200);
		expect(finished(t.turns[0].rounds[0])).toBe(true);
		t.request('r2', 3300, 4);
		expect(t.turns).toHaveLength(1);
		expect(t.turns[0].rounds).toHaveLength(2);
		expect(t.turns[0].rounds[0].text).toBe(1300);
		expect(t.turns[0].ready).toBe(900);
	});
	it('keeps late old playback separate from a new input, even when commit interrupts the old reply', () => {
		const t = new TurnTimeline();
		t.begin('typed', 0, undefined, 'first');
		t.input(undefined, 'first', true, 5);
		t.request('old', 10, 0);
		t.begin('speech', 100, 'second');
		t.input('second', 'new input', true, 300);
		t.playback('old', 'start', 200);
		t.stop(310, false);
		t.request('new', 320, 0);
		t.mark('old', 'audio', 330);
		expect(t.turns[0].rounds[0].stopped).toBe(310);
		expect(t.turns[1].stopped).toBeUndefined();
		expect(t.turns[1].rounds[0].play).toBeUndefined();
	});
	it('keeps typed echoes in order and late speech on its own turn', () => {
		const t = new TurnTimeline();
		t.begin('typed', 0, undefined, 'first');
		t.stop(1);
		t.begin('typed', 1, undefined, 'second');
		expect(t.input('speech', 'voice', false, 2)).toBe(3);
		expect(t.input(undefined, 'first', true, 3)).toBe(1);
		t.request('r1', 3, 1);
		expect(t.input(null, 'second', true, 4)).toBe(2);
		t.request('r2', 4, 2);
		expect(t.input('speech', 'voice final', true, 5)).toBe(3);
		t.request('r3', 5, 3);
		expect(t.turns.map((turn) => turn.rounds[0]?.id)).toEqual(['r1', 'r2', 'r3']);
		expect(t.turns.map((turn) => turn.label)).toEqual(['first', 'second', 'voice final']);
	});
	it('bounds metadata and ignores events for evicted replies', () => {
		const t = new TurnTimeline();
		for (let i = 0; i < 120; i++) {
			t.begin('typed', i, undefined, 'a'.repeat(5000));
			t.input(undefined, 'a'.repeat(5000), true, i);
			t.request(String(i), i, 12);
		}
		expect(t.turns).toHaveLength(80);
		expect(t.turns[0].id).toBe(41);
		expect(t.turns.every((r) => r.label.length === 200)).toBe(true);
		t.playback('0', 'start', 1000);
		expect(t.turns.every((r) => r.rounds[0].play === undefined)).toBe(true);
		t.stop(1001);
		expect(t.turns.every((r) => r.stopped === 1001)).toBe(true);
	});
});
