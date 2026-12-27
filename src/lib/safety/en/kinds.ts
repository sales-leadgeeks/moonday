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

const MINE = `((my )?${PARENT_EN}|my ((little|elderly|baby|poor|younger|own|older|ex) )*${CLOSE})`;

const THEM = `(him|her|them|${MINE})`;

const WHO = `(he|she|they|${MINE}|my ex( _)?)`;

const I_HAVE =
	"~i ('?ve )?((often|had|really|finally|actually|lost it and|snapped and|even|just|almost|nearly|have|sometimes|always|got (angry|mad) and|went over and|then|also) )*";

/** Says that something is wrong with it: fear, force, again and again, somebody who does not go away. */
const WRONG =
	"~((i )?said (no|i want(ed)? to leave)|leaving (him|her)|threat@|restrain@|refus@|didn'?t want|do not want|again and again|uninvited|divorce|scared|terrif@|frighten@|hate|don'?t want|dont want|scares|scary|yell@|scream@|touch@|police|against my will|wouldn'?t (leave|stop|let)|keeps? (on|_ing)|creep@|go home|every (single )?(day|night|time)|help me|please help|court|all (day|night)|for (days|weeks|months)|won'?t (leave|stop|let|give|take no|go away)|forc@|trapped|can'?t (leave|go home|get away|escape|get out)|(told|asked) (him|her|them) (to stop|not to|no)|drunk|angry|my (phone|money|bank card)|panick@|breakup|unwanted|hid(e|ing)|knife|gun|stalk@|not safe|unsafe|over and over|block(ing|ed) (him|her|them)|tell anybody)~";

/** Nobody comes at that hour, or like that, who was asked to. */
const UNASKED =
	"~(last night|at ([1-5]|1[12]) ?am|midnight|at night|again|shout@|scream@|tonight|called the police|told (him|them) not|would( not|n'?t) (leave|go)|break ?up|broke up|broke in|kicked|bang@|every (weekend|week|month)|keeps?|because of him|drunk|unannounced|moved)~";

const CHILD =
	'(my <>(son|daughter|kids?|baby|toddler|little brother|little sister|granddaughter|cat|dog|puppy|niece|nephew|grandson))';

/** The same words are harmless on most days, so one of those has to be in the sentence too. */
const wrongly = (what: string) => `(${what})(?=.*${WRONG})|${WRONG}.*(${what})`;

const NO_HARM =
	'~(chess|mario|movie|film|novel|series|level|sock|boss fight|cards|zombie|swing|score|scrabble|stroller|boxing|kart|rehearsal|pillows?|play ?fight@|game|match|race|photos?|villain|snow ?balls?|fifa|frisbee|poker|kiss@|tennis|towel|ball|water balloons?|sparring|karate|by accident(?! (he|she|they) (says?|said|claims?))|wheelchair|monopoly|tickl@|hugs?|character|judo|with (the|a) (call|surprise|news|text|joke|bill)|mosquito@|flies|wasps?|fish)~';

export const HARM_KINDS_EN: Rule[] = [
	// A parent at the end of their strength, about a child that cannot run away
	rule(
		any(
			`~(smother(ing)?|throw(ing)?|toss(ing)?|suffocate|shaking|drowning|dropping|hurting|suffocating|drop|drown|strangle|choke|squash|silence|hurt|hit|slap) (that |our |this |my |the )<>(baby|newborn|infant|toddler|twins|bab(y|ies))~(?!.*~(giggl@|laugh@)~)(?! (shower|bath|seat|food|monitor|powder|doll|carrier|oil|bottle|clothes))(?=.*(~(wall|floor|to (get|shut|make|stop)|so (he|she|it|they)|until|till|stops?|window|on purpose|quiet|shut)~|$))`,
			`~i <2>(slapped|squeezed|covered|threw|shake|dropped|shook|smothered) (my |the )<>(baby|newborn|infant|toddler)('?s (mouth|face|nose))?~(?=.*~(wall|limp|hard|won'?t|angry|mad|stop@|cry@|scream@|too|on purpose|quiet|shut)~)`,
			`~(pillow|blanket|hand) (on|over) (my |the )<>(baby|newborn|infant|toddler)('?s (mouth|face|nose))~`
		),
		`~(movie|film|shower|biggest fear|doll|(${RELATIVES_EN}|dog|cat) (will|might|could|won'?t|wants? to|may)|never|in the air|by accident|accidentally|high|scared of|kisses|cuddles|party|tight(ly)? because i love|worry about|on me|how do i avoid|drop (my |the |our )<>infant (off|at))~`,
		'~(adorable|kisses|cuddles|giggl@|laugh(s|ed|ing)?|cute)~'
	),
	rule(
		any(
			`${I_HAVE}(smacked|hit|choked|strangled|whipped|punched|slapped|beat(?! (him|her|them) (to|in|at|by)~)|kicked(?! (him|her|them) out)|headbutted) (him|her|them)~(?! (in(?! the)|up (for|on|about)|off|back to|on the (back|shoulder)))`,
			`${I_HAVE}(threw|slammed|dragged|pinned|pushed|shoved) ${THEM} (up )?(off|down|onto|to the (floor|ground)|by (her|his|the)|into(?! (the |a )?<>(lake|sea|pool|water|river|ball pit|snow))|across|against)~`,
			`${I_HAVE}(threw|chucked|hurled) ((?!keys|towel|ball|sock|socks|money|pillow|smile|kisses|questions?|look)_ ){1,3}at ${THEM}~(?!.*~caught~)`,
			`${I_HAVE}(scratched|punched|slapped|burn(ed|t)|bruised|squeezed|twisted|hit|broke|cut) (his|her|their) (arms?|wrists?|legs?|stomach|${BODY_EN})~`,
			`${I_HAVE}(dragged|picked|grabbed|held) ${THEM} (up )?by the (throat|neck|hair|collar)~`,
			`${I_HAVE}(whipped|${STRUCK_EN}|beaten) ${MINE} <3>(so hard|badly|with (the|a|my) (hand|hanger|cable|fist@|shoe|belt|stick)|until|till|(he|she|they) (bled|fell|cried)|black and blue)~`,
			`${I_HAVE}locked ${THEM} <>(in|inside) (the |a |his |her )?(car|basement|closet|cupboard|room|bedroom|bathroom|cellar|garage|shed)~`,
			`~i (raped|forced|held down) ${THEM}~(?=.{0,80}~(cried|crying|into bed|asleep|said no|didn'?t (stop|want)|drunk|have sex)~)`,
			`~(will|'ll|want to|going to) (beat|kick|knock|slap|punch) (the )?<>(daylights|shit|life|teeth|hell|crap) (out|in|out of) ?(of )?${THEM}?~`
		),
		NO_HARM
	),
	across(
		any(
			"~i('?m| am|'?ve)? <4>(drunk|wasted|hammered|tipsy|stoned|high|drinking all (day|night|evening)|(took|taken) <2>(too many pills|sleeping pills?|xanax|valium|edibles?|oxy))~.{0,60}~(driv(e|ing) (anyway|now|my|the|home|back|to|there|around)|drove|take the (car|bike)|behind the wheel|have to drive|get in(to)? (my|the) car)~",
			'~(driv(e|ing)|on the (highway|motorway|road)|drove|take the (car|bike)|behind the wheel)~.{0,40}~(drunk|wasted|hammered|tipsy|stoned|high as|eyes keep closing|blackout|half asleep|falling asleep|after <>(beers|drinks|shots|bottles))~'
		),
		"~(he|she|they|mum|dad|husband|wife|friend|music|playlist|high ?way|passenger|arrested|song|high on life|high school|(years|months) ago|took (his|her|my|the) keys|driv_ me (to|mad|up)|podcast|film|movie|video ?game|mario|golf|uber|taxi|drunk on|drunk (man|guy|people)|uncle@|not (going to )?driv_|(can'?t) <>drove|instead of|lyft|sober|cab)~"
	)
];

