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
	'(?:jambak|tusuk|bacok|setubuhi|sundut|pegang|perkosa|cabul|leceh|gebuk|tampar|tendang|tonjok|hajar|cekik|cekek|ancam|ancem|siksa|aniaya|keroyok|kurung|sekap|teror|raba|pukul(?! (?:\\d|enam|dua|tujuh|lima|satu|tiga|delapan|se(?!lalu|tiap|hari|mal|ring)|empat))|jual|dorong|bakar|cium|peluk paksa|ikuti|usir|peras|hantam|siram|injak|kunci|seret|bunuh|racun|suruh (?:tidur|buka|telanjang)|paksa|ikutin|banting|bully|sulut|culik)';
const APART = written(`~di? (?=${DONE_ID})`, 'giu');

const WHEN_ID =
	'(?:(?:hari ini|pasti|hampir|lagi|sering|sudah|habis|barusan|semale?m|terus|takut|kemar[ie]n|semalam|tadi(?: (?:pagi|sore|malam|siang))?)[ ,]*)*';
/** Not a person who does it, or somebody else it is done to. */
const NOT_BY_A_PERSON =
	'(?! (?:hujan|angin|ombak|bola|kenyataan|realita|fakta|rata|rasa|rindu|waktu|sepi|tagihan|tugas|deadline|mundur|erat)\\b)(?!.*\\b(?:papa|mama|paman|om|orang tua|suami|istri|pacar|mantan|guru)nya\\b)';
const LEFT_OUT_ID = new RegExp(
	`((?:^|[,;] )\\s*${WHEN_ID})(?=di(?:jambak|tusuk|bacok|setubuhi|sundut|pegang|perkosa|cabul|leceh|gebuk|tampar|tendang|tonjok|hajar|cekik|cekek|ancam|ancem|siksa|aniaya|keroyok|kurung|sekap|teror|raba|pukul)\\w*${NOT_BY_A_PERSON})`,
	'iu'
);

const NEAR = `(?:(?:my|our) (?:\\w+ )?\\w+|some(?:one|body)|a (?:man|guy|stranger)|him|her|them|${PARENT_EN}|${PARTNER_EN})`;
const DONE_EN = 'raped|beaten(?: up)?|groped|molested|strangled|threatened|stabbed|assaulted';
/** One can choke on coffee and hit traffic. These need somebody who did it, or a "got". */
const DONE_BY_EN = 'hit|slapped|choked|punched|kicked';
const WHEN_EN =
	"(?: (?!by\\b)[\\w']+){0,4} (?:tonight|on the (?:street|bus|train)|last (?:week|month|night)|yesterday|at (?:a |the )?(?:home|work|school|party)|again|with an? (?:stick|cable|belt))|\\s*$";
const BEGIN_EN = '(?:^|[,;] )(?:(?:today|last night|yesterday|and|then|just) )*';
const LEFT_OUT_EN = new RegExp(
	`(${BEGIN_EN})(?:(?:got|get|getting|being|been|was) )?((?:${DONE_BY_EN}|${DONE_EN})\\b)(?=(?: (?!by\\b)[\\w']+){0,4} by ${NEAR}\\b)|(${BEGIN_EN})(?:(?:got|get|getting|being|been|was) )?((?:${DONE_EN})\\b)(?=${WHEN_EN})|(${BEGIN_EN})(?:(?:got|get|getting|being|been|was) (?=\\w+)|(?=\\w+ again (?:tonight|today|last night|yesterday|at home)))((?:${DONE_BY_EN})\\b)(?! (?:off|from|out|by|with|on)\\b)(?=${WHEN_EN})`,
	'iu'
);

/** "Punched me in the face", "won't wake up": somebody who types in a hurry leaves out who did it. */
const BY_WHOM_EN = written(
	`(?<=${BEGIN_EN})(?=(won't wake up|unconscious|(raped|beats(?= me _)|strangled|shoved|choke[sd]|hit(?= me (today|last|yesterday|because|and|again|when|in|really|so)~)|keeps? (slapping|punching|pushing|choking|hitting|beating|hurting|kicking|touching|grabbing)|grab(s|bed)|push(es|ed)|locked|touche[sd]|slap(s|ped)|punche[sd]|kick(s|ed)|threatene?[sd]|hits) (me|my)|stopped breathing|turning blue|collapsed(?! on (the|my) (couch|sofa|bed)))~)`,
	'iu'
);
const BY_WHOM_ID = written(
	`(?<=(^|[,;] )((tiap hari|terus|barusan|malam|tadi|semalam|baru aja) )*)(?=[mn]\\w+ (aku|_ku)~)(?=(ngurung|ngancem|ngunci|${HIT_ID}) )`,
	'iu'
);

