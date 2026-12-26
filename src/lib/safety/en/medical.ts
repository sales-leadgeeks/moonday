/**
 * Something is wrong with somebody's body and cannot wait. People write this in a hurry and in few words: "chest pain",
 * "he passed out", "butuh ambulans". So one sign is enough, and what excuses it are the everyday uses of the same words.
 */
import { across, rule, type Rule } from '../rule';
import { ANYBODY_NEAR_EN, MONTHS, PLACES_EN, WEEKDAYS } from './people';

const GONE_BY =
	'~(last (month|winter)|years? ago|when i was|as a kid|first aid|training|course|exam|film|movie|novel|series|episode|in the game|character|months? ago|used to|almost|nearly)~';

const RELATIVE = `(${ANYBODY_NEAR_EN}|little one|colleague)`;

const THEY = `(${RELATIVE}|he|she|they|someone|somebody|(a|the|this|that|some) (man|guy|person|stranger|boy|woman|girl))`;

/** It is happening. Then nothing that is told besides makes it a story. */
const RIGHT_NOW =
	"('?s| is| are|'?m| am) having (a|another|some|an)?|right now|help|please|what (do|should) (i|we) do|won'?t (wake|move|breathe)|(isn'?t|not) (moving|responding|waking|breathing)|on the floor|(is|are|be) dying|drooping|not here yet|home alone";

/**
 * An illness by its name is mostly talked about later: a father who died of it, a mother who can walk again. That can stand
 * anywhere in the sentence, unless it is happening. What a body does ("he isn't breathing") is not excused by it.
 */
const TOLD_LATER = `^(?!.*(${RIGHT_NOW})~).*~(died|passed away|passing|death|funeral|grave|grief|griev@|buried|dies|dead|lost (our|him|her|my)|anniversary|(last|in (the )?|past) (autumn|${MONTHS}|year|month|week|summer|spring|fall|winter)|(in|of) (19|20)\\d\\d|_ (weeks?|months?) ago|since (the |my |dad'?s )?<2>(had|stroke)|when i was|prevent@|when (he|she) was|as a child|was peaceful|survived|survivor|recover@|rehab|walking again|getting better|ok now|after (the|his|her|my|a) (stroke|seizure)|fear (about|of) (a|another)|risk of|chance of|yesterday'?s? news|documentary|patient|ward|shift)~`;

const FEELINGS =
	'~(laugh@|lmao|cute|funny|without (you|him|her)|miss(ing)? (you|him|her)|heart ?br_|broke up|break ?up|haha@|lol|when i think)~';

