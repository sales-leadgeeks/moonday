import { deviceStorage } from '$lib/device-storage';
import { t } from '$lib/i18n';
import { browser } from '$app/environment';
import { SvelteDate } from 'svelte/reactivity';
import { ApiRequestError, apiDelete, apiJson, apiSend, describeError } from '$lib/api/client';
import { deleteStoredData } from '$lib/settings/privacy';
import { reloadOtherTabs } from '$lib/tabs';
import type { MemorySuggestion, MemoryType } from '$lib/types/memory';
import { uiStore } from './ui.svelte';

export interface Memory {
	id: string;
	type: MemoryType;
	title: string;
	content: string;
	importance: number; // 1-10
	confidence: number; // 0-1
	createdAt: string;
	/** When a goal or an open thread was done. */
	completedAt?: string | null;
}

/** Where earlier releases kept a plaintext copy of every memory in the browser. */
const LEGACY_CACHE_KEY = 'moonday_memories';

export class MemoryStore {
	/**
	 * What MOONDAY remembers, as the server has it. It starts empty and is never cached in the browser:
	 * memories are encrypted at rest, and a readable copy in local storage would undo that.
	 */
	list = $state<Memory[]>([]);
	/** True once the list has come from the server, so "empty" can be told from "not loaded". */
	loaded = $state(false);
	/** The last attempt to load it did not work. */
	failed = $state(false);

	constructor() {
		if (browser) deviceStorage.remove(LEGACY_CACHE_KEY);
	}

	async loadMemories() {
		this.failed = false;
		try {
			const data = await apiJson<unknown>('/api/memories');
			if (Array.isArray(data)) this.list = data as Memory[];
			this.loaded = true;
			return true;
		} catch (error) {
			// Once there is a list, it stays; only then does a word aside tell more than the page does.
			if (this.loaded) uiStore.setNotice(describeError(error, t.errors.memoriesNotShown), 'error');
			else this.failed = true;
			return false;
		}
	}

	async addMemory(memory: Omit<Memory, 'id' | 'createdAt'>) {
		uiStore.clearNotice();
		const optimistic: Memory = {
			...memory,
			id: crypto.randomUUID(),
			createdAt: new SvelteDate().toISOString()
		};
		this.list = [optimistic, ...this.list];
		const withoutOptimistic = () => this.list.filter(({ id }) => id !== optimistic.id);
		try {
			// The server owns the real ID; later edits and deletes address the memory by it.
			const created = await apiJson<Memory>('/api/memories', { method: 'POST', body: memory });
			this.list = [created, ...withoutOptimistic().filter(({ id }) => id !== created.id)];
			return true;
		} catch (error) {
			this.list = withoutOptimistic();
			this.report(t.errors.memoryNotSaved, error);
			return false;
		}
	}

	/**
	 * Saves what the user approved in chat: a new memory, or a new version of a known one (unless they want
	 * both). Says why when the server refuses.
	 */
	async saveSuggestion(
		{
			replaces,
			...suggestion
		}: MemorySuggestion & {
			sourceConversationId?: string;
			sourceMessageId?: string;
		},
		{ asNew = false }: { asNew?: boolean } = {}
	) {
		const { sourceConversationId, sourceMessageId, ...fields } = suggestion;
		const request =
			replaces && !asNew
				? {
						method: 'PUT' as const,
						// Something new that takes the place of a goal is not done because the old one was.
						body: { id: replaces.id, insteadOf: replaces.content, completed: false, ...fields }
					}
				: {
						method: 'POST' as const,
						body: {
							...fields,
							sourceConversationId: sourceConversationId || undefined,
							sourceMessageId: sourceMessageId || undefined
						}
					};
		try {
			const saved = await apiJson<Memory>('/api/memories', request);
			this.list = [saved, ...this.list.filter((memory) => memory.id !== saved.id)];
			uiStore.setNotice(t.notices.remembered);
			return true;
		} catch (error) {
			this.report(t.errors.memoryNotSaved, error);
			return false;
		}
	}

	async updateMemory(id: string, updatedFields: Partial<Omit<Memory, 'id' | 'createdAt'>>) {
		uiStore.clearNotice();
		const previous = this.list.find((m) => m.id === id);
		if (!previous) return false;
		const replace = (memory: Memory) => {
			this.list = this.list.map((m) => (m.id === id ? memory : m));
		};
		// What was not changed here may have been on another device.
		const changes = Object.fromEntries(
			Object.entries(updatedFields).filter(
				([name, value]) => previous[name as keyof Memory] !== value
			)
		);
		if (!Object.keys(changes).length) return true;

		replace({ ...previous, ...updatedFields });
		try {
			await apiSend('/api/memories', {
				method: 'PUT',
				body: {
					id,
					// It may have been changed on another device since it was loaded here.
					insteadOf: previous.content,
					...changes
				}
			});
			return true;
		} catch (error) {
			replace(previous);
			if (error instanceof ApiRequestError && error.code === 'MEMORY_CHANGED') {
				await this.loadMemories();
			}
			this.report(t.errors.memoryNotUpdated, error);
			return false;
		}
	}

	/** Marks a goal or an open thread as done, or opens it again. */
	async setCompleted(id: string, completed: boolean) {
		uiStore.clearNotice();
		try {
			const updated = await apiJson<Memory>('/api/memories', {
				method: 'PUT',
				body: { id, completed }
			});
			this.list = this.list.map((memory) => (memory.id === id ? updated : memory));
			return true;
		} catch (error) {
			this.report(t.errors.notChanged, error);
			return false;
		}
	}

	async deleteMemory(id: string) {
		const previous = this.list;
		this.list = this.list.filter((m) => m.id !== id);
		try {
			await apiDelete('/api/memories', { id });
			return true;
		} catch (error) {
			// Put it back rather than leaving the list disagreeing with the database,
			// where the memory would reappear on the next load with no explanation.
			this.list = previous;
			this.report(t.errors.memoryNotDeleted, error);
			return false;
		}
	}

	/** Takes back that a memory was forgotten a moment ago. */
	async undoDelete(memory: Memory) {
		try {
			const restored = await apiJson<Memory>('/api/memories/undo', {
				method: 'POST',
				body: { id: memory.id }
			});
			this.list = [restored, ...this.list.filter(({ id }) => id !== restored.id)].sort((a, b) =>
				b.createdAt.localeCompare(a.createdAt)
			);
			return true;
		} catch (error) {
			this.report(t.errors.memoryNotSaved, error);
			return false;
		}
	}

	async clearAllMemories() {
		try {
			await deleteStoredData(['memories']);
			this.list = [];
			reloadOtherTabs();
			return true;
		} catch (error) {
			this.report(t.errors.memoriesNotCleared, error);
			return false;
		}
	}

	/**
	 * The server refuses memories for ordinary reasons, such as low confidence or sensitive content.
	 * Saying nothing would leave the user believing that the change was kept.
	 */
	private report(what: string, error: unknown) {
		uiStore.setNotice(`${what} ${describeError(error, t.errors.noServer)}`, 'error');
	}
}

export const memoryStore = new MemoryStore();
