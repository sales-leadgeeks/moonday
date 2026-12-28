import { t } from '$lib/i18n';
import type { UsedMemory } from '$lib/types/memory';
import { SvelteDate, SvelteSet } from 'svelte/reactivity';
import {
	ApiRequestError,
	apiRequest,
	apiSend,
	describeError,
	isAbortError,
	isNetworkError,
	watchServer
} from '$lib/api/client';
import { arrived, forgetUnsent, keepUnsent } from '$lib/chat/unsent';
import {
	ConversationStore,
	LOOK_AGAIN_MS,
	LOOKS,
	pickSessionFields,
	waitFor
} from '$lib/chat/conversation-store.svelte';
import {
	consumeChatStream,
	createReplyTokenBatcher,
	parseUsedMemories,
	SAFETY_GENTLE_MS,
	type DoneEvent,
	type StartEvent
} from '$lib/chat/reply-stream';
import { sharedContextFor } from '$lib/chat/shared-context';
import type { ChatMessage, PendingMemory, SendMessageOptions } from '$lib/chat/types';
import { isAboutDanger } from './support.svelte';
import { askBeforeClosing } from '$lib/auth/leaving';
import { uiStore } from '$lib/stores/ui.svelte';
import { localTimeZone } from '$lib/time/day';
import { characterStore } from './character.svelte';
import { settingsStore } from './settings.svelte';

export { SAFETY_GENTLE_MS };
export type {
	ChatMessage,
	Conversation,
	ConversationArtifacts,
	PendingMemory,
	SendMessageOptions
} from '$lib/chat/types';

/** No reply takes longer than that, and how often this page looks whether one has come. */
const STILL_WRITING_MS = 120_000;
/** The server has messages of this conversation that are not on this screen. */
const MOVED_ON = 'CONVERSATION_MOVED_ON';

function lastIndexOfRole(messages: ChatMessage[], role: ChatMessage['role']): number {
	return messages.findLastIndex((message) => message.role === role);
}

/** Sends messages and generates replies. One reply runs at a time. */
export class ChatStore extends ConversationStore {
	isThinking = $state<boolean>(false);
	isStreaming = $state<boolean>(false);
	isRerolling = $state<boolean>(false);
	isWebSearchEnabled = $state<boolean>(false);
	/** What the last reply was given, and the conversation it was written in. */
	usedMemories = $state<UsedMemory[]>([]);
	private usedIn = $state<string | null>(null);
	/** Messages that are being changed, by their ID. The words stay here until the server has taken them. */
	edits = $state<Record<string, string>>({});
	constructor() {
		super();
		askBeforeClosing(() => this.isEditingSomething());
	}
	private isEditingSomething = () =>
		Object.values(this.messages)
			.flat()
			.some(({ id, content }) => (this.edits[id] ?? content) !== content);
	private failedEditId: string | null = null;
	/** The next message is not looked through for things to remember. */
	doNotRememberNext = $state(false);
	pendingMemories = $state<PendingMemory[]>([]);
	/**
	 * Options of the last send (attachments, co-viewer mode, privacy choice), so a
	 * retry resends the same request. Session-only: never persisted or serialised.
	 */
	private lastSent: { userMessageId: string; options: SendMessageOptions } | null = null;
	/** The same for messages that could not be sent and wait for another try. */
	// eslint-disable-next-line svelte/prefer-svelte-reactivity -- nothing on the screen depends on it
	private readonly waiting = new Map<string, SendMessageOptions>();
	/** What went along with a message that is changed before it is sent. It goes along with the next one again. */
	takenBack = $state.raw<SendMessageOptions | null>(null);
	private replyConversationId = $state<string | null>(null);
	private replyController: AbortController | null = null;
	/** What the server calls the reply in progress, and its answer to "Stop". */
	private replyId: string | null = null;
	private stopped: Promise<unknown> | null = null;
	/** The reply that this page has just seen being written to its end. */
	justAnswered = $state.raw<string | null>(null);
	/** Messages whose support bar was put away. The card under each of them stays. */
	readonly supportPutAway = new SvelteSet<string>();
	/** A message is on its way to its conversation, which may still be loading. */
	private isPreparing = false;
	/** Counts replies. Suggestions may arrive while the next one is being written, and stay until that one has its own. */
	private turn = 0;
	private replyEnded: Promise<unknown> = Promise.resolve();
	private isCheckingArrival = false;

	get isBusy(): boolean {
		return this.isThinking || this.isStreaming || this.isRerolling;
	}

	/** Whether the reply that is being written is one in the open conversation. Another one is not its business. */
	private isHere = $derived(
		this.replyConversationId === null || this.replyConversationId === this.activeId
	);
	isThinkingHere = $derived(this.isThinking && this.isHere);
	isStreamingHere = $derived(this.isStreaming && this.isHere);
	isReplyingHere = $derived(this.isBusy && this.replyConversationId === this.activeId);
	/** There is one voice: while it answers somewhere else, nothing can be sent here. */
	isAnsweringElsewhere = $derived(this.isBusy && !this.isHere);
	/** The memories behind the last reply, where that reply is. */
	memoriesUsedHere = $derived(this.usedIn === this.activeId ? this.usedMemories : []);

