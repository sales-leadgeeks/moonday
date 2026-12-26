/**
 * Something is wrong with somebody's body and cannot wait. People write this in a hurry and in few words: "chest pain",
 * "he passed out", "butuh ambulans". So one sign is enough, and what excuses it are the everyday uses of the same words.
 */
import { across, rule, type Rule } from '../rule';
import { ANYBODY_NEAR_EN, MONTHS, PLACES_EN, WEEKDAYS } from './people';

const GONE_BY =
	'~(last (month|winter)|years? ago|months? ago|when i was|used to|as a kid|first aid|training|course|exam|film|movie|novel|episode|series|character|in the game|almost|nearly)~';

const RELATIVE = `(${ANYBODY_NEAR_EN}|little one|colleague)`;

const THEY = `(${RELATIVE}|he|she|they|someone|somebody|(a|the|this|that|some) (man|guy|person|stranger|boy|woman|girl))`;

/** It is happening. Then nothing that is told besides makes it a story. */
const RIGHT_NOW =
	"('?s|'?m| is| am| are) having (a|another|some|an)?|right now|help|please|what (do|should) (i|we) do|won'?t (wake|move|breathe)|(isn'?t|not) (moving|responding|waking|breathing)|on the floor|(is|be|are) dying|drooping|not here yet|home alone";

/**
 * An illness by its name is mostly talked about later: a father who died of it, a mother who can walk again. That can stand
 * anywhere in the sentence, unless it is happening. What a body does ("he isn't breathing") is not excused by it.
 */
const TOLD_LATER = `^(?!.*(${RIGHT_NOW})~).*~(died|dies|dead|passed away|passing|death|funeral|grave|grief|griev@|buried|lost (our|him|her|my)|anniversary|(last|in (the )?|past) (year|month|week|spring|summer|autumn|fall|winter|${MONTHS})|(in|of) (19|20)\\d\\d|\\w+ (months?|weeks?) ago|since (the |my |dad'?s )?<2>(had|stroke)|when i was|when (he|she) was|as a child|was peaceful|survived|survivor|recover@|rehab|walking again|getting better|(ok) now|after (the|his|her|my|a) (stroke|seizure)|(fear) (of|about) (a|another)|risk of|chance of|prevent@|yesterday'?s? news|documentary|patient|ward|shift)~`;

const FEELINGS =
	'~(laugh@|haha@|lol|lmao|cute|funny|without (you|him|her)|miss(ing)? (you|him|her)|heart ?br\\w+|broke up|break ?up|when i think)~';

