<script lang="ts">
	import { t } from '$lib/i18n';
	import { onDestroy, untrack } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { beforeNavigate } from '$app/navigation';
	import { uiStore } from '$lib/stores/ui.svelte';
	import { SESSION_MS, breathPhase, sessionSecondsLeft } from '$lib/breathing/session';
	import AvatarMoon from '$lib/components/AvatarMoon.svelte';
	import Modal from '$lib/components/Modal.svelte';

	let { open = $bindable(false) }: { open?: boolean } = $props();

	/** How long the closing line stays up after a full session. */
	const DONE_MS = 2500;

	const uid = $props.id();
	let now = $state(Date.now());
	let done = $state(false);
	let doneTimer: ReturnType<typeof setTimeout> | null = null;

	const elapsed = $derived(
		uiStore.breathing.active ? Math.max(0, now - uiStore.breathing.startedAt) : 0
	);
	const phase = $derived(breathPhase(elapsed));
	const secondsLeft = $derived(sessionSecondsLeft(elapsed, SESSION_MS));
	const guide = $derived(
		done
			? t.breathing.done
			: `${phase.phase === 'in' ? t.breathing.in : t.breathing.out} ${phase.secondsLeft}`
	);
	const remaining = $derived(
		t.breathing.left(`${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, '0')}`)
	);

	function start() {
		done = false;
		now = Date.now();
		uiStore.startBreathing(SESSION_MS);
	}

	function finish() {
		if (doneTimer) clearTimeout(doneTimer);
		doneTimer = null;
		uiStore.stopBreathing();
	}

	function close() {
		open = false;
	}

	function complete() {
		done = true;
		uiStore.stopBreathing();
		doneTimer = setTimeout(close, DONE_MS);
	}

	// Session lifetime follows `open`; the cleanup also runs when the component is destroyed.
	$effect(() => {
		if (!open) return;
		untrack(start);
		return () => untrack(finish);
	});

	// Wall clock for the countdown while the session runs.
	$effect(() => {
		if (!open || done) return;
		const id = setInterval(() => {
			now = Date.now();
			if (uiStore.breathing.active && now - uiStore.breathing.startedAt >= SESSION_MS) {
				complete();
			}
		}, 200);
		return () => clearInterval(id);
	});

	// A route change must never leave the session running (it would freeze every other moon).
	beforeNavigate(() => {
		if (open) close();
	});

	onDestroy(() => {
		if (doneTimer) clearTimeout(doneTimer);
		uiStore.stopBreathing();
	});
</script>

<Modal
	bind:open
	aria-labelledby="{uid}-title"
	aria-describedby="{uid}-description"
	class="m-auto w-full max-w-sm p-4 [--dim:95%]"
>
	<div class="flex flex-col items-center gap-[min(1.25rem,2.5dvh)] text-center">
		<h2 id="{uid}-title" class="font-display text-xl font-bold text-soft-white">
			{t.breathing.title}
		</h2>
		<p id="{uid}-description" class="text-sm leading-relaxed text-pale-silver">
			{t.breathing.intro}
		</p>

		<div class="size-[min(12rem,38dvh)] shrink-0">
			{#if done || prefersReducedMotion.current}
				<!-- Reduced motion: the countdown text below is the guide. -->
				<AvatarMoon mode="static" />
			{:else}
				<AvatarMoon breathingHost decorative />
			{/if}
		</div>

		<p
			class="min-h-8 font-display text-2xl font-semibold text-soft-white tabular-nums"
			aria-hidden={!done}
			role={done ? 'status' : undefined}
		>
			{guide}
		</p>
		<!-- Heard when the breath turns, not every second. -->
		<p class="sr-only" aria-live="polite">
			{done ? '' : phase.phase === 'in' ? t.breathing.in : t.breathing.out}
		</p>
		{#if !done}
			<p class="text-xs text-slate-gray tabular-nums">{remaining}</p>
		{/if}

		<button
			type="button"
			onclick={close}
			class="min-h-11 rounded-xl border border-border-subtle px-6 text-sm font-semibold text-pale-silver hover:bg-soft-white/5"
		>
			{done ? t.common.close : t.breathing.stop}
		</button>
	</div>
</Modal>
