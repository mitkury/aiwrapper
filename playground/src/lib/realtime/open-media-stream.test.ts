import { afterEach, expect, it, vi } from 'vitest';
import { openMediaStream } from './open-media-stream';

afterEach(() => vi.unstubAllGlobals());

it('releases tracks when permission arrives after a cancelled attempt', async () => {
	const stop = vi.fn();
	let grant!: (stream: MediaStream) => void;
	const getUserMedia = vi.fn(() => new Promise<MediaStream>((resolve) => { grant = resolve; }));
	vi.stubGlobal('navigator', { mediaDevices: { getUserMedia } });
	const attempt = new AbortController();
	const result = openMediaStream({ audio: true }, attempt.signal);
	attempt.abort();
	grant({ getTracks: () => [{ stop }] } as unknown as MediaStream);
	await expect(result).rejects.toMatchObject({ name: 'AbortError' });
	expect(stop).toHaveBeenCalledOnce();
});

it('stops both camera and microphone when an established capture ends', async () => {
	const audio = { stop: vi.fn() }, video = { stop: vi.fn() };
	const stream = { getTracks: () => [audio, video] };
	vi.stubGlobal('navigator', { mediaDevices: { getUserMedia: vi.fn().mockResolvedValue(stream) } });
	const attempt = new AbortController();
	expect(await openMediaStream({ audio: true, video: true }, attempt.signal)).toBe(stream);
	attempt.abort();
	expect(audio.stop).toHaveBeenCalledOnce();
	expect(video.stop).toHaveBeenCalledOnce();
});
