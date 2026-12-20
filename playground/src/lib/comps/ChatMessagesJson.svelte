<script lang="ts">
	import type { ChatMessage } from '$lib/chat';
	const { messages }: { messages: ChatMessage[] } = $props();
	const formattedMessages = $derived(
		JSON.stringify(
			messages,
			(key, value) =>
				key === 'base64' && typeof value === 'string' && value.length > 20
					? `${value.slice(0, 10)}...${value.slice(-10)}`
					: value,
			2
		)
	);
</script>

<pre
	class="overflow-x-auto rounded-lg border border-neutral-200 bg-neutral-50 p-3 text-xs whitespace-pre-wrap text-neutral-800">{formattedMessages}</pre>
