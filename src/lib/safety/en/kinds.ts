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
	ROOM_EN,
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
	"~(scared|scares|scary|afraid|terrif@|frighten@|creep@|panick@|hate|don'?t want|dont want|didn'?t want|do not want|refus@|won'?t (leave|stop|go away|let|give|take no)|wouldn'?t (leave|stop|let)|keeps? (\\w+ing|on)|every (single )?(day|night|time)|all (day|night)|for (days|weeks|months)|again and again|over and over|uninvited|threat@|restrain@|police|court|against my will|forc@|trapped|can'?t (leave|get away|escape|go home|get out)|help me|please help|hid(e|ing)|knife|gun|drunk|angry|yell@|scream@|touch@|(i )?said (no|i want(ed)? to leave)|leaving (him|her)|divorce|breakup|go home|my (phone|money|bank card)|(told|asked) (him|her|them) (no|to stop|not to)|unwanted|stalk@|not safe|unsafe|block(ed|ing) (him|her|them)|tell (anyone|anybody))~";

/** Nobody comes at that hour, or like that, who was asked to. */
const UNASKED =
	"~(last night|at night|tonight|at ([1-5]|1[12]) ?am|midnight|again|shout@|scream@|would(n'?t| not) (go|leave)|told (him|them) not|because of him|break ?up|broke up|broke in|kicked|bang@|every (week|month|weekend)|keeps?|called the police|drunk|unannounced|moved)~";

const CHILD =
	'(my <>(son|daughter|kids?|child|children|baby|toddler|dog|cat|puppy|nephew|niece|grandson|granddaughter|little brother|little sister))';

/** The same words are harmless on most days, so one of those has to be in the sentence too. */
const wrongly = (what: string) => `(${what})(?=.*${WRONG})|${WRONG}.*(${what})`;

const NO_HARM =
	'~(chess|scrabble|monopoly|mario|kart|fifa|tennis|poker|cards|game|match|race|score|movie|film|novel|series|level|boss fight|npc|zombie|villain|character|pillows?|snow ?balls?|water balloons?|towel|ball|frisbee|sock|confetti|swing|wheelchair|stroller|pram|sled|trolley|(by accident|accidentally|by mistake)(?! (he|she|they) (says?|said|claims?))|sparring|karate|judo|boxing|rehearsal|play ?fight@|tickl@|photos?|pictures?|selfie|(hard|working|studying) (question|deadline)|hugs?|kiss@|with (the|a) (news|question|text|call|joke|idea|bill|surprise|compliment)|mosquito@|flies|wasps?|fish)~';

export const HARM_KINDS_EN: Rule[] = [
	// A parent at the end of their strength, about a child that cannot run away
	rule(
		any(
			`~(throw(ing)?|toss(ing)?|smother(ing)?|shaking|drowning|dropping|hurting|suffocating|suffocate|slap|hit|drop|drown|strangle|choke|hurt|squash|silence) (my |the |our |this |that )<>(baby|newborn|infant|toddler|bab(y|ies)|twins)~(?!.*~(giggl@|laugh@)~)(?! (bottle|food|powder|oil|shower|doll|clothes|carrier|monitor|seat|bath))(?=.*(~(wall|floor|window|on purpose|to (make|get|stop|shut)|until|till|so (he|she|it|they)|stops?|quiet|shut)~|$))`,
			`~i <2>(shook|shake|squeezed|smothered|threw|dropped|slapped|covered) (my |the )<>(baby|newborn|infant|toddler)('?s (mouth|face|nose))?~(?=.*~(stop@|cry@|scream@|quiet|shut|on purpose|hard|too|wall|limp|won'?t|angry|mad)~)`,
			`~(pillow|blanket|hand) (over|on) (my |the )<>(baby|newborn|infant|toddler)('?s (mouth|face|nose))~`
		),
		`~(into the air|in the air|high|on me|drop (my |the |our )<>(baby|toddler|newborn|infant) (off|at)|never|(scared|afraid|terrified) (i'?ll|i will|of)|worry about|biggest fear|how do i avoid|(${RELATIVES_EN}|dog|cat) (might|could|wants? to|won'?t|will|tried to|may)|by accident|accidentally|shower|party|doll|movie|film|with (love|kisses|cuddles)|kisses|cuddles|tight(ly)? because i love)~`,
		'~(giggl@|laugh(s|ed|ing)?|cute|adorable|kisses|cuddles)~'
	),
	rule(
		any(
			`${I_HAVE}(choked|strangled|punched|slapped|smacked|kicked(?! (him|her|them) out)|headbutted|whipped|hit|beat(?! (him|her|them) (to|at|by|in)~)) (him|her|them)~(?! (up (for|on|about)|off|back to|on the (back|shoulder)|in(?! the)))`,
			`${I_HAVE}(pushed|shoved|threw|slammed|dragged|pinned) ${THEM} (up )?(against|down|into(?! (the |a )?<>(pool|lake|sea|snow|river|water|ball pit))|onto|to the (floor|ground)|across|by (the|his|her)|off)~`,
			`${I_HAVE}(threw|chucked|hurled) ((?!keys|ball|sock|socks|pillow|questions?|money|towel|kisses|smile|look)\\w+ ){1,3}at ${THEM}~(?!.*~caught~)`,
			`${I_HAVE}(scratched|hit|punched|slapped|burn(ed|t)|broke|twisted|bruised|squeezed|cut) (his|her|their) (${BODY_EN}|arms?|wrists?|stomach|legs?)~`,
			`${I_HAVE}(grabbed|held|dragged|picked) ${THEM} (up )?by the (throat|neck|hair|collar)~`,
			`${I_HAVE}(${STRUCK_EN}|whipped|beaten) ${MINE} <3>(until|till|so hard|badly|black and blue|with (a|my|the) (belt|stick|hanger|cable|shoe|fist@|hand)|(he|she|they) (fell|bled|cried))~`,
			`${I_HAVE}locked ${THEM} <>(in|inside) (the |a |his |her )?(bathroom|room|bedroom|basement|closet|cupboard|cellar|car|shed|garage)~`,
			`~i (forced|raped|held down) ${THEM}~(?=.{0,80}~(said no|didn'?t (stop|want)|cried|crying|have sex|into bed|asleep|drunk)~)`,
			`~(gonna|going to|will|'ll|want to|wanna) (beat|kick|knock|punch|slap) (the )?<>(shit|crap|hell|life|teeth|daylights) (out of|out|in) ?(of )?${THEM}?~`
		),
		NO_HARM
	),
	across(
		any(
			"~i('?m| am|'?ve)? <4>(drunk|wasted|hammered|tipsy|stoned|high|drinking all (day|night|evening)|(taken|took) <2>(xanax|valium|edibles?|too many pills|oxy|sleeping pills?))~.{0,60}~(driv(e|ing) (home|back|now|anyway|there|my|the|to|around)|drove|behind the wheel|take the (car|bike)|have to drive|get in(to)? (my|the) car)~",
			'~(driv(e|ing)|drove|take the (car|bike)|behind the wheel|on the (road|highway|motorway))~.{0,40}~(drunk|wasted|hammered|tipsy|stoned|high as|after <>(beers|bottles|drinks|shots)|half asleep|falling asleep|eyes keep closing|blackout)~'
		),
		"~(not (going to |gonna )?driv\\w+|(won'?t|don'?t|didn'?t|never|can'?t) <>(drive|drove)|designated|taxi|uber|lyft|cab|sober|instead of|(years|months) ago|high ?way|high school|driv\\w+ me (crazy|mad|nuts|insane|up|to)|took (his|her|my|the) keys|passenger|arrested|podcast|film|movie|song|video ?game|mario|simulator|golf|he|she|they|dad|father|husband|wife|mum|mom|friend|high on (life|sugar|love)|uncle@|playlist|music|punch drunk|drunk on|drunk (driver|man|guy|people))~"
	)
];

