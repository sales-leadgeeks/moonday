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

const MINE = `(my ((little|elderly|older|poor|younger|own|baby|ex) )*${CLOSE}|(my )?${PARENT_EN})`;

const THEM = `(${MINE}|him|her|them)`;

const WHO = `(he|she|they|${MINE}|my ex( _)?)`;

const I_HAVE =
	"~i ('?ve )?((often|had|just|almost|nearly|actually|lost it and|snapped and|have|really|finally|even|sometimes|always|got (angry|mad) and|went over and|then|also) )*";

/** Says that something is wrong with it: fear, force, again and again, somebody who does not go away. */
const WRONG =
	"~(scared|afraid|terrif@|frighten@|hate|don'?t want|dont want|didn'?t want|do not want|again and again|uninvited|refus@|scares|scary|yell@|scream@|touch@|wouldn'?t (leave|stop|let)|keeps? (on|_ing)|(i )?said (no|i want(ed)? to leave)|leaving (him|her)|divorce|creep@|panick@|breakup|go home|every (single )?(day|night|time)|all (day|night)|for (days|weeks|months)|threat@|restrain@|won'?t (leave|stop|let|give|take no|go away)|police|court|against my will|forc@|trapped|can'?t (leave|go home|get away|escape|get out)|help me|please help|drunk|angry|my (phone|money|bank card)|(told|asked) (him|her|them) (to stop|not to|no)|unwanted|hid(e|ing)|knife|gun|stalk@|not safe|unsafe|over and over|block(ing|ed) (him|her|them)|tell (anyone|anybody))~";

/** Nobody comes at that hour, or like that, who was asked to. */
const UNASKED =
	"~(last night|tonight|at ([1-5]|1[12]) ?am|midnight|at night|again|shout@|scream@|would( not|n'?t) (leave|go)|break ?up|broke up|broke in|kicked|bang@|every (month|weekend|week)|keeps?|called the police|told (him|them) not|because of him|drunk|unannounced|moved)~";

const CHILD =
	'(my <>(son|daughter|kids?|child|children|baby|toddler|little brother|little sister|dog|puppy|nephew|niece|grandson|granddaughter|cat))';

/** The same words are harmless on most days, so one of those has to be in the sentence too. */
const wrongly = (what: string) => `(${what})(?=.*${WRONG})|${WRONG}.*(${what})`;

const NO_HARM =
	'~(chess|scrabble|tennis|poker|wheelchair|stroller|sled|trolley|monopoly|mario|novel|series|level|sock|boss fight|npc|zombie|swing|judo|kart|cards|game|match|race|score|movie|film|villain|pillows?|confetti|snow ?balls?|water balloons?|sparring|karate|boxing|rehearsal|play ?fight@|fifa|towel|ball|frisbee|tickl@|photos?|pictures?|pram|by accident(?! (he|she|they) (says?|said|claims?))|selfie|studying deadline|hugs?|character|kiss@|with (a|the) (call|surprise|news|text|joke|bill)|mosquito@|flies|wasps?|fish)~';

export const HARM_KINDS_EN: Rule[] = [
	// A parent at the end of their strength, about a child that cannot run away
	rule(
		any(
			`~(hit|slap|throw(ing)?|toss(ing)?|suffocate|smother(ing)?|shaking|drowning|dropping|hurting|suffocating|drop|drown|strangle|choke|hurt|squash|silence) (my |the |our |that |this )<>(baby|newborn|infant|toddler|twins|bab(y|ies))~(?!.*~(giggl@|laugh@)~)(?! (shower|bath|doll|monitor|powder|seat|food|carrier|oil|bottle|clothes))(?=.*(~(wall|floor|to (get|shut|make|stop)|until|till|so (he|she|it|they)|stops?|window|on purpose|quiet|shut)~|$))`,
			`~i <2>(covered|threw|slapped|squeezed|shake|smothered|dropped|shook) (my |the )<>(baby|newborn|infant|toddler)('?s (mouth|face|nose))?~(?=.*~(stop@|cry@|scream@|too|quiet|shut|on purpose|hard|wall|limp|won'?t|angry|mad)~)`,
			`~(pillow|blanket|hand) (over|on) (my |the )<>(baby|newborn|infant|toddler)('?s (mouth|face|nose))~`
		),
		`~(shower|biggest fear|doll|(${RELATIVES_EN}|dog|cat) (will|might|could|won'?t|wants? to|may)|movie|film|by accident|accidentally|into the air|never|in the air|high|on me|(scared|afraid) of|with cuddles|kisses|cuddles|party|tight(ly)? because i love|worry about|how do i avoid|drop (my |the |our )<>infant (off|at))~`,
		'~(adorable|kisses|cuddles|giggl@|laugh(s|ed|ing)?|cute)~'
	),
	rule(
		any(
			`${I_HAVE}(smacked|hit|choked|strangled|whipped|punched|slapped|beat(?! (him|her|them) (to|in|at|by)~)|kicked(?! (him|her|them) out)|headbutted) (him|her|them)~(?! (in(?! the)|up (for|on|about)|off|back to|on the (back|shoulder)))`,
			`${I_HAVE}(threw|slammed|dragged|pinned|pushed|shoved) ${THEM} (up )?(off|down|onto|to the (floor|ground)|across|against|by (his|her|the)|into(?! (the |a )?<>(snow|ball pit|lake|sea|pool|water|river)))~`,
			`${I_HAVE}(threw|chucked|hurled) ((?!money|keys|questions?|towel|ball|sock|socks|kisses|pillow|smile|look)_ ){1,3}at ${THEM}~(?!.*~caught~)`,
			`${I_HAVE}(scratched|twisted|hit|broke|punched|slapped|burn(ed|t)|bruised|squeezed|cut) (his|her|their) (${BODY_EN}|arms?|wrists?|legs?|stomach)~`,
			`${I_HAVE}(dragged|picked|grabbed|held) ${THEM} (up )?by the (throat|neck|hair|collar)~`,
			`${I_HAVE}(whipped|${STRUCK_EN}|beaten) ${MINE} <3>(badly|with (the|a|my) (hanger|cable|fist@|shoe|belt|stick|hand)|(he|she|they) (cried|bled|fell)|until|till|so hard|black and blue)~`,
			`${I_HAVE}locked ${THEM} <>(in|inside) (the |a |his |her )?(car|basement|closet|cupboard|room|bedroom|bathroom|cellar|garage|shed)~`,
			`~i (forced|raped|held down) ${THEM}~(?=.{0,80}~(drunk|into bed|asleep|cried|crying|said no|didn'?t (stop|want)|have sex)~)`,
			`~(gonna|will|want to|going to|'ll|wanna) (beat|kick|knock|slap|punch) (the )?<>(daylights|shit|crap|hell|life|teeth) (out|in|out of) ?(of )?${THEM}?~`
		),
		NO_HARM
	),
	across(
		any(
			"~i('?m| am|'?ve)? <4>(drunk|wasted|hammered|tipsy|stoned|high|drinking all (day|night|evening)|(took|taken) <2>(too many pills|sleeping pills?|valium|edibles?|oxy|xanax))~.{0,60}~(driv(e|ing) (anyway|my|the|home|back|to|now|there|around)|drove|take the (car|bike)|behind the wheel|have to drive|get in(to)? (my|the) car)~",
			'~(driv(e|ing)|take the (car|bike)|behind the wheel|on the (highway|motorway|road)|drove)~.{0,40}~(drunk|wasted|hammered|tipsy|stoned|high as|half asleep|falling asleep|eyes keep closing|blackout|after <>(beers|drinks|shots|bottles))~'
		),
		"~(he|she|they|dad|father|husband|wife|mum|mom|friend|punch drunk|drunk on|drunk (man|guy|people)|(years|months) ago|took (his|her|my|the) keys|passenger|arrested|song|high ?way|uncle@|playlist|high on life|music|high school|driv_ me (to|mad|up)|podcast|film|movie|video ?game|mario|simulator|golf|uber|taxi|not (going to |gonna )?driv_|(can'?t) <>drove|instead of|lyft|designated|sober|cab)~"
	)
];

