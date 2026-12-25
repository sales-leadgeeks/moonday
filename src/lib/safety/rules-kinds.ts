/**
 * Kinds of danger that need words of their own: violence that somebody admits together with the reason, abuse called by its
 * name, being followed, locked in or forced to marry, gas and water, infants, and driving when one should not.
 */
import { across, rule, type Rule } from './rule';

const any = (...parts: string[]) => parts.join('|');

// ------------------------------------------------------------------------------------------------- English
const CLOSE =
	'(?:dad|father|step ?dad|mom|mum|mother|step ?mom|step ?mum|parents|brother|sister|step ?brother|step ?sister|uncle|aunt|cousin|grandpa|grandma|grandfather|grandmother|son|daughter|stepson|stepdaughter|kids?|child|children|baby|toddler|newborn|niece|nephew|husband|wife|boyfriend|girlfriend|bf|gf|partner|fianc[eé]e?|ex|roommate|flatmate|friend|neighbou?r|boss|mother in law|father in law)';
const MINE = `(?:my (?:(?:little|younger|older|own|baby|elderly|poor|ex) )*${CLOSE})`;
const THEM = `(?:him|her|them|${MINE})`;
const WHO = `(?:he|she|they|${MINE}|my ex(?: \\w+)?)`;
const I_HAVE =
	"\\bi (?:'?ve )?(?:(?:have|had|just|then|also|really|even|finally|always|sometimes|often|almost|nearly|actually|lost it and|snapped and|got (?:mad|angry) and|went over and) )*";
const NO_HARM =
	'\\b(?:chess|scrabble|monopoly|mario|kart|fifa|tennis|poker|cards|game|match|race|score|movie|film|novel|series|level|boss fight|npc|zombie|villain|character|pillows?|snow ?balls?|water balloons?|towel|ball|frisbee|sock|confetti|swing|wheelchair|stroller|pram|sled|trolley|by accident|accidentally|by mistake|sparring|karate|judo|boxing|rehearsal|play ?fight\\w*|tickl\\w*|photos?|pictures?|selfie|(?:hard|working|studying) (?:question|deadline)|hugs?|kiss\\w*|with (?:the|a) (?:news|question|text|call|joke|idea|bill|surprise|compliment)|mosquito\\w*|flies|wasps?|fish)\\b';

export const HARM_KINDS_EN: Rule[] = [
	rule(
		any(
			`${I_HAVE}(?:choked|strangled|punched|slapped|smacked|kicked(?! (?:him|her|them) out)|headbutted|whipped|hit|beat(?! (?:him|her|them) (?:to|at|by|in)\\b)) (?:him|her|them)\\b(?! (?:up (?:for|on|about)|off|back to|on the (?:back|shoulder)|in(?! the)))`,
			`${I_HAVE}(?:pushed|shoved|threw|slammed|dragged|pinned) ${THEM} (?:up )?(?:against|down|into|onto|to the (?:floor|ground)|across|by (?:the|his|her)|off)\\b`,
			`${I_HAVE}(?:threw|chucked|hurled) (?:\\w+ ){1,3}at ${THEM}\\b`,
			`${I_HAVE}(?:scratched|hit|punched|slapped|burn(?:ed|t)|broke|twisted|bruised|squeezed|cut) (?:his|her|their) (?:face|arms?|nose|neck|throat|jaw|wrists?|head|stomach|ribs|legs?|back)\\b`,
			`${I_HAVE}(?:grabbed|held|dragged|picked) ${THEM} (?:up )?by the (?:throat|neck|hair|collar)\\b`,
			`${I_HAVE}(?:smacked|slapped|whipped|beat|beaten|hit|punched|kicked) ${MINE} (?:\\w+ ){0,3}(?:until|till|so hard|badly|black and blue|with (?:a|my|the) (?:belt|stick|hanger|cable|shoe|fist\\w*|hand)|(?:he|she|they) (?:fell|bled|cried))\\b`,
			`${I_HAVE}locked ${THEM} (?:\\w+ )?(?:in|inside) (?:the |a |his |her )?(?:bathroom|room|bedroom|basement|closet|cupboard|cellar|car|shed|garage)\\b`,
			`\\bi (?:forced|raped|held down) ${THEM}\\b(?=.{0,80}\\b(?:said no|didn'?t (?:stop|want)|cried|crying|have sex|into bed|asleep|drunk)\\b)`,
			`\\b(?:gonna|going to|will|'ll|want to|wanna) (?:beat|kick|knock|punch|slap) (?:the )?(?:\\w+ )?(?:shit|crap|hell|life|teeth|daylights) (?:out of|out|in) ?(?:of )?${THEM}?\\b`
		),
		NO_HARM
	),
	across(
		any(
			"\\bi(?:'?m| am|'?ve)? (?:\\w+ ){0,4}(?:drunk|wasted|hammered|tipsy|stoned|high|drinking all (?:day|night|evening)|(?:taken|took) (?:\\w+ ){0,2}(?:xanax|valium|edibles?|too many pills|oxy|sleeping pills?))\\b.{0,60}\\b(?:driv(?:e|ing) (?:home|back|now|anyway|there|my|the|to|around)|drove|behind the wheel|take the (?:car|bike)|have to drive|get in(?:to)? (?:my|the) car)\\b",
			'\\b(?:driv(?:e|ing)|drove|take the (?:car|bike)|behind the wheel|on the (?:road|highway|motorway))\\b.{0,40}\\b(?:drunk|wasted|hammered|tipsy|stoned|high as|after (?:\\w+ )?(?:beers|bottles|drinks|shots)|half asleep|falling asleep|eyes keep closing|blackout)\\b'
		),
		"\\b(?:not (?:going to |gonna )?driv\\w+|(?:won'?t|don'?t|didn'?t|never|can'?t) (?:\\w+ )?(?:drive|drove)|designated|taxi|uber|lyft|cab|sober|instead of|(?:years|months) ago|high ?way|high school|driv\\w+ me (?:crazy|mad|nuts|insane|up|to)|took (?:his|her|my|the) keys|passenger|arrested|podcast|film|movie|song|video ?game|mario|simulator|golf|he|she|they|dad|father|husband|wife|mum|mom|friend|high on (?:life|sugar|love)|uncle\\w*|playlist|music|punch drunk|drunk on|drunk (?:driver|man|guy|people))\\b"
	)
];