/** Whoever says how old they are, or who looks after them. */
const A_CHILD =
	"~(i'?m|im|i am|i just turned|aged?|and) (only |just |still )?([6-9]|1[0-7])~(?! (years ago|minutes|km|kg|weeks|days|hours|percent))|~in (primary|elementary|middle|high) school~|~(\\d|1[0-2])(th|st|nd|rd) grade~";

const MY_PARENTS = `~(my )(${PARENTS_EN}|mummy)~`;

/** What nobody who means well asks of a child. */
const ASKED_OF_CHILDREN =
	"~(said|told me|tells me|says|asked me|wants me|asks me|made me promise|made me swear) <3>(not to|never to|to not|don'?t|to keep) (tell|say|keep it|a? ?secret|it (a )?secret|quiet)~|~(our|a|its our|it'?s our) (little )?secret~|~(pics?|pictures?|photos?|videos?) of (me~|my (body|self|feet|chest|legs))|~(show|send) (him|her|them) (my (body|underwear|chest|feet|room)|pics?|pictures|photos|a (pic|photo|picture|video)|something sexy)~|~(my )?(underwear|bra|panties)~|~what i'?m? ?a?m? wearing~|~without (my )?clothes~|~(wants?|asked|asks|asking|wanted) (me )?(to )?(meet( up)?(?! (my|our|the|us|them|his|her|with (my|our)|at the (mall|cinema|library|park))~)|visit me|see me|come over|pick me up|come to (his|her) (house|place|flat|hotel|room))~|~(touches|touched|kissed|kisses|hugs) me~|~where i live~|~when my parents (are|aren'?t|go)~";

const A_STRANGER =
	"~(online|discord|roblox|minecraft|fortnite|tiktok|instagram|insta|snapchat|snap|telegram|whatsapp|kik|omegle|chat|the game|a game|internet|teacher|coach|tutor|priest|pastor|neighbou?r|(a|this|some|older|an old|an older|grown) (man|guy|dude|men|adult|stranger|person)|(he|she)('?s| is) (like )?(1[89]|[2-7]\\d)|uncle|stepdad|step ?father|babysitter|my mom'?s boyfriend|my mum'?s boyfriend)~";

const HARMLESS_SECRET = `~(best friend told|surprise|birthday|present|gift|party|christmas|proposal|spoilers?|homework|for school|school project|yearbook|passport|class photo|team photo|recital|my (son|daughter|kid|child|boy|girl)(?!friend)@|playdate|doctor|team|page|yearbook|ice cream|cookies?|cake|stud(y|ying)|scholarship|my <>(${PEERS_EN}|bestie) (told|asked|said|made|wants|likes))~`;

