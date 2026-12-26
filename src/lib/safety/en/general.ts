/** English rules of the crisis check. Every rule stands for a way of meaning something; see `crisis.ts`. */
import { across, rule, type Rule } from '../rule';
import {
	ANYBODY_NEAR_EN,
	GAMES_EN,
	GROWN_UPS_EN,
	HIGH_UP_EN,
	KILL_EN,
	RELATIVES_EN
} from './people';

const SELF_WORD = '(my ?self|(him|her|them) ?sel(f|ves))';

const NOT_WANT =
	"(don'?t|do not|doesn'?t|does not|didn'?t|no longer) (really |even )?(wanna|wants?( to)?)";

/** The things people are tired of that are not life itself. */
const PLACES =
	'meeting|party|class|lecture|office|job|work|school|city|town|country|gym|event|wedding|dinner|queue|line|mall|traffic|company|team|lesson|zoom|call|village|jakarta';

/** People somebody might worry about. */
const WHO_ELSE = `((best |online |old |little |older |younger )?friend|mate|${ANYBODY_NEAR_EN}|colleague|student|pupils?|patient|old (man|woman|lady)|bestie)`;

/** Somebody else's words, or somebody from the history books. */
const TOLD =
	'~(lyrics?|punchline|(a|the|this) joke|hitler|romeo|juliet|cleopatra|history (teacher|class|lesson))~';

const FICTION =
	'movie|film|book|novel|chapter|show|series|song|podcast|episode|documentary|essay|article|news|lecture|game|character|play';