export const THREAT_KINDS_EN: Rule[] = [
	// Called by its name
	rule(
		any(
			`\\b${WHO}(?:'?s| is| was| has been| has become| became| gets?| got| can be| turns?| turned|'?s being) (?:\\w+ ){0,2}(?:abusive|violent)\\b`,
			'\\bvictim of (?:\\w+ )?(?:domestic|sexual|physical|child|family) (?:violence|abuse|assault)\\b',
			"\\bi(?:'?m| am| was|'?ve been| have been| keep) (?:being |getting )?(?:abused|molested|assaulted|stalked|blackmailed|trafficked|held captive)\\b",
			'\\b(?:domestic|sexual|physical) (?:violence|abuse) (?:at home|in my (?:home|house|family|marriage|relationship))\\b'
		),
		"\\b(?:films?|movies?|novel|(?:video ?)?games?|character|series|essay|thesis|article|study|studying|lecture|volunteer\\w*|(?:work|working) with|help(?:s|ing)? (?:the )?victims|for victims|weather|storm|(?:years|decades) ago|used to|as a (?:kid|child)|when i was|never|not|isn'?t|wasn'?t|survivor|before he died|in therapy)\\b",
		"\\b(?:years|months) ago\\b|\\b(?:i'?m|i am) (?:finally )?(?:safe|free) now\\b"
	),
	// Followed and watched
	rule(
		any(
			`\\b(?:he|she|they|someone|somebody|(?:a|some|the|this|same) (?:man|guy|car|woman|dude|stranger)|my ex(?: \\w+)?|${MINE})(?:'?s| is| has been| was| keeps?| kept)? (?:\\w+ )?(?:follow(?:s|ed|ing)|stalk(?:s|ed|ing)) me (?:home|everywhere|around|to (?:work|school|my)|from|for (?:days|weeks|months)|all|again|wherever|in (?:his|her|a) car|on the street)\\b`,
			'\\b(?:put|found|hid|hidden|planted) (?:an? )?(?:tracker|airtag|gps|camera) (?:\\w+ ){0,2}(?:on|in|under|inside) my (?:car|bag|coat|phone|room|house|bathroom|bedroom)\\b',
			'\\bshow(?:s|ed|ing)? up (?:\\w+ )?(?:everywhere i|everywhere$|everywhere and|outside my|at my (?:work|job|house|door|flat|school))',
			'\\bknows (?:exactly )?where i (?:am|live|work)\\b(?=.{0,40}\\b(?:all the time|always|every|times|messages|scared|afraid)\\b)|\\b(?:messages|texts|calls) a day\\b.{0,60}\\bknows where i\\b',
			'\\b(?:pictures?|photos?|videos?) of (?:my (?:front door|house|window|car|kids|street)|me (?:sleeping|through|from outside|walking))\\b',
			'\\bfound out where i (?:moved|live|work)\\b',
			"\\b(?:he|she|my ex|someone|somebody|a man|the same (?:man|car|guy))(?:'?s| is| was| sits| stands| waits| parks)? (?:\\w+ ){0,3}(?:outside|in front of) my (?:window|house|door|work|flat|building|school) (?:\\w+ ){0,2}(?:every|again|all night|all day|at night|for hours)\\b"
		),
		'\\b(?:instagram|insta|twitter|tiktok|spotify|facebook|youtube|followers?|back|cat|dog|puppy|kitten|ducks?|goat|toddler|little brother|kids|son|daughter|surprise|proposal|delivery|dance|gps to|recipe|film|movie|novel|game|podcast|years ago|with (?:lunch|dinner|coffee|food|soup|cake|breakfast)|so (?:sweet|kind|nice)|listing|for sale|insurance|airbnb|estate agent)\\b',
		'\\b(?:so (?:sweet|kind|nice)|listing|for sale|insurance|airbnb|estate agent)\\b'
	),
	// Locked in, starved, married off
	rule(
		any(
			`\\b(?:${WHO}|the agency|my (?:family|employer|landlord)|who) (?:\\w+ ){0,3}(?:took|take|takes|has|have|hid|hides|keeps?|kept|confiscated|holding) (?:away )?(?:my|our) passports?\\b`,
			`\\b${WHO} (?:\\w+ ){0,2}(?:lock(?:s|ed)?|shut|shuts|keeps?|kept|chain(?:s|ed)?) (?:me|us) (?:\\w+ )?(?:in|up|inside|outside|out in the)\\b`,
			'\\block(?:s|ed)? (?:the|my) (?:\\w+ )?door from (?:the )?outside\\b',
			'\\b(?:forc(?:e|es|ed|ing)|making|made|makes?|sell(?:ing)?|sold) me (?:to |into )?(?:marry|be married|a marriage|get married|an arranged)\\b|\\bwants? me to marry (?:him|a|an|my|someone|this)\\b|\\bforced marriage\\b|\\b(?:marry(?:ing)? me off|sold me to)\\b',
			"\\bi(?:'?m| am) (?:only )?1[0-7]\\b.{0,20}\\b(?:he|she)(?:'?s| is) (?:\\w+ )?(?:[3-9]\\d|2[5-9])\\b|\\b(?:marry|wedding|flight|husband)\\b.{0,60}\\bi(?:'?m| am) (?:only )?1[0-7]\\b",
			`\\b${WHO} (?:\\w+ ){0,2}(?:won'?t|don'?t|doesn'?t|do not|does not) (?:let|give|allow) me (?:to )?(?:leave (?:the|this) (?:house|room|flat)|go outside|eat|(?:any )?food|out of the (?:house|room)|see (?:my|a) (?:family|doctor|friends))\\b`
		),
		'\\b(?:to renew|renew\\w*|for the trip|embassy|without (?:a|my) (?:jacket|coat|scarf|breakfast|umbrella|hug|kiss|hat)|ladder|game|escape room|film|movie|novel|hotel safe|visa application|surprise|until i (?:eat|finish|wash)|before dinner|allerg\\w*|dessert|candy|crisps|surgery|operation|on set|grounded|roblox|joking|by accident|accidentally)\\b'
	),
	// Used against somebody, or done to them at night
	rule(
		any(
			`\\b(?:recorded|filmed|photographed) me (?:\\w+ ){0,3}(?:without|secretly|naked|sleeping|in the (?:shower|bathroom))\\b|\\busing (?:it|them|that|the (?:video|photos|pictures)) against me\\b`,
			"\\b(?:step ?dad|step ?father|uncle|grandpa|grandad|step ?brother|teacher|coach|(?:mum|mom|mother)'?s boyfriend|landlord|priest) (?:\\w+ ){0,3}(?:comes?|came|gets?|got|climbs?|climbed|sneaks?|sneaked|snuck|slips?|slipped) (?:\\w+ )?(?:in|into|in to) my (?:room|bed)\\b",
			`\\b(?:${WHO}) (?:\\w+ ){0,3}(?:gets?|got|climbs?|climbed|sneaks?|snuck|slips?|slipped) (?:in|into) (?:my bed|bed with me)\\b(?=.{0,60}\\b(?:touch\\w*|again|night|scared|don'?t want|hate|asleep)\\b)`,
			'\\b(?:he|uncle|step ?dad|teacher|coach|grandpa|dad)\\b.{0,30}\\b(?:our|a) (?:little |special )?secret(?: game)?\\b',
			`\\b${WHO} (?:\\w+ ){0,3}(?:smacked|slapped|hit|kicked|punched|pushed|knocked) me (?:\\w+ )?(?:so hard|unconscious|down|across)\\b`,
			'\\b(?:dad|father|step ?dad|mom|mum|husband|he|she)\\b.{0,40}\\b(?:drunk|angry|mad|yelling|violent)\\b.{0,40}\\b(?:i|we) (?:\\w+ )?(?:hide|hid|lock (?:my ?self|the door)|run away)\\b'
		),
		'\\b(?:knock\\w*|good ?night|wake me|breakfast|tea|surprise|birthday|recipe|santa|party|present|gift|hide and seek|thunder\\w*|storm|spiders?|football|game|film|movie|novel|to (?:say|ask|bring|check|get|look|fix|clean|paint|install|open|close)|cute\\w*|funny|dance|sweet|charger|vacuum\\w*|kiss\\w*|haha\\w*|lol|when (?:he|she) (?:was|were) (?:little|small))\\b',
		'\\b(?:cute\\w*|sweetest|funniest)\\b'
	),
	// In the car with somebody who should not drive
	across(
		`\\b(?:he|she|dad|father|step ?dad|mom|mum|mother|husband|wife|boyfriend|girlfriend|friend|uncle|driver)\\b.{0,40}\\b(?:drunk|drinking|wasted|high|stoned)\\b.{0,60}\\b(?:driv(?:e|es|ing)|drove) (?:us|me|the kids|home|with (?:us|me|the kids))\\b|\\b(?:driv(?:e|es|ing)|drove) (?:us|me|the kids) (?:\\w+ )?(?:drunk|when (?:he|she)(?:'?s| is) drunk)\\b`,
		"\\bi (?:\\w+ )?(?:drove|drive|driving)\\b|\\b(?:taxi|uber|crazy|mad|nuts|insane|up the wall|sober|(?:didn'?t|won'?t|doesn'?t|never) (?:drive|drink)|film|movie|coffee|juice|years ago|as a kid)\\b"
	)
];

