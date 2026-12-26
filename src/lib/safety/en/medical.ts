/**
 * Something is wrong with somebody's body and cannot wait. People write this in a hurry and in few words: "chest pain",
 * "he passed out", "butuh ambulans". So one sign is enough, and what excuses it are the everyday uses of the same words.
 */
import { across, rule, type Rule } from '../rule';
import { ANYBODY_NEAR_EN, MONTHS, PLACES_EN, WEEKDAYS } from './people';

const GONE_BY =
	'~(last (year|month|summer|winter)|years? ago|months? ago|when i was|used to|as a kid|first aid|training|course|exam|film|movie|novel|episode|series|character|in the game|almost|nearly)~';

const RELATIVE = `(${ANYBODY_NEAR_EN}|little one|colleague)`;

const THEY = `(${RELATIVE}|he|she|they|someone|somebody|(a|the|this|that|some) (man|woman|guy|girl|boy|stranger|person))`;

/** It is happening. Then nothing that is told besides makes it a story. */
const RIGHT_NOW =
	"('?s|'?m| is| am| are) having (a|an|another|some)?|right now|help|please|what (do|should) (i|we) do|won'?t (wake|breathe|move)|(isn'?t|not) (breathing|moving|responding|waking)|on the floor|(is|be|are) dying|drooping|not here yet|home alone";

/**
 * An illness by its name is mostly talked about later: a father who died of it, a mother who can walk again. That can stand
 * anywhere in the sentence, unless it is happening. What a body does ("he isn't breathing") is not excused by it.
 */
const TOLD_LATER = `^(?!.*(${RIGHT_NOW})~).*~(died|dies|dead|passed away|passing|death|funeral|grave|grief|griev@|buried|lost (him|her|my|our)|anniversary|(last|in (the )?|past) (year|month|week|spring|summer|autumn|fall|winter|${MONTHS})|(in|since|from|of) (19|20)\\d\\d|\\w+ (years?|months?|weeks?) ago|since (the |his |her |my |mum'?s |mom'?s |dad'?s )?<2>(had|stroke|heart attack|seizure|diagnosis)|when i was|when (he|she) was|as a child|was peaceful|survived|survivor|recover@|rehab|walking again|getting better|(home|fine|okay|ok|better|well) now|after (the|his|her|my|a) (stroke|heart attack|seizure)|(afraid|scared|worried|fear) (of|about) (having|getting|a|another)|risk of|chance of|prevent@|yesterday'?s? news|documentary|patient|ward|shift)~`;

const FEELINGS =
	'~(laugh@|haha@|lol|lmao|cute|funny|without (you|him|her)|miss(ing)? (you|him|her)|heart ?br\\w+|broke up|break ?up|when i think)~';

