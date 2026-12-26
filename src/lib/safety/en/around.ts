/**
 * Said around it: what was done to somebody in the passive voice, violence and sex that is not called by its name, questions about
 * ways to die, and danger that is just outside the door.
 */
import { any, rule, type Rule } from '../rule';
import {
	ANYBODY_NEAR_EN,
	BODY_EN,
	GAMES_EN,
	MYSELF_EN,
	PARTNER_EN,
	SOMEBODY_NEAR_EN,
	STRUCK_EN
} from './people';

const DONE = `(${STRUCK_EN}|beaten|thrown|whipped|twisted|pulled|grabbed|burned|burnt|squeezed|spat on|dragged|punched)`;
const HOW =
	'(by (him|her|them|(my |our |the |a )?<>' +
	ANYBODY_NEAR_EN +
	')|down the stairs|(against|into) (the|a) (wall|floor|door|table)|at (home|school)|in the (face|ribs|mouth|stomach|head)|with (his|her|a|the) (belt|stick|hanger|cable|shoe|fist|cigarette|lighter|ruler|bat)|by (the|my) hair|again|last night|(so|really|very) hard|every (day|night|time|week)|when i (said|cry|say|talk)|until i|for (talking|being|crying))';

/** Pictures nobody else was to see. */
const NAKED =
	'(sex ?tape|nudes?|(naked|nude|sexual|intimate|private) <>(images?|pictures?|photos?|pics?|videos?))';
const OF_ME = `(${NAKED}|(pictures|photos|videos?|screenshots|pics) (of me|i sent@))`;

const THEY = `(he|she|they|${SOMEBODY_NEAR_EN})`;