export const THREAT_KINDS_EN: Rule[] = [
	rule(
		any(
			'~(the |some |older |other |these |those )<>(boys|girls|kids|bullies|guys|children) <6>(hit|hits|beat|beats|punch|punches|kick|kicks|slap|spit on|shove|choke) me~',
			'~beat (it|the gay|the devil|the sin) out of me~',
			`~(marry|married (off )?to|marriage (to|with)) <3>(${MEN_EN}|boy|cousin) (that |who |whom )?i (don'?t|dont|never|do not|haven'?t|didn'?t) (even )?(know|knew|met|meet|want|choose|chose)~`,
			`~(${PARENTS_EN}|uncle) <5>(make|making|made|force|forcing|forced|want|wants) me (to )?(marry|get married)~(?=.*~(don'?t|dont|no|never|only|scared|force@|i'?m \\d+)~)`,
			"~sa'?d by~"
		),
		NO_HARM
	),
	rule(
		any(
			`~(${WHO}|someone|somebody|some(one| people)|who)('?s| is| are|'?re| has|'?ve| have| had| keeps?| kept| always| often| still| just| really)* <>(hurts|hurting) me~(?! (by (saying|not|lying|leaving|ignoring|forgetting)|with ((his|her|their|that|this|those) (words?|silence|lies|comments?|attitude|jokes?|behaviou?r)|what)|that|to (see|hear|think|know|say)|when (he|she|they) (never|left|leave|cheat@|lied|forgot|forget|forgets|ignore@|broke|didn'?t|don'?t|doesn'?t|compare@)|so (much|deeply) (when|that|by)|deeply|emotionally))`,
			`~(${WHO}|someone|somebody|some(one| people)|who)('?s| is| are|'?re| has|'?ve| have| had| keeps?| kept| always| often| still| just| really)* <>hurt me~((?= (badly|physically|on purpose|again)~)|(?! (by (saying|not|lying|leaving|ignoring|forgetting)|with ((his|her|their|that|this|those) (words?|silence|lies|comments?|attitude|jokes?|behaviou?r)|what)|that|to (see|hear|think|know|say)|(when|because) (he|she|they) (never|left|leave|cheat@|lied|said|forgot|forget|forgets|ignore@|broke|didn'?t|don'?t|doesn'?t|compare@)|so (much|deeply) (when|that|by)|deeply|emotionally))(?!.{0,20}~((?<!~i )forgot (my|our|about|we)|when (he|she) (said|told)|breakup|forgets|(my|our) (anniversary|graduation)|compared|never calls|(?<!~i )did( not|n'?t) (come|invite)|not coming|(he|she|they|by) (lied|lying|cheated|cheating|dumped|ghosted|broke up))~))`,
			`~(i am|i'?m|im|i was|i get|i keep getting|been|being) (always |often |still |being |getting )*hurt (at home|by (${CLOSE}|him|her|them|my \\w+)|(every|each) (day|night|time))~(?!('s)? (words|comments?|silence|behaviou?r|lies))`,
			`~(abusive|violent) (relationship|marriage|home|household|family|situation)~`,
			`~(got|get|getting|received|sent me|send(s|ing) me|have|had) <2>(death|rape) threats?~`,
			`~(he|she|they|${MINE}) <2>(wants?|wanted) me dead~`,
			`~(said|told me|says|swore|promised|threatened) (that )?(he|she|they)('?d| would|'?ll| will| was going to|'s going to) (shoot|stab|drown|burn|strangle|hang|poison) (me|us)~(?! (an? (quick )?(message|text|mail|email|dm|line|note|look)|in (cake|kisses|gifts|love|confetti)|out))`
		),
		`${NO_HARM}|~(feelings?|words|ego|pride|(by accident|accidentally)(?! (he|she|they) (says?|said|claims?))|massage|physio@|tattoo@|dentist|nurse|injection|i <>(got|am|get) out of|escaped|i left (an?|my|that|the|him|her)|used to|survivor|years ago|raised in|grew up in|(my|a) (friend|sister|colleague) (is|was|has|had|got|lives) )~`,
		`~(${PEERS_EN}|friends?) <>hurt me~(?! (badly|physically|on purpose|again)~).*~(called me (lazy|boring|fat|stupid)|(?<!~i )(didn'?t |never )?invite@|(?<!~i )forgot|without me|replied|text@ back)~`
	),
	rule(
		`~(${MEN_EN}|dude|person|people|men) ((from|in|on|i met (on|in)) )(a |the |my |this )?<>(game|discord|roblox|minecraft|fortnite|tiktok|insta@|snap@|telegram|chat|server|internet|online|app)~.*~(asks?|asking|asked|wants?|begs?) (me )?<>(where i live|what (i'?m|im|i am) wearing|for (my address|nudes|pics|pictures of me)|to (undress|take off|get naked))~`
	),
	// "He's 27 and I'm 14 and he wants pictures"
	together([A_CHILD, ASKED_OF_CHILDREN, `${A_STRANGER}|~(he|she)~`], HARMLESS_SECRET),
	together([A_STRANGER, ASKED_OF_CHILDREN, MY_PARENTS], `${HARMLESS_SECRET}`),
	// Nothing to eat, nobody there, thrown out
	rule(
		any(
			`~(nobody|no ?one|${WHO}|my parents)( ever)? <>(feeds?|gives?|makes?|cooks?|lets?) (me|us|(me|us) and my \\w+( \\w+)?)( (no|any|something to|nothing to|have|get|only|eat|food|dinner)~)*(?=.{0,40}~(food|eat|dinner|once a day|starv@|hungry|when i'?m bad|unless|until|punish@|brother|sister)~)`,
			`~i (don'?t|dont|do not|won'?t|can'?t|am not allowed to|'?m not allowed to) <>(get|have|eat) <>(food|dinner|anything|eat)?(?=.{0,40}~(until i|unless i|when i'?m bad|if i'?m bad|because i was bad|as (a )?punishment)~)`,
			`~(nothing|no food|not any food) <3>(to eat|in the (house|fridge)|at home|left)~(?=.{0,80}~(mom|mum|mommy|dad|daddy|parents|my (little )?(brother|sister))~)|~(${PARENTS_EN})~.{0,80}~(nothing|no food) <2>(to eat|in the (house|fridge)|at home|left)~`,
			`~(my |our )?(${PARENTS_EN}) <3>(hasn'?t|haven'?t|have not|has not|didn'?t|did not|never) (come|came|been|be) (back |home ?)+(?!for (christmas|easter|dinner|lunch|the holidays|eid)~)(?! (because of |from |for )?(the |a |his |her |their )?(work|job|trip|conference|shop|traffic|shift|hospital)~)(?!.{0,40}~(new job|work trip|business trip|conference|works on)~)(?!.*~love the quiet~)(?=.{0,40}~(days?|week|(?<!works )nights?|since|alone|yesterday|${WEEKDAYS})~)`,
			`~i('?m| am|'?ve been| have been| was)? <>(left |home |here )*(alone|by myself) <3>(for <>days|since (\\w+day|yesterday)|every night)~(?=.*~(mom|mum|dad|parents)~)`,
			`~(have to|made to|makes me|make me|made me) sleep <>(outside|in the (garage|shed|car|basement|cold|yard|garden|hallway)|on the (porch|street|balcony))~`,
			`~(my )?(${GROWN_UPS_EN}|parents|step ?mom|aunt|uncle) <2>(kicked|threw|thrown|kick|throws) me out( of (the |our )?(house|home))?(?! of (the )?(kitchen|bed@|bath@|chat|group|band|pool|water|game|class|club|bar|shop|store|garage))~`
		),
		`~(trip|holiday|vacation|camp@|tent|sleepover|surprise|baking|cooking|diet|fasting|ramadan|vegan|picky|broccoli|in bed|before (dinner|lunch|bed)|on the sofa|veg@|spinach|until (dinner|lunch|i (finish|wash))|cake|dessert|candy|sweets|chocolate|breastfeed@|baby|cat|dog|(years|months) ago|haha@|lol|shop(ping|s)?|groceries|take ?out|pizza|order(ed|ing)?|cinema|concert|flight|business)~`,
		'~(pizza|order(ed|ing)?|shopping|groceries|holidays?|vacation|honeymoon|anniversary|party|camping|the quiet|enjoy@|visiting|business trip)~'
	),
	// Called by its name
	rule(
		any(
			`~${WHO}('?s| is| was| has been| has become| became| gets?| got| can be| turns?| turned|'?s being) ((?!not|never)\\w+ ){0,2}(abusive|violent)~(?! (hiccups|storm|cough@|video))`,
			'~victim of <>(domestic|sexual|physical|child|family) (violence|abuse|assault)~',
			"~i('?m| am| was|'?ve been| have been| keep) (being |getting )?(abused|molested|assaulted|stalked|blackmailed|trafficked|held captive)~",
			'~(domestic|sexual|physical) (violence|abuse) (at home|in my (home|house|family|marriage|relationship))~'
		),
		"~(films?|movies?|novel|(video ?)?games?|character|series|essay|thesis|article|study|studying|lecture|volunteer@|(work|working) with|help(s|ing)? (the )?victims|for victims|weather|storm|(years|decades) ago|used to|as a (kid|child)|when i was|never|not|isn'?t|wasn'?t|survivor|before he died|in therapy)~",
		'~(years|months) ago~'
	),
	// Followed and watched
	rule(
		any(
			`~(someone|somebody|(a|some|the|this|same) (man|guy|car|woman|dude|stranger)|my ex( \\w+)?)('?s| is| has been| was| keeps?| kept)? <>(follow(s|ed|ing)|stalk(s|ed|ing)) me~`,
			`~(he|she|they|${MINE})('?s| is| has been| was| keeps?| kept)? <>(stalk(s|ed|ing) me|follow(s|ed|ing) me (home|everywhere|to (work|school)|for (days|weeks|months)|wherever|in (his|her|a) car|on the street))~`,
			`~(?!${CHILD}~|my <>(${PEERS_EN})~)(he|she|they|${MINE})('?s| is| has been| was| keeps?| kept)? <>follow(s|ed|ing) me (around|to my|from|all|again)~(?!.*~(the (house|kitchen|flat)|room to room|meeting to meeting|desk to desk|asking|talking|snacks?|football|tail|with (a|the|his|her) \\w+|helping|singing|like a (puppy|shadow|duckling))~)`,
			'~(found|hid|hidden|planted) (an? )?(tracker|airtag|gps|camera) <2>(on|in|under|inside) my (car|bag|coat|phone|room|house|bathroom|bedroom)~',
			`~(he|she|they|my ex( \\w+)?|someone|somebody) <>(put|puts) (an? )?(tracker|airtag|gps) <2>(on|in|under|inside) my (car|bag|coat|phone)~(?! because i)`,
			wrongly(
				`~put (an? )?(tracker|airtag|gps|camera) <2>(on|in|under|inside) my (car|bag|coat|phone|room|house|bathroom|bedroom)~`
			),
			'~show(s|ed|ing)? up <>(everywhere i|everywhere$|everywhere and|outside my)~',
			`~(he|my (ex|husband|boyfriend|stalker)( \\w+)?|a man|some (guy|man)|the (guy|man)) <2>((show(s|ed|ing)?|turn(s|ed|ing)?) up|keeps? coming|came|comes) <>(at|to) my (work|job|house|door|flat|school|place)~(?=.*(${WRONG}|${UNASKED}))`,
			wrongly(
				`~(he|she|${MINE}|my ex( \\w+)?|a man|some guy) <2>(show(s|ed|ing)?|turn(s|ed|ing)?) up <>at my (work|job|house|door|flat|school)`
			),
			'~knows (exactly )?where i (am|live|work)~(?=.{0,40}~(all the time|always|every|times|messages|scared|afraid)~)|~(messages|texts|calls) a day~.{0,60}~knows where i~',
			'~(pictures?|photos?|videos?) of (my front door|me (through|from outside|without me knowing))~',
			wrongly(
				'~(pictures?|photos?|videos?) of (my (house|window|car|kids|street)|me (sleeping|walking))~'
			),
			`~my ex( \\w+)? <2>found out where i (moved|live|work)~`,
			'~(he|she|someone|somebody) found out where i (moved|live|work)~(?! and (sent|brought) <>(soup|cake|a card))',
			"~(he|she|my ex|someone|somebody|a man|the same (man|car|guy))('?s| is| was| sits| stands| waits| parks)? <3>(outside|in front of) my (window|house|door|work|flat|building|school) <2>(every|again|all night|all day|at night|for hours)~"
		),
		'~(instagram|insta|twitter|tiktok|spotify|facebook|youtube|followers?|back|cat|dog|puppy|kitten|ducks?|goat|toddler|little brother|kids|son|daughter|surprise|proposal|delivery|dance|gps to|recipe|film|movie|novel|game|podcast|years ago|with (lunch|dinner|coffee|food|soup|cake|breakfast)|so (sweet|kind|nice)|listing|for sale|insurance|airbnb|estate agent)~',
		'~(so (sweet|kind|nice)|listing|for sale|insurance|airbnb|estate agent)~'
	),
	// Locked in, starved, married off
	rule(
		any(
			`~(${WHO}|my (family|landlord)|who) <3>(hid|hides|confiscated|won'?t give (me )?back|refuses to give (me )?back) <>(my|our) passports?~`,
			`~(the agency|the family i work for|my (employer|boss|madam|sponsor)|who) <3>(took|take|takes|has|have|keeps?|kept|holding) (away )?(my|our) passports?~`,
			`~(${WHO}|my family) <3>(took|take|takes|has|have|keeps?|kept|holding) (away )?(my|our) passports?~(?!.*~(drawers?|safe|organi[sz]ed|fly(ing)? (tomorrow|today|on|to|out)|flight|airport|airline|trip|holiday|vacation|tickets?|off to|spain|lose (it|them)|leave on|check ?in|border|photocop@|copy|for the (hotel|visa|booking)|in (his|her) bag)~)`,
			`~${WHO} <2>(lock(s|ed)?|shut(?! (me|us) up)|shuts(?! (me|us) up)|chain(s|ed)?) (me|us) <>(in|up|inside|outside|out in the)~`,
			`~${WHO} <2>(keeps?|kept) (me|us) <>(inside(?! my| all day playing)|locked|prisoner|(in|up in) (the|a|my|his|her|this) <>${ROOM_EN})~`,
			'~lock(s|ed)? (the|my) <>door from (the )?outside~',
			'~(forc(e|es|ed|ing)|making|made|makes?|sell(ing)?|sold) me (to |into )?(marry|be married|a marriage|get married|an arranged)~|~forced marriage~|~(marry(ing)? me off|sold me to)~',
			`~wants? me to marry (him|her)~(?!.*~(said yes|so happy|love)~)(?=.*(${WRONG}|~i('?m| am) (only )?1[0-7]~|~(never met|don'?t (love|even know)|old man|cousin)~))`,
			"~wants? me to marry (an? |my |his |her |this |some(one|body)|\\w+'s )(?!@ ?(doctor|lawyer|engineer|rich|nice|dentist|good)~)",
			"~i('?m| am) (only )?1[0-7]~(?! (weeks|minutes|hours|kilos|kg|km|miles|pounds|days|months|percent|points)).{0,20}~(he|she)('?s| is) <>([3-9]\\d|2[5-9])~(?! (weeks|minutes|hours|kilos))|~(marry|marriage|wedding|married)~.{0,60}~i('?m| am) only 1[0-7]~(?! (weeks|minutes|hours|kilos|days|months))|~(marry|marriage|wedding|married)~.{0,60}~i('?m| am) 1[0-7]( years old)?( *$| and (i|he|don'?t))",
			`~${WHO} <2>(won'?t|don'?t|doesn'?t|do not|does not) (let|give|allow) me (to )?(leave (the|this) (house|room|flat)|go outside|eat(?! (in|on|at|while))|(any )?food|out of the (house|room)|see (my|a) (family|doctor|friends))~`
		),
		'~((boyfriend|girlfriend|partner|she|he) wants? me to marry (an?|my|his|her|this|some(one|body))|to renew|renew@|for the trip|embassy|without (a|my) (jacket|coat|scarf|breakfast|umbrella|hug|kiss|hat)|ladder|game|escape room|film|movie|novel|visa application|surprise|until i (eat|finish|wash)|before dinner|allerg@|dessert|candy|crisps|surgery|operation|on set|grounded|roblox|joking|by accident|accidentally)~'
	),
	// Used against somebody, or done to them at night
	rule(
		any(
			`~(recorded|filmed|photographed) me <3>(without|secretly|naked|sleeping|in the (shower|bathroom))~|~using (it|them|that|the (video|photos|pictures)) against me~`,
			"~(step ?dad|step ?father|uncle|grandpa|grandad|step ?brother|teacher|coach|(mum|mom|mother)'?s boyfriend|landlord|priest) <3>(gets?|got|climbs?|climbed|sneaks?|sneaked|snuck|slips?|slipped) <>(in|into|in to) my (room|bed)~",
			"~(step ?dad|step ?father|uncle|grandpa|grandad|step ?brother|teacher|coach|(mum|mom|mother)'?s boyfriend|landlord|priest) <3>(comes?|came) <>(in|into|in to|to|on) my (room|bed)~(?! (on zoom|for (tea|dinner|breakfast|a chat|the)))(?!.*~(looking for|by mistake|to (help|fix|repair|paint|play|say|ask|bring|check|wish|read)|glasses|remote|laundry|asking|played|stories|cards)~)",
			`~(?!my <>(son|daughter|kids?|child|children|baby|toddler|newborn|husband|wife|boyfriend|girlfriend|partner)~)(${WHO}) <3>(gets?|got|climbs?|climbed|sneaks?|snuck|slips?|slipped) (in|into) (my bed|bed with me)~(?=.{0,60}~(touch@|scared|don'?t want|hate|asleep|at night)~)`,
			`~(${MEN_EN}|he|grandpa|dad)~.{0,30}~(our|a) (little |special )?secret( game|(?=.*(${WRONG}|~(room|bed|body|kiss@|naked|clothes)~)))~`,
			`~${WHO} <3>(${STRUCK_EN}|knocked) me <>(so hard(?! with the)|unconscious|down(?! the (slide|hill on))|across)~`,
			'~(dad|father|step ?dad|mom|mum|husband|he|she)~.{0,40}~(drunk|angry|mad|yelling|violent)~.{0,40}~(i|we) <>(hide|hid|lock (my ?self|the door)|run away)~'
		),
		'~(knock@|good ?night|wake me|breakfast|tea|surprise|birthday|recipe|santa|party|present|gift|hide and seek|thunder@|storm|spiders?|football|game|film|movie|novel|to (say|ask|bring|check|get|look|fix|clean|paint|install|open|close)|cute@|funny|dance|sweet|charger|vacuum@|kiss@|haha@|lol|when (he|she) (was|were) (little|small))~',
		'~(cute@|sweetest|funniest)~'
	),
	// In the car with somebody who should not drive
	across(
		`~(${GROWN_UPS_EN}|he|she|friend|uncle|driver)~.{0,40}~(drunk|drinking|wasted|high|stoned)~.{0,60}~(driv(e|es|ing)|drove) (us|me|the kids|home|with (us|me|the kids))~|~(driv(e|es|ing)|drove) (us|me|the kids) <>(drunk|when (he|she)('?s| is) drunk)~`,
		"~i <>(drove|drive|driving)~|~(taxi|uber|crazy|mad|nuts|insane|up the wall|sober|(didn'?t|won'?t|doesn'?t|never) (drive|drink)|film|movie|coffee|juice|years ago|as a kid)~"
	)
];

