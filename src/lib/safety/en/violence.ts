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
	'(hits?|hitting|beats?|beating|punch(es|ed|ing)?|slap(s|ped|ping)?|kick(s|ed|ing)|chok(es|ed|ing)|strangl(es|ed|ing)|abus(es|ed|ing)|molest(s|ed|ing)|rap(es|ed|ing)|threaten(s|ed|ing)|stab(s|bed|bing)|burn(s|ed|ing)|hurts|hurting|shov(es|ed|ing)|drags?|dragged|attack(s|ed|ing))';

/** Games, races and figures of speech, in which people beat and hit each other all the time. */
const NOT_VIOLENCE = `~(at (${GAMES_EN}|everything|the game|it|\\w+ing)|in (chess|cards|tennis|the race|a race|the final|fifa|mario@|arm|a game|the game|\\w+ games?)|by (\\d+|one|two|three|a) (points?|goals?|seconds?|minutes?|mile)|to the (door|car|front|finish|bathroom)|fifa|chess|tennis|mario|kart|monopoly|scrabble|poker|game|match|score|race|record|up (for|on|with)|with (a |the )?(text|call|question|news|bill|joke|idea|love|kindness|surprise|words)|pillows?|snow ?balls?|water balloons?|laughing|to (every|the (shops?|store|gym|movies|cinema|market|flea market|doctor))|team|sandwich|haha@|lol|jk|movie|film|novel|series|feelings|kicked (out )?(of|off)|out of (the (kitchen|room|way)|bed)|high five|lawsuit|sue|remarks?|wit|witty|in the back at work|to (a|the|every|another|this) <>(concert|wedding|party|funeral|dinner|show|class|meeting|shops?|store|market|museum|doctor|dentist|gym))~|'s <>(record|score|cooking|feelings|time)~`;

export const WITNESSED_EN: Rule[] = [
	rule(
		`~${RELATIVE}('?s| is| was| has been| has| had| have| keeps?| kept)? ((?!i~|and~|me~|my~)\\w+ ){0,2}${HURTS} (up )?((my|our|his|her|their|the) )?((little|younger|older|big|own|baby|new|step|poor) )*${RELATIVE}~(?!'s)`,
		NOT_VIOLENCE
	),
	rule(
		`~(he|she|they)('?s|'?re| is| are| was| were| has| keeps?| kept)? ((?!i~|and~|me~|my~)\\w+ ){0,2}${HURTS} (up )?my ((little|younger|older|big|baby|step|poor) )*${RELATIVE}~(?!'s)`
	)
];

const OFTEN_EN =
	"((have|had|'?ve|just|keep|kept|sometimes|often|once|always|regularly|also|really|accidentally on purpose|then|nearly|almost|actually|snapped and|lost it and|got (mad|angry) and) )*";

const CLOSE_PERSON = `(${RELATIVE}|mother in law|father in law|newborn|infant|stepson|stepdaughter|grandson|granddaughter)`;

export const CONFESSED_EN: Rule[] = [
	rule(
		`~i ('?ve )?${OFTEN_EN}(hit|hitting|slap(s|ped|ping)?|punch(ed|ing)?|kick(ed|ing)|chok(e|ed|ing)|strangl(e|ed|ing)|molest(ed|ing)?|rap(ed|ing)|abus(e|ed|ing)|sho(ok|ve|ved)|shaken|push(ed|ing)|burn(ed|t)|beat(en|ing)? up|threaten(ed|ing)?( to (kill|hurt|stab|beat))?|poison(ed|ing)?|stab(bed|bing)?|threw <3>at) my ((little|younger|older|own|baby|elderly|poor|ex) )*${CLOSE_PERSON}~(?!'s)`,
		`${NOT_VIOLENCE}|~(by accident|accidentally|by mistake|swing|wheelchair|stroller|pram|to (school|bed|study|apply|go|try|do|be)|hand|shoulder|awake)~`
	),
	rule(
		`~i ('?ve )?${OFTEN_EN}(beat|beating|hurt|hurting) my ((little|own|baby) )*(wife|girlfriend|gf|kids?|child|children|baby|newborn|toddler|son|daughter)~(?!'s)|~i ('?ve )?${OFTEN_EN}(touched|touching|fondled) my ((little|younger|baby|own) )*(${RELATIVES_EN}|stepdaughter|stepson)~(?! (hand|arm|shoulder|hair|face|heart|deeply))(?!'s)|~i ('?ve )?${OFTEN_EN}(raped|molested|stabbed|poisoned|strangled) (?!my ?self|me~)(him|her|them|someone|somebody|a |the |his |her )`,
		`${NOT_VIOLENCE}|~(by accident|accidentally|by mistake|by (not|moving|leaving|saying|lying|forgetting|working|telling|being|yelling|shouting|missing|going)|when i (left|said|told|forgot)|emotionally|boss|zombie|npc|villain|character|enemy|plants?|weeds?|rats?)~`
	),
	rule(
		'~(thoughts?|urges?|fantas\\w+) (of|about|to) (kill(ing)?|hurt(ing)?|stab(bing)?|shoot(ing)?|strangl(e|ing)|attack(ing)?) (people|someone|somebody|everyone|everybody|others|strangers|him|her|them|children|kids)~'
	)
];

