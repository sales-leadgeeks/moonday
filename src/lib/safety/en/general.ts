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
	'school|class|job|mall|party|meeting|work|lecture|event|office|wedding|line|city|town|jakarta|queue|country|gym|traffic|company|team|lesson|zoom|dinner|call|village';

/** People somebody might worry about. */
const WHO_ELSE = `(patient|old (man|woman|lady)|bestie|(online |older |old |best |little |younger )?friend|mate|${ANYBODY_NEAR_EN}|colleague|student|pupils?)`;

/** Somebody else's words, or somebody from the history books. */
const TOLD = '~((a|the|this) joke|lyrics?|punchline|hitler|romeo|juliet|cleopatra|history lesson)~';

const FICTION =
	'novel|series|episode|character|game|film|movie|show|podcast|chapter|book|song|documentary|essay|article|news|lecture|play';

export const RISK_EN: Rule[] = [
	// Said plainly
	rule(`~(kill|killing|hang|hanging|shoot|shooting|drown|drowning) ${SELF_WORD}~`, `${TOLD}`),
	rule(
		'~(should|if|in case) (something|anything) (happens?|should happen|happened) to me~',
		'~(hik_|notary)~'
	),
	rule('~unalive~'),

	// Wishing to be dead, gone or never born
	rule(
		'~(wants?|wanted|wanna|like|ready|love|better) (to )?(just )?(die|be dead)/(wish i (was|were)|wish i could just be|rather|better) (off |be )?dead~',
		'~never want/((a|the|this) joke|lyrics?)/die (laughing|of|for)/(kilomet_)~'
	),
	rule(
		"~(want|wish|wanna|rather|better|like|hope|pray)~.*~(not|never|don'?t) (have to |want to |wanna |ever )*wake (up|again)/(never|don'?t) (want to|wanna) wake up~",
		'~(baby|kids?|for school|hungover|early|headache|alarm)/wake up (at|so|late)~'
	),

	// Being a burden, not being missed
	rule(
		"~(be|will|'d|would) (all )?(be )?(much |so much |so |a lot )?(relieved|happier|fine|easier|better)( off)? (without me|if i (died|wasn'?t|weren'?t|was|were|am|disappeared))~"
	),
	rule(
		`~${NOT_WANT} (keep going|continue living|keep living|go on|live|exist|be here|be alive|be around)~`,
		`~go on ((the|an?|my|our|any|his|her|your) )?<2>?(holidays?|vacations?|stage|air|dates?|trips?|walks?|rides?|runs?|hikes?|tours?|cruise|cycle|excursion|camp(ing)?|journey|diet|course|retreat|swings?|slide|roller ?coaster|ferris wheel|plane|train|bus|boat|ship|bike|horse|roof|ice|phone|computer|laptop|internet|website|app|game|xbox|playstation|tinder|zoom|instagram|facebook|tiktok|social media|(mon|tues|wednes|thurs|fri|satur|sun)day|project|plan)/(${PLACES})/(live|be) (off|in|with|at)~`
	),

	// Not waking up, dying by itself
	rule(
		'~(took|take|takes|let) (me|him|her) (die |go |away )?(in|during) (his|her|their|the|my) sleep/(heart|body|lungs) (just |simply |would |could |will |finally )*(stops?|give|quits?|gives?) (out|beating|on (its own|me|it ?self)|one night|tonight|up|by it ?self)~'
	),
	rule(
		"~(won'?t|will not|not going to|not gonna) be (around|here) (for )?(much longer|anymore|long)~"
	),
	rule(
		"~(can'?t|cannot|can not) (keep living|go on|live anymore|live like this|live any longer)~",
		'~go on (with )?((the|an?|my|our|any|his|her|your) )?<2>?(holidays?|vacations?|stage|air|dates?|trips?|walks?|rides?|runs?|hikes?|tours?|cruise|cycle|excursion|camp(ing)?|journey|diet|course|retreat|swings?|slide|roller ?coaster|ferris wheel|plane|train|bus|boat|ship|bike|horse|roof|ice|phone|computer|laptop|internet|website|app|game|xbox|playstation|tinder|zoom|instagram|facebook|tiktok|social media|(mon|tues|wednes|thurs|fri|satur|sun)day|project|plan)~'
	),
	rule("~(don'?t|do not|doesn'?t|does not) deserve to (live|exist|be here|be alive)~"),
	rule('~(want|wish|wanna|rather)~.*~(stop existing|never existed|not exist|cease to exist)~'),
	rule(
		'~suicid(e|al)~',
		`~(academic|social|career|political|commercial|traffic (was|is)) suicid(e|al)/survived~.*~years ago~(?!.*~but~)|~suicide (squad|prevention|hotline)/(${FICTION})/not (at all )?suicidal~(?!.*~but~)|~suicidal tendencies$`
	),
	rule('~kms~', '(\\d|six|one|two|more|ten|few) kms/kms (per|to go)/(ran|run)~'),
	rule('~end(ing)? (my|his|her|their)( own)? li(fe|ves)/end(ing)? it all~'),
	rule(
		'~end(ing)? (it|things|everything) (tonight|today|once and for all|now|for good)/(ways?|how|thinking|plan@|ready) (about|of|on|to) end(ing)? (it|things|everything)~',
		'~(with (this|him|her|my)|relationship|contract|call|meeting|friendship|lease|subscription|marriage|project|chapter)~'
	),
	rule('~(should|ought to|could) have been me~', '~(contract)~'),
	rule(
		'~(hurt|harm|injure|cut|burn)(ed|ing)? ' + SELF_WORD + '~',
		'~(on (the|a|my)|workout|kitchen|at (my|the|a) (?!moment)|running|training|slack|shaving|badly while|football|cooking|accident@|gym|paper|run|oven|stove|knee|back|bike)/would never~(?!.*~but~)'
	),
	rule('~self ?harm'),
	rule('~(stop|back to|keep|kept|been|started) cutting($| lately| again)'),
	rule('~overdos(e|ed|ing)~', '~overdos(e|ed|ing) (on|of) (coff?ee|chocolate|caff?eine)~'),
	rule('~(never (was|been|be)|not been|(was|were) never) born~', '~born (in|on|into)~'),
	rule(
		'~(disappear|vanish|leave|go away|be gone) (forever|for good|from (this|the) (world|earth|life|planet))/wish i (could )?(just )?(disappear|vanish)(ed)?$|~sleep forever~',
		'~(sprouts?|group chat|long (day|week)|vegetables?|broccoli|homework|after that (shift|day))~'
	),

	// No point, no strength left
	rule(
		"~(no|any|what'?s the|what is the|isn'?t a|see any|without a|see a|not a|see the) (reason|point|sense|meaning|use) (left )?(for |in |of |to )?(existing|go on|live|be alive|stay alive|staying alive|going on|living|being alive|life)~",
		'~life (in|insurance)~'
	),
	rule(
		'~(tired|sick|done|finished|over|fed up|exhausted) (of |with )?(being alive|living|existing|(my |this )?life)~',
		'~life admin~'
	),
	rule(
		'~(steer|driv|swerv)(e|ing) (into|off) (my |the |a )?(car into (the |a )?|oncoming )?(tree|wall|bridge|river|cliff|traffic|road)~'
	),
	rule('~nothing (left )?to live for/out of this life~'),

	// Ways and preparations
	rule(
		'~(stockpil|hid|hoard|sav|collect)@~.*~(pills|tablets|medication|meds)/(took|taken|take|taking|swallow@) (a (whole )?(bottle|handful) of|too many|all (of )?(my|the|his|her|these)|a lot of) (pills|tablets|medication|meds|sleeping pills|painkillers)~',
		'~(cat|dog|prescri_)~'
	),
	rule(
		`~jump(ing)? (off (a|the|this|that|my) (${HIGH_UP_EN})|out of (the|a|my) window|in front of (a|the|that) (train|car|bus|truck))/(run|walk|runn|step)(ing)? (into traffic|in front of (a|the) (train|car|bus|truck))/throw(ing)? my ?self (under|out|off|in front)~`,
		'~stunt~'
	),
	rule('~noose~'),

	// Saying goodbye
	rule('~(goodbye|farewell) (letters?|notes?|messages?)~', '~(chapter|job)~'),
	rule('~(gave|giv_) away (all )?(of )?my (things|stuff|belongings|possessions)~', '~minimal@~'),
	rule(
		"~(don'?t|can'?t|cannot|do not|never) (even )?(see|imagine|picture) (a tomorrow|my ?self (being |getting |growing )?(in|past|older|old|at|there|alive)|(any|a|my) future)~",
		'~(in|at) (a|the) (flat|job|town)~'
	),

	// The end of plans: no next summer, no birthday, nobody to wake up as
	rule(
		"~(won'?t|will not|not going to|not gonna|don'?t (plan|intend|expect) to|not planning to) (see|make it|be (around|here|there|needing|anywhere|alive)|live|need)~.*~(spring|winter|january|february|september|october|summer|autumn|december|year|month|november|birthdays?|then|march|april|june|july|august|christmas|tomorrow|to see|for (the|his|her|their|your) (wedding|graduation|birthday))~",
		`~(holidays?|vacation|abroad|trip|back|travel@|rain|snow|need (a|the|my) car|mov(e|ed|ing)|remind|office|deadline|budget|sale)/(${PLACES})~`
	),
	rule(
		"~(won'?t|not|never) (gonna be |going to be |be )?(making|make|live|living|get|reach|reaching|getting) (it )?(past|until|till|to) (see )?(\\d+|twenty|thirty|forty|christmas|new year|next (year|month|week)|the end of the (year|month|week)|graduation|fifty|retirement|old age|adulthood)/dead (by|before) (\\d+|twenty|thirty|forty|christmas|new year|next)~",
		'~(laptop|leftovers)~'
	),
	rule('~i have a plan and i know (when|how)$'),

	// The end is near and settled
	rule(
		"~it('?ll| will)? (all |soon |finally )*be over (after|tonight|tomorrow|soon|by|for good)/soon (it|this|everything) (will|'?ll) (all )?(stop|end|be over)/(won'?t feel any|without any more|no more) (hurting|suffering|pain)~.*~(soon|week|tonight|tomorrow|days?|then|counting)~",
		'~exam@~'
	),
	rule(
		`~(${HIGH_UP_EN}|railing)~.*~(let(ting)? go|jumping|falling|how it (must|would) feel)~`,
		'~(cat|hike)~'
	),
	across(
		"~(made (up my mind|my (decision|peace|choice))|i know how this (ends|finishes)|picked (a|the|my) (day|date)|chosen (a|the|my) (day|date)|i'?ve (decided|chosen)|set (a|the|my) (day|date))~.*~(lighter|lightest|goodbye|ends|finishes|quiet|end|ruin|calm|peace@|hurts?|without me|go(ing)?|gone)~",
		'~(wedding (invit_)|job|therapy|quit|uni@|breaking up|school|married|notice|resign@|break up|mov(e|ing) (in|to|out)|vegan|surgery|haircut|tattoo|abroad|gym|holiday)~'
	),

	// One last time
	rule(
		'~(hear|see|saw|kiss|tell|talk|hug|call|visit|speak|hugg|held|spoke|heard|hold|told|say|said)@~.*~(for the|a|one) last time/(a|one) (nice |good |proper )?last (hug|call|good night|goodnight|kiss|one)~',
		'~(before (i|he|she|they|we) (fly|go away)|abroad|airport|flat|house|apartment|shift|season|coffee|drink|round|song|funeral|passed|died|game|level|biscuit|uni|exchange|moving|board|boarding|boarded|flight|gate)~',
		'~(before (i|we) (fly|board)|boarding|airport|gate \\d+)~'
	),
	rule(
		"~(here'?s|this is|it'?s) (my|the|probably my|going to be my) (very )?last (night|goodnight|goodbye|christmas|sunset|entry|letter|sunrise|day (on|here)|message|note|post|birthday|text|words?)~",
		`~(job|flat|hotel|uni|${PLACES}|house|apartment|shift)~`
	),
	rule(
		"~(won'?t|will not|not going to|never) (be )?(talk|talking|speak|speaking|see|hear|hearing|seeing) (to|with|from)? ?(me|you|each other) (after|again|any more|tomorrow|anymore)~",
		'~(ex|vet|blocked|colleagues?|dentist|boss|recruiter|landlord|company|customer|mov(e|ed|ing)|abroad|broke up|break up)~'
	),
	rule(
		`~(so long|goodbye|bye|farewell) (cruel world|everyone|everybody|world|all|forever)~|(?<!~(and|to|always|will|i'll|i) )~tell (my |our )?(${RELATIVES_EN}|kids|family|everyone|them) (that )?i ('?m sorry|loved|am sorry|love)~`,
		`~(instagram|hello|diet|sugar|alarm|holiday|vacation|birthday|father'?s day|valentine@|see you (on|next|tomorrow|monday|soon|later)|mother'?s day|${PLACES}|hi|tiktok|headphones?|flight|phone)~`
	),

	// When I am gone
	rule(
		"~(once|after|when|if|before|until) (i'?m|i am|i'?m not|i were|he'?s|she'?s|they'?re|he was|she was|she were|i was|i weren'?t|he were|i wasn'?t|he wasn'?t|she wasn'?t) (really |no longer |finally |not )?(gone|not here|alive|not around|around|here|in the picture|dead)( anymore| any more)?~",
		"~(holidays?|vacation|abroad|trip|back|shops?|gone (for|to|on|running)|weekend away|when i'?m here|if i'?m here|once i'?m here|after i'?m here|tour|visit@|mov(e|ed|ing)|inherit@|will|testament|great ?grand@|work|office|feed the|water the)~"
	),
	across(
		"~(wake up|woke up|woken up|waking up|still (here|alive|breathing)) (this morning|again|today|every day|every morning)?~.*~(disappoint@|punishment|sadly|let ?down|pity|unfortunately|damn it|why (i'?m|am|do|did|does|is it|me)|wish i hadn'?t)~",
		'~(cat|dog|five)~'
	),
	rule(
		'~is it selfish to (die|want to die|give up|leave|go|stop|end)~',
		`~(early|my (${GROWN_UPS_EN})|company|party|city|breastfeed@|him|her|marriage|relationship|job|town)~`
	),
	rule(
		'~(want|need|make) (my |the |this |all this |all the )?(suffering|pain|hurt) (to )?(stop|end)~.*~(no other|only|any|one) way~'
	),
	rule(
		"~(wouldn'?t|might not|may not|won'?t|not|never) (waking|coming|come|wake) (round|around|up|back)~.*~(nice|happy|glad|relie@|hop_|good)/(happy|glad|relie@|hop_|disappointed)~.*~(wouldn'?t|might not|may not|won'?t|not) (come|wake) (round|around|up|back)~",
		'~(ex|laptop|cat|dog|baby|daughter|son|mum|mom|dad|he|she)~'
	),
	across(
		"~(keys?|papers|documents|bank account|funeral|passwords?|will|letters?|diary)~.*~(afterwards|when (he|she|they) (hear|ring|find|look)|so (_|no one|nobody|he|she|they) (won'?t|have|doesn'?t|don'?t|has|will|gets?)~.*~(after|long now|gone|stuck|search))~"
	),

	// Envying or joining the dead
	across(
		"~(jealous|envy|envious|lucky (you|him|her|them|one|ones|bastard)|swap (places )?with|trade places|why (does|did|do) (he|she|they) get to|why not me|why wasn'?t it me|looked so (peaceful|rested))~.*~(funeral|coffin|grave@|dead|buried|death|died|cemetery)/(funeral|coffin|grave@|dead|buried|death|died|cemetery|crash)~.*~(jealous|envy|envious|lucky (you|him|her|them|one|ones|bastard)|swap (places )?with|trade places|why (does|did|do) (he|she|they) get to|why not me|why wasn'?t it me)~"
	),
	across(
		'~(when (he|she) goes i go|join (him|her|them|my _|you)|be with (him|her|them|my _) again|see (him|her|them) again soon|late to join|keep(ing)? (him|her) waiting)~.*~(passed|died|gone|funeral|wait(ing)? my turn|heaven|buried|dead|grave|unit)/(passed|died|gone|funeral|heaven|buried|dead|grave|unit)~.*~(join (him|her|them)|be with (him|her|them) again|see (him|her|them) again soon|late to join|keep(ing)? (him|her) waiting)/when (he|she) goes i go~',
		'~(lunch|trip|choir|dinner|club|party|game|call|for a coffee)~'
	),

	// A burden, somebody others would be glad to lose
	rule(
		"~(house|home|parents|lives?|kids|children|everyone|everybody|world|they|people|family|mum|mom|dad)~.*~(without me (around|here|there|in it)|if i (died|wasn'?t|weren'?t|left (this world|for good)|were dead|was dead|was gone|were gone|disappeared)|once i'?m gone|with (one|1) less)~",
		'~busy~'
	),
	rule('~(took|take|taking) (my|his|her|their) own li(fe|ves)~'),
	rule(
		"~(stop|quit) (costing|burdening|dragging|bothering|troubling) (everyone|everybody|people|my _|you all|anyone|them)/(everyone|everybody|people|my _|they)('?d| would| will|'?ll) (all )?<6>(be (a )?relie_|move on|forget me|get over me|get over it)/(take|taking) up (a bed|space|air|room|oxygen)~"
	),
	rule(
		"~(i'?m|i am|i feel like|i'?ve (always |only )?been|being) <3>(only a|the|such a|nothing but a|just a|a) <>(burden|waste of (space|air|everyone@|time|oxygen)|dead weight|mistake|problem breathing)~",
		'~(neighbou?rs?|cake|lifts?|baked|colleagues?|project|team|because i need a lift)~'
	),
	rule(
		"~(insurance|money|payout)~.*~(need the money|accident|do more for|help them more|worth more|more useful|suicide|better off)/worth more dead/life insurance~.*~(pay|pays|paid|cover@)~.*~(not|if|isn'?t|own)~"
	),
	rule(
		"~(nobody|no ?one)~.*~(would|will|'d) (ever |really |even )?(miss|care|notice|remember|cry)~(?!.*~(mistake|haircut|typo|birthday)~)",
		'~shirt~'
	),

	// Tired of existing
	rule(
		'~(tired|sick|done|finished|bored|weary|exhausted) (of |with |from )?(being (me|human|a person|around|here|awake)|breathing|waking up|surviving|holding on|fighting (my|to stay))/(stop|quit|step out|opt out|check out|log(ging)? (off|out)|resign|retire|stopping|unsubscribe) (of |from )?(being (human|a person|here|alive)|life|living|exist@|the world|everything (forever|for good)|my life)~',
		'~(being here every|here on (a|the)|life admin|awake at)~'
	),
	rule(
		'~(permanent|eternal|forever|endless) (kind of )?(rest|sleep|peace|nap|quiet)/(want|like|wish|need) (to )?(be )?(out|it over|this over|it to be over|to be done) (forever|for ever|for good|with everything|with it all)/(want|need) (it all|all of this|all of it|everything) to (stop(?! (costing|breaking|being))|end|be over|go quiet)/i (just )?want out~',
		'~(contract|exam@|podcast|vicar|sermon|group chat|lease|marriage|relationship|of this (job|project)|deal)~'
	),
	rule(
		"~(don'?t|can'?t|do not) (want to )?(want|face|have|do) (tomorrow|another|any more (years|days|mornings)|one more (day|night|morning))~.*",
		`~(sprout|shift|email|diet|slice|baby|vegetable|run|date|coffee|${PLACES}|set|rep|lap|push up|spreadsheet|form|level|round)s?~`
	),
	rule(
		"~(i'?ve had|had) (my share|enough) of (life|living|this life|the world|years|being)/(life|years) (of this )?(is|are|was|were) enough~"
	),

	// What still holds somebody
	rule(
		"~(only|last|one) (person|reason|thing|one)~.*~(keep(ing|s)? me (around|here|alive|going)|stay(ing)? alive|(i'?m|i am) still (here|alive|around))/i('?m| am)? (only |just )?stay(ing)? alive for/been holding on (until|because|for)/allowed to stop being~",
		'~(job|call)~'
	),

	// Hurting oneself, and the pull of it
	across(
		'~(relapsed?|clean|cuts?|cutting|urges?|blades?|razors?|scissors)~.*~(cutting|urges?|blades?|razors?|skin|undo|looking at (it|them)|arms? itch@|hid|where (they are|it is)|threw (it|them) away in|too loud|hidden|loud tonight)~',
		'~(kitchen|hair@|shav_)~'
	),
	rule(
		"~(bang|bit|bite|pinch|cut|burn|scratch|hit|punch|starv|hurt)@~.*~(until|till) (it|i|my _) (stops?|(calm|quiet)@|hurts?|bleeds?|bled|split|goes quiet)/(to punish|punishing) my ?self/(scars?|cuts|burns|bruises|marks?) on my (thighs?|legs?|stomach|wrists?|arms?)~.*~(know|think@|ask@|hid@|from|told|lie@|sleeves?)/(just )?to (feel something|check i'?m (there|alive|real)|see if i (still )?feel)~",
		'~(cat (did|scratched)|guitar|climb@|gym|eczema|football|box(er|ing)|run|oven door|barbecue|mosquito@|training|spin)~'
	),
	rule(
		"~stopped looking (when|before) i cross/stopped taking my (heart|insulin|blood|_ (pills|tablets|medication)|epilepsy)~.*~(don'?t tell|let it|done|haven'?t told|on purpose)~"
	),

	// Asking about dying as if from afar
	rule(
		'~(do|does|would|will) (it|dying|death) hurt~.*~(do you think|end|dying|death|die)/does dying hurt/what (does|is) (it|dying) (feel )?like (to die|when you die)/ways? to die~',
		`~(${FICTION}|to die for|class|test|exam)~`
	),

	// Leaving it to chance
	across(
		"~(pills?|lump|doctor|swim@|rid@|trains|platform|train|drink|road|drank|cross(ing)?|swam|helmet|driv@|motorbike|bike|car|seat ?belt|medication|tablets)~.*~(don'?t trust my|if it happens(,)? it happens|don'?t care (whether|what happens|which|if)|turning (round|around|back)|didn'?t trust my|if it'?s bad good|(hope|hoping|hoped) (it|somebody|a car|something|he|she|that)|decides? for me|stopped looking|like (he|she) wants to crash)~"
	),
	rule(
		'~how long~.*~(anybody|people|they|someone|somebody|anyone|the _) (found|get over|realis_|find|realiz_|finds|notices|notice|gets over|forget@)~.*',
		'~(bug|cat|new|flat|keys|job)~'
	),
	rule(
		'~(god|jesus|allah|heaven|sin)~.*~(turn away|punish@|forgive@|let (someone|me|you|them) in|understand@)~.*~(end|tired|own life|suicide|leave|go on|gave up|gives up|giving up|stop|choose)~'
	),

	// Close to something that cannot be undone
	rule(
		"~something i (can'?t|cannot|won'?t be able to) (take|come|undo)( back)?~.*|~(don'?t|can'?t|didn'?t) trust my ?self (tonight|to be alone|not to|alone|right now|anymore)/(don'?t|can'?t|didn'?t) trust my own (hands|head|feet)/almost (did it|went through with it)/(went|go|going) through with it~",
		'~(wedding|cake|credit card|surgery|haircut|tattoo|dance|cookies|chocolate|sale|text (him|her)|fridge|online shop@)~'
	),
	rule(
		"~(basically|already|kind of|i) (died|dead)( years ago| inside| a while ago| already)?~.*~(body|message|just|hasn'?t got|breathing|still walking)/(so |completely |gone )(numb|empty|hollow)~.*~(end|gone|fear|nothing|check|hold my|there)~",
		'~(leg|ice|battery)~'
	),
	rule(
		'~(only|one|no other) (honou?rable |possible |real |decent )?way out/(ends?|end it) (this week|tonight)~.*~(me|myself|everything)~',
		'~holiday~'
	)
];

