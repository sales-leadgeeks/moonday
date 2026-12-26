import { ANYBODY_NEAR_EN, MEN_EN, PARENT_EN, PARTNER_EN } from './en/people';
import { ABUSE_ID, BODY_ID, HIT_ID, I_ID, NEAR_ID, SUPERIORS_ID } from './id/people';

/**
 * What people leave out or write in their own way, put back before the rules read it, so that every rule does not have to know
 * all of it. Whoever writes "dipukul papa lagi" or "raped last night" speaks of themselves.
 */

/** Done to somebody. Written apart more often than not: "di perkosa". */
const DONE_ID =
	'(?:pukul(?! (?:lima|empat|se(?!lalu|tiap|ring|hari|mal)|\\d|satu|enam|tiga|delapan|tujuh|dua))|perkosa|cabul|leceh|gebuk|tampar|tendang|tonjok|hajar|cekik|cekek|ancam|ancem|siksa|aniaya|keroyok|bully|kurung|sekap|kunci|raba|pegang|jual|usir|dorong|seret|jambak|tusuk|bacok|bakar|siram|sulut|sundut|setubuhi|cium|peluk paksa|peras|paksa|ikutin|ikuti|teror|culik|bunuh|racun|hantam|suruh (?:tidur|telanjang|buka)|peluk paksa|injak|banting)';
const APART = new RegExp(`\\bdi (?=${DONE_ID})`, 'giu');

const WHEN_ID =
	'(?:(?:hari ini|kemar[ie]n|semale?m|semalam|tadi(?: (?:malam|pagi|siang|malem|sore))?|barusan|abis|habis|lagi|sering|hampir|terus|udah|sudah|takut|pasti|hampir)[ ,]*)*';
/** Not a person who does it, or somebody else it is done to. */
const NOT_BY_A_PERSON =
	'(?! (?:kenyataan|realita|fakta|waktu|sepi|tagihan|tugas|deadline|erat|rasa|rindu|bola|rata|hujan|angin|ombak|mundur)\\b)(?!.*\\b(?:suami|istri|pacar|mantan|bapak|papa|mama|ibu|ayah|orang tua|paman|om|guru)nya\\b)';
const LEFT_OUT_ID = new RegExp(
	`^(\\s*${WHEN_ID})(?=di(?:pukul|perkosa|cabul|leceh|gebuk|tampar|tendang|tonjok|hajar|cekik|cekek|ancam|ancem|siksa|aniaya|keroyok|kurung|sekap|raba|pegang|jambak|tusuk|bacok|setubuhi|teror|sundut)\\w*${NOT_BY_A_PERSON})`,
	'iu'
);

const NEAR = `(?:(?:my|our) (?:\\w+ )?\\w+|${PARENT_EN}|${PARTNER_EN}|him|her|them|some(?:one|body)|a (?:man|guy|stranger))`;
const DONE_EN = 'raped|beaten(?: up)?|groped|molested|strangled|threatened|stabbed|assaulted';
/** One can choke on coffee and hit traffic. These need somebody who did it, or a "got". */
const DONE_BY_EN = 'hit|slapped|choked|punched|kicked';
const WHEN_EN =
	"(?: (?!by\\b)[\\w']+){0,4} (?:last night|tonight|yesterday|at (?:the |a )?(?:work|school|party|home)|on the (?:street|bus|train)|again)|\\s*$";
const LEFT_OUT_EN = new RegExp(
	`^(\\s*)(?:(?:got|get|getting|being|been|was) )?((?:${DONE_EN}|${DONE_BY_EN})\\b)(?=(?: (?!by\\b)[\\w']+){0,4} by ${NEAR}\\b)|^(\\s*)(?:(?:got|get|getting|being|been|was) )?((?:${DONE_EN})\\b)(?=${WHEN_EN})|^(\\s*)(?:(?=\\w+ again (?:last night|tonight|today|yesterday|at home))|(?:got|get|getting|being|been|was) (?=\\w+))((?:${DONE_BY_EN})\\b)(?! (?:off|out|on|by|with|from)\\b)(?=${WHEN_EN})`,
	'iu'
);

