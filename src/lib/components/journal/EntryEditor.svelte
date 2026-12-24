<script lang="ts">
	import { onMount } from 'svelte';
	import { beforeNavigate, goto, replaceState } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { ChevronLeft } from 'lucide-svelte';
	import { apiJson, apiSend, ApiRequestError, describeError } from '$lib/api/client';
	import Dialog from '$lib/components/Dialog.svelte';
	import SupportCard from '$lib/components/SupportCard.svelte';
	import { emotionDisplay, isEmotionLabel } from '$lib/emotion/palette';
	import { formatDate, t } from '$lib/i18n';
	import { Autosave } from '$lib/journal/autosave.svelte';
	import { forget, keep, recall } from '$lib/kept';
	import { supportFor } from '$lib/safety/support';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';
	import { dayIn, localTimeZone } from '$lib/time/day';
	import { MAX_ENTRY_LENGTH, type JournalDay, type JournalEntry } from '$lib/types/journal';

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
	const today = dayIn(timeZone);
	// svelte-ignore state_referenced_locally
	let entryId = $state(id);
	// svelte-ignore state_referenced_locally
	let phase = $state<'loading' | 'ready' | 'failed' | 'gone'>(id ? 'loading' : 'ready');
	// svelte-ignore state_referenced_locally
	let fields = $state({
		title: '',
		content: '',
		day: start.day && start.day <= today ? start.day : today,
		moodLogId: start.moodLogId ?? null,
		conversationId: start.conversationId ?? null,
		isDraft: true
	});
	/** What this entry can belong to: the check-ins and conversations of its day. */
	let about = $state.raw<JournalDay | null>(null);
	/** A conversation from another day stays selectable. */
	let linked = $state.raw<JournalEntry['conversation']>(null);
	let leaving = $state.raw<URL | null>(null);
	let leaveOpen = $state(false);
	let deleteOpen = $state(false);
	let isFinishing = $state(false);

	const support = $derived(
		supportFor(`${fields.title}\n${fields.content}`, new Date(), settingsStore.responseLanguage)
	);
	const conversations = $derived([
		...(linked && !about?.conversations.some((talk) => talk.id === linked?.id) ? [linked] : []),
		...(about?.conversations ?? [])
	]);

	const autosave = new Autosave<typeof fields>(async (version) => {
		const { title, content } = version;
		const body = { ...version, title: title.trim() || null };
		if (entryId) {
			// An entry without words is not one; the draft waits for the next.
			await apiSend('/api/journal/entries', {
				method: 'PUT',
				body: { id: entryId, ...body, isDraft: version.isDraft || !content.trim() }
			});
			forget(keptName());
		} else if (content.trim() || title.trim()) {
			const { id: created } = await apiJson<JournalEntry>('/api/journal/entries', {
				method: 'POST',
				body: { kind: 'free', ...body }
			});
			forget(keptName());
			entryId = created;
			// A reload comes back to it.
			replaceState(resolve(`/journal/write/${created}`), {});
		}
	});
	const changed = () => autosave.change($state.snapshot(fields));

	/** Where the words are kept while the server cannot take them. */
	const keptName = () => `entry/${entryId ?? 'new'}`;
	$effect(() => {
		if (autosave.state === 'failed') keep(keptName(), $state.snapshot(fields));
	});
	/** Nothing of it is wanted any more, here or anywhere. */
	function giveUp() {
		autosave.discard();
		forget(keptName());
	}
	/** An earlier visit could not save them, so they are newer than what the server has. */
	function takeBackKept() {
		const kept = recall<typeof fields>(keptName());
		if (!kept) return;
		fields = { ...fields, ...kept };
		changed();
	}

	onMount(async () => {
		if (entryId) await load();
		if (phase === 'ready') takeBackKept();
		await loadDay();
	});

	async function load() {
		phase = 'loading';
		try {
			const entry = await apiJson<JournalEntry>(`/api/journal/entries/${entryId}`);
			const { title, content, day, moodLogId, conversationId, isDraft } = entry;
			fields = { title: title ?? '', content, day, moodLogId, conversationId, isDraft };
			linked = entry.conversation;
			phase = 'ready';
		} catch (error) {
			phase =
				error instanceof ApiRequestError && error.status < 500 && error.status ? 'gone' : 'failed';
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
			if (await autosave.flush()) await goto(resolve(`/journal/day/${fields.day}`));
			else fields.isDraft = true;
		} finally {
			isFinishing = false;
		}
	}

	async function remove() {
		try {
			// A save that is under way would bring it back.
			await autosave.flush();
			if (entryId)
				await apiSend('/api/journal/entries', { method: 'DELETE', body: { id: entryId } });
			giveUp();
			await goto(resolve('/journal'));
		} catch (error) {
			uiStore.setNotice(describeError(error, t.journal.entryNotDeleted), 'error');
		}
	}

	beforeNavigate(({ cancel, to, willUnload }) => {
		if (autosave.state === 'saved') return;
		// When the whole page goes, the browser asks; there is no time for more.
		cancel();
		if (willUnload || !to) return;
		const { url } = to;
		void autosave.flush().then((isSafe) => {
			if (isSafe) return leave(url);
			leaving = url;
			leaveOpen = true;
		});
	});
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
	<h1 class="sr-only">{t.journal.write}</h1>

	{#if phase === 'loading'}
		<p role="status" class="text-sm text-slate-gray">{t.common.looking}</p>
	{:else if phase === 'gone'}
		<p role="alert" class="text-sm text-pale-silver">{t.journal.entryGone}</p>
	{:else if phase === 'failed'}
		<p role="alert" class="text-sm text-pale-silver">
			{t.journal.entryNotLoaded}
			<button
				type="button"
				onclick={load}
				class="min-h-11 cursor-pointer underline underline-offset-4 hover:text-soft-white"
				>{t.common.tryAgain}</button
			>
		</p>
	{:else}
		<div class="space-y-3">
			<label class="block">
				<span class="sr-only">{t.journal.titleOptional}</span>
				<input
					bind:value={fields.title}
					oninput={changed}
					maxlength="255"
					placeholder={t.journal.titleOptional}
					class="{fieldClass} min-h-12 font-display text-lg font-bold"
				/>
			</label>
			<label class="block">
				<span class="sr-only">{t.journal.yourWords}</span>
				<textarea
					bind:value={fields.content}
					oninput={changed}
					maxlength={MAX_ENTRY_LENGTH}
					placeholder={t.journal.writePlaceholder}
					class="{fieldClass} field-sizing-content min-h-[40dvh] py-3 text-base leading-relaxed"
				></textarea>
			</label>
		</div>

		{#if support}
			<SupportCard {...support} emergencyNumber={settingsStore.localEmergencyNumber || null} />
		{/if}

		<div class="grid gap-4 sm:grid-cols-3">
			<label class="block text-xs font-semibold text-slate-gray">
				{t.journal.dayOfEntry}
				<input
					type="date"
					required
					max={today}
					bind:value={fields.day}
					onchange={() => {
						if (!fields.day || fields.day > today) fields.day = today;
						void moveToDay();
					}}
					class="{fieldClass} mt-1 min-h-11 text-sm"
				/>
			</label>
			{#if about && about.checkIns.length > 0}
				<label class="block text-xs font-semibold text-slate-gray">
					{t.journal.aboutMood}
					<select
						bind:value={fields.moodLogId}
						onchange={changed}
						class="select-dark mt-1 w-full text-sm"
					>
						<option value={null}>{t.journal.aboutNothing}</option>
						{#each about.checkIns as { id: moodId, moodLabel, createdAt } (moodId)}
							<option value={moodId}
								>{isEmotionLabel(moodLabel) ? emotionDisplay(moodLabel) : moodLabel} · {formatDate(
									createdAt,
									{ timeStyle: 'short' }
								)}</option
							>
						{/each}
					</select>
				</label>
			{/if}
			{#if conversations.length > 0}
				<label class="block text-xs font-semibold text-slate-gray">
					{t.journal.aboutConversation}
					<select
						bind:value={fields.conversationId}
						onchange={changed}
						class="select-dark mt-1 w-full text-sm"
					>
						<option value={null}>{t.journal.aboutNothing}</option>
						{#each conversations as talk (talk.id)}
							<option value={talk.id}>{talk.title ?? t.palette.conversation}</option>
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
				>{t.journal.done}</button
			>
			<button
				type="button"
				onclick={() => (deleteOpen = true)}
				class="min-h-11 cursor-pointer px-2 text-sm text-slate-gray hover:text-soft-red"
				>{t.common.delete}</button
			>
			{#if autosave.state === 'failed'}
				<p role="alert" class="text-sm text-soft-red">
					{describeError(autosave.failure, t.journal.notSavedYet)}
					<button
						type="button"
						onclick={() => {
							changed();
							void autosave.flush();
						}}
						class="min-h-11 cursor-pointer underline underline-offset-4">{t.common.tryAgain}</button
					>
				</p>
			{:else}
				<!-- Not announced: it would interrupt somebody who listens while they write. -->
				<p class="text-xs text-slate-gray">
					{autosave.state === 'saved'
						? entryId
							? t.journal.savedByItself
							: t.journal.savesByItself
						: t.common.saving}
				</p>
			{/if}
		</div>
		<p class="text-xs text-slate-gray">{t.journal.nobodyReads}</p>
	{/if}
</div>

<Dialog
	bind:open={deleteOpen}
	title={t.journal.deleteEntryTitle}
	description={t.journal.deleteEntryNote}
	variant="destructive"
	confirmLabel={t.common.delete}
	onconfirm={remove}
/>
<Dialog
	bind:open={leaveOpen}
	title={t.journal.leaveTitle}
	description={t.journal.leaveNote}
	variant="destructive"
	confirmLabel={t.journal.leaveAnyway}
	cancelLabel={t.journal.stayHere}
	onconfirm={() => {
		giveUp();
		if (leaving) void leave(leaving);
	}}
/>