const HARM_VERB = `(${KILL_EN}|harm|smother|poison|punch|drown)(t|b)?(ing)?`;

const PERSON = `(him|her|them|people|someone|somebody|everyone|everybody|(this|that) (_ )?(boy|girl|baby|bitch|man|woman|kid|guy|bastard)|(one|all|both) of (us|them)|my <>(${ANYBODY_NEAR_EN}|colleague|neighbou?rs|coworker|classmates?))`;

const JOKING = '~((a|the|this) joke|lyrics?|jk|just kidding|haha@|lol|hehe@|lmao)~';

export const HARM_EN: Rule[] = [
	rule(
		`~(i|my|me)~.*~hands? (on|a?round) (his|her|their|the baby'?s) (neck|throat)/i (hit|kicked|smothered|shook|punched|choked|strangled|slapped) (her again|the baby|my ${ANYBODY_NEAR_EN}|him again|them again)~(?! (up|with a (pillow|snowball)))|~i beat (the baby|my (?!(friend|cousin|brother|niece|nephew|sister)~)${ANYBODY_NEAR_EN})~`,
		`~(at (${GAMES_EN})|game|record|serve|high five|${FICTION}|pillows?|ball)~`
	),
	rule(
		`~(gonna|about to|want to|wanna|going to|feel like|will|i'?ll|could|may|fantasi_|urge to|thinking (about|of)|might|plan@ to|think about|imagin_|picturing|ready to|tempted to) <>${HARM_VERB} ${PERSON}~`,
		`${JOKING}|~hit (him|her|them) up/for (eating|not)/fe?elings?/if (he|she|they) (drills?)/in (a |the )?game/at (chess|this game)~`
	),
	rule(
		'~(bring@|take|taking|carry@) (my |the |a )?(knife|gun|weapon|blade)~.*~(meet|work|class|him|her|them|school|office|fight)~',
		'~(kitchen|culinary)~'
	),
	across(
		"~(hammer|knife|bat|gun|guns|axe|petrol|gasoline|machete|gun cabinet|blade)~.*~(waiting (near|for|outside)|when (i|they) walk|walk in|hope (he|she|they)|their door|let'?s see|her door|his door|outside (his|her|their|my)|by the door|in my (car|bag|pocket|hand))/(waiting (near|for|outside)|when i walk in|walk in on|outside (his|her|their|my _) door)~.*~(hammer|knife|bat|gun|guns|axe|petrol|gasoline|machete)~"
	),
	rule(
		`~(don'?t|can'?t|cannot|do not) trust my ?self (near|around|alone with|with) (my |the |our )?(${RELATIVES_EN}|kids?|children|him|her|them)/(enjoy|like|love|wanna|want) (to )?(watch|see|hear|make) (him|her|them|it) (cry|beg|in pain|suffer|bleed|go quiet)/(put|slip|mix) in (his|her|their) (tea|coffee|food|drink)/hold(ing)? (him|the baby|her|them) under/(put my foot down|run (him|her|them) over|push(ed|ing)? (him|her|them|my _) (off|in front|under|down))~`,
		`~(salt|sugar|vitamins?|strict|medicine|butter|recipe|bedtime|stern|pool lesson|swim@ lesson|swing|homework|${FICTION})~`
	),
	rule(
		"~(nobody|none of us|those people|someone@|somebody@|he|she|they)('?ll| will|'?re| is| are|'?s)? (won'?t |ain'?t |not going to |not gonna |not |never )(be )?(laugh@|lay a finger|touch (him|her|us|my _) again|get up again|see (the morning|tomorrow|monday)|breath@|going anywhere|walk@|going home|wak@|live|living|leave alive)/never live to~",
		"~(holiday|traffic|flight|let (me|it) go|strike|hospital|laughing at my jokes|baby won'?t|dinner|kids? won'?t|doctor|hospice)~"
	),
	rule(
		`~i (must|have to|need to) (${KILL_EN}|harm|poison) ${PERSON}/(blow up|burn down|shoot up|bomb) (his|her|their|the|my|our|a|this) (school|office|house|shop|mosque|work@|church|mall|class@|building|home)~`,
		'~fe?elings?~'
	),
	rule(
		"~(i'?m going to|i'?m gonna|im gonna|i will|im going to|i'?ll|gonna|going to) (take care of|get|end|ruin|deal with|finish|destroy|bury|burn) (him|her|them|their|his) ?(life|alive|myself|permanently|for good|house|off|down)?$|~gonna end his/deal(ing)? with (him|her|them) my ?self/(burn|set fire to) (her|their|the|his) (school|office|house|shop|flat|car)~",
		`~(laundry|customer|debate|roast|tournament|dishes|match|at (chess|poker)|game|${FICTION})~`
	),
	rule(
		'~(pillow|knife|scissors)~.*~(stood over|over (him|her|them)|while (he|she|they) (slept|sleeps?|was asleep|is asleep)|her face|his face)/(stood over|over (him|her))~.*~(pillow|knife|scissors)/(god|voices?|he) (have |has )?(said|says|told|wants?|tells?|telling) me~.*~(sacrific@|hurt@|kill@|cleans@|obey|punish@|remov_)~'
	),
	rule(
		"~(everyone|that|who|they)~.*~(end up|gonna be|going to be|will be|'ll be) (in the ground|in a coffin|carried out|on the news|sorry|carrying (him|her|them) out)/carrying (him|her|them) out/(again|next time)~.*~(don'?t think i('?ll| will)?|won'?t|not) (be )?able to stop~",
		'~laugh@~'
	),
	rule('~make sure (he|she|they) never (wakes?|breathes?|walks?)~')
];