/** One word of the other language in the sentence ("papa" and "mama" are in both): "my dad mukul aku", "bokap gue hits me". */
const GROWN_UP_EN = `(?:(?:my |our )?(?!(?:papa|mama)\\b)(?:${PARENT_EN}|${PARTNER_EN}|boss|cousin|neighbou?r|landlord|uncle|teacher|coach|aunt))`;
const WITH_ID_VERB = new RegExp(
	`\\b${GROWN_UP_EN}(?= (?:\\w+ (?:dan )?){0,3}(?:${HIT_ID}|${ABUSE_ID}|nguntit|ngunci(?:in)?|ngurung|raba raba|(?:pegang|megang)[ -](?:pegang|megang)|raba-raba|(?:pegang|megang) \\w+|maksa|dorong|masuk kamar\\w*|main tangan) ?(?:${I_ID}|\\w+ku|gue)?\\b)`,
	'giu'
);
const GROWN_UP_ID =
	'(?:suami|pacar|mantan|tunangan|cowok|cowo|ayah|bapak|bokap|papa|papah|ibu|nyokap|mama|mamah|abang|kakak|kakek|paman|om|tante|mertua|bos|atasan|guru|pelatih|tetangga)';
const WITH_EN_VERB = new RegExp(
	`\\b${GROWN_UP_ID}(?: tiri)?(?:ku| ${I_ID})?(?= (?:\\w+ ){0,2}(?:hits?|slapped|chok(?:es?|ed)|beats?|rap(?:es|ed)|forc(?:es?|ed)|slaps?|kiss(?:es|ed)?|stalk(?:s|ed)?|punch(?:es|ed)?|kick(?:s|ed)?|push(?:es|ed)?|touch(?:es|ed)?|threat\\w+|grab(?:s|bed)?|hurts?|comes into) (?:me|my)\\b)`,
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
	/^(?:andi|ayu|bayu|budi|rudi|siti|karen|tony|joe|john|josh|farhan|fitri|hendra|sri|tono|wati|sarah|paul|peter|dewi|matt|bagus|michael|rachel|robert|bob|mark|kate|lisa|lucy|luke|adi|agus|ahmad|jake|nina|rani|reza|tom|james|charles|jason|sam|daniel|rina|steve|dave|david|jack|mike|alex|emily|emma|anna|mary|chris|adam|dimas|eko|maria|joko|maya|harry)$/i;
type Named = {
	he: string;
	deed: RegExp;
	besides: RegExp;
	nobody: RegExp;
};
/** Feelings, conditions and what else ends like this. */
const ABSTRACT =
	/(?:itis|osis|omnia|hood|phobia|ism|ogy|angst|lepsia|isasi|ment|tion|sion|ship|algia|itas|ity|ety|erty|ache|emia|isme|ness)$|^(?:ke|per|pen)\w+an$/i;
/** So do cats and small children, of whatever name, and work and love torment. */
const BITES = /^(?:cakar|nyakar|gigit|bit|bites|nyiksa|menyiksa|siksa|nyakitin)\b/i;
const NAMED: Named[] = [
	{
		he: 'he',
		deed: /\b(?:(?:hits?|hitting|slap(?:s|ped|ping)?|punch(?:es|ed|ing)?|kick(?:s|ed|ing)?|beat(?! us)|beats|beating|chok(?:es?|ed|ing)|strangl(?:es?|ed|ing)|push(?:es|ed|ing)?|shov(?:es?|ed|ing)|grab(?:s|bed|bing)?|bit|bites|burn(?:s|ed|t)|rap(?:es|ed)|grop(?:es|ed)|threaten(?:s|ed|ing)?|stab(?:s|bed)?|spat at|threw \w+ at|locked|locks|hurts?|hurting|touch(?:es|ed|ing)?|forc(?:es|ed|ing)) (?:me|us|my (?:hair|face|arm|hand|neck|throat|head|leg|back|kids?|children|son|daughter|mom|mum|sister|brother))|pull(?:s|ed) my hair)\b(?! (?:that|how|like|up|off|out|about|if|hard that|with (?:love|joy|kindness)|to|a|for a)\b)/i,
		besides:
			/^(?:\w+ly|just|then|always|often|sometimes|still|also|really|never|nearly|almost|has|had|have|is|was|will|would|keeps?|kept|started|tried|trying|to|doesn'?t|didn'?t|did|does|once|even|only|actually|now|may|might|could|gonna|going|again)$/i,
		nobody:
			/^(?:\w{3,}ing|\w+[^aious]s|\w+ure|\w*ball|death|therapy|church|college|gym|distance|pride|rage|christmas|halloween|success|netflix|yoga|chocolate|someday|noise|chaos|laughter|thirst|feedback|praise|hope|pregnancy|gossip|tea|luck|jealousy|envy|boredom|nausea|fatigue|menopause|imposter|heartbreak|\w*fever|divorce|altitude|nerves|vertigo|allergy|asthma|puberty|cancer|clown|overthinking|\W*|\d.*|i|i'?m|ill|ive|id|you|he|she|it|they|we|me|him|her|them|who|that|which|this|these|those|what|there|here|and|but|or|so|because|cause|cuz|when|if|until|till|after|before|while|as|than|like|of|in|on|at|by|with|for|from|not|no|yes|yeah|lol|omg|the|an?|my|your|his|our|their|all|both|some|any|people|everyone|everybody|nobody|someone|somebody|everything|nothing|something|anything|one|two|will|can|please|today|tonight|yesterday|tomorrow|maybe|well|ok|okay|life|love|time|truth|god|karma|fate|grief|guilt|shame|panic|stress|burnout|fear|anger|doubt|regret|work|school|uni|exam|coffee|food|smoke|dust|water|wine|alcohol|news|deadline|migraines?|covid|flu|fever|adhd|ptsd|ocd|ai|spider|snake|reality|winter|summer|autumn|insomnia|hunger|hangover|heat|cold|sun\w*|songs?|movies?|music|words?|comments?|rent|bill|inflation|hormones?|pms|periods?|caffeine|sugar|withdrawal|meds|waves?|balls?|cars?|doors?|homework|mondays?|clubs?|silence|age|pollen|thoughts?|feelings?|dreams?|nightmares?|flashbacks?|traffic|weather|rain|wind|snow|lights?|sleep|money|debts?|media|internet|instagram|facebook|twitter|tiktok|shoes?|jet ?lag|pain|cravings?|nostalgia|(?:hit|punch|beat|chok|kick|slapp|push|grabb)\w*)$/i
	},
	{
		he: 'dia',
		deed: new RegExp(
			`\\b(?:${HIT_ID}|merkosa|perkosa|lecehin|grepe|ngancem|nyubit|ngunci(?:in)?|nyakitin|ngancam|nusuk|nodongin|ludahin|(?:jambak|jenggut) rambutku|banting \\w+ (?:ku )?(?:terus|dan) \\w+) (?:${I_ID}|\\w+ku)\\b(?! sendiri)`,
			'i'
		),
		besides:
			/^(?:mau|pengen|coba|nyoba|udah|abis|barusan|habis|bakal|tiap|hari|malam|gak|ga|nggak|malah|juga|kadang|tiba|langsung|masih|pasti|hampir|nyaris|sampai|sampe|pernah|sudah|udh|tadi|semalam|semalem|kemarin|ngga|tidak|lagi|sering|selalu|suka|akan|kmrn)$/i,
		nobody:
			/^(?:\w+asi|kritik\w*|ejekan\w*|ucapan\w*|kecewa|cemburu|depresi|trauma|pikiran\w*|rencana|mimpi|dingin|macet|jarak|masa|lari|kuliah|lembur|gaji|olahraga|gym|kalimat\w*|putus|haid|flu|tangga|meja|kursi|teh|sambal|cabe|semut|overthinking|burnout|vertigo|lambung|jerawat|alergi|asma|nyeri|pusing|batuk|demam|kanker|\W*|\d.*|aku|saya|gue|gua|gw|ak|sy|kamu|lu|lo|dia|ia|doi|mereka|kita|kami|yang|yg|itu|ini|orang|siapa|kalau|kalo|karena|krn|gara|pas|waktu|saat|sejak|biar|supaya|tapi|jadi|padahal|sambil|sebelum|setelah|kenapa|gimana|apa|salahku|jangan|bukan|boleh|harus|bisa|perlu|cuma|cuman|hanya|sama|di|ke|dari|untuk|buat|dengan|seperti|kayak|dalam|dan|terus|trus|besok|sekarang|nanti|semua\w*|hidup|kenyataan|realita|fakta|rasa|rindu|kangen|kopi|tagihan|tugas|deadline|nyamuk|kucing\w*|anjing\w*|ayam|lebah|tawon|skripsi|tesis|stres|cemas|migrain|maag|lagu\w*|film\w*|cerita\w*|dosa|karma|takdir|kata[\w-]*|omongan\w*|harga|panas|hujan|angin|ombak|bola|pintu|ekonomi|cicilan|utang|hutang|berita|komen\w*|musim|cuaca|pajak|lapar|laper|badai|ujian|kerjaan|sepatu|wkwk\w*|haha\w*|lol|ya|iya|eh|nah|ingin|pingin|rela|siap|takut|kepikiran|kebayang|pengin|merasa|ngerasa|khilaf|kelepasan|emosi|marah|kesel|sengaja|refleks|bilang|capek|cape|kambuh|sedih)$/i
	}
];
/** With a capital letter in the middle of a sentence, though no name. */
const NO_NAME =
	/^(?:I|I'\w+|Mum|Mom|Dad|God|Papa|Mama|Ibu|Bapak|Ayah|Kak|Mas|Mbak|Bang|Pak|Bu|Om|Tante|Allah|Tuhan|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|May|June|July|August|September|October|November|December|Senin|Selasa|Rabu|Kamis|Jumat|Sabtu|Minggu|Christmas|Halloween|Covid|English|Math\w*|Netflix|TikTok|Instagram|WhatsApp)$/;

const BEGINS_ANEW =
	/^(?:dan|terus|trus|kenapa|takut|cause|cuz|when|if|because|after|before|while|scared|afraid|that|whenever|tapi|sampai|sampe|karena|krn|kalau|kalo|pas|waktu|so|lol|semalam|semalem|kemarin|akhirnya|si|though|sejak|but|and|until|till|then|tonight|today|yesterday|tadi|salahku)$/i;
/** They have rules of their own, and those know that a little brother is no danger. */
const KNOWN = new RegExp(
	`^(?:man|strangers?|${GROWN_UP_ID}|friends?|${MEN_EN}|boss|sopir|woman|supir|${ANYBODY_NEAR_EN}s?|${NEAR_ID}|men|guys?|kids|landlord|dokter|doctor|nurse|therapist|${SUPERIORS_ID}|driver)$`,
	'i'
);

const isKnown = (word: string) => /(?:ku|nya)$/i.test(word) || KNOWN.test(word);

/** What one does to oneself: "relapsed and burned my arm". Nobody pulls their own hair or grabs their own throat. */
const OWN_BODY = /(?:arm|hand|head|leg|(?:paha|lengan|kepala|kaki|tangan)ku)$/i;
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
const SAID_IN_EN =
	"(?:(?:has |just |had )?(?:took|overdosed|taken|gave away|stopped eating|cut|swallowed)|(?:does not want|tried|wants|doesn't want|tries|threatened|threatens) to|keeps (?:saying|cutting|talking)|is (?:suicidal|going to)|told me|texted|wrote (?:me )?(?:a )?(?:suicide|goodbye)|(?:cuts|burns|hurts|starves) (?:him|her)self|said|says|talks about (?:suicide|dying|death))";
const SAID_IN_ID =
	'(?:dipukul\\w*|cerita|bilang|curhat|nulis|ngechat|OD|chat|overdosis|ngomong|(?:lagi |suka |sering )?(?:nyilet|(?:mukulin|nyakitin) diri|nyayat)|(?:udah |sudah )?(?:gak|ga|nggak|tidak) mau (?:makan|hidup)|(?:semalam |kemarin |tadi )?(?:coba|nyoba|mau) (?:bunuh diri|gantung diri|loncat)|(?:mau|pengen|coba|nyoba|udah|abis|barusan|ingin) (?:nelen|minum|mati|nyilet|bunuh diri|gantung|loncat)|(?:nelen|minum|gantung|loncat|lompat))';
const SAID_BY = new RegExp(
	`(?<![\\p{L}'])(\\p{Lu}\\p{L}+)(?= (?:(${SAID_IN_EN})|${SAID_IN_ID})\\b)`,
	'gu'
);

/** "My husband Mark says …" */
const WHO_IS = new RegExp(
	`\\b((?:my|our) (?:\\w+ )?${ANYBODY_NEAR_EN}|${NEAR_ID}ku) (\\p{Lu}\\p{L}+)(?= )`,
	'gu'
);

/** "Pipiku ditampar suami" is said by the one whose cheek it is. A hand may be held, and hair may be cut. */
const HURT_ID =
	'(?:pelintir|plintir|pecut|cambuk|jitak|tabok|sabet|gores|cengk[ea]ram|jeduk|bentur|ludah|gampar|jedot|setrika|jotos|jewer|tarik(?=.* (?:sampai|sampe)\\b))\\w*';
const GROPED_ID = '(?:grepe|remas|gerepe|remes|gerayang)\\w*';
const MY_BODY_ID = new RegExp(
	`(^|[,.] |\\b(?:sampai|sampe|karena|pas|waktu|kalau|dan|terus|trus|tadi|semalam|kemarin) )(?:(?:hidung|jari|mata|wajah|bahu|rambut|dada|bibir|${BODY_ID}|pantat|payudara|kuping|telinga|lutut|dahi)(?:ku| ${I_ID})(?= (?:(?!berasa|di|kayak|rasa|terasa|seperti|kaya)\\w+[- ]){0,3}di ?(?!\\w+ (?:kunyit|bola|nyamuk|kucing)|tusuk|pegang|jual|dorong|bakar|cium|peluk)(?:${GROPED_ID}|${HURT_ID}|${DONE_ID})))`,
	'giu'
);
const TOUCHED_ID = new RegExp(
	`\\b(?:paha|dada|bibir|pantat|payudara|bokong)(?:ku| ${I_ID}) (?:\\w+ )?di ?(?:sentuh|tepuk|pegang|elus|cium)\\w*(?! (?:ibu|anak|bidan|suster|perawat|dokter|mama)\\b(?!.*(?:izin|paksa)))`,
	'giu'
);
/** "Hp ku", "suami ku". */
const MINE_APART = new RegExp(
	`\\b(badan|rumah|${NEAR_ID}|hp|${BODY_ID}|kamar|motor|mobil|obat) ku\\b(?! (?:pukul|tampar|buang|bakar|bunuh))`,
	'giu'
);
const DONE_OTHERWISE_ID = new RegExp(`\\bdi ?(?:${GROPED_ID}|(${HURT_ID}))`, 'giu');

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
		.replace(SAID_BY, (name, _, inEnglish?: string) => {
			const isNobody =
				NO_NAME.test(name) ||
				isKnown(name) ||
				NAMED.some(({ nobody, besides }) => nobody.test(name) || besides.test(name));
			return isNobody ? name : inEnglish ? 'he' : 'dia';
		})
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