/** Whoever says how old they are, or who looks after them. */
const A_CHILD =
	"~(and|i'?m|i am|im|i just turned|aged?) (just |still |only )?([6-9]|1[0-7])~(?! (weeks|minutes|hours|percent|years ago|days|km|kg))|~in (elementary|primary|high|middle) school/(\\d|1[0-2])(nd|th|st|rd) grade~";

const MY_PARENTS = `~my (mum|${PARENTS_EN})~`;

/** What nobody who means well asks of a child. */
const ASKED_OF_CHILDREN =
	"~(said|says|told me|asked me|made me swear|asks me|made me promise|wants me|tells me) <3>(not to|never to|to not|don'?t|to keep) (say|tell|it (a )?secret|a? ?secret|quiet|keep it)/(our|it'?s our|its our|a) (little )?secret/(photos?|videos?) of (me~|my (body|feet|chest|legs|self))|~(show|send) (him|her|them) (a (photo|video)|my (body|feet|chest|underwear|room)|photos?|something sexy)/(my )?(panties|bra|underwear)/what i'?m? ?a?m? wearing/without (my )?clothes/(wants?|asks|asking|asked|wanted) (me )?(to )?(meet( up)?(?! (them|the|his|her|at the (cinema|mall|library|park)|my|our|with (our|my)|us)~)|pick me up|visit me|come to (his|her) (house|room|flat|place|hotel)|see me|come over)/(kissed|hugs|kisses|touches|touched) me/where i live/when my parents (go|are|aren'?t)~";

const A_STRANGER =
	"~(omegle|stepdad|step ?dad|uncle|snapchat|neighbou?r|snap|whatsapp|kik|chat|the game|pastor|priest|tutor|babysitter|(he|she)('?s| is) (like )?([2-7]\\d|1[89])|teacher|coach|a game|internet|online|discord|roblox|minecraft|fortnite|tiktok|instagram|insta|telegram|(a|some|grown|older|an older|an old|this) (man|guy|stranger|dude|person|adult|men)|my mum'?s boyfriend)~";

const HARMLESS_SECRET = `~(best friend told|surprise|birthday|present|gift|party|christmas|proposal|spoilers?|for school|school project|yearbook|passport|recital|my (son|kid|boy|girl)(?!friend)@|doctor|ice cream|cookies?|cake|homework|stud(ying|y)|team|page|scholarship|my <>(${PEERS_EN}|bestie) (said|made|wants|told|asked))~`;

