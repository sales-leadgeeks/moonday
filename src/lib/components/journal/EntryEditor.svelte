<script lang="ts">
	import { journalTexts } from '$lib/i18n/journal-page';
	import Trouble from '$lib/components/Trouble.svelte';
	import Waiting from '$lib/components/Waiting.svelte';
	import { onMount, untrack } from 'svelte';
	import { beforeNavigate, goto, replaceState } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { ChevronLeft } from 'lucide-svelte';
	import { apiJson, apiSend, ApiRequestError, describeError } from '$lib/api/client';
	import { beforeLeaving, isLeavingForGood, noteUnsaved } from '$lib/auth/leaving';
	import Dialog from '$lib/components/Dialog.svelte';
	import SupportNotice from '$lib/components/SupportNotice.svelte';
	import { emotionDisplay, isEmotionLabel } from '$lib/emotion/palette';
	import { formatDate, t } from '$lib/i18n';
	import { Autosave } from '$lib/journal/autosave.svelte';
	import { supportInTheMiddle } from '$lib/journal/middle.svelte';
	import { forget, keep, recall } from '$lib/kept';
	import { tellIfCut } from '$lib/text/cut';
	import { supportFor } from '$lib/stores/support.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';
	import { localTimeZone } from '$lib/time/day';
	import { today } from '$lib/time/today.svelte';
	import {
		ENTRY_CHANGED_CODE,
		MAX_ENTRY_LENGTH,
		type JournalDay,
		type JournalEntry
	} from '$lib/types/journal';

	/**
	 * A place to write. What is written is saved by itself, as a draft until the user says it is done, and no
	 * AI service sees any of it.
	 */
	let {
		id = null,
		start = {}
	}: {
		id?: string | null;
		start?: { day?: string | null; moodLogId?: string | null; conversationId?: string | null };
	} = $props();

	const timeZone = localTimeZone();
	// svelte-ignore state_referenced_locally
	let isStored = $state(id !== null);
	/** Chosen here for a new entry, so that saving it twice, because an answer got lost, makes one. */
	// svelte-ignore state_referenced_locally
	let entryId = id ?? crypto.randomUUID();
	/** When the version was saved that this one goes on from. */
	let basedOn: string | undefined;
	// svelte-ignore state_referenced_locally
	let phase = $state<'loading' | 'ready' | 'failed' | 'gone'>(id ? 'loading' : 'ready');
	// svelte-ignore state_referenced_locally
	let fields = $state({
		title: '',
		content: '',
		day: start.day && start.day <= today.day ? start.day : today.day,
		moodLogId: start.moodLogId ?? null,
		conversationId: start.conversationId ?? null,
		isDraft: true
	});
	/** Nothing was written before midnight, so it will be about the day that has begun. */
	let lastDay = today.day;
	$effect(() => {
		const day = today.day;
		untrack(() => {
			const isBlank = !isStored && !`${fields.title}${fields.content}`.trim();
			if (isBlank && fields.day === lastDay && day !== lastDay) {
				fields.day = day;
				// A check-in belongs to its day, and so does what there is to choose from.
				fields.moodLogId = null;
				void loadDay();
			}
			lastDay = day;
		});
	});
	/** What this entry can belong to: the check-ins and conversations of its day. */
	let about = $state.raw<JournalDay | null>(null);
	/** A conversation from another day stays selectable. */
	let linked = $state.raw<JournalEntry['conversation']>(null);
	let leaving: (() => void) | null = null;
	let staying: (() => void) | null = null;
	let leaveOpen = $state(false);
	/** Then nothing stays in this browser either. */
	let isSigningOut = $state(false);
	let deleteOpen = $state(false);
	let isFinishing = $state(false);

	const written = $derived(`${fields.title}\n${fields.content}`);
	const support = $derived(supportFor(written) ?? supportInTheMiddle(written));
	const conversations = $derived([
		...(linked && !about?.conversations.some((talk) => talk.id === linked?.id) ? [linked] : []),
		...(about?.conversations ?? [])
	]);

	type Fields = typeof fields;
	/** The same entry as it was saved by another device or tab meanwhile. Until the writer decides, nothing is saved. */
	let other = $state.raw<JournalEntry | null>(null);
	/** What was written last, whether or not it has been saved. */
	let newest: Fields | null = null;

	const autosave = new Autosave<Fields>(async (version) => {
		const { title, content } = version;
		const body = { ...version, title: title.trim() || null };
		try {
			let saved: JournalEntry;
			if (isStored) {
				// An entry without words is not one; the draft waits for the next.
				saved = await apiJson<JournalEntry>('/api/journal/entries', {
					method: 'PUT',
					body: { id: entryId, basedOn, ...body, isDraft: version.isDraft || !content.trim() }
				}).catch((error) => {
					if (!(error instanceof ApiRequestError) || error.status !== 404) throw error;
					// Deleted on another device. What is written here is not.
					beginAnew();
					uiStore.setNotice(journalTexts.journal.savedAsNew, 'info');
					return apiJson<JournalEntry>('/api/journal/entries', {
						method: 'POST',
						body: { id: entryId, kind, ...body }
					});
				});
			} else if (content.trim() || title.trim()) {
				saved = await apiJson<JournalEntry>('/api/journal/entries', {
					method: 'POST',
					body: { id: entryId, kind, ...body }
				});
			} else {
				forget(keptName());
				return;
			}
			forget(keptName());
			basedOn = saved.updatedAt;
			if (!isStored) {
				isStored = true;
				// A reload comes back to it.
				replaceState(resolve(`/journal/write/${entryId}`), {});
			}
			if (newest !== version) keepNewest();
		} catch (error) {
			if (!(error instanceof ApiRequestError) || error.code !== ENTRY_CHANGED_CODE) throw error;
			await meetOther();
		}
	});

	/**
	 * Every change stays in this browser until the server has it: the page may be closed before the next save, or
	 * while a request hangs.
	 */
	const keptName = () => `entry/${isStored ? entryId : 'new'}`;
	type Kept = { id: string; kind?: JournalEntry['kind']; basedOn?: string; fields: Fields };
	/** A guided reflection that could not be saved is finished here, and stays one. */
	let kind: JournalEntry['kind'] = 'free';
	function keepNewest() {
		if (newest)
			uiStore.keepsWords = keep(keptName(), {
				id: entryId,
				kind,
				basedOn,
				fields: newest
			} satisfies Kept);
	}
	function changed() {
		newest = $state.snapshot(fields);
		keepNewest();
		if (!other) autosave.change(newest);
	}
	/** The entry these words belonged to is gone; they become one of their own. */
	function beginAnew() {
		forget(keptName());
		isStored = false;
		basedOn = undefined;
		entryId = crypto.randomUUID();
	}
	/** Nothing of it is wanted any more, here or anywhere. */
	function giveUp() {
		autosave.discard();
		forget(keptName());
	}
	/** An earlier visit could not save them. */
	function takeBackKept() {
		const kept = recall<Kept>(keptName());
		if (!kept?.fields) return;
		kind = kept.kind ?? kind;
		if (!isStored) entryId = kept.id;
		// If somebody went on with it elsewhere since, saving says so and the writer decides.
		else basedOn = kept.basedOn;
		// Somebody may have begun to type before the page was ready.
		const typed = isStored ? '' : fields.content.trim();
		fields = { ...fields, ...kept.fields };
		if (typed && typed !== fields.content.trim()) fields.content = `${fields.content}\n\n${typed}`;
		changed();
	}

	/** Gets the version that is on the server now, and lets the writer decide. */
	async function meetOther() {
		const current = await apiJson<JournalEntry>(`/api/journal/entries/${entryId}`);
		isStored = true;
		const isTheSame =
			current.content === fields.content && (current.title ?? '') === fields.title.trim();
		if (isTheSame) {
			basedOn = current.updatedAt;
			// The words arrived and the answer did not. That it is finished, or belongs to another day, came after that.
			if (current.isDraft !== fields.isDraft || current.day !== fields.day) changed();
			return;
		}
		other = current;
		autosave.discard();
		keepNewest();
	}
	function decide(choice: 'both' | 'this' | 'other') {
		if (!other) return;
		const { title, content, day, moodLogId, conversationId, isDraft, updatedAt } = other;
		basedOn = updatedAt;
		other = null;
		if (choice === 'other') {
			fields = { title: title ?? '', content, day, moodLogId, conversationId, isDraft };
			return giveUp();
		}
		if (choice === 'both') {
			fields.title = fields.title.trim() || title || '';
			fields.content = [content, fields.content].filter((text) => text.trim()).join('\n\n');
		}
		changed();
	}

	onMount(open);
	/** Also for another try: the words this browser kept belong to the entry whenever it can be loaded. */
	async function open() {
		if (isStored) await load();
		if (phase === 'gone') {
			const kept = recall<Kept>(keptName());
			if (kept?.fields) {
				beginAnew();
				kind = kept.kind ?? kind;
				fields = { ...fields, ...kept.fields };
				phase = 'ready';
				uiStore.setNotice(journalTexts.journal.savedAsNew, 'info');
				changed();
			}
		} else if (phase === 'ready') {
			takeBackKept();
			// Typed before the page was ready to notice.
			if (!newest && !isStored && (fields.title || fields.content)) changed();
		}
		await loadDay();
	}

	async function load() {
		phase = 'loading';
		try {
			const entry = await apiJson<JournalEntry>(`/api/journal/entries/${entryId}`);
			const { title, content, day, moodLogId, conversationId, isDraft } = entry;
			fields = { title: title ?? '', content, day, moodLogId, conversationId, isDraft };
			kind = entry.kind;
			linked = entry.conversation;
			basedOn = entry.updatedAt;
			phase = 'ready';
		} catch (error) {
			// Too many requests, for example, say nothing about the entry.
			const isGone = error instanceof ApiRequestError && [400, 404].includes(error.status);
			phase = isGone ? 'gone' : 'failed';
		}
	}

	/** Without it the entry can be written all the same; it only cannot be linked. */
	async function loadDay() {
		const { day } = fields;
		try {
			const loaded = await apiJson<JournalDay>(
				`/api/journal/days/${day}?timeZone=${encodeURIComponent(timeZone)}`
			);
			if (day === fields.day) about = loaded;
		} catch {
			about = null;
		}
	}

	const EARLIEST = '1900-01-01';
	/** While a date is typed, the field is empty or in the year 20 for a moment. That is no choice yet. */
	let isTypingDay = false;
	let dayField = $state<HTMLInputElement | null>(null);
	function takeDay(field: HTMLInputElement) {
		isTypingDay = false;
		const { value } = field;
		if (value === fields.day) return;
		if (!value || value < EARLIEST || value > today.day) {
			field.value = fields.day;
			if (value > today.day) uiStore.setNotice(journalTexts.journal.notYet);
			return;
		}
		fields.day = value;
		void moveToDay();
	}

	async function moveToDay() {
		// A check-in belongs to its day.
		fields.moodLogId = null;
		changed();
		await loadDay();
	}

	async function finish() {
		if (isFinishing) return;
		isFinishing = true;
		try {
			if (!fields.content.trim() && !fields.title.trim()) {
				await remove();
				return;
			}
			fields.isDraft = false;
			changed();
			if ((await autosave.flush()) && !other) await goto(resolve(`/journal/day/${fields.day}`));
			else {
				// What is kept in this browser is no finished entry either.
				fields.isDraft = true;
				newest = $state.snapshot(fields);
				keepNewest();
			}
		} finally {
			isFinishing = false;
		}
	}

	async function remove() {
		try {
			// A save that is under way would bring it back.
			await autosave.flush();
			if (isStored)
				await apiSend('/api/journal/entries', { method: 'DELETE', body: { id: entryId } });
			giveUp();
			await goto(resolve('/journal'));
		} catch (error) {
			uiStore.setNotice(describeError(error, journalTexts.journal.entryNotDeleted), 'error');
		}
	}

	/** Whoever has to sign in again is told so, instead of being taken away from what is not saved yet. */
	onMount(() => noteUnsaved(() => autosave.state !== 'saved'));

	/** A server that has gone silent keeps nobody here. The words are in this browser. */
	const LEAVING_MS = 4_000;
	const waitAWhile = () =>
		new Promise<false>((resolve) => setTimeout(() => resolve(false), LEAVING_MS));
	beforeNavigate(({ cancel, to, willUnload, type, delta }) => {
		if (isTypingDay && dayField) takeDay(dayField);
		if (autosave.state === 'saved' || isLeavingForGood()) return;
		// When the whole page goes, the browser asks; there is no time for more.
		cancel();
		if (willUnload || !to) return;
		const { url } = to;
		isSigningOut = false;
		staying = null;
		// Going back has to be a step back, or the next one would lead here again.
		leaving = type === 'popstate' && delta ? () => history.go(delta) : () => void leave(url);
		void Promise.race([autosave.flush(), waitAWhile()]).then((isSafe) => {
			if (isSafe) leaving?.();
			else leaveOpen = true;
		});
	});
	onMount(() =>
		beforeLeaving(async () => {
			if (isTypingDay && dayField) takeDay(dayField);
			if (!other && (await Promise.race([autosave.flush(), waitAWhile()]))) return true;
			isSigningOut = true;
			leaveOpen = true;
			return new Promise((resolve) => {
				leaving = () => resolve('anyway');
				staying = () => resolve(false);
			});
		})
	);
	// The address comes from a navigation that was already under way.
	// eslint-disable-next-line svelte/no-navigation-without-resolve
	const leave = (url: URL) => goto(url);

	const fieldClass =
		'w-full rounded-2xl border border-slate-gray/15 bg-deep-navy/60 px-4 text-soft-white placeholder:text-slate-gray focus:border-cyan-glow/40';