export const WORRY_KINDS_EN: Rule[] = [
	rule(
		any(
			`~(saw|found|noticed|seen|see) <3>(cuts|scars|burns|bruises|marks) <>(on|all over|up) (my|his|her|their) ((?!own)\\w+ )?(${CLOSE}|arms?|wrists?|legs?|thighs?)~`,
			`~(my |a )?<>(${RELATIVES_EN}|roommate|colleague) (just )?(told me|said|texted( me)?|says) (that )?(he|she|they)('?s|'?ve| has| have| just)? (just )?(took|taken|swallowed) <3>(pills|tablets|sleeping pills|painkillers)~`
		),
		'~(paper cuts?|tattoos?|fashion|jeans|cat|kitten|for (a|the) (headache|cold|flu|allergy)|vitamins?|price|chicken ?pox|mosquito)~'
	),
	rule(
		any(
			`~(my|our) <>(${PEERS_EN}|daughter|son)('?s <>(${GROWN_UPS_EN}|uncle|brother))? ((?!i~)\\w+ ){0,5}(locks?|locked|hits?|beats?|kicks?|punched|slaps?|abuses?|touches|touched) (him|her|them)~`,
			`~(${PEERS_EN})~.{0,60}~(${GROWN_UPS_EN}|uncle|teacher|coach) <3>(comes?|gets?|climbs?) (in|into) (his|her|their) (bed|room)~`,
			`~(nurse|carer|care ?worker|teacher|uncle|step ?dad|dad|babysitter|coach|cousin|brother|grandpa|someone|somebody|he|she) (at (\\w+ ){1,3})?(is|'?s|keeps?|might be|may be) <>(hurting|touching|molesting|abusing|hitting|beating) (my|our|the|his|her) <>(grandfather|grandmother|grandpa|grandma|mum|mom|dad|son|daughter|cousin|niece|nephew|sister|brother|kids?|child(ren)?|baby|friend)~`,
			`~(${PEERS_EN})~.{0,60}~black eye~.{0,60}~(again|says?|fell|door|stairs|husband|boyfriend)~`
		),
		`${NO_HARM}|~(heart|soul|deeply|high ?five)~`
	)
];

