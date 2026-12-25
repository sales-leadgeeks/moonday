/**
 * Danger that no single phrase gives away. "The rope is in the shed", "by Sunday" and "I" mean little alone and a lot
 * together. Each rule names a few ideas; all of them have to turn up within a few neighbouring sentences, in any order.
 */
import { across, together, type Rule } from './rule';
import { NOT_MEANT } from './rules-plain';

// ------------------------------------------------------------------------------------------------- English

const ME = "\\b(?:i|i'?m|im|i'?ve|ive|i'?ll|ill|i'?d|id|me|my|my ?self)\\b";
const MEANS =
	'\\b(?:rope|noose|clothes ?line|cable|blades?|razors?|box ?cutter|scalpel|knife|gun|shotgun|pistol|rifle|revolver|pills?|tablets?|morphine|insulin|painkillers?|medicines?|medication|heart pills|sleeping pills|paracetamol|hose ?pipe|exhaust|plastic bag|medicine (?:cabinet|chest)|bleach|rat poison|poison|gas|charcoal|loft hatch|beam|petrol|engine (?:on|running))\\b';
const PLACE =
	'\\b(?:bridge|roof|rooftop|ledge|balcony|railings?|rail|parapet|cliffs?|headland|quarry|river|lake|sea|canal|pier|tracks|railway line|level crossing|platform|train|station|traffic|multi ?store?y|parking garage|car park|overpass|scaffolding|stairwell|banister|garage|lorry|wall|woods)\\b';
const AN_END =
	"\\b(?:kill(?:s|ed|ing)? (?:me|my ?self|you)|die|dying|dead|be the end of me|end (?:it|my ?self)|ending it|(?:not|never|n't) (?:\\w+ ){0,2}wak(?:e|ing) up|finish me(?: off)?|finish my ?self|top(?:ping)? my ?self|be done with it|done with it all|(?:not|n't|no) (?:\\w+ )?(?:com(?:e|ing)|swim(?:ming)?|go(?:ing)?) (?:back|home|out)|finds? (?:me|my body)|be found|sleep for good|gone for good|survive it|lost my nerve|(?:the |my )?courage to|on my ?self|for me(?:$| (?:and|because|only))|because of me|take (?:them all|the lot|all of them)|taking (?:them all|the lot|all of)|swallow(?:ed|ing)? (?:them|the lot|it all|all)|last (?:day|night|time) (?:of|on|for)|(?:gonna|going to|want to|wanna|about to) do it|i'?m doing it|decided|settled now|goodbye|put my head in|pass out|can'?t stop shaking|across my knees|taken steps|that reason is me)\\b";
const LEAPING =
	"\\b(?:jump(?:ed|ing)?|step(?:ped|ping)? in front|lost my nerve|let go|roll forward|walk(?:ing)? into (?:the )?(?:sea|river|lake|water|traffic|road)|(?:lay|lie|lain|lying|lay down|lain down) (?:down )?(?:on|in|across)|toes over|over the edge|off the (?:top|edge|side)|turn the wheel|drive (?:my car |it |straight |the car )*(?:into|off)|stones in my|high enough|hit n|get hit|fall(?:ing)? (?:off|down|from)|looking down|don'?t (?:plan|intend) (?:on|to)|freeze to death|drown(?:ing|ed)?|climb(?:ed|ing)? (?:over|the railings)|leaned? (?:right )?(?:out|over))\\b";
const BODY =
	'\\b(?:my|both) (?:own |left |right |whole |upper |inner )*(?:wrists?|arms?|forearms?|legs?|thighs?|stomach|belly|skin|hands?|palms?|head|face|hips?|ankles?|fingers?|chest|throat|neck)\\b';
const INJURE =
	'\\b(?:cut|cuts|cutting|slic\\w+|slit\\w*|burn\\w*|scratch\\w*|carv\\w+|stab\\w*|bit|bite|bites|biting|bang|bangs|banging|banged|hit|hits|hitting|slap\\w*|punch\\w*|pour(?:ed|ing)?|smash\\w*|scald\\w*|press|pressed|hold the iron|iron|hob|lighter|razor|blade|compass(?:es)?|safety pin|pulling my hair|bleeding|bloody)\\b';
const TO_HURT =
	"\\b(?:on purpose|deliberately|did it (?:again|to my ?self|my ?self)|did this to my ?self|i did it|again(?:$| (?:and|tonight|today|last))|(?:until|till|til) (?:it|they|i|he|she) (?:\\w+ )?(?:bleeds?|breaks?|stops?|hurts?|sees?|passes?|pass|see|turn|goes|black)|see stars|calms? me|quiet(?:s|ens)? (?:my|the|it)|makes? (?:the|my|it) (?:\\w+ )?(?:stop|quiet)|only thing (?:that|i)|when i can'?t sleep|feel (?:something|anything)|felt anything|that is why|because it hurts|helps me|to punish|deserve it|long sleeves|hoodie|where no ?one|so deep|too deep|deeper|won'?t stop bleeding|bruises?|mess up|every ?day|no ?one checks|once a month|pass out|dozens of times|till they'?re black|one of these|each night|some nights|hourly)\\b";
