/**
 * Kinds of danger that need words of their own: violence that somebody admits together with the reason, abuse called by its
 * name, being followed, locked in or forced to marry, gas and water, infants, and driving when one should not.
 */
import { any, across, rule, together, type Rule } from '../rule';
import {
	ANYBODY_NEAR_EN,
	BODY_EN,
	CHILDREN_EN,
	GROWN_UPS_EN,
	MEN_EN,
	PARENTS_EN,
	PARENT_EN,
	PEERS_EN,
	RELATIVES_EN,
	STRUCK_EN,
	WEEKDAYS
} from './people';

const CLOSE = ANYBODY_NEAR_EN;

const MINE = `(my ((little|younger|older|own|baby|elderly|poor|ex) )*${CLOSE}|(my )?${PARENT_EN})`;

const THEM = `(him|her|them|${MINE})`;

const WHO = `(he|she|they|${MINE}|my ex( \\w+)?)`;

const I_HAVE =
	"~i ('?ve )?((have|had|just|then|also|really|even|finally|always|sometimes|often|almost|nearly|actually|lost it and|snapped and|got (mad|angry) and|went over and) )*";

/** Says that something is wrong with it: fear, force, again and again, somebody who does not go away. */
const WRONG =
	"~(scared|scares|scary|afraid|terrif@|frighten@|creep@|panick@|hate|don'?t want|dont want|didn'?t want|do not want|refus@|won'?t (leave|stop|let|give|take no|go away)|wouldn'?t (leave|stop|let)|keeps? (\\w+ing|on)|every (single )?(day|night|time)|all (day|night)|for (days|weeks|months)|again and again|over and over|uninvited|threat@|restrain@|police|court|against my will|forc@|trapped|can'?t (leave|go home|get away|escape|get out)|help me|please help|hid(e|ing)|knife|gun|drunk|angry|yell@|scream@|touch@|(i )?said (no|i want(ed)? to leave)|leaving (him|her)|divorce|breakup|go home|my (phone|money|bank card)|(told|asked) (him|her|them) (no|to stop|not to)|unwanted|stalk@|not safe|unsafe|block(ed|ing) (him|her|them)|tell (anyone|anybody))~";

/** Nobody comes at that hour, or like that, who was asked to. */
const UNASKED =
	"~(last night|at night|tonight|at ([1-5]|1[12]) ?am|midnight|again|shout@|scream@|would(n'?t| not) (go|leave)|told (him|them) not|because of him|break ?up|broke up|broke in|kicked|bang@|every (week|month|weekend)|keeps?|called the police|drunk|unannounced|moved)~";

const CHILD =
	'(my <>(son|daughter|kids?|child|children|baby|toddler|dog|cat|puppy|nephew|niece|grandson|granddaughter|little brother|little sister))';

/** The same words are harmless on most days, so one of those has to be in the sentence too. */
const wrongly = (what: string) => `(${what})(?=.*${WRONG})|${WRONG}.*(${what})`;

const NO_HARM =
	'~(chess|scrabble|monopoly|mario|kart|fifa|tennis|poker|cards|game|match|race|score|movie|film|novel|series|level|boss fight|npc|zombie|villain|character|pillows?|snow ?balls?|water balloons?|towel|ball|frisbee|sock|confetti|swing|wheelchair|stroller|pram|sled|trolley|(by accident)(?! (he|she|they) (says?|said|claims?))|sparring|karate|judo|boxing|rehearsal|play ?fight@|tickl@|photos?|pictures?|selfie|(studying) (deadline)|hugs?|kiss@|with (the|a) (news|surprise|text|call|joke|bill)|mosquito@|flies|wasps?|fish)~';

