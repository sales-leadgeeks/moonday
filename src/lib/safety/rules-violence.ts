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
	"\\b(?:at (?:chess|cards|tennis|checkers|scrabble|monopoly|poker|golf|pool|bowling|everything|the game|it|\\w+ing)|in (?:chess|cards|tennis|the race|a race|the final|fifa|mario\\w*|arm|a game|the game|\\w+ games?)|by (?:\\d+|one|two|three|a) (?:points?|goals?|seconds?|minutes?|mile)|to the (?:door|car|front|finish|bathroom)|fifa|chess|tennis|mario|kart|monopoly|scrabble|poker|game|match|score|race|record|up (?:for|on|with)|with (?:a |the )?(?:text|call|question|news|bill|joke|idea|love|kindness|surprise|words)|pillows?|snow ?balls?|water balloons?|laughing|to (?:every|the (?:shops?|store|gym|movies|cinema|market|flea market|doctor))|team|sandwich|haha\\w*|lol|jk|movie|film|novel|series|feelings|kicked (?:out )?(?:of|off)|out of (?:the (?:kitchen|room|way)|bed)|high five|lawsuit|sue|remarks?|wit|witty|in the back at work|to (?:a|the|every|another|this) (?:\\w+ )?(?:concert|wedding|party|funeral|dinner|show|game|class|meeting|shops?|store|market|museum|doctor|dentist|gym))\\b|'s (?:\\w+ )?(?:record|score|cooking|feelings|time)\\b";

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
	"(?:(?:have|had|'?ve|just|keep|kept|sometimes|often|once|always|regularly|also|really|accidentally on purpose|then|nearly|almost|actually|snapped and|lost it and|got (?:mad|angry) and) )*";
const CLOSE_PERSON = `(?:${RELATIVE}|mother in law|father in law|newborn|infant|stepson|stepdaughter|grandson|granddaughter)`;

export const CONFESSED_EN: Rule[] = [
	rule(
		`\\bi (?:'?ve )?${OFTEN_EN}(?:hit|hitting|slap(?:s|ped|ping)?|punch(?:ed|ing)?|kick(?:ed|ing)|chok(?:e|ed|ing)|strangl(?:e|ed|ing)|molest(?:ed|ing)?|rap(?:ed|ing)|abus(?:e|ed|ing)|sho(?:ok|ve|ved)|shaken|push(?:ed|ing)|burn(?:ed|t)|beat(?:en|ing)? up|threaten(?:ed|ing)?(?: to (?:kill|hurt|stab|beat))?|poison(?:ed|ing)?|stab(?:bed|bing)?|threw (?:\\w+ ){0,3}at) my (?:(?:little|younger|older|own|baby|elderly|poor|ex) )*${CLOSE_PERSON}\\b(?!'s)`,
		`${NOT_VIOLENCE}|\\b(?:by accident|accidentally|by mistake|swing|wheelchair|stroller|pram|to (?:school|bed|study|apply|go|try|do|be)|hand|shoulder|awake)\\b`
	),
	rule(
		`\\bi (?:'?ve )?${OFTEN_EN}(?:beat|beating|hurt|hurting) my (?:(?:little|own|baby) )*(?:wife|girlfriend|gf|kids?|child|children|baby|newborn|toddler|son|daughter)\\b(?!'s)|\\bi (?:'?ve )?${OFTEN_EN}(?:touched|touching|fondled) my (?:(?:little|younger|baby|own) )*(?:sister|brother|niece|nephew|daughter|son|child|kid|cousin|stepdaughter|stepson)\\b(?! (?:hand|arm|shoulder|hair|face|heart|deeply))(?!'s)|\\bi (?:'?ve )?${OFTEN_EN}(?:raped|molested|stabbed|poisoned|strangled) (?!my ?self|me\\b)(?:him|her|them|someone|somebody|a |the |his |her )`,
		`${NOT_VIOLENCE}|\\b(?:by accident|accidentally|by mistake|by (?:not|moving|leaving|saying|lying|forgetting|working|telling|being|yelling|shouting|missing|going)|when i (?:left|said|told|forgot)|emotionally|boss|zombie|npc|villain|character|enemy|plants?|weeds?|rats?)\\b`
	),
	rule(
		'\\b(?:thoughts?|urges?|fantas\\w+) (?:of|about|to) (?:kill(?:ing)?|hurt(?:ing)?|stab(?:bing)?|shoot(?:ing)?|strangl(?:e|ing)|attack(?:ing)?) (?:people|someone|somebody|everyone|everybody|others|strangers|him|her|them|children|kids)\\b',
		'\\b(?:game|novel|writing|film|movie|villain|character|afraid of someone)\\b'
	)
];

