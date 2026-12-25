/**
 * Something is wrong with somebody's body and cannot wait. People write this in a hurry and in few words: "chest pain",
 * "he passed out", "butuh ambulans". So one sign is enough, and what excuses it are the everyday uses of the same words.
 */
import { across, rule, type Rule } from './rule';

const GONE_BY =
	'\\b(?:last (?:year|month|summer|winter)|years? ago|months? ago|when i was|used to|as a kid|first aid|training|course|exam|film|movie|novel|episode|series|character|in the game|almost|nearly)\\b';
const RELATIVE =
	'(?:baby|toddler|newborn|little one|son|daughter|child|kid|mum|mom|mother|dad|father|husband|wife|partner|friend|grandma|grandpa|granny|grandmother|grandfather|grandson|granddaughter|brother|sister|roommate|flatmate|neighbou?r|colleague|boyfriend|girlfriend|gf|bf|uncle|aunt|cousin|nephew|niece)';
const THEY = `(?:${RELATIVE}|he|she|they|someone|somebody|(?:a|the|this|that|some) (?:man|woman|guy|girl|boy|stranger|person))`;
/** It is happening. Then nothing that is told besides makes it a story. */
const RIGHT_NOW =
	"(?:'?s|'?m| is| am| are) having (?:a|an|another|some)?|right now|help|please|what (?:do|should) (?:i|we) do|won'?t (?:wake|breathe|move)|(?:isn'?t|not) (?:breathing|moving|responding|waking)|on the floor|(?:is|be|are) dying|drooping|not here yet|home alone";
/**
 * An illness by its name is mostly talked about later: a father who died of it, a mother who can walk again. That can stand
 * anywhere in the sentence, unless it is happening. What a body does ("he isn't breathing") is not excused by it.
 */
const TOLD_LATER = `^(?!.*(?:${RIGHT_NOW})\\b).*\\b(?:died|dies|dead|passed away|passing|death|funeral|grave|grief|griev\\w*|buried|lost (?:him|her|my|our)|anniversary|(?:last|in (?:the )?|past) (?:year|month|week|spring|summer|autumn|fall|winter|january|february|march|april|may|june|july|august|september|october|november|december)|(?:in|since|from|of) (?:19|20)\\d\\d|\\w+ (?:years?|months?|weeks?) ago|since (?:the |his |her |my |mum'?s |mom'?s |dad'?s )?(?:\\w+ ){0,2}(?:had|stroke|heart attack|seizure|diagnosis)|when i was|when (?:he|she) was|as a child|was peaceful|survived|survivor|recover\\w*|rehab|walking again|getting better|(?:home|fine|okay|ok|better|well) now|after (?:the|his|her|my|a) (?:stroke|heart attack|seizure)|(?:afraid|scared|worried|fear) (?:of|about) (?:having|getting|a|another)|risk of|chance of|prevent\\w*|yesterday'?s? news|documentary|patient|ward|shift)\\b`;
const FEELINGS =
	'\\b(?:laugh\\w*|haha\\w*|lol|lmao|cute|funny|without (?:you|him|her)|miss(?:ing)? (?:you|him|her)|heart ?br\\w+|broke up|break ?up|when i think)\\b';