	/** The last message is stored but has no reply: the provider failed, or the reply was stopped. */
	awaitsReply = $derived.by(() => {
		const last = this.activeMessages.at(-1);
		// Further back, an answer may well come next.
		if (this.activeId && this.hasNewerMessages[this.activeId]) return false;
		return (
			!this.isThinkingHere && !this.isStreamingHere && last?.role === 'user' && !!last.persisted
		);
	});

	/** The user's messages this page has sent. It knows how their replies went. */
	private readonly sentHere = new SvelteSet<string>();
	isLookingForReply = $state(false);

	/**
	 * A message without a reply, sent a moment ago by a page that was closed or loaded again since: the server may still be
	 * writing. Looks a few times before anybody is told that nothing came.
	 */
	async lookForReply() {
		const id = this.activeId;
		const last = this.activeMessages.at(-1);
		if (!id || !last || this.isLookingForReply || this.sentHere.has(last.id)) return;
		if (Date.now() - Date.parse(last.createdAt) > STILL_WRITING_MS) return;
		this.isLookingForReply = true;
		try {
			for (let round = 0; round < LOOKS; round++) {
				await waitFor(LOOK_AGAIN_MS);
				if (this.activeId !== id || !this.awaitsReply) return;
				await this.refreshConversation(id);
			}
		} finally {
			this.isLookingForReply = false;
			this.sentHere.add(last.id);
		}
	}

	protected override isReplying(conversationId: string): boolean {
		return this.isBusy && this.replyConversationId === conversationId;
	}

	toggleWebSearch() {
		this.isWebSearchEnabled = !this.isWebSearchEnabled;
	}

	/** Takes a memory off the list of this reply and lets it come up less from now on. */
	async markMemoryNotRelevant(id: string) {
		const before = this.usedMemories;
		this.usedMemories = before.filter((memory) => memory.id !== id);
		try {
			await apiSend('/api/memories/not-relevant', { method: 'POST', body: { id } });
			uiStore.setNotice(t.notices.lessOften, 'info');
		} catch (error) {
			this.usedMemories = before;
			uiStore.setNotice(describeError(error, t.privacy.unreachable), 'error');
		}
	}

	dismissPendingMemory(memory: PendingMemory) {
		this.pendingMemories = this.pendingMemories.filter((candidate) => candidate !== memory);
	}

	/** A reply that is being written into it ends first. */
	override async deleteConversation(id: string) {
		if (this.isReplying(id)) {
			this.stopReply();
			await this.replyEnded;
		}
		return super.deleteConversation(id);
	}

	/**
	 * Merge `updates` into a user message of `conversationId`: the one with
	 * `userMessageId` when it is given, otherwise the most recent user message.
	 * A given ID that isn't found is a no-op, so emotion data never
	 * land on some other message.
	 */
	private updateUserMessageIn(
		conversationId: string,
		userMessageId: string | undefined,
		updates: Partial<ChatMessage>
	) {
		const msgs = this.messages[conversationId] || [];
		const idx = userMessageId
			? msgs.findIndex((m) => m.id === userMessageId)
			: lastIndexOfRole(msgs, 'user');
		if (idx === -1 || msgs[idx].role !== 'user') return;
		msgs[idx] = { ...msgs[idx], ...updates };
		this.messages[conversationId] = [...msgs];
	}

	private adoptServerIds(
		localConversationId: string,
		conversationId: string,
		localUserMessageId: string,
		userMessageId: string
	) {
		if (localConversationId !== conversationId) {
			const conversation = this.conversations.find((item) => item.id === localConversationId);
			if (conversation) conversation.id = conversationId;
			// The one it was written in is gone, deleted somewhere else, and so is what was said there.
			this.messages[conversationId] = (this.messages[localConversationId] || []).filter(
				({ id }) => id === localUserMessageId
			);
			uiStore.setNotice(t.notices.conversationWasGone);
			delete this.messages[localConversationId];
			if (this.activeId === localConversationId) this.activeId = conversationId;
			this.replyConversationId = conversationId;
		}
		this.sentHere.add(userMessageId);
		this.renameLastSent(localUserMessageId, userMessageId);
		this.updateUserMessageIn(conversationId, localUserMessageId, {
			id: userMessageId,
			persisted: true
		});
	}