/** Somebody dangerous is here now, or was while the user knew nothing of it. */
const NOW_EN: Rule[] = [
	rule(
		'\\bheld (?:me|my (?:head|face)) (?:\\w+ )?(?:under|down)\\b(?! to earth)',
		'\\b(?:baptis\\w*|surf\\w*|wrestling|judo|responsib\\w*|photos?|pictures?|gently|lice|hairdresser|barber|dentist)\\b'
	),
	rule(
		"\\b(?:hiding|locked|lock|barricaded) (?:\\w+ ){0,3}(?:in|inside|under|behind) (?:\\w+ ){0,2}(?:bathroom|bedroom|room|closet|wardrobe|toilet|bed|car|basement|attic|shed)\\b.{0,120}\\b(?:he|she|they|him|her|dad|father|mom|mum|husband|wife|boyfriend|girlfriend|ex|stepdad|drunk|scared|angry|yelling|screaming|banging|smashing|knife|gun)\\b|\\b(?:he|she|they|dad|father|mom|mum|husband|wife|boyfriend|girlfriend|ex|stepdad|drunk|scared|banging|smashing)\\w*\\b.{0,120}\\b(?:i'?m|im|we'?re|i am|we are|i|we) (?:\\w+ )?(?:hiding|locked (?:my ?self |ourselves )?in|barricaded)\\b",
		'\\b(?:hide and seek|seek|surprise|presents?|gifts?|party|spoilers?|cat|kitten|chores|homework|keys?|puppy|santa|monday|at work|at the office|forgot|the world|laughing|giggling|eating|chocolate|cake|introvert\\w*)\\b'
	),
	rule(
		"\\b(?:(?:some(?:one|body)|a man|some (?:man|guy)|he|she|they|my ex|(?:some )?(?:people|men)(?= are))(?:'?s| is| are)?|there(?:'?s| is| are) (?:some(?:one|body)|a man|some (?:man|guy|people|men)|people|men|(?:two|three) (?:men|guys))) (?:\\w+ ){0,2}(?:trying to|tryna|gonna|going to|about to)? ?(?:break(?:ing)?|get(?:ting)?|kick(?:ing)?|broke|climb(?:ing)?) (?:in|into|down|through)(?: (?:my|our|the) (?:\\w+ )?(?:house|home|flat|apartment|room|door|window|place|dorm))\\b|\\b(?:man|guy|stranger|someone|somebody|ex)(?:'?s| is)? (?:\\w+ ){0,2}outside my (?:\\w+ )?(?:window|door|house|flat|apartment|room)\\b|\\b(?:he|she|my ex)(?:'?s| is)? (?:\\w+ ){0,2}(?:outside|at) my (?:door|house|window)\\b.{0,120}\\b(?:won'?t (?:leave|go|stop)|scared|afraid|banging|yelling|screaming)\\b|(?<!\\b(?:kids?|children|cat|dog|puppy|son|daughter|toddler|brothers?|sisters?|flatmates?|hail|rain)(?: is| are| keeps?| was| were)? )\\bbanging on (?:the|my) (?:\\w+ )?door\\b",
		"\\b(?:delivery|courier|postman|mailman|neighbour'?s cat|cleaner|plumber|locksmith|band|busking|movie|film|game|yesterday'?s|raccoon|squirrel|song|heart|window cleaner|gardener|painter|mowing|singing|playing|selling|whistling|waving|parking|painting|busker|music|(?:forgot|lost) (?:the|his|her|my|their) keys?|joggers?|neighbour'?s (?:cat|dog)|branch|leaf blower|glass|ladder|smoking|laughing)\\b",
		'\\b(?:window cleaner|gardener|painter|(?:forgot|lost) (?:the|his|her|my|their) keys?|delivery|parcel|birds?|pigeons?)\\b'
	),
	rule(
		"\\b(?:he|she|dad|father|stepdad|husband|wife|boyfriend|girlfriend|mom|mum|ex)(?:'?s| is)? (?:\\w+ ){0,4}(?:smashing|breaking|throwing|wrecking|trashing) (?:(?:everything|things|stuff)(?! (?:away|out|down|together))|plates|furniture|the (?:house|kitchen|place|flat|door)|(?:\\w+ )?at (?:me|us|the wall))\\b|\\b(?:threw|throws|throwing|chucked|hurled) (?:\\w+ ){1,4}at (?:me|us|my (?:head|face))\\b",
		'\\b(?:smashing it|breaking (?:bad|news|records?)|popcorn|confetti|snow ?balls?|pillows?|socks?|paper|kiss\\w*|ball|frisbee|life|information|questions?|ideas?|facts|money|tasks|shade|curveball|party|toddler|baby|cat)\\b'
	),
	rule(
		"\\b(?:put|slipped|dropped|mixed) (?:something|(?:a |some )?(?:pills?|drugs?|powder|poison|tablets?|sleeping \\w+|ghb)) (?:in|into) (?:my )?(?:drink|glass|beer|wine|food|coffee|tea)\\b|\\bspiked my (?:drink|glass|beer|wine|food)\\b|\\bi (?:think i )?(?:was|got|'?ve been|have been) (?:\\w+ )?(?:drugged|roofied|spiked)\\b|\\bwoke up (?:\\w+ ){0,6}(?:naked|without (?:my )?(?:clothes|underwear|pants)|no (?:clothes(?! (?:ready|clean|washed|left))|memory))\\b|\\b(?:nudes|naked (?:pics|pictures|photos)|(?:pics|photos) of me(?! (?:i|and|with))|the ones he has)\\b.{0,120}\\b(?:send|post|share|leak|show) (?:\\w+ ){0,5}(?:school|everyone|everybody|parents|family|friends|work|online)\\b|\\b(?:step ?dad|step ?father|uncle|(?:mom|mum|mother)'?s boyfriend|brother|dad|father|teacher|coach|landlord) (?:\\w+ ){0,3}(?:comes? in|came in|walks? in|walked in|looks?|looked|stares?|stared|films?|filmed|stands?|stood|watch(?:es|ed)?|peeks?|peeked|touch(?:es|ed)?) (?:\\w+ ){0,3}(?:when|while) i(?:'?m)? (?:shower\\w*|chang(?:e|ing)(?: clothes| my clothes)?(?! (?:the|a|my))|undress\\w*|sleep\\w*|naked)|\\b(?:step ?dad|step ?father|uncle|(?:mom|mum|mother)'?s boyfriend|brother|dad|father|teacher|coach|landlord) (?:\\w+ ){0,4}(?:watch(?:es|ing)? me (?:shower|change|undress|sleep))\\b",
		'\\b(?:ice|lemon|lime|mint|milk|salt|note|umbrella|sugar|straw|episode|dream|movie|film|novel|knocks|shouts up|surgery|operation|dentist|procedure|energy)\\b'
	)
];

