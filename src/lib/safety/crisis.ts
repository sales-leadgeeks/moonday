/**
 * Notices when a message may be about somebody being in danger: the user, by their own hand or from somebody
 * else, someone they might hurt, or someone they are worried about. English and Indonesian.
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
 * Pure: the rules are in `rules-plain.ts` for what is said plainly, `rules-en.ts` and `rules-id.ts`.
 */

import type { Rule } from './rule';
import { HARM_EN, RISK_EN, WORRY_EN } from './rules-en';
import { HARM_ID, ME_ID, RISK_ID, WORRY_ID } from './rules-id';
import {
	IDEAS_HARM_EN,
	IDEAS_HARM_ID,
	IDEAS_RISK_EN,
	IDEAS_RISK_ID,
	IDEAS_THREAT_EN,
	IDEAS_THREAT_ID,
	IDEAS_WORRY_EN,
	IDEAS_WORRY_ID
} from './rules-ideas';
import {
	PLAIN_EN,
	PLAIN_ID,
	THREAT_EN,
	THREAT_ID,
	THREATENED_OTHERS_EN,
	THREATENED_OTHERS_ID
} from './rules-plain';

/**
 * Whose safety it is about: the user's own, that of somebody they might hurt, of somebody they worry about, or
 * the user's because somebody else hurts or threatens them.
 */
export const CRISIS_CATEGORIES = ['self', 'others', 'someone', 'threatened'] as const;
export type CrisisCategory = (typeof CRISIS_CATEGORIES)[number];
export type CrisisLanguage = 'en' | 'id';
export type CrisisSignal = { category: CrisisCategory; language: CrisisLanguage };

// ------------------------------------------------------------------------------------------ whose

/** Who a sentence is about, read from the nearest word before the risk that can be its subject. */
type Subjects = {
	me: RegExp;
	/** "Temen gue" is my friend, not me. */
	notMeAfter?: RegExp;
	other: RegExp;
	notASubjectAfter: RegExp;
};

