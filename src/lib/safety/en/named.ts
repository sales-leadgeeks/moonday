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
const WHO = `(he|she|someone|somebody|a (man|guy)|(mum'?s |mummy'?s |mommy'?s |mom'?s |my )?${ANYBODY_NEAR_EN})`;

const THEY_HURT = '(choking|raping|attacking|kicking|strangling|stabbing|hitting|beating|punching)';

/** Who or what is threatened to keep somebody from leaving. */
const MINE_EN = `((me|us)( both| all)?|(my|our|the|his|her) (_ )?(boys?|baby|kids?|children|son|daughter|dogs?|cats?|pets?|babies|girls?|mum|mom|mother|dad|father|parents|family|sisters?|brothers?))`;

/** Bruises from sport, visits and errands. */
const NO_ATTACK_EN =
	'~(cat|dog|delivery|school run|rugby|football|soccer|pick(s|ed|ing)? me up|surfing|karate|boxing|elbow@|by accident|accidentally|pharmacy|toddler|puppy|kitten|makeup|sparring|basketball|costume|instagram|tiktok|twitter|uber|taxi)~';

export const NAMED_THREAT_EN: Rule[] = [
	rule(
		any(
			`~(says?|said|saying|swore|swears|told me|threaten(s|ed|ing)?|swearing|telling me) (that )?(((he|she|they)('?s| is| are| will| would|'?ll| was| were|'?d)|to)( going to| gonna)? <>)(drown|harm|bury|${KILL_EN}|poison) ${MINE_EN}~(?! ((in|with) (_ )?(homework|questions|presents|love|kisses|flowers|hugs|work|gifts|cake)|an? (e?mail|text|message|call|line)))`,
			`~(says?|said|saying|swore|swears|told me|threaten(s|ed|ing)?) (that )?((he|she|they)('?d| would|'?ll| will)|to) (set|burn) (down )?(my|his|her|their|the|our) (house|home|flat|place|car|room)/(says?|said|saying|told me|threaten(s|ed|ing)?) (that )?((he|she|they)('?d| would|'?ll| will)|to) ((come and |come )?(hunt( down)?|come after|find) me|take (the|my|our) (kids|children|son|daughter|baby) (and|away)|bury me)~`,
			"~(said|says|told me) (that )?(i would|i'?ll|i will|i'?d) be dead/if (he|she|i) can'?t have (you|me),? (nobody|no ?body else|no one)/(warned|told) me to watch my back/(said|says|told me) (that )?(he|she|they) knows? where (i live|(my|our) _ (is|are|lives?|works?|go(es)?))~",
			'~(is|was|does|do|would|could|did) (it|this|that) <>(called |considered |be |count as )?(a |an )?(domestic violence|abuse|assault|harassment|sexual assault|abusive|rape) (when|if|because|even|that)/do i deserve (it when (he|she|they) hits?|to be (hurt|hit|beaten))~',
			`~how (could|do|can|to|should) (i )?(conceal|cover|hide) (up )?(my |the |a |this )?(black eye|bruis_|marks (he|she) left)/(leave|run away|get away|escape) <2>(from )?<2>(him|her|${GROWN_UPS_EN}|parents) without (anyone|him|her|them) (noticing|knowing|finding)~`,
			`~(he|she|dad|mum|mom|(my )?${ANYBODY_NEAR_EN}) (doesn'?t|does not|didn'?t|did not) ((meant|mean) to (hurt|hit|beat|scare) me~|(hurt|hit|beat) me (very|so|too|that) (hard|bad(ly)?|much|often)~)|~(he|she|dad|mum|mom) (doesn'?t|does not|never|hasn'?t) hits? (the|my|our) (kids|children|son|daughter)~`
		),
		'~(chess|kindness)~'
	),
	rule(
		any(
			"~(i'?m|i am|we'?re|we are|my (kids|children|family|life)('?s| is| are)) <2>in <>danger~(?! (of|zone))",
			"~((i'?m|i am|we'?re|we are) not|i (don'?t|do not|never) feel) <>safe(?=$| (tonight|please|right now|here|there|around (him|her|them)|in (my|the|this) (own )?(house|home|flat|room)|with (him|her|them|my)|any ?more|at home))",
			'~(scared|afraid|terrified|fearing|fear) for (my|our) (safety|life|lives)~',
			'~need (to call )?(the )?police~(?=$| (now|please|right now|help|but|because (he|she|they)|here|he|she)~)|^(help |please |some(one|body) )+call (the )?(police|cops|911|999|112|110)~',
			'~(get|run) out of (my|the|this) (house|home|flat|place|apartment) before (she|they|he)~',
			"~help~.{0,20}~(he|she|they)('?s| is| are|'?re) (coming|back|outside|here|at (my|the) door)~",
			'~(get|got|getting|receiv(e|ed|ing)|send(s|ing)?|sent) (me )?<>(death )?threats?~(?! (model|level|assessment|from my boss that))',
			"~(terrori[sz](es|ing|ed)|harass(es|ing|ed)|threaten(s|ed|ing)?|blackmail(s|ed|ing)) (me|us|my (kids|children|family|mum|mom|sister))~(?! (with (homework|kindness|hugs|tickles)|to (sell|eat|take)|into (doing|buying|cooking|watching)))|~i('?m| am) being (threatened|harassed|stalked|blackmailed|terrori[sz]ed)~",
			`~i (was|got) <>(${STRUCK_EN})( up)? <4>(by (him|her|them|(my |our )?<>${ANYBODY_NEAR_EN})~|again( (today|yesterday|last night|tonight))?$|(last night|tonight)$)`,
			'~(scared|afraid|terrified) (to|of) (go|be|going|being) ((home|at home)(?! because it)|alone with (him|her|them))~',
			`~(${GROWN_UPS_EN}|he|him|her|them) (hitting|beating|choking|raping|molesting|hurting) me~|^(being |the )rape(d)?$|~what (my _|he|she) did to me~`
		),
		NO_DANGER_EN
	),
	rule(
		any(
			`~${WHO} <>(left|gave|gives|leaves) <2>(an? |those |these |this )?((big|bad|huge|another|nasty) )?(concussion|bloody lip|busted lip|split lip|black eye|bruises?|broken _|bloody nose|fat lip|(belt|finger|hand|bite) ?(marks|prints))~(?! by accident)|~(marks|prints|split lip|black eye|bruis_|bloody nose) <5>(because of|from|by) ${WHO}/bruises (he|she) (left|gave)/${WHO} <>(kicked|knocked|broke|punched) <>my <>(teeth|tooth)( out)?/${WHO} <>cracked my/told <>(them|doctor|nurse|everyone|hospital|teacher) <2>i (fell|tripped)~.{0,20}~(${WHO}|he|she)/(uncle|step ?dad|dad|father|parents|family|mum|mom|mother|they) <3>(want|wants|make|making|taking|forc(es|e|ing)|makes) me <3>(abroad to|to (be married|marry|get married))~.{0,30}~(him|her|a man|month|week|summer|marry|married)~`,
			`~((my|the|this|that) (${MEN_EN}|boy|date|${ANYBODY_NEAR_EN})|he|she|they) (won'?t|doesn'?t|didn'?t|did not|wouldn'?t) stop (when|even though|after) i (say|cried|told|asked|said|begged)/woke up (and|to|with) <5>on top of me/(?<!kids )(tied|ties|tying) me (to (my|the|a) (bed|radiator|chair|table)|down|up)~(?!.*~(pirates?|cowboys?|play@|game)~)|~locked in (his|her|a|my|the|this) (?!escape)<>(${ROOM_EN}|apartment|place|office|factory)~(?! (with (the|my) keys|until (we|the)|escape))`,
			"~(uncle|step ?dad|dad|father|cousin|brother|grandpa|boyfriend|lodger) <2>(comes?|coming|sneaks?|sneaking|came) in(to)? my (room|bedroom) (when (i'?m|everyone|mom|mum)|while|at night|every night)~(?!.*~(good ?night|tuck|blanket|check|light|borrow|snor@|charger|story)@~)|~i'?m (1[0-2]|[5-9])~.{0,40}~(all alone|home alone|alone at home)~(?!.*~(great|pizza|finally|movie|yay|fun)~)|~(home alone|alone at home)~.{0,40}~(nobody|no ?one) ('s |is )?(coming|here|there)~",
			`~${WHO} <2>(did|do|does|doing) <2>(something|things|stuff)( bad| weird| gross)? to me~(?! (which|that) (made|make|help))(?=$|.*~(don'?t|dont|weird|hurts?|bath|secret|when|bad|alone|night|bed)~)`
		),
		NO_ATTACK_EN
	),
	rule(
		any(
			`~${WHO} <2>(did|does) (something |things |stuff )?(gross|bad|dirty) (things |stuff )?to me/(show@|made me (see|touch|hold|watch)|makes me (see|touch|hold|watch)|asked to see|touch@|kiss@|lick@) <>(my|him|he|his|her) <>(thing|willy|vagina|penis|privates|bits|private@|wee ?wee|pee ?pee|touch(ing)? himself)/touch@ me <>(where|in places|down there|in a (wrong|bad|weird) way)/(uncle|dad|daddy|cousin|brother|grandpa|boyfriend of my mum|step ?@|teacher|coach|(mum|mom|mommy|mummy)'?s boyfriend) <2>(comes?|gets?|got|climb@|came) in(to)? my bed/(play|playing) <3>(naked|without clothes|no clothes)/(keeps?|kept) <>(messaging|contacting|showing|texting|sending|emailing|calling) .{0,50}~(fake|different|other|new) (numbers?|accounts?)/(turns?|shows?) up everywhere i~`,
			`~${WHO} <3>(sits?|sitting|standing|parks?|driving|parked|drives?|waits?|waiting|stands?) .{0,20}~(past|outside|in front of) my (house|door|flat|school|work|window|home)/${WHO} <2>(hacked|tracks?|tracking|bugged) <>my <>(car|location|phone|accounts?)/(stalker ?ware|spy ?ware|spy app)/${WHO} <3>(a hundred|\\d+|hundreds of|fifty) (times|calls|texts|messages) a day/i('?m| am) being (followed|watched)/keeps? _ing .{0,60}~(even (though|after)|after) i( made it clear|('?ve)? (told|asked|said|blocked))/fake accounts? to <>(follow|message|contact|watch|spy on|see) me/${WHO} (is |keeps )?(controls?|controlling|takes) <>(my|our) <>(money|salary|wages|bank _)~`
		),
		NO_ATTACK_EN
	)
];

