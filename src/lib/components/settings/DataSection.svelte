<script lang="ts">
	import { resolveRoute } from '$app/paths';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import SettingsSection from './SettingsSection.svelte';

	let { open = $bindable(false) } = $props<{ open?: boolean }>();
</script>

<SettingsSection bind:open title="Your data">
	<div>
		<a
			href={resolveRoute('/privacy')}
			class="inline-flex min-h-11 items-center rounded-xl border border-border-subtle px-4 text-xs font-semibold tracking-wide text-soft-white transition-all hover:border-violet-glow/50 md:min-h-9"
			>Open privacy and your data</a
		>
		<p class="mt-2 text-xs text-slate-gray">
			See what MOONDAY keeps and who else sees it. Export, back up, restore or delete it there.
		</p>
	</div>
	<div class="border-t border-border-subtle pt-3">
		<button
			type="button"
			onclick={() => settingsStore.setOnboardingCompleted(false)}
			class="min-h-11 cursor-pointer rounded-xl border border-border-subtle px-4 text-xs font-semibold tracking-wide text-soft-white transition-all hover:border-violet-glow/50 md:min-h-9"
			>Show the welcome tour again</button
		>
		<p class="mt-2 text-xs text-slate-gray">
			A short look at what MOONDAY is, how memory suggestions work, and a few optional settings.
		</p>
	</div>
</SettingsSection>
