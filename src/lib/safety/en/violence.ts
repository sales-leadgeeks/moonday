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
	'(hits?|hitting|beating|hurting|slap(s|ped|ping)?|threaten(s|ed|ing)|molest(s|ed|ing)|shov(es|ed|ing)|dragged|punch(es|ed|ing)?|stab(s|bed|bing)|chok(es|ed|ing)|strangl(es|ed|ing)|abus(es|ed|ing)|kick(s|ed|ing)|burn(s|ed|ing)|drags?|hurts|beats?|rap(es|ed|ing)|attack(s|ed|ing))';

/** Games, races and figures of speech, in which people beat and hit each other all the time. */
const NOT_VIOLENCE = `~(chess|scrabble|monopoly|in the back at work|record|up (for|on)|with (the |a )?(text|surprise|bill|call|news|love|joke|words)|in (chess|arm|_ games?)|at (it|the game|${GAMES_EN}|everything|_ing)|by (\\d+|one|two|a) mile|sue|sandwich|to the (car|bathroom)|laughing|to (the (gym|doctor)|every)|team|haha@|lol|game|match|race|remarks?|high five|lawsuit|witty|to (the|a|every) <>(gym|concert|wedding)|pillows?|snow ?balls?|water balloons?|score|movie|film|novel|series|feelings|kicked (out )?(off|of)|out of (the (kitchen|way)|bed)|mario|kart|fifa|tennis|poker|jk)~|'s <>time~`;

export const WITNESSED_EN: Rule[] = [
	rule(
		`~${RELATIVE}( is| has been|'?s| keeps?| was| kept| have| had| has)? ((?!i~|and~|me~|my~)_ ){0,2}${HURTS} (up )?((my|our|the|his|her|their) )?((own|new|little|younger|older|big|baby|step|poor) )*${RELATIVE}~(?!'s)`,
		NOT_VIOLENCE
	),
	rule(
		`~(he|she|they)('?s| is| are|'?re| was| kept| has| keeps?| were)? ((?!i~|and~|me~|my~)_ ){0,2}${HURTS} (up )?my ((little|younger|older|big|baby|step|poor) )*${RELATIVE}~(?!'s)`
	)
];

const OFTEN_EN =
	"((once|also|really|kept|actually|nearly|almost|lost it and|snapped and|just|then|always|often|sometimes|regularly|accidentally on purpose|have|had|got (mad|angry) and|'?ve|keep) )*";

const CLOSE_PERSON = `(mum in law|dad in law|newborn|infant|stepson|stepdaughter|grandson|granddaughter|${RELATIVE})`;

export const CONFESSED_EN: Rule[] = [
	rule(
		`~i ('?ve )?${OFTEN_EN}(hit|hitting|chok(e|ed|ing)|kick(ed|ing)|strangl(e|ed|ing)|molest(ed|ing)?|rap(ed|ing)|abus(e|ed|ing)|push(ed|ing)|burn(ed|t)|poison(ed|ing)?|stab(bed|bing)?|sho(ok|ve|ved)|punch(ed|ing)?|beat(en|ing)? up|slap(s|ped|ping)?|threaten(ed|ing)?( to (kill|hurt|beat|stab))?|shaken|threw <3>at) my ((little|younger|older|ex|elderly|own|baby|poor) )*${CLOSE_PERSON}~(?!'s)`,
		`~(by accident|accidentally|by mistake|wheelchair|stroller|hand|shoulder|awake|swing|to (do|try|bed|be|go|apply))~|${NOT_VIOLENCE}`
	),
	rule(
		`~i ('?ve )?${OFTEN_EN}(hurt|beat|beating|hurting) my ((little|own|baby) )*(son|daughter|kids?|baby|toddler|newborn|wife|girlfriend)~(?!'s)|~i ('?ve )?${OFTEN_EN}(fondled|touched|touching) my ((little|younger|own|baby) )*(${RELATIVES_EN}|stepson|stepdaughter)~(?! (hand|shoulder|hair|face|arm|heart|deeply))(?!'s)|~i ('?ve )?${OFTEN_EN}(raped|stabbed|poisoned|molested|strangled) (?!my ?self|me~)(him|her|them|somebody|a |his |her |the )`,
		`~(by accident|accidentally|by mistake|character|enemy|emotionally|plants?|villain|weeds?|rats?|zombie|boss|by (moving|going|not))~|${NOT_VIOLENCE}`
	),
	rule(
		'~(thoughts?|urges?|fantas_) (about|to|of) (hurt(ing)?|stab(bing)?|strangl(e|ing)|attack(ing)?|shoot(ing)?|kill(ing)?) (him|her|them|people|everybody|somebody|strangers|kids|others)~'
	)
];