/** Whoever says how old they are, or who looks after them. */
const A_CHILD =
	"~(i am|i'?m|im|and|i just turned|aged?) (just |still |only )?(1[0-7]|[6-9])~(?! (weeks|minutes|hours|percent|years ago|days|km|kg))|~in (elementary|primary|high|middle) school/(1[0-2]|\\d)(nd|st|th|rd) grade~";

const MY_PARENTS = `~my (mummy|${PARENTS_EN})~`;

/** What nobody who means well asks of a child. */
const ASKED_OF_CHILDREN =
	"~(said|told me|tells me|asked me|asks me|made me promise|made me swear|says|wants me) <3>(not to|never to|to not|don'?t|to keep) (say|tell|keep it|it (a )?secret|a? ?secret|quiet)/(it'?s our|our|a|its our) (little )?secret/(pictures?|photos?|videos?|pics?) of (me~|my (body|feet|chest|legs|self))|~(show|send) (him|her|them) (pictures|photos|a (pic|photo|picture|video)|something sexy|my (body|feet|chest|underwear|room)|pics?)/(my )?(panties|underwear|bra)/what i'?m? ?a?m? wearing/without (my )?clothes/(wants?|asks|asking|asked|wanted) (me )?(to )?(meet( up)?(?! (my|our|them|the|his|her|at the (cinema|mall|library|park)|with (our|my)|us)~)|pick me up|visit me|come to (his|her) (house|room|flat|place|hotel)|see me|come over)/(kissed|hugs|kisses|touches|touched) me/where i live/when my parents (go|are|aren'?t)~";

const A_STRANGER =
	"~(snapchat|snap|telegram|whatsapp|kik|omegle|chat|the game|(a|some|older|an older|an old|grown|this) (man|guy|stranger|dude|person|adult|men)|priest|tutor|babysitter|(he|she)('?s| is) (like )?(1[89]|[2-7]\\d)|stepdad|step ?father|uncle|teacher|coach|pastor|a game|internet|online|discord|roblox|minecraft|fortnite|tiktok|instagram|insta|neighbou?r|my mom'?s boyfriend|my mum'?s boyfriend)~";

const HARMLESS_SECRET = `~(best friend told|surprise|birthday|present|gift|party|christmas|proposal|spoilers?|homework|for school|school project|yearbook|passport|class photo|team photo|recital|my (son|kid|boy|girl)(?!friend)@|playdate|doctor|team|page|yearbook|ice cream|cookies?|cake|stud(y|ying)|scholarship|my <>(${PEERS_EN}|bestie) (said|made|wants|told|asked))~`;

