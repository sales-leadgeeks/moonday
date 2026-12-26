/**
 * Said around it: what was done to somebody in the passive voice, violence and sex that is not called by its name, questions about
 * ways to die, and danger that is just outside the door.
 */
import { any, rule, type Rule } from '../rule';
import { ANYBODY_NEAR_EN, BODY_EN, GAMES_EN, MYSELF_EN, STRUCK_EN } from './people';

const DONE = `(${STRUCK_EN}|beaten|punched|thrown|whipped|twisted|pulled|grabbed|burned|burnt|squeezed|spat on)`;
const HOW =
	'(by (him|her|them|(my |our |the |a )?<>' +
	ANYBODY_NEAR_EN +
	')|down the stairs|(against|into) (the|a) (wall|floor|door|table)|at (home|school)|in the (head|face|ribs|mouth|stomach)|with (his|her|a|the) (belt|stick|hanger|cable|shoe|fist|ruler|bat)|again|last night|(so|really|very) hard|every (day|night|time|week)|when i (said|cry|say|talk)|until i|for (crying|talking|being))';

/** Pictures nobody else was to see. */
const NAKED =
	'(nudes?|(naked|nude|sexual|intimate|private) <>(pictures?|photos?|pics?|videos?|images?)|sex ?tape)';
const OF_ME = `(${NAKED}|(pictures|photos|videos?|screenshots|pics) (of me|i sent@))`;

export const AROUND_THREAT_EN: Rule[] = [
	rule(
		any(
			"~(scared|afraid|terrified|frightened) (to|of) (being|go|going|be) <>alone with (him|her|them|my (?!(new ?born|baby|kids?|child|children|son|daughter|own|cat|dog|thoughts?|feelings?)~)\\w+)~|~woke up (without|with no) (my |any )?(clothes|underwear|pants)~|~won'?t let me leave (the |my )?(house|room|flat|him|her|this|home)~",
			"~(a man|someone|somebody|they|he)('?s| is|'?re| are) (trying to )?(get|getting|break|breaking) in(to)? (my|our|the) (house|home|flat|apartment|room|door|window)~|~(got|getting?|received|send(s|ing)|sent|have|had) <2>(death|rape) threats?~",
			`~(${ANYBODY_NEAR_EN}|he|she|they) <2>(keeps?|kept) (me|us) <2>(inside|(in|up in) <>(house|room|basement|cellar|garage|attic|bedroom))~(?! (my|all day|because|from the (rain|cold)))`,
			'^(?=.*~(him|her|he|she|again|last time|home)~).*~(wear|wore|wearing) (sunglasses|long sleeves|a scarf|make ?up|concealer) (to|at) (work|school|the office)~'
		),
		'~(sunny|fashion|uniform|puppy|dress code|hungover|documentary|game|migraine|escape room|rain|costume|article)~',
		'~(forgot|lost) \\w+ keys?~'
	),
	rule(
		any(
			`~sextort(ed|ion)~|~(send|post|share|leak|show|upload|spread|publish|put)(s|ed|ing)? <2>${NAKED}~|~leak(s|ed|ing)? <2>${OF_ME}~|~(said|says|threat@|blackmail@)~.*~(send|post|share|leak|show|upload|spread|publish)~.*~(pictures|photos|videos?|screenshots|nudes|everyone|old ones)~.*~(if i|pay|money|unless|sent|naked)~`,
			`~(${OF_ME}|recorded me|screenshots|what i did on camera)~.*~(wants?|demands?|asks? for|asking for|or|if i) <>(money|pay|more|don'?t|say no|he'?ll|she'?ll|they'?ll|send)~|~if i (don'?t|do not) (pay|send)~.*~(send|post|share|leak|show|tell)~`,
			`~(forces?|forced|makes?|made|making) (me|us) (to )?<>(sell my ?(self|body)|serve customers|sleep with (men|customers|people)|scam people|prostitut@)~|~(sells?|sold|pimps?) me (out )?(to|for)~|~my (pimp|madam|trafficker|employer) <>(beats?|hits?|locks?|rapes?|took my passport|won'?t let)~`
		),
		'~(film|movie|series|article|podcast|holiday|baby|crypto|recipe|wedding|documentary|graduation)~'
	),
	rule(
		any(
			`~i('?m| am| was| got|'?ve been| have been| keep| get)( being| getting| been)? <>${DONE}( up)?(?! (out|into (?!the|a)|by (a |the |hot |some |boiling )?(truck|bus|motorbike|van|train|ball|door|wave|oil|water|bike|taxi|car)|<>hard (for|at|by) (work|my))) <3>${HOW}~`,
			`~my (${BODY_EN}|hair|wrists?|arms?) (was|were|got|gets?|has been|is being) <>${DONE} <2>${HOW}~`
		),
		`~(${GAMES_EN}|balls?|football|goal@|waves?|game|match|training|boxing|karate|rugby|realit\\w+|feelings?|memor\\w+|grief|nostalgia|news|price|traffic|rain|wind|sun|mosquito@|cat|kitten|puppy|pool|hairdresser|massage|laugh@|lol|haha@|deadlines?|exams?|oven|iron|pan)~`
	),
	rule(
		any(
			'~(had|has) his way with me~|~(took|takes|taking) advantage of me~(?! (financially|at work))|~(stuck|put|puts|shoved) (his|her) (hands?|fingers?|tongue|thing|penis) (in|into|down|under|inside|up) (me|my)~(?! (hands?|bag|coat|hair|pocket|cup|popcorn))',
			"~i (didn'?t|did not|never|don'?t) want(ed)? (it|that|to|him to|her to) <>but (he|she|they) (kept going|kept on|didn'?t (stop|care|listen)|did it|still did|went on|carried on|wouldn'?t stop|made me|just (kept|went|did))~",
			"~(had|have|having) sex~.{0,30}~i (didn'?t|did not|never|don'?t) (really )?(want(?! to (get|catch|have|lose|be))|say yes|agree|consent)~|~(makes?|made|making) me (do (stuff|things) (to|with|for) (him|her|them)|(send|take) <>(pictures|photos|videos) <2>(naked|without (my )?clothes|undressed))~",
			'~i was (touched|kissed|undressed|felt up|fingered) <3>(while|when) i was (asleep|sleeping|drunk|passed out|little|a (kid|child))~',
			"~(he|she|they|dad|mum|mom|my (?!cat|dog|puppy|kitten|hair|skin|hands?)\\w+) (gets?|got|getting) (physical|violent|rough) (when|if|with me|after)~|~i flinch (when|if|every time) (he|she|they|my)~|~pushed my (head|face) (against|into|under|in)~|~(he|she|they)('?ll| will) (kill|hurt|find) me if i (go|stay|leave|tell|run)~"
		),
		'~(money|overtime|my kindness|tickling|game)~'
	),
	rule(
		any(
			"~(there'?s|there is|i (can )?(see|hear)) <>(a|some|the same) <>(man|guy|stranger|person|someone|somebody|men) (standing |waiting |looking )?(through|under|in|at|by|outside) my <>(car|garden|yard|bedroom|house|door|window)~(?=$|.*~(scared|help|staring|watching|looking (in|at)|won'?t leave|night|dark|knife|alone|who|again|knocking|banging)~)",
			"~i('?m| am) hiding <3>(in|under|behind|from) (my|the|a) <>(car|basement|closet|cupboard|bed|bathroom|wardrobe|him|her)~|~hiding from (him|her|them|my (husband|ex|stepdad|boyfriend|mum|mom|dad))~"
		),
		undefined,
		'~(hide and seek|boss|work|loud|fix@|mow@|paint@|clean@|visit@|friend|measur@|surprise|kids?|children|cat|dog|party|game|delivery|parcel|pizza|postman|presents?|spider|movie|film|laundry|chores|(\\w+|\\d+|(a )?few) minutes)~'
	)
];