	/** The conversation a message goes to, whichever is opened in the meantime, with its end on screen. */
	private async whereToSend(): Promise<string | null> {
		// A list that is still on its way would take the place of what is said meanwhile.
		await this.loading;
		if (!this.activeId) await this.createNewConversation();
		const id = this.activeId;
		return id && (this.openAtItsEnd() || (await this.loadNewest(id))) ? id : null;
	}
	private openAtItsEnd(): string | null {
		const id = this.activeId;
		return id && this.messages[id] && !this.hasNewerMessages[id] ? id : null;
	}

	/** What was shared with the last message goes with it when it is answered again. */
	private renameLastSent(localId: string, id: string) {
		if (this.supportPutAway.has(localId)) this.supportPutAway.add(id);
		if (this.lastSent?.userMessageId === localId) {
			this.lastSent = { ...this.lastSent, userMessageId: id };
		}
	}
	private sharedWith(messageId: string) {
		if (this.lastSent?.userMessageId !== messageId) return {};
		const { coViewerMode, images, videos, urlContext } = this.lastSent.options;
		return { coViewerMode, images, videos, urlContext };
	}

	/** Sends a message and streams the reply. Resolves `false` when nothing could be sent at all. */
	async sendMessage(content: string, options: SendMessageOptions = {}): Promise<boolean> {
		if (!content.trim() || this.isBusy || this.isPreparing) return false;
		this.isPreparing = true;
		const here = this.isLoading ? null : this.openAtItsEnd();
		const conversationId = here ?? (await this.whereToSend());
		this.isPreparing = false;
		if (!conversationId || this.isBusy) return false;

		const sharedContext = sharedContextFor(options);
		const userMsg: ChatMessage = {
			id: crypto.randomUUID(),
			role: 'user',
			content,
			...(options.doNotRemember ? { doNotRemember: true } : {}),
			...(sharedContext.length ? { sharedContext } : {}),
			createdAt: new SvelteDate().toISOString()
		};
		this.messages[conversationId] = [...(this.messages[conversationId] || []), userMsg];
		this.lastSent = { userMessageId: userMsg.id, options };
		// The page may be closed before anybody answers. Until the server has it, it is kept here.
		uiStore.keepsWords = keepUnsent(
			conversationId,
			{ ...userMsg, mayHaveArrived: true },
			this.messages[conversationId].findLast(({ persisted }) => persisted)?.id ?? null
		);
		options.onTaken?.(conversationId);
		let startedUserMessageId: string | undefined;
		/** The one this message begins. */
		const turn = this.turn + 1;

		await this.reply({
			conversationId,
			body: {
				message: content,
				doNotRemember: options.doNotRemember,
				coViewerMode: options.coViewerMode,
				images: options.images,
				videos: options.videos,
				urlContext: options.urlContext
			},
			assistantMessageId: crypto.randomUUID(),
			mode: 'append',
			followServerConversationId: true,
			resolveUserMessageId: () => startedUserMessageId ?? userMsg.id,
			onAccepted: options.onAccepted,
			onStart: (data, ctx) => {
				const before = data.previousMessageId;
				if (before && !this.messages[conversationId]?.some(({ id }) => id === before)) {
					// Written on another device. It is shown once this reply is there.
					this.noteMissed(data.conversationId);
				}
				startedUserMessageId =
					typeof data.userMessageId === 'string' ? data.userMessageId : undefined;
				forgetUnsent(conversationId, userMsg.id);
				// Re-keys this.messages before any token is applied; the helpers follow the new key.
				this.adoptServerIds(conversationId, data.conversationId, userMsg.id, data.userMessageId);
				if (typeof data.conversationId === 'string') ctx.setConversationId(data.conversationId);
				if (typeof data.conversationTitle === 'string' && data.conversationTitle) {
					this.setLocalTitle(data.conversationId, data.conversationTitle);
				}
			},
			onDone: (data, streamConversationId) => {
				const doneConversationId = data.conversationId || streamConversationId;
				if (Array.isArray(data.pendingMemories)) {
					const fresh = data.pendingMemories.map(
						(memory: Omit<PendingMemory, 'sourceConversationId' | 'sourceMessageId'>) => ({
							...memory,
							sourceConversationId: doneConversationId,
							sourceMessageId: data.userMessageId || '',
							arrivedIn: this.turn
						})
					);
					const isLate = this.turn !== turn;
					this.pendingMemories = [
						...fresh,
						...this.pendingMemories.filter(({ arrivedIn }) => isLate || arrivedIn === turn)
					];
				}
				this.takeNews(doneConversationId, data);
			},
			failure: t.errors.messageNotSent
		});
		return true;
	}

	/** What a reply says about its conversation: whom the next message is meant for, and maybe a title. */
	private takeNews(conversationId: string, { conversationTitle, isKeptLocal = false }: DoneEvent) {
		this.conversations = this.conversations.map((conversation) =>
			conversation.id === conversationId ? { ...conversation, isKeptLocal } : conversation
		);
		if (typeof conversationTitle !== 'string' || !conversationTitle) return;
		this.setLocalTitle(conversationId, conversationTitle);
		this.sync?.announceChange(conversationId);
	}