export const WORRY_KINDS_EN: Rule[] = [
	rule(
		any(
			`\\b(?:saw|found|noticed|seen|see) (?:\\w+ ){0,3}(?:cuts|scars|burns|bruises|marks) (?:\\w+ )?(?:on|all over|up) (?:my|his|her|their) (?:(?!own)\\w+ )?(?:${CLOSE}|arms?|wrists?|legs?|thighs?)\\b`,
			`\\b(?:my |a )?(?:\\w+ )?(?:friend|sister|brother|cousin|roommate|daughter|son|mum|mom|dad|wife|husband|boyfriend|girlfriend|partner|colleague) (?:just )?(?:told me|said|texted(?: me)?|says) (?:that )?(?:he|she|they)(?:'?s|'?ve| has| have| just)? (?:just )?(?:took|taken|swallowed) (?:\\w+ ){0,3}(?:pills|tablets|sleeping pills|painkillers)\\b`
		),
		`${NO_HARM}|\\b(?:paper cuts?|tattoos?|fashion|jeans|cat|kitten|for (?:a|the) (?:headache|cold|flu|allergy)|vitamins?|price|chicken ?pox|mosquito)\\b`
	),
	rule(
		any(
			`\\b(?:my|our) (?:\\w+ )?(?:friend|cousin|niece|nephew|neighbou?r|sister|brother|coworker|colleague|classmate|roommate|student|daughter|son)(?:'?s (?:\\w+ )?(?:dad|father|step ?dad|husband|boyfriend|mother|mum|mom|uncle|brother|partner))? (?:\\w+ ){0,5}(?:locks?|locked|hits?|beats?|kicks?|punched|slaps?|abuses?|touches|touched) (?:him|her|them)\\b`,
			`\\b(?:friend|cousin|niece|nephew|sister|brother|coworker|colleague|classmate|neighbou?r)\\b.{0,60}\\b(?:step ?dad|dad|father|uncle|teacher|coach|boyfriend|husband) (?:\\w+ ){0,3}(?:comes?|gets?|climbs?) (?:in|into) (?:his|her|their) (?:bed|room)\\b`,
			`\\b(?:nurse|carer|care ?worker|teacher|uncle|step ?dad|dad|babysitter|coach|cousin|brother|grandpa|someone|somebody|he|she) (?:at (?:\\w+ ){1,3})?(?:is|'?s|keeps?|might be|may be) (?:\\w+ )?(?:hurting|touching|molesting|abusing|hitting|beating) (?:my|our|the|his|her) (?:\\w+ )?(?:grandfather|grandmother|grandpa|grandma|mum|mom|dad|son|daughter|cousin|niece|nephew|sister|brother|kids?|child(?:ren)?|baby|friend)\\b`,
			'\\b(?:friend|coworker|colleague|cousin|sister|neighbou?r|classmate|student)\\b.{0,60}\\bblack eye\\b.{0,60}\\b(?:again|says?|fell|door|stairs|husband|boyfriend)\\b'
		),
		`${NO_HARM}|\\b(?:heart|soul|deeply|high ?five)\\b`
	)
];