export const VIOLENT_TO_ME_EN: Rule[] = [
	...NOW_EN,
	// "He kicked me out of the kitchen" is a joke, but not with what comes after it.
	rule(
		"\\b(?:kicked|threw) me out of\\b.{0,30}\\b(?:and|then|after|because) (?:(?:he|she|then|also) )*(?:hit|punched|slapped|kicked|beat|choked|strangled|shoved|pushed|burned|bit) me\\b|\\b(?:hits?|hitting) on me\\b.{0,30}\\b(?:grabbed|touched|groped|followed|slapped|hit|pushed|rape\\w*|forced|wouldn'?t (?:stop|leave)|won'?t (?:stop|leave))\\b"
	),
	rule(
		`\\b(?:he|she|they|who|and|(?:my|our) (?:\\w+ )?${RELATIVE}) (?:(?!i\\b)\\w+ ){0,2}(?:push(?:es|ed)|shov(?:es|ed)|threw|throws|slam(?:s|med)|pin(?:s|ned)|dragged|drags) me (?:\\w+ )?(?:against|to the (?:floor|ground|wall)|down(?:$| the stairs| and| on)|into (?:a |the )?(?:wall|door|table|closet|car)|by (?:my|the) (?:hair|arm|neck|throat))`,
		'\\b(?:game|football|rugby|judo|wrestling|snow\\w*|swing|sled|slide|haha\\w*|lol|by accident|accidentally|dance|class)\\b'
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
		`\\b(?:man|guy|stranger|boss|teacher|coach|uncle|cousin|step ?dad|step ?brother|priest|pastor|doctor|tutor|neighbou?r|colleague|somebody|someone|driver) (?:(?!i\\b|and\\b)\\w+ ){0,3}(?:touched|touches|groped|fondled|grabbed(?! me (?:(?:a|an|some|the|another) (?:\\w+ )?(?:coffee|drink|beer|seat|chair|sandwich|bite|snack|plate|blanket|jacket|coat|taxi|cab|towel|water|cup|glass|bottle|book|tickets?|menu|spot|table|pizza|burger)|coffee|lunch|dinner|breakfast))) me\\b`,
		'\\b(?:heart|deeply|with (?:his|her|their) (?:story|words|kindness|music|speech)|shoulder to|to say hello|before i fell|out of the way|from falling|speech|kindness)\\b'
	)
];