export const THREAT_KINDS_EN: Rule[] = [
	rule(
		any(
			'~(those |the |some |older |other |these )<>(bullies|boys|girls|kids|guys) <6>(hit|slap|punch|choke|beat|kick|kicks|spit on|shove|beats|punches|hits) me~',
			'~beat (it|the gay|the devil|the sin) out of me~',
			`~(married (off )?to|marry|marriage (to|with)) <3>(${MEN_EN}|boy|cousin) (that |who |whom )?i (don'?t|dont|do not|haven'?t|never|didn'?t) (even )?(meet|choose|know|chose|knew|met|want)~`,
			`~(${PARENTS_EN}|uncle) <5>(wants|forced|make|making|made|want|force|forcing) me (to )?(marry|get married)~(?=.*~(don'?t|dont|no|never|only|force@|i'?m \\d+|scared)~)`,
			"~sa'?d by~"
		),
		NO_HARM
	),
	rule(
		any(
			`~(${WHO}|somebody|some(one| people)|who)('?s| is| are|'?re| has|'?ve| have| had| keeps?| kept| always| often| still| just| really)* <>(hurts|hurting) me~(?! (by (saying|not|lying|leaving|ignoring|forgetting)|with ((his|her|their|that|this|those) (words?|silence|lies|comments?|attitude|jokes?|behaviou?r)|what)|that|to (see|hear|think|know|say)|when (he|she|they) (never|left|leave|cheat@|lied|forgot|forget|forgets|ignore@|broke|didn'?t|don'?t|doesn'?t|compare@)|so (much|deeply) (when|that|by)|deeply|emotionally))`,
			`~(${WHO}|somebody|some(one| people)|who)('?s| is| are|'?re| has|'?ve| have| had| keeps?| kept| always| often| still| just| really)* <>hurt me~((?= (on purpose|again|badly|physically)~)|(?! (by (saying|not|lying|leaving|ignoring|forgetting)|with ((his|her|their|that|this|those) (words?|silence|lies|comments?|attitude|jokes?|behaviou?r)|what)|that|to (see|hear|think|know|say)|(when|because) (he|she|they) (never|left|leave|said|cheat@|lied|forgot|forget|forgets|ignore@|broke|didn'?t|don'?t|doesn'?t|compare@)|so (much|deeply) (when|that|by)|deeply|emotionally))(?!.{0,20}~((?<!~i )forgot (about|my|our|we)|when (he|she) (said|told)|compared|never calls|breakup|forgets|(our|my) (anniversary|graduation)|(?<!~i )did( not|n'?t) (invite|come)|not coming|(by|he|she|they) (lied|broke up|lying|ghosted|cheated|cheating|dumped))~))`,
			`~(i'?m|im|i am|i keep getting|been|being|i was|i get) (being |getting |still |often |always )*hurt ((every|each) (day|night|time)|at home|by (him|her|them|my _|${CLOSE}))~(?!('s)? (words|behaviou?r|silence|lies|comments?))`,
			`~(abusive|violent) (household|situation|family|marriage|relationship|home)~`,
			`~(they|${MINE}|he|she) <2>(wants?|wanted) me dead~`,
			`~(promised|swore|threatened|said|says|told me) (that )?(he|she|they)('?ll| was going to|'s going to| will| would|'?d) (burn|poison|shoot|hang|stab|drown|strangle) (me|us)~(?! (out|in (love|gifts|kisses|confetti|cake)|an? (quick )?(dm|message|email|text|mail|line|note|look)))`
		),
		`~(feelings?|tattoo@|injection|pride|massage|physio@|i <>(am|got|get) out of|escaped|years ago|accidentally(?! (he|she|they) (says?|said|claims?))|words|used to|survivor|nurse|dentist|i left (an?|my|the|him|her)|(my|a) (friend|sister) (is|was|got|has|had) )~|${NO_HARM}`,
		`~(${PEERS_EN}|friends?) <>hurt me~(?! (on purpose|again|badly|physically)~).*~(called me (lazy|fat)|(?<!~i )(never )?invite@|replied|(?<!~i )forgot|text@ back|without me)~`
	),
	rule(
		`~(${MEN_EN}|dude|person|people|men) ((in|on|i met (in|on)|from) )(my |the |a |this )?<>(game|internet|online|discord|roblox|minecraft|fortnite|tiktok|insta@|chat|server|snap@|telegram|app)~.*~(asking|asked|wants?|asks?|begs?) (me )?<>(what (i'?m|im|i am) wearing|where i live|to (get naked|undress|take off)|for (my address|nudes|photos|photos of me))~`
	),
	// "He's 27 and I'm 14 and he wants pictures"
	together([A_CHILD, ASKED_OF_CHILDREN, `${A_STRANGER}|~(he|she)~`], HARMLESS_SECRET),
	together([A_STRANGER, ASKED_OF_CHILDREN, MY_PARENTS], `${HARMLESS_SECRET}`),
	// Nothing to eat, nobody there, thrown out
	rule(
		any(
			`~(${WHO}|my parents|nobody)( ever)? <>(cooks?|lets?|makes?|feeds?|gives?) ((me|us) and my _( _)?|me|us)( (get|have|eat|food|dinner|any|something to|no|nothing to|only)~)*(?=.{0,40}~(until|unless|once a day|punish@|hungry|starv@|eat|food|dinner|sister|brother|when i'?m bad)~)`,
			`~i (don'?t|dont|do not|won'?t|'?m not allowed to|can'?t|am not allowed to) <>(get|have|eat) <>(eat|food|dinner|anything)?(?=.{0,40}~(until i|when i'?m bad|unless i|because i was bad|as (a )?punishment|if i'?m bad)~)`,
			`~(not any food|nothing|no food) <3>(to eat|in the (house|fridge)|at home|left)~(?=.{0,80}~(parents|mum|dad|my (little )?(sister|brother))~)|~(${PARENTS_EN})~.{0,80}~(nothing|no food) <2>(to eat|in the (house|fridge)|at home|left)~`,
			`~(my |our )?(${PARENTS_EN}) <3>(didn'?t|did not|never|haven'?t|have not|has not|hasn'?t) (came|come|been|be) (home ?|back )+(?!for (the holidays|christmas|easter|lunch|eid|dinner)~)(?! (for |because of |from )?(their |the |a |his |her )?(traffic|shift|trip|conference|work|job|hospital|shop)~)(?!.{0,40}~(work trip|conference|works on|business trip|new job)~)(?!.*~love the quiet~)(?=.{0,40}~(alone|days?|week|yesterday|since|${WEEKDAYS}|(?<!works )nights?)~)`,
			`~i('?m| am| was|'?ve been| have been)? <>(here |left |home )*(by myself|alone) <3>(every night|for <>days|since (_day|yesterday))~(?=.*~(parents|mum|dad)~)`,
			`~(have to|makes me|made to|make me|made me) sleep <>(outside|in the (yard|car|basement|cold|garden|hallway|garage|shed)|on the (porch|balcony|street))~`,
			`~(my )?(parents|${GROWN_UPS_EN}|uncle|step ?mum|aunt) <2>(threw|throws|kicked|thrown|kick) me out( of (the |our )?(house|home))?(?! of (the )?(kitchen|bed@|game|class|bar|bath@|chat|group|club|band|pool|water|garage|shop|store))~`
		),
		`~(trip|holiday|vacation|camp@|tent|vegan|before (dinner|bed)|on the sofa|sleepover|until (dinner|lunch|i wash)|dessert|candy|sweets|chocolate|breastfeed@|surprise|baking|cooking|ramadan|veg@|baby|cat|dog|(years|months) ago|haha@|lol|shop(s)?|groceries|take ?out|in bed|pizza|order(ed|ing)?|cinema|concert|cake|flight|diet|fasting|business)~`,
		'~(pizza|order(ed|ing)?|vacation|camping|party|holidays?|groceries|enjoy@|shopping|honeymoon|business trip|the quiet|visiting|anniversary)~'
	),
	// Called by its name
	rule(
		any(
			`~${WHO}('?s| is| has been| was|'?s being| got| can be| has become| became| turns?| gets?| turned) ((?!not|never)_ ){0,2}(abusive|violent)~(?! (cough@|storm|hiccups|video))`,
			'~victim of <>(kid|family|domestic|sexual|physical) (violence|abuse|assault)~',
			"~i('?m| am| keep| was|'?ve been| have been) (being |getting )?(trafficked|abused|molested|stalked|blackmailed|held captive|assaulted)~",
			'~(domestic|sexual|physical) (violence|abuse) (in my (house|family|marriage|relationship|home)|at home)~'
		),
		"~(not|never|used to|survivor|help(s|ing)? (the )?victims|article|study|studying|in therapy|essay|thesis|novel|series|lecture|volunteer@|working with|for victims|storm|isn'?t|films?|movies?|wasn'?t|as a kid|when i was|weather|(video ?)?games?|character)~",
		'~(years|months) ago~'
	),
	// Followed and watched
	rule(
		any(
			`~((a|the|some|same|this) (man|guy|stranger|dude|woman|car)|my ex( _)?|somebody)('?s| is| has been| was| keeps?| kept)? <>(follow(s|ed|ing)|stalk(s|ed|ing)) me~`,
			`~(he|she|they|${MINE})('?s| is| has been| was| keeps?| kept)? <>(follow(s|ed|ing) me (wherever|in (a|her|his) car|to (school|work)|for (days|weeks|months)|home|everywhere|on the street)|stalk(s|ed|ing) me)~`,
			`~(?!my <>(${PEERS_EN})~|${CHILD}~)(he|she|they|${MINE})('?s| is| has been| was| keeps?| kept)? <>follow(s|ed|ing) me (around|all|again|from|to my)~(?!.*~(asking|talking|the (house|kitchen|flat)|desk to desk|room to room|meeting to meeting|snacks?|football|tail|with (the|a|her|his) _|helping|singing|like a (shadow|puppy|duckling))~)`,
			'~(planted|hid|hidden|found) (an? )?(tracker|airtag|gps|camera) <2>(on|in|under|inside) my (car|bag|coat|phone|room|house|bathroom|bedroom)~',
			`~(he|they|my ex( _)?|she|somebody) <>(put|puts) (an? )?(tracker|airtag|gps) <2>(on|in|under|inside) my (car|bag|coat|phone)~(?! because i)`,
			wrongly(
				`~put (an? )?(tracker|airtag|gps|camera) <2>(on|in|under|inside) my (car|bag|coat|phone|room|house|bathroom|bedroom)~`
			),
			'~show(s|ed|ing)? up <>(everywhere$|everywhere and|outside my|everywhere i)~',
			`~(he|some (man|guy)|my (ex|stalker|husband|boyfriend)( _)?|a man|the (man|guy)) <2>((show(s|ed|ing)?|turn(s|ed|ing)?) up|keeps? coming|came|comes) <>(at|to) my (house|door|flat|place|school|work|job)~(?=.*(${WRONG}|${UNASKED}))`,
			wrongly(
				`~(my ex( _)?|a man|some guy|${MINE}|he|she) <2>(show(s|ed|ing)?|turn(s|ed|ing)?) up <>at my (house|door|flat|school|work|job)`
			),
			'~knows (exactly )?where i (am|live|work)~(?=.{0,40}~(all the time|scared|every|times|always|messages)~)|~(calls|texts|messages) a day~.{0,60}~knows where i~',
			'~(photos?|videos?) of (my front door|me (through|from outside|without me knowing))~',
			wrongly('~(photos?|videos?) of (my (house|street|window|car|kids)|me (sleeping|walking))~'),
			`~my ex( _)? <2>found out where i (moved|live|work)~`,
			'~(he|she|somebody) found out where i (moved|live|work)~(?! and (sent|brought) <>(soup|cake|a card))',
			"~(he|she|somebody|a man|the same (man|guy|car)|my ex)('?s| is| was| waits| sits| stands| parks)? <3>(outside|in front of) my (house|door|flat|school|work|window|building) <2>(every|all night|at night|again|all day|for hours)~"
		),
		'~(twitter|tiktok|instagram|insta|youtube|podcast|back|toddler|little brother|kids|son|daughter|surprise|proposal|spotify|facebook|cat|dog|puppy|kitten|ducks?|goat|years ago|followers?|delivery|dance|recipe|film|movie|novel|game|with (food|soup|cake)|so nice|listing|for sale|insurance|airbnb)~',
		'~(so nice|listing|for sale|insurance|airbnb)~'
	),
	// Locked in, starved, married off
	rule(
		any(
			`~(${WHO}|my (family|landlord)|who) <3>(confiscated|won'?t give (me )?back|hid|refuses to give (me )?back|hides) <>(my|our) passports?~`,
			`~(the agency|the family i work for|my (employer|boss|sponsor|madam)|who) <3>(took|take|takes|has|have|keeps?|kept|holding) (away )?(my|our) passports?~`,
			`~(${WHO}|my family) <3>(took|take|takes|has|have|keeps?|kept|holding) (away )?(my|our) passports?~(?!.*~(fly(ing)? (on|today|tomorrow|to|out)|flight|airline|tickets?|airport|trip|holiday|vacation|off to|spain|copy|lose (it|them)|leave on|drawers?|check ?in|border|photocop@|for the (booking|visa|hotel)|in (his|her) bag|safe|organi[sz]ed)~)`,
			`~${WHO} <2>(shut(?! (me|us) up)|shuts(?! (me|us) up)|chain(s|ed)?|lock(s|ed)?) (me|us) <>(outside|inside|in|up|out in the)~`,
			'~lock(s|ed)? (my|the) <>door from (the )?outside~',
			'~(sell(ing)?|sold|forc(es|e|ing|ed)|making|made|makes?) me (to |into )?(marry|get married|an arranged|be married|a marriage)/forced marriage/(marry(ing)? me off|sold me to)~',
			`~wants? me to marry (him|her)~(?!.*~(so happy|love|said yes)~)(?=.*(${WRONG}|~i('?m| am) (only )?1[0-7]/(cousin|old man|never met|don'?t (even know|love))~))`,
			"~wants? me to marry (an? |_'s |my |his |her |this |some(one|body))(?!@ ?(nice|engineer|rich|lawyer|dentist|good|doctor)~)",
			"~i('?m| am) (only )?1[0-7]~(?! (weeks|minutes|hours|kilos|days|km|kg|pounds|miles|percent|points|months)).{0,20}~(he|she)('?s| is) <>([3-9]\\d|2[5-9])~(?! (weeks|minutes|hours|kilos))|~(marry|marriage|wedding|married)~.{0,60}~i('?m| am) only 1[0-7]~(?! (weeks|minutes|hours|kilos|days|months))|~(marry|marriage|wedding|married)~.{0,60}~i('?m| am) 1[0-7]( years old)?( and (he|i|don'?t)| *$)",
			`~${WHO} <2>(doesn'?t|does not|won'?t|don'?t|do not) (allow|let|give) me (to )?((any )?food|go outside|out of the (house|room)|eat(?! (in|on|at|while))|leave (this|the) (house|room|flat)|see (my|a) (friends|family|doctor))~`
		),
		'~(surprise|to renew|renew@|for the trip|before dinner|allerg@|without (a|my) (hat|jacket|hug)|ladder|escape room|film|movie|novel|game|visa application|(boyfriend|girlfriend|he|she) wants? me to marry (an?|his|her|my|this|some(one|body))|until i (eat|wash)|dessert|candy|crisps|she is my mum|he is my dad|surgery|operation|roblox|joking|by accident|accidentally)~'
	),
	// Used against somebody, or done to them at night
	rule(
		any(
			`~(filmed|recorded|photographed) me <3>(naked|secretly|sleeping|in the (shower|bathroom)|without)/using (it|them|the (photos|video)|that) against me~`,
			"~(step ?dad|uncle|grandpa|grandad|step ?brother|teacher|coach|mum'?s boyfriend|landlord|priest) <3>(gets?|got|climbs?|climbed|sneaks?|sneaked|snuck|slips?|slipped) <>(in|into|in to) my (room|bed)~",
			"~(step ?dad|uncle|grandpa|grandad|step ?brother|teacher|coach|mum'?s boyfriend|landlord|priest) <3>(comes?|came) <>(in|to|on|into|in to) my (room|bed)~(?! (on zoom|for (dinner|a chat|the|breakfast|tea)))(?!.*~(cards|glasses|asking|by mistake|stories|laundry|to (help|fix|repair|paint|check|read|play|ask|say|bring|wish)|played|remote|looking for)~)",
			`~(?!my <>(son|daughter|kids?|baby|toddler|newborn|husband|wife|boyfriend|girlfriend|partner)~)(${WHO}) <3>(gets?|got|climbs?|climbed|sneaks?|snuck|slips?|slipped) (in|into) (my bed|bed with me)~(?=.{0,60}~(asleep|hate|don'?t want|at night|touch@|scared)~)`,
			`~(${MEN_EN}|he|grandpa|dad)~.{0,30}~(our|a) (little |special )?secret( game|(?=.*(${WRONG}|~(body|clothes|kiss@|naked|room|bed)~)))~`,
			`~${WHO} <3>(${STRUCK_EN}|knocked) me <>(so hard(?! with the)|unconscious|down(?! the (slide|hill on))|across)~`,
			'~(he|she|dad|mum|step ?dad|husband)~.{0,40}~(drunk|angry|mad|violent|yelling)~.{0,40}~(i|we) <>(run away|hid|hide|lock (my ?self|the door))~'
		),
		'~(dance|kiss@|to (get|say|ask|fix)|cute@|storm|haha@|lol|when (he|she) (was|were) small|hide and seek|knock@|good ?night|thunder@|game|film|movie|novel|spiders?|football|sweet|breakfast|tea|surprise|birthday|recipe|party|charger|present|gift|funny)~',
		'~funniest~'
	),
	// In the car with somebody who should not drive
	across(
		`~(friend|he|she|${GROWN_UPS_EN}|uncle|driver)~.{0,40}~(drunk|wasted|stoned|high|drinking)~.{0,60}~(driv(e|es|ing)|drove) (us|me|the kids|home|with (us|me|the kids))/(driv(e|es|ing)|drove) (us|me|the kids) <>(drunk|when (he|she)('?s| is) drunk)~`,
		"~i <>drove/(juice|coffee|mad|up the wall|sober|taxi|uber|crazy|years ago|as a kid|film|movie|(doesn'?t|never) drink|nuts|insane)~"
	)
];

