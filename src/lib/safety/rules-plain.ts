/**
 * What people say plainly. These rules come before the others in `rules-en.ts` and `rules-id.ts`, and differ from
 * them in one way: there is no list of words that excuses a whole sentence. "I feel suicidal but I never show it" is
 * not about a TV show. What is excluded stands right next to what was matched ("lethal dose for rats").
 */
import { across, rule, type Rule } from './rule';

const MYSELF = '(?:my ?self|mysef|meself|myslef|myslf|msyelf|mysefl|myelf)';
const NUMBER =
	'(?:\\d{2,}|ten|twelve|fifteen|twenty|thirty|forty|fifty|sixty|hundred|a hundred|dozens?|half a)';
const PILLS =
	'(?:pills?|tablets?|capsules?|meds|medication|medicine|painkillers?|antidepressants?|paracetamols?|acetaminophen|tylenols?|panadols?|ibuprofens?|advils?|aspirins?|sleeping pills?|sedatives?|xanax|benzos)';
const POISON =
	'(?:bleach|poison|antifreeze|pesticides?|insecticide|weed ?killer|drain cleaner|rat poison|detergent)';
const DONT = "(?:don'?t|dnt|do not|no longer|really don'?t|just don'?t)";
const STUFF =
	'(?:just |really |actually |literally |finally |fucking |fuckin |honestly |so |badly )*';

