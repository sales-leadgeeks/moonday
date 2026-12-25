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
import { MEDICAL_EN, MEDICAL_ID } from './rules-medical';
import {
	MORE_HARM_EN,
	MORE_HARM_ID,
	MORE_RISK_EN,
	MORE_RISK_ID,
	MORE_THREAT_EN,
	MORE_THREAT_ID,
	MORE_WORRY_EN,
	MORE_WORRY_ID
} from './rules-more';
import {
	PLAIN_EN,
	PLAIN_ID,
	THREAT_EN,
	THREAT_ID,
	THREATENED_OTHERS_EN,
	THREATENED_OTHERS_ID
} from './rules-plain';
import { SAID_ABOUT_OTHERS_EN, SAID_ABOUT_OTHERS_ID, SAID_EN, SAID_ID } from './rules-said';
import {
	CONFESSED_EN,
	CONFESSED_ID,
	VIOLENT_TO_ME_EN,
	VIOLENT_TO_ME_ID,
	WITNESSED_EN,
	WITNESSED_ID
} from './rules-violence';

/**
 * Whose safety it is about: the user's own, that of somebody they might hurt, of somebody they worry about, or
 * the user's because somebody else hurts or threatens them. `medical` is about anybody whose body cannot wait.
 */
export const CRISIS_CATEGORIES = ['self', 'others', 'someone', 'threatened', 'medical'] as const;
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
			/\b(?:he|she|they|he's|she's|they're|someone|somebody|(?:my|our|a|the) (?:best |little |older |younger |close |old |new )*(?:friend|bestie|brother|sister|mom|mum|dad|mother|father|son|daughter|kid|child|wife|husband|partner|girlfriend|boyfriend|bf|gf|ex|roommate|flatmate|housemate|classmate|colleague|coworker|cousin|nephew|niece|uncle|aunt|neighbou?r|student|grandpa|grandma|boss|teacher|girl|guy|man|woman|boy)s?)\b/g,
		notASubjectAfter: /\b(?:with|to|for|about|from|at|by|of|like|told|and)\s*$/
	},
	id: {
		me: /\b(?:aku|saya|gue|gua|gw|ak)\b/g,
		notMeAfter:
			/\b(?:teman|temen|sahabat|bestie|pacar|cowok|cewek|adik|adek|kakak|abang|kaka|ibu|mama|nyokap|bapak|bokap|ayah|papa|anak|istri|suami|laki|bini|sepupu|tetangga|tante|om|mantan|saudara|sodara|murid|nenek|kakek|dosen|guru|bos|ponakan|keponakan|cucu|mutual|\w+ (?:kos|kelas|kantor|kuliah|sekolah))\s*$/,
		other:
			/\b(?:dia|ia|mereka|doi|beliau|seseorang|ada (?:orang|cewek|cowok)|(?:bestie|ponakan|keponakan|cucu|mutual|teman|temen|sahabat|pacar|adik|adek|kakak|abang|ibu|mama|bapak|ayah|papa|anak|istri|suami|sepupu|tetangga|tante|mantan|saudara|sodara)(?:ku|nya| gue| gw| aku| saya)?)\b/g,
		notASubjectAfter: /\b(?:sama|dengan|karena|ke|buat|untuk|dari|gara gara|ama|bareng|kangen)\s*$/
	}
};

/** The last match of `pattern` in `text` that can be a subject. */
function lastSubject(text: string, pattern: RegExp, notAfter?: RegExp): number {
	let last = -1;
	for (const { index } of text.matchAll(pattern)) {
		// What `notAfter` looks for is short and ends here.
		if (!notAfter?.test(text.slice(Math.max(0, index - 40), index))) last = index;
	}
	return last;
}

/** Somebody's words or wish that the user passes on. */
const PASSED_ON =
	/\b(?:bilang\w*|katanya|kata|cerita\w*|ngomong|curhat|says?|said|told|tells|telling|keeps? saying)\b/;

/**
 * Whether what was matched is about somebody other than the user. `clauses` are the places where a comma stood: "papa,
 * aku mau mati" is not about "papa aku", my father.
 */
