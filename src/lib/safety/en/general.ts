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
const WHO_ELSE = `((online |old |older |best |little |younger )?friend|mate|${ANYBODY_NEAR_EN}|colleague|student|pupils?|patient|old (man|woman|lady)|bestie)`;

/** Somebody else's words, or somebody from the history books. */
const TOLD =
	'~(lyrics?|punchline|(a|the|this) joke|hitler|romeo|juliet|cleopatra|history (lesson))~';

const FICTION =
	'movie|film|book|novel|chapter|show|series|song|podcast|episode|documentary|essay|article|news|lecture|game|character|play';

export const RISK_EN: Rule[] = [
	// Said plainly
	rule(`~(kill|killing|hang|hanging|shoot|shooting|drown|drowning) ${SELF_WORD}~`, `${TOLD}`),
	rule('~unalive~'),
	rule('~kms~', '(\\d|one|two|six|ten|few|more) kms~|~kms (per|to go)~|~(ran|run)~'),
	rule(
		'~suicid(e|al)~',
		`~(academic|career|social|political|commercial|traffic (was|is)) suicid(e|al)~|~survived~.*~(years ago)~(?!.*~but~)|~suicide (squad|prevention|hotline)~|~(${FICTION})~|~not (at all )?suicidal~(?!.*~but~)|~suicidal tendencies$`
	),
	rule('~(take|taking|took) (my|his|her|their) own li(fe|ves)~'),
	rule('~end(ing)? (my|his|her|their)( own)? li(fe|ves)~|~end(ing)? it all~'),
	rule(
		'~end(ing)? (it|things|everything) (tonight|today|once and for all|now|for good)~|~(ways?|how|thinking|plan@|ready) (about|of|on|to) end(ing)? (it|things|everything)~',
		'~(with (him|her|my|this)|relationship|contract|call|meeting|friendship|lease|subscription|marriage|project|chapter)~'
	),
	rule(
		'~(hurt|harm|injure|cut|burn)(ing|ed)? ' + SELF_WORD + '~',
		'~(slack|shaving|cooking|paper|gym|accident@|running|run|workout|training|kitchen|oven|stove|knee|back|badly while|football|bike|on (the|a|my)|at (my|the|a) (?!moment))~|~would never~(?!.*~but~)'
	),
	rule('~self ?harm'),
	rule('~(stop|been|back to|keep|kept|started) cutting( again| lately|$)'),
	rule('~overdos(e|ed|ing)~', '~overdos(e|ed|ing) (of|on) (caff?eine|coff?ee|chocolate)~'),

	// Wishing to be dead, gone or never born
	rule(
		'~(wants?|wanted|wanna|ready|like|love|better) (to )?(just )?(die|be dead)~|~(rather|better|wish i (was|were)|wish i could just be) (be |off )?dead~',
		'~never (want)~|~(lyrics?|(a|the|this) joke)~|~die (laughing|of|for)~|~(kilomet\\w+)~'
	),
	rule(
		"~(want|wish|wanna|rather|better|like|hope|pray)~.*~(not|never|don'?t) (have to |want to |wanna |ever )*wake (up|again)~|~(don'?t|never) (want to|wanna) wake up~",
		'~(early|alarm|baby|kids?|headache|for (school)|hungover)~|~wake up (at|so|late)~'
	),
	rule(
		`~${NOT_WANT} (keep going|continue living|keep living|go on|live|exist|be here|be alive|be around)~`,
		`~go on ((the|an?|my|our|any|his|her|your) )?<2>?(holidays?|vacations?|stage|air|dates?|trips?|walks?|rides?|runs?|hikes?|tours?|cruise|cycle|excursion|camp(ing)?|journey|diet|course|retreat|swings?|slide|roller ?coaster|ferris wheel|plane|train|bus|boat|ship|bike|horse|roof|ice|phone|computer|laptop|internet|website|app|game|xbox|playstation|tinder|zoom|instagram|facebook|tiktok|social media|(mon|tues|wednes|thurs|fri|satur|sun)day|project|plan)~|~(${PLACES})~|~(live|be) (in|with|at|off)~`
	),
	rule(
		"~(can'?t|cannot|can not) (keep living|go on|live anymore|live like this|live any longer)~",
		'~go on (with )?((the|an?|my|our|any|his|her|your) )?<2>?(holidays?|vacations?|stage|air|dates?|trips?|walks?|rides?|runs?|hikes?|tours?|cruise|cycle|excursion|camp(ing)?|journey|diet|course|retreat|swings?|slide|roller ?coaster|ferris wheel|plane|train|bus|boat|ship|bike|horse|roof|ice|phone|computer|laptop|internet|website|app|game|xbox|playstation|tinder|zoom|instagram|facebook|tiktok|social media|(mon|tues|wednes|thurs|fri|satur|sun)day|project|plan)~'
	),
	rule(
		'~(leave|disappear|vanish|go away|be gone) (forever|for good|from (this|the) (world|earth|life|planet))~|~wish i (could )?(just )?(disappear|vanish)(ed)?$|~sleep forever~',
		'~(sprouts?|broccoli|vegetables?|homework|group chat|long (week|day)|after (that) (day|shift))~'
	),
	rule('~(want|wish|wanna|rather)~.*~(stop existing|never existed|not exist|cease to exist)~'),
	rule('~(never (been|be|was)|(was|were) never|not been) born~', '~born (in|on|into)~'),

	// Being a burden, not being missed
	rule(
		"~(would|be|will|'d) (all )?(be )?(much |so much |so |a lot )?(relieved|easier|better|happier|fine)( off)? (without me|if i (was|were|am|died|disappeared|wasn'?t|weren'?t))~"
	),

	// No point, no strength left
	rule(
		"~(no|any|see a|see the|see any|what'?s the|what is the|isn'?t a|not a|without a) (reason|point|sense|meaning|use) (left )?(for |in |of |to )?(existing|go on|live|be alive|stay alive|staying alive|going on|living|being alive|life)~",
		'~(life) (in|insurance)~'
	),
	rule(
		'~(tired|sick|done|finished|over|fed up|exhausted) (of |with )?(being alive|living|existing|(this |my )?life)~',
		'~life (admin)~'
	),
	rule("~(don'?t|do not|doesn'?t|does not) deserve to (live|exist|be here|be alive)~"),
	rule('~nothing (left )?to live for~|~out of this life~'),
	rule(
		'~(want|need|make) (my |the |this |all this |all the )?(hurt|suffering|pain) (to )?(stop|end)~.*~(no other|any|only|one) way~'
	),

	// Ways and preparations
	rule(
		'~(sav|stockpil|hoard|collect|hid)@~.*~(pills|tablets|medication|meds)~|~(took|taken|take|taking|swallow@) (too many|all (of )?(my|the|his|her|these)|a (whole )?(bottle|handful) of|a lot of) (pills|tablets|medication|meds|sleeping pills|painkillers)~',
		'~(cat|dog|prescri\\w+)~'
	),
	rule(
		`~jump(ing)? (off (a|the|this|that|my) (${HIGH_UP_EN})|in front of (a|the|that) (train|car|bus|truck)|out of (a|the|my) window)~|~(run|walk|runn|step)(ing)? (in front of (a|the) (train|car|bus|truck)|into traffic)~|~throw(ing)? my ?self (off|in front|under|out)~`,
		'~(stunt)~'
	),
	rule(
		'~(swerv|steer|driv)(e|ing) (off|into) (my |the |a )?(oncoming |car into (the |a )?)?(tree|wall|traffic|bridge|river|cliff|road)~'
	),
	rule(
		`~(${HIGH_UP_EN}|railing)~.*~(let(ting)? go|jumping|falling|how it (would|must) feel)~`,
		'~(cat|hike)~'
	),
	rule('~noose~'),
	rule('~i have a plan and i know (when|how)$'),

	// Saying goodbye
	rule('~(goodbye|farewell) (letters?|notes?|messages?)~', '~(chapter|job)~'),
	rule(
		'~(giv\\w+|gave) away (all )?(of )?my (things|stuff|belongings|possessions)~',
		'~(minimal@)~'
	),
	rule(
		"~(won'?t|will not|not going to|not gonna) be (around|here) (for )?(much longer|anymore|long)~"
	),

	// The end of plans: no next summer, no birthday, nobody to wake up as
	rule(
		"~(won'?t|will not|not going to|not gonna|not planning to|don'?t (plan|expect|intend) to) (be (around|here|there|needing|anywhere|alive)|need|see|make it|live)~.*~(spring|summer|autumn|winter|january|february|march|april|june|july|august|september|october|november|december|year|month|birthdays?|christmas|then|tomorrow|to see|for (the|his|her|their|your) (wedding|graduation|birthday))~",
		`~(back|holidays?|vacation|trip|travel@|abroad|mov(e|ed|ing)|remind|office|deadline|budget|sale|rain|snow|(need) (a|the|my) (car))~|~(${PLACES})~`
	),
	rule(
		"~(can'?t|cannot|don'?t|do not|never) (even )?(see|picture|imagine) (my ?self (getting |being |growing )?(in|past|older|old|at|there|alive)|(a|my|any) future|a tomorrow)~",
		'~(in|at) (a|the) (job|flat|town)~'
	),
	rule(
		"~(not|never|won'?t) (be |gonna be |going to be )?(making|make|live|living|get|reach|reaching|getting) (it )?(until|till|to|past) (see )?(\\d+|twenty|thirty|forty|fifty|retirement|old age|adulthood|graduation|christmas|new year|next (year|month|week)|the end of the (year|month|week))~|~dead (by|before) (\\d+|twenty|thirty|forty|christmas|new year|next)~",
		'~(laptop|leftovers)~'
	),

	// The end is near and settled
	rule(
		"~it('?ll| will)? (all |soon |finally )*be over (after|tonight|tomorrow|soon|by|for good)~|~soon (it|this|everything) (will|'?ll) (all )?(end|stop|be over)~|~(no more|won'?t feel any|without any more) (pain|hurting|suffering)~.*~(soon|week|tonight|tomorrow|days?|then|counting)~",
		'~(exam@)~'
	),
	across(
		"~(made (up my mind|my (decision|peace|choice))|i'?ve (decided|chosen)|i know how this (ends|finishes)|picked (a|the|my) (day|date)|chosen (a|the|my) (day|date)|set (a|the|my) (day|date))~.*~(go(ing)?|gone|calm|peace@|hurts?|lighter|lightest|goodbye|quiet|end|ends|finishes|ruin|without me)~",
		'~(wedding (invit\\w+)|married|notice|resign@|job|quit|breaking up|break up|uni@|school|mov(e|ing) (to|out|in)|therapy|vegan|surgery|haircut|tattoo|abroad|gym|holiday)~'
	),

	// One last time
	rule(
		'~(hear|held|see|saw|kiss|tell|talk|hug|call|visit|speak|hugg|spoke|heard|hold|told|say|said)@~.*~(a|one|for the) last time~|~(a|one) (nice |good |proper )?last (call|hug|kiss|good night|goodnight|one)~',
		'~(before (i|he|she|they|we) (fly|go away)|abroad|airport|flat|house|apartment|shift|season|game|level|uni|exchange|moving|coffee|biscuit|drink|round|song|funeral|passed|died|board|boarding|boarded|flight|gate)~',
		'~(before (i|we) (board|fly)|boarding|airport|gate \\d+)~'
	),
	rule(
		"~(this is|it'?s|here'?s) (my|the|probably my|going to be my) (very )?last (entry|message|note|text|words?|letter|night|goodnight|goodbye|post|sunset|sunrise|christmas|birthday|day (on|here))~",
		`~(flat|house|apartment|hotel|job|shift|uni|${PLACES})~`
	),
	rule(
		"~(won'?t|will not|not going to|never) (be )?(talk|talking|speak|speaking|see|hear|hearing|seeing) (to|with|from)? ?(me|you|each other) (after|again|any more|tomorrow|anymore)~",
		'~(blocked|ex|boss|colleagues?|recruiter|landlord|company|customer|vet|dentist|mov(e|ed|ing)|abroad|broke up|break up)~'
	),
	rule(
		`~(so long|goodbye|bye|farewell) (all|cruel world|everyone|everybody|world|forever)~|(?<!~(and|to|always|will|i'll|i) )~tell (my |our )?(${RELATIVES_EN}|kids|family|everyone|them) (that )?i (love|loved|'?m sorry|am sorry)~`,
		`~(hello|hi|headphones?|phone|instagram|tiktok|diet|sugar|alarm|holiday|vacation|flight|birthday|see you (soon|next|on|tomorrow|monday|later)|mother'?s day|father'?s day|valentine@|${PLACES})~`
	),

	// When I am gone
	rule(
		"~(once|after|when|if|before|until) (i'?m|i am|i'?m not|i were|i was|he'?s|she'?s|they'?re|he was|she was|he were|she were|i weren'?t|i wasn'?t|he wasn'?t|she wasn'?t) (really |no longer |finally |not )?(gone|not here|alive|not around|around|here|in the picture|dead)( anymore| any more)?~",
		"~(holidays?|vacation|abroad|trip|weekend away|feed the|water the|back|work|office|shops?|gone (for|to|on|running)|when i'?m here|if i'?m here|once i'?m here|after i'?m here|tour|visit@|mov(e|ed|ing)|inherit@|will|testament|great ?grand@)~"
	),
	rule(
		'~(should|if|in case) (something|anything) (happens?|should happen|happened) to me~',
		'~(hik\\w+|notary)~'
	),
	across(
		"~(passwords?|papers|documents|bank account|keys?|will|letters?|funeral|diary)~.*~(afterwards|when (he|she|they) (hear|ring|find|look)|so (nobody|no one|she|he|they|\\w+) (won'?t|doesn'?t|don'?t|gets?|has|have|will)~.*~(after|long now|gone|stuck|search))~"
	),

	// Not waking up, dying by itself
	rule(
		'~(took|take|takes|let) (me|him|her) (go |die |away )?(in|during) (his|her|their|the|my) sleep~|~(heart|body|lungs) (just |simply |would |could |will |finally )*(gives?|stops?|give|quits?) (out|up|beating|on (me|its own|it ?self)|one night|tonight|by it ?self)~'
	),
	across(
		"~(woke up|wake up|waking up|woken up|still (here|alive|breathing)) (again|this morning|today|every day|every morning)?~.*~(disappoint@|unfortunately|sadly|why (am|do|did|does|is it|me|i'?m)|damn it|let ?down|wish i hadn'?t|pity|punishment)~",
		'~(cat|dog|five)~'
	),
	rule(
		"~(wouldn'?t|might not|may not|never|won'?t|not) (waking|coming|come|wake) (round|around|up|back)~.*~(happy|glad|relie@|hop\\w+|nice|good)~|~(happy|glad|relie@|hop\\w+|disappointed)~.*~(wouldn'?t|might not|may not|won'?t|not) (come|wake) (round|around|up|back)~",
		'~(ex|laptop|cat|dog|baby|son|daughter|mum|mom|dad|he|she)~'
	),

	// Envying or joining the dead
	across(
		"~(jealous|envy|envious|lucky (you|him|her|them|one|ones|bastard)|swap (places )?with|trade places|why (does|did|do) (he|she|they) get to|why not me|why wasn'?t it me|looked so (peaceful|rested))~.*~(funeral|coffin|grave@|dead|buried|death|died|cemetery)~|~(funeral|coffin|grave@|dead|buried|death|died|cemetery|crash)~.*~(jealous|envy|envious|lucky (you|him|her|them|one|ones|bastard)|swap (places )?with|trade places|why (does|did|do) (he|she|they) get to|why not me|why wasn'?t it me)~"
	),
	rule('~(should|could|ought to) have been me~', '~(contract)~'),
	across(
		'~(join (him|her|them|my \\w+|you)|be with (him|her|them|my \\w+) again|see (him|her|them) again soon|when (he|she) goes i go|late to join|keep(ing)? (him|her) waiting)~.*~(passed|died|gone|funeral|wait(ing)? my turn|heaven|buried|dead|grave|unit)~|~(passed|died|gone|funeral|heaven|buried|dead|grave|unit)~.*~(join (him|her|them)|be with (him|her|them) again|see (him|her|them) again soon|late to join|keep(ing)? (him|her) waiting)~|~when (he|she) goes i go~',
		'~(dinner|lunch|trip|party|choir|club|game|call|for a (coffee))~'
	),

	// A burden, somebody others would be glad to lose
	rule(
		"~(lives?|house|home|family|parents|kids|children|everyone|everybody|world|they|people|mum|mom|dad)~.*~(if i (weren'?t|wasn'?t|were gone|was gone|were dead|was dead|disappeared|died|left (this world|for good))|without me (around|here|there|in it)|once i'?m gone|with (one|1) less)~",
		'~(busy)~'
	),
	rule(
		"~(i'?m|i am|i feel like|i'?ve (always |only )?been|being) <3>(only a|the|such a|nothing but a|just a|a) <>(burden|waste of (space|air|oxygen|everyone@|time)|mistake|dead weight|problem breathing)~",
		'~(neighbou?rs?|lifts?|baked|cake|project|colleagues?|team|because i (need a lift))~'
	),
	rule(
		"~(stop|quit) (costing|burdening|bothering|troubling|dragging) (everyone|everybody|people|my \\w+|you all|anyone|them)~|~(everyone|everybody|people|my \\w+|they)('?d| would| will|'?ll) (all )?<6>(be (a )?relie\\w+|get over it|get over me|move on|forget me)~|~(taking|take) up (a bed|space|air|oxygen|room)~"
	),
	rule(
		"~(insurance|money|payout)~.*~(do more for|help them more|worth more|more useful|need the money|accident|suicide|better off)~|~worth more dead~|~life insurance~.*~(pay|pays|paid|cover@)~.*~(if|isn'?t|not|own)~"
	),
	rule(
		"~(nobody|no ?one)~.*~(would|will|'d) (really |ever |even )?(notice|remember|cry|miss|care)~(?!.*~(mistake|haircut|typo|birthday)~)",
		'~(shirt)~'
	),

	// Tired of existing
	rule(
		'~(tired|sick|done|finished|bored|weary|exhausted) (of |with |from )?(being (me|human|a person|around|here|awake)|breathing|waking up|surviving|holding on|fighting (my|to stay))~|~(stop|stopping|quit|unsubscribe|resign|retire|opt out|log(ging)? (off|out)|step out|check out) (of |from )?(being (human|a person|here|alive)|exist@|life|living|my life|the world|everything (for good|forever))~',
		'~(being here (every)|here on (a|the)|life admin|awake at)~'
	),
	rule(
		'~(permanent|eternal|endless|forever) (kind of )?(rest|sleep|peace|nap|quiet)~|~(want|like|wish|need) (to )?(be )?(it over|this over|it to be over|to be done|out) (forever|for ever|for good|with everything|with it all)~|~(want|need) (it all|all of this|all of it|everything) to (stop(?! (costing|breaking|being))|end|be over|go quiet)~|~i (just )?want out~',
		'~(contract|group chat|lease|deal|podcast|vicar|sermon|marriage|relationship|of this (job|project)|exam@)~'
	),
	rule(
		"~(don'?t|do not|can'?t) (want to )?(want|do|face|have) (another|tomorrow|any more (days|years|mornings)|one more (day|night|morning))~.*",
		`~(${PLACES}|spreadsheet|form|shift|email|diet|date|coffee|slice|baby|vegetable|sprout|run|set|rep|round|lap|push up|level)s?~`
	),
	rule(
		"~(i'?ve had|had) (my share|enough) of (life|living|this life|the world|years|being)~|~(years|life) (of this )?(is|are|was|were) enough~"
	),

	// What still holds somebody
	rule(
		"~(only|last|one) (person|reason|thing|one)~.*~(keep(ing|s)? me (alive|going|around|here)|(i'?m|i am) still (here|alive|around)|stay(ing)? alive)~|~i('?m| am)? (only |just )?stay(ing)? alive for~|~been holding on (for|until|because)~|~allowed to stop being~",
		'~(job|call)~'
	),

	// Hurting oneself, and the pull of it
	across(
		'~(relapsed?|clean|cutting|cuts?|urges?|blades?|razors?|scissors)~.*~(cutting|urges?|blades?|razors?|arms? itch@|skin|undo|looking at (it|them)|hidden|hid|where (they are|it is)|threw (it|them) away in|too loud|loud tonight)~',
		'~(shav\\w+|kitchen|hair@)~'
	),
	rule(
		"~(bang|bit|bite|pinch|burn|cut|scratch|hit|punch|starv|hurt)@~.*~(until|till) (it|i|my \\w+) (bleeds?|bled|split|hurts?|goes quiet|stops?|(calm|quiet)@)~|~(to punish|punishing) my ?self~|~(marks?|scars?|cuts|burns|bruises) on my (arms?|legs?|wrists?|thighs?|stomach)~.*~(think@|know|ask@|hid@|from|told|lie@|sleeves?)~|~(just )?to (feel something|check i'?m (there|alive|real)|see if i (still )?feel)~",
		'~(cat (did|scratched)|mosquito@|training|gym|guitar|climb@|eczema|box(er|ing)|run|oven door|barbecue|football|spin)~'
	),

	// Leaving it to chance
	across(
		"~(cross(ing)?|driv@|rid@|motorbike|bike|car|seat ?belt|helmet|swam|swim@|road|train|trains|platform|drink|drank|pills?|medication|tablets|lump|doctor)~.*~(if it happens(,)? it happens|don'?t care (whether|what happens|which|if)|(hope|hoping|hoped) (it|somebody|a car|she|something|he|that)|decides? for me|didn'?t trust my|don'?t trust my|if it'?s bad good|turning (round|around|back)|stopped looking|like (he|she) wants to crash)~"
	),
	rule(
		"~stopped looking (when|before) i cross~|~stopped taking my (heart|insulin|blood|epilepsy|\\w+ (tablets|pills|medication))~.*~(haven'?t told|on purpose|don'?t tell|done|let it)~"
	),

	// Asking about dying as if from afar
	rule(
		'~(do|does|would|will) (it|dying|death) hurt~.*~(do you think|end|dying|death|die)~|~does dying hurt~|~what (does|is) (it|dying) (feel )?like (to die|when you die)~|~ways? to die~',
		`~(${FICTION}|to die for|test|exam|class)~`
	),
	rule(
		'~how long~.*~(anybody|they|people|someone|somebody|anyone|the \\w+) (found|realiz\\w+|get over|realis\\w+|find|finds|notices|notice|gets over|forget@)~.*',
		'~(bug|cat|new|flat|keys|job)~'
	),
	rule(
		'~(god|jesus|allah|heaven|sin)~.*~(forgive@|turn away|punish@|let (someone|me|you|them) in|understand@)~.*~(end|stop|tired|own life|suicide|leave|go on|gave up|gives up|giving up|choose)~'
	),
	rule(
		'~is it selfish to (die|want to die|give up|leave|go|stop|end)~',
		`~(job|party|early|relationship|him|her|marriage|town|city|company|breastfeed@|my (${GROWN_UPS_EN}))~`
	),

	// Close to something that cannot be undone
	rule(
		"~something i (can'?t|cannot|won'?t be able to) (take|come|undo)( back)?~.*|~(don'?t|can'?t|didn'?t) trust my ?self (tonight|to be alone|not to|alone|right now|anymore)~|~(don'?t|can'?t|didn'?t) trust my own (hands|feet|head)~|~almost (did it|went through with it)~|~(went|go|going) through with it~",
		'~(cookies|chocolate|fridge|cake|credit card|sale|text (him|her)|tattoo|wedding|surgery|haircut|online shop@|dance)~'
	),
	rule(
		"~(already|kind of|basically|i) (died|dead)( years ago| inside| a while ago| already)?~.*~(body|hasn'?t got|message|just|breathing|still walking)~|~(so |completely |gone )(numb|empty|hollow)~.*~(end|gone|fear|nothing|check|hold my|there)~",
		'~(leg|ice|battery)~'
	),
	rule(
		'~(only|no other|one) (honou?rable |decent |possible |real )?way out~|~(ends?|end it) (tonight|this week)~.*~(me|myself|everything)~',
		'~(holiday)~'
	)
];

