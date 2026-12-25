/**
 * Something is wrong with somebody's body and cannot wait. People write this in a hurry and in few words: "chest pain",
 * "he passed out", "butuh ambulans". So one sign is enough, and what excuses it are the everyday uses of the same words.
 */
import { across, rule, type Rule } from '../rule';
import { ANYBODY_NEAR_EN, MONTHS, WEEKDAYS } from './people';

const GONE_BY =
	'\\b(?:last (?:year|month|summer|winter)|years? ago|months? ago|when i was|used to|as a kid|first aid|training|course|exam|film|movie|novel|episode|series|character|in the game|almost|nearly)\\b';

const RELATIVE = `(?:${ANYBODY_NEAR_EN}|little one|colleague)`;

const THEY = `(?:${RELATIVE}|he|she|they|someone|somebody|(?:a|the|this|that|some) (?:man|woman|guy|girl|boy|stranger|person))`;

/** It is happening. Then nothing that is told besides makes it a story. */
const RIGHT_NOW =
	"(?:'?s|'?m| is| am| are) having (?:a|an|another|some)?|right now|help|please|what (?:do|should) (?:i|we) do|won'?t (?:wake|breathe|move)|(?:isn'?t|not) (?:breathing|moving|responding|waking)|on the floor|(?:is|be|are) dying|drooping|not here yet|home alone";

/**
 * An illness by its name is mostly talked about later: a father who died of it, a mother who can walk again. That can stand
 * anywhere in the sentence, unless it is happening. What a body does ("he isn't breathing") is not excused by it.
 */
const TOLD_LATER = `^(?!.*(?:${RIGHT_NOW})\\b).*\\b(?:died|dies|dead|passed away|passing|death|funeral|grave|grief|griev\\w*|buried|lost (?:him|her|my|our)|anniversary|(?:last|in (?:the )?|past) (?:year|month|week|spring|summer|autumn|fall|winter|${MONTHS})|(?:in|since|from|of) (?:19|20)\\d\\d|\\w+ (?:years?|months?|weeks?) ago|since (?:the |his |her |my |mum'?s |mom'?s |dad'?s )?(?:\\w+ ){0,2}(?:had|stroke|heart attack|seizure|diagnosis)|when i was|when (?:he|she) was|as a child|was peaceful|survived|survivor|recover\\w*|rehab|walking again|getting better|(?:home|fine|okay|ok|better|well) now|after (?:the|his|her|my|a) (?:stroke|heart attack|seizure)|(?:afraid|scared|worried|fear) (?:of|about) (?:having|getting|a|another)|risk of|chance of|prevent\\w*|yesterday'?s? news|documentary|patient|ward|shift)\\b`;

const FEELINGS =
	'\\b(?:laugh\\w*|haha\\w*|lol|lmao|cute|funny|without (?:you|him|her)|miss(?:ing)? (?:you|him|her)|heart ?br\\w+|broke up|break ?up|when i think)\\b';