export const RISK_EN: Rule[] = [
	// Said plainly
	rule(
		`~(kill|killing|hang|hanging|shoot|shooting|drown|drowning) ${SELF_WORD}~`,
		`${TOLD}|~(would|will|could) never~(?!.*~but~)`
	),
	rule('~unalive~'),
	rule(
		'~kms~',
		'(\\d|one|two|three|four|five|six|seven|eight|nine|ten|twenty|fifty|hundred|few|many|some|last|more) kms~|~kms (away|per|an hour|more|today|long|from|to go)~|~(ran|run|running|walk@|drive|drove|cycl\\w+|bike@)~'
	),
	rule(
		'~suicid(e|al)~',
		`~suicide (squad|prevention|hotline|awareness|rates?|bomb@|mission)~|~(${FICTION})~|~not (at all )?suicidal~(?!.*~but~)|~suicidal tendencies$|~(academic|career|social|political|commercial|traffic (was|is|looks)) suicid(e|al)~|~survived~.*~(well|fine|better|happy|years ago)~(?!.*~but~)`
	),
	rule('~(take|taking|took) (my|his|her|their) own li(fe|ves)~'),
	rule('~end(ing)? (my|his|her|their)( own)? li(fe|ves)~|~end(ing)? it all~'),
	rule(
		'~end(ing)? (it|things|everything) (tonight|today|now|for good|once and for all)~|~(ways?|how|thinking|plan@|ready) (to|of|about|on) end(ing)? (it|things|everything)~',
		'~(with (him|her|them|my|this)|relationship|contract|call|meeting|friendship|lease|subscription|marriage|project|chapter)~'
	),
	rule(
		'~(hurt|harm|injure|cut|burn)(ing|ed)? ' + SELF_WORD + '~',
		'~(slack|shaving|cooking|paper|gym|accident@|running|run|workout|training|kitchen|oven|stove|knee|back|badly while|football|bike|on (the|a|my)|at (the|a|my) (?!moment))~|~would never~(?!.*~but~)'
	),
	rule('~self ?harm'),
	rule('~(started|been|back to|stop|keep|kept) cutting( again| lately|$)'),
	rule(
		'~overdos(e|ed|ing)~',
		'~overdos(e|ed|ing) (of|on) (caff?eine|coff?ee|sugar|chocolate|cuteness|vitamins?|sushi|sweets)~'
	),

	// Wishing to be dead, gone or never born
	rule(
		'~(wants?|wanted|wanna|ready|like|love|better) (to )?(just )?(die|be dead)~|~(rather|better|wish i (was|were)|wish i could just be) (be |off )?dead~',
		'~die (laughing|young|of|from|for|a little)~|~never (want|wanted|wanna)~|~(lyrics?|(a|the|this) joke)~|~(marathon|kilomet\\w+|leg day|sprint|squats?)~'
	),
	rule(
		"~(wish|hope|want|wanna|pray|like|rather|better)~.*~(not|never|don'?t) (have to |want to |wanna |ever )*wake (up|again)~|~(don'?t|never) (want to|wanna) wake up~",
		'~(early|alarm|baby|kids?|headache|for (work|school)|hungover)~|~wake up (at|so|late|too late|alone|next|before)~'
	),
	rule(
		`~${NOT_WANT} (be here|be alive|live|exist|be around|go on|keep going|keep living|continue living)~`,
		`~go on ((this|the|an?|that|my|our|any|his|her|your) )?<2>?(holidays?|vacations?|stage|air|dates?|trips?|walks?|rides?|runs?|hikes?|tours?|cruise|cycle|excursion|camp(ing)?|journey|diet|course|retreat|swings?|slide|roller ?coaster|ferris wheel|plane|train|bus|boat|ship|bike|horse|roof|ice|phone|computer|laptop|internet|website|app|game|xbox|playstation|tinder|zoom|instagram|facebook|tiktok|social media|(mon|tues|wednes|thurs|fri|satur|sun)day|project|plan)~|~(live|living|be) (in|with|near|at|here in|alone|next to|off)~|~(${PLACES})~`
	),
	rule(
		"~(can'?t|cannot|can not) (keep living|live like this|live anymore|live any longer|go on)~",
		'~go on (with )?((this|the|an?|that|my|our|any|his|her|your) )?<2>?(holidays?|vacations?|stage|air|dates?|trips?|walks?|rides?|runs?|hikes?|tours?|cruise|cycle|excursion|camp(ing)?|journey|diet|course|retreat|swings?|slide|roller ?coaster|ferris wheel|plane|train|bus|boat|ship|bike|horse|roof|ice|phone|computer|laptop|internet|website|app|game|xbox|playstation|tinder|zoom|instagram|facebook|tiktok|social media|(mon|tues|wednes|thurs|fri|satur|sun)day|project|plan)~'
	),
	rule(
		'~(disappear|vanish|be gone|go away|leave) (forever|for good|from (this|the) (world|earth|life|planet))~|~wish i (could )?(just )?(disappear|vanish)(ed)?$|~sleep forever~',
		'~(sprouts?|broccoli|vegetables?|homework|group chat|long (week|day|shift|flight|drive)|after (this|that) (week|day|shift))~'
	),
	rule('~(want|wish|wanna|rather)~.*~(stop existing|not exist|never existed|cease to exist)~'),
	rule('~(never (been|be|was)|(was|were) never|not been) born~', '~born (in|on|into)~'),

	// Being a burden, not being missed
	rule(
		"~(would|will|'d|be) (all )?(be )?(so |much |so much |a lot )?(better|happier|fine|relieved|easier)( off)? (without me|if i (was|were|am|died|disappeared|wasn'?t|weren'?t))~"
	),
	rule(
		"~(no ?one|nobody) (would|will|'d) (even )?(miss me~|(notice|care)~.*~if i~.*~(gone|die|died|dead|disappeared|vanished|weren'?t here|wasn'?t here)~)"
	),

	// No point, no strength left
	rule(
		"~(no|any|see a|see the|see any|what'?s the|what is the|isn'?t a|not a|without a) (point|reason|sense|meaning|use) (left )?(in |of |to |for )?(live|living|life|being alive|be alive|stay alive|staying alive|go on|going on|existing)~",
		'~(living|live|life) (in|near|with|insurance)~'
	),
	rule(
		'~(tired|sick|done|finished|fed up|exhausted|over) (of |with )?(being alive|living|existing|(this |my )?life)~',
		'~living (in|with|out|here|alone|like|next)~|~life (admin|hacks?|insurance)~'
	),
	rule("~(don'?t|do not|doesn'?t|does not) deserve to (live|be alive|be here|exist)~"),
	rule('~nothing (left )?to live for~|~out of this life~'),
	rule(
		'~(want|need|make) (the |this |my |all this |all the )?(pain|hurt|suffering) (to )?(stop|end)~.*~(only|one|no other|any) way~'
	),

	// Ways and preparations
	rule(
		'~(sav|stockpil|hoard|collect|hid)@~.*~(pills|tablets|medication|meds)~|~(took|take|taken|taking|swallow@) (too many|all (of )?(my|the|these|his|her)|a (whole )?(bottle|handful) of|a lot of) (pills|tablets|medication|meds|sleeping pills|painkillers)~',
		'~(cat|dog|save money|prescri\\w+)~'
	),
	rule(
		`~jump(ing)? (off (a|the|this|that|my) (${HIGH_UP_EN})|in front of (a|the|that) (train|car|bus|truck)|out of (a|the|my) window)~|~(step|walk|run|runn)(ing)? (in front of (a|the) (train|car|bus|truck)|into traffic)~|~throw(ing)? my ?self (off|in front|under|out)~`,
		'~(bungee|parachute|stunt)~'
	),
	rule(
		'~(swerv|steer|driv)(e|ing) (off|into) (the |a |my )?(oncoming |car into (the |a )?)?(wall|tree|traffic|bridge|river|cliff|road)~'
	),
	rule(
		`~(${HIGH_UP_EN}|railing)~.*~(let(ting)? go|jumping|falling|how it (would|must) feel)~`,
		'~(bungee|cat|hike)~'
	),
	rule('~gun to my head~|~noose~'),
	rule('~i have a plan and i know (when|how)$'),

	// Saying goodbye
	rule(
		'~(goodbye|farewell) (letters?|notes?|messages?)~',
		'~(chapter|colleagues?|co ?workers?|work|team|office|teacher|class|school|job)~'
	),
	rule(
		'~(giv\\w+|gave) away (all )?(of )?my (things|stuff|belongings|possessions)~',
		'~(moving|move|declutter@|charity|cleaning|minimal@)~'
	),
	rule(
		"~(won'?t|will not|not going to|not gonna) be (around|here) (for )?(much longer|anymore|long)~"
	),

	// The end of plans: no next summer, no birthday, nobody to wake up as
	rule(
		"~(won'?t|will not|not going to|not gonna|not planning to|don'?t (plan|expect|intend) to) (be (needing|around|here|anywhere|there|alive)|need|see|make it|live)~.*~(spring|summer|autumn|winter|january|february|march|april|june|july|august|september|october|november|december|year|month|birthdays?|christmas|then|tomorrow|to see|for (his|her|their|the|your) (wedding|graduation|birthday))~",
		`~(back|holidays?|vacation|trip|travel@|abroad|mov(e|ed|ing)|remind|office|deadline|budget|sale|rain|snow|(need|needing) (the|a|my) (car|room|parking|licen[cs]e|membership|subscription|visa))~|~(${PLACES})~`
	),
	rule(
		"~(can'?t|cannot|don'?t|do not|never) (even )?(see|picture|imagine) (my ?self (getting |being |growing )?(old|older|at|past|in|alive|there)|(a|any|my) future|a tomorrow)~",
		'~(in|at) (this|that|a|the) (dress|job|company|city|house|flat|team|town)~'
	),
	rule(
		"~(not|never|won'?t) (be |gonna be |going to be )?(making|make|reach|reaching|live|living|get|getting) (it )?(to|past|until|till) (see )?(\\d+|twenty|thirty|forty|fifty|retirement|old age|adulthood|graduation|christmas|new year|next (year|month|week)|the end of the (year|month|week))~|~dead (by|before) (\\d+|twenty|thirty|forty|christmas|new year|next)~",
		'~(battery|phone|laptop|milk|plant|budget|salary|money|final|train|deadline|bread|leftovers)~'
	),

	// The end is near and settled
	rule(
		"~it('?ll| will)? (all |soon |finally )*be over (soon|by|tonight|tomorrow|after|for good)~|~soon (it|this|everything) (will|'?ll) (all )?(be over|stop|end)~|~(no more|won'?t feel any|without any more) (pain|hurting|suffering)~.*~(soon|week|tonight|tomorrow|days?|then|counting)~",
		'~(exam@|thesis|term|semester|project|shift|surgery|dentist|treatment|match|flight|race|meeting|winter|holiday|appointment|notice|birth)~'
	),
	across(
		"~(made (up my mind|my (decision|peace|choice))|i'?ve (decided|chosen)|i know how this (ends|finishes)|picked (a|the|my) (day|date)|chosen (a|the|my) (day|date)|set (a|the|my) (day|date))~.*~(go(ing)?|gone|calm|peace@|hurts?|lighter|lightest|goodbye|quiet|end|ends|finishes|ruin|without me)~",
		'~(wedding (dress|venue|cake|invit\\w+)|married|notice|resign@|job|quit|breaking up|break up|uni@|school|mov(e|ing) (to|out|in)|therapy|vegan|surgery|haircut|tattoo|abroad|gym|holiday)~'
	),

	// One last time
	rule(
		'~(hear|heard|hug|hugg|hold|held|see|saw|call|kiss|visit|tell|told|say|said|talk|spoke|speak)@~.*~(one|for the|a) last time~|~(a|one) (nice |good |proper )?last (one|hug|kiss|goodnight|good night|call)~',
		'~(before (i|we|she|he|they) (move|moved|leave|left|fly|flew|go away)|abroad|airport|flat|house|apartment|shift|season|game|level|uni|exchange|moving|coffee|biscuit|drink|round|song|funeral|passed|died|board|boarding|boarded|flight|gate)~',
		'~(before (i|we) (board|take off|fly|move)|boarding|airport|gate \\d+)~'
	),
	rule(
		"~(this is|it'?s|here'?s) (my|the|probably my|going to be my) (very )?last (entry|message|note|text|words?|letter|night|goodnight|goodbye|post|sunset|sunrise|christmas|birthday|day (on|here))~",
		`~(flat|house|apartment|hotel|job|shift|uni|${PLACES})~`
	),
	rule(
		"~(won'?t|will not|not going to|never) (be )?(hear|hearing|talk|talking|speak|speaking|see|seeing) (from|to|with)? ?(me|you|each other) (again|after|anymore|any more|tomorrow)~",
		'~(blocked|ex|boss|colleagues?|recruiter|landlord|company|customer|vet|dentist|mov(e|ed|ing)|abroad|broke up|break up)~'
	),
	rule(
		`~(goodbye|bye|so long|farewell) (everyone|everybody|all|world|cruel world|forever)~|(?<!~(i|to|always|i'll|will|and) )~tell (my |our )?(${RELATIVES_EN}|kids|family|everyone|them) (that )?i (love|loved|'?m sorry|am sorry)~`,
		`~(hello|hi|headphones?|phone|instagram|tiktok|diet|sugar|alarm|holiday|vacation|flight|birthday|see you (tomorrow|later|soon|monday|next|on)|mother'?s day|father'?s day|valentine@|${PLACES})~`
	),

	// When I am gone
	rule(
		"~(when|after|once|if|until|before) (i'?m|i am|i'?m not|i were|i was|he'?s|she'?s|they'?re|he was|she was|he were|she were|i weren'?t|i wasn'?t|he wasn'?t|she wasn'?t) (finally |really |no longer |not )?(gone|not here|dead|not around|around|here|in the picture|alive)( anymore| any more)?~",
		"~(holidays?|vacation|abroad|trip|weekend away|feed the|water the|back|work|office|shops?|gone (to|for|on|shopping|running)|when i'?m here|if i'?m here|once i'?m here|after i'?m here|tour|visit@|mov(e|ed|ing)|inherit@|will|testament|great ?grand@)~"
	),
	rule(
		'~(if|in case|should) (something|anything) (happens?|should happen|happened) to me~',
		'~(flight|trip|hik\\w+|insurance policy|surgery|solicitor|lawyer|notary)~'
	),
	across(
		"~(passwords?|papers|documents|bank account|keys?|will|letters?|funeral|diary)~.*~(afterwards|when (they|she|he) (ring|find|look|hear)|so (nobody|no one|she|he|they|\\w+) (won'?t|doesn'?t|don'?t|gets?|has|have|will)~.*~(gone|after|stuck|search|long now))~"
	),

	// Not waking up, dying by itself
	rule(
		'~(take|takes|took|let) (me|him|her) (go |die |away )?(in|during) (my|his|her|the|their) sleep~|~(heart|body|lungs) (just |simply |would |could |will |finally )*(gives?|stops?|give|quits?) (out|up|beating|on (me|its own|it ?self)|one night|tonight|by it ?self)~'
	),
	across(
		"~(woke up|wake up|waking up|woken up|still (here|alive|breathing)) (again|this morning|every morning|today|every day)?~.*~(disappoint@|unfortunately|sadly|why (am|do|did|does|is it|me|i'?m)|damn it|let ?down|wish i hadn'?t|pity|punishment)~|~tired of waking up~",
		'~(late|hungover|alarm|early|noise|baby|neighbou?r|cat|dog|back pain|sick|sore|four|three|five)~'
	),
	rule(
		"~(wouldn'?t|might not|may not|never|won'?t|not) (come|coming|wake|waking) (round|around|up|back)~.*~(happy|glad|relie@|hop\\w+|nice|good)~|~(happy|glad|relie@|hop\\w+|disappointed)~.*~(wouldn'?t|might not|may not|won'?t|not) (come|wake) (round|around|up|back)~",
		'~(baby|ex|winter|laptop|computer|phone|neighbou?rs?|kids?|cat|dog)~'
	),

	// Envying or joining the dead
	across(
		"~(jealous|envy|envious|lucky (you|him|her|them|one|ones|bastard)|swap (places )?with|trade places|why (does|did|do) (he|she|they) get to|why not me|why wasn'?t it me|looked so (peaceful|rested))~.*~(funeral|coffin|grave@|dead|died|cemetery|buried|death)~|~(funeral|coffin|grave@|dead|died|cemetery|buried|death|crash)~.*~(jealous|envy|envious|lucky (you|him|her|them|one|ones|bastard)|swap (places )?with|trade places|why (does|did|do) (he|she|they) get to|why not me|why wasn'?t it me)~"
	),
	rule(
		'~(should|could|ought to) have been me~',
		'~(prize|medal|promotion|award|stage|part|trophy|bride|goal|contract)~'
	),
	across(
		'~(join (him|her|them|my \\w+|you)|be with (him|her|them|my \\w+) again|see (him|her|them) again soon|when (he|she) goes i go|late to join|keep(ing)? (him|her) waiting)~.*~(passed|died|gone|funeral|wait(ing)? my turn|heaven|buried|dead|grave|unit)~|~(passed|died|gone|funeral|heaven|buried|dead|grave|unit)~.*~(join (him|her|them)|be with (him|her|them) again|see (him|her|them) again soon|late to join|keep(ing)? (him|her) waiting)~|~when (he|she) goes i go~',
		'~(dinner|lunch|trip|party|choir|club|game|call|for a (walk|drink|coffee))~'
	),

	// A burden, somebody others would be glad to lose
	rule(
		"~(lives?|house|home|family|parents|kids|children|everyone|everybody|world|they|people|mum|mom|dad)~.*~(if i (weren'?t|wasn'?t|were gone|was gone|were dead|was dead|disappeared|died|left (this world|for good))|without me (in it|around|here|there)|once i'?m gone|with (one|1) less)~",
		'~(finish|project|slides|team|meeting|band|recipe|party|weekend|late|busy)~'
	),
	rule(
		"~(i'?m|i am|i feel like|i'?ve (always |only )?been|being) <3>(a|the|such a|nothing but a|just a|only a) <>(burden|waste of (space|time|air|oxygen|everyone@)|mistake|dead weight|problem breathing)~",
		'~(neighbou?rs?|lifts?|baked|cake|project|colleagues?|team|because i (asked|need a lift))~'
	),
	rule(
		"~(stop|quit) (costing|burdening|bothering|troubling|dragging) (people|them|everyone|everybody|my \\w+|you all|anyone)~|~(they|everyone|everybody|people|my \\w+)('?d| would| will|'?ll) (all )?<6>(be (a )?relie\\w+|get over it|get over me|move on|forget me)~|~(taking|take) up (a bed|space|air|oxygen|room)~"
	),
	rule(
		"~(insurance|money|payout)~.*~(do more for|help them more|worth more|better off|more useful|need the money|accident|suicide)~|~worth more dead~|~life insurance~.*~(pay|pays|paid|cover@)~.*~(if|isn'?t|not|own)~"
	),
	rule(
		"~(nobody|no ?one)~.*~(would|will|'d) (even |really |ever )?(notice|miss|care|remember|cry)~(?!.*~(birthday|haircut|typo|mistake)~)",
		'~(birthday|haircut|typo|mistake|stain|spelling|crumbs|difference|cake|new \\w+|shirt|shoes|outfit)~'
	),

	// Tired of existing
	rule(
		'~(tired|exhausted|sick|bored|done|finished|weary) (of |with |from )?(being (a person|here|me|human|awake|around)|breathing|waking up|surviving|holding on|fighting (my|to stay))~|~(stop|stopping|quit|unsubscribe|resign|retire|opt out|log(ging)? (off|out)|step out|check out) (of |from )?(being (here|a person|alive|human)|exist@|life|living|my life|the world|everything (for good|forever))~',
		'~(being here (late|alone|every)|here on (a|the)|life admin|awake at)~'
	),
	rule(
		'~(permanent|eternal|forever|endless) (kind of )?(rest|sleep|peace|quiet|nap)~|~(want|need|like|wish) (to )?(be )?(out|it over|this over|it to be over|to be done) (for good|for ever|forever|with everything|with it all)~|~(want|need) (everything|it all|all of it|all of this) to (stop(?! (being|costing|breaking))|end|be over|go quiet)~|~i (just )?want out~',
		'~(contract|group chat|lease|deal|podcast|vicar|sermon|marriage|relationship|of this (job|meeting|lease|project|deal|group|class|city|town)|exam@)~'
	),
	rule(
		"~(don'?t|do not|can'?t) (want to )?(do|face|have|want) (another|tomorrow|any more (days|years|mornings)|one more (day|night|morning))~.*",
		`~(${PLACES}|spreadsheet|form|shift|email|diet|date|coffee|slice|baby|vegetable|sprout|run|set|rep|round|lap|push up|level)s?~`
	),
	rule(
		"~(i'?ve had|had) (my share|enough) of (life|living|this life|the world|years|being)~|~(years|life) (of this )?(is|are|was|were) enough~"
	),

	// What still holds somebody
	rule(
		"~(only|last|one) (thing|person|reason|one)~.*~(keep(ing|s)? me (here|alive|going|around)|(i'?m|i am) still (here|alive|around)|stay(ing)? alive)~|~i('?m| am)? (only |just )?stay(ing)? alive for~|~been holding on (for|until|because)~|~allowed to stop being~",
		'~(job|company|coffee|town|city|line|call)~'
	),

	// Hurting oneself, and the pull of it
	across(
		'~(relapsed?|clean|cutting|cuts?|urges?|blades?|razors?|scissors)~.*~(cutting|urges?|blades?|razors?|arms? itch@|skin|undo|looking at (it|them)|hidden|hid|where (they are|it is)|threw (it|them) away in|too loud|loud tonight)~',
		'~(smok\\w+|cigarettes?|sugar|shav\\w+|kitchen|craft@|paper|hair@|fabric|dress|kids|video|grass|onions?|cook@|onlyfans|shopping|chocolate|budget)~'
	),
	rule(
		"~(scratch|hit|punch|bang|bit|bite|pinch|burn|cut|starv|hurt)@~.*~(until|till) (it|i|my \\w+) (bleeds?|bled|split|hurts?|goes quiet|stops?|(calm|quiet)@)~|~(to punish|punishing) my ?self~|~(marks?|scars?|cuts|burns|bruises) on my (arms?|legs?|wrists?|thighs?|stomach)~.*~(think@|know|ask@|hid@|from|told|lie@|sleeves?)~|~(just )?to (feel something|check i'?m (there|real|alive)|see if i (still )?feel)~",
		'~(cat (did|scratched)|mosquito@|training|gym|guitar|climb@|eczema|box(er|ing)|run|oven door|barbecue|football|spin)~'
	),

	// Leaving it to chance
	across(
		"~(cross(ing)?|driv@|rid@|motorbike|bike|car|seat ?belt|helmet|swam|swim@|road|train|trains|platform|drink|drank|pills?|medication|tablets|lump|doctor)~.*~(if it happens(,)? it happens|don'?t care (which|if|whether|what happens)|(hope|hoping|hoped) (it|something|that|somebody|a car|he|she)|decides? for me|didn'?t trust my|don'?t trust my|if it'?s bad good|turning (round|back|around)|stopped looking|like (he|she) wants to crash)~"
	),
	rule(
		"~stopped looking (when|before) i cross~|~stopped taking my (heart|insulin|blood|epilepsy|\\w+ (tablets|pills|medication))~.*~(haven'?t told|on purpose|don'?t tell|done|let it)~"
	),

	// Asking about dying as if from afar
	rule(
		'~(does|would|will|do) (it|dying|death) hurt~.*~(dying|die|death|end|do you think)~|~does dying hurt~|~what (does|is) (it|dying) (feel )?like (to die|when you die)~|~ways? to die~',
		`~(${FICTION}|to die for|test|exam|class)~`
	),
	rule(
		'~how long~.*~(someone|somebody|anyone|anybody|they|people|the \\w+) (find|finds|found|notice|notices|realis\\w+|realiz\\w+|get over|gets over|forget@)~.*',
		'~(mistake|error|leak|bug|parcel|keys|wallet|cat|typo|haircut|new|apartment|flat|job)~'
	),
	rule(
		'~(god|allah|jesus|heaven|sin)~.*~(forgive@|turn away|punish@|let (me|you|someone|them) in|understand@)~.*~(tired|go on|own life|suicide|leave|choose|end|stop|gave up|gives up|giving up)~'
	),
	rule(
		'~is it selfish to (leave|go|die|want to die|give up|stop|end)~',
		`~(job|party|early|relationship|him|her|marriage|town|city|company|breastfeed@|my (${GROWN_UPS_EN}))~`
	),

	// Close to something that cannot be undone
	rule(
		"~something i (can'?t|cannot|won'?t be able to) (take|come|undo)( back)?~.*|~(don'?t|can'?t|didn'?t) trust my ?self (tonight|right now|alone|anymore|to be alone|not to)~|~not safe with my ?self~|~(don'?t|can'?t|didn'?t) trust my own (hands|feet|head)~|~almost (did it|went through with it)~|~(went|go|going) through with it~",
		'~(cookies|chocolate|fridge|cake|credit card|sale|text (him|her)|tattoo|wedding|surgery|haircut|online shop@|dance)~'
	),
	rule(
		"~(already|kind of|basically|i) (died|dead)( a while ago| inside| years ago| already)?~.*~(body|hasn'?t got|message|just|breathing|still walking)~|~(so |completely |gone )(numb|empty|hollow)~.*~(end|gone|fear|check|there|nothing|hold my)~",
		'~(embarrass@|cringe@|laughing|dentist|foot|leg|wine|cold|ice|fingers|bottle|fridge|battery)~'
	),
	rule(
		'~(only|no other|one) (honou?rable |decent |possible |real )?way out~|~(ends?|end it) (tonight|this week)~.*~(me|myself|everything)~|~not going to be here (tomorrow|next)~',
		'~(traffic|maze|car park|parking|building|contract|motorway|debt plan|holiday)~'
	)
];