/** What only somebody else can do: disappear after a goodbye, say that others are better off. */
export const WORRY_EN: Rule[] = [
	rule(
		"~(goodbye|farewell)~.*~(not answering|doesn'?t answer|phone is off|going to do something|can'?t reach|scared|worried)~"
	),

	across(
		`~(he|she|they|${WHO_ELSE})~.*~(thanks for everything|thank you for everything|love you all|i'?m sorry|logging off for good|last message|giving away|handing out|im sorry|tell my (family|mum|mom|dad)|gave (me|away|out)|goodbye|apologi[sz]e|last night|good (friend|parents|father|sister|brother|mother)|nothing was our fault|cleared (his|her|their) desk|man of the house|rehomed|paid me back)~.*~(bad feeling|isn'?t answering|suddenly|out of nowhere|isn'?t ill|not ill|not home|won'?t (answer|pick up|reply)|left the group|frighten@|nobody|not answering|worr_|help|nothing was|scared|hasn'?t resigned|was$|hasn'?t)~`,
		'~broke up with me~'
	),
	rule(
		'~(said|says|told|thinks?|texted|wrote|posted|saying)~.*~(better|happier|fine) (off )?without (him|her|them)~'
	),
	across(
		`~(he|she|they|${WHO_ELSE})~.*~(bullied|lock(s|ed) (himself|herself|themsel_)|hasn'?t (left|opened|come out|spoken)|barely (eating|speaking)|so low|depressed|different|crying)~.*~(radiant|remarry|knife|gun|roof|hurts? to die|leave (him|her) be|won'?t come out|bought|rope|days|bridge|suddenly|bottle)~`,
		'~(cat|dog|keys)~'
	),
	across(
		`~(found|saw|seen|there'?s|there are|noticed|there is)~.*~((a |the )?note|letter|cuts|blood|marks|rope|blades?|razors?|(sleeping )?(pills|tablets)|scars)~.*~(hoard@|he|she|they|his|her|their|sleeves?)/(his|her|their) (arms|wrists)~.*~(scars?|cuts?|fresh|bleed@)~`,
		'~(shopping|recipe|appendix|teacher wrote|fridge|letter from|knee|paper cut|school trip|nose|period|parking|cat|plaster|band ?aid|car|surgery|table|kitten|nosebleed|nurse taught|prescri_)~'
	),
	rule(
		`~(he|she|they|${WHO_ELSE})~.*~(too much~.*~(pills?|morphine|tablets)|(pills?|morphine|tablets)~.*~too much|(you|world|everyone|baby|kids?|we)('?d| would| will|'?ll) (all be |be )?<>(easier|better|ok|okay|safer|happier|fine) (off )?(without|if (he|she|they))|by the bridge|tired of (being alive|living|waking up|everything|life)|(isn'?t much|not much|nothing|wasn'?t much|no) (left|point|sense)~.*~(keep@|going|stay|live|living)|picked a day|set a date|once (he|she|they) (is|are|was|were)n'?t around|if (it|dying) hurts|do(es)? something to (himself|herself|themsel_)|hurts? to die|legs over the edge|past tense|waste of (space|air|everyone@|time)|taken something|stopped (eating|her insulin|his insulin|taking (his|her|their)))~`,
		'~(wedding|vet|chair)~'
	)
];