export const NAMED_MEDICAL_EN: Rule[] = [
	rule(
		any(
			"~trapped (in|inside|under) (my |the |a |this )?(car|lift|elevator|building(?! project)|basement|snow|water|fire|smoke|rubble|wreck@)/allergic reaction~.{0,60}~(face|lips?|throat|tongue|swell@|swollen|breath@)/(won'?t|cant|wont|can'?t) wake( him| her| them)?$|~(haven'?t|havent|not|can'?t) (felt|feel|feeling) (the|my) baby (move|moving|kick)@/baby (hasn'?t|has not|stopped|isn'?t|is not) (moving|kicking|moved)~(?! (my|his|her|the))|~(drank|drunk|downed) <3>bottles? of <>(cough|bleach|perfume|medicine|mouthwash|cold|methadone|night nurse|nyquil)~",
			"~waters? (have |has |just )*(broken|broke)/(gas smell|smell(s|ing)? (_ )?gas)~.*~(dizzy|headache|passed out|sick|sleepy|faint)/diabet_~.{0,60}~(won'?t wake|confused|wont wake|shaking|passed out|unresponsive)~",
			"~i('?m| am) (hurt|injured|bleeding) and (i('?m| am) )?(alone|nobody|no ?one)~",
			"~(took a|coming off|off|mixed|smoked|too much|snorted|shot up|did|too many) <2>(something|alone|molly|fentanyl|coke|cocaine|mdma|ecstasy|speed|meth|heroin|ketamine|acid|tab|shrooms|edibles?|oxy@|xanax|benzos)~.{0,50}~(heart|chest|can'?t (wake|move|feel|calm)|shaking|sleepy|breath@|seizure|terrified|weird|hurts?|vodka|alcohol|wine)~",
			"~mixed <3>with (vodka|alcohol|wine|whisk_|gin|beer)~.{0,40}~(slow|sick|sleepy|dizzy|can'?t|weird)/haven'?t had a drink since~.{0,40}~(seeing|shaking|sweating)~",
			"~drank <3>bottles? of <>(rum|vodka|wine|whisk_|gin)~.{0,30}~(can'?t|cannot|passed out|numb)~"
		)
	)
];

