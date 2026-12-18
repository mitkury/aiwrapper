<script lang="ts">
	import RequestImage from './RequestImage.svelte';
	import type { cameraRequest } from '$lib/realtime/request-snapshot';
	let {
		requests,
		dropped = 0,
		compact = false,
		oninspect
	}: {
		requests: NonNullable<ReturnType<typeof cameraRequest>>[];
		dropped?: number;
		compact?: boolean;
		oninspect?: () => void;
	} = $props();
	let selected = $state('');
	const request = $derived(
		selected ? requests.find((r) => r.itemId === selected) : requests.at(-1)
	);
	$effect(() => {
		if (!requests.length) selected = '';
	});
</script>

<section class="space-y-4 p-5" aria-label="Frames sent to the model">
	{#if !compact}<p class="text-xs text-neutral-500">
			The inspector keeps up to 8 requests or 16 MiB. Opening a frame pins its request.
			{dropped ? `${dropped} older requests removed.` : ''}
		</p>
	{/if}
	{#if requests.length}
		{#if !compact}<label class="flex flex-wrap items-center gap-3 text-sm"
				>Request<select
					aria-label="Frame request"
					bind:value={selected}
					class="max-w-full rounded border py-2 pr-9 pl-3"
				>
					<option value="">Follow latest request</option>
					{#if selected && !request}<option value={selected} disabled
							>Request {selected} · no longer available</option
						>{/if}
					{#each requests as r (r.itemId)}<option value={r.itemId}
							>#{r.itemId} · {r.time}s · {r.frames.length}
							{r.frames.length === 1 ? 'frame' : 'frames'} · {r.camera.policy}</option
						>{/each}
				</select></label
			>
		{/if}
		{#if request}
			{#if compact}<p class="text-xs text-neutral-500">
					{request.frames.length} of {request.camera.candidateCount} frames selected{request.camera
						.omittedCount
						? ` · ${request.camera.omittedCount} omitted`
						: ''}{request.camera.evictedSincePreviousTurn
						? ` · ${request.camera.evictedSincePreviousTurn} evicted from input buffer`
						: ''}{request.camera.reusedLatest ? ' · latest frame reused' : ''}.
				</p>
			{:else}<p class="text-sm text-neutral-600">
					Request #{request.itemId} · {request.time}s · {request.frames.length} selected from {request
						.camera.candidateCount} candidates. {request.camera.omittedCount} omitted by selection or
					size limits. {request.camera.evictedSincePreviousTurn} frames evicted from the input buffer
					since the previous turn.{request.camera.reusedLatest
						? ' Reused the latest frame because no new frames arrived.'
						: ''}
				</p>
			{/if}
			<div class:filmstrip={compact} class="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
				{#each request.frames as frame (frame.id)}<div>
						<RequestImage
							oninspect={() => {
								if (!compact) selected = request.itemId;
								oninspect?.();
							}}
							data={frame.data}
							mime={frame.mime}
							label={`Frame #${frame.id}`}
							caption={`#${frame.id} · ${(frame.capturedAtMs / 1000).toFixed(3)}s · ${frame.clock}`}
							inspectLabel={`Inspect frame ${frame.id}`}
							fullLabel={`Full-size frame ${frame.id}`}
							dialogLabel="Frame preview"
						/>
					</div>{/each}
			</div>
			{#if !request.frames.length}<p class="text-sm text-neutral-500">
					No eligible camera frames in this request.
				</p>{/if}
		{:else}<p class="text-sm text-neutral-600">
				This request has left the review history. Choose another request above.
			</p>{/if}
	{:else}<p class="text-sm text-neutral-500">
			Connect and ask a question to inspect its selected frames. Offline mode tests selection
			without visual understanding.
		</p>{/if}
</section>

<style>
	.filmstrip {
		grid-template-columns: repeat(auto-fill, minmax(min(145px, 100%), 1fr));
	}
</style>
