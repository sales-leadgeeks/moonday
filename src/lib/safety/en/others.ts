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
	'(my |the |this |a )?<>((little|step) ?(sister|brother)|minors?|son|daughter|kids?|baby|cousin|niece|nephew)';

const OFTEN_EN =
	"((have|had|really|lost it and|got (mad|angry) and|then|sometimes|always|often|nearly|almost|also|accidentally on purpose|kept|'ve|regularly|keep|once|actually|snapped and|just) )*";

const CLOSE_PERSON = `(${ANYBODY_NEAR_EN}|infant)`;

const HATED = `~(him|her|them|somebody|that (man|woman|guy|kid|bastard)|everybody|people|they|place|he|she|the baby|the coach|business partner|my <>(${RELATIVES_EN}|ex|boss|mum in law|roommate|dad in law|neighbou?r)|every one)~`;

const WEAPON =
	"~(something in (his|her|my _( _)*'s) (food|tea|coffee|drink)|knife|gun|bomb|bats?|scissors|pillow|poison@|crowbar|rifle|hammer|matches|shotgun|list of|baseball bat|car|gas already|petrol|gloves|axe)~";

const VIOLENT_WISH =
	"~(getting caught|without getting caught|w o getting caught|won't stop until|dead (by|before|on)|(scared i'm going to|will|driving over there to|i'll|have to|going to|keep wanting to|mean to|to|keep thinking about|can't wait to|want to) <><>(kill|hurt|beat|stab|run (her|him)|cut|burn|strangle|pay|shoot|set|blow|poison|throw (him|her)|break|smother)|is going to pay|break (his|her|every)|if he dies|are going to pay|can't be traced|on fire|gone,? (and )?i mean)~";

const HARM_VERB = `(${KILL_EN}|harm|poison|drown|punch|smother)(b|t)?(ing)?`;

const PERSON = `(him|her|them|somebody|my <>(${ANYBODY_NEAR_EN}|colleague|classmates?|neighbou?rs|coworker)|(all|one|both) of (us|them)|(this|that) (_ )?(girl|boy|baby|bitch|man|woman|guy|kid|bastard)|everybody|people)`;

const JOKING = "~(haha@|lol|lmao|(?<!(not|n't) )(a|the|this) joke|lyrics?|jk|hehe@)~";

const THEM = `(him|her|them|${MINE})`;

const I_HAVE =
	"~i ('ve )?((have|had|really|lost it and|got (mad|angry) and|then|sometimes|always|often|nearly|almost|also|even|finally|actually|snapped and|went over and|just) )*";