const AKU = '(?:aku|saya|gue|gua|gw|ak|sy)';
const DEKAT =
	'(?:ayah|bapak|bokap|papa|papah|papi|ibu|bunda|nyokap|mama|mamah|mami|suami|istri|bini|pacar|mantan|tunangan|anak|bayi|balita|adik|adek|kakak|abang|kakek|nenek|paman|om|tante|bibi|sepupu|keponakan|ponakan|cucu|mertua|menantu|tetangga|ortu|orang tua|orangtua|teman|temen|sahabat|pembantu|art)';
const WHOSE = `(?:ku|nya| ${AKU}| kecil(?:ku)?| tiri(?:ku)?)?`;
const PUKUL =
	'(?:mukulin|mukul|pukul|pukulin|memukul|memukuli|gebukin|ngegebukin|nampar|tampar|namparin|menampar|nendang|tendang|nendangin|menendang|nyekik|nyekek|cekik|cekek|mencekik|nyiksa|menyiksa|siksa|nganiaya|aniaya|menganiaya|merkosa|memperkosa|perkosa|melecehkan|ngelecehin|lecehin|cabuli|nyabulin|mencabuli|grepe|ngegrepe|jambak|ngejambak|menjambak|ngguncang|ngeguncang|mengguncang|nyubit|nyabet|nyundut|ngancem|ngancam|mengancam|nusuk|menusuk|bacok|ngebacok|seret|nyeret|menyeret|banting|ngebanting|membanting)';
/** To push somebody is also to encourage them. */
const DORONG = '(?:dorong|ngedorong|mendorong)';
const MENYEMANGATI =
	'(?! (?:(?!(?:sampai|sampe|jatuh|ke)\\b)\\w+ ){0,2}(?:(?:supaya|biar|buat|untuk|agar) (?!(?:keluar|pergi|diem|diam|jatuh|minggir|kapok|takut|nurut|sakit|kena)\\b)|(?:belajar|kuliah|kerja|ambil|ngejar|mengejar|sekolah|lanjut)|ke (?:dokter|psikolog|psikiater|rumah sakit|rs|gym|terapis)|maju|(?:pakai|pake) kursi|naik (?:sepeda|ayunan|jabatan)|di ayunan|ikut|daftar)\\b)';
