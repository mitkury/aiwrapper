export type RequestItem = Record<string, unknown> & {
	type: string;
	text?: string;
	base64?: string;
	mimeType?: string;
};
export type RequestPayload = {
	kind: 'request';
	itemId: string;
	conversation: {
		instructions?: string;
		messages: { role: string; items: RequestItem[]; meta?: unknown }[];
	};
	tools?: unknown[];
	maxTokens?: number;
	camera?: {
		candidateCount: number;
		encodedBytes: number;
		frameLimit: number;
		omittedCount: number;
		evictedSincePreviousTurn: number;
		reusedLatest: boolean;
		policy: string;
		itemStart: number;
		frames: { id: number; capturedAtMs: number; clock: string }[];
	} | null;
};
export type RequestSnapshot = {
	itemId: string;
	time: string;
	payload: RequestPayload;
	size: number;
	wire?: ProviderRequest;
};

function trimRequests(requests: RequestSnapshot[]) {
	const count = requests.length;
	let size = requests.reduce((sum, r) => sum + r.size, 0);
	while (requests.length > 8 || size > 16 * 1024 * 1024) size -= requests.shift()!.size;
	return { requests, dropped: count - requests.length };
}

/** Requests arrive as independent JSON objects; keep their payload, without cloning image strings. */
export function retainRequest(requests: RequestSnapshot[], payload: RequestPayload, at: number) {
	const snapshot = {
		itemId: payload.itemId,
		time: (at / 1000).toFixed(2),
		payload,
		// Conservative UTF-16 serialized size, including all text, tools and image data.
		size: JSON.stringify(payload).length * 2
	};
	return trimRequests([...requests, snapshot]);
}

export function cameraRequest(request: RequestSnapshot) {
	const camera = request.payload.camera;
	if (!camera) return undefined;
	const message = request.payload.conversation.messages.findLast((m) => m.role === 'user');
	const images = message?.items.slice(camera.itemStart).filter((i) => i.type === 'image') ?? [];
	return {
		itemId: request.itemId,
		time: request.time,
		camera,
		frames: camera.frames.map((f, i) => ({
			...f,
			data: images[i]?.base64 ?? '',
			mime: images[i]?.mimeType ?? 'image/jpeg'
		}))
	};
}

export function frameSummary(camera: NonNullable<RequestPayload['camera']>) {
	const { frames, candidateCount, encodedBytes, reusedLatest } = camera;
	const count =
		frames.length === candidateCount
			? `${frames.length} ${frames.length === 1 ? 'frame' : 'frames'}`
			: `${frames.length} of ${candidateCount} frames`;
	const size =
		encodedBytes >= 1024 * 1024
			? `${(encodedBytes / (1024 * 1024)).toFixed(2)} MiB`
			: encodedBytes >= 1024
				? `${(encodedBytes / 1024).toFixed(1)} KiB`
				: `${encodedBytes} B`;
	return `${count}${reusedLatest ? ' reused' : ''} · ${size} encoded`;
}

/** Keep JSON readable; the exact image bytes remain in the snapshot and visual previews. */
export function readableRequest(value: unknown) {
	return JSON.stringify(
		value,
		(key, item) => {
			if (typeof item === 'string' && item.startsWith('data:image/')) {
				const comma = item.indexOf(',');
				return `${item.slice(0, comma + 1)}[${item.length - comma - 1} base64 characters; see image preview]`;
			}
			if (
				item &&
				typeof item.data === 'string' &&
				(item.type === 'base64' || key === 'inlineData' || key === 'inline_data')
			)
				return { ...item, data: `[${item.data.length} base64 characters; see image preview]` };
			if (item && item.type === 'image' && typeof item.base64 === 'string')
				return { ...item, base64: `[${item.base64.length} base64 characters; see image preview]` };
			return item;
		},
		2
	);
}

export type ProviderRequest = {
	provider: string;
	model: string;
	path: string;
	attempt: number;
	body: unknown;
};
export function attachProviderRequest(
	requests: RequestSnapshot[],
	itemId: string,
	wire: ProviderRequest
) {
	const index = requests.findIndex((r) => r.itemId === itemId);
	if (index < 0) return { requests, dropped: 0 };

	const snapshot = requests[index];
	// The first provider attempt can reuse the measured payload size, including all images.
	const payloadSize = snapshot.wire ? JSON.stringify(snapshot.payload).length * 2 : snapshot.size;
	const updated = requests.slice();
	updated[index] = { ...snapshot, wire, size: payloadSize + JSON.stringify(wire).length * 2 };
	return trimRequests(updated);
}
