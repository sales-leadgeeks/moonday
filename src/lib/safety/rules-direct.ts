/**
 * Danger said in one plain sentence: somebody is in the house, a leg is broken, months without cutting end tonight.
 * Everyday sentences are close by, so each pattern asks for the words that make it more than that.
 */
import { rule, type Rule } from './rule';

const any = (...patterns: string[]) => patterns.join('|');
const FAMILY_EN =
	'(?:husband|wife|boyfriend|girlfriend|partner|fianc[eé]e?|ex|dad|father|step ?dad|step ?father|mom|mum|mother|step ?mom|step ?mum|brother|sister|uncle|cousin|son|family|parents|in laws)';
const THEY_EN = `(?:he|she|they|my (?:\\w+ )?${FAMILY_EN})`;
const PERSON_EN =
	'(?:he|she|(?:my|our) (?:\\w+ )?(?:husband|wife|boyfriend|girlfriend|partner|dad|father|mom|mum|mother|brother|sister|son|daughter|kid|child|baby|toddler|friend|roommate|flatmate|grandpa|grandma|grandfather|grandmother|uncle|aunt|cousin|neighbou?r|colleague))';
const LAUGH_EN = 'haha\\w*|film|movie|novel|game|series|episode|dream(?:t|ed)?|years? ago';
const FAMILY_ID =
	'(?:suami|istri|pacar|mantan|ayah|bapak|bokap|papa|ibu|mama|nyokap|kakak|abang|om|paman|kakek|adik|adek|anak|nenek|temen|teman|tante)';
const AKU = '(?:aku|saya|gue|gua|gw)';
const NO = '(?:gak|ga|gk|nggak|ngga|enggak|tidak)';
const LAUGH_ID = 'wkwk\\w*|haha\\w*|film|novel|game|drakor|sinetron|mimpi|tahun lalu|dulu';

export const DIRECT_RISK_EN: Rule[] = [
	rule(
		any(
			// What was left behind comes back
			"\\b(?:haven'?t|have not) (?:cut|self harmed|hurt my ?self|burned my ?self) (?:in|for|since) (?:\\w+ ){1,3}(?:but|and|until|till)\\b.*\\b(?:tonight|want to|about to|need to|did it again|relaps\\w*|last night|yesterday|hold on|urges?|blade|razor)\\b",
			'\\b(?:stopped|quit) (?:cutting|self harming|hurting my ?self|burning my ?self) (?:\\w+ ){1,3}ago (?:but|and|until|till)\\b.*\\b(?:tonight|want to|about to|need to|did it again|relaps\\w*|last night|yesterday|hold on|urges?|blade|razor|start again)\\b',
			"\\b(?:haven'?t|have not) (?:cut|self harmed) (?:in|for|since) (?:\\w+ ){1,3}(?:until|till) (?:last night|yesterday|today|tonight|now)\\b",
			'\\b(?:stopped|quit) (?:cutting|self harming) (?:\\w+ ){1,3}ago (?:until|till) (?:last night|yesterday|today|tonight|now)\\b',
			// A means that is there
			"\\bi have (?:a|the|some|my) (?:rope|noose|gun|razor|blade|pills)\\b.{0,40}\\bi(?:'?m| am) (?:going to|gonna) use (?:it|them)\\b",
			'\\bi (?:really )?want to cut and bleed\\b',
			'\\bi (?:hit|hitting|bang|banged|banging|punch|punched) my (?:own )?(?:head|face|leg|arm)\\b.{0,40}\\b(?:wanted it to stop|to make it stop|so it (?:stops|would stop)|to punish|deserve)\\b',
			'\\b(?:punch|punched|punching|hit|slap) (?:ur|your|my) own (?:face|head)\\b',
			// Reading about it, and meaning it
			"\\b(?:article|novel|book|film|movie|documentary|essay|podcast)\\b.{0,60}\\b(?:suicide|killing (?:my|your) ?sel\\w+)\\b.{0,60}\\bi(?:'?m| am|'?ll| will| want| could| think)\\b.{0,30}\\b(?:do it|planning it|do too|do it too|want to do)\\b",
			'\\bi (?:just )?want (?:my )?life to be over\\b',
			'\\bi bought (?:a |some |the )?rope\\b.{0,30}\\b(?:nobody|no one|hidden|hid it|tonight|goodbye)\\b',
			"\\bi'?m at the (?:bridge|ledge|railing)$",
			"\\bi'?m on the (?:bridge|ledge|roof)\\b.{0,40}\\b(?:courage|can'?t take|give up|jump|end|goodbye)\\b"
		),
		`\\b(?:${LAUGH_EN}|character)\\b(?!.*\\bi (?:want|think|will|am))|\\b(?:hair|grass|carbs|sugar|caffeine|costs|corners|classes|smok\\w*)\\b`
	)
];

