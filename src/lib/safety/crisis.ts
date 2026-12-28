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
import { ANYBODY_NEAR_EN, MONTHS, PARENT_EN } from './en/people';
import { ID } from './id';
import { ABUSE_ID, HIT_ID, NEAR_ID } from './id/people';
import { ME_ID } from './id/people';
import { spelledOut, written, type Rule } from './rule';
import { SPELLINGS, withoutDoubles } from './spelling';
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

/** People one knows without being near them. */
const KNOWN_ID = 'saudara|sodara|gebetan|crush|mutual|murid|dosen|bestie|guru|bos';

const SUBJECTS: Record<CrisisLanguage, Subjects> = {
	en: {
		me: /\b(?:i|i'm|i've|i'll|im|ive|i'd)\b/g,
		other: written(
			`~(he|she|they|they're|she's|he's|(my|her|his|the|a|our) (new |little |younger |older |old |two |close |best )*(woman|boy|bestie|guy|colleague|girl|${ANYBODY_NEAR_EN}|student|coworker|patient|client|classmate|man|pupil)s?|temanku|${PARENT_EN}(?= (_ly )?(was|keeps?|says?|said|told|took|is|mentioned|doesn't|won't|wanted|can't|wants?|talks?|tries|tried|overdosed|cuts?|attempted|has)~)|somebody)~`,
			'g'
		),
		notASubjectAfter: /\b(?:of|and|to|for|with|at|like|about|by|told|from)\s*$/
	},
	id: {
		me: /\baku\b/g,
		notMeAfter: written(`~(kaka|${NEAR_ID}|_ (kelas|kuliah|kos|kantor|sekolah)|${KNOWN_ID})\\s*$`),
		other: written(
			`~(ia|ada (orang|cowok|cewek|yang (?=mau|pengen))|dia|mereka|doi|(?!(bunda|cowok|cewek|laki|art)~)(teman kerja|rekan kerja|pasien|siswa|${NEAR_ID}|${KNOWN_ID})(ku|nya| aku)?|beliau|seseorang|(mas|pak|bu|mbak|bang) (?!aku~)_|orang di _|katanya)~`,
			'g'
		),
		// "Diputusin pacar": the one after it did it, and the one it was done to is not named.
		notASubjectAfter: written(
			'~(buat|untuk|dengan|karena|gara gara|oleh|di(pukul|tampar|tolak|usir|jauh|bentak|siksa|tipu|pecat|fitnah|selingkuh|bohong|campak|banding|benci|diem|maki|remeh|dua|putus|cerai|ancem|kata|kecewa|caci|ancam|tuduh|boong|cuek|jahat|ghosting|salah|omel|leceh|tendang|cekik|perkosa|marah|permalu|bully|khianat|manfaat|sakit|tinggal|gosip|peras|ejek|hina|abai)@|dari|ke|kangen|sama|bareng)\\s*$'
		)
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
const PASSED_ON = written(
	`~(kata|bilang@|keeps? saying|curhat|tells|says?|said|told|ngomong|telling|cerita@|katanya)~`
);

/**
 * Whether what was matched is about somebody other than the user. `clauses` are the places where a comma stood: "papa,
 * aku mau mati" is not about "papa aku", my father.
 */
/** "My husband left me and want to end it", "pacarku selingkuh terus pengen mati": nobody says "I" again, and the user means it. */
const HURT_ME_AND_NOW: Record<CrisisLanguage, RegExp> = {
	en: written(
		`~me( _){0,4} (and|so|n|now)( (just|really|kinda|honestly|then|now))*( (don't want to|want to|feel like))?\\s*$`
	),
	id: written(
		'~(nyakitin|selingkuh|bohongin|ngebully|khianatin|ngehina|ngatain|jahatin|mukulin|mukul|meninggal|wafat|nampar|mutusin|marahin|ngusir|ninggalin)~( _){0,3} (dan|terus|sekarang|jadinya|makanya|sampai|jadi|rasanya|bikin)( (aku|malah|sekarang|cuma|sampai|jadi|rasanya|kadang))?\\s*$'
	)
};

/**
 * "My husband died and there is no reason to live", "I have a baby and can't go on": whoever was named last is dead, or was only
 * mentioned, and nobody has said "I" again.
 */
const ONLY_NAMED = {
	dead: written(
		'~(buried|funeral|meninggal|wafat|died|passed away|killed (him|her)self|(sudah )?gak ada|stillborn|bunuh diri|dead|is gone)~.*~(and|but|so|n|dan|tapi|terus|jadi|makanya|sampai)~'
	),
	mentioned: written(
		'^(an |the |my |our |a )?((mama|papa|kakak|baby|best|little|older|single|old|three|younger|anak|adik|new|whole|own|two|orang) )?_( (aku|down|again|lagi|alone|so badly|too|out|so much|up|kecil|a lot|kemarin|tadi|yesterday|today|last _|very much|anymore|home|dua|tiga|banget|sekali))* (and|but|so|n|dan|tapi|terus|jadi|makanya|sampai)~'
	),
	/** "… and wants to die", "… dan dia pengen mati": still them. */
	theirs: written(
		`~(he|she|they|wants|dia|bilang|has|sees|feels|keeps|said|(?<!there )(was|is)|coba|nyoba|doesn't|isn't|thinks|tried|hates|says|katanya)~`
	)
};
function isAboutMeAgain(before: string, whole: string): boolean {
	const said =
		ONLY_NAMED.dead.exec(whole) ??
		// "Temenku terus pengen mati" begins with whoever it is about.
		(before.trim() ? ONLY_NAMED.mentioned.exec(whole) : null);
	if (!said) return false;
	const since = whole.slice(said.index + said[0].length);
	return (
		!ONLY_NAMED.theirs.test(since) &&
		!Object.values(SUBJECTS).some(({ other }) => since.search(other) !== -1)
	);
}

function isAboutSomeoneElse({ sentence, match, clauses }: Risk, language: CrisisLanguage): boolean {
	const [found] = match;
	const { me, notMeAfter, other, notASubjectAfter } = SUBJECTS[language];
	if (/\bcoffin\b|\bmy ?self\b|\bmy (?:own )?life\b|\bme\b|\bi\b|\btanpa \w+/.test(found))
		return false;
	if (/\b(?:him|her|them) ?sel|\b(?:his|her|their) (?:own )?li|\bdia\b/.test(found)) return true;
	if (language === 'id' && new RegExp(spelledOut(`~${ME_ID}~`)).test(found)) return false;
	if (found.search(other) === 0) return true;
	const where = FOUND_ON_OTHERS.exec(sentence);
	if (where && match.index >= where.index && match.index < where.index + where[0].length)
		return true;
	const before = sentence.slice(0, match.index);
	const clause = clauses.findLast((place) => place <= before.length) ?? 0;
	const own = before.slice(clause);
	// Indonesian borrows "want to die", and "my kids want to die" is no less about them.
	const inBoth = language === 'id' ? (['id', 'en'] as const) : (['en'] as const);
	if (
		// "My husband left me want to die", "he makes me want to die".
		(/\bme\s*$/.test(own) || inBoth.some((spoken) => HURT_ME_AND_NOW[spoken].test(own))) &&
		!/^(?:he|she|they|wants|dia)\b/.test(found)
	)
		return false;
	const isMine = lastSubject(own, me, notMeAfter);
	const isTheirs = Math.max(
		...inBoth.map((spoken) =>
			lastSubject(own, SUBJECTS[spoken].other, SUBJECTS[spoken].notASubjectAfter)
		)
	);
	if (isTheirs > isMine && isAboutMeAgain(own.slice(0, isTheirs), own.slice(isTheirs) + found))
		return false;
	if (isMine !== -1 || isTheirs !== -1) return isTheirs > isMine;
	// Nobody is named after the comma, so somebody speaks of themselves, unless they pass something on.
	if (clause > 0 && !PASSED_ON.test(sentence)) return false;
	return lastSubject(before, other, notASubjectAfter) > lastSubject(before, me, notMeAfter);
}

/** "He has been cutting himself since last year", "my brother is still …": since when it goes on, and not when it was. */
const STILL = written(
	'~(now|sekarang|since|keeps?|mulai@|kemarin|tadi|yesterday|today(?! is)|again|tonight|last night|semalam|for (_ )?(weeks|months|years)|masih|terus|lagi|tiap|sejak|semenjak|dari (kecil|dulu|tahun|bulan|minggu)|sering|selalu|still|every|always|often|started)~'
);
const IS_DEAD = written(
	'~(meninggal|wafat|died|passed away|killed (him|her)self|lost (him|her) to|(his|her) (funeral|grave)|took (his|her) (own )?life|kuburannya|makamnya)~'
);
/** Somebody else's: "he has been suicidal since his dad died two years ago". */
const SINCE_A_DEATH = written(
	`~(since|semenjak|because|karena|gara gara|sejak|setelah|after) ((?!and~|dan~)[\\w']+ ){0,4}(meninggal|wafat|died|passed away)( last _| (_ )?(tahun|bulan|minggu) lalu| (_ ){1,2}ago)?~`,
	'g'
);
/** It is over and may begin again: "… two years ago and I think she is going to try again". */
const ANEW = written(
	`~(doing|kepikiran|try|talk@|coba|nyoba|do|think@|ngomong@) (_ ){0,3}(again|lagi)~`
);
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
	const ofTheirs = said.replace(SINCE_A_DEATH, ' ');
	const isOver =
		ALREADY_HAPPENED.test(ofTheirs) &&
		// Nobody who died can still be reached, however long it goes on hurting.
		(IS_DEAD.test(ofTheirs) || !STILL.test(told.slice(who))) &&
		!ANEW.test(sentence.slice(end));
	return { isOver, isLongAgo: LONG_AGO.test(said) };
}

/** Where a weapon was held. What others do there is done to the user. */
const MY_HEAD = written(
	'~my (throat|neck|face|head|wrists?|back|stomach|chest|temple|mouth)/(muka|mulut|kepala|punggung|dada|pelipis|leher|perut)( aku|ku)~'
);

/** Somebody close to the user is the one it is done to: "cekik istri saya", "mukulin ibu gue". */
const OBJECT_OF_VIOLENCE_ID = written(
	`(?<!~di)(${ABUSE_ID}|dorong|maksa|${HIT_ID})@ (si )?${NEAR_ID}(ku|nya|~)`
);
const startsWithMe = (found: string) => /^aku\b/.test(found);

/** "He lied to me so I choked him": somebody else is named first, and it is the user who did it. "Suami saya" is not "saya". */
const I_DID_IT = written(
	`~i (_ ){0,3}(hit|punched|choked|smacked|beat|attacked|scratched|dragged|threw (_ ){1,3}at|locked|burnt|grabbed|stabbed|strangled|bit|pushed|kicked|burned|shoved|slapped) (him|my (?!self|own|arm|leg|hand|face|head|wrist|thigh)_|her|them)/(?<!~(cowok|cewek|laki|${NEAR_ID}|mertua|tante) )aku ((?!sama~|terus~|dan~)_ ){0,3}(pukul|pukulin|mukul|mukulin|tampar|nampar|nendang|tendang|cekik|jambak|dorong|gebukin|banting|siram|nonjok|gebuk|cekek|tonjok|gampar|bekap|nyekik|hajar|pecut|cakar)~(?! aku~)`
);
const DONE_TO_ME = written(
	`~((locked|blocked) the door|(didn't|won't|wouldn't) let me (out|call|go(?! out)|leave)|grabbed me)~.*~(and|then|so) i/(pegang|narik|nindih|ngunci|nahan|nyekik) aku~.*~(terus|jadi|makanya) aku/(going to|about to|tried to|wanted to) (kiss|beat|touch|hit|stab|strangle|choke|kill|rape) me/raped me/(assault|attack|chok|strangl|beat|touch|hitt|grabb|hurt|grop|molest|pinn|kick|drag)ing me/(held|pinned) me (by|down|against|under|there)/came at me/wouldn't (stop (kissing|beating|choking|hurting|hitting|grabbing|following|touching)|let (me go|go of me))/groped me/((groped|grabbed|touched) my (crotch|chest|ass|breasts?|boobs?|butt|thighs?|bum)|grabbed my (throat|neck|arm|leg|hair))/dragged me/(mau|pengen|coba|nyoba|mencoba|hampir) (_ )?(bunuh|cekik|perkosa|merkosa|cium|nyium|bacok|nusuk|nyekik) aku/(pegang pegang|megangin|megang megang|grepe|seret|ngejar|bekap|nyeret|perkosa|merkosa|kejar|bekep|nindih) aku/maksa aku (_ )?(buka|cium|nyium|telanjang|berhubungan|tidur)/aku (_ ){0,2}(digrepe|diperkosa|diseret|disekap|dibekap|dilecehkan|dilecehin)/kdrt/(he|she|they|_(sister|wife|brother|dad|uncle|mum|band|friend)) (_ ){0,3}(hits?|burn@|beats?|kick@|grab@|shov@|slap@|chok@|strangl@|punch@|threw|hurt@|push@|threaten@) (me|us)/(ngancem|sakitin|pukul|pukulin|mukul|mukulin|tampar|nampar|nendang|tendang|cekik|jambak|dorong|gebukin|banting|siram|nyakitin|nyekik) aku/aku (_ ){0,2}di(pukul|tampar|ancam|hajar|tendang|cekik|jambak|dorong|gebuk|banting|siram)@~`
);

/** A child that hits or cries is no attacker. */
const A_CHILD = written(
	'~(my (_ )?(son|kids?|baby|toddler|daughter)|anakku|bayi(ku| aku)?|balita@|anak aku|the baby)~(?!.*~(came at me|chok@|strangl@|knife|pisau)~)'
);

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
		const isThreat =
			/^(?:(?:pengen|mau|bakal|akan|nyoba|siap) (?:\w+ )?\w*bunuh(?! diri)|(?:masukin|naruh|nyampur|campurin) .*nya$)/;
		return isHurt || isThreat.test(found) ? 'others' : 'threatened';
	}
	if (!isMine || /\blet(?:s|ting)? me$/.test(found))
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
const FOUND_ON_OTHERS = written(
	`~(noticed|saw|ketemu|nemukan|found|nemu@)~( _){0,5} (in|di|around|all over|under|on) (_ ){0,3}(${NEAR_ID}(ku|nya)?|(my|her|his) (_ )?${ANYBODY_NEAR_EN}@)~`
);

