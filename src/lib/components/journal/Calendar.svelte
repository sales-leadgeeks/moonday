<script lang="ts">
	import { sectionTexts } from '$lib/i18n/sections-page';
	import { journalTexts } from '$lib/i18n/journal-page';
	import Trouble from '$lib/components/Trouble.svelte';
	import { replaceState } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { ChevronLeft, ChevronRight } from 'lucide-svelte';
	import { apiJson } from '$lib/api/client';
	import AvatarMoonStatic from '$lib/components/AvatarMoonStatic.svelte';
	import { emotionDisplay, isEmotionLabel } from '$lib/emotion/palette';
	import { formatDate } from '$lib/i18n';
	import { formatScore } from '$lib/journal/score';
	import { addDays, localTimeZone } from '$lib/time/day';
	import type { CalendarDay } from '$lib/types/journal';

	/** One month at a glance. Every day that has something leads to its page. */
	let { today }: { today: string } = $props();

	// svelte-ignore state_referenced_locally
	let month = $state(page.state.month ?? today.slice(0, 7));
	function show(other: string) {
		month = other;
		// Whoever opens a day comes back to its month.
		replaceState('', { ...page.state, month });
	}
	let days = $state.raw<ReadonlyMap<string, CalendarDay>>(new Map());
	let phase = $state<'loading' | 'ready' | 'failed'>('loading');

	const nextMonth = $derived(addDays(`${month}-01`, 31).slice(0, 7));
	const previousMonth = $derived(addDays(`${month}-01`, -1).slice(0, 7));
	const isCurrent = $derived(month === today.slice(0, 7));

	/** Weeks from Monday to Sunday; `null` stands for a day of another month. */
	const weeks = $derived.by(() => {
		const first = `${month}-01`;
		const lead = (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7;
		const count = Number(addDays(`${nextMonth}-01`, -1).slice(8));
		const cells = [
			...Array<null>(lead).fill(null),
			...Array.from({ length: count }, (_, index) => addDays(first, index))
		];
		while (cells.length % 7) cells.push(null);
		return Array.from({ length: cells.length / 7 }, (_, week) =>
			cells.slice(week * 7, week * 7 + 7)
		);
	});
	const weekdays = Array.from({ length: 7 }, (_, index) => {
		// 5 January 2026 was a Monday.
		const date = `${addDays('2026-01-05', index)}T00:00:00`;
		return {
			short: formatDate(date, { weekday: 'narrow' }),
			long: formatDate(date, { weekday: 'long' })
		};
	});

	$effect(() => void load(month));
	async function load(wanted: string) {
		phase = 'loading';
		try {
			const { days: found } = await apiJson<{ days: CalendarDay[] }>(
				`/api/journal/calendar?month=${wanted}&timeZone=${encodeURIComponent(localTimeZone())}`
			);
			if (month !== wanted) return;
			days = new Map(found.map((entry) => [entry.day, entry]));
			phase = 'ready';
		} catch {
			if (month === wanted) phase = 'failed';
		}
	}

	/** What a day holds, for those who do not see the moon and the dots. */
	function describe(day: string): string {
		const about = days.get(day);
		const date = formatDate(`${day}T00:00:00`, { weekday: 'long', month: 'long', day: 'numeric' });
		if (!about) return date;
		const parts = [
			about.feeling &&
				about.mood !== null &&
				`${isEmotionLabel(about.feeling) ? emotionDisplay(about.feeling) : about.feeling} (${formatScore(about.mood)})`,
			about.entries > 0 && sectionTexts.sections.journalEntries_count(about.entries),
			about.talked && journalTexts.journal.talked,
			about.reflected && journalTexts.journal.reflection.toLowerCase()
		];
		return [date, ...parts.filter(Boolean)].join(', ');
	}
</script>

<section
	aria-labelledby="calendar-heading"
	aria-busy={phase === 'loading'}
	class="rounded-3xl border border-slate-gray/10 bg-soft-dark-blue p-5 shadow-xl md:p-6"
>
	<div class="flex flex-wrap items-center justify-between gap-x-3">
		<h2 id="calendar-heading" class="text-sm font-bold text-soft-white" aria-live="polite">
			{formatDate(`${month}-01T00:00:00`, { month: 'long', year: 'numeric' })}
		</h2>
		<div class="flex">
			<button
				type="button"
				onclick={() => show(previousMonth)}
				aria-label={journalTexts.journal.previousMonth}
				class="icon-button inline-flex h-11 w-11 items-center justify-center text-slate-gray hover:text-soft-white"
			>
				<ChevronLeft size={18} aria-hidden="true" />
			</button>
			<button
				type="button"
				onclick={() => show(nextMonth)}
				disabled={isCurrent}
				aria-label={journalTexts.journal.nextMonth}
				class="icon-button inline-flex h-11 w-11 items-center justify-center text-slate-gray hover:text-soft-white disabled:cursor-default disabled:opacity-30"
			>
				<ChevronRight size={18} aria-hidden="true" />
			</button>
		</div>
	</div>

	<table class="mt-3 w-full table-fixed border-separate border-spacing-1">
		<thead>
			<tr>
				{#each weekdays as { short, long } (long)}
					<th scope="col" class="pb-1 text-xs font-semibold text-slate-gray">
						<span aria-hidden="true">{short}</span><span class="sr-only">{long}</span>
					</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each weeks as week, index (index)}
				<tr>
					{#each week as day, column (column)}
						<td class="p-0 text-center">
							{#if day}
								{@const about = days.get(day)}
								{@const isFuture = day > today}
								<svelte:element
									this={isFuture ? 'span' : 'a'}
									href={isFuture ? undefined : resolve(`/journal/day/${day}`)}
									aria-label={isFuture ? undefined : describe(day)}
									aria-current={day === today ? 'date' : undefined}
									class="mx-auto flex aspect-square w-full max-w-14 flex-col items-center justify-center rounded-xl text-xs tabular-nums transition-colors {isFuture
										? 'text-slate-gray'
										: 'font-semibold text-soft-white hover:bg-soft-white/5'} {day === today
										? 'ring-1 ring-cyan-glow'
										: ''}"
								>
									{#if about?.feeling}
										<span class="h-5 w-5 md:h-7 md:w-7" aria-hidden="true">
											<AvatarMoonStatic
												affect={{
													label: isEmotionLabel(about.feeling) ? about.feeling : 'neutral',
													confidence: 1
												}}
												class="h-full w-full"
											/>
										</span>
									{/if}
									<span class={about?.feeling ? 'text-[0.65rem] leading-tight' : ''}>
										{Number(day.slice(8))}
									</span>
									{#if about && (about.entries > 0 || about.talked || about.reflected)}
										<span class="mt-0.5 flex gap-0.5" aria-hidden="true">
											{#if about.entries > 0}
												<span class="h-1 w-1 rounded-full bg-violet-glow"></span>
											{/if}
											{#if about.talked}<span class="h-1 w-1 rounded-full bg-cyan-glow"></span>{/if}
											{#if about.reflected}
												<span class="h-1 w-1 rounded-full bg-moon-yellow"></span>
											{/if}
										</span>
									{/if}
								</svelte:element>
							{/if}
						</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>

	{#if phase === 'failed'}
		<Trouble text={journalTexts.journal.monthNotLoaded} onRetry={() => load(month)} class="mt-3" />
	{:else}
		<ul class="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-gray" aria-hidden="true">
			<li class="flex items-center gap-1.5">
				<span class="h-1.5 w-1.5 rounded-full bg-violet-glow"></span>{journalTexts.journal
					.legendWritten}
			</li>
			<li class="flex items-center gap-1.5">
				<span class="h-1.5 w-1.5 rounded-full bg-cyan-glow"></span>
				<span class="inline-block first-letter:uppercase">{journalTexts.journal.talked}</span>
			</li>
			<li class="flex items-center gap-1.5">
				<span class="h-1.5 w-1.5 rounded-full bg-moon-yellow"></span>{journalTexts.journal
					.reflection}
			</li>
		</ul>
	{/if}
</section>