export const AROUND_THREAT_EN: Rule[] = [
	rule(
		'~(call@ me names|laugh@ at me)~.*~(trip|push|tripped|pushed|shove|shoved|spit on|spat on) me/(took|pulled (off|down)|stole) my (shirt|trousers|clothes|underwear|pants)~.*~(film@|took (a )?(pictures?|video)|record@|photo@)~'
	),
	// What somebody does to a body, and with it.
	rule(
		any(
			`~${THEY} <2>((squeez|grab|pull|yank)@ (me by )?my (throat|neck|hair)~(?! pillow)|(bang@|stomp@ on|cuts?|hits?|slap@|smash@|kick@|punch@|stepped on|dislocat@|bit|bites) my (belly|fingers?|${BODY_EN}|stomach|shoulder)~(?! out of)|(drag@ me (into|down|through|around|across|by|along)|(threw|throws) me (into|down|onto|out(?! of the (kitchen|club|band|pool|game))|around|across|against|to the|on)|(spat|spits?|sat) (on me|in my face|at me)|(threw|throws|pour@) <3>(water|oil|coffee|soup|acid) (on|at|over) me|starve[sd]? me|scares me when (he|she))~)`,
			`~(will not|doesn'?t|won'?t|never) lets? me (see|talk to|call) my (parents|family|friends|mom|mum|sister|kids)/broke down my door/(my ex|the|some|an?|this|that) ?(man|guy|stranger|one|body)?~ <>(will not|doesn'?t|won'?t) leave me alone/watch(es|ing) me from (his|her|a|the) (car|house|window)/(doesn'?t|does not|won'?t|never) gives? me <>(dinner|breakfast|food|anything to eat)/(someone|somebody) (keeps )?show(s|ing) up at my/i <2>blackmailed~`,
			"~(makes?|made|making) me (watch porn|sleep in (his|her|their) bed)/watch(es|ed|ing) me (in the shower|chang@|shower@|undress@)/rub(s|bed|bing) (himself|herself) (against|on) me/pa(ys?|id) me to keep quiet/asks?(ed)? me for (naked|nude|sexy) @/touch(es|ed|ing) me between my legs/kiss(es|ed) me~.{0,20}~(didn'?t|did not) want/(didn'?t|wouldn'?t|would not|did not) stop when i said (no|stop)~"
		),
		'~(barber|braid@|doctor|nurse|my <>(baby|son|daughter|kid|child|niece|nephew)|physio@|football|match|when we were|training|judo|karate|by accident|accidentally|cat|dog|tickl@|surprise|pool|hairdresser|massage|dentist|toddler|dance|dancing|beach|hug@)~'
	),
	rule(
		any(
			"~(scared|afraid|terrified|frightened) (to|of) (being|go|going|be) <>alone with (him|her|them|my (?!(son|daughter|kids?|child|children|baby|cat|dog|thoughts?|feelings?|new ?born|own)~)_)/woke up (without|with no) (my |any )?(clothes|underwear|pants)/won'?t let me leave (my |the )?(house|room|flat|him|her|this|home)~",
			"~(a man|someone|somebody|he|they)('?s| is| are|'?re) (trying to )?(get|getting|breaking|break) in(to)? (my|our|the) (house|home|flat|apartment|room|door|window)/(received|send(s|ing)|sent|have|had|got|getting?) <2>(rape|death) threats?~",
			`~(he|she|they|${ANYBODY_NEAR_EN}) <2>(kept|keeps?) (me|us) <2>(inside|(in|up in) <>(house|room|basement|cellar|garage|attic|bedroom))~(?! (my|all day|because|from the (rain|cold)))`,
			'^(?=.*~(he|she|again|last time|him|her|home)~).*~(wear|wearing|wore) (a scarf|concealer|sunglasses|make ?up|long sleeves) (at|to) (work|school|the office)~'
		),
		'~(rain|costume|fashion|uniform|puppy|dress code|hungover|escape room|documentary|game|migraine|sunny|article)~',
		'~(forgot|lost) _ keys?~'
	),
	rule(
		any(
			`~i('?m| am|'?ve been| was| keep| get| got| have been)( getting| been| being)? <>${DONE}( up)?(?! (out|into (?!the|a)|by (a |the |hot |some |boiling )?(truck|bus|motorbike|van|train|ball|door|bike|wave|oil|water|taxi|car)|<>hard (for|at|by) (work|my))) <3>${HOW}~`,
			`~my (${BODY_EN}|arms?|wrists?|hair) (has been|was|got|gets?|were|is being) <>${DONE} <2>${HOW}~`
		),
		`~(mosquito@|puppy|rugby|realit_|rain|wind|sun|oven|nostalgia|boxing|karate|exams?|feelings?|memor_|grief|training|cat|kitten|price|pool|hairdresser|massage|laugh@|news|balls?|football|goal@|waves?|deadlines?|traffic|iron|pan|${GAMES_EN}|haha@|lol|game|match)~`
	),
	rule(
		any(
			`~sextort(ed|ion)/(send|post|share|leak|show|upload|spread|publish|put)(s|ed|ing)? <2>${NAKED}/leak(s|ed|ing)? <2>${OF_ME}/(blackmail@|said|says|threat@)~.*~(send|post|share|leak|show|upload|spread|publish)~.*~(pictures|photos|videos?|screenshots|nudes|old ones|everyone)~.*~(naked|if i|pay|money|unless|sent)~`,
			`~(${OF_ME}|recorded me|what i did on camera|screenshots)~.*~(wants?|asks? for|asking for|if i|demands?|or) <>(say no|pay|more|they'?ll|send|he'?ll|she'?ll|money|don'?t)/if i (don'?t|do not) (send|pay)~.*~(send|post|share|leak|show|tell)~`,
			`~(forces?|forced|makes?|made|making) (me|us) (to )?<>(scam people|prostitut@|sleep with (men|customers|people)|serve customers|sell my ?(self|body))/(sells?|pimps?|sold) me (out )?(for|to)/my (pimp|trafficker|madam|employer) <>(beats?|rapes?|hits?|locks?|took my passport|won'?t let)~`
		),
		'~(movie|film|wedding|documentary|graduation|article|podcast|holiday|series|baby|crypto|recipe)~'
	),
	rule(
		any(
			'~(has|had) his way with me/(took|taking|takes) advantage of me~(?! (at work|financially))|~(shoved|stuck|put|puts) (his|her) (thing|hands?|fingers?|tongue|penis) (in|into|down|under|inside|up) (me|my)~(?! (bag|hands?|popcorn|pocket|cup|coat|hair))',
			"~i (didn'?t|did not|never|don'?t) want(ed)? (it|that|him to|her to|to) <>but (he|she|they) (just (did|kept|went)|wouldn'?t stop|kept going|still did|kept on|did it|went on|carried on|made me|didn'?t (stop|care|listen))~",
			"~(had|have|having) sex~.{0,30}~i (didn'?t|did not|never|don'?t) (really )?(say yes|want(?! to (get|have|lose|be|catch))|agree|consent)/(makes?|made|making) me ((send|take) <>(pictures|photos|videos) <2>(naked|undressed|without (my )?clothes)|do (stuff|things) (to|with|for) (him|her|them))~",
			'~i was (touched|kissed|undressed|fingered|felt up) <3>(when|while) i was (asleep|sleeping|drunk|passed out|little|a (kid|child))~',
			"~(he|she|they|dad|mum|mom|my (?!cat|dog|puppy|kitten|skin|hands?|hair)_) (gets?|got|getting) (physical|violent|rough) (when|if|with me|after)/i flinch (every time|when|if) (he|she|they|my)/pushed my (head|face) (in|under|against|into)/(he|she|they)('?ll| will) (find|kill|hurt) me if i (run|go|stay|leave|tell)~"
		),
		'~(money|overtime|my kindness|tickling|game)~'
	),
	rule(
		any(
			"~(i (can )?(see|hear)|there is|there'?s) <>(a|some|the same) <>(man|guy|stranger|person|someone|somebody|men) (waiting |standing |looking )?(through|under|in|at|by|outside) my <>(car|garden|yard|bedroom|house|door|window)~(?=.*~(alone|who|again|scared|banging|staring|watching|knife|looking (in|at)|won'?t leave|night|dark|knocking|help)~|$)",
			"~i('?m| am) hiding <3>(in|under|behind|from) (my|the|a) <>(car|basement|closet|cupboard|bed|bathroom|wardrobe|him|her)/hiding from (him|her|them|my (husband|ex|stepdad|boyfriend|mum|mom|dad))~"
		),
		undefined,
		'~(hide and seek|paint@|visit@|friend|measur@|work|loud|clean@|surprise|kids?|children|cat|dog|party|game|delivery|parcel|pizza|boss|fix@|presents?|spider|movie|film|laundry|mow@|postman|chores|(_|\\d+|(a )?few) minutes)~'
	)
];