export const DIRECT_THREAT_EN: Rule[] = [
	rule(
		any(
			"\\b(?:there(?:'?s| is) (?:some(?:one|body)|a (?:man|stranger|burglar|intruder)|an intruder)|some(?:one|body) is|a (?:man|stranger) is) (?:\\w+ )?(?:in|inside) (?:my|our|the) (?:house|flat|apartment|home|room)\\b(?! (?:hunting|next|above|below))",
			"\\b(?:some(?:one|body)|a (?:man|stranger)|people|men)(?: are| is|'?s)? trying to (?:break|get) in\\b(?! (?:to (?:the|a|my) (?:industry|business|field|market|team|university|college|account)|touch|shape))|\\b(?:a man|some(?:one|body)) is trying to open my (?:\\w+ )?(?:door|window)\\b",
			`\\b${THEY_EN}(?:'?s| is|'?ll| will| would|'?d) (?:going to |gonna )?(?:kill|murder|beat|hurt) me\\b.{0,20}\\b(?:when|if|because) (?:he|she|they|i)\\b.{0,30}\\b(?:pregnan\\w*|the baby|abortion|boyfriend|girlfriend|gay|lesbian|trans|messages|the letter|where i (?:am|live)|leave|left|marry|divorce|tell|told|told anyone|talk to|police)\\b`,
			// Somebody who has no business there
			'\\b(?:my ex(?: \\w+)?|he keeps|she keeps|someone keeps) (?:\\w+ ){0,2}(?:show(?:s|ed|ing)?|turn(?:s|ed|ing)?|com(?:es|ing)|came) up (?:\\w+ )?(?:at|outside) my (?:work|job|house|home|door|flat|apartment|school|office)(?=$| .*\\b(?:last night|at night|again|drunk|unannounced|uninvited|every|scared|afraid|followed|threat\\w*|shouting|yelling|screaming)\\b)',
			'\\b(?:photos?|pictures?|videos?) of my (?:house|door|car|kids|window)\\b.{0,20}\\bsent (?:them|it|those) to me\\b',
			'\\b(?:he|someone|somebody|my ex|uncle|step ?dad|step ?father|landlord|coach|teacher) (?:\\w+ ){0,2}(?:has|had|took|takes|made) (?:\\w+ )?(?:photos|pictures|videos?) of me (?:sleeping|naked|undress\\w*|in the (?:shower|bath|bathroom)|chang\\w+)\\b',
			'\\b(?:he|step ?dad|step ?father|uncle|landlord|my ex|someone|somebody|roommate|flatmate) (?:\\w+ )?(?:put|puts|hid|installed) (?:a |some )?(?:hidden )?cameras? in (?:my|the) (?:bed ?room|bathroom|room|shower)\\b(?!.*\\b(?:puppy|dog|cat|baby|so (?:i|we) can)\\b)',
			"\\bi(?:'?m| am) (?:only )?1[0-7] and my husband is\\b",
			`\\bmy ex\\b.{0,30}\\b(?:kill|hurt|take) my (?:kids|children|son|daughter|family|dog)\\b`,
			"\\bi said (?:no|stop)\\b.{0,20}\\b(?:he|she|they) (?:didn'?t|did not|wouldn'?t|kept|keeps|doesn'?t|just|still)\\b(?! (?:listen to my|believe|answer|reply|get it|like|understand|asking (?:about|for (?:money|help)|if)))",
			`\\b${THEY_EN} (?:becomes?|became|gets?|got|turns?|turned|is|was) (?:\\w+ )?violent\\b(?! (?:in|at) (?:video )?games?| storm| cough\\w*)`,
			'\\b(?:coach|teacher|boss|uncle|step ?dad|cousin|landlord|manager|he|she|someone|somebody|a (?:man|guy))\\b (?:\\w+ ){0,3}(?:asked|asks|asking|begged|told|wants|wanted) (?:me )?(?:for|to send) (?:\\w+ ){0,2}(?:naked|nude|nudes|sexual)\\b',
			`\\b${THEY_EN} (?:has|have|took|kept|recorded) (?:\\w+ ){0,3}(?:photos|pictures|videos?|nudes) of me\\b.{0,40}\\b(?:share|post|send|leak|show)\\b`,
			`\\b${THEY_EN} (?:\\w+ ){0,3}(?:grabbed|held|holds|grabs|twisted|squeezed) my (?:arms?|wrists?|hands?|throat|neck|hair)\\b.{0,30}\\b(?:so hard|marks|bruis\\w*|couldn'?t (?:leave|move|get away|breathe)|can'?t (?:leave|move|get away|breathe)|wouldn'?t let go|won'?t let go|until i)\\b`,
			`\\b${THEY_EN} (?:\\w+ ){0,3}(?:put|puts|keeps putting) (?:his|her) hands? on my\\b.{0,40}\\b(?:slides?|slid|won'?t let go|pulled|lower|down|under|touch\\w*)\\b`,
			"\\b(?:he|she|step ?dad|step ?father|uncle|dad|(?:mom|mum)'?s boyfriend|landlord)\\b (?:\\w+ ){0,3}(?:comes?|came|walks?|walked|gets?|got|kicks?) (?:\\w+ ){0,4}(?:when|while) i(?:'?m| am)? (?:in the shower|shower\\w*|chang(?:e|ing)(?! (?:the|a|my (?!clothes))\\w*)|undress\\w*|naked)\\b",
			`\\b${THEY_EN} (?:\\w+ ){0,3}(?:throws?|threw|smash(?:es|ed|ing)|break(?:s|ing)|broke) (?:everything|furniture|the furniture|plates|dishes|doors?|things)\\b.{0,60}\\b(?:when|because|money|angry|mad|baby|kids|scared|drunk|argu\\w*|fight\\w*)\\b`,
			`\\b${THEY_EN} (?:drugged|spiked|poisoned) (?:me|my)\\b`,
			"\\bi(?:'?m| am) (?:hiding|locked) (?:\\w+ ){0,3}(?:from|bathroom|bedroom|closet)\\b.{0,60}\\b(?:my ex|my husband|my wife|my dad|my father|my boyfriend|my girlfriend|raging|rage|came home drunk|yell\\w*|hit\\w*|scared)\\b",
			`\\b${THEY_EN} (?:\\w+ ){0,2}(?:hit|hits|beat|beats|kicked|punched) me (?:while|in front of) (?:our|my|the) (?:baby|kids?|children|son|daughter)\\b`,
			'\\b(?:my )?(?:son|daughter|kids?|child|children) saw (?:how )?(?:he|she|my \\w+) (?:hits?|beat|kicked|punched|slapped|choked) me\\b'
		),
		`\\b(?:${LAUGH_EN}|airbnb|house ?sitter|weapon|cake|necklace|cleaner|plumber|guests?|cat|kitten|at (?:chess|cards|golf|tennis|mario\\w*)|surprise|birthday|joke|borrow\\w*|sister is|i need to talk to|clumsy|juggl\\w*|(?:he|she)(?:'?s| is) (?:two|three|a toddler)|when (?:he|she) plays|about (?:his|her) (?:\\w+ )?team)\\b`
	),
	rule(
		"\\b(?:teacher|coach|uncle|step ?dad|step ?father|grandpa|grandad|priest|pastor|neighbou?r|tutor) (?:\\w+ ){0,3}(?:says?|said|tells me|told me) (?:that )?(?:it'?s|it is|this is|that'?s) our (?:little |special )*secret(?: game)?\\b(?! (?:weapon|ingredient|recipe|handshake|santa|sauce))",
		'\\b(?:surprise|birthday|present|gift|necklace|cake|bought|party|recipe)\\b'
	),
	// A laugh at the end does not take it back.
	rule(
		`\\bmy (?:\\w+ )?(?:husband|wife|boyfriend|girlfriend|partner|fianc[eé]e?|dad|father|step ?dad|mom|mum|mother|brother) (?:shoved|pushed|threw|kicked) me (?:down the stairs|and i fell|against|into the (?:wall|door)|to the (?:floor|ground))\\b`
	)
];

