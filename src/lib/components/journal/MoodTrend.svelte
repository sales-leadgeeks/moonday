<script lang="ts">
	import { journalTexts } from '$lib/i18n/journal-page';
	import Trouble from '$lib/components/Trouble.svelte';
	import { onMount } from 'svelte';
	import AvatarMoonStatic from '$lib/components/AvatarMoonStatic.svelte';
	import { apiJson } from '$lib/api/client';
	import { emotionDisplay, emotionHex, isEmotionLabel } from '$lib/emotion/palette';
	import { t } from '$lib/i18n';
	import { formatScore } from '$lib/journal/score';
	import { buildTrendSeries, type TrendRange } from '$lib/journal/trends';

	/** How the mood moved over a day, a week or a month. */
	const POSITIVE_HEX = emotionHex('happy');
	const NEUTRAL_HEX = emotionHex('neutral');
	const NEGATIVE_HEX = emotionHex('sad');

	interface TrendData {
		date: string;
		moodScore: number;
		label?: string;
		moodLabel?: string;
		createdAt?: string;
	}

	let trendsData = $state<TrendData[]>([]);
	let trendRange = $state<TrendRange>('week');
	let phase = $state<'loading' | 'ready' | 'failed'>('loading');

	onMount(load);
	async function load() {
		phase = 'loading';
		try {
			trendsData = await apiJson<TrendData[]>('/api/journal/trends');
			phase = 'ready';
		} catch {
			phase = 'failed';
		}
	}

	const trendRanges: Array<{ value: TrendRange; label: string }> = [
		{ value: 'day', label: journalTexts.journal.day },
		{ value: 'week', label: journalTexts.journal.week },
		{ value: 'month', label: journalTexts.journal.month }
	];

	let trendSeries = $derived.by(() => buildTrendSeries(trendsData, trendRange));
	let trendDescription = $derived.by(() => {
		if (trendRange === 'day') {
			return journalTexts.journal.todaysCheckIns(trendSeries.length);
		}
		if (trendRange === 'week') {
			return journalTexts.journal.loggedDays(trendSeries.length);
		}
		return journalTexts.journal.loggedWeeks(trendSeries.length);
	});

	// Drawn in the size it is shown in, so that its words stay readable on a phone.
	let room = $state(516);
	const width = $derived(Math.max(240, room - 16));
	const height = 170;
	const padding = 25;
	/** Room for one date. When there are more points than that, some go without. */
	const LABEL_WIDTH = 46;
	const labelEvery = $derived(
		Math.max(1, Math.ceil((trendSeries.length * LABEL_WIDTH) / (width - padding * 2)))
	);

	// Scale points helper
	let chartPoints = $derived.by(() => {
		if (trendSeries.length === 0) return [];

		const xStep = (width - padding * 2) / Math.max(1, trendSeries.length - 1);

		return trendSeries.map((point, index) => {
			const x = trendSeries.length === 1 ? width / 2 : padding + index * xStep;
			// Map moodScore (-5 to 5) to Y height: -5 is bottom (height - padding), 5 is top (padding)
			const normalizedScore = (point.score + 5) / 10; // 0 to 1
			const y = height - padding - normalizedScore * (height - padding * 2);

			return {
				x,
				y,
				timestamp: point.timestamp,
				score: point.score,
				label: point.moodLabel,
				axisLabel: point.label,
				count: point.count
			};
		});
	});

	// One still moon per logged bucket (max 31), tinted by the bucket's dominant feeling.
	let moonPoints = $derived(
		chartPoints
			.filter((pt) => pt.count > 0)
			.slice(-31)
			.map((pt) => {
				const label = isEmotionLabel(pt.label) ? pt.label : 'neutral';
				return { ...pt, emotion: label, display: emotionDisplay(label), hex: emotionHex(label) };
			})
	);

	// SVG Path command generator
	let linePath = $derived.by(() => {
		if (chartPoints.length < 2) return '';
		return chartPoints.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ');
	});

	/** In the middle below its point, unless it would stand out over the edge there. */
	const LETTER = 6;
	function labelPlace(x: number, label: string) {
		const half = (label.length * LETTER) / 2;
		if (x + half > width) return { x: width - 2, 'text-anchor': 'end' as const };
		if (x - half < 0) return { x: 2, 'text-anchor': 'start' as const };
		return { x, 'text-anchor': 'middle' as const };
	}
</script>

<div
	class="space-y-4 rounded-3xl border border-slate-gray/10 bg-soft-dark-blue p-5 shadow-xl md:p-6"