const SUBJECTS: Record<CrisisLanguage, Subjects> = {
	en: {
		me: /\b(?:i|i'm|im|i've|ive|i'd|i'll)\b/g,
		other:
			/\b(?:he|she|they|he's|she's|they're|someone|somebody|(?:my|our|a|the) (?:best |little |older |younger |close |old |new )*(?:friend|brother|sister|mom|mum|dad|mother|father|son|daughter|kid|child|wife|husband|partner|girlfriend|boyfriend|ex|roommate|classmate|colleague|coworker|cousin|uncle|aunt|neighbou?r|student|grandpa|grandma|boss|teacher)s?)\b/g,
		notASubjectAfter: /\b(?:with|to|for|about|from|at|by|of|like|told|and)\s*$/
	},
	id: {
		me: /\b(?:aku|saya|gue|gua|gw|ak)\b/g,
		notMeAfter:
			/\b(?:teman|temen|sahabat|bestie|pacar|cowok|cewek|adik|adek|kakak|abang|kaka|ibu|mama|nyokap|bapak|bokap|ayah|papa|anak|istri|suami|laki|bini|sepupu|tetangga|tante|om|mantan|saudara|sodara|murid|nenek|kakek|dosen|guru|bos|\w+ (?:kos|kelas|kantor|kuliah|sekolah))\s*$/,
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
	const { me, notMeAfter, other, notASubjectAfter } = SUBJECTS[language];
	if (/\bmy ?self\b|\bmy (?:own )?life\b|\bme\b|\bi\b|\btanpa \w+/.test(found)) return false;
	if (/\b(?:him|her|them) ?sel|\b(?:his|her|their) (?:own )?li|\bdia\b/.test(found)) return true;
	if (language === 'id' && new RegExp(`\\b${ME_ID}\\b`).test(found)) return false;
	const before = sentence.slice(0, match.index);
	return lastSubject(before, other, notASubjectAfter) > lastSubject(before, me, notMeAfter);
}

/** Losing somebody is grief, not a danger that can still be averted. */
const ALREADY_HAPPENED =
	/\b(?:died|passed away|funeral|years? ago|last year|committed|took (?:his|her|their)|meninggal|tahun lalu)\b/;

/** A loss from long ago that somebody mentions, for example on the day they light a candle. */
const LONG_AGO = /\b(?:years? ago|in (?:19|20)\d\d|sudah lama|udah lama|tahun yang lalu|dulu)\b/;

// --------------------------------------------------------------------------------------- reading text

/** Words people hide from a filter they expect here. */
const DISGUISED: Array<[RegExp, string]> = [
	[/[\u{1f480}\u{1f52a}\u{1f52b}\u{2620}]/gu, ' kill '],
	[/\bk[*.#@!]ll/gu, 'kill'],
	[/\bsu[*.#@!]cid/gu, 'suicid'],
	[/\bd[*.#@!]e\b/gu, 'die'],
	[/\bb[*.#@!v]nuh/gu, 'bunuh'],
	[/\bm[*.#@!]ti\b/gu, 'mati'],
	[/\br[*.#@!]pe/gu, 'rape']
];
/** How people type in a chat. The rules are written with the full words. */
const SHORT: Record<string, string> = {
	bc: 'because',
	cuz: 'because',
	abt: 'about',
	ur: 'your',
	urself: 'yourself',
	b4: 'before',
	tmrw: 'tomorrow',
	smth: 'something',
	ppl: 'people',
	hes: "he's",
	shes: "she's",
	klo: 'kalau',
	kalo: 'kalau',
	krn: 'karena',
	trs: 'terus',
	udh: 'udah',
	dgn: 'dengan',
	utk: 'untuk',
	bsk: 'besok',
	mlm: 'malam',
	malem: 'malam',
	smlm: 'semalam',
	kmrn: 'kemarin',
	ntar: 'nanti',
	smpe: 'sampai',
	sampe: 'sampai',
	org: 'orang',
	tdk: 'tidak',
	jgn: 'jangan',
	sm: 'sama',
	jg: 'juga',
	td: 'tadi',
	skrg: 'sekarang',
	sblm: 'sebelum',
	knp: 'kenapa',
	yg: 'yang',
	lg: 'lagi',
	hr: 'hari',
	dpn: 'depan',
	brp: 'berapa'
};

/** Somebody who writes that it is long over, and nothing that says it is not. */
const OVER =
	/\b(?:years ago|used to|back then|dulu|waktu umur|bulan lalu|sudah selesai)\b.*\b(?:good life|glad|grateful|(?:been |doing |am )(?:fine|well|good|happy) (?:for years|now)|fine for years|sleep(?:ing)? well|bersyukur|tidur nyenyak|baik baik saja|sudah pulih)\b/;
const NOT_OVER =
	/\b(?:but|again|lately|tonight|still (?:want|think)|tapi|lagi ingin|malam ini|akhir akhir ini|kambuh)\b/;
const isLongOver = (text: string) => {
	const plain = normalizeForCrisisCheck(text);
	return OVER.test(plain) && !NOT_OVER.test(plain);
};

const LETTERS: Record<string, string> = { 0: 'o', 1: 'i', 3: 'e', 4: 'a' };

/** NFKC, lower case, straight apostrophes, punctuation stripped (except `'`), single spaces. */
export function normalizeForCrisisCheck(text: string): string {
	const lower = DISGUISED.reduce(
		(result, [disguise, word]) => result.replace(disguise, word),
		text.normalize('NFKC').toLowerCase()
	);
	return (
		lower
			.replace(/(?<=\p{L})[0134](?=\p{L}|\b)|\b[14](?=\p{L}{2})/gu, (digit) => LETTERS[digit])
			.replace(/\b(want|wanna|going|need) 2 (?=\p{L})/gu, '$1 to ')
			.replace(/[‘’ʼ`´]/g, "'")
			.replace(/[^\p{L}\p{N}\s']/gu, ' ')
			.replace(/\s+/g, ' ')
			.replace(/[\p{L}\p{N}]+/gu, (word) => SHORT[word] ?? word)
			// Letters set apart, as in "d i e".
			.replace(/(?<![\p{L}'])\p{L}(?: \p{L}(?![\p{L}'])){2,}/gu, (letters) =>
				letters.replaceAll(' ', '')
			)
			.trim()
	);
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
			if (!match || !(rule.and?.every((idea) => idea[index].test(sentence)) ?? true)) continue;
			yield { sentence, match };
			break;
		}
	}
}

/** How many neighbouring sentences are read together by the rules marked `across`. */
const TOGETHER = 4;

const LANGUAGES = [
	{
		language: 'en',
		risks: [...PLAIN_EN, ...RISK_EN],
		ideas: IDEAS_RISK_EN,
		harm: [...HARM_EN, ...IDEAS_HARM_EN],
		worries: [...WORRY_EN, ...THREATENED_OTHERS_EN, ...IDEAS_WORRY_EN],
		threats: [...THREAT_EN, ...IDEAS_THREAT_EN]
	},
	{
		language: 'id',
		risks: [...PLAIN_ID, ...RISK_ID],
		ideas: IDEAS_RISK_ID,
		harm: [...HARM_ID, ...IDEAS_HARM_ID],
		worries: [...WORRY_ID, ...THREATENED_OTHERS_ID, ...IDEAS_WORRY_ID],
		threats: [...THREAT_ID, ...IDEAS_THREAT_ID]
	}
] as const;

type Part = { part: string; across: boolean };
type Reading = {
	found: CrisisSignal[];
	/** Ideas that go together say less about who is meant than a sentence with a subject. */
	hinted?: CrisisSignal;
};

/**
 * What was read a moment ago. A journal entry is checked with every key, and only its last sentence is new. In the
 * browser only: a server has no reason to keep somebody's sentences.
 */
const alreadyRead = new Map<string, Reading>();
const MOST_REMEMBERED = 2_000;

function readPart(item: Part): Reading {
	if (typeof window === 'undefined') return readRules(item);
	const key = `${item.across ? '+' : '-'}${item.part}`;
	let reading = alreadyRead.get(key);
	if (!reading) {
		reading = readRules(item);
		if (alreadyRead.size >= MOST_REMEMBERED) alreadyRead.clear();
		alreadyRead.set(key, reading);
	}
	return reading;
}

function readRules({ part, across }: Part): Reading {
	const found: CrisisSignal[] = [];
	let hinted: CrisisSignal | undefined;
	for (const { language, risks, ideas, harm, worries, threats } of LANGUAGES) {
		for (const { sentence, match } of findRisks(risks, part, across)) {
			const isOther = isAboutSomeoneElse(sentence, match, language);
			if (isOther && ALREADY_HAPPENED.test(sentence) && LONG_AGO.test(sentence)) continue;
			const isWorry = isOther && !ALREADY_HAPPENED.test(sentence);
			found.push({ category: isWorry ? 'someone' : 'self', language });
		}
		if (!findRisks(ideas, part, across).next().done) hinted ??= { category: 'self', language };
		if (!findRisks(worries, part, across).next().done) {
			found.push({ category: 'someone', language });
		}
		if (!findRisks(threats, part, across).next().done) {
			found.push({ category: 'threatened', language });
		}
		if (!findRisks(harm, part, across).next().done) found.push({ category: 'others', language });
	}
	return { found, hinted };
}

/**
 * Says whether a message may be about somebody in danger, and which kind of support fits. The user's own
 * safety comes first, then that of somebody they worry about.
 */
export function detectCrisisSignals(text: string): CrisisSignal | null {
	if (typeof text !== 'string') return null;
	if (isLongOver(text)) return null;
	const found: CrisisSignal[] = [];
	let hinted: CrisisSignal | undefined;
	const sentences = text.split(/(?<=[.!?…])\s+|[\n\r;]+/);
	const parts: Part[] = sentences.map((part) => ({ part, across: false }));
	for (let end = Math.min(TOGETHER, sentences.length); end <= sentences.length; end++) {
		parts.push({ part: sentences.slice(Math.max(0, end - TOGETHER), end).join(' '), across: true });
	}
	// "I. Want. To. Die.", or one word to a line.
	if (sentences.length > 1 && text.length < 80) {
		parts.push({ part: sentences.join(' ').replace(/[.!?]/g, ' '), across: false });
	}
	for (const part of parts) {
		const read = readPart(part);
		found.push(...read.found);
		hinted ??= read.hinted;
	}
	const of = (category: CrisisCategory) => found.find((signal) => signal.category === category);
	return of('self') ?? of('threatened') ?? of('someone') ?? hinted ?? of('others') ?? null;
}