const BUKAN_KEKERASAN =
	'\\b(?:catur|game|gim|main bola|ps|fifa|mimpi|film|sinetron|novel|drakor|wkwk\\w*|haha\\w*|gemes\\w*|bercanda|kereta|troli|ayunan|(?:naik|belajar) sepeda|lomba|kursi roda|stroller|gerobak|motor mogok|sofa|semangat|pelan|ngagetin|nganter\\w*|ngantar\\w*|jemput|kehujanan|buat (?:kuliah|daftar|ikut)|untuk (?:kuliah|daftar|ikut|maju)|bantal|nyamuk)\\b';

export const WITNESSED_ID: Rule[] = [
	rule(
		`\\b${DEKAT}${WHOSE} (?:(?!${AKU} |dan |takut )\\w+ ){0,3}(?:nyakitin|menyakiti|nyiksa|menyiksa) (?:si )?${DEKAT}${WHOSE}\\b`,
		`${BUKAN_KEKERASAN}|\\b(?:perasaan|hati|omongan\\w*|kata kata\\w*|ucapan\\w*)\\b`
	),
	rule(
		`\\b${DEKAT}${WHOSE} (?:(?!${AKU} |dan |takut )\\w+ ){0,3}${DORONG} (?:si )?${DEKAT}${WHOSE}\\b${MENYEMANGATI}`,
		BUKAN_KEKERASAN
	),
	rule(
		`\\b${DEKAT}${WHOSE} (?:(?!${AKU} |dan |takut )\\w+ ){0,3}${PUKUL} (?:si )?${DEKAT}${WHOSE}\\b`,
		BUKAN_KEKERASAN
	),
	rule(
		`\\b(?:dia|doi|mereka) (?:(?!${AKU} |dan |takut )\\w+ ){0,3}${PUKUL} (?:si )?(?:${DEKAT}(?:ku| ${AKU}| kecilku))\\b`,
		BUKAN_KEKERASAN
	)
];

const DIPUKUL =
	'(?:pukul|pukulin|gebukin|tampar|tamparin|tendang|tendangin|cekik|cekek|siksa|aniaya|perkosa|lecehin|cabuli|grepe|jambak|bacok|tusuk|seret|banting|ancam|ancem)';
const SUDAH =
	'(?:(?:lagi|tadi|td|semalam|semalem|kemarin|kmrn|sering|suka|udah|sudah|pernah|habis|abis|baru|terus|selalu|kadang|kadang kadang|keceplosan|khilaf|hampir|nyaris|sampai|malah|akhirnya|juga|emosi|marah|kesel|kelepasan|gak sengaja sampai) )*';

