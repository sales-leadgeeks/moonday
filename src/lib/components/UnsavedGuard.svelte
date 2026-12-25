<script lang="ts">
	import { beforeNavigate, goto } from '$app/navigation';
	import Dialog from '$lib/components/Dialog.svelte';
	import { t } from '$lib/i18n';

	/**
	 * Asks before words get lost that are only in a form. A reload or a closed tab is asked about by the browser itself.
	 * What is kept somewhere else while the page changes, such as in a store, needs only that (`onlyUnload`).
	 */
	let { dirty, onlyUnload = false }: { dirty: boolean; onlyUnload?: boolean } = $props();

	let open = $state(false);
	let leave: (() => void) | null = null;
	let isLeaving = false;

	beforeNavigate(({ cancel, to, willUnload, type, delta }) => {
		if (!dirty || isLeaving || (onlyUnload && !willUnload)) return;
		cancel();
		if (willUnload || !to) return;
		const { url } = to;
		// Going back has to be a step back, or the next one would lead here again.
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- the address of a navigation under way
		leave = type === 'popstate' && delta ? () => history.go(delta) : () => void goto(url);
		open = true;
	});
</script>

<Dialog
	bind:open
	title={t.common.unsavedTitle}
	description={t.common.unsavedNote}
	variant="destructive"
	confirmLabel={t.common.leaveAnyway}
	cancelLabel={t.common.stayHere}
	onconfirm={() => {
		isLeaving = true;
		leave?.();
	}}
/>