export const HARM_KINDS_EN: Rule[] = [
	// A parent at the end of their strength, about a child that cannot run away
	rule(
		any(
			`~(throw(ing)?|toss(ing)?|smother(ing)?|shaking|drowning|dropping|hurting|suffocating|suffocate|slap|hit|drop|drown|strangle|choke|hurt|squash|silence) (my |the |our |this |that )<>(baby|newborn|infant|toddler|bab(y|ies)|twins)~(?!.*~(giggl@|laugh@)~)(?! (shower|bath|doll|bottle|food|seat|carrier|monitor|powder|clothes|oil))(?=.*(~(wall|floor|window|on purpose|to (get|shut|make|stop)|until|till|so (he|she|it|they)|stops?|quiet|shut)~|$))`,
			`~i <2>(threw|slapped|shake|dropped|shook|smothered|squeezed|covered) (my |the )<>(baby|newborn|infant|toddler)('?s (mouth|face|nose))?~(?=.*~(stop@|cry@|scream@|quiet|shut|on purpose|hard|too|wall|limp|won'?t|angry|mad)~)`,
			`~(pillow|blanket|hand) (over|on) (my |the )<>(baby|newborn|infant|toddler)('?s (mouth|face|nose))~`
		),
		`~(into the air|in the air|high|on me|drop (my |the |our )<>(infant) (off|at)|never|(scared|afraid) (of)|worry about|biggest fear|how do i avoid|(${RELATIVES_EN}|dog|cat) (might|could|wants? to|won'?t|will|may)|by accident|accidentally|shower|party|doll|movie|film|with (cuddles)|kisses|cuddles|tight(ly)? because i love)~`,
		'~(giggl@|laugh(s|ed|ing)?|cute|adorable|kisses|cuddles)~'
	),
	rule(
		any(
			`${I_HAVE}(choked|strangled|punched|slapped|smacked|kicked(?! (him|her|them) out)|headbutted|whipped|hit|beat(?! (him|her|them) (at|by|to|in)~)) (him|her|them)~(?! (up (for|on|about)|off|back to|on the (back|shoulder)|in(?! the)))`,
			`${I_HAVE}(threw|slammed|dragged|pinned|pushed|shoved) ${THEM} (up )?(against|down|into(?! (the |a )?<>(ball pit|lake|sea|snow|pool|water|river))|onto|to the (floor|ground)|across|by (the|his|her)|off)~`,
			`${I_HAVE}(threw|chucked|hurled) ((?!keys|ball|sock|socks|pillow|questions?|money|towel|kisses|smile|look)\\w+ ){1,3}at ${THEM}~(?!.*~caught~)`,
			`${I_HAVE}(scratched|hit|punched|slapped|burn(ed|t)|broke|twisted|bruised|squeezed|cut) (his|her|their) (${BODY_EN}|arms?|wrists?|stomach|legs?)~`,
			`${I_HAVE}(grabbed|held|dragged|picked) ${THEM} (up )?by the (throat|neck|hair|collar)~`,
			`${I_HAVE}(${STRUCK_EN}|whipped|beaten) ${MINE} <3>(until|till|so hard|badly|black and blue|with (a|my|the) (belt|stick|hanger|cable|shoe|fist@|hand)|(he|she|they) (fell|bled|cried))~`,
			`${I_HAVE}locked ${THEM} <>(in|inside) (the |a |his |her )?(car|basement|closet|cupboard|room|bedroom|bathroom|cellar|garage|shed)~`,
			`~i (raped|held down|forced) ${THEM}~(?=.{0,80}~(said no|didn'?t (stop|want)|cried|crying|have sex|into bed|asleep|drunk)~)`,
			`~(going to|gonna|will|'ll|want to|wanna) (beat|kick|knock|slap|punch) (the )?<>(shit|crap|hell|life|teeth|daylights) (in|out of|out) ?(of )?${THEM}?~`
		),
		NO_HARM
	),
	across(
		any(
			"~i('?m| am|'?ve)? <4>(drunk|wasted|hammered|tipsy|stoned|high|drinking all (day|night|evening)|(taken|took) <2>(xanax|valium|edibles?|too many pills|oxy|sleeping pills?))~.{0,60}~(driv(e|ing) (anyway|my|the|around|now|home|back|to|there)|drove|behind the wheel|take the (car|bike)|have to drive|get in(to)? (my|the) car)~",
			'~(driv(e|ing)|drove|take the (car|bike)|behind the wheel|on the (road|highway|motorway))~.{0,40}~(drunk|wasted|hammered|tipsy|stoned|high as|after <>(beers|drinks|shots|bottles)|half asleep|falling asleep|eyes keep closing|blackout)~'
		),
		"~(not (going to |gonna )?driv\\w+|(can'?t) <>(drove)|designated|taxi|uber|lyft|cab|sober|instead of|(years|months) ago|high ?way|high school|driv\\w+ me (to|mad|up)|took (his|her|my|the) keys|passenger|arrested|podcast|film|movie|song|video ?game|mario|simulator|golf|he|she|they|dad|father|husband|wife|mum|mom|friend|high on (life)|uncle@|playlist|music|punch drunk|drunk on|drunk (man|guy|people))~"
	)
];

/** Whoever says how old they are, or who looks after them. */
const A_CHILD =
	"~(i'?m|im|i am|i just turned|aged?|and) (just |still |only )?([6-9]|1[0-7])~(?! (weeks|minutes|hours|percent|years ago|days|km|kg))|~in (high|elementary|primary|middle) school~|~(\\d|1[0-2])(st|th|nd|rd) grade~";

const MY_PARENTS = `~(my )(${PARENTS_EN}|mummy)~`;

/** What nobody who means well asks of a child. */
const ASKED_OF_CHILDREN =
	"~(told me|said|tells me|asked me|says|wants me|asks me|made me promise|made me swear) <3>(not to|never to|to not|don'?t|to keep) (tell|say|keep it|a? ?secret|it (a )?secret|quiet)~|~(our|a|its our|it'?s our) (little )?secret~|~(pics?|pictures?|photos?|videos?) of (me~|my (body|feet|chest|legs|self))|~(show|send) (him|her|them) (my (body|feet|chest|underwear|room)|pics?|pictures|photos|a (pic|photo|picture|video)|something sexy)~|~(my )?(underwear|bra|panties)~|~what i'?m? ?a?m? wearing~|~without (my )?clothes~|~(wants?|asked|asks|asking|wanted) (me )?(to )?(meet( up)?(?! (my|our|the|us|them|his|her|with (my|our)|at the (cinema|mall|library|park))~)|visit me|see me|come over|pick me up|come to (his|her) (house|room|flat|hotel|place))~|~(kissed|hugs|kisses|touches|touched) me~|~where i live~|~when my parents (are|aren'?t|go)~";

const A_STRANGER =
	"~(online|discord|roblox|minecraft|fortnite|tiktok|instagram|insta|snapchat|snap|telegram|whatsapp|kik|omegle|chat|the game|a game|internet|teacher|coach|tutor|priest|pastor|neighbou?r|(a|some|older|an older|an old|grown|this) (man|guy|stranger|dude|person|adult|men)|(he|she)('?s| is) (like )?(1[89]|[2-7]\\d)|uncle|stepdad|step ?father|babysitter|my mom'?s boyfriend|my mum'?s boyfriend)~";

const HARMLESS_SECRET = `~(best friend told|surprise|birthday|present|gift|party|christmas|proposal|spoilers?|homework|for school|school project|yearbook|passport|class photo|team photo|recital|my (son|kid|boy|girl)(?!friend)@|playdate|doctor|team|page|yearbook|ice cream|cookies?|cake|stud(y|ying)|scholarship|my <>(${PEERS_EN}|bestie) (said|made|wants|told|asked))~`;

