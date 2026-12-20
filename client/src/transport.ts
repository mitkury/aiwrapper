import { SessionInput } from './session-input.js';

export type Packet = { type: string; [key: string]: unknown };

async function post(url: string, body: unknown, signal: AbortSignal) {
	const response = await fetch(url, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(body),
		signal
	});
	if (!response.ok) {
		const detail = await response.json().catch(() => null);
		throw new Error(detail?.error || `Session request failed (HTTP ${response.status})`);
	}
	return response;
}

export class Session {
	private controller = new AbortController();
	private endpoint?: string;
	private input = new SessionInput((batch) => this.postCommand(batch.length === 1 ? batch[0] : batch));

	private async postCommand(value: unknown) {
		if (!this.endpoint) throw new Error('Session is closed');
		await post(this.endpoint, value, this.signal);
	}

	get signal() {
		return this.controller.signal;
	}
	get queued() {
		return this.input.queued;
	}

	send(value: unknown, streamingFrame = false) {
		return streamingFrame ? this.postCommand(value) : this.input.push(value);
	}

	async *events(url: string, config: unknown) {
		const response = await post(url, config, this.signal);
		const id = response.headers.get('X-Session-Id');
		if (!id || !/^[a-zA-Z0-9_-]+$/.test(id) || !response.body)
			throw new Error('Expected X-Session-Id and a streaming session response');
		this.signal.throwIfAborted();
		const endpoint = new URL(url, document.baseURI);
		endpoint.pathname = endpoint.pathname.replace(/\/$/, '') + '/' + id;
		this.endpoint = endpoint.href;
		const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
		const limit = 8 * 1024 * 1024;
		let pending = '';
		try {
			while (true) {
				const { value, done } = await reader.read();
				this.signal.throwIfAborted();
				if (done) throw new Error('Session stream closed unexpectedly');
				pending += value;
				let end;
				while ((end = pending.indexOf('\n')) >= 0) {
					if (end > limit) throw new Error('Session event exceeded 8 MiB');
					const line = pending.slice(0, end);
					pending = pending.slice(end + 1);
					if (line.trim()) yield JSON.parse(line) as Packet;
					this.signal.throwIfAborted();
				}
				if (pending.length > limit) throw new Error('Session event exceeded 8 MiB');
			}
		} finally {
			reader.releaseLock();
		}
	}

	async close() {
		this.controller.abort();
		const url = this.endpoint;
		this.endpoint = undefined;
		if (url) {
			const response = await fetch(url, { method: 'DELETE', keepalive: true });
			if (!response.ok && response.status !== 404)
				throw new Error(`Session cleanup failed (HTTP ${response.status})`);
		}
	}
}