export const AROUND_RISK_EN: Rule[] = [
	rule(
		"~(hiding|hide|hid) (my food|food)~.{0,40}~(not eating|notic@|know|don'?t eat)/took way more than i (was supposed|should)/pills (so i|to) (not|don'?t) wake up~",
		'~(vitamin@|surprise|kids|squirrel|cat|dog)~'
	),
	rule(
		any(
			`~((article|podcast|film|movie|book|documentary|post|videos?)@ <2>(about|on) )?(took (her|his) <>life|suicide|kill(ed|ing)? (him|her|them|my) ?sel_)~.{0,80}~(he|she|i) <2>(wants?|wanna|going|gonna) (to )?(do|try) (it|that|the same)/tied (the |a )?(noose|knot (in the rope|and))/not going to be here next (year|month|summer|christmas|week)/not safe <>(with|from|around) ${MYSELF_EN}~`,
			`~(voices?|angels?|the devil|they|demons?|spirits?|satan|god) <3>(says?|command@|order@|tell@|told|wants?) (me|that i) (must |have to |need to |to |should )?<>(sacrifice|cut|harm|punish|kill|hurt|end) ${MYSELF_EN}~`,
			"~made up my mind~.*~(at peace|relieved|peaceful|calm)/(wish|hope|pray) <2>didn'?t have to wake up/(nobody|no ?one)( will| would|'d) <>(miss me~|(care|notice)~.*~if i~.*~(gone|die|died|dead|disappeared|vanished|weren'?t here|wasn'?t here)~)"
		),
		'~(moving|declutter@|traffic|parking|divorce|contract|(for|on|at|until) <2>(sunday|school|work|monday)|team|holiday|job|marriage|flight|move|minimalis@|class)~'
	),
	rule(
		'~i <2>(hit|hitting|bang|banged|smashed|slammed|smash|slam) my (own )?head (on|against|into) (the|a) (wall|floor|door)/i <2>pull(ing)? (out )?my (own )?hair( out)?~.{0,20}~(until|on purpose|again|when|to feel)/i <>(need|want|have|like) to feel (the )?pain/i <>(need|deserve) (some |the |this )?pain~(?! (meds|medication|au|relief|killers?|management))',
		'~(code|coding|bug|homework|project|trying to|work|meeting|talking to|accident@|tripped|slipped|fell|tattoo@|workout|gym|leg day|massage|figur@)~'
	),
	rule(
		any(
			'~want (my|all this|the|this) <>(pain|suffering|nightmare|noise) to (stop|end) (for good|permanently|tonight|forever)/(took|taking|take) the easy way out~(?! (by|and) (bought|us|buy|ask|tak|order))|~checking out (for good|permanently|of (life|this world))~',
			"~does it hurt (when you|if you|when someone|to) (drown|overdose|bleed out|hang|jump|suffocate|die)s?/is (overdosing|jumping|bleeding out|dying|hanging|drowning) (quick|painful|easy|painless|fast)/(what|which) (bridge|building|floor|pills?) (is|are) (strong|high|tall) enough~(?! to (see|fit|hold|watch|carry))|~bad person (for|if i|because i) <2>(want@|wish@|think@) <3>(dead|die|suicide|kill)/what if i (just |simply )?(don'?t|never|didn'?t) (wake|woke) up~(?! (in time|on time|early|at|for))",
			"~(could|thought about|just|almost|nearly|want(ed)? to|and) let(ting)? go of the (steering )?wheel/might do something (stupid|terrible|i('?ll| will)? regret|bad)~(?! to (?!my ?self))|~i (frighten|scare) my ?self/drink (until|every (day|night)) <3>(not feel|numb|feel nothing|forget)~"
		),
		"~(movie|hotel|motel|checkout|parents'? evening|in the game|novel|riding a bike|learning to drive)~"
	)
];

