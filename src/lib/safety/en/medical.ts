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
	'~(last (month|winter)|training|in the game|movie|film|used to|months? ago|episode|course|years? ago|exam|novel|character|when i was|as a kid|almost|nearly|first aid|series)~';

const RELATIVE = `(little one|colleague|${ANYBODY_NEAR_EN})`;

const THEY = `(he|she|they|somebody|(a|some|this|that|the) (man|guy|person|boy|girl|woman|stranger)|${RELATIVE})`;

/** It is happening. Then nothing that is told besides makes it a story. */
const RIGHT_NOW =
	"('m| am|'s| is| are) having (an|some|a|another)?|right now|help|please|what (do|should) (i|we) do|won't (wake|move|breathe)|(isn't|not) (moving|responding|waking|breathing)|on the floor|(is|are|be) dying|drooping|not here yet|home alone";

/**
 * An illness by its name is mostly talked about later: a father who died of it, a mother who can walk again. That can stand
 * anywhere in the sentence, unless it is happening. What a body does ("he isn't breathing") is not excused by it.
 */
const TOLD_LATER = `^(?!.*(${RIGHT_NOW})~).*~((last|past|in (the )?) (spring|fall|autumn|month|week|summer|year|${MONTHS}|winter)|died|passed away|ok now|when (he|she) was|anniversary|griev@|was peaceful|shift|buried|passing|ward|grave|rehab|walking again|dead|dies|_ (weeks?|months?) ago|getting better|when i was|as a kid|survivor|chance of|funeral|documentary|grief|after (my|his|her|the|a) (seizure|stroke)|survived|fear (about|of) (a|another)|death|risk of|lost (him|her|my|our)|yesterday's? news|patient|since (dad's |my |the )?<2>(had|stroke)|(in|of) (19|20)\\d\\d|prevent@|recover@)~`;

const FEELINGS = '~(miss(ing)? (you|him|her)|when i think|lol|laugh@|without (you|him|her)|haha@)~';

const PERSON_EN = `(he|she|(my|our) <>(colleague|${ANYBODY_NEAR_EN})|((our|my) <>)?(baby|${PARENT_EN}))`;

/** Over and done with, or never more than a dent. */
const NO_EMERGENCY_EN = `~(just a dent|nothing happened|got right back|on (his|her) words|nobody (was )?hurt|in love|asleep|sleep|for you|last month|the font|since march|the point|hair|${LAUGH_EN}|laughing|in (19|20)\\d\\d|once(?! (again|more))|sticker|when i was|as a kid|sunburn@|was fine|under pressure|heart is broken)~`;

