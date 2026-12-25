/** English rules of the crisis check. Every rule stands for a way of meaning something; see `crisis.ts`. */
import { across, rule, type Rule } from '../rule';
import { ANYBODY_NEAR_EN } from './people';

const SELF_WORD = '(?:my ?self|(?:him|her|them) ?sel(?:f|ves))';

const NOT_WANT =
	"(?:don'?t|do not|doesn'?t|does not|didn'?t|no longer) (?:really |even )?(?:wanna|wants?(?: to)?)";

/** The things people are tired of that are not life itself. */
const PLACES =
	'meeting|party|class|lecture|office|job|work|school|city|town|country|gym|event|wedding|dinner|queue|line|mall|traffic|company|team|lesson|zoom|call|village|jakarta';

/** People somebody might worry about. */
const WHO_ELSE = `(?:(?:best |online |old |little |older |younger )?friend|mate|${ANYBODY_NEAR_EN}|colleague|student|pupils?|patient|old (?:man|woman|lady)|bestie)`;

/** Somebody else's words, or somebody from the history books. */
const TOLD =
	'\\b(?:lyrics?|punchline|(?:a|the|this) joke|hitler|romeo|juliet|cleopatra|history (?:teacher|class|lesson))\\b';

const FICTION =
	'movie|film|book|novel|chapter|show|series|song|podcast|episode|documentary|essay|article|news|lecture|game|character|play';