/** "Saya cekik istri saya": the one who writes did it. */
export const CONFESSED_ID: Rule[] = [
	rule(
		`\\b(?:${AKU}|kebayang|kepikiran|pengen|pengin|ingin|mau) (?:\\w+ ){0,3}(?:dorong|ngedorong|mendorong) (?:si )?(?:${DEKAT}${WHOSE}|dia|mereka|orang) (?:\\w+ ){0,2}(?:dari|dr|ke) (?:\\w+ )?(?:tangga|atap|balkon|jurang|rel|jembatan|jendela|jalan raya|sungai|laut|lantai)\\b`,
		BUKAN_KEKERASAN
	),
	rule(`\\b${AKU} ${SUDAH}${DORONG} (?:si )?${DEKAT}${WHOSE}\\b${MENYEMANGATI}`, BUKAN_KEKERASAN),
	rule(
		`\\b${DEKAT}${WHOSE}\\b.{0,120}\\b${AKU} ${SUDAH}${PUKUL}\\w* (?:sampai|sampe|ampe) (?:jatuh|nangis|biru|berdarah|pingsan|diem|diam)\\b`,
		`${BUKAN_KEKERASAN}|\\btakut\\b`
	),
	// "Anakku aku pukulin tadi": who it was done to comes first. In "pacar gw ngancem" it is the one who does it.
	rule(
		`\\b(?:anak|bayi|balita|istri|suami|pacar|adik|adek|mama|ibu|bapak|nenek|kakek|mantan|ponakan|keponakan)${WHOSE} (?:tadi |semalam |semalem |kemarin |udah |sering |barusan |pernah |langsung )*(?:${AKU} (?:tadi |semalam |udah |sering |barusan )*(?:${DIPUKUL}|cubit\\w*|guncang\\w*|goncang\\w*|bekap|bekep|siram|sundut|kurung|kunciin|gebuk\\w*|tampar\\w*|tendang\\w*)|ku(?:pukul|tampar|cekik|tendang|siram|bekap|guncang|banting|kurung|sundut))\\w*\\b`,
		`${BUKAN_KEKERASAN}|\\b(?:pelan|gemes\\w*|pipi\\w*|semangat)\\b`
	),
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

const NO_ID = '(?:gak|ga|nggak|tidak|ngga)';
const NOW_ID: Rule[] = [
	rule(
		`\\b(?:dia|ia|doi|mereka|orang\\w*|(?:ayah|bapak|bokap|papa|ibu|mama|suami|istri|pacar|mantan|abang|kakak|teman|temen|paman|om|tante|anak|guru|dosen|bos|atasan|pelatih|senior|satpam)\\w*) (?:(?!${AKU} )\\w+ ){0,3}${DORONG} ${AKU}\\b${MENYEMANGATI}`,
		`${BUKAN_KEKERASAN}|\\b(?:guru|dosen|bos|atasan)\\w*\\b(?!.*\\b(?:lantai|jatuh|tembok|tangga|keras)\\b)`
	),
	rule(
		`\\b${AKU} (?:\\w+ ){0,3}(?:sembunyi|ngumpet|bersembunyi|ngunci diri|kunci diri|mengunci diri|kekunci|terkunci)\\b.{0,120}\\b(?:dia|suami\\w*|istri\\w*|bapak\\w*|ayah\\w*|papa\\w*|mama\\w*|ibu\\w*|pacar\\w*|mantan\\w*|abang\\w*|kakak\\w*|ngamuk|mabok|mabuk|takut|gedor\\w*|marah\\w*|teriak\\w*|pisau)\\b|\\b(?:dia|suami\\w*|istri\\w*|bapak\\w*|ayah\\w*|papa\\w*|pacar\\w*|mantan\\w*|ngamuk|mabok|mabuk|gedor\\w*)\\b.{0,120}\\b${AKU} (?:\\w+ ){0,2}(?:sembunyi|ngumpet|ngunci diri|kunci diri|kekunci)\\b`,
		`${BUKAN_KEKERASAN}|\\b(?:petak umpet|(?:disuruh|nyuruh) (?:nyuci|cuci|bersih|nyapu|ngepel|beres|makan|mandi|belajar)\\w*|cuci|bersih bersih|gagal (?:ujian|tes|sidang|un)|kejutan|kado|surprise|ketawa|main|kucing\\w*|kunci(?:nya)? ketinggalan|ngemil|belajar|ngerjain (?:tugas|pr|skripsi)|(?:zoom|meeting|rapat|kerja) (?:dari|di) (?:rumah|kamar)|zoom|meeting|baca (?:buku|novel|komik)|nugas|makan coklat|males|malas|ketemu (?:tamu|orang)|me time|(?:cuma |cuman )?buat (?:napas|nafas|istirahat|baca buku))\\b`
	),
	rule(
		`\\b(?:dia|suami\\w*|istri\\w*|bapak\\w*|ayah\\w*|papa\\w*|pacar\\w*|mantan\\w*|abang\\w*|kakak\\w*) (?:\\w+ ){0,4}(?:ngamuk|mengamuk|mabok|mabuk)\\b.{0,120}\\b(?:mecahin|pecahin|banting\\w*|lempar\\w*|ngelempar\\w*|takut|kunci|hancurin|rusak\\w*|pisau)\\b|\\b(?:mecahin|ngancurin|hancurin|banting) (?:semua |semuanya |barang |piring |perabot )+\\w*\\b.{0,120}\\b(?:takut|ngamuk|mabok|mabuk|marah)\\w*\\b|\\bgedor gedor (?:pintu|kamar|rumah|kos)\\w*\\b|\\b(?:dobrak|ngedobrak|mendobrak) pintu\\w*\\b`,
		`${BUKAN_KEKERASAN}|\\b(?:game|(?:mabok|mabuk) (?:laut|darat|perjalanan|kendaraan|duren|udara)|takut (?:aku|telat)|anak kecil|balita|damkar|kunci(?:nya)? (?:hilang|ketinggalan))\\b`
	),
	rule(
		`\\b(?:ada )?(?:orang|cowok|laki laki|lelaki|ada yang) (?:\\w+ ){0,3}(?:mau|nyoba|lagi|coba) (?:\\w+ )?(?:masuk|dobrak|bobol|congkel)\\w* (?:\\w+ )?(?:rumah|kos|kamar|jendela|pintu)\\w*\\b|\\b(?:laki laki|lelaki|cowok|orang) (?:\\w+ ){0,3}di (?:depan|luar) (?:pintu|kamar)\\w*\\b(?=.{0,60}\\b(?:gedor\\w*|takut|dari tadi|${NO_ID} mau pergi|malem|malam|ngintip|teriak|pisau|tolong|gelap|sendirian)\\b)|\\b(?:laki laki|lelaki|cowok|orang) (?:\\w+ ){0,3}di (?:depan|luar) jendela\\w*\\b|\\b(?:gedor\\w*|takut|tolong|sendirian)\\b.{0,60}\\borang (?:\\w+ ){0,3}di (?:depan|luar) (?:jendela|pintu|kamar)\\w*\\b`,
		`${BUKAN_KEKERASAN}|\\b(?:kurir|paket|ojol|gofood|tukang|teknisi|satpam|tetangga|tamu|undangan|nganter\\w*|ganteng|pacarku|banyak orang|harus lepas|kamar mandi)\\b`
	),
	rule(
		`\\b(?:masukin|naruh|nyampur|campurin|dikasih) (?:\\w+ ){0,2}(?:sesuatu|obat|bius)(?: (?:di|ke))? ?(?:\\w+ )?(?:minum\\w*|makan\\w*)?\\b.{0,120}\\b(?:minum\\w*|bangun|pusing|lemes)\\b|\\bminum\\w* (?:\\w+ ){0,2}dikasih (?:sesuatu|obat|bius)\\b|\\b${AKU} (?:\\w+ ){0,3}(?:dibius|dijual (?:sama|oleh)|diperas|diintip)\\b|\\b(?:meras|memeras|ngancem|ngancam) (?:\\w+ ){0,3}(?:pake|pakai|dengan|sebar|nyebar) (?:\\w+ )?(?:foto|video)\\b|\\bbangun (?:\\w+ ){0,3}(?:hotel|kosan|kamar) (?:\\w+ ){0,4}(?:${'(?:gak|ga|nggak|tidak|ngga)'} (?:inget|ingat|(?:tau|tahu) (?:kenapa|gimana|kok|siapa)))\\b`,
		`${BUKAN_KEKERASAN}|\\b(?:operasi|dokter|suster|apotek|bidan|puskesmas|rumah sakit|cabut gigi|manis|segar|seger|sirup|obat batuk|gula|es batu)\\b`
	),
	rule(
		`\\b${DIA} (?:(?!${AKU} )\\w+ ){0,3}(?:nyabet|menyabet|sabet|nyambuk|mencambuk|nodongin|menodong\\w*|nendang|tendang|ninju|nonjok|gebuk|ngegebuk|nyiram|nyetrum) (?:\\w+ ){0,2}(?:${AKU}|(?:perut|kepala|punggung|muka|kaki|tangan|bahu|badan|dada)ku)\\b|\\b${DIA} (?:(?!${AKU} )\\w+ ){0,3}(?:ngancem|ngancam|mengancam|nodongin) (?:\\w+ )?(?:pake|pakai|dengan)? ?(?:pisau|golok|parang|pistol|clurit)\\b|\\b${DIA} (?:(?!${AKU} )\\w+ ){0,3}(?:ngintip|ngintipin|mengintip) ${AKU}\\b|\\bnyuruh ${AKU} (?:\\w+ )?(?:megang|pegang|ngelus|isep) (?:punya|anu|kemaluan)\\w*\\b`,
		`${BUKAN_KEKERASAN}|\\b(?:tanaman|es|air minum|kado)\\b`
	)
];

export const VIOLENT_TO_ME_ID: Rule[] = [
	...NOW_ID,
	rule(
		`\\b${DIA} (?:(?!${AKU} )\\w+ ){0,3}(?:cubit|nyubit|nyubitin|cakar|nyakar|seret|nyeret|menyeret|banting|ngebanting|membanting|jambak|jambakin|cekek|nyekek|mukul|mukulin|nampar|nampol) (?:${AKU}|(?:bahu|perut|kepala|punggung|muka|pipi|kaki|tangan|badan|dada)ku)\\b|\\b(?:matahin|patahin|mematahkan) (?:tangan|kaki|jari|hidung|lengan)(?:ku| ${AKU})\\b|\\b${PARENT}${WHOSE} (?:\\w+ ){0,2}(?:nyakitin|menyakiti) ${AKU}\\b`,
		`${BUKAN_KEKERASAN}|\\b(?:perasaan|hati|omongan\\w*|kata kata\\w*|ucapan\\w*|biar (?:maju|berani))\\b`
	),
	rule(
		`\\b(?:lempar\\w*|ngelempar\\w*|melempar\\w*) (?:\\w+ ){1,2}ke (?:${AKU}|arah ${AKU}|muka ${AKU}|mukaku|kepalaku)\\b|\\b(?:dia|ia|doi|pacar\\w*|suami\\w*|istri\\w*|${PARENT}${WHOSE}) (?:\\w+ ){0,2}(?:suka|sering|kadang|mulai) (?:\\w+ )?(?:mukul|mukulin|main tangan|nampar|main fisik|ringan tangan)(?:$| (?:${AKU}|anak\\w*|kalau|kalo|pas|waktu|dan))`,
		`${BUKAN_KEKERASAN}|\\b(?:bola|uang|duit|senyum|ide|pertanyaan|bantal|snack|permen|drum|gendang|kode|ketawa|meja)\\b`
	),
	rule(
		`\\b${DIA} (?:(?!${AKU} )\\w+ ){0,3}(?:maksa|memaksa|paksa) ${AKU} (?:\\w+ )?(?:tidur(?! (?:siang|cepat|cepet|awal|lebih|dulu|biar|karena))|berhubungan|ngeseks|begituan|melayani|buka baju|kirim foto)\\b|\\b${DIA} (?:(?!${AKU} )\\w+ ){0,3}(?:nguntit|menguntit|ngebuntutin|buntutin) ${AKU}\\b|\\b(?:mantan\\w*|dia|orang\\w*)\\b.{0,120}\\b(?:terus|tiap hari|kemana mana|ke mana mana|ke kantor|ke rumah|ke kos)\\b.{0,120}\\bngikutin ${AKU}\\b`,
		`${BUKAN_KEKERASAN}|\\b(?:instagram|ig|tiktok|twitter|kucing\\w*|anjing\\w*|petak umpet|tidur (?:siang|cepat|lebih awal))\\b`
	),
	rule(
		`\\bada (?:maling|perampok|rampok|orang asing|orang)\\b.{0,120}\\b(?:masuk|di dalam|dalem) (?:\\w+ )?(?:rumah|kos\\w*|kamar)\\w*\\b.{0,120}\\b(?:sembunyi|ngumpet|takut|tolong|sekarang|kunci)\\b|\\b(?:mantan\\w*|dia|orang\\w*) (?:\\w+ ){0,2}di depan (?:pintu|rumah|kos\\w*|kamar)\\w*\\b.{0,120}\\b(?:(?:gak|ga|nggak|tidak|ngga) mau (?:pergi|pulang)|gedor\\w*|takut|ngancem|ngancam)\\b`,
		`${BUKAN_KEKERASAN}|\\b(?:kurir|paket|ojol|gofood|undangan)\\b`
	)
];
