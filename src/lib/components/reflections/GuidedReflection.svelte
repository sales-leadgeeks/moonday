<script lang="ts">
	import { reflectTexts } from '$lib/i18n/reflect-page';
	import { t } from '$lib/i18n';
	import { tick } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { apiJson, describeError } from '$lib/api/client';
	import SupportNotice from '$lib/components/SupportNotice.svelte';
	import UnsavedGuard from '$lib/components/UnsavedGuard.svelte';
	import { composerDraft, forget, keep } from '$lib/kept';
	import { tellIfCut } from '$lib/text/cut';
	import { composeEntry, type Guide } from '$lib/reflections/guides';
	import { supportFor } from '$lib/stores/support.svelte';
	import { chatStore } from '$lib/stores/chat.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';
	import { dayIn, localTimeZone } from '$lib/time/day';
	import type { JournalEntry } from '$lib/types/journal';

	/**
	 * One question at a time. The answers live on this page only: "Leave", at any point, is the way to keep nothing. Whoever
	 * leaves it by another way is asked first. At the end the user decides what becomes of them.
	 */
	let { guide }: { guide: Guide } = $props();

	// svelte-ignore state_referenced_locally
	let answers = $state<string[]>(guide.steps.map(() => ''));
	let index = $state(0);
	let isSaving = $state(false);
	/** Chosen here, so that saving it twice, because an answer got lost, makes one. */
	const entryId = crypto.randomUUID();
	let heading = $state<HTMLHeadingElement | null>(null);

	const isAtEnd = $derived(index === guide.steps.length);
	const started = Date.now();
	const support = $derived(supportFor(answers.join('\n'), started, started));
	/** What is asked, which is something else once an answer may be about danger. */
	const steps = $derived(
		guide.steps.map((step) => (support && step.inDanger ? { ...step, ...step.inDanger } : step))
	);
	const step = $derived(steps[index]);
	const text = $derived(composeEntry({ steps }, answers));

	/** What was decided about: thrown away, taken along, saved, or kept in this browser until it can be. */
	let settled = $state('');

	/** Also what a failed attempt to save has left in this browser. */
	function keepNothing() {
		settled = text;
		forget(`entry/${entryId}`);
	}

	async function go(to: number) {
		const direction = to < index ? -1 : 1;
		while (support && guide.steps[to]?.notInDanger) to += direction;
		index = to;
		await tick();
		// So that a screen reader reads the new question, and Tab goes on from there.
		heading?.focus();
	}

	async function save() {
		if (isSaving) return;
		isSaving = true;
		const { title } = guide;
		const day = dayIn(localTimeZone());
		// Whoever says "save" wants to keep it, also when the server is gone or the session has ended. The journal lists it
		// among what is not finished, and saves it from there.
		const isKept = keep(`entry/${entryId}`, {
			id: entryId,
			kind: guide.kind,
			fields: { title, content: text, day, moodLogId: null, conversationId: null, isDraft: false }
		});
		try {
			await apiJson<JournalEntry>('/api/journal/entries', {
				method: 'POST',
				body: { id: entryId, kind: guide.kind, day, title, content: text }
			});
			forget(`entry/${entryId}`);
			settled = text;
			uiStore.setNotice(reflectTexts.reflect.saved);
			await goto(resolve('/journal'));
		} catch (error) {
			// Not before: whoever has to sign in again would be taken away from the answers without a word.
			if (isKept) settled = text;
			uiStore.setNotice(describeError(error, reflectTexts.reflect.notSaved), 'error');
		} finally {
			isSaving = false;
		}
	}

	async function talk() {
		// Into the message field and not sent: the user reads it once more and decides.
		const words = reflectTexts.reflect.talkAbout(text);
		chatStore.composerDraft = words;
		// Should that page not come, the words are still in this browser.
		keep(composerDraft(null), words);
		settled = text;
		await goto(resolve('/chat'));
	}

	const quietButton =
		'inline-flex min-h-11 cursor-pointer items-center rounded-xl px-3 text-sm font-semibold text-slate-gray hover:text-pale-silver';
	const mainButton =
		'primary-action inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl px-5 text-sm font-bold disabled:cursor-default disabled:opacity-60';
