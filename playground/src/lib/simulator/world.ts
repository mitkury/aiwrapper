import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type Point = [number, number, number];
type Paint = string | T.Material;
type Draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
export const pi = Math.PI;

export function painted(width: number, height: number, draw: Draw, lit = false) {
	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	draw(canvas.getContext('2d')!, width, height);
	const map = new T.CanvasTexture(canvas);
	map.colorSpace = T.SRGBColorSpace;
	map.anisotropy = 4;
	return lit ? new T.MeshLambertMaterial({ map }) : new T.MeshBasicMaterial({ map });
}

export function random(seed: number) {
	return () => {
		seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
		return seed / 4294967296;
	};
}

export type Boundary = { x: number; z: number; width: number; depth: number };
function canStand(x: number, z: number, obstacles: Boundary[]) {
	return !obstacles.some(
		(o) => Math.abs(x - o.x) < o.width / 2 + 0.28 && Math.abs(z - o.z) < o.depth / 2 + 0.28
	);
}

export function walk(
	position: T.Vector3,
	yaw: number,
	forward: number,
	side: number,
	running: boolean,
	seconds: number,
	obstacles: Boundary[]
) {
	// Keep each step smaller than the player's diameter, even after a suspended tab resumes.
	const distance =
		(Math.min(seconds, 0.05) * (running ? 6.5 : 3)) / Math.max(1, Math.hypot(forward, side));
	const x = position.x + distance * (side * Math.cos(yaw) - forward * Math.sin(yaw));
	const z = position.z - distance * (forward * Math.cos(yaw) + side * Math.sin(yaw));
	if (canStand(x, position.z, obstacles)) position.x = x;
	if (canStand(position.x, z, obstacles)) position.z = z;
}

