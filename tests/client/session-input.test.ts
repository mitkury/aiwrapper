import { expect, it, vi } from 'vitest';
import { maxPendingInputs, SessionInput } from '../../src/client/session-input';

it('sends immediately and drains a backlog in order on the next POST', async () => {
	let release!: () => void;
	const blocked = new Promise<void>((resolve) => (release = resolve));
	const send = vi.fn(async (_batch: unknown[]) => blocked);
	const input = new SessionInput(send);
	const first = input.push({ type: 'image' });
	await Promise.resolve();
	const commands = [
		{ type: 'audio', samples: [1], playing: true },
		{ type: 'played', item: '1', index: 0, ms: 530 },
		{ type: 'playback-stopped', item: '1' },
		{ type: 'audio', samples: [2], playing: false }
	];
	const waiting = commands.map((command) => input.push(command));
	expect(send).toHaveBeenCalledExactlyOnceWith([{ type: 'image' }]);
	expect(input.queued).toBe(4);
	release();
	await Promise.all([first, ...waiting]);
	expect(send).toHaveBeenCalledTimes(2);
	expect(send).toHaveBeenLastCalledWith(commands);
	expect(input.queued).toBe(0);
});

it('bounds pending input and keeps failures local to the session', async () => {
	const input = new SessionInput(async () => {
		throw new Error('offline');
	});
	const pending = Array.from({ length: maxPendingInputs }, () => input.push({ type: 'audio' }));
	const failed = expect(Promise.all(pending)).rejects.toThrow('offline');
	await expect(input.push({ type: 'image' })).rejects.toThrow('fell behind');
	await failed;
	const fresh = new SessionInput(async () => {});
	await expect(fresh.push({ type: 'text' })).resolves.toBeUndefined();
});
