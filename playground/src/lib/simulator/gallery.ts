import * as T from 'three';
import { World, painted, pi, random } from './world';
import { pot } from './garden';

function print(index: number) {
	return painted(1200, 800, (c, width, height) => {
		const rand = random(index + 42);
		const palette = [
			['#ffe4b1', '#ec4324', '#c68c63', '#8b5951', '#22464c', '#152e34'],
			['#fbcf98', '#ffffb8', '#e28c49', '#cc5633', '#882b29', '#481c30'],
			['#b7e2e5', '#fff5ce', '#5f99b3', '#42728c', '#24475c', '#0c293e']
		][index];
		c.fillStyle = palette[0];
		c.fillRect(0, 0, width, height);
		c.fillStyle = palette[1];
		c.beginPath();
		c.arc(600, 330, 247, 0, pi * 2);
		c.fill();
		for (let i = 0; i < 4; i++) {
			c.fillStyle = palette[i + 2];
			c.beginPath();
			c.moveTo(0, 800);
			for (let x = 0; x <= 1200; x += 6) {
				const wave = Math.sin(x * 0.005 + 2.8 * i + index) * 110 + Math.sin(x * 0.014 + i) * 25;
				const y = 400 + i * 100 + wave + rand() * 15;
				c.lineTo(x, y);
				if (i > 1) {
					const h = rand() ** 3 * 85;
					c.lineTo(x + 7, y - h);
					c.lineTo(x + 14, y);
				}
			}
			c.lineTo(1200, 800);
			c.fill();
		}
		c.strokeStyle = palette[5];
		c.lineWidth = 4;
		for (let j = 0; j < 5; j++) {
			const x = 720 + rand() * 320,
				y = 60 + rand() * 175;
			c.beginPath();
			c.moveTo(x - 25, y);
			c.quadraticCurveTo(x - 12, y, x, y + 12);
			c.quadraticCurveTo(x + 10, y, x + 25, y);
			c.stroke();
		}
		for (let i = 0; i < 80000; i++) {
			c.fillStyle = rand() < 0.5 ? '#fffbdd24' : '#35171015';
			c.fillRect(rand() * width, rand() * height, 3, 2);
		}
	});
}

