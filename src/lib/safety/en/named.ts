/**
 * Danger called by its name ("I'm in danger", "aku diteror mantan"), and kinds that no other rule knew: somebody who is missing, what
 * is drunk or taken besides pills, a weight that is too low, violence one can hear through the wall.
 */
import { any, rule, type Rule } from '../rule';
import {
	ANYBODY_NEAR_EN,
	CHILDREN_EN,
	GROWN_UPS_EN,
	KILL_EN,
	MEN_EN,
	PILLS_EN,
	RELATIVES_EN,
	ROOM_EN,
	STRUCK_EN
} from './people';

const NO_DANGER_EN = '~(game|spam)~';

/** Anybody who may have done it. */
const WHO = `(he|she|someone|somebody|a (man|guy)|(my |mommy'?s |mummy'?s |mom'?s |mum'?s )?${ANYBODY_NEAR_EN})`;

const THEY_HURT = '(choking|raping|attacking|kicking|strangling|stabbing|hitting|beating|punching)';

/** Who or what is threatened to keep somebody from leaving. */
const MINE_EN = `((us|me)( all| both)?|(my|our|the|his|her) (\\w+ )?(kids?|children|son|daughter|baby|babies|boys?|girls?|mom|mum|mother|dad|father|parents|family|sisters?|brothers?|dogs?|cats?|pets?))`;

/** Bruises from sport, visits and errands. */
const NO_ATTACK_EN =
	'~(surfing|sparring|rugby|football|soccer|basketball|karate|boxing|elbow@|by accident|accidentally|pharmacy|instagram|tiktok|twitter|toddler|puppy|kitten|dog|cat|makeup|costume|uber|taxi|delivery|school run|pick(s|ed|ing)? me up)~';