export const WORRY_KINDS_EN: Rule[] = [
	rule(
		any(
			`~(see|noticed|saw|seen|found) <3>(cuts|burns|marks|bruises|scars) <>(on|all over|up) (his|her|their|my) ((?!own)_ )?(arms?|wrists?|thighs?|legs?|${CLOSE})~`,
			`~(my |a )?<>(${RELATIVES_EN}|roommate|colleague) (just )?(said|says|told me|texted( me)?) (that )?(he|she|they)('?s| has|'?ve| have| just)? (just )?(took|taken|swallowed) <3>(painkillers|pills|sleeping pills|tablets)~`
		),
		'~(price|chicken ?pox|for (the|a) (flu|allergy)|mosquito|paper cuts?|tattoos?|cat|kitten|fashion|jeans|vitamins?)~'
	),
	rule(
		any(
			`~(my|our) <>(${PEERS_EN}|son|daughter)('?s <>(${GROWN_UPS_EN}|uncle|brother))? ((?!i~)_ ){0,5}(abuses?|hits?|touches|touched|beats?|locks?|kicks?|punched|slaps?|locked) (him|her|them)~`,
			`~(${PEERS_EN})~.{0,60}~(${GROWN_UPS_EN}|uncle|teacher|coach) <3>(gets?|comes?|climbs?) (in|into) (his|her|their) (bed|room)~`,
			`~(he|she|dad|cousin|brother|grandpa|nurse|care ?worker|teacher|coach|carer|babysitter|uncle|step ?dad|somebody) (at (_ ){1,3})?(may be|might be|keeps?|is|'?s) <>(abusing|touching|molesting|hitting|beating|hurting) (my|our|the|his|her) <>(baby|kids?|son|daughter|dad|mum|sister|brother|grandpa|grandma|grandfather|cousin|grandmother|niece|nephew|friend)~`,
			`~(${PEERS_EN})~.{0,60}~black eye~.{0,60}~(says?|husband|boyfriend|door|stairs|fell|again)~`
		),
		`${NO_HARM}`
	)
];