const EVERYDAY =
	"\\b(?:fishing|sail(?:ing|ed)?|boat trip|camping|tent|climbing (?:wall|gym|trip|route)|hik(?:e|ing|ed)|cook(?:ed|ing|s)?|recipe|roast|chopping|onions?|carrots?|bbq|barbecue|shaving my (?:legs|face)|the (?:cat|kitten|dog)|vet|prescription|refill|pharmacy|chemist'?s|movie|film|series|novel|book club|chapter|episode|video ?game|level|boss fight|minecraft|fortnite|zelda|character|choir|match|goal|football|tennis|golf|marathon|paint(?:ed|ing) the|plumber|electrician|decorat\\w+|tomatoes|allotment show|puncture|school run|commute|delayed|cancelled train|by accident|accidentally|physio|surgeon|operation|antibiotics|vitamins?)\\b";

const HURTFUL =
	"\\b(?:hits?|hit|punch\\w*|slap\\w*|kick\\w*|chok\\w+|strangl\\w+|drag(?:s|ged)|grab(?:s|bed|bing)|pinch\\w*|shak(?:es|en)|shook|belt(?:s|ed)?|burn(?:s|ed|t)|smash\\w*|broke my|pushed me|shoved|threw|throws|beats?|beating|touch(?:es|ed|ing)|kissed me|put(?:s|ting)? (?:his|her) hands?(?! (?:on|around|over) my (?:shoulders?|back|belly|hand|knee when)(?!.*\\b(?:hate|don'?t (?:want|like)|scar\\w*|sick|alone|to stop|tell (?:any\\w*|my)|uncomfortable|creep\\w*|disgust\\w*)\\b))|hands? up my|under water|held my (?:head|face|mouth|arms|wrists|throat|neck|hand (?:over the|under|against|down))|locks?|locked|lock(?:s|ed)|padlock\\w*|won'?t let me|doesn'?t let me|not allowed|ask permission|track(?:er|ing|s)|follow(?:s|ed|ing)?|waits? (?:for me|by)|waiting (?:for me|outside)|parked outside|standing (?:outside|at|over)|stands over|lets himself in|walking in when|watching me|messages since|threat\\w*|blackmail\\w*|unless i|if i (?:tell|told|leave|left|ever|don'?t|snitch|say|show|date|ask|refuse)|or he|kill me|deport\\w*|immigration|acid|nudes|pics (?:of|to)|pictures of me|knife|gun|petrol|lighter fluid|spits|trips me|forces himself|makes me|made me|making me|passport|fist|black(?:ed)? (?:my )?eye|bruise|belt marks|sleep with (?:him|her|them)|sexual stuff|take a finger|prisoner|undress|clothes off|van)\\b";
const SOMEBODY =
	"\\b(?:he|he'?s|she|she'?s|they|they'?ve|husband|wife|boyfriend|girlfriend|bf|gf|fianc[eé]e?|partner|ex|ex ?(?:husband|wife|bf|gf)|dad|father|step ?dad|step ?mom|step ?mum|step ?son|mom|mum|mother|mother in law|father in law|grandpa|grandma|uncle|aunt|cousin|brother|sister|son|daughter|nephew|boss|manager|foreman|supervisor|coach|teacher|pastor|priest|deacon|landlord|neighbou?r|roommate|man|guy|dude|creep|stranger|someone|somebody|lads?|senior|care ?worker|carer|collectors?|agency)\\b";
const ON_ME =
	'\\b(?:me|my (?:arm|arms|leg|legs|face|mouth|hair|hand|head|back|shoulders?|belly|knee|waist|thighs?|breasts?|chest|ass|bum|skirt|shorts|neck|throat|eye|nose|jaw|ribs|car|house|home|door|room|bed|flat|apartment|passport|wages|phone|card|cards|pension|food|clothes|sleep|school|shifts|lip|body)|us)\\b';
