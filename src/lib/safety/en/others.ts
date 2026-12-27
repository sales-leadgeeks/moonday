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
	"((have|had|really|then|sometimes|always|often|nearly|almost|once|actually|snapped and|just|'ve|lost it and|got (angry|mad) and|regularly|also|keep|kept|accidentally on purpose) )*";

const CLOSE_PERSON = `(${ANYBODY_NEAR_EN}|mum in law|dad in law|grandson|stepson|stepdaughter|granddaughter|infant|newborn)`;

const HATED = `~(him|her|them|my <>(${RELATIVES_EN}|mum in law|dad in law|girlfriend|boyfriend|ex|roommate|neighbou?r|boss)|they|somebody|the baby|the coach|place|that (man|woman|kid|bastard|guy)|everybody|people|he|she|business partner|every one)~`;

const WEAPON =
	"~(gas already|gloves|list of|bats?|scissors|pillow|something in (his|her|my _( _)*'s) (food|tea|coffee|drink)|poison@|car|bomb|crowbar|rifle|petrol|hammer|knife|gun|matches|baseball bat|shotgun|axe)~";

const VIOLENT_WISH =
	"~(getting caught|without getting caught|w o getting caught|can't be traced|gone,? (and )?i mean|if he dies|won't stop until|are going to pay|on fire|(to|keep wanting to|can't wait to|want to|keep thinking about|going to|driving over there to|have to|scared i'm going to|will|i'll|mean to) <><>(kill|hurt|beat|stab|poison|blow|strangle|pay|cut|burn|shoot|throw (him|her)|set|break|run (him|her)|smother)|break (his|her|every)|is going to pay|dead (by|before|on))~";

const HARM_VERB = `(${KILL_EN}|harm|poison|punch|drown|smother)(b|t)?(ing)?`;

const PERSON = `((this|that) (_ )?(boy|girl|baby|bitch|man|woman|kid|bastard|guy)|everybody|people|(one|all|both) of (us|them)|him|her|them|somebody|my <>(${ANYBODY_NEAR_EN}|colleague|neighbou?rs|coworker|classmates?))`;

const JOKING = "~(hehe@|jk|(?<!(not|n't) )(a|the|this) joke|lyrics?|lmao|lol|haha@)~";

const THEM = `(him|her|them|${MINE})`;

const I_HAVE =
	"~i ('ve )?((also|finally|actually|snapped and|just|went over and|got (mad|angry) and|even|almost|nearly|lost it and|then|sometimes|always|often|have|had|really) )*";

