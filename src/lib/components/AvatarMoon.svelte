<script lang="ts">
	import { untrack } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { uiStore } from '$lib/stores/ui.svelte';
	import { characterStore } from '$lib/stores/character.svelte';
	import { computeTargets, type MoonActivity, type Sparkle } from '$lib/moon/expressions';
	import { MoonEngine } from '$lib/moon/engine';
	import { f, stillFrame, type MoonFrame } from '$lib/moon/frame';
	import { t } from '$lib/i18n';
	import { emotionDisplay, isEmotionLabel, type EmotionLabel } from '$lib/emotion/palette';

	let {
		activity: activityProp,
		affect: affectProp,
		mode = 'live',
		detail = 'full',
		decorative,
		breathingHost = false,
		class: className = ''
	}: {
		/** Overrides `uiStore.activity` (live) or the `'idle'` default (static). */
		activity?: MoonActivity;
		/** Overrides `uiStore.affect` (live) or neutral (static). `label` is validated. */
		affect?: { label: string; confidence: number };
		/** `static` never animates and never reads `uiStore`. Fixed for the component's lifetime. */
		mode?: 'live' | 'static';
		detail?: 'full' | 'compact';
		/** Defaults to true for static moons. Decorative moons are hidden from assistive tech. */
		decorative?: boolean;
		/**
		 * The moon that leads a breathing session. While `uiStore.breathing` is active, only
		 * host moons animate; the host follows the session clock and always shows its guide ring.
		 */
		breathingHost?: boolean;
		class?: string;
	} = $props();

	const uid = $props.id();
	const isLive = untrack(() => mode) === 'live';

	const activity = $derived<MoonActivity>(activityProp ?? (isLive ? uiStore.activity : 'idle'));
	const label = $derived<EmotionLabel>(
		affectProp
			? isEmotionLabel(affectProp.label)
				? affectProp.label
				: 'neutral'
			: isLive
				? uiStore.affect.label
				: 'neutral'
	);
	const confidence = $derived(
		affectProp ? affectProp.confidence : isLive ? uiStore.affect.confidence : 0
	);
	const breathingLive = $derived(isLive && breathingHost && uiStore.breathing.active);
	// Live moons take the active conversation's persona (set by the chat page), falling back
	// to the selected companion. Static moons (bubbles, journal) stay persona-neutral.
	const targets = $derived(
		isLive
			? computeTargets(activity, label, confidence, {
					persona: uiStore.personaId ?? characterStore.activeCharacter.look,
					breathing: breathingLive,
					gentle: uiStore.gentle
				})
			: computeTargets(activity, label, confidence)
	);
	const compact = $derived(detail === 'compact');
	const isDecorative = $derived(decorative ?? !isLive);
	const title = $derived(
		t.moon.label(t.moon[activity].toLowerCase()) +
			(label !== 'neutral' ? t.moon.respondingTo(emotionDisplay(label).toLowerCase()) : '')
	);

	// Live moons render their first frame from markup (SSR-safe) and are then driven
	// imperatively, so the markup values must not react. Static moons re-render reactively.
	const initialFrame = untrack(() => stillFrame(targets, activity));
	const frame = $derived(isLive ? initialFrame : stillFrame(targets, activity));

	let root: HTMLDivElement | undefined;
	let inView = $state(false);
	let pageVisible = $state(true);
	const running = $derived(
		isLive &&
			inView &&
			pageVisible &&
			!prefersReducedMotion.current &&
			// What covers the page also blurs it, and a moving picture would be blurred again and again.
			(uiStore.coveredBy === 0 || breathingHost)
	);

	// Never created for static moons.
	const engine = isLive ? untrack(() => new MoonEngine(targets, activity)) : null;
	let sparkle: Sparkle = untrack(() => targets.discrete.sparkle);
	let previousLabel: EmotionLabel = untrack(() => label);

	/* ---------- element refs ---------- */

	// $state so refs inside {#if} blocks stay in sync (elements themselves are not proxied).
	const el = $state<{
		float?: SVGGElement;
		body?: SVGGElement;
		face?: SVGGElement;
		eyeL?: SVGPathElement;
		eyeR?: SVGPathElement;
		shineL?: SVGCircleElement;
		shineR?: SVGCircleElement;
		browL?: SVGPathElement;
		browR?: SVGPathElement;
		mouth?: SVGPathElement;
		cheekL?: SVGEllipseElement;
		cheekR?: SVGEllipseElement;
		glow?: SVGCircleElement;
		g0?: SVGStopElement;
		g1?: SVGStopElement;
		g2?: SVGStopElement;
		g3?: SVGStopElement;
		m1?: SVGStopElement;
		m2?: SVGStopElement;
		guide?: SVGCircleElement;
		ring0?: SVGCircleElement;
		ring1?: SVGCircleElement;
		orbit0?: SVGCircleElement;
		orbit1?: SVGCircleElement;
		orbit2?: SVGCircleElement;
		sparks?: SVGGElement;
	}>({});

	function set(node: Element | undefined, name: string, value: string) {
		node?.setAttribute(name, value);
	}

	function applyFrame(fr: MoonFrame) {
		set(el.float, 'transform', fr.float);
		set(el.body, 'transform', fr.body);
		set(el.face, 'transform', fr.face);
		set(el.eyeL, 'd', fr.eyeL);
		set(el.eyeR, 'd', fr.eyeR);
		[el.shineL, el.shineR].forEach((node, i) => {
			const s = fr.shines[i];
			set(node, 'cx', s.cx);
			set(node, 'cy', s.cy);
			set(node, 'r', s.r);
			set(node, 'opacity', s.opacity);
		});
		set(el.browL, 'd', fr.browL);
		set(el.browR, 'd', fr.browR);
		set(el.browL, 'opacity', fr.browOpacity);
		set(el.browR, 'opacity', fr.browOpacity);
		set(el.mouth, 'd', fr.mouth);
		set(el.mouth, 'fill-opacity', fr.mouthOpacity);
		set(el.cheekL, 'opacity', fr.cheek);
		set(el.cheekR, 'opacity', fr.cheek);
		[el.g0, el.g1, el.g2, el.g3].forEach((stop, i) => {
			set(stop, 'stop-color', fr.glowColor);
			set(stop, 'stop-opacity', fr.glowStops[i]);
		});
		set(el.glow, 'r', fr.glowR);
		set(el.m1, 'stop-color', fr.moonMid);
		set(el.m2, 'stop-color', fr.moonEdge);
		set(el.guide, 'r', fr.guideR);
		set(el.guide, 'stroke', fr.glowColor);
		set(el.guide, 'opacity', fr.guideOpacity);
		[el.ring0, el.ring1].forEach((ring, i) => {
			set(ring, 'r', fr.rings[i].r);
			set(ring, 'opacity', fr.rings[i].opacity);
		});
		[el.orbit0, el.orbit1, el.orbit2].forEach((dot, i) => {
			set(dot, 'cx', fr.orbit[i].cx);
			set(dot, 'cy', fr.orbit[i].cy);
			set(dot, 'opacity', fr.orbit[i].opacity);
		});
	}

	/* ---------- sparks (full detail, running only) ---------- */

	type Spark = {
		x: number;
		y: number;
		vx: number;
		vy: number;
		life: number;
		age: number;
		o: number;
		node: SVGCircleElement;
	};
	const sparks: Spark[] = [];
	const SPARK_GAP: Partial<Record<Sparkle, number>> = { twinkle: 240, rise: 380, drift: 850 };
	const TAU = Math.PI * 2;
	const rand = (a: number, b: number) => a + Math.random() * (b - a);
	let nextSpark = 0;

	function spawnSpark(type: Sparkle) {
		if (!el.sparks) return;
		let s: Omit<Spark, 'node' | 'age'> & { r: number; c: string };
		if (type === 'twinkle') {
			const a = rand(0, TAU);
			const r = rand(52, 68);
			s = {
				x: 50 + Math.cos(a) * r,
				y: 50 + Math.sin(a) * r,
				vx: 0,
				vy: -0.004,
				life: rand(1100, 1900),
				r: rand(0.9, 1.8),
				c: '#fff4cf',
				o: 0.95
			};
		} else if (type === 'rise') {
			s = {
				x: rand(18, 82),
				y: rand(96, 108),
				vx: rand(-0.002, 0.002),
				vy: -rand(0.018, 0.028),
				life: rand(3200, 4200),
				r: rand(0.8, 1.5),
				c: '#ffd9c4',
				o: 0.85
			};
		} else {
			const left = Math.random() < 0.5;
			s = {
				x: left ? -18 : 118,
				y: rand(8, 92),
				vx: left ? rand(0.006, 0.01) : -rand(0.006, 0.01),
				vy: 0,
				life: rand(4500, 6000),
				r: rand(0.7, 1.2),
				c: '#c9f3ea',
				o: 0.45
			};
		}
		const node = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
		node.setAttribute('r', f(s.r));
		node.setAttribute('fill', s.c);
		node.setAttribute('opacity', '0');
		el.sparks.appendChild(node);
		sparks.push({ x: s.x, y: s.y, vx: s.vx, vy: s.vy, life: s.life, o: s.o, age: 0, node });
	}

	function clearSparks() {
		for (const s of sparks) s.node.remove();
		sparks.length = 0;
	}

	function updateSparks(now: number, elapsed: number) {
		const gap = SPARK_GAP[sparkle];
		if (gap && now > nextSpark && sparks.length < 14) {
			spawnSpark(sparkle);
			nextSpark = now + gap * rand(0.7, 1.3);
		}
		for (let i = sparks.length - 1; i >= 0; i--) {
			const s = sparks[i];
			s.age += elapsed;
			s.x += s.vx * elapsed;
			s.y += s.vy * elapsed;
			const k = s.age / s.life;
			if (k >= 1) {
				s.node.remove();
				sparks.splice(i, 1);
				continue;
			}
			s.node.setAttribute('cx', f(s.x));
			s.node.setAttribute('cy', f(s.y));
			s.node.setAttribute('opacity', f(Math.sin(Math.PI * k) * s.o));
		}
	}

	/** What a voice or a stream says about the mouth; `null` when neither does. */
	function mouthFromOutside(): number | null {
		const wall = Date.now();
		if (wall - uiStore.mouth.lastPulseAt < 500) return uiStore.mouth.sample(wall);
		return uiStore.audioLevel?.sample() ?? null;
	}

	// A new feeling or activity only moves what the engine aims at. Never writes to the store.
	$effect(() => {
		if (!engine) return;
		engine.aim(targets, activity);
		sparkle = targets.discrete.sparkle;
		if (label !== previousLabel) {
			previousLabel = label;
			engine.blink();
		}
		if (prefersReducedMotion.current) applyFrame(engine.still());
	});

	// One loop, only while somebody can see it. Pausing leaves the moon as it is, and it goes on from there.
	$effect(() => {
		if (!engine || !running) return;
		let handle = 0;
		let last = performance.now();
		const draw = (now: number) => {
			const elapsed = now - last;
			last = now;
			applyFrame(
				engine.step(elapsed, {
					mouth: mouthFromOutside(),
					breathingSince:
						breathingHost && uiStore.breathing.active ? uiStore.breathing.startedAt : null
				})
			);
			if (!compact) updateSparks(now, elapsed);
			handle = requestAnimationFrame(draw);
		};
		handle = requestAnimationFrame(draw);
		return () => {
			cancelAnimationFrame(handle);
			clearSparks();
		};
	});

	// Visibility inputs for live moons.
	$effect(() => {
		if (!isLive || !root) return;
		const node = root;
		const onVisibility = () => (pageVisible = !document.hidden);
		onVisibility();
		document.addEventListener('visibilitychange', onVisibility);

		let observer: IntersectionObserver | undefined;
		if (typeof IntersectionObserver === 'undefined') {
			inView = true;
		} else {
			observer = new IntersectionObserver((entries) => {
				for (const entry of entries) inView = entry.isIntersecting;
			});
			observer.observe(node);
		}

		return () => {
			document.removeEventListener('visibilitychange', onVisibility);
			observer?.disconnect();
		};
	});
