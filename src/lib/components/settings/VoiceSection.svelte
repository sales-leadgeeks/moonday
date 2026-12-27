<script lang="ts">
	import { settingsTexts } from '$lib/i18n/settings-page';
	import { formatNumber, t } from '$lib/i18n';
	import { TriangleAlert } from 'lucide-svelte';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import { dictation } from '$lib/voice/dictation.svelte';
	import { speech } from '$lib/voice/speech.svelte';
	import SettingsSection from './SettingsSection.svelte';

	let { open = $bindable(false) }: { open?: boolean } = $props();

	const SAMPLE = 'sample';
	const isSampling = $derived(speech.isBusy && speech.subject === SAMPLE);
	// Nobody reads on when the page is gone.
	$effect(() => () => speech.stop());
</script>

<SettingsSection bind:open title={settingsTexts.settings.voiceTitle} surface="tinted">
	<p class="text-xs text-slate-gray">
		{settingsTexts.settings.voiceIntro}
	</p>

	<!-- Voice API Support Banner -->
	{#if !dictation.isSupported}
		<div
			class="flex items-start gap-2.5 rounded-xl border border-soft-red/20 bg-soft-red/10 p-3.5 text-xs leading-normal text-soft-white"
		>
			<TriangleAlert size={16} class="shrink-0" aria-hidden="true" />
			<span>{settingsTexts.settings.voiceUnsupported}</span>
		</div>
	{/if}

	<div class="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
		<!-- Voice Input Toggle -->
		<div
			class="flex items-center justify-between rounded-2xl border border-slate-gray/5 bg-deep-navy/40 p-4"
		>
			<div class="flex flex-col">
				<span class="text-xs font-semibold text-pale-silver">
					{settingsTexts.settings.dictation}
				</span>
				<span class="mt-0.5 text-xs text-slate-gray">{settingsTexts.settings.dictationNote}</span>
			</div>
			<button
				onclick={() => settingsStore.toggleVoiceInput()}
				aria-label={settingsTexts.settings.toggleDictation}
				aria-pressed={settingsStore.voiceInputEnabled}
				class="relative h-5 w-9 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors duration-300 after:absolute after:-inset-3 {settingsStore.voiceInputEnabled
					? 'bg-cyan-glow'
					: 'bg-slate-gray/30'}"
				disabled={!dictation.isSupported}
			>
				<div
					class="h-4 w-4 rounded-full border border-cyan-glow/35 bg-deep-navy transition-transform duration-300"
					class:translate-x-4={settingsStore.voiceInputEnabled}
				></div>
			</button>
		</div>

		<!-- Voice Output Toggle -->
		<div
			class="flex items-center justify-between rounded-2xl border border-slate-gray/5 bg-deep-navy/40 p-4"
		>
			<div class="flex flex-col">
				<span class="text-xs font-semibold text-pale-silver">
					{settingsTexts.settings.readAloud}
				</span>
				<span class="mt-0.5 text-xs text-slate-gray">{settingsTexts.settings.readAloudNote}</span>
			</div>
			<button
				onclick={() => settingsStore.toggleVoiceOutput()}
				aria-label={settingsTexts.settings.toggleReadAloud}
				aria-pressed={settingsStore.voiceOutputEnabled}
				class="relative h-5 w-9 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors duration-300 after:absolute after:-inset-3 {settingsStore.voiceOutputEnabled
					? 'bg-violet-glow'
					: 'bg-slate-gray/30'}"
			>
				<div
					class="h-4 w-4 rounded-full border border-cyan-glow/35 bg-deep-navy transition-transform duration-300"
					class:translate-x-4={settingsStore.voiceOutputEnabled}
				></div>
			</button>
		</div>
	</div>

	{#if speech.isSupported}
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<label class="flex flex-col gap-1.5 text-xs text-slate-gray">
				<span class="font-semibold text-pale-silver">{settingsTexts.settings.browserVoice}</span>
				<select
					value={settingsStore.voiceName}
					onchange={(event) =>
						settingsStore.setVoiceName((event.currentTarget as HTMLSelectElement).value)}
					class="select-dark w-full text-sm"
				>
					<option value="">{settingsTexts.settings.matchingVoice}</option>
					{#each speech.voices.filter((voice) => voice.localService || !settingsStore.staysHere) as voice (voice.name)}
						<option value={voice.name}>
							{voice.name} ({voice.lang}{voice.localService
								? ''
								: `, ${settingsTexts.settings.onlineVoice}`})
						</option>
					{/each}
				</select>
			</label>
			<label class="flex flex-col gap-1.5 text-xs text-slate-gray">
				<span class="font-semibold text-pale-silver">
					{settingsTexts.settings.pace(
						formatNumber(settingsStore.voiceRate, { maximumFractionDigits: 2 })
					)}
				</span>
				<input
					type="range"
					min="0.7"
					max="1.3"
					step="0.1"
					value={settingsStore.voiceRate}
					oninput={(event) =>
						settingsStore.setVoiceRate(Number((event.currentTarget as HTMLInputElement).value))}
					class="range-dark"
				/>
			</label>
		</div>
	{/if}
	<div class="flex flex-wrap items-center gap-3">
		<button
			type="button"
			onclick={() =>
				isSampling ? speech.stop() : speech.speak(t.voice.sampleText, { subject: SAMPLE })}
			class="min-h-11 cursor-pointer rounded-xl border border-border-subtle px-4 text-sm font-semibold text-pale-silver hover:border-violet-glow/50 hover:text-soft-white"
		>
			{isSampling ? t.voice.stopSpeaking : t.voice.sample}
		</button>
		<p role="status" class="min-w-0 flex-1 text-xs text-slate-gray">
			{speech.errorMessage ??
				(speech.reader?.kind === 'moonday'
					? t.voice.readByMoonday
					: speech.reader
						? t.voice.readByBrowser(speech.reader.name)
						: '')}
		</p>
	</div>
</SettingsSection>