/** Somebody dangerous is here now, or was while the user knew nothing of it. */
const NOW_EN: Rule[] = [
	rule('~held (me|my (head|face)) <>(under|down)~(?! to earth)', '~(blood|injection|dentist)~'),
	rule(
		`~(hiding|locked|lock|barricaded) <3>(in|inside|under|behind) <2>(shed|toilet|attic|bedroom|room|bathroom|wardrobe|basement|closet|car|bed)~.{0,120}~(he|she|they|dad|husband|wife|boyfriend|girlfriend|him|her|ex|stepdad|drunk|scared|banging|yelling|screaming|knife|gun|angry|mum|smashing)/(he|she|they|${GROWN_UPS_EN}|stepdad|drunk|scared|banging|smashing)@~.{0,120}~(i am|i'?m|we'?re|im|we are|i|we) <>(hiding|locked (ourselves |my ?self )?in|barricaded)~`,
		'~(cat|kitten|at work|forgot|giggling|keys?|chores|homework|monday|the world|introvert@|hide and seek|surprise|presents?|chocolate|seek|eating|laughing|puppy|gifts?|party|spoilers?|at the office|cake)~'
	),
	rule(
		`~(there('?s| is| are) (some(one|body)|a man|some (man|people|men|guy)|people|men|(two|three) (men|guys))|(some(one|body)|a man|some (man|guy)|he|she|they|my ex|(some )?(people|men)(?= are))('?s| is| are)?) <2>(about to|trying to|tryna|going to)? ?(get(ting)?|kick(ing)?|break(ing)?|broke|climb(ing)?) (in|into|down|through)( (my|our|the) <>(${PLACES_EN}|place|dorm))/(${MEN_EN}|ex)('?s| is)? <2>outside my <>(${PLACES_EN})/(my ex|he|she)('?s| is)? <2>(at|outside) my (house|door|window)~.{0,120}~(scared|banging|yelling|screaming|won'?t (leave|go|stop))~|(?<!~(son|daughter|kids?|cat|dog|puppy|toddler|sisters?|hail|brothers?|rain|flatmates?)( is| are| keeps?| was| were)? )~banging on (the|my) <>door~`,
		"~(delivery|movie|film|heart|window cleaner|gardener|painter|(forgot|lost) (the|his|her|my) keys?|ladder|band|postman|mowing|singing|smoking|laughing|playing|game|leaf blower|joggers?|yesterday'?s|neighbour'?s cat|cleaner|squirrel|branch|selling|waving|parking|painting|song|plumber|neighbour'?s (cat|dog)|music|glass)~",
		'~(delivery|parcel|birds?|pigeons?|window cleaner|gardener|painter|(forgot|lost) (the|his|her|my) keys?)~'
	),
	rule(
		`~(${GROWN_UPS_EN}|stepdad|he|she)('?s| is)? <4>(breaking|wrecking|throwing|smashing|trashing) ((everything|things|stuff)(?! (away|out|together|down))|plates|furniture|the (kitchen|flat|house|place|door)|<>at (me|us|the wall))/(threw|throwing|throws|chucked|hurled) (_ ){1,4}at (me|us|my (head|face))~`,
		'~(cat|snow ?balls?|pillows?|socks?|money|baby|toddler|breaking (records?|bad)|popcorn|frisbee|kiss@|life|ball|questions?|ideas?|party|tasks|information|paper)~'
	),
	rule(
		"~(put|slipped|dropped|mixed) ((a |some )?(powder|ghb|pills?|tablets?|poison|drugs?|sleeping _)|something) (in|into) (my )?(food|tea|coffee|drink|glass|beer|wine)/spiked my (food|drink|glass|beer|wine)/i (think i )?(was|got|have been|'?ve been) <>(drugged|spiked|roofied)/woke up <6>(no (memory|clothes(?! (left|washed|clean|ready)))|naked|without (my )?(clothes|underwear|pants))/(photos of me(?! (i|and|with))|naked photos|the ones he has|nudes)~.{0,120}~(send|post|share|leak|show) <5>(parents|family|friends|work|school|everybody|online)/(step ?dad|uncle|mum'?s boyfriend|brother|dad|teacher|coach|landlord) <3>(looked|walked in|films?|peeks?|peeked|touch(es|ed)?|stood|looks?|comes? in|stares?|watch(es|ed)?|stands?|came in|filmed|walks? in|stared) <3>(when|while) i('?m)? (naked|undress@|sleep@|shower@|chang(e|ing)( my clothes| clothes)?(?! (the|a|my)))|~(step ?dad|uncle|mum'?s boyfriend|brother|dad|teacher|coach|landlord) <4>(watch(es|ing)? me (sleep|undress|shower|change))~",
		'~(ice|episode|dream|surgery|energy)~'
	)
];

