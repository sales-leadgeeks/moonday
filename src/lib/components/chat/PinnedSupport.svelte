<script lang="ts">
	import { t } from '$lib/i18n';
	import { HeartHandshake } from 'lucide-svelte';
	import { chatStore } from '$lib/stores/chat.svelte';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';
	import { supportCardCopy } from '$lib/safety/copy';
	import { supportForMessage } from '$lib/safety/support';

	/**
	 * The support card stands under the message it belongs to, and the reply pushes it out of sight. So the way to a
	 * person also stays above the message field, for as long as nothing else was written.
	 */
	const newest = $derived(chatStore.activeMessages.findLast(({ role }) => role === 'user'));
	const support = $derived(
		newest ? supportForMessage(newest, settingsStore.responseLanguage) : null
	);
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
	</div>
{/if}