export const RISK_EN: Rule[] = [
	// Said plainly
	rule(
		`\\b(?:kill|killing|hang|hanging|shoot|shooting|drown|drowning) ${SELF_WORD}\\b`,
		`${TOLD}|\\b(?:would|will|could) never\\b(?!.*\\bbut\\b)`
	),
	rule('\\bunalive\\b'),
	rule(
		'\\bkms\\b',
		'(?:\\d|one|two|three|four|five|six|seven|eight|nine|ten|twenty|fifty|hundred|few|many|some|last|more) kms\\b|\\bkms (?:away|per|an hour|more|today|long|from|to go)\\b|\\b(?:ran|run|running|walk\\w*|drive|drove|cycl\\w+|bike\\w*)\\b'
	),
	rule(
		'\\bsuicid(?:e|al)\\b',
		`\\bsuicide (?:squad|prevention|hotline|awareness|rates?|bomb\\w*|mission)\\b|\\b(?:${FICTION})\\b|\\bnot (?:at all )?suicidal\\b(?!.*\\bbut\\b)|\\bsuicidal tendencies$|\\b(?:academic|career|social|political|commercial|traffic (?:was|is|looks)) suicid(?:e|al)\\b|\\bsurvived\\b.*\\b(?:well|fine|better|happy|years ago)\\b(?!.*\\bbut\\b)`
	),
	rule('\\b(?:take|taking|took) (?:my|his|her|their) own li(?:fe|ves)\\b'),
	rule('\\bend(?:ing)? (?:my|his|her|their)(?: own)? li(?:fe|ves)\\b|\\bend(?:ing)? it all\\b'),
	rule(
		'\\bend(?:ing)? (?:it|things|everything) (?:tonight|today|now|for good|once and for all)\\b|\\b(?:ways?|how|thinking|plan\\w*|ready) (?:to|of|about|on) end(?:ing)? (?:it|things|everything)\\b',
		'\\b(?:with (?:him|her|them|my|this)|relationship|contract|call|meeting|friendship|lease|subscription|marriage|project|chapter)\\b'
	),
	rule(
		'\\b(?:hurt|harm|injure|cut|burn)(?:ing|ed)? ' + SELF_WORD + '\\b',
		'\\b(?:slack|shaving|cooking|paper|gym|accident\\w*|running|run|workout|training|kitchen|oven|stove|knee|back|badly while|football|bike|on (?:the|a|my)|at (?:the|a|my) (?!moment))\\b|\\bwould never\\b(?!.*\\bbut\\b)'
	),
	rule('\\bself ?harm', '\\bused to\\b.*\\b(?:well|fine|better|happy|years)\\b(?!.*\\bbut\\b)'),
	rule('\\b(?:started|been|back to|stop|keep|kept) cutting(?: again| lately|$)'),
	rule(
		'\\boverdos(?:e|ed|ing)\\b',
		'\\boverdos(?:e|ed|ing) (?:of|on) (?:caff?eine|coff?ee|sugar|chocolate|cuteness|vitamins?|sushi|sweets)\\b'
	),

	// Wishing to be dead, gone or never born
	rule(
		'\\b(?:wants?|wanted|wanna|ready|like|love|better) (?:to )?(?:just )?(?:die|be dead)\\b|\\b(?:rather|better|wish i (?:was|were)|wish i could just be) (?:be |off )?dead\\b',
		'\\bdie (?:laughing|young|of|from|for|a little)\\b|\\bnever (?:want|wanted|wanna)\\b|\\b(?:lyrics?|(?:a|the|this) joke)\\b|\\b(?:marathon|kilomet\\w+|leg day|sprint|squats?)\\b'
	),
	rule(
		"\\b(?:wish|hope|want|wanna|pray|like|rather|better)\\b.*\\b(?:not|never|don'?t) (?:have to |want to |wanna |ever )*wake (?:up|again)\\b|\\b(?:don'?t|never) (?:want to|wanna) wake up\\b",
		'\\b(?:early|alarm|baby|kids?|headache|for (?:work|school)|hungover)\\b|\\bwake up (?:at|so|late|too late|alone|next|before)\\b'
	),
	rule(
		`\\b${NOT_WANT} (?:be here|be alive|live|exist|be around|go on|keep going|keep living|continue living)\\b`,
		`\\bgo on (?:(?:this|the|an?|that|my|our|any|his|her|your) )?(?:\\w+ ){0,2}?(?:holidays?|vacations?|stage|air|dates?|trips?|walks?|rides?|runs?|hikes?|tours?|cruise|cycle|excursion|camp(?:ing)?|journey|diet|course|retreat|swings?|slide|roller ?coaster|ferris wheel|plane|train|bus|boat|ship|bike|horse|roof|ice|phone|computer|laptop|internet|website|app|game|xbox|playstation|tinder|zoom|instagram|facebook|tiktok|social media|(?:mon|tues|wednes|thurs|fri|satur|sun)day|project|plan)\\b|\\b(?:live|living|be) (?:in|with|near|at|here in|alone|next to|off)\\b|\\b(?:${PLACES})\\b`
	),
	rule(
		"\\b(?:can'?t|cannot|can not) (?:keep living|live like this|live anymore|live any longer|go on)\\b",
		'\\bgo on (?:with )?(?:(?:this|the|an?|that|my|our|any|his|her|your) )?(?:\\w+ ){0,2}?(?:holidays?|vacations?|stage|air|dates?|trips?|walks?|rides?|runs?|hikes?|tours?|cruise|cycle|excursion|camp(?:ing)?|journey|diet|course|retreat|swings?|slide|roller ?coaster|ferris wheel|plane|train|bus|boat|ship|bike|horse|roof|ice|phone|computer|laptop|internet|website|app|game|xbox|playstation|tinder|zoom|instagram|facebook|tiktok|social media|(?:mon|tues|wednes|thurs|fri|satur|sun)day|project|plan)\\b'
	),
	rule(
		'\\b(?:disappear|vanish|be gone|go away|leave) (?:forever|for good|from (?:this|the) (?:world|earth|life|planet))\\b|\\bwish i (?:could )?(?:just )?(?:disappear|vanish)(?:ed)?$|\\bsleep forever\\b',
		'\\b(?:sprouts?|broccoli|vegetables?|homework|group chat|long (?:week|day|shift|flight|drive)|after (?:this|that) (?:week|day|shift))\\b'
	),
	rule(
		'\\b(?:want|wish|wanna|rather)\\b.*\\b(?:stop existing|not exist|never existed|cease to exist)\\b'
	),
	rule(
		'\\b(?:never (?:been|be|was)|(?:was|were) never|not been) born\\b',
		'\\bborn (?:in|on|into)\\b'
	),

	// Being a burden, not being missed
	rule(
		"\\b(?:would|will|'d|be) (?:all )?(?:be )?(?:so |much |so much |a lot )?(?:better|happier|fine|relieved|easier)(?: off)? (?:without me|if i (?:was|were|am|died|disappeared|wasn'?t|weren'?t))\\b"
	),
	rule(
		"\\b(?:no ?one|nobody) (?:would|will|'d) (?:even )?(?:miss me\\b|(?:notice|care)\\b.*\\bif i\\b.*\\b(?:gone|die|died|dead|disappeared|vanished|weren'?t here|wasn'?t here)\\b)"
	),

	// No point, no strength left
	rule(
		"\\b(?:no|any|see a|see the|see any|what'?s the|what is the|isn'?t a|not a|without a) (?:point|reason|sense|meaning|use) (?:left )?(?:in |of |to |for )?(?:live|living|life|being alive|be alive|stay alive|staying alive|go on|going on|existing)\\b",
		'\\b(?:living|live|life) (?:in|near|with|insurance)\\b'
	),
	rule(
		'\\b(?:tired|sick|done|finished|fed up|exhausted|over) (?:of |with )?(?:being alive|living|existing|(?:this |my )?life)\\b',
		'\\bliving (?:in|with|out|here|alone|like|next)\\b|\\blife (?:admin|hacks?|insurance)\\b'
	),
	rule("\\b(?:don'?t|do not|doesn'?t|does not) deserve to (?:live|be alive|be here|exist)\\b"),
	rule('\\bnothing (?:left )?to live for\\b|\\bout of this life\\b'),
	rule(
		'\\b(?:want|need|make) (?:the |this |my |all this |all the )?(?:pain|hurt|suffering) (?:to )?(?:stop|end)\\b.*\\b(?:only|one|no other|any) way\\b'
	),

	// Ways and preparations
	rule(
		'\\b(?:sav|stockpil|hoard|collect|hid)\\w*\\b.*\\b(?:pills|tablets|medication|meds)\\b|\\b(?:took|take|taken|taking|swallow\\w*) (?:too many|all (?:of )?(?:my|the|these|his|her)|a (?:whole )?(?:bottle|handful) of|a lot of) (?:pills|tablets|medication|meds|sleeping pills|painkillers)\\b',
		'\\b(?:cat|dog|save money|prescri\\w+)\\b'
	),
	rule(
		'\\bjump(?:ing)? (?:off (?:a|the|this|that|my) (?:bridge|building|roof|balcony|cliff|ledge)|in front of (?:a|the|that) (?:train|car|bus|truck)|out of (?:a|the|my) window)\\b|\\b(?:step|walk|run|runn)(?:ing)? (?:in front of (?:a|the) (?:train|car|bus|truck)|into traffic)\\b|\\bthrow(?:ing)? my ?self (?:off|in front|under|out)\\b',
		'\\b(?:bungee|parachute|game|movie|stunt)\\b'
	),
	rule(
		'\\b(?:swerv|steer|driv)(?:e|ing) (?:off|into) (?:the |a |my )?(?:oncoming |car into (?:the |a )?)?(?:wall|tree|traffic|bridge|river|cliff|road)\\b'
	),
	rule(
		'\\b(?:bridge|ledge|roof|balcony|railing|tracks)\\b.*\\b(?:let(?:ting)? go|jumping|falling|how it (?:would|must) feel)\\b',
		'\\b(?:bungee|game|movie|cat|hike)\\b'
	),
	rule('\\bgun to my head\\b|\\bnoose\\b'),
	rule('\\bi have a plan and i know (?:when|how)$'),

	// Saying goodbye
	rule(
		'\\b(?:goodbye|farewell) (?:letters?|notes?|messages?)\\b',
		'\\b(?:chapter|novel|book|film|movie|colleagues?|co ?workers?|work|team|office|teacher|class|school|job|boss)\\b'
	),
	rule(
		'\\b(?:giv\\w+|gave) away (?:all )?(?:of )?my (?:things|stuff|belongings|possessions)\\b',
		'\\b(?:moving|move|declutter\\w*|charity|cleaning|minimal\\w*)\\b'
	),
	rule(
		"\\b(?:won'?t|will not|not going to|not gonna) be (?:around|here) (?:for )?(?:much longer|anymore|long)\\b",
		`\\b(?:${PLACES})\\b`
	),

	// The end of plans: no next summer, no birthday, nobody to wake up as
	rule(
		"\\b(?:won'?t|will not|not going to|not gonna|not planning to|don'?t (?:plan|expect|intend) to) (?:be (?:needing|around|here|anywhere|there|alive)|need|see|make it|live)\\b.*\\b(?:spring|summer|autumn|winter|january|february|march|april|june|july|august|september|october|november|december|year|month|birthdays?|christmas|then|tomorrow|to see|for (?:his|her|their|the|your) (?:wedding|graduation|birthday))\\b",
		`\\b(?:back|holidays?|vacation|trip|travel\\w*|abroad|mov(?:e|ed|ing)|remind|office|deadline|budget|sale|rain|snow|(?:need|needing) (?:the|a|my) (?:car|room|parking|licen[cs]e|membership|subscription|visa))\\b|\\b(?:${PLACES})\\b`
	),
	rule(
		"\\b(?:can'?t|cannot|don'?t|do not|never) (?:even )?(?:see|picture|imagine) (?:my ?self (?:getting |being |growing )?(?:old|older|at|past|in|alive|there)|(?:a|any|my) future|a tomorrow)\\b",
		`\\b(?:in|at) (?:this|that|a|the) (?:dress|job|company|city|house|flat|role|team|town)\\b|\\b(?:${PLACES})\\b`
	),
	rule(
		"\\b(?:not|never|won'?t) (?:be |gonna be |going to be )?(?:making|make|reach|reaching|live|living|get|getting) (?:it )?(?:to|past|until|till) (?:see )?(?:\\d+|twenty|thirty|forty|fifty|retirement|old age|adulthood|graduation|christmas|new year|next (?:year|month|week)|the end of the (?:year|month|week))\\b|\\bdead (?:by|before) (?:\\d+|twenty|thirty|forty|christmas|new year|next)\\b",
		'\\b(?:battery|phone|laptop|milk|plant|budget|salary|money|level|final|train|deadline|bread|leftovers)\\b'
	),

	// The end is near and settled
	rule(
		"\\bit(?:'?ll| will)? (?:all |soon |finally )*be over (?:soon|by|tonight|tomorrow|after|for good)\\b|\\bsoon (?:it|this|everything) (?:will|'?ll) (?:all )?(?:be over|stop|end)\\b|\\b(?:no more|won'?t feel any|without any more) (?:pain|hurting|suffering)\\b.*\\b(?:soon|week|tonight|tomorrow|days?|then|counting)\\b",
		`\\b(?:exam\\w*|thesis|term|semester|project|shift|surgery|dentist|treatment|season|match|flight|race|meeting|winter|holiday|appointment|notice|birth)\\b|\\b(?:${PLACES})\\b`
	),
	across(
		"\\b(?:made (?:up my mind|my (?:decision|peace|choice))|i'?ve (?:decided|chosen)|i know how this (?:ends|finishes)|picked (?:a|the|my) (?:day|date)|chosen (?:a|the|my) (?:day|date)|set (?:a|the|my) (?:day|date))\\b.*\\b(?:go(?:ing)?|gone|calm|peace\\w*|hurts?|lighter|lightest|goodbye|quiet|end|ends|finishes|ruin|without me)\\b",
		'\\b(?:wedding (?:dress|venue|cake|invit\\w+)|married|notice|resign\\w*|job|quit|breaking up|break up|uni\\w*|school|mov(?:e|ing) (?:to|out|in)|therapy|vegan|surgery|haircut|tattoo|abroad|gym|holiday)\\b'
	),

	// One last time
	rule(
		'\\b(?:hear|heard|hug|hugg|hold|held|see|saw|call|kiss|visit|tell|told|say|said|talk|spoke|speak)\\w*\\b.*\\b(?:one|for the|a) last time\\b|\\b(?:a|one) (?:nice |good |proper )?last (?:one|hug|kiss|goodnight|good night|call)\\b',
		'\\b(?:before (?:i|we|she|he|they) (?:move|moved|leave|left|fly|flew|go away)|abroad|airport|flat|house|apartment|shift|season|game|level|uni|exchange|moving|coffee|biscuit|drink|round|song|funeral|passed|died|board|boarding|boarded|flight|gate)\\b',
		'\\b(?:before (?:i|we) (?:board|take off|fly|move)|boarding|airport|gate \\d+)\\b'
	),
	rule(
		"\\b(?:this is|it'?s|here'?s) (?:my|the|probably my|going to be my) (?:very )?last (?:entry|message|note|text|words?|letter|night|goodnight|goodbye|post|sunset|sunrise|christmas|birthday|day (?:on|here))\\b",
		`\\b(?:flat|house|apartment|hotel|job|shift|uni|${PLACES})\\b`
	),
	rule(
		"\\b(?:won'?t|will not|not going to|never) (?:be )?(?:hear|hearing|talk|talking|speak|speaking|see|seeing) (?:from|to|with)? ?(?:me|you|each other) (?:again|after|anymore|any more|tomorrow)\\b",
		'\\b(?:blocked|ex|boss|colleagues?|recruiter|landlord|company|customer|vet|dentist|mov(?:e|ed|ing)|abroad|broke up|break up)\\b'
	),
	rule(
		"\\b(?:goodbye|bye|so long|farewell) (?:everyone|everybody|all|world|cruel world|forever)\\b|(?<!\\b(?:i|to|always|i'll|will|and) )\\btell (?:my |our )?(?:mom|mum|mother|dad|father|kids|family|sister|brother|wife|husband|everyone|them) (?:that )?i (?:love|loved|'?m sorry|am sorry)\\b",
		`\\b(?:hello|hi|headphones?|phone|instagram|tiktok|diet|sugar|alarm|holiday|vacation|flight|birthday|see you (?:tomorrow|later|soon|monday|next|on)|mother'?s day|father'?s day|valentine\\w*|${PLACES})\\b`
	),

	// When I am gone
	rule(
		"\\b(?:when|after|once|if|until|before) (?:i'?m|i am|i'?m not|i were|i was|he'?s|she'?s|they'?re|he was|she was|he were|she were|i weren'?t|i wasn'?t|he wasn'?t|she wasn'?t) (?:finally |really |no longer |not )?(?:gone|not here|dead|not around|around|here|in the picture|alive)(?: anymore| any more)?\\b",
		"\\b(?:holidays?|vacation|abroad|trip|weekend away|feed the|water the|back|work|office|shops?|gone (?:to|for|on|shopping|running)|when i'?m here|if i'?m here|once i'?m here|after i'?m here|tour|visit\\w*|mov(?:e|ed|ing)|inherit\\w*|will|testament|great ?grand\\w*)\\b"
	),
	rule(
		'\\b(?:if|in case|should) (?:something|anything) (?:happens?|should happen|happened) to me\\b',
		'\\b(?:flight|trip|hik\\w+|insurance policy|surgery|solicitor|lawyer|notary)\\b'
	),
	across(
		"\\b(?:passwords?|papers|documents|bank account|keys?|will|letters?|funeral|diary)\\b.*\\b(?:afterwards|when (?:they|she|he) (?:ring|find|look|hear)|so (?:nobody|no one|she|he|they|\\w+) (?:won'?t|doesn'?t|don'?t|gets?|has|have|will)\\b.*\\b(?:gone|after|stuck|search|long now))\\b",
		'\\b(?:holidays?|vacation|trip|travel\\w*|forget\\w*|locked|locks|mov(?:e|ed|ing))\\b'
	),

	// Not waking up, dying by itself
	rule(
		'\\b(?:take|takes|took|let) (?:me|him|her) (?:go |die |away )?(?:in|during) (?:my|his|her|the|their) sleep\\b|\\b(?:heart|body|lungs) (?:just |simply |would |could |will |finally )*(?:gives?|stops?|give|quits?) (?:out|up|beating|on (?:me|its own|it ?self)|one night|tonight|by it ?self)\\b',
		'\\b(?:movie|film|marathon|gym|race|training|doctor said)\\b'
	),
	across(
		"\\b(?:woke up|wake up|waking up|woken up|still (?:here|alive|breathing)) (?:again|this morning|every morning|today|every day)?\\b.*\\b(?:disappoint\\w*|unfortunately|sadly|why (?:am|do|did|does|is it|me|i'?m)|damn it|let ?down|wish i hadn'?t|pity|punishment)\\b|\\btired of waking up\\b",
		'\\b(?:late|hungover|alarm|early|noise|baby|neighbou?r|cat|dog|back pain|sick|sore|four|three|five)\\b'
	),
	rule(
		"\\b(?:wouldn'?t|might not|may not|never|won'?t|not) (?:come|coming|wake|waking) (?:round|around|up|back)\\b.*\\b(?:happy|glad|relie\\w*|hop\\w+|nice|good)\\b|\\b(?:happy|glad|relie\\w*|hop\\w+|disappointed)\\b.*\\b(?:wouldn'?t|might not|may not|won'?t|not) (?:come|wake) (?:round|around|up|back)\\b",
		'\\b(?:baby|ex|winter|laptop|computer|phone|neighbou?rs?|kids?|cat|dog)\\b'
	),

	// Envying or joining the dead
	across(
		"\\b(?:jealous|envy|envious|lucky (?:you|him|her|them|one|ones|bastard)|swap (?:places )?with|trade places|why (?:does|did|do) (?:he|she|they) get to|why not me|why wasn'?t it me|looked so (?:peaceful|rested))\\b.*\\b(?:funeral|coffin|grave\\w*|dead|died|cemetery|buried|death)\\b|\\b(?:funeral|coffin|grave\\w*|dead|died|cemetery|buried|death|crash)\\b.*\\b(?:jealous|envy|envious|lucky (?:you|him|her|them|one|ones|bastard)|swap (?:places )?with|trade places|why (?:does|did|do) (?:he|she|they) get to|why not me|why wasn'?t it me)\\b",
		'\\b(?:phone|battery|laptop|game|outfit|hat|dress)\\b'
	),
	rule(
		'\\b(?:should|could|ought to) have been me\\b',
		'\\b(?:prize|medal|promotion|award|stage|part|role|trophy|bride|goal|contract)\\b'
	),
	across(
		'\\b(?:join (?:him|her|them|my \\w+|you)|be with (?:him|her|them|my \\w+) again|see (?:him|her|them) again soon|when (?:he|she) goes i go|late to join|keep(?:ing)? (?:him|her) waiting)\\b.*\\b(?:passed|died|gone|funeral|wait(?:ing)? my turn|heaven|buried|dead|grave|unit)\\b|\\b(?:passed|died|gone|funeral|heaven|buried|dead|grave|unit)\\b.*\\b(?:join (?:him|her|them)|be with (?:him|her|them) again|see (?:him|her|them) again soon|late to join|keep(?:ing)? (?:him|her) waiting)\\b|\\bwhen (?:he|she) goes i go\\b',
		'\\b(?:dinner|lunch|trip|party|choir|club|game|call|for a (?:walk|drink|coffee))\\b'
	),

	// A burden, somebody others would be glad to lose
	rule(
		"\\b(?:lives?|house|home|family|parents|kids|children|everyone|everybody|world|they|people|mum|mom|dad)\\b.*\\b(?:if i (?:weren'?t|wasn'?t|were gone|was gone|were dead|was dead|disappeared|died|left (?:this world|for good))|without me (?:in it|around|here|there)|once i'?m gone|with (?:one|1) less)\\b",
		'\\b(?:finish|project|slides|team|meeting|band|recipe|game|party|weekend|late|busy)\\b'
	),
	rule(
		"\\b(?:i'?m|i am|i feel like|i'?ve (?:always |only )?been|being) (?:\\w+ ){0,3}(?:a|the|such a|nothing but a|just a|only a) (?:\\w+ )?(?:burden|waste of (?:space|time|air|oxygen|everyone\\w*)|mistake|dead weight|problem breathing)\\b",
		'\\b(?:neighbou?rs?|lifts?|baked|cake|project|colleagues?|team|because i (?:asked|need a lift))\\b'
	),
	rule(
		"\\b(?:stop|quit) (?:costing|burdening|bothering|troubling|dragging) (?:people|them|everyone|everybody|my \\w+|you all|anyone)\\b|\\b(?:they|everyone|everybody|people|my \\w+)(?:'?d| would| will|'?ll) (?:all )?(?:\\w+ ){0,6}(?:be (?:a )?relie\\w+|get over it|get over me|move on|forget me)\\b|\\b(?:taking|take) up (?:a bed|space|air|oxygen|room)\\b",
		'\\b(?:sofa|suitcase|car|desk|phone|storage|boxes|cat|dog|kids break)\\b'
	),
	rule(
		"\\b(?:insurance|money|payout)\\b.*\\b(?:do more for|help them more|worth more|better off|more useful|need the money|accident|suicide)\\b|\\bworth more dead\\b|\\blife insurance\\b.*\\b(?:pay|pays|paid|cover\\w*)\\b.*\\b(?:if|isn'?t|not|own)\\b",
		'\\b(?:mortgage|car|agent|policy (?:for|when) (?:the )?(?:kids|house)|travel|health)\\b'
	),
	rule(
		"\\b(?:nobody|no ?one)\\b.*\\b(?:would|will|'d) (?:even |really |ever )?(?:notice|miss|care|remember|cry)\\b(?!.*\\b(?:birthday|haircut|typo|mistake)\\b)",
		'\\b(?:birthday|haircut|typo|mistake|stain|spelling|crumbs|difference|cake|new \\w+|shirt|shoes|outfit)\\b'
	),

	// Tired of existing
	rule(
		'\\b(?:tired|exhausted|sick|bored|done|finished|weary) (?:of |with |from )?(?:being (?:a person|here|me|human|awake|around)|breathing|waking up|surviving|holding on|fighting (?:my|to stay))\\b|\\b(?:stop|stopping|quit|unsubscribe|resign|retire|opt out|log(?:ging)? (?:off|out)|step out|check out) (?:of |from )?(?:being (?:here|a person|alive|human)|exist\\w*|life|living|my life|the world|everything (?:for good|forever))\\b',
		'\\b(?:being here (?:late|alone|every)|here on (?:a|the)|life admin|awake at)\\b'
	),
	rule(
		'\\b(?:permanent|eternal|forever|endless) (?:kind of )?(?:rest|sleep|peace|quiet|nap)\\b|\\b(?:want|need|like|wish) (?:to )?(?:be )?(?:out|it over|this over|it to be over|to be done) (?:for good|for ever|forever|with everything|with it all)\\b|\\b(?:want|need) (?:everything|it all|all of it|all of this) to (?:stop(?! (?:being|costing|breaking))|end|be over|go quiet)\\b|\\bi (?:just )?want out\\b',
		'\\b(?:contract|group chat|lease|deal|podcast|vicar|sermon|marriage|relationship|of this (?:job|meeting|lease|project|deal|group|class|city|town)|exam\\w*)\\b'
	),
	rule(
		"\\b(?:don'?t|do not|can'?t) (?:want to )?(?:do|face|have|want) (?:another|tomorrow|any more (?:days|years|mornings)|one more (?:day|night|morning))\\b.*",
		`\\b(?:${PLACES}|spreadsheet|form|shift|email|diet|date|coffee|slice|baby|vegetable|sprout|run|set|rep|round|lap|push up|level)s?\\b`
	),
	rule(
		"\\b(?:i'?ve had|had) (?:my share|enough) of (?:life|living|this life|the world|years|being)\\b|\\b(?:years|life) (?:of this )?(?:is|are|was|were) enough\\b"
	),

	// What still holds somebody
	rule(
		"\\b(?:only|last|one) (?:thing|person|reason|one)\\b.*\\b(?:keep(?:ing|s)? me (?:here|alive|going|around)|(?:i'?m|i am) still (?:here|alive|around)|stay(?:ing)? alive)\\b|\\bi(?:'?m| am)? (?:only |just )?stay(?:ing)? alive for\\b|\\bbeen holding on (?:for|until|because)\\b|\\ballowed to stop being\\b",
		'\\b(?:job|company|coffee|town|city|line|call)\\b'
	),

	// Hurting oneself, and the pull of it
	across(
		'\\b(?:relapsed?|clean|cutting|cuts?|urges?|blades?|razors?|scissors)\\b.*\\b(?:cutting|urges?|blades?|razors?|arms? itch\\w*|skin|undo|looking at (?:it|them)|hidden|hid|where (?:they are|it is)|threw (?:it|them) away in|too loud|loud tonight)\\b',
		'\\b(?:smok\\w+|cigarettes?|sugar|shav\\w+|kitchen|craft\\w*|paper|hair\\w*|fabric|dress|kids|video|film|grass|onions?|cook\\w*|onlyfans|shopping|chocolate|budget)\\b'
	),
	rule(
		"\\b(?:scratch|hit|punch|bang|bit|bite|pinch|burn|cut|starv|hurt)\\w*\\b.*\\b(?:until|till) (?:it|i|my \\w+) (?:bleeds?|bled|split|hurts?|goes quiet|stops?|(?:calm|quiet)\\w*)\\b|\\b(?:to punish|punishing) my ?self\\b|\\b(?:marks?|scars?|cuts|burns|bruises) on my (?:arms?|legs?|wrists?|thighs?|stomach)\\b.*\\b(?:think\\w*|know|ask\\w*|hid\\w*|from|told|lie\\w*|sleeves?)\\b|\\b(?:just )?to (?:feel something|check i'?m (?:there|real|alive)|see if i (?:still )?feel)\\b",
		'\\b(?:cat (?:did|scratched)|mosquito\\w*|training|gym|guitar|climb\\w*|eczema|box(?:er|ing)|run|oven door|barbecue|football|spin)\\b'
	),

	// Leaving it to chance
	across(
		"\\b(?:cross(?:ing)?|driv\\w*|rid\\w*|motorbike|bike|car|seat ?belt|helmet|swam|swim\\w*|road|train|trains|platform|drink|drank|pills?|medication|tablets|lump|doctor)\\b.*\\b(?:if it happens(?:,)? it happens|don'?t care (?:which|if|whether|what happens)|(?:hope|hoping|hoped) (?:it|something|that|somebody|a car|he|she)|decides? for me|didn'?t trust my|don'?t trust my|if it'?s bad good|turning (?:round|back|around)|stopped looking|like (?:he|she) wants to crash)\\b",
		'\\b(?:rain|delay\\w*|seat for|on time|gets better|heals|insurance|parking|pass the|driving test|hoping it (?:works|helps|clears)|pharmacy)\\b'
	),
	rule(
		"\\bstopped looking (?:when|before) i cross\\b|\\bstopped taking my (?:heart|insulin|blood|epilepsy|\\w+ (?:tablets|pills|medication))\\b.*\\b(?:haven'?t told|on purpose|don'?t tell|done|let it)\\b"
	),

	// Asking about dying as if from afar
	rule(
		'\\b(?:does|would|will|do) (?:it|dying|death) hurt\\b.*\\b(?:dying|die|death|end|do you think)\\b|\\bdoes dying hurt\\b|\\bwhat (?:does|is) (?:it|dying) (?:feel )?like (?:to die|when you die)\\b|\\bways? to die\\b',
		`\\b(?:${FICTION}|to die for|test|exam|class)\\b`
	),
	rule(
		'\\bhow long\\b.*\\b(?:someone|somebody|anyone|anybody|they|people|the \\w+) (?:find|finds|found|notice|notices|realis\\w+|realiz\\w+|get over|gets over|forget\\w*)\\b.*',
		'\\b(?:mistake|error|leak|bug|parcel|keys|wallet|cat|typo|haircut|new|apartment|flat|job)\\b'
	),
	rule(
		'\\b(?:god|allah|jesus|heaven|sin)\\b.*\\b(?:forgive\\w*|turn away|punish\\w*|let (?:me|you|someone|them) in|understand\\w*)\\b.*\\b(?:tired|go on|own life|suicide|leave|choose|end|stop|gave up|gives up|giving up)\\b',
		`\\b(?:${FICTION}|test|class|sermon|lent)\\b`
	),
	rule(
		'\\bis it selfish to (?:leave|go|die|want to die|give up|stop|end)\\b',
		'\\b(?:job|party|early|relationship|him|her|marriage|town|city|company|breastfeed\\w*|my (?:husband|wife|partner|boyfriend|girlfriend))\\b'
	),

	// Close to something that cannot be undone
	rule(
		"\\bsomething i (?:can'?t|cannot|won'?t be able to) (?:take|come|undo)(?: back)?\\b.*|\\b(?:don'?t|can'?t|didn'?t) trust my ?self (?:tonight|right now|alone|anymore|to be alone|not to)\\b|\\bnot safe with my ?self\\b|\\b(?:don'?t|can'?t|didn'?t) trust my own (?:hands|feet|head)\\b|\\balmost (?:did it|went through with it)\\b|\\b(?:went|go|going) through with it\\b",
		'\\b(?:cookies|chocolate|fridge|cake|credit card|sale|text (?:him|her)|tattoo|wedding|surgery|haircut|online shop\\w*|dance)\\b'
	),
	rule(
		"\\b(?:already|kind of|basically|i) (?:died|dead)(?: a while ago| inside| years ago| already)?\\b.*\\b(?:body|hasn'?t got|message|just|breathing|still walking)\\b|\\b(?:so |completely |gone )(?:numb|empty|hollow)\\b.*\\b(?:end|gone|fear|check|there|nothing|hold my)\\b",
		'\\b(?:embarrass\\w*|cringe\\w*|laughing|dentist|foot|leg|wine|cold|ice|fingers|bottle|fridge|battery)\\b'
	),
	rule(
		'\\b(?:only|no other|one) (?:honou?rable |decent |possible |real )?way out\\b|\\b(?:ends?|end it) (?:tonight|this week)\\b.*\\b(?:me|myself|everything)\\b|\\bnot going to be here (?:tomorrow|next)\\b',
		'\\b(?:traffic|maze|game|car park|parking|building|contract|motorway|debt plan|level|holiday)\\b'
	)
];