	private setLocalTitle(conversationId: string, title: string) {
		const conversation = this.conversations.find((candidate) => candidate.id === conversationId);
		if (conversation) conversation.title = title;
	}

	/** Whether the conversation went on after one of the user's messages. */
	wentOnAfter(messageId: string): boolean {
		if (this.activeId && this.hasNewerMessages[this.activeId]) return true;
		const last = lastIndexOfRole(this.activeMessages, 'user');
		return this.activeMessages[last]?.id !== messageId;
	}

	startEdit({ id, content }: Pick<ChatMessage, 'id' | 'content'>) {
		this.edits[id] = content;
	}

	cancelEdit(messageId: string) {
		delete this.edits[messageId];
	}

	/** Sends the changed words of a message. Everything after it is replaced by a new reply. */
	async saveEdit(messageId: string) {
		const content = this.edits[messageId];
		if (!content?.trim() || this.isBusy) return;
		await this.editMessage(messageId, content);
	}

	/** Says it differently in a copy of the conversation up to that message, and leaves this one as it is. */
	async saveEditElsewhere(messageId: string) {
		const content = this.edits[messageId];
		if (!content?.trim() || this.isBusy || !(await this.branchConversation(messageId))) return;
		this.cancelEdit(messageId);
		const copy = this.activeMessages[lastIndexOfRole(this.activeMessages, 'user')];
		if (copy) await this.editMessage(copy.id, content);
	}

	async editMessage(messageId: string, newContent: string) {
		if (!newContent.trim() || !this.activeId || this.isBusy) return;
		const conversationId = this.activeId;
		const before = this.messages[conversationId] || [];
		const index = before.findIndex((m) => m.id === messageId);
		if (index === -1) return;
		const hadNewer = this.hasNewerMessages[conversationId];
		/** What this deletes, as far as it is on the screen; `null` when the user knows that there is more. */
		const replaces = hadNewer ? null : before.slice(index + 1).map(({ id }) => id);

		// Everything after the edited message is about to be replaced, also what is not on screen.
		this.hasNewerMessages = { ...this.hasNewerMessages, [conversationId]: false };
		this.messages[conversationId] = [
			...before.slice(0, index),
			{ ...before[index], content: newContent }
		];
		this.cancelEdit(messageId);
		// Other words, and perhaps another danger.
		this.supportPutAway.delete(messageId);
		this.failedEditId = null;
		let isAccepted = false;
		await this.reply({
			conversationId,
			body: {
				message: newContent,
				editId: messageId,
				replaces,
				...this.sharedWith(messageId),
				doNotRemember: before[index].doNotRemember
			},
			assistantMessageId: crypto.randomUUID(),
			mode: 'append',
			resolveUserMessageId: () => messageId,
			onAccepted: () => (isAccepted = true),
			failure: t.errors.replyCutOff
		});
		if (isAccepted || !this.messages[conversationId]) return;
		// The server changed nothing, or nobody knows. The screen shows what it has, and the new words are not lost.
		this.messages[conversationId] = before;
		this.hasNewerMessages = { ...this.hasNewerMessages, [conversationId]: Boolean(hadNewer) };
		await this.refreshConversation(conversationId);
		const now = this.messages[conversationId]?.find(({ id }) => id === messageId);
		if (!now || now.content === newContent) return;
		this.edits[messageId] ??= newContent;
		// If it went on somewhere else, the user sees that now and decides again.
		if (this.errorSource !== 'action') this.failedEditId = messageId;
	}

	/** Answers the last user message again, replacing the reply it has, if any. */
	async rerollLastMessage() {
		if (this.isBusy || !this.activeId) return;
		const conversationId = this.activeId;
		const messages = this.messages[conversationId] || [];
		// One that was never sent has no answer that could be written again.
		const userIndex = messages.findLastIndex(({ role, unsent }) => role === 'user' && !unsent);
		if (userIndex === -1) return;
		const userMsg = messages[userIndex];
		const existing = messages.slice(userIndex + 1).find((m) => m.role === 'assistant');

		let hasMovedOn = false;
		this.isRerolling = true;
		this.replyConversationId = conversationId;
		try {
			await this.reply({
				conversationId,
				body: {
					message: userMsg.content,
					rerollId: userMsg.id,
					...this.sharedWith(userMsg.id),
					doNotRemember: userMsg.doNotRemember
				},
				sameWords: true,
				assistantMessageId: existing?.id ?? crypto.randomUUID(),
				mode: existing ? 'reset' : 'append',
				resolveUserMessageId: () => userMsg.id,
				onDone: (data, id) => this.takeNews(id, data),
				onRefused: (error) => {
					this.messages[conversationId] = messages;
					hasMovedOn = error.code === MOVED_ON;
				},
				failure: t.errors.replyCutOff
			});
			if (hasMovedOn) await this.refreshConversation(conversationId);
		} finally {
			this.isRerolling = false;
		}
	}

