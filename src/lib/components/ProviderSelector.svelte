<script lang="ts">
	import type { ProviderName } from '$lib/config/provider-defaults';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';

	const STRENGTHS: Record<ProviderName, string> = {
		deepseek: 'Fast and reflective',
		claude: 'Deep reasoning',
		groq: 'Answers quickest',
		kiwi: 'Text, photos and videos',
		ollama: 'On your own machine'
	};

	const { providers, localOnly } = $derived(settingsStore.offer);
	const answering = $derived(settingsStore.answering);

	function select(name: ProviderName, label: string) {
		if (answering?.name !== name) uiStore.setNotice(`${label} answers from now on.`, 'info');
		settingsStore.setProvider(name);
	}
</script>

<div class="space-y-3">
	<p class="text-xs font-semibold text-slate-gray uppercase tracking-wider select-none">
		Who answers
	</p>
	{#if localOnly}
		<p class="rounded-2xl border border-cyan-glow/25 bg-cyan-glow/5 p-3 text-xs text-pale-silver">
			MOONDAY stays on this machine and your own network. Your model is
			<span class="break-all text-cyan-glow">{answering?.model}</span>, and nothing is sent to an
			online service.
		</p>
	{:else if providers.length === 0}
		<p class="rounded-2xl border border-slate-gray/15 p-3 text-xs text-pale-silver">
			No AI service is set up yet, so MOONDAY cannot answer. Add a key, or a local model, to the
			<code>.env</code> file and start it again.
		</p>
	{:else}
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
							class="mt-2 max-w-full truncate rounded border border-cyan-glow/20 bg-cyan-glow/10 px-1.5 py-0.5 text-xs text-cyan-glow"
							title={model}
						>
							{model}
						</span>
					{/if}
				</button>
			{/each}
		</div>
	{/if}
</div>