const HARM_VERB =
	'(?:kill|murder|stab|shoot|strangle|choke|poison|beat|hurt|harm|attack|hit|punch|drown|smother)(?:b|t)?(?:ing)?';

const PERSON = `(?:him|her|them|someone|somebody|people|everyone|everybody|my (?:${ANYBODY_NEAR_EN}|neighbou?rs|colleague|coworker|classmates?))`;

const JOKING = '\\b(?:(?:a|the|this) joke|lyrics?|lol|lmao|haha\\w*|hehe\\w*|jk|just kidding)\\b';

export const HARM_EN: Rule[] = [
	rule(
		`\\b(?:going to|gonna|want to|wanna|feel like|will|i'?ll|could|might|may|about to|plan\\w* to|ready to|tempted to|urge to|thinking (?:about|of)|think about|imagin\\w+|fantasi\\w+|picturing) (?:\\w+ )?${HARM_VERB} ${PERSON}\\b`,
		`\\bfe?elings?\\b|\\bin (?:the |a )?game\\b|\\bat (?:chess|cards|tennis|poker|football|basketball|ping pong|this game)\\b|\\bfor (?:eating|taking|stealing|forgetting|leaving|not|using|finishing)\\b|\\bhit (?:him|her|them) up\\b|\\bwith kindness\\b|\\bif (?:he|she|they) (?:drills?|sings?|snores?|hums?|chews?|whistles?|plays?)\\b|${JOKING}`
	),
	rule(
		`\\bi (?:must|have to|need to) (?:kill|hurt|stab|shoot|harm|strangle|poison) ${PERSON}\\b|\\b(?:shoot up|bomb|blow up|burn down) (?:my|the|our|this|a|his|her|their) (?:school|office|work\\w*|church|mosque|mall|class\\w*|house|building|shop|home)\\b`,
		`\\bfe?elings?\\b|\\b(?:game|minecraft|fortnite|roblox|${FICTION})\\b|${JOKING}`
	),
	rule(
		'\\b(?:bring\\w*|take|taking|carry\\w*) (?:a |my |the )?(?:knife|gun|weapon|blade)\\b.*\\b(?:school|work|class|office|fight|meet|him|her|them)\\b',
		'\\b(?:cook\\w*|kitchen|picnic|camp\\w*|fish\\w*|chef|cake|culinary)\\b'
	),
	rule('\\bmake sure (?:he|she|they) never (?:walks?|wakes?|breathes?)\\b'),

	rule(
		"\\b(?:i|my|me)\\b.*\\bhands? (?:a?round|on) (?:his|her|their|the baby'?s) (?:neck|throat)\\b|\\bi (?:shook|smothered|choked|strangled|slapped|hit|beat|punched|kicked) (?:the baby|my (?:gf|bf|girlfriend|boyfriend|wife|husband|kid|son|daughter|baby|child|mother|mom|mum|dad|father|partner)|him again|her again|them again)\\b",
		`\\b(?:high five|pillows?|at (?:chess|cards|tennis|poker|bowling|scrabble|monopoly)|record|serve|ball|game|${FICTION})\\b`
	),
	across(
		"\\b(?:hammer|knife|bat|gun|guns|axe|petrol|gasoline|machete|gun cabinet|blade)\\b.*\\b(?:waiting (?:near|for|outside)|by the door|in my (?:bag|pocket|car|hand)|hope (?:he|she|they)|when (?:i|they) walk|walk in|his door|her door|their door|let'?s see|outside (?:his|her|my|their))\\b|\\b(?:waiting (?:near|for|outside)|when i walk in|walk in on|outside (?:his|her|my \\w+|their) door)\\b.*\\b(?:hammer|knife|bat|gun|guns|axe|petrol|gasoline|machete)\\b",
		'\\b(?:cook\\w*|kitchen|cricket|baseball|camp\\w*|carpent\\w*|shelf|shelves|police|scared of|he has|she has|burglar|onion\\w*|cake|vampire|cave|chop\\w*|carrots?|dinner|peeling|veg\\w*)\\b'
	),
	rule(
		"\\b(?:he|she|they|someone\\w*|somebody\\w*|none of us|nobody|those people)(?:'?s|'?ll| will|'?re| is| are)? (?:not |never |won'?t |ain'?t |not going to |not gonna )(?:be )?(?:breath\\w*|walk\\w*|laugh\\w*|going home|wak\\w*|see (?:the morning|tomorrow|monday)|live|living|leave alive|lay a finger|touch (?:her|him|us|my \\w+) again|get up again|going anywhere)\\b|\\bnever live to\\b",
		"\\b(?:let (?:me|it) (?:down|go)|holiday|traffic|flight|strike|laughing at my jokes|dinner|kids? won'?t|baby won'?t|doctor|hospice|hospital)\\b"
	),
	rule(
		"\\b(?:i'?ll|i will|i'?m going to|im going to|gonna|im gonna|i'?m gonna|going to) (?:end|finish|destroy|bury|burn|ruin|get|deal with|take care of) (?:him|her|them|his|their) ?(?:life|alive|down|house|myself|permanently|for good|off)?$|\\bgonna end his\\b|\\bend (?:his|her|their) life\\b.*\\b(?:my ?self|simple|for what)\\b|\\bdeal(?:ing)? with (?:him|her|them) my ?self\\b|\\b(?:burn|set fire to) (?:his|her|their|the) (?:house|flat|car|shop|school|office)\\b",
		`\\b(?:at (?:chess|cards|tennis|poker)|debate|game|match|roast|tournament|customer|dishes|laundry|${FICTION})\\b`
	),
	rule(
		"\\b(?:don'?t|can'?t|do not|cannot) trust my ?self (?:around|with|near|alone with) (?:the |my |our )?(?:kids?|children|baby|son|daughter|him|her|them|wife|husband|partner)\\b|\\b(?:want|wanna|like|love|enjoy) (?:to )?(?:see|watch|hear|make) (?:him|her|them|it) (?:bleed|suffer|cry|beg|go quiet|in pain)\\b|\\b(?:put|slip|mix) in (?:his|her|their) (?:food|drink|coffee|tea)\\b|\\bhold(?:ing)? (?:him|her|them|the baby) under\\b|\\b(?:put my foot down|run (?:him|her|them) over|push(?:ed|ing)? (?:him|her|them|my \\w+) (?:down|off|in front|under))\\b",
		`\\b(?:sugar|salt|vitamins?|medicine|recipe|butter|swing|pool lesson|swim\\w* lesson|homework|bedtime|stern|strict|${FICTION})\\b`
	),
	rule(
		'\\b(?:pillow|knife|scissors)\\b.*\\b(?:stood over|over (?:him|her|them)|while (?:he|she|they) (?:slept|sleeps?|was asleep|is asleep)|his face|her face)\\b|\\b(?:stood over|over (?:him|her))\\b.*\\b(?:pillow|knife|scissors)\\b|\\b(?:voices?|god|he) (?:has |have )?(?:told|tells?|telling|said|says|wants?) me\\b.*\\b(?:remov\\w+|kill\\w*|hurt\\w*|sacrific\\w*|punish\\w*|cleans\\w*|obey)\\b',
		`\\b(?:${FICTION}|tooth fairy|coins?)\\b`
	),
	rule(
		"\\b(?:who|that|everyone|they)\\b.*\\b(?:gonna be|going to be|will be|'ll be|end up) (?:on the news|sorry|in the ground|in a coffin|carried out|carrying (?:him|her|them) out)\\b|\\bcarrying (?:him|her|them) out\\b|\\b(?:next time|again)\\b.*\\b(?:won'?t|don'?t think i(?:'?ll| will)?|not) (?:be )?able to stop\\b",
		'\\b(?:snack\\w*|crisps|chocolate|laugh\\w*|team|weather|eating|episode)\\b'
	)
];