</script>

<svelte:window
	ononline={() => void (autosave.state !== 'saved' && autosave.flush())}
	onkeydown={(event) => {
		if (event.key !== 's' || !(event.ctrlKey || event.metaKey)) return;
		event.preventDefault();
		if (isTypingDay && dayField) takeDay(dayField);
		void autosave.flush();
	}}
/>
<!-- A phone may not come back to a page that was put away. -->
<svelte:document
	onvisibilitychange={() => {
		if (document.visibilityState === 'hidden' && autosave.state !== 'saved') void autosave.flush();
	}}
/>

<div class="space-y-5">
	<a
		href={resolve('/journal')}
		class="inline-flex min-h-11 items-center gap-1 text-sm text-slate-gray hover:text-soft-white"
	>
		<ChevronLeft size={16} aria-hidden="true" />
		{t.app.navJournal}
	</a>
	<h1 class="sr-only">{t.common.writeInJournal}</h1>

	{#if phase === 'loading'}
		<Waiting />
	{:else if phase === 'gone'}
		<p role="alert" class="text-sm text-pale-silver">{journalTexts.journal.entryGone}</p>
	{:else if phase === 'failed'}
		<Trouble text={journalTexts.journal.entryNotLoaded} onRetry={open} class="mt-3" />
	{:else}
		{#if other}
			<section
				role="alert"
				class="space-y-3 rounded-2xl border border-moon-yellow/40 bg-moon-yellow/5 p-4 text-sm text-pale-silver"
			>
				<p>{journalTexts.journal.changedElsewhere}</p>
				<blockquote class="max-h-48 overflow-y-auto border-l-2 border-moon-yellow/40 pl-3">
					<p class="text-xs font-semibold text-slate-gray">
						{journalTexts.journal.otherVersion} · {formatDate(other.updatedAt, {
							dateStyle: 'medium',
							timeStyle: 'short'
						})}
					</p>
					{#if other.title}<p class="mt-1 font-semibold text-soft-white">{other.title}</p>{/if}
					<p class="mt-1 [overflow-wrap:anywhere] whitespace-pre-wrap">{other.content}</p>
				</blockquote>
				<div class="flex flex-wrap gap-2">
					{#each [['both', journalTexts.journal.keepBoth], ['this', journalTexts.journal.keepThis], ['other', journalTexts.journal.takeOther]] as const as [choice, label] (choice)}
						<button
							type="button"
							onclick={() => decide(choice)}
							class="min-h-11 cursor-pointer rounded-xl border border-slate-gray/25 px-4 font-semibold text-soft-white hover:border-cyan-glow/50"
						>
							{label}
						</button>
					{/each}
				</div>
			</section>
		{/if}
		<div class="space-y-3">
			<label class="block">
				<span class="sr-only">{journalTexts.journal.titleOptional}</span>
				<input
					bind:value={fields.title}
					oninput={changed}
					maxlength="255"
					placeholder={journalTexts.journal.titleOptional}
					class="{fieldClass} min-h-12 font-display text-lg font-bold"
				/>
			</label>
			<label class="block">
				<span class="sr-only">{journalTexts.journal.yourWords}</span>
				<textarea
					bind:value={fields.content}
					oninput={changed}
					maxlength={MAX_ENTRY_LENGTH}
					onpaste={tellIfCut}
					placeholder={journalTexts.journal.writePlaceholder}
					class="{fieldClass} field-sizing-content min-h-[40dvh] py-3 text-base leading-relaxed"
				></textarea>
			</label>
		</div>

		<SupportNotice {support} />

		<div class="grid gap-4 sm:grid-cols-3">
			<label class="block text-xs font-semibold text-slate-gray">
				{journalTexts.journal.dayOfEntry}
				<input
					type="date"
					required
					bind:this={dayField}
					min={EARLIEST}
					max={today.day}
					value={fields.day}
					onkeydown={() => (isTypingDay = true)}
					onchange={(event) => {
						if (!isTypingDay) takeDay(event.currentTarget);
					}}
					onblur={(event) => takeDay(event.currentTarget)}
					class="{fieldClass} mt-1 min-h-11 text-sm"
				/>
			</label>
			{#if about && about.checkIns.length > 0}
				<label class="block text-xs font-semibold text-slate-gray">
					{journalTexts.journal.aboutMood}
					<select
						bind:value={fields.moodLogId}
						onchange={changed}
						class="select-dark mt-1 w-full text-sm"
					>
						<option value={null}>{journalTexts.journal.aboutNothing}</option>
						{#each about.checkIns as { id: moodId, moodLabel, createdAt } (moodId)}
							<option value={moodId}>
								{isEmotionLabel(moodLabel) ? emotionDisplay(moodLabel) : moodLabel} · {formatDate(
									createdAt,
									{ timeStyle: 'short' }
								)}
							</option>
						{/each}
					</select>
				</label>
			{/if}
			{#if conversations.length > 0}
				<label class="block text-xs font-semibold text-slate-gray">
					{journalTexts.journal.aboutConversation}
					<select
						bind:value={fields.conversationId}
						onchange={changed}
						class="select-dark mt-1 w-full text-sm"
					>
						<option value={null}>{journalTexts.journal.aboutNothing}</option>
						{#each conversations as talk (talk.id)}
							<option value={talk.id}>{talk.title ?? t.common.conversation}</option>
						{/each}
					</select>
				</label>
			{/if}
		</div>

		<div class="flex flex-wrap items-center gap-3">
			<button
				type="button"
				onclick={finish}
				disabled={isFinishing}
				class="min-h-11 cursor-pointer rounded-xl bg-cyan-glow px-5 text-sm font-bold text-deep-navy hover:bg-cyan-glow/90 disabled:opacity-50"
			>
				{journalTexts.journal.done}
			</button>
			<button
				type="button"
				onclick={() => (deleteOpen = true)}
				class="min-h-11 cursor-pointer px-2 text-sm text-slate-gray hover:text-soft-red"
			>
				{t.common.delete}
			</button>
			{#if autosave.state === 'failed'}
				<p role="alert" class="text-sm text-soft-red">
					{describeError(autosave.failure, journalTexts.journal.notSavedYet)}
					<button
						type="button"
						onclick={() => {
							changed();
							void autosave.flush();
						}}
						class="min-h-11 cursor-pointer underline underline-offset-4"
					>
						{t.common.tryAgain}
					</button>
				</p>
			{:else}
				<!-- Not announced: it would interrupt somebody who listens while they write. -->
				<p class="text-xs text-slate-gray">
					{other
						? journalTexts.journal.notDecided
						: autosave.state === 'saved'
							? isStored
								? journalTexts.journal.savedByItself
								: journalTexts.journal.savesByItself
							: t.common.saving}
				</p>
			{/if}
		</div>
		<p class="text-xs text-slate-gray">{journalTexts.journal.nobodyReads}</p>
	{/if}
</div>

<Dialog
	bind:open={deleteOpen}
	title={journalTexts.journal.deleteEntryTitle}
	description={journalTexts.journal.deleteEntryNote}
	variant="destructive"
	confirmLabel={t.common.delete}
	onconfirm={remove}
/>
<Dialog
	bind:open={leaveOpen}
	title={journalTexts.journal.leaveTitle}
	description={isSigningOut || !uiStore.keepsWords
		? t.common.unsavedNote
		: journalTexts.journal.leaveNote}
	confirmLabel={journalTexts.journal.leaveAnyway}
	cancelLabel={journalTexts.journal.stayHere}
	onconfirm={() => {
		// The words stay where they are kept. Signing out may still fail, and then they are saved after all.
		if (!isSigningOut) autosave.discard();
		leaving?.();
	}}
	oncancel={() => staying?.()}
/>
