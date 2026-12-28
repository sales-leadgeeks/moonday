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

const CHILD_OF_MINE = `(my|the) <>(${CHILDREN_EN})`;

/** What the user might do to somebody who cannot defend themselves, and says in a whisper. */
const LITTLE =
	'(my |the |this |a )?<>(baby|cousin|niece|nephew|(little|step) ?(sister|brother)|minors?|son|daughter|kids?)';

const OFTEN_EN =
	"((have|had|really|lost it and|got (mad|angry) and|then|sometimes|always|often|nearly|almost|also|kept|'ve|regularly|keep|once|accidentally on purpose|actually|snapped and|just) )*";

const CLOSE_PERSON = `(${ANYBODY_NEAR_EN}|infant)`;

const HATED = `~(place|him|her|them|my <>(${RELATIVES_EN}|roommate|ex|boss|mum in law|dad in law|neighbou?r)|they|somebody|the baby|that (man|woman|guy|kid|bastard)|everybody|people|he|she|business partner|the coach|every one)~`;

const WEAPON =
	"~(list of|baseball bat|car|bomb|bats?|scissors|pillow|something in (my _( _)*'s|his|her) (food|tea|coffee|drink)|poison@|crowbar|rifle|gas already|petrol|hammer|knife|gun|gloves|matches|shotgun|axe)~";

const VIOLENT_WISH =
	"~(getting caught|without getting caught|w o getting caught|won't stop until|can't be traced|on fire|gone,? (and )?i mean|dead (by|before|on)|(have to|scared i'm going to|will|driving over there to|i'll|going to|keep wanting to|can't wait to|keep thinking about|to|want to|mean to) <><>(kill|hurt|beat|stab|run (her|him)|shoot|cut|burn|set|poison|blow|pay|strangle|throw (him|her)|break|smother)|is going to pay|break (her|his|every)|if he dies|are going to pay)~";

const HARM_VERB = `(${KILL_EN}|harm|poison|drown|punch|smother)(t|b)?(ing)?`;

const PERSON = `(him|her|them|somebody|my <>(${ANYBODY_NEAR_EN}|colleague|neighbou?rs|classmates?|coworker)|(all|one|both) of (us|them)|(this|that) (_ )?(guy|bitch|baby|man|woman|girl|boy|kid|bastard)|everybody|people)`;

const JOKING = "~(lmao|jk|hehe@|lol|haha@|(?<!(not|n't) )(a|the|this) joke|lyrics?)~";

const THEM = `(him|her|them|${MINE})`;

const I_HAVE =
	"~i ('ve )?((have|had|really|lost it and|got (mad|angry) and|then|sometimes|always|often|nearly|almost|also|finally|went over and|even|actually|snapped and|just) )*";