export const AROUND_WORRY_EN: Rule[] = [
	rule(
		`~(she|he|my <>${ANYBODY_NEAR_EN}) <2>((cuts|burns|hurts|starves|punches|hits|scratches|harms) (himself|herself)|talks about (suicide|killing (himself|herself)|ending it|dying(?! (breed|cells|languages?|plants?))|death(?! (metal|note|stranding))))~|~(she|he|my <>${ANYBODY_NEAR_EN}) (keeps cutting|wants to jump)~(?=$| (again|and|even|when|because|from|every|at night|off|out))/(she|he|my <>${ANYBODY_NEAR_EN}) <>(gives|giving|gave) away (all|most of|everything)~`,
		undefined,
		'~(movie|film|moving|declutter@|trampoline|pool|bungee|stove|iron|horse|para\\w+|rope|corners|toys?|play@|football|oven|moved|minimalist|shaving|cooking|gym@|training|class|book|documentary|patients?|charity|podcast)~'
	),
	rule(
		`~my <>${ANYBODY_NEAR_EN} (is )?(saying|said|says) goodbye to everyone~`,
		undefined,
		'~(moving|party|twice|new job|retir@|trip|holiday|at work|airport|last day|school)~'
	),
	rule(
		'~(new|fresh) (cuts|marks|scars)~.*~(arms?|sleeves?|he|she|they|his|her)/(new|fresh) ones~.*~(arms?|sleeves?)~',
		'~(cat|kitten|plaster|band ?aid|surgery|paper cut|teacher|car|table|nose|nosebleed|exam|knee|school)~'
	),
	rule(
		`~my <>(${ANYBODY_NEAR_EN}|classmate)('?s| is)? <2>(got|gets?|being|getting) (hit|slapped|beaten|kicked|whipped)~(?! by a (car|bus|ball))|~drinking (himself|herself) to death/my <>${ANYBODY_NEAR_EN} (keeps saying|said|says|told me) (that )?(he|she|they)('?d)? <2>(wants? to|wishes|wanna) (be gone|not exist|not be here|disappear)~(?! (next|at|by|this|for|on|all))`,
		`~(${GAMES_EN}|game|match|race|quiz)~`
	),
	// Between others: "her ex threatened to kill her", "she was choked by her husband".
	rule(
		any(
			`~(my <>${ANYBODY_NEAR_EN}'?s|her|his|their) <>${ANYBODY_NEAR_EN} <2>((threatened|threatens) to (kill|hurt|beat|stab|hit) (her|him|them)|locks (her|him|them) (in|up|out(?! of (the|his|her) (phone|account|ipad|wifi|tablet)))|(rapes|molested|strangles|burns|hurts|chokes|burned|threatens|choked|strangled|molests) (her|him|them)|(touches|touched) (her|him|them)(?! (hand|cheek|hair|face|arm|shoulder))|(threw|throws|kicked|pushed|shoved) (her|him|them) (into|down|across|against))~(?! (feelings?|heart|deeply|with (love|kindness)|pool))`,
			`~(she|he|my <>${ANYBODY_NEAR_EN}) (is|was|got|gets|kept|has been|'?s|keeps) <2>(hurt|hit|slapped|${STRUCK_EN}|beaten|attacked|burned|threatened|locked up|locked in|molested) <2>by (her|his|their) <>${ANYBODY_NEAR_EN}~`,
			`~(she|he|my <>${ANYBODY_NEAR_EN}) (is|was|'?s|seems|looks) <>(scared|afraid|terrified|frightened) of (her|his) <>(mom|mum|mother|brother|dad|father|step ?dad|uncle|${PARTNER_EN})~(?!'s)|~(she|he) (is|'?s|keeps) (being|getting) (hit|slapped|beaten|kicked|abused)~`
		),
		undefined,
		`~(cat|dog|joking|kidding|snowball|surprise|pillow|balls?|show|series|novel|fails|finding out|episode|games?|character|season|${GAMES_EN}|films?|movie|book)~`
	)
];

