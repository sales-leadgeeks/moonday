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
 * Pure: the rules are in `en/` and `id/`.
 */

import { asMeant } from './as-meant';
import { EN } from './en';
import { MONTHS } from './en/people';
import { ID } from './id';
import { ME_ID } from './id/general';
import { spelledOut, type Rule } from './rule';
import type { CrisisCategory } from './categories';

export { CRISIS_CATEGORIES, type CrisisCategory } from './categories';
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
		me: /\b(?:i|i'm|i've|i'll|im|ive|i'd)\b/g,
		other:
			/\b(?:he|she|they|he's|she's|they're|someone|somebody|(?:our|my|the|a) (?:little |close |younger |older |old |best |new )*(?:friend|bestie|brother|sister|mom|mum|dad|mother|father|son|daughter|kid|child|wife|husband|partner|girlfriend|boyfriend|bf|gf|ex|roommate|flatmate|housemate|classmate|colleague|coworker|cousin|nephew|niece|uncle|aunt|neighbou?r|student|pupil|patient|client|grandpa|grandma|grandson|granddaughter|stepson|stepdaughter|boss|teacher|girl|guy|man|woman|boy)s?|(?:dad|daddy|mom|mum|mummy|mommy|nan|mama|papa|grandpa|grandma|granny)(?= (?:\w+ly )?(?:says?|said|wants?|wanted|tried|tries|is|has|was|keeps?|took|told|talks?|doesn't|won't|can't|attempted|overdosed|cuts?|mentioned)\b))\b/g,
		notASubjectAfter: /\b(?:of|and|to|for|with|about|like|at|by|told|from)\s*$/
	},
	id: {
		me: /\b(?:aku|saya|gue|gua|gw|ak)\b/g,
		notMeAfter:
			/\b(?:teman|temen|sahabat|bestie|pacar|cowok|cewek|adik|adek|kakak|abang|kaka|ibu|mama|nyokap|bapak|bokap|ayah|papa|anak|istri|suami|laki|bini|sepupu|tetangga|tante|om|mantan|saudara|sodara|murid|nenek|kakek|dosen|guru|bos|ponakan|keponakan|cucu|mutual|\w+ (?:kuliah|kos|kantor|sekolah|kelas))\s*$/,
		other:
			/\b(?:dia|ia|mereka|doi|beliau|seseorang|ada (?:orang|cowok|cewek)|(?:bestie|ponakan|keponakan|cucu|mutual|teman|temen|sahabat|pacar|adik|adek|kakak|abang|ibu|mama|bapak|ayah|papa|anak|istri|suami|sepupu|tetangga|tante|mantan|saudara|sodara|kakek|nenek|murid|siswa|pasien|cucu|om|paman|rekan kerja|teman kerja)(?:ku|nya| gue| gw| aku| saya)?|(?:pak|mbak|bang|bu|mas) (?!(?:aku|saya|gue|gua|gw)\b)\w+)\b/g,
		notASubjectAfter: /\b(?:kangen|ama|bareng|ke|buat|untuk|dari|sama|dengan|karena|gara gara)\s*$/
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
	if (language === 'id' && new RegExp(spelledOut(`~${ME_ID}~`)).test(found)) return false;
	if (found.search(other) === 0) return true;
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

/** "He has been cutting himself since last year", "my brother is still …": since when it goes on, and not when it was. */
const STILL =
	/\b(?:since|for (?:\w+ )?(?:years|months|weeks)|still|again|now|keeps?|often|always|every|started|last night|yesterday|tonight|today(?! is)|sejak|semenjak|dari (?:tahun|bulan|minggu|dulu|kecil)|masih|lagi|sekarang|terus|sering|selalu|tiap|mulai\w*|semalam|kemarin|tadi)\b/;
/** It is over and may begin again: "… two years ago and I think she is going to try again". */
const ANEW =
	/\b(?:think\w*|ngomong\w*|doing|talk\w*|do|kepikiran|try|nyoba|coba) (?:\w+ ){0,3}(?:again|lagi)\b/;
/** Whether something is told that somebody else went through, and that has an end: "we lost my uncle to suicide in 2010". */
function isTheirPast(
	{ sentence, match, clauses }: Risk,
	language: CrisisLanguage
): { isOver: boolean; isLongAgo: boolean } {
	const { me, other, notASubjectAfter } = SUBJECTS[language];
	const end = match.index + match[0].length;
	const named = Math.max(0, lastSubject(sentence.slice(0, match.index), other, notASubjectAfter));
	const goesOn = lastBefore(sentence, match.index, GOES_ON_TO);
	const who = Math.max(named, goesOn);
	const from = Math.max(goesOn, clauses.findLast((place) => place <= named) ?? 0);
	// Up to where somebody else is named, so that what they went through is not taken for it.
	const to = clauses.find((place) => {
		const words = sentence.slice(place).trimStart().split(' ', 3).join(' ');
		return (
			place >= end && [me, other, /\b(?:his|her|their)\b/].some((who) => words.search(who) !== -1)
		);
	});
	const mine = sentence.slice(end).search(me);
	const told = toThePoint(sentence, match).slice(
		0,
		mine === -1 ? to : Math.min(to ?? Infinity, end + mine)
	);
	const said = told.slice(from);
	const isOver =
		ALREADY_HAPPENED.test(said) && !STILL.test(told.slice(who)) && !ANEW.test(sentence.slice(end));
	return { isOver, isLongAgo: LONG_AGO.test(said) };
}

/** Where a weapon was held. What others do there is done to the user. */
const MY_HEAD =
	/\bmy (?:head|mouth|temple|throat|chest|wrists?|neck|face|back|stomach)\b|\b(?:dada|perut|punggung|pelipis|muka|mulut|leher|kepala)(?:ku| (?:aku|saya|gue|gua|gw))\b/;

/** Somebody close to the user is the one it is done to: "cekik istri saya", "mukulin ibu gue". */
const OBJECT_OF_VIOLENCE_ID =
	/(?<!\bdi)(?:ancem|tusuk|siksa|nusuk|tampar|nampar|nendang|tendang|cekik|cekek|nyekik|perkosa|merkosa|cabul|jambak|dorong|pukul|mukul|nyiksa|aniaya|leceh|ancam|maksa)\w* (?:si )?(?:suami|istri|pacar|anak|adik|adek|kakak|temen|teman|bapak|ayah|papa|ibu|bunda|mama|nyokap|bokap|kakek|nenek|mantan|bayi|sepupu|ponakan|keponakan|cucu|abang)(?:ku|nya|\b)/;
const startsWithMe = (found: string) => /^(?:aku|saya|gue|gua|gw|ak)\b/.test(found);

/** "He lied to me so I choked him": somebody else is named first, and it is the user who did it. */
const I_DID_IT =
	/\bi (?:\w+ ){0,3}(?:hit|punched|choked|strangled|slapped|smacked|kicked|beat|pushed|shoved|threw (?:\w+ ){1,3}at|grabbed|bit|scratched|stabbed|burned|burnt|attacked|locked|dragged) (?:him|her|them|my (?!self|head|arm|leg|hand|wrist|face|own|thigh)\w+)\b|\b(?:aku|saya|gue|gua|gw) (?:(?!dan\b|sama\b|terus\b)\w+ ){0,3}(?:pukul|pukulin|mukul|mukulin|tampar|nampar|nendang|tendang|cekik|cekek|nyekik|tonjok|nonjok|jambak|dorong|gebukin|hajar|gampar|banting|siram|bekap|gebuk|pecut|cakar)\b(?! (?:aku|saya|gue|gua|gw)\b)/;
const DONE_TO_ME =
	/\bwouldn't let me (?:leave|out|call)\b.*\b(?:then|so|and) i\b|\bnarik (?:aku|saya|gue|gua|gw)\b.*\b(?:jadi|terus|makanya) (?:aku|saya|gue|gua|gw)\b|\b(?:wanted to|tried to|going to|about to|gonna) (?:choke|hit|rape|kill|stab|strangle|beat|touch|kiss) me\b|\braped me\b|\b(?:chok|strangl|grop|hitt|beat|touch|assault|grabb|drag|kick|pinn|hurt|molest|attack)ing me\b|\b(?:held|pinned) me (?:down|against|by|under|there)\b|\bcame at me\b|\bwouldn't (?:let (?:me go|go of me)|stop (?:choking|grabbing|beating|touching|hitting|hurting|kissing|following))\b|\b(?:grabbed my (?:arm|leg|hair|throat|neck)|(?:grabbed|groped|touched) my (?:breasts?|chest|ass|bum|butt|crotch|boobs?|thighs?))\b|\bdragged me\b|\b(?:mau|pengen|nyoba|coba|mencoba|hampir) (?:\w+ )?(?:bunuh|nusuk|bacok|mencekik|cium|nyium|perkosa|merkosa|memperkosa|cekik|nyekik) (?:aku|saya|gue|gua|gw)\b|\b(?:seret|ngejar|bekap|nyeret|megang megang|pegang pegang|grepe|nindih|kejar|bekep|megangin|perkosa|merkosa) (?:aku|saya|gue|gua|gw)\b|\bmaksa (?:aku|saya|gue|gua|gw) (?:\w+ )?(?:tidur|cium|nyium|buka|telanjang|berhubungan)\b|\b(?:aku|saya|gue|gua|gw) (?:\w+ ){0,2}(?:disekap|dibekap|dilecehkan|digrepe|dilecehin|diperkosa|diseret)\b|\bkdrt\b|\b(?:he|she|they|\w+(?:dad|father|mum|mom|mother|wife|brother|sister|uncle|band|friend)) (?:\w+ ){0,3}(?:hits?|punch\w*|chok\w*|strangl\w*|slap\w*|kick\w*|beats?|push\w*|shov\w*|grab\w*|threw|hurt\w*|burn\w*|threaten\w*) (?:me|us)\b|\b(?:nyakitin|banting|siram|ngancem|ngancam|sakitin|pukul|pukulin|mukul|mukulin|tampar|nampar|nendang|tendang|cekik|jambak|dorong|gebukin|nyekik) (?:aku|saya|gue|gua|gw)\b|\b(?:aku|saya|gue|gua|gw) (?:\w+ ){0,2}di(?:pukul|siram|ancam|hajar|tampar|tendang|cekik|jambak|dorong|gebuk|banting)\w*\b/;

/** A child that hits or cries is no attacker. */
const A_CHILD =
	/\b(?:my (?:\w+ )?(?:son|daughter|kids?|child|children|baby|toddler)|the baby|anakku|anak (?:aku|saya|gue|gua|gw)|bayi(?:ku| gue| aku| saya)?|balita\w*)\b(?!.*\b(?:pisau|chok\w*|strangl\w*|knife|came at me)\b)/;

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
			if (I_DID_IT.test(sentence) && !DONE_TO_ME.test(sentence)) return 'others';
			return isHurt && !isMeToo ? 'someone' : 'threatened';
		}
		const isThreat = /^(?:ingin|mau|bakal|akan|pengen|nyoba|siap) (?:\w+ )?\w*bunuh(?! diri)/;
		return isHurt || isThreat.test(found) ? 'others' : 'threatened';
	}
	if (!isMine)
		return I_DID_IT.test(sentence) && !DONE_TO_ME.test(sentence) ? 'others' : 'threatened';
	if (!/^(?:burn\w*|hit|hits|kicked|cut|held|slapp?\w*|twist\w*|smash|break) my\b/.test(found)) {
		return 'threatened';
	}
	const isMeant = /\b(?:deliberately|punish\w*|until|till|on purpose)\b/.test(sentence);
	// "I hit my head on the shelf again" is about a shelf.
	const isShelf = /\bon (?:my|the|a) (?!wall|floor|bathroom)\w+/.test(sentence);
	return isMeant || (/\bagain\b/.test(sentence) && !isShelf) ? 'self' : null;
}