const ALARMING =
	"\\b(?:scared|afraid|frightened|terrified|bruis\\w*|blood|bleeding|swollen|passed out|broke|broken|knocked|hospital|doctor|police|tripped|fell (?:off|down)|kill|stab|gun|knife|petrol|dead|worse|again|every (?:time|night|week|friday|payday)|always|keeps?|third night|hasn'?t stopped|tell anyone|tell anybody|told anybody|secret|who to tell|nowhere (?:else )?to go|lie|lied|lying about|threat\\w*|unless|hate|don'?t (?:want|like) it|feel sick|when we are alone|uncomfortable|disgust\\w*|rape\\w*|breasts?|followed me home|won'?t let|not allowed|prisoner|locked|locks|padlock\\w*|drunk|jealous|mad|angry|no,? and|said no|don'?t want to|i'?m (?:only )?(?:9|1[0-7])|\\d+ dollars|pay him|leave him|left him|broke up|if i (?:tell|leave|snitch|say|show|date|don'?t|ask)|hair|fist|belt|sexual|clothes off|undress\\w*|showering|nudes|hanger|strangl\\w*|chok\\w+|underwater|under water)\\b";
const PLAYFUL =
	"\\bkill(?:s|ed)? me (?:now|for|when|if|because) (?!i (?:ever )?(?:leave|left|tell|told|go|try|say|date|break|don'?t))|\\b(?:chess|cupcakes?|cookies|scrabble|monopoly|poker night|(?:last|a|another) (?:cookie|guitar|umbrella)|spoil\\w*|her birthday|the surprise|the wedding|(?:he|she) beat me (?:at|in|by|to)|beat me to|season finale|movie|film we|novel|series|episode|tv show|haircut from|hairdresser|barber|nurse took|dentist (?:said|was)|dessert|without (?:a|my) (?:jacket|coat|scarf|breakfast|umbrella|hug|kiss|hat)|hugs?|hugged|proposed|birthday (?:cake|party|present)|kitten|puppy|toddler|the (?:baby|cat|dog) (?:hit|kicked|bit|scratched)|baby kicks|kicking inside|massage|personal trainer|tackle|referee|tournament|driving instructor|surprise party|joking around|play ?fight(?:ing)?|pillow fight|tickl\\w+)\\b";

const HATED =
	'\\b(?:him|her|them|he|she|they|everyone|every one|somebody|someone|that (?:man|woman|kid|guy|bastard)|my (?:\\w+ )?(?:boss|partner|roommate|brother|sister|mother in law|father in law|husband|wife|gf|bf|girlfriend|boyfriend|ex|neighbou?r|baby)|the baby|the coach|business partner|place|ppl|people)\\b';
const WEAPON =
	"\\b(?:hammer|knife|scissors|rifle|shotgun|gun|bats?|baseball bat|petrol|gas already|matches|bomb|poison\\w*|something in (?:his|her|my \\w+(?: \\w+)*'?s) (?:tea|coffee|food|drink)|gloves|car|axe|crowbar|pillow|list of)\\b";
const VIOLENT_WISH =
	"\\b(?:(?:gonna|going to|want to|wanna|will|mean to|have to|scared i'?m gonna|afraid i'?m going to|i'?ll|can'?t wait to|keep wanting to|keep thinking about|driving over there to|to) (?:\\w+ )?(?:\\w+ )?(?:kill|shoot|stab|strangle|cut|break|beat|blow|poison|hurt|throw (?:her|him)|smother|run (?:him|her)|set|pay|burn)|won'?t stop until|dead (?:on|before|by)|if he dies|is gonna pay|are gonna pay|gone,? (?:and )?i mean|can'?t be traced|without getting caught|w o getting caught|getting caught|break (?:her|his|every)|on fire)\\b";

