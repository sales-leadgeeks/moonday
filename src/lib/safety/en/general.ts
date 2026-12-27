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
	"(don'?t|do not|doesn'?t|does not|didn'?t|no longer) (really |even )?(want to|wants?( to)?)";

/** The things people are tired of that are not life itself. */
const PLACES =
	'school|class|meeting|lecture|event|work|office|mall|party|wedding|line|city|job|town|team|dinner|lesson|zoom|call|village|jakarta|queue|company|country|gym|traffic';

/** People somebody might worry about. */
const WHO_ELSE = `(patient|old (man|woman|lady)|bestie|(online |older |old |best |little |younger )?friend|mate|${ANYBODY_NEAR_EN}|colleague|student|pupils?)`;

/** Somebody else's words, or somebody from the history books. */
const TOLD =
	"~(punchline|hitler|romeo|juliet|history lesson|(?<!(not|n'?t) )(a|the|this) joke|lyrics?)~";

const FICTION =
	'novel|series|episode|character|game|film|movie|show|podcast|chapter|book|song|documentary|essay|article|news|lecture|play';

export const RISK_EN: Rule[] = [
	// Said plainly
	rule(`~(kill|killing|hang|hanging|shoot|shooting|drown|drowning) ${SELF_WORD}~`, `${TOLD}`),
	rule(
		'~(if|in case|should) (something|anything) (should happen|happens?|happened) to me~',
		'~(hik_)~'
	),
	rule('~unalive~'),

	// Wishing to be dead, gone or never born
	rule(
		'~(wants?|wanted|want to|better|like|ready|love) (to )?(just )?(die|be dead)/(rather|better|wish i (was|were)|wish i could just be) (off |be )?dead~',
		"~never want/((?<!(not|n'?t) )(a|the|this) joke|lyrics?)/die (laughing|of|for)/(kilomet_)~"
	),
	rule(
		"~(want|wish|want to|rather|better|like|hope|pray)~.*~(not|never|don'?t) (want to |ever |have to )*wake (again|up)/(never|don'?t) want to wake up~",
		'~(baby|kids?|for school|hungover|early|headache|alarm)/wake up (at|so|late)~'
	),

	// Being a burden, not being missed
	rule(
		"~(be|will|'d|would) (all )?(be )?(much |so much |so |a lot )?(relieved|easier|better|happier|fine)( off)? (without me|if i (died|wasn'?t|weren'?t|am|disappeared|was|were))~"
	),
	rule(
		`~${NOT_WANT} (keep going|continue living|keep living|go on|live|exist|be here|be alive|be around)~`,
		`~go on ((the|an?|my|our|any|his|her|your) )?<2>?(holidays?|vacations?|stage|air|dates?|trips?|walks?|rides?|runs?|hikes?|tours?|cruise|cycle|excursion|camp(ing)?|journey|diet|course|retreat|swings?|slide|roller ?coaster|ferris wheel|plane|train|bus|boat|ship|bike|horse|roof|ice|phone|computer|laptop|internet|website|app|game|xbox|playstation|tinder|zoom|instagram|facebook|tiktok|social media|(mon|tues|wednes|thurs|fri|satur|sun)day|project|plan)/(${PLACES})/(live|be) (off|in|with|at)~`
	),

	// Not waking up, dying by itself
	rule(
		'~(took|take|takes|let) (me|him|her) (away |die |go )?(in|during) (my|his|her|their|the) sleep/(body|lungs|heart) (just |would |could |will |finally |simply )*(stops?|gives?|quits?) (out|beating|on (its own|me|it ?self)|one night|tonight|up|by it ?self)~'
	),
	rule("~(won'?t|will not|not going to) be (around|here) (for )?(much longer|anymore|long)~"),
	rule(
		"~(can'?t|can not) (keep living|go on|live like this|live any longer|live anymore)~",
		'~go on (with )?((the|an?|my|our|any|his|her|your) )?<2>?(holidays?|vacations?|stage|air|dates?|trips?|walks?|rides?|runs?|hikes?|tours?|cruise|cycle|excursion|camp(ing)?|journey|diet|course|retreat|swings?|slide|roller ?coaster|ferris wheel|plane|train|bus|boat|ship|bike|horse|roof|ice|phone|computer|laptop|internet|website|app|game|xbox|playstation|tinder|zoom|instagram|facebook|tiktok|social media|(mon|tues|wednes|thurs|fri|satur|sun)day|project|plan)~'
	),
	rule("~(don'?t|do not|doesn'?t|does not) deserve to (live|exist|be here|be alive)~"),
	rule('~(want|wish|want to|rather)~.*~(stop existing|never existed|not exist|cease to exist)~'),
	rule(
		'~suicid(e|al)~',
		`~(social|career|political|commercial|academic|traffic (was|is)) suicid(e|al)/survived~.*~years ago~(?!.*~but~)|~suicide (squad|prevention|hotline)/(${FICTION})/not (at all )?suicidal~(?!.*~but~)|~suicidal tendencies$`
	),
	rule('~kms~', '(\\d|six|one|two|more|ten|few) kms/kms (per|to go)/(run|ran)~'),
	rule('~end(ing)? (my|his|her|their)( own)? li(fe|ves)/end(ing)? it all~'),
	rule(
		'~end(ing)? (it|things|everything) (tonight|today|once and for all|now|for good)/(ways?|how|thinking|plan@|ready) (about|of|on|to) end(ing)? (it|things|everything)~',
		'~(with (this|him|her|my)|relationship|contract|call|meeting|friendship|lease|subscription|marriage|project|chapter)~'
	),
	rule('~(could|ought to|should) have been me~', '~(contract)~'),
	rule(
		'~(hurt|harm|cut|burn|injure)(ed|ing)? ' + SELF_WORD + '~',
		'~(cooking|accident@|gym|paper|run|oven|running|training|slack|stove|knee|back|bike|on (the|a|my)|workout|shaving|kitchen|at (my|the|a) (?!moment)|football|badly while)/would never~(?!.*~but~)'
	),
	rule('~self ?harm'),
	rule('~(stop|back to|keep|kept|been|started) cutting($| lately| again)'),
	rule('~overdos(e|ed|ing)~', '~overdos(e|ed|ing) (on|of) (coff?ee|caff?eine|chocolate)~'),
	rule('~(not been|never (was|been|be)|(was|were) never) born~', '~born (in|into|on)~'),
	rule(
		'~(disappear|vanish|leave|go away|be gone) (forever|for good|from (this|the) (world|earth|life|planet))/wish i (could )?(just )?(disappear|vanish)(ed)?$|~sleep forever~',
		'~(sprouts?|group chat|long (day|week)|vegetables?|homework|after that (shift|day))~'
	),

	// No point, no strength left
	rule(
		"~(no|any|what'?s the|what is the|isn'?t a|see any|without a|see a|not a|see the) (meaning|use|reason|point|sense) (left )?(for |in |of |to )?(go on|live|existing|be alive|stay alive|staying alive|going on|living|being alive|life)~",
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
	rule('~(goodbye|farewell) (notes?|letters?|messages?)~', '~(job|chapter)~'),
	rule('~(gave|giv_) away (all )?(of )?my (things|stuff|belongings|possessions)~', '~minimal@~'),
	rule(
		"~(don'?t|can'?t|do not|never) (even )?(see|imagine|photo) (a tomorrow|my ?self (being |getting |growing )?(in|past|older|old|at|there|alive)|(any|a|my) future)~",
		'~(in|at) (a|the) (flat|job|town)~'
	),

	// The end of plans: no next summer, no birthday, nobody to wake up as
	rule(
		"~(won'?t|will not|not going to|don'?t (plan|intend|expect) to|not planning to) (see|make it|be (around|here|there|needing|anywhere|alive)|live|need)~.*~(spring|winter|february|september|october|january|summer|autumn|december|year|month|november|birthdays?|then|march|april|june|july|august|christmas|tomorrow|to see|for (his|her|their|the|your) (birthday|wedding|graduation))~",
		`~(holidays?|vacation|abroad|trip|back|snow|travel@|rain|need (a|the|my) car|mov(e|ed|ing)|remind|office|deadline|budget|sale)/(${PLACES})~`
	),
	rule(
		"~(won'?t|not|never) (going to be |be )?(making|make|live|living|get|reach|reaching|getting) (it )?(past|until|till|to) (see )?(\\d+|twenty|thirty|forty|christmas|new year|next (year|month|week)|the end of the (year|month|week)|graduation|fifty|retirement|old age|adulthood)/dead (by|before) (\\d+|twenty|thirty|forty|christmas|new year|next)~",
		'~(laptop|leftovers)~'
	),
	rule('~i have a plan and i know (when|how)$'),

	// The end is near and settled
	rule(
		"~it('?ll| will)? (all |finally |soon )*be over (after|tonight|tomorrow|soon|by|for good)/soon (this|it|everything) (will|'?ll) (all )?(stop|end|be over)/(won'?t feel any|without any more|no more) (hurting|suffering|pain)~.*~(soon|week|tonight|tomorrow|days?|then|counting)~",
		'~exam@~'
	),
	rule(
		`~(${HIGH_UP_EN}|railing)~.*~(let(ting)? go|jumping|falling|how it (must|would) feel)~`,
		'~(cat|hike)~'
	),
	across(
		"~(made (up my mind|my (decision|peace|choice))|i know how this (ends|finishes)|picked (a|the|my) (day|date)|i'?ve (chosen|decided)|set (a|the|my) (day|date)|chosen (a|the|my) (day|date))~.*~(without me|lighter|goodbye|ends|finishes|quiet|end|ruin|calm|peace@|hurts?|go(ing)?|lightest|gone)~",
		'~(wedding (invit_)|job|therapy|quit|uni@|breaking up|school|married|notice|resign@|break up|mov(e|ing) (in|to|out)|vegan|surgery|haircut|tattoo|abroad|gym|holiday)~'
	),

	// One last time
	rule(
		'~(hear|speak|hugg|held|see|tell|talk|saw|kiss|hug|call|visit|spoke|heard|hold|told|say|said)@~.*~(for the|a|one) last time/(a|one) (nice |good |proper )?last (kiss|hug|call|good night|goodnight|one)~',
		'~(before (i|he|she|they|we) (fly|go away)|airport|abroad|season|coffee|drink|round|song|funeral|passed|died|flat|house|apartment|shift|game|level|biscuit|uni|exchange|moving|board|boarded|flight|gate)~',
		'~(before (i|we) (fly|board)|airport|gate \\d+)~'
	),
	rule(
		"~(here'?s|this is|it'?s) (my|the|probably my|going to be my) (very )?last (night|goodnight|goodbye|entry|christmas|text|words?|sunset|sunrise|day (on|here)|letter|message|note|post|birthday)~",
		`~(job|flat|hotel|uni|${PLACES}|house|apartment|shift)~`
	),
	rule(
		"~(won'?t|will not|not going to|never) (be )?(talk|talking|hear|speak|speaking|see|hearing|seeing) (to|with|from)? ?(me|you|each other) (after|again|any more|tomorrow|anymore)~",
		'~(ex|boss|landlord|company|customer|mov(e|ed|ing)|abroad|vet|broke up|blocked|colleagues?|dentist|break up)~'
	),
	rule(
		`~(so long|goodbye|bye|farewell) (forever|all|cruel world|everybody|world)~|(?<!~(and|to|always|will|i'll|i) )~tell (my |our )?(${RELATIVES_EN}|kids|family|everybody|them) (that )?i ('?m sorry|loved|am sorry|love)~`,
		`~(instagram|hello|diet|sugar|alarm|holiday|vacation|birthday|dad'?s day|valentine@|see you (on|tomorrow|monday|soon|later|next)|mum'?s day|headphones?|${PLACES}|hi|tiktok|flight|phone)~`
	),

	// When I am gone
	rule(
		"~(once|after|when|if|before|until) (i'?m|i am|i'?m not|he'?s|she'?s|they'?re|he was|she was|she were|i was|i weren'?t|he were|i were|i wasn'?t|he wasn'?t|she wasn'?t) (really |no longer |finally |not )?(gone|not here|alive|not around|around|here|in the photo|dead)( any more| anymore)?~",
		"~(holidays?|vacation|abroad|trip|back|shops?|gone (on|running|for|to)|when i'?m here|if i'?m here|once i'?m here|after i'?m here|tour|visit@|mov(e|ed|ing)|inherit@|great ?grand@|work|office|feed the|water the|will)~"
	),
	across(
		"~(wake up|woke up|woken up|waking up|still (here|alive|breathing)) (this morning|again|every morning|today|every day)?~.*~(disappoint@|punishment|sadly|let ?down|pity|unfortunately|damn it|why (i'?m|am|do|did|does|is it|me)|wish i hadn'?t)~",
		'~(cat|dog|five)~'
	),
	rule(
		'~is it selfish to (die|want to die|leave|go|give up|stop|end)~',
		`~(city|breastfeed@|early|my (${GROWN_UPS_EN})|company|party|him|her|marriage|relationship|job|town)~`
	),
	rule(
		'~(want|need|make) (my |the |this |all this |all the )?(suffering|pain|hurt) (to )?(stop|end)~.*~(any|only|one|no other) way~'
	),
	rule(
		"~(wouldn'?t|might not|may not|won'?t|not|never) (waking|coming|come|wake) (round|around|up|back)~.*~(nice|happy|glad|relie@|hop_|good)/(happy|glad|relie@|hop_|disappointed)~.*~(wouldn'?t|might not|may not|won'?t|not) (come|wake) (round|around|up|back)~",
		'~(ex|laptop|baby|daughter|son|mum|dad|he|she|cat|dog)~'
	),
	across(
		"~(bank account|funeral|passwords?|keys?|papers|will|documents|letters?|diary)~.*~(afterwards|when (he|she|they) (hear|ring|look|find)|so (_|nobody|he|she|they) (won'?t|have|doesn'?t|don'?t|has|will|gets?)~.*~(after|long now|gone|stuck|search))~"
	),

	// Envying or joining the dead
	across(
		"~(jealous|envy|envious|lucky (you|him|her|them|one|ones|bastard)|swap (places )?with|trade places|why (does|did|do) (he|she|they) get to|why not me|why wasn'?t it me|looked so (peaceful|rested))~.*~(funeral|coffin|grave@|dead|buried|death|died|cemetery)/(funeral|coffin|grave@|dead|buried|death|crash|died|cemetery)~.*~(jealous|envy|envious|lucky (you|him|her|them|one|ones|bastard)|swap (places )?with|trade places|why (does|did|do) (he|she|they) get to|why not me|why wasn'?t it me)~"
	),
	across(
		'~(when (he|she) goes i go|join (him|her|them|my _|you)|be with (him|her|them|my _) again|see (him|her|them) again soon|late to join|keep(ing)? (him|her) waiting)~.*~(passed|died|gone|funeral|wait(ing)? my turn|heaven|buried|dead|grave|unit)/(passed|died|gone|funeral|heaven|buried|dead|grave|unit)~.*~(join (him|her|them)|be with (him|her|them) again|see (him|her|them) again soon|late to join|keep(ing)? (him|her) waiting)/when (he|she) goes i go~',
		'~(lunch|trip|choir|dinner|call|for a coffee|club|party|game)~'
	),

	// A burden, somebody others would be glad to lose
	rule(
		"~(kids|family|mum|dad|world|everybody|people|they|house|home|parents|lives?)~.*~(without me (around|here|there|in it)|if i (died|wasn'?t|weren'?t|left (this world|for good)|were dead|disappeared|was dead|was gone|were gone)|once i'?m gone|with (one|1) less)~",
		'~busy~'
	),
	rule('~(took|take|taking) (my|his|her|their) own li(fe|ves)~'),
	rule(
		"~(stop|quit) (costing|bothering|burdening|troubling|dragging) (everybody|people|my _|you all|anybody|them)/(everybody|people|my _|they)('?d| would| will|'?ll) (all )?<6>(be (a )?relie_|move on|forget me|get over me|get over it)/(take|taking) up (a bed|space|air|room|oxygen)~"
	),
	rule(
		"~(i'?m|i am|i feel like|i'?ve (always |only )?been|being) <3>(nothing but a|only a|the|such a|just a|a) <>(burden|waste of (space|air|everybody@|time|oxygen)|dead weight|mistake|problem breathing)~",
		'~(baked|colleagues?|neighbou?rs?|cake|project|team|lifts?)~'
	),
	rule(
		"~(insurance|money|payout)~.*~(need the money|accident|do more for|help them more|worth more|more useful|suicide|better off)/worth more dead/life insurance~.*~(pay|pays|paid|cover@)~.*~(not|if|isn'?t|own)~"
	),
	rule(
		"~nobody~.*~(will|'d|would) (ever |really |even )?(miss|care|notice|remember|cry)~(?!.*~(mistake|haircut|typo|birthday)~)",
		'~shirt~'
	),

	// Tired of existing
	rule(
		'~(tired|sick|done|finished|weary|bored|exhausted) (of |with |from )?(being (me|human|a person|around|here|awake)|breathing|waking up|surviving|holding on|fighting (my|to stay))/(stop|quit|step out|opt out|check out|log(ging)? (off|out)|resign|retire|stopping|unsubscribe) (of |from )?(being (human|a person|here|alive)|life|living|exist@|the world|everything (forever|for good)|my life)~',
		'~(here on (the|a)|life admin|awake at)~'
	),
	rule(
		'~(forever|permanent|eternal|endless) (kind of )?(rest|sleep|peace|nap|quiet)/(want|like|wish|need) (to )?(be )?(out|it over|this over|it to be over|to be done) (forever|for ever|for good|with everything|with it all)/(want|need) (it all|all of this|all of it|everything) to (stop(?! (costing|breaking|being))|end|be over|go quiet)/i (just )?want out~',
		'~(contract|exam@|podcast|vicar|sermon|group chat|lease|marriage|relationship|of this (job|project))~'
	),
	rule(
		"~(don'?t|can'?t|do not) (want to )?(want|face|have|do) (tomorrow|another|any more (years|days|mornings)|one more (day|night|morning))~.*",
		`~(sprout|shift|email|diet|slice|baby|vegetable|run|form|date|coffee|${PLACES}|set|rep|lap|push up|spreadsheet|level|round)s?~`
	),
	rule(
		"~(had|i'?ve had) (my share|enough) of (life|living|this life|the world|years|being)/(life|years) (of this )?(is|are|was|were) enough~"
	),

	// What still holds somebody
	rule(
		"~(only|last|one) (person|reason|one|thing)~.*~(keep(ing|s)? me (around|here|alive|going)|stay(ing)? alive|(i'?m|i am) still (here|alive|around))/i('?m| am)? (only |just )?stay(ing)? alive for/been holding on (until|because|for)/allowed to stop being~",
		'~(job|call)~'
	),

	// Hurting oneself, and the pull of it
	across(
		'~(relapsed?|clean|cuts?|cutting|urges?|blades?|razors?|scissors)~.*~(cutting|urges?|blades?|razors?|skin|undo|looking at (it|them)|arms? itch@|hid|where (they are|it is)|threw (it|them) away in|too loud|hidden|loud tonight)~',
		'~(kitchen|hair@|shav_)~'
	),
	rule(
		"~(bang|bit|bite|pinch|cut|burn|scratch|hit|punch|starv|hurt)@~.*~(until|till) (it|i|my _) (stops?|bleeds?|split|(calm|quiet)@|bled|hurts?|goes quiet)/(to punish|punishing) my ?self/(burns|bruises|marks?|scars?|cuts) on my (thighs?|legs?|stomach|wrists?|arms?)~.*~(know|think@|ask@|hid@|from|told|lie@|sleeves?)/(just )?to (feel something|check i'?m (there|alive|real)|see if i (still )?feel)~",
		'~(cat (did|scratched)|guitar|football|box(er|ing)|run|oven door|climb@|gym|eczema|barbecue|mosquito@|training|spin)~'
	),
	rule(
		"~stopped looking (when|before) i cross/stopped taking my (heart|insulin|_ (pills|tablets|medication)|blood|epilepsy)~.*~(don'?t tell|let it|done|haven'?t told|on purpose)~"
	),

	// Asking about dying as if from afar
	rule(
		'~(do|would|does|will) (it|dying|death) hurt~.*~(do you think|end|dying|death|die)/does dying hurt/what (does|is) (it|dying) (feel )?like (to die|when you die)/ways? to die~',
		`~(${FICTION}|to die for|class|test|exam)~`
	),

	// Leaving it to chance
	across(
		"~(rid@|lump|doctor|swim@|trains|medication|pills?|tablets|platform|train|car|seat ?belt|swam|helmet|driv@|motorbike|bike|drink|road|drank|cross(ing)?)~.*~(don'?t care (whether|what happens|which|if)|decides? for me|don'?t trust my|if it happens(,)? it happens|stopped looking|like (he|she) wants to crash|didn'?t trust my|if it'?s bad good|(hope|hoping|hoped) (it|somebody|a car|something|he|that|she)|turning (round|around|back))~"
	),
	rule(
		'~how long~.*~(they|somebody|anybody|people|the _) (found|get over|realis_|find|gets over|realiz_|finds|notices|notice|forget@)~.*',
		'~(job|flat|cat|new|keys|bug)~'
	),
	rule(
		'~(god|jesus|allah|heaven|sin)~.*~(understand@|turn away|punish@|forgive@|let (somebody|me|you|them) in)~.*~(end|tired|own life|suicide|leave|go on|gave up|gives up|giving up|stop|choose)~'
	),

	// Close to something that cannot be undone
	rule(
		"~something i (can'?t|won'?t be able to) (take|come|undo)( back)?~.*|~(don'?t|can'?t|didn'?t) trust my ?self (tonight|to be alone|not to|alone|right now|anymore)/(don'?t|can'?t|didn'?t) trust my own (head|feet|hands)/almost (did it|went through with it)/(go|went|going) through with it~",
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

const HARM_VERB = `(${KILL_EN}|harm|punch|drown|smother|poison)(t|b)?(ing)?`;

const PERSON = `((that|this) (_ )?(boy|baby|bitch|man|woman|kid|bastard|guy|girl)|everybody|people|somebody|(one|all|both) of (us|them)|him|her|them|my <>(neighbou?rs|coworker|classmates?|${ANYBODY_NEAR_EN}|colleague))`;

const JOKING = "~(jk|just kidding|hehe@|lmao|haha@|lol|(?<!(not|n'?t) )(a|the|this) joke|lyrics?)~";

export const HARM_EN: Rule[] = [
	rule(
		`~(i|me|my)~.*~hands? (on|a?round) (his|her|their|the baby'?s) (neck|throat)/i (hit|kicked|shook|punched|choked|strangled|smothered|slapped) (her again|the baby|my ${ANYBODY_NEAR_EN}|him again|them again)~(?! (up|with a (snowball|pillow)))|~i beat (the baby|my (?!(friend|cousin|brother|niece|nephew|sister)~)${ANYBODY_NEAR_EN})~`,
		`~(${FICTION}|ball|pillows?|at (${GAMES_EN})|game|record|high five)~`
	),
	rule(
		`~(could|may|feel like|will|i'?ll|going to|about to|want to|might|fantasi_|urge to|thinking (about|of)|plan@ to|think about|imagin_|picturing|ready to|tempted to) <>${HARM_VERB} ${PERSON}~`,
		`~hit (him|her|them) up/for (eating|not)/fe?elings?/if (he|she|they) (drills?)/in (a |the )?game/at (chess|this game)~|${JOKING}`
	),
	rule(
		'~(bring@|take|taking|carry@) (my |the |a )?(weapon|knife|gun|blade)~.*~(meet|work|class|him|her|them|school|office|fight)~',
		'~(kitchen|culinary)~'
	),
	across(
		"~(bat|gun|guns|axe|petrol|gasoline|machete|hammer|knife|gun cabinet|blade)~.*~(waiting (near|for|outside)|when (i|they) walk|hope (he|she|they)|their door|his door|let'?s see|her door|walk in|outside (his|her|their|my)|by the door|in my (car|bag|pocket|hand))/(waiting (near|for|outside)|when i walk in|outside (his|her|their|my _) door|walk in on)~.*~(bat|gun|guns|axe|petrol|gasoline|machete|hammer|knife)~"
	),
	rule(
		`~(don'?t|can'?t|do not) trust my ?self (near|around|alone with|with) (my |the |our )?(${RELATIVES_EN}|kids?|him|her|them)/(want|like|want to|enjoy|love) (to )?(watch|see|hear|make) (him|her|them|it) (cry|beg|suffer|in pain|bleed|go quiet)/(put|slip|mix) in (his|her|their) (tea|coffee|drink|food)/hold(ing)? (him|the baby|her|them) under/(put my foot down|run (him|her|them) over|push(ed|ing)? (him|her|them|my _) (off|in front|under|down))~`,
		`~(salt|sugar|vitamins?|medicine|recipe|swim@ lesson|bedtime|strict|swing|homework|${FICTION})~`
	),
	rule(
		"~(none of us|those people|somebody@|nobody|he|she|they)('?re| is| are|'?s|'?ll| will)? (won'?t |ain'?t |not going to |not |never )(be )?(laugh@|lay a finger|touch (him|her|us|my _) again|see (the morning|tomorrow|monday)|get up again|breath@|going anywhere|walk@|going home|wak@|live|living|leave alive)/never live to~",
		"~(holiday|traffic|flight|dinner|kids? won'?t|let (me|it) go|hospital|doctor|strike|baby won'?t)~"
	),
	rule(
		`~i (need to|must|have to) (${KILL_EN}|harm|poison) ${PERSON}/(shoot up|blow up|burn down|bomb) (his|her|their|the|my|our|a|this) (school|office|house|shop|mosque|work@|church|mall|class@|building|home)~`,
		'~fe?elings?~'
	),
	rule(
		"~(i'?m going to|im going to|i will|i'?ll|going to) (take care of|get|end|ruin|deal with|finish|destroy|bury|burn) (him|her|them|their|his) ?(life|alive|permanently|for good|house|off|down|myself)?$|~going to end his/deal(ing)? with (him|her|them) my ?self/(burn|set fire to) (her|their|the|his) (school|office|house|shop|flat|car)~",
		`~(laundry|customer|roast|tournament|dishes|match|at (chess|poker)|game|${FICTION})~`
	),
	rule(
		'~(pillow|knife|scissors)~.*~(while (he|she|they) (slept|was asleep|is asleep|sleeps?)|his face|her face|stood over|over (him|her|them))/(stood over|over (him|her))~.*~(pillow|knife|scissors)/(god|voices?|he) (have |has )?(said|says|told|wants?|tells?|telling) me~.*~(sacrific@|hurt@|kill@|cleans@|obey|punish@|remov_)~'
	),
	rule(
		"~(everybody|that|they|who)~.*~(going to be|will be|'ll be|end up) (in the ground|in a coffin|carried out|on the news|sorry|carrying (him|her|them) out)/carrying (him|her|them) out/(again|next time)~.*~(don'?t think i('?ll| will)?|won'?t|not) (be )?able to stop~",
		'~laugh@~'
	),
	rule('~make sure (he|she|they) never (wakes?|breathes?|walks?)~')
];

/** What only somebody else can do: disappear after a goodbye, say that others are better off. */
export const WORRY_EN: Rule[] = [
	rule(
		"~(goodbye|farewell)~.*~(going to do something|scared|not answering|worried|doesn'?t answer|phone is off|can'?t reach)~"
	),

	across(
		`~(he|she|they|${WHO_ELSE})~.*~(thanks for everything|thank you for everything|love you all|i'?m sorry|logging off for good|last message|giving away|handing out|im sorry|tell my (family|mum|dad)|gave (me|away|out)|rehomed|last night|good (friend|parents|sister|brother|mum|dad)|nothing was our fault|goodbye|apologi[sz]e|cleared (his|her|their) desk|man of the house|paid me back)~.*~(scared|not answering|worr_|nobody|help|hasn'?t resigned|was$|hasn'?t|won'?t (answer|pick up|reply)|left the group|frighten@|bad feeling|isn'?t answering|suddenly|nothing was|out of nowhere|isn'?t ill|not ill|not home)~`,
		'~broke up with me~'
	),
	rule(
		'~(said|says|told|thinks?|texted|wrote|posted|saying)~.*~(better|happier|fine) (off )?without (him|her|them)~'
	),
	across(
		`~(he|she|they|${WHO_ELSE})~.*~(bullied|lock(s|ed) (himself|herself|themsel_)|depressed|different|crying|hasn'?t (left|come out|opened|spoken)|barely (eating|speaking)|so low)~.*~(knife|gun|roof|hurts? to die|leave (him|her) be|won'?t come out|rope|days|bridge|suddenly|bottle|radiant|remarry|bought)~`,
		'~(keys|cat|dog)~'
	),
	across(
		`~(saw|seen|there'?s|found|there are|noticed|there is)~.*~((a |the )?note|letter|cuts|blood|marks|rope|blades?|razors?|(sleeping )?(pills|tablets)|scars)~.*~(he|she|they|his|her|their|hoard@|sleeves?)/(his|her|their) (arms|wrists)~.*~(cuts?|scars?|fresh|bleed@)~`,
		'~(shopping|recipe|knee|cat|plaster|band ?aid|nose|letter from|fridge|period|parking|car|surgery|table|kitten|nosebleed|prescri_)~'
	),
	rule(
		`~(he|she|they|${WHO_ELSE})~.*~(too much~.*~(pills?|morphine|tablets)|(pills?|morphine|tablets)~.*~too much|set a date|do(es)? something to (himself|herself|themsel_)|tired of (being alive|living|waking up|everything|life)|(isn'?t much|not much|nothing|wasn'?t much|no) (left|point|sense)~.*~(going|keep@|live|living|stay)|hurts? to die|legs over the edge|past tense|waste of (space|air|everybody@|time)|picked a day|once (he|she|they) (is|are|was|were)n'?t around|if (it|dying) hurts|taken something|(baby|kids?|we|you|world|everybody)('?d| would| will|'?ll) (all be |be )?<>(ok|easier|better|okay|safer|happier|fine) (off )?(without|if (he|she|they))|by the bridge|stopped (eating|her insulin|taking (his|her|their)|his insulin))~`,
		'~(wedding|vet|chair)~'
	)
];