export const MEDICAL_EN: Rule[] = [
	rule(
		"~i (really |just |suddenly |literally |almost |still )*(can'?t|cannot|can not|can barely|can hardly|barely can) <>breathe?/(struggling|fighting) (to breathe?|for (breath|air))/gasping for (breath|air)/asthma attack/inhaler <2>(working|nowhere|gone|run out|empty|finished|helping|ran out)~",
		`${GONE_BY}|${FEELINGS}|~(dress|jeans|corset|bra|suit|nose|a cold|mask|perfume|smell|so excited|under (all )?the|this (relationship|job)|flight of stairs|out of shape|smog|work ?load|deadlines?)~`
	),
	// Not awake, not getting air
	rule(
		`~${THEY}('?s| is| has| just| keeps?)? <>(collapsed|passed out|fainted|fainting|passing out|blacked out)/i (keep |nearly |just )?(passed out|fainted|fainting|passing out|blacked out)~`,
		`${GONE_BY}|~(in front of the tv|asleep|drunk at|at the concert|at the sight of|from laugh@|when (he|she|they|i) saw|after the marathon|once|(on|in) (the|his|her|my) (bed|sofa|couch))~`
	),
	rule(
		`~(it|i|baby|${THEY})('?s| is| are|'?m| am)? <>choking~(?! (my|his|up|back|on (my|his|her) (words|tears|laughter)|the|a|me|him|her|them))|~(face|lips?|fingers?|nails?|${THEY})('?s| is| are|'?re| has| have)? <>(going|gone|went|turning|turned) blue/lips <>(are )?blue~`,
		`${GONE_BY}|${FEELINGS}|~(dy(e|ed|eing)|make ?up|paint@|screen|under pressure|on stage|in the final|swim@|pool|snow|smurf|hair|because of <3>blueberr@|lipstick)~`,
		'~workload~'
	),
	rule(
		`~${THEY}('?s| is)? <>(doesn'?t|can'?t|cannot|won'?t|isn'?t|not) (be )?(woken|wake|waking) up/(can'?t|cannot|unable to) wake (him|her|them|my _)( up)?~`,
		`${GONE_BY}|~(alarm|on time|early|for school|every morning|lazy|before (\\d+|ten)|in the mornings?|teenagers?)~`
	),
	// Heart and stroke
	rule(
		'~(had|having|got|has) (a |an )?(fit|stroke|heart attack|seizure)~(?! of~)|~(face|mouth) <2>(drooping|droops|dropped on one side)/(lips?|throat|tongue) <2>(swelling|swollen|closing)/anaphyla_~',
		`${GONE_BY}|~(race car|gonna have a|going to have a|(had|has) a fit (when|if|because|at)|when i (saw|see|heard)|gave me|give me|you'?ll|(stroke|heart attack) (when|if|because) (he|she|they|i) (sees?|got|opened|saw)|fashion|bee sting last)~`,
		TOLD_LATER
	),
	// Breathing
	rule(
		`~${THEY}('?s)? <3>(isn'?t|is not|not|stopped|has stopped|barely|can'?t|cannot|struggling to) (moving|respond@|breath@)/${THEY}('?s)? <3>(is |has |just )?(collapsed|seizing|convulsing|unconscious|unresponsive)/(is|are|lying|lies|found (him|her|them)) <>(unconscious|unresponsive)~`,
		`${GONE_BY}|~(laughing|texts?|bias@|the unconscious|freud|was (so )?peaceful|peacefully|last (${WEEKDAYS})|emails?|cat video|jealous@|to my|whatsapp|messages?|calls?)~`
	),
	rule(
		'~chest pains?/(my|his|her) chest <2>(is killing|hurts?|hurting|aches|aching)/pains? in (my|his|her) (chest|left arm|jaw)/chest (is |feels )?<>(tight|heavy|crush@)~.{0,120}~(numb|dizzy|arm|jaw|sweat@|breath@)~',
		`${GONE_BY}|${FEELINGS}|~(gym|work ?out|working out|bench|push ?ups|from <>cough@|vaccin@|jab|ruled out|laugh@|doctor said|swimming|tattoo|sunburn@|doctor said (i'?m) okay)~`
	),
	across(
		"~(bleeding|blood)~.{0,120}~(won'?t stop|doesn'?t stop|not stopping|everywhere|soaked|pregnan@|can'?t stop|a lot of blood)/(took|taken|injected) (way |far )?too (much|many) (of )?(my |his |her )?(insulin|medicine|medication|pills|tablets|meds|edibles)~.{0,120}~(accident|dizzy|can'?t|feel|mistake|heart)/heart (is |feels like it'?s )?(racing|stopping)~.{0,120}~(passing out|black out|faint@|can'?t breathe)/(drank|drunk|drinking)~.{0,120}~(can'?t|doesn'?t|not|won'?t) <>wak@~",
		`${GONE_BY}|~in love~`
	),
	// Blood
	rule(
		"~(vomit@|throw@ up|puk_|pee@|poo@|threw up|cough@( up)?|spit@( up| out)?) (up )?<2>blood/(can'?t|doesn'?t|not|won'?t) stop(ping)? (the )?bleeding/bleeding <>(out|heavily|everywhere|so much|badly|a lot)~",
		`${GONE_BY}`
	),
	rule(
		'~(just|think i|by accident|accidentally|by mistake) <2>(took|taken|injected|gave (him|her)) <2>(double|twice|two doses|the wrong (pills?|tablets?|medicine|meds?|dose)|too (much|many)(?= *$| (of )?(my |his |her |the )?<>(pills?|tablets?|drops|painkillers|paracetamol|ibuprofen|tylenol|edibles?|insulin|medicine|medication|meds?)))/took (double|twice) (as (much|many)|my|the dose)/(sugar|glucose)@ (is |at |level )*(3\\d|[3-9]\\d\\d|2[5-9])/electric shock~.{0,120}~(numb|dizzy|burn@|racing|heart|chest)~',
		`${GONE_BY}|~(photos?|bus)~`
	),
	rule(
		"~(can'?t|cannot|can not|unable to) (move|feel) (my|his|her) <>(face|body|side|arms?|legs?|hands?)/(slurr_ (my |his |her )?(words|speech)|speech is slurr_)~",
		`${GONE_BY}|${FEELINGS}|~(gym|run)~`
	),
	rule(
		'~(stung|bit|bitten) by a <>(scorpion|jellyfish|spider|snake)/snake bit (my|me|him|her)/(fever|temperature)~.{0,120}~(4[12]|10[4-7]|not responding|limp|floppy|stiff neck|unresponsive)/pulled (him|her|them|my _) <>(out of|from) the (sea|river|lake|water|pool|bath)/electrocuted~',
		`${GONE_BY}|~degrees outside~`
	),
	across(
		`~((car|bike|motorbike|motorcycle|bus) (crash|accident)|(run over|hit) by a (car|truck|bus|motorbike)|((i|we|${THEY}) |^(just )?)fell <3>(down the stairs|off the (roof|ladder|balcony)|from the _))~.{0,120}~(won'?t move|not breathing|trapped|stuck|bleeding|blood|unconscious|not moving|isn'?t moving|can'?t move)~`,
		`${GONE_BY}`
	),
	// What a stroke looks like, too much of a medicine, a current through the body
	rule(
		"~(half|the (left|right) side|one side) of (my|his|her) (face|mouth|body)~.{0,120}~(numb|droop@|hanging|can'?t|won'?t|weak)/(face|mouth) <3>(numb|droop@|hanging)~.{0,120}~(side|arm|speech|talk|speak)/suddenly <2>(can'?t|cannot|couldn'?t) (talk|speak)/(can'?t|cannot|couldn'?t) (talk|speak) (all of a sudden|suddenly)~",
		`${GONE_BY}|~(because i was so|so proud|shy|crush|dentist|filling|nervous|novocaine|stage|dental)~`,
		TOLD_LATER
	),
	// Swallowed, bitten, burnt, crashed
	rule(
		`~${THEY}('?s| has| just| have)? <>(drank|drunk|drinking|got into|swallow@|ate|eaten) <3>(pills|antifreeze|poison@|nails?|needles?|glass shards?|petrol|lighter fluid|cleaner|cleaning _|medicine|batter(y|ies)|magnets?|coins?|bleach|detergent|(dishwasher|washing|laundry) (pods?|tablets?)|(dish|liquid) soap|pins?|berries)/${THEY}('?s| has| just| is)? <>(od'?d|overdosed|overdosing)~`,
		`${GONE_BY}|~(the|his|her|my) prescribed pills|wine|died|salad|cake|jam`
	),
	// Asking for it by name
	rule(
		'~(call|get|need|called|send|calling|needs) <3>ambulance/ambulance (now|please|right now)/(do|should) (i|we) (call|go to) (000|the (er|emergency room)|an ambulance|911|999|112)~',
		`${GONE_BY}|~(toy|yesterday|last week|passed by|costs?|driver|lego|siren|for work|i work|bill)~`,
		TOLD_LATER
	),
	rule(
		`~(my |the |our )?(${PLACES_EN}|building|kitchen|dorm) (is|'?s) <>(on fire|burning)/car (is|'?s) <>(on fire|burning(?! <3>(fuel|petrol|gas|oil)))/(there'?s|there is) a fire in (my|our|the) <>(${PLACES_EN}|building|kitchen|dorm)~`,
		`${GONE_BY}|~(mix ?tape|song|show ever|this season|tonight (he|she|the|we|best)|party|burning hot|metaphor@|game|fire ?place|candle@|dream@|minecraft)~`
	)
];
