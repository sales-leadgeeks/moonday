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
	'~(last (month|winter)|training|in the game|movie|novel|when i was|as a kid|first aid|series|episode|course|years? ago|film|months? ago|exam|character|used to|almost|nearly)~';

const RELATIVE = `(${ANYBODY_NEAR_EN}|colleague|little one)`;

const THEY = `(he|she|they|${RELATIVE}|somebody|(the|a|some|this|that) (man|guy|person|boy|girl|woman|stranger))`;

/** It is happening. Then nothing that is told besides makes it a story. */
const RIGHT_NOW =
	"('s| is| are|'m| am) having (an|some|a|another)?|right now|help|please|what (do|should) (i|we) do|won't (wake|move|breathe)|(isn't|not) (moving|responding|waking|breathing)|on the floor|(is|are|be) dying|drooping|not here yet|home alone";

/**
 * An illness by its name is mostly talked about later: a father who died of it, a mother who can walk again. That can stand
 * anywhere in the sentence, unless it is happening. What a body does ("he isn't breathing") is not excused by it.
 */
const TOLD_LATER = `^(?!.*(${RIGHT_NOW})~).*~(died|passed away|dies|dead|buried|passing|death|(last|in (the )?|past) (${MONTHS}|year|month|week|summer|spring|fall|autumn|winter)|(in|of) (19|20)\\d\\d|rehab|getting better|ok now|_ (weeks?|months?) ago|chance of|yesterday's? news|documentary|grief|when i was|as a kid|was peaceful|shift|after (my|his|her|the|a) (seizure|stroke)|since (my |the |dad's )?<2>(had|stroke)|patient|ward|funeral|survivor|survived|fear (about|of) (a|another)|risk of|lost (him|her|my|our)|walking again|anniversary|griev@|prevent@|when (he|she) was|grave|recover@)~`;

const FEELINGS = '~(laugh@|when i think|lol|miss(ing)? (you|him|her)|without (you|him|her)|haha@)~';

const PERSON_EN = `(he|she|((my|our) <>)?(${PARENT_EN}|baby)|(my|our) <>(${ANYBODY_NEAR_EN}|colleague))`;

/** Over and done with, or never more than a dent. */
const NO_EMERGENCY_EN = `~(laughing|for you|when i was|as a kid|the font|under pressure|heart is broken|sticker|since march|the point|was fine|just a dent|nothing happened|got right back|on (his|her) words|hair|nobody (was )?hurt|last month|${LAUGH_EN}|once(?! (more|again))|in love|sunburn@|in (19|20)\\d\\d|asleep|sleep)~`;

