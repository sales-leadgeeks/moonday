<script lang="ts">
	import { journalTexts } from '$lib/i18n/journal-page';
	import { formatDate, t } from '$lib/i18n';
	import { onMount } from 'svelte';
	import { ChevronRight } from 'lucide-svelte';
	import { apiJson, apiSend, describeError } from '$lib/api/client';
	import Trouble from '$lib/components/Trouble.svelte';
	import { memoryStore } from '$lib/stores/memory.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';
	import { localTimeZone } from '$lib/time/day';
	import type { PatternInsight, PatternReport } from '$lib/types/insights';

	/**
	 * What may go together with a lighter or heavier mood. The user has the last word: they can put it in
	 * their own words and keep it, or say that it is not them, and then it does not come back.
	 */
	let report = $state<PatternReport | null>(null);
	/** How each kind of pattern is put. Most weeks there is none, and then nobody needs the words. */
	let patternWords = $state.raw<typeof import('$lib/journal/pattern-words').patternWords | null>(
		null
	);
	let keeping = $state<string | null>(null);
	let dismissed = $state<{ id: string; insight: PatternInsight } | null>(null);

	const load = async () => {
		const found = await apiJson<PatternReport>(
			`/api/insights?timeZone=${encodeURIComponent(localTimeZone())}`
		);
		if (found.insights.length > 0) {
			({ patternWords } = await import('$lib/journal/pattern-words'));
		}
		report = found;
	};
	onMount(() => {
		// The journal is complete without this part.
		void load().catch(() => {});
	});

	const fail = (error: unknown) =>
		uiStore.setNotice(describeError(error, t.privacy.unreachable), 'error');

	async function dismiss(insight: PatternInsight) {
		try {
			const { id } = await apiJson<{ id: string }>('/api/insights', {
				method: 'POST',
				body: { pattern: insight.key }
			});
			dismissed = { id, insight };
			await load();
		} catch (error) {
			fail(error);
		}
	}

	async function takeBack() {
		if (!dismissed) return;
		try {
			await apiSend('/api/insights', { method: 'DELETE', body: { id: dismissed.id } });
			dismissed = null;
			await load();
		} catch (error) {
			fail(error);
		}
	}

	const formatDay = (day: string) =>
		formatDate(`${day}T00:00:00`, { month: 'short', day: 'numeric' });
	const buttonClass =
		'min-h-11 cursor-pointer rounded-lg border border-slate-gray/15 px-3 text-sm text-pale-silver hover:border-cyan-glow/50 md:min-h-9';
</script>

{#if report}
	<section
		aria-labelledby="patterns-heading"
		class="rounded-3xl border border-slate-gray/10 bg-soft-dark-blue p-5 shadow-xl md:p-6"
	>
		<h2 id="patterns-heading" class="text-sm font-bold text-soft-white">
			{journalTexts.patterns.title}
		</h2>
		<p class="mt-1 text-sm text-slate-gray">
			{journalTexts.patterns.intro}
		</p>

		{#if dismissed}
			<p role="status" class="mt-3 flex flex-wrap items-center gap-2 text-sm text-pale-silver">
				{journalTexts.patterns.dismissed}
				<button
					type="button"
					onclick={takeBack}
					class="min-h-11 cursor-pointer px-1 underline underline-offset-4 hover:text-soft-white md:min-h-8"
				>
					{t.common.undo}
				</button>
			</p>
		{/if}

		{#if report.insights.length > 0 && patternWords}
			<ul class="mt-4 space-y-3">
				{#each report.insights as insight (insight.key)}
					{@const words = patternWords(insight)}
					<li class="rounded-2xl border border-slate-gray/10 bg-deep-navy/45 p-4">
						<p class="font-semibold text-pale-silver">{words.claim}</p>
						<p class="mt-1 text-sm text-slate-gray">{words.basis}</p>
						<details class="group mt-1 text-sm text-slate-gray">
							<summary
								class="flex min-h-11 cursor-pointer list-none items-center gap-1 hover:text-pale-silver md:min-h-8"
							>
								<ChevronRight
									size={14}
									aria-hidden="true"
									class="transition-transform group-open:rotate-90"
								/>
								{journalTexts.patterns.whichDays}
							</summary>
							<p class="tabular-nums">
								{journalTexts.patterns.evidence(
									insight.evidence.map(formatDay).join(', '),
									insight.average,
									insight.otherwise
								)}
							</p>
						</details>
						{#if keeping === insight.key}
							<div class="mt-3 border-t border-slate-gray/10 pt-3">
								<p class="mb-3 text-sm text-pale-silver">{journalTexts.patterns.yourWords}</p>
								{#await import('$lib/components/memories/MemoryForm.svelte') then { default: MemoryForm }}
									<MemoryForm
										initial={{ ...words.memory, type: 'emotional_pattern', importance: 5 }}
										saveLabel={journalTexts.patterns.rememberThis}
										onCancel={() => (keeping = null)}
										onSave={async (fields) => {
											const saved = await memoryStore.addMemory({ ...fields, confidence: 1 });
											if (saved) {
												keeping = null;
												uiStore.setNotice(t.notices.savedToMemories);
											}
											return saved;
										}}
									/>
								{:catch}
									<Trouble text={t.errors.noServer} onRetry={() => location.reload()} />
								{/await}
							</div>
						{:else}
							<div class="mt-2 flex flex-wrap gap-2">
								<button
									type="button"
									onclick={() => (keeping = insight.key)}
									aria-label={journalTexts.patterns.keepNamed(words.claim)}
									class={buttonClass}
								>
									{journalTexts.patterns.keep}
								</button>
								<button
									type="button"
									onclick={() => dismiss(insight)}
									aria-label={journalTexts.patterns.notMeNamed(words.claim)}
									class="{buttonClass} border-transparent text-slate-gray"
								>
									{journalTexts.patterns.notMe}
								</button>
							</div>
						{/if}
					</li>
				{/each}
			</ul>
		{:else if report.daysSeen < report.daysNeeded}
			<p class="mt-3 text-sm text-slate-gray">
				{journalTexts.patterns.notEnough(report.daysNeeded)}
			</p>
		{:else}
			<p class="mt-3 text-sm text-slate-gray">{journalTexts.patterns.nothingClear}</p>
		{/if}
	</section>
{/if}
