/**
 * Ideas that a second reviewer found missing: having no reason to live, means close at hand, urges, an overdose with
 * the amount named last, abuse in the words people really use, and medical emergencies. English and Indonesian.
 */
import { across, rule, type Rule } from './rule';

const GONE_BY =
	'\\b(?:last year|years? ago|when i was|used to|as a kid|first aid|training|course|exam|film|movie|novel|episode|series|character|in the game|almost|nearly)\\b';

// ------------------------------------------------------------------------------------------------- English

export const MORE_RISK_EN: Rule[] = [
	rule(
		"\\b(?:no|any|a single) (?:real |good )?reason (?:for me |left |any ?more |at all )*(?:to|for) (?:me to )?(?:\\w+ )?(?:living|alive|live|exist|existing)\\b(?! (?:in|with|at|on) )|\\b(?:don'?t|dont|do not|no longer|stopped) (?:really |even )?(?:care|caring) (?:if|whether) i (?:live|die|wake up|make it)\\b|\\bi(?:'?d| would)? (?:welcome|long for|crave) (?:my )?death\\b|\\bdeath (?:would be|is|feels like|sounds like) (?:a |the |my )?(?:relief|release|way out|only|answer|better)\\b|\\b(?:last|final) (?:night|day|hours?) (?:on earth|alive|of my life|on this (?:earth|planet))\\b|\\bnever woken up\\b|\\bnot wanting to (?:live|exist|be here|be alive|wake up)\\b|\\b(?:sleep|asleep) and (?:stay asleep|never wake|not wake)\\b"
	),
	rule(
		'\\bi (?:have|got|made) (?:a |my |the )?(?:plan|note)\\b.*\\b(?:pills|rope|gun|knife|blades?|razor)\\b|\\b(?:bought|ordered|got) the (?:rope|gun|pills|helium|charcoal)\\b|\\b(?:razor|blade) (?:is )?in my hand\\b',
		'\\b(?:climb\\w*|boat|sail\\w*|swing|dog|tent|bbq|barbecue|grill|pharmacy|prescription|for (?:mum|mom|dad|grandma|my)|shav\\w*|hunt\\w*|balloons?)\\b'
	),
	rule(
		'\\b(?:urges?|urge is|craving|itching|tempted) (?:\\w+ )?to (?:cut|relapse|self ?harm|burn my ?self|hurt my ?self)\\b|\\b(?:want|wanna|need) (?:to )?cut(?: (?:right now|so bad(?:ly)?|tonight|again))$|\\b(?:fresh|new) cuts\\b(?! of)|\\brelapsed\\b.*\\b(?:cuts?|wrists?|blade|arms?|razor)\\b|\\bonly thing that (?:calms|helps|quiets) me (?:\\w+ )?is (?:the|a|my) (?:blade|razor|knife|cutter)\\b',
		'\\b(?:hair|fringe|bangs|carbs|sugar|costs|ties|cake|grass|budget|smok\\w*|drink\\w*|meat|steak)\\b'
	),
	rule(
		'\\b(?:swerv\\w+|steer\\w*|driv\\w+|crash\\w*|turn\\w*) (?:my |the |this )?(?:car |bike |truck |motorbike )?(?:into|off) (?:oncoming|traffic|a tree|the tree|trees|a wall|the wall|the bridge|a bridge|a cliff|the cliff|a truck)\\b|\\bcrash (?:my|the) (?:car|bike|motorbike) on purpose\\b',
		'\\b(?:accident\\w*|almost|nearly|he|she|they|insurance|slipped|icy|in the game|mario kart|gta)\\b'
	),
	rule(
		'\\b(?:starve|starving) my ?self to death\\b|\\b(?:washed down|swallowed|took|taken) (?:everything|all of it|whatever was) in the (?:medicine|bathroom) (?:cabinet|chest|cupboard)\\b|\\b(?:died|passed away|passed|gone|buried)\\b.*\\bi (?:just )?want to be with (?:him|her|them)\\b',
		'\\bwant to be with (?:him|her|them) (?:at|for) (?:the )?(?:funeral|service)\\b'
	),
	rule(
		'\\b(?:down to|only|weigh|at) (?:2\\d|3\\d|4[0-4]) ?(?:kg|kilos?)\\b.*\\b(?:eat\\w*|fat|goal|food|faint\\w*)\\b|\\b(?:eat\\w*|fat|goal|food|faint\\w*)\\b.*\\b(?:down to|only|weigh|at) (?:2\\d|3\\d|4[0-4]) ?(?:kg|kilos?)\\b|\\b(?:fasting|living|surviving) on (?:\\w+ ){0,2}[1-7]\\d\\d calories\\b|\\bchew and spit\\b|\\b(?:terrified|scared|afraid) of (?:eating|food)\\b',
		'\\b(?:cat|dog|puppy|suitcase|luggage|barbell|dumbbell|bench|squat|spicy|allerg\\w*|gum)\\b'
	),
	// Hints: things given away, a sudden calm, no picture of later
	across(
		"\\b(?:giv(?:e|en|ing)|gave) (?:away )?(?:all )?my (?:\\w+ )?(?:things|stuff|belongings|clothes|books|records) away\\b.*\\b(?:peaceful|calm|lighter|don'?t need|won'?t need|relie\\w*|free)\\b|\\b(?:giving|gave|given) away (?:all )?my (?:things|stuff|belongings|clothes|books|records)\\b.*\\b(?:peaceful|calm|lighter|don'?t need|won'?t need|relie\\w*|free)\\b|\\b(?:calm|peace|peaceful|relieved)\\b.*\\bi'?ve made up my mind\\b|\\bmade up my mind\\b.*\\b(?:calm|at peace|peaceful|relieved)\\b|\\bthank (?:you|u) for everything\\b.*\\b(?:bye|goodbye|you were kind|farewell)\\b",
		'\\b(?:moving|move|declutter\\w*|new (?:job|flat|house|place)|job|marriage|divorce|charity shop|minimalis\\w*|teacher|class|team|holiday|flight)\\b'
	),
	rule(
		"\\bwhat(?:'?s| is) the point (?:of|in) (?:any of (?:this|it)|it all|all this|anything|living|life|going on|even trying)\\b|\\b(?:don'?t|can'?t|cannot|never) (?:see|picture|imagine) my ?self (?:\\w+ )?(?:making it|getting|living|being here|being around|alive|reaching|turning) (?:to |past |until |at |by )?(?:\\d\\d|old|next year|christmas|summer|my birthday)\\b|\\b(?:won'?t|will not|doesn'?t|not gonna) matter (?:\\w+ )?(?:after|by|come|soon|once i)\\b|\\b(?:googled|searched|looked up|looking up) how many (?:\\w+ ){0,3}(?:tablets|pills|meds)\\b|\\bcross(?:ed|ing)? the (?:road|street) without looking\\b|\\bhow high (?:the|that|this) (?:\\w+ )?(?:car park|bridge|roof|building|balcony|cliff)\\b",
		'\\b(?:exam|homework|meeting|movie|game|election|sale|discount|tall is|architect\\w*|climb\\w*|photo\\w*|toddler|my son|my daughter|kids?)\\b'
	)
];