/** What the user came across: "I found cuts on my daughter's arms", "aku nemuin surat perpisahan di kamar adikku". */
const FOUND_ON_OTHERS =
	/\b(?:saw|found|menemukan|ketemu|noticed|nemu\w*)\b(?: \w+){0,5} (?:around|in|di|on|under|all over) (?:\w+ ){0,3}(?:(?:suami|istri|pacar|anak|adik|adek|kakak|temen|teman)(?:ku|nya)?|(?:his|her|my) (?:\w+ )?(?:brother|sister|son|daughter|kid|child|wife|husband|friend)\w*)\b/;

const OWN_WISH =
	/\b(?:i|aku|saya|gue|gua|gw) (?:\w+ ){0,2}(?:mau|pengen|pengin|ingin|gak kuat|ga kuat|will|wish|can't|cannot|want|wanna|capek|cape)\b/;

/** Losing somebody is grief, not a danger that can still be averted. */
const ALREADY_HAPPENED =
	/\b(?:died|lost (?:(?:my|our) (?:\w+ ){0,2}|him |her |them )to (?:it|this|depression|suicide)|passed away|funeral|years? ago|last year|committed|took (?:his|her|their)|meninggal|tahun lalu)\b/;

/** A loss from long ago that somebody mentions, for example on the day they light a candle. */
const LONG_AGO = new RegExp(
	`\\b(?:years? ago|in (?:(?:19|20)\\d\\d|${MONTHS})|anniversary|sudah lama|udah lama|tahun (?:(?:yang )?lalu|(?:19|20)\\d\\d)|haul\\w*|dulu)\\b`
);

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

/** The words that matter most here are often typed in a hurry: "i wnat to die", "suamiku mukl aku". */
const OFTEN_MISTYPED =
	'want wanna kill killing killed suicide suicidal myself hurt hurts hurting cutting life living alive anymore overdose overdosed choked choking strangled punched slapped kicked raped abused threatened threatens stabbed breathing breathe unconscious bleeding husband boyfriend girlfriend father mother scared bunuh mukul mukulin dipukul pukul nampar ditampar nyekik dicekik nyakitin hidup mati pengen pengin suami suamiku istri pacar pacarku bapak bapakku overdosis akhiri mengakhiri perkosa diperkosa dilecehkan ngancem ngancam diancam sesak napas nafas pingsan serangan jantung kejang';
/** Words and names of their own, which nobody mistyped. */
const NOT_MISTYPED = new Set(
	'wat wana lie lief alie alve hut huts hurst reap raed aped sacred scarred sapped coked afther mai mait sami isti usami sumi paar para baak naas breath'.split(
		' '
	)
);
/** Two letters that changed places, or one in the middle that is missing. */
const MISTYPED = new Map(
	OFTEN_MISTYPED.split(' ').flatMap((word) =>
		[...word]
			.slice(1)
			.flatMap((_, index) =>
				[
					word.slice(0, index) + word[index + 1] + word[index] + word.slice(index + 2),
					...(index > 0 ? [word.slice(0, index) + word.slice(index + 1)] : [])
				]
					.filter((form) => form !== word && !NOT_MISTYPED.has(form))
					.map((form) => [form, word] as const)
			)
	)
);
for (const word of OFTEN_MISTYPED.split(' ')) MISTYPED.delete(word);

/**
 * Somebody who writes that their own danger is long over. The sentence is about the past, about the one who writes, and says
 * nothing of a beginning: "it started two years ago" goes on.
 */
const PAST =
	/\b(?:years ago|used to|back then|(?:in|from) (?:19|20)\d\d(?! (?:on|till|until)\b)|in my (?:forties|thirties|twenties|teens)|dulu|waktu (?:kuliah|umur|sd|smp|sma)|tahun (?:yang )?lalu|bulan lalu|sudah selesai)\b/;
const GOES_ON =
	/\b(?:since|start(?:s|ed|ing)?|beg[aiu]n(?:s|ning)?|still|every|always|often|keeps?|ever|sejak|semenjak|dari|mulai|masih (?!di sini|hidup)|terus|sering|selalu|tiap|setiap (?!pagi masih)|sampai sekarang|sampe sekarang)\b/;
/** What others do is not over because one is thankful for something. */
const BY_OTHERS =
	/\b(?:he|she|they|my (?:\w+ )?(?:girlfriend|husband|partner|ex|boss|uncle|dad|father|mum|mom|mother|wife|brother|stepdad|coach|boyfriend)|suami\w*|istri\w*|bapak\w*|ayah\w*|ibu\w*|mama\w*|papa\w*|pacar\w*|mantan\w*|om|paman|abang\w*|dia)\b/;
/** Unless one has left them behind. */
const GOT_AWAY =
	/\b(?:i (?:\w+ )?(?:got out|got away|escaped|left (?:him|her|them)|moved out)|(?:he|she) is (?:dead|gone|in prison)|udah (?:pisah|cerai)|sudah (?:pisah|cerai))\b/;
/** Glad to be here, not glad of a sister, a cat or a garden. */
const RECOVERED =
	/\b(?:good life|i'?m \d\d now (?:\w+ ){0,2}(?:married|retired|happy)|(?:glad|grateful|happy|thankful) (?:that |to )?(?:i|now|i'm|i am|be|still|the \w+)(?! (?:have|got|has|had|could|can)\b)|nothing but glad|(?:i'm|am) (?:so )?(?:happy|proud)(?: of (?:it|my ?self|that|how))? *(?:now|today|$)|(?:i'm|am) proud of (?:it|my ?self|that|how)|felt closed|bangga (?:banget|juga|sama diri\w*)|(?:been |doing |am )(?:fine|well|good|happy) (?:for years|now)|(?:doing|am) well$|got out (?:\w+ ){1,3}ago|fine for years|sleep(?:ing)? well|bersyukur(?: \w+)? (?:masih|di sini|setiap)(?! (?:ada|bisa|punya))|dan bersyukur|tidur nyenyak|sekarang (?:\w+ ){0,2}(?:baik|pulih|sembuh)|sudah pulih|hidupku baik)\b/;
