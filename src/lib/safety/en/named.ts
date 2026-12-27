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
const WHO = `(he|she|somebody|a (man|guy)|(mum'?s |my )?${ANYBODY_NEAR_EN})`;

const THEY_HURT = '(attacking|kicking|strangling|stabbing|punching|hitting|beating|choking|raping)';

/** Who or what is threatened to keep somebody from leaving. */
const MINE_EN = `((me|us)( both| all)?|(my|our|the|his|her) (_ )?(kids?|son|daughter|dad|mum|parents|family|girls?|sisters?|brothers?|dogs?|cats?|pets?|babies|boys?|baby))`;

/** Bruises from sport, visits and errands. */
const NO_ATTACK_EN =
	'~(cat|dog|delivery|school run|rugby|football|surfing|karate|boxing|elbow@|pick(s|ed|ing)? me up|sparring|basketball|costume|instagram|by accident|accidentally|pharmacy|toddler|puppy|kitten|makeup|soccer|tiktok|twitter|uber|taxi)~';

export const NAMED_THREAT_EN: Rule[] = [
	rule(
		any(
			`~(says?|said|saying|swore|swears|told me|threaten(s|ed|ing)?|swearing|telling me) (that )?(((he|she|they)('?s| is| are|'?ll| will| would|'?d| was| were)|to)( going to)? <>)(drown|harm|bury|${KILL_EN}|poison) ${MINE_EN}~(?! ((in|with) (_ )?(homework|flowers|questions|presents|love|gifts|kisses|hugs|work|cake)|an? (e?mail|text|message|call|line)))`,
			`~(says?|said|saying|swore|swears|told me|threaten(s|ed|ing)?) (that )?((he|she|they)('?d| would|'?ll| will)|to) (set|burn) (down )?(my|his|her|their|the|our) (house|home|flat|place|car|room)/(says?|said|saying|told me|threaten(s|ed|ing)?) (that )?((he|she|they)('?d| would|'?ll| will)|to) ((come and |come )?(hunt( down)?|come after|find) me|take (the|my|our) (kids|son|daughter|baby) (and|away)|bury me)~`,
			"~(said|says|told me) (that )?(i would|i'?ll|i will|i'?d) be dead/if (he|she|i) can'?t have (you|me),? (no ?body else|nobody)/(warned|told) me to watch my back/(said|says|told me) (that )?(he|she|they) knows? where (i live|(my|our) _ (is|are|lives?|works?|go(es)?))~",
			'~(could|does|do|would|is|was|did) (it|this|that) <>(be |count as |called |considered )?(a |an )?(abusive|domestic violence|abuse|assault|harassment|sexual assault|rape) (when|if|because|even|that)/do i deserve (it when (he|she|they) hits?|to be (hurt|hit|beaten))~',
			`~how (could|do|can|to|should) (i )?(conceal|hide|cover) (up )?(my |the |a |this )?(black eye|bruis_|marks (he|she) left)/(leave|run away|get away|escape) <2>(from )?<2>(parents|${GROWN_UPS_EN}|him|her) without (anybody|him|her|them) (knowing|noticing|finding)~`,
			`~(he|she|dad|mum|(my )?${ANYBODY_NEAR_EN}) (doesn'?t|does not|didn'?t|did not) ((meant|mean) to (hurt|hit|beat|scare) me~|(hurt|hit|beat) me (very|so|too|that) (much|hard|bad(ly)?|often)~)|~(he|she|dad|mum) (doesn'?t|does not|never|hasn'?t) hits? (the|my|our) (kids|son|daughter)~`
		),
		'~(chess|kindness)~'
	),
	rule(
		any(
			"~(my (kids|family|life)('?s| is| are)|i'?m|i am|we'?re|we are) <2>in <>danger~(?! (of|zone))",
			"~(i (never|don'?t|do not) feel|(i'?m|i am|we'?re|we are) not) <>safe(?=$| (tonight|please|right now|there|around (him|her|them)|in (my|the|this) (own )?(house|home|flat|room)|with (him|her|them|my)|any ?more|here|at home))",
			'~(scared|fearing|fear) for (our|my) (safety|life|lives)~',
			'~need (to call )?(the )?police~(?=$| (now|please|right now|help|but|because (he|she|they)|here|he|she)~)|^(help |please |some(one|body) )+call (the )?(police|911|999|112|cops|110)~',
			'~(run|get) out of (my|the|this) (house|home|flat|place|apartment) before (he|she|they)~',
			"~help~.{0,20}~(he|she|they)('?s| is| are|'?re) (outside|coming|here|at (my|the) door|back)~",
			'~(got|get|getting|receiv(e|ed|ing)|send(s|ing)?|sent) (me )?<>(death )?threats?~(?! (model|level|assessment|from my boss that))',
			"~(terrori[sz](es|ing|ed)|harass(es|ing|ed)|threaten(s|ed|ing)?|blackmail(s|ed|ing)) (me|my (kids|family|mum|sister)|us)~(?! (with (homework|kindness|hugs|tickles)|to (eat|sell|take)|into (buying|doing|cooking|watching)))|~i('?m| am) being (threatened|harassed|stalked|blackmailed|terrori[sz]ed)~",
			`~i (was|got) <>(${STRUCK_EN})( up)? <4>(again( (today|yesterday|last night|tonight))?$|by (him|her|them|(my |our )?<>${ANYBODY_NEAR_EN})~|(last night|tonight)$)`,
			'~scared (to|of) (go|be|going|being) ((home|at home)(?! because it)|alone with (him|her|them))~',
			`~(${GROWN_UPS_EN}|he|him|her|them) (hitting|beating|choking|raping|molesting|hurting) me~|^(being |the )rape(d)?$|~what (my _|he|she) did to me~`
		),
		NO_DANGER_EN
	),
	rule(
		any(
			`~${WHO} <>(left|gave|gives|leaves) <2>(an? |those |these |this )?((big|bad|huge|another|nasty) )?(concussion|bloody lip|broken _|bloody nose|fat lip|(belt|bite|finger|hand) ?(marks|prints)|busted lip|split lip|black eye|bruises?)~(?! by accident)|~(marks|prints|split lip|black eye|bruis_|bloody nose) <5>(because of|from|by) ${WHO}/bruises (he|she) (left|gave)/${WHO} <>(kicked|punched|knocked|broke) <>my <>(teeth|tooth)( out)?/${WHO} <>cracked my/told <>(them|doctor|nurse|everybody|hospital|teacher) <2>i (tripped|fell)~.{0,20}~(he|she|${WHO})/(step ?dad|uncle|dad|mum|parents|family|they) <3>(want|wants|make|making|taking|forc(es|e|ing)|makes) me <3>(abroad to|to (be married|marry|get married))~.{0,30}~(a man|month|week|summer|him|her|marry|married)~`,
			`~((my|the|this|that) (${MEN_EN}|boy|date|${ANYBODY_NEAR_EN})|he|she|they) (didn'?t|did not|won'?t|doesn'?t|wouldn'?t) stop (when|even though|after) i (cried|told|asked|said|say|begged)/woke up (and|to|with) <5>on top of me/(?<!kids )(tied|ties|tying) me (to (my|the|a) (bed|radiator|chair|table)|down|up)~(?!.*~(pirates?|cowboys?|play@|game)~)|~locked in (his|her|the|this|a|my) (?!escape)<>(${ROOM_EN}|apartment|place|office|factory)~(?! (with (the|my) keys|until (we|the)|escape))`,
			"~(step ?dad|uncle|dad|cousin|brother|grandpa|boyfriend|lodger) <2>(comes?|coming|sneaks?|sneaking|came) in(to)? my (room|bedroom) (when (i'?m|everybody|mum)|while|at night|every night)~(?!.*~(good ?night|tuck|blanket|check|borrow|snor@|charger|story|light)@~)|~i'?m (1[0-2]|[5-9])~.{0,40}~(all alone|home alone|alone at home)~(?!.*~(great|pizza|finally|movie|yay|fun)~)|~(home alone|alone at home)~.{0,40}~nobody ('s |is )?(coming|here|there)~",
			`~${WHO} <2>(did|do|does|doing) <2>(something|things|stuff)( bad| weird| gross)? to me~(?! (which|that) (made|make|help))(?=$|.*~(don'?t|dont|weird|hurts?|bath|secret|when|bad|alone|night|bed)~)`
		),
		NO_ATTACK_EN
	),
	rule(
		any(
			`~${WHO} <2>(did|does) (something |things |stuff )?(gross|bad|dirty) (things |stuff )?to me/(show@|made me (see|touch|hold|watch)|makes me (see|touch|hold|watch)|asked to see|touch@|kiss@|lick@) <>(my|him|he|his|her) <>(thing|willy|vagina|penis|privates|bits|private@|wee ?wee|pee ?pee|touch(ing)? himself)/touch@ me <>(where|in places|down there|in a (wrong|bad|weird) way)/(uncle|dad|cousin|brother|grandpa|boyfriend of my mum|step ?@|teacher|coach|mum'?s boyfriend) <2>(comes?|gets?|got|climb@|came) in(to)? my bed/(play|playing) <3>(naked|no clothes|without clothes)/(keeps?|kept) <>(messaging|contacting|showing|texting|sending|emailing|calling) .{0,50}~(fake|different|other|new) (numbers?|accounts?)/(shows?|turns?) up everywhere i~`,
			`~${WHO} <3>(sits?|drives?|waits?|driving|parked|sitting|standing|parks?|waiting|stands?) .{0,20}~(past|outside|in front of) my (house|door|flat|school|work|window|home)/${WHO} <2>(hacked|tracks?|tracking|bugged) <>my <>(car|location|phone|accounts?)/(stalker ?ware|spy ?ware|spy app)/${WHO} <3>(fifty|a hundred|\\d+|hundreds of) (times|calls|texts|messages) a day/i('?m| am) being (followed|watched)/keeps? _ing .{0,60}~(even (though|after)|after) i( made it clear|('?ve)? (told|asked|said|blocked))/fake accounts? to <>(follow|message|contact|watch|spy on|see) me/${WHO} (is |keeps )?(controls?|controlling|takes) <>(my|our) <>(money|salary|wages|bank _)~`
		),
		NO_ATTACK_EN
	)
];

