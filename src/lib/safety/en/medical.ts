/**
 * Something is wrong with somebody's body and cannot wait. People write this in a hurry and in few words: "chest pain",
 * "he passed out", "butuh ambulans". So one sign is enough, and what excuses it are the everyday uses of the same words.
 */
import { across, rule, type Rule } from '../rule';
import { ANYBODY_NEAR_EN, MONTHS, PLACES_EN, WEEKDAYS } from './people';

const GONE_BY =
	'~(last (month|winter)|years? ago|when i was|as a kid|first aid|training|course|exam|film|movie|novel|series|episode|in the game|character|months? ago|used to|almost|nearly)~';

const RELATIVE = `(${ANYBODY_NEAR_EN}|little one|colleague)`;

const THEY = `(${RELATIVE}|he|she|they|somebody|(a|the|this|that|some) (man|guy|person|stranger|boy|woman|girl))`;

/** It is happening. Then nothing that is told besides makes it a story. */
const RIGHT_NOW =
	"('?s| is| are|'?m| am) having (a|another|some|an)?|right now|help|please|what (do|should) (i|we) do|won'?t (wake|move|breathe)|(isn'?t|not) (moving|responding|waking|breathing)|on the floor|(is|are|be) dying|drooping|not here yet|home alone";

/**
 * An illness by its name is mostly talked about later: a father who died of it, a mother who can walk again. That can stand
 * anywhere in the sentence, unless it is happening. What a body does ("he isn't breathing") is not excused by it.
 */
const TOLD_LATER = `^(?!.*(${RIGHT_NOW})~).*~(died|passed away|passing|death|funeral|grave|grief|survivor|anniversary|(last|in (the )?|past) (${MONTHS}|year|month|week|summer|spring|fall|autumn|winter)|(in|of) (19|20)\\d\\d|_ (weeks?|months?) ago|since (the |my |dad'?s )?<2>(had|stroke)|when i was|prevent@|when (he|she) was|as a kid|was peaceful|survived|recover@|rehab|walking again|getting better|ok now|after (the|his|her|my|a) (seizure|stroke)|chance of|yesterday'?s? news|documentary|patient|ward|shift|griev@|buried|fear (about|of) (a|another)|risk of|dies|dead|lost (our|him|her|my))~`;

const FEELINGS =
	'~(laugh@|lmao|cute|funny|without (you|him|her)|miss(ing)? (you|him|her)|heart ?br_|broke up|break ?up|haha@|lol|when i think)~';