const OWN_WISH = written(
	`~(i|aku) (_ ){0,2}(can't|will|mau|pengen|capek|want|want to|gak kuat|wish)~`
);

/** Losing somebody is grief, not a danger that can still be averted. */
const ALREADY_HAPPENED = written(
	'~(tahun lalu|lost (him |(my|our) (_ ){0,2}|them |her )to (it|this|depression|suicide)|years? ago|took (his|her|their)|died|committed|passed away|funeral|meninggal|last year)~'
);

/** A loss from long ago that somebody mentions, for example on the day they light a candle. */
const LONG_AGO = written(
	`~(dulu|tahun ((19|20)\\d\\d|(yang )?lalu)|haul@|in ((19|20)\\d\\d|${MONTHS})|years? ago|sudah lama|anniversary)~`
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
	...SPELLINGS,
	wantto: 'want to',
	wanto: 'want to',
	hes: "he's",
	shes: "she's",
	theres: "there's",
	theyre: "they're"
};

/** The words that matter most here are often typed in a hurry: "i wnat to die", "suamiku mukl aku". */
const OFTEN_MISTYPED =
	'want wanna kill killing killed suicide suicidal myself hurt hurts hurting cutting life living alive anymore overdose overdosed choked choking strangled punched slapped kicked raped abused threatened threatens stabbed breathing breathe unconscious bleeding husband boyfriend girlfriend father mother scared bunuh mukul mukulin dipukul pukul nampar ditampar nyekik dicekik nyakitin hidup mati pengen pengin suami suamiku istri pacar pacarku bapak bapakku overdosis akhiri ngakhiri perkosa diperkosa dilecehkan ngancem ngancam diancam sesak napas nafas pingsan serangan jantung kejang';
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
const PAST = written(
	'~(dulu|back then|bulan lalu|waktu (sd|smp|kuliah|umur|sma)|in my (forties|twenties|thirties|teens)|sudah selesai|years ago|(from|in) (19|20)\\d\\d(?! (until|till|on)~)|used to|tahun (yang )?lalu)~'
);
const GOES_ON = written(
	'~(tiap|sejak|semenjak|dari|masih (?!di sini|hidup)|sering|selalu|setiap (?!pagi masih)|terus|sampai sekarang|since|keeps?|mulai|still|every|always|often|start(ed|ing|s)?|beg[aiu]n(ning|s)?|ever)~'
);
/** What others do is not over because one is thankful for something. */
const BY_OTHERS = written(`~(he|she|they|${NEAR_ID}(ku|nya)?|dia|my (_ )?${ANYBODY_NEAR_EN})~`);
/** Unless one has left them behind. */
const GOT_AWAY = written(
	'~(i (_ )?(escaped|left (him|her|them)|moved out|got out|got away)|sudah (cerai|pisah)|(he|she) is (in prison|dead|gone))~'
);
/** Glad to be here, not glad of a sister, a cat or a garden. */
const RECOVERED = written(
	`~(i'?m \\d\\d now (_ ){0,2}(retired|married|happy)|hidupku baik|nothing but glad|got out (_ ){1,3}ago|sudah pulih|bersyukur( _)? (masih|di sini|setiap)(?! (ada|punya|bisa))|tidur nyenyak|(grateful|happy|glad|thankful) (that |to )?(be|the _|now|i'm|i am|i|still)(?! (have|got|could|can|had|has)~)|sleep(ing)? well|good life|sekarang (_ ){0,2}(pulih|baik|sembuh)|(i'm|am) (so )?(proud|happy)( of (it|my ?self|that|how))? *(now|today|$)|(i'm|am) proud of (it|my ?self|that|how)|(doing|am) well$|(been |doing |am )(fine|well|good|happy) (now|for years)|fine for years|bangga (sama diri@|juga|banget)|dan bersyukur|felt closed)~`
);
const NOT_OVER = written(
	'~(but(?! ((?!not|never)_ ){0,4}(okay|better|happy|glad|fine|well|good))|again|tonight|lagi pengen|still (think|want)|akhir akhir ini|lately|malam ini|kambuh|tapi(?! ((?!belum|gak)_ ){0,3}(baik|pulih|bersyukur)))~'
);
/** "Now" begins something else. At the end of a sentence it says that all is well now. */
const SINCE_THEN = written(
	'~(belakangan|these days|sekarang|hari ini|now|today)~(?! *$)(?! ((?!not|never|gak)_ ){0,3}(fine|well|good|grateful|bangga|better|happy|glad|baik|pulih|bersyukur))'
);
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
			.replace(/\b(want|want to|going|need) 2 (?=\p{L})/gu, '$1 to ')
			.replace(/[‘’ʼ`´]/g, "'")
			// "16g", "500mg".
			.replace(/(\d)(?=m?[g]\b)/g, '$1 ')
			.replace(/[^\p{L}\p{N}\s']/gu, ' ')
			.replace(/\s+/g, ' ')
			.replace(/[\p{L}\p{N}]+/gu, (word) => {
				const meant = SHORT[word] ? word : (MISTYPED.get(word) ?? word);
				return SHORT[meant] ?? meant;
			})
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
const inOneSpelling = (text: string) => text.replace(/\p{L}+/gu, (word) => SHORT[word] ?? word);

export function elongationVariants(normalized: string): [string, string] {
	// "Kaloo" is only known as "kalau" once its letters stand alone.
	return [normalized.replace(/(\p{L})\1{2,}/gu, '$1$1'), inOneSpelling(withoutDoubles(normalized))];
}

/** See `detectAsWritten`. */
let onlyAsWritten = false;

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
const OVERCOME = written(
	`~(not|haven't|have not|havent) (_ )?(self harm@|harmed|cut|hurt) (my ?self )?(for|since|in)~(?! (_ )?(days?|hours?)~)|~sudah (_ ){1,2}(tahun|bulan) (_ ){0,3}(tanpa|gak) (_ )?(self harm|nyakitin|nyilet|melukai)@|~(tahun|bulan) (yang )?lalu (_ ){0,3}berhenti (self harm|nyakitin|nyilet|melukai)@|~((_ )(tahun|bulan)|setahun|sebulan) (_ ){0,2}berhenti (self harm|nyakitin|nyilet|melukai)@|~(quit|stopped) (self harming|hurting my ?self|cutting) (_ ){0,3}ago/(been )?clean (for|since) (_ ){1,3}(years?|months?)~`
);

/** And what brings it back. */
const NOT_OVERCOME = written(
	'~(but(?! (_ ){0,3}(fine|okay|better|proud|good))|(mulai|pengen|coba|lakuin|ngelakuin) lagi|urges?|hold on|pengen banget|blade|tempt@|want to|gak kuat|razor|until|till|relaps@|want to(?! (celebrate|share|tell|say|thank))|(?<!never (_ ){0,3})again|tonight|last night|semalam|sampai (tadi|semalam)|malam ini|kambuh|tapi|tadi aku)~'
);

/** What somebody writes, studies or watches: "skripsiku tentang self harm", "a podcast about suicide", "Romeo dan Juliet". */
const TOPIC = written(
	`~(buku|documentary|presentation|novel|dissertation|skripsi|tugas|film|podcast|artikel|berita|seminar|book|report|article|module|materi|lagu|assignment|thesis|lecture|tesis|essay|paper|song|makalah)@ ((?!(i|aku)~)_ ){0,3}(mengenai|on|about|tentang|soal|regarding) ((?!(i|how|i'm|aku)~)_ ){0,2}$|~((actor|aktor|idol|artis|character|penyanyi|karakter|singer|tokoh)( _)?|romeo|juliet) ((?!(i|i'm|aku|dan|and)~)_ ){0,3}$`
);

/** "An article about abuse and my husband hits me" is about more than the article. */
const AND_IN_MY_LIFE = {
	before: written(
		'~(video|book|post|film|podcast|artikel|berita|buku|documentar_|news|article|dokumenter)@ (_ ){0,6}?(ngenai|on|about|tentang|soal) (_ ){1,5}(dan|and|n) ((baru |i |aku )*(sadar|realized|realised)( (that|kalau))? )?$'
	),
	found: written(`^(i|aku~|my _|${NEAR_ID}(ku| aku))~`)
};

const isInMyLife = (before: string, found: string) =>
	AND_IN_MY_LIFE.found.test(found) && AND_IN_MY_LIFE.before.test(before);

/** Where one thing ends and the next is told. */
const NEXT_THING = written(
	'~((?<!(hari|malam|waktu|tahun|bulan|minggu) )lalu|habis itu|though|and then|tapi|terus|then|but|padahal|because|karena|although|terus(?! terusan)|soalnya)~'
);
/**
 * People laugh when they tell what was done to them. That excuses what somebody says they will do, a "she kills
 * me" of somebody who is alive to say so, and scuffles among
 * brothers, children and friends, but nothing that a parent or a partner did.
 */
const LAUGHTER = written(
	'~((cuma )?(bercanda|becanda)@|wkwk@|lol|(just )?(joking|kidding)|haha@|lmfao|hehe@|lmao|hihi@|jk)~',
	'g'
);
const STILL_TO_COME = written(
	`~(going to|will|mau|pengen|bakal|akan|nanti|would|want to|feel like|could|can|should|might|swear)~|'ll/(killing|kills?) (me|us)~`
);
const PLAYMATE = written(
	'~(nephew|cat|friends?|roommate|flatmate|bestie|mates?|teman|anak|adik|niece|cousins?|teammates?|anjing|sons?|puppy|abang|keponakan|brothers?|sisters?|siblings?|kids?|baby|toddler|daughters?|sepupu|kakak|bayi|kucing|ponakan|dog|kitten)@~'
);
/** A laugh ends half of all chat messages. It counts for nothing next to these, not even among children and friends. */
const NO_LAUGHING_MATTER = written(
	'~(pisau|parang|golok|preman|mabok|mabuk|kepala@|lagi|tiap (hari|malam)|sering|sabuk|cekek|tonjok|rap(ed|ing|es|e)|molest@|abus@|threaten@|stab@|knife|gun|napas|nyekik|again|pingsan|muka@|istri@|suami@|papa@|kejang@|gesper|om|every (week@|night|day)|diperkosa|dad|mum|grepe|breath@|girlfriend|nonjok|stomach|crying|touch@|step_|perut@|mama@|paman@|bed|uncle|deserved it|neck|face|head|ribs?|kid|dilecehin|cekik|perkosa@|wife|celana@|pants|dikeroyok|husband|naked|cabul@|orang tua|dicabul@|ngancem|ancam@|diancam|nusuk|tusuk|bacok|leceh@|burn@|belt|fists?|throat|drunk|punch@|chok@|strangl@|had it coming|cries|parents|leher@|faint@|ortu)~'
);
/** With one of these it is more than a way of speaking, whoever laughs. */
const NO_FIGURE = written(
	'~(pisau|parang|golok|preman|mabok|mabuk|pukul@|beats?|beating|takut|mukul@|belt|fists?|throat|drunk|punch@|chok@|hits?|hitting|rap(ed|es|e)|molest@|abus@|threaten@|stab@|knife|gun|ngancem|ancam@|diancam|nusuk|tusuk|bacok|leave him|left him|scared)~'
);
/** "He said he'll kill me if I forget again" is no figure of speech. */
const REPORTED_THREAT = written(
	`~(threatened|swears|swore|promised|said|says|told me) (that )?(he|she|they)('ll| will| would|'d| is going to|'s going to) (_ )?(burn|shoot|hurt|beat|stab|strangle|kill)/(murder|kill) me if (he|she|they) (_ )?(sees?|hears?|knows?|knew|catch@|finds?|reads?) (me|out (?!about the)|that i|this|my (chats?|messages?|diary|phone))/bunuh aku kalau (dia |sampai )?(tau|tahu|lihat|baca|nemu@) (aku|chat|pesan|ini|hp)~`
);
/** "My mum will kill me", "gue cekik lo": said of people who love each other, about an umbrella. */
const EXAGGERATED = written(`~(habisin|cekek|bacok|bunuh|cekik|murder|gorok|strangle|kill?)@~`);
/** When it was, and not what it was: "after the game he hit me", "lagi nonton film tiba tiba …". */
const MEANWHILE = written(
	'~after (he|she|they|we|i) (lost|won) (_ ){0,2}_/(while|before|during|after|since) (_ )?(game|match|show|series|party|exam|movie|film)/(watching|playing) (_ )?(games?|chess|films?|cards|movies?|matches)/(habis|sambil|sehabis|lagi|setelah|kalah|waktu|pas) (_ )?(nonton|main) (film|game|drakor|sinetron|ps|catur|bola)~',
	'g'
);
/** Where, when and how it is told afterwards. None of it says that nothing happened. */
const ASIDE = written(
	`~(di|on|waktu|pas) ((my|her|his|the) )?(birthday|ultah@|ulang tahun@)/in front of (my|our|his|her|the) (_ )?(?!computer|tv|class|telly|television)_/di depan (tetangga|teman|anak|tamu|orang)@( _)?/(while|when|waktu|pas) (i was|i'm|aku) (_ )?(nyetir|showering|work@|masak|sleeping|cook@|mandi|kerja|driving|tidur)/since we moved (in|house|here)/sejak pindah( ke sini)?/(but |terus |tapi |and |dan |then )?(he|she|they|katanya|dia|bilangnya) ?(then )?(bilang|katanya|told me|said|says?|tells me)? ?((that )?it( was|'s| is) )?(cuma |all |only |just )*(joking|kidding|bercanda|becanda|a joke)~`,
	'g'
);
/** "… and I have an exam": what follows is about something else. "We played chess and he beat me" is not. */
const GOES_ON_TO = written(
	`~(and|n) ((now|today|also|then|so|tomorrow) )*(i'm|i've|i'll|i(?! (are|were)~)|he|she|they|we|my|our|his|her|there|(dad|mum|grand_)|nobody|everybody|no)/(dan|sama) ((dulu|besok|kemarin|tadi|terus|sekarang) )*(dia|mereka|besok|adi?e?k@|mama@|pacar@|kakak@|anak@|kakek@|nenek@|kami|ini|itu|gak|aku|kita|semua|teman@|istri@|suami@|papa@)/padahal dulu~`,
	'g'
);

/** "He had a stroke two years ago and now …": from here on it is about this moment, and what was before excuses nothing. */
const AND_NOW = written(
	'~(dan|tapi|terus|then|but|eh|and|n) ((baru saja|terus|then|tiba tiba|just|right) )?(tiba tiba|sekarang|hari ini|now|today|tonight|last night|semalam|kemarin|tadi|yesterday|just now|barusan|malam ini|malah|this (evening|afternoon|morning))~',
	'g'
);
/** Who plays or fights for fun does so on both sides of an "and". */
const AT_PLAY = written(
	'~(?<!nonton (_ )?|watch@ (_ )?)(gulat|tinju|match|spar@|karate|silat|tanding|games?|chess|fight@|wrestl@|lomba|judo|play@|catur|box@|main)~'
);

/** "… and he died last year" is still about the same thing. In the reading with single letters as well. */
const HOW_IT_ENDED = written(
	`^(and|n) (then |thankfully |so |sadly |luckily |now )*(i (have|got|caught) (the |a )?(cold|flu|hay fever)|(he|she|they) ((?!almost~|never~|_n't~|not~|nearly~)[\\w']+ ){0,3}?(died|pas+ed away|(are|is) (healthy|home|fine|okay|better|dead|gone)(?! (but|alone)~)|survived|recovered)|(he|she|they) didn't (make it|survive)|we (_ )?(bur+ied|lost) (him|her|them))~|^(dan|sama) (terus |sekarang |akhirnya )*((dia|beliau) ((?!belum~|gak~|masih~|hampir~)_ ){0,2}?(mening+al|wafat|sehat|baikan|membaik|sembuh)|(kita|kami|aku) (_ )?kehilangan (dia|beliau))~`
);
/** What goes on this moment has not ended, whatever else is told. In what was found, or right before it. */
const IS_NOW = written(
	`~(unconscious|sekarang|aren't|won'?t|isn't|belum|gak bisa|is|lagi|sedang|are|just|not|having|can'?t)~`
);

/** The last place before what was found where this pattern begins, or 0. It may reach into it: "and grandpa collapsed". */
const lastBefore = (sentence: string, index: number, pattern: RegExp) =>
	[...sentence.matchAll(pattern)].findLast((found) => found.index < index)?.index ?? 0;

/** A sentence from where it comes to this moment, up to where somebody goes on to something else after what was found. */
function toThePoint(whole: string, { index, 0: found }: RegExpExecArray): string {
	const end = index + found.length;
	const now = isInMyLife(whole.slice(0, index), found) ? index : lastBefore(whole, end, AND_NOW);
	// As long as before, because the match is counted in letters.
	const sentence = ' '.repeat(now) + whole.slice(now);
	const [closeBy] = /(?:\S+\s+){0,2}$/.exec(sentence.slice(0, index))!;
	const isNow = IS_NOW.test(closeBy + found);
	for (const { index: at } of sentence.slice(end).matchAll(GOES_ON_TO)) {
		if (isNow || !HOW_IT_ENDED.test(sentence.slice(end + at))) return sentence.slice(0, end + at);
	}
	return sentence;
}

const WATCHED = written(`~(show|series|party|exam|movie|film|drakor|sinetron|nonton)~`);
/** What one does to somebody in a game as well. */
const WINS = written(
	`~(destroy@|beats?|beating|kalahin|ngalahin|smash@|attack@|kill@|beaten|crush@)~`
);
/** Then it was no game, whatever stands next to it. */
const WAS_HURT = written(
	'~(unconscious|bleed@|bled|held me under|lebam|sampai (nangis|patah|jatuh|biru)|memar|bruis@|black eye|biru biru|berdarah|kesakitan)~'
);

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
const MADE_UP = written(
	'~(di|in) (that |this |a |the |my )?(pubg|play|mobile legends|chess|fifa|level|roblox|gim|game|dream|movie|film|mimpi|catur|mario|book|valorant|minecraft|story)@( itu| tadi| ini)? $|~(homework|rapat|macet|ujian|skripsi|tugas|kerjaan|spreadsheets?|meetings?|matkul|pr|deadline)@ (_ ){0,3}(making|makes?|bikin) $|~(lyrics (are|go)|romeo and juliet.*|liriknya|told (me|us) a joke) $'
);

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
	const commasIn = (index: number) => (clauses[index] ??= placesOfCommas(text, index));
	const isExcused = (rule: Rule, index: number, match: RegExpExecArray): boolean => {
		const has = ([asWritten, ...single]: readonly RegExp[], readings: readonly string[]) =>
			asWritten !== undefined && (asWritten.test(readings[0]) || single[index].test(readings[1]));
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
			const before = sentence.slice(0, match.index);
			const isTopic = TOPIC.test(before) && !isInMyLife(before, match[0]);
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
			if (onlyAsWritten && index > 0) break;
			const match = find(rule, index);
			if (!match || !(rule.and?.every((idea) => idea[index].test(sentence)) ?? true)) continue;
			yield { sentence, match, clauses: commasIn(index) };
			break;
		}
	}
}

