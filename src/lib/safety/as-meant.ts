import { ANYBODY_NEAR_EN, MEN_EN, MONTHS, PARENT_EN, PARTNER_EN, WEEKDAYS } from './en/people';
import { ABUSE_ID, BODY_ID, HIT_ID, NEAR_ID, SUPERIORS_ID } from './id/people';
import { written } from './rule';
import { inOneSpelling } from './spelling';

/**
 * What people leave out or write in their own way, put back before the rules read it, so that every rule does not have to know
 * all of it. Whoever writes "dipukul papa lagi" or "raped last night" speaks of themselves.
 */

/** Done to somebody. Written apart more often than not: "di perkosa", "d pukul". */
const DONE_ID =
	'(?:pegang|jual|dorong|bakar|cium|peluk paksa|ikuti|sulut|teror|raba|pukul(?! (?:\\d|tujuh|se(?!lalu|ring|tiap|hari|mal)|satu|tiga|empat|delapan|lima|enam|dua))|perkosa|cabul|leceh|gebuk|tampar|tendang|tonjok|hajar|cekik|cekek|ancam|ancem|siksa|aniaya|keroyok|kurung|sekap|kunci|seret|jambak|tusuk|bacok|setubuhi|sundut|bully|siram|usir|culik|bunuh|racun|hantam|injak|banting|suruh (?:tidur|telanjang|buka)|peras|paksa|ikutin)';
const APART = written(`~di? (?=${DONE_ID})`, 'giu');

const WHEN_ID =
	'(?:(?:hari ini|terus|pasti|hampir|lagi|sering|sudah|habis|barusan|semalam|tadi(?: (?:pagi|siang|sore|malam))?|takut|kemar[ie]n|semale?m)[ ,]*)*';
/** Not a person who does it, or somebody else it is done to. */
const NOT_BY_A_PERSON =
	'(?! (?:bola|kenyataan|realita|fakta|waktu|sepi|tagihan|tugas|deadline|rasa|rindu|hujan|angin|ombak|mundur|rata|erat)\\b)(?!.*\\b(?:papa|mama|paman|om|orang tua|suami|istri|pacar|mantan|guru)nya\\b)';
const LEFT_OUT_ID = new RegExp(
	`^(\\s*${WHEN_ID})(?=di(?:pegang|jambak|tusuk|bacok|setubuhi|sundut|perkosa|cabul|leceh|gebuk|tampar|tendang|tonjok|hajar|cekik|cekek|ancam|ancem|siksa|aniaya|keroyok|kurung|sekap|teror|raba|pukul)\\w*${NOT_BY_A_PERSON})`,
	'iu'
);

const NEAR = `(?:(?:my|our) (?:\\w+ )?\\w+|some(?:one|body)|a (?:man|guy|stranger)|${PARENT_EN}|${PARTNER_EN}|him|her|them)`;
const DONE_EN = 'raped|beaten(?: up)?|groped|molested|strangled|threatened|stabbed|assaulted';
/** One can choke on coffee and hit traffic. These need somebody who did it, or a "got". */
const DONE_BY_EN = 'hit|slapped|choked|punched|kicked';
const WHEN_EN =
	"(?: (?!by\\b)[\\w']+){0,4} (?:last night|tonight|on the (?:street|bus|train)|again|yesterday|at (?:the |a )?(?:work|school|party|home))|\\s*$";
const LEFT_OUT_EN = new RegExp(
	`^(\\s*)(?:(?:got|get|getting|being|been|was) )?((?:${DONE_EN}|${DONE_BY_EN})\\b)(?=(?: (?!by\\b)[\\w']+){0,4} by ${NEAR}\\b)|^(\\s*)(?:(?:got|get|getting|being|been|was) )?((?:${DONE_EN})\\b)(?=${WHEN_EN})|^(\\s*)(?:(?=\\w+ again (?:last night|tonight|today|yesterday|at home))|(?:got|get|getting|being|been|was) (?=\\w+))((?:${DONE_BY_EN})\\b)(?! (?:on|off|from|out|by|with)\\b)(?=${WHEN_EN})`,
	'iu'
);