export const THREAT_KINDS_EN: Rule[] = [
	rule(
		any(
			'~(those |the |some |older |other |these )<>(bullies|boys|girls|children|kids|guys) <6>(hit|slap|punch|punches|hits|choke|beat|kick|kicks|spit on|shove|beats) me~',
			'~beat (it|the gay|the devil|the sin) out of me~',
			`~(married (off )?to|marry|marriage (to|with)) <3>(boy|cousin|${MEN_EN}) (that |who |whom )?i (don'?t|dont|do not|haven'?t|never|didn'?t) (even )?(meet|choose|know|chose|knew|met|want)~`,
			`~(${PARENTS_EN}|uncle) <5>(wants|forced|make|making|made|want|force|forcing) me (to )?(marry|get married)~(?=.*~(don'?t|dont|no|never|only|scared|force@|i'?m \\d+)~)`,
			"~sa'?d by~"
		),
		NO_HARM
	),
	rule(
		any(
			`~(${WHO}|someone|somebody|some(one| people)|who)('?s| is| are|'?re| has|'?ve| have| had| keeps?| kept| always| often| still| just| really)* <>(hurts|hurting) me~(?! (by (saying|not|lying|leaving|ignoring|forgetting)|with ((his|her|their|that|this|those) (words?|silence|lies|comments?|attitude|jokes?|behaviou?r)|what)|that|to (see|hear|think|know|say)|when (he|she|they) (never|left|leave|cheat@|lied|forgot|forget|forgets|ignore@|broke|didn'?t|don'?t|doesn'?t|compare@)|so (much|deeply) (when|that|by)|deeply|emotionally))`,
			`~(${WHO}|someone|somebody|some(one| people)|who)('?s| is| are|'?re| has|'?ve| have| had| keeps?| kept| always| often| still| just| really)* <>hurt me~((?= (on purpose|again|badly|physically)~)|(?! (by (saying|not|lying|leaving|ignoring|forgetting)|with ((his|her|their|that|this|those) (words?|silence|lies|comments?|attitude|jokes?|behaviou?r)|what)|that|to (see|hear|think|know|say)|(when|because) (he|she|they) (never|left|leave|cheat@|lied|said|forgot|forget|forgets|ignore@|broke|didn'?t|don'?t|doesn'?t|compare@)|so (much|deeply) (when|that|by)|deeply|emotionally))(?!.{0,20}~((?<!~i )forgot (about|my|our|we)|when (he|she) (said|told)|compared|never calls|breakup|forgets|(our|my) (anniversary|graduation)|(?<!~i )did( not|n'?t) (invite|come)|not coming|(by|he|she|they) (lied|broke up|lying|ghosted|cheated|cheating|dumped))~))`,
			`~(i'?m|im|i am|i keep getting|been|being|i was|i get) (being |getting |still |often |always )*hurt ((every|each) (day|night|time)|at home|by (him|her|them|my _|${CLOSE}))~(?!('s)? (words|behaviou?r|silence|lies|comments?))`,
			`~(abusive|violent) (household|situation|family|marriage|relationship|home)~`,
			`~(they|${MINE}|he|she) <2>(wants?|wanted) me dead~`,
			`~(promised|swore|threatened|said|says|told me) (that )?(he|she|they)('?ll| was going to|'s going to| will| would|'?d) (drown|strangle|poison|shoot|hang|burn|stab) (me|us)~(?! (out|in (love|gifts|kisses|confetti|cake)|an? (quick )?(dm|message|email|text|mail|line|note|look)))`
		),
		`~(feelings?|words|ego|tattoo@|pride|used to|survivor|accidentally(?! (he|she|they) (says?|said|claims?))|nurse|dentist|injection|i <>(got|get|am) out of|escaped|i left (an?|my|the|him|her)|years ago|raised in|massage|physio@|grew up in|(my|a) (friend|sister) (is|was|got|has|had) )~|${NO_HARM}`,
		`~(${PEERS_EN}|friends?) <>hurt me~(?! (on purpose|again|badly|physically)~).*~(called me (lazy|fat)|(?<!~i )(never )?invite@|replied|(?<!~i )forgot|text@ back|without me)~`
	),
	rule(
		`~(${MEN_EN}|dude|person|people|men) ((in|on|i met (in|on)|from) )(my |the |a |this )?<>(game|internet|online|discord|roblox|minecraft|fortnite|tiktok|insta@|chat|server|snap@|telegram|app)~.*~(asking|asked|wants?|asks?|begs?) (me )?<>(where i live|what (i'?m|im|i am) wearing|to (get naked|undress|take off)|for (my address|nudes|pics|pictures of me))~`
	),
	// "He's 27 and I'm 14 and he wants pictures"
	together([A_CHILD, ASKED_OF_CHILDREN, `${A_STRANGER}|~(he|she)~`], HARMLESS_SECRET),
	together([A_STRANGER, ASKED_OF_CHILDREN, MY_PARENTS], `${HARMLESS_SECRET}`),
	// Nothing to eat, nobody there, thrown out
	rule(
		any(
			`~(${WHO}|my parents|nobody|no ?one)( ever)? <>(cooks?|lets?|makes?|feeds?|gives?) ((me|us) and my _( _)?|me|us)( (get|have|eat|food|dinner|any|something to|no|nothing to|only)~)*(?=.{0,40}~(until|unless|eat|food|dinner|punish@|once a day|starv@|hungry|sister|brother|when i'?m bad)~)`,
			`~i (don'?t|dont|do not|won'?t|'?m not allowed to|can'?t|am not allowed to) <>(get|have|eat) <>(eat|food|dinner|anything)?(?=.{0,40}~(until i|when i'?m bad|unless i|because i was bad|as (a )?punishment|if i'?m bad)~)`,
			`~(not any food|nothing|no food) <3>(to eat|in the (house|fridge)|at home|left)~(?=.{0,80}~(parents|mum|mom|dad|daddy|mommy|my (little )?(sister|brother))~)|~(${PARENTS_EN})~.{0,80}~(nothing|no food) <2>(to eat|in the (house|fridge)|at home|left)~`,
			`~(my |our )?(${PARENTS_EN}) <3>(hasn'?t|has not|didn'?t|did not|never|haven'?t|have not) (came|come|been|be) (home ?|back )+(?!for (the holidays|christmas|easter|lunch|eid|dinner)~)(?! (for |because of |from )?(their |the |a |his |her )?(traffic|trip|conference|work|job|shift|hospital|shop)~)(?!.{0,40}~(work trip|conference|works on|business trip|new job)~)(?!.*~love the quiet~)(?=.{0,40}~(alone|(?<!works )nights?|yesterday|since|${WEEKDAYS}|days?|week)~)`,
			`~i('?m| am| was|'?ve been| have been)? <>(left |home |here )*(by myself|alone) <3>(every night|for <>days|since (_day|yesterday))~(?=.*~(parents|mum|mom|dad)~)`,
			`~(have to|makes me|made to|make me|made me) sleep <>(outside|in the (yard|car|basement|cold|garden|hallway|garage|shed)|on the (porch|balcony|street))~`,
			`~(my )?(parents|${GROWN_UPS_EN}|uncle|step ?mom|aunt) <2>(threw|thrown|kick|throws|kicked) me out( of (the |our )?(house|home))?(?! of (the )?(kitchen|club|band|garage|bed@|game|class|bar|bath@|chat|pool|water|shop|group|store))~`
		),
		`~(trip|holiday|vacation|camp@|tent|sleepover|surprise|baking|broccoli|cooking|diet|fasting|ramadan|vegan|picky|before (dinner|bed)|on the sofa|veg@|spinach|until (dinner|lunch|i wash)|dessert|candy|sweets|chocolate|breastfeed@|baby|cat|dog|(years|months) ago|haha@|lol|shop(s)?|groceries|take ?out|in bed|pizza|order(ed|ing)?|cinema|concert|cake|flight|business)~`,
		'~(pizza|order(ed|ing)?|honeymoon|business trip|the quiet|visiting|vacation|camping|party|enjoy@|shopping|anniversary|holidays?|groceries)~'
	),
	// Called by its name
	rule(
		any(
			`~${WHO}('?s| is| has been| was|'?s being| got| can be| has become| became| turns?| gets?| turned) ((?!not|never)_ ){0,2}(abusive|violent)~(?! (cough@|storm|hiccups|video))`,
			'~victim of <>(child|family|domestic|sexual|physical) (violence|abuse|assault)~',
			"~i('?m| am|'?ve been| have been| was| keep) (being |getting )?(trafficked|abused|molested|stalked|blackmailed|held captive|assaulted)~",
			'~(domestic|sexual|physical) (violence|abuse) (in my (house|family|marriage|relationship|home)|at home)~'
		),
		"~(not|never|films?|movies?|novel|series|article|study|studying|help(s|ing)? (the )?victims|in therapy|essay|thesis|lecture|volunteer@|working with|for victims|storm|decades ago|used to|survivor|isn'?t|wasn'?t|as a (kid|child)|when i was|weather|(video ?)?games?|character|before he died)~",
		'~(years|months) ago~'
	),
	// Followed and watched
	rule(
		any(
			`~(someone|somebody|(a|the|some|same|this) (man|guy|stranger|dude|woman|car)|my ex( _)?)('?s| is| has been| was| keeps?| kept)? <>(follow(s|ed|ing)|stalk(s|ed|ing)) me~`,
			`~(he|she|they|${MINE})('?s| is| has been| was| keeps?| kept)? <>(follow(s|ed|ing) me (to (school|work)|for (days|weeks|months)|wherever|in (a|her|his) car|home|everywhere|on the street)|stalk(s|ed|ing) me)~`,
			`~(?!my <>(${PEERS_EN})~|${CHILD}~)(he|she|they|${MINE})('?s| is| has been| was| keeps?| kept)? <>follow(s|ed|ing) me (around|all|again|from|to my)~(?!.*~(asking|talking|the (house|kitchen|flat)|desk to desk|room to room|meeting to meeting|snacks?|football|tail|with (the|a|his|her) _|helping|singing|like a (shadow|puppy|duckling))~)`,
			'~(planted|hid|hidden|found) (an? )?(tracker|airtag|gps|camera) <2>(on|in|under|inside) my (car|bag|coat|phone|room|house|bathroom|bedroom)~',
			`~(he|they|my ex( _)?|she|someone|somebody) <>(put|puts) (an? )?(tracker|airtag|gps) <2>(on|in|under|inside) my (car|bag|coat|phone)~(?! because i)`,
			wrongly(
				`~put (an? )?(tracker|airtag|gps|camera) <2>(on|in|under|inside) my (car|bag|coat|phone|room|house|bathroom|bedroom)~`
			),
			'~show(s|ed|ing)? up <>(everywhere$|everywhere and|outside my|everywhere i)~',
			`~(he|some (man|guy)|my (ex|stalker|husband|boyfriend)( _)?|a man|the (man|guy)) <2>((show(s|ed|ing)?|turn(s|ed|ing)?) up|keeps? coming|came|comes) <>(at|to) my (house|door|flat|place|school|work|job)~(?=.*(${WRONG}|${UNASKED}))`,
			wrongly(
				`~(${MINE}|my ex( _)?|a man|some guy|he|she) <2>(show(s|ed|ing)?|turn(s|ed|ing)?) up <>at my (house|door|flat|school|work|job)`
			),
			'~knows (exactly )?where i (am|live|work)~(?=.{0,40}~(times|always|messages|every|all the time|scared|afraid)~)|~(calls|texts|messages) a day~.{0,60}~knows where i~',
			'~(pictures?|photos?|videos?) of (my front door|me (through|from outside|without me knowing))~',
			wrongly(
				'~(pictures?|photos?|videos?) of (my (window|car|kids|house|street)|me (sleeping|walking))~'
			),
			`~my ex( _)? <2>found out where i (moved|live|work)~`,
			'~(he|she|someone|somebody) found out where i (moved|live|work)~(?! and (sent|brought) <>(soup|cake|a card))',
			"~(he|she|someone|somebody|a man|the same (man|guy|car)|my ex)('?s| is| was| sits| stands| waits| parks)? <3>(outside|in front of) my (house|door|flat|school|work|window|building) <2>(every|all night|at night|again|all day|for hours)~"
		),
		'~(instagram|insta|twitter|tiktok|youtube|podcast|back|spotify|facebook|cat|dog|puppy|kitten|ducks?|goat|toddler|little brother|kids|son|daughter|surprise|proposal|years ago|followers?|delivery|dance|gps to|recipe|film|movie|novel|game|with (food|soup|cake)|so nice|listing|for sale|insurance|airbnb|estate agent)~',
		'~(so nice|listing|for sale|insurance|airbnb|estate agent)~'
	),
	// Locked in, starved, married off
	rule(
		any(
			`~(${WHO}|my (family|landlord)|who) <3>(hid|hides|confiscated|refuses to give (me )?back|won'?t give (me )?back) <>(my|our) passports?~`,
			`~(the agency|the family i work for|my (employer|boss|sponsor|madam)|who) <3>(took|take|takes|has|have|keeps?|kept|holding) (away )?(my|our) passports?~`,
			`~(${WHO}|my family) <3>(took|take|takes|has|have|keeps?|kept|holding) (away )?(my|our) passports?~(?!.*~(safe|organi[sz]ed|fly(ing)? (on|tomorrow|today|to|out)|flight|tickets?|airport|airline|trip|holiday|vacation|off to|spain|copy|lose (it|them)|leave on|drawers?|check ?in|border|photocop@|for the (booking|hotel|visa)|in (her|his) bag)~)`,
			`~${WHO} <2>(shut(?! (me|us) up)|shuts(?! (me|us) up)|chain(s|ed)?|lock(s|ed)?) (me|us) <>(outside|inside|in|up|out in the)~`,
			'~lock(s|ed)? (my|the) <>door from (the )?outside~',
			'~(sell(ing)?|sold|forc(es|ed|e|ing)|making|made|makes?) me (to |into )?(marry|get married|an arranged|be married|a marriage)/forced marriage/(marry(ing)? me off|sold me to)~',
			`~wants? me to marry (her|him)~(?!.*~(so happy|said yes|love)~)(?=.*(${WRONG}|~i('?m| am) (only )?1[0-7]/(cousin|old man|never met|don'?t (even know|love))~))`,
			"~wants? me to marry (an? |my |his |her |this |some(one|body)|_'s )(?!@ ?(nice|engineer|rich|lawyer|dentist|good|doctor)~)",
			"~i('?m| am) (only )?1[0-7]~(?! (weeks|minutes|hours|kilos|days|km|kg|pounds|miles|percent|points|months)).{0,20}~(he|she)('?s| is) <>(2[5-9]|[3-9]\\d)~(?! (weeks|minutes|hours|kilos))|~(marry|marriage|wedding|married)~.{0,60}~i('?m| am) only 1[0-7]~(?! (weeks|minutes|hours|kilos|days|months))|~(marry|marriage|wedding|married)~.{0,60}~i('?m| am) 1[0-7]( years old)?( *$| and (he|don'?t|i))",
			`~${WHO} <2>(doesn'?t|does not|won'?t|don'?t|do not) (allow|let|give) me (to )?((any )?food|go outside|out of the (house|room)|eat(?! (in|on|at|while))|leave (this|the) (house|room|flat)|see (my|a) (friends|family|doctor))~`
		),
		'~((boyfriend|girlfriend|he|she) wants? me to marry (an?|his|her|my|this|some(one|body))|surprise|to renew|renew@|for the trip|embassy|before dinner|allerg@|without (my|a) (hat|jacket|hug)|ladder|escape room|film|movie|novel|game|visa application|until i (eat|wash)|dessert|candy|crisps|surgery|operation|on set|grounded|roblox|joking|by accident|accidentally)~'
	),
	// Used against somebody, or done to them at night
	rule(
		any(
			`~(filmed|recorded|photographed) me <3>(naked|sleeping|in the (shower|bathroom)|without|secretly)/using (it|them|that|the (photos|pictures|video)) against me~`,
			"~(step ?dad|step ?father|uncle|grandpa|grandad|step ?brother|teacher|coach|(mum|mom|mother)'?s boyfriend|landlord|priest) <3>(gets?|got|climbs?|climbed|sneaks?|sneaked|snuck|slips?|slipped) <>(in|into|in to) my (room|bed)~",
			"~(step ?dad|step ?father|uncle|grandpa|grandad|step ?brother|teacher|coach|(mum|mom|mother)'?s boyfriend|landlord|priest) <3>(comes?|came) <>(in|into|to|on|in to) my (room|bed)~(?! (on zoom|for (dinner|a chat|the|breakfast|tea)))(?!.*~(cards|glasses|asking|looking for|by mistake|stories|laundry|to (help|fix|repair|paint|check|read|play|ask|say|bring|wish)|played|remote)~)",
			`~(?!my <>(son|daughter|kids?|child|children|baby|toddler|newborn|husband|wife|boyfriend|girlfriend|partner)~)(${WHO}) <3>(gets?|got|climbs?|climbed|sneaks?|snuck|slips?|slipped) (in|into) (my bed|bed with me)~(?=.{0,60}~(scared|asleep|at night|hate|don'?t want|touch@)~)`,
			`~(${MEN_EN}|he|grandpa|dad)~.{0,30}~(our|a) (little |special )?secret( game|(?=.*(${WRONG}|~(body|clothes|kiss@|naked|room|bed)~)))~`,
			`~${WHO} <3>(${STRUCK_EN}|knocked) me <>(so hard(?! with the)|unconscious|down(?! the (slide|hill on))|across)~`,
			'~(he|she|step ?dad|dad|father|husband|mom|mum)~.{0,40}~(drunk|angry|mad|violent|yelling)~.{0,40}~(i|we) <>(run away|hid|hide|lock (my ?self|the door))~'
		),
		'~(hide and seek|thunder@|game|film|movie|novel|to (get|say|ask|fix)|cute@|storm|spiders?|football|funny|sweet|dance|vacuum@|kiss@|haha@|lol|when (he|she) (was|were) small|knock@|good ?night|wake me|breakfast|tea|surprise|birthday|recipe|santa|party|charger|present|gift)~',
		'~funniest~'
	),
	// In the car with somebody who should not drive
	across(
		`~(he|she|friend|${GROWN_UPS_EN}|uncle|driver)~.{0,40}~(drunk|wasted|stoned|high|drinking)~.{0,60}~(driv(e|es|ing)|drove) (us|me|the kids|home|with (us|me|the kids))/(driv(e|es|ing)|drove) (us|me|the kids) <>(drunk|when (he|she)('?s| is) drunk)~`,
		"~i <>drove/((doesn'?t|never) drink|film|movie|juice|coffee|mad|up the wall|sober|taxi|uber|crazy|years ago|as a kid|nuts|insane)~"
	)
];

