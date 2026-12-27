import { paletteTexts } from '$lib/i18n/palette-page';
import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import {
	Bookmark,
	Feather,
	HeartHandshake,
	Home,
	MessageCircle,
	MessageCirclePlus,
	Moon,
	NotebookTabs,
	PenLine,
	Settings,
	ShieldCheck,
	Sun,
	Wind
} from 'lucide-svelte';
import { t } from '$lib/i18n';
import { guideNames } from '$lib/reflections/names';
import { chatStore } from '$lib/stores/chat.svelte';
import { settingsStore } from '$lib/stores/settings.svelte';
import { uiStore } from '$lib/stores/ui.svelte';

export type Command = {
	id: string;
	label: string;
	/** Other words somebody may look for. */
	also?: string;
	Icon: typeof Home;
	run: () => void | Promise<unknown>;
};

/** What can be done from anywhere. Reaching a person comes first, because it may be why somebody opened this. */
export function commands(): Command[] {
	// What is on screen, also when that follows the system.
	const isLight = document.documentElement.dataset.theme === 'light';
	return [
		{
			id: 'support',
			label: t.support.needAPerson,
			also: paletteTexts.palette.supportWords,
			Icon: HeartHandshake,
			run: () => uiStore.openSupport()
		},
		{
			id: 'new-conversation',
			label: t.history.startNew,
			Icon: MessageCirclePlus,
			run: async () => {
				const isThere = () => location.pathname === resolve('/chat');
				if (!isThere()) await goto(resolve('/chat'));
				// Something unsaved may have kept them where they were.
				if (!isThere()) return;
				await chatStore.createNewConversation();
			}
		},
		{
			id: 'write',
			label: t.common.writeInJournal,
			also: t.app.navJournal,
			Icon: PenLine,
			run: () => goto(resolve('/journal/write'))
		},
		{
			id: 'home',
			label: t.app.navHome,
			also: t.mood.howAreYou,
			Icon: Home,
			run: () => goto(resolve('/'))
		},
		{ id: 'chat', label: t.app.navChat, Icon: MessageCircle, run: () => goto(resolve('/chat')) },
		{
			id: 'journal',
			label: t.app.navJournal,
			Icon: NotebookTabs,
			run: () => goto(resolve('/journal'))
		},
		{
			id: 'memories',
			label: t.app.navMemories,
			Icon: Bookmark,
			run: () => goto(resolve('/memories'))
		},
		{
			id: 'settings',
			label: t.app.navSettings,
			Icon: Settings,
			run: () => goto(resolve('/settings'))
		},
		{
			id: 'privacy',
			label: t.privacy.heading,
			Icon: ShieldCheck,
			run: () => goto(resolve('/privacy'))
		},
		{
			id: 'breathe',
			label: t.breathing.breatheWithMe,
			Icon: Wind,
			run: () => void (uiStore.breatheOpen = true)
		},
		...guideNames().map(({ kind, title, purpose }) => ({
			id: `reflect-${kind}`,
			label: title,
			also: purpose,
			Icon: Feather,
			run: () => goto(resolve(`/journal/reflect/${kind}`))
		})),
		{
			id: 'theme',
			label: isLight ? paletteTexts.palette.toDark : paletteTexts.palette.toLight,
			also: t.common.appearance,
			Icon: isLight ? Moon : Sun,
			run: () => settingsStore.setTheme(isLight ? 'dark' : 'light')
		}
	];
}

/** Every word of the query begins a word of the command. */
export function matchesCommand(
	{ label, also = '' }: Pick<Command, 'label' | 'also'>,
	query: string
) {
	const words = `${label} ${also}`.toLowerCase().split(/[^\p{L}\p{N}]+/u);
	return query
		.toLowerCase()
		.split(/\s+/)
		.filter(Boolean)
		.every((term) => words.some((word) => word.startsWith(term)));
}