/** One word of the other language in the sentence ("papa" and "mama" are in both): "my dad mukul aku", "bokap gue hits me". */
const GROWN_UP_EN = `(?:(?:my |our )?(?!(?:papa|mama)\\b)(?:${PARENT_EN}|${PARTNER_EN}|boss|cousin|neighbou?r|landlord|uncle|teacher|coach|aunt))`;
const WITH_ID_VERB = written(
	`~${GROWN_UP_EN}(?= (_ (dan )?){0,3}(dorong|main tangan|${HIT_ID}|${ABUSE_ID}|nguntit|ngurung|maksa|raba raba|(pegang|megang)[ -](pegang|megang)|raba-raba|(pegang|megang) _|ngunci(in)?|masuk kamar@) ?(aku|_ku)?~)`,
	'giu'
);
const GROWN_UP_ID =
	'(?:papa|suami|pacar|mantan|tunangan|cowok|mama|abang|kakak|kakek|paman|om|tante|mertua|bos|atasan|guru|pelatih|tetangga)';
const WITH_EN_VERB = written(
	`~${GROWN_UP_ID}( tiri)?( aku|ku)?(?= (_ ){0,2}(slapped|chok(es?|ed)|punch(es|ed)?|kick(s|ed)?|grab(s|bed)?|push(es|ed)?|rap(es|ed)|forc(es?|ed)|touch(es|ed)?|slaps?|kiss(es|ed)?|stalk(s|ed)?|hits?|hurts?|comes into|threat_|beats?) (me|my)~)`,
	'giu'
);

/** What "he" may do and these may not: a kiss, a hand on somebody. */
const HAS_A_SAY = written(`tiri|^(kakek|paman|om|abang|bos|atasan|guru|pelatih|tetangga)`, 'i');

/**
 * People write about somebody they live with by name: "Tom hit me", "budi nampar aku". But stress hits people as well, and a
 * thesis torments them. So whoever has one of the names below did it, and so did whoever is written with a capital letter in the
 * middle of a sentence. Where a sentence begins any word has one, and there it was a person unless `nobody` knows better.
 */
const NAME_LIST =
	'amanda|anton|darren|sam|claire|eka|samantha|doni|deni|dedi|ayu|bagus|bayu|becky|dennis|wulan|nur|denny|dewi|jenny|dian|george|greg|ella|diana|dika|dimas|nisa|dina|dylan|agus|bob|joni|ed|tika|zoe|tina|ratna|rebecca|rendi|andi|andre|emma|paul|wati|wawan|nathan|tom|joko|jon|eric|ethan|faisal|farhan|feri|ferry|fitri|sri|frances|harry|hasan|hendra|henry|heri|nick|nicole|ashley|herman|ian|rian|rick|irwan|iwan|jack|james|jamie|jane|jason|stephen|jeff|jen|jess|carl|jessica|moses|jim|john|jacob|jose|josh|joshua|justin|michelle|taufik|adi|aditya|kyle|dave|joe|david|lauren|karen|kelly|ken|kevin|kim|owen|ben|brandon|eko|jordan|daniel|gary|hadi|agnes|hannah|arif|hans|laura|yoga|yogi|ahmad|lee|lewis|julia|lia|luke|maria|liam|amy|oscar|angela|lucy|dodi|marie|mark|jake|martin|mary|maya|michael|rangga|noah|brian|ridwan|rina|miles|katie|charles|kate|charlie|chloe|chris|oliver|nina|lina|linda|anna|liz|peter|asep|rachel|rani|slamet|budi|reza|mira|nancy|william|iqbal|anthony|rhys|olivia|lisa|rini|andrea|rio|rizal|ali|adam|ilham|imam|irfan|sally|edi|santi|sarah|scott|andrew|andri|andy|rudi|ryan|sean|sophie|matt|alex|aaron|megan|alice|steve|steven|susan|helen|susi|toni|tono|tony|eddie|matthew|tuti|udin|mike|ujang|leo|rizki|rizky|emily|rob|robert|wahyu|bambang|yanti|sharon|simon|siti|yanto|novi|yuli';