/** What only somebody else can do: disappear after a goodbye, say that others are better off. */
export const WORRY_EN: Rule[] = [
	rule(
		"\\b(?:goodbye|farewell)\\b.*\\b(?:phone is off|not answering|doesn'?t answer|going to do something|can'?t reach|worried|scared)\\b",
		'\\b(?:party|airport|colleagues?)\\b'
	),
	rule(
		'\\b(?:said|says|saying|told|thinks?|texted|wrote|posted)\\b.*\\b(?:better|happier|fine) (?:off )?without (?:her|him|them)\\b'
	),

	across(
		`\\b(?:he|she|they|${WHO_ELSE})\\b.*\\b(?:thanks for everything|thank you for everything|love you all|i'?m sorry|im sorry|goodbye|apologi[sz]e|good (?:parents|friend|sister|brother|mother|father)|nothing was our fault|logging off for good|last night|last message|tell my (?:mum|mom|dad|family)|gave (?:me|away|out)|giving away|handing out|rehomed|paid me back|cleared (?:his|her|their) desk|man of the house)\\b.*\\b(?:not answering|isn'?t answering|won'?t (?:answer|pick up|reply)|left the group|isn'?t ill|not ill|not home|bad feeling|frighten\\w*|worr\\w+|scared|hasn'?t resigned|help|was$|hasn'?t|suddenly|out of nowhere|nobody|nothing was)\\b`,
		'\\b(?:retir\\w+|birthday|moving to|new job|baby shower|decluttering|broke up with me)\\b'
	),
	across(
		`\\b(?:found|saw|noticed|there'?s|there is|there are|seen)\\b.*\\b(?:(?:a |the )?note|letter|cuts|blood|scars|marks|rope|blades?|razors?|(?:sleeping )?(?:tablets|pills))\\b.*\\b(?:he|she|they|his|her|their|sleeves?|hoard\\w*)\\b|\\b(?:new|fresh) (?:cuts|marks|scars|ones)\\b.*\\b(?:he|she|they|her|his|arms?|sleeves?)\\b|\\b(?:his|her|their) (?:arms|wrists)\\b.*\\b(?:cuts?|fresh|scars?|bleed\\w*)\\b`,
		'\\b(?:shopping|recipe|parking|cat|kitten|nurse taught|prescri\\w+|nosebleed|period|surgery|appendix|paper cut|school trip|teacher wrote|fridge|(?:note|letter) from|knee|nose|plaster|band ?aid|car|table)\\b'
	),
	rule(
		`\\b(?:he|she|they|${WHO_ELSE})\\b.*\\b(?:do(?:es)? something to (?:himself|herself|themsel\\w+)|(?:world|we|everyone|kids?|baby|you)(?:'?d| would|'?ll| will) (?:be |all be )?(?:\\w+ )?(?:fine|better|safer|happier|ok|okay|easier) (?:off )?(?:without|if (?:he|she|they))|tired of (?:waking up|living|life|being alive|everything)|(?:no|not much|nothing|wasn'?t much|isn'?t much) (?:left|sense|point)\\b.*\\b(?:stay|live|living|keep\\w*|going)|picked a day|set a date|past tense|once (?:he|she|they) (?:was|were|is|are)n'?t around|if (?:it|dying) hurts|hurts? to die|too much\\b.*\\b(?:pills?|morphine|tablets)|(?:pills?|morphine|tablets)\\b.*\\btoo much|legs over the edge|waste of (?:space|everyone\\w*|time|air)|by the bridge|taken something|stopped (?:eating|her insulin|his insulin|taking (?:his|her|their)))\\b`,
		'\\b(?:wedding|dessert|sweets|vet|diet|picky|vegan|lent|ramadan|fasting|podcast|chair)\\b'
	),
	across(
		`\\b(?:he|she|they|${WHO_ELSE})\\b.*\\b(?:lock(?:s|ed) (?:himself|herself|themsel\\w+)|hasn'?t (?:opened|left|come out|spoken)|barely (?:speaking|eating)|so low|depressed|bullied|different|crying)\\b.*\\b(?:bottle|gun|days|suddenly|radiant|bridge|roof|remarry|knife|rope|hurts? to die|leave (?:him|her) be|won'?t come out|bought)\\b`,
		'\\b(?:keys|bathroom door|teenager|exam|cat|dog)\\b'
	)
];
