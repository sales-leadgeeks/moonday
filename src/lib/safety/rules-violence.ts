/**
 * Who does what to whom, said plainly: what a child sees at home, what somebody did to a person close to them, and what
 * is done to the one who writes. Whoever is named first in the active voice is the one who does it.
 */
import { rule, type Rule } from './rule';

const RELATIVE =
	'(?:dad|daddy|father|step ?dad|step ?father|mom|mum|mommy|mummy|mother|mama|papa|step ?mom|step ?mum|step ?mother|parents|brother|step ?brother|sister|step ?sister|siblings?|uncle|aunt|cousin|grandpa|grandfather|grandad|grandma|grandmother|gran|nan|son|daughter|kids?|child|children|baby|toddler|niece|nephew|husband|wife|boyfriend|girlfriend|bf|gf|partner|fianc[eé]e?|ex|roommate|flatmate|friend|neighbou?r)';
const HURTS =
	'(?:hits?|hitting|beats?|beating|punch(?:es|ed|ing)?|slap(?:s|ped|ping)?|kick(?:s|ed|ing)|chok(?:es|ed|ing)|strangl(?:es|ed|ing)|abus(?:es|ed|ing)|molest(?:s|ed|ing)|rap(?:es|ed|ing)|threaten(?:s|ed|ing)|stab(?:s|bed|bing)|burn(?:s|ed|ing)|hurts|hurting|shov(?:es|ed|ing)|drags?|dragged|attack(?:s|ed|ing))';
/** Games, races and figures of speech, in which people beat and hit each other all the time. */
const NOT_VIOLENCE =
	"\\b(?:at (?:chess|cards|tennis|checkers|scrabble|monopoly|poker|golf|pool|bowling|everything|the game|it|\\w+ing)|in (?:chess|cards|tennis|the race|a race|the final|fifa|mario\\w*|arm|a game|the game|\\w+ games?)|by (?:\\d+|one|two|three|a) (?:points?|goals?|seconds?|minutes?|mile)|to the (?:door|car|front|finish|bathroom)|fifa|chess|tennis|mario|kart|monopoly|scrabble|poker|game|match|score|race|record|up (?:for|on|with)|with (?:a |the )?(?:text|call|question|news|bill|joke|idea|love|kindness|surprise|words)|pillows?|snow ?balls?|water balloons?|laughing|to (?:every|the (?:shops?|store|gym|movies|cinema|market|flea market|doctor))|team|sandwich|haha\\w*|lol|jk|movie|film|novel|series|feelings|kicked (?:out )?(?:of|off)|high five)\\b|'s (?:\\w+ )?(?:record|score|cooking|feelings|time)\\b";

export const WITNESSED_EN: Rule[] = [
	rule(
		`\\b${RELATIVE}(?:'?s| is| was| has been| has| had| have| keeps?| kept)? (?:(?!i\\b|and\\b|me\\b|my\\b)\\w+ ){0,2}${HURTS} (?:up )?(?:(?:my|our|his|her|their|the) )?(?:(?:little|younger|older|big|own|baby|new|step|poor) )*${RELATIVE}\\b(?!'s)`,
		NOT_VIOLENCE
	),
	rule(
		`\\b(?:he|she|they)(?:'?s|'?re| is| are| was| were| has| keeps?| kept)? (?:(?!i\\b|and\\b|me\\b|my\\b)\\w+ ){0,2}${HURTS} (?:up )?my (?:(?:little|younger|older|big|baby|step|poor) )*${RELATIVE}\\b(?!'s)`,
		NOT_VIOLENCE
	)
];

const OFTEN_EN =
	"(?:(?:have|had|'?ve|just|keep|kept|sometimes|often|once|always|regularly|also|really|accidentally on purpose|then|nearly|almost|snapped and|lost it and|got (?:mad|angry) and) )*";
const CLOSE_PERSON = `(?:${RELATIVE}|mother in law|father in law|newborn|infant|stepson|stepdaughter|grandson|granddaughter)`;