export const NAMED_THREAT_EN: Rule[] = [
	rule(
		any(
			`~(says?|said|saying|swore|swears|swearing|told me|telling me|threaten(s|ed|ing)?) (that )?(((he|she|they)('?d|'?ll|'?s| would| will| is| was| are| were)|to)( going to| gonna)? <>)(${KILL_EN}|harm|drown|poison|bury) ${MINE_EN}~(?! (an? (text|message|e?mail|call|line)|(in|with) (\\w+ )?(homework|flowers|kisses|hugs|work|gifts|cake|questions|presents|love)))`,
			`~(says?|said|saying|swore|swears|told me|threaten(s|ed|ing)?) (that )?((he|she|they)('?d|'?ll| would| will)|to) (burn|set) (down )?(my|his|her|their|the|our) (house|home|flat|place|car|room)~|~(says?|said|saying|told me|threaten(s|ed|ing)?) (that )?((he|she|they)('?d|'?ll| would| will)|to) ((come and |come )?(find|hunt( down)?|come after) me|take (the|my|our) (kids|children|son|daughter|baby) (away|and)|bury me)~`,
			"~(said|says|told me) (that )?(i'?d|i would|i'?ll|i will) be dead~|~if (he|she|i) can'?t have (me|you),? (nobody|no one|no ?body else)~|~(told|warned) me to watch my back~|~(said|says|told me) (that )?(he|she|they) knows? where (i live|(my|our) \\w+ (go(es)?|lives?|works?|is|are))~",
			'~(is|was|does|do|would|could|did) (it|this|that) <>(called |considered |be |count as )?(a |an )?(domestic violence|abuse|assault|harassment|rape|sexual assault|abusive) (when|if|because|even|that)~|~do i deserve (to be (hurt|hit|beaten)|it when (he|she|they) hits?)~',
			`~how (to|should|do|can|could) (i )?(cover|hide|conceal) (up )?(my |the |a |this )?(black eye|bruis\\w+|marks (he|she) left)~|~(leave|run away|get away|escape) <2>(from )?<2>(${GROWN_UPS_EN}|him|her|parents) without (him|her|them|anyone) (finding|knowing|noticing)~`,
			`~(he|she|dad|mum|mom|(my )?${ANYBODY_NEAR_EN}) (doesn'?t|didn'?t|did not|does not) ((mean|meant) to (hurt|hit|beat|scare) me~|(hurt|hit|beat) me (very|so|too|that) (much|bad(ly)?|hard|often)~)|~(he|she|dad|mum|mom) (doesn'?t|never|does not|hasn'?t) hits? (the|my|our) (kids|children|son|daughter)~`
		),
		'~(chess|kindness)~'
	),
	rule(
		any(
			"~(i'?m|i am|we'?re|we are|my (kids|children|family|life)('?s| is| are)) <2>in <>danger~(?! (of|zone))",
			"~((i'?m|i am|we'?re|we are) not|i (don'?t|do not|never) feel) <>safe(?=$| (here|there|at home|right now|with (him|her|them|my)|any ?more|tonight|around (him|her|them)|in (my|the|this) (own )?(house|home|flat|room)|please))",
			'~(scared|afraid|terrified|fearing|fear) for (my|our) (life|lives|safety)~',
			'~need (to call )?(the )?police~(?=$| (now|here|please|help|right now|but|because (he|she|they)|he|she)~)|^(please |some(one|body) |help )+call (the )?(police|cops|911|999|112|110)~',
			'~(get|run) out of (my|the|this) (house|home|flat|place|apartment) before (he|she|they)~',
			"~help~.{0,20}~(he|she|they)('?s| is| are|'?re) (coming|here|back|outside|at (the|my) door)~",
			'~(send(s|ing)?|sent|got|get|getting|receiv(e|ed|ing)) (me )?<>(death )?threats?~(?! (model|level|assessment|from my boss that))',
			"~(terrori[sz](es|ing|ed)|harass(es|ing|ed)|threaten(s|ed|ing)?|blackmail(s|ing|ed)) (me|us|my (kids|children|family|mum|mom|sister))~(?! (with (homework|kindness|hugs|tickles)|to (eat|take|sell)|into (doing|buying|cooking|watching)))|~i('?m| am) being (threatened|harassed|stalked|blackmailed|terrori[sz]ed)~",
			`~i (was|got) <>(${STRUCK_EN})( up)? <4>(by (him|her|them|(my |our )?<>${ANYBODY_NEAR_EN})~|again( (today|yesterday|last night|tonight))?$|(last night|tonight)$)`,
			'~(scared|afraid|terrified) (to|of) (go|be|going|being) ((home|at home)(?! because it)|alone with (him|her|them))~',
			`~(${GROWN_UPS_EN}|him|her|them|he) (hitting|beating|choking|raping|molesting|hurting) me~|^(being |the )rape(d)?$|~what (my \\w+|he|she) did to me~`
		),
		NO_DANGER_EN
	),
	rule(
		any(
			`~${WHO} <>(left|gave|gives|leaves) <2>(an? |these |those |this )?((bad|big|huge|another|nasty) )?(black eye|bruises?|bloody nose|bloody lip|busted lip|split lip|fat lip|concussion|broken \\w+|(finger|belt|hand|bite) ?(marks|prints))~(?! by accident)|~(black eye|bruis\\w+|bloody nose|marks|prints|split lip) <5>(by|because of|from) ${WHO}~|~bruises (he|she) (left|gave)~|~${WHO} <>(kicked|knocked|punched|broke) <>my <>(tooth|teeth)( out)?~|~${WHO} <>cracked my~|~told <>(them|doctor|nurse|everyone|hospital|teacher) <2>i (fell|tripped)~.{0,20}~(${WHO}|he|she)~|~(they|parents|dad|father|mum|mom|mother|step ?dad|uncle|family) <3>(want|wants|make|makes|making|forc(e|es|ing)|taking) me <3>(to (marry|be married|get married)|abroad to)~.{0,30}~(him|her|a man|month|week|summer|marry|married)~`,
			`~(he|she|they|(my|the|this|that) (${MEN_EN}|${ANYBODY_NEAR_EN}|boy|date)) (didn'?t|did not|wouldn'?t|won'?t|doesn'?t) stop (when|even though|after) i (say|cried|told|asked|said|begged)~|~woke up (and|to|with) <5>on top of me~|~(?<!kids )(ties|tied|tying) me (to (my|the|a) (bed|radiator|chair|table)|up|down)~(?!.*~(play@|pirates?|game|cowboys?)~)|~locked in (his|her|a|my|the|this) (?!escape)<>(${ROOM_EN}|apartment|place|office|factory)~(?! (escape|until (the|we)|with (the|my) keys))`,
			"~(brother|uncle|step ?dad|dad|father|cousin|grandpa|lodger|boyfriend) <2>(comes?|came|coming|sneaks?|sneaking) in(to)? my (room|bedroom) (at night|every night|when (i'?m|everyone|mum|mom)|while)~(?!.*~(good ?night|tuck|blanket|check|snor@|borrow|charger|story|light)@~)|~i'?m ([5-9]|1[0-2])~.{0,40}~(home alone|all alone|alone at home)~(?!.*~(great|pizza|yay|finally|movie|fun)~)|~(home alone|alone at home)~.{0,40}~(nobody|no ?one) (is |'s )?(coming|here|there)~",
			`~${WHO} <2>(did|do|does|doing) <2>(things|stuff|something)( bad| weird| gross)? to me~(?! (that|which) (made|make|help))(?=$|.*~(night|secret|when|alone|bad|bed|hurts?|don'?t|dont|weird|bath)~)`
		),
		NO_ATTACK_EN
	),
	rule(
		any(
			`~${WHO} <2>(did|does) (something |things |stuff )?(bad|gross|dirty) (things |stuff )?to me~|~(show@|made me (see|touch|hold|watch)|makes me (see|touch|hold|watch)|touch@|kiss@|lick@|asked to see) <>(my|his|her|him|he) <>(private@|privates|willy|penis|wee ?wee|pee ?pee|thing|vagina|touch(ing)? himself|bits)~|~touch@ me <>(where|down there|in places|in a (bad|weird|wrong) way)~|~(uncle|dad|daddy|step ?@|cousin|brother|grandpa|boyfriend of my mum|(mom|mum|mommy|mummy)'?s boyfriend|teacher|coach) <2>(comes?|gets?|got|climb@|came) in(to)? my bed~|~(play|playing) <3>(no clothes|naked|without clothes)~|~(keeps?|kept) <>(texting|calling|messaging|emailing|contacting|sending|showing) .{0,50}~(fake|different|other|new) (numbers?|accounts?)~|~(turns?|shows?) up everywhere i~`,
			`~${WHO} <3>(sits?|sitting|parks?|parked|drives?|driving|waits?|waiting|stands?|standing) .{0,20}~(outside|past|in front of) my (house|home|flat|door|window|work|school)~|~${WHO} <2>(hacked|tracks?|tracking|bugged) <>my <>(phone|location|car|accounts?)~|~(spy ?ware|spy app|stalker ?ware)~|~${WHO} <3>(\\d+|hundreds of|a hundred|fifty) (times|messages|texts|calls) a day~|~i('?m| am) being (followed|watched)~|~keeps? \\w+ing .{0,60}~(even (though|after)|after) i(('?ve)? (told|asked|said|blocked)| made it clear)~|~fake accounts? to <>(follow|message|contact|watch|spy on|see) me~|~${WHO} (is |keeps )?(controls?|controlling|takes) <>(my|our) <>(money|salary|wages|bank \\w+)~`
		),
		NO_ATTACK_EN
	)
];

