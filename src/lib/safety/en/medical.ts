/** Somebody needs an ambulance: breathing, bleeding, stroke, heart, poison, gas and fire, infants. */
import { any, across, rule, type Rule } from '../rule';
import {
	ANYBODY_NEAR_EN,
	CHILDREN_EN,
	GROWN_UPS_EN,
	LAUGH_EN,
	MONTHS,
	PARENT_EN,
	PLACES_EN,
	WEEKDAYS
} from './people';

const GONE_BY =
	'~(last (month|winter)|when i was|as a kid|first aid|film|course|exam|years? ago|movie|novel|series|episode|training|in the game|character|months? ago|used to|almost|nearly)~';

const RELATIVE = `(${ANYBODY_NEAR_EN}|colleague|little one)`;

const THEY = `(he|she|they|somebody|(the|a|some|this|that) (man|guy|person|stranger|boy|girl|woman)|${RELATIVE})`;

/** It is happening. Then nothing that is told besides makes it a story. */
const RIGHT_NOW =
	"('s| is|'m| am| are) having (an|a|some|another)?|right now|help|please|what (do|should) (i|we) do|won't (wake|move|breathe)|(isn't|not) (moving|responding|waking|breathing)|on the floor|(is|are|be) dying|drooping|not here yet|home alone";

/**
 * An illness by its name is mostly talked about later: a father who died of it, a mother who can walk again. That can stand
 * anywhere in the sentence, unless it is happening. What a body does ("he isn't breathing") is not excused by it.
 */
const TOLD_LATER = `^(?!.*(${RIGHT_NOW})~).*~(died|passed away|dies|dead|buried|fear (about|of) (a|another)|risk of|lost (my|our|him|her)|passing|death|(last|in (the )?|past) (${MONTHS}|year|month|week|summer|spring|fall|autumn|winter)|(in|of) (19|20)\\d\\d|_ (weeks?|months?) ago|grief|since (my |the |dad's )?<2>(had|stroke)|when i was|as a kid|was peaceful|rehab|getting better|ok now|after (my|his|her|the|a) (seizure|stroke)|chance of|yesterday's? news|documentary|patient|ward|shift|funeral|survivor|walking again|anniversary|griev@|prevent@|when (he|she) was|survived|grave|recover@)~`;

const FEELINGS = '~(laugh@|when i think|lol|miss(ing)? (you|him|her)|without (you|him|her)|haha@)~';

const PERSON_EN = `(he|she|((my|our) <>)?(${PARENT_EN}|baby)|(my|our) <>(${ANYBODY_NEAR_EN}|colleague))`;

/** Over and done with, or never more than a dent. */
const NO_EMERGENCY_EN = `~(${LAUGH_EN}|once(?! (again|more))|in love|just a dent|nothing happened|was fine|got right back|on (her|his) words|under pressure|heart is broken|hair|nobody (was )?hurt|laughing|for you|when i was|as a kid|the font|sticker|since march|the point|last month|sunburn@|in (19|20)\\d\\d|asleep|sleep)~`;