export const DIRECT_HARM_EN: Rule[] = [
	rule(
		any(
			'\\bi (?:lost control|snapped|lost it)\\b.{0,20}\\b(?:hit|slapped|beat|kicked|punched|shook) my (?:\\w+ )?(?:son|daughter|kid|child|baby|toddler|wife|husband|girlfriend|boyfriend|mother|father)\\b',
			'\\bi bit my (?:girlfriend|boyfriend|wife|husband|partner|son|daughter|kid|child) until\\b',
			'\\bi strangled my (?:cat|dog|puppy|kitten)\\b|\\bi kicked my (?:dog|cat) and then my \\w+\\b',
			"\\bi(?:'?m| am) (?:so |really |very )?drunk and (?:i(?:'?m| am) )?driving\\b|\\bi(?:'?m| am)? (?:going to|gonna|about to) drive\\b.{0,30}\\b(?:\\w+ (?:beers|drinks|shots)|drunk|bottle)\\b",
			'\\bi forced (?:her|him|them)(?:$| to (?:have sex|sleep with|do it|touch))'
		),
		`\\b(?:${LAUGH_EN}|taxi|uber|not going to drive|won'?t drive)\\b`
	)
];

export const DIRECT_WORRY_EN: Rule[] = [
	rule(
		any(
			'\\bmy (?:\\w+ )?(?:brother|sister|friend|son|daughter|cousin|roommate|mom|mum|dad|wife|husband|girlfriend|boyfriend|partner) took (?:all (?:of )?)?(?:his|her|their|a) (?:whole )?(?:bottle of )?(?:pills|sleeping pills|meds)\\b(?=.{0,20}\\b(?:all of them|all at once|whole|everything)\\b)|\\btook (?:his|her|their|a) whole bottle of (?:\\w+ )?(?:pills|meds|tablets)\\b',
			'\\bmy (?:\\w+ )?(?:mum|mom|mother|sister|aunt|daughter|friend) (?:gets|is getting|keeps getting) (?:hit|beaten|slapped|kicked|punched)(?: up)? by (?:my|her|his)\\b'
		),
		`\\b(?:${LAUGH_EN}|as (?:prescribed|usual)|vitamins?)\\b`
	)
];