>
	<div class="flex flex-wrap items-start justify-between gap-3">
		<div>
			<h2 class="text-sm font-bold text-soft-white">{journalTexts.journal.moodTrend}</h2>
			<p class="text-xs text-slate-gray">{journalTexts.journal.trendScale(trendDescription)}</p>
		</div>

		<div
			class="flex flex-wrap rounded-xl border border-cyan-glow/10 bg-deep-navy/55 p-1"
			aria-label={journalTexts.journal.trendRange}
		>
			{#each trendRanges as range (range.value)}
				<button
					type="button"
					onclick={() => (trendRange = range.value)}
					aria-pressed={trendRange === range.value}
					class="min-h-11 rounded-lg px-3 text-sm font-semibold transition-colors md:min-h-8 {trendRange ===
					range.value
						? 'bg-cyan-glow/15 text-cyan-ink'
						: 'text-slate-gray hover:text-pale-silver'}"
				>
					{range.label}
				</button>
			{/each}
		</div>
	</div>

	<div class="flex justify-end gap-4 text-xs text-slate-gray">
		<div class="flex items-center gap-1.5">
			<span class="h-2 w-2 rounded-full" style:background-color={POSITIVE_HEX}></span>
			<span>{journalTexts.journal.lighter}</span>
		</div>
		<div class="flex items-center gap-1.5">
			<span class="h-2 w-2 rounded-full" style:background-color={NEGATIVE_HEX}></span>
			<span>{journalTexts.journal.heavier}</span>
		</div>
	</div>

	<!-- SVG Line Graph -->
	<div
		bind:clientWidth={room}
		class="relative w-full overflow-hidden rounded-2xl border border-slate-gray/5 bg-deep-navy/30 p-2"
	>
		{#if chartPoints.length > 0}
			<svg viewBox="0 0 {width} {height}" class="h-auto w-full">
				<!-- Helper Grid Lines -->
				<line
					x1={padding}
					y1={height / 2}
					x2={width - padding}
					y2={height / 2}
					style="stroke: var(--color-border-subtle, var(--color-slate-gray))"
					stroke-width="1"
					stroke-dasharray="3,3"
				/>
				<line
					x1={padding}
					y1={padding}
					x2={width - padding}
					y2={padding}
					style="stroke: var(--color-border-subtle, var(--color-slate-gray))"
					stroke-width="1"
				/>
				<line
					x1={padding}
					y1={height - padding}
					x2={width - padding}
					y2={height - padding}
					style="stroke: var(--color-border-subtle, var(--color-slate-gray))"
					stroke-width="1"
				/>

				<!-- Glow effect definition -->
				<defs>
					<filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
						<feGaussianBlur stdDeviation="4" result="blur" />
						<feComposite in="SourceGraphic" in2="blur" operator="over" />
					</filter>
				</defs>

				<!-- Connection Path Line -->
				{#if linePath}
					<path
						d={linePath}
						fill="none"
						stroke="url(#lineGradient)"
						stroke-width="3"
						stroke-linecap="round"
						stroke-linejoin="round"
						filter="url(#glow)"
					/>

					<!-- From the top of the scale to its end, so that a colour means a mood and not a day. -->
					<linearGradient
						id="lineGradient"
						gradientUnits="userSpaceOnUse"
						x1="0"
						y1={padding}
						x2="0"
						y2={height - padding}
					>
						<stop offset="0%" stop-color={POSITIVE_HEX} />
						<stop offset="50%" stop-color={NEUTRAL_HEX} />
						<stop offset="100%" stop-color={NEGATIVE_HEX} />
					</linearGradient>
				{/if}

				<!-- Point Markers & Text Labels -->
				{#each chartPoints as pt, index (pt.timestamp)}
					<g class="group/point">
						<title>
							{journalTexts.journal.trendPoint(pt.axisLabel, formatScore(pt.score), pt.count)}
						</title>
						<!-- Hover expanding circle -->
						<circle
							cx={pt.x}
							cy={pt.y}
							r="8"
							style="fill: var(--color-cyan-glow)"
							fill-opacity="0.2"
							class="origin-center scale-0 transition-transform duration-200 group-hover/point:scale-100"
						/>
						<!-- Inner marker -->
						<circle
							cx={pt.x}
							cy={pt.y}
							r="4"
							fill={pt.score >= 0 ? POSITIVE_HEX : NEGATIVE_HEX}
							style="stroke: var(--color-deep-navy)"
							stroke-width="1.5"
						/>

						<!-- Value/Emoji Popup on Hover -->
						<text
							x={pt.x}
							y={pt.y - 10}
							text-anchor="middle"
							font-size="11"
							style="fill: var(--color-pale-silver)"
							class="font-bold opacity-0 transition-opacity duration-200 group-hover/point:opacity-100"
						>
							{formatScore(pt.score)}
						</text>

						<!-- Date Label below point -->
						<text
							{...labelPlace(pt.x, pt.axisLabel)}
							y={height - 8}
							font-size="11"
							style="fill: var(--color-slate-gray)"
							class="tabular-nums"
						>
							{index % labelEvery === 0 ? pt.axisLabel : ''}
						</text>
					</g>
				{/each}
			</svg>
		{:else if phase === 'failed'}
			<Trouble text={journalTexts.journal.trendNotLoaded} onRetry={load} class="mt-3" />
		{:else if phase === 'loading'}
			<p class="flex h-28 items-center justify-center text-sm text-slate-gray">
				{t.common.looking}
			</p>
		{:else}
			<div class="flex h-28 flex-col items-center justify-center text-center text-slate-gray">
				<p class="text-sm font-semibold text-pale-silver">
					{journalTexts.journal[`noTrend_${trendRange}`]}
				</p>
				<p class="mt-0.5 text-xs">{journalTexts.journal.noTrendNote}</p>
			</div>
		{/if}
	</div>

	{#if moonPoints.length > 0}
		<div class="space-y-2">
			<ol aria-label={journalTexts.journal.moodMoons} class="flex flex-wrap gap-2">
				{#each moonPoints as pt (pt.timestamp)}
					<li
						class="h-6 w-6 rounded-full sm:h-7 sm:w-7"
						style:box-shadow="0 0 0 2px {pt.hex}"
						title="{pt.axisLabel}: {pt.display}"
					>
						<AvatarMoonStatic affect={{ label: pt.emotion, confidence: 1 }} class="h-full w-full" />
						<span class="sr-only">
							{journalTexts.journal.moonOf(pt.axisLabel, pt.display, formatScore(pt.score))}
						</span>
					</li>
				{/each}
			</ol>
			<p class="text-xs text-slate-gray">{journalTexts.journal[`moonNote_${trendRange}`]}</p>
		</div>
	{/if}
</div>