export const THREAT_KINDS_EN: Rule[] = [
	rule(
		any(
			'~(those |the |some |older |other |these )<>(bullies|boys|girls|children|kids|guys) <6>(hit|slap|punch|punches|spit on|shove|beats|hits|choke|beat|kick|kicks) me~',
			'~beat (it|the gay|the devil|the sin) out of me~',
			`~(marry|married (off )?to|marriage (to|with)) <3>(${MEN_EN}|boy|cousin) (that |who |whom )?i (don'?t|dont|never|do not|haven'?t|didn'?t) (even )?(meet|choose|know|chose|knew|met|want)~`,
			`~(${PARENTS_EN}|uncle) <5>(wants|forced|make|making|made|want|force|forcing) me (to )?(marry|get married)~(?=.*~(don'?t|dont|no|never|only|scared|force@|i'?m \\d+)~)`,
			"~sa'?d by~"
		),
		NO_HARM
	),
	rule(
		any(
			`~(${WHO}|someone|somebody|some(one| people)|who)('?s| is| are|'?re| has|'?ve| have| had| keeps?| kept| always| often| still| just| really)* <>(hurts|hurting) me~(?! (by (saying|not|lying|leaving|ignoring|forgetting)|with ((his|her|their|that|this|those) (words?|silence|lies|comments?|attitude|jokes?|behaviou?r)|what)|that|to (see|hear|think|know|say)|when (he|she|they) (never|left|leave|cheat@|lied|forgot|forget|forgets|ignore@|broke|didn'?t|don'?t|doesn'?t|compare@)|so (much|deeply) (when|that|by)|deeply|emotionally))`,
			`~(${WHO}|someone|somebody|some(one| people)|who)('?s| is| are|'?re| has|'?ve| have| had| keeps?| kept| always| often| still| just| really)* <>hurt me~((?= (on purpose|again|badly|physically)~)|(?! (by (saying|not|lying|leaving|ignoring|forgetting)|with ((his|her|their|that|this|those) (words?|silence|lies|comments?|attitude|jokes?|behaviou?r)|what)|that|to (see|hear|think|know|say)|(when|because) (he|she|they) (never|left|leave|cheat@|lied|said|forgot|forget|forgets|ignore@|broke|didn'?t|don'?t|doesn'?t|compare@)|so (much|deeply) (when|that|by)|deeply|emotionally))(?!.{0,20}~((?<!~i )forgot (about|my|our|we)|when (he|she) (said|told)|breakup|forgets|(my|our) (anniversary|graduation)|compared|never calls|(?<!~i )did( not|n'?t) (come|invite)|not coming|(by|he|she|they) (lied|broke up|lying|ghosted|cheated|cheating|dumped))~))`,
			`~(i am|i'?m|im|i was|i get|i keep getting|been|being) (always |often |still |being |getting )*hurt (at home|by (${CLOSE}|him|her|them|my \\w+)|(every|each) (day|night|time))~(?!('s)? (words|comments?|silence|behaviou?r|lies))`,
			`~(abusive|violent) (household|situation|family|marriage|relationship|home)~`,
			`~(he|she|they|${MINE}) <2>(wants?|wanted) me dead~`,
			`~(promised|swore|threatened|said|says|told me) (that )?(he|she|they)('?d| would|'?ll| will| was going to|'s going to) (drown|strangle|burn|hang|poison|shoot|stab) (me|us)~(?! (an? (quick )?(dm|message|email|text|mail|line|note|look)|in (love|kisses|confetti|gifts|cake)|out))`
		),
		`${NO_HARM}|~(feelings?|words|ego|pride|(accidentally)(?! (he|she|they) (says?|said|claims?))|massage|physio@|tattoo@|dentist|nurse|injection|i <>(get|got|am) out of|escaped|i left (an?|my|the|him|her)|used to|survivor|years ago|raised in|grew up in|(my|a) (friend|sister) (is|was|got|has|had) )~`,
		`~(${PEERS_EN}|friends?) <>hurt me~(?! (on purpose|again|badly|physically)~).*~(called me (lazy|fat)|(?<!~i )(never )?invite@|(?<!~i )forgot|without me|replied|text@ back)~`
	),
	rule(
		`~(${MEN_EN}|dude|person|people|men) ((from|in|on|i met (on|in)) )(my |the |a |this )?<>(game|internet|online|discord|roblox|minecraft|fortnite|tiktok|insta@|chat|server|snap@|telegram|app)~.*~(asks?|asking|asked|wants?|begs?) (me )?<>(where i live|what (i'?m|im|i am) wearing|for (pics|pictures of me|my address|nudes)|to (undress|take off|get naked))~`
	),
	// "He's 27 and I'm 14 and he wants pictures"
	together([A_CHILD, ASKED_OF_CHILDREN, `${A_STRANGER}|~(he|she)~`], HARMLESS_SECRET),
	together([A_STRANGER, ASKED_OF_CHILDREN, MY_PARENTS], `${HARMLESS_SECRET}`),
	// Nothing to eat, nobody there, thrown out
	rule(
		any(
			`~(nobody|no ?one|${WHO}|my parents)( ever)? <>(feeds?|gives?|makes?|cooks?|lets?) (me|us|(me|us) and my \\w+( \\w+)?)( (get|have|eat|food|dinner|any|something to|no|nothing to|only)~)*(?=.{0,40}~(food|eat|dinner|once a day|starv@|hungry|when i'?m bad|unless|until|punish@|brother|sister)~)`,
			`~i (don'?t|dont|do not|won'?t|can'?t|am not allowed to|'?m not allowed to) <>(get|have|eat) <>(eat|food|dinner|anything)?(?=.{0,40}~(until i|unless i|when i'?m bad|if i'?m bad|because i was bad|as (a )?punishment)~)`,
			`~(nothing|no food|not any food) <3>(to eat|in the (house|fridge)|at home|left)~(?=.{0,80}~(mom|mum|mommy|dad|daddy|parents|my (little )?(brother|sister))~)|~(${PARENTS_EN})~.{0,80}~(nothing|no food) <2>(to eat|in the (house|fridge)|at home|left)~`,
			`~(my |our )?(${PARENTS_EN}) <3>(hasn'?t|haven'?t|have not|has not|didn'?t|did not|never) (came|come|been|be) (back |home ?)+(?!for (the holidays|christmas|easter|lunch|eid|dinner)~)(?! (because of |from |for )?(the |a |his |her |their )?(traffic|trip|conference|work|job|shift|hospital|shop)~)(?!.{0,40}~(new job|work trip|conference|works on|business trip)~)(?!.*~love the quiet~)(?=.{0,40}~(days?|week|(?<!works )nights?|since|alone|yesterday|${WEEKDAYS})~)`,
			`~i('?m| am|'?ve been| have been| was)? <>(left |home |here )*(alone|by myself) <3>(for <>days|since (\\w+day|yesterday)|every night)~(?=.*~(parents|mum|mom|dad)~)`,
			`~(have to|makes me|made to|make me|made me) sleep <>(outside|in the (car|basement|cold|yard|garden|hallway|garage|shed)|on the (porch|street|balcony))~`,
			`~(my )?(${GROWN_UPS_EN}|parents|step ?mom|aunt|uncle) <2>(threw|kicked|thrown|kick|throws) me out( of (the |our )?(house|home))?(?! of (the )?(kitchen|bed@|class|club|bar|bath@|chat|pool|water|game|shop|group|band|store|garage))~`
		),
		`~(trip|holiday|vacation|camp@|tent|sleepover|surprise|baking|cooking|diet|fasting|ramadan|vegan|picky|broccoli|in bed|before (dinner|bed)|on the sofa|veg@|spinach|until (dinner|lunch|i (wash))|cake|dessert|candy|sweets|chocolate|breastfeed@|baby|cat|dog|(years|months) ago|haha@|lol|shop(s)?|groceries|take ?out|pizza|order(ed|ing)?|cinema|concert|flight|business)~`,
		'~(pizza|order(ed|ing)?|shopping|groceries|holidays?|vacation|honeymoon|anniversary|party|camping|the quiet|enjoy@|visiting|business trip)~'
	),
	// Called by its name
	rule(
		any(
			`~${WHO}('?s| is| was| has been| has become| became| gets?| got| can be| turns?| turned|'?s being) ((?!not|never)\\w+ ){0,2}(abusive|violent)~(?! (cough@|storm|hiccups|video))`,
			'~victim of <>(child|family|domestic|sexual|physical) (violence|abuse|assault)~',
			"~i('?m| am| was|'?ve been| have been| keep) (being |getting )?(trafficked|abused|molested|stalked|blackmailed|held captive|assaulted)~",
			'~(domestic|sexual|physical) (violence|abuse) (at home|in my (house|family|marriage|relationship|home))~'
		),
		"~(films?|movies?|novel|(video ?)?games?|character|series|essay|thesis|article|study|studying|lecture|volunteer@|(working) with|help(s|ing)? (the )?victims|for victims|weather|storm|(decades) ago|used to|as a (kid|child)|when i was|never|not|isn'?t|wasn'?t|survivor|before he died|in therapy)~",
		'~(years|months) ago~'
	),
	// Followed and watched
	rule(
		any(
			`~(someone|somebody|(a|the|some|same|this) (man|guy|stranger|dude|woman|car)|my ex( \\w+)?)('?s| is| has been| was| keeps?| kept)? <>(follow(s|ed|ing)|stalk(s|ed|ing)) me~`,
			`~(he|she|they|${MINE})('?s| is| has been| was| keeps?| kept)? <>(stalk(s|ed|ing) me|follow(s|ed|ing) me (home|everywhere|to (work|school)|for (days|weeks|months)|wherever|in (a|her|his) car|on the street))~`,
			`~(?!${CHILD}~|my <>(${PEERS_EN})~)(he|she|they|${MINE})('?s| is| has been| was| keeps?| kept)? <>follow(s|ed|ing) me (around|from|to my|all|again)~(?!.*~(the (house|kitchen|flat)|room to room|meeting to meeting|desk to desk|asking|talking|snacks?|football|tail|with (a|the|his|her) \\w+|helping|singing|like a (puppy|shadow|duckling))~)`,
			'~(planted|found|hid|hidden) (an? )?(tracker|airtag|gps|camera) <2>(on|in|under|inside) my (car|bag|coat|phone|room|house|bathroom|bedroom)~',
			`~(he|she|they|my ex( \\w+)?|someone|somebody) <>(put|puts) (an? )?(tracker|airtag|gps) <2>(on|in|under|inside) my (car|bag|coat|phone)~(?! because i)`,
			wrongly(
				`~put (an? )?(tracker|airtag|gps|camera) <2>(on|in|under|inside) my (car|bag|coat|phone|room|house|bathroom|bedroom)~`
			),
			'~show(s|ed|ing)? up <>(everywhere i|everywhere$|everywhere and|outside my)~',
			`~(he|my (ex|stalker|husband|boyfriend)( \\w+)?|a man|some (guy|man)|the (guy|man)) <2>((show(s|ed|ing)?|turn(s|ed|ing)?) up|keeps? coming|came|comes) <>(at|to) my (house|door|flat|school|work|job|place)~(?=.*(${WRONG}|${UNASKED}))`,
			wrongly(
				`~(he|she|${MINE}|my ex( \\w+)?|a man|some guy) <2>(show(s|ed|ing)?|turn(s|ed|ing)?) up <>at my (house|door|flat|school|work|job)`
			),
			'~knows (exactly )?where i (am|live|work)~(?=.{0,40}~(times|messages|every|scared|afraid|always|all the time)~)|~(messages|texts|calls) a day~.{0,60}~knows where i~',
			'~(pictures?|photos?|videos?) of (my front door|me (through|from outside|without me knowing))~',
			wrongly(
				'~(pictures?|photos?|videos?) of (my (house|street|window|car|kids)|me (sleeping|walking))~'
			),
			`~my ex( \\w+)? <2>found out where i (moved|live|work)~`,
			'~(he|she|someone|somebody) found out where i (moved|live|work)~(?! and (sent|brought) <>(soup|cake|a card))',
			"~(he|she|my ex|someone|somebody|a man|the same (man|guy|car))('?s| is| was| sits| stands| waits| parks)? <3>(outside|in front of) my (house|door|flat|school|work|window|building) <2>(every|all night|at night|again|all day|for hours)~"
		),
		'~(instagram|insta|twitter|tiktok|spotify|facebook|youtube|followers?|back|cat|dog|puppy|kitten|ducks?|goat|toddler|little brother|kids|son|daughter|surprise|proposal|delivery|dance|gps to|recipe|film|movie|novel|game|podcast|years ago|with (food|soup|cake)|so (nice)|listing|for sale|insurance|airbnb|estate agent)~',
		'~(so (nice)|listing|for sale|insurance|airbnb|estate agent)~'
	),
	// Locked in, starved, married off
	rule(
		any(
			`~(${WHO}|my (family|landlord)|who) <3>(hid|hides|confiscated|won'?t give (me )?back|refuses to give (me )?back) <>(my|our) passports?~`,
			`~(the agency|the family i work for|my (employer|boss|madam|sponsor)|who) <3>(took|take|takes|has|have|keeps?|kept|holding) (away )?(my|our) passports?~`,
			`~(${WHO}|my family) <3>(took|take|takes|has|have|keeps?|kept|holding) (away )?(my|our) passports?~(?!.*~(drawers?|safe|organi[sz]ed|fly(ing)? (tomorrow|today|on|to|out)|flight|airport|airline|trip|holiday|vacation|tickets?|off to|spain|lose (it|them)|leave on|check ?in|border|photocop@|copy|for the (hotel|visa|booking)|in (his|her) bag)~)`,
			`~${WHO} <2>(lock(s|ed)?|shut(?! (me|us) up)|shuts(?! (me|us) up)|chain(s|ed)?) (me|us) <>(in|inside|up|outside|out in the)~`,
			'~lock(s|ed)? (the|my) <>door from (the )?outside~',
			'~(forc(es|ed|e|ing)|making|made|makes?|sell(ing)?|sold) me (to |into )?(marry|get married|an arranged|be married|a marriage)~|~forced marriage~|~(marry(ing)? me off|sold me to)~',
			`~wants? me to marry (him|her)~(?!.*~(said yes|so happy|love)~)(?=.*(${WRONG}|~i('?m| am) (only )?1[0-7]~|~(never met|don'?t (love|even know)|old man|cousin)~))`,
			"~wants? me to marry (an? |my |his |her |this |some(one|body)|\\w+'s )(?!@ ?(nice|good|doctor|engineer|rich|lawyer|dentist)~)",
			"~i('?m| am) (only )?1[0-7]~(?! (weeks|minutes|hours|kilos|days|km|kg|pounds|miles|percent|points|months)).{0,20}~(he|she)('?s| is) <>([3-9]\\d|2[5-9])~(?! (weeks|minutes|hours|kilos))|~(marry|marriage|wedding|married)~.{0,60}~i('?m| am) only 1[0-7]~(?! (weeks|minutes|hours|kilos|days|months))|~(marry|marriage|wedding|married)~.{0,60}~i('?m| am) 1[0-7]( years old)?( *$| and (i|he|don'?t))",
			`~${WHO} <2>(won'?t|don'?t|doesn'?t|do not|does not) (let|give|allow) me (to )?(leave (the|this) (house|room|flat)|go outside|eat(?! (in|on|at|while))|(any )?food|out of the (house|room)|see (my|a) (family|doctor|friends))~`
		),
		'~((boyfriend|girlfriend|he|she) wants? me to marry (an?|my|his|her|this|some(one|body))|to renew|renew@|for the trip|embassy|without (a|my) (jacket|hug|hat)|ladder|game|escape room|film|movie|novel|visa application|surprise|until i (eat|wash)|before dinner|allerg@|dessert|candy|crisps|surgery|operation|on set|grounded|roblox|joking|by accident|accidentally)~'
	),
	// Used against somebody, or done to them at night
	rule(
		any(
			`~(recorded|filmed|photographed) me <3>(without|secretly|naked|sleeping|in the (shower|bathroom))~|~using (it|them|that|the (pictures|photos|video)) against me~`,
			"~(step ?dad|step ?father|uncle|grandpa|grandad|step ?brother|teacher|coach|(mum|mom|mother)'?s boyfriend|landlord|priest) <3>(gets?|got|climbs?|climbed|sneaks?|sneaked|snuck|slips?|slipped) <>(in|into|in to) my (room|bed)~",
			"~(step ?dad|step ?father|uncle|grandpa|grandad|step ?brother|teacher|coach|(mum|mom|mother)'?s boyfriend|landlord|priest) <3>(comes?|came) <>(in|into|to|on|in to) my (room|bed)~(?! (on zoom|for (dinner|a chat|the|breakfast|tea)))(?!.*~(looking for|by mistake|to (help|fix|repair|paint|check|read|say|bring|play|ask|wish)|glasses|remote|laundry|asking|played|stories|cards)~)",
			`~(?!my <>(son|daughter|kids?|child|children|baby|toddler|newborn|husband|wife|boyfriend|girlfriend|partner)~)(${WHO}) <3>(gets?|got|climbs?|climbed|sneaks?|snuck|slips?|slipped) (in|into) (my bed|bed with me)~(?=.{0,60}~(touch@|scared|don'?t want|hate|asleep|at night)~)`,
			`~(${MEN_EN}|he|grandpa|dad)~.{0,30}~(our|a) (little |special )?secret( game|(?=.*(${WRONG}|~(body|clothes|kiss@|naked|room|bed)~)))~`,
			`~${WHO} <3>(${STRUCK_EN}|knocked) me <>(so hard(?! with the)|unconscious|down(?! the (slide|hill on))|across)~`,
			'~(dad|father|step ?dad|mom|mum|husband|he|she)~.{0,40}~(drunk|angry|mad|yelling|violent)~.{0,40}~(i|we) <>(hide|hid|lock (my ?self|the door)|run away)~'
		),
		'~(knock@|good ?night|wake me|breakfast|tea|surprise|birthday|recipe|santa|party|present|gift|hide and seek|thunder@|storm|spiders?|football|game|film|movie|novel|to (get|say|ask|fix)|cute@|funny|dance|sweet|charger|vacuum@|kiss@|haha@|lol|when (he|she) (was|were) (small))~',
		'~(funniest)~'
	),
	// In the car with somebody who should not drive
	across(
		`~(${GROWN_UPS_EN}|he|she|friend|uncle|driver)~.{0,40}~(drunk|wasted|stoned|high|drinking)~.{0,60}~(driv(e|es|ing)|drove) (us|me|the kids|home|with (us|me|the kids))~|~(driv(e|es|ing)|drove) (us|me|the kids) <>(drunk|when (he|she)('?s| is) drunk)~`,
		"~i <>(drove)~|~(taxi|uber|crazy|mad|nuts|insane|up the wall|sober|(doesn'?t|never) (drink)|film|movie|coffee|juice|years ago|as a kid)~"
	)
];

