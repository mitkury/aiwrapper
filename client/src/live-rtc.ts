import { acquire, type CameraOptions } from './media.js';

/** The host authenticates the offer and handles events on the sideband. */
export class LiveRtc {
	private readonly peer = new RTCPeerConnection();
	private readonly audio = new Audio();
	private readonly microphone = this.peer.addTransceiver('audio', { direction: 'sendrecv' });
	private readonly video = this.peer.addTransceiver('video', { direction: 'sendonly' });
	private readonly channel = this.peer.createDataChannel('oai-events');

	constructor(
		private signal: AbortSignal,
		private fail: (error: unknown) => void
	) {
		this.peer.ontrack = ({ track }) => {
			if (track.kind !== 'audio' || signal.aborted) return;
			this.audio.srcObject = new MediaStream([track]);
			this.audio.play().catch(fail);
		};
		this.peer.onconnectionstatechange = () => {
			if (this.peer.connectionState === 'failed') fail(new Error('WebRTC media connection failed'));
		};
		signal.addEventListener(
			'abort',
			() => {
				this.audio.srcObject = null;
				this.peer.close();
			},
			{ once: true }
		);
	}

	async offer() {
		const codecs = RTCRtpSender.getCapabilities('video')?.codecs.filter(
			(c) => c.mimeType.toLowerCase() === 'video/h264'
		);
		if (codecs?.length) this.video.setCodecPreferences(codecs);
		const offer = await this.peer.createOffer();
		if (!offer.sdp || !/ H264\/90000/i.test(offer.sdp))
			throw new Error('This browser needs H.264 support for GPT-Live video');
		await this.peer.setLocalDescription(offer);
		return offer.sdp;
	}

	async accept(sdp?: string) {
		if (!sdp) throw new Error('Missing WebRTC answer from the host');
		await this.peer.setRemoteDescription({ type: 'answer', sdp });
		this.signal.throwIfAborted();
		if (this.microphone.currentDirection !== 'sendrecv')
			throw new Error('GPT-Live did not accept two-way audio');
		if (this.video.currentDirection !== 'sendonly')
			throw new Error('GPT-Live did not accept the video track');
		if (this.channel.readyState === 'open') return;
		if (this.channel.readyState !== 'connecting') throw new Error('WebRTC connection closed');
		await new Promise<void>((resolve, reject) => {
			const finish = (error?: Error) => {
				clearTimeout(timer);
				this.channel.onopen = this.channel.onclose = null;
				this.signal.removeEventListener('abort', abort);
				if (error) reject(error);
				else resolve();
			};
			const abort = () => finish(this.signal.reason);
			const timer = setTimeout(() => finish(new Error('WebRTC connection timed out')), 15000);
			this.channel.onopen = () => finish();
			this.channel.onclose = () => finish(new Error('WebRTC connection closed'));
			this.signal.addEventListener('abort', abort, { once: true });
		});
	}

	async enableMicrophone(signal: AbortSignal, stream?: MediaStream) {
		const track = await acquire(signal, 'audio', stream);
		signal.throwIfAborted();
		track.onended = () => this.fail(new Error('Microphone disconnected'));
		await this.microphone.sender.replaceTrack(track);
		signal.throwIfAborted();
		return track;
	}

	async enableCamera(
		signal: AbortSignal,
		{ source, preview, fps = 12 }: CameraOptions,
		screen: boolean,
		stop: () => void
	) {
		const canvas = source instanceof HTMLCanvasElement;
		if (canvas && (!Number.isFinite(fps) || fps <= 0))
			throw new RangeError('Expected a positive video frame rate');
		const track = canvas
			? source.captureStream(fps).getVideoTracks()[0]
			: await acquire(signal, screen ? 'screen' : 'video', source);
		if (!track) throw new Error('Missing video track');
		signal.throwIfAborted();
		const sender = this.video.sender;
		signal.addEventListener(
			'abort',
			() => {
				if (canvas) track.stop();
				if (preview) preview.srcObject = null;
				if (!this.signal.aborted) void sender.replaceTrack(null).catch(this.fail);
			},
			{ once: true }
		);
		track.onended = stop;
		if (preview) {
			preview.srcObject = new MediaStream([track]);
			await preview.play();
		}
		signal.throwIfAborted();
		await sender.replaceTrack(track);
		signal.throwIfAborted();
	}
}
