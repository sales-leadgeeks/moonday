<script lang="ts">
	import { settingsTexts } from '$lib/i18n/settings-page';
	import { resolveRoute } from '$app/paths';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import SettingsSection from './SettingsSection.svelte';

	let { open = $bindable(false) }: { open?: boolean } = $props();
</script>

<SettingsSection bind:open title={settingsTexts.settings.dataTitle}>
	<div>
		<a
			href={resolveRoute('/privacy')}
			class="inline-flex min-h-11 items-center rounded-xl border border-border-subtle px-4 text-xs font-semibold tracking-wide text-soft-white transition-all hover:border-violet-glow/50 md:min-h-9"
		>
			{settingsTexts.settings.openPrivacy}
		</a>
		<p class="mt-2 text-xs text-slate-gray">
			{settingsTexts.settings.openPrivacyNote}
		</p>
	</div>
	<div class="border-t border-border-subtle pt-3">
		<button
			type="button"
			onclick={() => settingsStore.setOnboardingCompleted(false)}
			class="min-h-11 cursor-pointer rounded-xl border border-border-subtle px-4 text-xs font-semibold tracking-wide text-soft-white transition-all hover:border-violet-glow/50 md:min-h-9"
		>
			{settingsTexts.settings.showTour}
		</button>
		<p class="mt-2 text-xs text-slate-gray">
			{settingsTexts.settings.showTourNote}
		</p>
	</div>
</SettingsSection>