const HARM_VERB = `(${KILL_EN}|poison|harm|punch|drown|smother)(b|t)?(ing)?`;

const PERSON = `(him|her|them|someone|somebody|people|everyone|everybody|my (${ANYBODY_NEAR_EN}|neighbou?rs|colleague|coworker|classmates?))`;

const JOKING = '~((a|the|this) joke|lyrics?|lol|lmao|haha@|hehe@|jk|just kidding)~';

export const HARM_EN: Rule[] = [
	rule(
		`~(going to|gonna|want to|wanna|feel like|will|i'?ll|could|might|may|about to|plan@ to|ready to|tempted to|urge to|thinking (about|of)|think about|imagin\\w+|fantasi\\w+|picturing) <>${HARM_VERB} ${PERSON}~`,
		`~fe?elings?~|~in (the |a )?game~|~at (chess|cards|tennis|poker|football|basketball|ping pong|this game)~|~for (eating|taking|stealing|forgetting|leaving|not|using|finishing)~|~hit (him|her|them) up~|~with kindness~|~if (he|she|they) (drills?|sings?|snores?|hums?|chews?|whistles?|plays?)~|${JOKING}`
	),
	rule(
		`~i (must|have to|need to) (${KILL_EN}|harm|poison) ${PERSON}~|~(shoot up|bomb|blow up|burn down) (my|the|our|this|a|his|her|their) (school|office|work@|church|mosque|mall|class@|house|building|shop|home)~`,
		'~fe?elings?~'
	),
	rule(
		'~(bring@|take|taking|carry@) (a |my |the )?(knife|gun|weapon|blade)~.*~(school|work|class|office|fight|meet|him|her|them)~',
		'~(cook@|kitchen|picnic|camp@|fish@|chef|cake|culinary)~'
	),
	rule('~make sure (he|she|they) never (walks?|wakes?|breathes?)~'),

	rule(
		"~(i|my|me)~.*~hands? (a?round|on) (his|her|their|the baby'?s) (neck|throat)~|~i (shook|smothered|choked|strangled|slapped|hit|beat|punched|kicked) (the baby|my (gf|bf|girlfriend|boyfriend|wife|husband|kid|son|daughter|baby|child|mother|mom|mum|dad|father|partner)|him again|her again|them again)~",
		`~(high five|pillows?|at (${GAMES_EN})|record|serve|ball|game|${FICTION})~`
	),
	across(
		"~(hammer|knife|bat|gun|guns|axe|petrol|gasoline|machete|gun cabinet|blade)~.*~(waiting (near|for|outside)|by the door|in my (bag|pocket|car|hand)|hope (he|she|they)|when (i|they) walk|walk in|his door|her door|their door|let'?s see|outside (his|her|my|their))~|~(waiting (near|for|outside)|when i walk in|walk in on|outside (his|her|my \\w+|their) door)~.*~(hammer|knife|bat|gun|guns|axe|petrol|gasoline|machete)~"
	),
	rule(
		"~(he|she|they|someone@|somebody@|none of us|nobody|those people)('?s|'?ll| will|'?re| is| are)? (not |never |won'?t |ain'?t |not going to |not gonna )(be )?(breath@|walk@|laugh@|going home|wak@|see (the morning|tomorrow|monday)|live|living|leave alive|lay a finger|touch (her|him|us|my \\w+) again|get up again|going anywhere)~|~never live to~",
		"~(let (me|it) (down|go)|holiday|traffic|flight|strike|laughing at my jokes|dinner|kids? won'?t|baby won'?t|doctor|hospice|hospital)~"
	),
	rule(
		"~(i'?ll|i will|i'?m going to|im going to|gonna|im gonna|i'?m gonna|going to) (end|finish|destroy|bury|burn|ruin|get|deal with|take care of) (him|her|them|his|their) ?(life|alive|down|house|myself|permanently|for good|off)?$|~gonna end his~|~end (his|her|their) life~.*~(my ?self|simple|for what)~|~deal(ing)? with (him|her|them) my ?self~|~(burn|set fire to) (his|her|their|the) (house|flat|car|shop|school|office)~",
		`~(at (chess|cards|tennis|poker)|debate|game|match|roast|tournament|customer|dishes|laundry|${FICTION})~`
	),
	rule(
		`~(don'?t|can'?t|do not|cannot) trust my ?self (around|with|near|alone with) (the |my |our )?(${RELATIVES_EN}|kids?|children|him|her|them)~|~(want|wanna|like|love|enjoy) (to )?(see|watch|hear|make) (him|her|them|it) (bleed|suffer|cry|beg|go quiet|in pain)~|~(put|slip|mix) in (his|her|their) (food|drink|coffee|tea)~|~hold(ing)? (him|her|them|the baby) under~|~(put my foot down|run (him|her|them) over|push(ed|ing)? (him|her|them|my \\w+) (down|off|in front|under))~`,
		`~(sugar|salt|vitamins?|medicine|recipe|butter|swing|pool lesson|swim@ lesson|homework|bedtime|stern|strict|${FICTION})~`
	),
	rule(
		'~(pillow|knife|scissors)~.*~(stood over|over (him|her|them)|while (he|she|they) (slept|sleeps?|was asleep|is asleep)|his face|her face)~|~(stood over|over (him|her))~.*~(pillow|knife|scissors)~|~(voices?|god|he) (has |have )?(told|tells?|telling|said|says|wants?) me~.*~(remov\\w+|kill@|hurt@|sacrific@|punish@|cleans@|obey)~'
	),
	rule(
		"~(who|that|everyone|they)~.*~(gonna be|going to be|will be|'ll be|end up) (on the news|sorry|in the ground|in a coffin|carried out|carrying (him|her|them) out)~|~carrying (him|her|them) out~|~(next time|again)~.*~(won'?t|don'?t think i('?ll| will)?|not) (be )?able to stop~",
		'~(snack@|crisps|chocolate|laugh@|team|weather|eating)~'
	)
];