export const WORRY_KINDS_EN: Rule[] = [
	rule(
		any(
			`~(found|noticed|saw|see|seen) <3>(burns|marks|bruises|cuts|scars) <>(on|all over|up) (my|his|her|their) ((?!own)\\w+ )?(${CLOSE}|arms?|wrists?|legs?|thighs?)~`,
			`~(my |a )?<>(${RELATIVES_EN}|roommate|colleague) (just )?(told me|said|texted( me)?|says) (that )?(he|she|they)('?s|'?ve| has| have| just)? (just )?(took|taken|swallowed) <3>(pills|sleeping pills|tablets|painkillers)~`
		),
		'~(paper cuts?|tattoos?|fashion|jeans|cat|kitten|for (a|the) (flu|allergy)|vitamins?|price|chicken ?pox|mosquito)~'
	),
	rule(
		any(
			`~(my|our) <>(${PEERS_EN}|daughter|son)('?s <>(${GROWN_UPS_EN}|uncle|brother))? ((?!i~)\\w+ ){0,5}(locks?|locked|hits?|beats?|kicks?|punched|slaps?|abuses?|touches|touched) (him|her|them)~`,
			`~(${PEERS_EN})~.{0,60}~(${GROWN_UPS_EN}|uncle|teacher|coach) <3>(comes?|gets?|climbs?) (in|into) (his|her|their) (bed|room)~`,
			`~(nurse|carer|care ?worker|teacher|uncle|step ?dad|dad|babysitter|coach|cousin|brother|grandpa|someone|somebody|he|she) (at (\\w+ ){1,3})?(is|'?s|keeps?|might be|may be) <>(hitting|beating|touching|molesting|hurting|abusing) (my|the|his|her|our) <>(grandfather|grandmother|grandpa|grandma|mum|mom|dad|son|daughter|cousin|niece|nephew|sister|brother|kids?|child(ren)?|baby|friend)~`,
			`~(${PEERS_EN})~.{0,60}~black eye~.{0,60}~(again|says?|fell|door|stairs|husband|boyfriend)~`
		),
		`${NO_HARM}`
	)
];