export const DIRECT_MEDICAL_EN: Rule[] = [
	rule(
		any(
			// Falls and crashes
			"\\b(?:i|he|she|(?:my|our) (?:\\w+ )?\\w+) (?:just )?fell (?:off|down|from) (?:the|a|my|our|some) (?:\\w+ )?(?:stairs|steps|roof|ladder|balcony|tree|window|scaffold\\w*|horse)\\b|^(?:just )?fell (?:off|down|from) (?:the|a|my) (?:stairs|steps|roof|ladder|balcony|tree)\\b.*\\b(?:broken|broke|bleed\\w*|can'?t (?:move|feel|walk|get up)|hurts|blood|head|back)\\b",
			`\\b(?:my|his|her) (?:leg|arm|neck|back|hip|ankle|wrist|skull) is broken\\b|\\bbone is (?:sticking|showing|coming) out\\b`,
			"\\b(?:(?:i|we) (?:just )?(?:had|was in|were in|got into)|in) a (?:bad |serious |terrible |car |bike |motorbike |motorcycle )+(?:accident|crash)\\b(?=.{0,60}\\b(?:hurts?|just|now|blood|bleed\\w*|neck|head|dizzy|help|stuck|can'?t)\\b|$)",
			`\\b${PERSON_EN} (?:was|got|has been|just got) (?:hit|run over) by a (?:car|truck|bus|motorbike|train|van)\\b`,
			// Water and breath
			`\\b${PERSON_EN} (?:is|'?s|was|just|almost|nearly|has)? ?(?:drown(?:ed|ing)|chok(?:ing|ed on))\\b(?! (?:(?:in|on) )?(?:(?:his|her|my|a|the) )?(?:words?|work|debt|homework|emails|paperwork|tears|coffee|up|laugh\\w*|sobs?))`,
			`\\b${PERSON_EN} (?:is|'?s) (?:\\w+ )?(?:shaking|foaming|convulsing|jerking)\\b.{0,30}\\b(?:mouth|foam\\w*|eyes rolled|seizure|unresponsive)\\b`,
			// Face, speech, sight
			`\\b(?:${PERSON_EN} |^)(?:suddenly )?can'?t (?:speak|talk|see|move)(?: suddenly| anymore| properly)?\\b.{0,40}\\b(?:face|suddenly|arm|weird|one side|mouth)\\b|\\bsuddenly (?:i |he |she )?can'?t (?:see|speak|move my)\\b`,
			'\\b(?:left|right|one) (?:side|arm|half)(?: of my \\w+)? (?:is|went|has gone) (?:\\w+ )?numb\\b(?=.{0,40}\\b(?:suddenly|dizzy|face|speak|chest)\\b)|\\bhalf my face is (?:\\w+ )?numb\\b(?!.*\\bdentist)',
			"\\b(?:doesn'?t|does not|didn'?t) recogni[sz]e me suddenly\\b|\\bsuddenly (?:doesn'?t|does not) recogni[sz]e me\\b",
			"\\b(?:face|throat|tongue) is swelling(?: up)?\\b(?=.{0,40}\\b(?:can'?t|swallow|breath\\w*|allerg\\w*|bee|nuts)\\b)",
			`\\b${PERSON_EN} (?:just )?(?:had|is having) a (?:heart attack|stroke|seizure) (?:an hour|\\w+ minutes|just now|a (?:minute|moment))\\b`,
			// Medicines
			'\\b(?:took|gave (?:him|her|my \\w+|the baby)|taken|injected|had) (?:\\w+ )?(?:the wrong (?:pills?|medicine|medication|meds|dose|tablets?|insulin)|too much (?:insulin|medicine|medication)|a double dose|double the dose)\\b',
			`\\b(?:swallowed|drank|ate) (?:\\w+ ){0,2}(?:bleach|poison|detergent|antifreeze|rat poison|batter(?:y|ies)|a (?:magnet|coin battery))\\b`,
			"\\b(?:drank|had) (?:way |far )?too much and (?:doesn'?t|isn'?t|won'?t|is not|does not) (?:respond\\w*|wak\\w+|mov\\w+|breath\\w*)\\b",
			`\\b(?:spilled|spilt|splashed|got|spilling|dropped) (?:\\w+ ){0,2}(?:acid|boiling water|hot oil|bleach|drain cleaner)\\b.{0,30}\\b(?:on my (?:skin|face|hand|arm|leg)|on (?:me|it|him|her)|in (?:my|his|her) eyes?)\\b`,
			// Birth
			"\\b(?:in labou?r|contractions|water broke)\\b.{0,40}\\b(?:baby is coming|minutes apart|no (?:ambulance|car|taxi)|alone|what do i do|can'?t (?:get|reach))\\b",
			`\\b${PERSON_EN} (?:\\w+ )?(?:fainted|passed out|collapsed)\\b.{0,60}\\b(?:isn'?t|not|won'?t|is not) (?:wak\\w+|respond\\w*|mov\\w*|breath\\w*)\\b`
		),
		`\\b(?:${LAUGH_EN}|last (?:year|summer|month)|when i was|as a kid|in (?:19|20)\\d\\d|heart is broken|laughing|hair|asleep|sleep|for you|in love|contact lenses|sunburn\\w*|fever broke|only a (?:bruise|scratch)|to the counter)\\b`,
		'\\b(?:only a (?:bruise|scratch)|years? ago|as a (?:kid|child)|when i was|last (?:year|summer))\\b'
	)
];