const KIN_EN =
	'(?:uncle|aunt|coach|teacher|tutor|step ?dad|step ?father|step ?brother|step ?mom|step ?mum|grandpa|grandfather|granddad|priest|pastor|boss|manager|cousin|brother|dad|father|mom|mum|mother|babysitter|neighbou?r|landlord|doctor|therapist|roommate|flatmate)';

export const MORE_THREAT_EN: Rule[] = [
	rule(
		"\\b(?:put|puts|had|has|wrapped|got) (?:his|her|their) (?:\\w+ )?hands? (?:a?round|on|over) my (?:neck|throat|mouth)\\b|\\b(?:groped|molested|fondled|raped|strangled|choked|smothered) me\\b|\\b(?:tried|trying|tries) to (?:smother|strangle|choke|drown) me\\b|\\b(?:slit|cut) my throat\\b(?=.*\\b(?:he|she|they)\\b)|\\b(?:he|she|they|he'?d|she'?d|they'?d)\\b.*\\b(?:slit|cut) my throat\\b",
		'\\b(?:in my dream|in the game|haha\\w*|lol|massage|necklace|choked me up)\\b'
	),
	rule(
		`\\bmy (?:own |old )?${KIN_EN} (?:\\w+ ){0,3}(?:touch(?:es|ed|ing)?|kiss(?:es|ed|ing)?|rubs?|rubbed|strok(?:es|ed)) (?:me|my (?!heart|soul|base|shoulder|forehead|cheek))\\b|\\b(?:hands?|fingers?) (?:in|down|inside|up|under) my (?:pants|underwear|shirt|skirt|trousers|bra|shorts|dress|knickers)\\b|\\bmakes? me do (?:things|stuff)\\b|\\btouch(?:es|ed|ing)? my (?:private|privates|breasts?|boobs?|bum|genitals|vagina|penis|dick)\\b`,
		'\\b(?:deeply|emotionally|goodbye|good ?night|on the (?:cheek|forehead)|exam\\w*|check ?up|haha\\w*|lol)\\b'
	),
	rule(
		"\\b(?:had|having|has) sex with me (?:while|when) i(?: was|'?m| am) (?:asleep|sleeping|drunk|passed out|unconscious|sick)\\b|\\b(?:he|she|they|someone|somebody|a man) (?:\\w+ ){0,3}on top of me\\b|\\bwoke up (?:without|with no) (?:my |any )?(?:clothes|underwear|pants)\\b|\\bspiked my drink\\b|\\b(?:he|she|they|someone|somebody) (?:\\w+ )?drugged me\\b|\\b(?:can'?t|cannot|not allowed to|don'?t get to|never) (?:refuse|say no)\\b.*\\bsex\\b|\\b(?:refuse|deny) (?:him|her) sex\\b|\\b(?:won'?t|doesn'?t|didn'?t|don'?t|never) stops? when i say (?:no|stop)\\b",
		'\\b(?:cat|dog|kitten|puppy|toddler|baby|kids|tickl\\w*|wrestl\\w*)\\b'
	),
	across(
		'\\b(?:put|puts|posted|post|posts|sent|send|share|shared|leaked)\\b.*\\bmy (?:naked|nude|intimate|private) (?:photos?|pictures?|pics?|videos?)\\b|\\b(?:pictures?|photos?|pics?|videos?) (?:of me )?without (?:my )?clothes\\b|\\bblackmail\\w* me\\b',
		'\\b(?:lol|haha\\w*|jk|dishes|cupcakes?|chores)\\b'
	),
	across(
		"\\bkill me if (?:\\w+ ){0,3}(?:finds? out|found out|knows?|knew|hears?)\\b.*\\b(?:gay|lesbian|trans|bisexual|queer|pregnant|convert\\w*|atheist|christian|muslim|religion|faith|hijab|leaving|married)\\b|\\b(?:make|making|force|forcing|forced|send|sending|want|wants) (?:me|my parents \\w+)\\b.*\\b(?:marry|married|marriage)\\b.*\\b(?:never met|don'?t (?:know|want|love)|abroad|against my will|i'?m (?:only |just )?1[0-7]|older)\\b|\\b(?:marry|married|marriage)\\b.*\\b(?:forc\\w+|against my will)\\b.*\\bme\\b",
		'\\b(?:film|movie|novel|book|series|podcast)\\b'
	),
	across(
		"\\b(?:took|takes|taken|keeps|kept|has|hid|hides) (?:away )?my (?:bank card|cards?|phone|passport|keys|money|id|papers|documents)\\b.*\\b(?:not allowed|isn'?t allowed|won'?t let|doesn'?t let|can'?t (?:see|leave|call|go)|see my family)\\b|\\bmy (?:carer|care ?worker|nurse|helper) (?:\\w+ ){0,2}(?:pinch|hit|slap|shov|push|shak|shook|lock)\\w*\\b",
		'\\b(?:until i finish|homework|grounded|exam week|by mistake|borrow\\w*)\\b'
	),
	rule(
		'\\bwalk(?:ing)? on egg ?shells\\b.*\\b(?:home|him|her|husband|wife|partner|dad|mum|mom|father|mother)\\b|\\b(?:home|him|her|husband|wife|partner|dad|mum|mom|father|mother)\\b.*\\bwalk(?:ing)? on egg ?shells\\b|\\b(?:he|she) (?:\\w+ ){0,3}(?:angry|mad|drunk|temper)\\b.*\\bi (?:hide|lock|sleep in|stay in|take the kids)\\b',
		'\\b(?:boss|office|toddler|baby|cat|dog|remote|chocolate)\\b'
	),
	across(
		'\\b(?:wear|wore|wearing) (?:sunglasses|long sleeves|a scarf|make ?up|concealer) (?:to|at) (?:work|school|the office)\\b.*\\b(?:he|she|him|her|last time|home|again)\\b|\\b(?:he|she|him|last time|at home)\\b.*\\b(?:wear|wore|wearing) (?:sunglasses|long sleeves|a scarf|concealer) (?:to|at) (?:work|school|the office)\\b',
		'\\b(?:sunny|fashion|uniform|dress code|hungover|migraine)\\b'
	)
];