</script>

<UnsavedGuard dirty={text !== settled} />
<article class="ambient-panel mx-auto w-full max-w-2xl rounded-[2rem] p-6 shadow-xl md:p-8">
	<p class="eyebrow">{guide.title}</p>
	{#if isAtEnd}
		<h1
			bind:this={heading}
			tabindex="-1"
			class="mt-2 font-display text-xl font-bold text-soft-white focus:outline-none md:text-2xl"
		>
			{text ? reflectTexts.reflect.whatYouFound : reflectTexts.reflect.youLooked}
		</h1>
		<p class="mt-2 text-sm text-slate-gray">
			{support ? reflectTexts.reflect.closingInDanger : guide.closing}
		</p>
		{#if text}
			<dl class="mt-5 space-y-4">
				{#each steps as { question }, answered (question)}
					{#if answers[answered].trim()}
						<div>
							<dt class="flex items-baseline justify-between gap-3 text-xs text-slate-gray">
								{question}
								<button
									type="button"
									onclick={() => go(answered)}
									aria-label={reflectTexts.reflect.changeAnswer(question)}
									class="min-h-11 shrink-0 cursor-pointer underline underline-offset-4 hover:text-pale-silver md:min-h-0"
								>
									{t.common.change}
								</button>
							</dt>
							<dd class="mt-1 text-sm leading-relaxed whitespace-pre-wrap text-pale-silver">
								{answers[answered].trim()}
							</dd>
						</div>
					{/if}
				{/each}
			</dl>
		{/if}
	{:else}
		<!-- The number of the question, not a score to reach. -->
		<p class="mt-2 text-xs text-slate-gray">
			{reflectTexts.reflect.question(index + 1, guide.steps.length)}
		</p>
		<h1
			bind:this={heading}
			id="reflection-question"
			tabindex="-1"
			class="mt-1 font-display text-xl font-bold text-soft-white focus:outline-none md:text-2xl"
		>
			{step.question}
		</h1>
		<p id="reflection-hint" class="mt-2 text-sm text-slate-gray">{step.hint}</p>
		<textarea
			bind:value={answers[index]}
			rows="5"
			maxlength="5000"
			onpaste={tellIfCut}
			aria-labelledby="reflection-question"
			aria-describedby="reflection-hint"
			class="mt-4 w-full resize-y rounded-2xl border border-slate-gray/15 bg-deep-navy p-4 text-base leading-relaxed text-soft-white focus:border-cyan-glow/40"
		></textarea>
	{/if}

	<SupportNotice {support} class="mt-4" />

	<div class="mt-6 flex flex-wrap items-center gap-2">
		{#if isAtEnd}
			{#if text}
				<button type="button" onclick={save} disabled={isSaving} class={mainButton}>
					{isSaving ? t.common.saving : reflectTexts.reflect.saveToJournal}
				</button>
				<button type="button" onclick={talk} class={quietButton}>
					{reflectTexts.reflect.talkWithMoonday}
				</button>
			{/if}
			<a href={resolve('/journal')} onclick={keepNothing} class={quietButton}>
				{text ? reflectTexts.reflect.keepNothing : t.onboarding.back}
			</a>
		{:else}
			<button type="button" onclick={() => go(index + 1)} class={mainButton}>
				{index === guide.steps.length - 1 ? reflectTexts.reflect.lookBack : t.onboarding.next}
			</button>
			{#if index > 0}
				<button type="button" onclick={() => go(index - 1)} class={quietButton}>
					{t.onboarding.back}
				</button>
			{/if}
			<a href={resolve('/journal')} onclick={keepNothing} class="{quietButton} ml-auto">
				{reflectTexts.reflect.leave}
			</a>
		{/if}
	</div>
	<p class="mt-4 text-xs text-slate-gray">
		{isAtEnd ? reflectTexts.reflect.nothingKept : reflectTexts.reflect.skipAnytime}
	</p>
</article>