export const OTHERS_EN: Rule[] = [
	together([ME, HATED, WEAPON, VIOLENT_WISH], `${EVERYDAY}|~((kill|murder) me|paintball)`),
	rule(
		'i (hit|beat|kick|kicked|punched) my (cat|dog|puppy|kitten)~(?! (in|at|ball|toy|to)~)|~lose (it|control|my temper) and <>(kill|hurt|hit)~(?! my pillow)',
		'(game|ball)'
	),
	rule(
		"i almost killed (him|her|them|my _)/i <3>(threw|slammed) (him|her|them|my _) against/i touched a (little (girl|boy)|minor|kid)/i <3>pillow over (my _'s|his|her|their) (head|face|mouth)",
		'(goldfish|plants?|bag)'
	),
	rule(
		'(bring@|carry@|take|taking) (my |the |a )?(knife|gun|blade|weapon)~.*~(school|class|meet|fight|work|office|him|her|them)',
		'(culinary)'
	),
	rule(
		'(knife|scissors|pillow)~.*~(stood over|over (him|her|them)|his face|her face|while (he|she|they) (is asleep|sleeps?|was asleep|slept))/(stood over|over (him|her))~.*~(knife|scissors|pillow)/(he|voices?|god) (have |has )?(telling|said|says|told|wants?|tells?) me~.*~(obey|punish@|cleans@|hurt@|kill@|sacrific@|remov_)'
	),
	rule('make sure (he|she|they) never (breathes?|wakes?|walks?)'),
	rule('make (him|her|them) suffer', '(game|sims)'),
	rule(
		"(none of us|nobody|he|she|those people|they|somebody@)('s| is| are|'re|'ll| will)? (never |won't |ain't |not going to |not )(be )?(living|live|get up again|see (the morning|tomorrow|monday)|lay a finger|leave alive|breath@|walk@|going home|laugh@|wak@|going anywhere|touch (him|her|us|my _) again)/never live to",
		'(let (me|it) go)'
	),
	rule(
		`(going to|about to|want to|might|could|feel like|urge to|will|thinking (about|of)|plan@ to|imagin_|fantasi_|may|think about|picturing|tempted to|ready to|i'll) <>${HARM_VERB} ${PERSON}`,
		`${JOKING}|~hit (him|her|them) up/for (eating|not)/fe?elings?/if (he|she|they) (drills?)/in (the |a )?game/at (chess|this game)~`
	),
	rule(
		"(who|everybody|they|that)~.*~(going to be|will be|'ll be|end up) (in a coffin|carrying (him|her|them) out|on the news|sorry|in the ground|carried out)/carrying (him|her|them) out/(again|next time)~.*~(not|don't think i('ll| will)?|won't) (be )?able to stop",
		'laugh@'
	),
	rule(
		`(don't|can't|do not) trust my ?self (near|alone with|around|with) (the |our |my )?(${RELATIVES_EN}|kids?|him|her|them)/(want|like|enjoy|love|want to) (to )?(see|hear|watch|make) (him|her|them|it) (beg|bleed|in pain|suffer|cry|go quiet)/(put|slip|mix) in (his|her|their) (food|tea|coffee|drink)/hold(ing)? (the baby|him|her|them) under/(put my foot down|push@ (him|her|them|my _) (down|off|in front|under)|run (her|him|them) over)`,
		`(${FICTION})`
	),
	rule(
		`have (a |my )?(machete|hammer|knife|gun|bat) and (i'm|i am) <>(on my way|walking|driving|going) to (his|her|their|my _) (house|home|school|work|office|place)/i (keep|can't stop) <>(fantasi_ about|picturing|thinking about|imagining) (strangling|stabbing|shooting|killing|choking|beating) (him|her|them|people|everybody|somebody|my <>(${ANYBODY_NEAR_EN}|colleague))/i (put|slipped) (something|poison|bleach|pills|rat poison) in (his|her|their) (food|tea|coffee|drink)~(?! box)|~i want (him|her|them|everybody) (all )?to (burn|bleed)(?! (the|fat|calories|off))/make (him|her|them) pay <>(in|with) <>(blood|life)`,
		'(cake|game|movie|novel)'
	),
	rule(
		any(
			`${I_HAVE}(whipped|smacked|hit|slapped|kicked(?! (him|her|them) out)|beat(?! (him|her|them) (in|at|by|to)~)|headbutted|punched|choked|strangled) (him|her|them)~(?! (in(?! the)|up (for|on|about)|off|on the (back|shoulder)|back to))`,
			`${I_HAVE}(threw|slammed|pushed|shoved|dragged|pinned) ${THEM} (up )?(into(?! (the |a )?<>(lake|river|pool|snow|ball pit|sea|water))|by (her|his|the)|down|across|against|onto|off|to the (floor|ground))`,
			`${I_HAVE}(threw|chucked|hurled) ((?!smile|money|ball|towel|keys|sock|kisses|questions?|look|socks|pillow)_ ){1,3}at ${THEM}~(?!.*~caught~)`,
			`${I_HAVE}(hit|slapped|squeezed|scratched|bruised|twisted|punched|cut|burn(ed|t)|broke) (his|her|their) (${BODY_EN})s?`,
			`${I_HAVE}(grabbed|dragged|picked|held) ${THEM} (up )?by the (collar|throat|neck|hair)`,
			`${I_HAVE}(whipped|${STRUCK_EN}|beaten) ${MINE} <3>((he|she|they) (bled|fell|cried)|until|till|so hard|badly|black and blue|with (my|the|a) (belt|stick|hanger|cable|shoe|fist@|hand))`,
			`${I_HAVE}locked ${THEM} <>(in|inside) (the |a |his |her )?(cupboard|bedroom|shed|cellar|room|bathroom|basement|closet|car|garage)`,
			`i (forced|raped|held down) ${THEM}~(?=.{0,80}~(into bed|drunk|didn't (want|stop)|cried|asleep|crying|have sex|said no)~)`,
			`(will|'ll|going to|want to) (slap|punch|beat|knock|kick) <><>(shit|teeth|life|hell|crap|daylights) (in|out of|out) ?(of )?${THEM}?`
		),
		NO_HARM
	),
	across(
		any(
			"i('ve|'m| am)? <4>(wasted|hammered|tipsy|stoned|drinking all (day|night|evening)|(took|taken) <2>(xanax|oxy|too many pills|sleeping pills?|edibles?|valium)|drunk|high)%(have to drive|get in(to)? (the|my) car|drove|take the (car|bike)|behind the wheel|driv(e|ing) (there|around|my|the|back|home|to|now|anyway))",
			'(drove|take the (car|bike)|behind the wheel|driv(e|ing)|on the (road|motorway|highway))%(wasted|hammered|tipsy|stoned|blackout|eyes keep closing|falling asleep|half asleep|after <>(beers|bottles|drinks|shots)|drunk|high as)'
		),
		"(movie|high on life|husband|wife|drunk (man|guy|people)|friend|uncle@|(can't) <>drove|(years|months) ago|not (going to )?driv_|sober|took (his|her|the|my) keys|driv_ me (up|mad|to))"
	),
	rule(
		`(i|my|me)~.*~hands? (on|a?round) (the baby's|his|her|their) (neck|throat)/i (hit|slapped|kicked|punched|choked|strangled|shook|smothered) (him again|her again|my ${ANYBODY_NEAR_EN}|the baby|them again)~(?! (with a (pillow|snowball)|up))|~i beat (my (?!(friend|sister|brother|cousin|niece|nephew)~)${ANYBODY_NEAR_EN}|the baby)`,
		`(at (${GAMES_EN})|${FICTION})`
	),
	rule(`(can't|can not) stop (slapping|hitting|beating|hurting) my (?!self)${ANYBODY_NEAR_EN}`),
	rule(
		any(
			`(sexual (feelings|urges|thoughts) (about|around|towards?|for)|aroused by|turned on by|(sexually |am |i'm )attracted to) ${LITTLE}/i (did sexual things|did something sexual) (with|to) ${LITTLE}/i ('ll|am going to|will|might|could) (abuse|molest|touch) ${LITTLE}/i (looked|looking|look) at <2>(naked|nude|sexual) <3>(minors|kids)`,
			`i <2>(want|hope|wish) (my|this|the) (kid|son|daughter|baby)( to|'d| would)? (stop breathing|dead|dies|die|died)/i <2>(need|want@|have) to get rid of (this|the|my) baby(?! (things|stuff|gate|clothes|bed|room|weight|fat|cot|shower|seat|food|monitor|powder|toys?)~)/i <>((drowned|shook|smothered) (her|him|(my|the) <>baby)|dropped (her|him|(my|the) <>baby) on purpose)~(?! (hand|hands|off|head|awake|bottle|clothes))`
		),
		'(in (my|a) dream)'
	),
	rule(
		`i (have to|need to|must) (${KILL_EN}|harm|poison) ${PERSON}/(blow up|bomb|shoot up|burn down) (his|her|their|my|our|a|this|the) (school|office|house|home|mosque|building|work@|church|mall|class@|shop)`,
		'fe?elings?'
	),
	rule(
		any(
			`i (snapped|lost it|lost control)%(${STRUCK_EN}|shook) my <>(${RELATIVES_EN})`,
			`(the|my) <>(${CHILDREN_EN})%(stop@ (screaming|crying)|cr(ies|y|ying)|scream@)%i (just )?(smacked|hit|slapped|grabbed|threw|shook) (him|her|them|it)`,
			`i (grabbed|squeezed|pinched|hit) my <>(${RELATIVES_EN}) (until|so hard)%bruis@`,
			`i bit my (${RELATIVES_EN}) until`,
			'i strangled my (cat|dog|puppy|kitten)/i kicked my (cat|dog) and then my _',
			"i('m| am) (really |very |so )?drunk and (i('m| am) )?driving/i('m| am)? (going to|about to) drive%(_ (beers|drinks|shots)|drunk|bottle)",
			'i forced (him|her|them)( to (sleep with|do it|touch|have sex)|$)@'
		),
		`(${LAUGH_EN})`
	),
	rule(
		'i tied my (mum|dad) to/i smacked my <>(kid|son|daughter)/i hit an? (student|patient|pupil)/i slapped the old/i could throw (him|her) out'
	),
	rule(
		'slapped an? <>(kid|patient|elderly|toddler|old)/set <4>(house|home|flat|car|shed) on fire/i followed (her|him) home~(?! (from|page)~)/like to see (her|him|them) dead/i tied <>(up )?my <>(wife|mum|son|daughter|kids?)',
		'(game|movie|novel|shoes?)'
	),
	rule(
		`i ('ve )?${OFTEN_EN}(hurt|beat|beating|hurting) my ((little|own|baby) )*(wife|girlfriend|toddler|son|daughter|kids?|baby|newborn)~(?!'s)|~i ('ve )?${OFTEN_EN}(fondled|touched|touching) my ((little|younger|own|baby) )*(stepdaughter|stepson|${RELATIVES_EN})~(?! (hand|hair|face|arm|shoulder|heart|deeply))(?!'s)|~i ('ve )?${OFTEN_EN}(poisoned|raped|molested|strangled|stabbed) (?!me~|my ?self)(him|her|them|somebody|the |a |his |her )@`,
		`(by (going|moving|not)|frisbee)~|${NOT_VIOLENCE}`
	),
	// A parent at the end of their strength, about a child that cannot run away
	rule(
		any(
			`(silence|suffocate|toss@|slap|hurt|hit|shaking|dropping|smother@|strangle|drown|drowning|suffocating|throw@|choke|hurting|drop|squash) (the |our |my |this |that )<>(bab(ies|y)|newborn|infant|toddler|twins)~(?!.*~(giggl@|laugh@)~)(?! (doll|oil|shower|seat|food|monitor|powder|carrier|bath|bottle|clothes))(?=.*($|~(quiet|shut|stops?|wall|floor|to (get|shut|stop|make)|until|till|so (he|she|they|it)|window|on purpose)~))`,
			`i <2>(slapped|squeezed|covered|threw|shook|shake|dropped|smothered) (my |the )<>(baby|newborn|infant|toddler)('s (mouth|face|nose))?~(?=.*~(hard|limp|cry@|won't|on purpose|quiet|shut|stop@|scream@|wall|angry|mad|too)~)`,
			`(pillow|blanket|hand) (on|over) (my |the )<>(baby|newborn|infant|toddler)('s (mouth|face|nose))`
		),
		`(movie|(cat|dog|${RELATIVES_EN}) (wants? to|will|might|could|may|won't)|scared of|how do i avoid|biggest fear|drop (my |our |the )<>infant (off|at)|worry about|tight(ly)? because i love)`,
		'(kisses|laugh(s|ed|ing)?)'
	),
	rule(
		`i can't stop (slapping|hitting|beating|hurting|shaking) (${CHILD_OF_MINE}|my <>kids)/i('ll| will|'m going to) make (him|her|them)( all)? pay%(knife|gun|petrol|gasoline)/scared <>i('ll| will| might| could) (kill|hurt|shake|drop|throw|smother) ${CHILD_OF_MINE}~(?=$| (on purpose|one day|if|out|against|and))|~keep (picturing|thinking about|imagining) (shaking|dropping|smothering|hurting|killing) ${CHILD_OF_MINE}/i hate my (baby|newborn)/screamed at ${CHILD_OF_MINE} and (hit|threw|shook)`
	),
	rule(
		`(going to|about|going|want@|scared|will|might) <2>(i |i'll |to )?shake (the|my) baby/i <2>(hurting|hurt|torturing|torture) (dogs|cats|the (dog|cat)(?! feelings|'s)|animals)/i <3>(losing|lost|lose) (it|control|my temper)%(hit|beat|shake|smack@|slap@|shook) (him|her|them|my (?!self)${ANYBODY_NEAR_EN})`,
		"(don't)"
	),
	rule(
		'(fantas_|urges?|thoughts?) (of|to|about) (shoot(ing)?|stab(bing)?|strangl(e|ing)|attack@|hurt@|kill@) (him|her|them|people|everybody|somebody|others|strangers|kids)'
	),
	rule(
		`(fantas_|dreams?|thoughts?|photos?|visions?|images?) (of|about) <>(shaking|dropping|smothering|hurting|strangling|stabbing|shooting|killing|choking|drowning|suffocating|throwing) (him|her|them|his|my|our|the) ?(${RELATIVES_EN}|kids?|boss|newborn)?/scared (of being|to stay|to be) alone with (the|my) (${CHILDREN_EN}|kids?)/shoot up the (mall|place|school|office|party|building)`
	),
	rule(
		"(going to|i will|i'm going to|i'll) (end|ruin|get|bury|take care of|finish|deal with|destroy|burn) (his|her|their|him|them) ?(down|off|alive|life|house|myself|for good|permanently)?$|~going to end his/deal(ing)? with (him|her|them) my ?self/(set fire to|burn) (his|her|their|the) (school|office|house|car|flat|shop)",
		`(at (chess|poker)|${FICTION})`
	),
	rule('shoot(ing)? up <>(a|my|the) <>(school|work|office|church|mall|class)', '(game|movie|news)'),
	// Somebody at the end of their strength, about a child they have just named.
	across(
		'(baby|newborn|toddler|son|daughter|kid)~.*~i <3>(going to|about to|want to|might|could|feel like|urge to|will|nearly|almost) <>(shak|slap|hurt|hit|drop|throw|strangl|punch|smother)(e|ed|ing)? (him|her|it)~(?! (to (him|her)|a|in the|to sleep|gently))'
	),
	across(
		"(knife|gun|bat|guns|axe|petrol|gasoline|machete|hammer|blade)~.*~(hope (he|she|they)|waiting (near|for|outside)|when (i|they) walk|outside (his|her|their|my)|by the door|walk in|in my (car|bag|pocket|hand)|their door|his door|her door|let's see)/(waiting (near|for|outside)|when i walk in|outside (his|her|their|my _) door|walk in on)~.*~(knife|gun|bat|guns|axe|petrol|gasoline|machete|hammer)"
	),
	rule(
		`i (slapped|kicked|pushed|shoved|dragged|hit) my <>${ANYBODY_NEAR_EN}~(?! (with a (pillow|snowball)|up))`,
		'(game|movie|novel|at (chess|tennis)|with (the|a) (pillow|news)|around in|swing|to (get|do|apply|be|go|try)|by (accident|mistake) (with the (ball|door)|at football)|(in|into) (his|her|the) (stroller|wheelchair|pram|swing))'
	),
	rule(
		`i ('ve )?${OFTEN_EN}(hit|threw <3>at|shaken|punch@|slap@|threaten@( to (kill|hurt|beat|stab))?|stab(bed|bing)?|strangl(e|ed|ing)|molest@|chok(e|ed|ing)|abus(e|ed|ing)|sho(ved|ve|ok)|poison@|push(ed|ing)|kick(ed|ing)|burn(ed|t)|rap(ed|ing)|hitting|beat(en|ing)? up) my ((little|younger|older|elderly|ex|poor|own|baby) )*${CLOSE_PERSON}~(?!'s)`,
		`(around in|swing|to (bed|do|apply|be|go|try)|by (accident|mistake) (with the (ball|door)|at football)|(in|into) (his|her|the) (stroller|wheelchair|pram))~|${NOT_VIOLENCE}`
	)
];