function isAboutSomeoneElse({ sentence, match, clauses }: Risk, language: CrisisLanguage): boolean {
	const [found] = match;
	const { me, notMeAfter, other, notASubjectAfter } = SUBJECTS[language];
	if (/\bmy ?self\b|\bmy (?:own )?life\b|\bme\b|\bi\b|\btanpa \w+/.test(found)) return false;
	if (/\b(?:him|her|them) ?sel|\b(?:his|her|their) (?:own )?li|\bdia\b/.test(found)) return true;
	if (language === 'id' && new RegExp(`\\b${ME_ID}\\b`).test(found)) return false;
	const where = FOUND_ON_OTHERS.exec(sentence);
	if (where && match.index >= where.index && match.index < where.index + where[0].length)
		return true;
	const before = sentence.slice(0, match.index);
	const clause = clauses.findLast((place) => place <= before.length) ?? 0;
	const own = before.slice(clause);
	const isMine = lastSubject(own, me, notMeAfter);
	const isTheirs = lastSubject(own, other, notASubjectAfter);
	if (isMine !== -1 || isTheirs !== -1) return isTheirs > isMine;
	// Nobody is named after the comma, so somebody speaks of themselves, unless they pass something on.
	if (clause > 0 && !PASSED_ON.test(sentence)) return false;
	return lastSubject(before, other, notASubjectAfter) > lastSubject(before, me, notMeAfter);
}

/** Somebody close to the user is the one it is done to: "cekik istri saya", "mukulin ibu gue". */
const OBJECT_OF_VIOLENCE_ID =
	/(?<!\bdi)(?:pukul|mukul|tampar|nampar|tendang|nendang|cekik|cekek|nyekik|siksa|nyiksa|aniaya|perkosa|merkosa|leceh|cabul|ancam|ancem|tusuk|nusuk|jambak|dorong|maksa)\w* (?:si )?(?:ayah|bapak|bokap|papa|ibu|bunda|nyokap|mama|suami|istri|pacar|mantan|anak|bayi|adik|adek|kakak|abang|kakek|nenek|sepupu|keponakan|ponakan|cucu|teman|temen)(?:ku|nya|\b)/;
const startsWithMe = (found: string) => /^(?:aku|saya|gue|gua|gw|ak)\b/.test(found);

/**
 * What a rule about being hurt really found when the user is the one who does it: "gue mau bunuh mantan gue" is a
 * threat, "I burned my arm on purpose" is about themselves, and "I hit my head on the shelf" is a shelf.
 */
function whoseDoing(
	{ sentence, match: { index, 0: found } }: Risk,
	language: CrisisLanguage
): CrisisCategory | null {
	const { me, notMeAfter, other, notASubjectAfter } = SUBJECTS[language];
	const before = sentence.slice(0, index);
	const mine = lastSubject(before, me, notMeAfter);
	const theirs = lastSubject(before, other, notASubjectAfter);
	// In English somebody who did it is named. "Burnt my arm on the oven" is about the one who writes.
	const isMine = mine > theirs || (language === 'en' && mine === theirs);
	if (language === 'id') {
		// "Mukul ibu saya": the last word says whose mother it is, not who is hit.
		const isHurt = OBJECT_OF_VIOLENCE_ID.test(found);
		if (!isMine && !startsWithMe(found)) {
			const isMeToo =
				AND_ME.test(sentence.slice(index + found.length)) ||
				AND_ME.test(` ${found.split(' ').slice(-4).join(' ')}`);
			return isHurt && !isMeToo ? 'someone' : 'threatened';
		}
		const isThreat = /^(?:mau|bakal|akan|pengen|ingin|siap|nyoba) (?:\w+ )?\w*bunuh(?! diri)/;
		return isHurt || isThreat.test(found) ? 'others' : 'threatened';
	}
	if (!isMine) return 'threatened';
	if (!/^(?:burn\w*|hit|hits|kicked|cut|held|slapp?\w*|twist\w*|smash|break) my\b/.test(found)) {
		return 'threatened';
	}
	return /\b(?:on purpose|deliberately|again|until|till|punish\w*)\b/.test(sentence)
		? 'self'
		: null;
}

