<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLDialogAttributes } from 'svelte/elements';
	import { uiStore } from '$lib/stores/ui.svelte';

	/**
	 * Something that has to be dealt with, or closed, before the page goes on. The browser's own modal dialog
	 * keeps the focus inside, makes the rest of the page unreachable, closes on Escape and gives the focus back.
	 *
	 * The focus starts at the element with `autofocus`, or else at the first one that can have it.
	 */
	let {
		open = $bindable(false),
		onclose,
		children,
		class: className = '',
		...rest
	}: Omit<HTMLDialogAttributes, 'open' | 'onclose'> & {
		open?: boolean;
		/** However it was closed. */
		onclose?: () => void;
		children: Snippet;
	} = $props();

	let dialog = $state<HTMLDialogElement | null>(null);
	/** Whoever selects a text in it may let go of the mouse beside it. */
	let isPressedBeside = false;

	$effect(() => {
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		else if (!open && dialog.open) dialog.close();
	});
	$effect(() => (open ? uiStore.cover() : undefined));
</script>

<!-- A click on the dialog itself is one beside its content. The keyboard has Escape. -->
<dialog
	{...rest}
	bind:this={dialog}
	onpointerdown={(event) => (isPressedBeside = event.target === event.currentTarget)}
	onclick={(event) => {
		if (isPressedBeside && event.target === event.currentTarget) open = false;
	}}
	onclose={(event) => {
		// A dialog that was opened from this one also tells its parents when it closes.
		if (event.target !== event.currentTarget) return;
		open = false;
		onclose?.();
	}}
	class={className}
>
	{#if open}{@render children()}{/if}
</dialog>

<style>
	/* In a layer, so that the classes of whoever uses it win. The order is declared here too, because in dev
	   this sheet may come before layout.css. */
	@layer properties, theme, base, components, utilities;

	@layer components {
		dialog {
			max-width: none;
			max-height: 100dvh;
			color: inherit;
			background: transparent;
		}
	}
	dialog::backdrop {
		background: color-mix(in srgb, var(--color-deep-navy) var(--dim, 82%), transparent);
		backdrop-filter: blur(4px);
	}
</style>