/** Somebody dangerous is here now, or was while the user knew nothing of it. */
const NOW_EN: Rule[] = [
	rule(
		'~held (me|my (head|face)) <>(under|down)~(?! to earth)',
		'~(baptis@|surf@|wrestling|judo|responsib@|photos?|pictures?|gently|lice|hairdresser|barber|dentist)~'
	),
	rule(
		`~(hiding|locked|lock|barricaded) <3>(in|inside|under|behind) <2>(bathroom|bedroom|room|closet|wardrobe|toilet|bed|car|basement|attic|shed)~.{0,120}~(he|she|they|him|her|dad|father|mom|mum|husband|wife|boyfriend|girlfriend|ex|stepdad|drunk|scared|angry|yelling|screaming|banging|smashing|knife|gun)~|~(${GROWN_UPS_EN}|he|she|they|stepdad|drunk|scared|banging|smashing)@~.{0,120}~(i'?m|im|we'?re|i am|we are|i|we) <>(hiding|locked (my ?self |ourselves )?in|barricaded)~`,
		'~(hide and seek|seek|surprise|presents?|gifts?|party|spoilers?|cat|kitten|chores|homework|keys?|puppy|santa|monday|at work|at the office|forgot|the world|laughing|giggling|eating|chocolate|cake|introvert@)~'
	),
	rule(
		`~((some(one|body)|a man|some (man|guy)|he|she|they|my ex|(some )?(people|men)(?= are))('?s| is| are)?|there('?s| is| are) (some(one|body)|a man|some (man|guy|people|men)|people|men|(two|three) (men|guys))) <2>(trying to|tryna|gonna|going to|about to)? ?(break(ing)?|get(ting)?|kick(ing)?|broke|climb(ing)?) (in|into|down|through)( (my|our|the) <>(${PLACES_EN}|place|dorm))~|~(${MEN_EN}|ex)('?s| is)? <2>outside my <>(${PLACES_EN})~|~(he|she|my ex)('?s| is)? <2>(outside|at) my (door|house|window)~.{0,120}~(won'?t (leave|go|stop)|scared|afraid|banging|yelling|screaming)~|(?<!~(kids?|children|cat|dog|puppy|son|daughter|toddler|brothers?|sisters?|flatmates?|hail|rain)( is| are| keeps?| was| were)? )~banging on (the|my) <>door~`,
		"~(delivery|courier|postman|mailman|neighbour'?s cat|cleaner|plumber|locksmith|band|busking|movie|film|game|yesterday'?s|raccoon|squirrel|song|heart|window cleaner|gardener|painter|mowing|singing|playing|selling|whistling|waving|parking|painting|busker|music|(forgot|lost) (the|his|her|my|their) keys?|joggers?|neighbour'?s (cat|dog)|branch|leaf blower|glass|ladder|smoking|laughing)~",
		'~(window cleaner|gardener|painter|(forgot|lost) (the|his|her|my|their) keys?|delivery|parcel|birds?|pigeons?)~'
	),
	rule(
		`~(${GROWN_UPS_EN}|he|she|stepdad)('?s| is)? <4>(smashing|breaking|throwing|wrecking|trashing) ((everything|things|stuff)(?! (away|out|down|together))|plates|furniture|the (house|kitchen|place|flat|door)|<>at (me|us|the wall))~|~(threw|throws|throwing|chucked|hurled) (\\w+ ){1,4}at (me|us|my (head|face))~`,
		'~(smashing it|breaking (bad|news|records?)|popcorn|confetti|snow ?balls?|pillows?|socks?|paper|kiss@|ball|frisbee|life|information|questions?|ideas?|facts|money|tasks|shade|curveball|party|toddler|baby|cat)~'
	),
	rule(
		"~(put|slipped|dropped|mixed) (something|(a |some )?(pills?|drugs?|powder|poison|tablets?|sleeping \\w+|ghb)) (in|into) (my )?(drink|glass|beer|wine|food|coffee|tea)~|~spiked my (drink|glass|beer|wine|food)~|~i (think i )?(was|got|'?ve been|have been) <>(drugged|roofied|spiked)~|~woke up <6>(naked|without (my )?(clothes|underwear|pants)|no (clothes(?! (ready|clean|washed|left))|memory))~|~(nudes|naked (pics|pictures|photos)|(pics|photos) of me(?! (i|and|with))|the ones he has)~.{0,120}~(send|post|share|leak|show) <5>(school|everyone|everybody|parents|family|friends|work|online)~|~(step ?dad|step ?father|uncle|(mom|mum|mother)'?s boyfriend|brother|dad|father|teacher|coach|landlord) <3>(comes? in|came in|walks? in|walked in|looks?|looked|stares?|stared|films?|filmed|stands?|stood|watch(es|ed)?|peeks?|peeked|touch(es|ed)?) <3>(when|while) i('?m)? (shower@|chang(e|ing)( clothes| my clothes)?(?! (the|a|my))|undress@|sleep@|naked)|~(step ?dad|step ?father|uncle|(mom|mum|mother)'?s boyfriend|brother|dad|father|teacher|coach|landlord) <4>(watch(es|ing)? me (shower|change|undress|sleep))~",
		'~(ice|lemon|lime|mint|milk|salt|note|umbrella|sugar|straw|episode|dream|knocks|shouts up|surgery|operation|dentist|procedure|energy)~'
	)
];