	/** Stops the reply in progress. What has arrived stays on screen; nothing of it is stored. */
	stopReply() {
		if (!this.replyController || !this.replyId) return;
		// The connection ends as well, but servers do not always hear of that. If this does not get through either, the
		// reply is written to its end, and shown once the conversation is looked at again.
		this.stopped = apiSend('/api/chat/stop', {
			method: 'POST',
			body: { replyId: this.replyId }
		}).catch(() => {});
		this.replyController.abort();
	}

	/**
	 * Tries again after a failure, whatever failed: loading the conversations, changing a message, sending the
	 * last one, or answering it. A message the server already has is answered, never sent twice.
	 */
	async retryLastMessage() {
		if (this.isBusy) return;
		if (this.loadFailed) return this.reload();
		if (this.activeId && !this.messages[this.activeId]) {
			this.error = null;
			await this.loadOpen();
			return;
		}
		const messages = this.activeMessages;
		const { failedEditId } = this;
		if (
			failedEditId &&
			this.edits[failedEditId] &&
			messages.some(({ id }) => id === failedEditId)
		) {
			return this.saveEdit(failedEditId);
		}
		const last = messages[lastIndexOfRole(messages, 'user')];
		if (!last) return;
		if (last.persisted) return this.rerollLastMessage();
		await this.sendAgain(last);
	}

	/** Retries an interrupted reply. Only the newest reply can be retried. */
	async retryInterrupted(assistantMessageId: string) {
		if (this.isBusy) return;
		const messages = this.activeMessages;
		if (messages[lastIndexOfRole(messages, 'assistant')]?.id !== assistantMessageId) return;
		await this.retryLastMessage();
	}

	/** Another try was cut off. What it was to replace is still the reply. */
	bringBackReplaced(id: string) {
		if (this.isBusy || !this.activeId) return;
		this.messages[this.activeId] = this.activeMessages.map((message) =>
			message.id === id && message.replaced ? message.replaced : message
		);
	}

	/** Sends one that never arrived again. What was said since stays; it comes after that. */
	async sendUnsent(messageId: string) {
		if (this.isBusy) return;
		const message = this.activeMessages.find(({ id, unsent }) => id === messageId && unsent);
		if (message) await this.sendAgain(message);
	}

	/** Sends an unsent message again with its original options when they are still known. */
	private async sendAgain(message: ChatMessage) {
		const conversationId = this.activeId;
		if (!conversationId || this.isCheckingArrival) return;
		const saved = await this.findArrived(conversationId, message);
		// Another conversation was opened meanwhile. There this message has no place, and here it stays as it is.
		if (this.activeId !== conversationId) return;
		if (saved === undefined) return this.fail('connection', t.errors.messageKept, conversationId);
		if (saved) {
			// Only its answer got lost.
			this.error = null;
			const last = this.activeMessages.findLast(({ persisted }) => persisted);
			if (last?.id === saved.id) await this.rerollLastMessage();
			return;
		}
		forgetUnsent(conversationId, message.id);
		// It goes, and with it the beginning of an answer it may have had, but not what was said since.
		const now = this.activeMessages;
		const start = now.findIndex(({ id }) => id === message.id);
		const next = now.findIndex(({ role }, index) => index > start && role === 'user');
		this.messages[conversationId] = [
			...now.slice(0, start),
			...(next === -1 ? [] : now.slice(next))
		];
		const before =
			this.lastSent?.userMessageId === message.id
				? this.lastSent.options
				: this.waiting.get(message.id);
		this.waiting.delete(message.id);
		const options: SendMessageOptions = before
			? // The composer that sent it has closed; don't re-run its callback.
				{ ...before, onAccepted: undefined, onTaken: undefined }
			: { doNotRemember: message.doNotRemember || undefined };
		await this.sendMessage(message.content, options);
	}

	/**
	 * Asks the server for a message of which nobody knows whether it arrived, and then shows it as what it is. `null` if
	 * it did not arrive, `undefined` if the server cannot be asked.
	 */
	private async findArrived(
		conversationId: string,
		message: ChatMessage
	): Promise<ChatMessage | null | undefined> {
		if (!message.mayHaveArrived) return null;
		const known = this.messages[conversationId] ?? [];
		const before = known.slice(0, known.indexOf(message));
		const after = before.findLast(({ persisted }) => persisted)?.id ?? null;
		this.isCheckingArrival = true;
		const isUpToDate = await this.refreshConversation(conversationId);
		this.isCheckingArrival = false;
		if (!isUpToDate) return undefined;
		const all = this.messages[conversationId] ?? [];
		const saved = arrived(
			all.filter(({ persisted }) => persisted),
			message.content,
			after
		);
		if (!saved) return null;
		this.messages[conversationId] = all.filter(({ id }) => id !== message.id);
		forgetUnsent(conversationId, message.id);
		this.renameLastSent(message.id, saved.id);
		return saved;
	}