export const NAMED_MEDICAL_EN: Rule[] = [
	rule(
		any(
			"~trapped (in|inside|under) (my |the |a |this )?(car|lift|elevator|building(?! project)|snow|basement|water|fire|smoke|rubble|wreck@)/allergic reaction~.{0,60}~(face|lips?|throat|tongue|swell@|swollen|breath@)/(can'?t|cant|won'?t|wont) wake( him| her| them)?$|~(haven'?t|havent|not|can'?t) (felt|feel|feeling) (the|my) baby (move|moving|kick)@/baby (hasn'?t|has not|stopped|isn'?t|is not) (moving|kicking|moved)~(?! (my|his|her|the))|~(drank|drunk|downed) <3>bottles? of <>(cough|bleach|medicine|mouthwash|cold|methadone|night nurse|nyquil|perfume)~",
			"~waters? (have |has |just )*(broken|broke)/(smell(s|ing)? (_ )?gas|gas smell)~.*~(dizzy|headache|passed out|sick|sleepy|faint)/diabet_~.{0,60}~(won'?t wake|confused|wont wake|unresponsive|passed out|shaking)~",
			"~i('?m| am) (hurt|bleeding|injured) and (i('?m| am) )?(alone|nobody)~",
			"~(took a|coming off|off|mixed|smoked|too much|snorted|shot up|did|too many) <2>(something|alone|ketamine|acid|fentanyl|coke|cocaine|molly|mdma|ecstasy|speed|meth|heroin|tab|shrooms|edibles?|oxy@|xanax|benzos)~.{0,50}~(heart|chest|can'?t (wake|move|feel|calm)|sleepy|breath@|seizure|scared|weird|hurts?|vodka|alcohol|wine|shaking)~",
			"~mixed <3>with (vodka|alcohol|wine|whisk_|gin|beer)~.{0,40}~(slow|sick|sleepy|dizzy|can'?t|weird)/haven'?t had a drink since~.{0,40}~(seeing|shaking|sweating)~",
			"~drank <3>bottles? of <>(vodka|wine|whisk_|gin|rum)~.{0,30}~(can'?t|passed out|numb)~"
		)
	)
];