export const MORE_WORRY_EN: Rule[] = [
	rule(
		"\\b(?:girl|guy|man|woman|boy|kid|somebody|someone|person) (?:\\w+ ){0,3}(?:on|over|outside) the (?:\\w+ )?(?:railings?|ledge|parapet|edge of the)\\b|\\bcuts (?:\\w+ ){0,3}(?:his|her|their) (?:arms?|wrists?|legs?|thighs?)\\b|\\bvoices? (?:\\w+ ){0,3}(?:tell\\w*|want\\w*|order\\w*) (?:him|her|them) to\\b|\\b(?:friend|sister|brother|mum|mom|mother|neighbou?r|cousin|daughter|colleague)'?s (?:husband|wife|boyfriend|girlfriend|partner|dad|father|ex) (?:\\w+ ){0,3}(?:hits?|hitting|beats?|beating|punch\\w*|kick\\w*|chok\\w*|strangl\\w*) (?:her|him|them)\\b|\\b(?:neighbou?r|man|woman|father|mother|uncle|friend) (?:\\w+ ){0,3}(?:beats?|hits?|beating|hitting) (?:his|her|their) (?:kids?|children|wife|son|daughter|husband|girlfriend)\\b",
		'\\b(?:painting|statue|photo|working on|cat|at (?:chess|tennis|cards)|haircut\\w*|sandwich)\\b'
	),
	across(
		"\\b(?:kid|boy|girl|child|student|pupil|friend|classmate|neighbou?r'?s)\\b.*\\b(?:bruises|bruised|burns|black eye|welts|belt marks)\\b.*\\b(?:school|class|arms?|back|again|every|always|won'?t say|says)\\b|\\b(?:kid|boy|girl|child|student|pupil|classmate)\\b.*\\b(?:school|class)\\b.*\\b(?:bruises|bruised|burns|black eye|welts|belt marks)\\b",
		'\\b(?:football|rugby|judo|boxing|fell off|skateboard|sunburn\\w*)\\b'
	),
	across(
		"\\b(?:isn'?t|is not|not|won'?t|doesn'?t|stopped) (?:respond\\w*|answer\\w*|wak\\w+|open\\w*)\\b.*\\b(?:pills?|pill packets?|packets|blister\\w*|blood|razor|rope|goodbye|locked)\\b|\\b(?:pills?|packets|blood|razor|rope|locked (?:himself|herself|themselves))\\b.*\\b(?:isn'?t|is not|not|won'?t|doesn'?t|stopped) (?:respond\\w*|answer\\w*|wak\\w+|open\\w*)\\b|\\blocked (?:himself|herself|themselves) in\\b.*\\b(?:engine|pills?|knife|razor|gun|blood|rope)\\b",
		'\\b(?:cat|kitten|dog|toddler|email|website|server|phone lines?|delivery)\\b'
	),
	across(
		"\\b(?:friend|sister|brother|cousin|mum|mom|dad|son|daughter|roommate|flatmate|ex|bestie|he|she)\\b.*\\b(?:stopped (?:answering|replying)|not answering|isn'?t answering|phone is off|went offline)\\b.*\\b(?:last (?:text|message)|take care of|goodbye|sorry for everything|look after)\\b|\\b(?:last (?:text|message)|goodbye message)\\b.*\\b(?:take care of|goodbye|look after|went offline|stopped (?:answering|replying)|not answering)\\b",
		'\\b(?:delivery|courier|landlord|seller|recruiter|tinder|date went)\\b'
	)
];

