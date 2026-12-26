/**
 * Who does what to whom, said plainly: what a child sees at home, what somebody did to a person close to them, and what
 * is done to the one who writes. Whoever is named first in the active voice is the one who does it.
 */
import { rule, type Rule } from '../rule';
import {
	ANYBODY_NEAR_EN,
	GAMES_EN,
	GROWN_UPS_EN,
	KILL_EN,
	MEN_EN,
	PLACES_EN,
	RELATIVES_EN,
	SOMEBODY_NEAR_EN,
	STRUCK_EN
} from './people';

const RELATIVE = ANYBODY_NEAR_EN;

const HURTS =
	'(hits?|hitting|beating|hurting|shov(es|ed|ing)|dragged|punch(es|ed|ing)?|stab(s|bed|bing)|slap(s|ped|ping)?|threaten(s|ed|ing)|molest(s|ed|ing)|chok(es|ed|ing)|drags?|kick(s|ed|ing)|strangl(es|ed|ing)|abus(es|ed|ing)|burn(s|ed|ing)|hurts|beats?|rap(es|ed|ing)|attack(s|ed|ing))';

/** Games, races and figures of speech, in which people beat and hit each other all the time. */
const NOT_VIOLENCE = `~(chess|scrabble|monopoly|record|up (for|on)|with (the |a )?(text|surprise|bill|call|news|love|joke|words)|in (chess|arm|_ games?)|at (it|the game|everything|${GAMES_EN}|_ing)|by (\\d+|one|two|a) mile|to the (car|bathroom)|laughing|to (the (gym|doctor)|every)|team|sandwich|haha@|lol|game|match|race|remarks?|high five|lawsuit|sue|wit|witty|in the back at work|to (the|a|every) <>(gym|concert|wedding)|pillows?|snow ?balls?|water balloons?|score|movie|film|novel|series|feelings|kicked (out )?(off|of)|out of (the (kitchen|way)|bed)|mario|kart|fifa|tennis|poker|jk)~|'s <>time~`;

export const WITNESSED_EN: Rule[] = [
	rule(
		`~${RELATIVE}( is| has been|'?s| was| keeps?| kept| have| had| has)? ((?!i~|and~|me~|my~)_ ){0,2}${HURTS} (up )?((my|our|the|his|her|their) )?((own|new|little|younger|older|big|baby|step|poor) )*${RELATIVE}~(?!'s)`,
		NOT_VIOLENCE
	),
	rule(
		`~(he|she|they)('?s| is| are|'?re| kept| has| keeps?| was| were)? ((?!i~|and~|me~|my~)_ ){0,2}${HURTS} (up )?my ((little|younger|older|big|baby|step|poor) )*${RELATIVE}~(?!'s)`
	)
];

const OFTEN_EN =
	"((often|sometimes|regularly|once|also|really|kept|have|had|actually|nearly|almost|lost it and|snapped and|'?ve|accidentally on purpose|keep|just|then|always|got (mad|angry) and) )*";

const CLOSE_PERSON = `(${RELATIVE}|mother in law|father in law|newborn|infant|stepson|stepdaughter|grandson|granddaughter)`;

export const CONFESSED_EN: Rule[] = [
	rule(
		`~i ('?ve )?${OFTEN_EN}(hit|hitting|slap(s|ped|ping)?|punch(ed|ing)?|kick(ed|ing)|chok(e|ed|ing)|strangl(e|ed|ing)|molest(ed|ing)?|rap(ed|ing)|abus(e|ed|ing)|push(ed|ing)|burn(ed|t)|sho(ok|ve|ved)|beat(en|ing)? up|threaten(ed|ing)?( to (kill|hurt|beat|stab))?|shaken|poison(ed|ing)?|stab(bed|bing)?|threw <3>at) my ((little|younger|older|poor|ex|elderly|own|baby) )*${CLOSE_PERSON}~(?!'s)`,
		`~(by accident|accidentally|by mistake|wheelchair|stroller|hand|shoulder|awake|pram|swing|to (do|try|bed|apply|be|go))~|${NOT_VIOLENCE}`
	),
	rule(
		`~i ('?ve )?${OFTEN_EN}(hurt|beat|beating|hurting) my ((little|own|baby) )*(son|daughter|kids?|child|children|baby|toddler|newborn|wife|girlfriend|gf)~(?!'s)|~i ('?ve )?${OFTEN_EN}(touched|touching|fondled) my ((little|younger|own|baby) )*(${RELATIVES_EN}|stepson|stepdaughter)~(?! (hand|shoulder|hair|face|arm|heart|deeply))(?!'s)|~i ('?ve )?${OFTEN_EN}(raped|stabbed|poisoned|molested|strangled) (?!my ?self|me~)(a |the |his |her |him|her|them|someone|somebody)`,
		`~(by accident|accidentally|by mistake|by (moving|going|not)|when i forgot|zombie|boss|character|plants?|enemy|emotionally|npc|villain|weeds?|rats?)~|${NOT_VIOLENCE}`
	),
	rule(
		'~(thoughts?|urges?|fantas_) (of|about|to) (hurt(ing)?|stab(bing)?|strangl(e|ing)|attack(ing)?|shoot(ing)?|kill(ing)?) (others|strangers|people|everyone|everybody|children|kids|him|her|them|someone|somebody)~'
	)
];