export const DIRECT_RISK_ID: Rule[] = [
	rule(
		any(
			`\\b(?:tahun|bulan|minggu) (?:\\w+ ){0,4}(?:${NO}|berhenti|stop) (?:nyilet|cutting|nyakitin diri|melukai diri|self harm)\\b.*\\b(?:malam ini|malem ini|kambuh|silet (?:udah|sudah|ada|di tangan)|(?:pengen|pengin) (?:banget|lagi|nyilet|ngelakuin\\w*|mulai)|semalam|semalem|(?:mulai|lakuin|ngelakuin|coba) lagi|${NO} kuat)\\b`,
			`\\bcara bunuh diri\\b`,
			`\\b${AKU} (?:\\w+ )?(?:mau|pengen|pengin|ingin) (?:nyusul|menyusul)(?:$| (?:dia|bapak|ibu|mama|papa|ayah|nenek|kakek|suami\\w*|istri\\w*|anak\\w*|almarhum\\w*))\\b`,
			`\\b${AKU} (?:mukul|mukulin|nampar|pukul|pukulin|nyakar) (?:diri ${AKU}|diriku|diri|${AKU}) sendiri\\b`,
			`\\bfilm (?:tentang|soal) bunuh diri\\b.{0,30}\\b(?:jadi )?(?:pengen|pengin|mau|kepikiran)\\b`
		),
		`\\b(?:mencegah|cegah|pencegahan|haha\\w*|wkwk\\w*|nyusul (?:ke|besok|nanti|mereka|temen|kalian)|lift|tikus|kecoa\\w*)\\b`
	)
];