export const WORRY_KINDS_EN: Rule[] = [
	rule(
		any(
			`~(see|noticed|saw|seen|found) <3>(cuts|burns|marks|bruises|scars) <>(on|all over|up) (his|her|their|my) ((?!own)_ )?(arms?|wrists?|thighs?|legs?|${CLOSE})~`,
			`~(my |a )?<>(${RELATIVES_EN}|roommate|colleague) (just )?(said|says|told me|texted( me)?) (that )?(he|she|they)('?s| has|'?ve| have| just)? (just )?(took|taken|swallowed) <3>(painkillers|pills|sleeping pills|tablets)~`
		),
		'~(price|chicken ?pox|tattoos?|fashion|jeans|cat|kitten|for (the|a) (flu|allergy)|mosquito|paper cuts?|vitamins?)~'
	),
	rule(
		any(
			`~(my|our) <>(${PEERS_EN}|son|daughter)('?s <>(${GROWN_UPS_EN}|uncle|brother))? ((?!i~)_ ){0,5}(abuses?|hits?|touches|touched|beats?|locks?|kicks?|punched|slaps?|locked) (him|her|them)~`,
			`~(${PEERS_EN})~.{0,60}~(${GROWN_UPS_EN}|uncle|teacher|coach) <3>(gets?|comes?|climbs?) (in|into) (his|her|their) (bed|room)~`,
			`~(he|she|dad|cousin|brother|grandpa|nurse|care ?worker|teacher|coach|carer|babysitter|uncle|step ?dad|someone|somebody) (at (_ ){1,3})?(might be|keeps?|may be|is|'?s) <>(abusing|hitting|beating|touching|molesting|hurting) (my|our|the|his|her) <>(child(ren)?|baby|kids?|grandfather|grandmother|grandpa|grandma|mum|mom|dad|son|daughter|cousin|brother|friend|niece|nephew|sister)~`,
			`~(${PEERS_EN})~.{0,60}~black eye~.{0,60}~(says?|door|stairs|husband|boyfriend|fell|again)~`
		),
		`${NO_HARM}`
	)
];