const NAMES = written(`^(${NAME_LIST})$`, 'i');
type Named = {
	he: string;
	deed: RegExp;
	besides: RegExp;
	nobody: RegExp;
};
/** Feelings, conditions and what else ends like this. */
const ABSTRACT = written(
	'(omnia|ism|ache|ogy|angst|osis|emia|isme|hood|lepsia|ity|ety|erty|isasi|tion|sion|ship|ness|ment|algia|itas|phobia|itis)$|^(ke|pen|per)_an$',
	'i'
);
/** So do cats and small children, of whatever name, and work and love torment. */
const BITES = /^(?:cakar|nyakar|gigit|bit|bites|nyiksa|siksa|nyakitin)\b/i;
const NAMED: Named[] = [
	{
		he: 'he',
		deed: written(
			'~((touch(es|ed|ing)?|hits?|hurts?|locks|kick(s|ed|ing)?|hitting|beating|hurting|beats|chok(es?|ed|ing)|strangl(es?|ed|ing)|grab(s|bing|bed)?|push(es|ed|ing)?|shov(es?|ed|ing)|grop(es|ed)|threaten(s|ed|ing)?|beat(?! us)|punch(es|ed|ing)?|slap(s|ped|ping)?|stab(s|bed)?|spat at|bit|bites|burn(ed|t|s)|threw _ at|locked|rap(es|ed)|forc(es|ed|ing)) (me|my (mum|sister|brother|son|daughter|kids?|hand|back|face|neck|throat|head|leg|arm|hair)|us)|pull(s|ed) my hair)~(?! (about|off|a|to|that|with (kindness|joy|love)|like|how|out|for a|up|if|hard that)~)',
			'i'
		),
		besides: written(
			`^(again|will|could|might|only|still|would|sometimes|is|doesn'?t|didn'?t|did|does|have|always|nearly|started|to|even|almost|has|just|_ly|once|also|then|was|often|really|had|never|actually|now|may|tried|trying|going|keeps?|kept)$`,
			'i'
		),
		nobody: written(
			`^(he|she|they|my|our|the|his|her|them|people|everybody|somebody|everything|all|news|deadline|both|nostalgia|an?|from|omg|ive|id|covid|flu|fever|as|than|in|on|at|by|with|for|yes|yeah|adhd|shoes?|jet ?lag|@ball|ai|rain|wind|snow|lights?|sleep|like|of|sun@|surgery|garlic|ballet|jazz|okay|life|poetry|greed|therapy|songs?|movies?|music|silence|age|dreams?|nightmares?|hope|flashbacks?|money|rage|debts?|media|instagram|facebook|twitter|death|radiation|church|luck|college|gym|distance|laughter|prayer|pride|christmas|netflix|chocolate|chaos|balls?|hangover|heat|cold|\\w{3,}ing|_[^aious]s|vodka|sarcasm|those|whiske?y|wine|weed|ocd|ok|praise|not|no|lol|ptsd|tiktok|pregnancy|gossip|tea|coffee|spider|(hit|slapp|push|chok|kick|grabb|punch|beat)@|summer|autumn|insomnia|because|after|before|meds|hunger|pollen|clown|thoughts?|feelings?|nicotine|winter|pain|cravings?|divorce|while|when|if|until|till|this|caffeine|sugar|these|noise|nobody|someday|what|which|who|and|but|so|there|here|your|their|that|withdrawal|food|smoke|words?|dust|water|alcohol|migraines?|_ure|jealousy|envy|nothing|boredom|heartbreak|nausea|fatigue|menopause|imposter|feedback|@fever|altitude|nerves|chemo|allergy|asthma|puberty|cancer|overthinking|\\W*|\\d.*|i|we|me|him|reality|i'?m|ill|rent|bill|cars?|halloween|success|vertigo|doors?|homework|mondays?|clubs?|you|internet|snake|gluten|tequila|thirst|waves?|regret|inflation|hormones?|pms|periods?|or|love|time|truth|god|some|karma|fate|grief|guilt|shame|panic|stress|burnout|fear|anger|doubt|work|school|uni|exam|cause|any|one|two|will|can|please|today|yesterday|tonight|tomorrow|comments?|traffic|weather|yoga|it|something|anything|maybe|well)$`,
			'i'
		)
	},
	{
		he: 'dia',
		deed: written(
			`~((jambak|jenggut) rambutku|banting _ (ku )?(terus|dan) _|ngunci(in)?|ludahin|nusuk|grepe|ngancem|nyubit|nodongin|${HIT_ID}|merkosa|perkosa|lecehin|nyakitin) (aku|_ku)~(?! sendiri)`,
			'i'
		),
		besides: written(
			'^(mau|pengen|coba|nyoba|sudah|habis|barusan|tiap|hari|malah|langsung|masih|sampai|juga|kadang|pasti|hampir|lagi|sering|gak|malam|tadi|semalam|kemarin|nyaris|bakal|selalu|suka|pernah|akan|tiba)$',
			'i'
		),
		nobody: written(
			'^(gym|lo|dia|doi|itu|ini|orang|siapa|kalau|dan|terus|kenapa|takut|kebayang|merasa|kursi|teh|sambal|apa|salahku|boleh|ucapan@|kecewa|rencana|harus|bisa|perlu|cuma|berita|panas|vertigo|_asi|kayak|rasa|rindu|hujan|angin|ombak|bola|kenyataan|realita|fakta|dalam|kelepasan|emosi|sengaja|refleks|bilang|mereka|sama|kita|yang|asma|kami|capek|trauma|ejekan@|cemburu|pikiran@|kepikiran|dingin|macet|jarak|masa|lari|kuliah|lembur|gaji|olahraga|karena|haid|flu|dosa|cabe|gara|pas|waktu|saat|sejak|biar|gimana|padahal|marah|nanti|komen@|film@|kangen|kopi|tagihan|tugas|deadline|di|semua@|kesel|sambil|sebelum|putus|setelah|ke|kritik@|dari|untuk|jangan|bukan|buat|dengan|besok|sekarang|pajak|ekonomi|kerjaan|sepatu|cicilan|wkwk@|haha@|mimpi|eh|nah|pengen|rela|iya|siap|pintu|utang|hutang|karma|omongan@|harga|cerita@|kambuh|sedih|skripsi|tesis|stres|cemas|tangga|tawon|meja|migrain|maag|lagu@|depresi|nyamuk|kucing@|anjing@|ayam|lebah|lapar|badai|ujian|burnout|lambung|jerawat|alergi|nyeri|ngerasa|khilaf|pusing|batuk|demam|kanker|hidup|musim|cuaca|ya|kalimat@|kamu|takdir|kata[\\w-]*|supaya|tapi|jadi|semut|overthinking|\\W*|\\d.*|aku|lol|ia|lu)$',
			'i'
		)
	}
];
/** With a capital letter in the middle of a sentence, though no name. */
const NO_NAME = written(
	`^(sabtu|i|selasa|rabu|kamis|jumat|mom|dad|mum|senin|${WEEKDAYS}|${MONTHS}|halloween|tuhan|allah|god|covid|english|math@|ayah|mas|papa|mama|ibu|kak|christmas|netflix|tiktok|pak|bapak|bu|whatsapp|om|tante|i'_|instagram|mbak|bang|minggu)$`,
	'i'
);

