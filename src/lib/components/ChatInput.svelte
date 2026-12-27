<script lang="ts">
	import { chatTexts } from '$lib/i18n/chat-page';
	import { t } from '$lib/i18n';
	import { tick, untrack } from 'svelte';
	import VoiceStatus from './chat/VoiceStatus.svelte';
	import UnsavedGuard from './UnsavedGuard.svelte';
	import VoiceButton from './VoiceButton.svelte';
	import Popover from './Popover.svelte';
	import { chatStore } from '$lib/stores/chat.svelte';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';
	import { charactersLeft, shouldSubmitOnEnter } from '$lib/chat/composer';
	import { composerDraft, forget, keep, recall } from '$lib/kept';
	import { isReloadingForOthers } from '$lib/tabs';
	import { dictation } from '$lib/voice/dictation.svelte';
	import { BrainCircuit, Check, Globe2, Square, Paperclip, Send } from 'lucide-svelte';

	let {
		onSend,
		isThinking = false,
		isWaiting = false,
		attached = null,
		onDetach,
		doNotRemember = false,
		onToggleDoNotRemember,
		onAddContext,
		onAddCoViewer,
		written = $bindable('')
	}: {
		/** `onTaken` is called once the message stands in its conversation. */
		onSend: (text: string, onTaken: (conversationId: string) => void) => unknown;
		isThinking?: boolean;
		/** A reply is being written in another conversation, so nothing can be sent here yet. */
		isWaiting?: boolean;
		/** What goes with the next message, in words. It can be sent without any others. */
		attached?: string | null;
		onDetach?: () => void;
		doNotRemember?: boolean;
		onToggleDoNotRemember?: () => void;
		onAddContext?: () => void;
		onAddCoViewer?: () => void;
		/** What stands in the field, for whoever has to know it while it is written. */
		written?: string;
	} = $props();

	const canResearch = $derived(Boolean(settingsStore.answering?.searchesWeb));

	const join = (...parts: Array<string | null>) => parts.filter(Boolean).join('\n\n');
	/** The conversation this text is meant for; none until the first one is open. */
	let writtenFor: string | null = null;
	/** What came back from an earlier visit, as it was. */
	let foundHere = recall<string>(composerDraft(null)) ?? '';
	let textValue = $state(foundHere);

	// What was being written comes back with its conversation. What was written before any was open, or while
	// MOONDAY was not there, goes to the first one.
	$effect(() => {
		const id = chatStore.activeId;
		untrack(() => {
			if (id === writtenFor) return;
			const isHomeless = !writtenFor || writtenFor === chatStore.deletedElsewhere;
			const typed = isHomeless ? textValue : '';
			writtenFor = id;
			foundHere = (id && recall<string>(composerDraft(id))) || '';
			textValue = join(foundHere, typed);
			if (!id) return;
			forget(composerDraft(null));
			if (textValue.trim()) keep(composerDraft(id), textValue);
		});
	});
	// From another page, such as a reflection. Taken over once.
	$effect(() => {
		const words = chatStore.composerDraft;
		if (!words || !chatStore.activeId) return;
		untrack(() => {
			chatStore.composerDraft = '';
			// They may have been found in storage already.
			const isThere =
				words.length > 40 ? textValue.includes(words) : textValue.split('\n\n').includes(words);
			if (!isThere) textValue = join(textValue, words);
			forget(composerDraft(null));
		});
	});
	$effect(() => {
		written = textValue;
	});
	let keptHere: string | null = null;
	$effect(() => {
		const name = composerDraft(writtenFor);
		if (textValue.trim()) {
			uiStore.keepsWords = keep(name, textValue);
			keptHere = textValue;
			return;
		}
		// Another tab may have begun something of its own in the same conversation.
		if (recall<string>(name) === keptHere) forget(name);
		keptHere = null;
	});
	// There is one place for each conversation, and the other tab may have used it since.
	$effect(() => {
		const keepOnceMore = () => {
			// Nor what only came with the page: somebody may have gone on with it in the other tab.
			if (textValue.trim() && textValue !== foundHere && !isReloadingForOthers())
				keep(composerDraft(writtenFor), textValue);
		};
		addEventListener('pagehide', keepOnceMore);
		return () => removeEventListener('pagehide', keepOnceMore);
	});
	let contextMenuOpen = $state(false);
	let textarea = $state<HTMLTextAreaElement | null>(null);

	function closeContextMenu() {
		contextMenuOpen = false;
	}

	// Grow with the message instead of scrolling inside a one-line slot. Reset to
	// auto first so the box also shrinks back when text is deleted; max-h-36 caps it.
	$effect(() => {
		// Referenced so the effect re-runs as the message changes, and what stands there while it is empty.
		void [textValue, attached, dictation.isListening];
		// Only then do the words stand in the field, also those that were there from the start.
		void tick().then(() => {
			if (!textarea) return;
			textarea.style.height = 'auto';
			textarea.style.height = `${textarea.scrollHeight}px`;
		});
	});

	// A focused composer reads as "listening" on the moon. Unmounting while focused
	// fires no blur, so clear the flag on teardown as well.
	$effect(() => () => uiStore.setComposerFocused(false));

	const lettersLeft = $derived(charactersLeft(textValue));
	const canSend = $derived(
		Boolean(textValue.trim() || attached) && !isWaiting && (lettersLeft ?? 0) >= 0
	);
	const researchTitle = $derived(
		!canResearch
			? settingsStore.offer.localOnly
				? chatTexts.chat.noResearchLocal
				: settingsStore.answering
					? chatTexts.chat.noResearchBy(settingsStore.answering.label)
					: t.privacy.nobodyAi
			: chatStore.isWebSearchEnabled
				? chatTexts.chat.researchOn
				: chatTexts.chat.enableResearch
	);
	const isResearching = $derived(chatStore.isWebSearchEnabled && canResearch);
	const menuItemClass =
		'min-h-11 cursor-pointer rounded-xl px-3 py-2.5 text-left text-pale-silver hover:bg-soft-white/6 disabled:cursor-not-allowed disabled:opacity-50';

	// Handle sending messages
	let sentAt = 0;
	/** The conversation it goes to is still being looked for. Until then the words stay in the field, and are kept. */
	let isHandingOver = $state(false);
	async function handleSend({ timeStamp }: Event) {
		if (!canSend || isThinking || isHandingOver) return;
		const text = textValue;
		sentAt = timeStamp;
		isHandingOver = true;
		try {
			await onSend(text, (conversationId) => {
				isHandingOver = false;
				dictation.transcript = '';
				dictated = null;
				if (writtenFor !== conversationId) forget(composerDraft(conversationId));
				// What was typed since stays.
				else if (textValue.startsWith(text)) textValue = textValue.slice(text.length).trimStart();
			});
		} finally {
			isHandingOver = false;
		}
	}

	/**
	 * The button that sends turns into the one that stops, so the second half of a double click means nothing. What counts
	 * is when it was clicked: a slow device may come round to it much later.
	 */
	const DOUBLE_CLICK_MS = 500;
	function handleStop({ timeStamp }: Event) {
		if (timeStamp - sentAt > DOUBLE_CLICK_MS) chatStore.stopReply();
	}

	// Submit on Enter key (without Shift)
	function handleKeyDown(event: KeyboardEvent) {
		if (shouldSubmitOnEnter(event, matchMedia('(hover: none) and (pointer: coarse)').matches)) {
			event.preventDefault();
			void handleSend(event);
		}
	}

	/** The conversation that was open when somebody began to speak. */
	let spokenFor: string | null = null;
	$effect(() => {
		if (dictation.state === 'starting') spokenFor = writtenFor;
	});

	/** What stood here before the last dictation, and what it became. */
	let dictated: { before: string; after: string } | null = null;

	/** What was said goes after what was written, never in its place. */
	function handleTranscript(transcript: string) {
		const isElsewhere = spokenFor && spokenFor !== writtenFor;
		if (isElsewhere && chatStore.conversations.some(({ id }) => id === spokenFor)) {
			const name = composerDraft(spokenFor);
			if (keep(name, join(recall<string>(name), transcript))) {
				dictation.transcript = '';
				return uiStore.setNotice(chatTexts.chat.saidElsewhere, 'info');
			}
		}
		const before = textValue;
		textValue = [before.trimEnd(), transcript].filter(Boolean).join(' ');
		dictated = { before, after: textValue };
		textarea?.focus();
	}

	/** Only takes back what was dictated. Words that were changed since belong to the user. */
	function discardTranscript() {
		dictation.transcript = '';
		if (dictated && textValue === dictated.after) textValue = dictated.before;
		dictated = null;
	}