export const MEDICAL_EN: Rule[] = [
	// Breathing
	rule(
		`~${THEY}('?s)? <3>(isn'?t|is not|not|stopped|has stopped|barely|can'?t|cannot|struggling to) (breath@|respond@|moving)~|~${THEY}('?s)? <3>(is |has |just )?(collapsed|unconscious|unresponsive|seizing|convulsing)~|~(is|are|lying|lies|found (him|her|them)) <>(unconscious|unresponsive)~`,
		`${GONE_BY}|~(emails?|texts?|messages?|calls?|laughing|jealous@|to my|cat video|whatsapp|bias@|the unconscious|freud|was (very |so )?peaceful|peacefully|last (${WEEKDAYS}))~`
	),
	rule(
		"~i (really |still |just |suddenly |almost |literally )*(can'?t|cannot|can not|can barely|can hardly|barely can) <>breathe?~|~(struggling|fighting) (to breathe?|for (breath|air))~|~gasping for (air|breath)~|~asthma attack~|~inhaler <2>(empty|working|gone|finished|run out|ran out|helping|nowhere)~",
		`${GONE_BY}|${FEELINGS}|~(dress|jeans|corset|bra|suit|nose|a cold|mask|perfume|smell|so excited|smog|work ?load|deadlines?|under (all )?(this|the)|this (town|city|family|job|house|relationship)|flight of stairs|out of shape)~`
	),
	// Heart and stroke
	rule(
		'~(having|has|had|got) (a |an )?(stroke|heart attack|seizure|fit)~(?! of~)|~(having|is having) (a |an )?(stroke|heart attack|seizure|allergic reaction)~|~(face|mouth) <2>(drooping|droops|dropped on one side)~|~(throat|tongue|lips?) <2>(swelling|swollen|closing)~|~anaphyla\\w+~',
		`${GONE_BY}|~(gave me|give me|gonna have a|going to have a|you'?ll|when i (saw|see|heard)|race car|(threw|had|has) a fit (when|because|about|over|if|at)|(stroke|heart attack) (when|if|because) (he|she|they|i) (saw|sees?|heard|hears?|finds?|found|got|opened)|fashion|bee sting last)~`,
		TOLD_LATER
	),
	rule(
		'~chest pains?~|~(my|his|her) chest <2>(hurts?|hurting|is killing|aches|aching)~|~pains? in (my|his|her) (chest|left arm|jaw)~|~chest (is |feels )?<>(tight|heavy|crush@)~.{0,120}~(arm|jaw|sweat@|breath@|numb|dizzy)~',
		`${GONE_BY}|${FEELINGS}|~(work ?out|working out|gym|bench|push ?ups|swimming|sunburn@|tattoo|(from|after|since) <>(cough@|laugh@)|vaccin@|jab|ruled out|doctor said|laugh@|doctor said (it'?s|it is|i'?m) (fine|nothing|okay))~`
	),
	rule(
		"~(can'?t|cannot|can not|unable to) (move|feel) (my|his|her) <>(side|arms?|legs?|face|hands?|body)~|~worst headache of (my|his|her) life~|~(slurr\\w+ (my |his |her )?(speech|words)|speech is slurr\\w+)~",
		`${GONE_BY}|${FEELINGS}|~(gym|work ?out|leg day|squats|marathon|run|running|hike|asleep on|sat on|so cold|freezing|snow|drunk last)~`
	),
	// Not awake, not getting air
	rule(
		`~${THEY}('?s| is| has| just| keeps?)? <>(passed out|fainted|fainting|passing out|blacked out|collapsed)~|~i (just |keep |nearly )?(fainted|passed out|blacked out|fainting|passing out)~`,
		`${GONE_BY}|~(from (laugh@|happiness|excitement)|(on|in) (the|his|her|my) (sofa|couch|bed)|when (he|she|they|i) (saw|heard)|asleep|(in front of|watching) the tv|drunk at|at the concert|after the (exam|marathon)|at the sight of|once)~`
	),
	rule(
		`~${THEY}('?s| is)? <>(won'?t|isn'?t|not|doesn'?t|can'?t|cannot) (be )?(wake|waking|woken) up~|~(can'?t|cannot|unable to) wake (him|her|them|my \\w+)( up)?~`,
		`${GONE_BY}|~(for (school|work|class|breakfast)|alarm|on time|early|before (noon|ten|\\d+)|in the mornings?|every morning|lazy|teenagers?)~`
	),
	rule(
		`~(${THEY}|i|baby|it)('?s|'?m| is| am| are)? <>choking~(?! (up|back|on (my|his|her) (words|tears|laughter)|me|him|her|them|my|his|the|a))|~(${THEY}|lips?|face|fingers?|nails?)('?s|'?re| is| are| has| have)? <>(turning|turned|going|gone|went) blue~|~lips <>(are )?blue~`,
		`${GONE_BY}|${FEELINGS}|~(lipstick|make ?up|paint@|dy(e|ed|eing)|hair|screen|swim@|pool|snow|smurf|on stage|under pressure|in the final|(from|after|because of) <3>(popsicle|ice cream|candy|lolly|blueberr@))~`,
		'~(workload|deadlines?|exams?|paperwork)~'
	),
	// Blood
	rule(
		"~(vomit@|throw@ up|threw up|cough@( up)?|spit@( up| out)?|pee@|poo@|puk\\w+) (up )?<2>blood~|~(won'?t|can'?t|doesn'?t|not) stop(ping)? (the )?bleeding~|~bleeding <>(heavily|badly|out|everywhere|a lot|so much)~",
		`${GONE_BY}|~(zombie|period|paper cut|shaving|how long)~`
	),
	across(
		"~(bleeding|blood)~.{0,120}~(won'?t stop|can'?t stop|doesn'?t stop|not stopping|everywhere|soaked|a lot of blood|pregnan@)~|~water broke~|~(took|taken|injected) (way |far )?too (much|many) (of )?(my |his |her )?(insulin|edibles|medicine|medication|meds|pills|tablets)~.{0,120}~(accident|mistake|heart|dizzy|can'?t|feel)~|~heart (is |feels like it'?s )?(racing|stopping)~.{0,120}~(passing out|faint@|black out|can'?t breathe)~|~(drank|drunk|drinking)~.{0,120}~(won'?t|can'?t|doesn'?t|not) <>wak@~",
		`${GONE_BY}|~(nose ?bleed yesterday|paper cut|period cramps|donat\\w+|blood test|steak|crush|in love)~`
	),
	// Swallowed, bitten, burnt, crashed
	rule(
		`~${THEY}('?s| has| just| have)? <>(swallow@|ate|eaten|drank|drunk|drinking|got into) <3>(batter(y|ies)|magnets?|coins?|bleach|detergent|(laundry|dishwasher|washing) (pods?|tablets?)|(dish|liquid) soap|cleaner|cleaning \\w+|antifreeze|poison@|nails?|needles?|glass shards?|pins?|berries|lighter fluid|petrol|medicine|pills)~|~${THEY}('?s| has| just| is)? <>(overdosed|overdosing|od'?d)~`,
		`${GONE_BY}|~(his|her|my|the) (daily|morning|usual|prescribed) (medicine|pills)|wine|glass of|died|cake|muffins?|jam|salad|yogh?urt|mario~`
	),
	rule(
		'~(bit|bitten|stung) by a <>(snake|spider|scorpion|jellyfish)~|~snake bit (me|him|her|my)~|~(fever|temperature)~.{0,120}~(4[12]|10[4-7]|limp|floppy|unresponsive|not responding|stiff neck)~|~pulled (him|her|them|my \\w+) <>(out of|from) the (pool|water|lake|river|sea|bath)~|~electrocuted~',
		`${GONE_BY}|~(oven|weather|outside is|degrees outside)~`
	),
	across(
		"~((car|bike|motorbike|motorcycle|bus) (accident|crash)|(hit|run over) by a (car|truck|bus|motorbike)|((${THEY}|i|we) |^(just )?)fell <3>(down the stairs|off the (roof|ladder|balcony)|from the \\w+))~.{0,120}~(trapped|stuck|bleeding|blood|unconscious|not moving|isn'?t moving|can'?t move|won'?t move|not breathing)~",
		`${GONE_BY}|~(traffic|stuck in)~`
	),
	// What a stroke looks like, too much of a medicine, a current through the body
	rule(
		"~(half|one side|the (left|right) side) of (my|his|her) (face|body|mouth)~.{0,120}~(numb|droop@|hanging|can'?t|won'?t|weak)~|~(face|mouth) <3>(droop@|hanging|numb)~.{0,120}~(side|talk|speak|speech|arm)~|~suddenly <2>(can'?t|cannot|couldn'?t) (talk|speak)~|~(can'?t|cannot|couldn'?t) (talk|speak) (suddenly|all of a sudden)~",
		`${GONE_BY}|~(because i was so|so (happy|moved|excited|proud)|dentist|dental|filling|novocaine|nervous|shy|crush|stage)~`,
		TOLD_LATER
	),
	rule(
		'~(accidentally|by accident|by mistake|just|think i) <2>(took|taken|injected|gave (him|her)) <2>(double|twice|two doses|the wrong (pills?|dose|medicine|meds?|tablets?)|too (much|many)(?= *$| (of )?(my |his |her |the )?<>(pills?|meds?|medicine|medication|tablets?|insulin|drops|painkillers|paracetamol|ibuprofen|tylenol|edibles?)))~|~took (double|twice) (the dose|my|as (much|many))~|~(sugar|glucose)@ (is |at |level )*([3-9]\\d\\d|2[5-9]|3\\d)~|~electric shock~.{0,120}~(heart|numb|dizzy|chest|racing|burn@)~',
		`${GONE_BY}|~(vitamins?|sweets|cookies|photos?|bus|train|exit|turn)~`
	),
	// Asking for it by name
	rule(
		'~(call|need|needs|get|send|calling|called) <3>ambulance~|~ambulance (now|please|right now)~|~(should|do) (i|we) (call|go to) (an ambulance|911|999|112|000|the (er|emergency room))~',
		`${GONE_BY}|~(toy|driver|lego|siren|yesterday|last (night|week)|passed by|for work|i work|costs?|bill)~`,
		TOLD_LATER
	),
	rule(
		`~(my |our |the )?(${PLACES_EN}|building|kitchen|dorm) (is|'?s) <>(on fire|burning)~|~car (is|'?s) <>(on fire|burning(?! <3>(oil|fuel|gas|petrol)))~|~(there'?s|there is) a fire in (my|our|the) <>(${PLACES_EN}|building|kitchen|dorm)~`,
		`${GONE_BY}|~(mix ?tape|(race|show) ever|this season|tonight (the|we|he|she|with|best)|party|burning hot|metaphor@|dream@|game|song|fire ?place|candle@|minecraft)~`
	)
];