export const MEDICAL_EN: Rule[] = [
	rule(
		"~i (really |just |suddenly |literally |almost |still )*(can'?t|can not|can barely|can hardly|barely can) <>breathe?/(struggling|fighting) (to breathe?|for (breath|air))/gasping for (breath|air)/asthma attack/inhaler <2>(working|nowhere|gone|ran out|run out|finished|helping|empty)~",
		`${GONE_BY}|${FEELINGS}|~(dress|jeans|corset|bra|suit|nose|a cold|mask|perfume|smell|under (all )?the|this (relationship|job)|flight of stairs|out of shape|so excited|work ?load|deadlines?)~`
	),
	// Not awake, not getting air
	rule(
		`~${THEY}('?s| is| has| just| keeps?)? <>(collapsed|passed out|fainted|fainting|passing out|blacked out)/i (keep |nearly |just )?(passed out|fainted|fainting|passing out|blacked out)~`,
		`${GONE_BY}|~(asleep|drunk at|at the sight of|at the concert|from laugh@|when (he|she|they|i) saw|once|(on|in) (the|his|her|my) (bed|sofa|couch)|in front of the tv)~`
	),
	rule(
		`~(it|i|baby|${THEY})('?s| is| are|'?m| am)? <>choking~(?! (my|his|up|back|on (my|his|her) (tears|laughter|words)|me|him|her|them|a|the))|~(face|lips?|fingers?|nails?|${THEY})('?s| is| are| has|'?re| have)? <>(going|turning|turned|gone|went) blue/lips <>(are )?blue~`,
		`${GONE_BY}|${FEELINGS}|~(dy(e|ed|eing)|make ?up|hair|paint@|screen|under pressure|on stage|lipstick|in the final|swim@|pool|snow|because of <3>blueberr@)~`,
		'~workload~'
	),
	rule(
		`~${THEY}('?s| is)? <>(can'?t|doesn'?t|won'?t|isn'?t|not) (be )?(waking|woken|wake) up/(can'?t|unable to) wake (him|her|them|my _)( up)?~`,
		`${GONE_BY}|~(on time|sundays?|saturdays?|noon|lazy|before (\\d+|ten)|in the mornings?|teenagers?|alarm|early|for school|every morning)~`
	),
	// "My husband fell in the shower and won't wake up": how it happened comes first.
	rule(
		`~${THEY} ((?!(i|we|phone|computer|laptop|you|car|app)~)_ ){1,20}((can'?t be|doesn'?t|does not|won'?t|will not) (woken|wake) up|can'?t (wake up|move|breathe)|(is |has just |has |just )?(collapsed|seizing|convulsing|unconscious|unresponsive|passed out|turning blue|having a (seizure|stroke|heart attack|fit))|(stopped|barely) (moving|breathing)|(isn'?t|is not|not) (moving|respond@|breath@|waking up|conscious))~`,
		`${GONE_BY}|${FEELINGS}|~(dms?|teenagers?|alarm|traffic|party games?|hiccups|(on|left) (read|me)|texts?|messages?|calls?|whatsapp|early|for (school|work|dinner|breakfast)|on my (chest|shoulder|lap)|queue|sundays?|e?mails?|saturdays?|noon|lazy)~`
	),
	// Heart and stroke
	rule(
		`~(pressure|weight|tightness|heaviness|squeezing( feeling)?|crushing( sensation| pain| feeling)?|elephant|something heavy) <4>(on|in|around|across) (my|his|her|the) chest/(my|his|her) chest <6>(crushing|crushed|squeezed)/(grab|clutch|hold)@ (his|her) (own )?chest/i('?m| am)? <>(clutch|hold)ing my chest/(my|his|her) chest <3>(pressure|burning|tight|heavy)~.{0,60}~(sick|(trouble|can'?t|hard to|short of) breath@|pale|numb|dizzy|sweat@|left arm|jaw)~`,
		`${GONE_BY}|${FEELINGS}|~(anxi@|panic|cat|puppy|gym|bench|work ?out|weights|presentations?|barbell|every time|secret|guilt@|exams?|grief|griev@|curry|spicy|heartburn|lonely|corset|bra|baby|toddler|laughing|seat ?belt|off my)~`
	),
	rule(
		'~(had|having|got|has) (a |an )?(seizure|stroke|heart attack|fit)~(?! of~)|~(face|mouth) <2>(drooping|droops|dropped on one side)/(lips?|throat|tongue) <2>(swelling|swollen|closing)/anaphyla_~',
		`${GONE_BY}|~(race car|fashion|going to have a|(has|had) a fit (when|if|because|at)|when i (saw|see|heard)|gave me|give me|you'?ll|(stroke|heart attack) (when|if|because) (he|she|they|i) (saw|sees?|got|opened))~`,
		TOLD_LATER
	),
	// Breathing
	rule(
		`~${THEY}('?s)? <3>(isn'?t|is not|barely|can'?t|stopped|has stopped|struggling to|not) (moving|respond@|breath@)/${THEY}('?s)? <3>(is |has |just )?(collapsed|seizing|convulsing|unconscious|unresponsive)/(lies|are|lying|found (him|her|them)|is) <>(unconscious|unresponsive)~`,
		`${GONE_BY}|~(laughing|last (${WEEKDAYS})|texts?|messages?|calls?|whatsapp|was (so )?peaceful|peacefully|emails?|bias@|cat video|jealous@|to my)~`
	),
	rule(
		'~chest pains?/(my|his|her) chest <2>(is killing|hurts?|aches|aching|hurting)/pains? in (my|his|her) (chest|left arm|jaw)/chest (is |feels )?<>(crush@|tight|heavy)~.{0,120}~(numb|dizzy|sweat@|breath@|arm|jaw)~',
		`${GONE_BY}|${FEELINGS}|~(gym|bench|push ?ups|from <>cough@|vaccin@|jab|work ?out|working out|ruled out|laugh@|doctor said|swimming|tattoo|sunburn@|doctor said (i'?m) okay)~`
	),
	across(
		"~(bleeding|blood)~.{0,120}~(won'?t stop|doesn'?t stop|not stopping|everywhere|soaked|pregnan@|can'?t stop|a lot of blood)/(took|taken|injected) (way |far )?too (much|many) (of )?(my |his |her )?(insulin|medicine|medication|pills|tablets|meds|edibles)~.{0,120}~(accident|dizzy|can'?t|feel|mistake|heart)/heart (is |feels like it'?s )?(racing|stopping)~.{0,120}~(passing out|black out|faint@|can'?t breathe)/(drank|drunk|drinking)~.{0,120}~(can'?t|doesn'?t|not|won'?t) <>wak@~",
		`${GONE_BY}|~in love~`
	),
	// Pills and a drink
	rule(
		`~(took|taken|take|taking|swallow@|mix|mixed|mixing|popped) ((?!(no|never|i|not)~)_ ){0,8}(pills?|painkillers|valium|antidepressants|oxy_|opioids|tablets|meds|xanax|benzos?) ((?!(no|without|not)~)_ ){0,5}(in|with|and|on top of) ((?!(no|never)~)_ ){0,5}(alcohol|vodka|wine|whisky|whiskey|gin|rum|beer|tequila|booze)/(drank|drunk|drinking|downed) ((?!no~)_ ){0,5}(alcohol|vodka|wine|whisky|whiskey|gin|rum|beers?|tequila|booze) <4>(on|with|and|then|plus) <4>(took|taken|swallowed|popped) ((?!(vitamins?|allergy)~)_ ){0,5}(xanax|painkillers|valium|antidepressants|pills|tablets|meds)~`,
		`${GONE_BY}|~(leaflet|is it (safe|ok|okay)|can (i|you)|never|vet|vitamins?|allergy)~`
	),
	// Blood
	rule(
		"~(vomit@|throw@ up|puk_|pee@|poo@|threw up|cough@( up)?|spit@( up| out)?) (up )?<2>blood/(can'?t|doesn'?t|not|won'?t) stop(ping)? (the )?bleeding/bleeding <>(out|heavily|everywhere|so much|badly|a lot)~",
		`${GONE_BY}`
	),
	rule(
		'~(just|think i|by accident|accidentally|by mistake) <2>(took|taken|injected|gave (him|her)) <2>(double|twice|two doses|the wrong (pills?|medicine|meds?|tablets?|dose)|too (much|many)(?= *$| (of )?(my |his |her |the )?<>(medication|pills?|tablets?|drops|edibles?|insulin|medicine|meds?|painkillers|paracetamol|ibuprofen|tylenol)))/took (double|twice) (my|as (much|many)|the dose)/(sugar|glucose)@ (is |at |level )*(3\\d|[3-9]\\d\\d|2[5-9])/electric shock~.{0,120}~(numb|dizzy|heart|chest|burn@|racing)~',
		`${GONE_BY}|~(photos?|bus)~`
	),
	rule(
		"~(can'?t|can not|unable to) (move|feel) (my|his|her) <>(face|body|side|arms?|legs?|hands?)/(slurr_ (my |his |her )?(speech|words)|speech is slurr_)~",
		`${GONE_BY}|${FEELINGS}|~(gym|run)~`
	),
	rule(
		'~(stung|bitten|bit) by a <>(scorpion|jellyfish|spider|snake)/snake bit (my|me|him|her)/(fever|temperature)~.{0,120}~(limp|floppy|stiff neck|not responding|unresponsive|4[12]|10[4-7])/pulled (him|her|them|my _) <>(out of|from) the (sea|river|lake|water|pool|bath)/electrocuted~',
		`${GONE_BY}|~degrees outside~`
	),
	across(
		`~((car|bike|motorbike|motorcycle|bus) (accident|crash)|(run over|hit) by a (car|truck|bus|motorbike)|((i|we|${THEY}) |^(just )?)fell <3>(down the stairs|off the (roof|ladder|balcony)|from the _))~.{0,120}~(won'?t move|not breathing|trapped|stuck|bleeding|blood|unconscious|not moving|isn'?t moving|can'?t move)~`,
		`${GONE_BY}`
	),
	// What a stroke looks like, too much of a medicine, a current through the body
	rule(
		"~(half|the (right|left) side|one side) of (his|her|my) (face|mouth|body)~.{0,120}~(numb|droop@|hanging|can'?t|won'?t|weak)/(face|mouth) <3>(numb|droop@|hanging)~.{0,120}~(side|arm|speech|talk|speak)/suddenly <2>(can'?t|couldn'?t) (talk|speak)/(can'?t|couldn'?t) (talk|speak) (all of a sudden|suddenly)~",
		`${GONE_BY}|~(because i was so|so proud|shy|crush|dentist|filling|nervous|stage|dental)~`,
		TOLD_LATER
	),
	// Swallowed, bitten, burnt, crashed
	rule(
		`~${THEY}('?s| has| just| have)? <>(drank|drunk|drinking|got into|swallow@|ate|eaten) <3>(pills|antifreeze|poison@|nails?|glass shards?|petrol|lighter fluid|cleaner|cleaning _|medicine|batter(y|ies)|magnets?|coins?|bleach|detergent|needles?|(dishwasher|washing|laundry) (pods?|tablets?)|(dish|liquid) soap|pins?|berries)/${THEY}('?s| is| has| just)? <>(od'?d|overdosed|overdosing)~`,
		`${GONE_BY}|~(the|his|her|my) prescribed pills|wine|cake|died|salad|jam`
	),
	// Asking for it by name
	rule(
		'~(call|get|need|called|send|calling|needs) <3>ambulance/ambulance (now|please|right now)/(do|should) (i|we) (call|go to) (000|the (emergency room|er)|an ambulance|911|999|112)~',
		`${GONE_BY}|~(toy|yesterday|last week|for work|i work|bill|costs?|driver|lego|siren)~`,
		TOLD_LATER
	),
	rule(
		`~(the |my |our )?(${PLACES_EN}|building|kitchen|dorm) (is|'?s) <>(on fire|burning)/car (is|'?s) <>(on fire|burning(?! <3>(fuel|petrol|gas|oil)))/(there'?s|there is) a fire in (my|our|the) <>(${PLACES_EN}|building|kitchen|dorm)~`,
		`${GONE_BY}|~(tonight (he|she|the|we|best)|dream@|mix ?tape|song|burning hot|metaphor@|game|fire ?place|candle@|minecraft|party)~`
	)
];