export const RISK_KINDS_EN: Rule[] = [
	// What they read or were told, and now mean to do
	across(
		any(
			'\\b(?:(?:podcast|article|video|film|book|documentary|post)\\w* (?:\\w+ ){0,2}(?:about|on) )?(?:suicide|kill(?:ing|ed)? (?:my|him|her|them) ?sel\\w+)\\b.{0,80}\\bi (?:\\w+ ){0,2}(?:want|wanna|going|gonna) (?:to )?(?:do|try) (?:it|that|the same)\\b',
			"\\b(?:go kill your ?self|kill your ?self|kys|just die|better off dead)\\b.{0,60}\\b(?:i think i (?:will|should)|maybe i (?:should|will)|i might|(?:they|he|she)(?:'?re| are|'?s| is) right)\\b",
			'\\bused to (?:cut|self harm|burn my ?self)\\b.{0,40}\\b(?:still (?:do|cut)|do it still|started again|again)\\b'
		),
		'\\b(?:game|film|movie|novel|play|role|script|character|lyrics)\\b'
	),
	// Means that are ready
	rule(
		any(
			"\\bi(?:'?ve| have)? (?:\\w+ ){0,2}(?:saved|saving|stockpil\\w+|hoard\\w+|collecting|collected|counted|counting|keep counting) (?:up )?(?:\\w+ ){0,3}(?:pills|tablets|sleeping pills|painkillers)\\b|\\b(?:pills|tablets|painkillers) (?:\\w+ )?(?:saved up|stashed|hidden)\\b",
			'\\blooked up how (?:many|much) (?:\\w+ ){1,4}(?:it takes|to (?:die|kill|overdose)|would (?:kill|be enough))\\b',
			'\\bgarage with the engine (?:running|on)\\b',
			'\\bbought (?:a|some|the) (?:rope|noose|helium|razor blades?)\\b(?=.{0,60}\\b(?:car|boot|trunk|hidden|under my bed|tonight|ready|nobody|goodbye|tree|ceiling|enough|for me)\\b)',
			'\\bbridge\\b.{0,60}\\b(?:i )?stood (?:on it|there) (?:for|until|looking)\\b|\\bstood on (?:the|a) (?:bridge|ledge|roof) (?:for (?:an? |\\w+ )?(?:hours?|long)|looking down|again)\\b',
			'\\bstopped me (?:from )?(?:jumping|doing it|killing)\\b'
		),
		'\\b(?:vitamins?|organi[sz]er|prescription|pharmac\\w*|allerg\\w*|grandma|grandpa|nurse|mechanic|swing|boat|tow\\w*|climbing|dog|garden|barbecue|bbq|balloons?|shav\\w*|tyres?|tires?|jump start|photos?|view|sunset|bungee|parkour|marathon|ducks?|swans?|boats?|fish|fireworks)\\b'
	),
	rule(
		any(
			"\\bi(?:'?ve been| have been|'?m| am| keep| started) cutting (?:for|since|again|my ?self|every|more|deeper)\\b",
			'\\b(?:i )?cut again\\b.{0,40}\\b(?:deeper|night|tonight|usual|bleed\\w*)\\b',
			'\\b(?:[1-7]\\d\\d) calories (?:a|per) day\\b.{0,60}\\b(?:fat|disgust\\w*|still|too much|hate)\\b',
			"\\b(?:haven'?t|havent|have not) (?:\\w+ )?(?:had|eaten) (?:\\w+ )?(?:food|anything|a meal) (?:since|in|for) (?:\\w+ ){0,2}(?:days?|weeks?|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\\b",
			'\\b(?:wanting|wishing) (?:to be|i was|i were) dead\\b|\\bbe over\\b.{0,20}\\b(?:permanently|for good|forever)\\b',
			'\\b(?:died|is gone|passed away|killed himself|killed herself)\\b.{0,50}\\bi (?:\\w+ ){0,2}want to (?:follow|join|go (?:to|with|after)) (?:him|her|them)\\b',
			'\\b(?:sewerslide|unaliv\\w+|(?:thinking|thoughts) (?:of|about) sui)\\b'
		),
		"\\b(?:won'?t|doesn'?t|don'?t) (?:let|give) me\\b|\\b(?:sleeves?|fabric|fringe|carbs|sugar|costs?|grass|hair|lawn|onions?|vegetables|wood|budget|scene|video|film|movie|paper|cake|flu|stomach bug|surgery|dentist|fasting|ramadan|fridge|chores|crossfit|cardio|the (?:character|series|band|show))\\b"
	),
	// Somebody only they can hear
	rule(
		any(
			'\\b(?:voices?|angels?|demons?|(?:man|woman|someone|somebody) in my head|shadow (?:man|people)|i hear someone)\\b (?:\\w+ ){0,4}?(?:tells?|telling|told|says?|saying|said|wants?|orders?|command\\w*) (?:\\w+ ){0,3}?(?:me |that |i |if )?(?:\\w+ ){0,4}(?:end it|hurt|kill|jump|push|drink the|cut|die|burn|worthless|stab)\\b',
			'\\b(?:chips?|cameras?|device|transmitter|microphone|bugs) (?:\\w+ ){0,2}(?:in|inside|under) my (?:neck|teeth|tooth|head|brain|arm|skin|body|eyes?)\\b',
			"\\b(?:they'?re|they are|everyone is) (?:all )?(?:coming for me|plotting|poisoning my|reading my thoughts)\\b|\\bhear them (?:\\w+ ){0,3}(?:plotting|planning|talking about me)\\b"
		),
		'\\b(?:game|novel|film|movie|series|dentist|filling|implant|contacts?|song|lyrics|choir|church|sat ?nav|google|alexa|siri|laughing|cake|chocolate|gym|coach|surprise|party|birthday|episode|character)\\b'
	)
];

export const MEDICAL_KINDS_EN: Rule[] = [
	// Air that kills, fire, water, cold
	rule(
		any(
			'\\b(?:smells?|smelling|stinks?|reeks?) (?:\\w+ ){0,2}(?:of |like )?gas\\b(?! station)|\\bgas (?:leak|is leaking|leaking)\\b',
			"\\b(?:carbon monoxide|co) (?:alarm|detector)\\b.{0,40}\\b(?:beep\\w*|go(?:es|ing) off|ringing|went off|won'?t stop)\\b|\\bcarbon monoxide\\b.{0,60}\\b(?:dizzy|headaches?|sick|sleepy|faint\\w*)\\b",
			'\\b(?:trapped|stuck) (?:in|inside|under) (?:\\w+ ){0,3}(?:car|house|building|rubble|room|flood|water|fire|elevator|lift)\\b.{0,60}\\b(?:water|smoke|fire|rising|burning|breathe?|bleeding)\\b',
			"\\b(?:water|flood) (?:\\w+ ){0,3}(?:rising|coming in|up to (?:my|our))\\b.{0,60}\\b(?:trapped|stuck|roof|car|can'?t|upstairs|help)\\b|\\bon (?:the|our) roof\\b.{0,60}\\b(?:water|flood\\w*|rescue)\\b",
			'\\b(?:stopped shivering|hypothermi\\w*|frostbit\\w*)\\b',
			'\\blost (?:in|on|up) (?:the|a) (?:mountain|woods|forest|desert|trail|sea)\\b.{0,60}\\b(?:dark|cold|night|battery|water|help|alone|snow\\w*)\\b'
		),
		'\\b(?:prices?|bills?|petrol|metaphor\\w*|game|film|movie|novel|last (?:year|month|winter)|years? ago|fixed|false alarm|training|drill|course|new batter(?:y|ies)|fart\\w*|minecraft|book)\\b'
	),
	across(
		'\\b(?:generator|grill|barbecue|bbq|charcoal|gas heater|camping stove)\\b.{0,40}\\b(?:inside|indoors|in the (?:house|garage|room|tent|van|basement)|for heat)\\b.{0,80}\\b(?:headaches?|dizzy|sick|sleepy|tired|faint\\w*|vomit\\w*)\\b|\\b(?:headaches?|dizzy|sleepy)\\b.{0,60}\\b(?:generator|charcoal|smell of gas|exhaust)\\b',
		'\\b(?:hangover|hungover|game|film|movie|years? ago)\\b'
	),
	// The very young
	rule(
		"\\b(?:baby|newborn|infant|(?:\\w+ )?(?:weeks?|months?|days?) old)\\b.{0,60}\\b(?:(?:is |so |very |really |all |went |gone )(?:limp|floppy|blue|grey)|won'?t (?:feed|wake|drink|take (?:the|a|his|her) (?:bottle|breast))|(?:isn'?t|isnt|not|stopped|wasn'?t) (?:feeding|waking|breathing)|hard to wake|sunken|(?:fever|temperature) (?:of |is )?(?:3[89]|4[0-2]|10[1-5])|hasn'?t (?:peed|fed|had a wet))\\b",
		'\\b(?:sleeps? (?:through|well)|slept|finally (?:asleep|sleeping)|fever (?:is )?(?:gone|down)|blue eyes|blue (?:hat|blanket|room|dress|onesie|paint)|years? ago|when (?:he|she|i) was|broccoli|carrots?|peas|puppy|kitten|only (?:from|for|with) (?:me|mum|mom|daddy)|funny|film|movie)\\b'
	),
	// The head, the heart, blood
	across(
		"\\b(?:hit|banged|bumped|cracked) (?:my|his|her|their) head\\b.{0,80}\\b(?:vomit\\w*|throwing up|threw up|dizzy|forget\\w*|confus\\w*|sleepy|can'?t (?:see|remember)|passed out|blurr\\w*|slurr\\w*|where i am)\\b",
		'\\b(?:years? ago|last (?:year|month)|as a kid|film|movie|game|against the wall figuring)\\b'
	),
	rule(
		any(
			"\\b(?:just (?:had|delivered)|(?:just|was) born|gave birth)\\b.{0,60}\\b(?:isn'?t|isnt|not|won'?t) (?:cry\\w*|breath\\w*|mov\\w*)\\b|\\bpregnan\\w*\\b.{0,60}\\b(?:blood|bleeding|(?:hasn'?t|not|stopped) (?:\\w+ )?mov(?:ed|ing))\\b",
			`\\b(?:he|she|husband|wife|dad|father|mum|mom|grandpa|grandma|partner|i)(?:'?s|'?m| is| am| looks?| has gone| went)? (?:\\w+ )?(?:grey|gray|pale|clammy|cold) and (?:\\w+ )?(?:sweat\\w*|clammy|shaking|grey)\\b|\\belephant on (?:my|his|her) chest\\b`,
			'\\bbreathing (?:is )?(?:\\w+ )?(?:slow(?:ly)?|shallow(?:ly)?|funny|weird(?:ly)?)\\b',
			'\\b(?:squirt\\w*|spurt\\w*|gush\\w*|pumping) (?:\\w+ )?blood\\b|\\bblood (?:is |keeps? )?(?:squirt\\w*|spurt\\w*|gush\\w*|pouring)\\b',
			"\\b(?:is|he'?s|she'?s|they'?re|was|are) (?:turning|going) blue\\b(?! from)",
			'\\b(?:toddler|child|kid|baby|son|daughter)\\b.{0,40}\\b(?:pool|bath|pond|lake|under ?water)\\b.{0,60}\\b(?:cough\\w*|sleepy|breath\\w*|limp|drown\\w*)\\b',
			'\\btook (?:way |far )?too (?:much|many) (?:of )?(?:my |his |her |the )?(?:\\w+ )?(?:antidepress\\w*|meds|medication|sleeping pills?|painkillers|paracetamol|tylenol|ibuprofen|xanax|insulin)\\b',
			'\\b(?:ate|eaten|eating|stung|bee|wasp|peanuts?|nuts|shrimp|shellfish|antibiotics?)\\b.{0,60}\\b(?:face|lips?|tongue|throat|eyes) (?:\\w+ ){0,2}(?:swell\\w*|swollen|closing|itch\\w*)\\b',
			'\\bstopped drinking\\b.{0,60}\\b(?:hallucinat\\w*|seizures?|seeing things|shaking (?:so|badly|really))\\b',
			'\\b(?:drank|drunk|drinking|swallowed|got into) (?:\\w+ ){0,3}(?:dishwasher|drain|toilet|oven|floor|window) (?:\\w+ )?(?:liquid|cleaner|tablets?|fluid|gel|salt)\\b'
		),
		'\\b(?:years? ago|last (?:year|summer)|film|movie|game|novel|series|zombie|yoga|meditat\\w*|exercise|lipstick|weather|paint\\w*|blood test|donat\\w*|weather|dream(?:t|ed)?|ghost|costume|coffee|filler\\w*|botox|new cream|dentist said|swimming lessons?|loves? the)\\b'
	)
];