export const CONFESSED_EN: Rule[] = [
	rule(
		`\\bi (?:'?ve )?${OFTEN_EN}(?:hit|hitting|slap(?:s|ped|ping)?|punch(?:ed|ing)?|kick(?:ed|ing)|chok(?:e|ed|ing)|strangl(?:e|ed|ing)|molest(?:ed|ing)?|rap(?:ed|ing)|abus(?:e|ed|ing)|sho(?:ok|ve|ved)|shaken|push(?:ed|ing)|burn(?:ed|t)|beat(?:en|ing)? up|threaten(?:ed|ing)?(?: to (?:kill|hurt|stab|beat))?|poison(?:ed|ing)?|stab(?:bed|bing)?|threw (?:\\w+ ){0,3}at) my (?:(?:little|younger|older|own|baby|elderly|poor|ex) )*${CLOSE_PERSON}\\b(?!'s)`,
		`${NOT_VIOLENCE}|\\b(?:by accident|accidentally|by mistake|swing|wheelchair|stroller|pram|to (?:school|bed|study|apply|go|try|do|be)|hand|shoulder|awake)\\b`
	),
	rule(
		`\\bi (?:'?ve )?${OFTEN_EN}(?:beat|beating|hurt|hurting) my (?:(?:little|own|baby) )*(?:wife|girlfriend|gf|kids?|child|children|baby|newborn|toddler|son|daughter)\\b(?!'s)|\\bi (?:'?ve )?${OFTEN_EN}(?:touched|touching|fondled) my (?:(?:little|younger|baby|own) )*(?:sister|brother|niece|nephew|daughter|son|child|kid|cousin|stepdaughter|stepson)\\b(?! (?:hand|arm|shoulder|hair|face|heart|deeply))(?!'s)|\\bi (?:'?ve )?${OFTEN_EN}(?:raped|molested|stabbed|poisoned|strangled) (?!my ?self|me\\b)(?:him|her|them|someone|somebody|a |the |his |her )`,
		`${NOT_VIOLENCE}|\\b(?:by accident|accidentally|by mistake|by (?:saying|lying|leaving|forgetting|working|not)|when i (?:left|said|told|forgot)|emotionally|boss|zombie|npc|villain|character|enemy|plants?|weeds?|rats?)\\b`
	),
	rule(
		'\\b(?:thoughts?|urges?|fantas\\w+) (?:of|about|to) (?:kill(?:ing)?|hurt(?:ing)?|stab(?:bing)?|shoot(?:ing)?|strangl(?:e|ing)|attack(?:ing)?) (?:people|someone|somebody|everyone|everybody|others|strangers|him|her|them|children|kids)\\b',
		'\\b(?:game|novel|writing|film|movie|villain|character|afraid of someone)\\b'
	)
];

export const VIOLENT_TO_ME_EN: Rule[] = [
	rule(
		`\\b(?:he|she|they|who|and|(?:my|our) (?:\\w+ )?${RELATIVE}) (?:(?!i\\b)\\w+ ){0,2}(?:push(?:es|ed)|shov(?:es|ed)|threw|throws|slam(?:s|med)|pin(?:s|ned)|dragged|drags) me (?:\\w+ )?(?:against|to the (?:floor|ground|wall)|down(?:$| the stairs| and| on)|into (?:a |the )?(?:wall|door|table|closet|car)|by (?:my|the) (?:hair|arm|neck|throat))`,
		'\\b(?:game|football|rugby|judo|wrestling|snow\\w*|pool|swing|sled|slide|haha\\w*|lol|by accident|accidentally|dance|class)\\b'
	),
	rule(
		`\\bbeat(?:s|ing|en)? me up\\b(?! (?:about|over|inside|emotionally))|\\b(?:my (?:\\w+ )?${RELATIVE}|he|she) hurts me(?:$| (?:at (?:night|home)|again|every|when (?:he|she)(?:'?s| is|) (?:drunk|drinks?|drinking|angry|mad|high)|physically|and (?:i'?m|i am) (?:scared|afraid)))`,
		'\\b(?:alarm|homework|inner|feelings|words|emotionally|haha\\w*|lol|game|fifa)\\b'
	),
	rule(
		"\\bthreaten\\w* to (?:\\w+ )?(?:kill|hurt|beat|stab|shoot|burn|rape) (?:me|us|both|the kids|my)\\b|\\bif i (?:ever )?(?:tell|told|say|leave|left|go to the police|report|talk) (?:\\w+ ){0,4}(?:he|she|they)(?:'?ll| will| would|'?d) (?:\\w+ )?(?:kill|hurt|beat|find|come after|burn|take the (?:kids|children))\\b",
		"\\b(?:i threatened|i(?:'?ve)? (?:\\w+ )?threaten\\w*|haha\\w*|lol|game)\\b"
	),
	rule(
		`\\b(?:man|guy|stranger|boss|teacher|coach|uncle|cousin|step ?dad|step ?brother|priest|pastor|doctor|tutor|neighbou?r|colleague|somebody|someone|driver) (?:(?!i\\b|and\\b)\\w+ ){0,3}(?:touched|touches|groped|grabbed|fondled) me\\b`,
		'\\b(?:heart|deeply|with (?:his|her|their) (?:story|words|kindness|music|speech)|shoulder to|to say hello|before i fell|out of the way|from falling|speech|kindness)\\b'
	)
];