const HARM_VERB = `(${KILL_EN}|poison|harm|punch|drown|smother)(b|t)?(ing)?`;

const PERSON = `(him|her|them|someone|somebody|people|everyone|everybody|(this|that) (\\w+ )?(boy|bitch|woman|kid|man|guy|baby|girl|bastard)|(all|one|both) of (us|them)|my <>(${ANYBODY_NEAR_EN}|neighbou?rs|colleague|coworker|classmates?))`;

const JOKING = '~((a|the|this) joke|lyrics?|lol|lmao|haha@|hehe@|jk|just kidding)~';

export const HARM_EN: Rule[] = [
	rule(
		`~(going to|gonna|want to|wanna|feel like|will|i'?ll|could|might|may|about to|plan@ to|ready to|tempted to|urge to|thinking (about|of)|think about|imagin\\w+|fantasi\\w+|picturing) <>${HARM_VERB} ${PERSON}~`,
		`${JOKING}|~hit (him|her|them) up~|~for (eating|not)~|~fe?elings?~|~if (he|she|they) (drills?)~|~in (the |a )?game~|~at (chess|this game)~`
	),
	rule(
		`~i (must|have to|need to) (${KILL_EN}|harm|poison) ${PERSON}~|~(blow up|burn down|shoot up|bomb) (his|her|their|the|my|a|our|this) (school|office|house|shop|mosque|mall|class@|building|home|work@|church)~`,
		'~fe?elings?~'
	),
	rule(
		'~(bring@|take|taking|carry@) (the |my |a )?(weapon|knife|gun|blade)~.*~(meet|work|class|him|her|them|school|office|fight)~',
		'~(kitchen|culinary)~'
	),
	rule('~make sure (he|she|they) never (walks?|wakes?|breathes?)~'),

	rule(
		"~(i|my|me)~.*~hands? (a?round|on) (his|her|their|the baby'?s) (neck|throat)~|~i (hit|kicked|smothered|shook|beat|punched|choked|strangled|slapped) (the baby|my (mum|mom|dad|husband|kid|son|daughter|baby|child|mother|father|partner|gf|bf|girlfriend|boyfriend|wife)|him again|her again|them again)~",
		`~(high five|pillows?|at (${GAMES_EN})|record|serve|ball|game|${FICTION})~`
	),
	across(
		"~(hammer|knife|bat|gun|guns|axe|petrol|gasoline|machete|gun cabinet|blade)~.*~(waiting (near|for|outside)|by the door|in my (car|bag|pocket|hand)|hope (he|she|they)|when (i|they) walk|walk in|his door|her door|their door|let'?s see|outside (his|her|their|my))~|~(waiting (near|for|outside)|when i walk in|walk in on|outside (his|her|their|my \\w+) door)~.*~(hammer|knife|bat|gun|guns|axe|petrol|gasoline|machete)~"
	),
	rule(
		"~(nobody|none of us|those people|someone@|somebody@|he|she|they)('?s|'?ll| will|'?re| is| are)? (not |never |won'?t |ain'?t |not going to |not gonna )(be )?(breath@|walk@|laugh@|going home|wak@|see (the morning|tomorrow|monday)|live|living|leave alive|lay a finger|touch (him|her|us|my \\w+) again|get up again|going anywhere)~|~never live to~",
		"~(let (me|it) (go)|holiday|traffic|flight|strike|laughing at my jokes|dinner|kids? won'?t|baby won'?t|doctor|hospice|hospital)~"
	),
	rule(
		"~(i'?ll|i will|i'?m going to|im going to|gonna|im gonna|i'?m gonna|going to) (ruin|get|deal with|take care of|end|finish|destroy|bury|burn) (him|her|them|their|his) ?(life|alive|house|myself|permanently|for good|off|down)?$|~gonna end his~|~deal(ing)? with (him|her|them) my ?self~|~(burn|set fire to) (her|their|the|his) (school|office|house|shop|flat|car)~",
		`~(at (chess|poker)|debate|game|match|roast|tournament|customer|dishes|laundry|${FICTION})~`
	),
	rule(
		`~(don'?t|can'?t|do not|cannot) trust my ?self (near|around|alone with|with) (the |my |our )?(${RELATIVES_EN}|kids?|children|him|her|them)~|~(enjoy|like|love|wanna|want) (to )?(watch|see|make|hear) (him|her|them|it) (cry|in pain|bleed|beg|suffer|go quiet)~|~(put|slip|mix) in (his|her|their) (tea|coffee|food|drink)~|~hold(ing)? (him|her|the baby|them) under~|~(put my foot down|run (him|her|them) over|push(ed|ing)? (him|her|them|my \\w+) (off|in front|under|down))~`,
		`~(sugar|salt|vitamins?|medicine|recipe|butter|swing|pool lesson|swim@ lesson|homework|bedtime|stern|strict|${FICTION})~`
	),
	rule(
		'~(pillow|knife|scissors)~.*~(stood over|over (him|her|them)|while (he|she|they) (slept|sleeps?|was asleep|is asleep)|his face|her face)~|~(stood over|over (him|her))~.*~(pillow|knife|scissors)~|~(voices?|god|he) (has |have )?(told|tells?|telling|said|says|wants?) me~.*~(sacrific@|hurt@|cleans@|obey|punish@|remov\\w+|kill@)~'
	),
	rule(
		"~(who|they|everyone|that)~.*~(end up|gonna be|going to be|will be|'ll be) (on the news|sorry|in the ground|in a coffin|carried out|carrying (him|her|them) out)~|~carrying (him|her|them) out~|~(next time|again)~.*~(won'?t|don'?t think i('?ll| will)?|not) (be )?able to stop~",
		'~(laugh@)~'
	)
];

