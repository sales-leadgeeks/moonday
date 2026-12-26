import { ANYBODY_NEAR_EN, MEN_EN, PARENT_EN, PARTNER_EN } from './en/people';
import { ABUSE_ID, BODY_ID, HIT_ID, I_ID, NEAR_ID, SUPERIORS_ID } from './id/people';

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
	`^(\\s*${WHEN_ID})(?=di(?:pukul|perkosa|cabul|leceh|gebuk|tampar|tendang|tonjok|hajar|cekik|cekek|ancam|ancem|siksa|aniaya|keroyok|kurung|sekap|raba|pegang|jambak|tusuk|bacok|setubuhi|teror|sundut)\\w*${NOT_BY_A_PERSON})`,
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
const HAS_A_SAY = /tiri|^(?:kakek|paman|guru|bos|atasan|om|abang|pelatih|tetangga)/i;

/**
 * People write about somebody they live with by name: "Tom hit me", "budi nampar aku". But stress hits people as well, and a
 * thesis torments them. So whoever has one of the names below did it, and so did whoever is written with a capital letter in the
 * middle of a sentence. Where a sentence begins any word has one, and there it was a person unless `nobody` knows better.
 */
const NAMES =
	/^(?:adam|alex|amy|emily|emma|andrew|anna|mary|matt|megan|michael|rini|rachel|rob|robert|ryan|sam|andi|arif|ayu|bagus|bambang|bayu|budi|rizky|rudi|siti|jake|nina|rani|ratna|reza|rian|susan|tom|james|jason|jeff|brian|chris|maria|jen|joko|lina|maya|hannah|harry|karen|tony|jenny|jess|jim|joe|john|josh|julia|ben|bob|mark|justin|kate|katie|ken|kevin|laura|lisa|liz|lucy|luke|dimas|dina|doni|eka|eko|farhan|fitri|hendra|ilham|iwan|sri|tono|wahyu|wati|yanti|sarah|paul|peter|dewi|dika|daniel|rina|sean|simon|sophie|steve|dave|david|eric|george|greg|jack|scott|mike|nick|oliver|adi|agus|ahmad|yoga)$/i;
type Named = {
	he: string;
	deed: RegExp;
	besides: RegExp;
	nobody: RegExp;
};
/** Feelings, conditions and what else ends like this. */
const ABSTRACT =
	/(?:itis|osis|omnia|hood|phobia|ism|ogy|tion|sion|ship|angst|lepsia|isasi|ment|algia|itas|ity|ety|erty|ache|emia|isme|ness)$|^ke\w+an$/i;
