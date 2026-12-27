<script lang="ts">
	import { t } from '$lib/i18n';
	import { resolveRoute } from '$app/paths';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';
	import MoodIcon from './MoodIcon.svelte';
	import { supportCardCopy, type SupportCategory, type SupportLanguage } from '$lib/safety/copy';

	let {
		category,
		language,
		emergencyNumber = null
	}: {
		category: SupportCategory;
		language: SupportLanguage;
		emergencyNumber?: string | null;
	} = $props();

	let copy = $derived(supportCardCopy(category, language, emergencyNumber));
</script>

<div
	role="note"
	aria-label={t.support.options}
	lang={language}
	class="mt-2 w-full rounded-2xl border border-calm-green/30 bg-calm-green/8 px-4 py-3 text-sm text-soft-white"
>
	<div class="flex items-start gap-2.5">
		<span class="mt-0.5 shrink-0 text-calm-green">
			<MoodIcon name="calm" size={18} />
		</span>
		<div class="flex min-w-0 flex-col gap-2">
			<p class="font-semibold text-soft-white">{copy.title}</p>
			<p class="text-pale-silver">{copy.lead}</p>
			<ul class="flex list-disc flex-col gap-1 pl-4 text-pale-silver">
				{#each copy.steps as step (step)}
					<li>{step}</li>
				{/each}
			</ul>
			{#if copy.links.length > 0}
				<!-- On a phone each has room for a finger. -->
				<ul class="flex flex-col text-pale-silver md:gap-1">
					{#each copy.links as link (link.label)}
						<li>
							{#if link.href.startsWith('tel:')}
								<!-- eslint-disable svelte/no-navigation-without-resolve -- a phone number -->
								<a
									class="inline-block py-2 font-semibold underline underline-offset-2 md:py-0"
									href={link.href}
								>
									{link.label}
								</a>
								<!-- eslint-enable svelte/no-navigation-without-resolve -->
							{:else if link.href.startsWith('/')}
								<a
									class="inline-block py-2 underline underline-offset-2 md:py-0"
									href={resolveRoute('/settings#safety')}
									onclick={() => {
										uiStore.supportOpen = false;
										// The welcome tour makes room, and goes on once that page is left.
										if (!settingsStore.onboardingCompleted)
											uiStore.tour = { ...uiStore.tour, awayOn: '/settings' };
									}}
								>
									{link.label}
								</a>
							{:else}
								<!-- eslint-disable svelte/no-navigation-without-resolve -- external helpline directory, opens in a new tab -->
								<a
									class="inline-block py-2 underline underline-offset-2 md:py-0"
									href={link.href}
									target="_blank"
									rel="noopener noreferrer"
								>
									{link.label}
								</a>
								<!-- eslint-enable svelte/no-navigation-without-resolve -->
							{/if}
						</li>
					{/each}
				</ul>
			{/if}
			{#if copy.about}
				<p class="text-xs text-slate-gray">{copy.about}</p>
			{/if}
			<p class="text-xs text-slate-gray">{copy.footer}</p>
		</div>
	</div>
</div>