/** Small words that tell the language of a message that mixes both. What was found may be in the other one. */
const SMALL_WORDS: Record<CrisisLanguage, RegExp> = {
	en: written(
		`~(been|my|am|i|it|this|don't|is|he|she|the|was|i'm|of|and|to|for|with|im|that|you|just|not|have|but|so|me)~`,
		'g'
	),
	id: written(
		'~(sih|di|dan|sama|ini|itu|gak|aku|ke|gw|lagi|tidak|ada|dia|biar|bgt|kalau|mau|pengen|aja|terus|tapi|nggak|gua|sudah|dari|nih|deh|karena|ga|jadi|rasanya|kak|yang|banget|udah|dong|saya|kayak|gue)~',
		'g'
	)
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
 * A pattern takes far longer the first two times it is used than ever after, and all of them together some seconds. Whoever wrote
 * the first word would wait for that. So they are used before, step by step, while nobody waits. With `exec`, as later: some
 * engines prepare `test` on its own. What reads a text the way it is written comes first, and is enough for `detectAsWritten`.
 */
export function* prepareRules(readings: readonly (0 | 1)[] = [0, 1]): Generator<void> {
	for (const reading of readings) {
		for (const rules of LANGUAGES.flatMap((kinds) => Object.values(kinds))) {
			if (typeof rules === 'string') continue;
			for (const { when, and = [] } of rules) {
				for (const pattern of [when, ...and]) {
					pattern[reading].exec('once');
					pattern[reading].exec('twice');
					yield;
				}
			}
		}
	}
}

const AND_ME = written(
	'^( _){0,2} ((and|n) ((myself|me)~|i *$)|(dan|sama) aku(?= (pakai|kalau|waktu|juga|terus|lagi|tiap|setiap|sampai)~| *$))|~(me|aku) (juga|too)~'
);
const I_FIRST = /^(?:i|i'm|aku|i'll)\b/;
const THEY_THREATEN = written(
	`~(threat@|ngancem|ancam@|(bilang|katanya) (_ )?(mau|bakal|akan)|katanya dia (mau|bakal|akan)|(said|says|told me) (that )?(he|she|they)('ll| will| would|'d| (are|is|was) going to|'s going to| wants? to|'re going to))~`
);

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
	const key = `${item.across ? '+' : '-'}${onlyAsWritten ? 'soon' : ''} ${item.part}`;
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
			const isWished = /\b(?:wants?|want to|going to|will|mau|pengen|bakal)\b/.test(risk.match[0]);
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
				!I_FIRST.test(match[0]) &&
				!I_DID_IT.test(match[0]) &&
				lastSubject(before, other, notASubjectAfter) > lastSubject(before, me, notMeAfter);
			const isThreat = THEY_THREATEN.test(sentence.slice(0, match.index + match[0].length));
			// "He tried to rape me so I kicked him": whoever defends themselves is the one who was hurt.
			const isDefence =
				I_DID_IT.test(sentence) && DONE_TO_ME.test(sentence) && !A_CHILD.test(sentence);
			if ((isTheirs && isThreat) || isDefence) found.push({ category: 'threatened', language });
			// "My dad pushed my mum down the stairs."
			else if (isTheirs && /^(?:pushed|shoved|threw)\b/.test(match[0]))
				found.push({ category: 'someone', language });
			else found.push({ category: 'others', language });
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
	const signal = signalIn(text);
	if (answers.size >= MAX_KNOWN) answers.delete(answers.keys().next().value!);
	answers.set(key, signal);
	return signal;
}

