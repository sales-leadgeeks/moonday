<script lang="ts">
	import { settingsTexts } from '$lib/i18n/settings-page';
	import { formatList } from '$lib/i18n';
	import type { ProviderName } from '$lib/config/provider-defaults';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';

	const STRENGTHS: Record<ProviderName, string> = {
		deepseek: settingsTexts.services.strengthDeepseek,
		claude: settingsTexts.services.strengthClaude,
		groq: settingsTexts.services.strengthGroq,
		kiwi: settingsTexts.services.strengthKiwi,
		ollama: settingsTexts.services.strengthOllama
	};

	/** In the settings it is about whatever comes next, otherwise about the open conversation, which may belong to the local model. */
	let { isForAll = false }: { isForAll?: boolean } = $props();
	const answering = $derived(isForAll ? settingsStore.usually : settingsStore.answering);
	const { providers, localOnly } = $derived(settingsStore.offer);
	const helpers = $derived(settingsStore.helpersOf(answering?.name).map(({ label }) => label));

	function select(name: ProviderName, label: string) {
		if (answering?.name !== name)
			uiStore.setNotice(settingsTexts.services.answersFromNowOn(label), 'info');
		settingsStore.setProvider(name, !isForAll);
	}
</script>

<div class="space-y-3">
	<p class="text-xs font-semibold tracking-wider text-slate-gray uppercase select-none">
		{settingsTexts.services.whoAnswers}
	</p>
	{#if localOnly}
		<p class="rounded-2xl border border-cyan-glow/25 bg-cyan-glow/5 p-3 text-xs text-pale-silver">
			{settingsTexts.services.localModelBefore}
			<span class="break-all text-cyan-ink">{answering?.model}</span>{settingsTexts.services
				.localModelAfter}
		</p>
	{:else if providers.length === 0}
		<p class="rounded-2xl border border-slate-gray/15 p-3 text-xs text-pale-silver">
			{settingsTexts.services.noServiceBefore}
			<code>.env</code>
			{settingsTexts.services.noServiceAfter}
		</p>
	{:else}
		{#if isForAll ? settingsStore.isLocalChoiceGone : settingsStore.isLocalModelGone}
			<p
				role="status"
				class="rounded-2xl border border-moon-yellow/30 p-3 text-xs text-pale-silver"
			>
				{settingsTexts.services.localModelGone}
			</p>
		{/if}
		<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
			{#each providers as { name, label, model } (name)}
				{@const isAnswering = answering?.name === name}
				<button
					type="button"
					onclick={() => select(name, label)}
					aria-pressed={isAnswering}
					class="flex w-full min-w-0 cursor-pointer flex-col items-center justify-center rounded-2xl border bg-soft-dark-blue/60 p-3 text-center transition-colors select-none hover:bg-soft-dark-blue {isAnswering
						? 'border-cyan-glow ring-1 ring-cyan-glow'
						: 'border-slate-gray/10'}"
				>
					<span class="text-xs font-bold text-soft-white">{label}</span>
					<span class="mt-1 text-xs text-slate-gray">{STRENGTHS[name]}</span>
					{#if isAnswering}
						<span
							class="mt-2 max-w-full truncate rounded border border-cyan-glow/20 bg-cyan-glow/10 px-1.5 py-0.5 text-xs text-soft-white"
							title={model}
						>
							{model}
						</span>
					{/if}
				</button>
			{/each}
		</div>
		{#if providers.length > 1}
			{#if helpers.length}
				<p class="text-xs text-slate-gray">
					{settingsTexts.services.readsAlong(formatList(helpers, 'and'))}
				</p>
			{/if}
			<p class="text-xs text-slate-gray">{settingsTexts.services.readsTheConversation}</p>
		{/if}
	{/if}
</div>