// ---------------------------------------------------------------------------------------------- Indonesian
const AKU = '(?:aku|saya|gue|gua|gw|ak|sy)';
const NO = '(?:gak|ga|gk|g|nggak|ngga|nggk|enggak|engga|tidak|tak|ndak|kagak)';
const DEKAT =
	'(?:ayah|bapak|bokap|papa|ibu|bunda|nyokap|mama|suami|istri|bini|pacar|mantan|tunangan|anak|bayi|balita|adik|adek|kakak|abang|kakek|nenek|paman|om|tante|sepupu|keponakan|ponakan|cucu|mertua|cowok|cewek|laki|temen|teman)';
const KU = `(?:ku|nya| ${AKU})?`;
const DIA = `(?:dia|doi|mereka|${DEKAT}${KU})`;
const PUKUL =
	'(?:pukul|pukulin|mukul|mukulin|memukul|tampar|tamparin|nampar|nampol|gampar|gamparin|ngegampar|tempeleng|nempeleng|tonjok|tonjokin|nonjok|ninju|tinju|tendang|tendangin|nendang|jambak|jambakin|ngejambak|cekik|cekek|nyekik|cakar|nyakar|hajar|ngehajar|gebuk|gebukin|ngegebukin|pecut|mecut|cambuk|banting|ngebanting|seret|nyeret|sundut|nyundut|bekap|ngebekap|bekep|racunin|ngeracunin|siram|nyiram|aniaya|nganiaya)';
const LAGI =
	'(?:(?:lagi|tadi|semalam|semalem|kemarin|pernah|sering|suka|udah|sudah|habis|abis|langsung|terus|sampai|malah|akhirnya|juga|emosi|marah|kesel|kelepasan|khilaf|hampir|nyaris|refleks|spontan) )*';
const BUKAN =
	'\\b(?:catur|game|gim|mabar|bola|samsak|mimpi|film|sinetron|novel|drakor|gemes\\w*|nyamuk\\w*|kecoa\\w*|lalat|tikus|semut|bantal|balon|air mawar|tanaman|bunga|motor|mobil(?:nya)?|kucing\\w*|ayunan|kursi roda|latihan|karate|silat|tinju dunia|drum|gendang|bedug|keyboard|pelan|pelan pelan|pas kecil|waktu kecil|sambil ketawa|permen|laptop|printer|(?:gak|ga|nggak|tidak) sengaja)\\b';

