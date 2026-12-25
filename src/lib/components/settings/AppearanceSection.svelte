<script lang="ts">
	import { settingsTexts } from '$lib/i18n/settings-page';
	import { t } from '$lib/i18n';
	import LanguageSelect from '$lib/components/LanguageSelect.svelte';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import SettingsSection from './SettingsSection.svelte';

	let { open = $bindable(false) }: { open?: boolean } = $props();
</script>

<SettingsSection bind:open title={t.common.appearance}>
	<label class="block text-xs text-slate-gray">
		{settingsTexts.settings.theme}
		<select
			value={settingsStore.theme}
			onchange={(event) =>
				settingsStore.setTheme(
					(event.currentTarget as HTMLSelectElement).value as 'dark' | 'light' | 'system'
				)}
			class="select-dark mt-1.5 w-full text-sm"
		>
			<option value="dark">{settingsTexts.settings.themeDark}</option>
			<option value="light">{settingsTexts.settings.themeLight}</option>
			<option value="system">{settingsTexts.settings.themeSystem}</option>
		</select>
	</label>
	<label class="block text-xs text-slate-gray" for="interface-language">
		{t.common.language}
		<LanguageSelect id="interface-language" />
	</label>
	<p class="text-xs text-slate-gray">{settingsTexts.settings.languageNote}</p>
</SettingsSection>
