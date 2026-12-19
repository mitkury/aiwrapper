type Stage = 'speech' | 'language' | 'transcription' | 'live';
type Services = Record<Stage, string>;

export type SessionError = { title: string; message: string; details?: string };
export type FailurePacket = { stage?: Stage; message: string; status?: number; body?: unknown };

const stageLabels: Services = {
	speech: 'Speech output',
	language: 'Language model',
	transcription: 'Transcription',
	live: 'Live voice'
};

function record(value: unknown): Record<string, unknown> {
	return value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
}

function fallback(status: number | undefined, quota: boolean, message: string) {
	if (quota) return 'The provider has insufficient credits for this request.';
	if (status === 401) return 'The service rejected the credentials. Check the API key.';
	if (status === 403)
		return 'The service denied access. Check the project permissions and selected model.';
	if (status === 429) return 'The service is limiting requests. Try again later.';
	return status ? 'The service returned HTTP ' + status + '.' : message;
}

export function sessionError(packet: FailurePacket, services: Services): SessionError {
	const { stage, status, body, message } = packet;
	const title =
		stage && Object.hasOwn(stageLabels, stage)
			? services[stage] + ' · ' + stageLabels[stage]
			: 'Session error';
	const response = record(body);
	const cause = response.detail ?? response.error ?? body;
	const detail = record(cause);
	const reason = typeof cause === 'string' ? cause : detail.message;
	const code = detail.code ?? detail.status ?? detail.type;
	const quota =
		status === 402 ||
		code === 'ASR_PAYMENT_REQUIRED' ||
		code === 'quota_exceeded' ||
		code === 'insufficient_quota';
	const summary =
		typeof reason === 'string' && reason.trim() ? reason : fallback(status, quota, message);
	const technical = [
		status ? 'HTTP ' + status : message,
		typeof body === 'string' ? body : JSON.stringify(body, null, 2)
	]
		.filter((line, index, lines) => line && lines.indexOf(line) === index)
		.join('\n');
	return {
		title: quota ? title + ' · Quota exceeded' : title,
		message: summary.length > 300 ? summary.slice(0, 297) + '…' : summary,
		details: technical !== summary || summary.length > 300 ? technical : undefined
	};
}
