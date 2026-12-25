import { tick } from 'svelte';
import { chatStore } from '$lib/stores/chat.svelte';

// How close to the bottom still counts as "following along".
const STICK_TO_BOTTOM_PX = 80;

interface ThreadScrollOptions {
	getContainer: () => HTMLDivElement | null;
	getContent: () => HTMLDivElement | null;
	isActive: () => boolean;
}

/**
 * Scroll behaviour for the chat thread. Must be called during component
 * initialisation because it registers `$effect`s.
 */
export function createThreadScroll({ getContainer, getContent, isActive }: ThreadScrollOptions) {
	// Deliberately not $state: this is read inside the scroll effect below, and
	// making it reactive would re-run that effect every time the reader scrolls.
	let stickToBottom = true;
	// Hydrated history can arrive after the first paint. An initial smooth scroll
	// races the visual layout/font settling and can leave the capture (or a user)
	// partway through the history. Pin the first populated view immediately; later
	// messages retain the gentler smooth behavior.
	let hasCompletedInitialScroll = false;
	let scrollFrame: number | null = null;
	/** Until when a scroll is this code's own and says nothing about the reader. */
	let ownScrollUntil = 0;

	function isNearBottom() {
		const scrollContainer = getContainer();
		if (!scrollContainer) return true;
		return (
			scrollContainer.scrollHeight - scrollContainer.scrollTop - scrollContainer.clientHeight <
			STICK_TO_BOTTOM_PX
		);
	}

	/** The newest message; or the top, while nobody has said anything and there is only the greeting. */
	const newest = (scrollContainer: HTMLElement) =>
		chatStore.activeMessages.some(({ role }) => role === 'user') ? scrollContainer.scrollHeight : 0;

	function handleMessagesScroll() {
		if (scrollFrame !== null) return;
		scrollFrame = requestAnimationFrame(() => {
			scrollFrame = null;
			if (performance.now() < ownScrollUntil && !isNearBottom()) return;
			// The end of what is loaded is not the end of the conversation.
			stickToBottom = isNearBottom() && !chatStore.hasNewerMessages[chatStore.activeId ?? ''];
		});
	}

	/**
	 * Changes what is loaded without moving what the reader looks at: the first message on screen stays where it
	 * is, whatever is added or taken away around it.
	 */
	async function withoutMoving(change: (conversationId: string) => Promise<unknown>) {
		const container = getContainer();
		const conversationId = chatStore.activeId;
		if (!container || !conversationId) return;
		const { top: edge } = container.getBoundingClientRect();
		const row = [...container.querySelectorAll<HTMLElement>('[data-message-id]')].find(
			(candidate) => candidate.getBoundingClientRect().bottom > edge
		);
		const id = row?.dataset.messageId;
		const before = row?.getBoundingClientRect().top ?? 0;
		stickToBottom = false;
		await change(conversationId);
		await tick();
		if (!id || chatStore.activeId !== conversationId) return;
		// Rows get their real height only when they are near, so it is corrected once more.
		for (let round = 0; round < 2; round++) {
			const same = container.querySelector(`[data-message-id="${CSS.escape(id)}"]`);
			if (same) container.scrollTop += same.getBoundingClientRect().top - before;
			await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
		}
	}
	const loadEarlierMessages = () => withoutMoving((id) => chatStore.loadOlderMessages(id));
	const loadLaterMessages = () => withoutMoving((id) => chatStore.loadNewerMessages(id));

	async function goToNewest() {
		if (chatStore.activeId && (await chatStore.loadNewest(chatStore.activeId))) {
			await scrollToBottom('auto');
		}
	}

	// Auto-scroll to bottom of chat
	async function scrollToBottom(behavior: 'auto' | 'smooth' = 'smooth') {
		await tick();
		if (getContainer()) {
			// The JS `behavior` option overrides the CSS scroll-behavior that the
			// reduced-motion block resets, so honour the preference explicitly.
			const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
			const pinToBottom = () => {
				const scrollContainer = getContainer();
				if (!scrollContainer) return;
				if (behavior === 'auto' || reduceMotion) {
					// Directly assigning scrollTop is deterministic even when a late
					// child render changes scrollHeight between layout passes.
					scrollContainer.scrollTop = newest(scrollContainer);
				} else {
					ownScrollUntil = performance.now() + 1_500;
					scrollContainer.scrollTo({
						top: newest(scrollContainer),
						behavior: 'smooth'
					});
				}
				stickToBottom = true;
			};

			pinToBottom();
			if (behavior === 'auto' || reduceMotion) {
				// Hydration, Markdown parsing, and webfont layout can settle in
				// separate frames. Re-pin once more after the next layout pass.
				await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
				pinToBottom();
			}
		}
	}

	// Trigger scrolling when messages change or content of last message updates, or AI is thinking/streaming
	$effect(() => {
		if (!isActive()) return;
		const messages = chatStore.activeMessages;
		const lastContent = messages[messages.length - 1]?.content;
		if (messages.length > 0 || chatStore.isThinkingHere || lastContent) {
			// Never yank someone back who has scrolled up to re-read an earlier reply.
			if (!stickToBottom) return;
			// Instant while streaming: starting a fresh smooth animation on every frame
			// makes each one interrupt the last, which is what reads as scroll jank.
			const behavior = chatStore.isStreamingHere || !hasCompletedInitialScroll ? 'auto' : 'smooth';
			hasCompletedInitialScroll = true;
			scrollToBottom(behavior);
		}
	});

	// Message rows use `content-visibility: auto` with a 160px size estimate, so the
	// first pin to the bottom is computed against estimated heights. When the rows
	// actually render they grow and the thread is left partway, with the top message
	// cut off under the header. Re-pin whenever the content resizes while the reader
	// is still following along (also covers late Markdown, fonts and images).
	$effect(() => {
		const threadContent = getContent();
		if (!threadContent || typeof ResizeObserver === 'undefined') return;
		const observer = new ResizeObserver(() => {
			const scrollContainer = getContainer();
			if (stickToBottom && scrollContainer) {
				scrollContainer.scrollTop = newest(scrollContainer);
			}
		});
		observer.observe(threadContent);
		const container = getContainer();
		if (!container) return () => observer.disconnect();
		// It gets smaller as well: a longer message is typed, a panel opens, a phone is turned.
		observer.observe(container);
		const readerScrolls = () => (ownScrollUntil = 0);
		const signs = ['wheel', 'touchmove', 'pointerdown', 'keydown'] as const;
		for (const sign of signs) container.addEventListener(sign, readerScrolls, { passive: true });
		return () => {
			observer.disconnect();
			for (const sign of signs) container.removeEventListener(sign, readerScrolls);
		};
	});

	// Webfonts land after the first paint and change line metrics, so the list can
	// grow past the position the initial auto-scroll aimed at. Re-pin once they are
	// applied, otherwise a slow font load leaves the newest message short of the bottom.
	$effect(() => {
		void document.fonts?.ready.then(() => {
			if (stickToBottom) void scrollToBottom('auto');
		});
	});

	/**
	 * Brings one message into view and gives it the focus, so that a reader with a screen reader or a keyboard
	 * is there as well. Rows get their real height only when they are near, so it is aimed at twice.
	 */
	async function showMessage(id: string): Promise<boolean> {
		stickToBottom = false;
		await tick();
		const find = () =>
			getContainer()?.querySelector<HTMLElement>(`[data-message-id="${CSS.escape(id)}"]`);
		if (!find()) return false;
		for (let round = 0; round < 2; round++) {
			find()?.scrollIntoView({ behavior: 'auto', block: 'center' });
			await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
		}
		find()?.focus({ preventScroll: true });
		return true;
	}

	function dispose() {
		if (scrollFrame !== null) cancelAnimationFrame(scrollFrame);
	}

	return {
		get stickToBottom() {
			return stickToBottom;
		},
		set stickToBottom(value: boolean) {
			stickToBottom = value;
		},
		handleMessagesScroll,
		scrollToBottom,
		showMessage,
		loadEarlierMessages,
		loadLaterMessages,
		goToNewest,
		dispose
	};
}