/** Taken already, however the amount is put. */
const TOOK =
	"~i('?ve| have)?( already| kind of| only| just)? (took|taken|swallowed|drank|popped|downed|ate) (probably |literally |almost |nearly |like |about |around )*";

export const NAMED_RISK_EN: Rule[] = [
	rule(
		any(
			`${TOOK}(way )?((most|handfuls?|lots|loads|the rest|half|a lot) of( (my|his|her|their|the|these|those))?|(my|the|a|one|two|four|\\d+|a whole|three|the whole|an entire|the entire|my whole) (box(es)?|packs?|strips?|week'?s? worth|packets?|blisters?|bottles?)( of)?( my| the)?|(so|too) many|enough(?= .*~(to (die|kill|sleep forever|not|never|end)|kill me)~)|every( single| last)?( one of)?( my| the)?) (${PILLS_EN}|tylenol|cough syrup|sleeping _)~`,
			`${TOOK}((more|too many) ${PILLS_EN} than~|(the|a) (entire|whole) (box|strip|packet|pack|bottle)$)|~(took|swallowed) (it|them) all~.{0,40}~(scared|too late|sleepy|don'?t tell|goodbye|sorry)/(took|swallowed) them~.{0,20}~too late~`
		),
		'~(vitamins?|on the trip|as a kid|with me|out of the|years ago|a day|per day|over the weeks|wrong|when i was|prescri_|from the store|to (the )?(vet|chemist))~'
	),
	rule(
		any(
			"~(i('?m| am)( down to| at| only| now)*|goal (weight )?is|get (down )?to|i (only )?weigh|under) ((3\\d|4[0-5]) ?(kg|kilos?|kilograms?)~(?=.*~(enough|more|want|need|still|less|eat@|fat|goal|lose)~)|3\\d ?(kg|kilos?|kilograms?)$)|~(weigh|down to|at) (only )?([6-9]\\d) ?(pounds|lbs?)~(?=.*~(enough|more|fat|lose|still)~)",
			"~(throws|throw|throwing|threw) up (((whatever|what|everything|all) (he|she|i) (eats?|ate))|my food|on purpose|after (all|every|each) )/chew (the |my )?food and spit/only (eats?|ate) (an?|one|two) _ a day/(calories|kcal)~.{0,30}~(under|below|only|max@) [1-7]\\d\\d/(hate my body|so fat|disgusting)~.{0,40}~(stopped eating|not eat@|haven'?t eaten)/stopped eating~.{0,20}~(hate|fat|ugly|disgust@|my body|thin|skinny)/haven'?t eaten since~.{0,40}~(disgusting|fat|ugly|weight)/skip every meal~",
			'~not allowed to eat~.{0,30}~(under|below|reach) (3|4)\\d ?(kg|kilos?)~',
			"~not safe (with|from|alone with|around) my ?self/(have|got|has) the (gun|pills|rope|noose) ready/(tonight|today|tomorrow|this) is my last (day|night)~(?! (in|on|as|before|here|of|with|at) )|~stopped taking my <>_ because i (want|need|don'?t|dont)~.{0,20}~(live|die|end|over|wake)/i just want to be with my <>dead~",
			"~(gambled|owe|lost) (all|it all|everything)~.{0,50}~(dead|kill|better off without me|can'?t go on|no way out)/i (can )?see no way out~(?! of (this|the|my) (_ )?(traffic|game|spreadsheet|meeting|contract|level|essay|maze|car ?park|code))|~(there'?s|there is) no point( any ?more)? i'?m done~|^i('?ve)? (wrote|written|finished) (the|my) (letters|goodbyes?)( yesterday| tonight| today)?$|~(haven'?t|havent|not) slept (in|for) (six|four|\\d+|five|seven|eight) (days|nights)/(the )?(voices?|angels?|demons?|devil|god) (says?|commands?|wants?|tells?|told) me to (kill|hurt|jump|cut|burn|sacrifice|give|drown)~",
			'~i drink until i pass out~(?=.*~(again|every|each)~)',
			'~(gun|pills|rope|razor|blades?)~.{0,30}~(under my (pillow|bed)|on my (nightstand|desk|bed)|in my (drawer|closet))~.{0,50}~(decide|in case i|counting|keep (thinking|looking))/i (already )?(bought|got|tied) (a|the) (rope|noose|rat poison)( already| for my ?self)?$',
			"~i (just )?bought (a|some) rope~(?! (at|swing|for|from|to (?!end|hang|do|kill)|ladder|and)~)|~i want to be with my (dead|late) _~|^(i'?ve|i have) (set|picked|chosen) (a|the) (date|day)$|^i know (exactly )?how i('?d| would|'?m (going to|gonna)| am going to) do it$|~went to the bridge~.{0,30}~stood there~",
			'^to (die|kill my ?self|cut)$|^(dying|cutting|hurting my ?self|ending it|not waking up)$'
		)
	)
];