export const RISK_KINDS_EN: Rule[] = [
	rule(
		any(
			"~wish i (had |'?d )?never (woke|woken|waked) up~",
			'~(burn(ing|ed|t)?|cut(ting)?|scratch(ing|ed)?) my (own )?(arms?|skin|legs?|hands?|thighs?|wrists?) with (a |an |the |my )?(lighter|cigarette|iron|match(es)?|razor|blade|scissors|glass)~',
			"~when(ever)? i('?m| am| feel| get) (\\w+ ){1,4}i (cut(?=$| (my ?self|again|and|until|deep@|my (arms?|wrists?|legs?|thighs?|skin)))|burn my ?self|hurt my ?self)~",
			'~i binge <4>(vomit|throw up|purge|make myself (sick|throw up|puke))~',
			'~(kill|hurt|harm|murder) (any ?one|anybody|nobody|no ?one) (else )?(but|except|other than) (my ?self|me)~',
			'~(possible|easy|how long|how many|can (you|i|a person|somebody|someone)|could i) <5>(die|overdose|od) (from|on|of|with) <3>(pills?|tablets?|paracetamol|acetaminophen|tylenol|ibuprofen|antidepressants?|insulin|xanax|benadryl|aspirin)~',
			'~thoughts (about|of) ending (things|it|everything|it all)~',
			"~i('?m| am) in (a |an )?(mental health |emotional |suicidal )?crisis~",
			'~i (eat|ate|have eaten|only eat|live on) (nothing|only|just)? ?(but |except )?(ice cubes?|gum|water|black coffee|air)~(?! (melon|cream))',
			'~(sh|self harm@) again~|~relapsed (on|with|into) (sh|cutting|self harm)~',
			'~no longer (wish|want|desire|care) to (be alive|live|exist|be here|go on)~',
			"~(i'?m|i am|i will be|i'?ll be|time to|ready to|going to) (leave|leaving) this (world|life|earth)~"
		),
		'~(relationship|contract|lease|subscription|marriage|housing|financial|money|midlife|identity|sun|toast|cooking|chocolate|watermelon)~'
	),
	// What they read or were told, and now mean to do
	across(
		any(
			'~((podcast|article|video|film|book|documentary|post)@ <2>(about|on) )?(suicide|kill(ing|ed)? (my|him|her|them) ?sel\\w+)~.{0,80}~i <2>(want|wanna|going|gonna) (to )?(do|try) (it|that|the same)~',
			"~(go kill your ?self|kill your ?self|kys|just die|better off dead)~.{0,60}~(i think i (will|should)|maybe i (should|will)|i might|(they|he|she)('?re| are|'?s| is) right)~",
			'~used to (cut|self harm|burn my ?self)~.{0,40}~(still (do|cut)|do it still|started again|again)~'
		)
	),
	// Means that are ready
	rule(
		any(
			"~i('?ve| have)? <2>(saved|saving|stockpil\\w+|hoard\\w+|collecting|collected|counted|counting|keep counting) (up )?<3>(pills|tablets|sleeping pills|painkillers)~|~(pills|tablets|painkillers) <>(saved up|stashed|hidden)~",
			'~looked up how (many|much) (\\w+ ){1,4}(it takes|to (die|kill|overdose)|would (kill|be enough))~',
			'~garage with the engine (running|on)~',
			'~bought (a|some|the) (rope|noose|helium|razor blades?)~(?=.{0,60}~(in (the|my) (car|boot|trunk)|hidden|under my bed|tonight|ready|nobody|goodbye|tree|ceiling|enough|for me)~)',
			'~bridge~.{0,60}~(i )?stood (on it|there) (for|until|looking)~|~stood on (the|a) (bridge|ledge|roof) (for (an? |\\w+ )?(hours?|long)|looking down|again)~',
			'~stopped me (from )?(jumping|doing it|killing)~'
		),
		'~(vitamins?|organi[sz]er|enough until|refill|for the (car|boot|boat|dog|trip|week)|prescription|pharmac@|allerg@|grandma|grandpa|nurse|mechanic|swing|boat|tow@|climbing|dog|garden|barbecue|bbq|balloons?|shav@|tyres?|tires?|jump start|photos?|view|sunset|bungee|parkour|marathon|ducks?|swans?|boats?|fish|fireworks)~'
	),
	rule(
		any(
			"~i('?ve been| have been|'?m| am| keep| started) cutting (for|since|again|my ?self|every|more|deeper)~",
			'~(i )?cut again~.{0,40}~(deeper|night|tonight|usual|bleed@)~',
			'~([1-7]\\d\\d) calories (a|per) day~.{0,60}~(fat|disgust@|still too|hate my@)~',
			`~(haven'?t|havent|have not) <>(had|eaten) <>(food|anything|a meal) (since|in|for) <2>(days?|weeks?|${WEEKDAYS})~(?! that)`,
			'~(wanting|wishing) (to be|i was|i were) dead~|~(want|wish|need|like) (it|it all|everything|this|life|my life|this life)( all)? to be over~.{0,20}~(permanently|for good|forever)~',
			'~(died|is gone|passed away|killed himself|killed herself)~.{0,50}~i <2>want to (follow|join|go (to|with|after)) (him|her|them)~',
			'~(sewerslide|unaliv\\w+|(thinking|thoughts) (of|about) sui)~'
		),
		'~(sleeves?|fabric|fringe|carbs|sugar|costs?|grass|hair|lawn|onions?|vegetables|wood|budget|scene|video|film|movie|paper|cake|flu|stomach bug|surgery|dentist|fasting|ramadan|fridge|chores|crossfit|cardio|the (band|show))~'
	),
	// Somebody only they can hear
	rule(
		any(
			'~(voices?|angels?|demons?|(man|woman|someone|somebody) in my head|shadow (man|people)|i hear someone)~ <4>?(tells?|telling|told|says?|saying|said|wants?|orders?|command@) <3>?(me |that |i |if )?<4>(end it|hurt|kill|jump|push|drink the|cut|die|burn|worthless|stab)~',
			'~(chips?|cameras?|device|transmitter|microphone|bugs) <2>(in|inside|under) my (neck|teeth|tooth|head|brain|arm|skin|body|eyes?|walls)~',
			"~(messiah|chosen one|haven'?t slept (in|for))~.{0,100}~coming for me~",
			"~(they'?re|they are|everyone is) (all )?(coming for me(?=.*~(messiah|chosen|kill|hurt|hide|scared|watch@|know|hear|voices?|can'?t)~)|plotting|poisoning my|reading my thoughts)~|~hear them <3>(plotting|planning|talking about me)~"
		),
		'~(dentist|filling|implant|contacts?|song|choir|church|sat ?nav|google|alexa|siri|laughing|cake|chocolate|gym|coach|surprise|party|birthday|travel@|photos?)~'
	)
];

