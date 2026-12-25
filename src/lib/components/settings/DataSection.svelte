<script lang="ts">
	import { t } from '$lib/i18n';
	import { resolveRoute } from '$app/paths';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import SettingsSection from './SettingsSection.svelte';

	let { open = $bindable(false) }: { open?: boolean } = $props();
</script>

<SettingsSection bind:open title={t.settings.dataTitle}>
	<div>
		<a
			href={resolveRoute('/privacy')}
			class="inline-flex min-h-11 items-center rounded-xl border border-border-subtle px-4 text-xs font-semibold tracking-wide text-soft-white transition-all hover:border-violet-glow/50 md:min-h-9"
		>
			{t.settings.openPrivacy}
		</a>
		<p class="mt-2 text-xs text-slate-gray">
			{t.settings.openPrivacyNote}
		</p>
	</div>
	<div class="border-t border-border-subtle pt-3">
		<button
			type="button"
			onclick={() => settingsStore.setOnboardingCompleted(false)}
			class="min-h-11 cursor-pointer rounded-xl border border-border-subtle px-4 text-xs font-semibold tracking-wide text-soft-white transition-all hover:border-violet-glow/50 md:min-h-9"
		>
			{t.settings.showTour}
		</button>
		<p class="mt-2 text-xs text-slate-gray">
			{t.settings.showTourNote}
		</p>
	</div>
</SettingsSection>
