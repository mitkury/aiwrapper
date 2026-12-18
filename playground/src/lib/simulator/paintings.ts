import { painted, pi, random } from './world';

type Canvas = CanvasRenderingContext2D;
function fill(c: Canvas, color: string, path: string) {
	c.fillStyle = color;
	c.fill(new Path2D(path));
}
function oval(c: Canvas, color: string, x: number, y: number, rx: number, ry = rx, angle = 0) {
	c.fillStyle = color;
	c.beginPath();
	c.ellipse(x, y, rx, ry, angle, 0, 2 * pi);
	c.fill();
}

function cat(c: Canvas) {
	const ink = '#131326';
	oval(c, '#ffbd55', 610, 424, 367);
	fill(
		c,
		ink,
		'M265 370 L204 52 Q340 85 455 202 Q600 155 745 202 Q850 86 996 52 L935 370 Q1040 615 812 686 L906 800 H294 L388 686 Q160 615 265 370'
	);
	for (const side of [-1, 1]) {
		c.save();
		c.translate(600, 0);
		c.scale(side, 1);
		fill(c, '#cb5351', 'M302 282 L341 126 L194 222 Z');
		fill(c, '#d3f962', 'M62 436 Q101 314 276 345 Q238 495 62 436');
		oval(c, ink, 165, 395, 17, 59, 0.16);
		oval(c, '#fff8de', 142, 376, 10);
		c.strokeStyle = '#fff0ca';
		c.lineWidth = 6;
		for (let i = 0; i < 3; i++) {
			c.beginPath();
			c.moveTo(99, 541 + 24 * i);
			c.lineTo(550, 455 + i * 120);
			c.stroke();
		}
		c.stroke(new Path2D('M0 557 Q30 610 72 558'));
		c.restore();
	}
	fill(c, '#ff9886', 'M555 511 H645 L600 560 Z');
	fill(c, '#eb3b36', 'M366 690 Q600 743 834 690 L856 733 Q600 786 344 733Z');
	oval(c, '#ffc735', 600, 763, 49);
}

function flowers(c: Canvas) {
	fill(c, '#ea7644', 'M0 591 L1200 545 V800 H0Z');
	oval(c, '#c64e36', 672, 712, 319, 41);
	for (const [x, y] of [
		[306, 305],
		[610, 172],
		[895, 295]
	]) {
		c.strokeStyle = '#164935';
		c.lineWidth = 19;
		c.beginPath();
		c.moveTo(601, 563);
		c.lineTo(x, y);
		c.stroke();
		oval(c, '#167452', x - 88, y + 127, 102, 33, 0.66);
		for (let i = 0; i < 10; i++) {
			const a = (i * pi) / 5;
			oval(c, i % 2 ? '#fff9dc' : '#fff0c5', x + 92 * Math.cos(a), y + 92 * Math.sin(a), 76, 37, a);
		}
		oval(c, '#602942', x, y, 56);
		oval(c, '#fc692b', x - 7, y - 5, 39);
	}
	fill(
		c,
		'#174ea0',
		'M458 435 H742 Q706 496 779 560 Q844 640 733 717 H467 Q356 640 421 560 Q494 496 458 435'
	);
	for (let i = 0; i < 3; i++)
		fill(c, '#6bc8d4', 'M402 ' + (569 + i * 38) + ' q198 32 396 0 v15 q-198 32 -396 0Z');
}

function boat(c: Canvas) {
	oval(c, '#fff4b1', 924, 168, 104);
	fill(c, '#2b94a4', 'M0 460 L200 304 L400 464 L950 482 L1200 300 V800 H0Z');
	fill(c, '#11698b', 'M0 485 H1200 V800 H0Z');
	fill(c, '#392337', 'M246 535 H933 L802 634 H375Z');
	fill(c, '#ef452b', 'M284 565 H897 L862 592 H319Z');
	fill(c, '#fff7d8', 'M546 46 Q282 241 300 501 H546Z');
	fill(c, '#ef452b', 'M582 113 L908 499 H582Z');
	fill(c, '#ffbf41', 'M582 213 L822 499 H730 L582 319Z');
	fill(c, '#392337', 'M556 37 H572 V543 H556Z');
	fill(c, '#ef452b', 'M557 36 L422 66 L557 88Z');
	for (let j = 0; j < 6; j++)
		for (let i = -1; i < 6; i++) {
			const x = i * 219 + (j % 2) * 111,
				y = 610 + 38 * j;
			fill(c, j % 2 ? '#16a6ba' : '#074369', 'M' + x + ' ' + y + ' q110 70 220 0 v80 h-220Z');
		}
}