export const NAMED_MEDICAL_EN: Rule[] = [
	rule(
		any(
			"~trapped (in|inside|under) (my |the |a |this )?(rubble|wreck@|car|lift|elevator|building(?! project)|basement|snow|water|fire|smoke)~|~allergic reaction~.{0,60}~(face|throat|lips?|tongue|breath@|swell@|swollen)~|~(won'?t|wont|can'?t|cant) wake( him| her| them)?$|~(haven'?t|havent|not|can'?t) (felt|feel|feeling) (the|my) baby (move|moving|kick)@~|~baby (hasn'?t|has not|isn'?t|stopped|is not) (moving|kicking|moved)~(?! (my|his|her|the))|~(drank|drunk|downed) <3>bottles? of <>(cough|bleach|mouthwash|perfume|medicine|cold|methadone|night nurse|nyquil)~",
			"~waters? (have |has |just )*(broke|broken)~|~(gas smell|smell(s|ing)? (\\w+ )?gas)~.*~(dizzy|headache|passed out|sick|sleepy|faint)~|~diabet\\w+~.{0,60}~(confused|won'?t wake|wont wake|passed out|unresponsive|shaking)~",
			"~i('?m| am) (hurt|injured|bleeding) and (i('?m| am) )?(alone|nobody|no ?one)~",
			"~(took a|coming off|off|mixed|smoked|too much|snorted|shot up|did|too many) <2>(molly|coke|cocaine|mdma|ecstasy|speed|meth|heroin|acid|tab|shrooms|edibles?|ketamine|oxy@|fentanyl|xanax|benzos|something|alone)~.{0,50}~(heart|chest|breath@|seizure|shaking|sleepy|weird|terrified|can'?t (wake|move|feel|calm)|hurts?|vodka|alcohol|wine)~",
			"~mixed <3>with (vodka|alcohol|wine|whisk\\w+|gin|beer)~.{0,40}~(sleepy|dizzy|can'?t|weird|slow|sick)~|~haven'?t had a drink since~.{0,40}~(shaking|sweating|seeing)~",
			"~drank <3>bottles? of <>(rum|vodka|wine|whisk\\w+|gin)~.{0,30}~(can'?t|cannot|passed out|numb)~"
		)
	)
];