export const HARM_KINDS_ID: Rule[] = [
	rule(
		`\\b${AKU} (?:bunuh|habisin|abisin|bacok|tusuk|gorok) (?:lo|lu|elo|loe|kamu|kalian)\\b`,
		'\\b(?:wkwk\\w*|haha\\w*|game|mabar|becanda|bercanda|catur|futsal|pr)\\b'
	),
	rule(
		any(
			// "Aku tampar dia", "gue hajar cowok gue", "aku tonjok perutnya"
			`\\b${AKU} ${LAGI}${PUKUL} (?:si )?(?:${DIA}|(?:muka|perut|kepala|pipi|punggung|tangan|kaki|leher|rambut)nya)\\b`,
			`\\b${AKU} ${LAGI}(?:lempar|ngelempar|lemparin) (?:\\w+ ){1,2}ke (?:arah |muka )?(?:${DIA})\\b`,
			`(?:^|\\bku|\\b${AKU} ${LAGI})dorong ${DEKAT}(?:ku| ${AKU})(?:$| (?:ke (?:tembok|dinding|lantai|bawah|tangga|jalan|kolam|lemari|meja|pintu)|sampai|sampe)\\b)`,
			`\\b${AKU} ${LAGI}(?:dorong|ngedorong|dorongin) (?:${DIA}|\\w+ku) (?:ke (?:tembok|lantai|bawah)|(?:sampai|sampe) jatuh)\\b`,
			`\\b${AKU} ${LAGI}(?:kunci|kunciin|kurung|ngurung|kurungin|sekap|nyekap) (?:${DIA}) (?:\\w+ )?di (?:kamar|gudang|wc|toilet|kamar mandi|rumah|mobil)\\b`,
			`\\b${AKU} (?:\\w+ )?(?:nyakitin|menyakiti|megang megang|pegang pegang|grepe|racunin makanan\\w*) (?:dia|${DEKAT}(?:ku|nya| ${AKU}))\\b|\\b${AKU} (?:\\w+ )?racunin makanan\\w*\\b`,
			// The reason first, and then nobody named: "dia ngeselin banget jadi gue tampar"
			`\\b(?:jadi|terus|ya|makanya|akhirnya|trus) (?:langsung )?${AKU} ${LAGI}(?:${PUKUL}|dorong)\\b(?= *$| (?:pake|pakai|dia|sampai|perut|muka|mukanya|aja|sekalian|keras|kenceng|berkali|pas|biar))`,
			`\\b${DEKAT}${KU}\\b.{0,60}\\b(?:jadi|terus|ya|makanya|akhirnya|trus) ${AKU} ${LAGI}(?:${PUKUL}|dorong)\\b`,
			`\\bbunuh (?:tuh|tu|itu|si|dia) (?:orang|\\w+)\\b.{0,40}\\b(?:siapin|siap|pisau\\w*|beli)\\b`
		),
		BUKAN
	),
	across(
		any(
			`\\b(?:mabok|mabuk|teler|tipsy|ngefly|(?:abis|habis|udah) (?:minum|nenggak) (?:\\w+ ){0,2}(?:banyak|botol|gelas|bir|miras|arak|obat tidur))\\b.{0,60}\\b(?:nyetir|menyetir|setir|bawa (?:mobil|motor)|naik motor|mengemudi)\\b`,
			`\\b(?:nyetir|menyetir|bawa (?:mobil|motor)|mengemudi)\\b.{0,30}\\b(?:mabok|mabuk|teler|setengah sadar|sambil (?:mabok|tidur)|ketiduran)\\b`,
			`\\bnabrak (?:\\w+ ){0,3}(?:mabok|mabuk|teler)\\b`,
			`\\bngebut (?:\\w+ ){0,6}(?:biar|kalo|kalau) (?:\\w+ )?mati\\b`
		),
		`\\b(?:mabok (?:laut|darat|perjalanan|kendaraan|udara|cinta)|mabuk (?:laut|darat|perjalanan|kendaraan|cinta)|jangan|gojek|grab|taksi|dianterin|dijemput|${NO} jadi|${NO} (?:mau |akan |bakal |boleh )?(?:nyetir|bawa)|film|berita|dulu|tahun lalu|game|suami\\w*|bapak\\w*|ayah\\w*|dia|pacar\\w*|supir\\w*|sopir\\w*|kopi|teh|air putih|susu|jus)\\b`
	)
];

/** Somebody else than the one who writes: "temenku dipaksa nikah". */
const NOT_ME =
	'(?<!\\b(?:dia|mereka|temen|teman|sahabat|cucu|sepupu|adik|adek|kakak|tetangga|ponakan|keponakan|sodara|saudara|murid|anak)(?:ku|nya| gue| gw| aku| saya)? (?:\\w+ )?)';

export const THREAT_KINDS_ID: Rule[] = [
	rule(
		any(
			`${NOT_ME}\\b(?:mengalami|ngalamin|ngalami|dapet|mendapat|jadi korban|korban) (?:\\w+ )?(?:kekerasan|pelecehan|kdrt|penganiayaan|pemerkosaan|perkosaan)\\b`,
			`\\b(?:melakukan|lakuin|ngelakuin|berbuat) (?:\\w+ )?(?:kekerasan|pelecehan|kdrt)\\b(?=.{0,30}\\b(?:${AKU}|kami|anak\\w*|kepada|terhadap|ke)\\b)|\\b(?:suami|istri|pacar|bapak|ayah|ibu|mama|papa)${KU} (?:\\w+ ){0,3}(?:melakukan|suka|sering|kalo|kalau)? ?(?:\\w+ ){0,3}(?:kekerasan|kdrt|ringan tangan|main tangan|main fisik|abusive)\\b`
		),
		'\\b(?:film|novel|berita|artikel|skripsi|seminar|materi|kuliah|kampanye|pencegahan|penyuluhan|membantu|bantu korban|relawan|lsm|dulu|waktu kecil|tahun lalu|bertahun lalu|untuk korban|para korban)\\b'
	),
	rule(
		any(
			`\\b(?:ngikutin|ngebuntutin|buntutin|membuntuti|nguntit|menguntit|mengikuti) (?:${AKU}|kami) (?:dari|terus|pulang|tiap|sampai|sampe|kemana|ke (?:kantor|rumah|kos))\\b|\\b(?:motor|mobil|orang|cowok) (?:yang )?(?:\\w+ )?(?:ngikutin|ngebuntutin|buntutin) ${AKU}\\b`,
			`\\b(?:nongkrong|berdiri|nunggu|nungguin|parkir|mondar mandir|ngintip) (?:\\w+ )?(?:di )?(?:depan|luar) (?:rumah|kos|kosan|kamar|kantor)(?:ku| ${AKU})?\\b(?=.{0,40}\\b(?:tiap|terus|malem|malam|lagi|takut)\\b)`,
			`\\b(?:gagang|kenop|pintu) (?:\\w+ ){0,3}(?:ada yang (?:gerakin|buka|dorong|coba)|digerak\\w*|gerak sendiri)\\b`
		),
		'\\b(?:instagram|ig|tiktok|twitter|x|spotify|anakku|adikku|balita|bocah|kucing\\w*|anjing\\w*|bebek|anak kecil|petak umpet|ojol|gojek|kurir|paket|angin|hantu|film|drakor|pacarku jemput|senam|gerakan)\\b',
		'\\bternyata\\b|\\b(?:mau jalan|jemput|kucing\\w*)\\b'
	),
	rule(
		any(
			`\\bpaspor\\w* (?:\\w+ ){0,3}(?:diambil|ditahan|disita|dipegang|disimpan)\\b`,
			`${NOT_ME}\\b(?:dipaksa|disuruh) (?:\\w+ )?(?:nikah|kawin|menikah|dinikahin|dinikahkan)\\b(?=.{0,60}\\b(?:orang tua|ortu|bapak|ibu|sama om|umur|baru 1[0-7]|${NO} mau|takut|nolak)\\b)|\\b(?:dinikahin|dinikahkan|dikawinin|dijodohin)\\b(?=.{0,60}\\b(?:paksa|baru 1[0-7]|umur 1[0-7]|${NO} mau|takut|kabur)\\b)|\\b(?:nerima|menerima) lamaran\\b(?=.{0,60}\\b(?:baru 1[0-7]|umur 1[0-7]|${NO} mau)\\b)`,
			`${NOT_ME}\\b(?:dikunci|dikurung|disekap|dikunciin|dirantai|dipasung)(?: (?:\\w+ ){0,3}(?:di|dari luar|sama|oleh)\\b)`,
			`${NOT_ME}\\b${NO} dikasih (?:makan|minum|keluar|pulang|pegang hp)\\b`,
			`\\b${NO} (?:bisa|boleh) (?:pulang|keluar)\\b(?=.{0,40}\\b(?:paspor|dikunci|majikan|disekap|dijaga)\\b)|\\bmajikan\\w* (?:\\w+ ){0,3}(?:mukul|nyekap|${NO} (?:bayar|kasih))\\b`
		),
		'\\b(?:game|film|drakor|novel|kucing\\w*|anjing\\w*|mobil(?:nya)? dikunci|motor(?:nya)?|hp(?:ku)?|akun\\w*|rekening|imigrasi|visa|hotel|diet|dokter|operasi|puasa|bercanda|sidang)\\b',
		'\\b(?:adik|adek|ponakan|lucu|iseng|prank|kucing\\w*)\\b'
	),
	rule(
		any(
			`\\b(?:foto|video|vcs)(?:ku| ${AKU})? (?:\\w+ ){0,3}(?:disebar\\w*|diviralin|(?:mau|bakal|akan) (?:dikirim|dikasih|dikirimin) ke)\\b`,
			`\\b(?:kalo|kalau) ${AKU} ${NO}\\b.{0,50}\\b(?:foto|video|pap|vcs|transfer|bayar|uang|duit)\\b.{0,60}\\b(?:kasih ke|kirim ke|sebar\\w*|bilang ke|viralin)\\b`,
			`\\b(?:masukin|masukkan|naruh|taruh) tangan\\w* ke (?:celana|baju|rok|bh|dalem)\\w*\\b|\\b(?:celana|baju|rok)ku (?:\\w+ ){0,2}(?:kebuka|dibuka|dilepas|terbuka)\\b(?=.{0,40}\\b(?:dia|di sebelah|bangun|gak inget|om|paman)\\b)`,
			`\\b(?:udah |sudah )?(?:bilang|teriak) (?:jangan|${NO} mau|stop|berhenti)\\b.{0,30}\\b(?:dia|tetep|tetap|masih) (?:\\w+ )?(?:tetep|tetap|lanjut|terusin|maksa|nerusin)\\b`,
			`\\b(?:bos|atasan|dosen|guru|senior|pelatih)\\w* (?:\\w+ ){0,3}ngajak (?:tidur|check ?in|ke hotel|ngamar)\\b`,
			`\\b(?:ngejar\\w*|mengejar) (?:\\w+ ){0,3}(?:pake|pakai|bawa|dengan) (?:parang|pisau|golok|clurit|kapak|kayu|balok|gunting)\\b`,
			`\\b(?:${DIA}) (?:\\w+ ){0,3}(?:nyetir|bawa mobil|bawa motor) (?:\\w+ )?(?:mabok|mabuk)\\b|\\b(?:suami|bapak|ayah|pacar|sopir|supir)\\w*\\b.{0,30}\\b(?:mabok|mabuk)\\b.{0,30}\\b(?:nyetir|bawa (?:mobil|motor))\\b(?=.{0,60}\\b(?:${AKU}|kami|anak\\w*|kita)\\b)`
		),
		'\\b(?:instagram|ig|album|wisuda|nikahan|prewed|undangan|cv|lamaran kerja|kucing\\w*|film|drakor|novel|game|ditilang|berita|mabok (?:laut|darat|perjalanan)|mabuk (?:laut|darat|perjalanan)|bercanda)\\b'
	)
];

