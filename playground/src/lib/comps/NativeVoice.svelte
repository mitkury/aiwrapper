<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { sessionError, type SessionError, type FailurePacket } from '$lib/realtime/session-error';
	import {
		Play,
		Square,
		Mic,
		MicOff,
		Volume2,
		AlertCircle,
		Video,
		MessageSquare,
		AudioLines,
		ArrowUpRight,
		ArrowRight,
		Send,
		Settings2,
		Images,
		List,
		ChevronDown
	} from 'lucide-svelte';
	import { spaces } from '$lib/simulator/spaces';

	import RoomSimulator from './RoomSimulator.svelte';
	import FrameStrip from './FrameStrip.svelte';
	import FrameReview from './FrameReview.svelte';
	import TurnTimelineView from './TurnTimeline.svelte';
	import {
		retainRequest,
		attachProviderRequest,
		cameraRequest,
		readableRequest,
		type RequestSnapshot
	} from '$lib/realtime/request-snapshot';
	import { TurnTimeline, type TurnTiming } from '$lib/realtime/turn-timeline';
	import {
		getModelIdForProvider,
		getProviderConfig,
		getProviderModels,
		providerConfigs,
		type ProviderId
	} from '$lib/provider-config';
	import { resampleToPcm } from '$lib/realtime/pcm';
	import { updateTranscript, type TranscriptRow, type PlaybackCut } from '$lib/realtime/transcript';
	import { CascadePlayer, type Cursor } from '$lib/realtime/cascade-player';
	import { SessionInput } from '$lib/realtime/session-input';
	import { ListeningCue } from '$lib/realtime/listening-cue';
	let timelineView = $state<{ inspect: (turnId: number) => void }>();
	let { live = false, simulator = false }: { live?: boolean; simulator?: boolean } = $props();
	let liveDefaults: Record<string, { model: string; voice: string }> = {};
	let inputRate = 24000,
		responseIndex = 0;
	let liveCursor: Cursor | undefined;
	let ready = $state(false);
	let instructions = $state('');
	let listenerInstructions = $state('');
	let listen = $state(false);
	let cue: ListeningCue | undefined;
	let offline = $state(true),
		provider = $state<ProviderId>('anthropic'),
		model = $state(''),
		sttModel = $state('flux-general-en');
	const languageProvider = $derived(getProviderConfig(provider));
	const speechDefaults = {
		elevenlabs: { label: 'ElevenLabs', model: 'eleven_v4_turbo', voice: 'CwhRBWXzGAHq8TQ4Fs17' },
		openai: { label: 'OpenAI', model: 'gpt-4o-mini-tts', voice: 'alloy' },
		deepgram: { label: 'Deepgram Aura', model: 'aura-2-thalia-en', voice: '' }
	};
	let tts = $state<keyof typeof speechDefaults>('elevenlabs'),
		ttsModel = $state(speechDefaults.elevenlabs.model),
		voice = $state(speechDefaults.elevenlabs.voice);
	let deliveryProfiles = $state.raw<{ provider: string; models: string[]; prompt: string }[]>([]);
	const speechProfile = $derived(deliveryProfiles.find((profile) => profile.provider === tts));
	const deliveryPrompt = $derived(
		!live && !offline && instructions.trim() && speechProfile?.models.includes(ttsModel)
			? speechProfile.prompt
			: ''
	);
	let muted = $state(false);
	let micStatus = $state('Waiting for microphone'),
		micLevel = $state(0);
	type Session =
		| { kind: 'Disconnected' | 'Disconnecting' }
		| { kind: 'Connecting'; controller: AbortController }
		| { kind: 'Starting' | 'Active'; controller: AbortController; id: string; input: SessionInput };
	let session = $state.raw<Session>({ kind: 'Disconnected' });
	let reply = $state<'idle' | 'responding'>('idle');
	const id = $derived('id' in session ? session.id : '');
	const connection = $derived('controller' in session ? session.controller : undefined);
	const phase = $derived(
		session.kind === 'Active'
			? reply === 'responding'
				? 'Responding'
				: 'Listening'
			: session.kind === 'Starting'
				? 'Connecting'
				: session.kind
	);
	let error = $state<SessionError>(),
		text = $state(''),
		mic = $state(true);
	let space = $state.raw(spaces[0]);
	let composerInput: HTMLInputElement;
	async function showSettings() {
		settingsOpen = true;
		await tick();
		settingsPanel?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}
	let cameraSource = $state('off');
	let settingsOpen = $state(false);
	let settingsPanel = $state<HTMLDetailsElement>();
	let conversationFeed = $state<HTMLDivElement>();
	let followConversation = $state(true);
	let playing = $state(false);
	let playbackTimer: ReturnType<typeof setInterval> | undefined;
	$effect(() => {
		const latest = transcripts.at(-1)?.text;
		if (latest && followConversation)
			void tick().then(() => conversationFeed?.scrollTo({ top: conversationFeed.scrollHeight }));
	});
	const camera = $derived(cameraSource !== 'off');
	let cameraContext = $state('recent');
	let frameLimit = $state(12);
	let fps = $state(1);
	let frameSettings: HTMLDivElement;
	let sessionOffline = $state(false);
	const captureRate = $derived(live ? 1 : fps);
	async function showFrameSettings() {
		settingsOpen = true;
		await tick();
		frameSettings.scrollIntoView({ behavior: 'smooth', block: 'center' });
		frameSettings.focus({ preventScroll: true });
	}
	let roomCanvas = $state<HTMLCanvasElement>();
	let frameId = $state(0),
		capturing = false;
	let requestSnapshots = $state.raw<RequestSnapshot[]>([]);
	let droppedRequests = $state(0);
	const frameRequests = $derived(
		requestSnapshots.flatMap((r) => {
			const frames = cameraRequest(r);
			return frames ? [frames] : [];
		})
	);
	const frameCount = $derived(frameRequests.reduce((count, r) => count + r.frames.length, 0));
	let configured = $state<Record<string, { configured: boolean; model: string }>>({});
	let adaptive = $state(true);
	const englishMic = $derived(!live && !offline && mic && sttModel === 'flux-general-en');
	const useListener = $derived(englishMic && listen && !!listenerInstructions.trim());
	let keys = $state({
		deepgram: false,
		elevenlabs: false,
		openai: false,
		adaptiveInterruptions: false
	});
	const useDetector = $derived(englishMic && adaptive && keys.adaptiveInterruptions);
	let entries = $state<{ time: string; label: string; detail: string }[]>([]);
	let transcripts = $state<TranscriptRow[]>([]);
	let selected = $state<number | null>(null);
	let video = $state<HTMLVideoElement>();
	let player: CascadePlayer | undefined,
		media: MediaStream | undefined,
		capture: AudioContext | undefined,
		processor: ScriptProcessorNode | undefined;
	let cameraTimer: ReturnType<typeof setInterval> | undefined;
	let micTimer: ReturnType<typeof setInterval> | undefined;
	let started = 0;
	const connected = $derived(Boolean(id));
	let turns = $state.raw<TurnTiming[]>([]);
	let timeline = new TurnTimeline((value) => (turns = value));
	const elapsed = () => performance.now() - started;
	function log(label: string, detail: unknown) {
		// Full payloads belong only to the bounded request inspector. History and
		// tool diagnostics must not retain additional copies of camera images.
		const preview = readableRequest(detail) ?? 'null';
		const previousLength = entries.length;
		entries = [
			...entries.slice(-299),
			{
				time: ((performance.now() - started) / 1000).toFixed(2),
				label,
				detail:
					preview.length > 64 * 1024
						? `${preview.slice(0, 64 * 1024)}\n… Event preview truncated. Inspect the request for its full payload.`
						: preview
			}
		];
		while (entries.reduce((size, e) => size + e.detail.length * 2, 0) > 8 * 1024 * 1024)
			entries = entries.slice(1);
		if (selected !== null) {
			const dropped = previousLength + 1 - entries.length;
			selected = selected >= dropped ? selected - dropped : null;
		}
	}
	function report(packet: FailurePacket) {
		error = sessionError(packet, {
			transcription: live ? languageProvider.label : 'Deepgram',
			language: offline ? 'Offline test' : languageProvider.label,
			speech: offline ? 'Offline test' : speechDefaults[tts].label,
			live: languageProvider.label
		});
		log('error', { ...packet, service: error.title, message: packet.message });
	}
	function fail(e: unknown) {
		report({
			message:
				e instanceof Error && e.name === 'NotAllowedError'
					? 'Device access was denied. Allow microphone or camera access in your browser’s site settings, then start the session again.'
					: e instanceof Error
						? e.message
						: String(e)
		});
		void disconnect();
	}
	async function command(value: unknown) {
		if (!('input' in session)) return;
		const { input, controller } = session;
		try {
			await input.push(value);
		} catch (error) {
			if (!controller.signal.aborted) throw error;
		}
	}
	function event(packet: Record<string, any>) {
		if (!id) return;
		if (packet.type === 'listening-cue') {
			const { frame, ...detail } = packet;
			log(`Listener · ${packet.decision}`, detail);
			if (frame && cue && cue.inputId === packet.inputId && !muted) {
				cue.offer({ text: packet.text, frame }, performance.now());
			}
			return;
		}
		if (packet.type === 'error') {
			report({
				stage: packet.stage,
				status: packet.status,
				body: packet.body,
				message: packet.message
			});
			void disconnect();
			return;
		}
		if (packet.type !== 'model') {
			log(packet.type, packet);
			return;
		}
		const e = packet.event;
		const at = elapsed();
		if (!live) {
			if (useListener && e.type === 'speech-started' && e.id) cue = new ListeningCue(e.id);
			if (e.type === 'response-started' || (e.type === 'transcript' && e.input && e.final_result))
				cue = undefined;
			if (e.type === 'speech-started') timeline.begin('speech', at, e.id);
			if (e.type === 'transcript' && (e.text || e.final_result)) {
				if (e.input) timeline.input(e.id, e.text, e.final_result, at);
				else if (e.text) timeline.mark(e.id, 'text', at);
			}
			if (e.type === 'response-ended') timeline.mark(undefined, 'modelEnd', at);
		}
		if (e.type === 'audio') {
			if (reply === 'responding') {
				const item = e.item_id || `live-${responseIndex}`;
				if (!live && e.frame.samples.length) timeline.mark(item, 'audio', at);
				const index = e.content_index ?? 0;
				if (live && e.item_id && (liveCursor?.item !== item || liveCursor?.index !== index))
					liveCursor = { type: 'played', item, index, ms: 0 };
				player?.enqueue(item, index, e.frame.samples, e.frame.sampleRate);
			}
			return;
		}
		if (e.type === 'response-started') {
			reply = 'responding';
			responseIndex++;
		}
		if (e.type === 'interrupted') {
			reply = 'idle';
			clearPlayback();
			if (!live) timeline.stop(at, false);
		}
		// Cascade keeps sending audio after the language model finishes.
		if (
			live
				? e.type === 'response-ended'
				: e.type === 'provider-state' && e.state.kind === 'synthesis-complete'
		) {
			reply = 'idle';
			player?.finishReply();
		}
		if (e.type === 'closed') {
			report({
				stage: live ? 'live' : undefined,
				message: e.reason || 'Provider closed the live session'
			});
			void disconnect();
			return;
		}
		if (e.type === 'transcription-failed') {
			report({
				stage: 'transcription',
				body: e.error,
				message:
					e.error?.message ||
					(typeof e.error === 'string' && e.error) ||
					'Try speaking again or type a message.'
			});
		}
		if (
			live &&
			provider === 'google' &&
			(e.type === 'response-ended' || e.type === 'interrupted')
		) {
			for (const row of transcripts) row.finished = true;
		}
		if (e.type === 'transcript') {
			const turnId = e.input
				? (turns.find((t) => e.id && t.inputId === e.id) ?? turns.at(-1))?.id
				: undefined;
			transcripts = updateTranscript(
				transcripts,
				e,
				live ? (provider === 'google' ? 'gemini' : 'openai') : 'cascade',
				turnId
			);
			if (!e.final_result || !e.text) return;
		}
		if (e.type === 'provider-state') {
			if (!live) {
				const state = e.state;
				if (state.kind === 'stt' && state.event?.kind === 'overlap') {
					const overlap = state.event;
					if (overlap.decision === 'checking') timeline.begin('speech', at, overlap.id);
					if (overlap.decision === 'continue') {
						timeline.input(overlap.id, overlap.text, true, at, true);
						transcripts = updateTranscript(
							transcripts,
							{
								id: overlap.id,
								text: overlap.text,
								input: true,
								final_result: true,
								text_output: false
							},
							'cascade'
						);
						const row = transcripts.find((t) => t.id === `in:${overlap.id}`);
						if (row) row.acknowledgement = true;
					}
					log(`overlap · ${overlap.decision}`, overlap);
					return;
				}
				if (state.kind === 'request')
					timeline.request(state.itemId, at, state.camera?.frames.length ?? 0);
				if (state.kind === 'tts-input') timeline.mark(state.itemId, 'tts', at);
				if (state.kind === 'synthesis-complete') timeline.mark(state.itemId, 'synthesisEnd', at);
			}
			if (!live && e.state.kind === 'playback-stop-requested') {
				// clear() queues final cursors before the acknowledgement. The
				// Rust runtime waits for it before constructing the next request.
				clearPlayback();
				void command({ type: 'playback-stopped', item: e.state.itemId }).catch(fail);
			}
			if (!live && e.state.kind === 'playback-cut') {
				const cut: PlaybackCut = e.state.cut;
				const row = transcripts.find((t) => t.id === `out:${cut.itemId}`);
				if (row) row.cut = cut;
			}
			if (!live && e.state.kind === 'request') {
				const retained = retainRequest(requestSnapshots, e.state, at);
				requestSnapshots = retained.requests;
				droppedRequests += retained.dropped;
			}
			if (!live && e.state.kind === 'provider-request') {
				const retained = attachProviderRequest(requestSnapshots, e.state.itemId, e.state.request);
				requestSnapshots = retained.requests;
				droppedRequests += retained.dropped;
			}
			if (e.state.kind === 'connected' && session.kind === 'Starting') {
				session = { ...session, kind: 'Active' };
				inputRate = e.state.inputSampleRate || 24000;
				const sessionId = id;
				startMedia().catch((e) => {
					if (id === sessionId) fail(e);
				});
			}
			log(e.state.kind || 'provider-state', e.state);
			return;
		}
		log(e.type, e);
	}
	async function connect() {
		if (!ready || phase !== 'Disconnected') return;
		const sessionInstructions = instructions;
		sessionOffline = offline;
		error = undefined;
		micStatus = 'Waiting for microphone';
		micLevel = 0;
		entries = [];
		turns = [];
		timeline = new TurnTimeline((value) => (turns = value));
		requestSnapshots = [];
		droppedRequests = 0;
		frameId = 0;
		transcripts = [];
		followConversation = true;
		muted = false;
		selected = null;
		started = performance.now();
		const current = new AbortController();
		session = { kind: 'Connecting', controller: current };
		try {
			player = new CascadePlayer(
				(cursor) => {
					if (!live) command(cursor).catch(fail);
					else if (liveCursor?.item === cursor.item && liveCursor.index === cursor.index)
						liveCursor = cursor;
				},
				(moment) => {
					if (!live) timeline.playback(moment.item, moment.kind, moment.at - started);
				}
			);
			await player.resume();
			if (current.signal.aborted || connection !== current) return;
			playbackTimer = setInterval(() => {
				player?.poll();
				playing = Boolean(player && player.bufferedSeconds > 0);
			}, 100);
			const response = await fetch('/api/cascade', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					offline,
					live,
					microphone: mic,
					adaptiveInterruptions: useDetector,
					listenerInstructions: useListener ? listenerInstructions : undefined,
					instructions: sessionInstructions,
					cameraContext,
					cameraFrameLimit: frameLimit,
					provider,
					model: live ? model : getModelIdForProvider(languageProvider, model),
					sttModel,
					tts,
					ttsModel,
					voice
				}),
				signal: current.signal
			});
			if (current.signal.aborted || connection !== current) return;
			if (!response.ok) {
				const detail = await response.json().catch(() => null);
				throw new Error(detail?.error || `Could not start session (HTTP ${response.status}).`);
			}
			const sessionId = response.headers.get('X-Session-Id');
			if (!sessionId || !response.body)
				throw new Error(
					'The session host returned an incomplete response. Restart the playground and try again.'
				);
			const input = new SessionInput(async (batch) => {
				if (current.signal.aborted) return;
				const response = await fetch(`/api/cascade/${sessionId}`, {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(batch.length === 1 ? batch[0] : batch),
					signal: current.signal
				});
				if (!response.ok) throw new Error((await response.json()).error || 'Input failed');
			});
			session = { kind: 'Starting', controller: current, id: sessionId, input };
			const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
			let pending = '';
			while (true) {
				const { value, done } = await reader.read();
				if (current.signal.aborted || connection !== current) return;
				if (done)
					throw new Error(
						'The session connection closed unexpectedly. Check that the playground is running, then start a new session.'
					);
				pending += value;
				let end;
				while ((end = pending.indexOf('\n')) >= 0) {
					const line = pending.slice(0, end);
					pending = pending.slice(end + 1);
					if (line) event(JSON.parse(line));
				}
				if (pending.length > 8 * 1024 * 1024) throw new Error('Runtime event exceeded 8 MiB');
			}
		} catch (e) {
			if (!current.signal.aborted && connection === current) fail(e);
		}
	}
	async function startMedia() {
		if ((!mic || offline) && !camera) return;
		const sessionId = id;
		const acquired =
			(mic && !offline) || cameraSource === 'webcam'
				? await navigator.mediaDevices.getUserMedia({
						audio:
							mic && !offline
								? { channelCount: 1, echoCancellation: true, noiseSuppression: true }
								: false,
						video:
							cameraSource === 'webcam' ? { width: { ideal: 640 }, height: { ideal: 360 } } : false
					})
				: undefined;
		if (!id || id !== sessionId) {
			acquired?.getTracks().forEach((t) => t.stop());
			return;
		}
		media = acquired;
		if (mic && !offline) {
			const track = media!.getAudioTracks()[0];
			const settings = track.getSettings();
			log('microphone-settings', {
				echoCancellation: settings.echoCancellation ?? 'not reported',
				noiseSuppression: settings.noiseSuppression ?? 'not reported',
				autoGainControl: settings.autoGainControl ?? 'not reported',
				sampleRate: settings.sampleRate,
				channelCount: settings.channelCount
			});
			muted = false;
			micStatus = 'Waiting for microphone';
			track.onended = () => {
				if (id === sessionId)
					fail('Microphone disconnected. Check the input device and reconnect.');
			};
			capture = new AudioContext();
			await capture.resume();
			if (id !== sessionId) return;
			let lastCaptured = performance.now(),
				lastSent = lastCaptured,
				capturedSamples = 0,
				sentSamples = 0;
			micTimer = setInterval(() => {
				const now = performance.now();
				let status = 'Microphone active · audio sent';
				if (muted) status = 'Microphone muted';
				else if (track.muted) status = 'Microphone unavailable — check your input device';
				else if (capture?.state !== 'running') status = 'Microphone paused — reconnect to resume';
				else if (now - lastCaptured > 2500) status = 'Microphone capture stalled — reconnect';
				else if (!capturedSamples) status = 'Waiting for microphone';
				else if (!sentSamples || now - lastSent > 2500) status = 'Microphone audio waiting to send';
				if (status !== micStatus) {
					log('microphone-status', {
						status,
						captureState: capture?.state,
						trackState: track.readyState,
						capturedSamples,
						sentSamples,
						queued: 'input' in session ? session.input.queued : 0
					});
					micStatus = status;
				}
				if (now - lastCaptured > 2500) micLevel = 0;
			}, 1000);
			const source = capture.createMediaStreamSource(media!);
			processor = capture.createScriptProcessor(4096, 1, 1);
			const mute = capture.createGain();
			mute.gain.value = 0;
			processor.onaudioprocess = (e) => {
				if (id !== sessionId) return;
				const samples = resampleToPcm(
					e.inputBuffer.getChannelData(0),
					capture!.sampleRate,
					inputRate
				);
				lastCaptured = performance.now();
				capturedSamples += samples.length;
				const rms =
					Math.sqrt(samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length) /
					32768;
				micLevel = Math.max(0, Math.min(1, (20 * Math.log10(Math.max(rms, 0.00001)) + 60) / 60));
				if (cue && !muted && !track.muted) {
					const next = cue.sample(rms, lastCaptured);
					const inputId = cue.inputId;
					if (next === 'expired') log('Listener · missed pause', { inputId });
					else if (next) {
						const at = elapsed();
						const played = player?.playCue(
							next.frame.samples,
							next.frame.sampleRate,
							(duration) => {
								if (id === sessionId) timeline.cue(inputId, next.text, at, at + duration * 1000);
							}
						);
						if (played) timeline.cue(inputId, next.text, at);
						log(played ? 'Listener · playing' : 'Listener · busy', { inputId, text: next.text });
					}
				}
				command({
					type: 'audio',
					samples: Array.from(samples),
					playing: useDetector && player?.playing
				})
					.then(() => {
						if (id !== sessionId) return;
						lastSent = performance.now();
						sentSamples += samples.length;
					})
					.catch((e) => {
						if (id === sessionId) fail(e);
					});
			};
			source.connect(processor);
			processor.connect(mute);
			mute.connect(capture.destination);
		}
		if (camera) {
			if (cameraSource === 'webcam') {
				if (!video) throw new Error('Camera preview is unavailable');
				video.srcObject = media!;
				await video.play();
				if (id !== sessionId) return;
			}
			await startSampling();
		}
	}
	function startSampling() {
		clearInterval(cameraTimer);
		cameraTimer = setInterval(() => void snapshot(), 1000 / captureRate);
		return snapshot();
	}
	async function snapshot() {
		if (!id || capturing) return;
		const source = cameraSource === 'room' ? roomCanvas : video;
		if (!source || (cameraSource === 'webcam' && !video?.videoWidth)) return;
		const sessionId = id;
		capturing = true;
		try {
			const canvas = document.createElement('canvas');
			canvas.width = 640;
			const width = source instanceof HTMLVideoElement ? source.videoWidth : source.width;
			const height = source instanceof HTMLVideoElement ? source.videoHeight : source.height;
			canvas.height = Math.round((640 * height) / width);
			canvas.getContext('2d')!.drawImage(source, 0, 0, canvas.width, canvas.height);
			const data = canvas.toDataURL('image/jpeg', 0.65).split(',')[1];
			const id = ++frameId,
				capturedAtMs = Math.floor(performance.now() - started);
			await command({
				type: 'image',
				data,
				mime: 'image/jpeg',
				...(!live ? { id, capturedAtMs } : {})
			});
		} catch (e) {
			if (id === sessionId) fail(e);
		} finally {
			capturing = false;
		}
	}
	async function mute() {
		muted = !muted;
		cue = undefined;
		player?.stopCue();
		media?.getAudioTracks().forEach((t) => (t.enabled = !muted));
		if (muted && !live) await command({ type: 'end-audio' });
	}
	function clearPlayback() {
		cue = undefined;
		player?.clear();
		if (live && provider === 'openai' && liveCursor) {
			command(liveCursor).catch(fail);
			liveCursor = undefined;
		}
	}
	async function stopReply() {
		reply = 'idle';
		clearPlayback();
		if (!live) timeline.stop(elapsed(), false);
		if (!live || provider === 'openai') await command({ type: 'interrupt' });
	}
	async function send() {
		if (!connected || !text.trim()) return;
		const value = text;
		text = '';
		clearPlayback();
		reply = 'idle';
		if (!live) {
			timeline.stop(elapsed());
			timeline.begin('typed', elapsed(), undefined, value);
		}
		await command({ type: 'text', text: value }).catch(fail);
	}
	async function disconnect() {
		cue = undefined;
		if (session.kind === 'Disconnecting' || session.kind === 'Disconnected') return;
		const old = id;
		connection?.abort();
		session = { kind: 'Disconnecting' };
		muted = false;
		if (playbackTimer) clearInterval(playbackTimer);
		playbackTimer = undefined;
		playing = false;
		liveCursor = undefined;
		reply = 'idle';
		if (cameraTimer) clearInterval(cameraTimer);
		cameraTimer = undefined;
		if (micTimer) clearInterval(micTimer);
		micTimer = undefined;
		micLevel = 0;
		if (processor) {
			processor.onaudioprocess = null;
			processor.disconnect();
			processor = undefined;
		}
		media?.getTracks().forEach((t) => {
			t.onended = null;
			t.stop();
		});
		media = undefined;
		const cleanup = await Promise.allSettled([
			capture?.close(),
			player?.close(),
			old ? fetch(`/api/cascade/${old}`, { method: 'DELETE', keepalive: true }) : undefined
		]);
		for (const result of cleanup) {
			if (result.status === 'rejected') log('session-cleanup-error', String(result.reason));
		}
		capture = undefined;
		player = undefined;
		if (!live) timeline.stop(elapsed(), true, error ? 'error' : 'session-ended');
		session = { kind: 'Disconnected' };
	}
	function chooseProvider() {
		if (live) {
			model = liveDefaults[provider].model;
			voice = liveDefaults[provider].voice;
			cameraSource = 'off';
			return;
		}
		model = configured[provider]?.model || languageProvider.defaultModel;
	}
	function chooseSpeech() {
		ttsModel = speechDefaults[tts].model;
		voice = speechDefaults[tts].voice;
	}
	onMount(() => {
		cameraSource = simulator ? 'room' : 'off';
		settingsOpen = false;
		fetch('/api/cascade')
			.then((r) => r.json())
			.then((v) => {
				instructions = live ? v.instructions.live : v.instructions.cascade;
				listenerInstructions = v.instructions.listener;
				deliveryProfiles = v.instructions.delivery;
				const params = new URLSearchParams(window.location.search);
				listen = params.get('listen') === '1';
				configured = v.language;
				ready = true;
				keys = v;
				if (live) {
					liveDefaults = v.live;
					provider = simulator ? 'google' : 'openai';
					offline = false;
					mic = true;
				}
				chooseProvider();
				if (live && simulator) cameraSource = 'room';
				if (!live) {
					if (params.get('stt') === 'flux-general-multi') sttModel = 'flux-general-multi';
					const requested = params.get('tts');
					if (requested === 'deepgram' || requested === 'openai' || requested === 'elevenlabs') {
						tts = requested;
					} else if (!keys.elevenlabs && (keys.openai || keys.deepgram)) {
						tts = keys.openai ? 'openai' : 'deepgram';
					}
					chooseSpeech();
					if (tts === 'elevenlabs' && v.voice) voice = v.voice;
					offline = !(configured[provider]?.configured && keys.deepgram && keys[tts]);
				}
			})
			.catch(fail);
		return () => {
			void disconnect();
		};
	});
