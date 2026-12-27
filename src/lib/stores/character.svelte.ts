import { browser } from '$app/environment';
import { deviceStorage } from '$lib/device-storage';
import { apiJson, apiSend } from '$lib/api/client';
import { isStillTheSamePerson } from '$lib/auth/person';
import { builtinList, DEFAULT_CHARACTER_KEY } from '$lib/characters/builtin';
import type { Character } from '$lib/characters/types';

const ACTIVE_KEY = 'moonday_active_character_id';
const CHOSEN_KEY = 'moonday_character_chosen';

/** What the user decides about a character; the server gives it an ID. */
export type CharacterDraft = Omit<Character, 'id' | 'isCustom' | 'mood'>;

/** The characters to talk to: the built-in ones, which are always there, and the user's own. */
export class CharacterStore {
	own = $state<Character[]>([]);
	/** The key of a built-in character or the ID of the user's own. */
	activeId = $state<string>(DEFAULT_CHARACTER_KEY);
	/** Chosen by hand, for whatever is answered next. A reload does not forget it. */
	private isChosen = false;
	private loading: Promise<void> | null = null;
	private isLoaded = false;
	/** The server could not say which there are, so nobody knows whether one is gone. */
	loadFailed = $state(false);

	list = $derived<Character[]>([...builtinList(), ...this.own]);
	activeCharacter = $derived<Character>(
		this.list.find(({ id }) => id === this.activeId) ?? this.list[0]
	);

	/**
	 * The name MOONDAY introduces itself with. That of a character somebody made is their text, and "I'm Dr. Sari,
	 * psychologist" is nothing MOONDAY says of itself.
	 */
	ownName = $derived(this.activeCharacter.isCustom ? 'MOONDAY' : this.activeCharacter.name);

	constructor() {
		if (!browser) return;
		// One of the user's own may not be known yet; `load` checks it.
		this.activeId = deviceStorage.get(ACTIVE_KEY) ?? DEFAULT_CHARACTER_KEY;
		this.isChosen = deviceStorage.get(CHOSEN_KEY) !== null;
		$effect.root(() => {
			$effect(() => {
				const { activeId } = this;
				if (isStillTheSamePerson()) deviceStorage.set(ACTIVE_KEY, activeId);
			});
		});
	}

	find(id: string | null | undefined): Character | undefined {
		return this.list.find((character) => character.id === id);
	}

	/** Loads the user's own characters. Without them the built-in ones are still there. */
	load(): Promise<void> {
		this.loading ??= apiJson<Character[]>('/api/characters')
			.then((own) => {
				this.own = own;
				this.isLoaded = true;
				this.loadFailed = false;
				if (!this.find(this.activeId)) this.activeId = DEFAULT_CHARACTER_KEY;
			})
			.catch(() => void (this.loadFailed = true))
			// The next page asks again: one may have been made or changed on another device.
			.finally(() => (this.loading = null));
		return this.loading;
	}

	/** Chosen by hand: it answers next, in whichever conversation is open. */
	chooseCharacter(id: string) {
		this.selectCharacter(id);
		this.isChosen = true;
		if (browser) deviceStorage.set(CHOSEN_KEY, 'true');
	}

	/** Whoever a conversation was held with goes on, unless somebody else was chosen for what comes next. */
	followConversation(key: string | null | undefined) {
		if (key && !this.isChosen) this.selectCharacter(key);
	}

	/** A conversation that is opened brings its own. */
	openConversation(key: string | null | undefined) {
		this.forgetChoice();
		this.followConversation(key);
	}

	/** The one that was chosen has answered, and the conversation knows them now. */
	forgetChoice() {
		this.isChosen = false;
		if (browser) deviceStorage.remove(CHOSEN_KEY);
	}

	private selectCharacter(id: string) {
		// Until the user's own characters are here, an unknown one may be theirs; `load` checks it.
		if (this.find(id) || !this.isLoaded) this.activeId = id;
	}

	/** `insteadOf` is what the form began with. The server refuses when something else stands there by now. */
	async save(draft: CharacterDraft, id?: string, insteadOf?: CharacterDraft): Promise<Character> {
		const saved = await apiJson<Character>('/api/characters', {
			method: id ? 'PUT' : 'POST',
			body: id ? { id, ...draft, insteadOf } : draft
		});
		this.own = id
			? this.own.map((character) => (character.id === id ? saved : character))
			: [...this.own, saved];
		return saved;
	}

	async remove(id: string): Promise<void> {
		await apiSend('/api/characters', { method: 'DELETE', body: { id } });
		this.own = this.own.filter((character) => character.id !== id);
		if (this.activeId === id) this.activeId = DEFAULT_CHARACTER_KEY;
	}
}

export const characterStore = new CharacterStore();