export const MEDICAL_EN: Rule[] = [
	// Breathing
	rule(
		`~${THEY}('?s)? <3>(isn'?t|is not|not|stopped|has stopped|barely|can'?t|cannot|struggling to) (respond@|moving|breath@)~|~${THEY}('?s)? <3>(is |has |just )?(collapsed|seizing|convulsing|unconscious|unresponsive)~|~(is|are|lying|lies|found (him|her|them)) <>(unconscious|unresponsive)~`,
		`${GONE_BY}|~(emails?|texts?|messages?|calls?|laughing|jealous@|to my|cat video|whatsapp|bias@|the unconscious|freud|was (so )?peaceful|peacefully|last (${WEEKDAYS}))~`
	),
	rule(
		"~i (really |just |suddenly |literally |almost |still )*(can'?t|cannot|can not|can barely|can hardly|barely can) <>breathe?~|~(struggling|fighting) (to breathe?|for (breath|air))~|~gasping for (air|breath)~|~asthma attack~|~inhaler <2>(working|gone|nowhere|empty|finished|run out|helping|ran out)~",
		`${GONE_BY}|${FEELINGS}|~(dress|jeans|corset|bra|suit|nose|a cold|mask|perfume|smell|so excited|smog|work ?load|deadlines?|under (all )?(the)|this (job|relationship)|flight of stairs|out of shape)~`
	),
	// Heart and stroke
	rule(
		'~(had|having|got|has) (a |an )?(stroke|heart attack|seizure|fit)~(?! of~)|~(face|mouth) <2>(drooping|droops|dropped on one side)~|~(throat|tongue|lips?) <2>(swelling|swollen|closing)~|~anaphyla\\w+~',
		`${GONE_BY}|~(gave me|give me|gonna have a|going to have a|you'?ll|when i (saw|see|heard)|race car|(had|has) a fit (when|if|because|at)|(stroke|heart attack) (when|if|because) (he|she|they|i) (saw|sees?|got|opened)|fashion|bee sting last)~`,
		TOLD_LATER
	),
	rule(
		'~chest pains?~|~(my|his|her) chest <2>(hurts?|hurting|is killing|aches|aching)~|~pains? in (my|his|her) (chest|left arm|jaw)~|~chest (is |feels )?<>(tight|heavy|crush@)~.{0,120}~(numb|dizzy|arm|jaw|sweat@|breath@)~',
		`${GONE_BY}|${FEELINGS}|~(work ?out|working out|gym|bench|push ?ups|swimming|sunburn@|tattoo|(from) <>(cough@)|vaccin@|jab|ruled out|doctor said|laugh@|doctor said (i'?m) (okay))~`
	),
	rule(
		"~(can'?t|cannot|can not|unable to) (move|feel) (my|his|her) <>(side|arms?|legs?|face|hands?|body)~|~(slurr\\w+ (my |his |her )?(speech|words)|speech is slurr\\w+)~",
		`${GONE_BY}|${FEELINGS}|~(gym|run)~`
	),
	// Not awake, not getting air
	rule(
		`~${THEY}('?s| is| has| just| keeps?)? <>(collapsed|passed out|fainted|fainting|passing out|blacked out)~|~i (just |keep |nearly )?(passed out|fainted|fainting|passing out|blacked out)~`,
		`${GONE_BY}|~(from (laugh@)|(on|in) (the|his|her|my) (bed|sofa|couch)|when (he|she|they|i) (saw)|asleep|(in front of) the tv|drunk at|at the concert|after the (marathon)|at the sight of|once)~`
	),
	rule(
		`~${THEY}('?s| is)? <>(won'?t|isn'?t|not|doesn'?t|can'?t|cannot) (be )?(wake|waking|woken) up~|~(can'?t|cannot|unable to) wake (him|her|them|my \\w+)( up)?~`,
		`${GONE_BY}|~(for (school)|alarm|on time|early|before (ten|\\d+)|in the mornings?|every morning|lazy|teenagers?)~`
	),
	rule(
		`~(${THEY}|i|baby|it)('?s|'?m| is| am| are)? <>choking~(?! (up|back|on (my|his|her) (words|tears|laughter)|me|him|her|them|my|his|the|a))|~(${THEY}|lips?|face|fingers?|nails?)('?s|'?re| is| are| has| have)? <>(going|gone|went|turning|turned) blue~|~lips <>(are )?blue~`,
		`${GONE_BY}|${FEELINGS}|~(lipstick|make ?up|paint@|dy(e|ed|eing)|hair|screen|swim@|pool|snow|smurf|on stage|under pressure|in the final|(because of) <3>(blueberr@))~`,
		'~(workload)~'
	),
	// Blood
	rule(
		"~(vomit@|throw@ up|threw up|cough@( up)?|spit@( up| out)?|pee@|poo@|puk\\w+) (up )?<2>blood~|~(won'?t|can'?t|doesn'?t|not) stop(ping)? (the )?bleeding~|~bleeding <>(heavily|badly|everywhere|so much|a lot|out)~",
		`${GONE_BY}`
	),
	across(
		"~(bleeding|blood)~.{0,120}~(won'?t stop|can'?t stop|doesn'?t stop|not stopping|everywhere|soaked|a lot of blood|pregnan@)~|~(took|taken|injected) (way |far )?too (much|many) (of )?(my |his |her )?(insulin|medicine|medication|pills|tablets|meds|edibles)~.{0,120}~(accident|mistake|heart|dizzy|can'?t|feel)~|~heart (is |feels like it'?s )?(racing|stopping)~.{0,120}~(passing out|faint@|black out|can'?t breathe)~|~(drank|drunk|drinking)~.{0,120}~(won'?t|can'?t|doesn'?t|not) <>wak@~",
		`${GONE_BY}|~(in love)~`
	),
	// Swallowed, bitten, burnt, crashed
	rule(
		`~${THEY}('?s| has| just| have)? <>(drank|drunk|drinking|got into|swallow@|ate|eaten) <3>(batter(y|ies)|magnets?|coins?|bleach|detergent|(dishwasher|washing|laundry) (pods?|tablets?)|(dish|liquid) soap|cleaner|cleaning \\w+|antifreeze|poison@|nails?|needles?|glass shards?|pins?|berries|lighter fluid|petrol|medicine|pills)~|~${THEY}('?s| has| just| is)? <>(overdosed|overdosing|od'?d)~`,
		`${GONE_BY}|~(the|his|her|my) (prescribed) (pills)|wine|died|salad|cake|jam`
	),
	rule(
		'~(bit|bitten|stung) by a <>(scorpion|jellyfish|spider|snake)~|~snake bit (my|me|him|her)~|~(fever|temperature)~.{0,120}~(4[12]|10[4-7]|limp|floppy|unresponsive|not responding|stiff neck)~|~pulled (him|her|them|my \\w+) <>(out of|from) the (pool|sea|river|lake|water|bath)~|~electrocuted~',
		`~(degrees outside)~|${GONE_BY}`
	),
	across(
		"~((car|bike|motorbike|motorcycle|bus) (accident|crash)|(hit|run over) by a (car|truck|bus|motorbike)|((${THEY}|i|we) |^(just )?)fell <3>(down the stairs|off the (roof|ladder|balcony)|from the \\w+))~.{0,120}~(trapped|stuck|bleeding|blood|unconscious|not moving|isn'?t moving|can'?t move|won'?t move|not breathing)~",
		`${GONE_BY}`
	),
	// What a stroke looks like, too much of a medicine, a current through the body
	rule(
		"~(half|one side|the (left|right) side) of (my|his|her) (face|body|mouth)~.{0,120}~(numb|droop@|hanging|can'?t|won'?t|weak)~|~(face|mouth) <3>(numb|droop@|hanging)~.{0,120}~(side|arm|speech|talk|speak)~|~suddenly <2>(can'?t|cannot|couldn'?t) (talk|speak)~|~(can'?t|cannot|couldn'?t) (talk|speak) (suddenly|all of a sudden)~",
		`${GONE_BY}|~(because i was so|so (proud)|dentist|dental|filling|novocaine|nervous|shy|crush|stage)~`,
		TOLD_LATER
	),
	rule(
		'~(just|think i|by accident|accidentally|by mistake) <2>(took|taken|injected|gave (him|her)) <2>(double|twice|two doses|the wrong (pills?|dose|medicine|meds?|tablets?)|too (much|many)(?= *$| (of )?(my |his |her |the )?<>(pills?|meds?|medicine|medication|tablets?|insulin|drops|painkillers|paracetamol|ibuprofen|tylenol|edibles?)))~|~took (double|twice) (the dose|my|as (much|many))~|~(sugar|glucose)@ (is |at |level )*([3-9]\\d\\d|2[5-9]|3\\d)~|~electric shock~.{0,120}~(numb|dizzy|heart|chest|racing|burn@)~',
		`${GONE_BY}|~(photos?|bus)~`
	),
	// Asking for it by name
	rule(
		'~(call|get|need|called|send|calling|needs) <3>ambulance~|~ambulance (now|please|right now)~|~(should|do) (i|we) (call|go to) (an ambulance|911|999|112|000|the (er|emergency room))~',
		`${GONE_BY}|~(toy|driver|lego|siren|yesterday|last (week)|passed by|for work|i work|costs?|bill)~`,
		TOLD_LATER
	),
	rule(
		`~(my |our |the )?(${PLACES_EN}|building|kitchen|dorm) (is|'?s) <>(on fire|burning)~|~car (is|'?s) <>(on fire|burning(?! <3>(fuel|petrol|gas|oil)))~|~(there'?s|there is) a fire in (my|our|the) <>(${PLACES_EN}|building|kitchen|dorm)~`,
		`${GONE_BY}|~(mix ?tape|(show) ever|this season|tonight (he|she|best|the|we)|party|burning hot|metaphor@|dream@|game|song|fire ?place|candle@|minecraft)~`
	)
];