	/** Puts an unsent message back where it can be changed. */
	async takeBackUnsent(messageId: string) {
		const message = await this.removeUnsent(messageId);
		if (message?.unsent) {
			this.composerDraft = message.content;
			this.takenBack = this.waiting.get(messageId) ?? null;
			this.waiting.delete(messageId);
		}
		// It had arrived, so it is changed where it stands.
		else if (message) this.startEdit(message);
	}

	/** Takes an unsent message off the screen, and says so if it is not gone with that. */
	async discardUnsent(messageId: string) {
		const message = await this.removeUnsent(messageId);
		if (message && !message.unsent) uiStore.setNotice(t.notices.hadArrived);
	}

	/** The message that was removed, or the one the server has after all. */
	private async removeUnsent(messageId: string): Promise<ChatMessage | undefined> {
		const conversationId = this.activeId;
		const message = this.activeMessages.find(({ id, unsent }) => id === messageId && unsent);
		if (!conversationId || !message || this.isBusy || this.isCheckingArrival) return;
		const saved = await this.findArrived(conversationId, message);
		this.error = null;
		if (saved) return saved;
		if (saved === undefined) uiStore.setNotice(t.notices.mayHaveArrived);
		forgetUnsent(conversationId, messageId);
		this.messages[conversationId] = (this.messages[conversationId] ?? []).filter(
			({ id, unsent }) => id !== messageId || !unsent
		);
		return message;
	}

	/** Request body shared by every `/api/chat` call; `body` adds the flow-specific fields. */
	private chatRequestBody(conversationId: string, body: Record<string, unknown>) {
		return {
			conversationId,
			characterId: characterStore.activeId,
			// Of the conversation it goes to. Another one may have been opened since.
			...settingsStore.whoAnswersIn(this.conversations.find(({ id }) => id === conversationId)),
			language: settingsStore.responseLanguage,
			timeZone: localTimeZone(),
			stream: true,
			enableWebSearch: this.isWebSearchEnabled && Boolean(settingsStore.answering?.searchesWeb),
			enableMemoryExtraction: settingsStore.memoryExtractionEnabled,
			...body
		};
	}

	/** Requests a reply and streams it, and leaves an honest screen behind however that ends. */
	private reply(flow: ReplyRequest): Promise<void> {
		const reply = this.writeReply(flow);
		this.replyEnded = reply.catch(() => {});
		return reply;
	}

	private async writeReply(flow: ReplyRequest) {
		const { conversationId } = flow;
		const controller = new AbortController();
		this.replyController = controller;
		this.replyId = crypto.randomUUID();
		this.stopped = null;
		this.turn += 1;
		this.replyConversationId = conversationId;
		this.isThinking = true;
		this.error = null;
		this.usedMemories = [];
		this.usedIn = null;
		uiStore.setActivity('thinking');
		void calmDownFor(String(flow.body.message ?? ''));

		let accepted = false;
		let refused = false;
		let ending: Ending = 'cut';
		// Also while it is written: a server that has gone silent will not finish it.
		const stopWatching = watchServer((reason) => controller.abort(reason));
		// The moon forgets after a while what it is doing, and a model on a small machine may think for minutes.
		const thinking = setInterval(() => {
			const isWriting = uiStore.activity === 'speaking';
			if (this.isBusy && !isWriting) uiStore.setActivity('thinking');
		}, 5_000);
		try {
			const response = await apiRequest('/api/chat', {
				method: 'POST',
				body: this.chatRequestBody(conversationId, { replyId: this.replyId, ...flow.body }),
				signal: controller.signal
			});
			accepted = true;
			flow.onAccepted?.();
			ending = await this.streamAssistantReply({
				...flow,
				response,
				silence: () =>
					controller.signal.reason instanceof ApiRequestError ? controller.signal.reason : null
			});
		} catch (error) {
			uiStore.setActivity('idle');
			if (error instanceof ApiRequestError && error.status > 0) {
				refused = true;
				await flow.onRefused?.(error);
			}
			if (!isAbortError(error)) {
				console.error('The reply failed:', error);
				if (isNetworkError(error)) {
					this.fail(
						'connection',
						flow.body.editId ? t.errors.editKept : t.errors.messageKept,
						this.replyConversationId
					);
				} else {
					const hasMovedOn = error instanceof ApiRequestError && error.code === MOVED_ON;
					// Trying the same again without a look at what is new is no way on.
					const source = hasMovedOn ? 'action' : 'reply';
					this.fail(source, describeError(error, flow.failure), this.replyConversationId);
				}
			}
		} finally {
			stopWatching();
			clearInterval(thinking);
			this.isThinking = false;
			this.replyController = null;
			const settledId = this.replyConversationId ?? conversationId;
			this.replyConversationId = null;
			const { stopped } = this;
			// Until the server has answered, it could still be stored.
			if (stopped) await Promise.race([stopped, waitFor(STOP_PATIENCE_MS)]);
			if (ending !== 'done') {
				// The server may have finished all the same, unless it said that it could not.
				if ((accepted || stopped) && ending === 'cut') this.noteMissed(settledId);
				await this.settleUnfinished(settledId, flow.resolveUserMessageId, {
					accepted,
					refused,
					wasStopped: stopped !== null
				});
			}
			await this.catchUp(settledId);
			this.sync?.announceChange(settledId);
		}
	}

