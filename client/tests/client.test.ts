import { afterEach, expect, it, vi } from 'vitest';
import { AgentClient, SessionError, type SessionConfig } from '../src/index';

function host() {
	const client = new AgentClient({ url: '/agent' });
	const commands: unknown[] = [];
	let stream!: ReadableStreamDefaultController<Uint8Array>;
	const context = {
		currentTime: 0,
		state: 'running',
		resume: vi.fn(),
		close: vi.fn(),
		createBuffer: () => ({ duration: 1, copyToChannel() {} }),
		createBufferSource: () => ({ connect() {}, start() {}, stop() {}, disconnect() {} })
	};
	vi.stubGlobal(
		'AudioContext',
		class {
			constructor() {
				return context;
			}
		}
	);
	vi.stubGlobal('document', { baseURI: 'https://app.test/' });
	const request = vi.fn(async (url, options) => {
		if (url === '/agent') {
			const body = new ReadableStream<Uint8Array>({
				start(controller) {
					stream = controller;
					options.signal.addEventListener('abort', () => controller.error(options.signal.reason));
				}
			});
			return new Response(body, { headers: { 'X-Session-Id': 'a-b' } });
		}
		if (options.method === 'POST') commands.push(...[JSON.parse(options.body)].flat());
		return new Response(null, { status: 204 });
	});
	vi.stubGlobal('fetch', request);
	function send(...events: unknown[]) {
		const lines = events.map((event) => JSON.stringify({ type: 'model', event }) + '\n').join('');
		const bytes = new TextEncoder().encode(lines);
		const split = bytes.findIndex((b) => b >= 128) + 1 || 3;
		stream.enqueue(bytes.slice(0, split));
		stream.enqueue(bytes.slice(split));
	}
	async function connect(
		config: SessionConfig = { microphone: false },
		inputSampleRate: number | null = 16000,
		profile = {}
	) {
		const ready = client.connect(config);
		await vi.waitFor(() => expect(stream).toBeDefined());
		send({ type: 'provider-state', state: { kind: 'connected', inputSampleRate, ...profile } });
		await ready;
	}
	return { client, connect, context, commands, request, send, stream: () => stream };
}
afterEach(() => vi.unstubAllGlobals());

it('streams split UTF-8 events and posts to the assigned session', async () => {
	const { client, connect, request, commands, send } = host();
	const transcript = vi.fn();
	const off = client.on('transcript', transcript);
	await expect(client.sendText('early')).rejects.toThrow('not connected');
	await connect();
	send({ type: 'transcript', text: 'Привет' }, { type: 'transcript', text: 'Hi' });
	await vi.waitFor(() => expect(transcript).toHaveBeenCalledTimes(2));
	expect(transcript.mock.calls[0][0].text).toBe('Привет');
	off();
	await client.sendText('hello');
	await client.interrupt();
	expect(commands).toEqual([{ type: 'text', text: 'hello' }, { type: 'interrupt' }]);
	await client.close();
	await client.close();
	expect(request).toHaveBeenCalledTimes(4);
	expect(request).toHaveBeenLastCalledWith('https://app.test/agent/a-b', {
		method: 'DELETE',
		keepalive: true
	});
	await expect(client.connect()).rejects.toThrow('new client');
});

it('flushes only rendered audio before acknowledging a stop', async () => {
	const { client, connect, context, commands, send } = host();
	await connect();
	const audio = {
		type: 'audio',
		item_id: 'x',
		frame: { samples: Array(1000).fill(0), sampleRate: 1000 }
	};
	const playing = vi.fn();
	client.on('event', playing);
	send({ type: 'response-started' }, { type: 'response-ended' }, audio, audio);
	await vi.waitFor(() => expect(playing).toHaveBeenCalledTimes(4));
	context.currentTime = 0.515;
	send({ type: 'provider-state', state: { kind: 'playback-stop-requested', itemId: 'x' } });
	await vi.waitFor(() =>
		expect(commands).toEqual([
			{ type: 'played', item: 'x', index: 0, ms: 500 },
			{ type: 'playback-stopped', item: 'x' }
		])
	);
	await client.close();
});

