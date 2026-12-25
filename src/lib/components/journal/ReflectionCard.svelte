<script lang="ts">
	import { journalTexts } from '$lib/i18n/journal-page';
	import { Lightbulb } from 'lucide-svelte';
	import type { Snippet } from 'svelte';
	import type { DailyReflection } from '$lib/types/journal';

	/** What MOONDAY wrote about one day. */
	let { reflection, header }: { reflection: DailyReflection; header?: Snippet } = $props();
</script>

<article class="space-y-3 rounded-3xl border border-slate-gray/10 bg-soft-dark-blue/70 p-5 md:p-6">
	{@render header?.()}
	<h3 class="text-base font-bold text-soft-white">{reflection.moodSummary}</h3>
	<div class="flex gap-3 rounded-2xl border border-violet-glow/25 bg-violet-glow/10 p-4 text-sm">
		<Lightbulb size={18} class="mt-0.5 shrink-0 text-moon-yellow" aria-hidden="true" />
		<div>
			<h4 class="mb-1 text-xs font-bold tracking-wider text-moon-yellow uppercase">
				{journalTexts.journal.suggestedFocus}
			</h4>
			<p class="leading-relaxed text-soft-white">{reflection.suggestedFocus}</p>
		</div>
	</div>
	<div class="grid grid-cols-1 gap-4 border-t border-slate-gray/10 pt-2 text-sm md:grid-cols-2">
		<div class="space-y-1">
			<h4 class="text-xs font-bold tracking-wider text-slate-gray uppercase">
				{journalTexts.journal.emotionalSummary}
			</h4>
			<p class="leading-relaxed text-pale-silver">{reflection.emotionalSummary}</p>
		</div>
		<div class="space-y-1">
			<h4 class="text-xs font-bold tracking-wider text-slate-gray uppercase">
				{journalTexts.journal.highlights}
			</h4>
			<p class="leading-relaxed text-pale-silver">{reflection.importantEvents}</p>
		</div>
	</div>
</article>