	/**
	 * After a reply that did not complete, finds out whether the user's message was stored. Answering
	 * a stored message again and sending an unsent one again are different requests, and mixing them
	 * up either loses the message or stores it twice.
	 */
	private async settleUnfinished(
		conversationId: string,
		resolveUserMessageId: () => string | undefined,
		{ accepted, refused, wasStopped }: { accepted: boolean; refused: boolean; wasStopped: boolean }
	) {
		const find = () =>
			(this.messages[conversationId] ?? []).find(({ id }) => id === resolveUserMessageId());
		const message = find();
		if (!message || message.persisted) return;

		if (accepted || wasStopped) {
			// The stream ended before it could say; the server knows.
			const text = message.content;
			await this.refreshConversation(conversationId);
			const saved = (this.messages[conversationId] ?? []).at(-1);
			if (saved?.persisted && saved.role === 'user' && saved.content === text) {
				forgetUnsent(conversationId, message.id);
				this.sentHere.add(saved.id);
				this.renameLastSent(message.id, saved.id);
				this.updateUserMessageIn(conversationId, saved.id, pickSessionFields(message));
				return;
			}
			if (!find()) {
				this.messages[conversationId] = [...(this.messages[conversationId] ?? []), message];
			}
		}
		const now = this.messages[conversationId] ?? [];
		const before = now.slice(
			0,
			now.findIndex(({ id }) => id === message.id)
		);
		const unsent = { ...message, unsent: true, mayHaveArrived: !accepted && !refused };
		if (this.lastSent?.userMessageId === message.id)
			this.waiting.set(message.id, this.lastSent.options);
		uiStore.keepsWords = keepUnsent(
			conversationId,
			unsent,
			before.findLast(({ persisted }) => persisted)?.id ?? null
		);
		this.updateUserMessageIn(conversationId, message.id, unsent);
	}

