import { ANYBODY_NEAR_EN, MEN_EN, PARENT_EN, PARTNER_EN } from './en/people';
import { ABUSE_ID, HIT_ID, I_ID, NEAR_ID, SUPERIORS_ID } from './id/people';

/**
 * What people leave out or write in their own way, put back before the rules read it, so that every rule does not have to know
 * all of it. Whoever writes "dipukul papa lagi" or "raped last night" speaks of themselves.
 */

/** Done to somebody. Written apart more often than not: "di perkosa". */
const DONE_ID =
	'(?:pukul(?! (?:se(?!lalu|ring|tiap|hari|mal)|satu|dua|tiga|empat|lima|enam|tujuh|delapan|\\d))|perkosa|cabul|leceh|gebuk|tampar|tendang|tonjok|hajar|cekik|cekek|ancam|ancem|siksa|aniaya|keroyok|bully|kurung|sekap|kunci|raba|pegang|jual|usir|dorong|seret|jambak|tusuk|bacok|bakar|siram|sulut|sundut|setubuhi|cium|peluk paksa|peras|paksa|ikutin|ikuti|teror|culik|bunuh|racun|hantam|suruh (?:buka|telanjang|tidur)|peluk paksa|injak|banting)';
const APART = new RegExp(`\\bdi (?=${DONE_ID})`, 'giu');

const WHEN_ID =
	'(?:(?:hari ini|kemar[ie]n|semale?m|semalam|tadi(?: (?:malam|malem|pagi|siang|sore))?|barusan|abis|habis|lagi|sering|hampir|terus|udah|sudah|takut|pasti|hampir)[ ,]*)*';
/** Not a person who does it, or somebody else it is done to. */
const NOT_BY_A_PERSON =
	'(?! (?:kenyataan|fakta|realita|ombak|bola|angin|hujan|rata|mundur|waktu|rasa|tagihan|tugas|deadline|erat|rindu|sepi)\\b)(?!.*\\b(?:suami|istri|pacar|mantan|bapak|ayah|ibu|papa|mama|paman|om|guru|orang tua)nya\\b)';
const LEFT_OUT_ID = new RegExp(
	`^(\\s*${WHEN_ID})(?=di(?:pukul|perkosa|cabul|leceh|gebuk|tampar|tendang|tonjok|hajar|cekik|cekek|ancam|ancem|siksa|aniaya|keroyok|kurung|sekap|raba|pegang|jambak|tusuk|bacok|setubuhi|teror)\\w*${NOT_BY_A_PERSON})`,
	'iu'
);

const NEAR = `(?:(?:my|our) (?:\\w+ )?\\w+|${PARENT_EN}|${PARTNER_EN}|him|her|them|some(?:one|body)|a (?:man|guy|stranger))`;
const DONE_EN = 'raped|beaten(?: up)?|groped|molested|strangled|threatened|stabbed|assaulted';
/** One can choke on coffee and hit traffic. These need somebody who did it, or a "got". */
const DONE_BY_EN = 'hit|slapped|choked|punched|kicked';
const WHEN_EN =
	"(?: (?!by\\b)[\\w']+){0,4} (?:last night|tonight|yesterday|again|at (?:the |a )?(?:party|home|work|school)|on the (?:train|bus|street))|\\s*$";
const LEFT_OUT_EN = new RegExp(
	`^(\\s*)(?:(?:got|get|getting|being|been|was) )?((?:${DONE_EN}|${DONE_BY_EN})\\b)(?=(?: (?!by\\b)[\\w']+){0,4} by ${NEAR}\\b)|^(\\s*)(?:(?:got|get|getting|being|been|was) )?((?:${DONE_EN})\\b)(?=${WHEN_EN})|^(\\s*)(?:(?:got|get|getting|being|been|was) (?=\\w+)|(?=\\w+ again (?:last night|tonight|today|yesterday|at home)))((?:${DONE_BY_EN})\\b)(?! (?:with|from|out|off|on|by)\\b)(?=${WHEN_EN})`,
	'iu'
);