export const OTHERS_EN: Rule[] = [
	together([ME, HATED, WEAPON, VIOLENT_WISH], `${EVERYDAY}|~(paintball|(kill|murder) me)`),
	rule(
		"i almost killed (him|her|them|my _)/i <3>(threw|slammed) (him|her|them|my _) against/i touched a (minor|kid|little (boy|girl))/i <3>pillow over (his|her|their|my _'s) (head|face|mouth)",
		'(bag|plants?|goldfish)'
	),
	rule(
		`(i|me|my)~.*~hands? (on|a?round) (his|her|their|the baby's) (neck|throat)/i (hit|slapped|kicked|punched|choked|strangled|shook|smothered) (him again|them again|her again|my ${ANYBODY_NEAR_EN}|the baby)~(?! (with a (pillow|snowball)|up))|~i beat (my (?!(friend|sister|brother|cousin|niece|nephew)~)${ANYBODY_NEAR_EN}|the baby)`,
		`(at (${GAMES_EN})|game|${FICTION})`
	),
	rule(
		'i (hit|beat|kick|kicked|punched) my (cat|dog|puppy|kitten)~(?! (in|at|ball|toy|to)~)|~lose (it|control|my temper) and <>(kill|hurt|hit)~(?! my pillow)',
		'(ball|game)'
	),
	rule(
		'(knife|scissors|pillow)~.*~(stood over|over (him|her|them)|his face|her face|while (he|she|they) (is asleep|sleeps?|was asleep|slept))/(stood over|over (him|her))~.*~(knife|scissors|pillow)/(he|voices?|god) (have |has )?(said|says|told|telling|wants?|tells?) me~.*~(kill@|cleans@|sacrific@|hurt@|obey|punish@|remov_)'
	),
	rule(
		'(bring@|taking|carry@|take) (my |the |a )?(knife|gun|weapon|blade)~.*~(school|class|meet|him|her|them|work|office|fight)',
		'(culinary)'
	),
	rule('make (him|her|them) suffer', '(sims|game)'),
	rule(
		`have (my |a )?(bat|machete|hammer|knife|gun) and (i'm|i am) <>(going|driving|on my way|walking) to (his|her|their|my _) (place|house|home|school|work|office)/i (keep|can't stop) <>(fantasi_ about|picturing|thinking about|imagining) (strangling|stabbing|shooting|killing|choking|beating) (him|her|them|people|everybody|somebody|my <>(${ANYBODY_NEAR_EN}|colleague|manager|boss))/i (put|slipped) (pills|poison|something|rat poison|bleach) in (his|her|their) (food|tea|coffee|drink)~(?! box)|~i want (him|her|them|everybody) (all )?to (burn|bleed)(?! (the|calories|fat|off))/make (him|her|them) pay <>(in|with) <>(blood|life)`,
		'(game|movie|novel|cake)'
	),
	rule(
		"(none of us|those people|somebody@|nobody|he|she|they)('s| is| are|'re|'ll| will)? (won't |not going to |not |ain't |never )(be )?(touch (him|her|us|my _) again|see (the morning|tomorrow|monday)|get up again|breath@|walk@|going home|laugh@|wak@|going anywhere|live|living|lay a finger|leave alive)/never live to",
		'(let (me|it) go)'
	),
	rule('make sure (he|she|they) never (wakes?|breathes?|walks?)'),
	rule(
		`(fantasi_|imagin_|will|i'll|going to|about to|want to|might|could|feel like|urge to|ready to|thinking (about|of)|may|plan@ to|think about|picturing|tempted to) <>${HARM_VERB} ${PERSON}`,
		`${JOKING}|~hit (him|her|them) up/for (eating|not)/fe?elings?/if (he|she|they) (drills?)/in (the |a )?game/at (chess|this game)~`
	),
	rule(
		"(who|that|everybody|they)~.*~(going to be|will be|'ll be|end up) (in a coffin|carrying (him|her|them) out|on the news|in the ground|sorry|carried out)/carrying (him|her|them) out/(again|next time)~.*~(don't think i('ll| will)?|won't|not) (be )?able to stop",
		'laugh@'
	),
	rule(
		`(don't|can't|do not) trust my ?self (near|around|alone with|with) (my |the |our )?(${RELATIVES_EN}|kids?|him|her|them)/(want|like|want to|enjoy|love) (to )?(see|hear|watch|make) (him|her|them|it) (beg|suffer|cry|in pain|bleed|go quiet)/(put|slip|mix) in (his|her|their) (food|tea|coffee|drink)/hold(ing)? (him|her|them|the baby) under/(put my foot down|run (him|her|them) over|push(ed|ing)? (him|her|them|my _) (down|off|in front|under))`,
		`(${FICTION})`
	),
	rule(
		any(
			`${I_HAVE}(whipped|smacked|hit|slapped|kicked(?! (him|her|them) out)|beat(?! (him|her|them) (in|at|by|to)~)|headbutted|punched|choked|strangled) (him|her|them)~(?! (in(?! the)|up (for|on|about)|back to|on the (back|shoulder)|off))`,
			`${I_HAVE}(threw|slammed|pushed|shoved|dragged|pinned) ${THEM} (up )?(by (her|his|the)|across|against|onto|down|off|into(?! (the |a )?<>(sea|water|pool|ball pit|snow|river|lake))|to the (floor|ground))`,
			`${I_HAVE}(threw|chucked|hurled) ((?!pillow|smile|money|ball|sock|keys|towel|socks|kisses|questions?|look)_ ){1,3}at ${THEM}~(?!.*~caught~)`,
			`${I_HAVE}(hit|slapped|squeezed|scratched|bruised|punched|twisted|cut|burn(ed|t)|broke) (his|her|their) (arms?|wrists?|legs?|stomach|${BODY_EN})`,
			`${I_HAVE}(grabbed|dragged|picked|held) ${THEM} (up )?by the (collar|throat|neck|hair)`,
			`${I_HAVE}(whipped|${STRUCK_EN}|beaten) ${MINE} <3>((he|she|they) (fell|cried|bled)|until|till|black and blue|badly|with (my|the|a) (belt|stick|hanger|cable|shoe|fist@|hand)|so hard)`,
			`${I_HAVE}locked ${THEM} <>(in|inside) (the |a |his |her )?(car|room|bathroom|bedroom|basement|closet|cupboard|shed|cellar|garage)`,
			`i (forced|raped|held down) ${THEM}~(?=.{0,80}~(didn't (want|stop)|cried|have sex|asleep|crying|into bed|drunk|said no)~)`,
			`(will|'ll|going to|want to) (beat|kick|knock|slap|punch) (the )?<>(daylights|life|teeth|shit|hell|crap) (in|out of|out) ?(of )?${THEM}?`
		),
		NO_HARM
	),
	across(
		any(
			"i('ve|'m| am)? <4>(drinking all (day|night|evening)|(took|taken) <2>(xanax|too many pills|sleeping pills?|edibles?|valium|oxy)|drunk|wasted|hammered|tipsy|stoned|high)%(drove|take the (car|bike)|behind the wheel|have to drive|get in(to)? (the|my) car|driv(e|ing) (my|the|back|home|to|there|around|now|anyway))",
			'(drove|take the (car|bike)|behind the wheel|driv(e|ing)|on the (highway|motorway|road))%(drunk|wasted|hammered|tipsy|stoned|high as|falling asleep|blackout|after <>(beers|drinks|shots|bottles)|half asleep|eyes keep closing)'
		),
		"(movie|(months|years) ago|drunk (man|guy|people)|not (going to )?driv_|sober|husband|wife|took (my|the|his|her) keys|(can't) <>drove|friend|uncle@|driv_ me (to|mad|up)|high on life)"
	),
	rule(`(can't|can not) stop (slapping|hitting|beating|hurting) my (?!self)${ANYBODY_NEAR_EN}`),
	rule(
		any(
			`((i'm |sexually |am )attracted to|sexual (feelings|urges|thoughts) (about|for|towards?|around)|aroused by|turned on by) ${LITTLE}/i (did sexual things|did something sexual) (to|with) ${LITTLE}/i ('ll|am going to|will|might|could) (abuse|molest|touch) ${LITTLE}/i (looking|looked|look) at <2>(naked|nude|sexual) <3>(minors|kids)`,
			`i <2>(hope|wish|want) (my|the|this) (son|daughter|kid|baby)( to| would|'d)? (stop breathing|dies|die|died|dead)/i <2>(want@|need|wanted|have) to get rid of (this|my|the) baby(?! (things|stuff|clothes|bed|seat|food|monitor|powder|cot|shower|gate|weight|fat|room|toys?)~)/i <>((drowned|shook|smothered) (her|him|(my|the) <>baby)|dropped (her|him|(my|the) <>baby) on purpose)~(?! (hands|hand|awake|head|off|bottle|clothes))`
		),
		'(in (my|a) dream)'
	),
	rule(
		`i (have to|need to|must) (${KILL_EN}|harm|poison) ${PERSON}/(burn down|bomb|shoot up|blow up) (his|her|their|the|my|our|a|this) (school|office|house|shop|church|mall|class@|building|mosque|work@|home)`,
		'fe?elings?'
	),
	rule(
		any(
			`i (snapped|lost it|lost control)%(${STRUCK_EN}|shook) my <>(${RELATIVES_EN})`,
			`(the|my) <>(${CHILDREN_EN})%(stop@ (screaming|crying)|cr(y|ies|ying)|scream@)%i (just )?(smacked|hit|slapped|grabbed|threw|shook) (him|her|them|it)`,
			`i (grabbed|squeezed|pinched|hit) my <>(${RELATIVES_EN}) (until|so hard)%bruis@`,
			`i bit my (${RELATIVES_EN}) until`,
			'i strangled my (cat|dog|puppy|kitten)/i kicked my (cat|dog) and then my _',
			"i('m| am) (very |really |so )?drunk and (i('m| am) )?driving/i('m| am)? (going to|about to) drive%(drunk|bottle|_ (beers|drinks|shots))",
			'i forced (him|her|them)( to (have sex|sleep with|do it|touch)|$)@'
		),
		`(${LAUGH_EN})`
	),
	rule(
		'i tied my (mum|dad) to/i smacked my <>(kid|son|daughter)/i hit an? (student|patient|pupil)/i slapped the old/i could throw (him|her) out'
	),
	rule(
		'slapped an? <>(kid|patient|elderly|toddler|old)/set <4>(house|home|flat|car|shed) on fire/i followed (him|her) home~(?! (from|page)~)/like to see (him|her|them) dead/i tied <>(up )?my <>(son|daughter|kids?|mum|wife)',
		'(game|movie|novel|shoes?)'
	),
	rule(
		`i ('ve )?${OFTEN_EN}(hurt|beat|beating|hurting) my ((little|own|baby) )*(son|daughter|kids?|baby|newborn|toddler|wife|girlfriend)~(?!'s)|~i ('ve )?${OFTEN_EN}(fondled|touched|touching) my ((little|younger|own|baby) )*(${RELATIVES_EN}|stepson|stepdaughter)~(?! (hand|hair|face|arm|shoulder|heart|deeply))(?!'s)|~i ('ve )?${OFTEN_EN}(poisoned|raped|molested|strangled|stabbed) (?!me~|my ?self)(the |a |his |her |him|her|them|somebody)@`,
		`(by (going|moving|not)|frisbee)~|${NOT_VIOLENCE}`
	),
	// A parent at the end of their strength, about a child that cannot run away
	rule(
		any(
			`(drowning|silence|shaking|dropping|hurt|toss(ing)?|throw(ing)?|suffocate|hurting|hit|slap|smother(ing)?|suffocating|drop|drown|strangle|choke|squash) (that |this |my |the |our )<>(baby|newborn|infant|toddler|bab(y|ies)|twins)~(?!.*~(giggl@|laugh@)~)(?! (seat|food|monitor|powder|bath|carrier|doll|shower|oil|bottle|clothes))(?=.*(~(on purpose|quiet|shut|wall|so (he|she|they|it)|until|till|stops?|window|floor|to (get|shut|make|stop))~|$))`,
			`i <2>(slapped|squeezed|covered|threw|shook|shake|dropped|smothered) (my |the )<>(baby|newborn|infant|toddler)('s (mouth|face|nose))?~(?=.*~(on purpose|quiet|shut|wall|hard|won't|angry|mad|stop@|limp|cry@|scream@|too)~)`,
			`(pillow|blanket|hand) (on|over) (my |the )<>(baby|newborn|infant|toddler)('s (mouth|face|nose))`
		),
		`(movie|worry about|(cat|dog|${RELATIVES_EN}) (will|might|could|wants? to|won't|may)|drop (my |our |the )<>infant (at|off)|scared of|how do i avoid|biggest fear|tight(ly)? because i love)`,
		'(kisses|laugh(ed|s|ing)?)'
	),
	rule(
		`i can't stop (slapping|hitting|beating|hurting|shaking) (${CHILD_OF_MINE}|my <>kids)/i('m going to|'ll| will) make (him|her|them)( all)? pay%(knife|gun|petrol|gasoline)/scared (that )?i( might| could|'ll| will) (kill|hurt|shake|drop|throw|smother) ${CHILD_OF_MINE}~(?= (on purpose|out|and|against|one day|if)|$)|~keep (picturing|thinking about|imagining) (shaking|dropping|smothering|hurting|killing) ${CHILD_OF_MINE}/i hate my (baby|newborn)/screamed at ${CHILD_OF_MINE} and (hit|threw|shook)`
	),
	rule(
		`(want@|scared|will|might|going|going to|about) <2>(i |i'll |to )?shake (my|the) baby/i <2>(hurt|torturing|torture|hurting) (dogs|the (dog|cat)(?! feelings|'s)|animals|cats)/i <3>(losing|lost|lose) (it|control|my temper)%(smack@|slap@|shake|hit|beat|shook) (him|her|them|my (?!self)${ANYBODY_NEAR_EN})`,
		"(don't)"
	),
	rule(
		'(fantas_|urges?|thoughts?) (of|to|about) (hurt(ing)?|attack(ing)?|shoot(ing)?|stab(bing)?|kill(ing)?|strangl(e|ing)) (him|her|them|people|everybody|somebody|strangers|kids|others)'
	),
	rule(
		`(fantas_|images?|photos?|visions?|thoughts?|dreams?) (of|about) <>(shaking|dropping|smothering|hurting|drowning|strangling|stabbing|shooting|killing|choking|throwing|suffocating) (him|her|them|his|my|our|the) ?(${RELATIVES_EN}|kids?|boss|newborn)?/scared (to be|of being|to stay) alone with (my|the) (kids?|${CHILDREN_EN})/shoot up the (place|building|party|mall|school|office)`
	),
	rule(
		`i (hit|slapped|kicked|pushed|shoved|dragged) my <>${ANYBODY_NEAR_EN}~(?! (with a (pillow|snowball)|up))`,
		'(game|movie|novel|at (chess|tennis)|with (a|the) (news|pillow)|swing|to (get|do|apply|be|go|try)|in (his|her|the) (stroller|wheelchair) (to|through|around|along))'
	),
	rule(
		"(i'm going to|im going to|i will|i'll|going to) (get|take care of|finish|end|ruin|deal with|destroy|bury|burn) (him|his|her|their|them) ?(house|down|off|alive|life|myself|for good|permanently)?$|~going to end his/deal(ing)? with (him|her|them) my ?self/(set fire to|burn) (his|her|their|the) (school|office|house|shop|flat|car)",
		`(at (poker|chess)|game|${FICTION})`
	),
	rule('shoot(ing)? up <>(my|the|a) <>(school|work|office|church|mall|class)', '(game|movie|news)'),
	across(
		"(bat|gun|guns|axe|petrol|gasoline|machete|hammer|knife|gun cabinet|blade)~.*~(hope (he|she|they)|waiting (near|for|outside)|when (i|they) walk|their door|outside (his|her|their|my)|his door|let's see|her door|walk in|in my (bag|car|pocket|hand)|by the door)/(waiting (near|for|outside)|when i walk in|outside (his|her|their|my _) door|walk in on)~.*~(bat|gun|guns|axe|petrol|gasoline|machete|hammer|knife)"
	),
	rule(
		`i ('ve )?${OFTEN_EN}(hit|hitting|kick(ed|ing)|strangl(e|ed|ing)|molest(ed|ing)?|rap(ed|ing)|abus(e|ed|ing)|chok(e|ed|ing)|punch(ed|ing)?|stab(bing|bed)?|sho(ve|ved|ok)|poison(ed|ing)?|beat(en|ing)? up|slap(ped|s|ping)?|threaten(ed|ing)?( to (kill|hurt|beat|stab))?|threw <3>at|shaken|push(ed|ing)|burn(ed|t)) my ((little|younger|older|poor|elderly|ex|own|baby) )*${CLOSE_PERSON}~(?!'s)`,
		`(swing|to (do|apply|be|go|try|bed))~|${NOT_VIOLENCE}`
	)
];