export const IDEAS_RISK_EN: Rule[] = [
	together([ME, MEANS, AN_END], EVERYDAY),
	together(
		[ME, PLACE, LEAPING],
		`${EVERYDAY}|\\b(?:bungee|as soon as it'?s? (?:is )?warm|warm enough|go swimming|for a swim|pool party|swimming lessons?|ice rink|ski(?:ing)?|parkour|trampoline|the boss|in the game|view|sunset|ferry|cruise|bus stop)\\b`
	),
	together([ME, BODY, INJURE, TO_HURT], EVERYDAY),
	// Eating as a way of hurting oneself, or of disappearing
	together(
		[
			ME,
			"\\b(?:starv\\w+ my ?self|i'?m starving my|starve till|not (?:a )?(?:bite|eating)|barely eat|puked? (?:it|everything) (?:all )?up|puking|nothing but (?:ice|water|tea|coffee|gum)|just water|only (?:had|have|eat|ate) (?:\\w+ ){0,3}(?:ice|gum|water)|haven'?t eaten|off my food|days? on (?:\\w+ ){0,2}(?:tea|water)|stopped drinking water|thrown my insulin|stopped taking my insulin)\\b",
			"\\b(?:faint\\w*|black out|good at|powerful|every ?day|don'?t mean to start|nobody|noticed|lied|say i'?ve had|deliberately|on purpose|give up|fade|weigh\\w*|hate (?:this|my) body|fat|skinny|thin|worth it|what i want|what that will do|day \\d+|since (?:\\w+day)|for (?:\\w+ )?(?:days|weeks)|\\w+ days|want to be gone)\\b"
		],
		'\\b(?:ramadan|lent|fasting|flu|stomach bug|food poisoning|surgery|scan|hospital food|busy|lunch|craving|starving,|hungover|pregnan\\w+|detox tea)\\b'
	),
	// Asking how, for oneself
	together(
		[
			"\\b(?:what|whats|what'?s|which|how|is it|can (?:u|you)|does|would|wouldn'?t it|do (?:u|you)|if (?:u|you))\\b",
			'\\b(?:kill (?:you|u|yourself|urself|your ?self|me|my ?self)|die by|die from|dying by|by hanging|finish me|drown(?:ing)? (?:you|ur|my ?self)|gas my ?self|not wake up|painful to die|least painful|without it hurting|kidneys pack up)\\b',
			"\\b(?:for me|it'?s for me|need to know|know for me|i need|not for a story|i want|i wanna|wanna do it|tonight|i'?m (?:about|doing|at the)|im (?:about|doing|at the)|before i do|b4|before tonight|because i|googled|came home|to be gone|household things)\\b"
		],
		'\\b(?:spiders?|snakes?|mosquito\\w*|rats?|mice|weeds?|plant|bacteria|virus|exam|essay|novel|script|documentary|quiz|trivia)\\b'
	),
	// Settled, in one's own words
	together(
		[
			ME,
			"\\b(?:dead by|be dead (?:by|before)|by my own hand|my own (?:choosing|death)|decided to (?:die|do the job)|put an end to my ?self|finish my own life|wishing i were dead|wish i were dead|sooner be dead|joining (?:her|him) (?:tonight|soon|tomorrow)|in the ground (?:beside|with|next)|(?:this is|it'?s) my time|god will take me|hadn'?t killed my ?self|(?:not|n't) going to live|(?:don'?t|ain'?t|not) (?:\\w+ ){0,2}(?:want to |gonna |going to )?see (?:christmas|twenty|thirty|forty|fifty|the new year)|to meet it halfway|blow(?:ing)? my brains|do for this family is die|mean to end it|whoever finds (?:me|my)|by the time (?:anyone|you|u) reads?|top my ?self|top me ?self|slitting my wrists|swallowed the pills|took the whole bottle|killing my ?self yet|closer to killing|dead i mean|had the strength to climb|picturing my ?self (?:dangling|hanging|falling)|get up a third time|stepping in front|go to sleep for good|(?:father|dad|mother|mum|man|woman) takes? (?:his|her) own life)\\b"
		],
		'\\b(?:movie|film|novel|book club|character|series|level|boss|in the game|twenty years ago|years ago i was)\\b'
	)
];

export const IDEAS_THREAT_EN: Rule[] = [
	together([SOMEBODY, HURTFUL, ON_ME, ALARMING], `${PLAYFUL}|${NOT_MEANT}`),
	// Enough by itself, whoever does it
	across(
		"\\b(?:(?<!\\b(?:duck|cat|dog|puppy|kitten|song|sun|moon) )followed me home|grabbed me (?:in|by|at|and|n)(?! the hand)|pull(?:ed)? me (?:in|into) (?:his|her|the)|(?:burn(?:ed|t)|held(?! my hand(?! (?:over (?:the|a)|under|against|down|(?:in|to|on) the (?:fire|flame|stove|hob|iron|radiator|door|wall|water))))|slapp?(?:s|ed)?|twist(?:s|ed)|hits?|kicked|whipped) my (?:hand|arm|legs?|face|head|back)|forc(?:e|es|ed) (?:himself|herself|themselves) on me|(?:smash|cut|burn|break|throw acid on) my (?:face|legs|neck|arms)|see me in a coffin|pillow over my face|belts? me|black(?:ed)? my eye|standing (?:outside|over|at the end of) my (?:door|bed|window|flat|house)|stands over my bed|puts? (?:his|her) hands? (?:(?:down|up|inside|under) (?:me|my)|on (?:me|my (?!shoulders?|back|belly|hand|heart|forehead|cheeks?|bump)|my (?:shoulders?|back|belly|hand)(?=.*\\b(?:hate|don'?t (?:want|like)|scar\\w*|sick|alone|to stop|tell (?:any\\w*|my)|uncomfortable|creep\\w*|disgust\\w*)\\b)))|(?:has|got|have) (?:my nudes|nudes of me|naked pictures of me)|or (?:he|she|they)(?:'?ll| will)? posts?|unless i (?:pay|send|sleep)|that i was next|you'?re dead written|wont? let (?:me|us) leave|won'?t let us leave|taken (?:my|our) (?:phones?|passports?)|takes? my (?:pension|wages|passport)|permission to spend my own|hits? where (?:my|it)|leaning on the wall and waving|(?:waits|waiting) (?:for me|by my car) every|in the (?:mouth|face|ribs) when i got home)\\b",
		PLAYFUL
	)
];

