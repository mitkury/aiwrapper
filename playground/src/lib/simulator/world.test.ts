import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { walk } from './world';

describe('simulator movement', () => {
	it('keeps the same speed diagonally and runs faster than walking', () => {
		const forward = new Vector3(),
			diagonal = new Vector3(),
			running = new Vector3();
		walk(forward, 0, 1, 0, false, 0.04, []);
		walk(diagonal, 0, 1, 1, false, 0.04, []);
		walk(running, 0, 1, 0, true, 0.04, []);
		expect(diagonal.length()).toBeCloseTo(forward.length());
		expect(running.length()).toBeGreaterThan(forward.length());
	});
	it('moves relative to the view while staying at eye height', () => {
		const p = new Vector3(0, 1.6, 0);
		walk(p, Math.PI / 2, 1, 0, false, 0.05, []);
		expect(p.x).toBeLessThan(0);
		expect(p.y).toBe(1.6);
		expect(p.z).toBeCloseTo(0);
	});
	it('slides along a thin wall and cannot run through it after a long pause', () => {
		const wall = [{ x: 0, z: -0.4, width: 10, depth: 0.05 }];
		const p = new Vector3();
		walk(p, 0, 1, 1, true, 3, wall);
		expect(p.x).toBeGreaterThan(0);
		expect(p.z).toBe(0);
	});
});
