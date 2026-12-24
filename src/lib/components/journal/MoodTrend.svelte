<script lang="ts">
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
		{ value: 'day', label: t.journal.day },
		{ value: 'week', label: t.journal.week },
		{ value: 'month', label: t.journal.month }
	];

	let trendSeries = $derived.by(() => buildTrendSeries(trendsData, trendRange));
	let trendDescription = $derived.by(() => {
		if (trendRange === 'day') {
			return t.journal.todaysCheckIns(trendSeries.length);
		}
		if (trendRange === 'week') {
			return t.journal.loggedDays(trendSeries.length);
		}
		return t.journal.loggedWeeks(trendSeries.length);
	});

	// SVG Chart sizing parameters
	const width = 500;
	const height = 150;
	const padding = 25;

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
</script>

<div
	class="bg-soft-dark-blue border border-slate-gray/10 rounded-3xl p-5 md:p-6 space-y-4 shadow-xl"
>
	<div class="flex flex-wrap items-start justify-between gap-3">
		<div>
			<h2 class="text-sm font-bold text-soft-white">{t.journal.moodTrend}</h2>
			<p class="text-xs text-slate-gray">{t.journal.trendScale(trendDescription)}</p>
		</div>

		<div
			class="flex rounded-xl border border-cyan-glow/10 bg-deep-navy/55 p-1"
			aria-label={t.journal.trendRange}
		>
			{#each trendRanges as range (range.value)}
				<button
					type="button"
					onclick={() => (trendRange = range.value)}
					aria-pressed={trendRange === range.value}
					class="min-h-11 rounded-lg px-3 text-sm font-semibold md:min-h-8 transition-colors {trendRange ===
					range.value
						? 'bg-cyan-glow/15 text-cyan-glow'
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
			<span>{t.journal.lighter}</span>
		</div>
		<div class="flex items-center gap-1.5">
			<span class="h-2 w-2 rounded-full" style:background-color={NEGATIVE_HEX}></span>
			<span>{t.journal.heavier}</span>
		</div>
	</div>

	<!-- SVG Line Graph -->
	<div
		class="relative w-full overflow-hidden bg-deep-navy/30 rounded-2xl border border-slate-gray/5 p-2"
	>
		{#if chartPoints.length > 0}
			<svg viewBox="0 0 {width} {height}" class="w-full h-auto">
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

					<!-- Gradient for the line -->
					<linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
						<stop offset="0%" stop-color={POSITIVE_HEX} />
						<stop offset="50%" stop-color={NEUTRAL_HEX} />
						<stop offset="100%" stop-color={NEGATIVE_HEX} />
					</linearGradient>
				{/if}

				<!-- Point Markers & Text Labels -->
				{#each chartPoints as pt (pt.timestamp)}
					<g class="group/point">
						<title>{t.journal.trendPoint(pt.axisLabel, formatScore(pt.score), pt.count)}</title>
						<!-- Hover expanding circle -->
						<circle
							cx={pt.x}
							cy={pt.y}
							r="8"
							style="fill: var(--color-cyan-glow)"
							fill-opacity="0.2"
							class="scale-0 group-hover/point:scale-100 transition-transform duration-200 origin-center"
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
							font-size="8"
							style="fill: var(--color-pale-silver)"
							class="font-bold opacity-0 group-hover/point:opacity-100 transition-opacity duration-200"
						>
							{formatScore(pt.score)}
						</text>

						<!-- Date Label below point -->
						<text
							x={pt.x}
							y={height - 8}
							text-anchor="middle"
							font-size="7"
							style="fill: var(--color-slate-gray)"
							class="tabular-nums"
						>
							{pt.axisLabel}
						</text>
					</g>
				{/each}
			</svg>
		{:else if phase === 'failed'}
			<p role="alert" class="flex h-28 items-center justify-center gap-2 text-sm text-pale-silver">
				{t.journal.trendNotLoaded}
				<button
					type="button"
					onclick={load}
					class="min-h-11 cursor-pointer underline underline-offset-4 hover:text-soft-white"
					>{t.common.tryAgain}</button
				>
			</p>
		{:else if phase === 'loading'}
			<p class="flex h-28 items-center justify-center text-sm text-slate-gray">
				{t.common.looking}
			</p>
		{:else}
			<div class="flex h-28 flex-col items-center justify-center text-center text-slate-gray">
				<p class="text-sm font-semibold text-pale-silver">
					{t.journal[`noTrend_${trendRange}`]}
				</p>
				<p class="mt-0.5 text-xs">{t.journal.noTrendNote}</p>
			</div>
		{/if}
	</div>

	{#if moonPoints.length > 0}
		<div class="space-y-2">
			<ol aria-label={t.journal.moodMoons} class="flex flex-wrap gap-2">
				{#each moonPoints as pt (pt.timestamp)}
					<li
						class="h-6 w-6 rounded-full sm:h-7 sm:w-7"
						style:box-shadow="0 0 0 2px {pt.hex}"
						title="{pt.axisLabel}: {pt.display}"
					>
						<AvatarMoonStatic affect={{ label: pt.emotion, confidence: 1 }} class="h-full w-full" />
						<span class="sr-only"
							>{t.journal.moonOf(pt.axisLabel, pt.display, formatScore(pt.score))}</span
						>
					</li>
				{/each}
			</ol>
			<p class="text-xs text-slate-gray">{t.journal.moonNote}</p>
		</div>
	{/if}
</div>