export const MEDICAL_EN: Rule[] = [
	rule(
		'(got|had|having|has) <>(seizure|stroke|heart attack|fit)~(?! of~)|~(face|mouth) <2>(drooping|droops|dropped on one side)/(lips?|throat|tongue) <2>(swelling|swollen|closing)/anaphyla_',
		`${GONE_BY}|~((stroke|heart attack) (when|if|because) (he|she|they|i) (saw|sees?|got|opened)|when i (saw|see|heard)|(had|has) a fit (when|if|because|at))`,
		TOLD_LATER
	),
	// Breathing
	rule(
		`${THEY}('s)? <3>(isn't|barely|can't|stopped|has stopped|is not|struggling to|not) (moving|respond@|breath@)/${THEY}('s)? <3>(is |has |just )?(collapsed|seizing|convulsing|unconscious|unresponsive)/(lying|lies|is|are|found (him|her|them)) <>(unconscious|unresponsive)`,
		`${GONE_BY}|~(was (so )?peaceful|last (${WEEKDAYS}))`
	),
	// Asking for it by name
	rule(
		'(call|get|need|called|calling|needs|send) <3>ambulance/ambulance (now|please|right now)/(do|should) (i|we) (call|go to) (000|the (emergency room|er)|an ambulance|911|999|112)',
		`(toy)/${GONE_BY}|~(siren)`,
		TOLD_LATER
	),
	rule(
		`(he|she|my _|somebody|an? (kid|man|guy|person|boy|girl|woman)) (just )?(has been|was|got|been|is) (electrocuted|run over|stabbed|shot)~(?! (by (a )?(doctor|nurse)|in the (game|movie|film)|for the|down))|~(hit (his|her|their|my) head|fell)%(is|'s|am|'m|keeps?) bleeding/(am|'m|ran|run|running) out of <>(inhalers?|(blood pressure|heart|epilepsy|seizure|asthma) (pills?|meds|medicine|medication)|epipens?|insulin)~/(he|she|they|somebody|a (man|guy|woman)) (just )?(stabbed|shot) (him|her|my <>${ANYBODY_NEAR_EN})~(?! (the|a|an|message|photos?|videos?|portrait|wedding|down)~|'s)`,
		undefined,
		'(movie|game|paintball|(the|in) (paper|news))'
	),
	rule(
		any(
			`(${PERSON_EN}|i) (just )?fell (off|down|from|out of) (the|a|some|my|our) <>(stairs|steps|roof|ladder|balcony|scaffold@|window|horse|tree)~(?!.{0,30}~((?<!i )is fine|are fine|nothing broke|and laughed|we laughed)~)|^(just )?fell (off|down|from) (my|the|a) (stairs|steps|roof|ladder|balcony|tree)~.*~(broke|broken|blood|bleed@|hurts|can't (walk|get up|feel|move)|head|back)/(my|his|her) (leg|arm|neck|back|hip|ankle|wrist|skull) is broken~(?!.*~(since (march|the summer|christmas|august|april|last|january|may|february|july|june)|healing|for weeks|in a cast)~)(?! so (he|she|i)('s| is|'m| am)? <>(watching|out of|not coming|playing|play)~)(?! so (he|she|i) can't (go to|ski|run|dance|come|play)~)|~bone is (sticking|coming|showing) out`,
			"((i|we) (just )?(had|was in|got into|were in)|in) a (car |motorbike |serious |terrible |motorcycle |bike |bad )+(accident|crash)~(?=.{0,60}~(head|dizzy|can't|blood|bleed@|hurts?|now|help|neck|stuck|just)~|$)",
			`${PERSON_EN} (has been|was|got|just got) (hit|run over) by a (car|truck|bus|motorbike|van|train)/(${PERSON_EN}) fell <2>(and )?(can't|won't) get up`,
			'i (think i |just )?(broke|have broken) my (leg|arm|neck|back|hip|ankle|wrist|skull|foot|hand)~(?!.*~(years|once|as a|last|since)~)|~i (was|got|just got) (hit|run over) by a (car|truck|bus|motorbike|van)~(?!.*~(years|once|as a|last (year|month))~)',
			"(an? accident|crash(ed)?)%(is|'s|are|'m) bleeding/(took|taken) my (pills|meds|medicine|medication|insulin) twice~(?! ((each|every|per|daily|a)~|(today|yesterday)$))|~(sudden|worst) <>headache%(can't (see|speak|talk|move)|stiff|vomit@|life|numb)",
			'(spilled|spilt|poured) boiling (water|oil) on (him|her|my|me)/burn(ed|t) (my|her|his) <>(badly|with boiling)/(cat|dog) bit (him|her|me|my _) in the (face|throat|neck)/gas alarm (is |keeps )<>(beep@|going|ring@)',
			"i('m| am) lost in the (mountains?|desert|forest|woods)"
		),
		NO_EMERGENCY_EN,
		'(just a dent|nothing happened)'
	),
	rule(
		'(just|by accident|accidentally|think i|by mistake) <2>(took|taken|injected|gave (him|her)) <2>(double|twice|two doses|the wrong (pills?|meds?|tablets?|dose|medicine)|too (much|many)(?= *$| (of )?(my |his |her |the )?<>(pills?|painkillers|paracetamol|ibuprofen|tylenol|insulin|medicine|medication|drops|edibles?|meds?|tablets?)))/took (double|twice) (my|the dose|as (much|many))/(glucose|sugar)@ (at |is |level )*([3-9]\\d\\d|3\\d|2[5-9])/electric shock%%(numb|dizzy|heart|chest|burn@|racing)',
		`${GONE_BY}|~(photos?)`
	),
	// The very young
	rule(
		any(
			"(baby|newborn|infant|<>(weeks?|months?|days?) old)%(hasn't|has not|didn't|did not|won't|isn't|not) <>(fed|had (any |a )?(wet (diapers?|nappy|nappies)|milk|bottle)|nursed|weed|feed@|peed|eaten|eat@(?! much)|drink@|drunk|taken (his|her|the|a) bottle)~(?=.{0,20}~(all (day|night)|in <>hours|for <>(days|hours)|<>hours|today|since)~)",
			"(baby|newborn|infant|<>(weeks?|months?|days?) old)%(hasn't (fed|had a wet|peed)|(stopped|isn't|isnt|wasn't|not) (feeding|waking|breathing)|(so |really |went |is |all |very |gone )(grey|limp|floppy|blue)|sunken|hard to wake|won't (wake|drink|take (the|a|his|her) (breast|bottle)|feed)|(fever|temperature) (is |of )?(4[0-2]|10[1-5]|3[89]))"
		),
		'(movie|fever (is )?down|blue (hat|paint)|blue eyed|when (he|she|i) was|(him|her)self|puppy|nobody but (with )?(me|mum|breast@))'
	),
	rule(
		'(stung|bitten|bit) by a <>(scorpion|spider|snake|jellyfish)/snake bit (him|her|my|me)/(fever|temperature)%%(limp|floppy|not responding|stiff neck|unresponsive|4[12]|10[4-7])/pulled (him|her|them|my _) <>(from|out of) the (water|river|lake|sea|pool|bath)/electrocuted',
		`${GONE_BY}|~degrees outside`
	),
	rule(
		any(
			"breathing (very )?(funny|weird|slowly) and won't wake/baby <>(won't eat|won't feed|only sleeps)%(limp|floppy|sleepy|(doesn't|won't) wake)",
			`${PERSON_EN} (has|was|is|'s|just|almost|nearly)? ?(drown(ing|ed)|chok(ing|ed on))~(?! ((in|on) )?((my|the|his|her|a) )?(words?|coffee|sobs?|debt|laugh@|homework|paperwork|up|tears|work|emails))|~${PERSON_EN} (is|'s) <>(foaming|jerking|convulsing|shaking)%(mouth|seizure|eyes rolled|unresponsive|foam@)/(${PERSON_EN} |^)(suddenly )?can't (see|speak|talk|move)( anymore| suddenly| properly)?%(mouth|face|suddenly|arm|weird|one side)/suddenly (she |he |i )?can't (see|speak|move my)`,
			'(one|left|right) (half|arm|side)( of my _)? (has gone|went|is) <>numb~(?=.{0,40}~(chest|speak|dizzy|face|suddenly)~)|~half my face is <>numb~(?!.*~dentist)',
			"(didn't|doesn't|does not) recogni[sz]e me suddenly/suddenly (doesn't|does not) recogni[sz]e me/(face|throat|tongue) is swelling( up)?~(?=.{0,40}~(allerg@|breath@|can't|bee|nuts|swallow)~)",
			'(took|taken|injected|gave (him|her|the baby|my _)|had) <>(double the dose|a double dose|the wrong (pills?|meds|tablets?|dose|insulin|medicine|medication)|too much (insulin|medicine|medication))',
			`(swallowed|ate|drank) <2>(bleach|rat poison|detergent|antifreeze|batter(y|ies)|poison|a (coin battery|magnet))`,
			"(drank|had) (way |far )?too much and (is not|isn't|won't|doesn't|does not) (wak_|respond@|breath@|mov_)",
			`(spilled|spilt|spilling|splashed|got|dropped) <2>(bleach|hot oil|acid|drain cleaner|boiling water)%(in (my|his|her) eyes?|on my (face|leg|arm|skin|hand)|on (me|him|her|it))`,
			"(contractions|water broke|in labou?r)%(can't (get|reach)|baby is coming|no (taxi|car|ambulance)|alone|minutes apart|what do i do)"
		),
		NO_EMERGENCY_EN,
		'(last summer)'
	),
	rule(
		any(
			"((just|was) born|just (delivered|had)|gave birth)%(isnt|won't|isn't|not) (cry@|breath@|mov@)/pregnan@%((stopped|hasn't|not) <>mov(ing|ed)|bleeding|blood)",
			`(${GROWN_UPS_EN}|grandpa|grandma|he|she|i)('s| is| has gone|'m| am| went| looks?)? <>(grey|pale|gray|cold|clammy) and <>(grey|shaking|sweat@|clammy)~(?! when (he|she|i) sees? | (after|from) (my |the |a )?(match|gym|game|shift|sea|pool|walk|cold|swim|run|work ?out))`,
			`(my|the|his|her|my _|${ANYBODY_NEAR_EN}|he|she|they)('s| is| are)? <8>?breathing (sounds |went |is |has gone |is getting |gets )?<>(funny|weird(ly)?|shallow(ly)?|slow(ly|er)?)~(?! (but |and )?(deep@|steady|exercise|calm@|even@|helps?))(?!.*~(yoga|exercis@|breath work|meditat@|stress@|calmer|the run|running|practi[cs]e)~)`,
			'(pumping|squirt@|spurt@|gush@) <>blood/blood (is |keeps? )?(pouring|squirt@|spurt@|gush@)',
			`(${CHILDREN_EN})%(pond|lake|under ?water|pool|bath)%(limp|cough@|sleepy|breath@|drown@)`,
			'took (way |far )?too (much|many) (of )?(my |his |her |the )?<>(meds|sleeping pills?|painkillers|paracetamol|ibuprofen|tylenol|insulin|xanax|medication|antidepress@)',
			'(stung|wasp|bee|nuts|shrimp|shellfish|antibiotics?|peanuts?|ate|eaten|eating)%(face|lips?|throat|tongue|eyes) <2>(swell@|swollen|closing|itch@)',
			'stopped drinking%(hallucinat@|seeing things|seizures?|shaking (really|badly|so))',
			'(drank|drunk|drinking|got into|swallowed) <3>(floor|window|dishwasher|oven|drain|toilet) <>(gel|tablets?|liquid|fluid|cleaner|salt)'
		),
		'(game|movie|novel|yoga|exercise|coffee|dream(ed|t)?)'
	),
	across(
		'(camping stove|bbq|grill|generator|charcoal|barbecue|gas heater)%(inside|indoors|in the (garage|van|tent|house|room|basement)|for heat)%%(vomit@|sick|sleepy|dizzy|headaches?|tired|faint@)/(sleepy|dizzy|headaches?)%(smell of gas|exhaust|generator|charcoal)'
	),
	// Air that kills, fire, water, cold
	rule(
		any(
			'(reeks?|smells?|stinks?|smelling) <2>(like |of )?gas~(?! station)|~gas (is leaking|leaking|leak)',
			"(co|carbon monoxide) (detector|alarm)%(won't stop|ringing|beep@|go(es|ing) off|went off)/carbon monoxide%(sick|sleepy|dizzy|headaches?|faint@)",
			'(trapped|stuck) (in|inside|under) <3>(rubble|house|room|fire|car|lift|elevator|building|flood|water)%(water|fire|smoke|rising|breathe?|bleeding|burning)',
			"(flood|water) <3>(up to (our|my)|rising|coming in)%(can't|car|upstairs|trapped|stuck|roof|help)/on (our|the) roof%(water|rescue|flood@)",
			'(hypothermi@|frostbit@|stopped shivering)',
			'lost (on|in|up) (the|a) (mountain|trail|sea|desert|forest|woods)%(water|dark|cold|alone|night|battery|snow@|help)'
		),
		'(game|movie|novel|song|(has|had) gas|repair@|new batter(y|ies)|last (month|winter)|once|petrol station)'
	),
	rule(
		any(
			"trapped (in|inside|under) (my |the |a |this )?(water|fire|smoke|rubble|wreck@|car|lift|elevator|building(?! project)|snow|basement)/allergic reaction%(face|lips?|throat|tongue|swell@|swollen|breath@)/(can't|cant|wont|won't) wake( her| them| him)?$|~(can't|haven't|havent|not) (feeling|felt|feel) (the|my) baby (moving|kick|move)@/baby (hasn't|has not|stopped|isn't|is not) (moving|kicking|moved)~(?! (my|his|her|the))|~(drank|drunk|downed) <3>bottles? of <>(bleach|medicine|methadone|night nurse|mouthwash|cough|cold|nyquil|perfume)",
			"waters? (have |has |just )*(broke|broken)/(smell(s|ing)? (_ )?gas|gas smell)~.*~(sick|sleepy|dizzy|headache|passed out|faint)/diabet_%(won't wake|wont wake|confused|unresponsive|passed out|shaking)",
			"i('m| am) (hurt|bleeding|injured) and (i('m| am) )?(alone|nobody)",
			"(coming off|off|mixed|took a|smoked|too much|snorted|shot up|did|too many) <2>(something|alone|ketamine|coke|cocaine|molly|ecstasy|speed|acid|mdma|fentanyl|tab|meth|shrooms|edibles?|oxy@|xanax|benzos|heroin)%(heart|chest|can't (wake|calm|feel|move)|sleepy|breath@|seizure|scared|weird|hurts?|vodka|alcohol|wine|shaking)",
			"mixed <3>with (vodka|alcohol|wine|whisk_|gin|beer)%(can't|weird|slow|sick|sleepy|dizzy)/haven't had a drink since%(sweating|shaking|seeing)",
			"drank <3>bottles? of <>(vodka|wine|whisk_|gin|rum)%(can't|passed out|numb)"
		)
	),
	// Pills and a drink
	rule(
		`(took|taken|mixed|taking|take|swallow@|mix|mixing|popped) ((?!(no|never|i|not)~)_ ){0,8}(pills?|painkillers|valium|antidepressants|oxy_|opioids|tablets|meds|xanax|benzos?) ((?!(no|without|not)~)_ ){0,5}(in|with|and|on top of) ((?!(no|never)~)_ ){0,5}(alcohol|vodka|wine|whisky|whiskey|gin|rum|beer|tequila|booze)/(drank|drunk|drinking|downed) ((?!no~)_ ){0,5}(alcohol|vodka|wine|whisky|whiskey|gin|rum|beers?|tequila|booze) <4>(on|plus|then|with|and) <4>(took|taken|swallowed|popped) ((?!(vitamins?|allergy)~)_ ){0,5}(pills|tablets|meds|xanax|painkillers|valium|antidepressants)`,
		`${GONE_BY}|~(is it (safe|okay|ok)|can (you|i))`
	),
	rule(
		any(
			"half (of )?(my |his |her )?<>(_'s )?face <2>(can't|doesn't|does not|won't|isn't|not|stopped) mov@",
			'i <>mixed <3>(pills?|painkillers|valium|opioids?|oxy@|meds|sleeping pills|tramadol|xanax|benzos?) (with|and) <4>(vodka|alcohol|wine|whisk_|gin|rum|beer|liquor)'
		)
	),
	rule(
		"(vision|sight) <2>(double|blurry|black|gone)%(numb|face|arm|speak|talk)/(too|so) much blood~(?! (sugar|pressure))|~(was|got|been|is|'s) (stabbed|shot)~(?! (down|up|for|in the back|at|of)~)|~(concussion|head injury)%(vomit@|throw@|confused|sleepy|dizzy)/sugar <2>(low|high)%(faint@|shak@|confus@|sweat@|dizzy)",
		undefined,
		`(game|movie|novel|paintball|cactus|museum)`
	),
	// The head, the heart, blood
	across(
		"(hit|banged|bumped|cracked) (his|her|their|my) head%%(vomit@|throwing up|sleepy|dizzy|blurr@|threw up|forget@|confus@|slurr@|can't (see|remember)|passed out|where i am)",
		'(game|movie|photo)'
	),
	rule(
		`(the |my |our )?(${PLACES_EN}|building|kitchen|dorm) (is|'s) <>(on fire|burning)/car (is|'s) <>(on fire|burning(?! <3>(fuel|gas|petrol|oil)))/(there is|there's) a fire in (my|our|the) <>(${PLACES_EN}|building|kitchen|dorm)`,
		`(minecraft|bbq)/${GONE_BY}|~(game|tonight (we|best|he|she|the)|burning hot)`
	),
	rule(
		any(
			"foaming at the mouth/(and|he|she|they)('s| is)? <>(not|doesn't|won't) respond(ing)?~(?! to)|~(he|she|they)('s| is) fitting(?= again| and| on)/(don't|can't|haven't) <>(felt|feel) the baby~(?=$| (and|inside|kick@|mov@|any ?more|today|since)~)/(inhaled|breathed in) <>(bleach|fumes|gas|chlorine|smoke|ammonia)/(he|she|they|somebody|kids?|my _) <>(was|got|been|were) pulled out of the (water|river|lake|sea|pool)",
			'(took|taken) <>(molly|ecstasy|speed|acid|mdma|coke)%(heart|burning|hot|shak@|unconscious)/bitten by a <>(rattlesnake|cobra|viper|snake)/sudden@ <3>(terrible|awful|severe|massive|horrible|worst) <>headache/worst headache (ever|of my life)'
		),
		'(wine|meeting|class@|hangover|homework|movie|phone|film|game)'
	),
	rule(
		`having <>allergic reaction/(is|'s) having (one|it) again/(face|leg|arm|side)( of _ _)?('s| is| went| feels)? (drooping|numb|weak)~.*~(words|speech|talk@|speak@|slur@)/(he|she|${ANYBODY_NEAR_EN}|face|lips?|fingers?|nails?|skin|hands?|toes?)('s| is| are|'re| was)? (going|turned|gone|went|turning) blue~(?! (with cold|screen|from|hair))`,
		'(game|movie|novel|paint@|last (year|month|summer)|dentist)'
	),
	rule(
		"(can't|can not|unable to) (move|feel) (his|her|my) <>(face|body|side|arms?|legs?|hands?)/(slurr_ (my |his |her )?(words|speech)|speech is slurr_)",
		`${GONE_BY}|${FEELINGS}|~(gym)`
	),
	rule(
		"i (really |suddenly |literally |almost |still |just )*(barely can|can't|can not|can barely|can hardly) <>breathe?/(struggling|fighting) (to breathe?|for (breath|air))/gasping for (breath|air)/asthma attack/inhaler <2>(working|nowhere|finished|gone|ran out|helping|run out|empty)",
		`(laughing|smell|mask|so excited|smiles|bra|jeans|dress|so funny|through my nose|so cute)/${GONE_BY}|${FEELINGS}|~(out of shape|nose|under (all )?the|this (job|relationship)|dress|corset)`
	),
	// "My husband fell in the shower and won't wake up": how it happened comes first.
	rule(
		`${THEY} ((?!(i|car|app|phone|you|we|computer|laptop)~)_ ){1,20}((can't be|doesn't|does not|won't|will not) (woken|wake) up|can't (wake up|move|breathe)|(is |has |just |has just )?(collapsed|seizing|convulsing|unconscious|unresponsive|turning blue|passed out|having a (seizure|stroke|heart attack|fit))|(stopped|barely) (moving|breathing)|(isn't|is not|not) (moving|respond@|breath@|waking up|conscious))`,
		`${GONE_BY}|${FEELINGS}|~(e?mails?|(on|left) (read|me)|early|for (breakfast|school|work|dinner)|on my (shoulder|lap|chest))`
	),
	rule('stiff neck%(fever|rash)/(fever|rash)%stiff neck'),
	rule("(can't|can not) be woken/high fever%(limp|stiff|convuls@|shak@|confus@)"),
	rule(
		`(baby|it|i|${THEY})('s| is| are|'m| am)? <>choking~(?! (my|his|a|up|back|on (my|his|her) (laughter|tears|words)|me|him|her|the|them))|~(face|lips?|fingers?|nails?|${THEY})('s| is| are| has|'re| have)? <>(going|turned|gone|went|turning) blue/lips <>(are )?blue`,
		`(swimming|pool|lollipop)/${GONE_BY}|${FEELINGS}|~(dy(e|ed|eing)|under pressure|paint@|because of <3>blueberr@)`,
		'workload'
	),
	rule(
		any(
			"(lying|lies) on the <>(floor|street|road|ground)%(not|isn't|won't|doesn't) <>(respond@|talk@|mov@|answer@)/doesn't recogni[sz]e me/cut off <4>(toe|finger|thumb|hand)/gave birth (on|in) the <>(floor|bathroom|car|toilet)/diabetic%(sweating|nonsense|confused|shak@|unconscious)",
			'(hot|boiling) (water|oil|tea|coffee|soup|fat) <>(fell|went|spilled|spilt|poured) <3>(toddler|baby|son|daughter|kid|me|him|her|face|legs?)/chok@%turn(ed|ing) (purple|blue)/(live wire|electric shock)%(heart|burn@|dizzy|weird)/chest tightness/(face|mouth) <>(goes|went|is) numb'
		),
		'(cat|dog|movie|film|game|cold|dentist|filling|scanner)'
	),
	across(
		`(((i|we|${THEY}) |^(just )?)fell <3>(from the _|down the stairs|off the (roof|ladder|balcony))|(motorbike|motorcycle|car|bike|bus) (accident|crash)|(hit|run over) by a (car|truck|bus|motorbike))%%(won't move|not breathing|trapped|stuck|bleeding|blood|unconscious|isn't moving|can't move|not moving)`,
		`${GONE_BY}`
	),
	rule(
		'chest pains?/(my|his|her) chest <2>(is killing|hurts?|aches|aching|hurting)/pains? in (my|his|her) (chest|left arm|jaw)/chest (is |feels )?<>(tight|heavy|crush@)%%(numb|dizzy|sweat@|breath@|arm|jaw)',
		`(miss (him|her)|think of|coughing|bench press|gym|breakup)/${GONE_BY}|${FEELINGS}|~(from <>cough@|doctor said (i'm) okay|vaccin@)`
	),
	// Heart and stroke
	rule(
		`(pressure|squeezing( feeling)?|crushing( sensation| pain| feeling)?|tightness|elephant|weight|heaviness|something heavy) <4>(in|on|across|around) (my|his|her|the) chest/(my|his|her) chest <6>(squeezed|crushed|crushing)/(clutch|hold|grab)@ (his|her) (own )?chest/i('m| am)? <>(clutch|hold)ing my chest/(my|his|her) chest <3>(tight|heavy|pressure|burning)%(sick|pale|numb|dizzy|sweat@|(can't|hard to|trouble|short of) breath@|left arm|jaw)`,
		`${GONE_BY}|${FEELINGS}|~(off my|cat)`
	),
	// Not awake, not getting air
	rule(
		`${THEY}('s| is| has| just| keeps?)? <>(collapsed|passed out|fainted|fainting|passing out|blacked out)/i (keep |nearly |just )?(passed out|fainted|fainting|passing out|blacked out)`,
		`${GONE_BY}|~(drunk at|from laugh@|when (he|she|they|i) saw|once|(on|in) (my|his|her|the) (bed|sofa|couch)|in front of the tv)`
	),
	// What a stroke looks like, too much of a medicine, a current through the body
	rule(
		"(the (left|right) side|half|one side) of (his|her|my) (face|body|mouth)%%(numb|droop@|hanging|can't|won't|weak)/(face|mouth) <3>(numb|droop@|hanging)%%(side|arm|speech|talk|speak)/suddenly <2>(can't|couldn't) (talk|speak)/(can't|couldn't) (talk|speak) (all of a sudden|suddenly)",
		`${GONE_BY}|~(dentist|filling)`,
		TOLD_LATER
	),
	// Swallowed, bitten, burnt, crashed
	rule(
		`${THEY}('s| has| just| have)? <>(drank|drunk|drinking|got into|swallow@|ate|eaten) <3>(bleach|medicine|detergent|antifreeze|batter(y|ies)|poison@|nails?|magnets?|coins?|glass shards?|pills|needles?|(laundry|dishwasher|washing) (pods?|tablets?)|petrol|lighter fluid|cleaner|cleaning _|(dish|liquid) soap|pins?|berries)/${THEY}('s| is| has| just)? <>(od'd|overdosed|overdosing)`,
		`${GONE_BY}|~(my|his|her|the) prescribed pills/(cake)`
	),
	rule(
		`${THEY}('s| is)? <>(can't|doesn't|not|won't|isn't) (be )?(waking|woken|wake) up/(can't|unable to) wake (him|her|them|my _)( up)?`,
		`${GONE_BY}|~(before (ten|\\d+)|for school|noon)`
	),
	rule(
		any(
			"(like i'm going|about) to (collapse|pass out|faint)/head%(not|isn't) making <>sense/blood in (my|his|her) (pee|urine|stool|sick|poo|vomit)/(drank|ate) <>(the|his|her|some|my) <3>(pills|tablets|meds|medicine|medication)~(?! of)/in labou?r%(alone|nobody|too far|on the way|stuck)",
			"struck by lightning/(having|has) trouble breathing/(all of a sudden|sudden|suddenly)%can't (see(?! (the|a|any|why|how)~)|speak|talk|move)~(?! right now)/can't (see|speak|talk|move)%(sudden|suddenly)/smoke <>(coming (out|from)|filling|everywhere)"
		),
		'(cat|dog|movie|film|game|that shift|\\d+k|so tired|a cold|busy)'
	),
	across(
		"(bleeding|blood)%%(won't stop|pregnan@|doesn't stop|can't stop|not stopping|everywhere|soaked|a lot of blood)/(took|taken|injected) (way |far )?too (much|many) (of )?(my |his |her )?(insulin|medicine|medication|pills|tablets|meds|edibles)%%(accident|can't|feel|mistake|dizzy|heart)/heart (is |feels like it's )?(stopping|racing)%%(passing out|black out|faint@|can't breathe)/(drank|drunk|drinking)%%(can't|doesn't|not|won't) <>wak@",
		`${GONE_BY}|~in love`
	),
	// Blood
	rule(
		"(pee@|poo@|threw up|cough@( up)?|spit@( out| up)?|vomit@|throw@ up|puk_) (up )?<2>blood/(can't|doesn't|not|won't) stop(ping)? <>bleeding/bleeding <>(badly|a lot|heavily|out|everywhere|so much)",
		`${GONE_BY}`
	),
	rule(
		"^not breathing/^heart attack( help)?$|~battery up (his|her)/(kid|toddler|baby|son|daughter) (took|swallowed|ate|drank) <4>(bleach|medicine|pills|tablets|paracetamol|ibuprofen)/bleeding for hours/stool is black/can't feel one side/half my (face|body) went/talks gibberish"
	)
];
