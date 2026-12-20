<script lang="ts">
	import { Markdown } from '@markpage/svelte';
	import { type ChatMessage, messageText } from '$lib/chat';

	const { message }: { message: ChatMessage } = $props();

	const text = $derived(messageText(message));
</script>

<div class="flex justify-end">
	<div class="chat-message max-w-[75%] rounded-2xl bg-blue-50 px-3 py-2 text-blue-950 shadow-sm">
		<Markdown source={text} />
	</div>
</div>