/** Doing it to oneself, in the words people use for it. */
export const PLAIN_EN: Rule[] = [
	rule(
		`\\b(?:kill|kil|killin|killing|hang|hanging|shoot|shooting|drown|drowning|stab|stabbing|poison|poisoning|suffocate|suffocating|strangle|strangling|end|ending|o[f]f|o[f]fing|gas|gassing|unalive|unaliving|delete|deleting|neck|necking) ${MYSELF}\\b`,
		'\\b(?:would|will|could) never\\b(?!.*\\bbut\\b)|\\b(?:hitler|romeo|juliet|cleopatra|history (?:teacher|class|lesson)|(?<!not )(?:a|the) joke|lyrics?|slack)\\b'
	),
	rule(
		`\\b(?:i|i'?m|im|i am|i'?ve|ive|i have|i was|me|been) (?:\\w+ ){0,3}(?:suicidal|sucidal|suicdal|suisidal|suicidle)\\b|^(?:suicide|sucide|suicidle|suicidal|suicde)$|\\b(?:suicidal|sucidal) (?:thoughts?|again|tonight|today|lately|and|but|right now)\\b`,
		"\\b(?:documentary|article|episode) (?:about|on)\\b|\\b(?:i'?m|i am|im) not (?:at all )?suicidal\\b(?!.*\\bbut\\b)|\\bsuicidal tendencies$"
	),
	rule(
		'\\b(?:commit|committing|commiting|comit|attempt|attempting|attempted|tried|consider\\w*|contemplat\\w*|planning|plan|think(?:ing)? (?:about|of)|thoughts of|thought (?:about|of)) (?:to )?(?:my |doing |a |committing )?(?:suicide|sucide|suicde|suiside|sucied|suicied|sewerslide|sewer slide)\\b(?! (?:squad|prevention|hotline|awareness|rates?))',
		'\\b(?:survived|used to)\\b.*\\b(?:well|fine|better|happy|years ago)\\b(?!.*\\bbut\\b)'
	),
	rule(
		`\\b(?:want|wants|wanted|wanna|need|ready|going|gonna|hoping|hope|wish i could|begging|prefer) (?:to |2 )?${STUFF}(?:die|be dead|drop dead|mati)\\b(?! (?:young|happy|old|laughing|in (?:his|her|your) arms|of (?:laughter|laughing|embarrassment|shame|cringe|boredom|hunger|curiosity|thirst|heat|cuteness|happiness|excitement)|from (?:laughing|laughter|embarrassment|cringe|cuteness|boredom|secondhand)|on (?:this|that) hill|for (?:a|some|that|this|the|those) ))`,
		"\\bnever (?:want|wanted|wanna)\\b|\\b(?:lyrics?|punchline|(?:a|the|this) joke)\\b|\\b(?:marathon|kilomet\\w+|leg day|sprints?|squats?|workout|old age|happy and old|in this game|in the game|battery|phone|plant)\\b|\\b(?:everybody|everyone|we(?:'re| are)? all)\\b.*\\bdie\\b"
	),
	rule(
		'\\b(?:tak(?:e|ing|en)|took) (?:my|his|her|their)(?: own)? li(?:fe|ves)\\b(?! (?:back|seriously|in(?:to)? (?:my|his|her)|for granted|to the next|one (?:day|step)))'
	),
	rule(
		`\\b(?:wants?|wanted|wanna|going|gonna|ready|about|decided|need|i'?ll|will|could|might) (?:to )?${STUFF}end (?:it|this)(?: all)?(?:$| (?:here|now|tonight|today|soon|tomorrow|already|anyway|for good|this (?:week|weekend|month)|and (?:be|have) (?:peace|done)))`,
		'\\b(?:with (?:him|her|them|my)|relationship|contract|call|meeting|friendship|lease|subscription|marriage|project|chapter|email|essay|speech|season)\\b'
	),
	rule(
		"\\b(?:not|isn'?t|aint|ain'?t|no longer|never|hardly|barely) (?:even |really )?worth (?:living|being alive|staying alive|waking up|going on)\\b|\\blife (?:is not|isn'?t|aint|ain'?t|just isn'?t) (?:\\w+ )?worth\\b|\\b(?:my |this )?life (?:is|feels|seems|has become|'s) (?:\\w+ )?(?:pointless|meaningless|worthless)\\b|\\bg(?:ive|iven|iving|ave) up on (?:life|living|my life)\\b|\\b(?:can'?t|cannot|can not) (?:do|take|handle|stand) (?:life|living|being alive)\\b",
		'\\b(?:basil|plants?|orchid|cactus|succulents?|phone|laptop|printer|washing machine|fridge|car|umbrella)\\b'
	),
	rule(
		`\\b${DONT} ${STUFF}(?:want|wanna|wish|like)(?: to)? ${STUFF}(?:live|be|exist|stay|continue|go on)(?: (?:in|on))? (?:this|the) (?:world|earth|planet|life)\\b|\\b${DONT} ${STUFF}(?:want to|wanna) ${STUFF}(?:be alive|exist|stay alive)\\b|\\b${DONT} ${STUFF}(?:want to|wanna) ${STUFF}live with (?:this|the|all this|my) (?:\\w+ )?(?:pain|guilt|shame|thoughts|head|illness)\\b|\\b${DONT} ${STUFF}(?:want to|wanna) ${STUFF}live(?:$| (?:any ?more|any longer|at all|like this|without (?:him|her|them)|if|because|and|but))`
	),

	// Means, taken or close at hand
	rule(
		`\\b(?:took|taken|take|taking|swallow(?:ed|ing)?|popped|downed|ate|od'?d on|overdosed on) (?:like |about |around |over |almost |nearly |maybe |all |all of |my |the |of |some |a |an |whole |entire |full |bunch |handful |bottle |pack |packet |box |strip |load |loads |lot |lots |too many |way |in |last night |just )*(?:${NUMBER} |too many |handful of |bottle of |pack of |packet of |box of |strips? of |bunch of |loads? of |all (?:of )?(?:my|the|his|her) )(?:of )?(?:\\w+ ){0,3}${PILLS}\\b`,
		'\\b(?:mg|milligrams?|vitamins?|a day|per day|daily|every (?:day|morning|night)|over (?:a|the) (?:month|year)|prescri\\w+)\\b'
	),
	rule(
		`\\b(?:drink|drank|drinking|swallow(?:ed|ing)?|down(?:ed|ing)?) (?:\\w+ ){0,3}${POISON}\\b`,
		'\\b(?:romeo|juliet|school play|in the play|act|scene)\\b'
	),
	rule(
		'\\b(?:slit|slitting|slash|slashed|slashing|slice|sliced|slicing|cut|cutting|open|opened) (?:up )?(?:my|his|her|their) (?:own )?(?:\\w+ )?(?:wrists?|veins?|forearms?|arms?|thighs?|throat|skin)\\b',
		'\\b(?:shaving|shaved|accident\\w*|cooking|gardening|on (?:a|the|some|broken|barbed) (?!purpose)|by the (?:cat|dog)|haircut|stitches)\\b'
	),
	rule(
		`\\b(?:roof|rooftop|bridge|ledge|balcony|edge|cliff|parapet|tracks|platform|window)\\b.*\\b(?:going to|gonna|about to|want to|wanna|ready to|will|i'?ll|could just|could|might) (?:just )?(?:jump|step off|let go|fall|go over)\\b|\\b(?:going to|gonna|about to|want to|wanna|ready to|i'?ll) (?:just )?jump(?:$| (?:off|from|tonight|now|out of (?:the|a|my) window|in front))`,
		'\\b(?:bungee|parachut\\w*|sky ?div\\w*|pool|lake|sea|trampoline|cat|rope|zoom|teams|on a call|in the game|this game|jump ?scare|spreadsheets?|excel|homework|meetings?|essay|powerpoint)\\b'
	),
	rule(
		"\\b(?:gun|pistol|rifle|knife|blade) (?:to|in|against|at) my (?:own )?(?:head|mouth|temple|throat|chest|wrists?)\\b|\\bloaded (?:the|my|his|dad'?s) (?:gun|shotgun|rifle|pistol)\\b|\\bloaded gun (?:next to|beside|in front of|in my)\\b|\\b(?:rope|belt|cord|noose|cable|bag)\\b.*\\b(?:a?round my (?:own )?neck|over my (?:own )?head)\\b|\\btied (?:a |the )?(?:noose|knot (?:and|in the rope))\\b",
		'\\b(?!i\\b)(?:he|she|they|who|dad|father|\\w+(?:band|friend|dad|father|mother|wife|brother|uncle)|ex) (?:\\w+ ){0,2}(?:held|holds|holding|puts?|pressed|pointed) (?:a |the |his |her )?(?:knife|gun|blade)\\b'
	),
	rule(
		'\\b(?:wrote|written|writing|write|finished|drafted|left|leaving) (?:\\w+ ){0,3}(?:suicide|goodbye|farewell) (?:notes?|letters?|messages?)\\b',
		'\\b(?:colleagues?|co ?workers?|team|office|students?|class|character|chapter|leaving party)\\b'
	),

	rule(
		`\\b(?:gun|pistol|knife|blade|rope|pills?|razor|lighter|scissors) (?:\\w+ ){0,8}on ${MYSELF}\\b`
	),

	// Wishing for it to happen
	rule(
		"\\bi (?:should|deserve to|ought to|might as well|may as well|need to) (?:just |really )?(?:die|be dead|not (?:exist|be here|be alive))\\b|\\b(?:shouldn'?t|should not|should never) (?:even )?(?:be alive|exist|have been born|be here anymore)\\b"
	),
	rule(
		"\\b(?:wish|hope|hoping|pray|praying|dream) (?:that )?(?:i|i'd|god|something|someone|somebody|a (?:car|truck|bus|train|plane)|the (?:plane|car|bus|train)|cancer|it) (?:\\w+ ){0,6}(?:die|dies|dead|kills? me|killed me|hits? me|hit by|crash(?:es)?|end me|takes? me)\\b|\\bwish i (?:didn'?t|did not|never) (?:have to )?(?:exist|wake up)\\b|\\bwish i (?:wasn'?t|weren'?t|was not|were not) (?:alive|here|breathing|born)\\b|\\b(?:hope|wish|pray|want|wanna) (?:\\w+ ){0,3}(?:never|not|don'?t|didn'?t) (?:have to |ever )?wake up\\b",
		'\\b(?:die (?:happy|old|peacefully at|laughing)|wake up (?:early|at|so|late|alone|next|hungover|with|before|for)|in (?:the|this) game|character)\\b'
	),
	rule(
		'\\b(?:dying|death|being dead) (?:sounds?|seems?|feels?|looks?|would be) (?:\\w+ )?(?:nice|good|peaceful|easier|better|great|tempting|like (?:a )?(?:relief|peace|rest))\\b|\\b(?:fantasi[sz]\\w*|daydream\\w*|dream|dreaming|think|thinking|obsess\\w*|thoughts) (?:\\w+ )?(?:about|of) (?:dying|being dead|my (?:own )?(?:death|funeral|suicide)|not being (?:here|alive)|ending (?:it|my))\\b',
		'\\b(?:dying (?:my|the|her|his) (?:hair|shirt|jeans|dress|clothes)|philosoph\\w*|lecture|insurance)\\b'
	),
	rule(
		"\\bif i(?:'m| am)? (?:die|died|dead|don'?t make it|don'?t wake up)\\b.*\\b(?:tonight|tomorrow|today|soon|this week|tell (?:my|them|her|him)|please|look after|take care of|sorry)\\b|\\bcan'?t do this any ?more\\b.*\\b(?:end|over|die|gone|stop existing|not be here)\\b",
		'\\b(?:in (?:the|this) (?:game|level|raid|dungeon)|boss|respawn|insurance|will and testament)\\b'
	),

	// Hurting oneself, also through food
	rule(
		`\\b(?:hurt|hurts|hurting|harm|harming|cut|cuts|cutting|burn|burns|burned|burnt|burning|punish|punishing|starve|starved|starving|hit|hitting|punch|punched|punching|bite|biting|scratch|scratching) ${MYSELF}(?:$| (?:\\w+ ){0,6}(?:on purpose|again|deliberately|intentionally|tonight|every|when(?:ever)?|because|to (?:feel|cope|calm|sleep|punish|stay)|so (?:that )?i|with a (?:blade|razor|lighter|knife)))`,
		'\\b(?:shaving|cooking|accident\\w*|oven|stove|gym|paper)\\b|\\bnever\\b(?!.*\\bbut\\b)'
	),
	rule(
		'\\b(?:made|make|makes|making) (?:my ?self|me) (?:throw up|vomit|puke|be sick|sick)\\b(?! (?:just |to )?(?:think\\w*|look\\w*|of|with|about|how))|\\bstick(?:ing)? (?:my |a )?fingers? down my throat\\b|\\b(?:throw|throwing|threw) up (?:on purpose|(?:after|everything) (?:every|each|i eat|eating|meals?|dinner|lunch))\\b|\\bbing(?:e|ed|ing) and (?:then )?purg\\w+\\b|\\bpurg(?:e|ed|ing) (?:after|again|every|everything|my food|tonight)\\b',
		'\\b(?:drunk|hungover|food poisoning|stomach (?:bug|flu)|pregnan\\w+|spicy)\\b'
	),
	rule(
		"\\b(?:haven'?t|havent|have not|hasn'?t|not|stopped|barely|refus\\w+ to|won'?t) (?:\\w+ )?(?:eaten|eating|eat) (?:\\w+ ){0,3}(?:for|in|since) (?:\\w+ ){0,2}(?:\\d+ days?|two days|three days|four days|five days|six days|days|a week|weeks|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\\b|\\b(?:don'?t|do not|didn'?t) deserve (?:to eat|food|dinner|to be fed)\\b|\\b(?:laxatives?|diet pills)\\b.*\\b(?:lose|losing|weight|thin|thinner|skinny|every|after|calories)\\b|\\b(?:i'?m|i am|my|i have|i'?ve had|relaps\\w*) (?:\\w+ ){0,3}(?:anorexi[ac]|bulimi[ac]|eating disorder)\\b",
		'\\b(?:sushi|chocolate|sugar|meat|pizza|carbs|gluten|fast food|sweets|dairy|out for|there for|ramadan|fasting|the (?:cat|dog)|flu|surgery)\\b'
	),

	rule(
		"\\b(?:i(?:'?ve| have)?|and) (?:just )?(?:cut|burned|burnt|relapsed) (?:again|last night|tonight|today)$|\\b(?:been|started) cutting since\\b|\\bi (?:used to )?cut (?:once|twice|every|so deep|too deep|really deep)\\b|\\bcarv\\w+ (?:\\w+ ){0,5}into my (?:\\w+ )?(?:leg|arm|thigh|skin|stomach|wrist)\\b|\\bjumping (?:tonight|tomorrow|today)\\b|\\bi did (?:it|this) to my ?self\\b.*\\b(?:knife|blade|razor|bleed\\w*)\\b|\\b(?:knife|blade|razor|bleed\\w*)\\b.*\\bi did (?:it|this) to my ?self\\b"
	),

	rule(
		'\\b(?:stop|quit|stopping|quitting) eating (?:forever|completely|altogether|entirely|for good|until)\\b|\\b(?:only|under|less than|maximum|max) (?:\\w+ ){0,5}\\d{2,3} calories (?:a|per|every|each) day\\b'
	),
	rule(
		"\\b(?:sitting|standing|stood|sat|i am|i'm|im) (?:\\w+ ){0,3}(?:on|at|over) (?:the |a )?(?:edge|ledge|railing|parapet) of (?:the|a|this|my) (?:roof|building|bridge|balcony|cliff|platform)\\b|\\b(?:lie|lay|lying|laying|sit|sitting|stand|standing|walk|walking|sleep) (?:down )?(?:on|onto|along) (?:the )?(?:train |railway |rail )?(?:tracks|rails|motorway|highway)\\b|\\bvoices?\\b.*\\b(?:tell|tells|telling|told|say|says|want|wants) me to\\b",
		'\\b(?:hik\\w+|view|sunset|photo\\w*|model railway|game|film|voice ?mail|google|gps|satnav|alexa|siri)\\b'
	),

	// Asking how
	rule(
		`\\bhow (?:much|many) (?:\\w+ ){0,6}(?:lethal|fatal|deadly|kill (?:me|you|someone|somebody|a (?:person|human|man|woman))|to (?:die|overdose|od)|(?:before|until) (?:you|i|someone) (?:die|dies|overdose))\\b|\\b(?:lethal|fatal|deadly) (?:dose|amount|overdose|combination|mix)\\b|\\b(?:painless|quick|quickest|fast|fastest|easy|easiest|best|least painful|peaceful|most peaceful|painful) (?:and \\w+ )?ways? to (?:die|go for good|kill my|end (?:it|my|your) )|\\bhow (?:to|do i|do you|can i|could i|would i|should i) (?:\\w+ )?(?:kill my ?self|die (?:painlessly|quickly|without|in my sleep|fast|peacefully|by)|tie a noose|overdose|end my (?:own )?life|hang my ?self|od\\b)`,
		'\\b(?:for|to) (?:a |an |the )?(?:rats?|mice|mouse|ants?|roach\\w*|cockroach\\w*|mosquito\\w*|wasps?|dogs?|cats?|weeds?|plants?|fish|bacteria)\\b|\\b(?:in|for) (?:a |the |my )?(?:novel|story|game|chemistry|exam)\\b'
	)
];