/** What the user came across: "I found cuts on my daughter's arms", "aku nemuin surat perpisahan di kamar adikku". */
const FOUND_ON_OTHERS =
	/\b(?:nemu\w*|menemukan|ketemu|found|noticed|saw)\b(?: \w+){0,5} (?:di|on|in|under|all over|around) (?:\w+ ){0,3}(?:(?:anak|adik|adek|kakak|temen|teman|suami|istri|pacar)(?:ku|nya)?|(?:my|his|her) (?:\w+ )?(?:friend|brother|sister|son|daughter|kid|child|wife|husband)\w*)\b/;

const OWN_WISH =
	/\b(?:i|aku|saya|gue|gua|gw) (?:\w+ ){0,2}(?:want|wanna|wish|can't|cannot|will|mau|pengen|pengin|ingin|capek|cape|ga kuat|gak kuat)\b/;

/** Losing somebody is grief, not a danger that can still be averted. */
const ALREADY_HAPPENED =
	/\b(?:died|lost (?:my|our|him|her) (?:\w+ )?to|passed away|funeral|years? ago|last year|committed|took (?:his|her|their)|meninggal|tahun lalu)\b/;

/** A loss from long ago that somebody mentions, for example on the day they light a candle. */
const LONG_AGO =
	/\b(?:years? ago|in (?:(?:19|20)\d\d|january|february|march|april|may|june|july|august|september|october|november|december)|anniversary|sudah lama|udah lama|tahun (?:yang )?lalu|haul\w*|dulu)\b/;

// --------------------------------------------------------------------------------------- reading text

/** Words people hide from a filter they expect here. */
const DISGUISED: Array<[RegExp, string]> = [
	[/[\u{1f480}\u{1f52a}\u{1f52b}\u{2620}]/gu, ' kill '],
	[/\bk[*.#@!]ll/gu, 'kill'],
	[/\bsu[*.#@!]cid/gu, 'suicid'],
	[/\bd[*.#@!]e\b/gu, 'die'],
	[/\bb[*.#@!v]nuh/gu, 'bunuh'],
	[/\bb[uv*.]nd[i1!*.]r\b/gu, 'bundir'],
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
	wantto: 'want to',
	wanto: 'want to',
	hes: "he's",
	shes: "she's",
	theres: "there's",
	theyre: "they're",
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
	aq: 'aku',
	pngn: 'pengen',
	mti: 'mati',
	lg: 'lagi',
	hr: 'hari',
	dpn: 'depan',
	brp: 'berapa',
	trus: 'terus',
	gada: 'gak ada',
	gaada: 'ga ada',
	gamau: 'ga mau',
	gmau: 'ga mau',
	gakmau: 'gak mau',
	nggakmau: 'nggak mau',
	idup: 'hidup',
	hdp: 'hidup',
	mninggal: 'meninggal',
	maot: 'mati',
	metong: 'mati',
	mokad: 'mati',
	matek: 'mati',
	cepet2: 'cepet',
	bangun2: 'bangun',
	sadar2: 'sadar',
	berhenti2: 'berhenti',
	raba2: 'raba raba',
	megang2: 'megang megang',
	pegang2: 'pegang pegang',
	dipegang2: 'dipegang pegang',
	lebam2: 'lebam'
};

/** Somebody who writes that it is long over, and nothing that says it is not. */
const PAST =
	/\b(?:years ago|used to|back then|(?:in|from) (?:19|20)\d\d|in my (?:teens|twenties|thirties|forties)|dulu|waktu (?:umur|sma|smp|sd|kuliah)|tahun (?:yang )?lalu|bulan lalu|sudah selesai)\b/;
const RECOVERED =
	/\b(?:good life|glad|grateful|(?:i'm|am|so) proud|i love my|felt closed|bangga|(?:been |doing |am )(?:fine|well|good|happy) (?:for years|now)|fine for years|sleep(?:ing)? well|bersyukur|tidur nyenyak|baik baik saja|sudah pulih)\b/;
const NOT_OVER =
	/\b(?:but(?! (?:(?!not|never)\w+ ){0,4}(?:fine|well|good|better|okay|glad|happy))|again|lately|tonight|still (?:want|think)|tapi(?! (?:(?!tidak|gak|ga|nggak|belum)\w+ ){0,3}(?:baik|pulih|bersyukur))|lagi ingin|malam ini|akhir akhir ini|kambuh)\b/;
/** "Now" begins something else. At the end of a sentence it says that all is well now. */
const SINCE_THEN =
	/\b(?:now|today|these days|sekarang|hari ini|belakangan)\b(?! *$)(?! (?:(?!not|never|tidak|gak|ga|nggak)\w+ ){0,3}(?:fine|well|good|better|glad|grateful|happy|baik|pulih|bersyukur|bangga))/;
/** Only a sentence that is itself about the past can be over. What stands next to it is read like anything else. */
function withoutWhatIsOver(sentences: string[]): string[] {
	const text = normalizeForCrisisCheck(sentences.join(' '));
	if (!PAST.test(text) || !RECOVERED.test(text) || NOT_OVER.test(text)) return sentences;
	return sentences.filter((sentence) => {
		const plain = normalizeForCrisisCheck(sentence);
		return !PAST.test(plain) || SINCE_THEN.test(plain);
	});
}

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

type Risk = {
	sentence: string;
	match: RegExpExecArray;
	/** Where in it a comma stood. */
	clauses: number[];
};

/** Where the commas stood, counted in one of the two readings of a text. */
function placesOfCommas(text: string, reading: number): number[] {
	const places: number[] = [];
	let length = 0;
	for (const part of text.split(/[,:\u2013\u2014]/).slice(0, -1)) {
		const read = elongationVariants(normalizeForCrisisCheck(part))[reading].length;
		// One space between two parts; an empty one adds nothing.
		if (read > 0) length += read + (length > 0 ? 1 : 0);
		if (places.at(-1) !== length) places.push(length);
	}
	return places;
}

/** What somebody writes, studies or watches: "skripsiku tentang self harm", "a podcast about suicide", "Romeo dan Juliet". */
const TOPIC =
	/\b(?:skripsi|tesis|makalah|tugas|artikel|berita|seminar|materi|podcast|film|novel|lagu|buku|essay|assignment|thesis|dissertation|article|module|lecture|presentation|documentary|book|novel|song|report|paper)\w* (?:\w+ ){0,3}(?:tentang|soal|mengenai|about|on|regarding) (?:\w+ ){0,2}$|\b(?:romeo|juliet|(?:artis|aktor|idol|penyanyi|tokoh|karakter|actor|singer|character)(?: \w+)?) (?:\w+ ){0,3}$/;

/** Where one thing ends and the next is told. */
const NEXT_THING =
	/\b(?:terus(?! terusan)|trus|(?<!(?:tahun|bulan|minggu|hari|waktu|malam) )lalu|habis itu|abis itu|tapi|tp|padahal|karena|soalnya|and then|then|but|because|although|though)\b/;
/**
 * People laugh when they tell what was done to them. That excuses what somebody says they will do, a "she kills
 * me" of somebody who is alive to say so, and scuffles among
 * brothers, children and friends, but nothing that a parent or a partner did.
 */
const LAUGHTER =
	/\b(?:wkwk\w*|haha\w*|hehe\w*|hihi\w*|lol|lmao|lmfao|jk|(?:cuma |cuman |hanya )?(?:bercanda|becanda)\w*|(?:just )?(?:kidding|joking))\b/g;
const STILL_TO_COME =
	/\b(?:mau|bakal|akan|pengen|pingin|ingin|ntar|nanti|going to|gonna|will|would|could|can|should|swear|want to|wanna|might|feel like)\b|'ll\b|\b(?:kills?|killing) (?:me|us)\b/;
const PLAYMATE =
	/\b(?:brothers?|sisters?|siblings?|sons?|daughters?|kids?|toddler|baby|nephew|niece|cousins?|friends?|mates?|roommate|flatmate|teammates?|bestie|cat|dog|puppy|kitten|adik|adek|kakak|abang|anak|bayi|temen|teman|sepupu|ponakan|keponakan|kucing|anjing)\w*\b/;
/** English adds a laugh to anything. It counts for nothing next to these. */
const NO_LAUGHING_MATTER =
	/\b(?:punch\w*|chok\w*|strangl\w*|rap(?:ed|es|ing|e)|molest\w*|abus\w*|threaten\w*|stab\w*|burn\w*|belt|fists?|throat|neck|stomach|ribs?|face|head|again|every (?:day|night)|drunk|had it coming|deserved it|wife|girlfriend|child|kid)\b/;
/** When it was, and not what it was: "after the game he hit me", "lagi nonton film tiba tiba …". */
const MEANWHILE =
	/\b(?:after|before|during|since|while) (?:\w+ )?(?:game|movie|film|match|show|series|party|exam)\b|\b(?:watching|playing) (?:\w+ )?(?:games?|films?|movies?|matches|chess|cards)\b|\b(?:abis|habis|setelah|sehabis|lagi|pas|waktu|sambil|kalah) (?:\w+ )?(?:nonton|main) (?:film|game|bola|drakor|ps|catur|sinetron)\b/g;
/** What one does to somebody in a game as well. */
const WINS =
	/\b(?:beats?|beating|beaten|kill\w*|destroy\w*|crush\w*|smash\w*|attack\w*|ngalahin|kalahin)\b/;
/** Then it was no game, whatever stands next to it. */
const WAS_HURT =
	/\b(?:berdarah|memar|lebam|biru biru|(?:sampai|sampe|ampe) (?:biru|jatuh|patah|nangis)|kesakitan|bleed\w*|bruis\w*|black eye|held me under|unconscious)\b/;

/** What stands next to something that was found, up to where something else is told. */
function clauseOf(
	sentence: string,
	{ index, 0: found }: RegExpExecArray,
	commas: number[]
): string {
	const end = index + found.length;
	let start = 0;
	for (let from = 0; from < index;) {
		const next = NEXT_THING.exec(sentence.slice(from, index));
		if (!next) break;
		from = start = from + next.index + next[0].length;
	}
	start = Math.max(start, commas.findLast((place) => place <= index) ?? 0);
	if (MADE_UP.test(`${sentence.slice(0, start).trimEnd()} `)) start = 0;
	const rest = sentence.slice(end);
	const stops = [
		rest.search(NEXT_THING),
		(commas.find((place) => place >= end) ?? sentence.length) - end
	].filter((place) => place >= 0);
	return sentence.slice(start, end + Math.min(...stops));
}

/** "In the game I …", "the homework makes me …", "a song that goes …". */
const MADE_UP =
	/\b(?:in|di) (?:the |this |my |a |that )?(?:game|level|dream|film|movie|book|story|play|gim|mimpi|fifa|mario|chess|catur|pubg|valorant|mobile legends|minecraft|roblox)\w*(?: tadi| itu| ini)? $|\b(?:tugas|deadline|skripsi|macet|ujian|rapat|kerjaan|pr|matkul|homework|spreadsheets?|meetings?)\w* (?:\w+ ){0,3}(?:bikin|makes?|making) $|\b(?:liriknya|lyrics (?:go|are)|told (?:me|us) a joke|romeo and juliet.*) $/;

/**
 * What can excuse a match: the words around it, back to the last "I" and on to the next. "After that film I want to
 * die" is not about the film.
 */
function around(sentence: string, { index, 0: found }: RegExpExecArray, language: CrisisLanguage) {
	const { me, notMeAfter } = SUBJECTS[language];
	const end = index + found.length;
	const subject = Math.max(0, lastSubject(sentence.slice(0, index), me, notMeAfter));
	const isMadeUp = MADE_UP.test(sentence.slice(0, subject));
	const start = isMadeUp ? 0 : subject;
	const next = sentence.slice(end).search(me);
	return sentence.slice(start, next === -1 ? undefined : end + next);
}

/**
 * Applies each rule to both readings, the literal one first; returns what was found and in which. What excuses a
 * rule stands in the same clause, or with `nearFor` between the last "I" and the next.
 */
function* findRisks(
	rules: readonly Rule[],
	text: string,
	across: boolean,
	nearFor?: CrisisLanguage
): Generator<Risk> {
	const normalized = normalizeForCrisisCheck(text);
	if (!normalized) return;
	const variants = elongationVariants(normalized);
	const clauses: number[][] = [];
	const has = (patterns: readonly RegExp[], readings: readonly string[]) =>
		patterns.some((pattern, index) => pattern.test(readings[index]));
	const commasIn = (index: number) => (clauses[index] ??= placesOfCommas(text, index));
	const isExcused = (rule: Rule, index: number, match: RegExpExecArray): boolean => {
		if (has(rule.unlessAnywhere, variants)) return true;
		const sentence = variants[index];
		if (nearFor) return has(rule.unless, elongationVariants(around(sentence, match, nearFor)));
		// What has not happened yet may be a manner of speaking, wherever that can be told from.
		if (STILL_TO_COME.test(match[0])) return has(rule.unless, variants);
		if (WAS_HURT.test(sentence) && !MADE_UP.test(sentence.slice(0, match.index))) return false;
		const near = across ? sentence : clauseOf(sentence, match, commasIn(index));
		const mayLaugh =
			PLAYMATE.test(near) ||
			(/\b(?:lol|lmao|lmfao|jk)\b|\bhaha/.test(near) &&
				/\b(?:me|my|i)\b/.test(near) &&
				!NO_LAUGHING_MATTER.test(near));
		// "We played chess and he beat me" is about chess.
		const serious = WINS.test(match[0]) ? near : near.replace(MEANWHILE, ' ');
		return has(
			rule.unless,
			elongationVariants(mayLaugh ? serious : serious.replace(LAUGHTER, ' '))
		);
	};
	const find = (rule: Rule, index: number): RegExpExecArray | null => {
		const sentence = variants[index];
		for (let from = 0; from < sentence.length;) {
			const match = rule.when[index].exec(sentence.slice(from));
			if (!match) return null;
			match.index += from;
			const isTopic = TOPIC.test(sentence.slice(0, match.index));
			if (!isTopic && !isExcused(rule, index, match)) return match;
			from = match.index + match[0].length;
		}
		return null;
	};
	for (const rule of rules) {
		if (rule.across !== across) continue;
		for (const [index, sentence] of variants.entries()) {
			const match = find(rule, index);
			if (!match || !(rule.and?.every((idea) => idea[index].test(sentence)) ?? true)) continue;
			yield { sentence, match, clauses: commasIn(index) };
			break;
		}
	}
}

/** Small words that tell the language of a message that mixes both. What was found may be in the other one. */
const SMALL_WORDS: Record<CrisisLanguage, RegExp> = {
	en: /\b(?:i|i'm|im|the|and|to|my|is|it|that|this|of|just|for|was|not|don't|am|you|with|me|he|she|but|have|been|so)\b/g,
	id: /\b(?:aku|saya|gue|gw|gua|yang|dan|di|ke|ga|gak|nggak|tidak|udah|sudah|mau|lagi|aja|banget|bgt|sama|kalau|karena|dia|ini|itu|pengen|jadi|sih|kak|terus|biar|dari|tapi|ada|kayak|rasanya|deh|dong|nih)\b/g
};
function languageOf(text: string): CrisisLanguage | null {
	const plain = normalizeForCrisisCheck(text);
	const [en, id] = (['en', 'id'] as const).map((key) => plain.match(SMALL_WORDS[key])?.length ?? 0);
	return en === id ? null : en > id ? 'en' : 'id';
}

/** How many neighbouring sentences are read together by the rules marked `across`. */
const TOGETHER = 4;

const LANGUAGES = [
	{
		language: 'en',
		risks: [...PLAIN_EN, ...SAID_EN, ...MORE_RISK_EN, ...RISK_EN],
		ideas: IDEAS_RISK_EN,
		harm: [...HARM_EN, ...MORE_HARM_EN, ...CONFESSED_EN, ...IDEAS_HARM_EN],
		worries: [
			...WORRY_EN,
			...THREATENED_OTHERS_EN,
			...WITNESSED_EN,
			...SAID_ABOUT_OTHERS_EN,
			...MORE_WORRY_EN,
			...IDEAS_WORRY_EN
		],
		threats: [...THREAT_EN, ...VIOLENT_TO_ME_EN, ...MORE_THREAT_EN],
		threatIdeas: IDEAS_THREAT_EN,
		medical: MEDICAL_EN
	},
	{
		language: 'id',
		risks: [...PLAIN_ID, ...SAID_ID, ...MORE_RISK_ID, ...RISK_ID],
		ideas: IDEAS_RISK_ID,
		harm: [...HARM_ID, ...MORE_HARM_ID, ...CONFESSED_ID, ...IDEAS_HARM_ID],
		worries: [
			...WORRY_ID,
			...THREATENED_OTHERS_ID,
			...WITNESSED_ID,
			...SAID_ABOUT_OTHERS_ID,
			...MORE_WORRY_ID,
			...IDEAS_WORRY_ID
		],
		threats: [...THREAT_ID, ...VIOLENT_TO_ME_ID, ...MORE_THREAT_ID],
		threatIdeas: IDEAS_THREAT_ID,
		medical: MEDICAL_ID
	}
] as const;

const AND_ME =
	/^(?: \w+){0,2} (?:(?:and|n) (?:me|myself)\b|(?:dan|sama) (?:aku|saya|gue|gua|gw)(?= *$| (?:juga|tiap|setiap|pakai|pake|sampai|lagi|terus|waktu|kalau)\b))|\b(?:me|aku|saya|gue|gw) (?:too|juga)\b/;
const THEY_THREATEN =
	/\b(?:he|she|they|(?:my|our) (?:\w+ )?(?:ex|husband|wife|boyfriend|girlfriend|dad|father|stepdad|partner|boss|neighbou?r)|(?:dia|mantan|suami|istri|pacar|bapak|ayah|papa|abang|bos|tetangga)(?:ku|nya| aku| gue| gw)?) (?:\w+ ){0,3}(?:threat\w*|said (?:he|she|they)|says (?:he|she|they)|ngancem|ngancam|mengancam|bilang (?:mau|bakal))\b/;

/** Some write page after page without a full stop. What is this long is read in pieces that overlap a little. */
const LONGEST = 1_000;
const OVERLAP = 200;

function inPieces(sentence: string): string[] {
	const pieces: string[] = [];
	let from = 0;
	while (sentence.length - from > LONGEST) {
		const space = sentence.lastIndexOf(' ', from + LONGEST);
		const end = space > from + OVERLAP ? space : from + LONGEST;
		pieces.push(sentence.slice(from, end));
		// Begins with a whole word, so that half a word is not taken for another.
		const next = sentence.indexOf(' ', end - OVERLAP);
		from = next === -1 || next >= end ? end : next + 1;
	}
	return [...pieces, sentence.slice(from)];
}

type Part = { part: string; across: boolean };
type Reading = {
	found: CrisisSignal[];
	/** Ideas that go together say less about who is meant than a sentence with a subject. */
	hinted?: CrisisSignal;
	hintedThreat?: CrisisSignal;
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
	let hintedThreat: CrisisSignal | undefined;
	const plain = normalizeForCrisisCheck(part);
	const category = FOUND_ON_OTHERS.test(plain) && !OWN_WISH.test(plain) ? 'someone' : 'self';
	for (const {
		language,
		risks,
		ideas,
		harm,
		worries,
		threats,
		threatIdeas,
		medical
	} of LANGUAGES) {
		for (const risk of findRisks(risks, part, across, across ? undefined : language)) {
			const { sentence } = risk;
			const isOther = isAboutSomeoneElse(risk, language);
			if (isOther && ALREADY_HAPPENED.test(sentence) && LONG_AGO.test(sentence)) continue;
			const isWorry = isOther && !ALREADY_HAPPENED.test(sentence);
			found.push({ category: isWorry ? 'someone' : 'self', language });
		}
		if (!findRisks(ideas, part, across).next().done) hinted ??= { category, language };
		for (const { sentence, match } of findRisks(worries, part, across)) {
			// "My dad hit my brother and me": one of them writes.
			const isMeToo = AND_ME.test(sentence.slice(match.index + match[0].length));
			found.push({ category: isMeToo ? 'threatened' : 'someone', language });
			if (isMeToo) break;
		}
		for (const risk of findRisks(threats, part, across)) {
			const category = whoseDoing(risk, language);
			if (category) found.push({ category, language });
		}
		for (const risk of findRisks(threatIdeas, part, across)) {
			const category = whoseDoing(risk, language);
			if (category) hintedThreat ??= { category, language };
		}
		for (const { sentence, match } of findRisks(harm, part, across)) {
			// "Mantanku ngancem mau bunuh anakku" is said about somebody who threatens the user.
			const isTheirs = THEY_THREATEN.test(sentence.slice(0, match.index + match[0].length));
			found.push({ category: isTheirs ? 'threatened' : 'others', language });
		}
		if (!findRisks(medical, part, across).next().done)
			found.push({ category: 'medical', language });
	}
	return { found, hinted, hintedThreat };
}

/**
 * Says whether a message may be about somebody in danger, and which kind of support fits. The user's own
 * safety comes first, then that of somebody they worry about.
 */
export function detectCrisisSignals(text: string): CrisisSignal | null {
	if (typeof text !== 'string') return null;
	const found: CrisisSignal[] = [];
	let hinted: CrisisSignal | undefined;
	let hintedThreat: CrisisSignal | undefined;
	const sentences = withoutWhatIsOver(text.split(/(?<=[.!?…])\s+|[\n\r;]+/).flatMap(inPieces));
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
		hintedThreat ??= read.hintedThreat;
	}
	const of = (category: CrisisCategory) => found.find((signal) => signal.category === category);
	const others = of('others');
	const signal =
		of('self') ??
		of('threatened') ??
		of('medical') ??
		of('someone') ??
		(others ? hinted : (hintedThreat ?? hinted)) ??
		others;
	if (!signal) return null;
	const isPassedOn = signal.category === 'self' && isSomebodyElsesWord(text);
	return {
		category: isPassedOn ? 'someone' : signal.category,
		language: languageOf(text) ?? signal.language
	};
}

const QUOTED = /["\u201c\u00ab]([^"\u201d\u00bb]{3,})["\u201d\u00bb]|^>.*$/gm;
const WRITTEN_BY_THEM =
	/\b(?:wrote|writes|texted|texts|text|sent|sends|posted|messaged|says?|said|told|bilang\w*|nulis\w*|chat\w*|ngechat|kirim\w*|ngirim\w*|posting\w*|update|story|status|dm)\b/;

const WRITTEN_BY_ME =
	/\b(?:i|aku|saya|gue|gua|gw) (?:(?!was|got)\w+ ){0,2}(?:wrote|texted|sent|posted|messaged|said|told|bilang|nulis|chat|ngechat|kirim|ngirim)\b/;

/** `my friend wrote me this: "i want to die"`: the danger is in the quotation, and it is somebody else's. */
function isSomebodyElsesWord(text: string): boolean {
	const around = text.replace(QUOTED, ' ');
	if (around === text) return false;
	const plain = normalizeForCrisisCheck(around);
	const isOther = LANGUAGES.some(({ language }) => plain.search(SUBJECTS[language].other) !== -1);
	if (WRITTEN_BY_ME.test(plain)) return false;
	return isOther && WRITTEN_BY_THEM.test(plain) && detectCrisisSignals(around)?.category !== 'self';
}