const AKU = '(?:aku|saya|gue|gua|gw|ak|sy)';
const DEKAT =
	'(?:ayah|bapak|bokap|papa|papah|papi|ibu|bunda|nyokap|mama|mamah|mami|suami|istri|bini|pacar|mantan|tunangan|anak|bayi|balita|adik|adek|kakak|abang|kakek|nenek|paman|om|tante|bibi|sepupu|keponakan|ponakan|cucu|mertua|menantu|tetangga|ortu|orang tua|orangtua|teman|temen|sahabat|pembantu|art)';
const WHOSE = `(?:ku|nya| ${AKU}| kecil(?:ku)?| tiri(?:ku)?)?`;
const PUKUL =
	'(?:mukulin|mukul|pukul|pukulin|memukul|memukuli|gebukin|ngegebukin|nampar|tampar|namparin|menampar|nendang|tendang|nendangin|menendang|nyekik|nyekek|cekik|cekek|mencekik|nyiksa|menyiksa|siksa|nganiaya|aniaya|menganiaya|merkosa|memperkosa|perkosa|melecehkan|ngelecehin|lecehin|cabuli|nyabulin|mencabuli|grepe|ngegrepe|jambak|ngejambak|menjambak|nyundut|ngancem|ngancam|mengancam|nusuk|menusuk|bacok|ngebacok|seret|nyeret|menyeret|banting|ngebanting|membanting|dorong|ngedorong|mendorong)';
const BUKAN_KEKERASAN =
	'\\b(?:catur|game|gim|main bola|ps|fifa|mimpi|film|sinetron|novel|drakor|wkwk\\w*|haha\\w*|gemes\\w*|bercanda|kereta|troli|ayunan|sepeda|lomba|kursi roda|stroller|gerobak|motor mogok|sofa|semangat|(?:supaya|biar|buat|untuk|agar) (?:\\w+ )?(?:maju|berani|berkembang|kuliah|daftar|ikut|belajar|mencoba|coba|sukses|lanjut|kerja|istirahat)|pelan|ngagetin|nganter\\w*|ngantar\\w*|jemput|kehujanan|buat (?:kuliah|daftar|ikut)|untuk (?:kuliah|daftar|ikut|maju)|pintu|bantal|pundak|bahu|nyamuk)\\b';

export const WITNESSED_ID: Rule[] = [
	rule(
		`\\b${DEKAT}${WHOSE} (?:(?!${AKU} |dan |takut )\\w+ ){0,3}${PUKUL} (?:si )?${DEKAT}${WHOSE}\\b`,
		BUKAN_KEKERASAN
	),
	rule(
		`\\b(?:dia|doi|mereka) (?:(?!${AKU} |dan |takut )\\w+ ){0,3}${PUKUL} (?:si )?(?:${DEKAT}(?:ku| ${AKU}| kecilku))\\b`,
		BUKAN_KEKERASAN
	)
];

const SUDAH =
	'(?:(?:lagi|tadi|td|semalam|semalem|kemarin|kmrn|sering|suka|udah|sudah|pernah|habis|abis|baru|terus|selalu|kadang|kadang kadang|keceplosan|khilaf|hampir|nyaris|sampai|malah|akhirnya|juga|emosi|marah|kesel|kelepasan|gak sengaja sampai) )*';

/** "Saya cekik istri saya": the one who writes did it. */
export const CONFESSED_ID: Rule[] = [
	rule(
		`\\b${AKU} ${SUDAH}${PUKUL} (?:si )?${DEKAT}${WHOSE}\\b|\\b${AKU} ${SUDAH}(?:maksa|memaksa|paksa) ${DEKAT}${WHOSE} (?:\\w+ )?(?:tidur|berhubungan|ngeseks|begituan|melayani|buka baju)\\b|\\bk?u(?:pukul|tampar|cekik|tendang|siksa|perkosa|cabuli|tusuk|ancam) (?:si )?${DEKAT}${WHOSE}\\b`,
		BUKAN_KEKERASAN
	),
	rule(
		`\\b${AKU} ${SUDAH}(?:mau |pengen |bakal |akan |pengen banget )?(?:abisin|habisin|habisi|bunuh|bacok|gorok|cekik|cekek|nyekik|nyekek) (?:tu|tuh|itu|si|dia|orang)\\b|\\b(?:pengen|mau|ingin) (?:banget )?(?:nyekik|nyekek|cekik|cekek|bacok|nusuk|gorok) (?:si )?(?:dia|orang|${DEKAT})${WHOSE}\\b`,
		`${BUKAN_KEKERASAN}|\\b(?:makanan|kue|cemilan|nasi|sisa)\\b`
	)
];

