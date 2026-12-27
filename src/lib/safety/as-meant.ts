import { ANYBODY_NEAR_EN, MEN_EN, PARENT_EN, PARTNER_EN } from './en/people';
import { ABUSE_ID, BODY_ID, HIT_ID, NEAR_ID, SUPERIORS_ID } from './id/people';
import { written } from './rule';
import { inOneSpelling } from './spelling';

/**
 * What people leave out or write in their own way, put back before the rules read it, so that every rule does not have to know
 * all of it. Whoever writes "dipukul papa lagi" or "raped last night" speaks of themselves.
 */

/** Done to somebody. Written apart more often than not: "di perkosa". */
const DONE_ID =
	'(?:pegang|jual|dorong|bakar|cium|peluk paksa|peras|paksa|ikutin|ikuti|teror|raba|pukul(?! (?:\\d|satu|lima|enam|tiga|empat|delapan|tujuh|se(?!lalu|tiap|hari|mal|ring)|dua))|perkosa|cabul|leceh|gebuk|tampar|tendang|tonjok|hajar|cekik|cekek|ancam|ancem|siksa|aniaya|keroyok|kurung|sekap|kunci|usir|culik|bunuh|racun|hantam|injak|banting|suruh (?:tidur|telanjang|buka)|seret|jambak|tusuk|bacok|setubuhi|sundut|bully|siram|sulut)';
const APART = new RegExp(`\\bdi (?=${DONE_ID})`, 'giu');

const WHEN_ID =
	'(?:(?:hari ini|terus|pasti|hampir|lagi|sering|sudah|habis|barusan|takut|kemar[ie]n|semale?m|semalam|tadi(?: (?:malam|siang|pagi|sore))?)[ ,]*)*';
/** Not a person who does it, or somebody else it is done to. */
const NOT_BY_A_PERSON =
	'(?! (?:bola|kenyataan|realita|fakta|rasa|rindu|hujan|angin|ombak|mundur|rata|waktu|sepi|tagihan|tugas|deadline|erat)\\b)(?!.*\\b(?:suami|istri|pacar|mantan|papa|mama|orang tua|paman|om|guru)nya\\b)';
const LEFT_OUT_ID = new RegExp(
	`^(\\s*${WHEN_ID})(?=di(?:pukul|perkosa|cabul|leceh|gebuk|tampar|tendang|tonjok|hajar|cekik|cekek|ancam|ancem|siksa|aniaya|keroyok|kurung|sekap|teror|raba|pegang|jambak|tusuk|bacok|setubuhi|sundut)\\w*${NOT_BY_A_PERSON})`,
	'iu'
);

const NEAR = `(?:(?:my|our) (?:\\w+ )?\\w+|${PARENT_EN}|${PARTNER_EN}|him|her|them|some(?:one|body)|a (?:man|guy|stranger))`;
const DONE_EN = 'raped|beaten(?: up)?|groped|molested|strangled|threatened|stabbed|assaulted';
/** One can choke on coffee and hit traffic. These need somebody who did it, or a "got". */
const DONE_BY_EN = 'hit|slapped|choked|punched|kicked';
const WHEN_EN =
	"(?: (?!by\\b)[\\w']+){0,4} (?:last night|tonight|yesterday|at (?:the |a )?(?:work|school|party|home)|on the (?:street|bus|train)|again)|\\s*$";
const LEFT_OUT_EN = new RegExp(
	`^(\\s*)(?:(?:got|get|getting|being|been|was) )?((?:${DONE_BY_EN}|${DONE_EN})\\b)(?=(?: (?!by\\b)[\\w']+){0,4} by ${NEAR}\\b)|^(\\s*)(?:(?:got|get|getting|being|been|was) )?((?:${DONE_EN})\\b)(?=${WHEN_EN})|^(\\s*)(?:(?:got|get|getting|being|been|was) (?=\\w+)|(?=\\w+ again (?:last night|tonight|today|yesterday|at home)))((?:${DONE_BY_EN})\\b)(?! (?:on|off|out|by|with|from)\\b)(?=${WHEN_EN})`,
	'iu'
);

