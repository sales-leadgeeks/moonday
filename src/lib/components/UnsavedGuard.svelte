<script lang="ts">
	import { beforeNavigate, goto } from '$app/navigation';
	import { beforeLeaving, isLeavingForGood, noteUnsaved } from '$lib/auth/leaving';
	import { onMount } from 'svelte';
	import Dialog from '$lib/components/Dialog.svelte';
	import { t } from '$lib/i18n';

	/**
	 * Asks before words get lost that are only in a form. A reload or a closed tab is asked about by the browser itself.
	 * What is kept somewhere else while the page changes, such as in a store, needs only that (`onlyUnload`).
	 */
	let {
		dirty,
		onlyUnload = false,
		note = t.common.unsavedNote
	}: { dirty: boolean; onlyUnload?: boolean; note?: string } = $props();

	let open = $state(false);
	let leave: (() => void) | null = null;
	let isLeaving = false;
	let stay: (() => void) | null = null;

	beforeNavigate(({ cancel, from, to, willUnload, type, delta }) => {
		if (!dirty || isLeaving || isLeavingForGood() || (onlyUnload && !willUnload)) return;
		// Another place on this very page, such as a message that was searched for: nothing is lost by that.
		if (!willUnload && to?.url.pathname === from?.url.pathname) return;
		cancel();
		if (willUnload || !to) return;
		const { url } = to;
		// Going back has to be a step back, or the next one would lead here again.
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- the address of a navigation under way
		leave = type === 'popstate' && delta ? () => history.go(delta) : () => void goto(url);
		stay = null;
		open = true;
	});
	onMount(() => noteUnsaved(() => dirty));
	onMount(() =>
		beforeLeaving(async () => {
			if (!dirty) return true;
			open = true;
			return new Promise((resolve) => {
				leave = () => {
					// Signing out may fail, and then the words are still here and still not saved.
					isLeaving = false;
					resolve('anyway');
				};
				stay = () => resolve(false);
			});
		})
	);
</script>

<Dialog
	bind:open
	title={t.common.unsavedTitle}
	description={note}
	variant="destructive"
	confirmLabel={t.common.leaveAnyway}
	cancelLabel={t.common.stayHere}
	onconfirm={() => {
		isLeaving = true;
		leave?.();
	}}
	oncancel={() => stay?.()}
/>