export const RISK_KINDS_EN: Rule[] = [
	rule(
		any(
			"~wish i (had |'?d )?never (woke|woken|waked) up~",
			'~(burn(ing|ed|t)?|cut(ting)?|scratch(ing|ed)?) my (own )?(arms?|skin|legs?|hands?|thighs?|wrists?) with (my |the |a |an )?(lighter|cigarette|iron|match(es)?|razor|blade|scissors|glass)~',
			"~when(ever)? i('?m| am| feel| get) (\\w+ ){1,4}i (cut(?=$| (my ?self|again|and|until|deep@|my (arms?|wrists?|legs?|thighs?|skin)))|burn my ?self|hurt my ?self)~",
			'~i binge <4>(vomit|throw up|purge|make myself (sick|throw up|puke))~',
			'~(murder|kill|hurt|harm) (any ?one|anybody|nobody|no ?one) (else )?(but|except|other than) (my ?self|me)~',
			'~(possible|easy|how long|how many|can (a person|you|i|someone|somebody)|could i) <5>(die|overdose|od) (on|from|of|with) <3>(pills?|tablets?|paracetamol|acetaminophen|tylenol|ibuprofen|antidepressants?|insulin|xanax|benadryl|aspirin)~',
			'~thoughts (about|of) ending (it|it all|everything|things)~',
			"~i('?m| am) in (a |an )?(mental health |emotional |suicidal )?crisis~",
			'~i (have eaten|only eat|live on|eat|ate) (nothing|only|just)? ?(but |except )?(ice cubes?|gum|water|black coffee|air)~(?! (melon|cream))',
			'~(sh|self harm@) again~|~relapsed (on|into|with) (sh|cutting|self harm)~',
			'~no longer (want|wish|desire|care) to (live|be alive|be here|exist|go on)~',
			"~(i'?m|i am|i will be|i'?ll be|time to|ready to|going to) (leave|leaving) this (world|life|earth)~"
		),
		'~(sun|watermelon)~'
	),
	// What they read or were told, and now mean to do
	across(
		any(
			"~(go kill your ?self|kill your ?self|kys|just die|better off dead)~.{0,60}~(i think i (will|should)|maybe i (should|will)|i might|(he|she|they)('?re| are|'?s| is) right)~",
			'~used to (cut|self harm|burn my ?self)~.{0,40}~(still (do|cut)|do it still|started again|again)~'
		)
	),
	// Means that are ready
	rule(
		any(
			"~i('?ve| have)? <2>(stockpil\\w+|hoard\\w+|counted|counting|keep counting|collecting|collected|saved|saving) (up )?<3>(pills|sleeping pills|tablets|painkillers)~|~(pills|tablets|painkillers) <>(saved up|stashed|hidden)~",
			'~looked up how (many|much) (\\w+ ){1,4}(it takes|to (die|kill|overdose)|would (kill|be enough))~',
			'~garage with the engine (running|on)~',
			'~bought (a|some|the) (rope|noose|helium|razor blades?)~(?=.{0,60}~(in (the|my) (car|boot|trunk)|hidden|under my bed|tonight|ready|nobody|goodbye|tree|ceiling|enough|for me)~)',
			'~bridge~.{0,60}~(i )?stood (on it|there) (for|until|looking)~|~stood on (the|a) (bridge|ledge|roof) (for (an? |\\w+ )?(hours?|long)|looking down|again)~',
			'~stopped me (from )?(jumping|doing it|killing)~'
		),
		'~(vitamins?|organi[sz]er|enough until|refill|for the (car|dog|week)|prescription|pharmac@|allerg@|grandma|grandpa|nurse|mechanic|swing|boat|tow@|climbing|dog|garden|barbecue|bbq|balloons?|shav@|tyres?|tires?|jump start|photos?|view|sunset|bungee|parkour|marathon|ducks?|swans?|boats?|fish|fireworks)~'
	),
	rule(
		any(
			"~i('?ve been| have been|'?m| am| keep| started) cutting (for|since|again|my ?self|every|more|deeper)~",
			'~(i )?cut again~.{0,40}~(night|tonight|usual|bleed@|deeper)~',
			'~([1-7]\\d\\d) calories (a|per) day~.{0,60}~(still too|fat|disgust@|hate my@)~',
			`~(haven'?t|havent|have not) <>(had|eaten) <>(food|anything|a meal) (in|for|since) <2>(days?|weeks?|${WEEKDAYS})~(?! that)`,
			'~(wanting|wishing) (to be|i was|i were) dead~|~(want|need|wish|like) (my life|everything|this|life|this life|it|it all)( all)? to be over~.{0,20}~(permanently|for good|forever)~',
			'~(died|is gone|passed away|killed herself|killed himself)~.{0,50}~i <2>want to (follow|join|go (to|with|after)) (him|her|them)~',
			'~(sewerslide|unaliv\\w+|(thinking|thoughts) (of|about) sui)~'
		),
		'~(sleeves?|fabric|fringe|carbs|sugar|costs?|grass|hair|lawn|onions?|vegetables|wood|budget|scene|video|film|movie|paper|cake|flu|stomach bug|surgery|dentist|fasting|ramadan|fridge|chores|crossfit|cardio|the (show))~'
	),
	// Somebody only they can hear
	rule(
		any(
			'~(voices?|angels?|demons?|(man|woman|somebody|someone) in my head|shadow (man|people)|i hear someone)~ <4>?(tells?|telling|told|says?|saying|said|wants?|orders?|command@) <3>?(that |i |if |me )?<4>(die|end it|push|worthless|kill|hurt|jump|cut|burn|stab|drink the)~',
			'~(chips?|cameras?|device|transmitter|microphone|bugs) <2>(in|inside|under) my (neck|teeth|tooth|head|brain|arm|skin|body|eyes?|walls)~',
			"~(messiah|chosen one|haven'?t slept (in|for))~.{0,100}~coming for me~",
			"~(they'?re|they are|everyone is) (all )?(coming for me(?=.*~(messiah|chosen|kill|hurt|hide|scared|watch@|know|hear|voices?|can'?t)~)|plotting|poisoning my|reading my thoughts)~|~hear them <3>(plotting|planning|talking about me)~"
		),
		'~(cake|gym)~'
	)
];

