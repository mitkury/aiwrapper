import { expect, it, vi } from 'vitest';
import { readPackets } from '../src/ndjson.js';

const encode = (text: string) => new TextEncoder().encode(text);

it('reads split UTF-8, blank lines and multiple packets in a chunk', async () => {
	const bytes = encode('{"word":"Olá"}\r\n\n{"word":"two"}\n');
	const split = bytes.indexOf(0xc3) + 1;
	const body = new ReadableStream({
		start(controller) {
			controller.enqueue(bytes.slice(0, split));
			controller.enqueue(bytes.slice(split));
			controller.close();
		}
	});
	const packets = [];
	for await (const packet of readPackets(body, 'Test packet', 1)) packets.push(packet);
	expect(packets).toEqual([{ word: 'Olá' }, { word: 'two' }]);
	expect(body.locked).toBe(false);
});

it('limits UTF-8 bytes across chunks and cancels the source on failure', async () => {
	const cancel = vi.fn();
	const body = new ReadableStream({
		start(controller) {
			controller.enqueue(encode('{"word":"'));
			controller.enqueue(encode('é'.repeat(512 * 1024) + '"}\n'));
		},
		cancel
	});
	await expect(readPackets(body, 'Test packet', 1).next()).rejects.toThrow('exceeded 1 MiB');
	expect(cancel).toHaveBeenCalledOnce();
	expect(body.locked).toBe(false);
});