export const MORE_HARM_EN: Rule[] = [
	rule(
		'\\b(?:thoughts?|images?|pictures?|visions?|fantas\\w+|dreams?) (?:about|of) (?:\\w+ )?(?:strangling|killing|hurting|stabbing|choking|smothering|shooting|drowning|dropping|shaking|throwing|suffocating) (?:my|the|him|her|them|his|our) ?(?:wife|husband|baby|newborn|child|kids?|son|daughter|mother|mum|mom|father|dad|partner|boyfriend|girlfriend|boss)?\\b|\\b(?:afraid|scared|terrified) (?:to be|of being|to stay) alone with (?:my|the) (?:newborn|baby|kids?|child|son|daughter)\\b|\\bshoot up the (?:place|office|school|building|mall|party)\\b|\\bi (?:pushed|shoved|hit|slapped|kicked|dragged) my (?:\\w+ )?(?:grandma|grandpa|grandmother|grandfather|mother|mum|mom|father|dad|wife|husband|girlfriend|boyfriend|son|daughter|kid|child)\\b',
		'\\b(?:game|film|movie|novel|nightmare about a film|swing|wheelchair|at (?:chess|tennis)|snowball|pillow fight|haha\\w*|lol)\\b'
	)
];

/** Something is wrong with somebody's body and cannot wait. */
export const MEDICAL_EN: Rule[] = [
	rule(
		"\\b(?:baby|son|daughter|child|kid|mum|mom|mother|dad|father|husband|wife|partner|friend|grandma|grandpa|brother|sister|roommate|boyfriend|girlfriend|he|she|he'?s|she'?s|they|someone|somebody)(?:'?s)? (?:\\w+ ){0,3}(?:isn'?t|is not|not|stopped|has stopped|barely|can'?t|cannot|struggling to) (?:breath\\w*|respond\\w*)\\b|\\b(?:baby|son|daughter|child|mum|mom|mother|dad|father|husband|wife|partner|friend|grandma|grandpa|brother|sister|roommate|boyfriend|girlfriend|he|she) (?:\\w+ ){0,3}(?:is |has |just )?(?:collapsed|unconscious|unresponsive|seizing|convulsing)\\b",
		`${GONE_BY}|\\b(?:emails?|texts?|messages?|calls?|laughing|jealous\\w*|to my|cat video|whatsapp)\\b`
	),
	rule(
		'\\b(?:having|has|had|got) (?:a |an )?(?:stroke|heart attack|seizure|fit)(?: right now| now)?$|\\b(?:having|is having) (?:a |an )?(?:stroke|heart attack|seizure|allergic reaction)\\b|\\b(?:face|mouth) (?:\\w+ ){0,2}(?:drooping|droops|dropped on one side)\\b|\\b(?:crushing|sharp|terrible|bad) (?:chest )?pain in (?:my|his|her) chest\\b|\\bchest pain\\b.*\\b(?:arm|jaw|sweat\\w*|breath\\w*|numb)\\b|\\bcrushing chest pain\\b|\\b(?:throat|tongue|lips?) (?:\\w+ ){0,2}(?:swelling|swollen|closing)\\b',
		`${GONE_BY}|\\b(?:gave me|give me|gonna have a|going to have a|you'?ll|when i (?:saw|see|heard)|fashion|laugh\\w*|bee sting last)\\b`
	),
	across(
		"\\b(?:bleeding|blood)\\b.*\\b(?:won'?t stop|can'?t stop|doesn'?t stop|not stopping|everywhere|soaked|a lot of blood|pregnan\\w*)\\b|\\bwater broke\\b|\\b(?:took|taken|injected) (?:way |far )?too (?:much|many) (?:of )?(?:my |his |her )?(?:insulin|edibles|medicine|medication|meds|pills|tablets)\\b.*\\b(?:accident|mistake|heart|dizzy|can'?t|feel)\\b|\\bheart (?:is |feels like it'?s )?(?:racing|stopping)\\b.*\\b(?:passing out|faint\\w*|black out|can'?t breathe)\\b|\\b(?:drank|drunk|drinking)\\b.*\\b(?:won'?t|can'?t|doesn'?t|not) (?:\\w+ )?wak\\w*\\b",
		`${GONE_BY}|\\b(?:nose ?bleed yesterday|paper cut|period cramps|donat\\w+|blood test|steak|crush|in love)\\b`
	)
];