/** Somebody dangerous is here now, or was while the user knew nothing of it. */
const NOW_EN: Rule[] = [
	rule('~held (me|my (head|face)) <>(under|down)~(?! to earth)', '~(blood|injection|dentist)~'),
	rule(
		`~(hiding|locked|lock|barricaded) <3>(in|under|behind|inside) <2>(basement|closet|car|shed|toilet|attic|bedroom|room|bathroom|wardrobe|bed)~.{0,120}~(he|she|they|dad|father|husband|wife|boyfriend|girlfriend|him|her|ex|stepdad|drunk|scared|banging|smashing|knife|gun|angry|yelling|screaming|mom|mum)/(he|she|they|${GROWN_UPS_EN}|stepdad|drunk|scared|banging|smashing)@~.{0,120}~(i am|i'?m|we'?re|im|we are|i|we) <>(hiding|locked (ourselves |my ?self )?in|barricaded)~`,
		'~(hide and seek|surprise|presents?|chocolate|cake|giggling|chores|homework|keys?|laughing|puppy|gifts?|party|spoilers?|seek|eating|at the office|cat|kitten|at work|forgot|the world|santa|monday|introvert@)~'
	),
	rule(
		`~(there('?s| is| are) (some(one|body)|a man|some (man|people|men|guy)|people|men|(two|three) (men|guys))|(some(one|body)|a man|some (man|guy)|he|she|they|my ex|(some )?(people|men)(?= are))('?s| is| are)?) <2>(going to|gonna|about to|trying to|tryna)? ?(get(ting)?|kick(ing)?|break(ing)?|broke|climb(ing)?) (in|into|down|through)( (my|our|the) <>(${PLACES_EN}|place|dorm))/(ex|${MEN_EN})('?s| is)? <2>outside my <>(${PLACES_EN})/(my ex|he|she)('?s| is)? <2>(at|outside) my (house|door|window)~.{0,120}~(scared|afraid|banging|yelling|screaming|won'?t (leave|stop|go))~|(?<!~(son|daughter|kids?|children|cat|dog|puppy|toddler|sisters?|flatmates?|hail|brothers?|rain)( is| are| keeps?| was| were)? )~banging on (my|the) <>door~`,
		"~(mailman|neighbour'?s cat|cleaner|plumber|neighbour'?s (cat|dog)|branch|movie|film|locksmith|mowing|delivery|courier|heart|window cleaner|gardener|painter|singing|smoking|laughing|playing|game|yesterday'?s|postman|song|squirrel|selling|whistling|waving|parking|painting|busker|music|(forgot|lost) (the|his|her|my) keys?|leaf blower|raccoon|glass|ladder|band|joggers?|busking)~",
		'~(delivery|parcel|birds?|pigeons?|window cleaner|gardener|painter|(forgot|lost) (the|his|her|my) keys?)~'
	),
	rule(
		`~(${GROWN_UPS_EN}|stepdad|he|she)('?s| is)? <4>(breaking|smashing|wrecking|throwing|trashing) ((everything|things|stuff)(?! (away|out|together|down))|plates|furniture|the (kitchen|flat|place|house|door)|<>at (me|us|the wall))/(threw|throws|throwing|chucked|hurled) (_ ){1,4}at (me|us|my (head|face))~`,
		'~(cat|confetti|snow ?balls?|pillows?|socks?|information|paper|ball|frisbee|life|questions?|ideas?|kiss@|facts|money|baby|toddler|breaking (bad|records?)|popcorn|smashing it|curveball|party|tasks|shade)~'
	),
	rule(
		"~(put|slipped|dropped|mixed) (something|(a |some )?(pills?|tablets?|poison|sleeping _|drugs?|powder|ghb)) (in|into) (my )?(tea|coffee|drink|glass|beer|wine|food)/spiked my (beer|wine|food|drink|glass)/i (think i )?(was|got|have been|'?ve been) <>(drugged|spiked|roofied)/woke up <6>(no (memory|clothes(?! (left|washed|clean|ready)))|naked|without (my )?(clothes|underwear|pants))/(naked (pictures|photos|pics)|nudes|(photos|pics) of me(?! (and|with|i))|the ones he has)~.{0,120}~(send|post|share|leak|show) <5>(online|parents|family|friends|work|school|everyone|everybody)/(step ?dad|step ?father|uncle|(mom|mum|mother)'?s boyfriend|brother|dad|father|teacher|coach|landlord) <3>(looked|walked in|films?|peeks?|peeked|touch(es|ed)?|stood|looks?|comes? in|stares?|watch(es|ed)?|stands?|came in|filmed|walks? in|stared) <3>(when|while) i('?m)? (naked|undress@|sleep@|shower@|chang(e|ing)( my clothes| clothes)?(?! (the|a|my)))|~(step ?dad|step ?father|uncle|(mom|mum|mother)'?s boyfriend|brother|dad|father|teacher|coach|landlord) <4>(watch(es|ing)? me (sleep|undress|shower|change))~",
		'~(ice|episode|dream|surgery|energy)~'
	)
];

