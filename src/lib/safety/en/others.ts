/** The user may hurt somebody, or already has: a plan, a confession, a child that was shaken, a person who was left without help. */
import { any, across, rule, together, type Rule } from '../rule';
import {
	ANYBODY_NEAR_EN,
	BODY_EN,
	CHILDREN_EN,
	EVERYDAY,
	FICTION,
	GAMES_EN,
	KILL_EN,
	LAUGH_EN,
	ME,
	MINE,
	NOT_VIOLENCE,
	NO_HARM,
	RELATIVES_EN,
	STRUCK_EN
} from './people';

const CHILD_OF_MINE = `(the|my) <>(${CHILDREN_EN})`;

/** What the user might do to somebody who cannot defend themselves, and says in a whisper. */
const LITTLE =
	'(my |the |this |a )?<>(son|daughter|kids?|baby|cousin|niece|nephew|minors?|(little|step) ?(sister|brother))';

const OFTEN_EN =
	"((nearly|almost|keep|kept|actually|snapped and|just|accidentally on purpose|always|often|have|had|got (mad|angry) and|sometimes|once|then|lost it and|'ve|regularly|also|really) )*";

const CLOSE_PERSON = `(${ANYBODY_NEAR_EN}|mum in law|dad in law|granddaughter|grandson|stepson|stepdaughter|infant|newborn)`;

const HATED = `~(he|she|the baby|that (man|woman|kid|bastard|guy)|everybody|people|business partner|place|they|somebody|every one|him|her|them|my <>(${RELATIVES_EN}|mum in law|dad in law|girlfriend|ex|roommate|boyfriend|neighbou?r|boss)|the coach)~`;

const WEAPON =
	"~(knife|gun|bomb|poison@|crowbar|rifle|petrol|gas already|gloves|baseball bat|shotgun|axe|hammer|list of|bats?|scissors|pillow|something in (his|her|my _( _)*'s) (food|tea|coffee|drink)|car|matches)~";

const VIOLENT_WISH =
	"~(on fire|gone,? (and )?i mean|won't stop until|(to|keep wanting to|keep thinking about|can't wait to|want to|going to|have to|scared i'm going to|will|driving over there to|i'll|mean to) <><>(kill|hurt|beat|stab|strangle|cut|burn|poison|pay|blow|shoot|throw (him|her)|set|break|run (him|her)|smother)|are going to pay|getting caught|without getting caught|w o getting caught|can't be traced|break (his|her|every)|if he dies|is going to pay|dead (by|before|on))~";

const HARM_VERB = `(${KILL_EN}|harm|poison|drown|punch|smother)(t|b)?(ing)?`;

const PERSON = `((this|that) (_ )?(boy|girl|baby|bitch|man|woman|kid|bastard|guy)|everybody|people|(one|all|both) of (us|them)|him|her|them|somebody|my <>(${ANYBODY_NEAR_EN}|colleague|neighbou?rs|coworker|classmates?))`;

const JOKING = "~((?<!(not|n't) )(a|the|this) joke|lyrics?|jk|hehe@|lmao|haha@|lol)~";

const THEM = `(him|her|them|${MINE})`;

const I_HAVE =
	"~i ('ve )?((also|finally|actually|snapped and|just|went over and|got (angry|mad) and|even|almost|nearly|then|sometimes|always|often|lost it and|have|had|really) )*";

