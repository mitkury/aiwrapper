import { readPackets } from '../../../client/src/ndjson.js';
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

type ChatEvent = {
	message?: ChatMessage;
	index?: number;
	messages?: ChatMessage[];
	done?: boolean;
	error?: string;
};

export async function runChat(
	provider: ProviderId,
	model: string,
	messages: ChatMessage[],
	onMessages: (messages: ChatMessage[]) => void,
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
	// The final record can contain both the original 8 MiB request and generated media.
	const history = [...messages];
	for await (const event of readPackets<ChatEvent>(response.body, 'Chat update', 32)) {
		signal.throwIfAborted();
		if (event.message) {
			const { index } = event;
			if (
				index === undefined ||
				!Number.isInteger(index) ||
				index < messages.length ||
				index > history.length
			)
				throw new Error('Unexpected chat message index');
			history[index] = event.message;
			onMessages([...history]);
		} else if (Array.isArray(event.messages)) {
			onMessages(event.messages);
		}
		if (event.error) throw new Error(event.error);
		if (event.done) return;
	}
	throw new Error('Chat stream ended before completion');
}