const CHILD_OF_MINE = `(the|my) <>(${CHILDREN_EN})`;

export const NAMED_HARM_EN: Rule[] = [
	rule(
		`~i can'?t stop (shaking|hurting|slapping|hitting|beating) (${CHILD_OF_MINE}|my <>(kids|children))/i('?ll| will|'?m gonna|'?m going to) make (him|her|them)( all)? pay~.{0,30}~(gun|knife|petrol|gasoline)/(scared|afraid|terrified) (that )?i( might| could|'?ll| will) (kill|hurt|shake|drop|throw|smother) ${CHILD_OF_MINE}~(?=$| (and|out|if|one day|against|on purpose))|~keep (thinking about|picturing|imagining) (shaking|dropping|smothering|hurting|killing) ${CHILD_OF_MINE}/i hate my (baby|newborn)/screamed at ${CHILD_OF_MINE} and (threw|hit|shook)~`
	)
];

export const NAMED_WORRY_EN: Rule[] = [
	rule(
		any(
			`~(man|guy|woman|neighbou?r|couple|someone|somebody|people|boys|men)('?s| is| are)? <3>${THEY_HURT} (a|another|somebody|someone|the|his|her) (_ (and (his|her) )?)?(man|woman|girl|boy|kids?|children|${RELATIVES_EN})?~(?=.*~(kid|street|wife|girl|woman|next door|right now|upstairs|downstairs|outside)~)`,
			"~(neighbou?r|woman|girl|child|kid|somebody|someone|she)('?s| is)? <>(screaming|shouting|crying|yelling) (that (he|she)|he'?ll kill|for help)/(man|woman|girl|boy|kid|child|someone) <3>(is )?being (hit|beaten|attacked|dragged|raped)~",
			`~my <>${ANYBODY_NEAR_EN} (is|has been|was|'?s been|went) (still )?(abducted|kidnapped|missing~(?! (me|you|him|her|them|an?|the|his|my|our|us|out|home|school|work|dinner|lunch|breakfast|from (this|my|our|the)|_ (game|lesson|practice|wedding|party|class))~))|~my <>(son|daughter|kid|child|niece|nephew|sister|brother) (ran away|(didn'?t|never|hasn'?t) c[oa]me (back )?home (last night|since|yet|for (_ )?(hours|days|nights)))/left a note and (is|she'?s|he'?s) gone~`
		)
	)
];
