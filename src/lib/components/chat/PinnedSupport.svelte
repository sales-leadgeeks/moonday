<script lang="ts">
	import { t } from '$lib/i18n';
	import { HeartHandshake, X } from 'lucide-svelte';
	import { chatStore } from '$lib/stores/chat.svelte';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';
	import { supportCardCopy } from '$lib/safety/copy';
	import type { ChatMessage } from '$lib/chat/types';
	import { supportFor, supportForMessage } from '$lib/stores/support.svelte';

	/** What is in the message field, or in a message that is being changed, and has not been sent. Perhaps it never will be. */
	let { written = '' }: { written?: string } = $props();

	/**
	 * The support card stands under the message it belongs to, and the reply pushes it out of sight. So the way to a
	 * person also stays above the message field, for as many messages as MOONDAY itself stays careful
	 * (`chat/safety.ts` on the server), or until it is put away. It is there as well while somebody writes and hesitates to send.
	 */
	const FOR_MESSAGES = 6;
	const supportOf = (message: ChatMessage) =>
		supportForMessage(message, chatStore.answeredAt(message.id));
	const meant = $derived(
		chatStore.activeMessages
			.filter(({ role }) => role === 'user')
			.slice(-FOR_MESSAGES)
			.findLast((message) => supportOf(message))
	);
	const PAUSE_MS = 800;
	/** Put away for what is being written, until the field is empty again. */
	let isHushed = $state(false);
	$effect(() => {
		if (!written.trim()) isHushed = false;
	});
	/** What stood there when somebody last paused. Half a sentence says many things, and the card would come and go with them. */
	let settled = $state('');
	$effect(() => {
		const now = written;
		const timer = setTimeout(() => (settled = now), now.trim() ? PAUSE_MS : 0);
		return () => clearTimeout(timer);
	});
	const writing = $derived(isHushed ? null : supportFor(settled));
	const support = $derived(
		writing ?? (meant && !chatStore.supportPutAway.has(meant.id) ? supportOf(meant) : null)
	);
	function putAway() {
		if (writing) isHushed = true;
		else if (meant) chatStore.supportPutAway.add(meant.id);
	}
	const copy = $derived(
		support &&
			supportCardCopy(
				support.category,
				support.language,
				settingsStore.localEmergencyNumber || null
			)
	);
	const calls = $derived(
		copy?.links.filter(({ href }) => href.startsWith('tel:')).slice(0, 2) ?? []
	);
</script>

<!-- Always there, because a region that appears together with its text is not read out. -->
<div role="status" class="sr-only">{copy ? `${copy.title}. ${t.support.shownHere}` : ''}</div>
{#if copy && support}
	<div
		lang={support.language}
		class="mb-2 flex flex-wrap items-center gap-x-4 rounded-2xl border border-calm-green/30 bg-calm-green/8 px-3 py-1.5 text-sm text-soft-white short:mb-1 short:py-0.5"
	>
		<p class="flex min-w-0 flex-1 basis-full items-center gap-2 font-semibold sm:basis-0">
			<HeartHandshake size={16} class="shrink-0 text-calm-green" aria-hidden="true" />
			{copy.title}
		</p>
		{#each calls as link (link.label)}
			<!-- eslint-disable svelte/no-navigation-without-resolve -- a phone number -->
			<a
				href={link.href}
				class="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
			>
				{link.label.split(',')[0]}
			</a>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		{/each}
		<button
			type="button"
			onclick={() => uiStore.openSupport(support)}
			aria-haspopup="dialog"
			class="min-h-11 cursor-pointer font-semibold underline underline-offset-4"
		>
			{t.support.more}
		</button>
		<button
			type="button"
			onclick={putAway}
			aria-label={t.support.putAway}
			title={t.support.putAway}
			class="-mr-2 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center text-slate-gray hover:text-soft-white"
		>
			<X size={16} aria-hidden="true" />
		</button>
	</div>
{/if}
