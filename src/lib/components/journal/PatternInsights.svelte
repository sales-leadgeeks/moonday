<script lang="ts">
	import { onMount } from 'svelte';
	import { ChevronRight } from 'lucide-svelte';
	import { apiJson, apiSend, describeError } from '$lib/api/client';
	import MemoryForm from '$lib/components/memories/MemoryForm.svelte';
	import { patternWords } from '$lib/journal/pattern-words';
	import { memoryStore } from '$lib/stores/memory.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';
	import { localTimeZone } from '$lib/time/day';
	import type { PatternInsight, PatternReport } from '$lib/types/insights';

	/**
	 * What may go together with a lighter or heavier mood. The user has the last word: they can put it in
	 * their own words and keep it, or say that it is not them, and then it does not come back.
	 */
	let report = $state<PatternReport | null>(null);
	let keeping = $state<string | null>(null);
	let dismissed = $state<{ id: string; insight: PatternInsight } | null>(null);

	const load = async () => {
		report = await apiJson<PatternReport>(
			`/api/insights?timeZone=${encodeURIComponent(localTimeZone())}`
		);
	};
	onMount(() => {
		// The journal is complete without this part.
		void load().catch(() => {});
	});

	const fail = (error: unknown) =>
		uiStore.setNotice(describeError(error, 'MOONDAY could not be reached.'), 'error');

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
		new Date(`${day}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
	const buttonClass =
		'min-h-11 cursor-pointer rounded-lg border border-slate-gray/15 px-3 text-sm text-pale-silver hover:border-cyan-glow/50 md:min-h-9';
</script>

{#if report}
	<section
		aria-labelledby="patterns-heading"
		class="rounded-3xl border border-slate-gray/10 bg-soft-dark-blue p-5 shadow-xl md:p-6"
	>
		<h2 id="patterns-heading" class="text-sm font-bold text-soft-white">What might go together</h2>
		<p class="mt-1 text-sm text-slate-gray">
			From your check-ins and the tone of what you wrote in the last three months. Worked out here,
			without an AI service. It can be wrong, and you know better.
		</p>

		{#if dismissed}
			<p role="status" class="mt-3 flex flex-wrap items-center gap-2 text-sm text-pale-silver">
				Okay, that is not you. It will not come back.
				<button
					type="button"
					onclick={takeBack}
					class="min-h-11 cursor-pointer px-1 underline underline-offset-4 hover:text-soft-white md:min-h-8"
					>Undo</button
				>
			</p>
		{/if}

		{#if report.insights.length > 0}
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
								Which days?
							</summary>
							<p class="tabular-nums">
								{insight.evidence.map(formatDay).join(', ')}. Average mood {insight.average} on those
								days,
								{insight.otherwise} otherwise, from −5 to 5.
							</p>
						</details>
						{#if keeping === insight.key}
							<div class="mt-3 border-t border-slate-gray/10 pt-3">
								<p class="mb-3 text-sm text-pale-silver">Put it the way it is for you.</p>
								<MemoryForm
									initial={{ ...words.memory, type: 'emotional_pattern', importance: 5 }}
									saveLabel="Remember this"
									onCancel={() => (keeping = null)}
									onSave={async (fields) => {
										const saved = await memoryStore.addMemory({ ...fields, confidence: 1 });
										if (saved) {
											keeping = null;
											uiStore.setNotice('Saved to your memories.');
										}
										return saved;
									}}
								/>
							</div>
						{:else}
							<div class="mt-2 flex flex-wrap gap-2">
								<button
									type="button"
									onclick={() => (keeping = insight.key)}
									aria-label="Keep in my words: {words.claim}"
									class={buttonClass}>Keep in my words</button
								>
								<button
									type="button"
									onclick={() => dismiss(insight)}
									aria-label="That is not me: {words.claim}"
									class="{buttonClass} border-transparent text-slate-gray">That is not me</button
								>
							</div>
						{/if}
					</li>
				{/each}
			</ul>
		{:else if report.daysSeen < report.daysNeeded}
			<p class="mt-3 text-sm text-slate-gray">
				There is not enough to go on yet. It takes about {report.daysNeeded} days with a check-in or a
				conversation, whenever they come.
			</p>
		{:else}
			<p class="mt-3 text-sm text-slate-gray">Nothing stands out clearly right now.</p>
		{/if}
	</section>
{/if}