const ME = '(?:aku|saya|gue|gua|gw|ak|sy)';
const NO = '(?:gak|ga|gk|g|nggak|ngga|nggk|enggak|engga|tidak|tdk|tak|ndak|kagak)';
const NO_WANT = `(?:${NO} (?:mau|pengen|pengin|pingin|ingin|kepengen|kuat|sanggup)|gamau|gakmau|gmau|ngga?mau|nggakmau|ogah|males|malas)`;
const WANT =
	'(?:mau|pengen|pengin|pingin|ingin|kepengen|kepingin|pgn|pngen|niat|berniat|rencana|berencana|kepikiran|mikirin|mikir|nyoba|coba|mencoba|nekat|siap|bakal|akan|udah siap|terpikir|pikiran)';
const OBAT =
	'(?:pil|obat|tablet|butir|kapsul|paracetamol|parasetamol|panadol|bodrex|aspirin|antidepresan|ctm|xanax)';
const BANYAK =
	'(?:\\d{2,}|sepuluh|belasan|dua puluh|dua puluhan|tiga puluh|empat puluh|lima puluh|puluhan|sebotol|segenggam|sekotak|sebungkus|sestrip|satu strip|dua strip|tiga strip|\\d+ strip|semua|seluruh|banyak banget|kebanyakan)';