</script>

<svelte:head
	><title>{live ? 'Live voice' : simulator ? 'Visual simulator' : 'Cascade'} · AIWrapper</title
	></svelte:head
>
<main class="agent-lab">
	<section class="session-bar" class:connected aria-label="Session controls">
		<div class="page-heading">
			<h1>{live ? 'Live voice' : simulator ? 'Visual simulator' : 'Cascade'}</h1>
			<div class="provider-summary">
				{#if !ready}Loading providers…
				{:else if offline}Offline test · Text only
				{:else}
					{#if !live && mic}Deepgram{sttModel === 'flux-general-multi' ? ' Multilingual' : ''}
						<ArrowRight size={13} />{/if}
					{languageProvider.label}
					{#if !live}<ArrowRight size={13} /> {speechDefaults[tts].label}{/if}
					{#if useListener}
						· Listening cues{/if}
					{#if useDetector}
						· Adaptive interruptions{/if}
				{/if}
			</div>
		</div>
		<div class="session-status">
			<span class:active={connected} class:attention={Boolean(error)} class="status-dot"></span>
			<span role="status"
				>{phase === 'Disconnected'
					? error
						? 'Needs attention'
						: ready
							? 'Ready'
							: 'Loading'
					: playing && connected
						? 'Speaking'
						: connected && phase === 'Listening' && (offline || !mic || muted)
							? 'Ready for text'
							: phase}</span
			>
		</div>
		<div class="session-actions">
			{#if !live || provider === 'google'}
				<select
					class="input-mode"
					aria-label="Session input"
					bind:value={cameraSource}
					disabled={!ready || phase !== 'Disconnected'}
				>
					<option value="off">No video</option><option value="room">3D simulator</option><option
						value="webcam">Webcam</option
					>
				</select>
			{/if}
			<button
				class="settings-button"
				aria-label="Open session settings"
				title="Session settings"
				onclick={showSettings}><Settings2 size={18} /></button
			>
			{#if phase === 'Connecting'}
				<button class="primary" onclick={() => void disconnect()}
					><Square size={16} /> Cancel connection</button
				>
			{:else if !connected}
				<button
					class="primary"
					disabled={!ready || phase !== 'Disconnected' || (cameraSource === 'room' && !roomCanvas)}
					onclick={() => void connect()}
					><Play size={16} fill="currentColor" />
					{offline ? 'Start offline test' : 'Start session'}</button
				>
			{:else}
				<button class="primary end" onclick={() => void disconnect()}
					><Square size={16} fill="currentColor" /> End session</button
				>
			{/if}
			<button
				class:mic-enabled={mic && !muted && !offline}
				aria-pressed={mic && !muted && !offline}
				aria-label={offline
					? 'Microphone unavailable in offline mode'
					: connected && mic
						? muted
							? 'Unmute microphone'
							: 'Mute microphone'
						: mic
							? 'Turn microphone off'
							: 'Turn microphone on'}
				disabled={offline || !ready || phase === 'Connecting' || (connected && !mic)}
				onclick={() => {
					if (connected) void mute().catch(fail);
					else mic = !mic;
				}}
			>
				{#if mic && !muted && !offline}<Mic size={17} />{:else}<MicOff size={17} />{/if}
				{offline || !mic ? 'Mic off' : muted && connected ? 'Mic muted' : 'Mic on'}
			</button>
			{#if connected}<button onclick={() => void stopReply().catch(fail)}
					><Volume2 size={17} />{live && provider === 'google'
						? 'Stop playback'
						: 'Stop reply'}</button
				>{/if}
		</div>
		{#if connected || offline || !mic}<div class="input-status">
				{#if connected && mic && !offline}<meter
						min="0"
						max="1"
						value={muted ? 0 : micLevel}
						aria-label="Microphone input level"
					></meter>{/if}
				<span
					>{offline
						? ready && !keys.deepgram
							? 'Voice requires DEEPGRAM_API_KEY in the root .env. Type to test offline.'
							: 'Offline mode echoes typed messages. No provider calls.'
						: !mic
							? connected
								? 'End the session to enable the mic, or type a message.'
								: 'Turn on the microphone to speak, or type a message.'
							: muted
								? 'Microphone muted'
								: micStatus}</span
				>
				{#if simulator && offline && !connected && configured.google?.configured}
					<a class="text-button" href="/speech-to-speech?input=room"
						>Talk in this room with Gemini Live</a
					>
				{/if}
				{#if offline && !connected}<button class="text-button" onclick={showSettings}
						>Change mode</button
					>{/if}
			</div>{/if}
	</section>
	{#if error}<div role="alert" class="error-banner">
			<AlertCircle size={18} />
			<div class="error-content">
				<strong>{error.title}</strong>
				<p>{error.message}</p>
				{#if error.details}
					{#key error}
						<details>
							<summary>Technical details</summary>
							<pre>{error.details}</pre>
						</details>
					{/key}
				{/if}
			</div>
		</div>{/if}

	{#if !live && camera}
		<FrameStrip
			latest={frameRequests.at(-1)}
			offline={connected || frameRequests.length ? sessionOffline : offline}
			{fps}
			limit={cameraContext === 'latest' ? 1 : frameLimit}
			active={phase !== 'Disconnected'}
			dropped={droppedRequests > 0}
			settings={showFrameSettings}
		/>
	{/if}
	<div class="workspace" class:no-visual={!camera}>
		{#if cameraSource === 'room'}<RoomSimulator
				bind:canvas={roomCanvas}
				bind:space
				onchange={() => {
					if (cameraTimer && !live) void startSampling();
				}}
				active={connected && frameId > 0}
				fps={captureRate}
				onfailure={(message) => {
					if (connection) fail(message);
				}}
			/>
		{:else if cameraSource === 'webcam'}
			<section class="camera-card" aria-label="Camera preview">
				<div class="card-heading">
					<h2>Agent view</h2>
					<span class="small-label"
						>{connected ? `Webcam · ${captureRate} fps` : 'Webcam preview'}</span
					>
				</div>
				<div class="camera-preview">
					<video
						bind:this={video}
						autoplay
						muted
						playsinline
						aria-label="Camera preview"
						class:visible={connected}
					></video>
					{#if !connected}<div class="empty-camera">
							<Video size={30} />
							<p>Your webcam appears here when the session starts.</p>
						</div>{/if}
				</div>
			</section>
		{/if}
		<section class="conversation" aria-label="Conversation">
			<div class="card-heading">
				<h2><MessageSquare size={17} />Conversation</h2>
				<span class="small-label"
					>{connected
						? 'Live transcript'
						: transcripts.length
							? 'Session ended'
							: offline || !mic
								? 'Text input'
								: 'Voice + text'}</span
				>
			</div>
			<div
				class="conversation-feed"
				bind:this={conversationFeed}
				onscroll={() => {
					if (conversationFeed)
						followConversation =
							conversationFeed.scrollHeight -
								conversationFeed.scrollTop -
								conversationFeed.clientHeight <
							64;
				}}
			>
				{#each transcripts as t}
					{@const heard =
						t.input && t.turnId ? turns.find((turn) => turn.id === t.turnId)?.cues : undefined}
					<article class:user-message={t.input} class="message">
						<p class="speaker">
							{t.input ? 'You' : 'Agent'}{t.acknowledgement ? ' · Agent continued' : ''}
						</p>
						{#if t.cut}
							{#if t.cut.retainedText}<p class="message-text">{t.cut.retainedText}</p>{/if}
							<p class="interruption-marker">
								<Square size={11} fill="currentColor" />
								Interrupted by user · {(t.cut.playedMs / 1000).toFixed(1)}s played
							</p>
							<p class="cut-accuracy">
								{t.cut.accuracy === 'provider-timed'
									? 'Cutoff from speech timing'
									: t.cut.accuracy === 'estimated'
										? 'Approximate word boundary'
										: 'Last confirmed complete segment'}
								{!t.cut.playbackConfirmed ? ' · final playback report unavailable' : ''}
							</p>
							{#if t.cut.unplayedText}<details class="unplayed-text">
									<summary>Generated remainder · excluded from model history</summary>
									<p class="message-text">{t.cut.unplayedText}</p>
									{#if t.cut.accuracy !== 'provider-timed'}<p class="cut-accuracy">
											Some words near this approximate cutoff may have played.
										</p>{/if}
								</details>{/if}
						{:else}<p class="message-text">{t.text}</p>{/if}
						{#if heard}<p class="listener-note">
								<AudioLines size={14} /> While you spoke · {heard
									.map((c) => `“${c.text}”`)
									.join(' · ')}
							</p>{/if}
						{#if !live && t.input && !t.acknowledgement && t.turnId && turns.some((turn) => turn.id === t.turnId)}<button
								class="inspect-request"
								onclick={() => timelineView?.inspect(t.turnId!)}>Inspect request</button
							>{/if}
					</article>
				{:else}
					<div class="conversation-empty">
						<div class="empty-icon"><AudioLines size={29} /></div>
						<h3>
							{connected
								? mic && !offline && !muted
									? 'Listening for your voice'
									: 'Send a message'
								: 'Start a conversation'}
						</h3>
						<p>
							{offline
								? 'Type a message to test the pipeline with an echo reply.'
								: connected
									? 'Your messages and the agent’s replies will appear here.'
									: mic
										? 'Start a session to talk to your agent or send a message.'
										: 'Start a session to send a message.'}
						</p>
						{#if cameraSource === 'room'}
							<div class="prompts">
								<small>Try asking</small>
								{#each ['What do you see?', space.question, 'What changed since we started?'] as prompt}
									<button
										onclick={() => {
											text = prompt;
											composerInput.focus();
										}}>{prompt}<ArrowUpRight size={15} /></button
									>
								{/each}
							</div>
						{/if}
					</div>
				{/each}
			</div>
			<form
				class="message-form"
				onsubmit={(e) => {
					e.preventDefault();
					void send();
				}}
			>
				<div class="composer">
					<input
						id="agent-message"
						aria-label="Message"
						bind:value={text}
						bind:this={composerInput}
						placeholder="Ask your agent…"
					/>
					<button
						class="send-button"
						aria-label="Send message"
						disabled={!connected || !text.trim()}><Send size={17} /></button
					>
				</div>
			</form>
		</section>
	</div>

	<div class="secondary-panels">
		{#if !live}
			<TurnTimelineView bind:this={timelineView} {turns} {elapsed} requests={requestSnapshots} />
		{/if}
		<details bind:open={settingsOpen} bind:this={settingsPanel} class="panel">
			<summary
				><Settings2 size={19} /><span
					><strong>Session settings</strong><small>Instructions, providers, and visual input</small
					></span
				><ChevronDown size={17} class="chevron" /></summary
			>
			<div class="instruction-editor">
				<label for="system-instructions">System instructions</label>
				<textarea
					id="system-instructions"
					bind:value={instructions}
					disabled={!ready}
					rows="7"
					maxlength="16000"
					spellcheck="false"
					aria-describedby="instructions-help"
				></textarea>
				<p id="instructions-help">
					Edits stay on this page and apply to the next session. Reloading resets them to the
					defaults.
				</p>
				{#if deliveryPrompt}
					<details class="delivery">
						<summary>Automatic voice instructions · {ttsModel}</summary>
						<p>{deliveryPrompt}</p>
					</details>
				{/if}
			</div>
			<fieldset disabled={!ready || phase !== 'Disconnected'} class="settings-fields space-y-5">
				{#if !live}
					<div class="listener-settings">
						<label class="flex items-center gap-2">
							<input
								type="checkbox"
								disabled={!englishMic}
								checked={englishMic && listen}
								onchange={(event) => (listen = event.currentTarget.checked)}
							/>
							Listening cues · Experimental
						</label>
						<p>
							{englishMic
								? 'The agent can acknowledge you during brief pauses. It checks again as you keep talking, at most once every 4 seconds. Each check sends recent words to the selected model and may use extra speech credits.'
								: 'Enable the microphone and English transcription in a live Cascade session to try listening cues.'}
						</p>
						{#if englishMic && listen}
							<details>
								<summary>Listener prompt <ChevronDown size={14} /></summary>
								<textarea
									aria-label="Listener prompt"
									rows="5"
									maxlength="1000"
									bind:value={listenerInstructions}
								></textarea>
								<p>
									Use short cues such as “Mm-hmm”, “Uh-huh”, “Okay”, “Got it” or “I see”. Longer
									replies are filtered out. Edits last until reload.
								</p>
							</details>
						{/if}
					</div>
				{/if}
				{#if live}
					<div class="grid gap-4 md:grid-cols-3">
						<label
							>Provider<select
								aria-label="Live provider"
								bind:value={provider}
								onchange={chooseProvider}
							>
								<option value="openai"
									>OpenAI Realtime{configured.openai?.configured
										? ' · configured'
										: ' · key missing'}</option
								>
								<option value="google"
									>Gemini Live{configured.google?.configured
										? ' · configured'
										: ' · key missing'}</option
								>
							</select></label
						>
						<label>Model<input aria-label="Live model ID" bind:value={model} /></label>
						<label>Voice<input aria-label="Voice ID" bind:value={voice} /></label>
					</div>
					{#if provider === 'google'}<p class="text-sm text-neutral-600">
							Speak to interrupt Gemini. Stop playback silences local audio; it does not cancel
							generation.
						</p>{/if}
				{:else}
					<label class="flex items-center gap-2"
						><input type="checkbox" bind:checked={offline} />Offline test — echo replies and a short
						tone, no API calls (typed input only; microphone disabled)</label
					>
					<div class="grid gap-4 md:grid-cols-3">
						<div class="space-y-2">
							<label for="stt"
								>Transcription · {keys.deepgram ? 'key configured' : 'key missing'}</label
							><select id="stt" bind:value={sttModel}
								><option value="flux-general-en">Deepgram Flux · English</option><option
									value="flux-general-multi">Deepgram Flux · Multilingual</option
								></select
							>
							{#if sttModel === 'flux-general-multi'}
								<small
									>Switch languages as you speak. Choose a voice that supports both languages.
									Interruptions are immediate and listening cues are off.</small
								>
							{:else if keys.adaptiveInterruptions}
								<label for="interruptions">Interruptions</label>
								<select id="interruptions" bind:value={adaptive}>
									<option value={true}>Adaptive · Pipecat</option>
									<option value={false}>Immediate</option>
								</select>
								<small
									>{adaptive
										? 'Brief acknowledgments can pass while the agent speaks. Evaluated locally in English.'
										: 'Stop the reply as soon as speech is detected.'}</small
								>
							{/if}
						</div>
						<div class="space-y-2">
							<label for="llm">Language model</label><select
								id="llm"
								bind:value={provider}
								onchange={chooseProvider}
								>{#each providerConfigs as p}<option value={p.id}
										>{p.label}{configured[p.id]?.configured ? ' · configured' : ''}</option
									>{/each}</select
							><input
								aria-label="Language model ID"
								list="cascade-language-models"
								bind:value={model}
								placeholder="Model ID"
							/>
							<datalist id="cascade-language-models">
								{#each getProviderModels(languageProvider) as choice}
									<option value={choice.id}>{choice.name}</option>
								{/each}
							</datalist>
						</div>
						<div class="space-y-2">
							<label for="tts">Speech output</label><select
								id="tts"
								bind:value={tts}
								onchange={chooseSpeech}
							>
								{#each Object.entries(speechDefaults) as [id, defaults]}
									<option value={id}
										>{defaults.label}{keys[id as keyof typeof speechDefaults]
											? ' · configured'
											: ''}</option
									>
								{/each}
							</select>
							<input aria-label="Speech model ID" list="speech-models" bind:value={ttsModel} />
							<datalist id="speech-models">
								{#if tts === 'elevenlabs'}
									<option value="eleven_flash_v2_5">Flash v2.5</option>
								{/if}
								{#each new Set([speechDefaults[tts].model, ...(speechProfile?.models ?? [])]) as id}
									<option value={id}
										>{speechProfile?.models.includes(id)
											? 'Expressive voice'
											: speechDefaults[tts].label}</option
									>
								{/each}
							</datalist>
							{#if tts === 'deepgram'}
								<p class="text-xs text-neutral-500">
									The Aura model ID selects the voice and language.
								</p>
							{:else}
								<input aria-label="Voice ID" bind:value={voice} />
								{#if tts === 'elevenlabs'}<p class="text-xs text-neutral-500">
										ElevenLabs defaults to Roger. You can paste another voice ID.
									</p>{/if}
							{/if}
						</div>
					</div>
				{/if}
				<div class="frame-settings" tabindex="-1" bind:this={frameSettings}>
					<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
						<label
							>Visual input<select
								aria-label="Visual input"
								bind:value={cameraSource}
								disabled={live && provider !== 'google'}
							>
								<option value="off">Off</option><option value="webcam">Webcam</option><option
									value="room">3D simulator</option
								>
							</select></label
						>
						{#if !live && camera}
							<label
								>Capture rate<select aria-label="Capture rate" bind:value={fps}>
									<option value={0.5}>Every 2 seconds</option>
									<option value={1}>Every second</option>
									<option value={2}>Twice a second</option>
								</select></label
							>
							<label
								>Frame selection<select aria-label="Frame selection" bind:value={cameraContext}>
									<option value="recent">Recent history</option><option value="latest"
										>Latest frame only</option
									>
								</select></label
							>
							{#if cameraContext === 'recent'}
								<label
									>Max frames per request<select
										aria-label="Max frames per request"
										bind:value={frameLimit}
									>
										{#each [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as n}<option value={n}>{n}</option
											>{/each}
									</select></label
								>
							{/if}
						{/if}
					</div>
					{#if camera}
						<p class="mt-3 text-sm text-slate-600">
							{#if live}Frames stream directly to the live provider at 1 fps.
							{:else}
								{#if cameraContext === 'latest'}Each request uses only the newest frame.
								{:else}Use up to {frameLimit} frames since your last turn. If there are more, keep up
									to {Math.floor(frameLimit / 2)} from the last 6 seconds and sample the rest evenly over
									time.
								{/if}
								Reuse the latest if nothing is new. Frames expire after 5 minutes. Each request allows
								4 MiB of encoded images.
							{/if}
						</p>
					{/if}
				</div>
			</fieldset>
			{#if connected}<p class="panel-note">
					End the session to change providers, capture rate or frame selection.
				</p>{/if}
		</details>
		{#if !live && (camera || frameCount)}
			<details class="panel">
				<summary
					><Images size={19} /><span
						><strong>Frames sent to the model <span class="count">{frameCount}</span></strong><small
							>{frameCount
								? 'Review exact images and capture times'
								: 'Selected images appear after your first question'}</small
						></span
					><ChevronDown size={17} class="chevron" /></summary
				>
				<FrameReview requests={frameRequests} dropped={droppedRequests} />
			</details>
		{/if}
		<details class="panel">
			<summary
				><List size={19} /><span
					><strong>Session events <span class="count">{entries.length}</span></strong><small
						>Requests, provider errors, and playback activity</small
					></span
				><ChevronDown size={17} class="chevron" /></summary
			>
			<div class="event-panel">
				<p class="panel-note">
					Select an event to inspect it. Retained after the session ends; last 300 events.
				</p>
				{#if connected && mic && !offline && !live}<button
						class="finish-speaking"
						onclick={() => void command({ type: 'end-audio' }).catch(fail)}
						>Finish speaking manually</button
					>{/if}
				<div class="event-layout">
					<div class="event-list">
						{#each entries as entry, i}<button
								class="event"
								class:selected-event={selected === i}
								onclick={() => (selected = i)}><span>{entry.time}s</span>{entry.label}</button
							>
						{:else}<p class="panel-note">
								No events yet. Start a session to record activity.
							</p>{/each}
					</div>
					{#if selected !== null && entries[selected]}<pre>{entries[selected]
								.detail}</pre>{:else}<div class="event-empty">Event details appear here.</div>{/if}
				</div>
			</div>
		</details>
	</div>
</main>

<style>
	button.inspect-request {
		border: 0;
		background: transparent;
		padding: 0;
		margin-top: 10px;
		font-size: 12px;
		color: #176957;
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}
	:global(body:has(.agent-lab)) {
		background: #f6f8f9;
	}
	.agent-lab {
		max-width: 1440px;
		margin: auto;
		padding: 0 32px 46px;
		color: #192c35;
		letter-spacing: -0.12px;
	}
	.session-bar {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 12px 20px;
		padding: 23px 0;
	}
	.session-bar.connected {
		position: sticky;
		top: 0;
		z-index: 10;
		background: #f6f8f9;
		padding: 14px 0;
	}
	.page-heading {
		margin-right: auto;
	}
	h1 {
		font-size: 25px;
		letter-spacing: -0.85px;
		font-weight: 660;
		line-height: 1.25;
	}
	.provider-summary {
		display: flex;
		align-items: center;
		gap: 7px;
		color: #5c6c75;
		font-size: 13px;
		margin-top: 4px;
	}
	.session-actions {
		display: flex;
		gap: 8px;
		align-items: stretch;
		flex-wrap: wrap;
	}
	select.input-mode {
		width: auto;
		cursor: pointer;
		border-radius: 9px;
		padding: 0 32px 0 12px;
		font-weight: 520;
		min-height: 38px;
	}
	.session-actions .primary {
		order: 2;
	}
	.settings-button {
		padding: 9px 11px;
	}
	button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		border: 1px solid #d9e0e2;
		border-radius: 8px;
		padding: 9px 13px;
		font-size: 13px;
		font-weight: 500;
		background: #fff;
		color: #34434b;
		cursor: pointer;
		transition: background 0.12s;
	}
	button:hover:not(:disabled) {
		background: #f0f4f4;
	}
	button:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
	button:focus-visible,
	summary:focus-visible,
	input:focus-visible,
	select:focus-visible {
		outline: 2px solid #12816c;
		outline-offset: 3px;
	}
	button.primary {
		background: #007864;
		border-color: #176957;
		color: white;
		min-width: 142px;
	}
	button.primary:hover:not(:disabled) {
		background: #105443;
	}
	button.end {
		background: #263c43;
		border-color: #263c43;
	}
	button.mic-enabled {
		color: #166654;
		background: #edf7f2;
		border-color: #c8e2d8;
	}
	.session-status {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 13px;
		font-weight: 550;
	}
	.status-dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: #9aa8af;
	}
	.status-dot.active {
		background: #24856a;
		box-shadow: 0 0 0 3px #24856a17;
	}
	.status-dot.attention {
		background: #c24e3c;
	}
	.input-status {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-basis: 100%;
		color: #627178;
		font-size: 12px;
	}
	meter {
		width: 64px;
		height: 12px;
		flex-shrink: 0;
		accent-color: #176957;
	}
	button.text-button {
		border: 0;
		background: transparent;
		color: #176957;
		padding: 0;
		text-decoration: underline;
		font-size: 12px;
		flex-shrink: 0;
	}
	.error-content {
		min-width: 0;
		flex: 1;
		overflow-wrap: anywhere;
	}
	.error-content strong {
		display: block;
		margin-bottom: 3px;
	}
	.error-content summary {
		display: list-item;
		list-style: disclosure-closed;
		font-size: 12px;
		color: inherit;
		padding: 7px 0 0;
		font-weight: 550;
	}
	.error-content details[open] > summary {
		list-style: disclosure-open;
		border: 0;
	}
	.error-content summary::-webkit-details-marker {
		display: inline;
	}
	.error-content pre {
		margin-top: 8px;
		background: #ffffffbf;
		color: #672620;
		padding: 12px;
		font-size: 12px;
		max-height: 220px;
		overflow: auto;
	}
	.error-banner {
		display: flex;
		gap: 10px;
		align-items: flex-start;
		border: 1px solid #efc8c0;
		background: #fff4f1;
		color: #9b3424;
		border-radius: 10px;
		padding: 14px;
		font-size: 14px;
		margin-bottom: 20px;
	}
	.workspace {
		display: grid;
		grid-template-columns: minmax(0, 2.06fr) minmax(330px, 1fr);
		gap: 20px;
		align-items: stretch;
	}
	.workspace.no-visual {
		grid-template-columns: minmax(0, 1fr);
	}
	.conversation,
	.camera-card {
		min-width: 0;
		border: 1px solid #dfe5e7;
		border-radius: 12px;
		overflow: hidden;
		background: white;
		display: flex;
		flex-direction: column;
	}
	.conversation {
		contain: size;
		min-height: 0;
		box-shadow: 0 3px 9px #1b424805;
		border-radius: 16px;
	}
	.no-visual .conversation,
	.camera-card + .conversation {
		height: clamp(420px, 57vh, 680px);
	}
	.no-visual .message-form,
	.no-visual .conversation-feed {
		width: 100%;
		max-width: 950px;
		margin: auto;
	}

	.card-heading {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 17px 20px;
		border-bottom: 1px solid #edf0f1;
	}
	h2 {
		font-size: 15px;
		font-weight: 620;
		display: flex;
		gap: 9px;
		align-items: center;
	}
	.small-label {
		color: #586c75;
		font-size: 11px;
		line-height: 1.6;
		border-radius: 20px;
		background: #f0f4f6;
		padding: 3px 10px;
	}
	.conversation-feed {
		flex: 1;
		height: 0;
		overflow-y: auto;
		padding: 20px;
		min-height: 0;
		overscroll-behavior: contain;
	}
	.conversation-empty {
		min-height: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
		max-width: 320px;
		margin: auto;
		color: #61747e;
		font-size: 13px;
		line-height: 1.55;
	}
	.conversation-empty p {
		max-width: 260px;
	}
	.empty-icon {
		display: grid;
		place-items: center;
		width: 60px;
		height: 60px;
		border-radius: 50%;
		background: #e0f5ed;
		color: #007760;
		margin-bottom: 19px;
		box-shadow: 0 0 0 7px #f3fbf8;
	}
	.conversation-empty h3 {
		color: #213339;
		font-size: 18px;
		letter-spacing: -0.45px;
		font-weight: 610;
		margin-bottom: 6px;
	}
	.prompts {
		display: grid;
		width: 100%;
		gap: 7px;
		text-align: left;
		margin-top: 32px;
	}
	.prompts small {
		font-size: 12px;
		font-weight: 550;
		margin-bottom: 2px;
	}
	.prompts button {
		justify-content: space-between;
		font-weight: 450;
		font-size: 13px;
		padding: 9px 12px;
		text-align: left;
		border-color: #e0e6e8;
	}
	.prompts button:hover {
		color: #00725f;
		border-color: #92c7be;
	}
	.prompts :global(svg) {
		color: #688188;
		flex-shrink: 0;
	}
	.message {
		padding: 12px 14px;
		border-radius: 10px;
		background: #f2f5f4;
		margin-bottom: 12px;
	}
	.message.user-message {
		background: #f2f5f8;
	}
	.speaker {
		font-size: 11px;
		font-weight: 650;
		color: #6b7c83;
		margin-bottom: 5px;
	}
	.message-text {
		white-space: pre-wrap;
		overflow-wrap: anywhere;
		font-size: 14px;
		line-height: 1.55;
	}
	.interruption-marker {
		display: flex;
		align-items: center;
		gap: 6px;
		margin-top: 10px;
		font-size: 12px;
		color: #94621d;
		font-weight: 550;
		border-top: 1px dashed #d8c5a5;
		padding-top: 8px;
	}
	.cut-accuracy {
		font-size: 11px;
		color: #7c7467;
		margin-top: 4px;
	}
	.unplayed-text {
		margin-top: 10px;
	}
	.unplayed-text > summary {
		display: list-item;
		list-style: disclosure-closed;
		padding: 0;
		font-size: 11px;
		color: #76838a;
		border: 0;
	}
	.unplayed-text[open] > summary {
		list-style: disclosure-open;
	}
	.unplayed-text > .message-text {
		color: #78868c;
		margin-top: 8px;
	}
	.message-form {
		padding: 16px;
	}
	.composer {
		display: flex;
		align-items: center;
		padding: 6px;
		gap: 6px;
		border: 1px solid #d9e2e4;
		border-radius: 12px;
		background: #f9fafb;
	}
	.composer:focus-within {
		outline: 2px solid #15806c;
	}
	input:not([type='checkbox']),
	select {
		width: 100%;
		min-width: 0;
		border: 1px solid #d7dfe2;
		border-radius: 7px;
		padding: 9px 10px;
		font-size: 13px;
		background-color: white;
		color: #34454d;
	}
	.composer input:not([type='checkbox']) {
		background: none;
		border: 0;
		outline: none;
		font-size: 14px;
		padding: 6px 8px;
		flex: 1;
	}
	button.send-button {
		padding: 10px;
		background: #007864;
		border-color: #176957;
		color: white;
	}
	.camera-preview {
		position: relative;
		flex: 1;
		background: #f1f4f4;
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 300px;
	}
	video {
		width: 100%;
		max-height: 470px;
		object-fit: contain;
		visibility: hidden;
	}
	video.visible {
		visibility: visible;
	}
	.empty-camera {
		position: absolute;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;
		font-size: 13px;
		color: #718087;
		max-width: 250px;
		text-align: center;
	}
	.secondary-panels {
		display: grid;
		gap: 10px;
		margin-top: 22px;
		grid-template-columns: minmax(0, 1fr);
	}
	.panel {
		scroll-margin-top: 16px;
	}
	.session-bar.connected ~ .secondary-panels {
		scroll-margin-top: 144px;
	}
	.session-bar.connected ~ .secondary-panels :global(details) {
		scroll-margin-top: 144px;
	}
	@media (max-width: 900px) {
		.session-bar.connected ~ .secondary-panels :global(details) {
			scroll-margin-top: 212px;
		}
	}
	.panel {
		border: 1px solid #dfe5e7;
		border-radius: 10px;
		background: white;
		min-width: 0;
	}
	summary {
		display: flex;
		align-items: center;
		gap: 13px;
		padding: 15px 18px;
		cursor: pointer;
		color: #62757d;
		list-style: none;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary > span {
		flex: 1;
		min-width: 0;
	}
	summary strong {
		display: block;
		color: #36474f;
		font-size: 13px;
		font-weight: 550;
	}
	summary small {
		display: block;
		color: #7a888f;
		font-size: 12px;
		margin-top: 3px;
	}
	summary :global(.chevron) {
		transition: transform 0.15s;
	}
	details[open] > summary :global(.chevron) {
		transform: rotate(180deg);
	}
	details[open] > summary {
		border-bottom: 1px solid #edf0f1;
	}
	.count {
		font-size: 11px;
		font-weight: 450;
		color: #7b8a91;
		margin-left: 5px;
	}
	.instruction-editor {
		padding: 20px 20px 0;
	}
	.listener-note {
		display: flex;
		align-items: center;
		gap: 6px;
		color: #096956;
		font-size: 12px;
		margin-top: 8px;
	}
	.listener-settings {
		background: #f4f9f8;
		padding: 14px 16px;
		border-radius: 10px;
	}
	.listener-settings p {
		font-size: 12px;
		color: #50656a;
		margin: 5px 0;
	}
	.listener-settings summary {
		cursor: pointer;
		padding: 5px 0;
		font-size: 13px;
		color: #096956;
	}
	.listener-settings textarea {
		width: 100%;
		padding: 10px;
		border: 1px solid #c7d8d8;
		border-radius: 6px;
		font-size: 13px;
	}
	.delivery {
		background: #f4f9f8;
		padding: 10px 12px;
		border-radius: 8px;
		margin-top: 10px;
	}
	.delivery summary {
		cursor: pointer;
		font-size: 13px;
		color: #096956;
	}
	.instruction-editor .delivery p {
		color: #34454d;
		line-height: 1.5;
	}
	.instruction-editor label {
		display: block;
		font-size: 13px;
		font-weight: 550;
		margin-bottom: 8px;
	}
	.instruction-editor textarea {
		display: block;
		width: 100%;
		min-height: 140px;
		resize: vertical;
		border: 1px solid #d7dfe2;
		border-radius: 7px;
		padding: 10px 12px;
		font: inherit;
		font-size: 13px;
		line-height: 1.6;
		color: #34454d;
		background: white;
	}
	.instruction-editor textarea:focus-visible {
		outline: 2px solid #12816c;
		outline-offset: 3px;
	}
	.instruction-editor p {
		color: #75838b;
		font-size: 12px;
		margin-top: 7px;
	}
	.frame-settings:focus {
		outline: 2px solid #82bfb1;
		outline-offset: 8px;
		border-radius: 5px;
	}
	.settings-fields {
		padding: 20px;
		font-size: 13px;
	}
	.settings-fields label {
		color: #4c5c64;
		font-size: 12px;
	}
	.panel-note {
		font-size: 12px;
		color: #75838b;
		padding: 0 20px 16px;
	}
	.event-panel {
		padding-top: 16px;
	}
	.event-layout {
		display: grid;
		grid-template-columns: minmax(200px, 1fr) minmax(0, 2fr);
		gap: 16px;
		padding: 0 18px 18px;
	}
	.event-list {
		max-height: 320px;
		overflow: auto;
		border: 1px solid #e3e8ea;
		border-radius: 7px;
	}
	.event {
		display: flex;
		width: 100%;
		text-align: left;
		justify-content: flex-start;
		border: 0;
		border-radius: 0;
		padding: 10px;
		font-size: 12px;
		border-bottom: 1px solid #edf0f1;
	}
	.event span {
		font-family: monospace;
		color: #819099;
		min-width: 60px;
	}
	.event.selected-event {
		background: #edf6f2;
		color: #176957;
	}
	pre {
		max-height: 320px;
		overflow: auto;
		border-radius: 7px;
		background: #f5f7f8;
		padding: 14px;
		font-size: 11px;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	.event-empty {
		display: grid;
		place-items: center;
		color: #829098;
		font-size: 12px;
		background: #f8fafa;
		border-radius: 7px;
	}
	.finish-speaking {
		margin: 0 20px 16px;
	}
	@media (max-width: 1100px) {
		.session-bar {
			gap: 10px;
		}
		.session-status {
			font-size: 12px;
		}
		.prompts {
			margin-top: 16px;
		}
		.conversation-feed {
			padding: 14px;
		}
		.empty-icon {
			width: 42px;
			height: 42px;
			margin-bottom: 13px;
		}
	}
	@media (max-width: 900px) {
		.agent-lab {
			padding: 0 18px 36px;
		}
		.workspace {
			grid-template-columns: minmax(0, 1fr);
			gap: 16px;
		}
		.conversation {
			height: 490px;
		}
		.session-status {
			display: flex;
		}
		.session-bar {
			padding: 16px 0;
		}
		.session-actions {
			flex-basis: 100%;
		}
	}
	@media (max-width: 520px) {
		.agent-lab {
			padding: 0 12px 30px;
		}
		.session-actions {
			gap: 6px;
		}
		.session-actions select.input-mode {
			font-size: 12px;
			padding: 0 22px 0 7px;
			background-position: right 3px center;
		}
		.session-actions .primary {
			flex-grow: 1;
		}
		.provider-summary {
			font-size: 11px;
		}
		.input-status {
			flex-wrap: wrap;
		}
		button {
			padding: 8px 10px;
			font-size: 12px;
		}
		button.primary {
			min-width: 0;
		}
		.session-status {
			font-size: 12px;
		}
		.input-status {
			font-size: 11px;
		}
		.event-layout {
			grid-template-columns: 1fr;
		}
		h1 {
			font-size: 23px;
		}
	}
</style>