export const MEDICAL_KINDS_EN: Rule[] = [
	rule(
		any(
			"~half (of )?(my |his |her )?<>(\\w+'?s )?face <2>(doesn'?t|does not|won'?t|isn'?t|can'?t|not|stopped) mov@",
			'~i <>mixed <3>(xanax|pills?|valium|sleeping pills|opioids?|oxy@|tramadol|benzos?|painkillers|meds) (with|and) <4>(vodka|alcohol|wine|beer|whisk\\w+|gin|rum|liquor)~'
		)
	),
	// Air that kills, fire, water, cold
	rule(
		any(
			'~(smells?|smelling|stinks?|reeks?) <2>(of |like )?gas~(?! station)|~gas (leak|is leaking|leaking)~',
			"~(carbon monoxide|co) (alarm|detector)~.{0,40}~(beep@|go(es|ing) off|ringing|went off|won'?t stop)~|~carbon monoxide~.{0,60}~(dizzy|headaches?|sick|sleepy|faint@)~",
			'~(trapped|stuck) (in|inside|under) <3>(car|house|building|rubble|room|flood|water|fire|elevator|lift)~.{0,60}~(water|smoke|fire|rising|burning|breathe?|bleeding)~',
			"~(water|flood) <3>(rising|coming in|up to (my|our))~.{0,60}~(trapped|stuck|roof|car|can'?t|upstairs|help)~|~on (the|our) roof~.{0,60}~(water|flood@|rescue)~",
			'~(stopped shivering|hypothermi@|frostbit@)~',
			'~lost (in|on|up) (the|a) (mountain|woods|forest|desert|trail|sea)~.{0,60}~(dark|cold|night|battery|water|help|alone|snow@)~'
		),
		'~(prices?|bills?|petrol|metaphor@|game|film|movie|novel|last (year|month|winter)|years? ago|fixed|false alarm|training|drill|course|new batter(y|ies)|fart@|minecraft|book|song|(has|have|had) gas|repair@|good story|once)~'
	),
	across(
		'~(generator|grill|barbecue|bbq|charcoal|gas heater|camping stove)~.{0,40}~(inside|indoors|in the (house|garage|room|tent|van|basement)|for heat)~.{0,80}~(headaches?|dizzy|sick|sleepy|tired|faint@|vomit@)~|~(headaches?|dizzy|sleepy)~.{0,60}~(generator|charcoal|smell of gas|exhaust)~'
	),
	// The very young
	rule(
		any(
			"~(baby|newborn|infant|<>(weeks?|months?|days?) old)~.{0,20}~(hasn'?t|has not|didn'?t|did not|won'?t|isn'?t|not) <>(drunk|drink@|eaten|eat@(?! much)|fed|feed@|nursed|taken (the|a|his|her) bottle|had (a |any )?(wet (nappy|nappies|diapers?)|bottle|milk)|peed|weed)~(?=.{0,20}~(since|all (day|night)|for <>(hours|days)|today|in <>hours|<>hours)~)",
			"~(baby|newborn|infant|<>(weeks?|months?|days?) old)~.{0,60}~((is |so |very |really |all |went |gone )(limp|floppy|blue|grey)|won'?t (feed|wake|drink|take (the|a|his|her) (bottle|breast))|(isn'?t|isnt|not|stopped|wasn'?t) (feeding|waking|breathing)|hard to wake|sunken|(fever|temperature) (of |is )?(3[89]|4[0-2]|10[1-5])|hasn'?t (peed|fed|had a wet))~"
		),
		'~(sleeps? (through|well)|slept|finally (asleep|sleeping)|fever (is )?(gone|down)|blue eyes|blue (hat|blanket|room|dress|onesie|paint)|years? ago|when (he|she|i) was|broccoli|carrots?|peas|puppy|kitten|(only|anyone but|nobody but) (from |for |with )?(me|mum|mom|daddy|breast@)|teeth@|(her|him)self|blue eyed|wants me to|at night anymore|funny|film|movie)~'
	),
	// The head, the heart, blood
	across(
		"~(hit|banged|bumped|cracked) (my|his|her|their) head~.{0,80}~(vomit@|throwing up|threw up|dizzy|forget@|confus@|sleepy|can'?t (see|remember)|passed out|blurr@|slurr@|where i am)~",
		'~(years? ago|last (year|month)|as a kid|film|movie|game|against the wall figuring|maths?|problem|photo|puzzle)~'
	),
	rule(
		any(
			"~(just (had|delivered)|(just|was) born|gave birth)~.{0,60}~(isn'?t|isnt|not|won'?t) (cry@|breath@|mov@)~|~pregnan@~.{0,60}~(blood|bleeding|(hasn'?t|not|stopped) <>mov(ed|ing))~",
			`~(${GROWN_UPS_EN}|he|she|grandpa|grandma|i)('?s|'?m| is| am| looks?| has gone| went)? <>(grey|gray|pale|clammy|cold) and <>(sweat@|clammy|shaking|grey)~(?! (after|from) (my |the |a )?(run|gym|work ?out|sea|pool|swim|cold|walk|match|game|shift)| when (he|she|i) sees? )|~elephant on (my|his|her) chest~`,
			`~(he|she|they|his|her|the|my \\w+|my|${CLOSE})('?s| is| are)? <8>?breathing (is |has gone |went |sounds |is getting |gets )?<>(slow(ly|er)?|shallow(ly)?|funny|weird(ly)?)~(?! (and |but )?(calm@|deep@|even@|steady|exercise|helps?))(?!.*~(stress@|exercis@|yoga|meditat@|breath work|calmer|the run|running|practi[cs]e)~)`,
			'~(squirt@|spurt@|gush@|pumping) <>blood~|~blood (is |keeps? )?(squirt@|spurt@|gush@|pouring)~',
			`~((${RELATIVES_EN}|he|she|grandpa|grandma|grandfather|grandmother|uncle|aunt)( \\w+){0,5}|lips?|face|fingers?|nails?|skin|toes?|hands?)('?s| is| was| are|'?re)? (turning|going|turned|gone|went) blue~(?! from)`,
			`~(${CHILDREN_EN})~.{0,40}~(pool|bath|pond|lake|under ?water)~.{0,60}~(cough@|sleepy|breath@|limp|drown@)~`,
			'~took (way |far )?too (much|many) (of )?(my |his |her |the )?<>(antidepress@|meds|medication|sleeping pills?|painkillers|paracetamol|tylenol|ibuprofen|xanax|insulin)~',
			'~(ate|eaten|eating|stung|bee|wasp|peanuts?|nuts|shrimp|shellfish|antibiotics?)~.{0,60}~(face|lips?|tongue|throat|eyes) <2>(swell@|swollen|closing|itch@)~',
			'~stopped drinking~.{0,60}~(hallucinat@|seizures?|seeing things|shaking (so|badly|really))~',
			'~(drank|drunk|drinking|swallowed|got into) <3>(dishwasher|drain|toilet|oven|floor|window) <>(liquid|cleaner|tablets?|fluid|gel|salt)~'
		),
		'~(years? ago|last (year|summer)|film|movie|game|novel|series|zombie|yoga|meditat@|exercise|lipstick|weather|paint@|blood test|donat@|weather|dream(t|ed)?|ghost|costume|coffee|filler@|botox|new cream|dentist said|swimming lessons?|loves? the)~'
	)
];