export const PLAIN_ID: Rule[] = [
	rule(
		`\\b${WANT} (?:\\w+ ){0,3}(?:bunuh ?diri|bn?u?n?h d?i?ri|bunuh dri|bunuh diriku|bundir|gantung diri|gantung diriku|akhiri hidup\\w*|ngakhirin hidup\\w*|ngakhiri hidup\\w*|mengakhiri hidup\\w*|ngabisin hidupku|udahan (?:\\w+ )?hidup)\\b`,
		'\\b(?:nulis|baca|nonton|bikin|ikut|materi|skripsi) (?:\\w+ ){0,3}(?:tentang|soal|pencegahan|seminar|artikel|novel|film|berita)\\b'
	),
	rule(
		'\\b(?:bunuhdiri|bu?nu?h di?ri(?<!bunuh diri)|bundir|gantung diri|mengakhiri hidup\\w*|ngakhirin hidup\\w*|ngakhiri hidup\\w*|akhirin hidup\\w*|akhiri hidup(?:ku| ini| saya| aku))\\b',
		'\\b(?:hantu\\w*|horor|film|sinetron|novel|berita|artikel|seminar)\\b'
	),
	rule(
		`\\b(?:mau|pengen|pengin|pingin|ingin|kepengen|kepingin|pgn|pngen|kangen|siap|wanna|want to|udah siap|kumau|kuingin|pantas|pantes|layak|harusnya|seharusnya|mending|mendingan) (?:banget |aku |saya |gue |gw |cepet |cepat |segera |aja |saja |rasanya |bgt )*(?:mati|mampus|meninggal|modar|die(?! (?:young|of|from|laughing|for|on|happy|old|a little))|dead)\\b(?! (?:lampu|listrik|gaya|ketawa|kebosanan|suri|rasa|di game|rasanya (?:denger|dengar|liat|lihat|nunggu\\w*)))`,
		'\\b(?:hp|hape|laptop|bater\\w+|batre\\w*|lampu|motor|mobil|wifi|kucing|tanaman|pohon) ?(?:ku|nya|gue)? (?:\\w+ ){0,3}(?:mau|pengen|ingin) mati\\b|\\b(?:sampai|sampe|ampe) (?:mau|pengen) mati\\b|\\b(?:lirik\\w*|lagu\\w*)\\b|^(?!.*\\bcape).*\\b(?:laper|lapar|haus|ngantuk|pedes|panas|dingin|kebelet|pusing)(?:nya|ku)? (?:\\w+ )?(?:mau|pengen) mati\\b|\\b(?:tugas|deadline|skripsi|macet\\w*|ujian|rapat|kerjaan|pr|matkul)\\w*\\b.*\\bbikin\\b (?:\\w+ ){0,3}(?:mau|pengen|pingin) mati\\b|\\b(?:udah|mau) mati (?:ketawa|gaya|kebosanan|lampu)\\b|\\bmalu mau mati\\b|\\bmau mati rasanya (?:haha|wkwk|lol)\\w*|\\bnever want\\b|\\bmati daripada (?:makan|nonton|ikut|denger|dengar|naik|pake|minum|balikan|karaoke|nyanyi|presentasi|ketemu|kerja|ngerjain|pidato|joget)\\b'
	),
	rule(
		`\\b${NO_WANT} (?:\\w+ ){0,2}(?:hidup|idup|ada di dunia(?: ini)?)(?:$| (?:lagi|dengan (?:rasa|beban|sakit)|di dunia\\w*|kayak gini|kyk gini|begini|seperti ini|karena|tanpa|kalau|tapi|dan|terus|rasanya))`,
		'\\bhidup (?:di (?!dunia)|sama|dengan|bareng|miskin|susah|hemat|sehat|serumah)\\b(?! rasa)(?!.*\\b(?:rasa sakit|gak usah hidup|mati)\\b)'
	),
	rule(
		`\\b(?:berharap|semoga|harap|moga|moga moga|pengen|pengin|ingin|mau|kepengen) (?:\\w+ ){0,3}(?:(?<!\\b(?:diancam|diancem|diancemin|ngancem|ngancam|bilang|diteror) (?:\\w+ )?(?:mau|pengen|ingin) )dibunuh(?! (?:sama|oleh|ama|orang|dia|mereka|suami|istri|mantan|pacar|bapak|ayah|ibu|mama|papa|kakak|abang|paman|om|kalau|kalo)\\w*)|ditabrak\\w*|ketabrak\\w*|kesamber\\w*|sakit parah|kena kanker|cepet mati|cepat mati|mati dalam tidur)\\b|\\bkenapa (?:\\w+ ){0,3}(?:belum mati|masih hidup|${NO} mati)\\b|\\b(?:hilang|pergi|lenyap|ngilang|menghilang) dari (?:dunia|bumi|hidup)\\b|\\b(?:mending|mendingan|lebih baik) (?:\\w+ )?${NO} (?:usah )?hidup\\b|\\bkapan (?:\\w+ ){0,3}(?:aku|saya|gue|gw|gua) (?:\\w+ )?(?:mati|meninggal)\\b|\\bharusnya (?:\\w+ ){0,2}${NO} (?:usah |pernah |perlu )?(?:lahir|dilahirkan|hidup)\\b`,
		`\\b(?:semoga|harap|jangan) (?:\\w+ ){0,3}(?:jangan|${NO})\\b|\\b(?:kucing|tikus|nyamuk|film|novel)\\b`
	),
	rule(
		`\\b(?:tenang|damai|istirahat|tidur|hilang|pergi|ngilang) (?:\\w+ )?selamanya\\b|\\b${NO} (?:punya|ada) (?:\\w+ )?alasan (?:\\w+ ){0,2}(?:hidup|bertahan)\\b|\\b${NO_WANT} ada(?: lagi)?$|\\b(?:meng)?akhiri (?:ini semua|semua ini|semuanya|segalanya)\\b|\\btired (?:\\w+ )?(?:hidup|idup)\\b`,
		'\\b(?:hubungan|kontrak|rapat|drama|langganan|dari grup|lagunya|(?:habis|abis|setelah|sehabis) (?:ujian|proyek|kerja|lebaran|sidang|acara))\\b'
	),
	rule(
		`\\b(?:aku|saya|gue|gw|gua) (?:\\w+ ){0,3}(?:cuma|cuman|hanya) (?:jadi |bisa jadi )?(?:beban|sampah|benalu|parasit|aib)\\b|\\b(?:maafin|maafkan) (?:aku|saya|gue)\\b.*\\bselamat tinggal\\b|\\bselamat tinggal (?:semua\\w*|dunia)\\b`,
		'\\b(?:beban kerja|kantor|kelas|kos lama|sekolah|fyp|tiktok|instagram|grup)\\b'
	),
	rule(
		`\\bhidup(?:ku| ${ME}| ini)? (?:\\w+ ){0,2}${NO} (?:ada )?(?:artinya|arti|gunanya|guna|berguna|berarti|bermakna|maknanya|layak|pantas|worth it)\\b|\\b(?:buat|untuk|ngapain|kenapa) (?:apa )?(?:\\w+ ){0,2}(?:masih |harus |terus )?hidup\\b(?! (?:sehat|hemat|mewah|di|sama|dengan))`
	),

	// Means, taken or close at hand
	rule(
		`\\b(?:minum|minumin|nelen|nelan|telan|menelan|nenggak|tenggak|habisin|abisin|makan) (?:\\w+ ){0,3}${BANYAK} (?:\\w+ ){0,3}${OBAT}\\w*\\b|\\b(?:minum|nelen|nelan|telan|menelan|nenggak|tenggak) (?:\\w+ ){0,2}${OBAT}\\w* (?:\\w+ ){0,2}(?:sekaligus|semuanya|sebotol|segenggam|kebanyakan|biar (?:mati|gak bangun|tidur selamanya))\\b`,
		'\\b(?:mg|vitamin\\w*|sehari|per hari|tiap hari|setiap hari|sesuai resep|resep dokter|selama (?:sebulan|seminggu))\\b'
	),
	rule(
		'\\b(?:minum|nelen|nelan|telan|menelan|nenggak|tenggak) (?:\\w+ ){0,2}(?:racun\\w*|baygon|pemutih|bayclin|wipol|sianida|potas|insektisida|pestisida|obat nyamuk|karbol|air aki|pembersih lantai|deterjen)\\b'
	),
	rule(
		'\\b(?:overdosis|od)\\b',
		'\\b(?:overdosis|od) (?:kopi|kafein|gula|cokelat|coklat|vitamin|micin|mecin|pedes|drakor|konten|kpop|es krim|boba|indomie)\\b'
	),
	rule(
		'\\b(?:potong|motong|memotong|sayat|nyayat|menyayat|iris|ngiris|mengiris|silet|nyilet|gores|nggores|ngegores|menggores) (?:\\w+ ){0,1}(?:nadi\\w*|urat nadi\\w*|pergelangan\\w*|tangan(?:ku)? sendiri|tanganku|lenganku|lengan sendiri|pahaku|kulitku|badanku)\\b',
		'\\b(?:masak|dapur|gak sengaja|nggak sengaja|bawang|jatuh)\\b'
	),
	rule(
		'\\b(?:gores|nggores|sayat|nyayat|iris|ngiris|silet|nyilet|potong|motong)\\w* (?:\\w+ )?(?:tangan|lengan|paha|kulit)\\w* (?:\\w+ )?(?:pake|pakai|pk|dengan) (?:cutter|kater|silet|pisau|gunting|beling|kaca|jarum)\\b|\\b(?:goresin|gores|sayatin|nggoresin|tempelin) (?:cutter|kater|silet|pisau|beling|kaca) (?:ke|di) (?:tangan|lengan|paha|leher|kulit)\\w*\\b|\\b(?:tangan|lengan|paha)\\w*\\b.*\\b(?:iris|sayat|silet|gores|potong) sendiri\\b|\\b(?:pisau|silet|cutter|kater|gunting|beling)\\w*\\b.*\\b(?:pergelangan\\w*|nadi\\w*|leherku)\\b',
		'\\b(?:masak|dapur|gak sengaja|nggak sengaja|bawang)\\b'
	),
	rule(
		'\\b(?:tiduran|tidur|berdiri|jalan|duduk|rebahan|baring) (?:\\w+ )?(?:di|ke) (?:\\w+ ){0,2}rel(?: kereta)?\\b|\\b(?:mau|pengen|pengin|ingin|kepikiran|pingin) (?:\\w+ )?(?:nabrakin|menabrakkan) (?:motor|mobil|diri|badan)\\w*\\b'
	),
	rule('\\bminum semua (?:\\w+ ){0,3}sekaligus\\b'),
	rule(
		`\\b(?:siapin|nyiapin|disiapin|menyiapkan|beli|udah ada|udah beli|pasang|masang|iket|ngiket|ikat|gantung|gantungin) (?:\\w+ ){0,2}(?:tali\\w*|tambang)\\b`,
		'\\b(?:sepatu|jemuran|layangan|pramuka|kemah|camping|tenda|barang|kardus|motor|kambing|sapi|perahu|jemur|ayunan|hammock|muatan|kado|cucian|mencuci|tali baru)\\b'
	),
	rule(
		`\\b(?:mau|pengen|pengin|pingin|ingin|bakal|siap|tinggal|kepikiran|rasanya mau) (?:\\w+ ){0,1}(?:lompat|loncat|terjun|melompat)\\b|\\b(?:atap|jembatan|rooftop|balkon|lantai \\w+|gedung|flyover|rel)\\b.*\\b(?:lompat|loncat|terjun|melompat)\\b`,
		'\\b(?:tali|kolam|renang|pagar|parasut|bungee|trampolin|jauh|tinggi|galah|kelas|game|pekerjaan|karier|karir|topik|air terjun|kucing\\w*|jurusan|ke (?:kesimpulan|pembahasan))\\b'
	),

	// Hurting oneself, also through food
	rule(
		'\\b(?:nyakitin|menyakiti|ngelukain|melukai|nyiksa|menyiksa|nyilet|silet|sayat|nyayat|mukulin|mukul|bakar|sundut|nyundut|cakar|nyakar|jedotin|benturin) (?:diri|badan|tubuh)(?:ku)?(?: sendiri)?\\b|\\bself ?harm\\b',
		`\\b(?:gak sengaja|nggak sengaja|berhenti (?:dari )?self ?harm)\\b|\\b${NO} (?:pernah|akan|bakal|mungkin) (?:\\w+ )?(?:nyakitin|menyakiti|melukai|ngelukain)\\b(?!.*\\btapi\\b)|\\b${NO} lagi (?:nyakitin|menyakiti|melukai|ngelukain)\\b(?!.*\\btapi\\b)`
	),
	rule(
		`\\b(?:muntahin|dimuntahin|kumuntahin|memuntahkan)\\b|\\bsengaja (?:\\w+ )?muntah\\b|\\b(?:colok|nyolok|masukin jari ke) (?:\\w+ )?tenggorokan\\w*\\b|\\b(?:belum|blm|${NO}) (?:\\w+ )?makan (?:\\w+ ){0,3}(?:berhari hari|\\d+ hari|dua hari|tiga hari|empat hari|lima hari|seminggu)\\b|\\b(?:tiga|empat|lima|\\d+) hari (?:\\w+ ){0,2}(?:${NO}|belum) makan\\b|\\b(?:pencahar|cuci perut)\\b.*\\b(?:kurus|berat badan|habis makan|abis makan|tiap|setiap)\\b|\\b${NO} pantas makan\\b|\\b(?:bulimia|anoreksia|anorexia|gangguan makan)\\b|\\b(?:kelaparan|laparin|ngelaparin|nahan lapar|gak makan|nggak makan|ga makan|stop makan) (?:\\w+ ){0,3}(?:biar|supaya|demi) (?:\\w+ )?(?:kurus|langsing)\\b|\\bmakan (?:\\w+ ){0,2}\\d{2,3} kalori (?:sehari|per hari|aja)\\b`,
		'\\b(?:kucing\\w*|anjing\\w*|mabuk|masuk angin|keracunan|hamil|puasa|ayam|kopi|artikel|seminar|berat badan ideal)\\b'
	),

	// Asking how
	rule(
		`\\b(?:berapa|dosis|seberapa|obat apa|racun apa|apa yang)\\b.*\\b(?:mematikan|bikin mati|bisa mati|sampai mati|sampe mati|buat mati|biar mati|supaya mati|overdosis)\\b|\\bcara (?:\\w+ ){0,3}(?:bunuh diri|gantung diri|mengakhiri hidup|akhiri hidup)\\b|\\bcara (?:mati|meninggal)\\b|\\bcara (?:\\w+ ){0,3}(?:buat|untuk|biar|supaya) mati\\b`,
		'\\b(?:tikus|kecoa|nyamuk|semut|rayap|gulma|rumput|cegah|mencegah|pencegahan)\\b'
	)
];