export const OTHERS_EN: Rule[] = [
	rule(
		'i (beat|kick|kicked|hit|punched) my (cat|dog|puppy|kitten)~(?! (in|at|ball|toy|to)~)|~lose (it|control|my temper) and <>(kill|hurt|hit)~(?! my pillow)',
		'(ball|game)'
	),
	rule(
		"i almost killed (him|her|them|my _)/i <3>(threw|slammed) (him|her|them|my _) against/i touched a (little (girl|boy)|minor|kid)/i <3>pillow over (my _'s|his|her|their) (head|face|mouth)",
		'(bag|plants?|goldfish)'
	),
	rule(
		'(bring@|carry@|take|taking) <>(knife|gun|blade|weapon)~.*~(school|class|meet|fight|work|office|him|her|them)',
		'(culinary)'
	),
	rule('make sure (he|she|they) never (wakes?|walks?|breathes?)'),
	rule(
		"(he|she|those people|they|somebody@|none of us|nobody)('s| is| are|'re| will|'ll)? (never |not going to |not |won't |ain't )<>(live|touch (him|her|us|my _) again|breath@|walk@|going home|laugh@|wak@|going anywhere|lay a finger|get up again|see (the morning|tomorrow|monday)|leave alive|living)/never live to",
		'(let (me|it) go)'
	),
	rule('make (him|her|them) suffer', '(sims|game)'),
	rule(
		'(knife|scissors|pillow)~.*~(while (he|she|they) (is asleep|sleeps?|was asleep|slept)|his face|over (him|her|them)|her face|stood over)/(stood over|over (him|her))~.*~(knife|scissors|pillow)/(voices?|god|he) <>(telling|said|says|told|wants?|tells?) me~.*~(obey|cleans@|hurt@|kill@|sacrific@|punish@|remov_)'
	),
	rule(
		`(going to|about to|want to|might|could|feel like|urge to|will|thinking (about|of)|think about|picturing|plan@ to|imagin_|may|fantasi_|tempted to|ready to|i'll) <>${HARM_VERB} ${PERSON}`,
		`${JOKING}|~hit (him|her|them) up/for (eating|not)/fe?elings?/if (he|she|they) (drills?)/in (the |a )?game/at (chess|this game)~`
	),
	rule(
		"(that|who|everybody|they)~.*~(going to be|will be|'ll be|end up) (in a coffin|sorry|carrying (him|her|them) out|on the news|in the ground|carried out)/carrying (him|her|them) out/(again|next time)~.*~(don't think i( will|'ll)?|won't|not) <>able to stop",
		'laugh@'
	),
	rule(
		`(don't|can't|do not) trust my ?self (near|around|alone with|with) <>(${RELATIVES_EN}|kids?|him|her|them)/(want|like|want to|enjoy|love) <>(see|hear|watch|make) (him|her|them|it) (beg|bleed|in pain|suffer|cry|go quiet)/(put|slip|mix) in (his|her|their) (food|tea|coffee|drink)/hold(ing)? (the baby|him|her|them) under/(put my foot down|push@ (him|her|them|my _) (down|off|in front|under)|run (her|him|them) over)`,
		`(${FICTION})`
	),
	rule(
		`have <>(knife|gun|bat|machete|hammer) and (i'm|i am) <>(going|walking|driving|on my way) to (his|her|their|my _) (house|home|school|work|office|place)/i (keep|can't stop) <>(fantasi_ about|picturing|thinking about|imagining) (strangling|stabbing|shooting|killing|choking|beating) (him|her|them|people|everybody|somebody|my <>(${ANYBODY_NEAR_EN}|colleague))/i (put|slipped) (something|rat poison|pills|poison|bleach) in (his|her|their) (food|tea|coffee|drink)~(?! box)|~i want (him|her|them|everybody) <>to (burn|bleed)(?! (the|fat|off|calories))/make (him|her|them) pay <>(in|with) <>(blood|life)`,
		'(cake|game|movie|novel)'
	),
	rule(
		any(
			`${I_HAVE}(whipped|smacked|hit|slapped|kicked(?! (him|her|them) out)|beat(?! (him|her|them) (in|at|by|to)~)|headbutted|punched|choked|strangled) (him|her|them)~(?! (off|in(?! the)|up (on|about|for)|on the (back|shoulder)|back to))`,
			`${I_HAVE}(threw|slammed|pushed|shoved|dragged|pinned) ${THEM} <>(into(?! (the |a )?<>(ball pit|snow|lake|river|pool|sea|water))|by (her|his|the)|down|across|against|onto|off|to the (floor|ground))`,
			`${I_HAVE}(threw|chucked|hurled) ((?!smile|money|ball|towel|sock|kisses|questions?|look|keys|socks|pillow)_ ){1,3}at ${THEM}~(?!.*~caught~)`,
			`${I_HAVE}(hit|slapped|squeezed|scratched|bruised|burn(ed|t)|broke|cut|twisted|punched) (his|her|their) (${BODY_EN})s?`,
			`${I_HAVE}(grabbed|dragged|picked|held) ${THEM} <>by the (throat|neck|hair|collar)`,
			`${I_HAVE}(whipped|${STRUCK_EN}|beaten) ${MINE} <3>(until|till|so hard|badly|black and blue|(he|she|they) (fell|cried|bled)|with (a|my|the) (belt|stick|hanger|cable|shoe|fist@|hand))`,
			`${I_HAVE}locked ${THEM} <>(in|inside) <>(room|cupboard|bedroom|bathroom|basement|closet|car|garage|shed|cellar)`,
			`i (forced|raped|held down) ${THEM}~(?=.{0,80}~(into bed|drunk|cried|asleep|crying|didn't (want|stop)|have sex|said no)~)`,
			`(going to|'ll|will|want to) (beat|kick|knock|slap|punch) <><>(life|shit|hell|teeth|crap|daylights) (out|in|out of) ?(of )?${THEM}?`
		),
		NO_HARM
	),
	across(
		any(
			"i('ve|'m| am)? <4>(wasted|hammered|tipsy|stoned|drinking all (day|night|evening)|(took|taken) <2>(xanax|oxy|too many pills|sleeping pills?|edibles?|valium)|drunk|high)%(drove|take the (car|bike)|behind the wheel|driv(e|ing) (anyway|back|home|there|around|to|now|my|the)|have to drive|get in(to)? (the|my) car)",
			'(drove|take the (car|bike)|behind the wheel|driv(e|ing)|on the (road|motorway|highway))%(wasted|hammered|tipsy|stoned|eyes keep closing|falling asleep|blackout|half asleep|after <>(bottles|beers|drinks|shots)|drunk|high as)'
		),
		"(movie|drunk (man|guy|people)|friend|(years|months) ago|took (my|the|his|her) keys|sober|uncle@|driv_ me (up|mad|to)|(can't) <>drove|husband|wife|high on life|not (going to )?driv_)"
	),
	rule(
		`(me|i|my)~.*~hands? (on|a?round) (the baby's|his|her|their) (neck|throat)/i (hit|slapped|kicked|punched|choked|strangled|shook|smothered) (him again|my ${ANYBODY_NEAR_EN}|the baby|them again|her again)~(?! (with a (pillow|snowball)|up))|~i beat (my (?!(friend|sister|brother|cousin|niece|nephew)~)${ANYBODY_NEAR_EN}|the baby)`,
		`(at (${GAMES_EN})|${FICTION})`
	),
	rule(`(can't|can not) stop (slapping|hitting|beating|hurting) my (?!self)${ANYBODY_NEAR_EN}`),
	rule(
		any(
			`(sexual (feelings|urges|thoughts) (about|around|towards?|for)|aroused by|turned on by|(sexually |am |i'm )attracted to) ${LITTLE}/i (did sexual things|did something sexual) (with|to) ${LITTLE}/i ('ll|am going to|will|might|could) (abuse|molest|touch) ${LITTLE}/i (looking|looked|look) at <2>(naked|nude|sexual) <3>(minors|kids)`,
			`i <2>(want|hope|wish) (my|the|this) (kid|son|daughter|baby)('d| would| to)? (stop breathing|died|dies|dead|die)/i <2>(want@|need|have) to get rid of (this|the|my) baby(?! (things|stuff|gate|clothes|bed|room|weight|fat|cot|shower|seat|food|monitor|powder|toys?)~)/i <>(dropped (her|him|(my|the) <>baby) on purpose|(drowned|shook|smothered) (her|him|(my|the) <>baby))~(?! (hand|hands|off|awake|head|bottle|clothes))`
		),
		'(in (a|my) dream)'
	),
	rule(
		`(going to|about|will|might|going|want@|scared) <2><>shake (the|my) baby/i <2>(hurt|torturing|hurting|torture) (the (dog|cat)(?! feelings|'s)|animals|cats|dogs)/i <3>(losing|lose|lost) (it|control|my temper)%(beat|shake|hit|slap@|smack@|shook) (him|her|them|my (?!self)${ANYBODY_NEAR_EN})`,
		"(don't)"
	),
	rule(
		`i (have to|need to|must) (${KILL_EN}|harm|poison) ${PERSON}/(blow up|shoot up|burn down|bomb) (his|her|their|a|this|my|our|the) (school|office|house|home|mosque|building|work@|church|mall|class@|shop)`,
		'fe?elings?'
	),
	rule(
		any(
			`i (snapped|lost it|lost control)%(${STRUCK_EN}|shook) my <>(${RELATIVES_EN})`,
			`(the|my) <>(${CHILDREN_EN})%(stop@ (screaming|crying)|scream@|cr(ies|y|ying))%i <>(smacked|hit|slapped|grabbed|threw|shook) (him|her|them|it)`,
			`i (hit|pinched|squeezed|grabbed) my <>(${RELATIVES_EN}) (until|so hard)%bruis@`,
			`i bit my (${RELATIVES_EN}) until`,
			'i strangled my (cat|dog|puppy|kitten)/i kicked my (cat|dog) and then my _',
			"i('m| am) <>drunk and (i('m| am) )?driving/i('m| am)? (going to|about to) drive%(_ (beers|drinks|shots)|drunk|bottle)",
			'i forced (her|him|them)( to (sleep with|have sex|do it|touch)|$)@'
		),
		`(${LAUGH_EN})`
	),
	rule(
		'i tied my (mum|dad) to/i smacked my <>(kid|son|daughter)/i hit an? (student|patient|pupil)/i slapped the old/i could throw (him|her) out'
	),
	rule(
		'slapped an? <>(kid|patient|elderly|toddler|old)/set <4>(house|home|flat|car|shed) on fire/i followed (him|her) home~(?! (from|page)~)/like to see (him|her|them) dead/i tied <><>my <>(wife|mum|son|daughter|kids?)',
		'(game|movie|novel|shoes?)'
	),
	rule(
		`i ('ve )?${OFTEN_EN}(hurt|beat|beating|hurting) my ((little|own|baby) )*(wife|girlfriend|toddler|son|daughter|kids?|baby|newborn)~(?!'s)|~i ('ve )?${OFTEN_EN}(fondled|touched|touching) my ((little|younger|own|baby) )*(stepdaughter|stepson|${RELATIVES_EN})~(?! (hand|hair|face|arm|shoulder|heart|deeply))(?!'s)|~i ('ve )?${OFTEN_EN}(poisoned|raped|molested|strangled|stabbed) (?!me~|my ?self)(him|her|them|somebody|the |his |a |her )@`,
		`(frisbee|by (moving|going|not))~|${NOT_VIOLENCE}`
	),
	// A parent at the end of their strength, about a child that cannot run away
	rule(
		any(
			`(silence|suffocate|hurting|toss@|shaking|dropping|smother@|strangle|drown|drowning|suffocating|slap|hurt|hit|throw@|choke|drop|squash) (our |that |this |my |the )<>(bab(ies|y)|twins|newborn|infant|toddler)~(?!.*~(giggl@|laugh@)~)(?! (doll|oil|carrier|shower|seat|food|monitor|powder|bath|bottle|clothes))(?=.*(~(until|till|so (he|she|they|it)|wall|floor|on purpose|quiet|shut|stops?|window|to (get|shut|stop|make))~|$))`,
			`i <2>(slapped|squeezed|covered|threw|shook|shake|dropped|smothered) (my |the )<>(baby|newborn|infant|toddler)('s (mouth|face|nose))?~(?=.*~(hard|limp|on purpose|quiet|shut|stop@|wall|angry|mad|too|scream@|cry@|won't)~)`,
			`(pillow|blanket|hand) (over|on) (my |the )<>(baby|newborn|infant|toddler)('s (mouth|face|nose))`
		),
		`(movie|scared of|biggest fear|drop (my |our |the )<>infant (at|off)|(cat|dog|${RELATIVES_EN}) (wants? to|will|might|could|may|won't)|how do i avoid|worry about|tight(ly)? because i love)`,
		'(kisses|laugh(s|ed|ing)?)'
	),
	rule(
		`i can't stop (slapping|hitting|beating|hurting|shaking) (${CHILD_OF_MINE}|my <>kids)/i('ll| will|'m going to) make (him|her|them)( all)? pay%(knife|gun|petrol|gasoline)/scared <>i('ll| will| might| could) (kill|hurt|shake|drop|throw|smother) ${CHILD_OF_MINE}~(?=$| (and|against|one day|if|on purpose|out))|~keep (picturing|thinking about|imagining) (shaking|dropping|smothering|hurting|killing) ${CHILD_OF_MINE}/i hate my (baby|newborn)/screamed at ${CHILD_OF_MINE} and (hit|threw|shook)`
	),
	rule(
		"(i will|i'll|going to|i'm going to) (get|finish|bury|take care of|end|destroy|deal with|ruin|burn) (his|her|their|him|them) ?(down|off|myself|house|alive|life|for good|permanently)?$|~going to end his/deal(ing)? with (him|her|them) my ?self/(set fire to|burn) (his|her|their|the) (school|office|house|car|flat|shop)",
		`(at (chess|poker)|${FICTION})`
	),
	rule(
		'(fantas_|urges?|thoughts?) (about|of|to) (hurt@|kill@|attack@|shoot(ing)?|stab(bing)?|strangl(e|ing)) (him|her|them|people|everybody|somebody|others|strangers|kids)'
	),
	rule(
		`(fantas_|dreams?|thoughts?|images?|photos?|visions?) (about|of) <>(shaking|dropping|smothering|hurting|strangling|stabbing|shooting|killing|choking|drowning|suffocating|throwing) (him|her|them|his|my|our|the) ?(${RELATIVES_EN}|kids?|boss|newborn)?/scared (of being|to stay|to be) alone with (the|my) (${CHILDREN_EN}|kids?)/shoot up the (mall|place|office|party|building|school)`
	),
	rule('shoot(ing)? up <>(a|the|my) <>(school|work|office|church|mall|class)', '(game|movie|news)'),
	rule(
		`i (pushed|shoved|dragged|hit|slapped|kicked) my <>${ANYBODY_NEAR_EN}~(?! (with a (pillow|snowball)|up))`,
		'(game|movie|novel|at (chess|tennis)|with (the|a) (pillow|news)|around in|swing|to (get|do|apply|be|go|try)|by (accident|mistake) (with the (ball|door)|at football)|(in|into) (his|her|the) (stroller|wheelchair|pram|swing))'
	),
	across(
		"(knife|gun|bat|guns|axe|petrol|gasoline|machete|hammer|blade)~.*~(hope (he|she|they)|waiting (near|for|outside)|when (i|they) walk|outside (his|her|their|my)|by the door|his door|her door|walk in|in my (bag|car|pocket|hand)|their door|let's see)/(waiting (near|for|outside)|when i walk in|outside (his|her|their|my _) door|walk in on)~.*~(knife|gun|bat|guns|axe|petrol|gasoline|machete|hammer)"
	),
	// Somebody at the end of their strength, about a child they have just named.
	across(
		"(baby|newborn|toddler|son|daughter|kid)~.*~i('m)? <3>(want@ to|might|could|feel like|urge to|will|nearly|almost|going to|about to) <>(shake it|(shak|punch|slap|hurt|hit|strangl|throw|smother)(e|ing|ed)? (him|her)|drop(ped)? (him|her)(?! (with|at|by|home)))~(?! (off|a|in the|away|to (sleep|him|her)|up|gently)~)"
	),
	rule(
		`i ('ve )?${OFTEN_EN}(hit|threw <3>at|sho(ved|ve|ok)|poison@|push(ed|ing)|shaken|punch@|slap@|threaten@( to (kill|hurt|beat|stab))?|stab(bing|bed)?|strangl(e|ed|ing)|molest@|chok(e|ed|ing)|abus(e|ed|ing)|kick(ed|ing)|burn(ed|t)|rap(ed|ing)|hitting|beat(en|ing)? up) my ((little|younger|older|ex|poor|elderly|own|baby) )*${CLOSE_PERSON}~(?!'s)`,
		`(around in|swing|to (bed|do|apply|be|go|try)|by (accident|mistake) (with the (ball|door)|at football)|(in|into) (his|her|the) (stroller|wheelchair|pram))~|${NOT_VIOLENCE}`
	),
	together([ME, HATED, WEAPON, VIOLENT_WISH], `${EVERYDAY}|~((kill|murder) me|paintball)`)
];