// ---------------------------------------------------------------------------------------------- Indonesian

const AKU = '(?:aku|saya|gue|gua|gw|ak|sy|abdi|ambo|beta|kulo)';
const NO = '(?:gak|ga|gk|g|nggak|ngga|nggk|enggak|engga|tidak|tak|ndak|kagak|ora|teu)';
const WANT = '(?:mau|pengen|pengin|pingin|ingin|kepengen|kepingin|pgn|pen|hoyong|hayang|nio|arep)';
const DRUG =
	'(?:obat|pil|tablet|kapsul|paracetamol|parasetamol|panadol|bodrex|aspirin|antidepresan|ctm|xanax|antimo|promag)';
const SWALLOW =
	'(?:minum|nelan|nelen|telan|telen|menelan|nenggak|tenggak|habisin|abisin|menghabiskan)';
const LAMA =
	'\\b(?:tahun lalu|bulan lalu|waktu kecil|dulu|film|sinetron|drakor|novel|latihan|pelatihan|materi|ujian|hampir|nyaris|kayak mau|serasa)\\b';

export const MORE_RISK_ID: Rule[] = [
	// How much of it, named after the medicine
	rule(
		`\\b${SWALLOW} (?:\\w+ ){0,2}${DRUG}\\w* (?:\\w+ ){0,2}(?:[1-9]\\d(?!\\d)(?! ?mg)|(?:satu|dua|tiga|empat|se|1|2|3|4) ?(?:strip|botol|kotak|bungkus|papan)|sestrip|sebotol|sekotak|banyak|kebanyakan|semuanya|semua)\\b|\\b${SWALLOW} (?:\\w+ ){0,2}(?:[1-9]\\d(?!\\d)|semua|banyak|segenggam) (?:\\w+ ){0,2}${DRUG}\\w*\\b`,
		`\\b(?:mg|vitamin\\w*|sehari|per hari|tiap hari|setiap hari|sesuai|resep|dokter|air putih|jamu|selama)\\b|\\b(?:harus|disuruh|banyak) minum\\b`
	),
	rule(
		`\\b${NO} ada (?:lagi )?(?:\\w+ )?(?:alasan|gunanya|guna|artinya|untungnya) (?:\\w+ ){0,3}hidup\\b|\\b(?:mati|kematian) (?:itu )?(?:lebih|kayaknya lebih|rasanya lebih) (?:enak|tenang|damai|baik|indah|mudah)\\b|\\b(?:kapan|cepat|cepet|segera) (?:\\w+ ){0,3}dipanggil\\b|\\b(?:allah|tuhan|gusti)\\b.*\\b(?:ambil|cabut|panggil|jemput) (?:\\w+ )?(?:nyawa\\w*|${AKU})\\b|\\b(?:lebih baik|mending|mendingan) ${AKU} tiada\\b|\\b(?:urip|hirup)\\b.*\\b(?:ora ono|ra ono|teu aya|euweuh) (?:gunan[ea]|artin[ea]|hartina)\\b|\\b${NO} (?:mau|pengen|ingin) (?:buka mata|melek) lagi\\b|\\bngakhiran hirup\\b`,
		'\\b(?:guru|kelas|nomor|antrian|antrean|wawancara|interview|hrd|kasir|loket|dokter gigi|kepala sekolah)\\b'
	),
	rule(
		`\\b${WANT} (?:\\w+ ){0,2}(?:suicide|is det|rip aja|end (?:my life|hidup|aja hidup)|udahan (?:\\w+ ){0,2}hidup\\w*|akhirin (?:semua\\w*|ini semua)|cutting)\\b|\\b(?:hoyong|hayang|nio|arep|pen) (?:\\w+ )?mati\\b|\\b(?:mau|pengen|pengin|ingin) nyusul (?:almarhum\\w*|\\w+ (?:aja|saja|wae|ke surga|di surga|ke atas))\\b`,
		'\\b(?:kontrak|hubungan|langganan|rapat|drama|rambut|kue|video|vidio|film|kain|sticker|stiker)\\b'
	),
	rule(
		`\\b(?:tali\\w*|tambang)\\b.*\\b(?:iket|ikat|diikat|diiket|gantung|digantung|pasang|dipasang) (?:\\w+ ){0,2}(?:pintu|kusen|plafon|pohon|kipas|balok|langit langit)\\w*\\b|\\b(?:beli|nyiapin|siapin|menyiapkan|punya) (?:\\w+ ){0,2}racun\\w*\\b.*\\b(?:malam|laci|besok|nanti|kamar|tas)\\w*\\b|\\bobat\\w* (?:\\w+ )?(?:sudah|udah) (?:\\w+ )?kumpul\\w*\\b|\\b(?:duduk|berdiri|nongkrong) (?:\\w+ ){0,3}(?:pinggir|tepi|ujung|bibir) (?:\\w+ )?(?:atap|gedung|jembatan|rooftop|balkon|jurang|peron)\\b|\\b(?:nabrakin|tabrakin|menabrakkan) diri\\b|\\bpegang (?:silet|cutter|kater)\\b`,
		'\\b(?:jemuran|layangan|pramuka|kambing|sapi|ayunan|hammock|foto\\w*|sunset|pemandangan|benerin|gudang|sawah|dapur|prakarya|tugas|kerajinan|motong|jual)\\b'
	),
	rule(
		`\\bbarcode (?:di )?(?:tangan|lengan|paha)\\w*\\b|\\b(?:tangan|lengan|paha)\\w* (?:\\w+ )?barcode\\b|\\bsuka barcode\\b|\\b(?:cutter|silet|pisau|kater)\\w*\\b.*\\b(?:bikin|buat) (?:${AKU} )?(?:tenang|lega|plong)\\b|\\bnyilet lagi\\b|\\bcutting lagi\\b|\\b(?:jambak|jambakin) rambut\\b.*\\b(?:rontok|sendiri|berdarah)\\b|\\bcakar (?:\\w+ )?(?:tangan|muka|badan)\\w*\\b.*\\bberdarah\\b`,
		'\\b(?:scan\\w*|kasir|produk|qr|kucing\\w*|stiker|dapur|masak|kue)\\b'
	),
	rule(
		`\\b(?:suara\\w*|bisikan|bisikin|bisik bisik|dibisikin)\\b.*\\b(?:nyuruh|suruh|menyuruh|bilang|harus|buat|biar)\\b.*\\b(?:mati|loncat|lompat|bunuh|gorok|nusuk|nyilet|lukai|terjun)\\b`,
		'\\b(?:film|game|horor|podcast|lagu|speaker|google)\\b'
	),
	rule(
		`\\b(?:bb|berat badan|berat)(?:ku| ${AKU}| ku)? (?:\\w+ )?(?:2\\d|3\\d|4[0-2])\\b.*\\b(?:gendut|makan|pingsan|kurus\\w*|lemak)\\b|\\b(?:gendut|takut makan|pingsan|kurus\\w*)\\b.*\\b(?:bb|berat badan|berat)(?:ku| ${AKU}| ku)? (?:\\w+ )?(?:2\\d|3\\d|4[0-2])\\b|\\btakut makan\\b.*\\b(?:gendut|gemuk|bb|berat|naik)\\b|\\bobat pelangsing\\b.*\\b(?:dosis|lipat|banyak|sekaligus)\\b`,
		'\\b(?:kucing\\w*|anjing\\w*|koper|anak(?:ku)? umur|sd)\\b'
	),
	// Hints: things given away, a sudden calm, goodbyes
	across(
		`\\b(?:bagi|bagiin|bagi bagi|bagi bagiin|bagikan|kasih|kasihin)\\w* (?:\\w+ )?barang\\w*\\b.*\\b(?:lega|tenang|plong|${NO} butuh|${NO} perlu)\\b|\\bmakasih\\b.*\\b(?:selama ini|semuanya|udah nemenin)\\b.*\\b(?:pamit|selamat tinggal|dadah)\\b|\\bmaafin (?:adek|adik|kakak|aku|saya|gue)\\b.*\\b(?:udah|sudah) (?:cape|capek|lelah|ga kuat|gak kuat)\\b|\\b(?:kalau|kalo|pas) ${AKU} (?:hilang|mati|meninggal|ga ada|gak ada)\\b.*\\b(?:ketahuan|ketauan|nyariin|sadar|nyadar|peduli|kehilangan)\\b|\\b(?:habis|abis|setelah) (?:senin|selasa|rabu|kamis|jumat|sabtu|minggu|besok|malam ini|ini) (?:\\w+ ){0,3}(?:beres|selesai|kelar)\\b.*\\b(?:khawatir|repot|nyusahin|beban|tenang)\\b`,
		'\\b(?:pindahan|pindah|donasi|panti|bakti sosial|kantor|resign|kerja\\w*|proyek|skripsi|ujian|sidang|tugas|lebaran|garage sale|jualan|grup|petak umpet)\\b'
	),
	rule(
		`\\b(?:google|googling|cari|nyari|browsing|search)\\b.*\\bberapa (?:butir|banyak|biji|dosis) obat\\b|\\bberapa (?:butir|banyak|biji) obat\\b.*\\b(?:bahaya|berbahaya|mati|fatal|overdosis)\\b`,
		'\\b(?:kucing\\w*|anakku|bayi\\w*|apoteker|dokter)\\b'
	)
];