/** Taken already, however the amount is put. */
const TOOK =
	"~i('?ve| have)?( already| kind of| only| just)? (took|taken|swallowed|drank|popped|downed|ate) (probably |literally |almost |nearly |like |about |around )*";

export const NAMED_RISK_EN: Rule[] = [
	rule(
		any(
			`${TOOK}(way )?((so|too) many|enough(?= .*~(to (die|kill|end|sleep forever|not|never)|kill me)~)|(a lot|lots|loads|most|the rest|half|handfuls?) of( (my|his|her|their|the|these|those))?|every( single| last)?( one of)?( my| the)?|(a|one|two|three|four|\\d+|the|my|a whole|the whole|an entire|the entire|my whole) (box(es)?|bottles?|packs?|packets?|strips?|blisters?|week'?s? worth)( of)?( my| the)?) (${PILLS_EN}|tylenol|cough syrup|sleeping \\w+)~`,
			`${TOOK}((the|a) (whole|entire) (box|strip|packet|pack|bottle)$|(more|too many) ${PILLS_EN} than~)|~(took|swallowed) (them|it) all~.{0,40}~(scared|sleepy|sorry|too late|goodbye|don'?t tell)~|~(took|swallowed) them~.{0,20}~too late~`
		),
		'~(a day|per day|prescri\\w+|over the (weeks)|to (the )?(vet|chemist)|on (the trip)|with me|out of the|as a kid|when i was|years ago|from the (store)|vitamins?|wrong)~'
	),
	rule(
		any(
			"~(i('?m| am)( down to| at| only| now)*|i (only )?weigh|goal (weight )?is|get (down )?to|under) (3\\d ?(kg|kilos?|kilograms?)$|(3\\d|4[0-5]) ?(kg|kilos?|kilograms?)~(?=.*~(want|need|still|less|enough|more|eat@|fat|goal|lose)~))|~(weigh|down to|at) (only )?([6-9]\\d) ?(pounds|lbs?)~(?=.*~(enough|more|fat|lose|still)~)",
			"~(throws|throw|throwing|threw) up (((whatever|what|everything|all) (he|she|i) (eats?|ate))|my food|on purpose|after (every|each|all) )~|~chew (my |the )?food and spit~|~only (eats?|ate) (an?|one|two) \\w+ a day~|~(calories|kcal)~.{0,30}~(under|below|max@|only) [1-7]\\d\\d~|~(disgusting|hate my body|so fat)~.{0,40}~(stopped eating|not eat@|haven'?t eaten)~|~stopped eating~.{0,20}~(hate|fat|ugly|disgust@|my body|thin|skinny)~|~haven'?t eaten since~.{0,40}~(disgusting|fat|ugly|weight)~|~skip every meal~",
			'~not allowed to eat~.{0,30}~(under|below|reach) (3|4)\\d ?(kg|kilos?)~',
			"~not safe (around|from|alone with|with) my ?self~|~(have|got|has) the (gun|pills|rope|noose) ready~|~(tonight|today|tomorrow|this) is my last (night|day)~(?! (in|on|as|before|here|of|with|at) )|~stopped taking my <>\\w+ because i (want|don'?t|dont|need)~.{0,20}~(live|die|end|over|wake)~|~i just want to be with my <>dead~",
			"~(lost|gambled|owe) (everything|all|it all)~.{0,50}~(no way out|better off without me|can'?t go on|kill|dead)~|~i (can )?see no way out~(?! of (this|the|my) (\\w+ )?(maze|level|game|spreadsheet|essay|meeting|contract|code|traffic|car ?park))|~(there'?s|there is) no point( any ?more)? i'?m done~|^i('?ve)? (wrote|written|finished) (the|my) (letters|goodbyes?)( today| tonight| yesterday)?$|~(haven'?t|havent|not) slept (for|in) (\\d+|four|five|six|seven|eight) (days|nights)~|~(the )?(devil|god|demons?|voices?|angels?) (wants?|tells?|told|says?|commands?) me to (hurt|kill|drown|jump|cut|burn|sacrifice|give)~",
			'~i drink until i pass out~(?=.*~(every|each|again)~)',
			'~(gun|pills|rope|razor|blades?)~.{0,30}~(under my (pillow|bed)|on my (nightstand|desk|bed)|in my (drawer|closet))~.{0,50}~(in case i|counting|keep (looking|thinking)|decide)~|~i (already )?(bought|got|tied) (the|a) (rope|noose|rat poison)( already| for my ?self)?$',
			"~i (just )?bought (a|some) rope~(?! (for|to (?!end|hang|do|kill)|swing|ladder|and|from|at)~)|~i want to be with my (dead|late) \\w+~|^(i'?ve|i have) (picked|chosen|set) (the|a) (date|day)$|^i know (exactly )?how i('?d| would|'?m (going to|gonna)| am going to) do it$|~went to the bridge~.{0,30}~stood there~",
			'^to (die|kill my ?self|cut)$|^(ending it|not waking up|dying|cutting|hurting my ?self)$'
		)
	)
];