it('keeps provider details on startup errors and releases audio', async () => {
	const { client, context, stream } = host();
	const pending = client.connect();
	await vi.waitFor(() => expect(stream()).toBeDefined());
	stream().enqueue(
		new TextEncoder().encode('{"type":"error","message":"quota","status":401,"stage":"speech"}\n')
	);
	await expect(pending).rejects.toMatchObject({ message: 'quota', status: 401, stage: 'speech' });
	await expect(pending).rejects.toBeInstanceOf(SessionError);
	expect(context.close).toHaveBeenCalledOnce();
});

it('cancels a connection waiting for the host', async () => {
	const { client, stream } = host();
	const pending = client.connect();
	await vi.waitFor(() => expect(stream()).toBeDefined());
	const rejected = expect(pending).rejects.toMatchObject({ name: 'AbortError' });
	await client.close();
	await rejected;
});

it.each([false, true])('samples the latest canvas without bursts (Gemini Live = %s)', async (live) => {
	const { client, connect, commands } = host();
	await connect({ live, provider: 'google' });
	class Canvas {
		width = 1280;
		height = 720;
		view = 'gallery';
	}
	vi.stubGlobal('HTMLCanvasElement', Canvas);
	vi.stubGlobal('HTMLVideoElement', class {});
	const source = new Canvas();
	const drawImage = vi.fn();
	const canvas = {
		width: 0,
		height: 0,
		getContext: () => ({ drawImage }),
		toDataURL: () => 'data:image/jpeg;base64,' + source.view
	};
	vi.stubGlobal('document', { createElement: () => canvas });
	vi.useFakeTimers();
	try {
		await client.enableCamera({ source: source as unknown as HTMLCanvasElement, fps: 2 });
		expect(canvas.width).toBe(live ? 960 : 640);
		expect(canvas.height).toBe(live ? 540 : 360);
		expect(commands[0]).toMatchObject({ type: 'image', mime: 'image/jpeg', data: 'gallery' });
		if (live) expect(commands[0]).not.toHaveProperty('capturedAtMs');
		else expect(commands[0]).toMatchObject({ id: 1, capturedAtMs: expect.any(Number) });
		source.view = 'lab';
		await client.captureFrame();
		if (live) {
			await vi.advanceTimersByTimeAsync(999);
			expect(commands).toHaveLength(1);
			await vi.advanceTimersByTimeAsync(1);
		}
		expect(commands[1]).toMatchObject({ data: 'lab' });
		client.stopCamera();
		await vi.advanceTimersByTimeAsync(2000);
		expect(drawImage).toHaveBeenCalledTimes(2);
	} finally {
		vi.useRealTimers();
		await client.close();
	}
});