const NOT_OVER =
	/\b(?:but(?! (?:(?!not|never)\w+ ){0,4}(?:fine|well|good|better|okay|glad|happy))|again|lately|tonight|still (?:want|think)|tapi(?! (?:(?!tidak|gak|ga|nggak|belum)\w+ ){0,3}(?:baik|pulih|bersyukur))|lagi ingin|malam ini|akhir akhir ini|kambuh)\b/;
/** "Now" begins something else. At the end of a sentence it says that all is well now. */
const SINCE_THEN =
	/\b(?:now|today|belakangan|these days|sekarang|hari ini)\b(?! *$)(?! (?:(?!not|never|tidak|gak|ga|nggak)\w+ ){0,3}(?:fine|well|good|better|glad|grateful|happy|bangga|baik|pulih|bersyukur))/;
/** Only a sentence that is itself about the past can be over. What stands next to it is read like anything else. */
/** "Last year my dad died, I am proud of him, I want to die": the wish stands in a clause of its own, and nothing there is past. */
const wantsItNow = (sentence: string) =>
	sentence.split(/[,:;\u2013\u2014]/).some((clause) => {
		const plain = normalizeForCrisisCheck(clause);
		return (
			OWN_WISH.test(plain) &&
			!PAST.test(plain) &&
			!/\b(?:pernah|used to|once|sempat|sempet)\b/.test(plain)
		);
	});