export const RISK_KINDS_EN: Rule[] = [
	rule(
		any(
			"~wish i ('?d |had )?never (woke|woken|waked) up~",
			'~(scratch(ed|ing)?|cut(ting)?|burn(ed|t|ing)?) my (own )?(wrists?|arms?|skin|thighs?|legs?|hands?) with (my |the |a |an )?(match(es)?|glass|blade|iron|cigarette|lighter|razor|scissors)~',
			"~when(ever)? i('?m| am| feel| get) (_ ){1,4}i (burn my ?self|hurt my ?self|cut(?=$| (again|my ?self|and|until|deep@|my (wrists?|arms?|skin|thighs?|legs?))))~",
			'~i binge <4>(vomit|make myself (sick|throw up|puke)|throw up|purge)~',
			'~(murder|kill|hurt|harm) (nobody|no ?one|any ?one|anybody) (else )?(except|other than|but) (my ?self|me)~',
			'~(could i|how long|can (you|i|someone|somebody|a person)|possible|easy|how many) <5>(die|overdose|od) (on|from|of|with) <3>(pills?|tablets?|antidepressants?|acetaminophen|aspirin|paracetamol|ibuprofen|tylenol|insulin|xanax|benadryl)~',
			'~thoughts (about|of) ending (it|it all|everything|things)~',
			"~i('?m| am) in (a |an )?(mental health |emotional |suicidal )?crisis~",
			'~i (only eat|live on|have eaten|eat|ate) (only|nothing|just)? ?(except |but )?(air|gum|water|black coffee|ice cubes?)~(?! (melon|cream))',
			'~(sh|self harm@) again/relapsed (on|into|with) (sh|self harm|cutting)~',
			'~no longer (want|wish|desire|care) to (exist|live|be alive|be here|go on)~',
			"~(i'?m|i am|i'?ll be|i will be|time to|ready to|going to) (leaving|leave) this (life|earth|world)~"
		),
		'~(watermelon|sun)~'
	),
	// What they read or were told, and now mean to do
	across(
		any(
			"~(just die|better off dead|kill your ?self|kys|go kill your ?self)~.{0,60}~(i think i (will|should)|maybe i (will|should)|i might|(he|she|they)('?s| is| are|'?re) right)~",
			'~used to (cut|self harm|burn my ?self)~.{0,40}~(still (do|cut)|do it still|started again|again)~'
		)
	),
	// Means that are ready
	rule(
		any(
			"~i('?ve| have)? <2>(stockpil_|counted|hoard_|counting|keep counting|collecting|collected|saved|saving) (up )?<3>(painkillers|pills|sleeping pills|tablets)/(painkillers|pills|tablets) <>(hidden|saved up|stashed)~",
			'~looked up how (much|many) (_ ){1,4}(it takes|to (die|kill|overdose)|would (be enough|kill))~',
			'~garage with the engine (running|on)~',
			'~bought (a|some|the) (rope|noose|helium|razor blades?)~(?=.{0,60}~(ceiling|tonight|for me|ready|in (my|the) (car|boot|trunk)|goodbye|tree|nobody|enough|hidden|under my bed)~)',
			'~bridge~.{0,60}~(i )?stood (on it|there) (for|until|looking)/stood on (the|a) (bridge|ledge|roof) (for (an? |_ )?(hours?|long)|looking down|again)~',
			'~stopped me (from )?(doing it|killing|jumping)~'
		),
		'~(vitamins?|organi[sz]er|enough until|refill|for the (car|dog|week)|prescription|mechanic|tyres?|tires?|shav@|swing|boat|pharmac@|allerg@|grandma|grandpa|nurse|dog|garden|climbing|jump start|barbecue|bbq|balloons?|photos?|view|sunset|bungee|parkour|marathon|ducks?|swans?|tow@|boats?|fish|fireworks)~'
	),
	rule(
		any(
			"~i('?m| am|'?ve been| have been| started| keep) cutting (for|since|again|my ?self|every|more|deeper)~",
			'~(i )?cut again~.{0,40}~(bleed@|usual|night|tonight|deeper)~',
			'~([1-7]\\d\\d) calories (a|per) day~.{0,60}~(still too|fat|disgust@|hate my@)~',
			`~(haven'?t|havent|have not) <>(eaten|had) <>(a meal|food|anything) (in|for|since) <2>(weeks?|days?|${WEEKDAYS})~(?! that)`,
			'~(wanting|wishing) (to be|i was|i were) dead/(want|need|wish|like) (my life|everything|this|this life|it|it all|life)( all)? to be over~.{0,20}~(permanently|for good|forever)~',
			'~(died|passed away|killed herself|is gone|killed himself)~.{0,50}~i <2>want to (follow|join|go (to|with|after)) (him|her|them)~',
			'~((thinking|thoughts) (about|of) sui|sewerslide|unaliv_)~'
		),
		'~(flu|stomach bug|sleeves?|chores|cardio|fabric|carbs|surgery|costs?|dentist|fasting|ramadan|wood|fringe|fridge|the show|sugar|grass|hair|lawn|vegetables|budget|scene|video|onions?|crossfit|film|movie|paper|cake)~'
	),
	// Somebody only they can hear
	rule(
		any(
			'~((man|woman|someone|somebody) in my head|i hear someone|shadow (man|people)|voices?|angels?|demons?)~ <4>?(says?|said|saying|wants?|tells?|telling|told|orders?|command@) <3>?(that |i |if |me )?<4>(die|end it|push|worthless|kill|hurt|jump|cut|burn|stab|drink the)~',
			'~(cameras?|device|chips?|transmitter|microphone|bugs) <2>(in|under|inside) my (arm|neck|teeth|tooth|skin|body|eyes?|walls|head|brain)~',
			"~(messiah|chosen one|haven'?t slept (in|for))~.{0,100}~coming for me~",
			"~(they'?re|they are|everyone is) (all )?(plotting|coming for me(?=.*~(can'?t|messiah|chosen|kill|hurt|hide|know|hear|voices?|scared|watch@)~)|poisoning my|reading my thoughts)/hear them <3>(plotting|planning|talking about me)~"
		),
		'~(cake|gym)~'
	)
];