it('streams audio during a pending frame and waits for its matching receipt', async () => {
	const { client, connect, context, request, commands, send } = host();
	await connect({ live: true, provider: 'google' }, 16000, {
		frameReceipts: true,
		continuousAudio: true,
		textInput: false
	});
	await expect(client.sendText('test')).rejects.toThrow('requires audio');
	await expect(client.endAudio()).rejects.toThrow('setMuted');
	const processor = { connect() {}, disconnect() {}, onaudioprocess: vi.fn() };
	Object.assign(context, {
		sampleRate: 16000,
		createMediaStreamSource: () => ({ connect() {}, disconnect() {} }),
		createScriptProcessor: () => processor
	});
	vi.stubGlobal('MediaStream', class {});
	const track = { enabled: true, stop() {}, getSettings: () => ({}) };
	await client.enableMicrophone({
		getAudioTracks: () => [{ clone: () => track }]
	} as unknown as MediaStream);
	class Canvas {
		width = 960;
		height = 540;
		getContext() {
			return { drawImage() {} };
		}
		toDataURL() {
			return 'data:image/jpeg;base64,/9j/';
		}
	}
	vi.stubGlobal('HTMLCanvasElement', Canvas);
	vi.stubGlobal('HTMLVideoElement', class {});
	vi.stubGlobal('document', { createElement: () => new Canvas() });
	const forwarded = vi.fn();
	client.on('frameForwarded', forwarded);
	let finish!: (response: Response) => void;
	request.mockImplementationOnce(() => new Promise<Response>((resolve) => (finish = resolve)));
	vi.useFakeTimers();
	try {
		const started = client.enableCamera({ source: new Canvas() as unknown as HTMLCanvasElement });
		await vi.advanceTimersByTimeAsync(0);
		const first = JSON.parse(request.mock.calls.at(-1)![1].body);
		expect(first).toMatchObject({ type: 'image', id: 1, capturedAtMs: expect.any(Number) });
		processor.onaudioprocess({ inputBuffer: { getChannelData: () => new Float32Array([1]) } });
		await vi.advanceTimersByTimeAsync(0);
		expect(commands).toEqual([{ type: 'audio', samples: [32767] }]);
		finish(new Response(null, { status: 204 }));
		await started;
		const receipt = (id: number) => ({ type: 'provider-state', state: { kind: 'frame-forwarded', id } });
		send(receipt(2));
		await vi.advanceTimersByTimeAsync(1000);
		expect(forwarded).not.toHaveBeenCalled();
		expect(commands).toHaveLength(1);
		send(receipt(1), receipt(1));
		await vi.advanceTimersByTimeAsync(1000);
		expect(forwarded).toHaveBeenCalledExactlyOnceWith({
			id: 1,
			capturedAtMs: first.capturedAtMs,
			data: first.data
		});
		expect(commands[1]).toMatchObject({ type: 'image', id: 2 });
	} finally {
		vi.useRealTimers();
		await client.close();
	}
});

it('releases a camera granted after the session ended', async () => {
	const { client, connect } = host();
	await connect();
	let grant!: (stream: unknown) => void;
	const stop = vi.fn();
	vi.stubGlobal('HTMLCanvasElement', class {});
	vi.stubGlobal('navigator', {
		mediaDevices: { getUserMedia: () => new Promise((resolve) => (grant = resolve)) }
	});
	const pending = client.enableCamera();
	await client.close();
	grant({ getVideoTracks: () => [{ stop }] });
	await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
	expect(stop).toHaveBeenCalledOnce();
});

it('surfaces a broken stream once and tears down the player', async () => {
	const { client, connect, context, stream } = host();
	const error = vi.fn();
	client.on('error', error);
	await connect();
	stream().close();
	await vi.waitFor(() => expect(error).toHaveBeenCalledOnce());
	expect(context.close).toHaveBeenCalledOnce();
});

it.each(['openai', 'google'])('honors live playback controls for %s', async (provider) => {
	const { client, connect, context, commands, send } = host();
	await connect({ live: true, provider });
	const packet = vi.fn();
	client.on('event', packet);
	send(
		{ type: 'response-started' },
		{
			type: 'audio',
			item_id: 'live',
			frame: {
				samples: Array(1000).fill(0),
				sampleRate: 1000
			}
		}
	);
	await vi.waitFor(() => expect(packet).toHaveBeenCalledTimes(2));
	context.currentTime = 0.515;
	await client.interrupt();
	expect(commands).toEqual(
		provider === 'google'
			? []
			: [{ type: 'played', item: 'live', index: 0, ms: 500 }, { type: 'interrupt' }]
	);
	await client.close();
});