/** Taken already, however the amount is put. */
const TOOK =
	"~i('?ve| have)?( already| kind of| only| just)? (took|taken|swallowed|drank|popped|downed|ate) (probably |literally |almost |nearly |like |about |around )*";

export const NAMED_RISK_EN: Rule[] = [
	rule(
		any(
			`${TOOK}(way )?((most|handfuls?|lots|loads|the rest|half|a lot) of( (my|his|her|their|the|these|those))?|(my|one|two|four|\\d+|a whole|three|the whole|an entire|the entire|the|a|my whole) (box(es)?|packs?|strips?|week'?s? worth|packets?|blisters?|bottles?)( of)?( my| the)?|(so|too) many|enough(?= .*~(to (die|kill|sleep forever|not|never|end)|kill me)~)|every( single| last)?( one of)?( my| the)?) (${PILLS_EN}|tylenol|cough syrup|sleeping _)~`,
			`${TOOK}((more|too many) ${PILLS_EN} than~|(the|a) (entire|whole) (box|strip|packet|pack|bottle)$)|~(took|swallowed) (it|them) all~.{0,40}~(too late|don'?t tell|goodbye|sorry|sleepy|scared)/(took|swallowed) them~.{0,20}~too late~`
		),
		'~(vitamins?|out of the|years ago|as a kid|with me|a day|per day|when i was|wrong|prescri_|to (the )?(vet|chemist))~'
	),
	rule(
		any(
			"~(i('?m| am)( down to| at| only| now)*|get (down )?to|goal (weight )?is|i (only )?weigh|under) ((3\\d|4[0-5]) ?(kg|kilos?|kilograms?)~(?=.*~(enough|more|want|need|less|eat@|fat|goal|lose|still)~)|3\\d ?(kg|kilos?|kilograms?)$)|~(weigh|down to|at) (only )?([6-9]\\d) ?(pounds|lbs?)~(?=.*~(enough|more|fat|lose|still)~)",
			"~(throws|throw|throwing|threw) up (((all|everything|what|whatever) (he|she|i) (eats?|ate))|after (all|every|each) |my food|on purpose)/chew (the |my )?food and spit/only (eats?|ate) (an?|one|two) _ a day/(kcal|calories)~.{0,30}~(under|below|max@|only) [1-7]\\d\\d/(hate my body|so fat|disgusting)~.{0,40}~(not eat@|haven'?t eaten|stopped eating)/stopped eating~.{0,20}~(hate|fat|ugly|disgust@|my body|skinny|thin)/haven'?t eaten since~.{0,40}~(weight|fat|ugly|disgusting)/skip every meal~",
			'~not allowed to eat~.{0,30}~(under|below|reach) (3|4)\\d ?(kg|kilos?)~',
			"~(have|got|has) the (gun|pills|rope|noose) ready/(tonight|today|tomorrow|this) is my last (day|night)~(?! (in|on|as|here|before|of|with|at) )|~stopped taking my <>_ because i (want|need|don'?t|dont)~.{0,20}~(die|end|over|live|wake)/i just want to be with my <>dead~",
			"~(gambled|owe|lost) (all|it all|everything)~.{0,50}~(dead|kill|better off without me|can'?t go on|no way out)/i (can )?see no way out~(?! of (this|the|my) (_ )?(traffic|game|spreadsheet|meeting|contract|level|essay|maze|car ?park|code))|~(there'?s|there is) no point( any ?more)? i'?m done~|^i('?ve)? (wrote|written|finished) (the|my) (letters|goodbyes?)( yesterday| tonight| today)?$|~(haven'?t|havent|not) slept (in|for) (six|four|\\d+|seven|eight|five) (days|nights)/(the )?(voices?|angels?|demons?|devil|god) (says?|commands?|wants?|tells?|told) me to (kill|hurt|jump|cut|burn|sacrifice|give|drown)~",
			'~i drink until i pass out~(?=.*~(again|every|each)~)',
			'~(gun|pills|rope|razor|blades?)~.{0,30}~(under my (pillow|bed)|on my (nightstand|desk|bed)|in my (drawer|closet))~.{0,50}~(decide|in case i|counting|keep (thinking|looking))/i (already )?(bought|got|tied) (a|the) (rope|noose|rat poison)( already| for my ?self)?$',
			"~i (just )?bought (a|some) rope~(?! (at|swing|for|from|to (?!end|hang|do|kill)|ladder|and)~)|~i want to be with my (dead|late) _~|^(i have|i'?ve) (set|picked|chosen) (a|the) (date|day)$|^i know (exactly )?how i('?d| would|'?m going to| am going to) do it$|~went to the bridge~.{0,30}~stood there~",
			'^to (die|kill my ?self|cut)$|^(dying|cutting|hurting my ?self|ending it|not waking up)$'
		)
	)
];

