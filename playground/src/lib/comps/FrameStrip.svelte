<script lang="ts">
	import { Images, Settings2 } from 'lucide-svelte';
	import RequestImage from './RequestImage.svelte';
	import { frameSummary, type cameraRequest } from '$lib/realtime/request-snapshot';

	type Batch = NonNullable<ReturnType<typeof cameraRequest>>;
	let {
		latest,
		offline,
		fps,
		limit,
		active,
		dropped,
		settings
	}: {
		latest?: Batch;
		offline: boolean;
		fps: number;
		limit: number;
		active: boolean;
		dropped: boolean;
		settings: () => void;
	} = $props();
	let pinned = $state.raw<Batch>();
	const batch = $derived(pinned ?? latest);
</script>

<section aria-label="Visual input per request" class:filled={batch?.frames.length}>
	<div class="heading">
		<h2>
			<Images size={16} />{offline ? 'Offline preview' : 'Model input'}{batch
				? ` · Request #${batch.itemId}`
				: ''}
		</h2>
		{#if batch}
			<strong title="Base64 image data only, excluding text and JSON"
				>{frameSummary(batch.camera)}</strong
			>
		{:else if dropped}
			<span>Request preview exceeded the review limit.</span>
		{:else}
			<span
				>{active ? 'Waiting for your first turn.' : 'Frames appear after your first turn.'}
				{limit === 1
					? 'Only the newest frame is used.'
					: 'Recent frames get priority. Earlier views are sampled evenly.'}</span
			>
		{/if}
		<button
			onclick={settings}
			aria-label="View frame settings"
			title="View capture and selection rules"
		>
			<Settings2 size={14} />
			{!active && (batch || dropped) ? 'Next session · ' : ''}{fps} fps · {limit === 1
				? 'Latest only'
				: `Up to ${limit} frames`} · 4 MiB
		</button>
	</div>
	{#if batch?.frames.length}
		<div class="strip" style:max-width={`${batch.frames.length * 126 - 8}px`}>
			{#each batch.frames as frame (frame.id)}
				<RequestImage
					data={frame.data}
					mime={frame.mime}
					label={`Frame #${frame.id}`}
					caption={`${(frame.capturedAtMs / 1000).toFixed(3)}s`}
					oninspect={() => (pinned = batch)}
					onclose={() => (pinned = undefined)}
				/>
			{/each}
		</div>
	{/if}
</section>

<style>
	section {
		background: white;
		padding: 11px 16px;
		margin-bottom: 16px;
		border: 1px solid #dfe5e7;
		border-radius: 12px;
		color: #586c75;
		font-size: 13px;
	}
	.heading,
	h2,
	button {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.heading {
		flex-wrap: wrap;
		column-gap: 16px;
	}
	h2,
	strong {
		font-weight: 600;
		color: #192c35;
	}
	strong {
		font-size: 12px;
		color: #166654;
		background: #e7f6f1;
		padding: 3px 9px;
		border-radius: 6px;
	}
	button {
		margin-left: auto;
		color: #126b5b;
		font-size: 12px;
		font-weight: 550;
		cursor: pointer;
		padding: 4px 0;
	}
	button:hover {
		text-decoration: underline;
	}
	.strip {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(78px, 100%), 1fr));
		gap: 8px;
		margin-top: 9px;
	}
	.strip :global(figure) {
		max-width: 118px;
	}
	.strip :global(figcaption) {
		text-align: center;
		font-size: 11px;
		font-variant-numeric: tabular-nums;
	}
	@media (min-width: 1100px) {
		.filled {
			display: grid;
			align-items: center;
			grid-template-columns: max-content 1fr;
			gap: 18px;
		}
		.filled .heading {
			align-items: flex-start;
			flex-direction: column;
			gap: 5px;
		}
		.filled button {
			margin-left: 0;
			padding: 0;
		}
		.strip {
			grid-template-columns: repeat(auto-fit, minmax(60px, 1fr));
			margin-top: 0;
		}
	}
	@media (max-width: 740px) {
		section {
			padding: 10px 12px;
		}
		button {
			margin-left: 0;
		}
		.heading {
			gap: 4px 10px;
		}
		.strip {
			grid-template-columns: repeat(auto-fit, minmax(66px, 1fr));
			gap: 6px;
		}
	}
</style>
