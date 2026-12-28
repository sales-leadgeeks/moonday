import { tick, untrack } from 'svelte';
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
	/** Where the thread stood last. Only somebody who reads moves it up; more words only make it longer. */
	let lastTop = 0;
	/** Until when somebody is on their way up. Near the end they are only beginning to. */
	let goingUpUntil = 0;
	const GOING_UP_MS = 300;
	/** The conversation in which one message is being looked for. Until it is there, nothing else moves the thread. */
	let lookingIn: string | null = null;
	const isLooking = () => lookingIn !== null && lookingIn === chatStore.activeId;

	function isNearBottom() {
		const scrollContainer = getContainer();
		if (!scrollContainer) return true;
		return (
			scrollContainer.scrollHeight - scrollContainer.scrollTop - scrollContainer.clientHeight <
			STICK_TO_BOTTOM_PX
		);
	}

	/** The conversation whose last reply was written while somebody read along. */
	let readAlong: string | null = null;

	/** The newest message; or the top, while nobody has said anything and there is only the greeting. */
	function newest(scrollContainer: HTMLElement): number {
		if (!chatStore.activeMessages.some(({ role }) => role === 'user')) return 0;
		const end = scrollContainer.scrollHeight - scrollContainer.clientHeight;
		if (readAlong === null || readAlong !== chatStore.activeId) return end;
		// Suggestions and memories come under a reply that is being read. They must not push it off the screen.
		const last = [...scrollContainer.querySelectorAll('[data-message-id]')].at(-1);
		if (!last) return end;
		const top = scrollContainer.scrollTop;
		const itsBeginning =
			top + last.getBoundingClientRect().top - scrollContainer.getBoundingClientRect().top;
		const target = Math.min(end, itsBeginning);
		// A long one stays where it is being read. One that nearly fits is shown from its first line.
		return top - target > scrollContainer.clientHeight / 4 ? top : target;
	}

	function pin(scrollContainer: HTMLElement) {
		scrollContainer.scrollTop = newest(scrollContainer);
		lastTop = scrollContainer.scrollTop;
	}

	function handleMessagesScroll() {
		if (scrollFrame !== null) return;
		scrollFrame = requestAnimationFrame(() => {
			scrollFrame = null;
			const top = getContainer()?.scrollTop ?? 0;
			const wentUp = top < lastTop;
			lastTop = top;
			if (performance.now() < goingUpUntil || isLooking()) return;
			// The end of what is loaded is not the end of the conversation.
			if (isNearBottom()) {
				stickToBottom = !chatStore.hasNewerMessages[chatStore.activeId ?? ''];
			} else if (wentUp) {
				stickToBottom = false;
			}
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
		readAlong = null;
		if (chatStore.activeId && (await chatStore.loadNewest(chatStore.activeId))) {
			await scrollToBottom('auto');
		}
	}

	// Auto-scroll to bottom of chat
	async function scrollToBottom(behavior: 'auto' | 'smooth' = 'smooth') {
		await tick();
		if (getContainer() && !isLooking()) {
			// The JS `behavior` option overrides the CSS scroll-behavior that the
			// reduced-motion block resets, so honour the preference explicitly.
			const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
			const pinToBottom = () => {
				const scrollContainer = getContainer();
				if (!scrollContainer) return;
				if (behavior === 'auto' || reduceMotion) {
					// Directly assigning scrollTop is deterministic even when a late
					// child render changes scrollHeight between layout passes.
					pin(scrollContainer);
				} else {
					// The field has just become smaller again, and the browser moved the thread up for it. Nobody did that by hand.
					lastTop = scrollContainer.scrollTop;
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
				// Unless somebody has begun to read further up in between.
				if (stickToBottom) pinToBottom();
			}
		}
	}

	$effect(() => {
		// Whoever comes back to a conversation begins at its end again.
		void chatStore.activeId;
		readAlong = null;
	});
	let isBeingWritten = false;
	$effect(() => {
		if (chatStore.isThinkingHere || chatStore.isStreamingHere) {
			isBeingWritten = true;
			readAlong = null;
		} else if (isBeingWritten) {
			isBeingWritten = false;
			readAlong = untrack(() => chatStore.activeId);
		}
	});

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
		let height = getContainer()?.clientHeight ?? 0;
		const observer = new ResizeObserver(() => {
			const scrollContainer = getContainer();
			if (!stickToBottom || !scrollContainer || isLooking()) return;
			const lost = height - scrollContainer.clientHeight;
			height = scrollContainer.clientHeight;
			// A growing message field takes its room from below, so what stood right above it stays there.
			if (lost > 0 && readAlong !== null) scrollContainer.scrollTop += lost;
			pin(scrollContainer);
		});
		observer.observe(threadContent);
		const container = getContainer();
		if (!container) return () => observer.disconnect();
		// It gets smaller as well: a longer message is typed, a panel opens, a phone is turned.
		observer.observe(container);
		const listening = new AbortController();
		const on = <Name extends keyof HTMLElementEventMap>(
			name: Name,
			listener: (event: HTMLElementEventMap[Name]) => void
		) => container.addEventListener(name, listener, { passive: true, signal: listening.signal });
		/** While a reply is written, the end moves on with every word. It must not pull back who wants to read the beginning. */
		const readerGoesUp = () => {
			if (container.scrollTop <= 0) return;
			stickToBottom = false;
			goingUpUntil = performance.now() + GOING_UP_MS;
		};
		let finger = 0;
		on('wheel', ({ deltaY }) => {
			if (deltaY < 0) readerGoesUp();
		});
		on('touchstart', ({ touches }) => (finger = touches[0].clientY));
		on('touchmove', ({ touches }) => {
			const { clientY } = touches[0];
			if (clientY > finger) readerGoesUp();
			finger = clientY;
		});
		on('keydown', ({ key, target, shiftKey }) => {
			const isWriting = target instanceof HTMLElement && target.closest('textarea, input');
			const isUp = /^(?:ArrowUp|PageUp|Home)$/.test(key) || (key === ' ' && shiftKey);
			if (isUp && !isWriting) readerGoesUp();
		});
		return () => {
			observer.disconnect();
			listening.abort();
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
	 * Opens a conversation at one message, brings that into view and gives it the focus, so that a reader with a screen reader or a
	 * keyboard is there as well. Rows get their real height only when they are near, so it is aimed at twice.
	 */
	async function showMessage(conversationId: string, id: string): Promise<boolean | null> {
		lookingIn = conversationId;
		try {
			const isThere = await chatStore.openAtMessage(conversationId, id);
			if (!isThere) return isThere;
			stickToBottom = false;
			await tick();
			const find = () =>
				getContainer()?.querySelector<HTMLElement>(`[data-message-id="${CSS.escape(id)}"]`);
			// Somebody may have gone elsewhere in the meantime, and does not miss it.
			if (!find()) return chatStore.activeId !== conversationId;
			for (let round = 0; round < 2; round++) {
				find()?.scrollIntoView({ behavior: 'auto', block: 'center' });
				await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
			}
			find()?.focus({ preventScroll: true });
			return true;
		} finally {
			if (lookingIn === conversationId) lookingIn = null;
		}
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