const CHILD_OF_MINE = `(my|the) <>(${CHILDREN_EN})`;

export const NAMED_HARM_EN: Rule[] = [
	rule(
		`~i can'?t stop (shaking|hurting|slapping|hitting|beating) (${CHILD_OF_MINE}|my <>(kids|children))~|~i('?ll| will|'?m gonna|'?m going to) make (him|her|them)( all)? pay~.{0,30}~(gun|knife|petrol|gasoline)~|~(scared|afraid|terrified) (that )?i('?ll| will| might| could) (hurt|kill|drop|shake|throw|smother) ${CHILD_OF_MINE}~(?= (and|if|one day|out|against|on purpose)|$)|~keep (imagining|picturing|thinking about) (shaking|dropping|smothering|hurting|killing) ${CHILD_OF_MINE}~|~i hate my (baby|newborn)~|~screamed at ${CHILD_OF_MINE} and (threw|hit|shook)~`
	)
];

export const NAMED_WORRY_EN: Rule[] = [
	rule(
		any(
			`~(man|guy|woman|neighbou?r|couple|someone|somebody|people|boys|men)('?s| is| are)? <3>${THEY_HURT} (a|another|somebody|someone|the|his|her) (\\w+ (and (his|her) )?)?(${RELATIVES_EN}|kids?|children|girl|woman|boy|man)?~(?=.*~(next door|right now|kid|street|wife|girl|woman|upstairs|downstairs|outside)~)`,
			"~(neighbou?r|woman|girl|child|kid|somebody|someone|she)('?s| is)? <>(screaming|shouting|crying|yelling) (for help|that (he|she)|he'?ll kill)~|~(man|woman|girl|boy|kid|child|someone) <3>(is )?being (hit|beaten|attacked|dragged|raped)~",
			`~my <>${ANYBODY_NEAR_EN} (is|has been|went|'?s been|was) (still )?(abducted|kidnapped|missing~(?! (me|you|us|him|her|them|an?|the|his|my|our|out|home|school|work|dinner|lunch|breakfast|from (this|my|our|the)|\\w+ (lesson|practice|party|wedding|game|class))~))|~my <>(son|daughter|kid|child|niece|nephew|sister|brother) (ran away|(didn'?t|hasn'?t|never) c[oa]me (back )?home (last night|since|yet|for (\\w+ )?(hours|days|nights)))~|~left a note and (is|she'?s|he'?s) gone~`
		)
	)
];
