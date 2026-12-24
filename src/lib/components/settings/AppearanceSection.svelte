<script lang="ts">
	import { t } from '$lib/i18n';
	import LanguageSelect from '$lib/components/LanguageSelect.svelte';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import SettingsSection from './SettingsSection.svelte';

	let { open = $bindable(false) } = $props<{ open?: boolean }>();
</script>

<SettingsSection bind:open title={t.settings.appearance}>
	<label class="block text-xs text-slate-gray"
		>{t.settings.theme}
		<select
			value={settingsStore.theme}
			onchange={(event) =>
				settingsStore.setTheme(
					(event.currentTarget as HTMLSelectElement).value as 'dark' | 'light' | 'system'
				)}
			class="select-dark mt-1.5 w-full text-sm"
		>
			<option value="dark">{t.settings.themeDark}</option>
			<option value="light">{t.settings.themeLight}</option>
			<option value="system">{t.settings.themeSystem}</option>
		</select>
	</label>
	<label class="block text-xs text-slate-gray" for="interface-language">
		{t.settings.language}
		<LanguageSelect id="interface-language" />
	</label>
	<p class="text-xs text-slate-gray">{t.settings.languageNote}</p>
</SettingsSection>