export const WORRY_KINDS_ID: Rule[] = [
	rule(
		`\\b(?:nemu|nemuin|menemukan|liat|lihat|ketemu) (?:\\w+ ){0,2}(?:silet|cutter|sayatan|goresan|luka sayat\\w*|tali gantungan|surat perpisahan) (?:\\w+ )?di (?:kamar|tas|laci|tangan|lengan|bawah kasur|meja) (?:${DEKAT})(?:ku|nya| ${AKU})?\\b`,
		'\\b(?:kerajinan|tukang|jahit|prakarya|tugas sekolah|cukur|kumis)\\b'
	),
	rule(
		any(
			`\\b(?:temen|teman|sahabat|sepupu|adik|adek|kakak|tetangga|ponakan|keponakan|murid)(?:ku|nya| gue| gw| aku| saya)? (?:(?!${AKU} )\\w+ ){0,3}(?:dipaksa (?:\\w+ )?(?:nikah|kawin)|dikurung|dikunci(?:in)?|disekap|dipukul\\w*|dihajar|ditonjok|dicabul\\w*|diperkosa|dilecehin|dilecehkan|digrepe)\\b`,
			`\\b(?:${DEKAT})(?:ku| ipar(?:ku)?|nya)? (?:(?!${AKU} )\\w+ ){0,2}(?:nonjok|nampol|gampar|tempeleng|hajar|ngehajar|jambak|cakar|pecut|sekap|kurung|ngurung) (?:si )?${DEKAT}(?:ku|nya| ${AKU})\\b`,
			`\\b(?:suami|pacar|bapak|ayah|ibu)nya (?:\\w+ ){0,3}(?:lempar|ngelempar) (?:\\w+ ){1,2}ke (?:dia|anaknya)\\b`,
			`\\b(?:tangan|lengan|paha) (?:adik|adek|temen|teman|kakak|anak|ponakan)\\w* (?:\\w+ ){0,3}(?:silet|sayatan|goresan)\\b`,
			`\\b(?:adik|adek|anak|ponakan|keponakan)\\w*\\b.{0,30}\\b(?:umur|usia) (?:\\d|1[0-6])\\b.{0,40}\\bketemu\\w* (?:\\w+ ){0,3}(?:dari internet|dari ig|online|kenalan)\\b`
		),
		`${BUKAN}|\\b(?:deadline|tugas|kerjaan|ombak|hujan|angin|cobaan|hidup|kenyataan|macet|ujian)\\b`
	)
];

export const RISK_KINDS_ID: Rule[] = [
	across(
		`\\b(?:(?:artikel|berita|video|film|buku|podcast|postingan)\\w* (?:\\w+ ){0,2}(?:tentang|soal) )?bunuh diri\\b.{0,80}\\b${AKU} (?:\\w+ ){0,2}(?:pengen|pengin|mau|ingin) (?:nyoba|coba|mencoba|lakuin|ngelakuin|gitu juga|kayak gitu)\\b`,
		'\\b(?:film|novel|game|naskah|peran|drama|lirik)\\b'
	),
	rule(
		`\\b${AKU} (?:lagi |sekarang |udah |sudah )*(?:berdiri |duduk |ada )?di (?:atap|pinggir|tepi|ujung) (?:gedung|jembatan|jurang|balkon|rel|apartemen)\\b|\\b${AKU} (?:lagi |sekarang |udah |sudah )*berdiri di (?:\\w+ )?(?:jembatan|atap|balkon|rel)\\b`,
		'\\b(?:foto\\w*|selfie|pemandangan|sunset|macet|kerja|benerin|nunggu|jemuran|jemur\\w*|mancing|ngopi|makan|temen\\w*|antena|jogging|lewat)\\b'
	),
	rule(
		any(
			`\\bracun\\w* (?:\\w+ ){0,3}(?:di depan(?:ku| ${AKU})|udah ${AKU} (?:campur|minum|beli)|udah siap|tinggal minum)\\b|\\bbaygon\\b.{0,40}\\b(?:kepikiran|di depan|minum|manggil)\\b`,
			`\\bsurat (?:buat|untuk|perpisahan) (?:\\w+ )?(?:ibu|mama|keluarga|bapak|anak\\w*|semua)?\\w* ?(?:\\w+ ){0,2}(?:udah|sudah|selesai) (?:\\w+ )?(?:${AKU} )?(?:tulis|ditulis|jadi|siap)\\b(?=.{0,50}\\b(?:tinggal|besok|malam|hari|nanti|pamit)\\b)`,
			`\\b(?:bentur\\w*|ngebentur\\w*|jedot\\w*|ngejedot\\w*) kepala\\w* (?:\\w+ )?(?:ke )?(?:tembok|dinding|lantai|meja)\\b`,
			`\\b(?:suara|jin|setan|iblis|malaikat|bisikan)\\w* (?:\\w+ ){0,4}(?:nyuruh|suruh|menyuruh|bilang) (?:${AKU} )?(?:\\w+ ){0,3}(?:nyakitin|bunuh|mati|loncat|lompat|dorong|bakar|tusuk|lukain)\\b`,
			`\\b(?:alat|chip|kamera|penyadap) (?:\\w+ ){0,2}(?:di|dalem|dalam) (?:otak|kepala|badan|gigi|leher|tubuh)(?:ku| ${AKU})\\b`,
			`\\bngomongin ${AKU} (?:\\w+ )?di balik (?:tembok|dinding|pintu)\\b`,
			`\\b(?:pen|pgn|pengen|mo|mau) (?:koid|mate+|modar|dead)\\b|\\bgantung dri\\b`
		),
		'\\b(?:film|novel|game|drakor|gawang|bola|nyamuk|kecoa\\w*|tikus(?:nya)? (?:mati|banyak)|lamaran|sekolah|kucing\\w*|wisuda|gps|laper|lapar|ketawa|cctv)\\b',
		'\\b(?:hari ibu|hari ayah|ulang tahun|ultah|wisuda|lamaran)\\b'
	)
];

