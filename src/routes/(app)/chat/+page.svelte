<script lang="ts">
	import { chatTexts } from '$lib/i18n/chat-page';
	import { t } from '$lib/i18n';
	import { onDestroy, onMount, untrack } from 'svelte';
	import { afterNavigate, replaceState } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { apiJson } from '$lib/api/client';
	import { catchFocus } from '$lib/focus';
	import { connection } from '$lib/connection.svelte';
	import { createThreadScroll } from '$lib/chat/thread-scroll.svelte';
	import { createVoicePlayback } from '$lib/chat/voice-playback.svelte';
	import { chatStore } from '$lib/stores/chat.svelte';
	import { characterStore } from '$lib/stores/character.svelte';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import { speech } from '$lib/voice/speech.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';
	import { localTimeZone } from '$lib/time/day';
	import type { ProviderName } from '$lib/config/provider-defaults';
	import type { DailyContinuity } from '$lib/types/continuity';
	import ChatInput from '$lib/components/ChatInput.svelte';
	import type { CoViewerSubmission } from '$lib/chat/co-viewer-payload';
	import { MAX_CONTEXT_IMAGES } from '$lib/types/multimodal';
	import type { ImageAttachment, UrlContext, VideoAttachment } from '$lib/types/multimodal';
	import type { ContextAttachments } from '$lib/chat/context-attachments.svelte';
	import type MultimodalContextComposer from '$lib/components/MultimodalContextComposer.svelte';
	import ConversationHistory from '$lib/components/ConversationHistory.svelte';
	import Dialog from '$lib/components/Dialog.svelte';
	import SupportLink from '$lib/components/SupportLink.svelte';
	import Waiting from '$lib/components/Waiting.svelte';
	import Trouble from '$lib/components/Trouble.svelte';
	import ChatHeader from '$lib/components/chat/ChatHeader.svelte';
	import ChatNotices from '$lib/components/chat/ChatNotices.svelte';
	import ChatThread from '$lib/components/chat/ChatThread.svelte';
	import UnsavedGuard from '$lib/components/UnsavedGuard.svelte';
	import PinnedSupport from '$lib/components/chat/PinnedSupport.svelte';
	import MobileHistoryDrawer from '$lib/components/chat/MobileHistoryDrawer.svelte';

	let scrollContainer = $state<HTMLDivElement | null>(null);
	let threadContent = $state<HTMLDivElement | null>(null);
	let drawerOpen = $state(false);
	let drawerWanted = $state(false);
	let written = $state('');
	$effect(() => {
		if (drawerOpen) drawerWanted = true;
	});
	let historyPanelOpen = $state(true);
	let historyDrawerOpen = $state(false);
	let clearChatDialogOpen = $state(false);
	let dailyPromptDismissed = $state(false);
	let dailyContinuity = $state<DailyContinuity | null>(null);
	let coViewerOpen = $state(false);
	let isSupportPinned = $state(false);
	/** It stays when the panel is closed. */
	let coViewerText = $state('');
	/** The pictures and the link of what was seen. The panel that asks for them is loaded with it. */
	let coViewerKept = $state.raw<{ attachments?: ContextAttachments }>({});
	function closeCoViewer() {
		coViewerOpen = false;
		coViewerText = '';
		coViewerKept = {};
		void catchFocus('#message');
	}
	let multimodal = $state<MultimodalContextComposer>();
	let multimodalOpen = $state(false);
	/** Pictures and links that were chosen and do not go along yet. */
	let multimodalKept = $state.raw<{ attachments?: ContextAttachments }>({});

	let activeConv = $derived(chatStore.activeConversation);

	// Live moons take their persona from the active conversation (cleared on leave).
	$effect(() => {
		uiStore.setPersonaId(characterStore.find(activeConv?.characterKey)?.look ?? null);
	});
	onDestroy(() => uiStore.setPersonaId(null));
	let messages = $derived(chatStore.activeMessages);
	/** Sent messages that are being changed, as they stand there now. One that is as it was has its card already. */
	const changing = $derived(
		messages.flatMap(({ id, content }) => {
			const now = chatStore.edits[id];
			return now === undefined || now === content ? [] : [now];
		})
	);
	const hasNewer = $derived(Boolean(activeConv && chatStore.hasNewerMessages[activeConv.id]));
	/** The reply that can be written anew. Further back there is none, because the last one is not on screen. */
	let lastAssistantId = $derived(
		hasNewer ? undefined : messages.findLast((message) => message.role === 'assistant')?.id
	);
	let lastMessage = $derived(messages[messages.length - 1]);
	// `isThinking` flips off as soon as the stream opens, before any token arrives. Keep
	// the typing bubble up until the reply has content (or a status line) to show.
	let emptyAssistantShellId = $derived(
		chatStore.isStreamingHere &&
			lastMessage?.role === 'assistant' &&
			!lastMessage.content &&
			!lastMessage.status
			? lastMessage.id
			: null
	);
	let awaitingFirstToken = $derived(chatStore.isThinkingHere || emptyAssistantShellId !== null);
	let hasConversationMessages = $derived(messages.some((message) => message.role !== 'system'));
	let showStarterPrompts = $derived(
		!chatStore.isThinkingHere &&
			!chatStore.isStreamingHere &&
			!messages.some((message) => message.role === 'user')
	);
	let showDailyContinuity = $derived(
		!dailyPromptDismissed &&
			settingsStore.proactiveCheckInsEnabled &&
			dailyContinuity !== null &&
			(settingsStore.proactiveCheckInFrequency !== 'weekdays' ||
				![0, 6].includes(new Date().getDay())) &&
			isPreferredContinuityTime()
	);

	const starterPrompts = [
		chatTexts.chat.starterUnload,
		chatTexts.chat.starterPlan,
		chatTexts.chat.starterReflect,
		chatTexts.chat.starterListen
	];

	function isPreferredContinuityTime() {
		const hour = new Date().getHours();
		if (settingsStore.proactiveCheckInTime === 'morning') return hour < 12;
		if (settingsStore.proactiveCheckInTime === 'afternoon') return hour >= 12 && hour < 17;
		return hour >= 17;
	}

	const threadScroll = createThreadScroll({
		getContainer: () => scrollContainer,
		getContent: () => threadContent,
		isActive: () => true
	});
	const {
		scrollToBottom,
		handleMessagesScroll,
		loadEarlierMessages,
		loadLaterMessages,
		goToNewest
	} = threadScroll;
	createVoicePlayback();

	// The open conversation is part of the address, so a reload or a link comes back to it.
	// Also when the page is open already and only the address changes, for example from the search.
	/** The address leads somewhere, and only then says where we are. The router cannot change it before the page has started, either. */
	let hasArrived = $state(false);
	let journeys = 0;
	afterNavigate(travel);
	async function travel() {
		const journey = ++journeys;
		hasArrived = false;
		await followAddress();
		if (journey !== journeys) return;
		if (!connection.isLost) return void (hasArrived = true);
		// It goes on when the server is back, unless somebody has gone elsewhere by then.
		const from = chatStore.activeId;
		const stop = connection.onReturn(() => {
			stop();
			if (journey !== journeys) return;
			if (chatStore.activeId === from) void travel();
			else hasArrived = true;
		});
	}
	// Nobody is on the way any more once the page is left.
	$effect(() => () => void journeys++);
	async function followAddress() {
		// Not from the navigation: on the way back it knows only the address from before `showOpenAddress`.
		const address = new URLSearchParams(window.location.search);
		const conversationId = address.get('conversation');
		const messageId = address.get('message');
		if (!conversationId || (!messageId && conversationId === chatStore.activeConversation?.id)) {
			void scrollToBottom('auto');
		} else if (messageId) {
			const isShown = await threadScroll.showMessage(conversationId, messageId);
			if (isShown || connection.isLost) return;
			if (isShown === null) {
				// Anything else has been said already.
				if (chatStore.isReplyingHere) uiStore.setNotice(chatTexts.chat.stillAnswering, 'info');
				return;
			}
			uiStore.setNotice(chatTexts.chat.messageGone, 'error');
			forgetPlace();
			void scrollToBottom('auto');
		} else {
			await chatStore.openById(conversationId);
			void scrollToBottom('auto');
		}
	}
	$effect(() => {
		const id = chatStore.activeConversation?.id;
		if (!id || !hasArrived) return;
		// Only when another conversation is opened. A new address is an order to open one, not a mistake.
		untrack(showOpenAddress);
	});
	/** The address names the conversation that is on screen. */
	function showOpenAddress() {
		const id = chatStore.activeConversation?.id;
		// `page` does not know the addresses that were put there without a navigation.
		if (!id || new URLSearchParams(window.location.search).get('conversation') === id) return;
		replaceState(resolve(`/chat?conversation=${id}`), page.state);
	}

	/** Whoever goes on is not at the message any more that a search led to, nor after a reload. */
	function forgetPlace() {
		const url = new URL(window.location.href);
		if (!url.searchParams.has('message')) return;
		url.searchParams.delete('message');
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- the address that is there already
		replaceState(url, page.state);
	}

	onMount(() => {
		if (settingsStore.proactiveCheckInsEnabled && isPreferredContinuityTime()) {
			void apiJson<{ continuity?: DailyContinuity | null }>(
				`/api/daily-continuity?timeZone=${encodeURIComponent(localTimeZone())}`
			)
				.then((data) => {
					dailyContinuity = data.continuity || null;
				})
				.catch(() => {
					dailyContinuity = null;
				});
		}
	});

	onDestroy(() => {
		threadScroll.dispose();
		// Stop any speech synthesis when leaving chat
		speech.stop();
	});

	/**
	 * Sending is a request to see what comes back, also for somebody who had scrolled up. Only once the message stands there: from far back
	 * the newest ones are loaded first, and the thread moves for that.
	 */
	const followAgain = () => {
		threadScroll.stickToBottom = true;
	};
	async function handleSend(text: string, onTaken?: (conversationId: string) => void) {
		// What was chosen and not yet confirmed is meant to go along as well.
		if (multimodal?.isWaiting()) return false;
		const chosen = multimodal?.chosen();
		if (chosen) attach(chosen);
		// Something that is only shown still needs words to be about.
		const words = attachedAs;
		dailyPromptDismissed = true;
		forgetPlace();
		speech.stop(); // Stop speaking user's current speech if they type/send new message
		const doNotRemember = chatStore.doNotRememberNext;
		chatStore.doNotRememberNext = false;
		const context = attached;
		attached = null;
		const sent = await chatStore.sendMessage(text.trim() || (words ?? ''), {
			doNotRemember: doNotRemember || Boolean(context),
			onTaken: (conversationId) => {
				followAgain();
				onTaken?.(conversationId);
			},
			...context
		});
		if (!sent) attached = context;
		if (!sent) chatStore.doNotRememberNext = doNotRemember;
		return sent;
	}

	async function handleCoViewerSubmit(submission: CoViewerSubmission) {
		const { buildCoViewerPayload } = await import('$lib/chat/co-viewer-payload');
		const payload = buildCoViewerPayload(submission);
		if (!payload) return;
		const isTaken = await chatStore.sendMessage(payload.message, {
			...payload.options,
			onTaken: followAgain,
			onAccepted: closeCoViewer
		});
		// On a rejection (e.g. no vision-capable provider for a screenshot) the composer stays open with its attachments, so
		// the user can remove one or switch provider and resend; the reason shows in the chat error banner. Without a
		// connection the words stand in the thread, "not sent", and a second copy here would only be sent twice.
		if (isTaken && chatStore.error && chatStore.errorSource === 'connection') closeCoViewer();
	}

	/** Whoever closed it with the keyboard goes on where they opened it. */
	function closePanel() {
		multimodalOpen = coViewerOpen = false;
		void catchFocus('#add-something');
	}

	type Attached = { images: ImageAttachment[]; videos: VideoAttachment[]; urlContext?: UrlContext };
	/** Goes with the next message, and with that one only. */
	let attached = $state.raw<Attached | null>(null);
	/** What was chosen stays with its conversation, like the words in the field. */
	let waitingIn = $state.raw<
		Record<string, { attached: Attached | null; kept: typeof multimodalKept }>
	>({});
	const isWaitingElsewhere = $derived(
		Object.entries(waitingIn).some(
			([id, { attached, kept }]) =>
				id !== chatStore.activeConversation?.id && (attached || kept.attachments?.hasAny)
		)
	);
	let waitingFor: string | undefined;
	$effect(() => {
		const id = chatStore.activeConversation?.id;
		untrack(() => {
			if (id === waitingFor) return;
			if (waitingFor)
				waitingIn = { ...waitingIn, [waitingFor]: { attached, kept: multimodalKept } };
			// What was chosen before there was a conversation belongs to the first one.
			if (waitingFor && id)
				({ attached, kept: multimodalKept } = waitingIn[id] ?? { attached: null, kept: {} });
			waitingFor = id ?? waitingFor;
		});
	});
	const attachedAs = $derived(
		!attached
			? null
			: attached.videos.length
				? chatTexts.chat.sharedVideo
				: attached.images.length
					? chatTexts.chat.sharedImages(attached.images.length)
					: chatTexts.chat.sharedLink
	);
	$effect(() => {
		const { images = [], videos = [], urlContext } = chatStore.takenBack ?? {};
		if (!chatStore.takenBack) return;
		chatStore.takenBack = null;
		// Something may have been attached meanwhile.
		if (images.length || videos.length || urlContext) attach({ images, videos, urlContext });
	});
	/** Together with what is there already. A video goes alone, and so do the pictures that replace one. */
	function attach({ images, videos, urlContext }: Attached) {
		const before = attached;
		const all = images.length ? [] : videos.length ? videos : (before?.videos ?? []);
		const pictures = [...(before?.images ?? []), ...images];
		if (!all.length && pictures.length > MAX_CONTEXT_IMAGES) {
			uiStore.setNotice(chatTexts.chat.tooManyPictures(MAX_CONTEXT_IMAGES), 'info');
		}
		attached = {
			videos: all,
			images: all.length ? [] : pictures.slice(0, MAX_CONTEXT_IMAGES),
			urlContext: urlContext ?? before?.urlContext
		};
		multimodalKept = {};
		closePanel();
	}

	async function switchProvider(provider: ProviderName) {
		settingsStore.setProvider(provider, true);
		uiStore.setNotice(chatTexts.chat.nowAnswers(settingsStore.answering?.label ?? provider));
		await chatStore.retryLastMessage();
	}

	async function retryWithoutWebSearch() {
		if (chatStore.isWebSearchEnabled) chatStore.toggleWebSearch();
		await chatStore.retryLastMessage();
	}

	function handleSelectChat(id: string) {
		chatStore.selectConversation(id);
		historyDrawerOpen = false;
		scrollToBottom('auto');
	}

	// Dynamic title based on active companion
	let activeCompanionName = $derived(characterStore.activeCharacter.name);