/** One word of the other language in the sentence ("papa" and "mama" are in both): "my dad mukul aku", "bokap gue hits me". */
const GROWN_UP_EN = `(?:(?:my |our )?(?!(?:papa|mama)\\b)(?:${PARENT_EN}|${PARTNER_EN}|boss|cousin|neighbou?r|landlord|aunt|uncle|teacher|coach))`;
const WITH_ID_VERB = new RegExp(
	`\\b${GROWN_UP_EN}(?= (?:\\w+ (?:dan )?){0,3}(?:${HIT_ID}|${ABUSE_ID}|nguntit|ngunci(?:in)?|ngurung|raba raba|(?:pegang|megang)[ -](?:pegang|megang)|raba-raba|(?:pegang|megang) \\w+|maksa|dorong|masuk kamar\\w*|main tangan) ?(?:aku|\\w+ku)?\\b)`,
	'giu'
);
const GROWN_UP_ID =
	'(?:papa|suami|pacar|mantan|tunangan|cowok|mama|abang|kakak|kakek|paman|om|tante|mertua|bos|atasan|guru|pelatih|tetangga)';
const WITH_EN_VERB = new RegExp(
	`\\b${GROWN_UP_ID}(?: tiri)?(?:ku| aku)?(?= (?:\\w+ ){0,2}(?:hits?|slapped|chok(?:es?|ed)|beats?|rap(?:es|ed)|forc(?:es?|ed)|punch(?:es|ed)?|kick(?:s|ed)?|push(?:es|ed)?|touch(?:es|ed)?|slaps?|kiss(?:es|ed)?|stalk(?:s|ed)?|grab(?:s|bed)?|hurts?|comes into|threat\\w+) (?:me|my)\\b)`,
	'giu'
);

/** What "he" may do and these may not: a kiss, a hand on somebody. */
const HAS_A_SAY = /tiri|^(?:kakek|paman|guru|bos|atasan|om|abang|pelatih|tetangga)/i;

/**
 * People write about somebody they live with by name: "Tom hit me", "budi nampar aku". But stress hits people as well, and a
 * thesis torments them. So whoever has one of the names below did it, and so did whoever is written with a capital letter in the
 * middle of a sentence. Where a sentence begins any word has one, and there it was a person unless `nobody` knows better.
 */
const NAME_LIST =
	'agus|bob|amanda|anton|darren|sam|claire|eka|samantha|doni|deni|dedi|ayu|bagus|bayu|becky|dennis|wulan|nur|denny|dewi|jenny|dian|george|greg|ella|diana|dika|dimas|nisa|dina|dylan|joni|ed|tika|tina|ratna|rebecca|rendi|andi|andre|emma|paul|nathan|tom|joko|jon|eric|ethan|faisal|farhan|feri|ferry|fitri|sri|frances|harry|hasan|hendra|henry|heri|nick|nicole|ashley|herman|ian|rian|rick|irwan|iwan|jack|james|jamie|jane|jason|stephen|jeff|jen|jess|carl|jessica|moses|jim|john|jacob|jose|josh|joshua|justin|michelle|taufik|adi|aditya|kyle|dave|joe|david|lauren|karen|kelly|ken|kevin|kim|owen|ben|brandon|eko|jordan|daniel|gary|hadi|agnes|hannah|arif|hans|laura|yoga|yogi|ahmad|lee|lewis|lia|julia|luke|maria|liam|amy|oscar|angela|lucy|dodi|marie|mark|jake|martin|mary|maya|michael|rangga|noah|brian|ridwan|rina|miles|katie|charles|kate|charlie|chloe|chris|oliver|nina|lina|linda|anna|liz|peter|asep|rachel|rani|slamet|budi|reza|mira|nancy|william|iqbal|anthony|rhys|olivia|lisa|rini|andrea|rio|rizal|ali|adam|ilham|imam|irfan|sally|edi|santi|sarah|scott|andrew|andri|andy|rudi|ryan|sean|sharon|simon|siti|sophie|matt|alex|aaron|megan|alice|steve|steven|susan|helen|susi|toni|tono|tony|eddie|matthew|wati|wawan|tuti|udin|mike|ujang|leo|rizki|rizky|emily|rob|robert|wahyu|bambang|yanti|yanto|novi|yuli|zoe';