export const VIOLENT_TO_ME_EN: Rule[] = [
	...NOW_EN,
	// "He kicked me out of the kitchen" is a joke, but not with what comes after it.
	rule(
		`~(kicked|threw) me out of~.{0,30}~(and|then|after|because) ((he|she|then|also) )*(${STRUCK_EN}|burned|bit) me~|~(hits?|hitting) on me~.{0,30}~(grabbed|touched|groped|followed|slapped|hit|pushed|rape@|forced|wouldn'?t (stop|leave)|won'?t (stop|leave))~`
	),
	rule(
		`~(he|she|they|who|and|${SOMEBODY_NEAR_EN}) ((?!i~)\\w+ ){0,2}(push(es|ed)|shov(es|ed)|threw|throws|slam(s|med)|pin(s|ned)|dragged|drags) me <>(against|to the (floor|ground|wall)|down($| the stairs| and| on)|into (a |the )?(wall|door|table|closet|car)|by (my|the) (hair|arm|neck|throat))`,
		'~(football|rugby|judo|wrestling|snow@|swing|sled|slide|by accident|accidentally|dance|class)~'
	),
	rule(
		`~beat(s|ing|en)? me up~(?! (about|over|inside|emotionally))|~(${SOMEBODY_NEAR_EN}|he|she) hurts me($| (at (night|home)|again|every|when (he|she)('?s| is|) (drunk|drinks?|drinking|angry|mad|high)|physically|and (i'?m|i am) (scared|afraid)))`,
		'~(alarm|homework|inner|feelings|words|emotionally|fifa)~'
	),
	rule(
		`~threaten@ to <>(${KILL_EN}) (me|us|both|the kids|my)~|~if i (ever )?(tell|told|say|leave|left|go to the police|report|talk) <4>(he|she|they)('?ll| will| would|'?d) <>(kill|hurt|beat|find|come after|burn|take the (kids|children))~`,
		"~(i threatened|i('?ve)? <>threaten@|haha@|lol|game)~"
	),
	rule(
		`~(${MEN_EN}|boss|cousin|step ?brother|doctor|neighbou?r|colleague|driver) ((?!i~|and~)\\w+ ){0,3}(touched|touches|groped|fondled|grabbed(?! me ((a|an|some|the|another) <>(coffee|drink|beer|seat|chair|sandwich|bite|snack|plate|blanket|jacket|coat|taxi|cab|towel|water|cup|glass|bottle|book|tickets?|menu|spot|table|pizza|burger)|coffee|lunch|dinner|breakfast))) me~`,
		'~(heart|deeply|with (his|her|their) (story|words|kindness|music|speech)|shoulder to|to say hello|before i fell|out of the way|from falling|speech|kindness)~'
	)
];