/** So do cats and small children, of whatever name. */
const BITES = /^(?:cakar|nyakar|gigit|bit|bites)\b/i;
const NAMED: Named[] = [
	{
		he: 'he',
		deed: /\b(?:(?:hits?|hitting|slap(?:s|ped|ping)?|punch(?:es|ed|ing)?|kick(?:s|ed|ing)?|beat(?! us)|beats|beating|chok(?:es?|ed|ing)|strangl(?:es?|ed|ing)|push(?:es|ed|ing)?|shov(?:es?|ed|ing)|grab(?:s|bed|bing)?|bit|bites|burn(?:s|ed|t)|rap(?:es|ed)|grop(?:es|ed)|threaten(?:s|ed|ing)?|stab(?:s|bed)?|spat at|threw \w+ at|locked|locks|hurts?|hurting|touch(?:es|ed|ing)?|forc(?:es|ed|ing)) (?:me|us|my (?:hair|face|arm|hand|neck|throat|head|leg|back|kids?|children|son|daughter|mom|mum|sister|brother))|pull(?:s|ed) my hair)\b(?! (?:that|how|like|up|off|out|about|if|hard that|with (?:love|joy|kindness)|to|a|for a)\b)/i,
		besides:
			/^(?:\w+ly|just|then|always|often|sometimes|still|also|really|never|nearly|almost|has|had|have|is|was|will|would|keeps?|kept|started|tried|trying|to|doesn'?t|didn'?t|did|does|once|even|only|actually|now|may|might|could|gonna|going|again)$/i,
		nobody:
			/^(?:jealousy|envy|boredom|nausea|fatigue|menopause|imposter|heartbreak|\w*fever|divorce|altitude|nerves|vertigo|allergy|asthma|puberty|cancer|clowns?|overthinking|\W*|\d.*|i|i'?m|ill|ive|id|you|he|she|it|they|we|me|him|her|them|who|that|which|this|these|those|what|there|here|and|but|or|so|because|cause|cuz|when|if|until|till|after|before|while|as|than|like|of|in|on|at|by|with|for|from|not|no|yes|yeah|lol|omg|the|an?|my|your|his|our|their|all|both|some|any|people|everyone|everybody|nobody|someone|somebody|everything|nothing|something|anything|one|two|will|can|please|today|tonight|yesterday|tomorrow|maybe|well|ok|okay|life|love|time|truth|god|karma|fate|grief|guilt|shame|panic|stress|burnout|fear|anger|doubt|regret|work|school|uni|exams?|coffee|food|smoke|dust|water|wine|alcohol|news|deadlines?|migraines?|covid|flu|fever|adhd|ptsd|ocd|ai|spiders?|snakes?|reality|winter|summer|autumn|insomnia|hunger|hangovers?|heat|cold|sun\w*|songs?|movies?|music|words?|comments?|memories|rent|bills?|inflation|hormones?|pms|periods?|caffeine|sugar|withdrawal|meds|waves?|balls?|cars?|doors?|headaches|homework|mondays?|clubs?|silence|age|allergies|pollen|cramps|thoughts?|feelings?|dreams?|nightmares?|flashbacks?|traffic|weather|rain|wind|snow|lights?|sleep|money|debts?|media|internet|instagram|facebook|twitter|tiktok|shoes?|jet ?lag|pain|cravings?|nostalgia|(?:hit|punch|beat|chok|kick|slapp|push|grabb)\w*)$/i
	},
	{
		he: 'dia',
		deed: new RegExp(
			`\\b(?:${HIT_ID}|merkosa|perkosa|lecehin|grepe|ngancem|ngancam|nusuk|nodongin|ngunci(?:in)?|ludahin|nyubit|nyakitin|(?:jambak|jenggut) rambutku|banting \\w+ (?:ku )?(?:dan|terus) \\w+) (?:${I_ID}|\\w+ku)\\b(?! sendiri)`,
			'i'
		),
		besides:
			/^(?:mau|pengen|coba|nyoba|udah|abis|barusan|habis|bakal|tiap|hari|malam|gak|ga|nggak|ngga|tidak|lagi|sering|selalu|suka|akan|malah|juga|kadang|tiba|langsung|masih|pasti|hampir|nyaris|sampai|sampe|pernah|sudah|udh|tadi|semalam|semalem|kemarin|kmrn)$/i,
		nobody:
			/^(?:overthinking|burnout|vertigo|lambung|jerawat|alergi|asma|nyeri|pusing|batuk|demam|kanker|\W*|\d.*|aku|saya|gue|gua|gw|ak|sy|kamu|lu|lo|dia|ia|doi|mereka|kita|kami|yang|yg|itu|ini|orang|siapa|kalau|kalo|karena|krn|gara|pas|waktu|saat|sejak|biar|supaya|tapi|jadi|padahal|sambil|sebelum|setelah|kenapa|gimana|apa|salahku|jangan|bukan|boleh|harus|bisa|perlu|cuma|cuman|hanya|sama|di|ke|dari|untuk|buat|dengan|seperti|kayak|dalam|dan|terus|trus|besok|sekarang|nanti|semua\w*|hidup|kenyataan|realita|fakta|rasa|rindu|kangen|kopi|tagihan|tugas|deadline|nyamuk|kucing\w*|anjing\w*|ayam|lebah|tawon|skripsi|tesis|stres|cemas|migrain|maag|lagu\w*|film\w*|cerita\w*|dosa|karma|takdir|kata\w*|omongan\w*|harga|panas|hujan|angin|ombak|bola|pintu|ekonomi|cicilan|utang|hutang|berita|komen\w*|musim|cuaca|pajak|lapar|laper|badai|ujian|kerjaan|sepatu|wkwk\w*|haha\w*|lol|ya|iya|eh|nah|ingin|pingin|rela|siap|takut|kepikiran|kebayang|pengin|merasa|ngerasa|khilaf|kelepasan|emosi|marah|kesel|sengaja|refleks|bilang|capek|cape|kambuh|sedih)$/i
	}
];
/** With a capital letter in the middle of a sentence, though no name. */
const NO_NAME =
	/^(?:I|I'\w+|Mum|Mom|Dad|God|Papa|Mama|Ibu|Bapak|Ayah|Kak|Mas|Mbak|Bang|Pak|Bu|Om|Tante|Allah|Tuhan|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|May|June|July|August|September|October|November|December|Senin|Selasa|Rabu|Kamis|Jumat|Sabtu|Minggu|Christmas|Halloween|Covid|English|Math\w*|Netflix|TikTok|Instagram|WhatsApp)$/;

const BEGINS_ANEW =
	/^(?:dan|terus|trus|but|and|until|till|then|tonight|today|yesterday|tadi|salahku|kenapa|takut|cause|cuz|when|if|because|after|before|while|that|whenever|tapi|sampai|sampe|karena|krn|kalau|kalo|pas|waktu|so|lol|semalam|semalem|kemarin|akhirnya|si|though|sejak|scared|afraid)$/i;
/** They have rules of their own, and those know that a little brother is no danger. */
const KNOWN = new RegExp(
	`^(?:${MEN_EN}|${SUPERIORS_ID}|driver|doctor|nurse|therapist|boss|landlord|dokter|sopir|supir|${ANYBODY_NEAR_EN}s?|${NEAR_ID}|${GROWN_UP_ID}|friends?|kids|guys?|man|men|woman|strangers?)$`,
	'i'
);

const isKnown = (word: string) => /(?:ku|nya)$/i.test(word) || KNOWN.test(word);

/** Their own body: "relapsed and burned my arm" is said about oneself, unless somebody is named. */
const OWN_BODY = /(?:hair|face|arm|hand|neck|throat|head|leg|back|\b(?!aku$)\w+ku)$/i;
const SELF = /^(?:I|aku|saya|gue)$/i;
const isCapital = (word: string) => /^\p{Lu}\p{L}+$/u.test(word) && !NO_NAME.test(word);
/** By a name, or a capital letter where only a name has one. */
const isPerson = (word: string) =>
	NAMES.test(word) || (isCapital(word) && !NAMED.some(({ nobody }) => nobody.test(word)));
const bare = (word: string) => word.replace(/'(?:s|ll|ve|d)$/i, '');

/** They have names as well, and bite and scratch. */
const A_PET =
	/\b(?:cats?|dogs?|puppy|kitten|kucing\w*|anjing\w*|hamster|paws?|claws?|pet (?:him|her))\b/i;

function whoeverIsNamed(sentence: string): string {
	for (const { he, deed, besides, nobody } of NAMED) {
		const found = deed.exec(sentence);
		if (!found) continue;
		const words = [...sentence.slice(0, found.index).matchAll(/[^\s,.:!?"]+/g)];
		const isSomeone = ({ 0: written, index }: RegExpExecArray, at: number) => {
			const word = bare(written);
			if (NAMES.test(word)) return true;
			if (nobody.test(word) || ABSTRACT.test(word) || isKnown(word)) return false;
			const isInside = at > 0 && !/[.:!?"]\s*$/.test(sentence.slice(0, index));
			return isInside && isCapital(word) && !/^the$/i.test(words[at - 1][0]);
		};
		let at = words.length - 1;
		while (at >= 0 && besides.test(words[at][0]) && !NAMES.test(words[at][0])) at--;
		let who = words[at];
		if (who && !isSomeone(who, at)) {
			const word = bare(who[0]);
			const begins = at === 0 || BEGINS_ANEW.test(words[at - 1][0]);
			const isOpen =
				begins &&
				!OWN_BODY.test(found[0]) &&
				!BITES.test(found[0]) &&
				!nobody.test(word) &&
				!ABSTRACT.test(word) &&
				!isKnown(word);
			// "Everything was fine until Tom started drinking and hit me."
			if (!isOpen)
				who = words.findLast((word, at) => at >= words.length - 7 && isSomeone(word, at))!;
		}
		if (who && A_PET.test(sentence) && !NAMES.test(bare(who[0]))) continue;
		if (!who || words.slice(words.indexOf(who)).some(([word]) => SELF.test(word))) continue;
		const name = bare(who[0]);
		return sentence.slice(0, who.index) + he + sentence.slice(who.index + name.length);
	}
	return sentence;
}

/** "I'm going to stab Marcus", "aku pengen bunuh Budi". One hits "Send" as well, so that needs a name from the list. */
const DONE_TO =
	/(?<=\b(?:I|I'm|I'll|aku|saya|gue|gw)\b[^.!?]*)\b(stab(?:bed)?|kill(?:ed)?|murder(?:ed)?|chok(?:e|ed|ing)|strangl(?:e|ed|ing)|punch(?:ed)?|slap(?:ped)?|bunuh|ngebunuh|cekik|nyekik|tusuk|nusuk|bacok|ngebacok|tonjok|nonjok|tampar|nampar|gebukin|pukulin|mukulin|(hit|hurt|beat(?: up)?|pukul|mukul)) (\p{L}+)\b/giu;

/** "I'm scared of Tom", "takut sama Budi". People are scared of spiders as well, but those are not written like that. */
const SCARED_OF =
	/\b((?:scared|afraid|terrified|frightened) of|takut (?:ama|dengan|sama|ke)) (\p{L}+)\b/iu;

/** Somebody else, by name: "Rani bilang mau mati", "Jake overdosed last night". */
const SAID_BY =
	/(?<![\p{L}'])(\p{Lu}\p{L}+)(?= (?:bilang|cerita|ngomong|curhat|nulis|ngechat|chat|overdos\w+|OD|nyilet|nyayat|dipukul\w*|(?:kemarin |tadi |semalam )?(?:mau|coba|nyoba) (?:bunuh diri|gantung diri|loncat)|(?:just |has |had )?(?:took|taken|cut|wants to|tried to|threatened to|is (?:going to|suicidal)|said|says|told me|texted)|(?:mau|pengen|coba|nyoba|udah|abis|barusan|ingin) (?:nelen|minum|mati|nyilet|bunuh diri|gantung|loncat)|(?:minum|nelen|gantung|lompat|loncat))\b)/u;

/** "My husband Mark says …" */
const WHO_IS = new RegExp(
	`\\b((?:my|our) (?:\\w+ )?${ANYBODY_NEAR_EN}|${NEAR_ID}ku) (\\p{Lu}\\p{L}+)(?= )`,
	'gu'
);

/** "Pipiku ditampar suami" is said by the one whose cheek it is. A hand may be held, and hair may be cut. */
const HURT_ID =
	'(?:pelintir|plintir|cengk[ea]ram|bentur|jedot|jeduk|ludah|setrika|cambuk|pecut|jitak|jotos|gampar|tabok|sabet|gores|jewer|tarik(?=.* (?:sampai|sampe)\\b))\\w*';
const GROPED_ID = '(?:gerayang|gerepe|grepe|remas|remes)\\w*';
const MY_BODY_ID = new RegExp(
	`(^|[,.] |\\b(?:dan|terus|trus|tadi|semalam|kemarin|sampai|sampe|karena|pas|waktu|kalau) )(?:(?:${BODY_ID}|wajah|dada|bibir|pantat|mata|hidung|rambut|dahi|bahu|payudara|kuping|telinga|lutut|jari)(?:ku| ${I_ID})(?= (?:(?!di|kayak|kaya|rasa|terasa|seperti|berasa)\\w+[- ]){0,3}di ?(?!pegang|cium|tusuk|peluk|jual|dorong|bakar|\\w+ (?:nyamuk|kucing|kunyit|bola))(?:${DONE_ID}|${HURT_ID}|${GROPED_ID})))`,
	'giu'
);
const TOUCHED_ID = new RegExp(
	`\\b(?:dada|paha|pantat|payudara|bokong|bibir)(?:ku| ${I_ID}) (?:\\w+ )?di ?(?:pegang|sentuh|elus|tepuk|cium)\\w*(?! (?:dokter|bidan|perawat|suster|ibu|mama|anak)\\b(?!.*(?:izin|paksa)))`,
	'giu'
);
/** "Hp ku", "suami ku". */
const MINE_APART = new RegExp(
	`\\b(${BODY_ID}|${NEAR_ID}|hp|rumah|kamar|motor|mobil|obat|badan) ku\\b(?! (?:pukul|tampar|bakar|buang|bunuh))`,
	'giu'
);
const DONE_OTHERWISE_ID = new RegExp(`\\bdi ?(?:(${HURT_ID})|${GROPED_ID})`, 'giu');

/** "Aku di-rape om": the English word is easier to write for some, and the grammar stays. */
const DEEDS: Record<string, string> = {
	rape: 'perkosa',
	molest: 'cabuli',
	groom: 'cabuli',
	harass: 'lecehkan',
	abuse: 'siksa',
	hit: 'pukul',
	beat: 'pukul',
	slap: 'tampar',
	punch: 'tonjok',
	kick: 'tendang',
	choke: 'cekik',
	threaten: 'ancam',
	blackmail: 'peras',
	stalk: 'kuntit',
	stalking: 'kuntit'
};
const DONE_IN_ENGLISH = new RegExp(
	`\\bdi[- ]?(?:sexual(?:ly)? )?(${Object.keys(DEEDS).join('|')})\\b`,
	'giu'
);

/** "Di-kick dari grup": out of a chat or a game, and nobody is hurt. */
const REMOVED =
	/\bdi[- ]?(?:kick|tendang)(?: \w+)? (?=dari (?:gr[uo]u?p|gc|wag|game|gim|room|server|discord|lobby|party|tim|team|kelas|kantor|kerjaan)\b)/giu;

export function asMeant(written: string): string {
	const sentence = written
		.replace(REMOVED, 'dikeluarkan ')
		.replace(MINE_APART, '$1ku')
		.replace(TOUCHED_ID, 'aku diraba')
		.replace(MY_BODY_ID, '$1aku')
		.replace(DONE_OTHERWISE_ID, (_, hurt?: string) => (hurt ? 'dipukul' : 'digrepe'))
		.replace(DONE_IN_ENGLISH, (_, deed: string) => `di${DEEDS[deed.toLowerCase()]}`);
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
				: /\b(?:bilang|cerita|ngomong|curhat|nulis|nyilet|mau|pengen|minum|nelen|aku|dia|lagi|coba|nyoba|bunuh|gantung|di\w+|\w+nya)\b/.test(
							whole
					  )
					? 'dia'
					: 'he'
		)
		.replace(SCARED_OF, (words, of: string, name: string) =>
			!isPerson(name) ? words : `${of} ${/^takut/i.test(of) ? 'dia' : 'him'}`
		)
		.replace(DONE_TO, (words, deed: string, orThing: string | undefined, name: string) => {
			if (orThing ? !NAMES.test(name) : !isPerson(name)) return words;
			if (/ up$/i.test(deed)) return 'beat him up';
			return `${deed} ${/^(?:s?tab|kill|murder|ch|str|pun|sl|h|beat)/i.test(deed) ? 'him' : 'dia'}`;
		})
		.replace(APART, 'di')
		.replace(LEFT_OUT_ID, '$1aku ')
		.replace(LEFT_OUT_EN, '$1$3$5I was $2$4$6')
		.replace(WITH_ID_VERB, 'dia')
		.replace(WITH_EN_VERB, (who) => (HAS_A_SAY.test(who) ? 'my uncle' : 'he'));
}
