import { readPackets } from '../../../../client/src/ndjson.js';
import { json } from '@sveltejs/kit';
import { nativeProcess } from './native-process';

type Packet = {
	audio?: string;
	sampleRate?: number;
	text?: string;
	done?: boolean;
	error?: string;
};
async function* packets(body: unknown, signal: AbortSignal): AsyncGenerator<Packet> {
	const response = nativeProcess('speech', body, signal);
	for await (const packet of readPackets<Packet>(response.body!, 'Rust speech packet', 1)) {
		if (packet.error) throw new Error(packet.error);
		if (packet.audio && (!Number.isSafeInteger(packet.sampleRate) || (packet.sampleRate ?? 0) <= 0))
			throw new Error('Invalid speech sample rate');
		yield packet;
		if (packet.done) return;
	}
	throw new Error('Rust speech stream ended before completion');
}

export async function nativeTranscribe(
	audio: ArrayBuffer,
	sampleRate: number,
	signal: AbortSignal
) {
	for await (const packet of packets(
		{ operation: 'transcribe', audio: Buffer.from(audio).toString('base64'), sampleRate },
		signal
	)) {
		if (packet.done && typeof packet.text === 'string')
			return json({ text: packet.text }, { headers: { 'X-AIWrapper-Runtime': 'rust' } });
	}
	throw new Error('Rust transcription returned no text');
}
export async function nativeSpeak(
	body: { provider: string; text: string; model: string; voice: string },
	signal: AbortSignal
) {
	const cancellation = new AbortController();
	const iterator = packets(
		{ operation: 'speak', ...body },
		AbortSignal.any([signal, cancellation.signal])
	);
	let current = await iterator.next();
	if (current.done || !current.value.audio) {
		await iterator.return(undefined);
		throw new Error('Speech provider returned no audio');
	}
	const rate = current.value.sampleRate;
	return new Response(
		new ReadableStream<Uint8Array>({
			async pull(controller) {
				try {
					if (current.done || current.value.done) {
						await iterator.return(undefined);
						controller.close();
						return;
					}
					const packet = current.value;
					if (!packet.audio || packet.sampleRate !== rate)
						throw new Error('Invalid or changed speech PCM format');
					const pcm = Buffer.from(packet.audio, 'base64');
					if (!pcm.length || pcm.length % 2) throw new Error('Invalid speech PCM frame');
					controller.enqueue(pcm);
					current = await iterator.next();
				} catch (error) {
					await iterator.return(undefined);
					controller.error(error);
				}
			},
			async cancel() {
				cancellation.abort();
				await iterator.return(undefined);
			}
		}),
		{
			headers: {
				'Content-Type': 'audio/pcm',
				'X-Audio-Encoding': 'pcm_s16le',
				'X-Audio-Channels': '1',
				'X-Audio-Sample-Rate': String(rate),
				'X-AIWrapper-Runtime': 'rust'
			}
		}
	);
}
export function speechError(error: unknown): Response {
	return json(
		{ error: error instanceof Error ? error.message : 'Speech request failed' },
		{ status: 500 }
	);
}