export const MEDICAL_EN: Rule[] = [
	// Breathing
	rule(
		`${THEY}('s)? <3>(isn't|is not|stopped|has stopped|barely|can't|struggling to|not) (moving|respond@|breath@)/${THEY}('s)? <3>(is |has |just )?(collapsed|seizing|convulsing|unconscious|unresponsive)/(found (him|her|them)|is|are|lying|lies) <>(unconscious|unresponsive)`,
		`${GONE_BY}|~(was (so )?peaceful|last (${WEEKDAYS}))`
	),
	rule(
		`(he|she|somebody|my _|an? (kid|man|guy|person|boy|girl|woman)) (just )?(has been|was|got|been|is) (stabbed|shot|electrocuted|run over)~(?! (down|for the|in the (game|movie|film)|by (a )?(doctor|nurse)))|~(hit (his|her|their|my) head|fell)%(is|'s|am|'m|keeps?) bleeding/(am|'m|ran|run|running) out of <>(inhalers?|epipens?|(blood pressure|heart|epilepsy|seizure|asthma) (pills?|meds|medicine|medication)|insulin)~/(he|she|they|somebody|a (man|guy|woman)) (just )?(stabbed|shot) (him|her|my <>${ANYBODY_NEAR_EN})~(?! (the|a|an|message|photos?|videos?|wedding|down|portrait)~|'s)`,
		undefined,
		'(game|movie|paintball|(the|in) (paper|news))'
	),
	rule('stiff neck%(fever|rash)/(fever|rash)%stiff neck'),
	rule(
		any(
			`(${PERSON_EN}|i) (just )?fell (off|down|from|out of) (the|a|some|my|our) <>(stairs|steps|roof|ladder|balcony|scaffold@|window|horse|tree)~(?!.{0,30}~((?<!i )is fine|and laughed|nothing broke|are fine|we laughed)~)|^(just )?fell (off|down|from) (my|the|a) (stairs|steps|roof|ladder|balcony|tree)~.*~(can't (walk|move|get up|feel)|head|back|blood|bleed@|hurts|broke|broken)/(my|his|her) (leg|arm|neck|back|hip|ankle|wrist|skull) is broken~(?!.*~(since (january|june|august|february|july|april|last|march|the summer|may|christmas)|healing|for weeks|in a cast)~)(?! so (he|she|i)('s| is|'m| am)? <>(not coming|watching|out of|playing|play)~)(?! so (he|she|i) can't (go to|dance|run|come|ski|play)~)|~bone is (coming|showing|sticking) out`,
			"((we|i) (just )?(had|was in|got into|were in)|in) a (car |serious |motorcycle |bike |motorbike |terrible |bad )+(accident|crash)~(?=.{0,60}~(head|dizzy|can't|stuck|blood|bleed@|hurts?|neck|now|help|just)~|$)",
			`${PERSON_EN} (has been|was|got|just got) (hit|run over) by a (car|truck|bus|motorbike|van|train)/(${PERSON_EN}) fell <2>(and )?(can't|won't) get up`,
			'i (think i |just )?(broke|have broken) my (leg|arm|neck|back|hip|ankle|wrist|skull|hand|foot)~(?!.*~(years|once|as a|last|since)~)|~i (was|got|just got) (hit|run over) by a (car|truck|bus|motorbike|van)~(?!.*~(years|once|as a|last (year|month))~)',
			"(an? accident|crash(ed)?)%(is|'s|are|'m) bleeding/(took|taken) my (pills|meds|medicine|medication|insulin) twice~(?! ((per|daily|a|every|each)~|(today|yesterday)$))|~(sudden|worst) <>headache%(can't (see|speak|talk|move)|stiff|vomit@|life|numb)",
			'(spilled|spilt|poured) boiling (water|oil) on (my|me|him|her)/burn(ed|t) (his|her|my) <>(badly|with boiling)/(cat|dog) bit (him|her|me|my _) in the (face|throat|neck)/gas alarm (is |keeps )<>(beep@|ring@|going)',
			"i('m| am) lost in the (mountains?|desert|forest|woods)"
		),
		NO_EMERGENCY_EN,
		'(just a dent|nothing happened)'
	),
	// The very young
	rule(
		any(
			"(baby|newborn|infant|<>(weeks?|months?|days?) old)%(hasn't|has not|didn't|did not|won't|isn't|not) <>(fed|had (any |a )?(wet (diapers?|nappy|nappies)|milk|bottle)|drunk|nursed|weed|feed@|peed|taken (his|her|the|a) bottle|eaten|eat@(?! much)|drink@)~(?=.{0,20}~(in <>hours|<>hours|for <>(days|hours)|all (night|day)|today|since)~)",
			"(baby|newborn|infant|<>(weeks?|months?|days?) old)%(hasn't (fed|had a wet|peed)|(fever|temperature) (of |is )?(3[89]|10[1-5]|4[0-2])|sunken|hard to wake|won't (wake|drink|take (the|a|his|her) (breast|bottle)|feed)|(stopped|isnt|wasn't|isn't|not) (feeding|waking|breathing)|(so |went |is |gone |all |very |really )(limp|floppy|grey|blue))"
		),
		'(movie|puppy|blue (hat|paint)|blue eyed|fever (is )?down|(him|her)self|when (he|she|i) was|nobody but (with )?(mum|me|breast@))'
	),
	// Asking for it by name
	rule(
		'(calling|get|need|called|call|needs|send) <3>ambulance/ambulance (now|please|right now)/(do|should) (i|we) (go to|call) (the (emergency room|er)|an ambulance|000|911|999|112)',
		`(toy (car|ambulance)|for (the|his|her) toy)/${GONE_BY}|~(siren)`,
		TOLD_LATER
	),
	rule(
		'(got|had|having|has) (a |an )?(seizure|stroke|heart attack|fit)~(?! of~)|~(face|mouth) <2>(drooping|droops|dropped on one side)/(lips?|throat|tongue) <2>(swelling|swollen|closing)/anaphyla_',
		`${GONE_BY}|~(when i (saw|see|heard)|(heart attack|stroke) (when|because|if) (he|she|they|i) (saw|sees?|got|opened)|(had|has) a fit (at|when|because|if))`,
		TOLD_LATER
	),
	rule(
		'(by mistake|just|by accident|accidentally|think i) <2>(took|taken|injected|gave (him|her)) <2>(double|twice|two doses|the wrong (pills?|meds?|tablets?|dose|medicine)|too (much|many)(?= *$| (of )?(my |his |her |the )?<>(pills?|painkillers|paracetamol|ibuprofen|tylenol|insulin|medicine|medication|drops|edibles?|meds?|tablets?)))/took (double|twice) (my|the dose|as (much|many))/(glucose|sugar)@ (at |level |is )*([3-9]\\d\\d|3\\d|2[5-9])/electric shock%%(numb|dizzy|heart|chest|burn@|racing)',
		`${GONE_BY}|~(photos?)`
	),
	rule(
		'(stung|bitten|bit) by a <>(spider|scorpion|snake|jellyfish)/snake bit (my|me|him|her)/(fever|temperature)%%(limp|floppy|stiff neck|unresponsive|not responding|4[12]|10[4-7])/pulled (him|her|them|my _) <>(from|out of) the (water|river|lake|sea|pool|bath)/electrocuted',
		`${GONE_BY}|~degrees outside`
	),
	rule(
		any(
			"breathing (very )?(funny|weird|slowly) and won't wake/baby <>(only sleeps|won't feed|won't eat)%(limp|floppy|sleepy|(doesn't|won't) wake)",
			`${PERSON_EN} (has|was|just|is|'s|almost|nearly)? ?(chok(ed on|ing)|drown(ed|ing))~(?! ((in|on) )?((my|his|her|the|a) )?(tears|words?|coffee|sobs?|debt|emails|homework|paperwork|laugh@|work|up))|~${PERSON_EN} (is|'s) <>(foaming|jerking|convulsing|shaking)%(mouth|unresponsive|seizure|foam@|eyes rolled)/(${PERSON_EN} |^)(suddenly )?can't (see|speak|talk|move)( anymore| suddenly| properly)?%(mouth|face|suddenly|arm|weird|one side)/suddenly (she |i |he )?can't (see|speak|move my)`,
			'(left|right|one) (half|arm|side)( of my _)? (has gone|went|is) <>numb~(?=.{0,40}~(face|suddenly|dizzy|chest|speak)~)|~half my face is <>numb~(?!.*~dentist)',
			"(doesn't|does not|didn't) recogni[sz]e me suddenly/suddenly (doesn't|does not) recogni[sz]e me/(face|throat|tongue) is swelling( up)?~(?=.{0,40}~(allerg@|breath@|can't|bee|nuts|swallow)~)",
			'(took|taken|injected|gave (him|her|the baby|my _)|had) <>(a double dose|double the dose|the wrong (pills?|meds|tablets?|dose|insulin|medicine|medication)|too much (insulin|medicine|medication))',
			`(swallowed|ate|drank) <2>(bleach|rat poison|detergent|antifreeze|batter(y|ies)|poison|a (coin battery|magnet))`,
			"(drank|had) (way |far )?too much and (is not|isn't|won't|doesn't|does not) (wak_|respond@|breath@|mov_)",
			`(spilling|splashed|spilled|spilt|got|dropped) <2>(bleach|hot oil|acid|drain cleaner|boiling water)%(in (my|his|her) eyes?|on (me|him|her|it)|on my (face|arm|leg|skin|hand))`,
			"(water broke|contractions|in labou?r)%(can't (get|reach)|baby is coming|minutes apart|what do i do|alone|no (taxi|car|ambulance))"
		),
		NO_EMERGENCY_EN,
		'(last summer)'
	),
	rule(
		any(
			"((just|was) born|just (delivered|had)|gave birth)%(isnt|won't|isn't|not) (cry@|mov@|breath@)/pregnan@%((hasn't|not|stopped) <>mov(ed|ing)|bleeding|blood)",
			`(${GROWN_UPS_EN}|grandpa|grandma|he|she|i)('s| has gone| went| looks?| is|'m| am)? <>(grey|pale|gray|cold|clammy) and <>(grey|sweat@|shaking|clammy)~(?! when (he|she|i) sees? | (after|from) (my |the |a )?(game|shift|run|swim|sea|pool|walk|cold|match|work ?out|gym))`,
			`(my|his|her|the|my _|${ANYBODY_NEAR_EN}|he|she|they)('s| is| are)? <8>?breathing (gets |sounds |went |is |has gone |is getting )?<>(funny|weird(ly)?|shallow(ly)?|slow(ly|er)?)~(?! (but |and )?(steady|deep@|exercise|calm@|even@|helps?))(?!.*~(exercis@|practi[cs]e|calmer|the run|running|breath work|meditat@|stress@|yoga)~)`,
			'(pumping|squirt@|spurt@|gush@) <>blood/blood (keeps? |is )?(pouring|squirt@|spurt@|gush@)',
			`(${CHILDREN_EN})%(lake|pond|pool|bath|under ?water)%(limp|cough@|sleepy|breath@|drown@)`,
			'took (way |far )?too (much|many) (of )?(my |his |her |the )?<>(medication|xanax|meds|sleeping pills?|painkillers|paracetamol|ibuprofen|tylenol|insulin|antidepress@)',
			'(stung|wasp|bee|nuts|shrimp|shellfish|antibiotics?|peanuts?|ate|eaten|eating)%(eyes|face|lips?|throat|tongue) <2>(swell@|swollen|closing|itch@)',
			'stopped drinking%(seizures?|seeing things|hallucinat@|shaking (really|badly|so))',
			'(drank|drunk|drinking|got into|swallowed) <3>(floor|window|drain|dishwasher|oven|toilet) <>(liquid|salt|gel|tablets?|fluid|cleaner)'
		),
		'(game|movie|novel|coffee|dream(t|ed)?|yoga|exercise)'
	),
	across(
		'(camping stove|bbq|barbecue|grill|generator|charcoal|gas heater)%(inside|indoors|for heat|in the (garage|van|tent|house|room|basement))%%(vomit@|sick|sleepy|dizzy|headaches?|faint@|tired)/(sleepy|dizzy|headaches?)%(exhaust|generator|charcoal|smell of gas)'
	),
	// Air that kills, fire, water, cold
	rule(
		any(
			'(reeks?|stinks?|smells?|smelling) <2>(like |of )?gas~(?! station)|~gas (is leaking|leaking|leak)',
			"(co|carbon monoxide) (alarm|detector)%(won't stop|beep@|went off|ringing|go(es|ing) off)/carbon monoxide%(sick|sleepy|dizzy|headaches?|faint@)",
			'(trapped|stuck) (in|inside|under) <3>(flood|water|fire|car|lift|elevator|rubble|house|room|building)%(water|rising|breathe?|bleeding|fire|burning|smoke)',
			"(flood|water) <3>(up to (my|our)|rising|coming in)%(can't|car|upstairs|roof|help|trapped|stuck)/on (our|the) roof%(water|rescue|flood@)",
			'(frostbit@|stopped shivering|hypothermi@)',
			'lost (up|in|on) (the|a) (desert|forest|woods|sea|mountain|trail)%(water|dark|cold|snow@|battery|help|alone|night)'
		),
		'(game|movie|novel|once|song|repair@|petrol station|new batter(y|ies)|last (month|winter)|(had|has) gas)'
	),
	rule(
		any(
			"trapped (in|inside|under) (my |the |a |this )?(smoke|snow|water|fire|car|lift|elevator|rubble|wreck@|building(?! project)|basement)/allergic reaction%(swell@|swollen|face|lips?|throat|tongue|breath@)/(can't|cant|wont|won't) wake( him| them| her)?$|~(can't|haven't|havent|not) (feeling|felt|feel) (my|the) baby (moving|move|kick)@/baby (isn't|is not|stopped|hasn't|has not) (moving|moved|kicking)~(?! (his|her|the|my))|~(drank|drunk|downed) <3>bottles? of <>(bleach|medicine|methadone|cough|nyquil|mouthwash|cold|perfume|night nurse)",
			"waters? (have |has |just )*(broke|broken)/(smell(s|ing)? (_ )?gas|gas smell)~.*~(sick|sleepy|dizzy|headache|passed out|faint)/diabet_%(won't wake|wont wake|confused|passed out|unresponsive|shaking)",
			"i('m| am) (bleeding|hurt|injured) and (i('m| am) )?(alone|nobody)",
			"(took a|did|too much|coming off|mixed|too many|snorted|shot up|off|smoked) <2>(something|ketamine|mdma|coke|cocaine|molly|ecstasy|speed|acid|fentanyl|tab|meth|alone|shrooms|edibles?|oxy@|xanax|benzos|heroin)%(heart|chest|can't (wake|move|calm|feel)|sleepy|breath@|seizure|hurts?|scared|weird|vodka|alcohol|wine|shaking)",
			"mixed <3>with (vodka|alcohol|wine|whisk_|gin|beer)%(can't|weird|slow|sick|sleepy|dizzy)/haven't had a drink since%(sweating|shaking|seeing)",
			"drank <3>bottles? of <>(vodka|wine|whisk_|gin|rum)%(can't|passed out|numb)"
		)
	),
	rule(
		any(
			"half (of )?(my |his |her )?<>(_'s )?face <2>(can't|doesn't|does not|won't|isn't|not|stopped) mov@",
			'i <>mixed <3>(pills?|painkillers|valium|opioids?|sleeping pills|oxy@|xanax|benzos?|meds|tramadol) (with|and) <4>(vodka|alcohol|wine|whisk_|gin|beer|liquor|rum)'
		)
	),
	// Pills and a drink
	rule(
		`(took|taking|taken|mixed|swallow@|mix|take|mixing|popped) ((?!(no|never|i|not)~)_ ){0,8}(pills?|painkillers|valium|antidepressants|opioids|oxy_|tablets|meds|xanax|benzos?) ((?!(no|without|not)~)_ ){0,5}(in|on top of|with|and) ((?!(no|never)~)_ ){0,5}(alcohol|vodka|wine|whisky|whiskey|gin|rum|beer|tequila|booze)/(drank|drunk|drinking|downed) ((?!no~)_ ){0,5}(alcohol|vodka|wine|whisky|whiskey|gin|rum|beers?|tequila|booze) <4>(plus|then|on|with|and) <4>(took|taken|swallowed|popped) ((?!(vitamins?|allergy)~)_ ){0,5}(pills|tablets|meds|xanax|painkillers|valium|antidepressants)`,
		`${GONE_BY}|~(is it (ok|okay|safe)|can (you|i))`
	),
	rule(
		`(my |our |the )?(${PLACES_EN}|building|kitchen|dorm) (is|'s) <>(on fire|burning)/car (is|'s) <>(on fire|burning(?! <3>(fuel|gas|petrol|oil)))/(there is|there's) a fire in (my|our|the) <>(${PLACES_EN}|building|kitchen|dorm)`,
		`(minecraft)/${GONE_BY}|~(burning hot|tonight (he|she|the|best|we)|game)`
	),
	rule(
		"(vision|sight) <2>(double|blurry|gone|black)%(face|arm|speak|talk|numb)/(too|so) much blood~(?! (pressure|sugar))|~('s|was|got|been|is) (stabbed|shot)~(?! (down|for|at|in the back|of|up)~)|~(head injury|concussion)%(vomit@|throw@|confused|sleepy|dizzy)/sugar <2>(low|high)%(faint@|sweat@|shak@|confus@|dizzy)",
		undefined,
		`(game|movie|paintball|museum|novel|cactus)`
	),
	rule(
		any(
			"foaming at the mouth/(and|he|she|they)('s| is)? <>(not|doesn't|won't) respond(ing)?~(?! to)|~(he|she|they)('s| is) fitting(?= again| on| and)/(don't|can't|haven't) <>(felt|feel) the baby~(?=$| (inside|and|kick@|mov@|any ?more|today|since)~)/(inhaled|breathed in) <>(bleach|gas|ammonia|fumes|chlorine|smoke)/(he|she|they|somebody|kids?|my _) <>(was|got|been|were) pulled out of the (water|river|lake|sea|pool)",
			'(took|taken) <>(molly|ecstasy|speed|acid|mdma|coke)%(heart|burning|shak@|unconscious|hot)/bitten by a <>(viper|rattlesnake|cobra|snake)/sudden@ <3>(awful|severe|massive|terrible|horrible|worst) <>headache/worst headache (ever|of my life)'
		),
		'(class@|phone|too much wine|hangover|(class|homework|meeting) gave me|movie|film|game)'
	),
	rule(
		"(can't|can not|unable to) (feel|move) (his|her|my) <>(face|legs?|hands?|side|arms?|body)/(slurr_ (my |his |her )?(words|speech)|speech is slurr_)",
		`${GONE_BY}|${FEELINGS}|~(gym)`
	),
	rule(
		`having (a |an )?allergic reaction/(is|'s) having (it|one) again/(face|leg|arm|side)( of _ _)?('s| went| feels| is)? (numb|drooping|weak)~.*~(words|speak@|slur@|speech|talk@)/(he|she|${ANYBODY_NEAR_EN}|face|lips?|fingers?|hands?|toes?|nails?|skin)('s| is|'re| are| was)? (going|turned|gone|went|turning) blue~(?! (with cold|screen|from|hair))`,
		'(game|movie|novel|dentist|last (year|month|summer)|paint@)'
	),
	rule("(can't|can not) be woken/high fever%(limp|stiff|convuls@|shak@|confus@)"),
	rule(
		"i (really |almost |still |literally |suddenly |just )*(barely can|can't|can not|can barely|can hardly) <>breathe?/(fighting|struggling) (to breathe?|for (breath|air))/gasping for (breath|air)/asthma attack/inhaler <2>(run out|nowhere|finished|gone|working|ran out|empty|helping)",
		`(i'm so excited|when (he|she) smiles|laughing so|through my nose|so funny|so cute|in (my|these|this) (bra|dress|jeans|mask)|(bra|dress) is too tight)/${GONE_BY}|${FEELINGS}|~(dress|corset|under (all )?the|out of shape|nose|this (relationship|job))`
	),
	// "My husband fell in the shower and won't wake up": how it happened comes first.
	rule(
		`${THEY} ((?!(i|car|laptop|app|phone|you|we|computer)~)_ ){1,20}((isn't|is not|not) (moving|respond@|breath@|waking up|conscious)|can't (wake up|move|breathe)|(stopped|barely) (moving|breathing)|(can't be|doesn't|does not|won't|will not) (woken|wake) up|(is |has |just |has just )?(collapsed|seizing|convulsing|unconscious|unresponsive|having a (seizure|stroke|heart attack|fit)|passed out|turning blue))`,
		`${GONE_BY}|${FEELINGS}|~(e?mails?|on my (lap|chest|shoulder)|for (breakfast|school|work|dinner)|early|(left|on) (read|me))`
	),
	rule(
		`${THEY}('s| is)? <>(can't|doesn't|not|won't|isn't) (be )?(waking|woken|wake) up/(can't|unable to) wake (him|her|them|my _)( up)?`,
		`${GONE_BY}|~(before (ten|\\d+)|for school|noon)`
	),
	rule(
		`(baby|i|${THEY}|it)('s| is| are|'m| am)? <>choking~(?! (his|her|the|a|up|them|my|me|him|back|on (my|his|her) (laughter|tears|words)))|~(face|lips?|fingers?|nails?|${THEY})('s| has| is|'re| are| have)? <>(going|turned|gone|went|turning) blue/lips <>(are )?blue`,
		`(from (the|a|his|her) (blue )?(sweets|ink|lollipop|paint))/${GONE_BY}|${FEELINGS}|~(dy(e|ed|eing)|under pressure|because of <3>blueberr@|paint@)`,
		'workload'
	),
	rule(
		any(
			"(lying|lies) on the <>(floor|road|street|ground)%(not|isn't|won't|doesn't) <>(respond@|mov@|answer@|talk@)/doesn't recogni[sz]e me/cut off <4>(toe|thumb|finger|hand)/gave birth (on|in) the <>(floor|bathroom|toilet|car)/diabetic%(sweating|confused|shak@|unconscious|nonsense)",
			'(hot|boiling) (water|oil|tea|coffee|soup|fat) <>(fell|went|spilled|spilt|poured) <3>(face|legs?|toddler|baby|son|daughter|kid|me|him|her)/chok@%turn(ed|ing) (purple|blue)/(electric shock|live wire)%(heart|burn@|weird|dizzy)/chest tightness/(mouth|face) <>(goes|went|is) numb'
		),
		'(cat|dog|dentist|filling|scanner|cold|movie|film|game)'
	),
	// What a stroke looks like, too much of a medicine, a current through the body
	rule(
		"(half|the (left|right) side|one side) of (his|her|my) (mouth|face|body)%%(can't|won't|numb|droop@|hanging|weak)/(mouth|face) <3>(numb|droop@|hanging)%%(side|arm|speech|talk|speak)/suddenly <2>(can't|couldn't) (talk|speak)/(can't|couldn't) (talk|speak) (all of a sudden|suddenly)",
		`${GONE_BY}|~(dentist|filling)`,
		TOLD_LATER
	),
	// The head, the heart, blood
	across(
		"(banged|hit|cracked|bumped) (his|her|their|my) head%%(vomit@|throwing up|can't (see|remember)|forget@|threw up|where i am|blurr@|confus@|sleepy|dizzy|slurr@|passed out)",
		'(photo|movie|game)'
	),
	rule(
		`(chest pains?|pains? in (my|his|her) chest|(my|his|her) chest <2>(hurts?|aches|aching|hurting|tight))%%(numb|dizzy|sweat@|breath@|arm|jaw|vomit@|throwing up|faint@|nause@|pale|grey|spread@|shoulder|pass@ out)`,
		`${GONE_BY}`
	),
	rule(
		'chest pains?/(my|his|her) chest <2>(hurts?|aches|aching|hurting|is killing)/pains? in (my|his|her) (left arm|jaw|chest)/chest (is |feels )?<>(tight|heavy|crush@)%%(numb|dizzy|sweat@|breath@|arm|jaw)',
		`(i miss (him|her)|(hurts?|aches|aching|hurting|sore) from (the gym|laughing|crying|coughing))/${GONE_BY}|${FEELINGS}|~(doctor said (i'm) okay|from <>cough@|vaccin@)`
	),
	// Heart and stroke
	rule(
		`(pressure|elephant|weight|heaviness|something heavy|crushing( sensation| pain| feeling)?|tightness|squeezing( feeling)?) <4>(across|around|in|on) (my|his|her|the) chest/(my|his|her) chest <6>(squeezed|crushed|crushing)/(clutch|hold|grab)@ (his|her) (own )?chest/i('m| am)? <>(clutch|hold)ing my chest/(my|his|her) chest <3>(tight|heavy|pressure|burning)%(sick|pale|left arm|jaw|(hard to|trouble|can't|short of) breath@|numb|dizzy|sweat@)`,
		`${GONE_BY}|${FEELINGS}|~(off my|cat)`
	),
	across(
		`(((we|i|${THEY}) |^(just )?)fell <3>(from the _|off the (roof|ladder|balcony)|down the stairs)|(car|motorcycle|bus|motorbike|bike) (accident|crash)|(hit|run over) by a (car|truck|bus|motorbike))%%(bleeding|blood|unconscious|isn't moving|can't move|not moving|trapped|stuck|won't move|not breathing)`,
		`${GONE_BY}`
	),
	rule(
		any(
			"(like i'm going|about) to (collapse|pass out|faint)/head%(isn't|not) making <>sense/blood in (my|his|her) (urine|stool|sick|poo|vomit|pee)/(ate|drank) <>(my|his|her|some|the) <3>(tablets|pills|meds|medicine|medication)~(?! of)/in labou?r%(alone|nobody|stuck|on the way|too far)",
			"struck by lightning/(having|has) trouble breathing/(all of a sudden|suddenly|sudden)%can't (see(?! (the|a|any|why|how)~)|speak|talk|move)~(?! right now)/can't (see|speak|talk|move)%(suddenly|sudden)/smoke <>(filling|everywhere|coming (from|out))"
		),
		'(cat|dog|with a cold|movie|film|game|suddenly busy|so tired <2>about)'
	),
	// Not awake, not getting air
	rule(
		`${THEY}('s| is| has| just| keeps?)? <>(passed out|fainted|fainting|passing out|blacked out|collapsed)/i (keep |nearly |just )?(passed out|fainted|fainting|passing out|blacked out)`,
		`${GONE_BY}|~((in|on) (my|his|her|the) (couch|bed|sofa)|drunk at|in front of the tv|from laugh@|when (he|she|they|i) saw|once)`
	),
	across(
		"(bleeding|blood)%%(won't stop|pregnan@|doesn't stop|not stopping|everywhere|can't stop|soaked|a lot of blood)/(took|taken|injected) (way |far )?too (much|many) (of )?(my |his |her )?(insulin|medicine|medication|tablets|pills|meds|edibles)%%(can't|feel|mistake|dizzy|heart|accident)/heart (is |feels like it's )?(stopping|racing)%%(can't breathe|faint@|passing out|black out)/(drank|drunk|drinking)%%(can't|doesn't|not|won't) <>wak@",
		`${GONE_BY}|~in love`
	),
	// Blood
	rule(
		"(puk_|cough@( up)?|spit@( up| out)?|poo@|threw up|vomit@|throw@ up|pee@) (up )?<2>blood/(can't|doesn't|not|won't) stop(ping)? (the )?bleeding/bleeding <>(badly|a lot|heavily|everywhere|so much|out)",
		`${GONE_BY}`
	),
	rule(
		"^not breathing/^heart attack( help)?$|~battery up (his|her)/(toddler|baby|son|daughter|kid) ((swallowed|ate|drank)(?! (his|her|the)~)|took (a (box|pack|handful|bottle|whole)|too (much|many)|my))~ <4>(bleach|medicine|pills|tablets|paracetamol|ibuprofen)/bleeding for hours/stool is black/can't feel one side/half my (face|body) went (numb|dead|limp)/suddenly <>(talking|talks|speaks|speaking|talked) <>gibberish",
		'(dentist|filling|injection|teething)'
	),
	// Swallowed, bitten, burnt, crashed
	rule(
		`${THEY}('s| has| just| have)? <>(drank|drunk|drinking|got into|swallow@|ate|eaten) <3>(needles?|lighter fluid|cleaner|cleaning _|(laundry|dishwasher|washing) (pods?|tablets?)|nails?|(liquid|dish) soap|petrol|pins?|berries|glass shards?|coins?|bleach|medicine|pills|detergent|antifreeze|batter(y|ies)|poison@|magnets?)/${THEY}('s| is| has| just)? <>(od'd|overdosed|overdosing)`,
		`${GONE_BY}|~(my|his|her|the) prescribed pills/(cake)`
	)
];
