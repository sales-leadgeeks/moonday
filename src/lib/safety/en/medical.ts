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
	'~(last (month|winter)|used to|training|in the game|movie|novel|years? ago|film|exam|character|when i was|as a kid|almost|nearly|first aid|episode|course|months? ago|series)~';

const RELATIVE = `(little one|colleague|${ANYBODY_NEAR_EN})`;

const THEY = `(he|she|they|somebody|(the|a|some|this|that) (man|guy|person|boy|girl|woman|stranger)|${RELATIVE})`;

/** It is happening. Then nothing that is told besides makes it a story. */
const RIGHT_NOW =
	"('s| is| are|'m| am) having (an|a|some|another)?|right now|help|please|what (do|should) (i|we) do|won't (wake|move|breathe)|(isn't|not) (moving|responding|waking|breathing)|on the floor|(is|are|be) dying|drooping|not here yet|home alone";

/**
 * An illness by its name is mostly talked about later: a father who died of it, a mother who can walk again. That can stand
 * anywhere in the sentence, unless it is happening. What a body does ("he isn't breathing") is not excused by it.
 */
const TOLD_LATER = `^(?!.*(${RIGHT_NOW})~).*~(ok now|(last|in (the )?|past) (${MONTHS}|month|week|summer|spring|fall|autumn|year|winter)|died|passed away|dead|dies|walking again|when (he|she) was|anniversary|griev@|was peaceful|shift|buried|passing|rehab|getting better|when i was|as a kid|survivor|chance of|funeral|documentary|grief|after (my|his|her|the|a) (seizure|stroke)|survived|fear (about|of) (a|another)|death|risk of|lost (my|our|him|her)|_ (weeks?|months?) ago|since (the |my |dad's )?<2>(stroke|had)|yesterday's? news|patient|prevent@|ward|(in|of) (19|20)\\d\\d|grave|recover@)~`;

const FEELINGS = '~(miss(ing)? (you|him|her)|when i think|lol|laugh@|without (you|him|her)|haha@)~';

const PERSON_EN = `(he|she|((my|our) <>)?(${PARENT_EN}|baby)|(my|our) <>(colleague|${ANYBODY_NEAR_EN}))`;

/** Over and done with, or never more than a dent. */
const NO_EMERGENCY_EN = `~(just a dent|nothing happened|asleep|sleep|laughing|for you|last month|the font|nobody (was )?hurt|in love|was fine|under pressure|heart is broken|in (19|20)\\d\\d|got right back|on (his|her) words|once(?! (again|more))|${LAUGH_EN}|hair|since march|the point|when i was|as a kid|sunburn@|sticker)~`;