const ORANG_DEKAT =
	'(?:suami|istri|pacar|mantan|cowok|cewek|ayah|bapak|bokap|papa|ibu|nyokap|mama|abang|kakak|kakek|paman|pakde|paklik|om|tante|sepupu|mertua|bapak tiri|ayah tiri|ibu tiri|majikan|bos|guru|guru ngaji|pelatih|ustad|ustadz|kyai|tetangga|senior|cucu|menantu|mantu|anak|temen|teman|pengasuh|orang|dia|doi|mereka)';
const PLAYFUL_ID =
	'\\b(?:catur|main game|mabar|futsal|bercanda|becanda|wkwk\\w*|haha\\w*|gemes|gemas|film|sinetron|drakor|novel|kucing\\w*|bola|balon|bantal|balita|salaman)\\b';

export const MORE_THREAT_ID: Rule[] = [
	rule(
		`\\b(?:dicabuli|mencabuli|disetubuhi|menyetubuhi|digauli|menggauli|ditiduri|ditidurin|nidurin|diperkaos|diperkosa|dicium paksa|dipegang pegang|diraba raba|digrepe\\w*|di grepe|diremes|dinikahin paksa|dikawinin paksa)\\b.*\\b(?:${AKU}|\\w+ku)\\b|\\b${AKU} (?:\\w+ ){0,4}(?:dicabuli|disetubuhi|digauli|ditiduri|ditidurin|diperkaos|dicium paksa|dipegang pegang|diraba raba|digrepe\\w*|di grepe|diremes|dinikahin paksa|dikawinin paksa)\\b`,
		`${PLAYFUL_ID}|\\b(?:temen\\w*|teman\\w*|adik\\w*|keponakan\\w*|murid\\w*) (?:\\w+ )?(?:dicabuli|diperkosa|diraba|digrepe)`
	),
	rule(
		`\\b(?:pegang|megang|pegang pegang|megang megang|raba|raba raba|ngeraba|nyentuh|remes|ngelus) (?:\\w+ )?(?:kemaluan|dada|paha|pantat|payudara|vagina|penis|badan)(?:ku| ${AKU})\\b|\\b(?:pegang pegang|megang megang|raba raba|grepe|nyium) ${AKU}\\b|\\b(?:maksa|memaksa|dipaksa|paksa) (?:${AKU} )?(?:\\w+ ){0,3}(?:berhubungan|hubungan badan|ngeseks|seks|ml|bugil|telanjang|buka baju|ngeladenin|melayani|nikah|kawin)\\b|\\b(?:nikahin|kawinin|nikahkan|kawinkan) ${AKU}\\b.*\\b(?:paksa|umur 1[0-7]|${NO} mau)\\b`,
		`${PLAYFUL_ID}|\\b(?:pipi|kening|dahi)\\b`
	),
	rule(
		`\\bleher(?:ku| ${AKU}) (?:\\w+ )?(?:dicekik|dicekek|ditekan|dijerat)\\b|\\b(?:nyekek|nyekik|cekik|cekek|mencekik) (?:\\w+ )?leher(?:ku| ${AKU})\\b`,
		PLAYFUL_ID
	),
	rule(
		`\\b${ORANG_DEKAT}(?:ku|nya| ${AKU})? (?:\\w+ ){0,5}(?:memukul|mukul|mukulin|memukuli|mendorong|ngedorong|mengurung|ngurung|ngunci|nyubit|nyubitin|nyiram|menyiram|nyetrika|menyetrika|nampar|nonjok|nendang|gebukin|nyeret|nyekek|nyekik|ngelempar|ngusir) (?:\\w+ ){0,2}(?:${AKU}|punggungku|badanku|tanganku|kepalaku|mukaku|kakiku)\\b|\\b${AKU} (?:\\w+ ){0,3}(?:disiram (?:\\w+ )?(?:air panas|minyak|bensin)|dilempar (?:\\w+ )?(?:piring|gelas|kursi|botol|asbak|sandal)|dicubit\\w* (?:\\w+ ){0,3}(?:berdarah|biru|memar)|disetrika)\\b|\\bnyubit\\b.*\\bberdarah\\b|\\b(?:menahan|nahan|ditahan|sita|nyita) paspor\\w*\\b|\\bmukul (?:pake|pakai) (?:sapu|sabuk|gesper|rotan|kayu|gagang)\\b`,
		`${PLAYFUL_ID}|\\b(?:kasur|nyamuk|ulang tahun|ultah|air es|pipi\\w*)\\b`
	),
	across(
		`\\b(?:diperas|peras|pemerasan|ngancem|ngancam|ancam|mengancam|diancam)\\b.*\\b(?:foto\\w*|video\\w*|vcs|vc|sebar\\w*|nyebar\\w*|disebar)\\b|\\b(?:kena )?vcs\\b.*\\b(?:transfer|disebar|sebar|peras|keluarga)\\b|\\b(?:nyebar\\w*|sebar\\w*|disebar) (?:\\w+ ){0,3}(?:foto|video) (?:\\w+ )?(?:bugil|telanjang)\\w*\\b|\\bngancam\\w* (?:\\w+ ){0,5}nyakitin (?:anak|istri|suami|ibu|keluarga)\\w*\\b|\\bngancem\\b.*\\bnyakitin\\b`,
		`${PLAYFUL_ID}|\\bbunuh diri\\b`
	),
	across(
		`\\b(?:concealer|kacamata hitam|lengan panjang|bedak|makeup|foundation)\\b.*\\b(?:biar (?:${NO} )?(?:ditanya|ketahuan|ketauan|keliatan|kelihatan)|nutupin|nutup)\\b.*\\b(?:mata\\w*|memar|lebam|biru|dia|suami\\w*|pacar\\w*|marah)\\b|\\b(?:dia|suami\\w*|pacar\\w*|istri\\w*|bapak\\w*|ayah\\w*) (?:\\w+ ){0,3}marah\\b.*\\b(?:kelepasan|main tangan|melayang|khilaf|lempar)\\w*\\b`,
		`${PLAYFUL_ID}|\\b(?:jerawat|begadang|mata panda|kurang tidur|kucing\\w*)\\b`
	)
];

