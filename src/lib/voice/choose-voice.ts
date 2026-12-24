export type Voice = Pick<SpeechSynthesisVoice, 'name' | 'lang' | 'localService'>;

/** Voices that sound better than what else a system usually has. */
const GOOD_ONES = /Google|Natural|Zira|Samantha/;

/** `lang` is written "id-ID" or "id_ID", depending on the system. */
export const speaksLanguage = ({ lang }: Pick<Voice, 'lang'>, language: string) =>
	lang.slice(0, 2).toLowerCase() === language.slice(0, 2).toLowerCase();

/**
 * Who reads a reply aloud. Some voices of a browser are made online, from the text they are given. Such a
 * voice speaks only when the user picked it or asked for this reply to be read, never by itself, and not at
 * all when the words are to stay on this machine. Nobody reads a language that is not theirs, not even the
 * voice the user picked: it would be hard to understand.
 */
export function chooseVoice<V extends Voice>(
	voices: readonly V[],
	{
		language,
		chosenName,
		mustStay,
		isAutomatic
	}: { language: string; chosenName: string; mustStay: boolean; isAutomatic: boolean }
): V | null {
	const allowed = mustStay ? voices.filter(({ localService }) => localService) : voices;
	const matching = allowed.filter((voice) => speaksLanguage(voice, language));
	const chosen = matching.find(({ name }) => name === chosenName);
	if (chosen) return chosen;

	const best = (of: readonly V[]) => of.find(({ name }) => GOOD_ONES.test(name)) ?? of[0] ?? null;
	const onDevice = best(matching.filter(({ localService }) => localService));
	return onDevice ?? (isAutomatic ? null : best(matching));
}
