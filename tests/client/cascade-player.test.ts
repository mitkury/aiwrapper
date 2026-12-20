import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CascadePlayer } from '../../src/client/cascade-player';

class TestAudioContext {
	currentTime = 0;
	state = 'running';
	destination = {};
	sources: { onended: (() => void) | null; start: ReturnType<typeof vi.fn> }[] = [];
	resume = vi.fn();
	close = vi.fn();
	createBuffer(_channels: number, samples: number, rate: number) {
		return { duration: samples / rate, copyToChannel: vi.fn() };
	}
	createBufferSource() {
		const source = {
			onended: null as (() => void) | null,
			connect: vi.fn(),
			disconnect: vi.fn(),
			start: vi.fn(),
			stop: vi.fn()
		};
		this.sources.push(source);
		return source;
	}
}

describe('cascade playback bursts', () => {
	let context: TestAudioContext;
	beforeEach(() => {
		context = new TestAudioContext();
		vi.stubGlobal(
			'AudioContext',
			class {
				constructor() {
					return context;
				}
			}
		);
	});
	afterEach(() => vi.unstubAllGlobals());

	it('keeps cues separate from reply cursors and gives the reply priority', () => {
		const report = vi.fn();
		const ended = vi.fn();
		const player = new CascadePlayer(report);
		expect(player.playCue(Array(8000).fill(1), 16000, ended)).toBe(true);
		context.currentTime = 0.2;
		expect(player.playing).toBe(false);
		player.enqueue('reply', 0, Array(8000).fill(0), 8000);
		context.sources[0].onended?.();
		expect(ended).toHaveBeenCalledWith(0.2);
		expect(player.playCue([1], 16000, ended)).toBe(false);
		expect(report).not.toHaveBeenCalled();
	});

	it('reports actual overlap only while the audio clock renders a chunk', () => {
		const player = new CascadePlayer(vi.fn());
		player.enqueue('reply', 0, Array(8000).fill(0), 8000);
		expect(player.playing).toBe(false);
		context.currentTime = 0.25;
		expect(player.playing).toBe(true);
		context.state = 'suspended';
		expect(player.playing).toBe(false);
		context.state = 'running';
		context.currentTime = 1.05;
		expect(player.playing).toBe(false);
	});

	it('keeps a continuation gapless when less than 15 ms of audio remains', () => {
		const player = new CascadePlayer(vi.fn());
		player.enqueue('reply', 0, Array(800).fill(0), 8000);
		context.currentTime = 0.11;
		player.enqueue('reply', 0, Array(800).fill(0), 8000);
		expect(context.sources[1].start).toHaveBeenCalledWith(0.015 + 0.1);
	});

	it('finishes queued cursors while the next reply starts with a fresh offset', () => {
		const report = vi.fn();
		const player = new CascadePlayer(report);
		const samples = Array(800).fill(0);
		player.enqueue('item', 0, samples, 8000);
		player.enqueue('item', 0, samples, 8000);
		player.finishReply();
		player.enqueue('item', 0, samples, 8000);
		context.currentTime = 0.32;
		for (const source of context.sources) source.onended?.();
		expect(report.mock.calls.map(([c]) => c.ms)).toEqual([200, 100]);
	});

	it('plays a thirty-second reply delivered faster than real time in order', () => {
		const report = vi.fn();
		const player = new CascadePlayer(report);
		for (let i = 0; i < 30; i++) player.enqueue('reply', 0, Array(24000).fill(0), 24000);
		expect(context.sources).toHaveLength(30);
		expect(context.sources[29].start).toHaveBeenCalledWith(29.015);
		expect(report).not.toHaveBeenCalled();
		context.currentTime = 30.015;
		for (const source of context.sources) source.onended?.();
		expect(report).toHaveBeenLastCalledWith({ type: 'played', item: 'reply', index: 0, ms: 30000 });
	});

	it('coalesces tiny audio chunks and immediately sends the last cursor per segment', () => {
		const report = vi.fn();
		const player = new CascadePlayer(report);
		for (let i = 0; i < 100; i++)
			player.enqueue('reply', Math.floor(i / 50), Array(160).fill(0), 16000);
		context.currentTime = 0.215;
		for (const source of context.sources.slice(0, 20)) source.onended?.();
		expect(report).not.toHaveBeenCalled();
		player.poll();
		expect(report).toHaveBeenCalledExactlyOnceWith({
			type: 'played',
			item: 'reply',
			index: 0,
			ms: 200
		});
		context.currentTime = 1.02;
		for (const source of context.sources.slice(20)) source.onended?.();
		expect(report.mock.calls.map(([c]) => [c.index, c.ms])).toEqual([
			[0, 200],
			[0, 500],
			[1, 500]
		]);
	});

	it('flushes the interruption point between polls, including a partial chunk', () => {
		const report = vi.fn();
		const player = new CascadePlayer(report);
		for (let i = 0; i < 3; i++) player.enqueue('reply', 0, Array(1600).fill(0), 16000);
		context.currentTime = 0.166;
		context.sources[0].onended?.();
		player.clear();
		player.poll();
		expect(report).toHaveBeenCalledExactlyOnceWith({
			type: 'played',
			item: 'reply',
			index: 0,
			ms: 151
		});
	});

	it('checks incoming duration before allocating and can play again after clearing', () => {
		const player = new CascadePlayer(vi.fn());
		expect(() => player.enqueue('huge', 0, Array(121 * 8000).fill(0), 8000)).toThrow(
			'Playback buffer limit reached'
		);
		expect(context.sources).toHaveLength(0);
		player.clear();
		expect(() => player.enqueue('next', 0, Array(24000).fill(0), 24000)).not.toThrow();
	});

	it('interrupts a buffered reply without acknowledging future audio', () => {
		const report = vi.fn();
		const player = new CascadePlayer(report);
		for (let i = 0; i < 30; i++) player.enqueue('reply', 0, Array(24000).fill(0), 24000);
		context.currentTime = 0.515;
		player.clear();
		expect(report).toHaveBeenCalledExactlyOnceWith({
			type: 'played',
			item: 'reply',
			index: 0,
			ms: 500
		});
		for (const source of context.sources) expect(source.onended).toBeNull();
	});
});

describe('playback timeline', () => {
	it('observes playback on the audio clock, excluding queued or cancelled audio', () => {
		const context = new TestAudioContext();
		vi.stubGlobal(
			'AudioContext',
			class {
				constructor() {
					return context;
				}
			}
		);
		const moments = vi.fn();
		const player = new CascadePlayer(vi.fn(), moments);
		player.enqueue('cancelled', 0, Array(24000).fill(0), 24000);
		player.poll();
		expect(moments).not.toHaveBeenCalled();
		player.clear();
		expect(moments.mock.calls.map(([m]) => m.kind)).toEqual(['stop']);
		moments.mockClear();
		player.enqueue('played', 0, Array(24000).fill(0), 24000);
		context.state = 'suspended';
		player.poll();
		expect(moments).not.toHaveBeenCalled();
		context.state = 'running';
		context.currentTime = 0.515;
		const now = vi.spyOn(performance, 'now').mockReturnValue(1000);
		player.poll();
		player.poll();
		expect(moments).toHaveBeenCalledExactlyOnceWith({ item: 'played', kind: 'start', at: 500 });
		context.currentTime = 1.015;
		context.sources[1].onended?.();
		expect(moments).toHaveBeenLastCalledWith({ item: 'played', kind: 'end', at: 1000 });
		now.mockRestore();
		vi.unstubAllGlobals();
	});
});