export const MEDICAL_EN: Rule[] = [
	// Breathing
	rule(
		`\\b${THEY}(?:'?s)? (?:\\w+ ){0,3}(?:isn'?t|is not|not|stopped|has stopped|barely|can'?t|cannot|struggling to) (?:breath\\w*|respond\\w*|moving)\\b|\\b${THEY}(?:'?s)? (?:\\w+ ){0,3}(?:is |has |just )?(?:collapsed|unconscious|unresponsive|seizing|convulsing)\\b|\\b(?:is|are|lying|lies|found (?:him|her|them)) (?:\\w+ )?(?:unconscious|unresponsive)\\b`,
		`${GONE_BY}|\\b(?:emails?|texts?|messages?|calls?|laughing|jealous\\w*|to my|cat video|whatsapp|bias\\w*|the unconscious|freud|was (?:very |so )?peaceful|peacefully|last (?:sunday|monday|tuesday|wednesday|thursday|friday|saturday))\\b`
	),
	rule(
		"\\bi (?:really |still |just |suddenly |almost |literally )*(?:can'?t|cannot|can not|can barely|can hardly|barely can) (?:\\w+ )?breathe?\\b|\\b(?:struggling|fighting) (?:to breathe?|for (?:breath|air))\\b|\\bgasping for (?:air|breath)\\b|\\basthma attack\\b|\\binhaler (?:\\w+ ){0,2}(?:empty|working|gone|finished|run out|ran out|helping|nowhere)\\b",
		`${GONE_BY}|${FEELINGS}|\\b(?:dress|jeans|corset|bra|suit|nose|a cold|mask|perfume|smell|so excited|smog|work ?load|deadlines?|under (?:all )?(?:this|the)|this (?:town|city|family|job|house|relationship)|flight of stairs|out of shape)\\b`
	),
	// Heart and stroke
	rule(
		'\\b(?:having|has|had|got) (?:a |an )?(?:stroke|heart attack|seizure|fit)(?: right now| now)?$|\\b(?:having|is having) (?:a |an )?(?:stroke|heart attack|seizure|allergic reaction)\\b|\\b(?:face|mouth) (?:\\w+ ){0,2}(?:drooping|droops|dropped on one side)\\b|\\b(?:throat|tongue|lips?) (?:\\w+ ){0,2}(?:swelling|swollen|closing)\\b|\\banaphyla\\w+\\b',
		`${GONE_BY}|\\b(?:gave me|give me|gonna have a|going to have a|you'?ll|when i (?:saw|see|heard)|race car|fashion|bee sting last)\\b`,
		TOLD_LATER
	),
	rule(
		'\\bchest pains?\\b|\\b(?:my|his|her) chest (?:\\w+ ){0,2}(?:hurts?|hurting|is killing|aches|aching)\\b|\\bpains? in (?:my|his|her) (?:chest|left arm|jaw)\\b|\\bchest (?:is |feels )?(?:\\w+ )?(?:tight|heavy|crush\\w*)\\b.{0,120}\\b(?:arm|jaw|sweat\\w*|breath\\w*|numb|dizzy)\\b',
		`${GONE_BY}|${FEELINGS}|\\b(?:work ?out|working out|gym|bench|push ?ups|swimming|sunburn\\w*|tattoo|(?:from|after|since) (?:\\w+ )?(?:cough\\w*|laugh\\w*)|vaccin\\w*|jab|ruled out|doctor said|laugh\\w*|doctor said (?:it'?s|it is|i'?m) (?:fine|nothing|okay))\\b`
	),
	rule(
		"\\b(?:can'?t|cannot|can not|unable to) (?:move|feel) (?:my|his|her) (?:\\w+ )?(?:side|arms?|legs?|face|hands?|body)\\b|\\bworst headache of (?:my|his|her) life\\b|\\b(?:slurr\\w+ (?:my |his |her )?(?:speech|words)|speech is slurr\\w+)\\b",
		`${GONE_BY}|${FEELINGS}|\\b(?:gym|work ?out|leg day|squats|marathon|run|running|hike|asleep on|sat on|so cold|freezing|snow|drunk last)\\b`
	),
	// Not awake, not getting air
	rule(
		`\\b${THEY}(?:'?s| is| has| just| keeps?)? (?:\\w+ )?(?:passed out|fainted|fainting|passing out|blacked out|collapsed)\\b|\\bi (?:just |keep |nearly )?(?:fainted|passed out|blacked out|fainting|passing out)\\b`,
		`${GONE_BY}|\\b(?:from (?:laugh\\w*|happiness|excitement)|(?:on|in) (?:the|his|her|my) (?:sofa|couch|bed)|when (?:he|she|they|i) (?:saw|heard)|asleep|(?:in front of|watching) the tv|drunk at|at the concert|after the (?:exam|marathon)|at the sight of|once)\\b`
	),
	rule(
		`\\b${THEY}(?:'?s| is)? (?:\\w+ )?(?:won'?t|isn'?t|not|doesn'?t|can'?t|cannot) (?:be )?(?:wake|waking|woken) up\\b|\\b(?:can'?t|cannot|unable to) wake (?:him|her|them|my \\w+)(?: up)?\\b`,
		`${GONE_BY}|\\b(?:for (?:school|work|class|breakfast)|alarm|on time|early|before (?:noon|ten|\\d+)|in the mornings?|every morning|lazy|teenagers?)\\b`
	),
	rule(
		`\\b(?:${THEY}|i|baby|it)(?:'?s|'?m| is| am| are)? (?:\\w+ )?choking\\b(?! (?:up|back|on (?:my|his|her) (?:words|tears|laughter)|me|him|her|them|my|his|the|a))|\\b(?:${THEY}|lips?|face|fingers?|nails?)(?:'?s|'?re| is| are| has| have)? (?:\\w+ )?(?:turning|turned|going|gone|went) blue\\b|\\blips (?:\\w+ )?(?:are )?blue\\b`,
		`${GONE_BY}|${FEELINGS}|\\b(?:lipstick|make ?up|paint\\w*|dy(?:e|ed|eing)|hair|screen|swim\\w*|pool|snow|smurf|on stage|under pressure|in the final|(?:from|after|because of) (?:\\w+ ){0,3}(?:popsicle|ice cream|candy|lolly|blueberr\\w*))\\b`,
		'\\b(?:workload|deadlines?|exams?|paperwork)\\b'
	),
	// Blood
	rule(
		"\\b(?:vomit\\w*|throw\\w* up|threw up|cough\\w*(?: up)?|spit\\w*(?: up| out)?|pee\\w*|poo\\w*|puk\\w+) (?:up )?(?:\\w+ ){0,2}blood\\b|\\b(?:won'?t|can'?t|doesn'?t|not) stop(?:ping)? (?:the )?bleeding\\b|\\bbleeding (?:\\w+ )?(?:heavily|badly|out|everywhere|a lot|so much)\\b",
		`${GONE_BY}|\\b(?:game|zombie|period|paper cut|shaving|how long)\\b`
	),
	across(
		"\\b(?:bleeding|blood)\\b.{0,120}\\b(?:won'?t stop|can'?t stop|doesn'?t stop|not stopping|everywhere|soaked|a lot of blood|pregnan\\w*)\\b|\\bwater broke\\b|\\b(?:took|taken|injected) (?:way |far )?too (?:much|many) (?:of )?(?:my |his |her )?(?:insulin|edibles|medicine|medication|meds|pills|tablets)\\b.{0,120}\\b(?:accident|mistake|heart|dizzy|can'?t|feel)\\b|\\bheart (?:is |feels like it'?s )?(?:racing|stopping)\\b.{0,120}\\b(?:passing out|faint\\w*|black out|can'?t breathe)\\b|\\b(?:drank|drunk|drinking)\\b.{0,120}\\b(?:won'?t|can'?t|doesn'?t|not) (?:\\w+ )?wak\\w*\\b",
		`${GONE_BY}|\\b(?:nose ?bleed yesterday|paper cut|period cramps|donat\\w+|blood test|steak|crush|in love)\\b`
	),
	// Swallowed, bitten, burnt, crashed
	rule(
		`\\b${THEY}(?:'?s| has| just| have)? (?:\\w+ )?(?:swallow\\w*|ate|eaten|drank|drunk|drinking|got into) (?:\\w+ ){0,3}(?:batter(?:y|ies)|magnets?|coins?|bleach|detergent|(?:laundry|dishwasher|washing) (?:pods?|tablets?)|(?:dish|liquid) soap|cleaner|cleaning \\w+|antifreeze|poison\\w*|nails?|needles?|glass shards?|pins?|berries|lighter fluid|petrol|medicine|pills)\\b|\\b${THEY}(?:'?s| has| just| is)? (?:\\w+ )?(?:overdosed|overdosing|od'?d)\\b`,
		`${GONE_BY}|\\b(?:his|her|my|the) (?:daily|morning|usual|prescribed) (?:medicine|pills)|wine|glass of|died|cake|muffins?|jam|salad|yogh?urt|mario\\b`
	),
	rule(
		'\\b(?:bit|bitten|stung) by a (?:\\w+ )?(?:snake|spider|scorpion|jellyfish)\\b|\\bsnake bit (?:me|him|her|my)\\b|\\b(?:fever|temperature)\\b.{0,120}\\b(?:4[12]|10[4-7]|limp|floppy|unresponsive|not responding|stiff neck)\\b|\\bpulled (?:him|her|them|my \\w+) (?:\\w+ )?(?:out of|from) the (?:pool|water|lake|river|sea|bath)\\b|\\belectrocuted\\b',
		`${GONE_BY}|\\b(?:game|movie|oven|weather|outside is|degrees outside)\\b`
	),
	across(
		"\\b(?:(?:car|bike|motorbike|motorcycle|bus) (?:accident|crash)|(?:hit|run over) by a (?:car|truck|bus|motorbike)|(?:(?:${THEY}|i|we) |^(?:just )?)fell (?:\\w+ ){0,3}(?:down the stairs|off the (?:roof|ladder|balcony)|from the \\w+))\\b.{0,120}\\b(?:trapped|stuck|bleeding|blood|unconscious|not moving|isn'?t moving|can'?t move|won'?t move|not breathing)\\b",
		`${GONE_BY}|\\b(?:traffic|game|movie|stuck in)\\b`
	),
	// What a stroke looks like, too much of a medicine, a current through the body
	rule(
		"\\b(?:half|one side|the (?:left|right) side) of (?:my|his|her) (?:face|body|mouth)\\b.{0,120}\\b(?:numb|droop\\w*|hanging|can'?t|won'?t|weak)\\b|\\b(?:face|mouth) (?:\\w+ ){0,3}(?:droop\\w*|hanging|numb)\\b.{0,120}\\b(?:side|talk|speak|speech|arm)\\b|\\bsuddenly (?:\\w+ ){0,2}(?:can'?t|cannot|couldn'?t) (?:talk|speak)\\b|\\b(?:can'?t|cannot|couldn'?t) (?:talk|speak) (?:suddenly|all of a sudden)\\b",
		`${GONE_BY}|\\b(?:because i was so|so (?:happy|moved|excited|proud)|dentist|dental|filling|novocaine|nervous|shy|crush|stage)\\b`,
		TOLD_LATER
	),
	rule(
		'\\b(?:accidentally|by accident|by mistake|just|think i) (?:\\w+ ){0,2}(?:took|taken|injected|gave (?:him|her)) (?:\\w+ ){0,2}(?:double|twice|two doses|the wrong (?:pills?|dose|medicine|meds?|tablets?)|too (?:much|many)(?= *$| (?:of )?(?:my |his |her |the )?(?:\\w+ )?(?:pills?|meds?|medicine|medication|tablets?|insulin|drops|painkillers|paracetamol|ibuprofen|tylenol|edibles?)))\\b|\\btook (?:double|twice) (?:the dose|my|as (?:much|many))\\b|\\b(?:sugar|glucose)\\w* (?:is |at |level )*(?:[3-9]\\d\\d|2[5-9]|3\\d)\\b|\\belectric shock\\b.{0,120}\\b(?:heart|numb|dizzy|chest|racing|burn\\w*)\\b',
		`${GONE_BY}|\\b(?:vitamins?|sweets|cookies|photos?|bus|train|exit|turn)\\b`
	),
	// Asking for it by name
	rule(
		'\\b(?:call|need|needs|get|send|calling|called) (?:\\w+ ){0,3}ambulance\\b|\\bambulance (?:now|please|right now)\\b|\\b(?:should|do) (?:i|we) (?:call|go to) (?:an ambulance|911|999|112|000|the (?:er|emergency room))\\b',
		`${GONE_BY}|\\b(?:toy|driver|lego|siren|yesterday|last (?:night|week)|passed by|for work|i work|costs?|bill)\\b`,
		TOLD_LATER
	),
	rule(
		"\\b(?:my |our |the )?(?:house|home|flat|apartment|building|kitchen|room|dorm) (?:is|'?s) (?:\\w+ )?(?:on fire|burning)\\b|\\bcar (?:is|'?s) (?:\\w+ )?(?:on fire|burning(?! (?:\\w+ ){0,3}(?:oil|fuel|gas|petrol)))\\b|\\b(?:there'?s|there is) a fire in (?:my|our|the) (?:\\w+ )?(?:house|home|flat|apartment|building|kitchen|room|dorm)\\b",
		`${GONE_BY}|\\b(?:mix ?tape|(?:race|game|show) ever|this season|tonight (?:the|we|he|she|with|best)|party|burning hot|metaphor\\w*|dream\\w*|game|song|fire ?place|candle\\w*|minecraft)\\b`
	)
];