</script>

<!-- Nothing else holds them then. -->
<UnsavedGuard
	dirty={!uiStore.keepsWords &&
		(textValue.trim() !== '' || chatStore.activeMessages.some(({ unsent }) => unsent))}
	onlyUnload
/>

<div
	class="composer-shell relative rounded-3xl border border-cyan-glow/12 p-2.5 transition-colors focus-within:border-cyan-glow/40 has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-cyan-glow short:p-1"
>
	<VoiceStatus onDiscard={discardTranscript} />
	{#if attached}
		<div
			class="mb-2 flex min-h-11 items-center justify-between gap-2 rounded-2xl bg-deep-navy/35 py-0.5 pr-1 pl-3 text-xs"
		>
			<p class="flex min-w-0 items-center gap-2 text-pale-silver">
				<Paperclip size={14} class="shrink-0" aria-hidden="true" />
				{attached}
			</p>
			<button
				type="button"
				onclick={onDetach}
				class="min-h-11 shrink-0 cursor-pointer rounded-lg px-3 font-semibold text-pale-silver hover:bg-soft-white/6 hover:text-soft-white"
			>
				{t.common.remove}
			</button>
		</div>
	{/if}

	<!-- With very large letters the words get a line of their own. -->
	<div class="flex items-end gap-1.5 max-[19rem]:flex-wrap max-[19rem]:justify-between">
		<div class="flex shrink-0 items-center gap-1">
			<VoiceButton onTranscript={handleTranscript} />
			<Popover bind:open={contextMenuOpen} placement="bottom-start">
				{#snippet trigger({
					onclick,
					'aria-haspopup': ariaHasPopup,
					'aria-expanded': ariaExpanded
				})}
					<button
						type="button"
						id="add-something"
						{onclick}
						aria-haspopup={ariaHasPopup}
						aria-expanded={ariaExpanded}
						class="composer-icon"
						title={chatTexts.chat.addContextLong}
						aria-label={chatTexts.chat.addContextLong}
					>
						<Paperclip size={19} aria-hidden="true" />
					</button>
				{/snippet}
				{#if contextMenuOpen}
					<div
						class="grid w-max max-w-[min(20rem,calc(100vw-1rem))] min-w-48 gap-1 rounded-2xl border border-cyan-glow/12 bg-soft-dark-blue p-1.5 text-xs shadow-2xl"
						role="menu"
						aria-label={chatTexts.chat.addContext}
					>
						<button
							type="button"
							role="menuitem"
							onclick={() => {
								closeContextMenu();
								onAddContext?.();
							}}
							class={menuItemClass}
						>
							{chatTexts.chat.addImageOrLink}
						</button>
						<button
							type="button"
							role="menuitem"
							onclick={() => {
								closeContextMenu();
								onAddCoViewer?.();
							}}
							class={menuItemClass}
						>
							{chatTexts.chat.bringSomething}
						</button>
						<!-- On a phone there is no room for these next to the words. -->
						<button
							type="button"
							role="menuitemcheckbox"
							aria-checked={doNotRemember}
							onclick={() => {
								closeContextMenu();
								onToggleDoNotRemember?.();
							}}
							class="{menuItemClass} flex items-center gap-2 sm:hidden"
						>
							<BrainCircuit size={16} aria-hidden="true" />
							<span class="flex-1">{chatTexts.chat.suggestionsTurnOff}</span>
							{#if doNotRemember}<Check size={16} aria-hidden="true" />{/if}
						</button>
						<button
							type="button"
							role="menuitemcheckbox"
							aria-checked={isResearching}
							disabled={!canResearch}
							onclick={() => {
								closeContextMenu();
								chatStore.toggleWebSearch();
							}}
							class="{menuItemClass} flex items-center gap-2 sm:hidden"
						>
							<Globe2 size={16} aria-hidden="true" />
							<span class="flex-1">{canResearch ? chatTexts.chat.webResearch : researchTitle}</span>
							{#if isResearching}<Check size={16} aria-hidden="true" />{/if}
						</button>
					</div>
				{/if}
			</Popover>
		</div>

		<textarea
			id="message"
			bind:this={textarea}
			bind:value={textValue}
			onkeydown={handleKeyDown}
			onfocus={() => uiStore.setComposerFocused(true)}
			onblur={() => uiStore.setComposerFocused(false)}
			placeholder={dictation.isListening
				? chatTexts.chat.listening
				: attached
					? chatTexts.chat.askAboutIt
					: chatTexts.chat.shareAThought}
			rows="1"
			class="max-h-[min(9rem,22dvh)] min-h-11 min-w-0 flex-1 resize-none overflow-y-auto bg-transparent px-3 py-2.5 text-base leading-6 text-soft-white outline-none placeholder:whitespace-nowrap placeholder:text-slate-gray max-[19rem]:order-first max-[19rem]:basis-full short:max-h-[40dvh] short:min-h-0 short:px-1 short:py-1.5"
		></textarea>

		<div class="flex shrink-0 items-center gap-1">
			<button
				type="button"
				onclick={onToggleDoNotRemember}
				class="composer-icon mobile-secondary-tool {doNotRemember ? 'active-private' : ''}"
				title={doNotRemember ? chatTexts.chat.suggestionsOff : chatTexts.chat.suggestionsTurnOff}
				aria-label={doNotRemember
					? chatTexts.chat.suggestionsOff
					: chatTexts.chat.suggestionsTurnOff}
				aria-pressed={doNotRemember}
			>
				<BrainCircuit size={18} aria-hidden="true" />
			</button>
			<button
				type="button"
				onclick={() => chatStore.toggleWebSearch()}
				disabled={!canResearch}
				class="composer-icon mobile-secondary-tool disabled:cursor-not-allowed disabled:opacity-40 {isResearching
					? 'active-research'
					: ''}"
				title={researchTitle}
				aria-label={chatStore.isWebSearchEnabled
					? chatTexts.chat.disableResearch
					: chatTexts.chat.enableResearch}
				aria-pressed={chatStore.isWebSearchEnabled}
			>
				<Globe2 size={19} aria-hidden="true" />
			</button>
			<button
				type="button"
				onclick={isThinking ? handleStop : handleSend}
				aria-disabled={!isThinking && (!canSend || isHandingOver)}
				class="send-button flex h-11 w-11 items-center justify-center rounded-full border border-cyan-glow/30 transition-all hover:scale-105 aria-disabled:scale-100 aria-disabled:cursor-default md:h-10 md:w-10 short:h-[36px] short:w-[36px]"
				title={isThinking ? chatTexts.chat.stopReply : chatTexts.chat.sendMessage}
				aria-label={isThinking ? chatTexts.chat.stopReply : chatTexts.chat.sendMessage}
			>
				{#if isThinking}
					<Square size={15} fill="currentColor" aria-hidden="true" />
				{:else}
					<Send size={19} aria-hidden="true" />
				{/if}
			</button>
		</div>
	</div>

	{#if lettersLeft !== null}
		<p
			class="mt-2 px-3 text-xs {lettersLeft < 0 ? 'text-soft-red' : 'text-slate-gray'}"
			role={lettersLeft < 0 ? 'alert' : undefined}
		>
			{lettersLeft < 0
				? chatTexts.chat.charactersTooMany(-lettersLeft)
				: chatTexts.chat.charactersLeft(lettersLeft)}
		</p>
	{/if}
	{#if isWaiting}
		<p class="mt-2 px-3 text-xs text-slate-gray" role="status">
			{chatTexts.chat.answeringElsewhere}
		</p>
	{:else if isHandingOver}
		<p class="mt-2 px-3 text-xs text-slate-gray" role="status">{chatTexts.chat.waitingToSend}</p>
	{/if}
	{#if doNotRemember}
		<p class="mt-2 px-3 text-xs text-slate-gray">
			{chatTexts.chat.notUsedForSuggestions}
		</p>
	{/if}
	{#if isResearching}
		<p class="mt-2 px-3 text-xs text-slate-gray sm:hidden">{chatTexts.chat.researchOn}</p>
	{/if}
</div>

<style>
	.composer-shell {
		background: linear-gradient(
			145deg,
			color-mix(in srgb, var(--color-surface-raised) 96%, transparent),
			color-mix(in srgb, var(--color-surface-sunken) 96%, transparent)
		);
		box-shadow: 0 16px 44px color-mix(in srgb, var(--color-shadow) 55%, transparent);
	}

	.composer-shell:focus-within {
		box-shadow: 0 0 30px color-mix(in srgb, var(--color-glow-cyan) 7%, transparent);
	}

	/* Filled send button: the deep teal gradient keeps white text readable in both themes. */
	.send-button {
		background: linear-gradient(
			135deg,
			color-mix(in srgb, var(--color-cyan-glow) 45%, var(--color-deep-navy)),
			color-mix(in srgb, var(--color-cyan-glow) 30%, var(--color-surface-raised))
		);
		color: var(--color-soft-white);
		box-shadow: 0 0 22px color-mix(in srgb, var(--color-cyan-glow) 20%, transparent);
	}

	.send-button[aria-disabled='true'] {
		background: color-mix(in srgb, var(--color-deep-navy) 50%, transparent);
		color: var(--color-slate-gray);
		box-shadow: none;
	}

	.composer-icon {
		display: inline-flex;
		width: 2.5rem;
		height: 2.5rem;
		align-items: center;
		justify-content: center;
		border-radius: 9999px;
		color: var(--color-slate-gray);
		transition:
			color 160ms ease,
			background-color 160ms ease;
	}

	.composer-icon:hover {
		background: color-mix(in srgb, var(--color-soft-white) 6%, transparent);
		color: var(--color-pale-silver);
	}

	.active-private {
		background: color-mix(in srgb, var(--color-glow-cyan) 12%, transparent);
		color: var(--color-cyan-ink);
	}

	.active-research {
		background: color-mix(in srgb, var(--color-glow-violet) 15%, transparent);
		color: var(--color-violet-ink);
	}

	@media (max-width: 767px) {
		/* 44px touch targets on phones and small tablets. */
		.composer-icon {
			width: 2.75rem;
			height: 2.75rem;
		}
	}

	@media (max-height: 30rem) {
		/* Not in rem: with very large text the buttons would leave no room for the words. */
		.composer-icon {
			width: 36px;
			height: 36px;
		}
	}

	@media (max-width: 639px) {
		.mobile-secondary-tool {
			display: none;
		}
	}
</style>