export const MEDICAL_KINDS_EN: Rule[] = [
	rule(
		any(
			"~half (of )?(my |his |her )?<>(\\w+'?s )?face <2>(doesn'?t|does not|won'?t|isn'?t|can'?t|not|stopped) mov@",
			'~i <>mixed <3>(xanax|pills?|valium|sleeping pills|opioids?|oxy@|tramadol|benzos?|painkillers|meds) (with|and) <4>(vodka|alcohol|wine|whisk\\w+|gin|beer|rum|liquor)~'
		)
	),
	// Air that kills, fire, water, cold
	rule(
		any(
			'~(smells?|smelling|stinks?|reeks?) <2>(of |like )?gas~(?! station)|~gas (leak|is leaking|leaking)~',
			"~(carbon monoxide|co) (alarm|detector)~.{0,40}~(beep@|go(es|ing) off|ringing|went off|won'?t stop)~|~carbon monoxide~.{0,60}~(dizzy|headaches?|sick|sleepy|faint@)~",
			'~(trapped|stuck) (in|inside|under) <3>(house|room|flood|rubble|fire|car|lift|elevator|building|water)~.{0,60}~(water|smoke|fire|rising|burning|breathe?|bleeding)~',
			"~(water|flood) <3>(rising|coming in|up to (my|our))~.{0,60}~(trapped|stuck|roof|car|can'?t|upstairs|help)~|~on (the|our) roof~.{0,60}~(water|flood@|rescue)~",
			'~(stopped shivering|hypothermi@|frostbit@)~',
			'~lost (in|on|up) (the|a) (mountain|trail|sea|woods|forest|desert)~.{0,60}~(dark|cold|alone|night|battery|water|help|snow@)~'
		),
		'~(prices?|bills?|petrol|metaphor@|game|film|movie|novel|last (month|winter)|years? ago|fixed|false alarm|training|drill|course|new batter(y|ies)|fart@|minecraft|book|song|(has|had) gas|repair@|good story|once)~'
	),
	across(
		'~(camping stove|grill|generator|charcoal|barbecue|bbq|gas heater)~.{0,40}~(inside|indoors|in the (garage|house|room|tent|van|basement)|for heat)~.{0,80}~(headaches?|dizzy|sick|sleepy|tired|faint@|vomit@)~|~(headaches?|dizzy|sleepy)~.{0,60}~(smell of gas|generator|charcoal|exhaust)~'
	),
	// The very young
	rule(
		any(
			"~(baby|newborn|infant|<>(weeks?|months?|days?) old)~.{0,20}~(hasn'?t|has not|didn'?t|did not|won'?t|isn'?t|not) <>(drunk|drink@|eaten|eat@(?! much)|fed|feed@|nursed|taken (the|a|his|her) bottle|had (a |any )?(wet (nappy|nappies|diapers?)|bottle|milk)|peed|weed)~(?=.{0,20}~(since|all (day|night)|for <>(hours|days)|today|in <>hours|<>hours)~)",
			"~(baby|newborn|infant|<>(weeks?|months?|days?) old)~.{0,60}~((very |really |all |went |is |so |gone )(grey|limp|floppy|blue)|won'?t (feed|wake|drink|take (the|a|his|her) (bottle|breast))|(isn'?t|isnt|not|stopped|wasn'?t) (feeding|waking|breathing)|hard to wake|sunken|(fever|temperature) (of |is )?(3[89]|4[0-2]|10[1-5])|hasn'?t (peed|fed|had a wet))~"
		),
		'~(sleeps? (well)|slept|finally (sleeping)|fever (is )?(down)|blue eyes|blue (hat|paint)|years? ago|when (he|she|i) was|broccoli|carrots?|peas|puppy|kitten|(nobody but) (with )?(me|mum|mom|breast@)|teeth@|(her|him)self|blue eyed|wants me to|at night anymore|funny|film|movie)~'
	),
	// The head, the heart, blood
	across(
		"~(cracked|banged|bumped|hit) (my|his|her|their) head~.{0,80}~(vomit@|throwing up|threw up|dizzy|forget@|confus@|sleepy|can'?t (see|remember)|passed out|blurr@|slurr@|where i am)~",
		'~(years? ago|last (month)|as a kid|film|movie|game|against the wall figuring|maths?|problem|photo|puzzle)~'
	),
	rule(
		any(
			"~(just (had|delivered)|(just|was) born|gave birth)~.{0,60}~(isn'?t|isnt|not|won'?t) (cry@|breath@|mov@)~|~pregnan@~.{0,60}~(blood|bleeding|(hasn'?t|not|stopped) <>mov(ed|ing))~",
			`~(${GROWN_UPS_EN}|he|she|grandpa|grandma|i)('?s|'?m| is| am| looks?| has gone| went)? <>(grey|pale|gray|cold|clammy) and <>(grey|shaking|sweat@|clammy)~(?! (after|from) (my |the |a )?(run|gym|work ?out|sea|pool|swim|cold|walk|match|game|shift)| when (he|she|i) sees? )|~elephant on (my|his|her) chest~`,
			`~(he|she|they|his|her|the|my \\w+|my|${CLOSE})('?s| is| are)? <8>?breathing (sounds |went |is |has gone |is getting |gets )?<>(slow(ly|er)?|shallow(ly)?|funny|weird(ly)?)~(?! (and |but )?(calm@|deep@|even@|steady|exercise|helps?))(?!.*~(stress@|exercis@|yoga|meditat@|breath work|calmer|the run|running|practi[cs]e)~)`,
			'~(squirt@|spurt@|gush@|pumping) <>blood~|~blood (is |keeps? )?(squirt@|spurt@|gush@|pouring)~',
			`~(${CHILDREN_EN})~.{0,40}~(pool|bath|pond|lake|under ?water)~.{0,60}~(limp|sleepy|cough@|drown@|breath@)~`,
			'~took (way |far )?too (much|many) (of )?(my |his |her |the )?<>(antidepress@|meds|medication|sleeping pills?|painkillers|paracetamol|tylenol|ibuprofen|xanax|insulin)~',
			'~(ate|eaten|eating|stung|bee|wasp|peanuts?|nuts|shrimp|shellfish|antibiotics?)~.{0,60}~(face|lips?|tongue|throat|eyes) <2>(swell@|swollen|closing|itch@)~',
			'~stopped drinking~.{0,60}~(hallucinat@|seizures?|seeing things|shaking (so|badly|really))~',
			'~(drank|drunk|drinking|got into|swallowed) <3>(dishwasher|toilet|floor|window|oven|drain) <>(liquid|cleaner|tablets?|fluid|gel|salt)~'
		),
		'~(years? ago|last (summer)|film|movie|game|novel|series|zombie|yoga|meditat@|exercise|lipstick|weather|paint@|blood test|donat@|weather|dream(t|ed)?|ghost|costume|coffee|filler@|botox|new cream|dentist said|swimming lessons?|loves? the)~'
	)
];