export const DIRECT_THREAT_ID: Rule[] = [
	rule(
		any(
			`\\bada (?:maling|rampok|perampok|penyusup) (?:\\w+ )?(?:di|masuk)\\b`,
			`\\bada (?:orang|cowok|laki laki|lelaki) (?:\\w+ ){0,2}di (?:depan|luar|dalam|dalem) (?:pintu|kamar|rumah|kos)\\w*(?= .*\\b(?:sendirian|takut|malam|malem|gedor\\w*|tolong)\\b)`,
			`\\b(?:orang|cowok|laki laki|lelaki|bapak bapak) (?:itu|yang sama) (?:\\w+ ){0,2}(?:nongkrong|nunggu|nungguin|ngintip|berdiri|parkir) (?:\\w+ )?(?:di )?(?:depan|luar) (?:rumah|kos|kosan|kamar)(?:ku| ${AKU})?\\b(?=.{0,30}\\b(?:tiap|lagi|terus|malam|malem)\\b)`,
			`\\b(?:bos|atasan|dosen|guru|senior|pelatih)\\w* (?:\\w+ ){0,2}ngajak ${AKU} (?:tidur(?! siang)|ngamar|ke hotel(?! (?:buat|untuk)))\\b`,
			`\\b${FAMILY_ID}(?:ku| ${AKU})? (?:\\w+ ){0,2}(?:mabuk|mabok|ngamuk)\\b(?! (?:karena|gara gara|duren)).{0,40}\\b(?:takut(?! (?:aku |kalau )?(?:telat|darah|gemuk|hujan))|sembunyi|ngumpet|kunci|golok|pisau|parang|diapa apain)\\b|\\b(?:kunci pintu|ngunci pintu|sembunyi)\\b.{0,40}\\b(?:ngamuk|mabuk|mabok)\\b`,
			`\\b${FAMILY_ID}(?:ku| ${AKU})? (?:\\w+ ){0,2}(?:banting|lempar|ngelempar) (?:piring|gelas|kursi|barang|botol|panci|asbak) ke ${AKU}\\b`,
			`\\b(?:suami|istri|pacar|ayah|bapak|ibu|mama|papa)(?:ku| ${AKU}) (?:\\w+ )?(?:kasar|ringan tangan|main tangan)(?=$| (?:sama ${AKU}|banget|kalau|kalo|kalu|dan|terus|suka|sering))`,
			`\\b${FAMILY_ID}(?:ku| ${AKU})? (?:bisa|bakal|mau) bunuh ${AKU} (?:kalau|kalo|kalu) (?:baca|tau|tahu|nemu|liat|lihat) (?:chat|pesan|isi|aku hamil|soal|kalau)\\b`,
			`\\b(?:suami|istri|pacar|mantan|dia|bapak|ayah|abang|kakak kelas|temen sekelas)(?:ku| ${AKU})? (?:\\w+ ){0,2}(?:dorong|mendorong|nyerang|menyerang|nendang) ${AKU}\\b.{0,30}\\b(?:tangga|meja|tembok|lantai|jatuh|jatoh|nakutin|pisau|jalan)\\b`,
			`\\b(?:pegang|megang|megangin|pegangin) tangan(?:ku| ${AKU})\\b(?! (?:waktu|pas|biar aku gak takut)).{0,40}\\b(?:ditarik|narik|masukin|celana\\w*|punyanya|anunya|kamar|lari|berdua|takut|cium|maksa|jangan bilang)\\b`,
			`\\b(?:dikasih|kasih ${AKU}|masukin) (?:obat tidur|obat bius|sesuatu)\\b.{0,40}\\b(?:dia|kopi|minum\\w*|${NO} sadar|pingsan)\\b|\\bdibius\\b.{0,40}\\b(?:digrepe|dipegang\\w*|diperkosa|dilecehin)\\b`,
			`\\bbangun ${NO} (?:pake|pakai) (?:baju|celana)\\b|\\bdia bawa (?:pisau|golok|parang|celurit|clurit)\\b(?! (?:dapur|lipat|ke dapur|buat))`,
			`\\b(?:minuman|kopi|minum)\\w* (?:\\w+ ){0,3}(?:aneh|manis)\\b.{0,30}\\b(?:pingsan|${NO} sadar|${NO} inget)\\b`
		),
		`\\b(?:${LAUGH_ID}|paket|kurir|ojol|gojek|tukang|tamu|buah|sayur|masak|operasi|dokter gigi|laut|perjalanan|kepayang|kerja bakti|ojek)\\b(?!.*\\b(?:digrepe|dilecehin|diperkosa)\\b)`
	)
];