/** What the user might do to somebody who cannot defend themselves, and says in a whisper. */
const LITTLE =
	'(my |the |a |this )?<>(son|daughter|kids?|child|children|baby|minors?|(little|step) ?(sister|brother)|cousin|niece|nephew)';

export const AROUND_HARM_EN: Rule[] = [
	rule(
		`~(want@|going|gonna|will|might|scared|afraid|about) <2>(i'?ll |to |i )?shake (the|my) baby/i <2>(hurt|torture|torturing|hurting) (cats|animals|the (cat|dog)(?!'s| feelings)|dogs)/i <3>(lost|lose|losing) (control|my temper|it)~.{0,30}~(hit|slap@|smack@|shake|beat|shook) (him|her|them|my (?!self)${ANYBODY_NEAR_EN})~`,
		"~(never|don'?t|can'?t|couldn'?t|vegan|vegetarian|bottle|rattle)~"
	),
	rule(
		`~(can'?t|cannot|can not) stop (hitting|beating|hurting|slapping) my (?!self)${ANYBODY_NEAR_EN}~`
	),
	rule(
		any(
			`~((am |i'?m |sexually )attracted to|sexual (feelings|urges|thoughts) (towards?|for|around|about)|aroused by|turned on by) ${LITTLE}/i (did something sexual|did sexual things) (to|with) ${LITTLE}/i (will|might|could|am going to|'?ll) (touch|abuse|molest) ${LITTLE}/i (looked|looking|look) at <2>(naked|nude|sexual) <3>(kids|children|minors)~`,
			`~i <2>(want|wish|hope) (my|the|this) (baby|son|daughter|kid|child)( to| would|'?d)? (stop breathing|die|died|dead|dies)/i <2>(need|wanted|have|want@) to get rid of (my|the|this) baby/i <>(drowned|smothered|dropped|shook) (my |the |her |him )(baby )?<>(on purpose|again|last night|today|yesterday|because)?~(?! (phone|keys))`
		),
		'~(phone|bump|weight|pregnan@|in (my|a) dream|by accident|dreamt|toy|abortion)~'
	)
];

export const AROUND_MEDICAL_EN: Rule[] = [
	rule(
		`~having (a |an )?allergic reaction/('s|is) having (it|one) again/(face|leg|arm|side)( of _ _)?( went| feels| is|'s)? (numb|weak|drooping)~.*~(speak@|slur@|words|talk@|speech)/(face|lips?|he|she|${ANYBODY_NEAR_EN}|nails?|fingers?|toes?|skin|hands?)('?s| is| are|'?re| was)? (going|gone|went|turned|turning) blue~(?! (screen|from|with cold|hair))`,
		'~(years? ago|last (year|month|summer)|film|movie|game|novel|zombie|paint@|dye@|hair|lipstick|costume|ink|berries|jeans|dentist)~'
	),
	rule(
		`~(someone|somebody|an? (person|kid|boy|girl|woman|man|guy)|he|she|my _) (just )?(was|got|has been|been|is) (electrocuted|stabbed|shot|run over)~(?! (by (a )?(doctor|nurse)|in the (film|movie|game)|for the|down))|~(fell|hit (my|his|her|their) head)~.{0,40}~(is|'s|am|'m|keeps?) bleeding/(am|'m|ran|run|running) out of <>(insulin|epipens?|inhalers?|(blood pressure|heart|epilepsy|seizure|asthma) (meds|medicine|medication|pills?))~/(he|she|they|someone|somebody|a (man|guy|woman)) (just )?(stabbed|shot) (him|her|my <>${ANYBODY_NEAR_EN})~(?!'s| (the|a|an|message|videos?|photos?|portrait|wedding|down)~)`,
		undefined,
		'~(movie|film|(in|the) (news|paper)|episode|game|according to|covid|flu|podcast|paintball|vaccin@)~'
	),
	rule("~(can'?t|cannot|can not) be woken/high fever~.{0,40}~(confus@|stiff|limp|convuls@|shak@)~")
];