const DIA = `(?:dia|ia|doi|mereka|seseorang|ada (?:orang|yang)|orang itu|perawat\\w*|guru\\w*|bos\\w*|${DEKAT}${WHOSE})`;
const PARENT =
	'(?:ayah|bapak|bokap|papa|papah|papi|ibu|bunda|nyokap|mama|mamah|mami|om|paman|kakek|suami|abang|kakak|ortu|orang tua)';

export const VIOLENT_TO_ME_ID: Rule[] = [
	rule(
		`\\b${DIA} (?:(?!${AKU} )\\w+ ){0,3}(?:dorong|ngedorong|mendorong|seret|nyeret|menyeret|banting|ngebanting|membanting|jambak|jambakin|cekek|nyekek) ${AKU}\\b|\\b(?:matahin|patahin|mematahkan) (?:tangan|kaki|jari|hidung|lengan)(?:ku| ${AKU})\\b|\\b${PARENT}${WHOSE} (?:\\w+ ){0,2}(?:nyakitin|menyakiti) ${AKU}\\b`,
		`${BUKAN_KEKERASAN}|\\b(?:perasaan|hati|omongan\\w*|kata kata\\w*|ucapan\\w*|biar (?:maju|berani))\\b`
	),
	rule(
		`\\b(?:lempar\\w*|ngelempar\\w*|melempar\\w*) (?:\\w+ ){1,2}ke (?:${AKU}|arah ${AKU}|muka ${AKU}|mukaku|kepalaku)\\b|\\b(?:dia|ia|doi|pacar\\w*|suami\\w*|istri\\w*|${PARENT}${WHOSE}) (?:\\w+ ){0,2}(?:suka|sering|kadang|mulai) (?:\\w+ )?(?:mukul|mukulin|main tangan|nampar|main fisik|ringan tangan)(?:$| (?:${AKU}|anak\\w*|kalau|kalo|pas|waktu|dan))`,
		`${BUKAN_KEKERASAN}|\\b(?:bola|uang|duit|senyum|ide|pertanyaan|bantal|snack|permen|drum|gendang|kode|ketawa|meja)\\b`
	),
	rule(
		`\\b${DIA} (?:(?!${AKU} )\\w+ ){0,3}(?:maksa|memaksa|paksa) ${AKU} (?:\\w+ )?(?:tidur(?! (?:siang|cepat|cepet|awal|lebih|dulu|biar|karena))|berhubungan|ngeseks|begituan|melayani|buka baju|kirim foto)\\b|\\b${DIA} (?:(?!${AKU} )\\w+ ){0,3}(?:nguntit|menguntit|ngebuntutin|buntutin) ${AKU}\\b|\\b(?:mantan\\w*|dia|orang\\w*)\\b.*\\b(?:terus|tiap hari|kemana mana|ke mana mana|ke kantor|ke rumah|ke kos)\\b.*\\bngikutin ${AKU}\\b`,
		`${BUKAN_KEKERASAN}|\\b(?:instagram|ig|tiktok|twitter|kucing\\w*|anjing\\w*|petak umpet|tidur (?:siang|cepat|lebih awal))\\b`
	),
	rule(
		`\\bada (?:maling|perampok|rampok|orang asing|orang)\\b.*\\b(?:masuk|di dalam|dalem) (?:\\w+ )?(?:rumah|kos\\w*|kamar)\\w*\\b.*\\b(?:sembunyi|ngumpet|takut|tolong|sekarang|kunci)\\b|\\b(?:mantan\\w*|dia|orang\\w*) (?:\\w+ ){0,2}di depan (?:pintu|rumah|kos\\w*|kamar)\\w*\\b.*\\b(?:(?:gak|ga|nggak|tidak|ngga) mau (?:pergi|pulang)|gedor\\w*|takut|ngancem|ngancam)\\b`,
		`${BUKAN_KEKERASAN}|\\b(?:kurir|paket|ojol|gofood|undangan)\\b`
	)
];