const NAMES = new RegExp(`^(?:${NAME_LIST})$`, 'i');
type Named = {
	he: string;
	deed: RegExp;
	besides: RegExp;
	nobody: RegExp;
};
/** Feelings, conditions and what else ends like this. */
const ABSTRACT = written(
	'(itis|osis|omnia|ism|ogy|angst|lepsia|isasi|tion|sion|phobia|ache|ship|ment|algia|itas|ity|ety|erty|hood|emia|isme|ness)$|^(pen|ke|per)_an$',
	'i'
);
/** So do cats and small children, of whatever name, and work and love torment. */
const BITES = /^(?:cakar|nyakar|gigit|bit|bites|nyiksa|siksa|nyakitin)\b/i;
const NAMED: Named[] = [
	{
		he: 'he',
		deed: written(
			'~((grab(s|bed|bing)?|slap(s|ped|ping)?|touch(es|ed|ing)?|rap(es|ed)|hits?|hitting|beating|hurting|forc(es|ed|ing)|kick(s|ed|ing)?|beats|chok(es?|ed|ing)|strangl(es?|ed|ing)|push(es|ed|ing)?|shov(es?|ed|ing)|bit|bites|burn(s|ed|t)|grop(es|ed)|threaten(s|ed|ing)?|beat(?! us)|punch(es|ed|ing)?|stab(s|bed)?|spat at|threw _ at|locked|locks|hurts?) (me|my (mum|sister|brother|son|daughter|kids?|hair|face|arm|neck|throat|head|leg|hand|back)|us)|pull(s|ed) my hair)~(?! (about|to|how|like|off|out|if|hard that|that|a|for a|with (love|joy|kindness)|up)~)',
			'i'
		),
		besides: written(
			`^(to|_ly|nearly|almost|has|had|have|is|will|might|could|again|just|then|always|often|sometimes|only|still|doesn'?t|didn'?t|did|does|once|also|really|never|actually|now|may|tried|trying|going|would|keeps?|kept|was|started|even)$`,
			'i'
		),
		nobody: written(
			`^(he|she|they|my|our|the|his|her|them|people|everybody|somebody|everything|all|both|some|an?|from|not|no|yes|yeah|lol|omg|ive|id|you|\\w{3,}ing|_[^aious]s|_ure|covid|flu|fever|as|than|in|on|at|by|with|for|adhd|shoes?|jet ?lag|pain|cravings?|nostalgia|(hit|slapp|chok|kick|push|grabb|punch|beat)@|@ball|ocd|ai|hangover|heat|cold|sun@|songs?|movies?|music|words?|silence|age|dreams?|nightmares?|flashbacks?|money|rage|debts?|media|internet|instagram|facebook|twitter|death|radiation|surgery|garlic|ballet|jazz|poetry|prayer|greed|therapy|church|college|gym|distance|pride|christmas|netflix|chocolate|chaos|laughter|thirst|feedback|because|after|before|divorce|while|withdrawal|meds|waves?|balls?|cars?|halloween|success|doors?|homework|mondays?|clubs?|reality|praise|ptsd|tiktok|hope|pregnancy|gossip|tea|coffee|spider|snake|gluten|tequila|pollen|clown|thoughts?|feelings?|vodka|sarcasm|whiske?y|wine|weed|nicotine|winter|summer|autumn|insomnia|hunger|food|smoke|dust|water|alcohol|news|deadline|migraines?|luck|jealousy|envy|boredom|nausea|fatigue|menopause|imposter|heartbreak|@fever|altitude|nerves|vertigo|chemo|allergy|asthma|puberty|cancer|overthinking|\\W*|\\d.*|i|we|me|him|i'?m|ill|rent|bill|inflation|hormones?|pms|periods?|caffeine|sugar|okay|life|love|time|truth|god|karma|fate|grief|guilt|shame|panic|stress|burnout|fear|anger|doubt|regret|work|school|uni|exam|cause|when|if|until|till|it|that|this|these|noise|nobody|someday|those|what|which|who|and|but|or|so|there|here|your|their|any|one|two|will|can|please|today|yesterday|tonight|something|anything|maybe|well|ok|nothing|tomorrow|comments?|traffic|weather|yoga|rain|wind|snow|lights?|sleep|like|of)$`,
			'i'
		)
	},
	{
		he: 'dia',
		deed: new RegExp(
			`\\b(?:grepe|ngancem|nodongin|nyubit|ngunci(?:in)?|nyakitin|nusuk|ludahin|(?:jambak|jenggut) rambutku|banting \\w+ (?:ku )?(?:dan|terus) \\w+|${HIT_ID}|merkosa|perkosa|lecehin) (?:aku|\\w+ku)\\b(?! sendiri)`,
			'i'
		),
		besides: written(
			'^(mau|pengen|coba|nyoba|sudah|habis|barusan|tiap|hari|malah|sampai|juga|kadang|langsung|masih|pasti|hampir|lagi|sering|bakal|selalu|suka|pernah|akan|tiba|gak|malam|tadi|semalam|kemarin|nyaris)$',
			'i'
		),
		nobody: written(
			'^(gym|lo|dia|ia|kalimat@|supaya|tapi|jadi|putus|semut|overthinking|\\W*|\\d.*|aku|kamu|lu|doi|itu|ini|orang|siapa|kalau|dan|terus|kenapa|takut|kebayang|merasa|gimana|apa|salahku|boleh|harus|bisa|perlu|cuma|kayak|rasa|rindu|hujan|angin|ombak|bola|kenyataan|realita|fakta|dalam|kelepasan|emosi|sengaja|refleks|bilang|mereka|sama|kita|yang|asma|kami|capek|kambuh|sedih|_asi|kritik@|ejekan@|kepikiran|ucapan@|kecewa|cemburu|depresi|trauma|pikiran@|rencana|dingin|macet|jarak|masa|lari|kuliah|lembur|gaji|olahraga|karena|haid|flu|tangga|meja|kursi|teh|sambal|cabe|gara|pas|waktu|saat|sejak|biar|padahal|marah|kesel|sambil|sebelum|setelah|ke|dari|untuk|jangan|bukan|buat|dengan|besok|sekarang|nanti|semua@|hidup|berita|komen@|musim|cuaca|pajak|lapar|badai|ujian|kerjaan|sepatu|wkwk@|haha@|lol|ya|mimpi|iya|eh|nah|pengen|rela|siap|pintu|ekonomi|cicilan|utang|hutang|dosa|karma|takdir|kata[\\w-]*|omongan@|harga|panas|vertigo|cerita@|skripsi|tesis|stres|cemas|migrain|maag|lagu@|film@|kangen|kopi|tagihan|tugas|deadline|di|nyamuk|kucing@|anjing@|ayam|lebah|tawon|burnout|lambung|jerawat|alergi|nyeri|ngerasa|khilaf|pusing|batuk|demam|kanker)$',
			'i'
		)
	}
];
/** With a capital letter in the middle of a sentence, though no name. */
const NO_NAME = written(
	`^(Mum|God|Papa|Mama|Ibu|Kak|Mbak|Bang|Pak|Bu|Om|Tante|Allah|Wednesday|Thursday|Friday|Saturday|Ayah|Sunday|January|February|March|May|Mas|June|I'_|July|August|September|October|November|December|Senin|I|Selasa|Rabu|Kamis|Jumat|Sabtu|Minggu|Bapak|Mom|Dad|Christmas|Halloween|Tuhan|Monday|Tuesday|Covid|English|Math@|Netflix|April|TikTok|Instagram|WhatsApp)$`
);