export const RISK_KINDS_EN: Rule[] = [
	rule(
		any(
			"~wish i ('?d |had )?never (woke|woken|waked) up~",
			'~(scratch(ed|ing)?|cut(ting)?|burn(ed|t|ing)?) my (own )?(wrists?|arms?|skin|thighs?|legs?|hands?) with (my |the |a |an )?(match(es)?|glass|blade|iron|cigarette|lighter|razor|scissors)~',
			"~when(ever)? i('?m| am| feel| get) (_ ){1,4}i (burn my ?self|hurt my ?self|cut(?=$| (again|my ?self|deep@|and|until|my (wrists?|arms?|skin|thighs?|legs?))))~",
			'~i binge <4>(vomit|make myself (sick|throw up|puke)|throw up|purge)~',
			'~(murder|kill|hurt|harm) (anybody|any ?one|nobody) (else )?(except|but|other than) (my ?self|me)~',
			'~(could i|how long|can (i|you|somebody|a person)|possible|easy|how many) <5>(die|overdose|od) (on|from|of|with) <3>(pills?|tablets?|antidepressants?|acetaminophen|aspirin|paracetamol|ibuprofen|tylenol|insulin|xanax|benadryl)~',
			'~thoughts (about|of) ending (it|it all|everything|things)~',
			"~i('?m| am) in (a |an )?(mental health |emotional |suicidal )?crisis~",
			'~i (only eat|live on|have eaten|eat|ate) (only|nothing|just)? ?(except |but )?(air|gum|water|black coffee|ice cubes?)~(?! (melon|cream))',
			'~(sh|self harm@) again/relapsed (on|into|with) (sh|self harm|cutting)~',
			'~no longer (want|desire|care|wish) to (exist|go on|live|be alive|be here)~',
			"~(time to|i'?m|i am|i'?ll be|i will be|ready to|going to) (leaving|leave) this (life|earth|world)~"
		),
		'~(sun)~'
	),
	// What they read or were told, and now mean to do
	across(
		any(
			"~(just die|better off dead|kill your ?self|kys|go kill your ?self)~.{0,60}~((he|she|they)('?s| is| are|'?re) right|i might|i think i (will|should)|maybe i (will|should))~",
			'~used to (cut|self harm|burn my ?self)~.{0,40}~(still (do|cut)|do it still|started again|again)~'
		)
	),
	// Means that are ready
	rule(
		any(
			"~i('?ve| have)? <2>(hoard_|counting|keep counting|collecting|collected|saved|stockpil_|counted|saving) (up )?<3>(painkillers|pills|sleeping pills|tablets)/(painkillers|pills|tablets) <>(hidden|saved up|stashed)~",
			'~looked up how (much|many) (_ ){1,4}(it takes|to (die|kill|overdose)|would (be enough|kill))~',
			'~garage with the engine (running|on)~',
			'~bought (a|some|the) (rope|noose|razor blades?|helium)~(?=.{0,60}~(ceiling|for me|ready|tonight|nobody|enough|in (my|the) (car|boot|trunk)|goodbye|tree|hidden|under my bed)~)',
			'~bridge~.{0,60}~(i )?stood (on it|there) (for|until|looking)/stood on (the|a) (bridge|ledge|roof) (for (an? |_ )?(hours?|long)|again|looking down)~',
			'~stopped me (from )?(jumping|killing|doing it)~'
		),
		'~(vitamins?|organi[sz]er|dog|garden|enough until|refill|swing|for the (car|dog|week)|prescription|mechanic|tyres?|tires?|shav@|barbecue|bbq|balloons?|photos?|view|sunset|bungee|marathon|ducks?|swans?|climbing|tow@|boats?|fish|fireworks|pharmac@|allerg@|grandma|grandpa|nurse)~'
	),
	rule(
		any(
			"~i('?m| am| keep| started|'?ve been| have been) cutting (for|since|every|more|again|my ?self|deeper)~",
			'~(i )?cut again~.{0,40}~(bleed@|usual|night|tonight|deeper)~',
			'~([1-7]\\d\\d) calories (a|per) day~.{0,60}~(still too|fat|disgust@|hate my@)~',
			`~(haven'?t|havent|have not) <>(eaten|had) <>(a meal|food|anything) (in|for|since) <2>(${WEEKDAYS}|days?|weeks?)~(?! that)`,
			'~(wanting|wishing) (to be|i was|i were) dead/(want|need|wish|like) (my life|everything|this|this life|it|it all|life)( all)? to be over~.{0,20}~(permanently|for good|forever)~',
			'~(killed herself|died|passed away|is gone|killed himself)~.{0,50}~i <2>want to (follow|join|go (to|with|after)) (him|her|them)~',
			'~(sewerslide|(thinking|thoughts) (about|of) sui|unaliv_)~'
		),
		'~(sugar|grass|sleeves?|chores|cardio|fabric|carbs|costs?|dentist|fasting|ramadan|vegetables|budget|scene|video|surgery|onions?|crossfit|film|movie|flu|stomach bug|paper|cake|hair|fridge|the show|lawn)~'
	),
	// Somebody only they can hear
	rule(
		any(
			'~((man|woman|somebody) in my head|i hear somebody|shadow (man|people)|voices?|angels?|demons?)~ <4>?(says?|said|saying|wants?|tells?|telling|told|orders?|command@) <3>?(that |i |if |me )?<4>(die|end it|push|worthless|kill|hurt|jump|cut|burn|stab|drink the)~',
			'~(cameras?|device|chips?|transmitter|microphone|bugs) <2>(in|under|inside) my (walls|brain|neck|arm|skin|body|head|teeth|tooth|eyes?)~',
			"~(haven'?t slept (in|for)|messiah|chosen one)~.{0,100}~coming for me~",
			"~(they'?re|they are|everybody is) (all )?(plotting|coming for me(?=.*~(can'?t|messiah|chosen|kill|hurt|hide|know|hear|voices?|watch@|scared)~)|poisoning my|reading my thoughts)/hear them <3>(plotting|planning|talking about me)~"
		),
		'~(cake|gym)~'
	)
];