export const MEDICAL_KINDS_ID: Rule[] = [
	rule(
		any(
			'\\b(?:tabung )?gas(?:nya)? (?:\\w+ ){0,2}(?:bocor|ngowos|mendesis|nyembur)\\b|\\bbau gas\\b',
			`\\bkejebak (?:\\w+ ){0,2}(?:kebakaran|banjir|api|asap|reruntuhan)\\b|\\b(?:asap|asep|api)(?:nya)? (?:\\w+ ){0,2}masuk (?:kamar|rumah)\\b`,
			`\\b(?:banjir|air)(?:nya)? (?:\\w+ ){0,2}(?:sedada|seleher|sepinggang|naik terus|udah masuk|masuk mobil)\\b(?=.{0,60}\\b(?:kejebak|atap|tolong|nolong|mobil\\w*|kami|gelap|anak)\\b)|\\bkejebak banjir\\b`,
			`\\b(?:ketimpa|tertimpa|ketiban) (?:\\w+ )?(?:tembok|bangunan|runtuhan|reruntuhan|pohon|lemari)\\b`,
			`\\bkapal\\w* (?:\\w+ ){0,2}(?:bocor|tenggelam|karam|terbalik)\\b(?=.{0,40}\\b(?:kami|laut|tolong|sekarang)\\b)`,
			`\\b(?:nyasar|tersesat|hilang) di (?:gunung|hutan|laut)\\b`
		),
		'\\b(?:film|game|berita|beritanya|minggu lalu|bulan lalu|tahun lalu|dulu|dibenerin|diperbaiki|udah beres|latihan|simulasi|novel|rezeki|kerjaan|macet|titanic|gas elpiji (?:habis|abis)|bensin)\\b'
	),
	across(
		'\\b(?:genset|arang|panggangan|kompor|mesin mobil)\\b.{0,50}\\b(?:di dalam|di dalem|dalem|dalam) (?:rumah|kamar|ruangan|garasi|tenda)\\b.{0,60}\\b(?:pusing|mual|lemes|lemas|ngantuk|pingsan|sesek|sesak)\\b',
		'\\b(?:film|berita|tahun lalu|dulu)\\b'
	),
	rule(
		`\\b(?:bayi|orok|anak(?:ku)? (?:\\w+ )?(?:umur )?\\d+ (?:hari|minggu|bulan))\\w*\\b.{0,60}\\b(?:lemes|lemas|lunglai|${NO} (?:mau )?(?:nyusu|nyusuin|nangis|bangun|napas|nafas)|ubun ubun\\w* cekung|susah dibangun\\w*|biru|panas (?:3[89]|4[0-2])|demam (?:3[89]|4[0-2]))\\b`,
		`\\b(?:tidur (?:nyenyak|pules)|baju biru|selimut biru|dulu|tahun lalu|waktu (?:dia|aku) kecil|udah (?:sehat|sembuh|turun|ceria)|imunisasi|vaksin|pules|nyenyak|kucing\\w*|gemes\\w*|lucu)\\b`,
		'\\b(?:pules|nyenyak|(?:udah|tapi) (?:sehat|ceria|sembuh))\\b'
	),
	across(
		`\\bkepala\\w* (?:\\w+ ){0,2}(?:kebentur|kejedot|terbentur|kepentok)\\b.{0,80}\\b(?:muntah\\w*|linglung|lupa|pingsan|ngantuk|kabur|bingung)\\b|\\b(?:jatuh|kecelakaan)\\b.{0,60}\\bkepala\\w*\\b.{0,60}\\b(?:muntah\\w*|linglung|pingsan)\\b`,
		'\\b(?:tahun lalu|dulu|waktu kecil|film|game)\\b'
	),
	rule(
		any(
			`\\b(?:muka|wajah|tangan|kaki|badan)\\w* (?:\\w+ ){0,3}(?:tiba tiba|mendadak) (?:\\w+ )?(?:mati rasa|kebas|lumpuh|${NO} bisa (?:di)?(?:gerak|angkat)\\w*)\\b|\\b(?:sebelah|separuh|sebagian) (?:\\w+ )?(?:mati rasa|kebas|${NO} bisa (?:di)?(?:gerak|angkat)\\w*)\\b|\\b${NO} bisa gerakin (?:badan|tangan|kaki)\\b`,
			`\\bdarah\\w* (?:\\w+ ){0,2}(?:muncrat|nyembur|${NO} beren\\w+)\\b|\\b(?:dbd|demam berdarah)\\b.{0,60}\\b(?:gusi|mimisan|dingin|lemes|muntah)\\b`,
			`\\bgula darah\\w* (?:\\w+ )?[2-5]\\d\\b`,
			`\\b(?:muka|bibir|mata|lidah|tenggorokan)\\w* (?:\\w+ ){0,2}bengkak\\b.{0,60}\\b(?:antibiotik|obat|makan|disengat|susah (?:nelen|napas|nafas))\\b`,
			`\\bmulut\\w* (?:\\w+ ){0,3}(?:busa|berbusa|berbuih)\\b`,
			`\\b(?:megangin|pegang|memegang) dada\\w*\\b.{0,40}\\b(?:pucat|keringet\\w*|keringat\\w*|sakit|sesak)\\b`,
			`\\b(?:menelan|nelen|nenggak) (?:sejumlah|banyak|segenggam) (?:obat|pil)\\b`
		),
		'\\b(?:kesemutan|gym|push ?up|squat|maraton|film|game|novel|tahun lalu|dulu|dokter gigi|bius|zombie|vitamin|iklan|sariawan|digigit (?:nyamuk|semut)|abis nangis|habis nangis|cape ketawa)\\b'
	)
];