const BEGINS_ANEW = written(
	'^(when|while|scared|whenever|tapi|sampai|karena|kalau|dan|terus|tadi|semalam|kemarin|pas|waktu|so|lol|salahku|if|until|till|then|tonight|today|yesterday|because|after|before|kenapa|takut|cause|si|though|sejak|and|but|akhirnya)$',
	'i'
);
/** They have rules of their own, and those know that a little brother is no danger. */
const KNOWN = new RegExp(
	`^(?:${MEN_EN}|boss|doctor|nurse|strangers?|${GROWN_UP_ID}|landlord|friends?|sopir|${ANYBODY_NEAR_EN}s?|${NEAR_ID}|men|guys?|kids|therapist|woman|dokter|supir|${SUPERIORS_ID}|man|driver)$`,
	'i'
);

const isKnown = (word: string) => /(?:ku|nya)$/i.test(word) || KNOWN.test(word);

/** What one does to oneself: "relapsed and burned my arm". Nobody pulls their own hair or grabs their own throat. */
const OWN_BODY = /(?:arm|hand|head|leg|(?:paha|lengan|kepala|kaki|tangan)ku)$/i;
const SELF = /^(?:I|aku)$/i;
/** "KDRT" is none, and who writes everything in capitals has no use for them. */
const isCapital = (word: string) => /^\p{Lu}\p{Ll}+$/u.test(word) && !NO_NAME.test(word);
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
	/(?<=\b(?:I|I'm|I'll|aku)\b[^.!?]*)\b(stab(?:bed)?|kill(?:ed)?|murder(?:ed)?|chok(?:e|ed|ing)|strangl(?:e|ed|ing)|punch(?:ed)?|slap(?:ped)?|bunuh|cekik|nyekik|tusuk|nusuk|bacok|ngebacok|tonjok|nonjok|tampar|nampar|gebukin|pukulin|mukulin|(hit|hurt|beat(?: up)?|pukul|mukul)) (\p{L}+)\b/giu;

