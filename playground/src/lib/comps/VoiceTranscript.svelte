<script lang="ts">
	import { tick, type Snippet } from 'svelte';
	import { AudioLines, Square } from 'lucide-svelte';
	import type { SessionReview } from '$lib/realtime/session-review.svelte';

	let {
		review,
		inspect,
		children
	}: {
		review: SessionReview;
		inspect: (turnId: number) => void;
		children: Snippet;
	} = $props();
	let feed: HTMLDivElement;
	const byTurn = $derived(new Map(review.turns.map((t) => [t.id, t])));

	$effect.pre(() => {
		const last = review.transcripts.at(-1);
		if (!last?.text || !feed) return;
		// Read the old scroll position before adding text so a reader can scroll back.
		if (
			!feed.querySelector('article') ||
			feed.scrollHeight - feed.scrollTop - feed.clientHeight < 64
		)
			void tick().then(() => feed?.scrollTo({ top: feed.scrollHeight }));
	});
</script>

<div
	bind:this={feed}
	class="mx-auto h-0 min-h-0 w-full max-w-[950px] flex-1 overflow-y-auto overscroll-contain p-5 max-[1100px]:p-3.5"
>
	{#each review.transcripts as t}
		{@const turn = t.turnId === undefined ? undefined : byTurn.get(t.turnId)}
		<article class="mb-3 rounded-[10px] px-3.5 py-3 {t.input ? 'bg-[#f2f5f8]' : 'bg-[#f2f5f4]'}">
			<p class="mb-1 text-[11px] font-semibold text-[#6b7c83]">
				{t.input ? 'You' : 'Agent'}{t.acknowledgement ? ' · Agent continued' : ''}
			</p>
			{#if t.cut}
				{#if t.cut.retainedText}<p class="text-sm leading-[1.55] wrap-anywhere whitespace-pre-wrap">
						{t.cut.retainedText}
					</p>{/if}
				<p
					class="mt-2.5 flex items-center gap-1.5 border-t border-dashed border-[#d8c5a5] pt-2 text-xs font-medium text-[#94621d]"
				>
					<Square size={11} fill="currentColor" />
					Interrupted by user · {(t.cut.playedMs / 1000).toFixed(1)}s played
				</p>
				<p class="mt-1 text-[11px] text-[#7c7467]">
					{t.cut.accuracy === 'provider-timed'
						? 'Cutoff from speech timing'
						: t.cut.accuracy === 'estimated'
							? 'Approximate word boundary'
							: 'Last confirmed complete segment'}
					{!t.cut.playbackConfirmed ? ' · final playback report unavailable' : ''}
				</p>
				{#if t.cut.unplayedText}<details class="mt-2.5 text-[#78868c]">
						<summary class="mb-2 cursor-pointer text-[11px]"
							>Generated remainder · excluded from model history</summary
						>
						<p class="text-sm leading-[1.55] wrap-anywhere whitespace-pre-wrap">
							{t.cut.unplayedText}
						</p>
						{#if t.cut.accuracy !== 'provider-timed'}<p class="mt-1 text-[11px] text-[#7c7467]">
								Some words near this approximate cutoff may have played.
							</p>{/if}
					</details>{/if}
			{:else}<p class="text-sm leading-[1.55] wrap-anywhere whitespace-pre-wrap">{t.text}</p>{/if}
			{#if turn?.cues?.length}<p class="mt-2 flex items-center gap-1.5 text-xs text-[#096956]">
					<AudioLines size={14} /> While you spoke · {turn.cues
						.map((c) => `“${c.text}”`)
						.join(' · ')}
				</p>{/if}
			{#if turn && !t.acknowledgement}<button
					class="mt-2.5 cursor-pointer text-xs font-medium text-[#176957] underline underline-offset-3 hover:text-[#00725f]"
					onclick={() => inspect(turn.id)}>Inspect request</button
				>{/if}
		</article>
	{:else}
		{@render children()}
	{/each}
</div>