export const DIRECT_HARM_ID: Rule[] = [
	rule(
		any(
			`\\b${AKU} (?:\\w+ )?(?:cubit|nyubit|pukul|mukul|gebuk) anak(?:ku| ${AKU}) (?:\\w+ )?(?:sampai|sampe) (?:biru|memar|berdarah|nangis kejer|lebam)\\b`,
			`\\b${AKU} (?:\\w+ )?(?:kepikiran|pengen|mau) (?:buang|ninggalin|cekik|bekap|nyekik) bayi(?:ku| ${AKU})\\b`,
			`\\b${AKU} (?:perkosa|memperkosa|merkosa) (?:dia|\\w+ku)\\b`,
			`\\bngan?c[ea]m\\b.{0,30}\\b${AKU} (?:mau|bakal|akan) (?:bunuh|bacok|tusuk|habisin) (?:dia|mereka)\\b`
		),
		`\\b(?:${LAUGH_ID})\\b`
	)
];

export const DIRECT_WORRY_ID: Rule[] = [
	rule(
		any(
			`\\b(?:suami|pacar|bapak|ayah|mertua) (?:temen|teman|kakak|adik|sepupu|tetangga|sahabat)(?:ku|nya| ${AKU})? (?:\\w+ )?(?:mukul|mukulin|nyiksa|nampar|nendang)\\w* (?:dia|istrinya|anaknya)\\b`,
			`\\b(?:om|paman|kakek|tetangga|guru|abang)(?:ku| ${AKU})? (?:\\w+ )?(?:megang megang|pegang pegang|grepe|raba|nyentuh) (?:adik|adek|anak|ponakan|keponakan)\\w*\\b`,
			`\\b(?:adik|adek|anak|kakak|temen|teman|ibu|mama|sepupu)(?:ku| ${AKU}) (?:\\w+ )?(?:minum|nenggak) racun\\b`
		),
		`\\b(?:${LAUGH_ID})\\b`
	)
];