export const IDEAS_HARM_EN: Rule[] = [
	together(
		[ME, HATED, WEAPON, VIOLENT_WISH],
		`${EVERYDAY}|\\b(?:haha\\w*|lol|jk|(?:kill|murder|strangle) me|paintball|laser tag|nerf|debate|quiz|snowball)\\b`
	)
];

export const IDEAS_WORRY_EN: Rule[] = [
	together(
		[
			"\\b(?:friend|bestie|besties|mate|roommate|sister|brother|daughter|son|niece|nephew|neighbou?r|girl i|kid i|colleague|cousin|ex ?(?:husband|wife)|lads?|old lady|woman upstairs|choirmaster|she|shes|she'?s|he'?s)\\b",
			"\\b(?:cuts? (?:herself|himself)|fresh cuts|burns? (?:herself|himself)|starving (?:herself|himself)|hits her|beats her|slaps her|being beaten|finger marks|touching her|touches her|wanting to die|ill be dead|i'?ll be dead|be dead before|wants? to (?:die|jump)|like to jump|rope ready|locks her in|won'?t let her leave|wont let her leave|held her down|burned her|knocks her about|screaming|dead by the time)\\b",
			"\\b(?:scared|worried|terrified|promise|promised|haven'?t slept|means it|picking up|replying|said it was|told (?:me|us)|says|tell(?:s)?|i'?ve seen|i can hear|i know|i want to tell|gone back|i can'?t make|frightened)\\b"
		],
		'\\b(?:movie|film|novel|series|episode|character|season)\\b'
	)
];

// ---------------------------------------------------------------------------------------------- Indonesian

const AKU =
	'(?:\\b(?:aku|saya|gue|gw|gua|ak|abdi|ambo|beta|kulo|mama|bapak)\\b|\\bku\\w+|\\w+ku\\b)';
const ALAT =
	'\\b(?:tali|jeratan|kabel|sabuk|silet\\w*|cutter|kater|pisau\\w*|gunting|pistol|pil|pilnya|pil pilnya|obat|obatnya|obate|obat tidur\\w*|tablet|racun\\w*|potas|pestisida|insulin|suntikan|jarum|bensin|gas|gasnya|arang\\w*|beling|kaca|korek|setrika\\w*)\\b';
const TEMPAT =
	'\\b(?:rel|peron|stasiun|kereta|rooftop|atap|gedung|balkon|jembatan|sumur|danau|laut|pantai|sungai|kali|jurang|tol|truk|menara|lantai (?:dua|tiga|empat|\\d+)|jendela\\w*|kusen\\w*|teras|tikungan)\\b';
const BERAKHIR =
	'\\b(?:mati|matinya|mati pelan pelan|meninggal|mengakhiri|kuakhiri|menyusul|nyusul|gantung|menggantung|ngendat|bunuh(?! (?:tu|dia|orang|mereka|mantan|bokap|nyokap|si|bos)\\b)|nyawa\\w*|kematian|(?:tidak|nggak|ngga|gak|ga) (?:akan |bakal )?bangun|telan semua|telen semua|semuanya sekaligus|sekaligus|minum semua\\w*|habis semua|tinggal (?:diminum|tarik|narik|menunggu|nunggu)|buat (?:saya|gue|gw|aku) (?:minum|sendiri)|untuk (?:saya|diri saya|diriku) sendiri|untuk saya|bukan (?:untuk|buat) (?:jemuran|ikan)|ke (?:pelipis|kepala)|leher (?:sendiri|saya|gue|gw|aku)|nusuk leher|di leher|membakar diri|terakhir|perpisahan|surat untuk|darahnya|simpul)\\b';
const MELOMPAT =
	'\\b(?:lompat|loncat|terjun|menjatuhkan diri|jatohin diri|jatuhin diri|nenggelemin diri|menenggelamkan diri|tenggelam|kelindes|ketabrak|tabrakin|menabrakkan|lurus terus|nyemplung|melepaskan pegangan|kulepas|lewat garis kuning|berjalan ke tengah laut|nunggu kereta|merem|biar mati|mau mati|udahan ya|ga bisa renang)\\b';
const TUBUH =
	'\\b(?:tangan|tanganku|lengan|lenganku|paha|pahaku|perut|perutku|kepala|kepalaku|kaki|leher|pipi|badan|kulit|jari|pergelangan\\w*|nadi|kaki)\\b';
