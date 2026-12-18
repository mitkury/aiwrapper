import { World, painted, pi } from './world';

export function lab() {
	const w = new World(),
		hull = '#7992b2',
		steel = '#313e5e',
		dark = '#101c34',
		light = '!#9dffff',
		gold = '!#ff9e39';
	w.light('#e3f4ff', '#849aca', 2.2, '#a9dbff', 2, [-2, 10, -7]);
	w.spawn = [0, 1.65, 5];
	w.pitch = 0.07;
	w.bounds(14, 20);
	w.floor(14, 20, 1.5, ['#142036', '#425373', '#354765', '#374b68']);
	const windowView = painted(2048, 1024, (c, width, height) => {
		const g = c.createRadialGradient(1040, 470, 160, 1040, 470, 925);
		g.addColorStop(0, '#335f97');
		g.addColorStop(0.6, '#261951');
		g.addColorStop(1, '#050e24');
		c.fillStyle = g;
		c.fillRect(0, 0, width, height);
		for (let i = 0; i < 2800; i++) {
			c.fillStyle = i % 4 ? '#eeeaff' : '#97dcff';
			c.fillRect(w.rand() * width, w.rand() * height, (i % 3) + 1, (i % 3) + 1);
		}
		c.translate(1000, 476);
		c.rotate(-0.28);
		function rings(start: number) {
			for (let i = 0; i < 100; i++) {
				const r = 363 + w.rand() * 219;
				c.strokeStyle = i % 3 ? '#ffdc9a99' : '#ffa67688';
				c.lineWidth = 1 + w.rand() * 5;
				c.beginPath();
				c.ellipse(0, 0, r, r * 0.21, 0, start, start + pi);
				c.stroke();
			}
		}
		rings(pi);
		c.save();
		c.beginPath();
		c.arc(0, 0, 278, 0, pi * 2);
		c.clip();
		c.fillStyle = '#ffb476';
		c.fillRect(-300, -300, 600, 600);
		for (let i = -300; i < 300; i += 3) {
			c.strokeStyle = ['#ffdbab78', '#ff7f418c', '#aa435788', '#e4744688'][
				Math.floor(w.rand() * 4)
			];
			c.lineWidth = w.rand() * 17;
			c.beginPath();
			c.moveTo(-320, i);
			c.quadraticCurveTo(0, i + 90, 320, i);
			c.stroke();
		}
		const shade = c.createRadialGradient(-180, -170, 20, -150, -150, 456);
		shade.addColorStop(0, '#fffacea0');
		shade.addColorStop(0.49, '#ffda8900');
		shade.addColorStop(0.9, '#211348fa');
		shade.addColorStop(1, '#392066');
		c.fillStyle = shade;
		c.fillRect(-300, -300, 600, 600);
		c.restore();
		rings(0);
	});
	w.plane(0, 3.69, -10, 14, 7.4, windowView);
	w.box(0, 3.7, 10, 14, 7.4, 0.22, hull);
	w.box(0, 7.4, 0, 14, 0.2, 20, dark);
	w.box(0, 2.1, 9.78, 5, 4.2, 0.2, dark);
	w.solid(0, 9.8, 5, 0.5);
	w.sign('AIRLOCK   03', 0, 3.5, 9.64, 3.5, 0.7, '#122242', '#ffc55c', pi);
	for (const s of [-1, 1]) {
		w.box(s * 7, 3.7, 0, 0.21, 7.4, 20, steel);
		w.box(s * 1.37, 0.01, 0, 0.055, 0.018, 19, light);
		for (let z = -9; z <= 9; z += 3) {
			w.box(s * 6.68, 2.35, z, 0.51, 4.7, 0.43, hull);
			w.beam([s * 6.68, 4.61, z], [s * 4.2, 7.15, z], 0.61, hull);
			w.beam([s * 6.39, 4.38, z], [s * 3.96, 6.92, z], 0.13, light);
			w.box(s * 2.1, 7.12, z, 4.2, 0.44, 0.43, hull);
			w.box(s * 6.39, 2.3, z, 0.07, 3.5, 0.14, light);
			w.box(s * 1.39, 6.87, z, 0.39, 0.12, 2.67, '!#fff');
			w.box(s * 1.62, 0.011, z, 0.33, 0.018, 0.14, gold);
		}
		w.solid(s * 6.76, 0, 0.8, 20);
		for (let z = -6; z <= 6; z += 6) {
			const x = s * 3.7;
			w.round([x, 0.59, z], [3, 1.18, 1.45], 0.12, hull);
			w.solid(x, z, 3, 1.45);
			w.box(x, 1, z, 3.1, 0.21, 1.51, dark);
			w.box(x, 1.72, z - 0.43, 2.72, 1.19, 0.2, dark);
			for (let i = 0; i < 22; i++) {
				const h = 0.1 + w.rand() * 0.72;
				w.box(x - 1.16 + i * 0.11, 1.29 + h / 2, z - 0.315, 0.07, h, 0.015, i % 4 ? light : gold);
				w.box(x - 1.16 + i * 0.11, 1.196, z + 0.24, 0.073, 0.04, 0.16, i % 6 ? steel : gold);
			}
			w.sign(
				(s < 0 ? 'LAB' : 'NAV') + '  0' + (2 + z / 6),
				x,
				0.57,
				z + 0.737,
				1.7,
				0.45,
				'#182d44',
				'#c1faff'
			);
			w.shadow(x, z, 5, 3);
		}
		w.box(s * 3.52, 0.44, -9.66, 7, 0.88, 0.5, steel);
		w.box(s * 3.5, 0.91, -9.62, 7, 0.07, 0.5, light);
		w.box(s * 4.52, 3.7, -9.76, 0.25, 7.4, 0.32, steel);
		w.box(s * 1, 1.5, 9.64, 1.85, 3, 0.12, steel);
		for (let i = 0; i < 3; i++) {
			const x = s * (3.2 + i * 1.16);
			w.round([x, 0.58, 8.86], [1.09, 1.16, 1.15], 0.09, i % 2 ? hull : '#fe7024');
			w.box(x, 0.54, 8.86, 1.11, 0.2, 1.19, steel);
			w.solid(x, 8.86, 1.11, 1.19);
		}
	}
	return w.finish();
}