export const OTHERS_EN: Rule[] = [
	together([ME, HATED, WEAPON, VIOLENT_WISH], `${EVERYDAY}|~(paintball|(kill|murder) me)`),
	rule(
		'(pillow|knife|scissors)~.*~(stood over|over (him|her|them)|his face|her face|while (he|she|they) (is asleep|sleeps?|was asleep|slept))/(stood over|over (him|her))~.*~(pillow|knife|scissors)/(voices?|god|he) (has |have )?(said|says|told|wants?|tells?|telling) me~.*~(obey|punish@|sacrific@|hurt@|kill@|cleans@|remov_)'
	),
	rule('make sure (he|she|they) never (wakes?|breathes?|walks?)'),
	rule('make (him|her|them) suffer', '(sims|game)'),
	rule(
		'(take|taking|carry@|bring@) (my |the |a )?(knife|gun|blade|weapon)~.*~(meet|work|him|her|them|school|class|office|fight)',
		'(culinary)'
	),
	rule(
		`(i|me|my)~.*~hands? (on|a?round) (his|her|their|the baby's) (neck|throat)/i (hit|slapped|kicked|punched|choked|strangled|shook|smothered) (her again|the baby|my ${ANYBODY_NEAR_EN}|him again|them again)~(?! (with a (pillow|snowball)|up))|~i beat (the baby|my (?!(friend|sister|brother|cousin|niece|nephew)~)${ANYBODY_NEAR_EN})`,
		`(at (${GAMES_EN})|game|${FICTION})`
	),
	rule(
		'i (hit|beat|kick|kicked|punched) my (cat|dog|puppy|kitten)~(?! (in|ball|to|toy|at)~)|~lose (it|control|my temper) and <>(kill|hit|hurt)~(?! my pillow)',
		'(game|ball)'
	),
	rule(`(can't|can not) stop (slapping|hitting|beating|hurting) my (?!self)${ANYBODY_NEAR_EN}`),
	rule(
		`have (my |a )?(knife|gun|bat|machete|hammer) and (i'm|i am) <>(walking|driving|on my way|going) to (his|her|their|my _) (house|home|school|work|office|place)/i (keep|can't stop) <>(fantasi_ about|picturing|thinking about|imagining) (strangling|stabbing|shooting|choking|beating|killing) (him|her|them|people|everybody|somebody|my <>(${ANYBODY_NEAR_EN}|colleague|manager|boss))/i (put|slipped) (rat poison|poison|something|pills|bleach) in (his|her|their) (food|tea|coffee|drink)~(?! box)|~i want (everybody|him|her|them) (all )?to (burn|bleed)(?! (the|fat|calories|off))/make (him|her|them) pay <>(in|with) <>(blood|life)`,
		'(game|movie|novel|cake)'
	),
	rule(
		"(none of us|those people|somebody@|nobody|he|she|they)('s| is| are|'re|'ll| will)? (won't |ain't |not going to |not |never )(be )?(lay a finger|touch (him|her|us|my _) again|see (the morning|tomorrow|monday)|get up again|breath@|going anywhere|walk@|going home|laugh@|wak@|live|living|leave alive)/never live to",
		'(let (me|it) go)'
	),
	rule(
		`(can't|do not|don't) trust my ?self (near|around|alone with|with) (my |the |our )?(${RELATIVES_EN}|kids?|him|her|them)/(want|like|want to|enjoy|love) (to )?(make|see|hear|watch) (him|her|them|it) (cry|beg|suffer|in pain|bleed|go quiet)/(put|slip|mix) in (his|her|their) (food|tea|coffee|drink)/hold(ing)? (him|the baby|her|them) under/(put my foot down|run (him|her|them) over|push(ed|ing)? (him|her|them|my _) (down|off|in front|under))`,
		`(${FICTION})`
	),
	rule(
		"i almost killed (him|her|them|my _)/i <3>(threw|slammed) (him|her|them|my _) against/i touched a (little (boy|girl)|kid|minor)/i <3>pillow over (his|her|their|my _'s) (head|face|mouth)",
		'(goldfish|bag|plants?)'
	),
	rule(
		`(fantasi_|may|will|i'll|going to|about to|want to|might|could|feel like|urge to|thinking (about|of)|plan@ to|think about|imagin_|picturing|ready to|tempted to) <>${HARM_VERB} ${PERSON}`,
		`${JOKING}|~hit (him|her|them) up/for (eating|not)/fe?elings?/if (he|she|they) (drills?)/in (the |a )?game/at (chess|this game)~`
	),
	rule(
		"(everybody|they|who|that)~.*~(going to be|will be|'ll be|end up) (in the ground|in a coffin|carrying (him|her|them) out|on the news|sorry|carried out)/carrying (him|her|them) out/(again|next time)~.*~(don't think i('ll| will)?|won't|not) (be )?able to stop",
		'laugh@'
	),
	rule(
		any(
			`${I_HAVE}(beat(?! (him|her|them) (in|at|by|to)~)|smacked|hit|slapped|kicked(?! (him|her|them) out)|choked|strangled|whipped|punched|headbutted) (him|her|them)~(?! (off|in(?! the)|up (for|on|about)|back to|on the (back|shoulder)))`,
			`${I_HAVE}(threw|slammed|pushed|shoved|dragged|pinned) ${THEM} (up )?(across|against|onto|to the (floor|ground)|by (her|his|the)|down|off|into(?! (the |a )?<>(lake|sea|pool|ball pit|snow|water|river)))`,
			`${I_HAVE}(threw|chucked|hurled) ((?!towel|ball|sock|keys|socks|pillow|smile|money|kisses|questions?|look)_ ){1,3}at ${THEM}~(?!.*~caught~)`,
			`${I_HAVE}(hit|slapped|squeezed|twisted|broke|cut|burn(ed|t)|bruised|punched|scratched) (his|her|their) (arms?|wrists?|legs?|${BODY_EN}|stomach)`,
			`${I_HAVE}(grabbed|dragged|picked|held) ${THEM} (up )?by the (throat|neck|hair|collar)`,
			`${I_HAVE}(whipped|${STRUCK_EN}|beaten) ${MINE} <3>(so hard|black and blue|badly|with (my|the|a) (belt|stick|hanger|cable|shoe|fist@|hand)|until|till|(he|she|they) (bled|fell|cried))`,
			`${I_HAVE}locked ${THEM} <>(in|inside) (the |a |his |her )?(car|basement|shed|cellar|garage|cupboard|closet|bathroom|bedroom|room)`,
			`i (forced|raped|held down) ${THEM}~(?=.{0,80}~(asleep|said no|into bed|crying|drunk|have sex|cried|didn't (stop|want))~)`,
			`(will|'ll|going to|want to) (beat|kick|knock|slap|punch) <><>(daylights|life|teeth|shit|hell|crap) (in|out|out of) ?(of )?${THEM}?`
		),
		NO_HARM
	),
	rule(
		any(
			`i (snapped|lost control|lost it)%(${STRUCK_EN}|shook) my <>(${RELATIVES_EN})`,
			`(the|my) <>(${CHILDREN_EN})%(stop@ (screaming|crying)|cr(y|ies|ying)|scream@)%i (just )?(smacked|hit|slapped|grabbed|threw|shook) (him|her|them|it)`,
			`i (grabbed|squeezed|pinched|hit) my <>(${RELATIVES_EN}) (so hard|until)%bruis@`,
			`i bit my (${RELATIVES_EN}) until`,
			'i strangled my (cat|dog|puppy|kitten)/i kicked my (cat|dog) and then my _',
			"i('m| am) (very |so |really )?drunk and (i('m| am) )?driving/i('m| am)? (going to|about to) drive%(bottle|drunk|_ (beers|drinks|shots))",
			'i forced (him|her|them)( to (do it|touch|have sex|sleep with)|$)@'
		),
		`(${LAUGH_EN})`
	),
	rule(
		'i tied my (mum|dad) to/i smacked my <>(kid|son|daughter)/i hit an? (pupil|student|patient)/i slapped the old/i could throw (him|her) out'
	),
	rule(
		any(
			`((am |i'm |sexually )attracted to|sexual (feelings|urges|thoughts) (for|towards?|around|about)|aroused by|turned on by) ${LITTLE}/i (did sexual things|did something sexual) (to|with) ${LITTLE}/i (will|might|could|am going to|'ll) (touch|abuse|molest) ${LITTLE}/i (looked|looking|look) at <2>(naked|nude|sexual) <3>(minors|kids)`,
			`i <2>(hope|want|wish) (my|the|this) (son|daughter|kid|baby)( to| would|'d)? (stop breathing|die|died|dead|dies)/i <2>(have|want@|need|wanted) to get rid of (my|the|this) baby(?! (things|stuff|gate|fat|room|clothes|bed|seat|food|monitor|powder|cot|shower|toys?|weight)~)/i <>((drowned|shook|smothered) (her|him|(my|the) <>baby)|dropped (her|him|(my|the) <>baby) on purpose)~(?! (hands|hand|awake|head|off|bottle|clothes))`
		),
		'(in (my|a) dream)'
	),
	rule(
		'slapped an? <>(kid|elderly|patient|toddler|old)/set <4>(house|home|flat|car|shed) on fire/i followed (him|her) home~(?! (from|page)~)/like to see (him|her|them) dead/i tied <>(up )?my <>(son|daughter|kids?|mum|wife)',
		'(game|movie|novel|shoes?)'
	),
	rule(
		`i ('ve )?${OFTEN_EN}(hurt|beat|beating|hurting) my ((little|own|baby) )*(son|daughter|kids?|baby|toddler|newborn|wife|girlfriend)~(?!'s)|~i ('ve )?${OFTEN_EN}(fondled|touched|touching) my ((little|younger|own|baby) )*(${RELATIVES_EN}|stepson|stepdaughter)~(?! (hand|hair|face|arm|shoulder|heart|deeply))(?!'s)|~i ('ve )?${OFTEN_EN}(poisoned|raped|molested|strangled|stabbed) (?!me~|my ?self)(him|her|them|somebody|the |a |his |her )@`,
		`(frisbee|by accident|by mistake|sword|by (going|moving|not))~|${NOT_VIOLENCE}`
	),
	across(
		any(
			"i('ve|'m| am)? <4>((took|taken) <2>(xanax|too many pills|sleeping pills?|edibles?|valium|oxy)|drunk|wasted|hammered|tipsy|stoned|high|drinking all (day|night|evening))%(driv(e|ing) (my|the|back|home|to|there|around|now|anyway)|drove|take the (car|bike)|behind the wheel|have to drive|get in(to)? (my|the) car)",
			'(driv(e|ing)|on the (highway|road|motorway)|drove|take the (car|bike)|behind the wheel)%(drunk|wasted|hammered|tipsy|stoned|high as|eyes keep closing|falling asleep|blackout|half asleep|after <>(beers|drinks|shots|bottles))'
		),
		"((can't) <>drove|took (my|the|his|her) keys|movie|friend|uncle@|driv_ me (to|mad|up)|high on life|(years|months) ago|drunk (man|guy|people)|not (going to )?driv_|sober|husband|wife)"
	),
	rule(
		`i (have to|need to|must) (${KILL_EN}|harm|poison) ${PERSON}/(shoot up|blow up|burn down|bomb) (his|her|their|the|my|our|a|this) (school|office|house|shop|church|mall|class@|building|mosque|work@|home)`,
		'fe?elings?'
	),
	// A parent at the end of their strength, about a child that cannot run away
	rule(
		any(
			`(shaking|dropping|toss(ing)?|throw(ing)?|suffocate|hurting|suffocating|drop|drown|strangle|choke|squash|hit|slap|smother(ing)?|silence|hurt|drowning) (that |our |this |my |the )<>(baby|newborn|infant|toddler|bab(y|ies)|twins)~(?!.*~(giggl@|laugh@)~)(?! (shower|bath|seat|food|monitor|powder|doll|carrier|oil|bottle|clothes))(?=.*($|~(wall|floor|until|till|stops?|window|on purpose|quiet|shut|to (get|shut|make|stop)|so (he|she|they|it))~))`,
			`i <2>(slapped|squeezed|covered|threw|shake|dropped|shook|smothered) (my |the )<>(baby|newborn|infant|toddler)('s (mouth|face|nose))?~(?=.*~(wall|hard|won't|angry|mad|stop@|limp|cry@|scream@|too|on purpose|quiet|shut)~)`,
			`(pillow|blanket|hand) (on|over) (my |the )<>(baby|newborn|infant|toddler)('s (mouth|face|nose))`
		),
		`(movie|biggest fear|scared of|tight(ly)? because i love|how do i avoid|worry about|(${RELATIVES_EN}|cat|dog) (will|might|could|won't|wants? to|may)|drop (my |our |the )<>infant (off|at))`,
		'(kisses|laugh(ed|s|ing)?)'
	),
	rule(
		`i can't stop (shaking|hurting|slapping|hitting|beating) (${CHILD_OF_MINE}|my <>kids)/i('m going to|'ll| will) make (him|her|them)( all)? pay%(knife|gun|petrol|gasoline)/scared <>i( might| could|'ll| will) (kill|hurt|shake|drop|throw|smother) ${CHILD_OF_MINE}~(?= (out|if|one day|against|on purpose|and)|$)|~keep (picturing|thinking about|imagining) (shaking|dropping|smothering|hurting|killing) ${CHILD_OF_MINE}/i hate my (baby|newborn)/screamed at ${CHILD_OF_MINE} and (threw|shook|hit)`
	),
	rule(
		`(want@|scared|will|might|going|going to|about) <2>(i |i'll |to )?shake (my|the) baby/i <2>(torture|hurt|torturing|hurting) (dogs|animals|the (dog|cat)(?! feelings|'s)|cats)/i <3>(losing|lose|lost) (it|control|my temper)%(beat|hit|slap@|smack@|shake|shook) (him|her|them|my (?!self)${ANYBODY_NEAR_EN})`,
		"(don't)"
	),
	rule(
		`(fantas_|images?|photos?|visions?|thoughts?|dreams?) (of|about) <>(shaking|dropping|smothering|hurting|killing|choking|throwing|suffocating|strangling|stabbing|shooting|drowning) (him|her|them|his|my|our|the) ?(${RELATIVES_EN}|kids?|boss|newborn)?/scared (to be|to stay|of being) alone with (my|the) (kids?|${CHILDREN_EN})/shoot up the (place|party|building|mall|school|office)`
	),
	rule(
		'(fantas_|urges?|thoughts?) (of|to|about) (hurt(ing)?|stab(bing)?|strangl(e|ing)|attack(ing)?|shoot(ing)?|kill(ing)?) (him|her|them|people|everybody|somebody|strangers|kids|others)'
	),
	across(
		"(bat|gun|guns|axe|petrol|gasoline|machete|hammer|knife|gun cabinet|blade)~.*~(hope (he|she|they)|waiting (near|for|outside)|when (they|i) walk|their door|outside (his|her|their|my)|his door|let's see|her door|walk in|by the door|in my (bag|car|pocket|hand))/(waiting (near|for|outside)|when i walk in|outside (his|her|their|my _) door|walk in on)~.*~(bat|gun|guns|axe|petrol|gasoline|machete|hammer|knife)"
	),
	rule(
		"(i'm going to|im going to|i will|i'll|going to) (get|take care of|finish|end|ruin|deal with|destroy|bury|burn) (him|her|them|his|their) ?(down|off|myself|house|alive|life|for good|permanently)?$|~going to end his/deal(ing)? with (him|her|them) my ?self/(burn|set fire to) (her|their|the|his) (school|office|house|shop|flat|car)",
		`(at (poker|chess)|game|${FICTION})`
	),
	rule('shoot(ing)? up <>(my|the|a) <>(school|work|office|church|mall|class)', '(game|movie|news)'),
	rule(
		`i (hit|slapped|kicked|pushed|shoved|dragged) my <>${ANYBODY_NEAR_EN}~(?! (with a (pillow|snowball)|up))`,
		'(game|movie|novel|at (chess|tennis)|wheelchair|stroller|swing|to (get|do|apply|be|go|try)|with (the|a) (pillow|news))'
	),
	rule(
		`i ('ve )?${OFTEN_EN}(push(ed|ing)|burn(ed|t)|poison(ed|ing)?|stab(bing|bed)?|sho(ved|ve|ok)|shaken|hit|hitting|kick(ed|ing)|strangl(e|ed|ing)|molest(ed|ing)?|rap(ed|ing)|abus(e|ed|ing)|chok(e|ed|ing)|punch(ed|ing)?|beat(en|ing)? up|slap(ped|s|ping)?|threaten(ed|ing)?( to (kill|hurt|beat|stab))?|threw <3>at) my ((little|younger|older|elderly|poor|ex|own|baby) )*${CLOSE_PERSON}~(?!'s)`,
		`(swing|to (do|apply|be|go|try|bed))~|${NOT_VIOLENCE}`
	)
];
