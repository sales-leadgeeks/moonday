<script lang="ts">
	import { chatTexts } from '$lib/i18n/chat-page';
	import { X } from 'lucide-svelte';
	import ConversationHistory from '$lib/components/ConversationHistory.svelte';
	import Drawer from '$lib/components/Drawer.svelte';

	/** The conversations, where the window has no room for them next to the open one. */
	let { open = $bindable(false), onSelect }: { open?: boolean; onSelect: (id: string) => void } =
		$props();
</script>

<Drawer
	bind:open
	side="left"
	label={chatTexts.chat.history}
	class="w-[min(320px,88vw)] bg-surface-raised"
>
	<ConversationHistory {onSelect}>
		{#snippet closeControl()}
			<button
				type="button"
				onclick={() => (open = false)}
				class="icon-button h-11 w-11 text-slate-gray md:h-9 md:w-9"
				title={chatTexts.chat.closeHistory}
				aria-label={chatTexts.chat.closeHistory}
			>
				<X size={18} aria-hidden="true" />
			</button>
		{/snippet}
	</ConversationHistory>
</Drawer>