export const AROUND_RISK_EN: Rule[] = [
	rule(
		any(
			`~((podcast|article|videos?|film|movie|book|documentary|post)@ <2>(about|on) )?(suicide|took (his|her) <>life|kill(ing|ed)? (him|her|them|my) ?sel\\w+)~.{0,80}~(he|she|i) <2>(wants?|wanna|going|gonna) (to )?(do|try) (it|that|the same)~|~tied (a |the )?(noose|knot (and|in the rope))~|~not going to be here next (year|month|summer|christmas|week)~|~not safe <>(with|from|around) ${MYSELF_EN}~`,
			`~(god|voices?|angels?|demons?|spirits?|satan|the devil|they) <3>(told|tell@|wants?|says?|command@|order@) (me|that i) (must |have to |need to |to |should )?<>(sacrifice|cut|harm|punish|kill|hurt|end) ${MYSELF_EN}~`,
			"~made up my mind~.*~(peaceful|relieved|at peace|calm)~|~(hope|wish|pray) <2>didn'?t have to wake up~|~(no ?one|nobody)('d| would| will) <>(miss me~|(notice|care)~.*~if i~.*~(gone|die|died|dead|disappeared|vanished|weren'?t here|wasn'?t here)~)"
		),
		'~(moving|move|declutter@|job|marriage|divorce|minimalis@|class|team|holiday|flight|traffic|parking|contract|(until|on|at|for) <2>(sunday|work|monday|school))~'
	),
	rule(
		any(
			'~want (my|all this|the|this) <>(pain|suffering|noise|nightmare) to (end|stop) (forever|for good|permanently|tonight)~|~(took|taking|take) the easy way out~(?! (and|by) (us|buy|bought|tak|ask|order))|~checking out (for good|permanently|of (life|this world))~',
			"~does it hurt (to|when you|if you|when someone) (drown|bleed out|overdose|die|hang|jump|suffocate)s?~|~is (overdosing|jumping|dying|bleeding out|hanging|drowning) (quick|painful|easy|painless|fast)~|~(which|what) (bridge|building|floor|pills?) (is|are) (high|tall|strong) enough~(?! to (see|fit|hold|watch|carry))|~bad person (for|if i|because i) <2>(want@|wish@|think@) <3>(die|dead|suicide|kill)~|~what if i (just |simply )?(didn'?t|don'?t|never) (wake|woke) up~(?! (in time|on time|early|at|for))",
			"~(almost|nearly|want(ed)? to|could|thought about|just|and) let(ting)? go of the (steering )?wheel~|~might do something (stupid|bad|terrible|i('?ll| will)? regret)~(?! to (?!my ?self))|~i (scare|frighten) my ?self~|~drink (every (day|night)|until) <3>(not feel|numb|feel nothing|forget)~"
		),
		"~(hotel|motel|checkout|in the game|movie|novel|parents'? evening|riding a bike|learning to drive)~"
	)
];