</script>

<div
	bind:this={root}
	class="relative block aspect-square h-full w-full select-none {className}"
	data-moon-running={running ? 'true' : 'false'}
>
	<svg
		viewBox={compact ? '-8 -8 116 116' : '-30 -30 160 160'}
		class="block h-full w-full overflow-visible"
		role={isDecorative ? undefined : 'img'}
		aria-hidden={isDecorative ? 'true' : undefined}
		aria-labelledby={isDecorative ? undefined : `${uid}-title`}
	>
		{#if !isDecorative}
			<title id="{uid}-title">{title}</title>
		{/if}
		<defs>
			<radialGradient id="{uid}-glow" cx="50%" cy="50%" r="50%">
				<stop
					bind:this={el.g0}
					offset="0"
					stop-color={frame.glowColor}
					stop-opacity={frame.glowStops[0]}
				/>
				<stop
					bind:this={el.g1}
					offset=".56"
					stop-color={frame.glowColor}
					stop-opacity={frame.glowStops[1]}
				/>
				<stop
					bind:this={el.g2}
					offset=".76"
					stop-color={frame.glowColor}
					stop-opacity={frame.glowStops[2]}
				/>
				<stop
					bind:this={el.g3}
					offset="1"
					stop-color={frame.glowColor}
					stop-opacity={frame.glowStops[3]}
				/>
			</radialGradient>
			<radialGradient id="{uid}-moon" cx="50%" cy="50%" r="50%" fx="32%" fy="30%">
				<stop offset="0" stop-color="#fffdf5" />
				<stop bind:this={el.m1} offset=".7" stop-color={frame.moonMid} />
				<stop bind:this={el.m2} offset="1" stop-color={frame.moonEdge} />
			</radialGradient>
			<radialGradient id="{uid}-shade" cx="74%" cy="30%" r="44%">
				<stop offset="0" stop-color="#000" stop-opacity="0" />
				<stop offset="1" stop-color="#000" stop-opacity=".42" />
			</radialGradient>
		</defs>

		<g bind:this={el.float} transform={frame.float}>
			<circle
				bind:this={el.glow}
				class="moon-glow"
				cx="50"
				cy="50"
				r={frame.glowR}
				fill="url(#{uid}-glow)"
			/>
			{#if !compact || breathingHost}
				<circle
					bind:this={el.guide}
					cx="50"
					cy="50"
					r={frame.guideR}
					fill="none"
					stroke={frame.glowColor}
					stroke-width=".9"
					opacity={frame.guideOpacity}
				/>
			{/if}
			<g fill="none" stroke="#5fd3e8" stroke-width=".7">
				<circle
					bind:this={el.ring0}
					cx="50"
					cy="50"
					r={frame.rings[0].r}
					opacity={frame.rings[0].opacity}
				/>
				<circle
					bind:this={el.ring1}
					cx="50"
					cy="50"
					r={frame.rings[1].r}
					opacity={frame.rings[1].opacity}
				/>
			</g>
			{#if !compact}
				<g bind:this={el.sparks}></g>
				<g fill="#c9bdf5">
					<circle
						bind:this={el.orbit0}
						r="2.2"
						cx={frame.orbit[0].cx}
						cy={frame.orbit[0].cy}
						opacity={frame.orbit[0].opacity}
					/>
					<circle
						bind:this={el.orbit1}
						r="1.7"
						cx={frame.orbit[1].cx}
						cy={frame.orbit[1].cy}
						opacity={frame.orbit[1].opacity}
					/>
					<circle
						bind:this={el.orbit2}
						r="1.2"
						cx={frame.orbit[2].cx}
						cy={frame.orbit[2].cy}
						opacity={frame.orbit[2].opacity}
					/>
				</g>
			{/if}
			<g bind:this={el.body} transform={frame.body}>
				<circle cx="50" cy="50" r="45" fill="url(#{uid}-moon)" />
				{#if !compact}
					<g fill="#56677a" opacity=".13">
						<circle cx="29" cy="31" r="5" />
						<circle cx="72" cy="36" r="6.5" />
						<circle cx="38" cy="76" r="5.5" />
						<circle cx="66" cy="73" r="3.5" />
						<circle cx="20" cy="62" r="2.5" />
					</g>
				{/if}
				<circle class="moon-edge" cx="50" cy="50" r="45" fill="url(#{uid}-shade)" />
				<g
					bind:this={el.face}
					transform={frame.face}
					fill="none"
					stroke="#14212e"
					stroke-linecap="round"
					stroke-linejoin="round"
				>
					{#if !compact}
						<ellipse
							bind:this={el.cheekL}
							cx="25"
							cy="55"
							rx="4.4"
							ry="2.5"
							fill="#f28b9b"
							stroke="none"
							opacity={frame.cheek}
						/>
						<ellipse
							bind:this={el.cheekR}
							cx="75"
							cy="55"
							rx="4.4"
							ry="2.5"
							fill="#f28b9b"
							stroke="none"
							opacity={frame.cheek}
						/>
					{/if}
					<path bind:this={el.eyeL} d={frame.eyeL} fill="#14212e" stroke-width="2.1" />
					<path bind:this={el.eyeR} d={frame.eyeR} fill="#14212e" stroke-width="2.1" />
					<circle
						bind:this={el.shineL}
						cx={frame.shines[0].cx}
						cy={frame.shines[0].cy}
						r={frame.shines[0].r}
						opacity={frame.shines[0].opacity}
						fill="#fff"
						stroke="none"
					/>
					<circle
						bind:this={el.shineR}
						cx={frame.shines[1].cx}
						cy={frame.shines[1].cy}
						r={frame.shines[1].r}
						opacity={frame.shines[1].opacity}
						fill="#fff"
						stroke="none"
					/>
					<path
						bind:this={el.browL}
						d={frame.browL}
						opacity={frame.browOpacity}
						stroke-width="1.7"
					/>
					<path
						bind:this={el.browR}
						d={frame.browR}
						opacity={frame.browOpacity}
						stroke-width="1.7"
					/>
					<path
						bind:this={el.mouth}
						d={frame.mouth}
						fill="#14212e"
						fill-opacity={frame.mouthOpacity}
						stroke-width="2.1"
					/>
				</g>
			</g>
		</g>
	</svg>
</div>

<style>
	/* Light theme: the additive glow washes out on a pale page, so multiply it and
	   give the disc a faint edge so the moon keeps its silhouette. */
	:global(html[data-theme='light']) .moon-glow {
		mix-blend-mode: multiply;
		opacity: 0.55;
	}

	:global(html[data-theme='light']) .moon-edge {
		stroke: color-mix(in srgb, var(--color-soft-white) 25%, transparent);
		stroke-width: 0.8;
	}
</style>