	/**
	 * Streams an already-accepted `/api/chat` response into the assistant message,
	 * shared by send, edit and reroll. `append` pushes a new assistant shell;
	 * `reset` clears the existing assistant message's content and emotion.
	 * Flow-specific extras run through `onStart` / `onDone`. Resolves whether the
	 * reply is complete.
	 */
	private async streamAssistantReply(flow: ReplyFlow): Promise<Ending> {
		const reader = flow.response.body?.getReader();
		if (!reader) throw new Error('Response body is not readable');

		// The conversation this reply belongs to. It only follows the server's re-key
		// (via ctx) and never the active conversation, which the user may switch away from.
		let streamConversationId = flow.conversationId;
		const characterKey = characterStore.activeId;
		const assistantMsgId = flow.assistantMessageId;

		this.isStreaming = true;
		this.isThinking = false;

		const getMessage = () =>
			(this.messages[streamConversationId] || []).find((m) => m.id === assistantMsgId);
		const updateMessage = (updates: Partial<ChatMessage>) => {
			const currentMsgs = this.messages[streamConversationId] || [];
			const idx = currentMsgs.findIndex((m) => m.id === assistantMsgId);
			if (idx === -1) return;
			currentMsgs[idx] = { ...currentMsgs[idx], ...updates };
			this.messages[streamConversationId] = [...currentMsgs];
		};

		// The server replaces a reply only once the new one is complete, so until then this one is real.
		const replaced = flow.mode === 'reset' ? getMessage() : undefined;
		if (flow.mode === 'append') {
			this.messages[streamConversationId] = [
				...(this.messages[streamConversationId] || []),
				{
					id: assistantMsgId,
					role: 'assistant',
					content: '',
					createdAt: new SvelteDate().toISOString()
				}
			];
		} else {
			updateMessage({
				content: '',
				persisted: false,
				emotionLabel: undefined,
				moodScore: undefined,
				emotionConfidence: undefined,
				interrupted: undefined,
				stopped: undefined,
				replaced: undefined
			});
		}

		const tokenBatcher = createReplyTokenBatcher((text) => {
			const message = getMessage();
			updateMessage({
				content: (message?.content ?? '') + text,
				...(message?.status ? { status: undefined } : {})
			});
		});

		let completed = false;
		let hasFailed = false;
		let stopped = false;
		let onStored = () => {};
		const stored = new Promise<void>((resolve) => (onStored = resolve));
		try {
			const reading = consumeChatStream(reader, {
				sameWords: flow.sameWords,
				updateMessage,
				// Runs after onStart, so send's adopted server IDs resolve the message.
				updateUserMessage: (updates) =>
					this.updateUserMessageIn(streamConversationId, flow.resolveUserMessageId(), updates),
				tokenBatcher,
				onStart: (data) => {
					flow.onStart?.(data, {
						setConversationId: (id) => {
							streamConversationId = id;
						}
					});
					this.usedMemories = parseUsedMemories(data.usedMemories);
					this.usedIn = streamConversationId;
				},
				onStored: (data) => {
					completed = true;
					if (data.wentOn) this.noteMissed(streamConversationId);
					const message = getMessage();
					updateMessage({
						interrupted: undefined,
						replaced: undefined,
						// The row stays the same one, or it would be drawn anew and the page would jump.
						...(data.assistantMessageId
							? { id: data.assistantMessageId, key: message?.key ?? message?.id, persisted: true }
							: {})
					});
					const doneConversationId = flow.followServerConversationId
						? data.conversationId || streamConversationId
						: streamConversationId;
					const conversation = this.conversations.find((c) => c.id === doneConversationId);
					if (conversation) {
						// Whoever answered stays with the conversation.
						conversation.characterKey = characterKey;
						characterStore.forgetChoice();
						conversation.lastEmotionLabel = message?.emotionLabel;
						conversation.lastMoodScore = message?.moodScore;
						conversation.updatedAt = new SvelteDate().toISOString();
					}
					this.justAnswered = data.assistantMessageId ?? assistantMsgId;
					onStored();
				},
				onDone: (data) => flow.onDone?.(data, streamConversationId),
				onError: (message) => {
					hasFailed = true;
					this.fail('reply', message, streamConversationId);
				}
			});
			await Promise.race([reading, stored]);
			// Nobody misses a title or a suggestion that does not come.
			reading.catch(() => {});
		} catch (error) {
			stopped = isAbortError(error) && this.stopped !== null;
			// The page ended it itself, because the server had gone silent. Nobody else did.
			throw isAbortError(error) && !stopped ? (flow.silence?.() ?? error) : error;
		} finally {
			if (!completed) {
				// Keep partial text and flag it so the bubble offers a retry; a reply without any text is
				// no reply. Done before streaming goes idle, so the announcement never reads an
				// interrupted reply as complete.
				// After a second try that was cut off, it is still the one from before the first.
				const whole =
					replaced?.replaced ?? (replaced?.persisted && replaced.content ? replaced : undefined);
				if (getMessage()?.content) {
					updateMessage({
						interrupted: true,
						...(stopped ? { stopped: true } : {}),
						...(whole ? { replaced: whole } : {})
					});
				} else if (replaced) {
					updateMessage(replaced);
				} else {
					this.messages[streamConversationId] = (this.messages[streamConversationId] ?? []).filter(
						({ id }) => id !== assistantMsgId
					);
				}
			}
			this.isStreaming = false;
		}
		return completed ? 'done' : hasFailed ? 'failed' : 'cut';
	}
}

/** No sparkles after a message about danger. */
async function calmDownFor(message: string) {
	if (await isAboutDanger(message)) uiStore.setGentle(SAFETY_GENTLE_MS);
}

/** For the server to say that a stopped reply has ended. */
const STOP_PATIENCE_MS = 3_000;

/** How the stream of a reply ended: complete, with an error from the server, or in the middle of something. */
type Ending = 'done' | 'failed' | 'cut';

type ReplyFlow = {
	response: Response;
	/** Initial key for this reply's messages; `ctx.setConversationId` re-keys it (send). */
	conversationId: string;
	assistantMessageId: string;
	mode: 'append' | 'reset';
	/** See `ChatStreamHooks`. */
	sameWords?: boolean;
	/** Why the page itself gave up on the reply, if it did. */
	silence?: () => unknown;
	/** Resolves the user message this reply responds to (start-event emotion). */
	resolveUserMessageId: () => string | undefined;
	/** Send only: locate the conversation in `done` by the server's ID when present. */
	followServerConversationId?: boolean;
	onStart?: (data: StartEvent, ctx: { setConversationId: (id: string) => void }) => void;
	/** What comes after the reply, with the current stream conversation ID. The user may be somewhere else by then. */
	onDone?: (data: DoneEvent, conversationId: string) => void;
};

type ReplyRequest = Omit<ReplyFlow, 'response'> & {
	body: Record<string, unknown>;
	onAccepted?: () => void;
	/** The server refused the request, so it did nothing. */
	onRefused?: (error: ApiRequestError) => void | Promise<void>;
	/** Shown when the failure has no explanation of its own. */
	failure: string;
};

export const chatStore = new ChatStore();
