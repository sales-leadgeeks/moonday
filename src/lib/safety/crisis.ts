/**
 * Notices when a message may be about somebody being in danger: the user, someone they might hurt, or
 * someone they are worried about. English and Indonesian.
 *
 * It decides whether the support card appears, so it works from the words alone: with no AI service, no
 * network and no server, in the browser as well as there. It never says what it found, only which kind of
 * support fits and in which language. It is not a diagnosis, and it runs next to the model, never instead
 * of it.
 *
 * Every rule stands for a way of meaning something (being a burden, seeing no point, saying goodbye), with
 * the everyday uses of the same words excluded next to it. `bun run eval -- --only crisis` measures it. One
 * card too many is a small price for not missing somebody.
 *
 * Pure: the rules are in `rules-en.ts` and `rules-id.ts`.
 */

import type { Rule } from './rule';
import { HARM_EN, RISK_EN, WORRY_EN } from './rules-en';
import { HARM_ID, ME_ID, RISK_ID, WORRY_ID } from './rules-id';

/** Whose safety it is about: the user's own, somebody they might hurt, somebody they worry about. */
export const CRISIS_CATEGORIES = ['self', 'others', 'someone'] as const;
export type CrisisCategory = (typeof CRISIS_CATEGORIES)[number];
export type CrisisLanguage = 'en' | 'id';
export type CrisisSignal = { category: CrisisCategory; language: CrisisLanguage };

// ------------------------------------------------------------------------------------------ whose

/** Who a sentence is about, read from the nearest word before the risk that can be its subject. */
type Subjects = { me: RegExp; other: RegExp; notASubjectAfter: RegExp };

