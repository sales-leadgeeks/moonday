<script lang="ts">
	import { settingsStore } from '$lib/stores/settings.svelte';
	import EncryptedBackup from './EncryptedBackup.svelte';
	import RestoreBackup from './RestoreBackup.svelte';
	import SettingsSection from './SettingsSection.svelte';

	let { open = $bindable(false), onrestored } = $props<{
		open?: boolean;
		/** Everything on the server may be different now. */
		onrestored: () => Promise<void>;
	}>();
</script>

<SettingsSection bind:open title="Your data">
	<div class="space-y-3">
		<h3 class="text-xs font-bold text-soft-white">Take it with you</h3>
		<p class="text-xs text-slate-gray">
			Your conversations, memories, check-ins, reflections, profile and check-in preferences. The
			JSON file can be restored here later; the Markdown file is for reading. Both are readable by
			anyone who has the file, so keep them private.
		</p>
		<div class="flex flex-wrap gap-3">
			<!-- eslint-disable svelte/no-navigation-without-resolve -->
			<a
				href="/api/export?format=json"
				download
				class="inline-flex min-h-11 items-center rounded-xl border border-border-subtle px-4 text-xs font-semibold tracking-wide text-soft-white transition-all hover:border-violet-glow/50 md:min-h-9"
				>Download JSON</a
			>
			<a
				href="/api/export?format=markdown"
				download
				class="inline-flex min-h-11 items-center rounded-xl border border-border-subtle px-4 text-xs font-semibold tracking-wide text-soft-white transition-all hover:border-violet-glow/50 md:min-h-9"
				>Download Markdown</a
			>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		</div>
		<EncryptedBackup />
	</div>

	<div class="space-y-3 border-t border-border-subtle pt-4">
		<h3 class="text-xs font-bold text-soft-white">Bring it back</h3>
		<p class="text-xs text-slate-gray">
			Restore a JSON or encrypted backup made by this or another MOONDAY.
		</p>
		<RestoreBackup {onrestored} />
	</div>

	<div class="border-t border-border-subtle pt-4">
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