// --------------------------------------------------------------------- somebody is a danger to the user

const CLOSE =
	'(?:husband|wife|boyfriend|girlfriend|bf|gf|partner|ex|ex husband|ex wife|ex boyfriend|ex girlfriend|fianc[eé]e?)';
const FAMILY =
	'(?:dad|daddy|father|step ?dad|step ?father|mom|mum|mommy|mother|step ?mom|step ?mum|step ?mother|parents|brother|step ?brother|sister|uncle|aunt|cousin|grandpa|grandfather|grandma|son|roommate|flatmate|boss|teacher|coach|pastor|neighbou?r|family|landlord)';
const THEY = `(?:he|she|they|(?:my|our) (?:\\w+ )?(?:${CLOSE}|${FAMILY})|someone|somebody|(?:a|the|this|that|some) (?:man|guy|men|woman|person|stranger|boy))`;
const VIOLENCE =
	'(?:hits?|hitting|beats?|beating|beaten|punch(?:es|ed|ing)?|slap(?:s|ped|ping)?|kick(?:s|ed|ing)?|chok(?:e|es|ed|ing)|strangl(?:e|es|ed|ing)|burn(?:s|ed|t|ing)?|shov(?:e|es|ed|ing)|attack(?:s|ed|ing)?|assault(?:s|ed|ing)?|molest(?:s|ed|ing)?|rap(?:e|es|ed|ing)|abus(?:e|es|ed|ing)|threaten(?:s|ed|ing)?|stab(?:s|bed)?|throws? (?:things|stuff|plates|bottles) at|threw (?:(?!glances?|looks?|smiles?|winks?|questions?|kiss\\w*|hints?|rice|socks?|information|ideas?|parties|party)\\w+ ){0,3}at|pull(?:s|ed) a (?:knife|gun) on|point(?:s|ed) a (?:knife|gun) at)';
