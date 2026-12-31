/** Bound each record in wire bytes, even when a chunk spans multiple records. */
export async function* readPackets<T>(
	body: ReadableStream<Uint8Array>,
	label: string,
	limitMiB: number
): AsyncGenerator<T> {
	const reader = body.getReader();
	const decoder = new TextDecoder('utf-8', { fatal: true });
	let pending = '';
	let bytes = 0;
	try {
		while (true) {
			const { done, value } = await reader.read();
			if (done) return;
			let start = 0;
			while (start < value.length) {
				const newline = value.indexOf(10, start);
				const end = newline < 0 ? value.length : newline;
				bytes += end - start;
				if (bytes > limitMiB * 1024 * 1024)
					throw new Error(`${label} exceeded ${limitMiB} MiB`);
				pending += decoder.decode(value.subarray(start, end), { stream: newline < 0 });
				if (newline < 0) break;
				if (pending.trim()) yield JSON.parse(pending) as T;
				pending = '';
				bytes = 0;
				start = newline + 1;
			}
		}
	} finally {
		await reader.cancel().catch(() => undefined);
		reader.releaseLock();
	}
}