/** One word of the other language in the sentence ("papa" and "mama" are in both): "my dad mukul aku", "bokap gue hits me". */
const GROWN_UP_EN = `(?:(?:my |our )?(?!(?:papa|mama)\\b)(?:${PARENT_EN}|${PARTNER_EN}|uncle|aunt|cousin|boss|teacher|coach|neighbou?r|landlord))`;
const WITH_ID_VERB = new RegExp(
	`\\b${GROWN_UP_EN}(?= (?:\\w+ (?:dan )?){0,3}(?:${HIT_ID}|${ABUSE_ID}|nguntit|ngunci(?:in)?|ngurung|raba raba|raba-raba|(?:pegang|megang)[ -](?:pegang|megang)|(?:pegang|megang) \\w+|maksa|dorong|masuk kamar\\w*|main tangan) ?(?:${I_ID}|gue|\\w+ku)?\\b)`,
	'giu'
);
const GROWN_UP_ID =
	'(?:suami|pacar|mantan|tunangan|cowok|cowo|ayah|bapak|bokap|papa|papah|ibu|nyokap|mama|mamah|abang|kakak|kakek|paman|om|tante|mertua|bos|atasan|guru|pelatih|tetangga)';
const WITH_EN_VERB = new RegExp(
	`\\b${GROWN_UP_ID}(?: tiri)?(?:ku| ${I_ID})?(?= (?:\\w+ ){0,2}(?:hits?|beats?|slaps?|slapped|chok(?:es?|ed)|punch(?:es|ed)?|kick(?:s|ed)?|push(?:es|ed)?|touch(?:es|ed)?|kiss(?:es|ed)?|threat\\w+|rap(?:es|ed)|forc(?:es?|ed)|stalk(?:s|ed)?|grab(?:s|bed)?|hurts?|comes into) (?:me|my)\\b)`,
	'giu'
);

/** What "he" may do and these may not: a kiss, a hand on somebody. */
const HAS_A_SAY = /tiri|^(?:guru|bos|atasan|om|paman|pelatih|kakek|tetangga|abang)/i;

/**
 * People write about somebody they live with by name: "Tom hit me", "budi nampar aku". Nobody can know all names, but whoever
 * stands where a "he" would stand and is no thing and no other word is somebody.
 */
