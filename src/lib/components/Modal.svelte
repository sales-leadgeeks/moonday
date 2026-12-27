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

	/**
	 * A notice is drawn above this dialog and, like everything outside of it, cannot be reached: a click on it arrives at whatever
	 * lies below. So it is taken for what it was meant, and nothing below hears of it.
	 */
	function meantForNotice(event: MouseEvent) {
		const notice = document.querySelector('[data-notice]')?.getBoundingClientRect();
		const { clientX: x, clientY: y } = event;
		// The keyboard presses what has the focus, wherever that is.
		if (event.type === 'click' && event.detail === 0) return;
		if (!notice || x < notice.left || x > notice.right || y < notice.top || y > notice.bottom)
			return;
		event.preventDefault();
		event.stopImmediatePropagation();
		if (event.type === 'click') uiStore.clearNotice();
	}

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
	onpointerdowncapture={meantForNotice}
	onclickcapture={meantForNotice}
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
	{#if open}
		{@render children()}
		<!-- A screen reader hears nothing from outside either. -->
		<div role="status" class="sr-only">{uiStore.notice?.message}</div>
	{/if}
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