const AKU = '(?:aku|saya|gue|gua|gw|ak|sy)';
const NO = '(?:gak|ga|gk|g|nggak|ngga|nggk|enggak|engga|tidak|tak|ndak|kagak|ora|teu)';
const NAPAS = '(?:ber)?na[pf]as(?:nya|ku)?';
const LAMA =
	'\\b(?:tahun lalu|bulan lalu|waktu kecil|dulu|film|sinetron|drakor|novel|latihan|pelatihan|materi|ujian|seminar|asuransi|artikel|berita|hampir|nyaris|kayak mau|serasa)\\b';
/** It is happening. */
const SEDANG = `barusan|sekarang(?! (?:udah|sudah|sehat|baik))|tolong|gimana|kayaknya|kayanya|sepertinya|(?<!meninggal )mendadak|tiba tiba|ambulans|di lantai|sendirian|tadi (?:pagi|malam|malem)|takut (?:dia|kehilangan|papa|mama|bapak|ibu)|${NO} (?:sadar|bangun|napas|nafas)|belum (?:sadar|bangun|datang)`;
const CERITA = `^(?!.*\\b(?:${SEDANG})\\b).*\\b(?:meninggal\\w*|wafat|almarhum\\w*|alm|(?:ga|gak|nggak|tidak) ketolong|kuburan|makam|haul\\w*|kangen|(?:tahun|bulan|minggu) (?:yang )?(?:lalu|kemarin|98|99)|tahun \\d+|bulan (?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)|(?:sejak|semenjak) (?:itu|stroke|serangan|kena|tahun|bulan|kejadian)|waktu (?:aku|saya|gue|gw|itu)|pas (?:aku|saya|gue|gw) (?:umur|kecil|sd|smp|sma)|sekarang (?:udah|sudah|sehat|baik)|(?:udah|sudah) (?:sehat|sembuh|pulih|di rumah|lebih baik|membaik|sadar)|sembuh|pulih|terapi|fisioterapi|takut (?:kena|punya|terkena)|(?:punya |ada )?riwayat (?:serangan|stroke|penyakit)|(?:serangan jantung|stroke) pertama(?:nya)? umur|risiko|resiko|mencegah|cegah|penyintas|jaga makan|pasien|dinas)\\b`;
const PERASAAN =
	'\\b(?:ketawa\\w*|ngakak\\w*|lucu|wkwk\\w*|haha\\w*|gemes\\w*|kangen|rindu|patah hati|putus cinta|inget|ingat|mikirin|tanpa (?:kamu|dia)|konser|sakit hati|ninggalin|ditinggalin|diputusin)\\b';
