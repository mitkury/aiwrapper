import type { ProviderId } from './provider-config';

type ChatItem =
	| { type: 'text'; text: string }
	| { type: 'reasoning'; text: string }
	| { type: 'image'; url?: string; base64?: string; mimeType?: string }
	| { type: 'tool'; callId: string; name: string; arguments: unknown; thoughtSignature?: string }
	| { type: 'tool-result'; callId: string; name: string; result: unknown };

export type ChatMessage = {
	role: 'user' | 'assistant' | 'tool-results';
	items: ChatItem[];
	meta?: unknown;
};

export function messageText(message: ChatMessage, type: 'text' | 'reasoning' = 'text') {
	return message.items.flatMap((item) => (item.type === type ? [item.text] : [])).join('\n\n');
}

export function messageImages(message: ChatMessage) {
	return message.items
		.filter((item) => item.type === 'image')
		.map(
			(item) =>
				item.url ||
				(item.base64 ? `data:${item.mimeType ?? 'image/png'};base64,${item.base64}` : undefined)
		);
}

export type ChatEvent = {
	messages: ChatMessage[];
	done?: boolean;
	error?: string;
};

export async function runChat(
	provider: ProviderId,
	model: string,
	messages: ChatMessage[],
	onEvent: (event: ChatEvent) => void,
	signal: AbortSignal
): Promise<void> {
	const response = await fetch('/api/chat', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ provider, model, messages }),
		signal
	});
	if (!response.ok) {
		const body = await response.json();
		throw new Error(body.error || 'Chat request failed');
	}
	if (!response.body) throw new Error('Chat response has no stream');
	const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
	let buffer = '';
	try {
		while (true) {
			const { value, done } = await reader.read();
			if (done) throw new Error('Chat stream ended before completion');
			buffer += value;
			let newline: number;
			while ((newline = buffer.indexOf('\n')) !== -1) {
				const event = JSON.parse(buffer.slice(0, newline)) as ChatEvent;
				buffer = buffer.slice(newline + 1);
				onEvent(event);
				if (event.error) throw new Error(event.error);
				if (event.done) return;
			}
		}
	} finally {
		await reader.cancel().catch(() => undefined);
		reader.releaseLock();
	}
}