it('plays continuous audio across caption boundaries without treating silence as a reply', async () => {
	const { client, connect, context, send } = host();
	await connect({ live: true, provider: 'google' }, 16000, { continuousAudio: true });
	const audio = { type: 'audio', frame: { samples: [1, -1], sampleRate: 24000 } };
	const enqueue = vi.spyOn(context, 'createBuffer');
	const playing = vi.fn();
	client.on('playing', playing);
	try {
		send(audio, { type: 'response-started' }, audio);
		await vi.waitFor(() => expect(playing).toHaveBeenLastCalledWith(true));
		send({ type: 'response-ended' }, audio);
		await vi.waitFor(() => expect(playing).toHaveBeenLastCalledWith(false));
		expect(enqueue).toHaveBeenCalledTimes(3);
	} finally {
		await client.close();
	}
});

it('respects a typed-only host before requesting microphone access', async () => {
	const { client, connect } = host();
	const getUserMedia = vi.fn();
	vi.stubGlobal('navigator', { mediaDevices: { getUserMedia } });
	await connect({}, null);
	await expect(client.enableMicrophone()).rejects.toThrow('disabled');
	expect(getUserMedia).not.toHaveBeenCalled();
	await client.close();
});

it('closes a failed input stream instead of accepting undeliverable commands', async () => {
	const { client, connect, request, context } = host();
	const error = vi.fn();
	client.on('error', error);
	await connect();
	request.mockResolvedValueOnce(new Response('{"error":"Session expired"}', { status: 410 }));
	await expect(client.sendText('hello')).rejects.toThrow('Session expired');
	await expect(client.sendText('again')).rejects.toThrow('not connected');
	expect(error).toHaveBeenCalledOnce();
	expect(context.close).toHaveBeenCalledOnce();
});

function rtcHost(direction = 'sendrecv') {
	const session = host();
	const close = vi.fn();
	const replaceTrack = vi.fn(async () => {});
	const setRemoteDescription = vi.fn();
	vi.stubGlobal('Audio', class {});
	vi.stubGlobal('RTCRtpSender', { getCapabilities: () => null });
	vi.stubGlobal(
		'RTCPeerConnection',
		class {
			addTransceiver(kind: string) {
				return { sender: { replaceTrack }, currentDirection: kind === 'audio' ? direction : 'sendonly' };
			}
			createDataChannel() {
				return { readyState: 'open' };
			}
			createOffer() {
				return { sdp: 'a=rtpmap:97 H264/90000' };
			}
			setLocalDescription() {}
			setRemoteDescription = setRemoteDescription;
			close = close;
		}
	);
	const start = () => session.connect(
		{ live: true, provider: 'openai', model: 'gpt-live-1.2', webRTC: true },
		null,
		{ sdp: 'answer', finalizeOnClose: true, continuousAudio: true, textInput: false }
	);
	return { ...session, start, close, replaceTrack, setRemoteDescription };
}

it('rejects a one-way WebRTC audio answer and closes the peer', async () => {
	const { start, close } = rtcHost('recvonly');
	await expect(start()).rejects.toThrow('two-way audio');
	expect(close).toHaveBeenCalledOnce();
});

it('requests final usage after a microphone disconnect while the host is still available', async () => {
	const { client, start, commands, stream, close } = rtcHost();
	const track = { stop: vi.fn(), getSettings: () => ({}), onended: () => {} };
	const error = vi.fn();
	client.on('error', error);
	await start();
	await client.enableMicrophone({
		getAudioTracks: () => [{ clone: () => track }]
	} as unknown as MediaStream);
	track.onended();
	expect(error).toHaveBeenCalledWith(new Error('Microphone disconnected'));
	await vi.waitFor(() => expect(commands).toEqual([{ type: 'close' }]));
	expect(close).not.toHaveBeenCalled();
	stream().enqueue(new TextEncoder().encode('{"type":"finalized"}\n'));
	await client.close();
	expect(close).toHaveBeenCalledOnce();
});

