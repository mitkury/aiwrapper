import * as T from 'three';
import { World, painted, pi } from './world';

export function market() {
	const w = new World(),
		night = '#181531',
		red = '!#ff4935',
		honey = '!#ffe196',
		cyan = '!#56fdf9',
		wood = '#ac5334';
	w.spawn = [0, 1.57, 8.6];
	w.pitch = 0.1;
	w.light('#c3bfff', '#d98d97', 1.33, '#8299ff', 1.25, [-4, 15, 5]);
	w.scene.background = new T.Color('#251951');
	w.scene.fog = new T.FogExp2('#3d2261', 0.029);
	w.bounds(15, 24);
	w.floor(15, 25, 0.67, ['#20182a', '#433456', '#493851', '#4d3959']);
	const names = [
		'TACO CLUB',
		'NOODLES',
		'BOBA',
		'RAMEN',
		'DUMPLINGS',
		'ARCADE',
		'SUSHI',
		'TEA HOUSE'
	];
	for (const s of [-1, 1]) {
		w.box(s * 1.91, 0.002, 0, 0.053, 0.01, 25, '#e29846');
		for (let i = 0; i < 4; i++) {
			const z = i * 6 - 9,
				x = s * 4.82,
				accent = i % 2 === Number(s > 0) ? cyan : red;
			const bg = accent === cyan ? '#094662' : '#aa193e',
				glow = accent === cyan ? '#58fffe' : '#ff855d';
			w.box(x, 2, z, 4, 4, 5.52, night);
			w.solid(x, z, 4, 5.52);
			w.box(s * 2.8, 1.85, z, 0.07, 1.8, 4.9, wood);
			w.box(s * 2.45, 0.55, z, 0.96, 1.1, 5, wood);
			w.box(s * 2.45, 1.1, z, 1.13, 0.12, 5.2, '#fca061');
			w.solid(s * 2.43, z, 1, 5.2);
			for (let j = -6; j <= 6; j++) {
				w.box(s * 1.95, 0.54, z + j * 0.38, 0.09, 0.97, 0.1, '#401e30');
				w.box(s * 2.18, 2.67, z + j * 0.39, 1.4, 0.15, 0.385, j % 2 ? '#ffc388' : bg);
				w.box(s * 1.52, 2.49, z + j * 0.39, 0.09, 0.42, 0.385, j % 2 ? '#ffc388' : bg);
				if (j % 2) continue;
				w.cylinder(s * 2.28, 1.27, z + j * 0.36, 0.2, 0.1, 0.22, '#ffe5cb');
				w.orb([s * 2.28, 1.38, z + j * 0.36], [0.39, 0.17, 0.39], j % 4 ? '#f24126' : '#ffb332');
			}
			for (const side of [-1, 1]) w.box(s * 2.12, 1.4, z + side * 2.5, 0.16, 2.8, 0.16, '#572635');
			w.box(s * 2.29, 3.45, z, 1.26, 1.19, 5.4, bg);
			for (const y of [2.9, 4]) w.box(s * 1.64, y, z, 0.1, 0.055, 5.4, accent);
			const name = names[i + (s > 0 ? 4 : 0)];
			w.sign(name, s * 1.64, 3.45, z, 5.19, 0.95, bg, glow, (-s * pi) / 2);
			for (const side of [-1, 1])
				w.sign(name, s * 2.61, 3.45, z + 2.71 * side, 2.13, 0.83, bg, glow, side > 0 ? 0 : pi);
			const lamp = new T.PointLight(glow, 12, 5, 1.8);
			lamp.position.set(s * 1.52, 2.12, z);
			w.scene.add(lamp);
		}
	}
	for (let i = 0; i < 56; i++) {
		const a = (pi * 2 * i) / 56,
			r = 17 + 10 * w.rand(),
			h = 6 + w.rand() * 15;
		const x = r * Math.cos(a),
			z = r * Math.sin(a);
		w.box(x, h / 2, z, 3, h, 3, night);
		for (let j = 2; j < h; j++)
			for (let k = -1; k <= 1; k++) {
				if (w.rand() < 0.45) continue;
				w.box(
					x + k * 0.84,
					j,
					z - Math.sign(z) * 1.51,
					0.48,
					0.46,
					0.04,
					w.rand() > 0.5 ? '!#ba8ade' : honey
				);
			}
	}
	const glow = painted(128, 128, (c) => {
		const g = c.createRadialGradient(64, 64, 1, 64, 64, 64);
		g.addColorStop(0, '#ffb55cb0');
		g.addColorStop(0.36, '#ff432149');
		g.addColorStop(1, '#ff492000');
		c.fillStyle = g;
		c.fillRect(0, 0, 128, 128);
	});
	glow.transparent = true;
	glow.depthWrite = false;
	glow.blending = T.AdditiveBlending;
	glow.side = T.DoubleSide;
	for (let z = -11; z <= 11; z += 4) {
		for (let i = -5; i <= 5; i++) {
			const x = i * 0.84,
				y = 3.5 + i * i * 0.047;
			w.beam([x, y, z], [x + 0.84, 3.5 + (i + 1) ** 2 * 0.047, z], 0.025, night);
			w.orb([x, y - 0.35, z], [0.48, 0.65, 0.48], i % 2 ? honey : red);
			for (const h of [-0.68, -0.04]) w.box(x, y + h, z, 0.215, 0.08, 0.215, night);
			w.plane(x, y - 0.35, z, 1.9, 1.9, glow);
		}
	}
	for (const z of [-12, 12]) {
		for (const x of [-1.7, 1.7]) w.box(x, 1.9, z, 0.25, 3.8, 0.25, red);
		w.box(0, 3.9, z, 5, 0.29, 0.48, red);
		w.sign(
			z < 0 ? 'NIGHT MARKET' : 'LAST TRAIN',
			0,
			3.15,
			z,
			3.26,
			0.9,
			'#551347',
			'#ffdb71',
			z < 0 ? 0 : pi
		);
	}
	return w.finish();
}
