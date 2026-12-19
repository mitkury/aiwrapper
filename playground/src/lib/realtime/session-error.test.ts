import { expect, it } from 'vitest';
import { sessionError } from './session-error';

const services = {
	language: 'Anthropic',
	speech: 'ElevenLabs',
	transcription: 'Deepgram',
	live: 'Google'
};
it('shows a quota reason before the HTTP status and keeps diagnostics expandable', () => {
	const message = 'You have 8 credits remaining, while 18 credits are required.';
	const body = { detail: { code: 'quota_exceeded', message, request_id: 'example-request' } };
	const error = sessionError({ stage: 'speech', message: 'HTTP 401', status: 401, body }, services);
	expect(error.title).toBe('ElevenLabs · Speech output · Quota exceeded');
	expect(error.message).toBe(message);
	expect(error.details).toContain('HTTP 401');
	expect(error.details).toContain('example-request');
});
it('identifies stages even when providers overlap', () => {
	const both = { ...services, speech: 'Deepgram' };
	expect(sessionError({ stage: 'transcription', message: 'Stream ended' }, both).title).toBe(
		'Deepgram · Transcription'
	);
	expect(sessionError({ stage: 'speech', message: 'Stream ended' }, both).title).toBe(
		'Deepgram · Speech output'
	);
	expect(
		sessionError(
			{
				stage: 'language',
				message: 'HTTP 400',
				status: 400,
				body: { error: { message: 'Unknown model' } }
			},
			both
		)
	).toMatchObject({ title: 'Anthropic · Language model', message: 'Unknown model' });
});
it('keeps local errors separate from provider failures', () => {
	const error = sessionError({ message: 'Microphone disconnected' }, services);
	expect(error.title).toBe('Session error');
	expect(error.details).toBeUndefined();
});

it('distinguishes Deepgram billing failures from throttling and access errors', () => {
	const error = (status: number) =>
		sessionError(
			{ stage: 'transcription', status, message: 'HTTP ' + status, body: { request_id: 'abc' } },
			services
		);
	expect(error(402).title).toBe('Deepgram · Transcription · Quota exceeded');
	expect(error(402).message).toContain('credits');
	expect(error(402).details).toContain('abc');
	expect(error(429).message).toContain('limiting requests');
	expect(error(403).message).toContain('permissions');
});