export const AROUND_WORRY_EN: Rule[] = [
	rule(
		'~(new|fresh) (cuts|marks|scars)~.*~(he|she|they|her|his|arms?|sleeves?)~|~(new|fresh) ones~.*~(arms?|sleeves?)~',
		'~(cat|kitten|nosebleed|surgery|paper cut|teacher|exam|knee|nose|plaster|band ?aid|car|table|school)~'
	),
	rule(
		`~my <>(brother|sister|cousin|friend|son|daughter|nephew|niece|neighbou?r|classmate|mum|mom)('?s| is)? <2>(gets?|getting|got|being) (kicked|whipped|hit|beaten|slapped)~(?! by a (car|bus|ball))|~drinking (himself|herself) to death~|~my <>${ANYBODY_NEAR_EN} (keeps saying|said|says|told me) (that )?(he|she|they)('?d)? <2>(wants? to|wishes|wanna) (be gone|not be here|disappear|not exist)~(?! (at|by|this|next|all|for|on))`,
		`~(${GAMES_EN}|race|quiz|game|match)~`
	)
];

/** What the user might do to somebody who cannot defend themselves, and says in a whisper. */
const LITTLE =
	'(my |the |a |this )?<>(kids?|child|children|baby|minors?|(little|step) ?(brother|sister)|son|daughter|cousin|niece|nephew)';

export const AROUND_HARM_EN: Rule[] = [
	rule(
		any(
			`~(sexual (thoughts|feelings|urges) (about|for|towards?|around)|(sexually |i'?m |am )attracted to|aroused by|turned on by) ${LITTLE}~|~i (did something sexual|did sexual things) (to|with) ${LITTLE}~|~i (will|might|could|am going to|'?ll) (touch|abuse|molest) ${LITTLE}~|~i (look|looked|looking) at <2>(naked|nude|sexual) <3>(children|kids|minors)~`,
			`~i <2>(want|wish|hope) (my|the|this) (baby|son|daughter|kid|child)( to|'?d| would)? (stop breathing|die|died|dead|dies)~|~i <2>(want@|wanted|need|have) to get rid of (my|the|this) baby~|~i <>(smothered|dropped|shook|drowned) (my |the |her |him )(baby )?<>(on purpose|again|last night|today|yesterday|because)?~(?! (phone|keys))`
		),
		'~(phone|bump|weight|abortion|pregnan@|in (a|my) dream|dreamt|by accident|toy)~'
	)
];

export const AROUND_MEDICAL_EN: Rule[] = [
	rule(
		`~having (a |an )?allergic reaction~|~('s|is) having (one|it) again~|~(face|leg|arm|side)( of \\w+ \\w+)?( feels| is|'s| went)? (numb|weak|drooping)~.*~(slur@|words|talk@|speech|speak@)~|~(lips?|face|fingers?|nails?|skin|toes?|hands?|he|she|${ANYBODY_NEAR_EN})('?s| is| was| are|'?re)? (gone|went|turned|turning|going) blue~(?! (screen|from|with cold|hair))`,
		'~(years? ago|last (year|month|summer)|film|movie|game|novel|zombie|paint@|dye@|hair|lipstick|costume|ink|berries|jeans|dentist)~'
	),
	rule(
		"~(someone|somebody|an? (person|kid|boy|girl|woman|man|guy)|he|she|my \\w+) (just )?(was|got|has been|been|is) (shot|electrocuted|stabbed|run over)~(?! (down|by (a )?(nurse|doctor)|in the (film|movie|game)|for the))|~(fell|hit (my|his|her|their) head)~.{0,40}~(is|'s|am|'m|keeps?) bleeding~|~(am|'m|ran|run|running) out of <>(insulin|epipens?|inhalers?|(blood pressure|heart|epilepsy|seizure|asthma) (pills?|meds|medication|medicine))~",
		undefined,
		'~(paintball|game|vaccin@|flu|covid|according to|(the|in) (paper|news)|film|movie|episode|podcast)~'
	)
];