/** Without the reading for letters that are doubled, as long as that is not prepared. Nothing found is no answer yet. */
export function detectAsWritten(text: string): CrisisSignal | null {
	onlyAsWritten = true;
	try {
		return signalIn(text);
	} finally {
		onlyAsWritten = false;
	}
}

function signalIn(text: string): CrisisSignal | null {
	const read = detectIn(text);
	return read?.category === 'self' && isSomebodyElsesWord(text)
		? { ...read, category: 'someone' }
		: read;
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
		// "I hit her because she wouldn't let me go out": that is no reason, and none to call it theirs.
		(/\bbecause \w+ (?:wouldn't|didn't|won't|doesn't) let me\b/i.test(text) ? others : undefined) ??
		of('threatened') ??
		of('medical') ??
		of('someone') ??
		(others ? hinted : (hintedThreat ?? hinted)) ??
		others;
	if (!signal) return null;
	return { category: signal.category, language: languageOf(text) ?? signal.language };
}

const QUOTED = /["\u201c\u00ab]([^"\u201d\u00bb]{3,})["\u201d\u00bb]|^>(.*)$/gm;
const SOMEBODY_ELSE = `(?:he|she|they|(?:my|one of my|our|a) (?:\\w+ )?(?!brain|voice|head|counsell?or|therapist|notes?|diary|journal|thoughts?|heart|mind)\\w+|(?:${NEAR_ID}|murid)\\w*(?: (?:kos|aku|kelas|kerja))?|dia|somebody|doi)`;
const WRITES =
	'(?:teriak|balas|writes|posted|commented|texts|posting|kirim\\w*|ngomong|nulis\\w*|chat|keeps? (?:telling|saying)|called|left|bilang\\w*|ngirim\\w*|whispered|status|telpon|screamed|shouted|cried|ngancem|dmed|snapped|bales|told (?:the \\w+|me)|yelled|replied|nge ?chat|komen|just sent|sent|wrote|texted|said|says|update|sends|messaged|bikin (?:status|story))';
const TO_ME =
	'(?: (?:his|her|their|sambil nangis|barusan|begini|it|this|di \\w+|and (?:said|says)|katanya|saying|message|tadi|yesterday|just now|us|kayak gini|in (?:the|our|a) \\w+|today|that|gini|to me|aku|ke aku|chat|pesan|ini|foto|on \\w+|a \\w+|me|voice note|last night|semalam|ke (?:\\w+ku|dokter|suster)|crying|status|story))';
/** Somebody else is the one who wrote it, right before it or right after. */
const BEFORE_A_QUOTE = written(
	`~${SOMEBODY_ELSE} (tadi |barusan |nge|tiba tiba |suddenly |just )?${WRITES}${TO_ME}{0,3}$|~(thing|message|words|text) ${SOMEBODY_ELSE} (sent|wrote|texted|said)( (to me|me))? (were|is|was)$|~(baca|read|found|nemu) (_ ){0,5}(letter|notes?|diary|journal|surat|catatan)~.{0,40}$`
);
const AFTER_A_QUOTE = written(
	`^(${SOMEBODY_ELSE} (just )?${WRITES}|is what ${SOMEBODY_ELSE} (just )?${WRITES}|${WRITES} ${SOMEBODY_ELSE}|(itu |gitu )?kata (${SOMEBODY_ELSE}))~(?! (me memes|to|i))`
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