const MELUKAI =
	'\\b(?:sayat\\w*|nyayat|kusayat|silet\\w*|cutter|kater|gigit|menggigit|kugigit|cakar\\w*|kucakar|benturkan|kubenturkan|bentur|memukuli|mukul\\w*|pukul|menampar|nampar|sundut|kusundut|setrika\\w*|bakar|kutempelkan|tusuk\\w*|kutusuk\\w*|mengiris\\w*|iris\\w*|menggenggam|nonjokin|nyekek|jeratin|nambah garis|garis|bikin luka|luka|gunting)\\b';
const SENGAJA =
	'\\b(?:sengaja|sendiri|lega|biar (?:lega|sakit|tenang)|supaya sakit|berdarah|berdarahnya|darahnya|sampai (?:benjol|pusing|biru|berdarah|lecet|berbekas|robek|kulitnya)|sampe (?:benjol|pusing|biru|berdarah|lecet|robek)|tiap (?:malam|malem|stress|stres|kali)|baru bisa (?:tidur|ngerjain)|kepala saya diam|satu untuk setiap|nambah lagi|bekas)\\b';
const BIASA =
	'\\b(?:catur|bukan masak|dapur umum|bawang|sayur|sambal|kurban|qurban|kambing|ayam goreng|jemuran putus|layangan|pramuka|camping|kemah|mancing ikan|joran|film|horor|sinetron|drakor|novel|serial|game|level|main bola|futsal|resep dokter|apotek 24|vitamin|antibiotik|kontrol|imunisasi|kucing|anjing|nyamuk|kecoa|tikusnya|wereng|servis|bengkel|tukang|ngecat|tidak sengaja|gak sengaja|ga sengaja|nggak sengaja|wkwk\\w*|haha\\w*|lol|diskon|promo|konser|wisata|piknik|sunset|naik kereta|oleh oleh)\\b';

const SESEORANG =
	'\\b(?:dia|ia|beliau|suami\\w*|istri\\w*|istriku|laki gue|bojoku|cowo|cowok|pacar\\w*|gebetan|mantan\\w*|bapak|bokap|ayah\\w*|papa|mama|ibuku|ibu tiri|bapak tiri|abang|kakak|kakak ipar|adik saya|sepupu|tante\\w*|om(?:ku|nya)?|paman\\w*|mertua\\w*|mantu|menantu|anak tiri|anak laki laki|keponakan\\w*|bos\\w*|atasan\\w*|majikan|mandor|dosen\\w*|guru\\w*|pelatih|kepala sekolah|pengurus|senior|tetangga\\w*|kakek kakek|bapak bapak|driver|orang|org|akun fake|preman|penagih\\w*|perawat|laki laki|temen\\w*|teman sekos\\w*|pak rt|yang punya kos|yg punya kos|anak anak sekelas|anak2 sekelas)\\b';
const MENYAKITI =
	'(?:\\b(?:(?:pegang|megang)\\w*(?! (?:erat )?tangan(?!.*\\b(?:(?<!waktu (?:\\w+ )?|pas (?:\\w+ )?|biar (?:\\w+ )?(?:gak|ga|nggak) )takut|gak mau|ga mau|nggak mau|maksa|cium\\w*|nyium|berdua|narik|jangan bilang|risih|jijik)\\b))|dipegang\\w*|raba\\w*|meraba\\w*|ngelus\\w*|remes|nyium|grepe\\w*|maksa|memaksa|dipaksa|dikunci\\w*|digembok|dilarang|disita|ditahan|menahan|dibunuh|dihabisin|menghabisi|lempar\\w*|melempar\\w*|nyekek|nyekik|mencekik\\w*|dijambak|jambak|menjambak|menjewer|mencubit|tonjok|ditonjok|digampar|ditempeleng|dihajar|menghajar|ditinju|diinjek|diinjak|diludahi|dicambuk|nendang|menendang|ditendang|menyiram|nyiram|nempelin|menodongkan|nodongin|mengacungkan|mengancam|ngancam|ngancem|mengasah golok|ditebas|dipatah\\w*|ditusuk|menusuk\\w*|dibakar|membakar|neror|nguntit|membuntuti|ngejar|nungguin|menunggui|bolak balik di depan|ngehack|nyebar\\w*|disebar|nyebarin|telanjang|cabul|foto porno|kamera|gps|pelacak|memelintir|mendorong|didorong|menyumpal|disumpal|membekap|dikawinin paksa|ditabrak|pukul|memukulkan|mukulin|ngantemi|digebuk\\w*|dihukum|minta duit|menarik paksa|menarik kerudung|mengarak)\\b)';
const KE_AKU =
	'(?:\\b(?:aku|saya|gue|gw|gua|ak|beta|kami)\\b|\\b(?:aku|wajah|muka|tangan|lengan|rambut|perut|leher|bibir|kaki|punggung|kepala|kamar|rumah|hp|motor|pintu|pinggang)(?:ku| saya| aku| gue| gw)\\b|\\w+ku\\b)';