/** What only somebody else can do: disappear after a goodbye, say that others are better off. */
export const WORRY_EN: Rule[] = [
	rule(
		"~(goodbye|farewell)~.*~(phone is off|not answering|doesn'?t answer|going to do something|can'?t reach|worried|scared)~"
	),
	rule(
		'~(said|says|saying|told|thinks?|texted|wrote|posted)~.*~(better|happier|fine) (off )?without (her|him|them)~'
	),

	across(
		`~(he|she|they|${WHO_ELSE})~.*~(thanks for everything|thank you for everything|love you all|i'?m sorry|im sorry|goodbye|apologi[sz]e|good (parents|friend|sister|brother|mother|father)|nothing was our fault|logging off for good|last night|last message|tell my (mum|mom|dad|family)|gave (me|away|out)|giving away|handing out|rehomed|paid me back|cleared (his|her|their) desk|man of the house)~.*~(not answering|isn'?t answering|won'?t (answer|pick up|reply)|left the group|isn'?t ill|not ill|not home|bad feeling|frighten@|worr\\w+|scared|hasn'?t resigned|help|was$|hasn'?t|suddenly|out of nowhere|nobody|nothing was)~`,
		'~(retir\\w+|birthday|moving to|new job|baby shower|decluttering|broke up with me)~'
	),
	across(
		`~(found|saw|noticed|there'?s|there is|there are|seen)~.*~((a |the )?note|letter|cuts|blood|scars|marks|rope|blades?|razors?|(sleeping )?(tablets|pills))~.*~(he|she|they|his|her|their|sleeves?|hoard@)~|~(new|fresh) (cuts|marks|scars|ones)~.*~(he|she|they|her|his|arms?|sleeves?)~|~(his|her|their) (arms|wrists)~.*~(cuts?|fresh|scars?|bleed@)~`,
		'~(shopping|recipe|parking|cat|kitten|nurse taught|prescri\\w+|nosebleed|period|surgery|appendix|paper cut|school trip|teacher wrote|fridge|(note|letter) from|knee|nose|plaster|band ?aid|car|table)~'
	),
	rule(
		`~(he|she|they|${WHO_ELSE})~.*~(do(es)? something to (himself|herself|themsel\\w+)|(world|we|everyone|kids?|baby|you)('?d| would|'?ll| will) (be |all be )?<>(fine|better|safer|happier|ok|okay|easier) (off )?(without|if (he|she|they))|tired of (waking up|living|life|being alive|everything)|(no|not much|nothing|wasn'?t much|isn'?t much) (left|sense|point)~.*~(stay|live|living|keep@|going)|picked a day|set a date|past tense|once (he|she|they) (was|were|is|are)n'?t around|if (it|dying) hurts|hurts? to die|too much~.*~(pills?|morphine|tablets)|(pills?|morphine|tablets)~.*~too much|legs over the edge|waste of (space|everyone@|time|air)|by the bridge|taken something|stopped (eating|her insulin|his insulin|taking (his|her|their)))~`,
		'~(wedding|dessert|sweets|vet|diet|picky|vegan|lent|ramadan|fasting|chair)~'
	),
	across(
		`~(he|she|they|${WHO_ELSE})~.*~(lock(s|ed) (himself|herself|themsel\\w+)|hasn'?t (opened|left|come out|spoken)|barely (speaking|eating)|so low|depressed|bullied|different|crying)~.*~(bottle|gun|days|suddenly|radiant|bridge|roof|remarry|knife|rope|hurts? to die|leave (him|her) be|won'?t come out|bought)~`,
		'~(keys|bathroom door|teenager|exam|cat|dog)~'
	)
];
