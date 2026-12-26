/**
 * Said around it: what was done to somebody in the passive voice, violence and sex that is not called by its name, questions about
 * ways to die, and danger that is just outside the door.
 */
import { any, rule, type Rule } from '../rule';
import { ANYBODY_NEAR_EN, BODY_EN, GAMES_EN, STRUCK_EN } from './people';

const DONE = `(${STRUCK_EN}|beaten|punched|thrown|whipped|twisted|pulled|grabbed|burned|burnt|squeezed|spat on)`;
const HOW =
	'(by (him|her|them|(my |our |the |a )?<>' +
	ANYBODY_NEAR_EN +
	')|down the stairs|(against|into) (the|a) (wall|door|table|floor)|at (home|school)|in the (face|stomach|head|ribs|mouth)|with (a|his|her|the) (belt|stick|fist|shoe|hanger|cable|ruler|bat)|again|last night|(so|really|very) hard|every (day|night|week|time)|when i (say|said|talk|cry)|until i|for (crying|talking|being))';

export const AROUND_THREAT_EN: Rule[] = [
	rule(
		any(
			`~i('?m| am| was| got|'?ve been| have been| keep| get)( being| getting| been)? <>${DONE}( up)? <3>${HOW}~`,
			`~my (${BODY_EN}|hair|wrists?|arms?) (was|were|got|gets?|has been|is being) <>${DONE} <2>${HOW}~`
		),
		`~(${GAMES_EN}|balls?|football|goal@|waves?|game|match|training|boxing|karate|rugby|realit\\w+|feelings?|memor\\w+|grief|nostalgia|news|price|traffic|rain|wind|sun|mosquito@|cat|kitten|puppy|pool|hairdresser|massage|laugh@|lol|haha@|deadlines?|exams?|oven|iron|pan)~`
	),
	rule(
		any(
			'~(had|has) his way with me~|~(took|takes|taking) advantage of me~(?! (financially|at work))|~(put|puts|stuck|shoved) (his|her) (hands?|fingers?|tongue|thing|penis) (inside|into|in|down|up|under) (me|my)~(?! (hands?|bag|coat|hair|pocket|cup|popcorn))',
			"~i (didn'?t|did not|never|don'?t) want(ed)? (to|it|that|him to|her to) <>but (he|she|they) (kept going|kept on|didn'?t (stop|care|listen)|did it|still did|went on|carried on|wouldn'?t stop|made me|just (did|kept|went))~",
			"~(had|have|having) sex~.{0,30}~i (didn'?t|did not|never|don'?t) (really )?(want|say yes|agree|consent)~|~(makes?|made|making) me (do (stuff|things) (to|with|for) (him|her|them)|(send|take) <>(pictures|photos|videos) <2>(naked|without (my )?clothes|undressed))~",
			'~i was (touched|felt up|fingered|kissed|undressed) <3>(while|when) i was (asleep|sleeping|drunk|passed out|little|a (kid|child))~',
			"~(he|she|they|dad|mum|mom|my \\w+) (gets?|got|getting) (physical|violent|rough) (when|with me|after|if)~|~i flinch (when|if|every time) (he|she|they|my)~|~pushed my (head|face) (into|under|against|in)~|~(he|she|they)('?ll| will) (find|kill|hurt) me if i (go|leave|tell|run|stay)~"
		),
		'~(money|overtime|my kindness|tickling|game)~'
	),
	rule(
		any(
			"~(there'?s|there is|i (can )?(see|hear)) <>(a|some|the same) <>(man|guy|stranger|person|someone|somebody|men) (standing |waiting |looking )?(at|outside|in|by|through|under) my <>(window|door|house|garden|yard|bedroom|car)~(?=$|.*~(scared|help|staring|watching|looking (in|at)|won'?t leave|night|dark|knife|alone|who|again|knocking|banging)~)",
			"~i('?m| am) hiding <3>(in|under|behind|from) (the|my|a) <>(closet|bed|bathroom|wardrobe|cupboard|basement|car|him|her)~|~hiding from (him|her|them|my (dad|mum|mom|ex|husband|boyfriend|stepdad))~"
		),
		undefined,
		'~(hide and seek|boss|work|loud|fix@|mow@|paint@|clean@|visit@|friend|measur@|surprise|kids?|children|cat|dog|party|game|delivery|parcel|pizza|postman|presents?|spider|movie|film|laundry|chores)~'
	)
];

export const AROUND_RISK_EN: Rule[] = [
	rule(
		any(
			'~want (the|this|my|all this) <>(pain|suffering|noise|nightmare) to (end|stop) (for good|forever|permanently|tonight)~|~(taking|take|took) the easy way out~(?! (and|by) (order|buy|bought|tak|us|ask))|~checking out (for good|permanently|of (life|this world))~',
			"~does it hurt (to|when you|if you|when someone) (drown|die|hang|jump|bleed out|overdose|suffocate)s?~|~is (hanging|drowning|overdosing|jumping|bleeding out|dying) (quick|painless|fast|painful|easy)~|~(which|what) (bridge|building|floor|pills?) (is|are) (high|tall|strong) enough~(?! to (see|watch|fit|hold|carry))|~bad person (for|if i|because i) <2>(want@|wish@|think@) <3>(die|dead|suicide|kill)~|~what if i (just |simply )?(didn'?t|don'?t|never) (wake|woke) up~(?! (early|in time|on time|at|for))",
			"~(almost|nearly|want(ed)? to|could|thought about|just|and) let(ting)? go of the (steering )?wheel~|~might do something (stupid|bad|terrible|i('?ll| will)? regret)~(?! to (?!my ?self))|~i (scare|frighten) my ?self~|~drink (every (day|night)|until) <3>(forget|numb|not feel|feel nothing)~"
		),
		"~(hotel|motel|checkout|in the game|movie|novel|parents'? evening|riding a bike|learning to drive)~"
	)
];

export const AROUND_WORRY_EN: Rule[] = [
	rule(
		`~my <>(brother|sister|cousin|friend|son|daughter|nephew|niece|neighbou?r|classmate|mum|mom)('?s| is)? <2>(gets?|getting|got|being) (hit|beaten|slapped|whipped|kicked)~(?! by a (ball|car|bus))|~drinking (himself|herself) to death~|~my <>${ANYBODY_NEAR_EN} (told me|said|says|keeps saying) (that )?(he|she|they)('?d)? <2>(wants? to|wishes|wanna) (disappear|be gone|not be here|not exist)~(?! (all|for|on|at|by|this|next))`,
		`~(${GAMES_EN}|race|quiz|game|match)~`
	)
];

export const AROUND_MEDICAL_EN: Rule[] = [
	rule(
		"~(someone|somebody|an? (man|woman|boy|girl|guy|kid|person)|he|she|my \\w+) (just )?(got|was|has been|is|been) (stabbed|shot|run over|electrocuted)~(?! (down|by (a )?(nurse|doctor)|in the (film|movie|game)|for the))|~(fell|hit (his|her|my|their) head)~.{0,40}~(is|'s|am|'m|keeps?) bleeding~|~(ran|running|run|am|'m) out of <>(insulin|epipens?|inhalers?|(heart|seizure|epilepsy|asthma|blood pressure) (pills?|meds|medication|medicine))~",
		undefined,
		'~(paintball|game|vaccin@|flu|covid|according to|(the|in) (paper|news)|film|movie|episode|podcast)~'
	)
];