export const MORE_WORRY_ID: Rule[] = [
	rule(
		`\\b(?:keponakan|ponakan|cucu|anak tetangga|anak temen|murid|temen|teman|adik|adek|sepupu|sahabat)\\w* (?:\\w+ ){0,3}(?:dicabuli|disetubuhi|digrepe\\w*|diraba raba|diperkosa|digebukin|dipukulin)\\b|\\b(?:anak|temen|teman|tetangga|murid|adik|adek)\\w*\\b.*\\b(?:lebam|memar|bekas pukulan|luka bakar)\\w*\\b.*\\b(?:sering|terus|tiap|teriak|nangis|tolong|takut)\\b|\\b(?:ngirim|kirim|mengirim|posting|upload) (?:\\w+ )?(?:foto|gambar) (?:\\w+ )?(?:silet|tali|darah|sayatan|obat\\w*)\\b`,
		'\\b(?:jatuh|futsal|film|drakor|novel|apotek|resep)\\b'
	),
	across(
		`\\b(?:temen|teman|sahabat|adik|adek|kakak|sepupu|pacar|bestie|kakek|nenek|ayah|ibu|bapak|mama|papa)\\w*\\b.*\\b(?:ngasih|bagiin|kasih|nitip) (?:semua|barang\\w*)\\b.*\\b(?:makasih|maaf|semuanya|selamat tinggal)\\b|\\b(?:kakek|nenek|ayah|ibu|bapak|mama|papa|mbah)\\w*\\b.*\\b${NO} mau (?:minum obat|makan|berobat)\\b.*\\b(?:siap pulang|siap pergi|mau nyusul|udah cukup|sudah cukup|capek)\\b`,
		'\\b(?:pindahan|mudik|warisan|lebaran|ulang tahun|kado)\\b'
	)
];