it('uses negotiated tracks for video and audio and keeps SDP out of the event log', async () => {
	const { client, start, request, commands, stream, close, replaceTrack, setRemoteDescription } = rtcHost();
	const track = { stop: vi.fn(), enabled: true, getSettings: () => ({}) };
	const camera = { stop: vi.fn() };
	class Canvas {
		captureStream() {
			return { getVideoTracks: () => [camera] };
		}
	}
	vi.stubGlobal('HTMLCanvasElement', Canvas);
	const event = vi.fn();
	client.on('event', event);
	await start();
	expect(JSON.parse(request.mock.calls[0][1].body).sdp).toContain('H264');
	expect(setRemoteDescription).toHaveBeenCalledWith({ type: 'answer', sdp: 'answer' });
	expect(event.mock.calls[0][0].event.state.sdp).toBeUndefined();
	await client.enableMicrophone({
		getAudioTracks: () => [{ clone: () => track }]
	} as unknown as MediaStream);
	await client.setMuted(true);
	expect(track.enabled).toBe(false);
	await client.enableCamera({ source: new Canvas() as unknown as HTMLCanvasElement });
	expect(replaceTrack.mock.calls).toEqual([[track], [camera]]);
	await expect(client.sendText('no')).rejects.toThrow('audio input');
	expect(commands).toEqual([]);
	const shutdown = client.close();
	await vi.waitFor(() => expect(commands).toEqual([{ type: 'close' }]));
	expect(close).not.toHaveBeenCalled();
	stream().enqueue(new TextEncoder().encode('{"type":"finalized"}\n'));
	stream().close();
	await shutdown;
	expect(track.stop).toHaveBeenCalledOnce();
	expect(camera.stop).toHaveBeenCalledOnce();
	expect(close).toHaveBeenCalledOnce();
});

it('rejects an unconfirmed audio session close and releases the transport', async () => {
	const { client, connect, commands, stream, request } = host();
	await connect({ live: true }, 24000, { finalizeOnClose: true });
	const shutdown = client.close();
	stream().close();
	await expect(shutdown).rejects.toThrow('Session stream closed unexpectedly');
	expect(commands).toEqual([{ type: 'close' }]);
	expect(request.mock.calls.at(-1)?.[1].method).toBe('DELETE');
});

it('preserves the host error during finalization', async () => {
	const { client, connect, stream } = host();
	await connect({ live: true }, 24000, { finalizeOnClose: true });
	const shutdown = client.close();
	stream().enqueue(new TextEncoder().encode('{"type":"error","message":"Missing final usage"}\n'));
	await expect(shutdown).rejects.toThrow('Missing final usage');
});

it('releases the transport if the host never confirms finalization', async () => {
	const { client, connect, request } = host();
	await connect({ live: true }, 24000, { finalizeOnClose: true });
	vi.useFakeTimers();
	try {
		const result = expect(client.close()).rejects.toThrow('finalization timed out');
		await vi.advanceTimersByTimeAsync(3500);
		await result;
		expect(request.mock.calls.at(-1)?.[1].method).toBe('DELETE');
	} finally {
		vi.useRealTimers();
	}
});

it.each([false, true])('reports one reply lifecycle and clears it on stop (live=%s)', async (live) => {
	const { client, connect, send } = host();
	const events: boolean[] = [];
	client.on('responding', (value) => events.push(value));
	await connect({ live, provider: 'openai' });
	try {
		send({ type: 'response-started' }, { type: 'response-ended' });
		await vi.waitFor(() => expect(events).toEqual(live ? [true, false] : [true]));
		if (!live) send({ type: 'provider-state', state: { kind: 'synthesis-complete' } });
		send({ type: 'response-started' });
		await vi.waitFor(() => expect(events).toEqual([true, false, true]));
		await client.interrupt();
		send({ type: 'interrupted' }, { type: 'response-started' });
		await vi.waitFor(() => expect(events).toEqual([true, false, true, false, true]));
	} finally {
		await client.close();
	}
	expect(events.at(-1)).toBe(false);
});