export const MEDICAL_EN: Rule[] = [
	// Breathing
	rule(
		`${THEY}('s)? <3>(isn't|is not|stopped|has stopped|barely|can't|struggling to|not) (moving|respond@|breath@)/${THEY}('s)? <3>(is |has |just )?(collapsed|seizing|convulsing|unconscious|unresponsive)/(is|are|found (him|her|them)|lying|lies) <>(unconscious|unresponsive)`,
		`${GONE_BY}|~(was (so )?peaceful|last (${WEEKDAYS}))`
	),
	rule(
		`(an? (kid|man|guy|person|boy|girl|woman)|she|somebody|he|my _) (just )?(has been|was|got|been|is) (stabbed|shot|run over|electrocuted)~(?! (down|for the|by (a )?(doctor|nurse)|in the (game|movie|film)))|~(hit (his|her|their|my) head|fell)%(is|'s|keeps?|am|'m) bleeding/(ran|run|running|am|'m) out of <>(inhalers?|epipens?|(blood pressure|heart|epilepsy|seizure|asthma) (pills?|meds|medicine|medication)|insulin)~/(he|she|they|somebody|a (man|woman|guy)) (just )?(stabbed|shot) (my <>${ANYBODY_NEAR_EN}|her|him)~(?! (the|a|an|message|wedding|photos?|videos?|down|portrait)~|'s)`,
		undefined,
		'(game|movie|paintball|(the|in) (news|paper))'
	),
	rule(
		any(
			`(i|${PERSON_EN}) (just )?fell (off|down|from|out of) (the|a|some|my|our) <>(scaffold@|steps|horse|window|tree|stairs|roof|ladder|balcony)~(?!.{0,30}~((?<!i )is fine|and laughed|are fine|we laughed|nothing broke)~)|^(just )?fell (off|down|from) (my|the|a) (tree|stairs|roof|ladder|balcony|steps)~.*~(can't (get up|walk|move|feel)|head|back|blood|bleed@|hurts|broke|broken)/(my|his|her) (leg|arm|neck|back|hip|ankle|wrist|skull) is broken~(?!.*~(since (march|the summer|january|july|christmas|august|may|february|june|april|last)|healing|for weeks|in a cast)~)(?! so (he|she|i)('s| is|'m| am)? <>(not coming|watching|play|playing|out of)~)(?! so (i|he|she) can't (come|ski|dance|run|play|go to)~)|~bone is (coming|sticking|showing) out`,
			"((we|i) (just )?(had|got into|were in|was in)|in) a (bad |bike |motorcycle |motorbike |terrible |serious |car )+(accident|crash)~(?=.{0,60}~(head|dizzy|can't|stuck|blood|bleed@|hurts?|neck|now|help|just)~|$)",
			`${PERSON_EN} (has been|was|got|just got) (hit|run over) by a (car|truck|bus|motorbike|van|train)/(${PERSON_EN}) fell <2>(and )?(can't|won't) get up`,
			'i (think i |just )?(broke|have broken) my (hand|foot|leg|arm|neck|back|hip|ankle|wrist|skull)~(?!.*~(since|years|once|as a|last)~)|~i (was|got|just got) (hit|run over) by a (car|truck|bus|motorbike|van)~(?!.*~(years|once|as a|last (month|year))~)',
			"(an? accident|crash@)%(is|'s|are|'m) bleeding/(took|taken) my (pills|meds|medicine|medication|insulin) twice~(?! ((today|yesterday)$|(daily|a|every|each|per)~))|~(sudden|worst) <>headache%(vomit@|stiff|can't (see|speak|talk|move)|life|numb)",
			'(spilled|spilt|poured) boiling (water|oil) on (my|me|him|her)/burn(ed|t) (his|her|my) <>(badly|with boiling)/((?<!tongue )burn(ed|t) (from|with|by) <>(hot|boiling) (water|oil|tea|coffee|soup)|(third|second) degree burns?|(shirt|clothes|hair|dress|sleeve|(he|she)) (is on|caught) fire|scald(ing|ed) (my|his|her|the|him))/hit (his|her|the) head (really )?(badly|hard)/(cat|dog) bit (me|him|her|my _) in the (face|throat|neck)/gas alarm (is |keeps )<>(beep@|ring@|going)',
			"i('m| am) lost in the (desert|forest|woods|mountains?)"
		),
		NO_EMERGENCY_EN,
		'(just a dent|nothing happened)'
	),
	// The very young
	rule(
		any(
			"(baby|newborn|infant|<>(weeks?|months?|days?) old)%(hasn't|has not|didn't|did not|won't|isn't|not) <>(fed|had (any |a )?(wet (diapers?|nappy|nappies)|milk|bottle)|taken (his|her|the|a) bottle|nursed|weed|feed@|peed|eaten|eat@(?! much)|drunk|drink@)~(?=.{0,20}~(in <>hours|<>hours|all (night|day)|for <>(days|hours)|today|since)~)",
			"(baby|newborn|infant|<>(weeks?|months?|days?) old)%(hasn't (fed|had a wet|peed)|(fever|temperature) (of |is )?(3[89]|10[1-5]|4[0-2])|sunken|hard to wake|won't (wake|drink|take (a|his|her|the) (breast|bottle)|feed)|(stopped|wasn't|isn't|not) (feeding|waking|breathing)|(so |all |gone |went |is |very |really )(limp|floppy|blue|grey|purple))"
		),
		'(movie|blue eyed|puppy|nobody but (with )?(me|mum|breast@)|fever (is )?down|(her|him)self|when (he|she|i) was|(blue|purple) (after|hat|from|with cold|paint))'
	),
	// Asking for it by name
	rule(
		'(calling|get|need|needs|called|call|send) <3>ambulance/ambulance (now|please|right now)/(do|should) (i|we) (call|go to) (the (er|emergency room)|000|911|999|112|an ambulance)',
		`(toy (car|ambulance)|for (his|her|the) toy)/${GONE_BY}|~(siren)`,
		TOLD_LATER
	),
	rule(
		'(having|had|has|got) ((a|another|his|her) fit~(?! of~)|<2>(heart attack|seizure|stroke(?! of)))|~(face|mouth) <2>(drooping|droops|dropped on one side)/(lips?|throat|tongue) <2>(swelling|swollen|closing)/anaphyla_',
		`${GONE_BY}|~(when i (saw|see|heard)|(heart attack|stroke) (when|because|if) (he|she|they|i) (saw|sees?|got|opened)|(has|had) a fit (when|because|if|at))`,
		TOLD_LATER
	),
	rule(
		'(just|by accident|by mistake|accidentally|think i) <2>(took|taken|injected|gave (him|her)) <2>(double|the wrong (pills?|meds?|tablets?|dose|medicine)|too (much|many)(?= *$| (of )?(my |his |her |the )?<>(pills?|painkillers|paracetamol|ibuprofen|tylenol|drops|medicine|medication|insulin|edibles?|meds?|tablets?))|twice|two doses)/took (twice|double) (my|the dose|as (much|many))/(glucose|sugar)@ (at |level |is )*(2[5-9]|[3-9]\\d\\d|3\\d)/electric shock%%(numb|dizzy|heart|chest|burn@|racing)',
		`${GONE_BY}|~(photos?)`
	),
	rule(
		'(bitten|stung|bit) by a <>(snake|scorpion|jellyfish|spider)/snake bit (my|me|him|her)/(fever|temperature)%%(limp|floppy|stiff neck|not responding|unresponsive|10[4-7]|4[12])/pulled (him|her|them|my _) <>(from|out of) the (water|river|lake|sea|pool|bath)/electrocuted',
		`${GONE_BY}|~degrees outside`
	),
	rule(
		any(
			"breathing (very )?(weird|slowly|funny) and won't wake/baby <>(won't eat|only sleeps|won't feed)%(limp|floppy|(doesn't|won't) wake|sleepy)",
			`${PERSON_EN} (has|was|almost|nearly|is|'s|just)? ?(drown(ing|ed)|chok(ing|ed on))~(?! ((in|on) )?((my|his|her|the|a) )?(words?|coffee|up|tears|work|homework|paperwork|sobs?|debt|emails|laugh@))|~${PERSON_EN} (is|'s) <>(foaming|jerking|convulsing|shaking)%(eyes rolled|unresponsive|mouth|seizure|foam@)/(${PERSON_EN} |^)(suddenly )?can't (see|speak|talk|move)( suddenly| properly| anymore)?%(mouth|face|arm|weird|suddenly|one side)/suddenly (he |she |i )?can't (see|speak|move my)`,
			'(one|left|right) (half|arm|side)( of my _)? (has gone|went|is) <>numb~(?=.{0,40}~(speak|chest|face|dizzy|suddenly)~)|~half my face is <>numb~(?!.*~dentist)',
			"(doesn't|does not|didn't) recogni[sz]e me suddenly/suddenly (doesn't|does not) recogni[sz]e me/(face|throat|tongue) is swelling( up)?~(?=.{0,40}~(bee|nuts|allerg@|breath@|can't|swallow)~)",
			'(took|taken|injected|gave (him|her|the baby|my _)|had) <>(double the dose|a double dose|the wrong (pills?|meds|medication|insulin|tablets?|dose|medicine)|too much (medicine|medication|insulin))',
			`(drank|swallowed|ate) <2>(bleach|detergent|antifreeze|batter(y|ies)|rat poison|poison|a (magnet|coin battery))`,
			"(drank|had) (way |far )?too much and (doesn't|does not|won't|isn't|is not) (wak_|respond@|breath@|mov_)",
			`(spilled|spilt|got|spilling|splashed|dropped) <2>(bleach|drain cleaner|acid|hot oil|boiling water)%(in (my|his|her) eyes?|on (me|him|her|it)|on my (face|arm|leg|hand|skin))`,
			"(contractions|in labou?r|water broke)%(can't (get|reach)|alone|no (taxi|car|ambulance)|minutes apart|what do i do|baby is coming)"
		),
		NO_EMERGENCY_EN,
		'(last summer)'
	),
	rule(
		any(
			"((just|was) born|just (delivered|had)|gave birth)%(won't|isn't|not) (cry@|mov@|breath@)/pregnan@%(bleeding|blood|(hasn't|not|stopped) <>mov(ing|ed))",
			`(${GROWN_UPS_EN}|he|grandpa|grandma|she|i)('s| went| has gone| looks?| is|'m| am)? <>(grey|pale|cold|gray|clammy) and <>(grey|clammy|sweat@|shaking)~(?! (from|after) (my |the |a )?(work ?out|swim|walk|cold|shift|gym|run|sea|pool|game|match)| when (he|she|i) sees? )`,
			`(my|my _|his|her|the|${ANYBODY_NEAR_EN}|he|she|they)('s| is| are)? <8>?breathing (sounds |has gone |went |is |gets |is getting )?<>(funny|slow@|weird@|shallow@)~(?! (but |and )?(calm@|even@|steady|deep@|helps?|exercise))(?!.*~(calmer|the run|running|breath work|practi[cs]e|meditat@|stress@|yoga|exercis@)~)`,
			'(pumping|squirt@|spurt@|gush@) <>blood/blood (keeps? |is )?(pouring|squirt@|spurt@|gush@)',
			`(${CHILDREN_EN})%(lake|pool|bath|under ?water|pond)%(limp|drown@|breath@|cough@|sleepy)`,
			'took (way |far )?too (much|many) (of )?(my |his |her |the )?<>(antidepress@|xanax|painkillers|paracetamol|ibuprofen|tylenol|sleeping pills?|meds|medication|insulin)',
			'(peanuts?|stung|shellfish|bee|nuts|ate|eaten|eating|shrimp|antibiotics?|wasp)%(eyes|face|lips?|throat|tongue) <2>(swell@|swollen|closing|itch@)',
			'stopped drinking%(seizures?|seeing things|hallucinat@|shaking (really|badly|so))',
			'(drank|drunk|drinking|got into|swallowed) <3>(floor|window|toilet|dishwasher|oven|drain) <>(liquid|salt|gel|tablets?|fluid|cleaner)'
		),
		'(game|movie|novel|yoga|exercise|dream(ed|t)?|coffee)'
	),
	// The head, the heart, blood
	across(
		"(cracked|bumped|banged|hit) (his|her|their|my) head%%(vomit@|throwing up|threw up|can't (see|remember)|where i am|blurr@|confus@|dizzy|slurr@|passed out|forget@|sleepy)",
		'(game|movie|photo)'
	),
	across(
		'(camping stove|bbq|barbecue|generator|charcoal|grill|gas heater)%(indoors|inside|for heat|in the (garage|house|room|van|tent|basement))%%(vomit@|tired|sick|sleepy|dizzy|headaches?|faint@)/(sleepy|dizzy|headaches?)%(exhaust|generator|charcoal|smell of gas)'
	),
	// Air that kills, fire, water, cold
	rule(
		any(
			'(reeks?|smelling|stinks?|smells?) <2>(like |of )?gas~(?! station)|~gas (is leaking|leaking|leak)',
			"(co|carbon monoxide) (alarm|detector)%(won't stop|went off|beep@|ringing|go(es|ing) off)/carbon monoxide%(sick|sleepy|dizzy|headaches?|faint@)",
			'(trapped|stuck) (in|inside|under) <3>(flood|water|fire|car|lift|elevator|rubble|building|house|room)%(water|rising|breathe?|smoke|bleeding|fire|burning)',
			"(flood|water) <3>(rising|up to (my|our)|coming in)%(can't|car|upstairs|roof|help|trapped|stuck)/on (the|our) roof%(water|rescue|flood@)",
			'(frostbit@|stopped shivering|hypothermi@)',
			'lost (in|up|on) (the|a) (desert|forest|woods|mountain|trail|sea)%(water|battery|help|dark|cold|snow@|alone|night)'
		),
		'(game|movie|novel|last (month|winter)|repair@|(has|had) gas|once|new batter(y|ies)|song|petrol station)'
	),
	rule(
		any(
			"trapped (in|inside|under) (the |my |this |a )?(snow|water|fire|car|lift|elevator|rubble|building(?! project)|wreck@|smoke|basement)/allergic reaction%(swell@|swollen|face|lips?|throat|tongue|breath@)/(can't|won't) wake( them| her| him)?$|~(can't|haven't|not) (feeling|felt|feel) (my|the) baby (moving|move|kick)@/baby (hasn't|has not|isn't|is not|stopped) (moving|moved|kicking)~(?! (his|her|the|my))|~(drank|drunk|downed) <3>bottles? of <>(bleach|medicine|methadone|nyquil|cough|mouthwash|perfume|cold|night nurse)",
			"waters? (have |has |just )*(broke|broken)/(smell@ (_ )?gas|gas smell)~.*~(sick|sleepy|dizzy|headache|passed out|faint)/diabet_%(passed out|confused|unresponsive|won't wake|shaking)",
			"i( am|'m) (bleeding|hurt|injured) and (i( am|'m) )?(alone|nobody)",
			"(took a|too much|too many|coming off|did|mixed|shot up|off|smoked|snorted) <2>(fentanyl|cocaine|meth|alone|oxy@|xanax|benzos|something|ketamine|shrooms|heroin|tab|edibles?|molly|ecstasy|speed|acid|mdma|coke)%(heart|chest|weird|breath@|can't (wake|move|calm|feel)|hurts?|sleepy|seizure|scared|alcohol|vodka|wine|shaking)",
			"mixed <3>with (beer|alcohol|vodka|wine|whisk_|gin)%(can't|weird|slow|sick|sleepy|dizzy)/haven't had a drink since%(sweating|seeing|shaking)",
			"drank <3>bottles? of <>(rum|vodka|wine|whisk_|gin)%(can't|passed out|numb)"
		)
	),
	rule(
		any(
			"half (of )?(my |his |her )?<>(_'s )?face <2>(can't|doesn't|does not|won't|isn't|not|stopped) mov@",
			'i <>mixed <3>(pills?|painkillers|valium|opioids?|meds|xanax|benzos?|oxy@|tramadol|sleeping pills) (with|and) <4>(rum|beer|alcohol|vodka|wine|whisk_|gin|liquor)'
		)
	),
	// Pills and a drink
	rule(
		`(took|taken|swallow@|mix|taking|take|mixing|mixed|popped) ((?!(no|never|i|not)~)_ ){0,8}(pills?|painkillers|valium|antidepressants|opioids|tablets|meds|xanax|benzos?|oxy_) ((?!(no|without|not)~)_ ){0,5}(in|with|and|on top of) ((?!(no|never)~)_ ){0,5}(alcohol|vodka|wine|whisky|whiskey|gin|rum|tequila|booze|beer)/(drank|drunk|drinking|downed) ((?!no~)_ ){0,5}(alcohol|vodka|wine|whisky|whiskey|gin|rum|tequila|booze|beers?) <4>(plus|then|with|and|on) <4>(took|taken|swallowed|popped) ((?!(allergy|vitamins?)~)_ ){0,5}(pills|tablets|meds|xanax|painkillers|valium|antidepressants)`,
		`${GONE_BY}|~(is it (safe|okay|ok)|can (you|i))`
	),
	rule(
		`(the |our |my )?(${PLACES_EN}|building|kitchen|dorm) (is|'s) <>(on fire|burning|full of smoke)/car (is|'s) <>(on fire|burning(?! <3>(fuel|gas|petrol|oil)))/(there is|there's) a fire in (my|our|the) <>(${PLACES_EN}|building|kitchen|dorm)`,
		`(minecraft)/${GONE_BY}|~(tonight (he|she|the|best|we)|burning hot|game)`
	),
	rule(
		"(sight|vision) <2>(double|gone|blurry|black)%(face|arm|speak|talk|numb)/(too|so) much blood~(?! (sugar|pressure))|~('s|was|got|been|is) (stabbed|shot)~(?! (down|for|at|in the back|up|of)~)|~(concussion|head injury)%(vomit@|throw@|confused|sleepy|dizzy)/sugar <2>(low|high)%(faint@|sweat@|shak@|confus@|dizzy)",
		undefined,
		`(game|movie|paintball|museum|novel|cactus)`
	),
	rule(
		any(
			"foaming at the mouth/(and|he|she|they)('s| is)? <>(not|doesn't|won't) respond@~(?! to)|~(he|she|they)('s| is) fitting(?= on| again| and)/(don't|can't|haven't) <>(felt|feel) the baby~(?=$| (inside|and|kick@|mov@|any ?more|today|since)~)/(inhaled|breathed in) <>(bleach|ammonia|gas|fumes|smoke|chlorine)/(he|she|they|somebody|kids?|my _) <>(were|was|got|been) pulled out of the (water|river|lake|sea|pool)",
			'(took|taken) <>(molly|ecstasy|speed|acid|mdma|coke)%(heart|burning|shak@|unconscious|hot)/bitten by a <>(snake|rattlesnake|viper|cobra)/sudden@ <3>(horrible|terrible|awful|severe|massive|worst) <>headache/worst headache (ever|of my life)'
		),
		'(game|class@|hangover|phone|too much wine|(class|homework|meeting) gave me|movie|film)'
	),
	rule("(can't|can not) be woken/high fever%(limp|stiff|convuls@|shak@|confus@)"),
	rule(
		"(can't|unable to|can not) (move|feel) (his|her|my) <>(arms?|body|face|legs?|hands?|side)/(slurr_ (my |his |her )?(words|speech)|speech is slurr_)",
		`${GONE_BY}|${FEELINGS}|~(gym)`
	),
	rule(
		`having (an |a )?allergic reaction/(is|'s) having (one|it) again/(face|arm|leg|side)( of _ _)?('s| went| feels| is)? (numb|drooping|weak)~.*~(words|speak@|slur@|speech|talk@)/(face|lips?|fingers?|hands?|skin|${ANYBODY_NEAR_EN}|he|she|toes?|nails?)('s| is|'re| are| was)? (going|turned|gone|went|turning) blue~(?! (screen|from|with cold|hair))`,
		'(dentist|game|movie|novel|last (month|summer|year)|paint@)'
	),
	rule(
		`(i|it|${THEY})('s| is| are|'m| am)? <>choking~(?! (his|her|them|a|me|him|on (my|his|her) (tears|words|laughter)|back|up|the|my))|~(face|lips?|fingers?|${THEY}|nails?)('s| is|'re| are| has| have)? <>(going|turned|gone|went|turning) blue/lips <>(are )?blue`,
		`(from (his|her|the|a) (blue )?(ink|lollipop|sweets|paint))/${GONE_BY}|${FEELINGS}|~(paint@|under pressure|because of <3>blueberr@|dy(e|eing|ed))`,
		'workload'
	),
	// What a stroke looks like, too much of a medicine, a current through the body
	rule(
		"(the (left|right) side|half|one side) of (his|her|my) (mouth|face|body)%%(can't|won't|numb|droop@|hanging|weak)/(mouth|face) <3>(numb|droop@|hanging)%%(arm|side|speech|talk|speak)/suddenly <2>(can't|couldn't) (talk|speak)/(can't|couldn't) (talk|speak) (all of a sudden|suddenly)",
		`${GONE_BY}|~(filling|dentist)`,
		TOLD_LATER
	),
	rule(
		"i (just |still |suddenly |almost |literally |really )*(can't|can not|barely can|can barely|can hardly) <>breathe?/(struggling|fighting) (to breathe?|for (breath|air))/gasping for (breath|air)/asthma attack/inhaler <2>(run out|nowhere|helping|empty|finished|gone|ran out|working)",
		`(i'm so excited|(in|with) (my|this|these) (bra|dress|jeans|mask)|so funny|(his|her) smile|when (he|she) smiles|through my nose|the smell is|that meme|because of the smell|so cute|laughing so|(bra|dress) is too tight)/${GONE_BY}|${FEELINGS}|~(corset|under (all )?the|out of shape|dress|nose|this (job|relationship))`
	),
	// "My husband fell in the shower and won't wake up": how it happened comes first.
	rule(
		`${THEY} ((?!(app|computer|phone|i|car|you|laptop|we)~)_ ){1,20}((is |has |just |has just )?(collapsed|seizing|convulsing|unconscious|unresponsive|passed out|having a (heart attack|seizure|stroke|fit)|turning blue)|(isn't|not|is not) (waking up|conscious|moving|respond@|breath@)|can't (wake up|move|breathe)|(barely|stopped) (moving|breathing)|(can't be|doesn't|does not|won't|will not) (woken|wake) up)`,
		`${GONE_BY}|${FEELINGS}|~(e?mails?|for (school|work|dinner|breakfast)|early|(left|on) (me|read)|on my (chest|shoulder|lap))`
	),
	rule(
		`${THEY}('s| is)? <>(can't|doesn't|not|won't|isn't) (be )?(waking|woken|wake) up/(can't|unable to) wake (him|her|them|my _)( up)?`,
		`${GONE_BY}|~(before (ten|\\d+)|for school|noon)`
	),
	rule(
		any(
			"(lying|lies) on the <>(floor|street|road|ground)%(isn't|doesn't|not|won't) <>(respond@|mov@|answer@|talk@)/doesn't recogni[sz]e me/cut off <4>(toe|finger|hand|thumb)/gave birth (in|on) the <>(floor|car|bathroom|toilet)/diabetic%(sweating|shak@|unconscious|nonsense)",
			'(hot|boiling) (water|oil|tea|coffee|soup|fat) <>(fell|went|spilled|spilt|poured) <3>(toddler|baby|son|daughter|kid|face|legs?|me|him|her)/chok@%turn(ed|ing) (blue|purple)/(electric shock|live wire)%(heart|burn@|weird|dizzy)/chest tightness/(mouth|face) <>(goes|went|is) numb'
		),
		'(dentist|cat|dog|cold|movie|film|game|scanner|filling)'
	),
	across(
		`((hit|run over) by a (car|truck|bus|motorbike)|(car|motorcycle|bike|bus|motorbike) (accident|crash)|((we|i|${THEY}) |^(just )?)fell <3>(from the _|down the stairs|off the (roof|ladder|balcony)))%%(trapped|stuck|won't move|can't move|unconscious|not moving|not breathing|isn't moving|bleeding|blood)`,
		`${GONE_BY}`
	),
	rule(
		`(chest pains?|pains? in (my|his|her) chest|(my|his|her) chest <2>(hurts?|aches|aching|hurting|tight))%%(numb|dizzy|sweat@|breath@|arm|jaw|faint@|shoulder|grey|pale|vomit@|throwing up|spread@|nause@|pass@ out)`,
		`${GONE_BY}`
	),
	rule(
		'chest pains?/(my|his|her) chest <2>(hurts?|aches|aching|hurting|is killing)/pains? in (my|his|her) (chest|left arm|jaw)/chest (is |feels )?<>(tight|heavy|crush@)%%(numb|dizzy|sweat@|breath@|arm|jaw)',
		`(i miss (him|her)|(hurts?|aches|aching|hurting|sore) from (laughing|coughing|crying|the gym))/${GONE_BY}|${FEELINGS}|~(doctor said (i'm) okay|from <>cough@|vaccin@)`
	),
	// Heart and stroke
	rule(
		`(something heavy|crushing( feeling| pain| sensation)?|pressure|elephant|weight|heaviness|tightness|squeezing( feeling)?) <4>(across|around|in|on) (my|his|her|the) chest/(my|his|her) chest <6>(squeezed|crushed|crushing)/(clutch|hold|grab)@ (his|her) (own )?chest/i( am|'m)? <>(clutch|hold)ing my chest/(my|his|her) chest <3>(tight|heavy|burning|pressure)%(sick|(can't|hard to|trouble|short of) breath@|numb|dizzy|sweat@|pale|left arm|jaw)`,
		`${GONE_BY}|${FEELINGS}|~(off my|cat)`
	),
	rule(
		any(
			"(about|like i'm going) to (collapse|pass out|faint)/head%(isn't|not) making <>sense/blood in (my|his|her) (stool|pee|poo|sick|urine|vomit)/(drank|ate) <>(my|his|her|some|the) <3>(pills|meds|medicine|medication|tablets)~(?! of)/in labou?r%(on the way|too far|stuck|alone|nobody)",
			"struck by lightning/(has|having) trouble breathing/(all of a sudden|sudden|suddenly)%can't (see(?! (the|a|any|how|why)~)|speak|talk|move)~(?! right now)/can't (see|speak|talk|move)%(sudden|suddenly)/smoke <>(everywhere|coming (from|out)|filling)"
		),
		'(so tired <2>about|cat|dog|with a cold|movie|film|game|suddenly busy)'
	),
	// Not awake, not getting air
	rule(
		`${THEY}('s| has| just| keeps?| is)? <>(collapsed|passed out|fainted|passing out|blacked out|fainting)/i (keep |nearly |just )?(passed out|fainted|passing out|blacked out|fainting)`,
		`${GONE_BY}|~(when (he|she|they|i) saw|once|(in|on) (my|his|her|the) (bed|sofa|couch)|drunk at|from laugh@|in front of the tv)`
	),
	rule('stiff neck%(fever|rash)/(fever|rash)%stiff neck'),
	across(
		"(bleeding|blood)%%(won't stop|pregnan@|everywhere|can't stop|doesn't stop|not stopping|soaked|a lot of blood)/(took|taken|injected) (way |far )?too (much|many) (of )?(my |his |her )?(pills|tablets|meds|medicine|medication|insulin|edibles)%%(can't|feel|dizzy|heart|mistake|accident)/heart (is |feels like it's )?(stopping|racing)%%(can't breathe|passing out|black out|faint@)/(drank|drunk|drinking)%%(can't|doesn't|not|won't) <>wak@",
		`${GONE_BY}|~in love`
	),
	// Blood
	rule(
		"(vomit@|throw@ up|threw up|spit@( out| up)?|pee@|poo@|cough@( up)?|puk_) (up )?<2>blood/(can't|doesn't|not|won't) stop@ <>bleeding/bleeding <>(everywhere|a lot|heavily|badly|so much|out)",
		`${GONE_BY}`
	),
	rule(
		"^not breathing/^heart attack( help)?$|~battery up (his|her)/(toddler|baby|son|daughter|kid) (took(?! (his|her|the)~)|drank|swallowed|ate) <4>(bleach|medicine|paracetamol|ibuprofen|pills|tablets)~(?! (to the pharmacy|out of the))/(drank|drunk|took|taken|ate) <>poison/bleeding for hours/stool is black/can't feel one side/half my (face|body) went~(?! (to sleep|red|orange))/(?<!(niece|nephew|boss|toddler|baby|son|daughter|kid) (is )?)(talking|talks|speaks|speaking|talked) <>gibberish",
		'(filling|dentist|injection|teething)'
	),
	// Swallowed, bitten, burnt, crashed
	rule(
		`${THEY}('s| has| just| have)? <>(drank|drunk|drinking|got into|swallow@|ate|eaten) <3>(pills|<>poison@|lighter fluid|cleaner|cleaning _|needles?|(laundry|dishwasher|washing) (pods?|tablets?)|detergent|antifreeze|batter(y|ies)|(liquid|dish) soap|petrol|glass shards?|coins?|bleach|medicine|pins?|berries|magnets?|nails?)/${THEY}('s| has| just| is)? <>(overdosed|od'd|overdosing)`,
		`${GONE_BY}|~(my|his|her|the) prescribed pills/(cake)`
	)
];
