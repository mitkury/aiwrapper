import * as T from 'three';
import { World, pi } from './world';
import { hills, pot } from './garden';

export function harbor() {
	const w = new World(),
		white = '#fff7dc',
		red = '#ef422b',
		navy = '#193c50',
		oak = '#975731';
	w.spawn = [0, 1.65, 6];
	w.pitch = 0.09;
	w.light('#81cfff', '#ffedcd', 2, '#fff0cb', 3.4, [-12, 18, 9], 23);
	hills(w);
	w.box(0, -0.52, 0, 105, 0.15, 105, '#1999ab');
	for (let i = 0; i < 1200; i++)
		w.box(
			w.rand() * 60 - 30,
			-0.44,
			w.rand() * 44 - 22,
			0.2 + w.rand() * 1.6,
			0.01,
			0.046,
			i % 3 ? '#56c5cb' : '#b7eeee'
		);
	w.floor(10, 24, 1.17, ['#614736', '#b88759', '#ce935d', '#dea676'], true);
	w.bounds(10, 24);
	for (const s of [-1, 1]) {
		w.box(s * 4.95, -0.21, 0, 0.4, 0.49, 24, oak);
		for (let z = -12; z <= 12; z += 3) {
			w.cylinder(s * 4.87, 0.18, z, 0.15, 0.18, 1.55, oak);
			w.cylinder(s * 4.87, 0.94, z, 0.16, 0.16, 0.1, white);
			if (z < 12)
				for (const j of [0, 1])
					w.beam(
						[s * 4.87, j ? 0.54 : 0.84, z + j * 1.5],
						[s * 4.87, j ? 0.84 : 0.54, z + (j + 1) * 1.5],
						0.047,
						white
					);
		}
	}
	for (let i = 0; i < 4; i++) {
		const z = -6 + i * 5,
			x = -5,
			h = 3.8 + w.rand() * 1.5;
		const color = ['#e86d48', '#f4b736', '#418caa', '#f59680'][i];
		w.box(x, h / 2, z, 5, h, 4.9, color);
		w.solid(x, z, 5, 4.9);
		w.box(x, h, z, 5.35, 0.34, 5.1, '#ae4c37');
		w.box(-2.47, 1.43, z, 0.14, 2.48, 3.76, white);
		w.box(-2.37, 1.42, z, 0.11, 2.17, 3.48, navy);
		for (const dz of [-0.86, 0.86]) w.box(-2.29, 1.42, z + dz, 0.1, 2.2, 0.09, white);
		for (let j = -5; j <= 5; j++) {
			const paint = j % 2 ? white : i % 2 ? navy : red;
			w.box(-1.74, 2.7, z + j * 0.39, 1.62, 0.12, 0.39, paint);
			w.box(-0.95, 2.59, z + j * 0.39, 0.09, 0.29, 0.39, paint);
		}
		w.sign(
			['FRESH FISH', 'PIER  7', 'ICE CREAM', 'BAIT & TACKLE'][i],
			-2.48,
			3.32,
			z,
			3.6,
			0.68,
			'#153a50',
			white,
			pi / 2
		);
		pot(w, -1.92, z + 1.99);
	}
	w.sign('PIER  7', -1.38, 2.18, 1.22, 1.87, 0.62, white, navy);
	w.beam([-1.38, 2.18, 1.18], [-1.38, 2.7, 1.18], 0.07, oak);
	for (let i = 0; i < 4; i++) {
		const x = 7 + (i % 2) * 4,
			z = -9 + i * 6;
		w.orb([x, -0.33, z], [2, 1.27, 4.5], i % 2 ? red : navy);
		w.orb([x, 0.04, z], [1.92, 0.6, 4.19], white);
		w.beam([x, 0.2, z], [x, 4.95, z], 0.07, oak);
		for (const side of [-1, 1]) {
			const sail = new T.BufferGeometry();
			sail.setAttribute(
				'position',
				new T.Float32BufferAttribute(
					[0, 0.68, 0, 0, side === 1 ? 4.8 : 4, 0, side * 1.68, 0.68, side * 1.2],
					3
				)
			);
			w.mesh(
				sail,
				[x, 0, z],
				[1, 1, 1],
				new T.MeshBasicMaterial({
					color: side === 1 ? '#fffbe5' : i % 2 ? '#ff9930' : '#ff6146',
					side: T.DoubleSide
				})
			);
		}
	}
	for (let i = 0; i < 40; i++) {
		const a = (pi * 2 * i) / 40;
		w.orb(
			[2 + Math.cos(a) * 4, 0.03, -18 + Math.sin(a) * 3],
			[2.3, 1 + w.rand() * 2, 2],
			'#77848b'
		);
	}
	w.cylinder(2, 0.21, -18, 4, 4, 1.15, '#97ae56');
	for (let i = 0; i < 5; i++)
		w.cylinder(2, 1.58 + i * 1.6, -18, 1.5 - i * 0.12, 1.62 - i * 0.12, 1.6, i % 2 ? red : white);
	w.cylinder(2, 8.87, -18, 1.57, 1.57, 0.26, navy);
	w.cylinder(2, 9.69, -18, 1, 1, 1.44, '!#ffdf71');
	for (let i = 0; i < 8; i++)
		w.box(2 + Math.sin((i * pi) / 4), 9.7, -18 + Math.cos((i * pi) / 4), 0.12, 1.5, 0.12, navy);
	w.cylinder(2, 10.9, -18, 0.1, 1.55, 1.1, red);
	w.box(2, 1.91, -16.43, 0.95, 2.19, 0.23, navy);
	for (let i = 0; i < 3; i++) w.box(2, 3.5 + i * 2, -16.6 - i * 0.14, 0.45, 0.73, 0.13, navy);
	for (const z of [-5, 3, 9]) {
		w.cylinder(3.82, 1, z, 0.55, 0.55, 0.2, red);
		w.beam([3.82, 0, z], [3.82, 1.4, z], 0.14, navy);
		w.mesh(new T.TorusGeometry(0.48, 0.13, 12, 36), [3.82, 1.35, z], [1, 1, 1], red);
		for (const side of [-1, 1]) w.box(3.82 + 0.47 * side, 1.35, z, 0.27, 0.21, 0.26, white);
		w.solid(3.82, z, 1.14, 1.1);
	}
	return w.finish();
}