function jellyfish(c: Canvas) {
	const rand = random(81);
	for (let i = 0; i < 160; i++) oval(c, '#75d5ff68', rand() * 1200, rand() * 800, rand() * 6 + 1);
	for (const [x, y, k] of [
		[564, 302, 1],
		[1000, 413, 0.42],
		[180, 158, 0.34]
	]) {
		c.save();
		c.translate(x, y);
		c.scale(k, k);
		c.rotate(0.18);
		for (let i = -5; i <= 5; i++) {
			c.strokeStyle = i % 2 ? '#ff92c2' : '#ff613c';
			c.lineWidth = i % 2 ? 10 : 24;
			const path = new Path2D();
			path.moveTo(i * 43, -21);
			for (let j = 0; j < 4; j++)
				path.bezierCurveTo(
					i * 43 + 110,
					100 * j + 30,
					i * 43 - 100,
					j * 100 + 66,
					i * 43,
					j * 100 + 102
				);
			c.stroke(path);
		}
		fill(c, '#ff6248', 'M-290 0 C-282 -350 269 -357 290 0 Q30 126 -290 0');
		for (let i = -2; i <= 2; i++) oval(c, '#ffa549', i * 95, -20, 62, 87);
		oval(c, '#ff7151', 0, -94, 255, 112);
		oval(c, '#ffd3a9', -63, -191, 95, 26, -0.27);
		c.restore();
	}
}

function train(c: Canvas) {
	oval(c, '#ffdd8f', 864, 175, 121);
	fill(c, '#9385ac', 'M0 336 L216 152 L462 371 L753 71 L1200 384 V800 H0Z');
	fill(c, '#e9dcec', 'M501 328 L753 71 L996 242 L792 186 L807 222 L695 174Z');
	fill(c, '#40395b', 'M0 271 L485 456 L1200 284 V800 H0Z');
	fill(
		c,
		'#201b35',
		'M0 554 H1200 V800 H1115 C1115 540 840 540 840 800 H729 C729 540 454 540 454 800 H345 C345 540 70 540 70 800 H0Z'
	);
	for (let i = 0; i < 3; i++) {
		c.save();
		c.translate(-27 + 344 * i, 0);
		fill(c, '#ee3425', 'M0 347 H275 L332 445 V502 H0Z');
		fill(c, '#1b2031', 'M0 331 H272 L285 357 H0Z');
		fill(c, '#ffd37e', 'M0 449 H332 V471 H0Z');
		for (let j = 0; j < 4; j++) fill(c, '#fff4b1', 'M' + (16 + j * 69) + ' 373h51v53h-51Z');
		for (const x of [56, 266]) {
			oval(c, '#160f25', x, 518, 37);
			oval(c, '#ac8e8a', x, 518, 16);
		}
		c.restore();
	}
	fill(c, '#fff4b187', 'M992 455 L1200 391 V542Z');
}

function vortex(c: Canvas) {
	c.translate(600, 400);
	for (let ring = 0; ring < 17; ring++) {
		const radius = 842 * 0.82 ** ring;
		c.rotate(0.13);
		for (let j = 0; j < 24; j++) {
			const a = (j * pi) / 12;
			c.fillStyle = (j + ring) % 2 ? '#171524' : '#fff9e6';
			c.beginPath();
			c.moveTo(0, 0);
			c.arc(0, 0, radius, a, a + pi / 12 + 0.002);
			c.fill();
		}
	}
	oval(c, '#f52c54', 0, 0, 38);
}

export const sideWall = [
	{ title: 'HIGH NOON   ·   1981', background: '#ffbe16', draw: flowers },
	{ title: 'THE WATCHER   ·   1964', background: '#fa634f', draw: cat },
	{ title: 'WESTWARD   ·   1935', background: '#6bdade', draw: boat },
	{ title: 'LAST STOP   ·   1957', background: '#302954', draw: train },
	{ title: 'DRIFT   ·   2009', background: '#092663', draw: jellyfish },
	{ title: 'VERTIGO   ·   1972', background: '#181522', draw: vortex }
];

export function painting(art: (typeof sideWall)[number]) {
	return painted(1200, 800, (c) => {
		c.fillStyle = art.background;
		c.fillRect(0, 0, 1200, 800);
		c.save();
		art.draw(c);
		c.restore();
		const rand = random(712);
		for (let i = 0; i < 16000; i++) {
			c.fillStyle = i % 2 ? '#fffcdd22' : '#26092017';
			c.fillRect(rand() * 1200, rand() * 800, 2 + rand() * 5, 2);
		}
	});
}