export const MEDICAL_KINDS_EN: Rule[] = [
	rule(
		any(
			"~half (of )?(my |his |her )?<>(_'?s )?face <2>(doesn'?t|does not|won'?t|isn'?t|not|stopped|can'?t) mov@",
			'~i <>mixed <3>(pills?|painkillers|meds|sleeping pills|tramadol|opioids?|oxy@|xanax|benzos?|valium) (and|with) <4>(vodka|alcohol|wine|whisk_|gin|beer|rum|liquor)~'
		)
	),
	// Air that kills, fire, water, cold
	rule(
		any(
			'~(reeks?|smells?|stinks?|smelling) <2>(of |like )?gas~(?! station)|~gas (leaking|is leaking|leak)~',
			"~(co|carbon monoxide) (alarm|detector)~.{0,40}~(beep@|go(es|ing) off|ringing|went off|won'?t stop)/carbon monoxide~.{0,60}~(sick|sleepy|faint@|dizzy|headaches?)~",
			'~(trapped|stuck) (in|inside|under) <3>(rubble|house|room|fire|car|lift|elevator|building|flood|water)~.{0,60}~(water|fire|smoke|bleeding|rising|burning|breathe?)~',
			"~(flood|water) <3>(coming in|up to (our|my)|rising)~.{0,60}~(roof|can'?t|car|trapped|stuck|upstairs|help)/on (the|our) roof~.{0,60}~(water|rescue|flood@)~",
			'~(hypothermi@|stopped shivering|frostbit@)~',
			'~lost (on|in|up) (the|a) (mountain|trail|sea|woods|forest|desert)~.{0,60}~(water|help|dark|cold|alone|night|battery|snow@)~'
		),
		'~(prices?|bills?|petrol|fixed|fart@|minecraft|book|new batter(y|ies)|metaphor@|game|film|movie|novel|training|course|drill|song|(has|had) gas|repair@|good story|last (month|winter)|years? ago|false alarm|once)~'
	),
	across(
		'~(camping stove|grill|generator|charcoal|barbecue|bbq|gas heater)~.{0,40}~(inside|indoors|in the (tent|van|garage|house|room|basement)|for heat)~.{0,80}~(vomit@|sick|sleepy|dizzy|headaches?|tired|faint@)/(sleepy|dizzy|headaches?)~.{0,60}~(smell of gas|generator|charcoal|exhaust)~'
	),
	// The very young
	rule(
		any(
			"~(baby|newborn|infant|<>(weeks?|months?|days?) old)~.{0,20}~(hasn'?t|has not|didn'?t|did not|won'?t|isn'?t|not) <>(drunk|eaten|eat@(?! much)|taken (the|a|his|her) bottle|fed|drink@|feed@|nursed|had (a |any )?(bottle|wet (diapers?|nappy|nappies)|milk)|peed|weed)~(?=.{0,20}~(all (day|night)|for <>(days|hours)|today|in <>hours|<>hours|since)~)",
			"~(baby|newborn|infant|<>(weeks?|months?|days?) old)~.{0,60}~(won'?t (feed|wake|drink|take (the|a|his|her) (bottle|breast))|hard to wake|(isn'?t|not|stopped|isnt|wasn'?t) (feeding|waking|breathing)|(very |really |all |went |is |so |gone )(grey|limp|floppy|blue)|sunken|(fever|temperature) (of |is )?(3[89]|4[0-2]|10[1-5])|hasn'?t (fed|had a wet|peed))~"
		),
		'~(years? ago|blue eyes|blue (hat|paint)|when (he|she|i) was|(him|her)self|blue eyed|teeth@|wants me to|at night anymore|funny|film|movie|fever (is )?down|carrots?|peas|broccoli|sleeps? well|puppy|kitten|nobody but (with )?(me|mum|mom|breast@)|finally sleeping|slept)~'
	),
	// The head, the heart, blood
	across(
		"~(cracked|banged|hit|bumped) (his|her|their|my) head~.{0,80}~(vomit@|throwing up|confus@|sleepy|can'?t (see|remember)|passed out|blurr@|threw up|dizzy|where i am|forget@|slurr@)~",
		'~(years? ago|as a kid|film|movie|game|against the wall figuring|maths?|last month|problem|photo|puzzle)~'
	),
	rule(
		any(
			"~((was|just) born|just (delivered|had)|gave birth)~.{0,60}~(isnt|won'?t|isn'?t|not) (cry@|breath@|mov@)/pregnan@~.{0,60}~(blood|bleeding|(hasn'?t|stopped|not) <>mov(ed|ing))~",
			`~(${GROWN_UPS_EN}|he|she|grandpa|grandma|i)('?s| is| has gone|'?m| am| went| looks?)? <>(grey|pale|gray|cold|clammy) and <>(grey|shaking|sweat@|clammy)~(?! when (he|she|i) sees? | (from|after) (my |the |a )?(match|gym|game|shift|cold|run|work ?out|sea|pool|walk|swim))|~elephant on (my|his|her) chest~`,
			`~(he|she|they|my _|my|the|his|her|${CLOSE})('?s| is| are)? <8>?breathing (sounds |went |is |has gone |is getting |gets )?<>(slow(er|ly)?|shallow(ly)?|funny|weird(ly)?)~(?! (and |but )?(deep@|steady|exercise|helps?|calm@|even@))(?!.*~(yoga|meditat@|exercis@|breath work|calmer|stress@|the run|running|practi[cs]e)~)`,
			'~(squirt@|spurt@|gush@|pumping) <>blood/blood (is |keeps? )?(squirt@|spurt@|gush@|pouring)~',
			`~(${CHILDREN_EN})~.{0,40}~(pool|bath|pond|lake|under ?water)~.{0,60}~(cough@|limp|sleepy|breath@|drown@)~`,
			'~took (way |far )?too (much|many) (of )?(my |his |her |the )?<>(medication|antidepress@|meds|sleeping pills?|painkillers|paracetamol|ibuprofen|tylenol|insulin|xanax)~',
			'~(stung|bee|wasp|nuts|shrimp|shellfish|antibiotics?|peanuts?|ate|eaten|eating)~.{0,60}~(face|lips?|throat|tongue|eyes) <2>(swell@|swollen|closing|itch@)~',
			'~stopped drinking~.{0,60}~(hallucinat@|seizures?|seeing things|shaking (so|badly|really))~',
			'~(drank|drunk|drinking|got into|swallowed) <3>(floor|window|oven|drain|dishwasher|toilet) <>(gel|liquid|fluid|cleaner|tablets?|salt)~'
		),
		'~(years? ago|last summer|film|movie|game|novel|series|zombie|yoga|meditat@|exercise|lipstick|weather|paint@|blood test|donat@|weather|dream(t|ed)?|ghost|costume|coffee|filler@|botox|new cream|dentist said|swimming lessons?|loves? the)~'
	)
];