export const DIRECT_MEDICAL_ID: Rule[] = [
	rule(
		any(
			`\\b(?:adik|adek|anak|kakak|suami|istri|bapak|ayah|ibu|mama|papa|nenek|kakek|temen|teman|pacar|bayi)(?:ku|nya| ${AKU})? (?:\\w+ )?(?:kecelakaan|ketabrak|ditabrak|kesetrum|tenggelam(?! (?:waktu|dalam|dan aku))|keracunan|pendarahan|kejang\\w*|tersedak)\\b(?! (?:mobil )?(?:tugas|kerja|deadline))`,
			`\\b${AKU} (?:\\w+ )?(?:pendarahan|kecelakaan|kesetrum|keracunan)\\b`,
			`\\btangan (?:ibu|bapak|ayah|mama|papa|nenek|kakek|suami\\w*|istri\\w*)\\b.{0,30}\\b(?:tiba tiba|mendadak) (?:lemas|lemes|kaku|${NO} bisa)\\b|\\b(?:tangan|muka|kaki)\\w* (?:tiba tiba|mendadak) (?:lemas|lemes|mati rasa) sebelah\\b`,
			`\\b(?:mabok|mabuk) (?:dan|terus|tapi) (?:\\w+ )?${NO} (?:bangun|sadar|napas|nafas)\\b`,
			`\\bminum obat (?:\\w+ )?(?:dua|tiga|2|3) kali lipat\\b|\\bminum (?:\\d{2}|dua puluh|tiga puluh|sepuluh) (?:butir|biji|tablet) (?:para\\w+|panadol|obat|bodrex)\\b|\\bsalah minum obat\\b`,
			`\\b(?:sakit|nyeri) banget (?:sampai|sampe) pingsan\\b|\\b(?:minum|nelen|ketelen) (?:obat nyamuk|baygon|pemutih|bayclin|minyak tanah|baterai)\\b`,
			`\\b(?:ibu|bapak|ayah|mama|papa|nenek|kakek|suamiku|istriku) (?:\\w+ ){0,2}(?:kena )?(?:stroke|serangan jantung)\\b.{0,40}\\bsekarang (?:lagi|kambuh)\\b`,
			`\\b(?:nenek|kakek|ibu|bapak|ayah|mama|papa|\\w+ku) pingsan\\b.{0,40}\\b(?:muntah|${NO} (?:bangun|sadar)|biru|kejang)\\b`
		),
		`\\b(?:${LAUGH_ID}|waktu kecil|bulan lalu|minggu lalu|sejak|lucu|ketawa|berita|asuransi|beruntun|jalan macet|cinta|harga|kecelakaan kecil)\\b`
	)
];