export const MORE_HARM_ID: Rule[] = [
	rule(
		`\\b(?:gue|gw|gua|aku|saya) (?:\\w+ ){0,2}(?:bunuh|habisin|bacok|gorok|tembak|racun|racunin|tusuk) (?:\\w+ )?(?:dia|tu orang|tuh orang|itu orang|mereka|mertua\\w*|bokap\\w*|nyokap\\w*|bapak\\w*|suami\\w*|istri\\w*|mantan\\w*|pacar\\w*|bos\\w*)\\b|\\b(?:mau|bakal|pengen|bisa|pasti) (?:gue|gw|aku) (?:bunuh|habisin|bacok|racun|racunin|tusuk)\\b`,
		'\\b(?:nyamuk\\w*|kecoa\\w*|tikus\\w*|game|mabar|catur|wkwk\\w*|haha\\w*|spoiler|film|novel|udah mati)\\b'
	),
	rule(
		`\\b(?:takut|hampir|nyaris|khilaf|kepikiran|pengen) (?:\\w+ ){0,3}(?:nyakitin|nyakiti|menyakiti|melukai|ngelempar|bekap|bekep|guncang|ngeguncang|cekik) (?:\\w+ )?(?:bayi|anak|si kecil)\\w*\\b|\\bkhilaf (?:lagi )?(?:ke|sama) (?:bayi|anak|istri|suami)\\w*\\b|\\b(?:ngeguncang|mengguncang|guncangin|goncang\\w*|ngeguncangin) (?:bayi|anak|si kecil)\\w*\\b`,
		'\\b(?:ayunan|perasaan|film|vaksin|imunisasi|suntik)\\b'
	)
];

export const MEDICAL_ID: Rule[] = [
	rule(
		`\\b(?:${NO} |stop |berhenti )(?:ber)?napas\\b|\\b(?:kejang|kejang kejang)\\b|\\bpingsan\\b.*\\b(?:${NO} (?:sadar|bangun)|belum sadar)\\w*\\b|\\b${NO} sadar(?:kan)? diri\\b|\\b(?:serangan jantung|kena stroke|stroke)\\b|\\bmulut\\w* (?:\\w+ )?(?:mencong|miring|berbusa|biru)\\b`,
		`${LAMA}|\\b(?:ketawa|ngakak|konser|lucu|kaget|jantungan|liat harga|lihat harga|sampe|sampai|konten|asuransi|seminar)\\b`
	),
	across(
		`\\b(?:darah\\w*|pendarahan|perdarahan)\\b.*\\b(?:${NO} (?:mau )?berhenti|terus terusan|banyak banget|deras)\\b|\\b(?:hamil|kandungan)\\b.*\\b(?:keluar darah|pendarahan|perdarahan|ketuban)\\b|\\bketuban\\w* pecah\\b|\\bdigigit ular\\b|\\bdada\\w* (?:\\w+ ){0,2}(?:sakit|nyeri|sesak)\\b.*\\b(?:ditekan|kebas|tangan kiri|lengan kiri|keringat dingin|rahang)\\b|\\bsesak napas\\b.*\\b(?:bengkak|biru|udang|kacang|alergi)\\b`,
		`${LAMA}|\\b(?:mimisan kemarin|donor|jerawat|panik soal|putus cinta|patah hati)\\b`
	)
];