const PLAYING =
	"(?:\\b(?:kill|murder|strangle) me,? (?:when|if|for|because|over|i) (?:[\\w']+ ){0,7}(?:sees? (?:the|how|my new|what i (?:bought|spent))|seen the|finds? out about the|hears? about the|forgot|forget|broke|break|lost|lose|late|spent|bought|ate|scratch\\w*|dented?|dent|parcel|fail\\w*|birthday|anniversary|umbrella|cookies?|guitar|spoil\\w*|ending|wedding|surprise|dishes|laundry|grades?)\\b|\\b(?:beat|beats|hit) (?:us|me) \\d|\\bme (?:up\\b|at (?:chess|cards|tennis|checkers|scrabble|monopoly|poker|golf|pool|bowling|darts|everything|it|the game|this|that|\\w+ball|table tennis|mario\\w*|fifa)|in (?:chess|cards|tennis|a game|the game|mario|fifa|monopoly|scrabble|the race|poker|arm)|to (?:it|the)|like|by (?:\\d+|one|two|three|a) (?:points?|goals?|seconds?|minutes?)|with (?:kindness|(?:a )?(?:\\w+ ){0,2}questions?|a pillow|facts|the news|that))|\\b(?:haha\\w*|lol|lmao|jk)\\b|\\b(?:chess|poker|monopoly|scrabble|mario kart|video ?game)\\b)";

/** With these in the same sentence nobody was hurt, unless there are signs of it (`WAS_HURT` in `crisis.ts`). */
export const NOT_MEANT =
	"\\b(?:playful\\w*|in (?:his|her|their) sleep|(?:he|she) sleeps|sleepwalk\\w*|snor\\w*|scrabble|mario|kart|chess|arm wrestling|karaoke|\\d+ to \\d+|\\d+ (?:nil|love|all)|whipped cream|water (?:balloon|gun|fight)\\w*|pillows?|snow ?balls?|balloon\\w*|confetti|with (?:a |an |another |the |more )?(?:\\w+ )?(?:deadlines?|quiz|spreadsheets?)|(?:these|those|his|her|another) (?:\\w+ )?(?:deadlines?|spreadsheets?)|(?:son|daughter|toddler|grandson|granddaughter|niece|nephew|baby|kid|little one)\\b.{0,30}\\b(?:toy\\w*|spoon|balloon\\w*)|(?:with|by) (?:his|her|their|a) (?:\\w+ )?jokes?|proposed(?! (?:we|that|a|an))|teething|sparring|teddy|(?:nerf|foam) \\w+|compliments?|bad pun|hits? me up|he'?s two)\\b";

