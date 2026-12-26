<script lang="ts">
	import { onMount } from 'svelte';
	import { hasUnsaved } from '$lib/auth/leaving';
	import { keptNames } from '$lib/kept';
	import Dialog from '$lib/components/Dialog.svelte';
	import { t } from '$lib/i18n';
	import { leavingTexts } from '$lib/i18n/leaving-page';

	/** Asks for words that no form on the page knows of: a message begun in the chat, an entry the server has never seen. */
	let { forgets, answer }: { forgets: boolean; answer: (mayLeave: boolean) => void } = $props();
	let open = $state(false);
	onMount(() => {
		if (hasUnsaved() || (forgets && keptNames('').length)) open = true;
		else answer(true);
	});
</script>

<Dialog
	bind:open
	title={forgets ? leavingTexts.leaving.signOutTitle : t.common.unsavedTitle}
	description={forgets ? leavingTexts.leaving.signOutNote : leavingTexts.leaving.unsavedElsewhere}
	variant="destructive"
	confirmLabel={forgets ? t.app.signOut : t.common.leaveAnyway}
	cancelLabel={t.common.stayHere}
	onconfirm={() => answer(true)}
	oncancel={() => answer(false)}
/>
