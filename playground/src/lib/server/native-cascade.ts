import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { env } from '$env/dynamic/private';
import { isProviderId } from '$lib/provider-config';
import { maxPendingInputs } from '../../../../client/src/session-input.js';
import { languageConfig } from './language';
import defaultInstructions from '../../../../examples/voice-instructions.json';

type Session = { child: ChildProcessWithoutNullStreams; stop: () => void; imageBytes: number };
const sessions = new Map<string, Session>();
const runtimeName =
	process.platform === 'darwin'
		? 'libonnxruntime.dylib'
		: process.platform === 'win32'
			? 'onnxruntime.dll'
			: 'libonnxruntime.so';
const detector = {
	ORT_DYLIB_PATH: env.ORT_DYLIB_PATH || resolve('../target', runtimeName),
	AIWRAPPER_BACKCHANNEL_MODEL:
		env.AIWRAPPER_BACKCHANNEL_MODEL || resolve('../target/backchannel-fp32.onnx')
};
export function cascadeConfig() {
	return {
		adaptiveInterruptions: Object.values(detector).every((path) => existsSync(path)),
		language: languageConfig(),
		instructions: defaultInstructions,
		deepgram: Boolean(env.DEEPGRAM_API_KEY),
		openai: Boolean(env.OPENAI_API_KEY),
		elevenlabs: Boolean(env.ELEVENLABS_API_KEY),
		voice: env.ELEVENLABS_VOICE_ID || '',
		live: {
			openai: {
				model: env.OPENAI_SPEECH_TO_SPEECH_MODEL || 'gpt-realtime-2.1',
				voice: env.OPENAI_SPEECH_TO_SPEECH_VOICE || ''
			},
			google: {
				model: env.GEMINI_LIVE_MODEL || 'gemini-live-1',
				voice: env.GEMINI_LIVE_VOICE || ''
			}
		}
	};
}
export function startCascade(value: unknown, signal: AbortSignal): Response {
	if (!value || typeof value !== 'object') throw new Error('Session configuration required');
	const input = value as Record<string, unknown>;
	const v: Record<string, unknown> = input.live === true ? { offline: false, ...input } : input;
	if (typeof v.offline !== 'boolean' || typeof v.provider !== 'string' || !isProviderId(v.provider))
		throw new Error('Invalid runtime or language provider');
	if (v.cameraContext !== undefined && !['latest', 'recent'].includes(String(v.cameraContext)))
		throw new Error('Invalid camera context policy');
	if (v.microphone !== undefined && typeof v.microphone !== 'boolean')
		throw new Error('Invalid microphone setting');
	if (typeof v.model !== 'string' || !v.model.trim() || v.model.length > 200)
		throw new Error('Invalid model');
	for (const key of ['sttModel', 'ttsModel', 'voice']) {
		const field = v[key];
		if (field !== undefined && (typeof field !== 'string' || field.length > 200))
			throw new Error(`Invalid ${key}`);
	}
	if (
		v.instructions !== undefined &&
		(typeof v.instructions !== 'string' || v.instructions.length > 16000)
	)
		throw new Error('System instructions must be text, up to 16000 characters');
	if (
		v.sdp !== undefined &&
		(!v.live ||
			v.provider !== 'openai' ||
			v.model !== 'gpt-live-1.2' ||
			typeof v.sdp !== 'string' ||
			!v.sdp ||
			v.sdp.length > 65536)
	)
		throw new Error('Invalid GPT-Live WebRTC offer');
	if (v.live !== undefined && typeof v.live !== 'boolean') throw new Error('Invalid live mode');
	if (v.live && (v.offline || !['openai', 'google'].includes(v.provider)))
		throw new Error('Rust live voice requires OpenAI or Google');
	if (!v.offline && !languageConfig()[v.provider].configured)
		throw new Error(`${v.provider} key is not configured`);
	if (!v.live && !v.offline) {
		if (v.tts !== 'openai' && v.tts !== 'elevenlabs' && v.tts !== 'deepgram')
			throw new Error('Invalid speech provider');
		if ((v.microphone || v.tts === 'deepgram') && !env.DEEPGRAM_API_KEY)
			throw new Error('DEEPGRAM_API_KEY is not configured');
		if (v.tts === 'openai' && !env.OPENAI_API_KEY)
			throw new Error('OPENAI_API_KEY is not configured');
		if (v.tts === 'elevenlabs' && !env.ELEVENLABS_API_KEY)
			throw new Error('ELEVENLABS_API_KEY is not configured');
		if (v.tts === 'elevenlabs' && !v.voice && !env.ELEVENLABS_VOICE_ID)
			throw new Error('Choose an ElevenLabs voice ID');
	}
	if (sessions.size >= 8) throw new Error('Too many sessions; disconnect an existing session');
	const id = crypto.randomUUID();
	const child = spawn(
		env.AIWRAPPER_CASCADE_BINARY ||
			resolve(
				process.cwd(),
				'../target/debug/examples/cascade' + (process.platform === 'win32' ? '.exe' : '')
			),
		[],
		{ env: { ...process.env, ...env, ...detector }, stdio: ['pipe', 'pipe', 'pipe'] }
	);
	const encoder = new TextEncoder();
	let finished = false;
	let controller: ReadableStreamDefaultController<Uint8Array>;
	const stop = () => {
		if (finished) return;
		finished = true;
		clearTimeout(lifetime);
		signal.removeEventListener('abort', stop);
		sessions.delete(id);
		if (v.live && child.exitCode === null && child.stdin.writable) {
			// Give Rust time to end the provider session before closing the socket.
			child.stdout.resume();
			child.stdin.end('{"type":"close"}\n');
			const timeout = setTimeout(() => child.kill(), 3000);
			timeout.unref();
			child.once('close', () => clearTimeout(timeout));
		} else child.kill();
		try {
			controller.close();
		} catch {
			/* Already cancelled by the browser. */
		}
	};
	const lifetime = setTimeout(stop, 30 * 60_000);
	lifetime.unref();
	child.stderr.resume();
	const stream = new ReadableStream<Uint8Array>(
		{
			start(c) {
				controller = c;
				child.stdout.on('data', (bytes: Buffer) => {
					if (finished) return;
					controller.enqueue(new Uint8Array(bytes));
					if ((controller.desiredSize ?? 0) <= 0) child.stdout.pause();
				});
				child.on('error', () => {
					if (!finished)
						controller.enqueue(
							encoder.encode(
								JSON.stringify({
									type: 'error',
									message: 'Rust cascade host could not start. Run npm --prefix playground run dev.'
								}) + '\n'
							)
						);
					stop();
				});
				child.on('close', stop);
				child.stdin.on('error', stop);
				signal.addEventListener('abort', stop, { once: true });
				sessions.set(id, { child, stop, imageBytes: 0 });
				if (signal.aborted) stop();
				else child.stdin.write(JSON.stringify(v) + '\n');
			},
			pull() {
				child.stdout.resume();
			},
			cancel() {
				stop();
			}
		},
		{ highWaterMark: 256 * 1024, size: (bytes) => bytes.byteLength }
	);
	return new Response(stream, {
		headers: {
			'Content-Type': 'application/x-ndjson',
			'Cache-Control': 'no-store',
			'X-AIWrapper-Runtime': 'rust',
			'X-Session-Id': id
		}
	});
}
export async function cascadeCommand(id: string, value: unknown): Promise<void> {
	const record = sessions.get(id);
	if (!record) throw new Error('Session is closed');
	const commands = Array.isArray(value) ? value : [value];
	if (!commands.length || commands.length > maxPendingInputs)
		throw new Error('Invalid number of session commands');
	const allowed = [
		'text',
		'audio',
		'image',
		'interrupt',
		'played',
		'playback-stopped',
		'end-audio',
		'close'
	];
	for (const command of commands) {
		if (!command || typeof command !== 'object' || !allowed.includes(command.type))
			throw new Error('Invalid session command');
	}
	const line = commands.map((command) => JSON.stringify(command) + '\n').join('');
	const bytes = Buffer.byteLength(line);
	if (bytes > 3 * 1024 * 1024) throw new Error('Command exceeds 3 MiB');
	// A single in-flight JPEG may exceed the microphone backlog limit.
	const image = commands.length === 1 && commands[0].type === 'image';
	if (
		(image && record.imageBytes) ||
		record.child.stdin.writableLength - record.imageBytes > 128 * 1024
	) {
		record.stop();
		throw new Error('Input queue overflow; session stopped');
	}
	if (image) record.imageBytes = bytes;
	try {
		await new Promise<void>((resolve, reject) =>
			record.child.stdin.write(line, (error) => (error ? reject(error) : resolve()))
		);
	} finally {
		if (image) record.imageBytes = 0;
	}
}
export function stopCascade(id: string) {
	sessions.get(id)?.stop();
}
if (import.meta.hot)
	import.meta.hot.dispose(() => {
		for (const session of sessions.values()) session.stop();
	});