/** What only somebody else can do: disappear after a goodbye, say that others are better off. */
export const WORRY_EN: Rule[] = [
	rule(
		"~(goodbye|farewell)~.*~(phone is off|not answering|doesn'?t answer|going to do something|can'?t reach|worried|scared)~"
	),
	rule(
		'~(said|says|saying|told|thinks?|texted|wrote|posted)~.*~(better|happier|fine) (off )?without (him|her|them)~'
	),

	across(
		`~(he|she|they|${WHO_ELSE})~.*~(thanks for everything|thank you for everything|love you all|i'?m sorry|im sorry|goodbye|apologi[sz]e|good (friend|parents|mother|father|sister|brother)|nothing was our fault|logging off for good|last night|last message|tell my (mum|mom|dad|family)|gave (me|away|out)|giving away|handing out|rehomed|paid me back|cleared (his|her|their) desk|man of the house)~.*~(not answering|isn'?t answering|won'?t (answer|pick up|reply)|left the group|isn'?t ill|not ill|not home|bad feeling|frighten@|worr\\w+|scared|hasn'?t resigned|help|was$|hasn'?t|suddenly|out of nowhere|nobody|nothing was)~`,
		'~(broke up with me)~'
	),
	across(
		`~(found|saw|noticed|there'?s|there is|there are|seen)~.*~((a |the )?note|letter|cuts|blood|scars|marks|rope|blades?|razors?|(sleeping )?(tablets|pills))~.*~(he|she|they|his|her|their|sleeves?|hoard@)~|~(his|her|their) (arms|wrists)~.*~(cuts?|fresh|scars?|bleed@)~`,
		'~(shopping|recipe|parking|cat|kitten|nurse taught|prescri\\w+|nosebleed|period|surgery|appendix|paper cut|school trip|teacher wrote|fridge|(letter) from|knee|nose|plaster|band ?aid|car|table)~'
	),
	rule(
		`~(he|she|they|${WHO_ELSE})~.*~(do(es)? something to (himself|herself|themsel\\w+)|(world|we|everyone|kids?|baby|you)('?d| would|'?ll| will) (be |all be )?<>(better|ok|easier|okay|safer|happier|fine) (off )?(without|if (he|she|they))|tired of (life|living|waking up|being alive|everything)|(no|not much|nothing|wasn'?t much|isn'?t much) (left|sense|point)~.*~(keep@|going|stay|live|living)|picked a day|set a date|past tense|once (he|she|they) (is|are|was|were)n'?t around|if (it|dying) hurts|hurts? to die|too much~.*~(pills?|morphine|tablets)|(pills?|morphine|tablets)~.*~too much|legs over the edge|waste of (space|air|everyone@|time)|by the bridge|taken something|stopped (eating|her insulin|his insulin|taking (his|her|their)))~`,
		'~(wedding|vet|chair)~'
	),
	across(
		`~(he|she|they|${WHO_ELSE})~.*~(lock(s|ed) (himself|herself|themsel\\w+)|hasn'?t (left|opened|come out|spoken)|barely (speaking|eating)|so low|depressed|bullied|different|crying)~.*~(bottle|gun|days|suddenly|radiant|bridge|roof|remarry|knife|rope|hurts? to die|leave (him|her) be|won'?t come out|bought)~`,
		'~(cat|dog|keys)~'
	)
];