/** "I'm scared of Tom", "takut sama Budi". People are scared of spiders as well, but those are not written like that. */
const SCARED_OF = /\b(scared of|takut (?:sama|dengan|ke)) (\p{L}+)\b/iu;

/** Somebody else, by name: "Rani bilang mau mati", "Jake overdosed last night". */
const SAID_IN_EN =
	"(?:(?:has |just |had )?(?:overdosed|gave away|took|taken|swallowed|stopped eating|cut)|(?:does not want|tried|wants|doesn't want|tries|threatened|threatens) to|told me|keeps (?:saying|cutting|talking)|is (?:suicidal|going to)|wrote (?:me )?(?:a )?(?:suicide|goodbye)|(?:cuts|burns|hurts|starves) (?:him|her)self|texted|said|says|talks about (?:suicide|dying|death))";
const SAID_IN_ID =
	'(?:dipukul\\w*|cerita|curhat|nulis|ngechat|OD|bilang|chat|overdosis|ngomong|(?:lagi |suka |sering )?(?:nyilet|(?:mukulin|nyakitin) diri|nyayat)|(?:mau|pengen|coba|nyoba|sudah|habis|barusan) (?:nelen|minum|mati|nyilet|bunuh diri|gantung|loncat)|(?:sudah )?gak mau (?:makan|hidup)|(?:kemarin |semalam |tadi )?(?:coba|nyoba|mau) (?:bunuh diri|gantung diri|loncat)|(?:nelen|minum|gantung|loncat|lompat))';
const SAID_BY = new RegExp(
	`(?<![\\p{L}'])(${NAME_LIST}|\\p{Lu}\\p{L}+)(?= (?:(${SAID_IN_EN})|${SAID_IN_ID})\\b)`,
	'gu'
);

/** "My husband Mark says …" */
const WHO_IS = new RegExp(
	`\\b((?:my|our) (?:\\w+ )?${ANYBODY_NEAR_EN}|${NEAR_ID}ku) (\\p{Lu}\\p{L}+)(?= )`,
	'gu'
);

/** "Pipiku ditampar suami" is said by the one whose cheek it is. A hand may be held, and hair may be cut. */
const HURT_ID =
	'(?:pelintir|plintir|pecut|cambuk|jitak|jeduk|jotos|tabok|sabet|gores|cengk[ea]ram|ludah|bentur|gampar|setrika|jedot|jewer|tarik(?=.* sampai\\b))\\w*';
const GROPED_ID = '(?:grepe|remas|gerepe|remes|gerayang)\\w*';
const MY_BODY_ID = new RegExp(
	`(^|[,.] |\\b(?:sampai|karena|kalau|dan|terus|tadi|semalam|kemarin|pas|waktu) )(?:(?:hidung|jari|mata|wajah|bahu|rambut|dada|bibir|${BODY_ID}|pantat|payudara|kuping|telinga|lutut|dahi)(?:ku| aku)(?= (?:(?!berasa|di|kayak|rasa|terasa)\\w+[- ]){0,3}di ?(?!\\w+ (?:kunyit|bola|nyamuk|kucing)|tusuk|pegang|jual|dorong|bakar|cium|peluk)(?:${GROPED_ID}|${HURT_ID}|${DONE_ID})))`,
	'giu'
);
const TOUCHED_ID = new RegExp(
	`\\b(?:paha|pantat|payudara|dada|bibir|bokong)(?:ku| aku) (?:\\w+ )?di ?(?:sentuh|tepuk|pegang|elus|cium)\\w*(?! (?:anak|bidan|dokter|suster|perawat|mama)\\b(?!.*(?:paksa|izin)))`,
	'giu'
);
/** "Hp ku", "suami ku". */
const MINE_APART = new RegExp(
	`\\b(${BODY_ID}|badan|rumah|hp|${NEAR_ID}|motor|kamar|mobil|obat) ku\\b(?! (?:pukul|tampar|buang|bakar|bunuh))`,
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
const REMOVED = written(
	'~di[- ]?(kick|tendang)( _)? (?=dari (party|gim|room|server|game|kerjaan|tim|discord|lobby|wag|team|kelas|gc|kantor|gr[uo]u?p)~)',
	'giu'
);

export function asMeant(text: string): string {
	const sentence = inOneSpelling(text)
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
				(!NAMES.test(name) &&
					NAMED.some(({ nobody, besides }) => nobody.test(name) || besides.test(name)));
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