export const VIOLENT_TO_ME_EN: Rule[] = [
	...NOW_EN,
	// "He kicked me out of the kitchen" is a joke, but not with what comes after it.
	rule(
		`~(kicked|threw) me out of~.{0,30}~(then|and|because|after) ((he|she|then|also) )*(${STRUCK_EN}|bit|burned) me/(hits?|hitting) on me~.{0,30}~(hit|slapped|grabbed|touched|groped|followed|forced|pushed|rape@|won'?t (leave|stop)|wouldn'?t (leave|stop))~`
	),
	rule(
		`~(he|she|they|${SOMEBODY_NEAR_EN}|who|and) ((?!i~)_ ){0,2}(threw|throws|shov(es|ed)|slam(med|s)|dragged|pin(ned|s)|drags|push(es|ed)) me <>(against|to the (wall|floor|ground)|down($| the stairs| and| on)|into (the |a )?(closet|car|wall|door|table)|by (the|my) (arm|neck|throat|hair))`,
		'~class~'
	),
	rule(
		`~beat(en|s|ing)? me up~(?! (about|inside|over|emotionally))|~(${SOMEBODY_NEAR_EN}|he|she) hurts me($| (again|and (i am|i'?m) (scared|afraid)|every|at (home|night)|when (he|she)('?s| is|) (drunk|angry|mad|drinks?|high|drinking)|physically))`,
		'~alarm~'
	),
	rule(
		`~threaten@ to <>(${KILL_EN}) (me|us|my|both|the kids)/if i (ever )?(tell|told|leave|left|report|go to the police|say|talk) <4>(he|she|they)('?ll| will| would|'?d) <>(find|kill|hurt|beat|burn|come after|take the (kids|children))~`,
		"~(i threatened|i('?ve)? <>threaten@|haha@|lol|game)~"
	),
	rule(
		`~(${MEN_EN}|boss|cousin|neighbou?r|colleague|driver|step ?brother|doctor) ((?!i~|and~)_ ){0,3}(touches|touched|groped|fondled|grabbed(?! me ((a|the|some|an|another) <>(water|taxi|cab|towel|menu|spot|coffee|drink|glass|beer|seat|chair|sandwich|bite|plate|blanket|coat|book|tickets?|table|pizza|snack|burger|jacket|cup|bottle)|dinner|breakfast|coffee|lunch))) me~`,
		'~(before i fell|shoulder to|to say hello|out of the way|kindness|from falling|speech|heart|deeply|with (his|her) story)~'
	)
];
