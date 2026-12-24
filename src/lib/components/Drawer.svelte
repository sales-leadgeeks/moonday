<script lang="ts">
	import type { Snippet } from 'svelte';
	import Modal from './Modal.svelte';

	/** A panel that slides in from one side and belongs to the page until it is closed. */
	let {
		open = $bindable(false),
		label,
		side,
		class: className = '',
		children
	}: {
		open?: boolean;
		label: string;
		side: 'left' | 'right';
		class?: string;
		children: Snippet;
	} = $props();
</script>

<Modal bind:open aria-label={label} class="h-dvh {side === 'left' ? 'mr-auto' : 'ml-auto'}">
	<div
		class="drawer h-full overflow-hidden text-soft-white shadow-2xl {side === 'left'
			? 'rounded-r-3xl'
			: 'rounded-l-3xl'} {className}"
		style:--from={side === 'left' ? '-100%' : '100%'}
	>
		{@render children()}
	</div>
</Modal>

<style>
	.drawer {
		animation: drawer 0.25s ease-out;
	}
	@keyframes drawer {
		from {
			transform: translateX(var(--from));
		}
	}
</style>
