<script lang="ts">
	import { page } from '$app/state';
	import '../app.css';
	import { Layers } from 'lucide-svelte';
	import favicon from '$lib/assets/favicon.svg';

	let { children } = $props();

	const sections = [
		{ href: '/', label: 'Chat' },
		{ href: '/speech', label: 'Voice' },
		{ href: '/cascade', label: 'Cascade' },
		{ href: '/simulator', label: 'Simulator' },
		{ href: '/speech-to-speech', label: 'Live voice' }
	];
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>AIWrapper playground</title>
</svelte:head>

<header>
	<div class="nav-bar">
		<a class="brand" href="/"><span><Layers size={19} /></span>AIWrapper <em>Playground</em></a>
		<nav aria-label="Playground sections">
			{#each sections as section}
				<a
					href={section.href}
					aria-current={page.url.pathname === section.href ? 'page' : undefined}>{section.label}</a
				>
			{/each}
		</nav>
	</div>
</header>

{@render children()}

<style>
	header {
		border-bottom: 1px solid #dfe5e6;
		background: white;
	}
	.nav-bar,
	.brand,
	nav,
	.brand span {
		display: flex;
		align-items: center;
	}
	.nav-bar {
		max-width: 1440px;
		padding: 0 32px;
		margin: auto;
		justify-content: space-between;
		min-height: 60px;
		gap: 12px;
	}
	.brand {
		font-size: 16px;
		letter-spacing: -0.5px;
		font-weight: 690;
		gap: 5px;
		color: #18292f;
	}
	.brand span {
		background: #087766;
		color: white;
		padding: 6px;
		border-radius: 9px;
		margin-right: 5px;
	}
	em {
		font-style: normal;
		color: #77848b;
		font-weight: 440;
	}
	nav {
		gap: 4px;
		white-space: nowrap;
	}
	nav a {
		font-size: 14px;
		letter-spacing: -0.18px;
		font-weight: 510;
		padding: 7px 14px;
		color: #53626b;
		border-radius: 9px;
	}
	nav a:hover {
		background: #f3f6f6;
	}
	nav a[aria-current] {
		color: #006f5f;
		background: #e4f5ef;
		font-weight: 620;
	}
	@media (max-width: 900px) {
		.nav-bar {
			padding: 0 18px;
		}
		nav a {
			padding: 6px 9px;
		}
	}
	@media (max-width: 730px) {
		.nav-bar {
			padding: 12px;
			flex-direction: column;
			align-items: start;
		}
		nav {
			gap: 0;
			max-width: 100%;
			overflow: auto;
		}
		nav a {
			font-size: 12px;
			padding: 6px 8px;
		}
	}
</style>