</script>

<svelte:head>
	<title>{t.app.navChat} · MOONDAY</title>
</svelte:head>

<UnsavedGuard
	dirty={attached !== null ||
		Boolean(multimodalKept.attachments?.hasAny) ||
		isWaitingElsewhere ||
		(!coViewerOpen && (coViewerText.trim() !== '' || Boolean(coViewerKept.attachments?.hasAny)))}
/>
<div class="relative flex min-h-0 flex-1 flex-col gap-4 overflow-hidden md:flex-row">
	{#if historyPanelOpen}
		<aside
			class="ambient-panel hidden min-h-0 w-[280px] flex-shrink-0 overflow-hidden rounded-[2rem] xl:block"
			aria-label={chatTexts.chat.history}
		>
			<ConversationHistory onSelect={handleSelectChat} />
		</aside>
	{/if}

	<!-- Center Chat Message Window -->
	<div
		class="ambient-panel flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-none border-x-0 border-t-0 p-3 md:rounded-[2rem] md:border-x md:border-t md:p-5 short:rounded-none short:border-0 short:p-2"
	>
		<!-- Chat header -->
		<ChatHeader
			{activeConv}
			{activeCompanionName}
			bind:historyPanelOpen
			bind:drawerOpen
			bind:breatheOpen={uiStore.breatheOpen}
			onSummary={() => chatStore.createConversationArtifacts()}
			bind:historyDrawerOpen
		/>

		<ChatNotices
			onRetry={() => chatStore.retryLastMessage()}
			onSwitchProvider={switchProvider}
			onRetryWithoutWebSearch={retryWithoutWebSearch}
		/>

		<ChatThread
			{activeConv}
			{messages}
			{activeCompanionName}
			{awaitingFirstToken}
			{emptyAssistantShellId}
			{hasConversationMessages}
			{lastAssistantId}
			{showStarterPrompts}
			continuity={showDailyContinuity ? dailyContinuity : null}
			{starterPrompts}
			onSend={handleSend}
			onOpenCoViewer={() => (coViewerOpen = true)}
			onDismissDailyPrompt={() => (dailyPromptDismissed = true)}
			onLoadEarlier={loadEarlierMessages}
			onLoadLater={loadLaterMessages}
			onToNewest={() => {
				forgetPlace();
				return goToNewest();
			}}
			bind:scrollContainer
			bind:threadContent
			onscroll={handleMessagesScroll}
		/>

		<!-- Chat Input Area -->
		<div
			class="mt-2 max-h-[62dvh] shrink-0 overflow-y-auto pt-3 short:mt-0 short:max-h-[70dvh] short:p-[2px]"
		>
			<!-- Loaded when they are first wanted. -->
			{#if multimodalOpen}
				{#await import('$lib/components/MultimodalContextComposer.svelte') then { default: Composer }}
					<!-- Another conversation has pictures of its own. -->
					{#key multimodalKept}
						<Composer
							bind:this={multimodal}
							kept={multimodalKept}
							onReady={attach}
							onClose={() => {
								// What was cancelled is not wanted later. Only another panel makes room for a while.
								multimodalKept = {};
								closePanel();
							}}
						/>
					{/key}
				{:catch}
					<Trouble text={chatTexts.chat.composerNotLoaded} onRetry={() => location.reload()} />
				{/await}
			{/if}
			{#if coViewerOpen}
				{#await import('$lib/components/CoViewerComposer.svelte') then { default: Composer }}
					<Composer
						bind:content={coViewerText}
						kept={coViewerKept}
						onSubmit={handleCoViewerSubmit}
						onClose={closePanel}
						isWaiting={chatStore.isBusy}
					/>
				{:catch}
					<Trouble text={chatTexts.chat.composerNotLoaded} onRetry={() => location.reload()} />
				{/await}
			{/if}
			<PinnedSupport
				bind:isShown={isSupportPinned}
				written={[written, coViewerOpen ? coViewerText : '', ...changing].join('\n')}
			/>
			<ChatInput
				bind:written
				onSend={handleSend}
				attached={attached &&
					chatTexts.chat.attachedNow(
						attached.images.length,
						attached.videos.length,
						Boolean(attached.urlContext)
					)}
				onDetach={() => {
					attached = null;
					void catchFocus('#message');
				}}
				isThinking={chatStore.isThinkingHere || chatStore.isStreamingHere}
				isWaiting={chatStore.isAnsweringElsewhere}
				doNotRemember={chatStore.doNotRememberNext}
				onToggleDoNotRemember={() => (chatStore.doNotRememberNext = !chatStore.doNotRememberNext)}
				onAddContext={() => {
					coViewerOpen = false;
					multimodalOpen = !multimodalOpen;
				}}
				onAddCoViewer={() => {
					multimodalOpen = false;
					coViewerOpen = !coViewerOpen;
				}}
			/>
			<!-- In a window without height it is next to the navigation. What stands above the field leads there as well. -->
			{#if !isSupportPinned}
				<p class="mt-2 text-center text-xs text-slate-gray short:hidden">
					<SupportLink class="hover:text-pale-silver" />
				</p>
			{/if}
		</div>
	</div>

	<MobileHistoryDrawer bind:open={historyDrawerOpen} onSelect={handleSelectChat} />

	<!-- Right Drawer (Remembered Context / Memories & Settings Drawer) -->
	{#if drawerWanted}
		{#await import('$lib/components/chat/CompanionContextDrawer.svelte')}
			<div class="absolute top-16 right-4 z-10"><Waiting /></div>
		{:then { default: ContextDrawer }}
			<ContextDrawer
				bind:open={drawerOpen}
				{activeConv}
				{activeCompanionName}
				onClearChat={() => (clearChatDialogOpen = true)}
			/>
		{:catch}
			<Trouble
				text={chatTexts.chat.composerNotLoaded}
				onRetry={() => location.reload()}
				class="absolute inset-x-3 top-3 z-10"
			/>
		{/await}
	{/if}
</div>

<Dialog
	bind:open={clearChatDialogOpen}
	title={chatTexts.chat.clearTitle}
	description={chatTexts.chat.clearDescription}
	variant="destructive"
	confirmLabel={chatTexts.chat.clearConfirm}
	onconfirm={async () => {
		if (activeConv) await chatStore.deleteConversation(activeConv.id);
		drawerOpen = false;
	}}
/>