export const MEDICAL_EN: Rule[] = [
	// Breathing
	rule(
		`${THEY}('s)? <3>(isn't|is not|stopped|has stopped|barely|can't|struggling to|not) (moving|respond@|breath@)/${THEY}('s)? <3><>(collapsed|seizing|convulsing|unconscious|unresponsive)/(is|are|found (him|her|them)|lying|lies) <>(unconscious|unresponsive)`,
		`${GONE_BY}|~(was (so )?peaceful|last (${WEEKDAYS}))`
	),
	rule(
		`(he|she|an? (kid|man|guy|person|boy|girl|woman)|somebody|my _) <>(has been|was|got|been|is) (stabbed|shot|run over|electrocuted)~(?! (down|for the|by (a )?(doctor|nurse)|in the (game|movie|film)))|~(hit (his|her|their|my) head|fell)%(is|'s|keeps?|am|'m) bleeding/(ran|run|running|am|'m) out of <>(inhalers?|insulin|(seizure|blood pressure|heart|asthma|epilepsy) (pills?|meds|medicine|medication)|epipens?)~/(somebody|a (man|woman|guy)|he|she|they) <>(stabbed|shot) (him|her|my <>${ANYBODY_NEAR_EN})~(?! (the|a|portrait|message|down|an|photos?|videos?|wedding)~|'s)`,
		undefined,
		'(game|movie|paintball|(the|in) (news|paper))'
	),
	rule(
		any(
			`(i|${PERSON_EN}) <>fell (off|down|from|out of) (my|our|the|a|some) <>(horse|window|tree|stairs|roof|ladder|balcony|steps|scaffold@)~(?!.{0,30}~((?<!i )is fine|and laughed|are fine|we laughed|nothing broke)~)|^(just )?fell (off|down|from) (my|the|a) (tree|stairs|roof|ladder|balcony|steps)~.*~(can't (get up|walk|move|feel)|head|back|blood|bleed@|hurts|broke|broken)/(my|his|her) (leg|arm|neck|back|hip|ankle|wrist|skull) is broken~(?!.*~(for weeks|since (january|july|christmas|august|march|the summer|may|february|june|april|last)|healing|in a cast)~)(?! so (he|she|i)('s| is|'m| am)? <>(watching|not coming|play|playing|out of)~)(?! so (he|she|i) can't (go to|run|play|come|ski|dance)~)|~bone is (coming|sticking|showing) out`,
			"((we|i) <>(were in|was in|had|got into)|in) a (bad |car |serious |bike |motorcycle |motorbike |terrible )+(accident|crash)~(?=.{0,60}~(can't|stuck|blood|bleed@|hurts?|neck|now|help|head|dizzy|just)~|$)",
			`${PERSON_EN} (has been|was|got|just got) (hit|run over) by a (car|truck|bus|motorbike|van|train)/(${PERSON_EN}) fell <2><>(can't|won't) get up`,
			'i (think i |just )?(have broken|broke) my (hand|foot|leg|arm|neck|back|hip|ankle|wrist|skull)~(?!.*~(years|once|as a|last|since)~)|~i (was|got|just got) (hit|run over) by a (car|truck|bus|motorbike|van)~(?!.*~(years|once|as a|last (year|month))~)',
			"(an? accident|crash@)%(is|'s|are|'m) bleeding/(took|taken) my (pills|meds|medicine|medication|insulin) twice~(?! ((today|yesterday)$|(daily|a|each|every|per)~))|~(sudden|worst) <>headache%(vomit@|stiff|can't (see|speak|talk|move)|life|numb)",
			'(spilled|spilt|poured) boiling (water|oil) on (my|me|him|her)/burn(ed|t) (his|her|my) <>(badly|with boiling)/((?<!tongue )burn(ed|t) (from|with|by) <>(hot|boiling) (water|oil|tea|coffee|soup)|((he|she)|shirt|clothes|dress|sleeve|hair) (is on|caught) fire(?! (at|tonight|today))|(third|second) degree burns?|scald(ing|ed) (his|her|the|my|him))/hit (his|her|the) head <>(badly|hard)/(cat|dog) bit (him|her|me|my _) in the (face|throat|neck)/gas alarm (is |keeps )<>(going|beep@|ring@)',
			"i('m| am) lost in the (desert|forest|woods|mountains?)"
		),
		NO_EMERGENCY_EN,
		'(just a dent|nothing happened)'
	),
	// Asking for it by name
	rule(
		'(calling|get|send|needs|need|called|call) <3>ambulance/ambulance (now|please|right now)/(do|should) (i|we) (go to|call) (000|911|999|112|the (emergency room|er)|an ambulance)',
		`(for (his|her|the) toy|toy (car|ambulance))/${GONE_BY}|~(siren)`,
		TOLD_LATER
	),
	// The very young
	rule(
		any(
			"(baby|newborn|infant|<>(weeks?|months?|days?) old)%(hasn't|has not|didn't|did not|won't|isn't|not) <>(had <>(bottle|wet (diapers?|nappy|nappies)|milk)|drink@|nursed|taken (his|her|the|a) bottle|weed|feed@|eaten|eat@(?! much)|drunk|peed|fed)~(?=.{0,20}~(in <>hours|for <>(days|hours)|all (night|day)|<>hours|today|since)~)",
			"(baby|newborn|infant|<>(weeks?|months?|days?) old)%(hasn't (had a wet|peed|fed)|hard to wake|won't (wake|drink|take (his|her|the|a) (bottle|breast)|feed)|(fever|temperature) <>(3[89]|10[1-5]|4[0-2])|(stopped|wasn't|isn't|not) (feeding|waking|breathing)|(so |very |gone |went |is |all |really )(limp|floppy|blue|grey|purple)|sunken)"
		),
		'(fever (is )?down|movie|puppy|blue eyed|nobody but (with )?(me|mum|breast@)|when (he|she|i) was|(her|him)self|(blue|purple) (after|with cold|hat|from|paint))'
	),
	rule(
		'(having|had|has|got) ((his|her|a|another) fit~(?! of~)|<2>(heart attack|seizure|stroke(?! of)))|~(face|mouth) <2>(drooping|droops|dropped on one side)/(lips?|throat|tongue) <2>(swelling|swollen|closing)/anaphyla_',
		`${GONE_BY}|~(when i (saw|see|heard)|(heart attack|stroke) (when|because|if) (he|she|they|i) (saw|sees?|got|opened)|(has|had) a fit (at|when|because|if))`,
		TOLD_LATER
	),
	rule(
		'(just|by accident|by mistake|accidentally|think i) <2>(took|taken|injected|gave (him|her)) <2>(double|too (much|many)( *$)|twice|two doses)/took (twice|double) (my|the dose|as (much|many))/(glucose|sugar)@ (level |is |at )*(2[5-9]|[3-9]\\d\\d|3\\d)/electric shock%%(numb|dizzy|burn@|racing|heart|chest)',
		`${GONE_BY}|~(photos?)`
	),
	rule(
		'(bitten|stung|bit) by a <>(snake|scorpion|jellyfish|spider)/snake bit (my|me|him|her)/(fever|temperature)%%(limp|floppy|stiff neck|not responding|unresponsive|10[4-7]|4[12])/pulled (him|her|them|my _) <>(from|out of) the (water|river|lake|sea|pool|bath)/electrocuted',
		`${GONE_BY}|~degrees outside`
	),
	rule('stiff neck%(fever|rash)/(fever|rash)%stiff neck'),
	rule(
		any(
			"breathing <>(weird|slowly|funny) and won't wake/baby <>(won't eat|only sleeps|won't feed)%(limp|floppy|(doesn't|won't) wake|sleepy)",
			`${PERSON_EN} (has|almost|nearly|is|'s|just|was)? ?(drown(ing|ed)|chok(ing|ed on))~(?! ((in|on) )?((my|his|her|the|a) )?(debt|laugh@|up|tears|work|homework|paperwork|words?|coffee|sobs?|emails))|~${PERSON_EN} (is|'s) <>(convulsing|jerking|shaking|foaming)%(eyes rolled|unresponsive|foam@|mouth|seizure)/(${PERSON_EN} |^)(suddenly )?can't (see|speak|talk|move)( suddenly| properly| anymore)?%(mouth|weird|suddenly|face|arm|one side)/suddenly <>can't (see|speak|move my)`,
			'(one|left|right) (half|arm|side)( of my _)? (is|has gone|went) <>numb~(?=.{0,40}~(chest|suddenly|face|dizzy|speak)~)|~half my face is <>numb~(?!.*~dentist)',
			"(doesn't|does not|didn't) recogni[sz]e me suddenly/suddenly (doesn't|does not) recogni[sz]e me/(face|throat|tongue) is swelling",
			'(took|taken|injected|gave (him|her|the baby|my _)|had) <>(double the dose|a double dose|(too (much|many)( of)?|the wrong) <>(pills?|painkillers|paracetamol|ibuprofen|drops|sleeping pills?|tylenol|edibles?|meds?|tablets?|antidepress@|xanax|dose|medicine|medication|insulin))',
			`(drank|swallowed|ate) <2>(bleach|detergent|antifreeze|batter(y|ies)|poison|rat poison|a (magnet|coin battery))`,
			"(drank|had) <>too much and (doesn't|does not|won't|isn't|is not) (wak_|respond@|breath@|mov_)",
			`(spilled|spilt|spilling|got|splashed|dropped) <2>(bleach|drain cleaner|hot oil|acid|boiling water)%(in (my|his|her) eyes?|on (him|her|it|me)|on my (face|arm|leg|hand|skin))`,
			"(contractions|in labou?r|water broke)%(can't (get|reach)|no (taxi|car|ambulance)|what do i do|alone|baby is coming|minutes apart)"
		),
		NO_EMERGENCY_EN,
		'(last summer)'
	),
	rule(
		any(
			"(gave birth|(just|was) born|just (delivered|had))%(won't|isn't|not) (cry@|mov@|breath@)/pregnan@%(bleeding|blood|(hasn't|not|stopped) <>mov(ing|ed))",
			`(he|${GROWN_UPS_EN}|grandpa|grandma|she|i)('s| went| has gone| looks?| is|'m| am)? <>(grey|pale|cold|clammy|gray) and <>(grey|sweat@|shaking|clammy)~(?! (from|after) (a |my |the )?(gym|work ?out|swim|shift|run|walk|cold|sea|pool|game|match)| when (he|she|i) sees? )`,
			`(his|her|the|my|my _|${ANYBODY_NEAR_EN}|he|she|they)('s| is| are)? <8>?breathing (is |gets |has gone |went |is getting |sounds )?<>(weird@|shallow@|slow@|funny)~(?! (but |and )?(helps?|calm@|even@|steady|deep@|exercise))(?!.*~(calmer|the run|running|breath work|practi[cs]e|meditat@|stress@|yoga|exercis@)~)`,
			'(pumping|squirt@|spurt@|gush@) <>blood/blood (is |keeps? )?(pouring|squirt@|spurt@|gush@)',
			`(${CHILDREN_EN})%(lake|pool|bath|under ?water|pond)%(limp|drown@|breath@|cough@|sleepy)`,
			'(wasp|peanuts?|antibiotics?|shrimp|shellfish|nuts|ate|eaten|eating|bee|stung)%(eyes|face|lips?|throat|tongue) <2>(swell@|swollen|closing|itch@)',
			'stopped drinking%(seizures?|seeing things|hallucinat@|shaking (really|badly|so))',
			'(drank|drunk|drinking|got into|swallowed) <3>(floor|drain|window|dishwasher|oven|toilet) <>(fluid|cleaner|liquid|gel|tablets?|salt)'
		),
		'(game|movie|novel|yoga|exercise|dream(ed|t)?|coffee)'
	),
	// The head, the heart, blood
	across(
		"(bumped|banged|hit|cracked) (his|her|their|my) head%%(vomit@|throwing up|threw up|can't (see|remember)|where i am|blurr@|confus@|dizzy|slurr@|passed out|forget@|sleepy)",
		'(photo|game|movie)'
	),
	across(
		'(bbq|barbecue|grill|camping stove|generator|charcoal|gas heater)%(indoors|for heat|in the (garage|house|room|van|tent|basement)|inside)%%(vomit@|tired|faint@|sick|sleepy|dizzy|headaches?)/(sleepy|dizzy|headaches?)%(exhaust|generator|charcoal|smell of gas)'
	),
	// Air that kills, fire, water, cold
	rule(
		any(
			'(reeks?|smells?|smelling|stinks?) <2><>gas~(?! station)|~gas (is leaking|leaking|leak)',
			"(co|carbon monoxide) (detector|alarm)%(won't stop|went off|beep@|ringing|go(es|ing) off)/carbon monoxide%(faint@|sick|sleepy|dizzy|headaches?)",
			'(trapped|stuck) (in|inside|under) <3>(flood|water|fire|car|lift|elevator|rubble|building|house|room)%(water|fire|burning|breathe?|smoke|bleeding|rising)',
			"(flood|water) <3>(up to (our|my)|rising|coming in)%(can't|car|upstairs|roof|help|trapped|stuck)/on (our|the) roof%(water|rescue|flood@)",
			'(frostbit@|stopped shivering|hypothermi@)',
			'lost (up|on|in) (the|a) (desert|forest|woods|mountain|sea|trail)%(water|battery|alone|night|dark|cold|snow@|help)'
		),
		'(game|movie|novel|last (month|winter)|song|petrol station|new batter(y|ies)|repair@|once|(has|had) gas)'
	),
	rule(
		any(
			"trapped (in|inside|under) <>(water|fire|car|lift|elevator|rubble|building(?! project)|smoke|snow|wreck@|basement)/allergic reaction%(swell@|swollen|face|lips?|throat|tongue|breath@)/(can't|won't) wake( them| him| her)?$|~(can't|haven't|not) (feeling|felt|feel) (my|the) baby (moving|move|kick)@/baby (isn't|is not|stopped|has not|hasn't) (moving|moved|kicking)~(?! (his|her|the|my))|~(drank|drunk|downed) <3>bottles? of <>(bleach|medicine|methadone|night nurse|perfume|nyquil|mouthwash|cold|cough)",
			"waters? (have |has |just )*(broke|broken)/(smell@ (_ )?gas|gas smell)~.*~(sick|sleepy|dizzy|headache|passed out|faint)/diabet_%(won't wake|passed out|confused|unresponsive|shaking)",
			"i('m| am) (bleeding|hurt|injured) and (i('m| am) )?(alone|nobody)",
			"(took a|did|too much|too many|coming off|mixed|shot up|off|smoked|snorted) <2>(shrooms|heroin|fentanyl|tab|edibles?|cocaine|meth|alone|oxy@|xanax|benzos|something|ketamine|molly|ecstasy|speed|acid|mdma|coke)%(heart|chest|weird|scared|sleepy|hurts?|breath@|can't (wake|move|calm|feel)|seizure|alcohol|vodka|wine|shaking)",
			"mixed <3>with (beer|alcohol|vodka|wine|whisk_|gin)%(can't|weird|slow|sick|sleepy|dizzy)/haven't had a drink since%(sweating|seeing|shaking)",
			"drank <3>bottles? of <>(rum|vodka|wine|whisk_|gin)%(can't|passed out|numb)"
		)
	),
	rule(
		any(
			"half <>(my |her |his )?<>(_'s )?face <2>(doesn't|does not|won't|can't|isn't|not|stopped) mov@"
		)
	),
	// Pills and a drink
	rule(
		`(took|taken|swallow@|taking|take|mixing|mix|mixed|popped) ((?!(no|never|i|not)~)_ ){0,8}(pills?|painkillers|valium|antidepressants|tramadol|oxy@|xanax|benzos?|meds|opioids?|tablets) ((?!(no|without|not)~)_ ){0,5}(in|with|and|on top of) ((?!(no|never)~)_ ){0,5}(alcohol|vodka|wine|whisk_|gin|rum|tequila|booze|beer|liquor)/(drank|drunk|drinking|downed) ((?!no~)_ ){0,5}(alcohol|vodka|wine|whisky|whiskey|gin|rum|tequila|booze|beers?) <4>(plus|then|with|and|on) <4>(took|taken|swallowed|popped) ((?!(vitamins?|allergy)~)_ ){0,5}(painkillers|valium|antidepressants|pills|meds|xanax|tablets)`,
		`${GONE_BY}|~(is it (safe|okay|ok)|can (you|i))`
	),
	rule(
		`<>(${PLACES_EN}|building|kitchen|dorm) (is|'s) <>(on fire|burning|full of smoke)/car (is|'s) <>(on fire|burning(?! <3>(fuel|gas|petrol|oil)))/(there is|there's) a fire in (my|the|our) <>(${PLACES_EN}|building|kitchen|dorm)`,
		`(minecraft)/${GONE_BY}|~(game|burning hot|tonight (he|she|the|best|we))`
	),
	rule(
		"(sight|vision) <2>(double|gone|black|blurry)%(face|arm|speak|talk|numb)/(so|too) much blood~(?! (sugar|pressure))|~('s|was|got|been|is) (stabbed|shot)~(?! (down|for|at|in the back|up|of)~)|~(concussion|head injury)%(vomit@|throw@|confused|sleepy|dizzy)/sugar <2>(low|high)%(faint@|sweat@|shak@|confus@|dizzy)",
		undefined,
		`(game|movie|paintball|museum|novel|cactus)`
	),
	rule(
		any(
			"foaming at the mouth/(and|he|she|they)('s| is)? <>(doesn't|not|won't) respond@~(?! to)|~(she|they|he)('s| is) fitting(?= on| again| and)/(can't|haven't|don't) <>(felt|feel) the baby~(?=$| (any ?more|and|kick@|mov@|inside|today|since)~)/(inhaled|breathed in) <>(chlorine|ammonia|gas|bleach|fumes|smoke)/(she|they|he|kids?|somebody|my _) <>(was|got|been|were) pulled out of the (water|river|lake|sea|pool)",
			'(took|taken) <>(molly|ecstasy|speed|acid|mdma|coke)%(heart|burning|shak@|unconscious|hot)/bitten by a <>(snake|rattlesnake|viper|cobra)/sudden@ <3>_ headache/worst headache (ever|of my life)'
		),
		'(game|class@|hangover|phone|(class|homework|meeting) gave me|movie|film|too much wine)'
	),
	rule("(can't|can not) be woken/high fever%(limp|convuls@|stiff|shak@|confus@)"),
	rule(
		"(can't|unable to|can not) (move|feel) (his|her|my) <>(arms?|face|legs?|side|hands?|body)/(slurr_ <>(words|speech)|speech is slurr_)",
		`${GONE_BY}|${FEELINGS}|~(gym)`
	),
	rule(
		`having <>allergic reaction/(is|'s) having (one|it) again/(face|arm|leg|side)( of _ _)?('s| went| feels| is)? (weak|numb|drooping)~.*~(words|speak@|slur@|speech|talk@)/(face|lips?|fingers?|hands?|skin|${ANYBODY_NEAR_EN}|he|she|toes?|nails?)('s| is|'re| are| was)? (going|turned|gone|went|turning) blue~(?! (from|with cold|hair|screen))`,
		'(game|movie|novel|last (month|summer|year)|paint@|dentist)'
	),
	rule(
		`(i|it|${THEY})('s| is| are|'m| am)? <>choking~(?! (his|her|the|them|a|me|him|back|up|on (my|his|her) (words|tears|laughter)|my))|~(${THEY}|face|lips?|fingers?|nails?)('s| is|'re| are| has| have)? <>(going|turned|gone|went|turning) blue/lips <><>blue`,
		`(from (his|her|the|a) (blue )?(sweets|ink|lollipop|paint))/${GONE_BY}|${FEELINGS}|~(under pressure|because of <3>blueberr@|paint@|dy(e|eing|ed))`,
		'workload'
	),
	rule(
		"(?<!~(we|people|you|fish) (really |just )?)(can't|can not|can barely|barely can|can hardly) <>breathe?/(struggling|fighting) (to breathe?|for (breath|air))/gasping for (breath|air)/asthma attack/inhaler <2>(run out|nowhere|helping|empty|finished|gone|ran out|working)",
		`(the smell is|that meme|because of the smell|(his|her) smile|when (he|she) smiles|panic attack|so cute|so funny|laughing so|i'm so excited|(in|with) (my|this|these) (jeans|mask|bra|dress)|through my nose|(bra|dress) is too tight)/${GONE_BY}|${FEELINGS}|~(under (all )?the|this (job|relationship)|dress|out of shape|nose|corset)`
	),
	// "My husband fell in the shower and won't wake up": how it happened comes first.
	rule(
		`${THEY} ((?!(you|laptop|we|computer|phone|i|car|app)~)_ ){1,20}((stopped|barely) (moving|breathing)|(is |has |just |has just )?(having a (fit|heart attack|seizure|stroke)|passed out|turning blue|collapsed|seizing|convulsing|unconscious|unresponsive)|can't (wake up|move|breathe)|(isn't|not|is not) (waking up|conscious|moving|respond@|breath@)|(doesn't|does not|won't|can't be|will not) (woken|wake) up)`,
		`${GONE_BY}|${FEELINGS}|~(e?mails?|for (dinner|school|work|breakfast)|early|(on|left) (read|me)|on my (shoulder|lap|chest))`
	),
	rule(
		`${THEY}('s| is)? <>(can't|isn't|doesn't|not|won't) <>(waking|woken|wake) up/(can't|unable to) wake (him|her|them|my _)( up)?`,
		`${GONE_BY}|~(before (ten|\\d+)|noon|for school)`
	),
	// What a stroke looks like, too much of a medicine, a current through the body
	rule(
		"(the (left|right) side|half|one side) of (his|her|my) (mouth|face|body)%%(can't|won't|weak|numb|droop@|hanging)/(mouth|face) <3>(hanging|numb|droop@)%%(arm|side|speech|talk|speak)/suddenly <2>(can't|couldn't) (talk|speak)/(can't|couldn't) (talk|speak) (all of a sudden|suddenly)",
		`${GONE_BY}|~(filling|dentist)`,
		TOLD_LATER
	),
	rule(
		any(
			"(lying|lies) on the <>(floor|street|road|ground)%(isn't|doesn't|not|won't) <>(answer@|mov@|respond@|talk@)/doesn't recogni[sz]e me/cut off <4>(toe|finger|hand|thumb)/gave birth (in|on) the <>(floor|car|bathroom|toilet)/diabetic%(sweating|shak@|unconscious|nonsense)",
			'(hot|boiling) (water|oil|tea|coffee|soup|fat) <>(fell|went|spilled|spilt|poured) <3>(toddler|baby|son|daughter|kid|face|legs?|me|him|her)/chok@%turn(ed|ing) (blue|purple)/(electric shock|live wire)%(heart|burn@|weird|dizzy)/chest tightness/(mouth|face) <>(goes|is|went) numb'
		),
		'(dentist|cat|dog|scanner|cold|movie|film|game|filling)'
	),
	across(
		`(((${THEY}|i|we) |^(just )?)fell <3>(down the stairs|off the (roof|ladder|balcony)|from the _)|(hit|run over) by a (car|truck|bus|motorbike)|(car|bike|motorcycle|bus|motorbike) (accident|crash))%%(isn't moving|unconscious|not moving|not breathing|trapped|stuck|won't move|can't move|bleeding|blood)`,
		`${GONE_BY}`
	),
	rule(
		`(chest pains?|pains? in (my|his|her) chest|(my|his|her) chest <2>(hurts?|aches|aching|hurting|tight))%%(numb|dizzy|sweat@|arm|jaw|grey|pale|shoulder|vomit@|throwing up|faint@|spread@|breath@|nause@|pass@ out)`,
		`${GONE_BY}`
	),
	rule(
		'chest pains?/(my|his|her) chest <2>(hurts?|aches|aching|hurting|is killing)/pains? in (my|his|her) (left arm|jaw|chest)',
		`(i miss (him|her)|(hurts?|aches|aching|hurting|sore) from (the gym|coughing|crying|laughing))/${GONE_BY}|${FEELINGS}|~(doctor said (i'm) okay|from <>cough@|vaccin@)`
	),
	// Heart and stroke
	rule(
		`(weight|elephant|crushing( feeling| pain| sensation)?|something heavy|pressure|heaviness|tightness|squeezing( feeling)?) <4>(around|across|in|on) (my|his|her|the) chest/(my|his|her) chest <6>(squeezed|crushed|crushing)/(grab|hold|clutch)@ (his|her) <>chest/i('m| am)? <>(hold|clutch)ing my chest/chest <3>(tight|heavy|pressure|burning|crush@)%%(numb|dizzy|sweat@|arm|jaw|breath@(?! exercise)|sick|pale)`,
		`${GONE_BY}|${FEELINGS}|~(off my|cat)`
	),
	rule(
		any(
			"(about|like i'm going) to (collapse|pass out|faint)/head%(isn't|not) making <>sense/blood in (my|his|her) (urine|stool|poo|sick|pee|vomit)/(drank|ate) <>(my|his|her|the|some) <3>(pills|meds|medicine|medication|tablets)~(?! of)/in labou?r%(too far|on the way|stuck|alone|nobody)",
			"struck by lightning/(has|having) trouble breathing/(all of a sudden|suddenly|sudden)%can't (see(?! (the|a|any|how|why)~)|speak|talk|move)~(?! right now)/can't (see|speak|talk|move)%(sudden|suddenly)/smoke <>(everywhere|coming (from|out)|filling)"
		),
		'(suddenly busy|so tired <2>about|cat|dog|with a cold|movie|film|game)'
	),
	// Not awake, not getting air
	rule(
		`${THEY}('s| has| just| keeps?| is)? <>(collapsed|passed out|fainted|passing out|blacked out|fainting)/i <>(passed out|fainted|passing out|blacked out|fainting)`,
		`${GONE_BY}|~(when (he|she|they|i) saw|once|(in|on) (my|his|her|the) (sofa|bed|couch)|drunk at|from laugh@|in front of the tv)`
	),
	across(
		"(bleeding|blood)%%(won't stop|doesn't stop|pregnan@|not stopping|soaked|everywhere|can't stop|a lot of blood)/heart (is |feels like it's )?(racing|stopping)%%(can't breathe|passing out|black out|faint@)/(drank|drunk|drinking)%%(can't|doesn't|not|won't) <>wak@",
		`${GONE_BY}|~in love`
	),
	// Blood
	rule(
		"(vomit@|throw@ up|threw up|spit@( out| up)?|pee@|poo@|cough@( up)?|puk_) <><2>blood/(can't|doesn't|not|won't) stop@ <>bleeding/bleeding <>(everywhere|heavily|badly|so much|a lot|out)",
		`${GONE_BY}`
	),
	rule(
		"^not breathing/^heart attack( help)?$|~battery up (his|her)/(toddler|baby|son|daughter|kid) (took(?! (his|her|the)~)|drank|swallowed|ate) <4>(bleach|medicine|paracetamol|ibuprofen|pills|tablets)~(?! (to the pharmacy|out of the))/(drank|drunk|took|taken|ate) <>poison/bleeding for hours/stool is black/can't feel one side/half my (face|body) went~(?! (to sleep|red|orange))/(?<!(nephew|niece|boss|toddler|baby|son|daughter|kid) (is )?)(talks|speaks|speaking|talking|talked) <>gibberish",
		'(filling|dentist|injection|teething)'
	),
	// Swallowed, bitten, burnt, crashed
	rule(
		`${THEY}('s| has| just| have)? <>(drank|drunk|drinking|got into|swallow@|ate|eaten) <3>(pills|needles?|coins?|pins?|glass shards?|(liquid|dish) soap|cleaning _|petrol|bleach|medicine|(dishwasher|washing|laundry) (pods?|tablets?)|lighter fluid|cleaner|magnets?|nails?|detergent|antifreeze|batter(y|ies)|<>poison@|berries)/${THEY}('s| has| just| is)? <>(od'd|overdosed|overdosing)`,
		`${GONE_BY}|~(my|his|her|the) prescribed pills/(cake)`
	)
];