export function gallery() {
	const w = new World(),
		wall = '#ffefd9',
		wood = '#ac6b3e',
		ink = '#123c40';
	w.light('#fff9ee', '#ffe5cb', 1.9, '#fff2cd', 2.55, [-9, 16, 7]);
	w.spawn = [0, 1.62, 5.7];
	w.pitch = 0.01;
	w.bounds(16, 18);
	w.floor(16, 18, 1, ['#936441', '#c89260', '#e9bc8b', '#dca978', '#d9a373'], true);
	for (const s of [-1, 1]) {
		w.box(s * 8, 2.8, 0, 0.2, 5.6, 18, wall);
		w.box(0, 2.8, s * 9, 16, 5.6, 0.2, wall);
		w.box(s * 6.1, 5.57, 0, 4, 0.18, 18, wall);
		w.box(s * 7.86, 0.1, 0, 0.1, 0.2, 18, wood);
		w.box(0, 0.1, s * 8.86, 16, 0.2, 0.1, wood);
		for (let z = -8; z <= 8; z += 2) {
			w.box(s * 4, 5, z, 0.15, 0.2, 2, wood);
			w.beam([s * 4, 5, z], [s * 4, 4.72, z], 0.06, ink);
			w.cylinder(s * 4, 4.6, z, 0.14, 0.14, 0.24, ink);
			w.cylinder(s * 4, 4.47, z, 0.127, 0.127, 0.02, '!#fff4bc');
		}
		for (let j = 0; j < 3; j++) {
			const z = -5 + j * 5;
			w.box(s * 7.82, 2.38, z, 0.13, 2.61, 3.88, ink);
			w.plane(s * 7.74, 2.38, z, 3.72, 2.48, print(1 + ((j + (s + 1) / 2) % 2)), (-s * pi) / 2);
		}
		pot(w, s * 6.65, -7.5);
	}
	for (let z = -9; z <= 9; z += 1.2) w.box(0, 5.32, z, 8.3, 0.36, 0.14, wood);
	w.box(0, 2.7, -8.7, 10, 5.4, 0.41, ink);
	for (const s of [-1, 1])
		for (let i = 0; i < 12; i++) w.box(s * (3.66 + i * 0.13), 2.7, -8.46, 0.085, 5.4, 0.13, wood);
	w.sign('N O R T H   G A L L E R Y', 0, 4.95, -8.47, 5, 0.49, ink, '#fff1cb');
	w.box(0, 2.78, -8.42, 5.68, 3.82, 0.22, '#d5964e');
	w.plane(0, 2.78, -8.3, 5.46, 3.64, print(0));
	w.sign('RED SUN   ·   1924', 0, 0.52, -8.47, 3.3, 0.47, '#fff2d6', ink);
	w.solid(0, -8.68, 10, 0.8);
	for (const x of [-2.48, 2.48]) {
		w.shadow(x, 0, 3.6, 3.6);
		w.box(x, 0.54, 0, 1.25, 1.08, 1.25, wall);
		w.box(x, 0.06, 0, 1.29, 0.12, 1.29, wood);
		w.box(x, 1.1, 0, 1.32, 0.08, 1.32, '#fffaf3');
		w.solid(x, 0, 1.32, 1.32);
		w.sign(x < 0 ? 'BLUE VASE' : 'GOLDEN CUBE', x, 0.77, 0.63, 1.08, 0.25, '#faf1da', '#242e30');
		w.shadow(x, 0, 1.3, 1.3, 1.146);
	}
	const spotlight = new T.PointLight('#e2efff', 14, 4);
	spotlight.position.set(-3.35, 3.35, 1.7);
	w.scene.add(spotlight);
	const profile = [
		[0, 0],
		[0.31, 0],
		[0.34, 0.08],
		[0.48, 0.28],
		[0.55, 0.6],
		[0.52, 0.81],
		[0.42, 0.98],
		[0.22, 1.17],
		[0.22, 1.44],
		[0.26, 1.49],
		[0.19, 1.49],
		[0.17, 1.17],
		[0, 0.5]
	];
	w.mesh(
		new T.LatheGeometry(
			profile.map(([r, y]) => new T.Vector2(r, y)),
			48
		),
		[-2.48, 1.14, 0],
		[1, 1, 1],
		new T.MeshPhongMaterial({ color: '#1456d6', specular: '#abcfff', shininess: 35 })
	);
	for (const [h, r] of [
		[1.23, 0.355],
		[2.57, 0.235]
	])
		w.cylinder(-2.48, h, 0, r, r, 0.04, '#ffba4e');
	w.round([2.48, 1.67, 0], [1.06, 1.06, 1.06], 0.045, '#ffb00a', 0.53);
	w.box(0, 0.56, -3.6, 3.1, 0.16, 0.85, wood);
	w.shadow(0, -3.6, 4.6, 2);
	for (const x of [-1.15, 1.15]) w.box(x, 0.25, -3.6, 0.18, 0.5, 0.72, ink);
	w.solid(0, -3.6, 3.1, 0.85);
	w.box(-3.6, 1.7, 5, 4, 3.4, 0.28, ink);
	w.solid(-3.6, 5, 4, 0.28);
	w.sign('AROUND THE CORNER', -3.6, 1.8, 4.85, 3.5, 0.58, ink, '#ffebbd', pi);
	w.sign('SECRET NUMBER  42', -3.6, 1.8, 5.15, 3.4, 0.52, '#ffeaba', ink);
	w.box(0, 1.45, 8.8, 2.6, 2.9, 0.24, wood);
	w.sign('EXIT', 0, 3.27, 8.85, 1.35, 0.47, ink, '#fff', pi);
	pot(w, 3, 7.6);
	return w.finish();
}