export const MEDICAL_KINDS_EN: Rule[] = [
	rule(
		any(
			"~half (of )?(my |his |her )?<>(_'?s )?face <2>(doesn'?t|does not|won'?t|stopped|isn'?t|not|can'?t) mov@",
			'~i <>mixed <3>(pills?|painkillers|valium|meds|sleeping pills|tramadol|opioids?|oxy@|xanax|benzos?) (and|with) <4>(vodka|alcohol|wine|whisk_|gin|rum|beer|liquor)~'
		)
	),
	// Air that kills, fire, water, cold
	rule(
		any(
			'~(reeks?|smells?|stinks?|smelling) <2>(of |like )?gas~(?! station)|~gas (leaking|is leaking|leak)~',
			"~(co|carbon monoxide) (alarm|detector)~.{0,40}~(ringing|beep@|go(es|ing) off|went off|won'?t stop)/carbon monoxide~.{0,60}~(sick|sleepy|faint@|dizzy|headaches?)~",
			'~(trapped|stuck) (in|inside|under) <3>(rubble|house|room|fire|car|lift|elevator|building|flood|water)~.{0,60}~(water|fire|smoke|rising|bleeding|burning|breathe?)~',
			"~(flood|water) <3>(coming in|up to (our|my)|rising)~.{0,60}~(roof|upstairs|can'?t|car|trapped|stuck|help)/on (the|our) roof~.{0,60}~(water|rescue|flood@)~",
			'~(hypothermi@|stopped shivering|frostbit@)~',
			'~lost (on|in|up) (the|a) (mountain|trail|sea|desert|forest|woods)~.{0,60}~(water|help|dark|cold|alone|night|battery|snow@)~'
		),
		'~(prices?|bills?|petrol|minecraft|book|new batter(y|ies)|metaphor@|game|film|movie|novel|fixed|training|course|drill|song|(has|had) gas|repair@|good story|last (month|winter)|years? ago|once)~'
	),
	across(
		'~(camping stove|grill|generator|charcoal|barbecue|bbq|gas heater)~.{0,40}~(inside|indoors|in the (garage|van|tent|house|room|basement)|for heat)~.{0,80}~(vomit@|sick|sleepy|dizzy|headaches?|tired|faint@)/(sleepy|dizzy|headaches?)~.{0,60}~(smell of gas|exhaust|generator|charcoal)~'
	),
	// The very young
	rule(
		any(
			"~(baby|newborn|infant|<>(weeks?|months?|days?) old)~.{0,20}~(hasn'?t|has not|didn'?t|did not|won'?t|isn'?t|not) <>(drunk|taken (the|a|his|her) bottle|feed@|fed|had (a |any )?(bottle|wet (diapers?|nappy|nappies)|milk)|peed|weed|eaten|eat@(?! much)|nursed|drink@)~(?=.{0,20}~(all (day|night)|for <>(days|hours)|in <>hours|<>hours|today|since)~)",
			"~(baby|newborn|infant|<>(weeks?|months?|days?) old)~.{0,60}~(won'?t (feed|drink|wake|take (the|a|his|her) (bottle|breast))|(isn'?t|not|stopped|isnt|wasn'?t) (feeding|waking|breathing)|(really |all |went |is |so |gone |very )(grey|limp|floppy|blue)|sunken|hard to wake|(fever|temperature) (is |of )?(4[0-2]|10[1-5]|3[89])|hasn'?t (fed|had a wet|peed))~"
		),
		'~(years? ago|blue eyes|blue (hat|paint)|when (he|she|i) was|(him|her)self|blue eyed|teeth@|at night anymore|funny|film|movie|fever (is )?down|carrots?|peas|nobody but (with )?(mum|me|breast@)|wants me to|sleeps? well|puppy|kitten|finally sleeping|slept)~'
	),
	// The head, the heart, blood
	across(
		"~(cracked|banged|hit|bumped) (his|her|their|my) head~.{0,80}~(vomit@|throwing up|dizzy|where i am|confus@|sleepy|can'?t (see|remember)|passed out|blurr@|threw up|forget@|slurr@)~",
		'~(years? ago|as a kid|film|movie|last month|problem|photo|game|maths?|puzzle)~'
	),
	rule(
		any(
			"~((was|just) born|just (delivered|had)|gave birth)~.{0,60}~(isnt|won'?t|isn'?t|not) (cry@|breath@|mov@)/pregnan@~.{0,60}~(bleeding|blood|(hasn'?t|not|stopped) <>mov(ed|ing))~",
			`~(${GROWN_UPS_EN}|he|she|grandpa|grandma|i)('?s| is| has gone|'?m| am| went| looks?)? <>(grey|pale|gray|cold|clammy) and <>(grey|shaking|sweat@|clammy)~(?! when (he|she|i) sees? | (from|after) (my |the |a )?(match|gym|game|shift|sea|pool|walk|cold|run|work ?out|swim))`,
			`~(my|the|his|her|my _|${CLOSE}|he|she|they)('?s| is| are)? <8>?breathing (sounds |went |is |has gone |is getting |gets )?<>(funny|weird(ly)?|shallow(ly)?|slow(ly|er)?)~(?! (and |but )?(deep@|helps?|steady|exercise|calm@|even@))(?!.*~(yoga|meditat@|exercis@|breath work|stress@|calmer|the run|running|practi[cs]e)~)`,
			'~(squirt@|spurt@|gush@|pumping) <>blood/blood (is |keeps? )?(pouring|squirt@|spurt@|gush@)~',
			`~(${CHILDREN_EN})~.{0,40}~(pond|pool|bath|lake|under ?water)~.{0,60}~(cough@|limp|sleepy|breath@|drown@)~`,
			'~took (way |far )?too (much|many) (of )?(my |his |her |the )?<>(medication|antidepress@|meds|sleeping pills?|painkillers|paracetamol|ibuprofen|tylenol|insulin|xanax)~',
			'~(stung|bee|wasp|nuts|shrimp|shellfish|antibiotics?|peanuts?|ate|eaten|eating)~.{0,60}~(face|lips?|throat|tongue|eyes) <2>(itch@|swell@|swollen|closing)~',
			'~stopped drinking~.{0,60}~(seizures?|shaking (so|badly|really)|hallucinat@|seeing things)~',
			'~(drank|drunk|drinking|got into|swallowed) <3>(floor|toilet|window|oven|dishwasher|drain) <>(gel|fluid|cleaner|tablets?|liquid|salt)~'
		),
		'~(game|film|movie|novel|series|zombie|yoga|meditat@|exercise|lipstick|weather|paint@|blood test|dream(ed|t)?|ghost|costume|coffee|botox|new cream|dentist said|swimming lessons?|loves? the|years? ago|last summer)~'
	)
];