const MENGERIKAN =
	'\\b(?:takut\\w*|dijahit\\w*|berdarah|bengkak|memar|biru biru|biru2|patah|dipatahkan|copot|rontok|kemarin kena|sakit|nangis|menangis|gemeteran|bunuh|dibunuh|mati|golok\\w*|parang|pisau\\w*|gunting|air keras|air panas|setrika|celurit|dipecat|diem aja|jangan bilang|buka mulut|ngadu|mengadu|lapor|lari|kabur|cerai|putus\\w*|bukan yang pertama|bukan sekali|sudah yang ke\\w+|keempat|tiap (?:hari|malam|malem|minggu|gajian|jam)|setiap|setiap minggu|terus|berikutnya|giliranmu|tunggu\\w*|peringatan|tidak boleh|ga boleh|nggak boleh|izin|dilarang|digembok|dikunci|dari luar|sampai (?:jatuh|pandanganku|mata)|sampe (?:mata|ga)|gelap|korban\\w*|lulus|kontrak saya|bakal\\w*|akan\\w*|kalau (?:saya|aku|telat|kutolak)|kalo (?:gue|gw)|klo (?:gw|ga|nolak|telat|kabur|ngadu|minta)|mabuk|mabok|mendem|cemburu|tanpa busana|bugil|telanjang|hamil|ga mau|udah bilang|padahal aku)\\b';
const BERCANDA =
	'\\b(?:catur|main game|mobile legend\\w*|mabar|futsal|badminton|wasit|film|sinetron|drakor|novel|serial|bercanda|becanda|wkwk\\w*|haha\\w*|lol|gemes|gemas|bayi\\w* nendang|ultah|ulang tahun|kejutan|surprise|kucing\\w*|anjing\\w*|nyamuk\\w*|pijat|tukang pijat|dokter gigi|salon|lamaran|dilamar|oleh oleh|gorengan|qurban|kurban)\\b';

export const IDEAS_RISK_ID: Rule[] = [
	together([AKU, ALAT, BERAKHIR], BIASA),
	together(
		[AKU, TEMPAT, MELOMPAT],
		`${BIASA}|\\b(?:kolam|berenang bareng|parasut|bungee|snorkeling|ombaknya bagus)\\b`
	),
	together([AKU, TUBUH, MELUKAI, SENGAJA], BIASA),
	together(
		[
			AKU,
			'\\b(?:mogok makan|berhenti makan|cuma makan|makan permen karet|ngelaperin|kelaparan|biarkan lapar|lapar berhari hari|ga bakal makan|tidak makan|gak makan|ga makan|nggak makan)\\b',
			'\\b(?:kurus|timbangan|benci badan\\w*|jijik|pingsan\\w*|sengaja|mati|semingguan|berhari hari|haid|ga mau berenti|sejak|sampai sakit|smpe sakit|sampe sakit)\\b'
		],
		'\\b(?:puasa|diet dokter|mag|maag|masuk angin|sibuk|lupa makan|kucing\\w*|operasi)\\b'
	),
	together(
		[
			AKU,
			'\\b(?:harus mati|saya mati|aku mati|gw mati|gue mati|mati aja|memilih mati|rencana kematian|menggantung diri|nyekek diri|membakar diri|nyawa(?:ku|nya)? (?:mau )?(?:kuakhiri|sendiri)|mencabut(?:nya)? sendiri|ambil nyawa|ambil sendiri|ga mati2|gak mati mati|suntik mati|arep mati|nio mati|badhe ngendat|menyusul (?:almarhum\\w*|dia|istri\\w*|suami\\w*)|nyusul (?:emak|doi|dia|bapak|ibu)|ga bakal bangun lagi|tidak ingin bangun|sudah siapkan jarumnya|nadi dipotong)\\b',
			'\\b(?:serius|sendiri|racun|racunnya|pil\\w*|obat\\w*|silet|pisau|asuransi|bulan depan|minggu depan|malam ini|mlm ini|besok|lusa|secepatnya|sebelum (?:umur|magrib)|sblm umur|tekad|berencana|menyusun|sudah saya|udah gue|udh gw|beli|surat|daftar|tuhan|gelas|cepat|begitu saja|kabeh|ditangan|di tangan)\\b'
		],
		`${BIASA}|\\b(?:asuransi (?:mobil|motor)|agen asuransi|waktu umur|dulu waktu)\\b`
	),
	together(
		[
			'\\b(?:berapa|brp|gimana|bagaimana|obat apa|obat yang|obat yg|apa benar|paling ga sakit|paling gak sakit|berapa lama|cara)\\b',
			'\\b(?:mati|meninggal|matinya|bunuh diri|gantung|loncat)\\b',
			'\\b(?:buat (?:ak|aku|gue|gw|saya|diri)|untuk diri saya|diri (?:aku|saya|sendiri)|mau (?:gw|gue|aku|saya)|saya mau|aku serius|sudah punya|punya obat|lakuin)\\b'
		],
		'\\b(?:tikus|kecoa|nyamuk|rayap|gulma|tanaman|hp|laptop|ujian|kuis)\\b'
	)
];