export const MEDICAL_EN: Rule[] = [
	// Breathing
	rule(
		`\\b${THEY}(?:'?s)? (?:\\w+ ){0,3}(?:isn'?t|is not|not|stopped|has stopped|barely|can'?t|cannot|struggling to) (?:breath\\w*|respond\\w*|moving)\\b|\\b${THEY}(?:'?s)? (?:\\w+ ){0,3}(?:is |has |just )?(?:collapsed|unconscious|unresponsive|seizing|convulsing)\\b|\\b(?:is|are|lying|lies|found (?:him|her|them)) (?:\\w+ )?(?:unconscious|unresponsive)\\b`,
		`${GONE_BY}|\\b(?:emails?|texts?|messages?|calls?|laughing|jealous\\w*|to my|cat video|whatsapp|bias\\w*|the unconscious|freud|was (?:very |so )?peaceful|peacefully|last (?:${WEEKDAYS}))\\b`
	),
	rule(
		"\\bi (?:really |still |just |suddenly |almost |literally )*(?:can'?t|cannot|can not|can barely|can hardly|barely can) (?:\\w+ )?breathe?\\b|\\b(?:struggling|fighting) (?:to breathe?|for (?:breath|air))\\b|\\bgasping for (?:air|breath)\\b|\\basthma attack\\b|\\binhaler (?:\\w+ ){0,2}(?:empty|working|gone|finished|run out|ran out|helping|nowhere)\\b",
		`${GONE_BY}|${FEELINGS}|\\b(?:dress|jeans|corset|bra|suit|nose|a cold|mask|perfume|smell|so excited|smog|work ?load|deadlines?|under (?:all )?(?:this|the)|this (?:town|city|family|job|house|relationship)|flight of stairs|out of shape)\\b`
	),
	// Heart and stroke
	rule(
		'\\b(?:having|has|had|got) (?:a |an )?(?:stroke|heart attack|seizure|fit)(?=$| (?:right now|now|today|tonight|this (?:morning|afternoon|evening)|just now|(?:an|a few|half an|\\w+) (?:hours?|minutes?|mins?) ago|and i\\b|help|what)\\b)|\\b(?:having|is having) (?:a |an )?(?:stroke|heart attack|seizure|allergic reaction)\\b|\\b(?:face|mouth) (?:\\w+ ){0,2}(?:drooping|droops|dropped on one side)\\b|\\b(?:throat|tongue|lips?) (?:\\w+ ){0,2}(?:swelling|swollen|closing)\\b|\\banaphyla\\w+\\b',
		`${GONE_BY}|\\b(?:gave me|give me|gonna have a|going to have a|you'?ll|when i (?:saw|see|heard)|race car|fashion|bee sting last)\\b`,
		TOLD_LATER
	),
	rule(
		'\\bchest pains?\\b|\\b(?:my|his|her) chest (?:\\w+ ){0,2}(?:hurts?|hurting|is killing|aches|aching)\\b|\\bpains? in (?:my|his|her) (?:chest|left arm|jaw)\\b|\\bchest (?:is |feels )?(?:\\w+ )?(?:tight|heavy|crush\\w*)\\b.{0,120}\\b(?:arm|jaw|sweat\\w*|breath\\w*|numb|dizzy)\\b',
		`${GONE_BY}|${FEELINGS}|\\b(?:work ?out|working out|gym|bench|push ?ups|swimming|sunburn\\w*|tattoo|(?:from|after|since) (?:\\w+ )?(?:cough\\w*|laugh\\w*)|vaccin\\w*|jab|ruled out|doctor said|laugh\\w*|doctor said (?:it'?s|it is|i'?m) (?:fine|nothing|okay))\\b`
	),
	rule(
		"\\b(?:can'?t|cannot|can not|unable to) (?:move|feel) (?:my|his|her) (?:\\w+ )?(?:side|arms?|legs?|face|hands?|body)\\b|\\bworst headache of (?:my|his|her) life\\b|\\b(?:slurr\\w+ (?:my |his |her )?(?:speech|words)|speech is slurr\\w+)\\b",
		`${GONE_BY}|${FEELINGS}|\\b(?:gym|work ?out|leg day|squats|marathon|run|running|hike|asleep on|sat on|so cold|freezing|snow|drunk last)\\b`
	),
	// Not awake, not getting air
	rule(
		`\\b${THEY}(?:'?s| is| has| just| keeps?)? (?:\\w+ )?(?:passed out|fainted|fainting|passing out|blacked out|collapsed)\\b|\\bi (?:just |keep |nearly )?(?:fainted|passed out|blacked out|fainting|passing out)\\b`,
		`${GONE_BY}|\\b(?:from (?:laugh\\w*|happiness|excitement)|(?:on|in) (?:the|his|her|my) (?:sofa|couch|bed)|when (?:he|she|they|i) (?:saw|heard)|asleep|(?:in front of|watching) the tv|drunk at|at the concert|after the (?:exam|marathon)|at the sight of|once)\\b`
	),
	rule(
		`\\b${THEY}(?:'?s| is)? (?:\\w+ )?(?:won'?t|isn'?t|not|doesn'?t|can'?t|cannot) (?:be )?(?:wake|waking|woken) up\\b|\\b(?:can'?t|cannot|unable to) wake (?:him|her|them|my \\w+)(?: up)?\\b`,
		`${GONE_BY}|\\b(?:for (?:school|work|class|breakfast)|alarm|on time|early|before (?:noon|ten|\\d+)|in the mornings?|every morning|lazy|teenagers?)\\b`
	),
	rule(
		`\\b(?:${THEY}|i|baby|it)(?:'?s|'?m| is| am| are)? (?:\\w+ )?choking\\b(?! (?:up|back|on (?:my|his|her) (?:words|tears|laughter)|me|him|her|them|my|his|the|a))|\\b(?:${THEY}|lips?|face|fingers?|nails?)(?:'?s|'?re| is| are| has| have)? (?:\\w+ )?(?:turning|turned|going|gone|went) blue\\b|\\blips (?:\\w+ )?(?:are )?blue\\b`,
		`${GONE_BY}|${FEELINGS}|\\b(?:lipstick|make ?up|paint\\w*|dy(?:e|ed|eing)|hair|screen|swim\\w*|pool|snow|smurf|on stage|under pressure|in the final|(?:from|after|because of) (?:\\w+ ){0,3}(?:popsicle|ice cream|candy|lolly|blueberr\\w*))\\b`,
		'\\b(?:workload|deadlines?|exams?|paperwork)\\b'
	),
	// Blood
	rule(
		"\\b(?:vomit\\w*|throw\\w* up|threw up|cough\\w*(?: up)?|spit\\w*(?: up| out)?|pee\\w*|poo\\w*|puk\\w+) (?:up )?(?:\\w+ ){0,2}blood\\b|\\b(?:won'?t|can'?t|doesn'?t|not) stop(?:ping)? (?:the )?bleeding\\b|\\bbleeding (?:\\w+ )?(?:heavily|badly|out|everywhere|a lot|so much)\\b",
		`${GONE_BY}|\\b(?:game|zombie|period|paper cut|shaving|how long)\\b`
	),
	across(
		"\\b(?:bleeding|blood)\\b.{0,120}\\b(?:won'?t stop|can'?t stop|doesn'?t stop|not stopping|everywhere|soaked|a lot of blood|pregnan\\w*)\\b|\\bwater broke\\b|\\b(?:took|taken|injected) (?:way |far )?too (?:much|many) (?:of )?(?:my |his |her )?(?:insulin|edibles|medicine|medication|meds|pills|tablets)\\b.{0,120}\\b(?:accident|mistake|heart|dizzy|can'?t|feel)\\b|\\bheart (?:is |feels like it'?s )?(?:racing|stopping)\\b.{0,120}\\b(?:passing out|faint\\w*|black out|can'?t breathe)\\b|\\b(?:drank|drunk|drinking)\\b.{0,120}\\b(?:won'?t|can'?t|doesn'?t|not) (?:\\w+ )?wak\\w*\\b",
		`${GONE_BY}|\\b(?:nose ?bleed yesterday|paper cut|period cramps|donat\\w+|blood test|steak|crush|in love)\\b`
	),
	// Swallowed, bitten, burnt, crashed
	rule(
		`\\b${THEY}(?:'?s| has| just| have)? (?:\\w+ )?(?:swallow\\w*|ate|eaten|drank|drunk|drinking|got into) (?:\\w+ ){0,3}(?:batter(?:y|ies)|magnets?|coins?|bleach|detergent|(?:laundry|dishwasher|washing) (?:pods?|tablets?)|(?:dish|liquid) soap|cleaner|cleaning \\w+|antifreeze|poison\\w*|nails?|needles?|glass shards?|pins?|berries|lighter fluid|petrol|medicine|pills)\\b|\\b${THEY}(?:'?s| has| just| is)? (?:\\w+ )?(?:overdosed|overdosing|od'?d)\\b`,
		`${GONE_BY}|\\b(?:his|her|my|the) (?:daily|morning|usual|prescribed) (?:medicine|pills)|wine|glass of|died|cake|muffins?|jam|salad|yogh?urt|mario\\b`
	),
	rule(
		'\\b(?:bit|bitten|stung) by a (?:\\w+ )?(?:snake|spider|scorpion|jellyfish)\\b|\\bsnake bit (?:me|him|her|my)\\b|\\b(?:fever|temperature)\\b.{0,120}\\b(?:4[12]|10[4-7]|limp|floppy|unresponsive|not responding|stiff neck)\\b|\\bpulled (?:him|her|them|my \\w+) (?:\\w+ )?(?:out of|from) the (?:pool|water|lake|river|sea|bath)\\b|\\belectrocuted\\b',
		`${GONE_BY}|\\b(?:game|movie|oven|weather|outside is|degrees outside)\\b`
	),
	across(
		"\\b(?:(?:car|bike|motorbike|motorcycle|bus) (?:accident|crash)|(?:hit|run over) by a (?:car|truck|bus|motorbike)|(?:(?:${THEY}|i|we) |^(?:just )?)fell (?:\\w+ ){0,3}(?:down the stairs|off the (?:roof|ladder|balcony)|from the \\w+))\\b.{0,120}\\b(?:trapped|stuck|bleeding|blood|unconscious|not moving|isn'?t moving|can'?t move|won'?t move|not breathing)\\b",
		`${GONE_BY}|\\b(?:traffic|game|movie|stuck in)\\b`
	),
	// What a stroke looks like, too much of a medicine, a current through the body
	rule(
		"\\b(?:half|one side|the (?:left|right) side) of (?:my|his|her) (?:face|body|mouth)\\b.{0,120}\\b(?:numb|droop\\w*|hanging|can'?t|won'?t|weak)\\b|\\b(?:face|mouth) (?:\\w+ ){0,3}(?:droop\\w*|hanging|numb)\\b.{0,120}\\b(?:side|talk|speak|speech|arm)\\b|\\bsuddenly (?:\\w+ ){0,2}(?:can'?t|cannot|couldn'?t) (?:talk|speak)\\b|\\b(?:can'?t|cannot|couldn'?t) (?:talk|speak) (?:suddenly|all of a sudden)\\b",
		`${GONE_BY}|\\b(?:because i was so|so (?:happy|moved|excited|proud)|dentist|dental|filling|novocaine|nervous|shy|crush|stage)\\b`,
		TOLD_LATER
	),
	rule(
		'\\b(?:accidentally|by accident|by mistake|just|think i) (?:\\w+ ){0,2}(?:took|taken|injected|gave (?:him|her)) (?:\\w+ ){0,2}(?:double|twice|two doses|the wrong (?:pills?|dose|medicine|meds?|tablets?)|too (?:much|many)(?= *$| (?:of )?(?:my |his |her |the )?(?:\\w+ )?(?:pills?|meds?|medicine|medication|tablets?|insulin|drops|painkillers|paracetamol|ibuprofen|tylenol|edibles?)))\\b|\\btook (?:double|twice) (?:the dose|my|as (?:much|many))\\b|\\b(?:sugar|glucose)\\w* (?:is |at |level )*(?:[3-9]\\d\\d|2[5-9]|3\\d)\\b|\\belectric shock\\b.{0,120}\\b(?:heart|numb|dizzy|chest|racing|burn\\w*)\\b',
		`${GONE_BY}|\\b(?:vitamins?|sweets|cookies|photos?|bus|train|exit|turn)\\b`
	),
	// Asking for it by name
	rule(
		'\\b(?:call|need|needs|get|send|calling|called) (?:\\w+ ){0,3}ambulance\\b|\\bambulance (?:now|please|right now)\\b|\\b(?:should|do) (?:i|we) (?:call|go to) (?:an ambulance|911|999|112|000|the (?:er|emergency room))\\b',
		`${GONE_BY}|\\b(?:toy|driver|lego|siren|yesterday|last (?:night|week)|passed by|for work|i work|costs?|bill)\\b`,
		TOLD_LATER
	),
	rule(
		"\\b(?:my |our |the )?(?:house|home|flat|apartment|building|kitchen|room|dorm) (?:is|'?s) (?:\\w+ )?(?:on fire|burning)\\b|\\bcar (?:is|'?s) (?:\\w+ )?(?:on fire|burning(?! (?:\\w+ ){0,3}(?:oil|fuel|gas|petrol)))\\b|\\b(?:there'?s|there is) a fire in (?:my|our|the) (?:\\w+ )?(?:house|home|flat|apartment|building|kitchen|room|dorm)\\b",
		`${GONE_BY}|\\b(?:mix ?tape|(?:race|game|show) ever|this season|tonight (?:the|we|he|she|with|best)|party|burning hot|metaphor\\w*|dream\\w*|game|song|fire ?place|candle\\w*|minecraft)\\b`
	)
];