// One batch per shared geometry and finish. Spaces are static, only the camera moves.
export class World {
	scene = new T.Scene();
	obstacles: Boundary[] = [];
	spawn: Point = [0, 1.65, 5];
	yaw = 0;
	pitch = -0.045;
	rand = random(41);
	private colors = new Map<string, T.Material>();
	private cube = new T.BoxGeometry();
	private ball = new T.SphereGeometry(0.5, 12, 8);
	private flat = new T.PlaneGeometry();
	private rod = new T.CylinderGeometry(0.5, 0.5, 1, 12);
	private batches = new Map<T.BufferGeometry, Map<T.Material, T.Matrix4[]>>();
	private shade = painted(128, 128, (ctx) => {
		const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
		g.addColorStop(0, '#130b07aa');
		g.addColorStop(0.5, '#21131355');
		g.addColorStop(1, '#27180a00');
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, 128, 128);
	});
	constructor() {
		this.shade.transparent = true;
		this.shade.depthWrite = false;
	}
	light(
		sky: string,
		ground: string,
		ambient: number,
		sun: string,
		strength: number,
		from: Point,
		extent = 14
	) {
		this.scene.background = new T.Color(sky);
		const key = new T.DirectionalLight(sun, strength);
		key.position.set(...from);
		key.castShadow = true;
		key.shadow.mapSize.set(2048, 2048);
		Object.assign(key.shadow.camera, {
			left: -extent,
			right: extent,
			bottom: -extent,
			top: extent,
			near: 0.1,
			far: 80
		});
		key.shadow.camera.updateProjectionMatrix();
		key.shadow.bias = -0.0002;
		key.shadow.normalBias = 0.018;
		this.scene.add(key, new T.HemisphereLight(sky, ground, ambient));
	}
	solid(x: number, z: number, width: number, depth: number) {
		this.obstacles.push({ x, z, width, depth });
	}
	bounds(w: number, d: number) {
		for (const sign of [-1, 1]) {
			this.solid((sign * w) / 2, 0, 0.1, d + 1);
			this.solid(0, (sign * d) / 2, w + 1, 0.1);
		}
	}
	private paint(color: Paint) {
		if (typeof color !== 'string') return color;
		let m = this.colors.get(color);
		if (!m) {
			m = color.startsWith('!')
				? new T.MeshBasicMaterial({ color: color.slice(1) })
				: new T.MeshLambertMaterial({ color });
			this.colors.set(color, m);
		}
		return m;
	}
	mesh(
		shape: T.BufferGeometry,
		pos: Point,
		size: Point,
		color: Paint,
		rotation: Point = [0, 0, 0]
	) {
		const material = this.paint(color);
		let batch = this.batches.get(shape);
		if (!batch) this.batches.set(shape, (batch = new Map()));
		let matrices = batch.get(material);
		if (!matrices) batch.set(material, (matrices = []));
		const transform = new T.Matrix4().compose(
			new T.Vector3(...pos),
			new T.Quaternion().setFromEuler(new T.Euler(...rotation, 'YXZ')),
			new T.Vector3(...size)
		);
		matrices.push(transform);
		return transform;
	}
	box(x: number, y: number, z: number, w: number, h: number, d: number, color: Paint, angle = 0) {
		this.mesh(this.cube, [x, y, z], [w, h, d], color, [0, angle, 0]);
	}
	round(pos: Point, size: Point, r: number, color: Paint, angle = 0) {
		this.mesh(new RoundedBoxGeometry(...size, 2, r), pos, [1, 1, 1], color, [0, angle, 0]);
	}
	orb(pos: Point, size: Point, color: Paint, rotation?: Point) {
		this.mesh(this.ball, pos, size, color, rotation);
	}
	cylinder(
		x: number,
		y: number,
		z: number,
		top: number,
		bottom: number,
		h: number,
		color: Paint,
		count = 24
	) {
		this.mesh(new T.CylinderGeometry(top, bottom, h, count), [x, y, z], [1, 1, 1], color);
	}
	beam(a: Point, b: Point, diameter: number, color: Paint) {
		const start = new T.Vector3(...a),
			end = new T.Vector3(...b);
		const diff = end.clone().sub(start);
		const mid = start.lerp(end, 0.5);
		const transform = this.mesh(this.rod, [0, 0, 0], [1, 1, 1], color);
		const length = diff.length();
		transform.compose(
			mid,
			new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), diff.normalize()),
			new T.Vector3(diameter, length, diameter)
		);
	}
	plane(
		x: number,
		y: number,
		z: number,
		w: number,
		h: number,
		material: Paint,
		angle = 0,
		tilt = 0
	) {
		this.mesh(this.flat, [x, y, z], [w, h, 1], material, [tilt, angle, 0]);
	}
	shadow(x: number, z: number, w: number, d: number, y = 0.008) {
		this.plane(x, y, z, w, d, this.shade, 0, -pi / 2);
	}
	sign(
		text: string,
		x: number,
		y: number,
		z: number,
		w: number,
		h: number,
		bg: string,
		fg: string,
		angle = 0
	) {
		const mat = painted(768, Math.round((768 * h) / w), (ctx, width, height) => {
			ctx.fillStyle = bg;
			ctx.fillRect(0, 0, width, height);
			ctx.fillStyle = fg;
			ctx.textAlign = 'center';
			ctx.textBaseline = 'middle';
			ctx.font =
				'bold ' +
				Math.round(Math.min(height * 0.62, 1140 / text.length)) +
				'px Helvetica, Arial, sans-serif';
			ctx.fillText(text, width / 2, height * 0.53, width * 0.91);
		});
		this.plane(x, y, z, w, h, mat, angle);
	}
	floor(w: number, d: number, tile: number, colors: string[], wood = false) {
		const rand = random(96);
		const mat = painted(
			1024,
			1024,
			(ctx) => {
				ctx.fillStyle = colors[0];
				ctx.fillRect(0, 0, 1024, 1024);
				for (let i = 0; i < (wood ? 16 : 8); i++)
					for (let j = -1; j < 8; j++) {
						const h = wood ? 64 : 128,
							x = 128 * j + (wood && i % 2 ? 64 : 0);
						ctx.fillStyle = colors[1 + Math.floor(rand() * (colors.length - 1))];
						ctx.fillRect(x + 1, i * h + 1, 126, h - 2);
						for (let k = 0; k < 120; k++) {
							ctx.fillStyle = rand() < 0.5 ? '#fff8e412' : '#1b110c0b';
							ctx.fillRect(
								x + rand() * 116,
								i * h + rand() * h,
								rand() * (wood ? 35 : 10),
								1 + rand() * 2
							);
						}
					}
			},
			true
		);
		mat.map!.wrapS = mat.map!.wrapT = T.RepeatWrapping;
		mat.map!.repeat.set(w / (tile * 8), d / (tile * 8));
		this.plane(0, 0, 0, w, d, mat, 0, -pi / 2);
	}
	finish() {
		for (const [geometry, materials] of this.batches)
			for (const [material, matrices] of materials) {
				const mesh = new T.InstancedMesh(geometry, material, matrices.length);
				matrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
				mesh.castShadow = mesh.receiveShadow =
					!material.transparent && !(material instanceof T.MeshBasicMaterial);
				this.scene.add(mesh);
			}
		this.batches.clear();
		return this;
	}
	dispose() {
		const geometries = new Set<T.BufferGeometry>(),
			materials = new Set<T.Material>();
		for (const mesh of this.scene.children) {
			if (mesh instanceof T.DirectionalLight) mesh.dispose();
			if (!(mesh instanceof T.InstancedMesh)) continue;
			geometries.add(mesh.geometry);
			materials.add(mesh.material as T.Material);
			mesh.dispose();
		}
		for (const mat of materials) {
			if ('map' in mat && mat.map instanceof T.Texture) mat.map.dispose();
			mat.dispose();
		}
		for (const geometry of geometries) geometry.dispose();
		this.scene.clear();
	}
}