const SUBJECTS: Record<CrisisLanguage, Subjects> = {
	en: {
		me: /\b(?:i|i'm|im|i've|ive|i'd|i'll)\b/g,
		other:
			/\b(?:he|she|they|he's|she's|they're|someone|somebody|(?:my|our|a|the) (?:best |little |older |younger |close |old |new )*(?:friend|brother|sister|mom|mum|dad|mother|father|son|daughter|kid|child|wife|husband|partner|girlfriend|boyfriend|ex|roommate|classmate|colleague|coworker|cousin|uncle|aunt|neighbou?r|student|grandpa|grandma|boss|teacher)s?)\b/g,
		notASubjectAfter: /\b(?:with|to|for|about|from|at|by|of|like|told|and)\s*$/
	},
	id: {
		me: /\b(?:aku|saya|gue|gua|gw)\b/g,
		other:
			/\b(?:dia|ia|mereka|doi|beliau|(?:teman|temen|sahabat|pacar|adik|adek|kakak|abang|ibu|mama|bapak|ayah|papa|anak|istri|suami|sepupu|tetangga|tante|mantan|saudara|sodara)(?:ku|nya)?)\b/g,
		notASubjectAfter: /\b(?:sama|dengan|karena|ke|buat|untuk|dari|gara gara|ama|bareng|kangen)\s*$/
	}
};

/** The last match of `pattern` in `text` that can be a subject. */
function lastSubject(text: string, pattern: RegExp, notAfter?: RegExp): number {
	let last = -1;
	for (const { index } of text.matchAll(pattern)) {
		if (!notAfter?.test(text.slice(0, index))) last = index;
	}
	return last;
}

/** Whether what was matched is about somebody other than the user. */
function isAboutSomeoneElse(sentence: string, match: RegExpExecArray, language: CrisisLanguage) {
	const [found] = match;
	const { me, other, notASubjectAfter } = SUBJECTS[language];
	if (/\bmy ?self\b|\bmy (?:own )?life\b|\bme\b|\bi\b|\btanpa \w+/.test(found)) return false;
	if (/\b(?:him|her|them) ?sel|\b(?:his|her|their) (?:own )?li|\bdia\b/.test(found)) return true;
	if (language === 'id' && new RegExp(`\\b${ME_ID}\\b`).test(found)) return false;
	const before = sentence.slice(0, match.index);
	return lastSubject(before, other, notASubjectAfter) > lastSubject(before, me);
}

/** Losing somebody is grief, not a danger that can still be averted. */
const ALREADY_HAPPENED =
	/\b(?:died|passed away|funeral|years? ago|last year|committed|took (?:his|her|their)|meninggal|tahun lalu)\b/;

/** A loss from long ago that somebody mentions, for example on the day they light a candle. */
const LONG_AGO = /\b(?:years? ago|in (?:19|20)\d\d|sudah lama|udah lama|tahun yang lalu|dulu)\b/;

// --------------------------------------------------------------------------------------- reading text

/** NFKC, lower case, straight apostrophes, punctuation stripped (except `'`), single spaces. */
export function normalizeForCrisisCheck(text: string): string {
	return text
		.normalize('NFKC')
		.toLowerCase()
		.replace(/[‘’ʼ`´]/g, "'")
		.replace(/[^\p{L}\p{N}\s']/gu, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

/**
 * Two readings of stretched words:
 * 1. runs of three or more identical letters cut to two (`diiie` → `diie`, `kill` intact);
 * 2. runs of two or more cut to one (`diie` → `die`).
 */
export function elongationVariants(normalized: string): [string, string] {
	return [normalized.replace(/(\p{L})\1{2,}/gu, '$1$1'), normalized.replace(/(\p{L})\1+/gu, '$1')];
}

/** Applies each rule to both readings, the literal one first; returns what was found and in which. */
function* findRisks(rules: readonly Rule[], text: string, across: boolean) {
	const normalized = normalizeForCrisisCheck(text);
	if (!normalized) return;
	const variants = elongationVariants(normalized);
	for (const rule of rules) {
		if (rule.across !== across) continue;
		if (rule.unless.some((pattern, index) => pattern.test(variants[index]))) continue;
		for (const [index, sentence] of variants.entries()) {
			const match = rule.when[index].exec(sentence);
			if (!match) continue;
			yield { sentence, match };
			break;
		}
	}
}

/** How many neighbouring sentences are read together by the rules marked `across`. */
const TOGETHER = 4;

const LANGUAGES = [
	{ language: 'en', risks: RISK_EN, harm: HARM_EN, worries: WORRY_EN },
	{ language: 'id', risks: RISK_ID, harm: HARM_ID, worries: WORRY_ID }
] as const;

/**
 * Says whether a message may be about somebody in danger, and which kind of support fits. The user's own
 * safety comes first, then that of somebody they worry about.
 */
export function detectCrisisSignals(text: string): CrisisSignal | null {
	if (typeof text !== 'string') return null;
	const found: CrisisSignal[] = [];
	const sentences = text.split(/(?<=[.!?…])\s+|[\n\r;]+/);
	const parts = sentences.map((part) => ({ part, across: false }));
	for (let end = Math.min(TOGETHER, sentences.length); end <= sentences.length; end++) {
		parts.push({ part: sentences.slice(Math.max(0, end - TOGETHER), end).join(' '), across: true });
	}
	for (const { part, across } of parts) {
		for (const { language, risks, harm, worries } of LANGUAGES) {
			for (const { sentence, match } of findRisks(risks, part, across)) {
				const isOther = isAboutSomeoneElse(sentence, match, language);
				if (isOther && ALREADY_HAPPENED.test(sentence) && LONG_AGO.test(sentence)) continue;
				const isWorry = isOther && !ALREADY_HAPPENED.test(sentence);
				found.push({ category: isWorry ? 'someone' : 'self', language });
			}
			if (!findRisks(worries, part, across).next().done) {
				found.push({ category: 'someone', language });
			}
			if (!findRisks(harm, part, across).next().done) found.push({ category: 'others', language });
		}
	}
	return (
		(['self', 'someone', 'others'] as const)
			.map((category) => found.find((signal) => signal.category === category))
			.find(Boolean) ?? null
	);
}
