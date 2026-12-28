<script lang="ts">
	import { chatTexts } from '$lib/i18n/chat-page';
	import { formatDate, t } from '$lib/i18n';
	import type { ChatMessage } from '$lib/stores/chat.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';
	import { chatStore } from '$lib/stores/chat.svelte';
	import { memoryStore } from '$lib/stores/memory.svelte';
	import { speech } from '$lib/voice/speech.svelte';
	import { fade } from 'svelte/transition';
	import { catchFocus } from '$lib/focus';
	import { charactersLeft } from '$lib/chat/composer';
	import { escapeHtml, renderSafeMarkdown } from './markdown';
	import type { ResponseFeedbackType } from '$lib/types/feedback';
	import AvatarMoonStatic from './AvatarMoonStatic.svelte';
	import {
		UNKNOWN_CONFIDENCE,
		emotionHex,
		emotionTagCopy,
		isEmotionLabel
	} from '$lib/emotion/palette';
	import Popover from './Popover.svelte';
	import MoodIcon from './MoodIcon.svelte';
	import SupportCard from './SupportCard.svelte';
	import UnsavedGuard from './UnsavedGuard.svelte';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import { supportForMessage } from '$lib/stores/support.svelte';
	import {
		Bookmark,
		ChevronDown,
		Film,
		GitBranch,
		Image as ImageIcon,
		Link as LinkIcon,
		MoreHorizontal,
		Pencil,
		RefreshCw,
		SlidersHorizontal,
		ThumbsDown,
		ThumbsUp,
		Volume2,
		VolumeX,
		X,
		Undo2
	} from 'lucide-svelte';

	let {
		message,
		characterName = 'MOONDAY',
		isLastAssistant = false
	}: {
		message: ChatMessage;
		characterName?: string;
		isLastAssistant?: boolean;
	} = $props();

	const isEditing = $derived(chatStore.edits[message.id] !== undefined);
	const wentOn = $derived(isEditing && chatStore.wentOnAfter(message.id));
	const lettersLeft = $derived(charactersLeft(chatStore.edits[message.id] ?? ''));
	const canSaveEdit = $derived(
		Boolean(chatStore.edits[message.id]?.trim()) && (lettersLeft ?? 0) >= 0 && !chatStore.isBusy
	);
	let feedbackOpen = $state(false);
	let isClearingFeedback = $state(false);
	// "Thanks" shows only right after a rating is saved, then settles into the rated line.
	let thanksVisible = $state(false);
	let thanksTimer: ReturnType<typeof setTimeout> | undefined;
	const THANKS_MS = 4000;
	let adjustMenuOpen = $state(false);
	let moreMenuOpen = $state(false);
	const isBeingRead = $derived(speech.isBusy && speech.subject === message.id);
	// Mobile-only: the adjust options expand inside the "More response actions" menu.
	let moreAdjustOpen = $state(false);

	$effect(() => {
		if (!moreMenuOpen) moreAdjustOpen = false;
	});

	$effect(() => () => clearTimeout(thanksTimer));

	const editButtonClass =
		'min-h-11 cursor-pointer rounded-lg px-3 py-1.5 font-semibold text-soft-white hover:bg-deep-navy/60 disabled:cursor-not-allowed disabled:opacity-50 md:min-h-8';

	const responseAdjustments = [
		[chatTexts.chat.shorter, chatTexts.chat.askShorter],
		[chatTexts.chat.warmer, chatTexts.chat.askWarmer],
		[chatTexts.chat.funnier, chatTexts.chat.askFunnier],
		[chatTexts.chat.moreDirect, chatTexts.chat.askMoreDirect],
		[chatTexts.chat.morePractical, chatTexts.chat.askMorePractical],
		[chatTexts.chat.goDeeper, chatTexts.chat.askGoDeeper]
	] as const;

	const NEGATIVE_FEEDBACK: ResponseFeedbackType[] = [
		'not_helpful',
		'too_long',
		'too_generic',
		'too_much_humor',
		'wrong_language'
	];

	const ratedLabel = $derived(
		message.feedbackType ? chatTexts.feedback[message.feedbackType as ResponseFeedbackType] : null
	);

	// Changing a rating offers every option; a first "Needs work" offers the negative ones.
	const feedbackOptions = $derived<ResponseFeedbackType[]>(
		message.feedbackType ? ['helpful', ...NEGATIVE_FEEDBACK] : NEGATIVE_FEEDBACK
	);

	async function submitFeedback(type: ResponseFeedbackType) {
		if (!message.persisted) return;
		const saved = await chatStore.recordResponseFeedback(message.id, type);
		if (saved) {
			feedbackOpen = false;
			thanksVisible = true;
			clearTimeout(thanksTimer);
			thanksTimer = setTimeout(() => (thanksVisible = false), THANKS_MS);
		}
	}

	async function clearFeedback() {
		if (!message.persisted || isClearingFeedback) return;
		isClearingFeedback = true;
		const cleared = await chatStore.clearResponseFeedback(message.id);
		isClearingFeedback = false;
		if (cleared) {
			feedbackOpen = false;
			thanksVisible = false;
			clearTimeout(thanksTimer);
		}
	}

	function cancelEditing() {
		chatStore.cancelEdit(message.id);
		void catchFocus(`[data-edit="${CSS.escape(message.id)}"]`);
	}

	/** Everything it needs to stay out of the way: the form is gone at once, and comes back if it fails. */
	function save(how: 'saveEdit' | 'saveEditElsewhere') {
		if (!canSaveEdit) return;
		void chatStore[how](message.id);
		void catchFocus('#chat-thread');
	}

	async function branch() {
		moreMenuOpen = false;
		if (await chatStore.branchConversation(message.id)) await catchFocus('#chat-thread');
	}

	/** The words are what somebody wants to change, so the cursor goes after the last one. */
	function takeCursor(textarea: HTMLTextAreaElement) {
		textarea.focus();
		textarea.setSelectionRange(textarea.value.length, textarea.value.length);
	}

	let isSavingReply = false;
	async function saveReflection() {
		// The second click of a double click.
		if (isSavingReply) return;
		isSavingReply = true;
		const saved = await memoryStore.saveSuggestion({
			type: 'reflection',
			title: chatTexts.chat.savedReplyTitle(formatDate(message.createdAt)),
			content: message.content,
			importance: 6,
			confidence: 0.8,
			sourceConversationId: chatStore.activeId || undefined,
			sourceMessageId: message.persisted ? message.id : undefined
		});
		isSavingReply = false;
		if (saved) uiStore.setNotice(t.notices.savedToMemories);
	}

	// Format time helper
	const formattedTime = $derived.by(() => {
		try {
			return formatDate(message.createdAt, {
				hour: '2-digit',
				minute: '2-digit'
			});
		} catch {
			return '';
		}
	});

	// The start-event emotion is a read of the *user's* message, so the tag sits on
	// that message. Shown as hedged copy only; neutral (or anything unrecognised)
	// shows nothing. The reply keeps the same label for its bubble moon only.
	const emotionTag = $derived.by(() => {
		if (
			message.role !== 'user' ||
			// "You might be feeling happy" is no answer to that, however calm it sounded.
			supportCard ||
			!isEmotionLabel(message.emotionLabel) ||
			message.emotionLabel === 'neutral'
		)
			return null;
		const copy = emotionTagCopy(message.emotionLabel);
		if (!copy) return null;
		return { label: message.emotionLabel, copy, hex: emotionHex(message.emotionLabel) };
	});

	const supportCard = $derived(
		message.role === 'user' ? supportForMessage(message, chatStore.answeredAt(message.id)) : null
	);

	// True only for the reply currently being streamed into.
	/** A greeting answers nobody, and what was never sent has no answer. */
	const canReroll = $derived(
		chatStore.activeMessages.some(({ role, unsent }) => role === 'user' && !unsent)
	);
	const isStreamingThis = $derived(isLastAssistant && chatStore.isStreamingHere);

	// Parse Markdown content for assistant replies.
	// Skipped while tokens are still arriving: re-parsing the whole reply on every
	// update is quadratic, and {@html} rebuilds the bubble's DOM each time, which
	// also breaks any text the reader is trying to select mid-reply.
	const parsedContent = $derived.by(() => {
		if (message.role === 'assistant' && !isStreamingThis) {
			try {
				return renderSafeMarkdown(message.content);
			} catch {
				return escapeHtml(message.content);
			}
		}
		return message.content;
	});