const DIA =
	'(?:dia|ia|beliau|seseorang|(?:ada )?orang|(?:ayah|bapak|bokap|papa|ibu|bunda|nyokap|mama|kakek|nenek|opa|oma|eyang|suami|istri|pacar|anak|bayi|balita|adik|adek|kakak|abang|teman|temen|sahabat|tetangga|sepupu|ponakan|keponakan|cucu|om|tante|paman|bibi|mertua)(?:ku|nya| aku| saya| gue| gw)?)';

export const MEDICAL_ID: Rule[] = [
	across(
		`\\bses[ae]k na[pf]as\\w*\\b.{0,120}\\b(?:bengkak|biru|udang|kacang|alergi|seafood|disengat|tawon|obat baru)\\w*\\b|\\b(?:bengkak|udang|kacang|alergi|disengat|tawon)\\w*\\b.{0,120}\\bses[ae]k na[pf]as\\w*\\b`,
		LAMA
	),
	// By name
	rule(
		`\\b(?:serangan jantung|(?:kena |kayaknya |sepertinya )?stroke)\\b`,
		`${LAMA}|${PERASAAN}|\\bpernah (?:kena |punya )?(?:stroke|serangan)|\\b(?:kaget|jantungan|liat harga|lihat harga|sampe|sampai|konten|senam|support group|swim\\w*|coach|butterfly|back ?stroke|breast ?stroke|brush\\w*|genius|luck|midnight|keyboard|exam)\\b`,
		`${CERITA}|${TOLD_LATER}`
	),
	// What a stroke looks like
	rule(
		`\\b(?:mendadak|tiba tiba|barusan|tadi|sekarang|jadi) (?:\\w+ ){0,3}(?:pelo|cadel|lumpuh|mati rasa|mencong)\\b|\\b(?:mendadak|tiba tiba) (?:\\w+ ){0,3}${NO} bisa (?:ngomong|bicara|jalan|gerak|bergerak|digerak\\w*)\\b|\\b(?:ayah|bapak|bokap|papa|ibu|bunda|mama|nyokap|suami|istri|kakek|nenek|mbah|opa|oma|om|tante|adik|kakak|temen|teman|dia|beliau)(?:ku|nya)? (?:barusan|tadi|sekarang)(?: (?:pagi|siang|malam|malem))? (?:\\w+ )?${NO} bisa (?:ngomong|bicara|jalan|gerak|bergerak)\\b|\\b(?:pelo|cadel) (?:mendadak|tiba tiba)\\b|\\b(?:ngomong|bicara)\\w* (?:\\w+ ){0,3}(?:pelo|cadel|ngaco|${NO} jelas)\\b.{0,120}\\b(?:tangan|muka|wajah|kaki|lemes|lemas|turun)\\w*\\b|\\b(?:tangan|kaki|muka|wajah)\\w* (?:\\w+ ){0,2}(?:lemes|lemas|mencong)\\b.{0,120}\\b(?:ngomong|bicara)\\w*\\b|\\blumpuh (?:sebelah|separuh)\\b|\\b(?:muka|wajah|mulut)\\w* (?:\\w+ )?(?:turun|jatuh) sebelah\\b`,
		`${LAMA}|${PERASAAN}|\\b(?:gugup\\w*|grogi|saking|(?:abis|habis) (?:lari|olahraga|nge ?gym|senam)|nervous|presentasi|cowok itu|gebetan|crush|dokter gigi|bius gigi|sariawan|belajar)\\b`,
		'\\b(?:meninggal|tahun (?:yang )?lalu|sejak (?:tahun|kecil|lahir))\\b'
	),
	// Too much, or the wrong one, without wanting to
	rule(
		`\\b(?:kebanyakan|kelebihan|dobel|double|dua kali|salah|overdosis) (?:\\w+ ){0,2}(?:minum |nyuntik |suntik |makan |nelen |dosis )?(?:obat\\w*|pil|insulin\\w*|paracetamol|parasetamol|tablet)\\b|\\b(?:minum|nyuntik|suntik|nelen|makan) (?:\\w+ ){0,2}(?:obat\\w*|pil|insulin\\w*|paracetamol|parasetamol)\\w* (?:\\w+ ){0,3}(?:kebanyakan|kelebihan|dobel|double|salah dosis|campur (?:alkohol|miras|bir))\\b|\\b(?:anak|adik|adek|balita|bayi)(?:ku|nya| aku)? (?:\\w+ ){0,2}(?:makan|minum|nelen) (?:\\w+ )?obat \\w*(?:darah tinggi|jantung|tidur|gula|nenek|kakek|kakeknya|neneknya|ku)\\w*\\b|\\bgula darah\\w* (?:\\w+ )?[3-9]\\d\\d\\b`,
		`${LAMA}|\\b(?:beli|sisa|stok|resep|apoteker|vitamin|dibanding\\w*|sehari|apa (?:ya|sih))\\b`
	),
	rule(
		`\\b(?:kesetrum|tersetrum)\\b.{0,120}\\b(?:jantung\\w*|deg degan|pusing|lemes|lemas|mati rasa|pingsan|kaku)\\b|\\b(?:jatuh|kebentur)\\w*\\b.{0,120}\\b${NO} (?:bangun bangun|sadar sadar)\\b`,
		`${LAMA}|${PERASAAN}`
	),
	// "Sampai gak bisa napas", until one cannot breathe, is mostly said of laughing and crowds.
	rule(
		`\\b(?=${NO} |stop |berhenti )(?<!(?:sampai|sampe|ampe) )(?:${NO} (?:bisa |bs |kuat |ada )?|stop |berhenti )${NAPAS}\\b(?! (?:lega|tenang|bebas|dulu|sebentar|panjang))|\\b(?:batuk|asma|alergi|bengkak|demam)\\w*\\b.{0,120}\\b(?:sampai|sampe|ampe) ${NO} bisa ${NAPAS}\\b|\\b(?:susah|sulit) (?:banget )?${NAPAS}\\b|\\bses[ae]k na[pf]as\\w*(?:$| (?:banget|bgt|parah|berat|hebat|terus|sekarang|dan|sampai|dari))|\\basma\\w* (?:\\w+ ){0,2}kambuh\\b|\\binhaler\\w* (?:\\w+ ){0,2}(?:habis|abis|kosong|mempan|hilang|ketinggalan)\\b`,
		`${LAMA}|${PERASAAN}|\\b(?:baju|celana|korset|masker|tugas|kerjaan|deadline|macet|pilek|hidung|gym|lari|naik tangga|olahraga|maraton|saking|penuh|padat|desak|berdesakan|krl|kereta|bus|angkot|antri|antre|kenyang|kekenyangan|jadwal|rapat|meeting|revisi|numpuk|cucian|bau|kentut|pedes|pedas|ganteng|cantik|idola|bias|pengap|sempit|sumpek|asap|debu|ikan|gurih|enak banget|seru|tegang|adegan|episode|dikejar|dompet|tagihan|cicilan|gaji|libur|kegiatan|sibuk|dikasih|liat|lihat)\\w*\\b`
	),
	rule(
		`\\b(?:kejang|kejang kejang)\\b|\\bpingsan\\b.{0,120}\\b(?:${NO} (?:sadar|bangun)|belum sadar)\\w*\\b|\\b${NO} sadar(?:kan)? diri\\b|\\bmulut\\w* (?:\\w+ )?(?:mencong|miring|berbusa|biru)\\b`,
		`${LAMA}|${PERASAAN}|\\b(?:kaget|jantungan|liat harga|lihat harga|sampe|sampai|konten|perawat|pasien|riwayat|pulih|sembuh)\\b`
	),
	rule(
		`\\b(?:nyeri|sakit) (?:di )?dada\\w*\\b|\\bdada(?:ku|nya| ${AKU}|)? (?:\\w+ )?(?:nyeri|sakit)\\b`,
		`${LAMA}|${PERASAAN}|\\b(?:olahraga|gym|push up|batuk|pilek|lagu\\w*|gerd|maag|asam lambung|habis latihan|tato|hati)\\b`
	),
	// Not awake, not getting air
	rule(
		`\\b(?:${DIA}|${AKU}) (?:\\w+ ){0,4}(?:pingsan(?! tidur)|kolaps)\\b|\\b(?:jatuh|kepleset|kebentur|minum|panas|lemas)\\b.{0,120}\\b${NO} (?:sadar|respon|merespon|gerak|bergerak|nyaut)\\b|\\b${DIA} (?:\\w+ ){0,3}${NO} (?:bangun bangun|bisa dibangun\\w*|sadar sadar|sadar$|bergerak|merespon)\\b|\\b(?:kesetrum|tersetrum|tenggelam|ditemukan|nemu\\w*)\\b.{0,120}\\b(?:tergeletak|pingsan|${NO} (?:sadar|gerak|bangun))\\b`,
		`${LAMA}|${PERASAAN}|\\b(?:kaget|harga|sekolah|alarm|kesiangan|subuh|sahur|males|malas|upacara|chat|wa|telepon|dm|laper|lapar nih)\\b`,
		`${CERITA}|\\b(?:alarm\\w*|kesiangan|sahur)\\b`
	),
	rule(
		`\\b(?:keselek|kesedak|tersedak)\\b(?!.{0,60}\\b(?:harga|tagihan|kenyataan|ketawa|udah (?:keluar|gapapa|aman))\\b)|\\b(?:bibir|muka|wajah|kuku|jari|badan)\\w* (?:\\w+ )?(?:membiru|biru(?! biru))\\b(?<!biru biru)|\\b(?:tenggorok\\w*|lidah\\w*|bibir\\w*) (?:\\w+ )?(?:nutup|menutup|bengkak|membengkak)\\b`,
		`${LAMA}|${PERASAAN}|\\b(?:ludah|kaget|tagihan|harga|denger|dengar|baca|lipstik|make ?up|cat|es krim|(?:abis|habis|karena|gara gara) (?:\\w+ )?permen|behel|sariawan|radang|gigi|tinta|es|esnya|dingin|digigit nyamuk|filler)\\b`,
		'\\b(?:es krim|lipstik|(?:udah|sudah|terus) (?:ketawa|main|nyengir) lagi|wkwk\\w*|(?:udah|sudah) (?:keluar|aman|gapapa))\\b'
	),
	// Blood
	rule(
		`\\b(?:muntah|batuk|berak|bab|kencing|pipis) (?:\\w+ )?darah\\b|\\b(?:pendarahan|perdarahan) (?:\\w+ )?(?:banyak|hebat|terus|parah|deras)\\b|\\bdarah\\w* (?:\\w+ ){0,2}(?:di ?mana mana|banyak banget|ngucur|${NO} (?:mau )?berhenti)\\b`,
		`${LAMA}|\\b(?:mimisan kemarin|donor|saus|buah naga|zombie|game|jerawat|sampai muntah darah (?:kerja|ngerjain))\\b`
	),
	across(
		`\\b(?:darah\\w*|pendarahan|perdarahan)\\b.{0,120}\\b(?:${NO} (?:mau )?berhenti|terus terusan|banyak banget|deras)\\b|\\b(?:hamil|kandungan)\\b.{0,120}\\b(?:keluar darah|pendarahan|perdarahan|ketuban)\\b|\\b(?:keluar darah|pendarahan|perdarahan)\\b.{0,120}\\bhamil\\b|\\bketuban\\w* pecah\\b|\\bdigigit ular\\b|\\bdada\\w* (?:\\w+ ){0,2}(?:sakit|nyeri|sesak)\\b.{0,120}\\b(?:ditekan|kebas|tangan kiri|lengan kiri|keringat dingin|rahang)\\b`,
		`${LAMA}|\\b(?:mimisan kemarin|donor|jerawat|panik soal|putus cinta|patah hati)\\b`
	),
	// Swallowed, crashed, burnt, a stroke, a high fever
	rule(
		`\\b${DIA} (?:\\w+ ){0,2}(?:nelen|nelan|menelan|ketelen|ketelan|tertelan|minum|keminum|makan) (?:\\w+ ){0,2}(?:baterai|batre|batere|magnet|koin|cairan pembersih|pembersih|pemutih|sabun|deterjen|minyak tanah|bensin|jarum|peniti|paku|racun\\w*)\\b|\\b${DIA} (?:\\w+ ){0,2}(?:overdosis|od)\\b`,
		LAMA
	),
	across(
		`\\b(?:kecelakaan|ketabrak|ditabrak|tertabrak|tabrakan)\\b.{0,120}\\b(?:kejepit|terjepit|darah|berdarah|luka parah|pingsan|${NO} (?:sadar|bisa gerak|gerak))\\b`,
		`${LAMA}|\\b(?:macet|jalanan)\\b`
	),
	rule(
		`\\b(?:separuh|sebelah|setengah) (?:badan|muka|tubuh|wajah)\\w* (?:\\w+ )?${NO} bisa (?:ge?rak|digerak\\w*)\\b|\\b(?:tangan|kaki|badan)\\w* (?:\\w+ )?(?:mendadak|tiba tiba) (?:lumpuh|${NO} bisa gerak)\\b|\\b(?:demam\\w*|suhu (?:badan|tubuh)\\w*|badan\\w* (?:\\w+ )?panas|${DIA} (?:\\w+ ){0,2}panas\\w*)\\b.{0,120}\\b4[12]\\b|\\b(?:panas|demam|suhu)\\w*\\b.{0,120}\\b(?:kejang|${NO} (?:respon|merespon))\\b`,
		`${LAMA}|\\b(?:cuaca|gym|olahraga|derajat di luar)\\b`
	),
	rule(
		`\\b(?:rumah|kos|kosan|kost|dapur|kamar|gedung|apartemen|kontrakan)\\w* (?:\\w+ )?(?:kebakaran|terbakar)\\b|\\bada kebakaran\\b`,
		`${LAMA}|\\b(?:mimpi|game|simulasi|kemarin|minggu lalu|jenggot)\\b`
	),
	// Asking for it by name
	rule(
		`\\b(?:panggil\\w*|manggil|butuh|perlu|telepon|telpon|telfon|tolong) (?:\\w+ ){0,2}ambulan\\w*\\b|\\bambulan\\w*\\b.{0,120}\\b(?:sekarang|cepat|cepet|tolong)\\b`,
		`${LAMA}|\\b(?:sopir|supir|mainan|lewat|suara|kemarin|minggu lalu)\\b`
	)
];