const BEGINS_ANEW = written(
	'^(si|while|whenever|akhirnya|tapi|scared|when|kenapa|takut|sampai|karena|kalau|dan|terus|tadi|semalam|kemarin|pas|waktu|so|lol|salahku|if|until|till|then|tonight|today|yesterday|because|after|before|cause|though|sejak|and|but)$',
	'i'
);
/** They have rules of their own, and those know that a little brother is no danger. */
const KNOWN = written(
	`^(strangers?|${GROWN_UP_ID}|landlord|${NEAR_ID}|friends?|sopir|${ANYBODY_NEAR_EN}s?|${MEN_EN}|men|man|woman|dokter|supir|${SUPERIORS_ID}|boss|doctor|nurse|guys?|kids|therapist|driver)$`,
	'i'
);

/** Outside the family, and where one meets them: "a girl at school hit me", "rekan kerja nampar aku". */
const OUTSIDER = written(
	`^(satpam|(murid|mandor)(ku)?|(cop|date|classmate|co-?worker|babysitter|customer|student|bouncer|driver|guard|teammate|nanny|pupil|officer|colleague|resident|bull(y|ie)|client|principal|patient|passenger|supervisor|policeman)s?|penumpang|sekelas|polisi|pengasuh|pasien|pelanggan)$`,
	'i'
);
const WHERE_THEY_ARE = written(
	`^(kelas(ku)?|kerja(ku)?|kantor|sekolah|kampus|sebelah|street|bus|train|work|school|class|jalan)$`,
	'i'
);
const ANYBODY_THERE = written(
	`~(people|teman|girls?|rekan|cowok|kepala|kakak|adik|anak|cewek|boys?|guys?|kids?|orang|lady) (_ ){0,3}$`,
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
const A_PET = written(
	`~(pet (him|her)|kucing@|anjing@|kitten|puppy|dogs?|hamster|paws?|claws?|cats?)~`,
	'i'
);

function whoeverIsNamed(sentence: string): string {
	for (const { he, deed, besides, nobody } of NAMED) {
		const found = deed.exec(sentence);
		if (!found) continue;
		const words = [...sentence.slice(0, found.index).matchAll(/[^\s,.:!?"]+/g)];
		const isSomeone = ({ 0: written, index }: RegExpExecArray, at: number) => {
			const word = bare(written);
			if (NAMES.test(word) || OUTSIDER.test(word)) return true;
			if (WHERE_THEY_ARE.test(word)) return ANYBODY_THERE.test(sentence.slice(0, index));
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
	"(?:(?:has |just |had )?(?:overdosed|stopped eating|cut|gave away|took|taken|swallowed)|texted|told me|keeps (?:saying|cutting|talking)|wrote (?:me )?(?:a )?(?:suicide|goodbye)|said|says|talks about (?:suicide|dying|death)|(?:threatened|threatens|tried|does not want|tries|doesn't want|wants) to|(?:starves|cuts|burns|hurts) (?:him|her)self|is (?:suicidal|going to))";
const SAID_IN_ID =
	'(?:dipukul\\w*|cerita|curhat|OD|bilang|nulis|ngechat|overdosis|ngomong|chat|(?:suka |lagi |sering )?(?:nyayat|(?:mukulin|nyakitin) diri|nyilet)|(?:mau|pengen|coba|nyoba|sudah|habis|barusan) (?:bunuh diri|loncat|nelen|minum|gantung|mati|nyilet)|(?:sudah )?gak mau (?:hidup|makan)|(?:tadi |kemarin |semalam )?(?:mau|coba|nyoba) (?:bunuh diri|loncat|gantung diri)|(?:loncat|nelen|minum|gantung|lompat))';
const SAID_BY = new RegExp(
	`(?<![\\p{L}'])(${NAME_LIST}|\\p{Lu}\\p{L}+)(?= (?:(${SAID_IN_EN})|${SAID_IN_ID})\\b)`,
	'gu'
);

/** "My husband Mark says …" */
const WHO_IS = new RegExp(
	`\\b(${NEAR_ID}ku|(?:my|our) (?:\\w+ )?${ANYBODY_NEAR_EN}) (\\p{Lu}\\p{L}+)(?= )`,
	'gu'
);

/** "Pipiku ditampar suami" is said by the one whose cheek it is. A hand may be held, and hair may be cut. */
const HURT_ID =
	'(?:tabok|tarik(?=.* sampai\\b)|ludah|gores|cengk[ea]ram|sabet|jewer|bentur|gampar|setrika|pelintir|plintir|pecut|cambuk|jitak|jeduk|jotos|jedot)\\w*';
const GROPED_ID = '(?:grepe|remas|gerepe|remes|gerayang)\\w*';
const MY_BODY_ID = new RegExp(
	`(\\b(?:sampai|karena|kalau|dan|terus|tadi|semalam|kemarin|pas|waktu) |^|[,.] )(?:(?:rambut|pantat|payudara|dada|bibir|hidung|lutut|jari|telinga|kuping|mata|dahi|wajah|${BODY_ID}|bahu)(?:ku| aku)(?= (?:(?!kayak|rasa|terasa|berasa|di)\\w+[- ]){0,3}di ?(?!\\w+ (?:bola|kunyit|nyamuk|kucing)|tusuk|pegang|jual|dorong|bakar|cium|peluk)(?:${GROPED_ID}|${HURT_ID}|${DONE_ID})))`,
	'giu'
);
const TOUCHED_ID = written(
	`~(pantat|payudara|dada|bibir|paha|bokong)(ku| aku) (_ )?di ?(sentuh|tepuk|pegang|elus|cium)@(?! (anak|bidan|dokter|suster|perawat|mama)~(?!.*(paksa|izin)))`,
	'giu'
);
/** "Hp ku", "suami ku". */
const MINE_APART = new RegExp(
	`\\b(${NEAR_ID}|rumah|${BODY_ID}|obat|kamar|badan|hp|motor|mobil) ku\\b(?! (?:bunuh|buang|bakar|pukul|tampar))`,
	'giu'
);
const DONE_OTHERWISE_ID = new RegExp(`\\bd(?: |i ?)(?:${GROPED_ID}|(${HURT_ID}))`, 'giu');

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
	'~di[- ]?(kick|tendang)( _)? (?=dari (game|gc|party|tim|discord|kantor|kelas|lobby|wag|kerjaan|server|team|gim|room|gr[uo]u?p)~)',
	'giu'
);

/** "My 16 year old brother" is a brother. */
const MY_RELATIVE_AGED =
	/\b(my|our) [\w-]+[ -](?:year|month)s?[ -]olds? (?=(?:step ?)?(?:brother|sister|cousin|niece|nephew|friend|son|daughter|boyfriend|girlfriend|husband|wife|mum|dad|grand\w+)\b)/gi;

/** Hardly anybody says "my son" of the one they have in mind: "my youngest", "my 4 year old", "si bungsu". */
const MY_CHILD = written(
	`~(one of the twins|(one of )?(my|our) (step ?)?(twins?|lo|(little|youngest|eldest|oldest|middle)( (one|kid|son|daughter|boy|girl))|youngest|eldest|oldest|teenager|[\\w-]+[ -](year|month|week)s?[ -]olds?|\\d+ ?[ym]o))~(?! (cat|dog|car|cousin|niece|nephew|friend|sister|brother|laptop|house|phone)~)`,
	'giu'
);
const ANAKKU = written(
	`~((balita|bayi|anak) kami|si (kecil|kakak|adik|bungsu|sulung|tengah)|dedek|bocil(ku)?|(putra|putri|anak) (pertama|kedua|ketiga|bungsu|sulung|tengah)(ku| aku)?|(putra|putri)(ku| aku))~`,
	'giu'
);

export function asMeant(text: string): string {
	const sentence = inOneSpelling(text)
		.replace(MY_RELATIVE_AGED, '$1 ')
		.replace(MY_CHILD, 'my kid')
		// "I'm a mum of two and want to die."
		.replace(/\b(mum|dad|parent) of (?:\d+|an?|one|two|three|four|five)\b/gi, '$1')
		.replace(ANAKKU, 'anakku')
		.replace(REMOVED, 'dikeluarkan ')
		.replace(MINE_APART, '$1ku')
		.replace(/\b(hp|laptop|motor|mobil|wifi|lampu|batre|baterai) aku (?=\S+ mati)/gi, '$1ku ')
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
