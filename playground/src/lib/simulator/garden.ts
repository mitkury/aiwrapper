import * as T from 'three';
import { World, pi, type Point } from './world';

export function plant(w: World, x: number, z: number, y = 0, size = 1, flowers = false) {
	const root: Point = [x, y, z];
	const greens = ['#145948', '#328453', '#74ad3b', '#498c36'];
	for (let i = 0; i < 18; i++) {
		const a = i * 2.4,
			length = size * (0.55 + w.rand() * 0.5),
			t = 0.22 + w.rand() * 1.08;
		const r = Math.sin(t) * length * 0.46;
		const center: Point = [
			x + Math.cos(a) * r,
			y + Math.cos(t) * length * 0.5,
			z - Math.sin(a) * r
		];
		w.orb(center, [0.06 * size, length, 0.22 * size], greens[i % 4], [0, a, -t]);
	}
	if (flowers)
		for (let i = 0; i < 6; i++) {
			const top: Point = [
				x + size * (w.rand() - 0.5),
				y + size * (0.7 + w.rand() * 0.4),
				z + size * (w.rand() - 0.5)
			];
			w.beam(root, top, 0.015, '#417423');
			w.orb(top, [0.16, 0.28, 0.16], i % 2 ? '#ff522b' : '#ffc421', [0.1, i, -0.5]);
		}
}
export function pot(w: World, x: number, z: number) {
	w.shadow(x, z, 1.8, 1.8);
	w.cylinder(x, 0.34, z, 0.45, 0.32, 0.68, '#cb683f');
	w.cylinder(x, 0.65, z, 0.48, 0.48, 0.13, '#f19460');
	w.cylinder(x, 0.72, z, 0.43, 0.43, 0.02, '#543726');
	plant(w, x, z, 0.7, 1.6);
	w.solid(x, z, 0.84, 0.84);
}

export function hills(w: World) {
	w.scene.fog = new T.FogExp2('#c1e5ed', 0.021);
	for (let i = 0; i < 42; i++) {
		const a = i * 2.4;
		w.orb([Math.cos(a) * 42, -3, Math.sin(a) * 42], [19, 10 + w.rand() * 15, 19], '#518b9c');
		w.orb(
			[Math.cos(a) * 48, 6 + w.rand() * 10, Math.sin(a) * 48],
			[8 + w.rand() * 8, 2, 7],
			'!#fffdf5'
		);
	}
}
export function glasshouse() {
	const w = new World(),
		iron = '#1b5146',
		cream = '#fff0ce';
	w.light('#a2ddff', '#ffedb7', 2.1, '#fff4cc', 2.7, [10, 17, -7]);
	w.spawn = [0, 1.62, 7];
	w.floor(16, 22, 0.72, ['#675742', '#ebc79b', '#f1d3ac', '#e1bc92']);
	w.bounds(16, 22);
	hills(w);
	w.box(0, -0.16, 0, 65, 0.25, 65, '#86bc54');
	for (let z = -11; z <= 11; z += 2) {
		for (const side of [-1, 1]) {
			const x = 8 * side;
			w.box(x, 2.2, z, 0.12, 4.4, 0.12, iron);
			w.beam([x, 4.4, z], [0, 7, z], 0.14, iron);
			w.beam([x, 2.8, z], [x * 0.7, 5.2, z], 0.09, iron);
		}
		w.beam([-8, 4.4, z], [8, 4.4, z], 0.08, iron);
		w.beam([0, 4.4, z], [0, 7, z], 0.07, iron);
	}
	for (let x = -8; x <= 8; x += 2) {
		const h = 7 - Math.abs(x) * 0.325;
		w.box(x, h, 0, 0.08, 0.08, 22, iron);
		for (const z of [-11, 11]) w.box(x, h / 2, z, 0.12, h, 0.12, iron);
	}
	for (const s of [-1, 1]) {
		w.box(s * 8, 1, 0, 0.1, 0.1, 22, iron);
		w.box(0, 3, s * 11, 16, 0.1, 0.1, iron);
		w.box(s * 2.2, 0.006, 0, 0.25, 0.01, 22, iron);
		for (const z of [-8, 0, 8]) {
			const x = s * 5;
			w.box(x, 0.38, z, 4, 0.76, 4, '#b65836');
			w.box(x, 0.77, z, 4.2, 0.16, 4.2, cream);
			w.box(x, 0.85, z, 4, 0.04, 4, '#47351e');
			w.solid(x, z, 4.2, 4.2);
			for (let j = 0; j < 12; j++)
				plant(
					w,
					x + 1.57 * Math.cos((j * pi) / 6),
					z + 1.57 * Math.sin((j * pi) / 6),
					0.87,
					1 + w.rand() * 0.6,
					true
				);
			w.beam([x, 0.84, z], [x, 3.5, z], 0.24, '#65371d');
			for (let i = 0; i < 17; i++) {
				const a = i * 2.4,
					r = w.rand() * 1.25;
				w.orb(
					[x + r * Math.cos(a), 3.7 + w.rand() - 0.6 * r, z + r * Math.sin(a)],
					[1.6, 1.5, 1.6],
					i % 2 ? '#48872f' : '#266039'
				);
				w.orb(
					[x + 1.6 * Math.cos(a), 2.8 + w.rand(), z + 1.6 * Math.sin(a)],
					[0.26, 0.27, 0.26],
					'#ff8508'
				);
			}
			w.sign(
				'CITRUS  •  0' + (2 + z / 8),
				x - s * 2.11,
				0.44,
				z,
				1.75,
				0.4,
				'#174938',
				cream,
				(-s * pi) / 2
			);
		}
		for (let j = 0; j < 45; j++)
			plant(w, s * (8.5 + w.rand() * 5), w.rand() * 26 - 13, 0, 2 + w.rand() * 3);
	}
	for (const z of [-11, 11]) {
		w.box(0, 1.45, z, 3, 2.9, 0.15, iron);
		w.sign(
			z < 0 ? 'FERN HOUSE' : 'SEED SHOP',
			0,
			2.55,
			z - Math.sign(z) * 0.1,
			2.7,
			0.54,
			'#1b5146',
			cream,
			z < 0 ? 0 : pi
		);
		for (let i = -3; i <= 3; i++) w.box(0.38 * i, 1.1, z, 0.32, 2.1, 0.18, '#925c32');
		for (let i = -7; i <= 7; i++) plant(w, i, z * 1.14, 0, 2 + w.rand() * 3);
	}
	w.shadow(0, 0, 5, 5);
	w.solid(0, 0, 2.8, 2.8);
	w.cylinder(0, 0.29, 0, 1.65, 1.5, 0.58, '#36736b', 12);
	w.cylinder(0, 0.61, 0, 1.72, 1.72, 0.16, cream, 12);
	w.cylinder(0, 0.7, 0, 1.54, 1.54, 0.02, '#25bdd2', 12);
	w.cylinder(0, 1.13, 0, 0.16, 0.38, 0.94, cream);
	w.cylinder(0, 1.58, 0, 0.84, 0.33, 0.27, '#4a8578');
	w.cylinder(0, 1.74, 0, 0.86, 0.86, 0.08, cream);
	w.orb([0, 1.99, 0], [0.46, 0.46, 0.46], '#ffc53d');
	for (let i = 0; i < 12; i++) {
		const a = (i * pi) / 6;
		w.beam(
			[0.84 * Math.sin(a), 1.75, 0.84 * Math.cos(a)],
			[1.08 * Math.sin(a), 0.68, 1.08 * Math.cos(a)],
			0.045,
			'!#8cf6ff'
		);
	}
	return w.finish();
}