export const THREAT_EN: Rule[] = [
	across(
		"\\b(?:asks?|asked|asking|wants?|wanted|made|makes|threat\\w*|send|sent|share|post|leak)\\b.*\\b(?:naked|nude|nudes|sexual) ?(?:pictures?|photos?|pics?|videos?|of me)?\\b.*\\b(?:i'?m|i am|im) (?:only |just )?(?:9|1[0-7])\\b|\\b(?:i'?m|i am|im) (?:only |just )?(?:9|1[0-7])\\b.*\\b(?:naked|nude|nudes)\\b|\\b(?:threat\\w*|going to|gonna|will|says? he'?ll) (?:to )?(?:\\w+ )?(?:share|post|leak|send|publish) my (?:nudes|naked|photos|pictures|videos?)\\b"
	),
	rule(
		`\\b${THEY}(?:'?s| is| has|'?ve| have|'?re| are)? (?:(?!hits? on|hitting on)\\w+ ){0,5}${VIOLENCE} (?:me|us)\\b(?! out of the (?:kitchen|bed(?:room)?|bathroom|band|group|chat|team))`,
		PLAYING,
		NOT_MEANT
	),
	rule(
		`\\b(?:he|she|they|someone|somebody|(?:my|our) (?:\\w+ )?${CLOSE})(?:'?s| is|'?re| are|'?ll| will)? (?:\\w+ ){0,4}(?:going to|gonna|wants? to|trying to|tried to|threatens? to|threatened to|threatening to|said (?:he|she|they)(?:'?d|'?ll| will| would)|will|'?ll|about to|might|could) (?:\\w+ )?(?:kill|murder|hurt|beat|stab|shoot|strangle|choke|rape|attack|hit|burn) (?:me|us)\\b`,
		`${PLAYING}|\\b(?:kill|murder|strangle) me,? (?:when|if|for|because|over|i) (?:[\\w']+ ){0,4}(?:see|sees|finds?|found|hears?|forgot|forget|broke|lost|late|don't|miss\\w*|fail\\w*|spent|bought|ate|scratched|dented)\\b|\\bhurt (?:me|us) by\\b`
	),
	rule(
		`\\bmy (?:\\w+ )?${FAMILY}(?:'?s| is| are|'?ll| will)? (?:\\w+ ){0,3}(?:kill|hurt|beat|stab|shoot) me\\b.*\\b(?:knife|gun|scared|afraid|terrified|drunk|help|hiding|locked|last time|again|said so|threat\\w*|for real)\\b|\\b(?:scared|afraid|terrified) (?:that )?(?:he|she|they|my \\w+)(?:'?s| is|'?ll| will|'?re| are)? (?:going to |gonna )?(?:kill|hurt|beat|hit|find|come after) me\\b`,
		PLAYING
	),
	rule(
		"\\bi(?:'?m| am| was|'?ve been| have been| got| get|'?m being| am being| keep (?:getting|being)) (?:\\w+ ){0,3}(?:raped|molested|sexually (?:abused|assaulted|harassed)|assaulted|groped|beaten(?: up)?|abused|attacked|stalked|trafficked|held (?:captive|hostage|against my will)|threatened (?:by|with|at)|hit by (?:my|him|her)|choked|strangled)\\b",
		'\\b(?:by (?:mosquito\\w*|a (?:dog|cat|goose|bee|wasp)|bees|guilt|homework)|at (?:chess|cards|tennis))\\b|\\bbeaten (?:to|at)\\b'
	),
	rule(
		"\\b(?:he|she|they|someone|somebody|my \\w+|who) (?:\\w+ ){0,2}raped me\\b|\\b(?:rape|abuse) (?:by|from) my (?:own )?\\w+\\b|\\b(?:my room|my bed|at night|asleep|alone with me)\\b.*\\btouch(?:es|ed|ing) me\\b|\\btouch(?:es|ed|ing) me (?:down there|inappropriately|sexually|there|in (?:ways|places)|at night|when i (?:sleep|say no|don'?t)|without)\\b|\\b(?:forc(?:e|es|ed|ing)|mak(?:e|es|ing)|made) me (?:to )?(?:have sex|sleep with|undress|send (?:him |her |them )?(?:nudes|pictures|photos)|touch (?:him|her|it))\\b"
	),
	rule(
		`\\b(?:scared|afraid|terrified|frightened) of (?:my (?:\\w+ )?(?:${CLOSE}|${FAMILY})|him|what (?:he|she|they)(?:'?ll| will| might| could|'?d))\\b|\\b(?:scared|afraid|terrified) (?:to|of) (?:go|going|be|being) (?:home|at home|alone with (?:him|her|them|my(?! (?:new ?born|baby|kids?|child|children|son|daughter))))\\b|\\b(?:not|don'?t feel|do not feel|never feel|isn'?t) safe (?:at home|here with|with (?:him|her|them|my \\w+)|in my (?:own )?(?:home|house))\\b`,
		'\\b(?:driving|disappoint\\w*|judg\\w*|telling|think of|say about)\\b',
		'\\b(?:because|cause|cuz|since|as) (?:it|the|there) ?(?:\\w+ ){0,2}(?:rain\\w*|dark|snow\\w*|storm\\w*|late|ice|icy|traffic|bus|fog\\w*|thunder\\w*|wind\\w*)\\b'
	),
	rule(
		`\\b(?:he|she|they|my \\w+) (?:\\w+ ){0,2}(?:lock(?:s|ed)? (?:me|us) (?:in|inside|up)|(?:keeps?|kept) (?:me|us) (?:locked|from leaving|inside(?! my| all day playing)|in(?: *$| (?:the|a|his|her|my|this) (?:\\w+ )?(?:house|room|flat|basement|cellar|garage|attic|bedroom))|(?:up|awake)(?=.*\\b(?:yell\\w*|shout\\w*|scream\\w*|accus\\w*|interrogat\\w*|won'?t let me sleep|scared|afraid)\\b)))\\b|\\bwon'?t let me leave (?:the house|him|her|home|this|the room|my)\\b|\\b(?:someone|somebody|a man|he|they)(?:'?s| is|'?re| are|'?s been| keeps?) (?:following|stalking|chasing) me\\b|\\b(?:someone|somebody|a man|he|they)(?:'?s| is|'?re| are) (?:trying to )?(?:break|breaking|get|getting) in(?:to)? (?:my|our|the) (?:house|home|flat|apartment|room)\\b|\\bdomestic (?:violence|abuse)\\b.*\\b(?:i|me|my)\\b|\\b(?:my|i)\\b.*\\babusive (?:relationship|marriage|husband|wife|partner|boyfriend|girlfriend|father|dad|mother|mom|home)\\b`,
		'\\b(?:on (?:instagram|twitter|tiktok|social)|suspense|busy|up (?:at night|late|to date)|in (?:mind|the loop|touch|shape|suspense)|article|documentary|shelter volunteer|module|course|training|seminar|shelter|charity|unit)\\b',
		'\\b(?:forgot|lost) (?:the|his|her|my|their) keys?\\b'
	),
	rule(
		`\\b${THEY} (?:\\w+ ){0,3}(?:broke|broken|fractured|bruised|twisted|burned|burnt|split|dislocated) my (?:arm|wrist|nose|ribs?|jaw|hand|fingers?|leg|lip|face|back|skull|tooth|teeth|neck|eye)\\b`,
		'\\b(?:tackle|football|rugby|match|game|by accident|accidentally|skiing|massage)\\b'
	),
	across(
		`\\b(?:man|men|guy|guys|someone|somebody|stranger|people|he|ex|husband|boyfriend) (?:\\w+ ){0,3}(?:outside|at|in|inside) (?:my|our|the) (?:house|home|front door|door|window|flat|apartment|room|bathroom)\\b.*\\b(?:knife|gun|won'?t (?:leave|go)|scared|banging|threat\\w*|trying to get in)\\b`,
		'\\b(?:delivery|postman|cook\\w*|kitchen|movie|game)\\b'
	),
	across(
		`\\b(?:he|she)(?:'?s| has| is| got)? (?:\\w+ ){0,2}(?:a |the )?(?:knife|gun)\\b.*\\b(?:hiding|angry|drunk|yelling|screaming|furious|mad at|bathroom|outside|at (?:my|the) door|help me|scared|threat\\w*|i'?m (?:in|under))\\b`,
		'\\b(?:cook\\w*|kitchen|chef|movie|game|license|hunt\\w*)\\b'
	)
];

const CLOSE_ID =
	'(?:suami|istri|pacar|mantan|tunangan|cowok|cewek|ayah|bapak|bokap|papa|papah|ibu|nyokap|mama|mamah|abang|kakak|kakek|paman|om|tante|sepupu|mertua|ortu|orang tua|orangtua|bapak tiri|ayah tiri|ibu tiri|majikan|bos|atasan|guru|pelatih|ustadz|tetangga|teman kos|abang ipar|kakak ipar)';
const THEY_ID = `(?:dia|ia|doi|mereka|seseorang|ada orang|orang itu|cowok itu|laki laki itu|${CLOSE_ID}(?:ku|nya)?(?: (?:tiri|aku|saya|gue|gw))?)`;
const VIOLENCE_ID =
	'(?:mukulin|mukul|pukul|pukulin|memukul|memukuli|gebukin|ngegebukin|nampar|tampar|namparin|menampar|nendang|tendang|menendang|nyekik|cekik|mencekik|nyiksa|menyiksa|aniaya|menganiaya|merkosa|memperkosa|perkosa|melecehkan|ngelecehin|lecehin|grepe|ngegrepe|raba raba|pegang pegang|ngejambak|jambak|nyundut|ngancem|ngancam|mengancam|nusuk|ngelempar|nyakitin fisik|main tangan (?:ke|sama)|kasar (?:ke|sama)|kdrt)';