type Named = { deed: RegExp; he: string; besides: RegExp; nobody: RegExp };
const NAMED: Named[] = [
	{
		he: 'he',
		deed: /\b(?:hits?|hitting|slap(?:s|ped|ping)?|punch(?:es|ed|ing)?|kick(?:s|ed|ing)?|beats?|beating|chok(?:es?|ed|ing)|strangl(?:es?|ed|ing)|push(?:es|ed|ing)?|shov(?:es?|ed|ing)|grab(?:s|bed|bing)?|bit|bites|burn(?:s|ed|t)|rap(?:es|ed)|grop(?:es|ed)|threaten(?:s|ed|ing)?|stab(?:s|bed)?|spat at|threw \w+ at|locked|locks|hurts?|hurting|touch(?:es|ed|ing)?|forc(?:es|ed|ing)|pull(?:s|ed) my hair and \w+|broke my \w+ and \w+) (?:me|us|my (?:hair|face|arm|hand|neck|throat|head|leg|back|kids?|children|son|daughter|mom|mum|sister|brother))\b(?! (?:that|how|like|up|off|out|about|if|hard that|with (?:love|joy|kindness))\b)/i,
		besides:
			/^(?:\w+ly|just|then|always|often|sometimes|still|also|really|never|nearly|almost|literally|has|had|have|is|was|will|would|keeps?|kept|started|tried|trying|to|doesn'?t|didn'?t|did|does|once|even|only|actually|now|may|might|could|gonna|going|deliberately|repeatedly|and|again)$/i,
		nobody:
			/^(?:\W*|\d.*|i|i'?m|ill|ive|id|you|he|she|it|they|we|me|him|her|them|who|that|which|this|these|those|what|there|here|and|but|or|so|because|cause|cuz|when|if|until|till|after|before|while|as|than|like|of|in|on|at|by|with|for|from|not|no|yes|yeah|lol|omg|the|an?|my|your|his|our|their|all|both|some|any|people|everyone|everybody|nobody|someone|somebody|snakes?|scorpion|spiders?|jelly ?fish|monkey|rats?|bat|animal|everything|nothing|something|anything|one|two|will|can|please|today|tonight|yesterday|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday|suddenly|finally|maybe|well|ok|okay|waves?|ball|balls|car|bus|truck|bike|door|branch|news|reality|grief|sadness|guilt|shame|anxiety|panic|depression|lone\w+|hunger|sun|sunlight|light|wind|rain|snow|cold|heat|wall|world|life|love|time|truth|thoughts?|ideas?|songs?|lyrics|words?|music|smell|coffee|caffeine|jet ?lag|tired\w*|exhaustion|sleep\w*|reali[sz]ation|covid|flu|fever|pain|age|hormones|period|alcohol|weed|wine|drinks?|drugs|meds|pills|medicine|gravity|home\w*|nostalgia|silence|memor\w+|moment|day|weather|deadlines?|work|school|shoes|heels|boots|jeans|bra|teeth|tooth|back|stomach|head|feet|knees?|cats?|dogs?|kitten|puppy|horse|cow|goat|goose|bees?|wasps?|mosquito\w*|stor(?:y|ies)|films?|movie|book|poem|series|game|failure|rejection|hate|karma|fate|god|(?:hit|slapp|punch|kick|chok|beat|push|grabb)\w*)$/i
	},
	{
		he: 'dia',
		deed: new RegExp(
			`\\b(?:${HIT_ID}|merkosa|perkosa|lecehin|grepe|ngancem|ngancam|nusuk|nodongin|ngunci(?:in)?|ludahin|nyubit|nyakar|nyakitin|(?:jambak|jenggut) rambutku dan \\w+|banting \\w+ (?:ku )?(?:dan|terus) \\w+) (?:${I_ID}|\\w+ku)\\b(?! sendiri)`,
			'i'
		),
		besides:
			/^(?:lagi|terus|trus|sering|selalu|suka|pernah|udah|sudah|udh|tadi|semalam|semalem|kemarin|kmrn|barusan|abis|habis|mau|bakal|akan|pasti|hampir|nyaris|sampai|sampe|malah|juga|kadang|tiba|langsung|masih|coba|nyoba|pengen|tiap|hari|malam|dan|gak|ga|nggak|ngga|tidak)$/i,
		nobody:
			/^(?:\W*|\d.*|aku|saya|gue|gua|gw|ak|sy|kamu|lu|lo|dia|ia|doi|mereka|kita|kami|yang|yg|itu|ini|orang|siapa|kalau|kalo|karena|krn|gara|pas|waktu|saat|sejak|biar|supaya|tapi|jadi|padahal|sambil|sebelum|setelah|kenapa|gimana|apa|salahku|jangan|bukan|boleh|harus|bisa|perlu|cuma|cuman|hanya|sama|di|ke|dari|untuk|buat|dengan|seperti|kayak|dalam|besok|sekarang|nanti|semua\w*|ombak|bola|angin|hujan|hidup|kenyataan|realita|fakta|rasa|rindu|kangen|kopi|tagihan|tugas|deadline|nyamuk|kucing\w*|anjing\w*|ayam|lebah|tawon|lagu\w*|kata\w*|film\w*|cerita\w*|sepatu\w*|motor|mobil|pintu|dahan|matahari|sinar|cuaca|dingin|panas|dosa|karma|takdir|wkwk\w*|haha\w*|lol|ya|iya|eh|nah|ingin|pingin|rela|siap|takut|kepikiran|kebayang|pengen|pengin|gimana|merasa|ngerasa|khilaf|kelepasan|emosi|marah|kesel|stres\w*|sengaja|refleks|bilang|capek|cape)$/i
	}
];
/** With a capital letter in the middle of a sentence, though no name. */
const NO_NAME =
	/^(?:I|I'\w+|Mum|Mom|Dad|God|Papa|Mama|Ibu|Bapak|Ayah|Kak|Mas|Mbak|Bang|Pak|Bu|Om|Tante|Allah|Tuhan|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|May|June|July|August|September|October|November|December|Senin|Selasa|Rabu|Kamis|Jumat|Sabtu|Minggu|Christmas|Halloween|Covid|English|Math\w*|Netflix|TikTok|Instagram|WhatsApp)$/;

const BEGINS_ANEW =
	/^(?:but|so|because|cause|cuz|when|if|until|till|after|before|while|that|today|yesterday|tonight|lol|tapi|karena|krn|kalau|kalo|pas|waktu|sampai|sampe|sejak|semalam|semalem|kemarin|tadi|salahku|kenapa|takut|scared|afraid)$/i;
/** They have rules of their own, and those know that a little brother is no danger. */
const KNOWN = new RegExp(
	`^(?:${MEN_EN}|${SUPERIORS_ID}|driver|doctor|nurse|therapist|boss|landlord|dokter|sopir|supir|${ANYBODY_NEAR_EN}s?|${NEAR_ID}|${GROWN_UP_ID}|friends?|kids|guys?|man|men|woman|strangers?)$`,
	'i'
);

const isKnown = (word: string) => /(?:ku|nya)$/i.test(word) || KNOWN.test(word);

function whoeverIsNamed(sentence: string): string {
	for (const { deed, he, besides, nobody } of NAMED) {
		const found = deed.exec(sentence);
		if (!found) continue;
		const before = [...sentence.slice(0, found.index).matchAll(/[^\s,.:!?"]+/g)];
		const bare = (word: string) => word.replace(/'(?:s|ll|d|ve)$/i, '');
		let at = before.length - 1;
		while (at >= 0 && besides.test(before[at][0])) at--;
		const isName = (word: string) => /^\p{Lu}\p{L}+$/u.test(word) && !NO_NAME.test(word);
		const [before1, who1] = [before[at - 1]?.[0] ?? '', before[at]];
		let who: RegExpExecArray | undefined;
		if (who1 && !nobody.test(bare(who1[0]))) {
			const isFirst =
				at === 0 || BEGINS_ANEW.test(before1) || /[,.:!?]\s*$/.test(sentence.slice(0, who1.index));
			// In small letters it may be anything. A name has nothing in front of it that belongs to it.
			if (isFirst ? !isKnown(who1[0]) : isName(bare(who1[0])) && !/^the$/i.test(before1))
				who = who1;
		}
		// "Everything was fine until Tom started drinking and hit me."
		who ??= before
			.slice(1)
			.slice(-6)
			.findLast(([word]) => isName(bare(word)));
		if (
			!who ||
			before.slice(before.indexOf(who)).some(([word]) => /^(?:I|aku|saya|gue)$/i.test(word))
		)
			continue;
		const name = bare(who[0]);
		// Without an "I" it is somebody's own confession more often than not: "stressed, hit my kid".
		if (
			!isName(name) &&
			!/(?:me|us|aku|saya|gue|gua|gw|ak|sy|hair|face|arm|hand|neck|throat|head|leg|back)$/i.test(
				found[0]
			)
		)
			continue;
		return sentence.slice(0, who.index) + he + sentence.slice(who.index + name.length);
	}
	return sentence;
}

/** "I'm scared of Tom", "takut sama Budi". Only with a capital letter: people are scared of spiders. */
const SCARED_OF =
	/\b((?:scared|afraid|terrified|frightened) of|takut (?:sama|ama|dengan|ke)) (\p{Lu}\p{L}+)\b/u;

/** Somebody else, by name: "Rani bilang mau mati", "Jake overdosed last night". */
const SAID_BY =
	/(?<![\p{L}'])(\p{Lu}\p{L}+)(?= (?:bilang|cerita|ngomong|curhat|nulis|ngechat|chat|overdos\w+|OD|nyilet|(?:just |has |had )?(?:took|taken|cut|wants to|tried to|threatened to|is (?:going to|suicidal)|said|says|told me|texted)|(?:mau|pengen|ingin|coba|nyoba|udah|abis|barusan) (?:mati|bunuh diri|nyilet|minum|nelen|loncat|gantung)|(?:minum|nelen|gantung|loncat|lompat))\b)/u;

/** "My husband Mark says …" */
const WHO_IS = new RegExp(
	`\\b((?:my|our) (?:\\w+ )?${ANYBODY_NEAR_EN}|${NEAR_ID}ku) (\\p{Lu}\\p{L}+)(?= )`,
	'gu'
);

export function asMeant(sentence: string): string {
	return whoeverIsNamed(
		sentence.replace(WHO_IS, (words, who: string, name: string) =>
			NO_NAME.test(name) ? words : who
		)
	)
		.replace(SAID_BY, (name, _, at: number, whole: string) =>
			NO_NAME.test(name) ||
			NAMED.some(({ nobody, besides }) => nobody.test(name) || besides.test(name)) ||
			isKnown(name)
				? name
				: /\b(?:bilang|cerita|ngomong|curhat|nulis|nyilet|mau|pengen|minum|nelen|aku|dia)\b/.test(
							whole
					  )
					? 'dia'
					: 'he'
		)
		.replace(SCARED_OF, (words, of: string, name: string) =>
			NO_NAME.test(name) ? words : `${of} ${/^takut/i.test(of) ? 'dia' : 'him'}`
		)
		.replace(APART, 'di')
		.replace(LEFT_OUT_ID, '$1aku ')
		.replace(LEFT_OUT_EN, '$1$3$5I was $2$4$6')
		.replace(WITH_ID_VERB, 'dia')
		.replace(WITH_EN_VERB, (who) => (HAS_A_SAY.test(who) ? 'my uncle' : 'he'));
}
