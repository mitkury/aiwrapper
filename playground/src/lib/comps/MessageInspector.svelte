<script lang="ts">
	import { type ChatMessage, messageText, messageImages } from '$lib/chat';
	const { message }: { message: ChatMessage } = $props();
	const isUserMessage = $derived(message.role === 'user');
	const standaloneText = $derived(messageText(message));
	const toolRequests = $derived(message.items.filter((item) => item.type === 'tool'));
	const toolResults = $derived(message.items.filter((item) => item.type === 'tool-result'));
	const images = $derived(messageImages(message));
</script>

<div class={`flex ${isUserMessage ? 'justify-end' : 'justify-start'}`}>
	<div class={isUserMessage ? 'text-right' : 'text-left'}>
		<span
			class={`block text-sm font-medium text-neutral-800 ${isUserMessage ? 'ml-auto' : 'mr-auto'}`}
			>{message.role}</span
		>
		{#if standaloneText}
			<pre class="text-neutral-800">{standaloneText}</pre>
		{/if}
		{#if toolRequests.length > 0}
			<p class="text-neutral-800">Tool Requests: {toolRequests.length}</p>
		{/if}
		{#if toolResults.length > 0}
			<p class="text-neutral-800">Tool Results: {toolResults.length}</p>
		{/if}
		{#if images.length > 0}
			<p class="text-neutral-800">Images: {images.length}</p>
			{#each images as src}
				{#if src}<img {src} alt="Message attachment" class="h-auto w-full" loading="lazy" />{/if}
			{/each}
		{/if}
	</div>
</div>
