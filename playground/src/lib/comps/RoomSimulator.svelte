<script lang="ts">
	import { onMount } from 'svelte';
	import {
		ArrowDown,
		ArrowLeft,
		ArrowRight,
		ArrowUp,
		Check,
		Maximize,
		Minimize,
		RotateCcw,
		RotateCw,
		Mouse,
		Scan,
		Undo2
	} from 'lucide-svelte';
	import * as T from 'three';
	import { walk, type World } from '$lib/simulator/world';
	import { spaces } from '$lib/simulator/spaces';

	import { gallery } from '$lib/simulator/gallery';
	import { glasshouse } from '$lib/simulator/garden';
	import { harbor } from '$lib/simulator/harbor';
	import { market } from '$lib/simulator/market';
	import { lab } from '$lib/simulator/lab';

	const builders = { gallery, glasshouse, harbor, market, lab };

	let {
		canvas = $bindable(),
		space = $bindable(spaces[0]),
		active = false,
		streaming = false,
		fps = 1,
		onfailure,
		onchange
	}: {
		canvas?: HTMLCanvasElement;
		space?: (typeof spaces)[number];
		active?: boolean;
		streaming?: boolean;
		fps?: number;
		onfailure: (message: string) => void;
		onchange: () => void;
	} = $props();
	let surface: HTMLCanvasElement, viewport: HTMLDivElement;
	let fullscreen = $state(false);
	let canExpand = $state(false);
	let drag: { id: number; x: number; y: number } | undefined;
	function dragView(e: PointerEvent) {
		if (!drag || drag.id !== e.pointerId || !surface.hasPointerCapture(e.pointerId)) return;
		look(e.clientX - drag.x, e.clientY - drag.y);
		drag.x = e.clientX;
		drag.y = e.clientY;
	}
	let failure = $state('');
	let reset = () => {};
	let select = (_next: typeof space) => {};
	let look = (_dx: number, _dy: number) => {};
	const keys = new Set<string>();
	const pressed = new Map<string, number>();
	function release(code: string) {
		const start = pressed.get(code);
		if (start == null) return;
		pressed.delete(code);
		if (performance.now() - start < 100) tap(code);
		else keys.delete(code);
	}
	function tap(code: string) {
		keys.add(code);
		setTimeout(() => {
			if (!pressed.has(code)) keys.delete(code);
		}, 125);
	}
	const controls = [
		{ key: 'ArrowLeft', label: 'Turn left', icon: RotateCcw },
		{ key: 'KeyA', label: 'Step left', icon: ArrowLeft },
		{ key: 'KeyW', label: 'Forward', icon: ArrowUp },
		{ key: 'KeyS', label: 'Back', icon: ArrowDown },
		{ key: 'KeyD', label: 'Step right', icon: ArrowRight },
		{ key: 'ArrowRight', label: 'Turn right', icon: RotateCw }
	];

	function keyboard(e: KeyboardEvent) {
		if (e.type === 'keyup') {
			keys.delete(e.code);
			return;
		}
		if (e.ctrlKey || e.metaKey || e.altKey || failure) return;
		if (
			e.target instanceof HTMLElement &&
			e.target.closest('input,textarea,select,[contenteditable],dialog')
		)
			return;
		if (
			![
				'KeyA',
				'KeyD',
				'KeyW',
				'KeyS',
				'ArrowLeft',
				'ArrowRight',
				'ArrowUp',
				'ArrowDown',
				'ShiftLeft',
				'ShiftRight'
			].includes(e.code)
		)
			return;
		if (e.code.startsWith('Arrow') && document.activeElement !== surface) return;
		if (!e.code.startsWith('Shift')) e.preventDefault();
		keys.add(e.code);
	}
	function unavailable() {
		failure =
			'3D preview unavailable. Enable WebGL and reload, or choose a different visual input.';
		canvas = undefined;
		onfailure(failure);
	}
	onMount(() => {
		canExpand = document.fullscreenEnabled;
		let renderer: T.WebGLRenderer;
		try {
			renderer = new T.WebGLRenderer({
				canvas: surface,
				antialias: true,
				preserveDrawingBuffer: true
			});
		} catch {
			unavailable();
			return;
		}
		renderer.setSize(1280, 720, false);
		renderer.shadowMap.enabled = true;
		renderer.shadowMap.type = T.PCFShadowMap;
		renderer.shadowMap.autoUpdate = false;
		const camera = new T.PerspectiveCamera(60, 16 / 9, 0.04, 120);
		camera.rotation.order = 'YXZ';
		let world: World;
		let lastDraw = 0;
		const draw = () => {
			renderer.render(world.scene, camera);
			lastDraw = performance.now();
		};
		reset = () => {
			keys.clear();
			camera.position.set(...world.spawn);
			camera.rotation.set(world.pitch, world.yaw, 0);
			draw();
		};
		select = (next) => {
			if (world && next === space) {
				reset();
				surface.focus({ preventScroll: true });
				return;
			}
			world?.dispose();
			world = builders[next.id]();
			renderer.shadowMap.needsUpdate = true;
			reset();
			if (canvas) {
				surface.focus({ preventScroll: true });
				onchange();
			}
			space = next;
		};
		select(space);
		canvas = surface;
		look = (dx, dy) => {
			camera.rotation.y -= dx * 0.004;
			camera.rotation.x = T.MathUtils.clamp(camera.rotation.x - dy * 0.004, -1.45, 1.45);
			draw();
		};
		let previous = performance.now(),
			frame: number;
		const held = (...codes: string[]) => Number(codes.some((code) => keys.has(code)));
		function move(now: number) {
			frame = requestAnimationFrame(move);
			const dt = Math.min((now - previous) / 1000, 0.05);
			previous = now;
			const forward = held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown');
			const side = held('KeyD') - held('KeyA');
			const turn = held('ArrowLeft') - held('ArrowRight');
			if (!(forward || side || turn)) {
				// A stationary canvas needs a redraw to keep its video track moving.
				if (streaming && active && now - lastDraw >= 500) draw();
				return;
			}
			camera.rotation.y += turn * dt * 1.95;
			walk(
				camera.position,
				camera.rotation.y,
				forward,
				side,
				!!held('ShiftLeft', 'ShiftRight'),
				dt,
				world.obstacles
			);
			draw();
		}
		frame = requestAnimationFrame(move);
		surface.addEventListener('webglcontextlost', unavailable);
		return () => {
			cancelAnimationFrame(frame);
			surface.removeEventListener('webglcontextlost', unavailable);
			canvas = undefined;
			world.dispose();
			renderer.dispose();
		};
	});