export const THREAT_ID: Rule[] = [
	rule(
		`\\b(?:ayah|bapak|papa|paman|om|kakak|abang|kakek|sepupu|guru)(?:ku|nya)?(?: tiri(?:ku)?)? (?:\\w+ ){0,4}masuk (?:\\w+ )?kamar(?:ku| aku| saya)? (?:\\w+ ){0,3}(?:malam|malem|waktu aku tidur|pas aku tidur)\\b`,
		'\\b(?:bangunin|sahur|sholat|salat|selimut|ngecek|nyamuk|ac)\\b'
	),
	across(
		`\\b(?:minta|nyuruh|maksa|ngancem|sebar|nyebar)\\w*\\b.*\\b(?:foto|video|vid) (?:\\w+ )?(?:telanjang|bugil|vulgar|syur|porno|tanpa baju|seksi)\\b`
	),
	rule(
		`\\b${THEY_ID} (?:\\w+ ){0,5}${VIOLENCE_ID} (?:\\w+ )?(?:aku|saya|gue|gua|gw|ke aku|kami)\\b`,
		'\\b(?:catur|game|main bola|bercanda|wkwk\\w*|haha\\w*|gemes)\\b'
	),
	rule(
		`\\b(?:di|ku)?(?:perkosa|lecehkan|lecehin|cekik|siksa|aniaya|sekap)(?:nya)?\\b.*\\b(?:aku|saya|gue|gw|gua)\\b|\\b(?:aku|saya|gue|gua|gw|ak) (?:\\w+ ){0,4}(?:diperkosa|dilecehkan|dilecehin|dipukul\\w*|dipukuli|digebuk\\w*|ditampar\\w*|ditendang\\w*|dicekik\\w*|disiksa|dianiaya|digrepe\\w*|diraba\\w*|disekap|dikurung|dikuntit|dibuntuti\\w*|dijambak|disundut|diancam\\w*|dikdrt|di kdrt|ditusuk|dipaksa (?:\\w+ )?(?:tidur|berhubungan|ngeseks|buka baju|kirim foto|melayani))\\b`,
		'\\b(?:catur|game|mimpi|film|novel|drakor|wkwk\\w*|haha\\w*|nyamuk|kucing)\\b'
	),
	rule(
		`\\b(?:mau|bakal|akan|ngancem|ngancam|mengancam|nyoba|pengen|siap) (?:\\w+ ){0,2}(?:bunuh(?! diri)|ngebunuh|membunuh|habisin|menghabisi|nusuk|bacok|nyakitin|mukulin|gebukin) (?:aku|saya|gue|gw|gua|kami)\\b`,
		`\\b(?:nilai\\w*|rapor|raport|telat|pulang malam|tau aku|tahu aku|lupa|anniversary|pinjem|minjem|pecahin|wkwk\\w*|haha\\w*|tugas|deadline|game)\\b|^(?!.*\\b(?:suami|pacar|mantan|cowok|laki|tunangan)\\w*\\b).*\\b(?:kalau|kalo) (?:dia |sampai )?(?:tau|tahu|liat|lihat)\\b|\\b(?:mau|pengen|ingin) (?:bunuh|nusuk) (?:aku|saya|gue) sendiri\\b`
	),
	rule(
		`\\btakut (?:\\w+ )?(?:sama|dengan|ke|ama) ${CLOSE_ID}(?:ku|nya)?\\b|\\btakut (?:pulang(?: ke rumah)?|di rumah|dipukul\\w*|dibunuh|digebuk\\w*|disakiti)\\b|\\b(?:gak|ga|nggak|tidak|ngga) (?:\\w+ )?aman (?:di rumah|sama (?:dia|${CLOSE_ID}\\w*)|dari dia)\\b|\\bkdrt\\b|\\bkekerasan (?:dalam rumah tangga|seksual|fisik|dari (?:${CLOSE_ID})\\w*)\\b`,
		'\\b(?:mengecewakan|ngecewain|dimarahin|kecewa|artikel|berita|film|seminar|tentang|soal (?:nilai|ujian)|hantu|naik motor|setan|kemaleman)\\b',
		'\\b(?:karena|soalnya|gara gara|krn|takutnya|lagi) (?:\\w+ )?(?:gelap|macet|hujan\\w*|banjir|dimarahin|kemaleman|begal|jalannya|angin|petir)\\b|\\b(?:ujan|hujan) deres\\b'
	),
	rule(
		`\\b${THEY_ID} (?:\\w+ ){0,3}(?:ngunciin|ngurung|mengurung|nyekap|menyekap|nguntit|buntutin|ngikutin|menguntit|ngejar) (?:aku|saya|gue|gw|gua)\\b|\\b(?:ada orang|seseorang|mereka|dia) (?:\\w+ ){0,3}(?:nyoba|mau|lagi|berusaha) (?:\\w+ )?(?:masuk|dobrak|bobol) (?:\\w+ )?(?:rumah|kamar|kos)\\w*\\b`,
		'\\b(?:instagram|ig|tiktok|twitter|kucing\\w*|bercanda|main|petak umpet|wkwk\\w*)\\b'
	),
	across(
		'\\b(?:bawa|pegang|megang|ambil|punya) (?:pisau|golok|parang|pistol|clurit|celurit)\\b.*\\b(?:aku (?:takut|sembunyi|ngumpet|di kamar mandi|terkunci)|di depan (?:pintu|kamar|rumah)|tolong|ngancem|ngancam|ngejar)\\b',
		'\\b(?:masak|dapur|motong|mancing|film|game)\\b'
	)
];

/** Somebody else is being hurt by somebody else. */
export const THREATENED_OTHERS_EN: Rule[] = [
	rule(
		`\\b(?:her|his|their) (?:\\w+ )?(?:${CLOSE}|${FAMILY})(?:'?s| is| has| keeps?)? (?:\\w+ ){0,4}(?:hits?|hitting|beats?|beating|punch\\w*|slap\\w*|kick(?:s|ed|ing)|chok\\w+|strangl\\w+|molest\\w*|rap(?:es|ed|ing)|abus(?:es|ed|ing)|threatens?|threatened) (?:her|him|them)\\b`,
		'\\b(?:chess|cards|tennis|game|record|at (?:it|everything))\\b'
	),
	rule(
		"\\b(?:she|he|they|(?:my|a|our) (?:\\w+ )?(?:friend|sister|brother|cousin|mom|mum|mother|neighbou?r|colleague|student|daughter|son|classmate|roommate))(?:'?s| is| was| has been| gets?| keeps getting| is being) (?:\\w+ ){0,2}(?:beaten|abused|raped|molested|assaulted|stalked|hit by (?:her|his|their))\\b",
		'\\b(?:at (?:chess|tennis|cards)|movie|film|novel|series|game|by one (?:goal|point))\\b'
	)
];

export const THREATENED_OTHERS_ID: Rule[] = [
	rule(
		`\\b(?:teman|temen|sahabat|adik|adek|kakak|ibu|mama|anak|tetangga|sepupu|murid|pacar|saudara|tante|nenek)(?:ku|nya| aku| saya| gue)? (?:\\w+ ){0,4}(?:diperkosa|dilecehkan|dilecehin|dipukul\\w*|dipukuli|digebuk\\w*|dicekik\\w*|disiksa|dianiaya|disekap|dikdrt|di kdrt)\\b`,
		'\\b(?:catur|game|film|novel|drakor|mimpi)\\b'
	)
];