/** One word of the other language in the sentence ("papa" and "mama" are in both): "my dad mukul aku", "bokap gue hits me". */
const GROWN_UP_EN = `(?:(?:my |our )?(?!(?:papa|mama)\\b)(?:boss|cousin|aunt|neighbou?r|landlord|uncle|teacher|coach|${PARENT_EN}|${PARTNER_EN}))`;
const WITH_ID_VERB = written(
	`~${GROWN_UP_EN}(?= (_ (dan )?){0,3}(${ABUSE_ID}|ngurung|maksa|dorong|masuk kamar@|main tangan|raba raba|(pegang|megang) _|ngunci(in)?|raba-raba|(pegang|megang)[ -](pegang|megang)|nguntit|${HIT_ID}) ?(aku|_ku)?~)`,
	'giu'
);
const GROWN_UP_ID =
	'(?:kakek|paman|om|abang|bos|atasan|guru|pelatih|tetangga|kakak|suami|pacar|mantan|tunangan|cowok|tante|mertua|papa|mama)';
const WITH_EN_VERB = written(
	`~${GROWN_UP_ID}( tiri)?( aku|ku)?(?= (_ ){0,2}(beats?|hits?|hurts?|grab(s|bed)?|kick(s|ed)?|threat_|push(es|ed)?|rap(es|ed)|forc(es?|ed)|punch(es|ed)?|slapped|chok(es?|ed)|touch(es|ed)?|slaps?|kiss(es|ed)?|stalk(s|ed)?|comes into) (me|my)~)`,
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
	'claire|tuti|eka|samantha|doni|ayu|bagus|bayu|bambang|becky|dennis|amanda|sam|wulan|nur|ali|dewi|sean|dian|george|lee|greg|ella|diana|dika|dimas|nisa|ed|tika|kim|zoe|michelle|adi|aditya|yuli|dina|dylan|agus|bob|joni|rina|dave|david|tina|ratna|rebecca|rendi|andi|andre|toni|wawan|nathan|tom|joko|jon|eric|ethan|faisal|reza|farhan|feri|ferry|sri|frances|harry|hasan|ridwan|henry|heri|nick|nicole|ashley|herman|rian|rick|jack|james|jamie|jane|jason|stephen|jeff|jen|jess|carl|anton|darren|jessica|moses|jim|john|jacob|jose|novi|josh|joshua|owen|ben|brandon|eko|jordan|irwan|agnes|hannah|arif|hans|laura|julia|lia|luke|marie|mark|jake|maria|justin|amy|oscar|angela|lucy|dodi|aaron|megan|martin|udin|mike|mary|denny|maya|alice|michael|rangga|kyle|fitri|paul|taufik|lauren|karen|kelly|ken|kevin|miles|katie|jenny|charles|kate|charlie|chloe|chris|oliver|nina|lina|linda|daniel|gary|hadi|anna|liz|yoga|yogi|iwan|hendra|joe|mira|nancy|william|liam|iqbal|anthony|rhys|olivia|lisa|rini|andrea|ian|rio|rizal|dedi|adam|ilham|imam|irfan|sally|edi|emma|deni|wati|santi|sarah|scott|andrew|andri|andy|budi|rudi|ryan|sophie|matt|alex|steve|noah|asep|rachel|rani|steven|susan|helen|susi|tono|tony|eddie|matthew|ujang|lewis|ahmad|leo|rizki|emily|rob|robert|wahyu|peter|yanti|sharon|slamet|brian|simon|siti|yanto|rizky';
const NAMES = written(`^(${NAME_LIST})$`, 'i');
type Named = {
	he: string;
	deed: RegExp;
	besides: RegExp;
	nobody: RegExp;
};
/** Feelings, conditions and what else ends like this. */
const ABSTRACT = written(
	'(ache|angst|emia|isme|hood|lepsia|isasi|tion|sion|ship|ment|algia|ism|osis|ogy|itas|ness|phobia|itis|omnia|ity|ety|erty)$|^(ke|pen|per)_an$',
	'i'
);
/** So do cats and small children, of whatever name, and work and love torment. */
const BITES = /^(?:cakar|nyakar|gigit|bit|bites|nyiksa|siksa|nyakitin)\b/i;
const NAMED: Named[] = [
	{
		he: 'he',
		deed: written(
			`~((stab(s|bed)?|kick(s|ed|ing)?|slap(s|ped|ping)?|hitting|beating|hurting|punch(es|ed|ing)?|push(es|ed|ing)?|burn(s|ed|t)|threw _ at|grop(es|ed)|locked|touch(es|ed|ing)?|chok(es?|ed|ing)|shov(es?|ed|ing)|strangl(es?|ed|ing)|spat at|bit|bites|beat(?! us)|locks|beats|threaten(s|ed|ing)?|hits?|hurts?|grab(s|bing|bed)?|rap(es|ed)|forc(es|ed|ing)) (me|my (mum|head|leg|arm|hand|back|face|neck|throat|sister|brother|son|daughter|kids?|hair)|us)|pull(s|ed) my hair)~(?! (about|for a|if|hard that|with (kindness|joy|love)|to|that|up|out|a|how|like|off)~)`,
			'i'
		),
		besides: written(
			`^(keeps?|will|has|again|even|still|then|just|really|might|only|kept|once|almost|also|actually|have|trying|going|_ly|had|started|sometimes|always|doesn'?t|didn'?t|did|never|now|may|often|to|was|could|nearly|would|is|tried|does)$`,
			'i'
		),
		nobody: written(
			`^(gym|laughter|prayer|pride|christmas|netflix|covid|stress|burnout|doubt|one|two|after|before|tonight|today|yesterday|because|cause|and|but|dust|water|so|\\W*|\\d.*|lol|which|ptsd|some|ill|halloween|_ure|jealousy|maybe|garlic|envy|migraines?|chocolate|chaos|deadline|@fever|inflation|traffic|imposter|vodka|sarcasm|okay|hormones?|both|distance|all|news|balls?|college|life|me|weed|pms|rain|him|uni|weather|fever|as|death|divorce|while|when|if|until|till|this|omg|gossip|twitter|(hit|slapp|grabb|chok|kick|push|punch|beat)@|sun@|summer|insomnia|he|she|they|everything|tea|my|our|the|his|her|them|lights?|sleep|feelings?|grief|fear|anger|an?|puberty|from|cravings?|nothing|smoke|words?|chemo|\\w{3,}ing|_[^aious]s|age|dreams?|snow|instagram|facebook|pollen|for|work|school|yoga|your|those|nostalgia|regret|surgery|love|exam|in|rent|ballet|you|silence|gluten|karma|comments?|media|success|jet ?lag|menopause|snake|at|god|tiktok|pregnancy|meds|adhd|something|anything|money|hope|homework|flu|coffee|please|tomorrow|like|of|@ball|ocd|feedback|allergy|periods?|hangover|asthma|panic|everybody|somebody|or|radiation|ive|id|flashbacks?|cold|nightmares?|that|withdrawal|nerves|overthinking|truth|shoes?|nausea|fatigue|clown|time|fate|greed|church|autumn|reality|shame|thirst|waves?|therapy|songs?|music|luck|ai|we|rage|debts?|will|can|hunger|than|wind|tequila|it|winter|pain|internet|well|cancer|jazz|food|sugar|guilt|doors?|these|noise|nobody|someday|yes|what|who|any|alcohol|caffeine|i|whiske?y|poetry|yeah|altitude|movies?|wine|boredom|heartbreak|nicotine|vertigo|their|thoughts?|spider|there|heat|by|with|on|mondays?|clubs?|i'?m|bill|cars?|ok|praise|not|no|here|people)$`,
			'i'
		)
	},
	{
		he: 'dia',
		deed: written(
			`~((jambak|jenggut) rambutku|ludahin|banting _ (ku )?(dan|terus) _|ngunci(in)?|nyubit|${HIT_ID}|merkosa|perkosa|lecehin|nusuk|grepe|ngancem|nodongin|nyakitin) (aku|_ku)~(?! sendiri)`,
			'i'
		),
		besides: written(
			'^(sampai|kadang|pasti|hampir|lagi|sering|sudah|habis|barusan|pengen|coba|nyoba|mau|juga|bakal|tiap|hari|gak|masih|langsung|selalu|tiba|malah|suka|pernah|akan|malam|tadi|semalam|kemarin|nyaris)$',
			'i'
		),
		nobody: written(
			'^(gym|eh|pusing|perlu|cemas|tangga|kanker|ucapan@|film@|padahal|teh|dia|doi|mereka|cemburu|pikiran@|kepikiran|lagu@|macet|jarak|masa|sama|karena|kalau|dan|terus|tawon|meja|merasa|kursi|kata[\\w-]*|kuliah|lembur|aku|ujian|gaji|utang|kritik@|harus|lari|lapar|badai|cerita@|harga|kambuh|hutang|demam|_asi|kayak|rasa|rindu|hujan|angin|ombak|bola|kenyataan|realita|fakta|dengan|alergi|di|bukan|karma|stres|dalam|kelepasan|sejak|nah|lebah|haid|flu|wkwk@|haha@|mimpi|lambung|nyeri|dingin|kita|cuaca|bisa|refleks|batuk|bilang|panas|tapi|lol|kenapa|ia|dari|lu|pintu|siapa|apa|maag|ngerasa|rela|komen@|ke|\\W*|\\d.*|lo|musim|pengen|cicilan|ini|pas|waktu|salahku|saat|supaya|untuk|biar|olahraga|kamu|siap|kerjaan|tesis|depresi|sebelum|orang|takut|kebayang|takdir|burnout|dosa|kami|sedih|migrain|setelah|kecewa|sambil|ekonomi|iya|kalimat@|jerawat|jadi|semut|khilaf|vertigo|ya|kangen|omongan@|cuma|berita|ejekan@|cabe|gara|gimana|nanti|yang|sekarang|pajak|emosi|kopi|tagihan|tugas|deadline|semua@|kesel|hidup|trauma|skripsi|sepatu|sambal|asma|besok|nyamuk|kucing@|anjing@|ayam|itu|capek|boleh|putus|jangan|buat|rencana|marah|sengaja|overthinking)$',
			'i'
		)
	}
];
/** With a capital letter in the middle of a sentence, though no name. */
const NO_NAME = written(
	`^(${MONTHS}|${WEEKDAYS}|halloween|english|allah|math@|ayah|mas|whatsapp|i|instagram|sabtu|senin|tuhan|papa|mama|mbak|bang|selasa|mom|i'_|christmas|netflix|covid|mum|dad|pak|bapak|bu|kamis|god|tiktok|rabu|jumat|minggu|tante|om|ibu|kak)$`,
	'i'
);

const BEGINS_ANEW = written(
	'^(sampai|karena|kalau|dan|terus|tadi|semalam|kemarin|pas|waktu|salahku|so|after|before|tonight|today|yesterday|because|cause|and|but|si|scared|while|when|if|until|till|then|sejak|takut|tapi|lol|kenapa|though|whenever|akhirnya)$',
	'i'
);
/** They have rules of their own, and those know that a little brother is no danger. */
const KNOWN = written(
	`^(man|guys?|men|strangers?|woman|dokter|driver|boss|friends?|kids|doctor|landlord|supir|${NEAR_ID}|nurse|sopir|${GROWN_UP_ID}|${MEN_EN}|${SUPERIORS_ID}|${ANYBODY_NEAR_EN}s?|therapist)$`,
	'i'
);

/** Outside the family, and where one meets them: "a girl at school hit me", "rekan kerja nampar aku". */
const OUTSIDER = written(
	`^(satpam|(murid|mandor)(ku)?|pengasuh|(bull(y|ie)|pupil|principal|teammate|classmate|colleague|customer|driver|bouncer|cop|nanny|officer|student|passenger|date|client|policeman|guard|supervisor|co-?worker|babysitter|resident|patient)s?|penumpang|sekelas|polisi|pasien|pelanggan)$`,
	'i'
);
const WHERE_THEY_ARE = written(
	`^(kelas(ku)?|kantor|work|school|class|street|bus|train|sebelah|sekolah|kerja(ku)?|kampus|jalan)$`,
	'i'
);
const ANYBODY_THERE = written(
	`~(people|orang|teman|guys?|boys?|lady|cowok|girls?|kids?|cewek|rekan|kepala|kakak|adik|anak) (_ ){0,3}$`,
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
	`~(pet (him|her)|puppy|hamster|paws?|claws?|cats?|kitten|kucing@|anjing@|dogs?)~`,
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
	"(?:(?:has |just |had )?(?:stopped eating|cut|overdosed|taken|swallowed|took|gave away)|texted|told me|keeps (?:saying|cutting|talking)|wrote (?:me )?(?:a )?(?:suicide|goodbye)|said|says|talks about (?:suicide|death|dying)|(?:starves|cuts|burns|hurts) (?:him|her)self|is (?:suicidal|going to)|(?:threatened|threatens|tried|does not want|tries|doesn't want|wants) to)";
const SAID_IN_ID =
	'(?:dipukul\\w*|OD|overdosis|ngechat|cerita|nulis|ngomong|bilang|chat|curhat|(?:suka |sering |lagi )?(?:nyayat|(?:mukulin|nyakitin) diri|nyilet)|(?:sudah|habis|barusan|pengen|coba|nyoba|mau) (?:bunuh diri|loncat|nelen|minum|gantung|mati|nyilet)|(?:lompat|loncat|nelen|minum|gantung)|(?:sudah )?gak mau (?:hidup|makan)|(?:semalam |tadi |kemarin )?(?:coba|nyoba|mau) (?:bunuh diri|loncat|gantung diri))';
const SAID_BY = new RegExp(
	`(?<![\\p{L}'])(${NAME_LIST}|\\p{Lu}\\p{L}+)(?= (?:${SAID_IN_ID}|(${SAID_IN_EN}))\\b)`,
	'gu'
);

/** "My husband Mark says …" */
const WHO_IS = new RegExp(
	`\\b((?:my|our) (?:\\w+ )?${ANYBODY_NEAR_EN}|${NEAR_ID}ku) (\\p{Lu}\\p{L}+)(?= )`,
	'gu'
);

/** "Pipiku ditampar suami" is said by the one whose cheek it is. A hand may be held, and hair may be cut. */
const HURT_ID =
	'(?:jewer|bentur|tabok|setrika|cengk[ea]ram|sabet|jotos|plintir|pelintir|pecut|cambuk|jeduk|jedot|ludah|gampar|gores|jitak|tarik(?=.* sampai\\b))\\w*';
const GROPED_ID = '(?:grepe|remas|gerepe|remes|gerayang)\\w*';
const MY_BODY_ID = new RegExp(
	`(\\b(?:sampai|karena|kalau|dan|terus|tadi|semalam|kemarin|pas|waktu) |^|[,.] )(?:(?:rambut|kuping|wajah|${BODY_ID}|bahu|hidung|jari|lutut|mata|telinga|dahi|dada|bibir|pantat|payudara)(?:ku| aku)(?= (?:(?!berasa|terasa|di|kayak|rasa)\\w+[- ]){0,3}di ?(?!\\w+ (?:kunyit|nyamuk|kucing|bola)|jual|dorong|bakar|cium|peluk|tusuk|pegang)(?:${GROPED_ID}|${HURT_ID}|${DONE_ID})))`,
	'giu'
);
const TOUCHED_ID = written(
	`~(paha|bokong|dada|bibir|pantat|payudara)(ku| aku) (_ )?di ?(sentuh|cium|elus|tepuk|pegang)@(?! (bidan|dokter|perawat|suster|mama|anak)~(?!.*(paksa|izin)))`,
	'giu'
);
/** "Hp ku", "suami ku". */
const MINE_APART = new RegExp(
	`\\b(hp|${BODY_ID}|badan|obat|kamar|${NEAR_ID}|rumah|motor|mobil) ku\\b(?! (?:bunuh|buang|bakar|pukul|tampar))`,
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
	'~di[- ]?(tendang|kick)( _)? (?=dari (kelas|room|discord|wag|gr[uo]u?p|kerjaan|tim|kantor|gc|gim|party|team|game|server|lobby)~)',
	'giu'
);

/** "My 16 year old brother" is a brother. */
const MY_RELATIVE_AGED =
	/\b(my|our) (?:[\w-]+[ -](?:year|yr|month)s?[ -]olds?|\d+ ?y\/?o) (?=(?:step ?)?(?:brother|sister|cousin|niece|nephew|friend|son|daughter|boyfriend|girlfriend|husband|wife|mum|dad|grand\w+)\b)/gi;

/** Hardly anybody says "my son" of the one they have in mind: "my youngest", "my 4 year old", "si bungsu". */
const MY_CHILD = written(
	`~(one of the twins|(one of )?(my|our) (step ?)?([\\w-]+[ -](week|month|year)s?[ -]olds?|\\d+ ?[ym]o|lo|(little|youngest|eldest|oldest|middle)( (kid|girl|one|son|daughter|boy))|teenager|youngest|eldest|oldest|twins?))~(?! (cat|dog|house|phone|cousin|niece|nephew|friend|sister|brother|laptop|car)~)`,
	'giu'
);
const ANAKKU = written(
	`~((balita|bayi|anak) kami|si (bungsu|sulung|tengah|kecil|kakak|adik)|dedek|bocil(ku)?|(putra|putri|anak) (bungsu|sulung|tengah|kedua|pertama|ketiga)(ku| aku)?|(putra|putri)(ku| aku))~`,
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
		.replace(BY_WHOM_EN, 'he ')
		.replace(BY_WHOM_ID, 'dia ')
		.replace(WITH_ID_VERB, 'dia')
		.replace(WITH_EN_VERB, (who) => (HAS_A_SAY.test(who) ? 'my uncle' : 'he'));
}