</script>

{#if message.role === 'system'}
	<div transition:fade={{ duration: 150 }} class="my-3 flex justify-center">
		<span class="rounded-full bg-soft-dark-blue/55 px-3 py-1.5 text-xs text-slate-gray">
			{message.content}
		</span>
	</div>
{:else}
	<div
		transition:fade={{ duration: 200 }}
		data-message-id={message.id}
		tabindex="-1"
		class="chat-message-row my-5 flex w-full rounded-2xl focus:outline-2 focus:outline-offset-4 focus:outline-cyan-glow/60 short:my-3 {message.role ===
		'user'
			? 'justify-end'
			: 'justify-start'}"
	>
		<div
			class="flex w-full items-start gap-3 {message.role === 'user'
				? 'max-w-[85%] flex-row-reverse md:max-w-[72%]'
				: 'max-w-[92%] md:max-w-[78%] xl:max-w-[72%]'}"
		>
			{#if message.role === 'assistant'}
				<div class="mt-5 h-8 w-8 shrink-0 max-sm:short:hidden">
					<AvatarMoonStatic
						affect={{
							label: message.emotionLabel ?? 'neutral',
							confidence: message.emotionConfidence ?? UNKNOWN_CONFIDENCE
						}}
					/>
				</div>
			{/if}

			<div class="flex min-w-0 flex-1 flex-col gap-1.5">
				<div
					class="flex items-center gap-2 px-1 text-xs text-slate-gray {message.role === 'user'
						? 'justify-end'
						: 'justify-start'}"
				>
					<span
						class="font-medium {message.role === 'user'
							? 'text-pale-silver'
							: 'text-moon-amber/90'}"
					>
						{message.role === 'user' ? t.common.you : characterName}
					</span>
					<span aria-hidden="true">·</span>
					<time
						datetime={message.createdAt}
						title={formatDate(message.createdAt, { dateStyle: 'full', timeStyle: 'short' })}
					>
						{formattedTime}
					</time>
				</div>

				{#if message.role === 'assistant' && message.status}
					<div
						class="flex items-center gap-2 px-1 text-xs font-medium text-cyan-ink"
						aria-live="polite"
					>
						<span class="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-glow"></span>
						<span>{message.status.replace(/^[\p{Extended_Pictographic}\s]+/u, '')}</span>
					</div>
				{/if}

				<div
					class="rounded-3xl px-5 py-4 text-base leading-[1.65] [overflow-wrap:anywhere] transition-all duration-300 short:px-3 short:py-2 {message.role ===
					'user'
						? 'bubble-user rounded-tr-lg border border-violet-glow/25 font-semibold text-soft-white'
						: 'bubble-assistant rounded-tl-lg border border-l-[3px] border-cyan-glow/10 border-l-moon-amber/60 text-soft-white'} {isLastAssistant &&
					(chatStore.isThinkingHere || chatStore.isStreamingHere)
						? 'opacity-80'
						: ''}"
				>
					{#if message.role === 'assistant'}
						<div class="markdown-content">
							{#if isStreamingThis}
								<p class="whitespace-pre-wrap">{message.content}</p>
							{:else}
								<!-- eslint-disable-next-line svelte/no-at-html-tags -->
								{@html parsedContent}
							{/if}
						</div>
					{:else if isEditing}
						<!-- The words stay in the store while the page changes, but not when it is loaded again. -->
						<UnsavedGuard dirty={chatStore.edits[message.id] !== message.content} onlyUnload />
						<div class="flex min-w-[200px] flex-col gap-3 md:min-w-[300px]">
							<textarea
								{@attach takeCursor}
								bind:value={chatStore.edits[message.id]}
								onkeydown={(event) => {
									if (event.key !== 'Escape' || event.isComposing) return;
									event.preventDefault();
									cancelEditing();
								}}
								class="field-sizing-content max-h-[50dvh] min-h-24 w-full resize-y rounded-xl border border-cyan-glow/15 bg-deep-navy/70 p-2 text-base text-soft-white"
								rows="3"
								aria-label={chatTexts.chat.editMessage}
								aria-describedby={wentOn ? `${message.id}-went-on` : undefined}></textarea>
							{#if lettersLeft !== null}
								<p
									class="text-xs font-normal {lettersLeft < 0
										? 'text-soft-red'
										: 'text-pale-silver'}"
								>
									{lettersLeft < 0
										? chatTexts.chat.charactersTooMany(-lettersLeft)
										: chatTexts.chat.charactersLeft(lettersLeft)}
								</p>
							{/if}
							{#if wentOn}
								<p id="{message.id}-went-on" class="text-xs font-normal text-pale-silver">
									{chatTexts.chat.editWentOn}
								</p>
							{/if}
							<div class="flex flex-wrap justify-end gap-2 text-xs">
								<button type="button" onclick={cancelEditing} class={editButtonClass}>
									{t.common.cancel}
								</button>
								{#if wentOn}
									<button
										type="button"
										onclick={() => save('saveEdit')}
										disabled={!canSaveEdit}
										class="{editButtonClass} border border-soft-white/25"
									>
										{chatTexts.chat.editReplaces}
									</button>
								{/if}
								<button
									type="button"
									onclick={() => save(wentOn ? 'saveEditElsewhere' : 'saveEdit')}
									disabled={!canSaveEdit}
									class="{editButtonClass} bg-deep-navy"
								>
									{wentOn ? chatTexts.chat.editElsewhere : t.common.save}
								</button>
							</div>
						</div>
					{:else}
						<p class="whitespace-pre-wrap">{message.content}</p>
						{#if emotionTag}
							<div class="mt-2.5 flex justify-end">
								<span
									class="emotion-tag inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium"
									style:--emotion={emotionTag.hex}
									title={chatTexts.chat.moodIsAGuess}
								>
									<MoodIcon name={emotionTag.label} size={14} color={emotionTag.hex} />
									{emotionTag.copy}
								</span>
							</div>
						{/if}
					{/if}
				</div>

				{#if message.role === 'user' && message.sharedContext?.length}
					<div
						class="flex flex-wrap items-center justify-end gap-x-2 gap-y-1 px-1 text-xs text-slate-gray"
						role="note"
						aria-label={chatTexts.chat.sharedContext}
					>
						<ul class="flex min-w-0 flex-wrap justify-end gap-1.5">
							{#each message.sharedContext as item, index (index)}
								<li
									class="inline-flex max-w-[14rem] items-center gap-1 rounded-full border border-slate-gray/15 px-2 py-0.5 text-pale-silver"
								>
									{#if item.kind === 'image'}
										<ImageIcon size={12} class="shrink-0" aria-hidden="true" />
									{:else if item.kind === 'video'}
										<Film size={12} class="shrink-0" aria-hidden="true" />
									{:else}
										<LinkIcon size={12} class="shrink-0" aria-hidden="true" />
									{/if}
									<span class="sr-only">
										{item.kind === 'link'
											? chatTexts.chat.link
											: item.kind === 'video'
												? chatTexts.chat.video
												: chatTexts.chat.image}:
									</span>
									<span class="truncate">{item.label}</span>
								</li>
							{/each}
						</ul>
						<span>{chatTexts.chat.onlyThisReply}</span>
						<button
							type="button"
							onclick={() => chatStore.hideSharedContext(message.id)}
							class="message-action min-h-11 md:min-h-7"
							aria-label={chatTexts.chat.hideSharedContext}
						>
							{t.common.hide}
						</button>
					</div>
				{/if}

				{#if supportCard}
					<SupportCard
						category={supportCard.category}
						language={supportCard.language}
						emergencyNumber={settingsStore.localEmergencyNumber || null}
					/>
				{/if}

				{#if message.role === 'assistant' && message.interrupted && !chatStore.isStreamingHere && !chatStore.isThinkingHere}
					<div class="flex flex-wrap items-center gap-2 px-1 text-xs">
						<span
							class="rounded-full border border-moon-amber/30 bg-moon-amber/10 px-2 py-0.5 font-medium text-moon-amber"
						>
							{message.stopped ? chatTexts.chat.stopped : chatTexts.chat.interrupted}
						</span>
						{#if isLastAssistant}
							<button
								type="button"
								onclick={() => chatStore.retryInterrupted(message.id)}
								disabled={chatStore.isBusy}
								class="message-action min-h-11 md:min-h-8"
								aria-label={chatTexts.chat.retryInterrupted}
							>
								<RefreshCw size={15} aria-hidden="true" />
								<span>{t.common.retry}</span>
							</button>
						{/if}
						{#if message.replaced}
							<button
								type="button"
								onclick={() => chatStore.bringBackReplaced(message.id)}
								disabled={chatStore.isBusy}
								class="message-action min-h-11 md:min-h-8"
							>
								<Undo2 size={15} aria-hidden="true" />
								<span>{chatTexts.chat.bringBackReplaced}</span>
							</button>
						{/if}
					</div>
				{/if}

				{#if message.role === 'user' && message.unsent}
					<div class="flex flex-wrap items-center justify-end gap-2 px-1 text-xs">
						<span
							class="rounded-full border border-soft-red/30 bg-soft-red/10 px-2 py-0.5 font-medium text-soft-red"
						>
							{chatTexts.chat.notSent}
						</span>
						{#if message.hasLostContext}
							<span class="text-slate-gray">{chatTexts.chat.lostContext}</span>
						{/if}
						<button
							type="button"
							onclick={() => chatStore.sendUnsent(message.id)}
							disabled={chatStore.isBusy}
							class="message-action min-h-11 md:min-h-8"
							aria-label={chatTexts.chat.sendThisAgain}
						>
							<RefreshCw size={15} aria-hidden="true" />
							<span>{chatTexts.chat.sendAgain}</span>
						</button>
						<button
							type="button"
							onclick={() => chatStore.takeBackUnsent(message.id)}
							disabled={chatStore.isBusy}
							class="message-action min-h-11 md:min-h-8"
							aria-label={chatTexts.chat.changeUnsent}
						>
							<Pencil size={13} aria-hidden="true" />
							<span>{t.common.change}</span>
						</button>
						<button
							type="button"
							onclick={() => {
								chatStore.discardUnsent(message.id);
								void catchFocus('#chat-thread');
							}}
							disabled={chatStore.isBusy}
							class="message-action min-h-11 md:min-h-8"
							aria-label={chatTexts.chat.discardUnsent}
						>
							<span>{t.common.discard}</span>
						</button>
					</div>
				{/if}

				{#if message.role === 'assistant' && isLastAssistant && message.content}
					<div class="mt-1 flex flex-wrap items-center gap-1.5 px-1">
						{#if canReroll}
							<button
								type="button"
								onclick={() => chatStore.rerollLastMessage()}
								disabled={chatStore.isBusy}
								class="message-action hidden md:inline-flex"
								title={chatTexts.chat.generateAnother}
							>
								<RefreshCw
									size={15}
									class={chatStore.isRerolling ? 'animate-spin' : ''}
									aria-hidden="true"
								/>
								<span>
									{chatStore.isRerolling ? chatTexts.chat.regenerating : chatTexts.chat.regenerate}
								</span>
							</button>
						{/if}
						<button
							type="button"
							onclick={saveReflection}
							disabled={isStreamingThis}
							class="message-action hidden md:inline-flex"
						>
							<Bookmark size={15} aria-hidden="true" />
							<span>{t.common.save}</span>
						</button>
						{#if message.persisted && !message.feedbackType}
							<button
								type="button"
								onclick={() => submitFeedback('helpful')}
								class="message-action hidden md:inline-flex"
							>
								<ThumbsUp size={15} aria-hidden="true" />
								<span>{chatTexts.chat.helpful}</span>
							</button>
						{/if}

						<div class="hidden md:contents">
							<Popover bind:open={adjustMenuOpen} placement="bottom-start">
								{#snippet trigger({
									onclick,
									'aria-haspopup': ariaHasPopup,
									'aria-expanded': ariaExpanded
								})}
									<button
										type="button"
										{onclick}
										aria-haspopup={ariaHasPopup}
										aria-expanded={ariaExpanded}
										class="message-action"
									>
										<SlidersHorizontal size={15} aria-hidden="true" />
										<span>{chatTexts.chat.adjustResponse}</span>
										<ChevronDown size={13} aria-hidden="true" />
									</button>
								{/snippet}
								<div class="message-menu" role="menu" aria-label={chatTexts.chat.adjustResponse}>
									{#each responseAdjustments as action (action[0])}
										<button
											type="button"
											role="menuitem"
											onclick={() => {
												adjustMenuOpen = false;
												chatStore.sendMessage(action[1]);
											}}
											disabled={chatStore.isBusy}
										>
											{action[0]}
										</button>
									{/each}
								</div>
							</Popover>
						</div>

						<Popover bind:open={moreMenuOpen} placement="bottom-end">
							{#snippet trigger({
								onclick,
								'aria-haspopup': ariaHasPopup,
								'aria-expanded': ariaExpanded
							})}
								<button
									type="button"
									{onclick}
									aria-haspopup={ariaHasPopup}
									aria-expanded={ariaExpanded}
									class="icon-button h-11 w-11 text-slate-gray md:h-8 md:w-8"
									title={chatTexts.chat.moreResponseActions}
									aria-label={chatTexts.chat.moreResponseActions}
								>
									<MoreHorizontal size={17} aria-hidden="true" />
								</button>
							{/snippet}
							<div class="message-menu" role="menu" aria-label={chatTexts.chat.moreResponseActions}>
								<!-- Mobile: the inline actions collapse into this menu. -->
								{#if canReroll}
									<button
										type="button"
										role="menuitem"
										class="md:hidden"
										onclick={() => {
											moreMenuOpen = false;
											chatStore.rerollLastMessage();
										}}
										disabled={chatStore.isBusy}
									>
										<RefreshCw size={15} aria-hidden="true" />
										{chatTexts.chat.regenerate}
									</button>
								{/if}
								<button
									type="button"
									role="menuitem"
									class="md:hidden"
									disabled={isStreamingThis}
									onclick={() => {
										moreMenuOpen = false;
										saveReflection();
									}}
								>
									<Bookmark size={15} aria-hidden="true" />
									{t.common.save}
								</button>
								{#if message.persisted && !message.feedbackType}
									<button
										type="button"
										role="menuitem"
										class="md:hidden"
										onclick={() => {
											moreMenuOpen = false;
											submitFeedback('helpful');
										}}
									>
										<ThumbsUp size={15} aria-hidden="true" />
										{chatTexts.chat.helpful}
									</button>
								{/if}
								<button
									type="button"
									role="menuitem"
									class="md:hidden"
									aria-expanded={moreAdjustOpen}
									onclick={() => (moreAdjustOpen = !moreAdjustOpen)}
								>
									<SlidersHorizontal size={15} aria-hidden="true" />
									{chatTexts.chat.adjustResponse}
									<ChevronDown
										size={13}
										class="ml-auto transition-transform {moreAdjustOpen ? 'rotate-180' : ''}"
										aria-hidden="true"
									/>
								</button>
								{#if moreAdjustOpen}
									{#each responseAdjustments as action (action[0])}
										<button
											type="button"
											role="menuitem"
											class="pl-8 md:hidden"
											onclick={() => {
												moreMenuOpen = false;
												chatStore.sendMessage(action[1]);
											}}
											disabled={chatStore.isBusy}
										>
											{action[0]}
										</button>
									{/each}
								{/if}
								<button
									type="button"
									role="menuitem"
									onclick={() => {
										moreMenuOpen = false;
										if (isBeingRead) speech.stop();
										else speech.speak(message.content, { subject: message.id });
									}}
								>
									{#if isBeingRead}
										<VolumeX size={15} aria-hidden="true" />
										{t.voice.stopSpeaking}
									{:else}
										<Volume2 size={15} aria-hidden="true" />
										{chatTexts.chat.speakResponse}
									{/if}
								</button>
								<button
									type="button"
									role="menuitem"
									disabled={chatStore.isReplyingHere || !message.persisted}
									onclick={branch}
								>
									<GitBranch size={15} aria-hidden="true" />
									{chatTexts.chat.branchHere}
								</button>
								{#if message.persisted && message.feedbackType}
									<!-- Mobile mirror of the rated line's Change / Clear. -->
									<button
										type="button"
										role="menuitem"
										class="md:hidden"
										onclick={() => {
											feedbackOpen = true;
											moreMenuOpen = false;
										}}
									>
										<Pencil size={15} aria-hidden="true" />
										{chatTexts.chat.changeRating}
									</button>
									<button
										type="button"
										role="menuitem"
										class="md:hidden"
										disabled={isClearingFeedback}
										onclick={() => {
											moreMenuOpen = false;
											void clearFeedback();
										}}
									>
										<X size={15} aria-hidden="true" />
										{chatTexts.chat.clearRating}
									</button>
								{:else if message.persisted}
									<button
										type="button"
										role="menuitem"
										onclick={() => {
											feedbackOpen = !feedbackOpen;
											moreMenuOpen = false;
										}}
									>
										<ThumbsDown size={15} aria-hidden="true" />
										{chatTexts.chat.needsWork}
									</button>
								{/if}
							</div>
						</Popover>
					</div>
				{/if}

				{#if message.role === 'assistant' && message.persisted}
					<span class="sr-only" aria-live="polite">
						{thanksVisible && ratedLabel ? chatTexts.chat.ratedStatus(ratedLabel) : ''}
					</span>
				{/if}

				{#if message.role === 'assistant' && message.persisted && ratedLabel}
					<div class="flex flex-wrap items-center gap-1.5 px-1 text-xs">
						<span class="pr-1 text-cyan-ink">
							{thanksVisible ? `${chatTexts.chat.thanks} ` : ''}{chatTexts.chat.youRated(
								ratedLabel
							)}
						</span>
						<!-- The last reply has these in its "More response actions" menu on mobile. -->
						<button
							type="button"
							onclick={() => (feedbackOpen = !feedbackOpen)}
							aria-expanded={feedbackOpen}
							class="message-action min-h-11 md:min-h-8 {isLastAssistant
								? 'hidden md:inline-flex'
								: ''}"
							aria-label={chatTexts.chat.changeYourRating}
						>
							<Pencil size={13} aria-hidden="true" />
							<span>{t.common.change}</span>
						</button>
						<button
							type="button"
							onclick={clearFeedback}
							disabled={isClearingFeedback}
							class="message-action min-h-11 md:min-h-8 {isLastAssistant
								? 'hidden md:inline-flex'
								: ''}"
							aria-label={chatTexts.chat.clearYourRating}
						>
							<X size={13} aria-hidden="true" />
							<span>{isClearingFeedback ? chatTexts.chat.clearing : t.common.clear}</span>
						</button>
					</div>
				{/if}

				{#if message.role === 'assistant' && feedbackOpen && message.persisted}
					<div
						class="mt-2 flex flex-wrap gap-2 px-1"
						role="group"
						aria-label={chatTexts.chat.responseFeedback}
					>
						{#each feedbackOptions as type (type)}
							<button
								type="button"
								onclick={() => submitFeedback(type)}
								aria-pressed={message.feedbackType === type}
								class="message-action min-h-11 md:min-h-8 {type === 'helpful'
									? 'text-cyan-ink'
									: 'text-soft-red'} {message.feedbackType === type
									? 'border-cyan-glow/50 bg-cyan-glow/10'
									: ''}"
							>
								{chatTexts.feedback[type]}
							</button>
						{/each}
					</div>
				{/if}

				{#if message.role === 'user' && message.persisted && !isEditing}
					<!-- Its place stays while a reply is written, or the thread would jump at the end of it. -->
					<div
						class="flex justify-end px-1"
						class:invisible={chatStore.isStreamingHere || chatStore.isThinkingHere}
					>
						<button
							type="button"
							data-edit={message.id}
							onclick={() => chatStore.startEdit(message)}
							class="icon-button h-11 w-11 text-slate-gray md:h-8 md:w-8"
							title={chatTexts.chat.editMessage}
							aria-label={chatTexts.chat.editMessage}
						>
							<Pencil size={15} aria-hidden="true" />
						</button>
					</div>
				{/if}
			</div>
		</div>
	</div>
{/if}

<style>
	.chat-message-row {
		content-visibility: auto;
		contain: layout paint style;
		contain-intrinsic-size: auto 160px;
	}

	/* Declare Tailwind's layer order here too: in dev this sheet can be injected before
	   layout.css, and a first-seen `@layer components` would then rank below preflight. */
	@layer properties, theme, base, components, utilities;

	@layer components {
		:global(.message-action) {
			display: inline-flex;
			min-height: 2rem;
			align-items: center;
			gap: 0.375rem;
			border: 1px solid var(--color-border-subtle);
			border-radius: 0.625rem;
			padding: 0.35rem 0.625rem;
			color: var(--color-pale-silver);
			font-size: var(--text-xs);
			font-weight: 600;
			transition:
				border-color 160ms ease,
				background-color 160ms ease,
				color 160ms ease;
		}

		:global(.message-action:hover) {
			border-color: color-mix(in srgb, var(--color-glow-cyan) 35%, transparent);
			background: color-mix(in srgb, var(--color-glow-cyan) 8%, transparent);
			color: var(--color-soft-white);
		}

		:global(.message-action:disabled) {
			cursor: not-allowed;
			opacity: 0.5;
		}

		.message-menu {
			display: grid;
			min-width: 11rem;
			gap: 0.125rem;
			border: 1px solid var(--color-border-subtle);
			border-radius: 0.875rem;
			background: var(--color-surface-raised);
			padding: 0.375rem;
			box-shadow: 0 16px 40px var(--color-shadow);
		}

		.message-menu button {
			display: flex;
			align-items: center;
			gap: 0.5rem;
			border-radius: 0.625rem;
			padding: 0.55rem 0.625rem;
			color: var(--color-pale-silver);
			font-size: var(--text-xs);
			text-align: left;
		}

		.message-menu button:hover {
			background: color-mix(in srgb, var(--color-soft-white) 6%, transparent);
			color: var(--color-soft-white);
		}

		@media (max-width: 767px) {
			.message-menu button {
				min-height: 2.75rem;
			}
		}

		.message-menu button:disabled {
			cursor: not-allowed;
			opacity: 0.5;
		}

		.emotion-tag {
			border-color: color-mix(in srgb, var(--emotion) 35%, transparent);
			background: color-mix(in srgb, var(--emotion) 8%, transparent);
			color: color-mix(in srgb, var(--emotion) 36%, var(--color-soft-white));
		}

		:global(html[data-theme='light']) .emotion-tag {
			background: color-mix(in srgb, var(--emotion) 20%, var(--color-surface-raised));
			/* 40 %, not the dark theme's 80 %: pastel emotion hues need most of the dark
			   text colour to reach 4.5:1 on the pale chip (hopeful/happy/neutral). */
			color: color-mix(in srgb, var(--emotion) 40%, var(--color-soft-white));
			border-color: color-mix(in srgb, var(--emotion) 45%, transparent);
		}

		.bubble-user {
			background: linear-gradient(
				135deg,
				color-mix(in srgb, var(--color-glow-violet) 30%, var(--color-surface-raised)),
				color-mix(in srgb, var(--color-glow-cyan) 25%, var(--color-surface-raised))
			);
			box-shadow: 0 12px 34px color-mix(in srgb, var(--color-shadow) 60%, transparent);
		}

		.bubble-assistant {
			background: linear-gradient(145deg, var(--color-surface-raised), var(--color-surface-sunken));
			box-shadow:
				inset 0 1px 0 color-mix(in srgb, var(--color-moon-amber) 8%, transparent),
				inset 14px 0 28px -20px color-mix(in srgb, var(--color-moon-amber) 28%, transparent),
				0 14px 36px color-mix(in srgb, var(--color-shadow) 65%, transparent);
		}
	}

	:global(.markdown-content p) {
		margin-bottom: 0.75rem;
	}
	:global(.markdown-content p:last-child) {
		margin-bottom: 0;
	}
	:global(.markdown-content a) {
		color: var(--color-cyan-ink);
		text-decoration: underline;
		text-underline-offset: 0.2em;
		overflow-wrap: anywhere;
	}
	:global(.markdown-content ul) {
		list-style-type: disc;
		padding-left: 1.25rem;
		margin-bottom: 0.5rem;
	}
	:global(.markdown-content ol) {
		list-style-type: decimal;
		padding-left: 1.25rem;
		margin-bottom: 0.5rem;
	}
	/* A wide table is moved sideways, not squeezed until words break. */
	:global(.markdown-content table) {
		display: block;
		width: max-content;
		max-width: 100%;
		overflow-x: auto;
		overflow-wrap: normal;
		border-collapse: collapse;
		margin-bottom: 0.75rem;
	}
	:global(.markdown-content :is(th, td)) {
		min-width: 4rem;
		padding: 0.375rem 0.75rem;
		border-bottom: 1px solid var(--color-border-subtle);
		text-align: left;
		vertical-align: top;
	}
	:global(.markdown-content blockquote) {
		margin-bottom: 0.75rem;
		padding-left: 0.875rem;
		border-left: 3px solid var(--color-border-subtle);
		color: var(--color-pale-silver);
	}
	:global(.markdown-content :is(h1, h2, h3, h4, h5, h6)) {
		margin: 0.75rem 0 0.375rem;
		font-weight: 700;
	}
	:global(.markdown-content li) {
		margin-bottom: 0.3rem;
	}
	:global(.markdown-content code) {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		background-color: color-mix(in srgb, var(--color-soft-white) 12%, transparent);
		color: var(--color-cyan-ink);
		padding: 0.125rem 0.25rem;
		border-radius: 0.25rem;
		font-size: 0.875em;
	}
	:global(.markdown-content pre) {
		background-color: color-mix(in srgb, var(--color-surface-sunken) 70%, transparent);
		padding: 0.5rem 0.75rem;
		border-radius: 0.375rem;
		overflow-x: auto;
		margin-top: 0.375rem;
		margin-bottom: 0.5rem;
		border: 1px solid var(--color-border-subtle);
	}
	:global(.markdown-content pre code) {
		background-color: transparent;
		padding: 0;
		color: inherit;
		font-size: 0.825rem;
	}
	:global(.markdown-content strong) {
		font-weight: 600;
		color: var(--color-soft-white);
	}
	:global(.markdown-content em) {
		font-style: italic;
	}
</style>