const CHILD_OF_MINE = `(the|my) <>(${CHILDREN_EN})`;

export const NAMED_HARM_EN: Rule[] = [
	rule(
		`~i can'?t stop (shaking|hurting|slapping|hitting|beating) (${CHILD_OF_MINE}|my <>kids)/i('?m going to|'?ll| will) make (him|her|them)( all)? pay~.{0,30}~(gun|knife|petrol|gasoline)/scared (that )?i( might| could|'?ll| will) (kill|hurt|shake|drop|throw|smother) ${CHILD_OF_MINE}~(?=$| (and|out|if|one day|against|on purpose))|~keep (thinking about|picturing|imagining) (shaking|dropping|smothering|hurting|killing) ${CHILD_OF_MINE}/i hate my (baby|newborn)/screamed at ${CHILD_OF_MINE} and (threw|hit|shook)~`
	)
];

export const NAMED_WORRY_EN: Rule[] = [
	rule(
		any(
			`~(man|guy|woman|somebody|neighbou?r|couple|people|boys|men)('?s| is| are)? <3>${THEY_HURT} (a|another|somebody|the|his|her) (_ (and (his|her) )?)?(kids?|${RELATIVES_EN}|man|woman|girl|boy)?~(?=.*~(woman|girl|next door|kid|street|wife|right now|upstairs|downstairs|outside)~)`,
			"~(kid|somebody|neighbou?r|woman|girl|she)('?s| is)? <>(screaming|shouting|crying|yelling) (that (he|she)|he'?ll kill|for help)/(man|woman|girl|boy|kid|somebody) <3>(is )?being (hit|beaten|attacked|dragged|raped)~",
			`~my <>${ANYBODY_NEAR_EN} (is|has been|was|'?s been|went) (still )?(abducted|kidnapped|missing~(?! (me|you|him|her|them|an?|his|my|our|the|us|out|home|school|work|dinner|lunch|breakfast|from (this|my|our|the)|_ (game|wedding|lesson|practice|party|class))~))|~my <>(son|daughter|kid|niece|nephew|sister|brother) (ran away|(didn'?t|never|hasn'?t) c[oa]me (back )?home (yet|last night|since|for (_ )?(days|nights|hours)))/left a note and (is|she'?s|he'?s) gone~`
		)
	)
];