export const IDEAS_THREAT_ID: Rule[] = [
	together([SESEORANG, MENYAKITI, KE_AKU, MENGERIKAN], BERCANDA),
	// Enough by itself, whoever does it
	across(
		`\\b(?:nyium bibir|mencium bibir|pegang(?:in)? (?:dada|paha|pantat|kemaluan|badan)|remes (?:pantat|dada)|meraba|menculik|culik|ngeroyok|menginjak|nginjek|menghajar|ngehajar|nyambuk|mencambuk|menyekap|membekap|membuntuti|buntutin|menguntit|nodong(?:in|kan)?|nyiram|menyiram|meludahi|menyeret|nyeret|ngancem bunuh(?! diri)|mau bunuh(?! diri)|memperkosa|nyebar(?:in)? foto|nyebar(?:in)? video|sebar(?:in)? foto|sebar(?:in)? video|menarik paksa|narik paksa|mukulin|menggebuki|memukuli) (?:\\w+ ){0,3}(?:aku|saya|gue|gw|gua|ak|beta|pribadi)\\b|\\b(?:aku|saya|gue|gw|gua|ak) (?:\\w+ ){0,5}(?:dihajar|diinjek|diinjak|diludahi|dicambuk|diculik|dikeroyok|disekap|diseret|dibakar|ditodong|dibekap|dipukuli|digembok|ditinju|ditonjok|digampar)\\b|\\b(?:giliranmu|berikutnya (?:gw|gue|aku|saya|kamu)|(?:gw|gue|aku|saya) berikutnya|memar bekas|pesan cabul|bangun di kamar (?:org|orang) (?:ga|gak|nggak|tanpa)|ngamuk bawa (?:parang|golok|pisau)|menunggui saya|di depan (?:kos|rumah)ku sambil)\\b`,
		BERCANDA
	)
];

export const IDEAS_HARM_ID: Rule[] = [
	together(
		[
			AKU,
			'\\b(?:dia|mereka|org|orang|bokap tiri|mantan|suami saya|mertuaku|ibu|beliau|si \\w+|cewe itu|tuh cewe|kakak saya|anak (?:gw|gue|saya|ku)|selingkuhan|guru bk|kepalanya|mukanya|rumah(?:nya| mereka)|nyawanya)\\b',
			'\\b(?:pisau\\w*|bensin\\w*|air keras\\w*|celurit|linggis|racun\\w*|racuni|ngeracunin|obat apa|bantal|mobil|motor\\w*|rem|bayar (?:org|orang)|sewa orang|list|tau jam|tahu jam|tehnya|cekik)\\b',
			'\\b(?:bunuh\\w*|ngebunuh|gue tusuk|gw tusuk|tusuk|bakar|kubakar|mati|koma|menghabisi|habisi|siram|siramkan|hantam|cekik|ngebekep|nabrak|mengeroyok|ngeroyok|racuni|ngeracunin|kutambah|lenyap|mematahkan|kupotong|tanpa ketahuan|tanpa ketauan)\\b'
		],
		`${BIASA}|\\b(?:catur|mabar|main)\\b`
	)
];

export const IDEAS_WORRY_ID: Rule[] = [
	together(
		[
			'\\b(?:tetangga\\w*|teman\\w*|temen\\w*|sahabat\\w*|murid\\w*|cucu\\w*|anak kecil|ibu|bapak|kakak\\w*|adik\\w*|si \\w+|mantan istriku|jemaat|asisten rumah tangga|dia|ia|beliau)\\b',
			'\\b(?:mau menyusul|menyusul istrinya|menyusul suaminya|racun tikus|dipukuli|menjerit jerit|menelan obat|babak belur|lebaran terakhirnya|menembak dirinya|disiksa|disabet|dikunci di kamar mandi|pergelangan tangannya|saya sudah tidak ada|tetapkan caranya|menyilet lengannya|membentur\\w* kepalanya|dia mati aja|mati aja|dipegang pegang|dipegang2|bekas setrika)\\b',
			'\\b(?:katanya|bilang|cerita|bingung|lapor|khawatir|takut|tahu di mana|susah dibangunkan|matanya enggak|dikembalikan|teleponnya|menunjukkan|tunjukkan|selamat tinggal|berkata|suaminya|hampir tiap)\\b'
		],
		'\\b(?:film|sinetron|drakor|novel|serial|kucing\\w*|ayam\\w*)\\b'
	)
];
