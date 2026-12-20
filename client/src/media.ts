import { resampleToPcm } from './pcm.js';

export type CameraOptions = {
	source?: HTMLCanvasElement | MediaStream;
	preview?: HTMLVideoElement;
	fps?: number;
};

export type MicStats = {
	muted: boolean;
	state: AudioContextState;
	trackState: MediaStreamTrackState;
	lastCaptured: number;
	lastSent: number;
	capturedSamples: number;
	sentSamples: number;
};

// Clone caller-owned tracks so closing a session never stops the original stream.
async function acquire(signal: AbortSignal, kind: 'audio' | 'video' | 'screen', stream?: MediaStream) {
	const audio = kind === 'audio';
	let device = stream;
	if (!device) {
		const media = navigator.mediaDevices;
		if (kind === 'screen') device = await media.getDisplayMedia({ video: true, audio: false });
		else if (audio)
			device = await media.getUserMedia({
				audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true }
			});
		else device = await media.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 360 } } });
	}
	const original = audio ? device.getAudioTracks()[0] : device.getVideoTracks()[0];
	if (!original) throw new Error(`Missing ${kind} track`);
	const track = stream ? original.clone() : original;
	if (signal.aborted) track.stop();
	signal.throwIfAborted();
	if (track.readyState === 'ended') throw new Error(`The ${kind} track has ended`);
	signal.addEventListener('abort', () => track.stop(), { once: true });
	return track;
}

export async function microphone(
	signal: AbortSignal,
	context: AudioContext,
	rate: number,
	stream: MediaStream | undefined,
	send: (samples: Int16Array, rms: number) => Promise<void>,
	stats: (value: MicStats) => void,
	fail: (e: unknown) => void
) {
	const track = await acquire(signal, 'audio', stream);
	signal.throwIfAborted();
	track.onended = () => fail(new Error('Microphone disconnected'));
	const source = context.createMediaStreamSource(new MediaStream([track]));
	const processor = context.createScriptProcessor(4096, 1, 1);
	let lastCaptured = performance.now(),
		lastSent = lastCaptured,
		capturedSamples = 0,
		sentSamples = 0;
	const timer = setInterval(
		() =>
			stats({
				muted: track.muted,
				state: context.state,
				trackState: track.readyState,
				lastCaptured,
				lastSent,
				capturedSamples,
				sentSamples
			}),
		1000
	);
	processor.onaudioprocess = ({ inputBuffer }) => {
		if (signal.aborted) return;
		const samples = resampleToPcm(inputBuffer.getChannelData(0), context.sampleRate, rate);
		if (!track.enabled || track.muted) samples.fill(0);
		lastCaptured = performance.now();
		capturedSamples += samples.length;
		const rms = Math.sqrt(samples.reduce((sum, s) => sum + s * s, 0) / samples.length) / 32768;
		send(samples, rms)
			.then(() => {
				lastSent = performance.now();
				sentSamples += samples.length;
			})
			.catch(fail);
	};
	signal.addEventListener(
		'abort',
		() => {
			clearInterval(timer);
			processor.onaudioprocess = null;
			source.disconnect();
			processor.disconnect();
		},
		{ once: true }
	);
	source.connect(processor);
	// The processor leaves its output buffer silent.
	processor.connect(context.destination);
	return track;
}

export async function camera(
	signal: AbortSignal,
	{ source, fps = 1, preview }: CameraOptions,
	screen: boolean,
	send: (data: string) => Promise<void>,
	stop: () => void,
	fail: (e: unknown) => void
) {
	if (!(fps > 0 && fps <= 2)) throw new RangeError('Expected a capture rate up to 2 fps');
	let image: HTMLVideoElement | HTMLCanvasElement;
	if (source instanceof HTMLCanvasElement) image = source;
	else {
		const track = await acquire(signal, screen ? 'screen' : 'video', source);
		signal.throwIfAborted();
		track.onended = stop;
		const video = preview ?? document.createElement('video');
		video.muted = video.playsInline = true;
		video.srcObject = new MediaStream([track]);
		signal.addEventListener(
			'abort',
			() => {
				video.srcObject = null;
			},
			{ once: true }
		);
		await video.play();
		signal.throwIfAborted();
		image = video;
	}
	const canvas = document.createElement('canvas');
	canvas.width = 640;
	const ctx = canvas.getContext('2d')!;
	let busy = false;
	async function snapshot() {
		if (busy || signal.aborted) return;
		const width = image instanceof HTMLVideoElement ? image.videoWidth : image.width;
		const height = image instanceof HTMLVideoElement ? image.videoHeight : image.height;
		if (!width || !height) return;
		busy = true;
		try {
			canvas.height = Math.max(1, Math.round((640 * height) / width));
			ctx.drawImage(image, 0, 0, 640, canvas.height);
			await send(canvas.toDataURL('image/jpeg', 0.65).split(',')[1]);
		} finally {
			busy = false;
		}
	}
	const timer = setInterval(() => snapshot().catch(fail), 1000 / fps);
	signal.addEventListener('abort', () => clearInterval(timer), { once: true });
	await snapshot();
	return snapshot;
}