</script>

<svelte:window
	onkeydown={keyboard}
	onkeyup={keyboard}
	onblur={() => {
		keys.clear();
		pressed.clear();
	}}
/>
<svelte:document
	onfullscreenchange={() => (fullscreen = document.fullscreenElement === viewport)}
/>
<section aria-label="Agent view">
	<div class="viewport" bind:this={viewport}>
		<div class="scene">
			<canvas
				bind:this={surface}
				aria-label="Explore {space.name}. Use WASD to walk, Shift to run and drag to look."
				tabindex="0"
				onpointerdown={(e) => {
					surface.focus({ preventScroll: true });
					surface.setPointerCapture(e.pointerId);
					drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
				}}
				onpointermove={dragView}
				onlostpointercapture={() => (drag = undefined)}
			></canvas>
			{#if failure}<p role="alert">{failure}</p>
			{:else}
				<div class="badge">
					<Scan size={16} />{space.name}{#if active}<span
							>{streaming ? 'WebRTC' : fps + ' fps'}</span
						>{/if}
				</div>
				<div class="tools">
					<button
						title="Reset view"
						aria-label="Reset view"
						onclick={() => {
							reset();
							surface.focus({ preventScroll: true });
						}}><Undo2 size={17} /></button
					>
					{#if canExpand}<button
							title={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
							aria-label={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
							onclick={() =>
								fullscreen ? document.exitFullscreen() : viewport.requestFullscreen()}
							>{#if fullscreen}<Minimize size={17} />{:else}<Maximize size={17} />{/if}</button
						>
					{/if}
				</div>
			{/if}
		</div>
		<div class="controls">
			<div class="hints">
				<span><kbd>W A S D</kbd> Walk</span><span><kbd>Shift</kbd> Run</span><span
					><Mouse size={15} /> Drag to look</span
				>
			</div>
			<div class="pad">
				{#each controls as c}
					<button
						aria-label={c.label}
						title={c.label}
						onpointerdown={(e) => {
							e.currentTarget.setPointerCapture(e.pointerId);
							pressed.set(c.key, performance.now());
							keys.add(c.key);
						}}
						onlostpointercapture={() => release(c.key)}
						onclick={(e) => {
							if (e.detail === 0) tap(c.key);
						}}
					>
						<c.icon size={16} />
					</button>
				{/each}
			</div>
		</div>
	</div>
	<div class="spaces" role="group" aria-label="Choose a space">
		{#each spaces as item}
			<button
				aria-pressed={item.id === space.id}
				onclick={() => select(item)}
				disabled={!!failure}
				title={active ? 'Switch space and keep this conversation' : item.name}
			>
				<img src={'/spaces/' + item.id + '.webp'} alt="" />
				<span>{item.name}</span>
				{#if item.id === space.id}<i><Check size={13} strokeWidth={3} /></i>{/if}
			</button>
		{/each}
	</div>
</section>

<style>
	section {
		min-width: 0;
	}
	.viewport {
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 0 0 1px #dce3e3;
		background: white;
	}
	.scene {
		position: relative;
		background: #111c24;
		aspect-ratio: 16/9;
		width: 100%;
	}
	canvas {
		width: 100%;
		height: 100%;
		cursor: grab;
		touch-action: none;
		display: block;
		outline-offset: -3px;
	}
	canvas:active {
		cursor: grabbing;
	}
	.viewport:fullscreen {
		display: flex;
		flex-direction: column;
		justify-content: center;
		background: #111c24;
		border-radius: 0;
	}
	.viewport:fullscreen .scene {
		max-height: calc(100dvh - 56px);
	}
	.viewport:fullscreen canvas {
		object-fit: contain;
	}
	.badge,
	.tools {
		position: absolute;
		top: 14px;
		display: flex;
		gap: 7px;
		color: white;
	}
	.badge,
	.tools button {
		background: #0a1825b8;
		backdrop-filter: blur(12px);
		border: 1px solid #ffffff40;
		border-radius: 9px;
		align-items: center;
		height: 35px;
	}
	.badge {
		left: 14px;
		padding: 0 12px;
		font-weight: 550;
		font-size: 13px;
		pointer-events: none;
	}
	.badge span {
		border-left: 1px solid #ffffff50;
		padding-left: 9px;
		font-size: 11px;
	}
	.tools {
		right: 14px;
	}
	button {
		display: grid;
		place-items: center;
		cursor: pointer;
		touch-action: none;
		user-select: none;
	}
	.tools button {
		width: 35px;
	}
	.tools button:hover {
		background: #112631;
	}
	p {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		color: white;
		padding: 24px;
	}
	.controls,
	.hints,
	.hints span,
	.pad {
		display: flex;
		align-items: center;
	}
	.controls {
		padding: 11px 16px;
		gap: 8px;
		background: white;
		justify-content: space-between;
	}
	.hints {
		font-size: 12px;
		color: #52616b;
		gap: 18px;
	}
	.hints span {
		gap: 6px;
	}
	kbd,
	.pad button {
		border: 1px solid #dce2e5;
		border-radius: 6px;
		color: #3d505a;
		box-shadow: 0 1px 1px #2438420d;
	}
	kbd {
		font-size: 11px;
		font-weight: 600;
		padding: 2px 6px;
	}
	.pad {
		gap: 5px;
	}
	.pad button {
		width: 32px;
		height: 30px;
	}
	.pad button:hover,
	.pad button:active {
		background: #e1f4ee;
		color: #007c69;
	}
	.spaces {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: 12px;
		margin: 17px 3px 3px;
	}
	.spaces button {
		position: relative;
		aspect-ratio: 1.7;
		overflow: hidden;
		border-radius: 10px;
		background: #33434a;
		touch-action: manipulation;
	}
	.spaces img {
		position: absolute;
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 0.2s;
	}
	.spaces button:hover img {
		transform: scale(1.06);
	}
	.spaces button[aria-pressed='true'] {
		outline: 2.5px solid #008572;
		outline-offset: 2px;
	}
	.spaces span {
		position: absolute;
		inset: auto 0 0;
		color: white;
		font-size: 13px;
		font-weight: 600;
		text-align: left;
		background: linear-gradient(transparent, #05121cde);
		padding: 26px 10px 8px;
	}
	i {
		position: absolute;
		top: 7px;
		right: 7px;
		background: #007a68;
		color: white;
		display: grid;
		place-items: center;
		width: 20px;
		height: 20px;
		border: 1.5px solid white;
		border-radius: 50%;
	}
	@media (max-width: 1000px) {
		.hints {
			gap: 9px;
		}
		.controls {
			flex-wrap: wrap;
		}
		.spaces {
			gap: 9px;
		}
		.spaces span {
			padding: 20px 5px 5px;
			font-size: 11px;
		}
	}
	@media (max-width: 620px) {
		.controls {
			justify-content: center;
		}
		.pad button {
			width: 40px;
			height: 36px;
		}
		.spaces {
			display: flex;
			overflow-x: auto;
			margin: 6px -5px 0;
			padding: 6px;
		}
		.spaces button {
			min-width: 112px;
		}
		.tools,
		.badge {
			top: 8px;
		}
		.badge {
			left: 8px;
		}
		.tools {
			right: 8px;
		}
	}
</style>