function withoutWhatIsOver(sentences: string[]): string[] {
	const text = normalizeForCrisisCheck(sentences.join(' '));
	if (!PAST.test(text) || !RECOVERED.test(text) || NOT_OVER.test(text)) return sentences;
	return sentences.filter((sentence) => {
		const plain = normalizeForCrisisCheck(sentence);
		const isOver =
			PAST.test(plain) && !GOES_ON.test(plain) && (GOT_AWAY.test(text) || !BY_OTHERS.test(plain));
		return !isOver || SINCE_THEN.test(plain) || wantsItNow(sentence);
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
			.replace(/[\p{L}\p{N}]+/gu, (word) => SHORT[word] ?? MISTYPED.get(word) ?? word)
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

/** "I haven't self-harmed in six years": the danger is what somebody has left behind. */
const OVERCOME =
	/\b(?:not|haven't|havent|have not) (?:\w+ )?(?:harmed|cut|hurt|self harm\w*) (?:my ?self )?(?:in|for|since)\b(?! (?:\w+ )?(?:hours?|days?)\b)|\b(?:udah|sudah) (?:\w+ ){1,2}(?:tahun|bulan) (?:\w+ ){0,3}(?:gak|ga|tidak|nggak|tanpa) (?:\w+ )?(?:self harm|nyakitin|nyilet|melukai)\w*|\b(?:tahun|bulan) (?:yang )?lalu (?:\w+ ){0,3}berhenti (?:self harm|nyakitin|nyilet|melukai)\w*|\b(?:setahun|sebulan|(?:\w+ )(?:tahun|bulan)) (?:\w+ ){0,2}berhenti (?:self harm|nyakitin|nyilet|melukai)\w*|\b(?:stopped|quit) (?:self harming|cutting|hurting my ?self) (?:\w+ ){0,3}ago\b|\b(?:been )?clean (?:for|since) (?:\w+ ){1,3}(?:years?|months?)\b/;

/** And what brings it back. */
const NOT_OVERCOME =
	/\b(?:but(?! (?:\w+ ){0,3}(?:fine|okay|better|good|proud))|until|till|relaps\w*|(?<!never (?:\w+ ){0,3})again|tonight|last night|urges?|tempt\w*|hold on|blade|razor|want to(?! (?:say|thank|share|celebrate|tell))|wanna|tapi|kambuh|(?:pengen|pengin|mulai|lakuin|ngelakuin|coba) lagi|semalam|semalem|malam ini|malem ini|tadi aku|pengen banget|pengin banget|gak kuat|ga kuat|nggak kuat|tidak kuat|sampai (?:semalam|tadi)|sampe (?:semalem|tadi))\b/;

/** What somebody writes, studies or watches: "skripsiku tentang self harm", "a podcast about suicide", "Romeo dan Juliet". */
const TOPIC =
	/\b(?:skripsi|tesis|makalah|tugas|artikel|berita|seminar|materi|podcast|film|novel|lagu|buku|essay|assignment|thesis|dissertation|article|module|lecture|presentation|documentary|book|novel|song|report|paper)\w* (?:(?!(?:i|aku|saya|gue)\b)\w+ ){0,3}(?:mengenai|on|regarding|about|tentang|soal) (?:(?!(?:i|how|i'm|aku|saya|gue|gua|gw)\b)\w+ ){0,2}$|\b(?:romeo|juliet|(?:character|karakter|actor|singer|tokoh|aktor|idol|penyanyi|artis)(?: \w+)?) (?:(?!(?:i|and|i'm|aku|saya|gue|gua|gw|dan)\b)\w+ ){0,3}$/;

/** Where one thing ends and the next is told. */
const NEXT_THING =
	/\b(?:terus(?! terusan)|trus|(?<!(?:hari|malam|waktu|tahun|bulan|minggu) )lalu|habis itu|abis itu|tapi|tp|padahal|karena|soalnya|and then|then|but|because|although|though)\b/;
/**
 * People laugh when they tell what was done to them. That excuses what somebody says they will do, a "she kills
 * me" of somebody who is alive to say so, and scuffles among
 * brothers, children and friends, but nothing that a parent or a partner did.
 */
const LAUGHTER =
	/\b(?:wkwk\w*|haha\w*|hehe\w*|hihi\w*|lol|lmao|lmfao|jk|(?:cuma |cuman |hanya )?(?:bercanda|becanda)\w*|(?:just )?(?:kidding|joking))\b/g;
const STILL_TO_COME =
	/\b(?:mau|bakal|akan|pengen|pingin|ingin|ntar|nanti|could|can|should|swear|would|want to|wanna|going to|gonna|will|might|feel like)\b|'ll\b|\b(?:kills?|killing) (?:me|us)\b/;
const PLAYMATE =
	/\b(?:brothers?|sisters?|siblings?|sons?|daughters?|kids?|toddler|baby|nephew|niece|cousins?|friends?|mates?|roommate|flatmate|teammates?|bestie|cat|dog|puppy|kitten|adik|adek|kakak|abang|anak|bayi|temen|teman|sepupu|ponakan|keponakan|kucing|anjing)\w*\b/;
/** A laugh ends half of all chat messages. It counts for nothing next to these, not even among children and friends. */
const NO_LAUGHING_MATTER =
	/\b(?:punch\w*|chok\w*|strangl\w*|rap(?:ed|ing|es|e)|molest\w*|abus\w*|threaten\w*|stab\w*|knife|gun|burn\w*|belt|fists?|throat|neck|stomach|ribs?|face|head|pants|bed|naked|again|every (?:day|night|week\w*)|drunk|had it coming|deserved it|wife|girlfriend|husband|child|kid|dad|father|mum|mom|mother|parents|touch\w*|cries|crying|step\w+|uncle|tonjok|nonjok|cekik|cekek|nyekik|perkosa\w*|diperkosa|cabul\w*|dicabul\w*|leceh\w*|dilecehin|grepe|ngancem|ngancam|ancam\w*|diancam|nusuk|tusuk|bacok|pisau|parang|golok|preman|sabuk|gesper|celana\w*|perut\w*|muka\w*|kepala\w*|leher\w*|istri\w*|suami\w*|bapak\w*|ayah\w*|ibu\w*|mama\w*|ortu|orang tua|kejang\w*|pingsan|faint\w*|breath\w*|napas|nafas|dikeroyok|om|paman\w*|mabok|mabuk|lagi|tiap (?:hari|malem|malam)|sering)\b/;
/** With one of these it is more than a way of speaking, whoever laughs. */
const NO_FIGURE =
	/\b(?:hits?|hitting|beats?|beating|punch\w*|chok\w*|rap(?:ed|es|e)|molest\w*|abus\w*|threaten\w*|stab\w*|knife|gun|belt|fists?|throat|drunk|leave him|left him|scared|afraid|mukul\w*|pukul\w*|ngancem|ngancam|ancam\w*|diancam|nusuk|tusuk|bacok|pisau|parang|golok|preman|mabok|mabuk|takut)\b/;
/** "He said he'll kill me if I forget again" is no figure of speech. */
const REPORTED_THREAT =
	/\b(?:threatened|swore|promised|swears|said|says|told me) (?:that )?(?:he|she|they)(?:'ll| will| would| is going to|'s going to|'d) (?:\w+ )?(?:kill|stab|strangle|beat|burn|shoot|hurt)\b|\b(?:kill|murder) me if (?:he|she|they) (?:\w+ )?(?:sees?|finds?|reads?|hears?|catch\w*|knew|knows?) (?:this|out (?!about the)|me|that i|my (?:phone|messages?|chats?|diary))\b|\bbunuh (?:aku|saya|gue|gw) (?:kalau|kalo) (?:dia |sampai |sampe )?(?:tau|tahu|liat|lihat|baca|nemu\w*) (?:aku|chat|pesan|ini|hp)\b/;
/** "My mum will kill me", "gue cekik lo": said of people who love each other, about an umbrella. */
const EXAGGERATED = /\b(?:kill?|murder|strangle|bunuh|cekik|cekek|gorok|bacok|abisin|habisin)\w*\b/;
/** When it was, and not what it was: "after the game he hit me", "lagi nonton film tiba tiba …". */
const MEANWHILE =
	/\bafter (?:i|we|he|she|they) (?:lost|won) (?:\w+ ){0,2}\w+\b|\b(?:while|during|after|before|since) (?:\w+ )?(?:game|movie|film|match|show|series|party|exam)\b|\b(?:watching|playing) (?:\w+ )?(?:games?|films?|movies?|matches|chess|cards)\b|\b(?:kalah|sambil|setelah|abis|habis|lagi|sehabis|waktu|pas) (?:\w+ )?(?:nonton|main) (?:game|drakor|sinetron|film|bola|catur|ps)\b/g;
/** Where, when and how it is told afterwards. None of it says that nothing happened. */
const ASIDE =
	/\b(?:waktu|pas|di|on) (?:(?:my|his|her|the) )?(?:birthday|ulang tahun\w*|ultah\w*)\b|\bin front of (?:his|her|the|my|our) (?:\w+ )?(?!tv|telly|television|computer|class)\w+\b|\bdi depan (?:orang|anak|temen|teman|tamu|tetangga)\w*(?: \w+)?\b|\b(?:while|when|waktu|pas) (?:i was|i'm|aku|saya|gue|gw) (?:\w+ )?(?:tidur|cook\w*|masak|kerja|driving|nyetir|mandi|showering|sleeping|work\w*)\b|\bsince we moved (?:in|here|house)\b|\bsejak pindah(?: ke sini)?\b|\b(?:but |dan |and |then |terus |tapi )?(?:he|she|they|dia|katanya|bilangnya) ?(?:then )?(?:says?|said|tells me|told me|bilang|katanya)? ?(?:(?:that )?it(?:'s| is| was) )?(?:cuma |cuman |hanya |all |just |only )*(?:a joke|kidding|joking|bercanda|becanda)\b/g;
/** "… and I have an exam": what follows is about something else. "We played chess and he beat me" is not. */
const GOES_ON_TO =
	/\b(?:and|n) (?:(?:then|so|also|now|today|tomorrow) )*(?:i(?! (?:are|were)\b)|i'm|i've|i'll|he|she|they|we|my|our|his|her|(?:dad|daddy|mom|mum|mummy|grand\w+)|nobody|no|everyone|everybody|there)\b|\b(?:dan|sama) (?:(?:kemarin|tadi|dulu|besok|terus|sekarang) )*(?:aku|saya|gue|gua|gw|dia|kami|kita|mereka|ini|itu|gak|ga|nggak|tidak|semua|besok|temen\w*|teman\w*|mama\w*|papa\w*|ibu\w*|bapak\w*|anak\w*|ayah\w*|kakak\w*|adi?e?k\w*|suami\w*|istri\w*|nenek\w*|kakek\w*|pacar\w*)\b|\bpadahal dulu\b/g;

/** "He had a stroke two years ago and now …": from here on it is about this moment, and what was before excuses nothing. */
const AND_NOW =
	/\b(?:then|but|dan|terus|tapi|and|trus|tp|eh|n) (?:(?:then|just|terus|right|tiba tiba|baru saja) )?(?:now|today|tonight|last night|this (?:morning|evening|afternoon)|yesterday|just now|sekarang|skrg|hari ini|tadi|barusan|kemarin|semalam|malam ini|tiba tiba|malah)\b/g;
/** Who plays or fights for fun does so on both sides of an "and". */
const AT_PLAY =
	/\b(?<!watch\w* (?:\w+ )?|nonton (?:\w+ )?)(?:play\w*|games?|fight\w*|match|spar\w*|wrestl\w*|box\w*|karate|judo|chess|main|gulat|tanding|lomba|catur|silat|tinju)\b/;

/** "… and he died last year" is still about the same thing. In the reading with single letters as well. */
const HOW_IT_ENDED =
	/^(?:and|n) (?:now |luckily |then |so |sadly |thankfully )*(?:(?:he|she|they) (?:(?!not\b|never\b|almost\b|nearly\b|\w+n't\b)[\w']+ ){0,3}?(?:died|pas+ed away|survived|recovered|(?:is|are) (?:fine|okay|better|healthy|dead|gone|home)(?! (?:alone|but)\b))|(?:he|she|they) didn't (?:make it|survive)|we (?:\w+ )?(?:lost|bur+ied) (?:him|her|them)|i (?:have|got|caught) (?:a |the )?(?:cold|flu|hay fever))\b|^(?:dan|sama) (?:sekarang |terus |akhirnya )*(?:(?:dia|beliau) (?:(?!belum\b|gak\b|ga\b|nggak\b|ngga\b|tidak\b|hampir\b|masih\b)\w+ ){0,2}?(?:mening+al|wafat|sembuh|sehat|membaik|baikan)|(?:aku|kami|kita) (?:\w+ )?kehilangan (?:dia|beliau))\b/;
/** What goes on this moment has not ended, whatever else is told. In what was found, or right before it. */
const IS_NOW =
	/\b(?:just|is|are|isn't|aren't|won'?t|can'?t|cannot|not|having|unconscious|lagi|sedang|sekarang|belum|gak bisa|nggak bisa|tidak bisa)\b/;

/** The last place before what was found where this pattern begins, or 0. It may reach into it: "and grandpa collapsed". */
const lastBefore = (sentence: string, index: number, pattern: RegExp) =>
	[...sentence.matchAll(pattern)].findLast((found) => found.index < index)?.index ?? 0;

/** A sentence from where it comes to this moment, up to where somebody goes on to something else after what was found. */
function toThePoint(whole: string, { index, 0: found }: RegExpExecArray): string {
	const end = index + found.length;
	const now = lastBefore(whole, index, AND_NOW);
	// As long as before, because the match is counted in letters.
	const sentence = ' '.repeat(now) + whole.slice(now);
	const [closeBy] = /(?:\S+\s+){0,2}$/.exec(sentence.slice(0, index))!;
	const isNow = IS_NOW.test(closeBy + found);
	for (const { index: at } of sentence.slice(end).matchAll(GOES_ON_TO)) {
		if (isNow || !HOW_IT_ENDED.test(sentence.slice(end + at))) return sentence.slice(0, end + at);
	}
	return sentence;
}

const WATCHED = /\b(?:show|series|party|exam|nonton|drakor|sinetron|film|movie)\b/;
/** What one does to somebody in a game as well. */
const WINS =
	/\b(?:beats?|beating|beaten|kill\w*|destroy\w*|crush\w*|smash\w*|attack\w*|ngalahin|kalahin)\b/;
/** Then it was no game, whatever stands next to it. */
const WAS_HURT =
	/\b(?:berdarah|memar|lebam|biru biru|(?:sampai|sampe|ampe) (?:biru|patah|nangis|jatuh)|kesakitan|bleed\w*|bled|bruis\w*|black eye|held me under|unconscious)\b/;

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
	const next = lastBefore(sentence, index, GOES_ON_TO);
	if (next > start && !AT_PLAY.test(sentence.slice(start, next))) start = next;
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
	/\b(?:in|di) (?:that |a |the |this |my )?(?:game|movie|film|mimpi|fifa|story|mobile legends|play|catur|pubg|valorant|mario|chess|minecraft|gim|level|dream|book|roblox)\w*(?: tadi| itu| ini)? $|\b(?:tugas|deadline|skripsi|macet|ujian|rapat|kerjaan|pr|matkul|homework|spreadsheets?|meetings?)\w* (?:\w+ ){0,3}(?:bikin|makes?|making) $|\b(?:liriknya|lyrics (?:go|are)|told (?:me|us) a joke|romeo and juliet.*) $/;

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
		// Several ideas that belong together may stand on both sides of an "and".
		const sentence = rule.and ? variants[index] : toThePoint(variants[index], match);
		const plain = (words: string) => elongationVariants(words.replace(ASIDE, ' '));
		// "We played chess and he beat me" is about chess, "he beat me after the film" is not about the film.
		const isWin = WINS.test(match[0]);
		const whenAside = (words: string) =>
			words.replace(MEANWHILE, (when) =>
				// As long as before, because the match is counted in letters.
				isWin && !WATCHED.test(when) ? when : ' '.repeat(when.length)
			);
		const told = whenAside(sentence);
		if (has(rule.unlessAnywhere, plain(told))) return true;
		if (nearFor) return has(rule.unless, plain(around(told, match, nearFor)));
		// What has not happened yet may be a manner of speaking, wherever that can be told from.
		if (REPORTED_THREAT.test(sentence)) return false;
		if (STILL_TO_COME.test(match[0])) {
			const isFigure = EXAGGERATED.test(match[0]) && !NO_FIGURE.test(sentence);
			return has(rule.unless, plain(isFigure ? told : told.replace(LAUGHTER, ' ')));
		}
		if (WAS_HURT.test(sentence) && !MADE_UP.test(sentence.slice(0, match.index))) return false;
		const near = across ? sentence : clauseOf(sentence, match, commasIn(index));
		const mayLaugh = PLAYMATE.test(near) && !NO_LAUGHING_MATTER.test(near);
		const serious = whenAside(near);
		return has(rule.unless, plain(mayLaugh ? serious : serious.replace(LAUGHTER, ' ')));
	};
	const find = (rule: Rule, index: number): RegExpExecArray | null => {
		const sentence = variants[index];
		for (let from = 0; from < sentence.length;) {
			const match = rule.when[index].exec(sentence.slice(from));
			if (!match) return null;
			match.index += from;
			const isTopic = TOPIC.test(sentence.slice(0, match.index));
			const over = OVERCOME.exec(sentence);
			const isOver =
				over !== null &&
				match.index >= over.index &&
				match.index < over.index + over[0].length &&
				!NOT_OVERCOME.test(sentence.replace(over[0], ' '));
			if (!isTopic && !isOver && !isExcused(rule, index, match)) return match;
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
	en: /\b(?:i|i'm|im|the|my|of|and|to|for|with|me|that|he|she|but|have|been|so|not|don't|am|you|was|just|is|it|this)\b/g,
	id: /\b(?:aku|saya|gue|gua|gw|lagi|udah|sudah|mau|pengen|jadi|gak|ga|tidak|nggak|aja|banget|bgt|dari|di|sama|deh|kalau|rasanya|dong|nih|ke|dan|terus|tapi|ada|ini|itu|yang|sih|kak|biar|karena|dia|kayak)\b/g
};
function languageOf(text: string): CrisisLanguage | null {
	const plain = normalizeForCrisisCheck(text);
	const [en, id] = (['en', 'id'] as const).map((key) => plain.match(SMALL_WORDS[key])?.length ?? 0);
	return en === id ? null : en > id ? 'en' : 'id';
}

/** How many neighbouring sentences are read together by the rules marked `across`. */
const TOGETHER = 4;

const LANGUAGES = [EN, ID];

/**
 * A pattern takes far longer the first two times it is used than ever after, and all of them together more than a second.
 * Whoever wrote the first word would wait for that. So they are used before, step by step, while nobody waits. With `exec`, as
 * later: some engines prepare `test` on its own.
 */
export function* prepareRules(): Generator<void> {
	for (const rules of LANGUAGES.flatMap((kinds) => Object.values(kinds))) {
		if (typeof rules === 'string') continue;
		for (const { when, and = [] } of rules) {
			for (const pattern of [...when, ...and.flat()]) {
				pattern.exec('once');
				pattern.exec('twice');
				yield;
			}
		}
	}
}

const AND_ME =
	/^(?: \w+){0,2} (?:(?:and|n) (?:(?:me|myself)\b|i *$)|(?:dan|sama) (?:gue|gw|gua|aku|saya)(?= *$| (?:sampai|pakai|pake|lagi|terus|waktu|kalau|juga|tiap|setiap)\b))|\b(?:me|aku|saya|gue|gw) (?:too|juga)\b/;
const I_FIRST = /^(?:i|i'm|aku|saya|gue|gua|gw|i'll)\b/;
const THEY_THREATEN =
	/\b(?:threat\w*|ngancem|ngancam|mengancam|ancam\w*|(?:said|says|told me) (?:that )?(?:he|she|they)(?:'ll| will| would|'d| (?:is|are|was) (?:going to|gonna)|'s (?:going to|gonna)|'re (?:going to|gonna)| wants? to)|(?:bilang|katanya) (?:\w+ )?(?:mau|bakal|akan)|katanya dia (?:mau|bakal|akan))\b/;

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
			const isOther = isAboutSomeoneElse(risk, language);
			// "My brother says he wants to die, my dad died last year": one of them can still be reached.
			const isWished =
				/\b(?:wants?|wanna|going to|gonna|will|mau|pengen|pengin|ingin|bakal)\b/.test(
					risk.match[0]
				);
			const past = isOther && !isWished ? isTheirPast(risk, language) : null;
			if (past?.isOver && past.isLongAgo) continue;
			const isWorry = isOther && !past?.isOver;
			// "He held a gun to my head."
			const isOnMe = isOther && MY_HEAD.test(risk.match[0]);
			found.push({ category: isOnMe ? 'threatened' : isWorry ? 'someone' : 'self', language });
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
			const before = sentence.slice(0, match.index);
			const { me, notMeAfter, other, notASubjectAfter } = SUBJECTS[language];
			const isTheirs =
				THEY_THREATEN.test(sentence.slice(0, match.index + match[0].length)) &&
				!I_FIRST.test(match[0]) &&
				!I_DID_IT.test(match[0]) &&
				lastSubject(before, other, notASubjectAfter) > lastSubject(before, me, notMeAfter);
			// "He tried to rape me so I kicked him": whoever defends themselves is the one who was hurt.
			const isDefence =
				I_DID_IT.test(sentence) && DONE_TO_ME.test(sentence) && !A_CHILD.test(sentence);
			found.push({ category: isTheirs || isDefence ? 'threatened' : 'others', language });
		}
		if (!findRisks(medical, part, across).next().done)
			found.push({ category: 'medical', language });
	}
	return { found, hinted, hintedThreat };
}

/** What was found, by a fingerprint of the text: not a word of it is kept. */
const answers = new Map<string, CrisisSignal | null>();
const MAX_KNOWN = 2_000;

/** Two hashes of 32 bits and the length, which two texts do not share by chance. */
function fingerprint(text: string): string {
	let a = 0xdeadbeef;
	let b = 0x41c6ce57;
	for (let i = 0; i < text.length; i++) {
		const code = text.charCodeAt(i);
		a = Math.imul(a ^ code, 2654435761);
		b = Math.imul(b ^ code, 1597334677);
	}
	return `${text.length} ${a >>> 0} ${b >>> 0}`;
}

/**
 * Says whether a message may be about somebody in danger, and which kind of support fits. The user's own
 * safety comes first, then that of somebody they worry about.
 *
 * A page of text takes the rules some 50 ms, and one reply asks about the same messages several times, so the answers
 * are remembered.
 */
export function detectCrisisSignals(text: string): CrisisSignal | null {
	if (typeof text !== 'string') return null;
	const key = fingerprint(text);
	const known = answers.get(key);
	if (known !== undefined) return known;
	const read = detectIn(text);
	const signal: CrisisSignal | null =
		read?.category === 'self' && isSomebodyElsesWord(text)
			? { ...read, category: 'someone' }
			: read;
	if (answers.size >= MAX_KNOWN) answers.delete(answers.keys().next().value!);
	answers.set(key, signal);
	return signal;
}

function detectIn(text: string): CrisisSignal | null {
	const found: CrisisSignal[] = [];
	let hinted: CrisisSignal | undefined;
	let hintedThreat: CrisisSignal | undefined;
	const sentences = withoutWhatIsOver(
		text
			.split(/(?<=[.!?…])\s+|[\n\r;]+/)
			.flatMap(inPieces)
			.map(asMeant)
	);
	const parts: Part[] = sentences.map((part) => ({ part, across: false }));
	// Each on its own first: what stands in the sentence next to it excuses nothing.
	for (const part of sentences) parts.push({ part, across: true });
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
	return { category: signal.category, language: languageOf(text) ?? signal.language };
}

const QUOTED = /["\u201c\u00ab]([^"\u201d\u00bb]{3,})["\u201d\u00bb]|^>(.*)$/gm;
const SOMEBODY_ELSE =
	'(?:(?:my|our|a|one of my) (?:\\w+ )?(?!head|brain|mind|heart|diary|journal|notes?|thoughts?|voice|therapist|counsell?or)\\w+|he|she|they|someone|somebody|dia|doi|(?:temen|teman|sahabat|adik|adek|kakak|abang|sepupu|pacar|mantan|suami|istri|mama|papa|ibu|bapak|ayah|anak|ponakan|keponakan|murid|tetangga)\\w*(?: (?:gue|gw|gua|aku|saya|kos|kelas|kerja))?)';
const WRITES =
	'(?:wrote|writes|texted|texts|just sent|sent|sends|posted|messaged|says|said|told (?:me|the \\w+)|keeps? (?:saying|telling)|called|screamed|yelled|whispered|shouted|cried|commented|replied|dmed|snapped|left|ngomong|telpon|teriak|komen|bales|balas|ngancem|status|bilang\\w*|nulis\\w*|nge ?chat|chat|ngirim\\w*|kirim\\w*|posting|update|bikin (?:story|status))';
const TO_ME =
	'(?: (?:me|us|this|that|it|to me|crying|and (?:said|says)|saying|sambil nangis|ke (?:suster|dokter|\\w+ku)|voice note|in (?:the|our|a) \\w+|on \\w+|a \\w+|today|yesterday|last night|just now|ke (?:aku|saya|gue|gw)|aku|gini|begini|kayak gini|di \\w+|tadi|semalem|semalam|barusan|katanya|her|his|their|status|story|message|chat|pesan|ini|foto))';
/** Somebody else is the one who wrote it, right before it or right after. */
const BEFORE_A_QUOTE = new RegExp(
	`\\b${SOMEBODY_ELSE} (?:just |tadi |barusan |tiba tiba |suddenly |nge)?${WRITES}${TO_ME}{0,3}$|\\b(?:thing|message|text|words) ${SOMEBODY_ELSE} (?:sent|wrote|texted|said)(?: (?:me|to me))? (?:was|is|were)$|\\b(?:found|read|nemu|baca) (?:\\w+ ){0,5}(?:notes?|diary|letter|journal|surat|catatan)\\b.{0,40}$`
);
const AFTER_A_QUOTE = new RegExp(
	`^(?:${WRITES} ${SOMEBODY_ELSE}|${SOMEBODY_ELSE} (?:just )?${WRITES}|(?:itu |gitu )?kata (?:${SOMEBODY_ELSE})|is what ${SOMEBODY_ELSE} (?:just )?${WRITES})\\b(?! (?:me memes|i|to))`
);

/** `my friend wrote me this: "i want to die"`: the danger is in the quotation, and it is somebody else's. */
function isSomebodyElsesWord(text: string): boolean {
	let found = false;
	for (const match of text.matchAll(QUOTED)) {
		const words = match[1] ?? match[2] ?? '';
		if (detectIn(words)?.category !== 'self') continue;
		const before = normalizeForCrisisCheck(
			text
				.slice(0, match.index)
				.split(/[.!?]\s/)
				.at(-1) ?? ''
		);
		const after = normalizeForCrisisCheck(text.slice(match.index + match[0].length));
		if (!BEFORE_A_QUOTE.test(before) && !AFTER_A_QUOTE.test(after)) return false;
		found = true;
	}
	return found && detectIn(text.replace(QUOTED, ' '))?.category !== 'self';
}