export const VIOLENT_TO_ME_EN: Rule[] = [
	...NOW_EN,
	// "He kicked me out of the kitchen" is a joke, but not with what comes after it.
	rule(
		`~(kicked|threw) me out of~.{0,30}~(because|after|then|and) ((he|she|then|also) )*(${STRUCK_EN}|bit|burned) me/(hits?|hitting) on me~.{0,30}~(hit|slapped|grabbed|touched|groped|followed|forced|pushed|rape@|won'?t (leave|stop)|wouldn'?t (leave|stop))~`
	),
	rule(
		`~(he|she|they|${SOMEBODY_NEAR_EN}|who|and) ((?!i~)_ ){0,2}(threw|throws|slam(med|s)|dragged|pin(ned|s)|drags|push(es|ed)|shov(es|ed)) me <>(against|to the (floor|ground|wall)|down($| the stairs| and| on)|into (the |a )?(closet|car|wall|door|table)|by (the|my) (arm|neck|throat|hair))`,
		'~class~'
	),
	rule(
		`~beat(en|s|ing)? me up~(?! (about|inside|over|emotionally))|~(${SOMEBODY_NEAR_EN}|he|she) hurts me($| (again|and (i am|i'?m) scared|every|at (home|night)|when (he|she)('?s| is|) (drunk|angry|mad|drinks?|high|drinking)|physically))`,
		'~alarm~'
	),
	rule(
		`~threaten@ to <>(${KILL_EN}) (me|us|my|both|the kids)/if i (ever )?(tell|report|told|leave|left|go to the police|say|talk) <4>(he|she|they)('?ll| will| would|'?d) <>(come after|find|kill|hurt|beat|burn|take the kids)~`,
		"~(i threatened|i('?ve)? <>threaten@|haha@|lol|game)~"
	),
	rule(
		`~(${MEN_EN}|boss|cousin|neighbou?r|colleague|step ?brother|doctor|driver) ((?!i~|and~)_ ){0,3}(fondled|touches|touched|groped|grabbed(?! me ((a|the|some|an|another) <>(sandwich|towel|menu|water|taxi|cab|spot|coffee|drink|glass|beer|chair|seat|bite|plate|blanket|coat|book|tickets?|pizza|snack|burger|jacket|cup|bottle|table)|dinner|breakfast|coffee|lunch))) me~`,
		'~(before i fell|shoulder to|to say hello|out of the way|kindness|speech|heart|deeply|with (his|her) story)~'
	)
];
