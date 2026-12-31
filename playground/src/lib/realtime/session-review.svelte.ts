import type { Transcript } from 'aiwrapper/client';
import {
	attachProviderRequest,
	cameraRequest,
	readableRequest,
	retainRequest,
	type ProviderRequest,
	type RequestPayload,
	type RequestSnapshot
} from './request-snapshot';
import { updateTranscript, type PlaybackCut, type TranscriptRow } from './transcript';
import { TurnTimeline, type TurnTiming } from './turn-timeline';

type Entry = { time: string; label: string; detail: string };
type Diagnostic =
	| RequestPayload
	| { kind: 'provider-request'; itemId: string; request: ProviderRequest }
	| { kind: 'tts-input' | 'synthesis-complete'; itemId: string }
	| { kind: 'playback-cut'; cut: PlaybackCut }
	| { kind: 'stt'; event?: { kind: string; decision: string; id: string; text: string } };

// The playground inspects these events. Other packets still appear in the event log.
export type VoiceEvent =
	| ({ type: 'transcript' } & Transcript)
	| { type: 'audio'; item_id?: string; frame: { samples: number[] } }
	| { type: 'speech-started'; id?: string }
	| { type: 'transcription-failed'; error: string | { message?: string } | null }
	| { type: 'response-started' | 'response-ended' | 'interrupted' }
	| { type: 'provider-state'; state: Diagnostic | { kind: 'playback-stop-requested' } };

export class SessionReview {
	readonly started = performance.now();
	elapsed = () => performance.now() - this.started;
	readonly turns = $state<TurnTiming[]>([]);
	readonly timeline = new TurnTimeline(this.turns);
	transcripts = $state<TranscriptRow[]>([]);
	requests = $state.raw<RequestSnapshot[]>([]);
	dropped = $state(0);
	frames = $derived(this.requests.flatMap((r) => cameraRequest(r) ?? []));
	frameCount = $derived(this.frames.reduce((count, r) => count + r.frames.length, 0));

	entries = $state<Entry[]>([]);
	selected = $state.raw<Entry>();
	private previewBytes = 0;

	constructor(readonly offline: boolean) {}

	log(label: string, detail: unknown) {
		const preview = readableRequest(detail) ?? 'null';
		const entry = {
			time: (this.elapsed() / 1000).toFixed(2),
			label,
			detail:
				preview.length > 64 * 1024
					? `${preview.slice(0, 64 * 1024)}\n… Event preview truncated. Inspect the request for its full payload.`
					: preview
		};
		this.entries.push(entry);
		this.previewBytes += entry.detail.length * 2;
		while (this.entries.length > 300 || this.previewBytes > 8 * 1024 * 1024) {
			const removed = this.entries.shift()!;
			this.previewBytes -= removed.detail.length * 2;
			if (this.selected === removed) this.selected = undefined;
		}
	}

	transcript(event: Transcript, mode: 'cascade' | 'gemini' | 'openai') {
		let turnId;
		if (mode === 'cascade' && (event.text || event.final_result)) {
			if (event.input)
				turnId = this.timeline.input(event.id, event.text, event.final_result, this.elapsed());
			else if (event.text) this.timeline.mark(event.id ?? undefined, 'text', this.elapsed());
		}
		this.transcripts = updateTranscript(this.transcripts, event, mode, turnId);
	}

	cascade(state: Diagnostic) {
		const at = this.elapsed();
		switch (state.kind) {
			case 'stt': {
				const overlap = state.event;
				if (overlap?.kind !== 'overlap') break;
				if (overlap.decision === 'checking') this.timeline.begin('speech', at, overlap.id);
				if (overlap.decision === 'continue') {
					this.timeline.input(overlap.id, overlap.text, true, at, true);
					this.transcripts = updateTranscript(
						this.transcripts,
						{
							id: overlap.id,
							text: overlap.text,
							input: true,
							final_result: true,
							text_output: false
						},
						'cascade'
					);
					const row = this.transcripts.find((t) => t.id === `in:${overlap.id}`);
					if (row) row.acknowledgement = true;
				}
				this.log(`overlap · ${overlap.decision}`, overlap);
				return;
			}
			case 'request':
			case 'provider-request': {
				if (state.kind === 'request')
					this.timeline.request(state.itemId, at, state.camera?.frames.length ?? 0);
				const retained =
					state.kind === 'request'
						? retainRequest(this.requests, state, at)
						: attachProviderRequest(this.requests, state.itemId, state.request);
				this.requests = retained.requests;
				this.dropped += retained.dropped;
				break;
			}
			case 'tts-input':
				this.timeline.mark(state.itemId, 'tts', at);
				break;
			case 'synthesis-complete':
				this.timeline.mark(state.itemId, 'synthesisEnd', at);
				break;
			case 'playback-cut': {
				const row = this.transcripts.find((t) => t.id === `out:${state.cut.itemId}`);
				if (row) row.cut = state.cut;
			}
		}
		this.log(state.kind || 'provider-state', state);
	}
}
