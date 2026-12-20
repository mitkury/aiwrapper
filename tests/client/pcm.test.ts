import { describe, expect, it } from 'vitest';
import { resampleToPcm } from '../../src/client/pcm';

describe('PCM media helpers', () => {
	it('resamples browser audio and clamps it to signed 16-bit PCM', () => {
		expect(resampleToPcm(new Float32Array([-2, 0, 2]), 3, 3)).toEqual(
			new Int16Array([-32768, 0, 32767])
		);
		expect(resampleToPcm(new Float32Array([0, 1]), 2, 4)).toEqual(
			new Int16Array([0, 16383, 32767, 32767])
		);
	});
});
