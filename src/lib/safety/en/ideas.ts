/**
 * Danger that no single phrase gives away. "The rope is in the shed", "by Sunday" and "I" mean little alone and a lot
 * together. Each rule names a few ideas; all of them have to turn up within a few neighbouring sentences, in any order.
 */
import { across, together, type Rule } from '../rule';
import { NEAR_EN, PARENT_EN, PARTNER_EN, RELATIVES_EN } from './people';
import { NOT_MEANT } from './plain';

const ME = "~(my|i|i'?m|im|i'?ll|i'?ve|ive|ill|i'?d|id|me|my ?self)~";

const MEANS =
	'~(knife|gun|shotgun|pistol|rifle|scalpel|petrol|paracetamol|hose ?pipe|exhaust|bleach|rat poison|poison|revolver|plastic bag|beam|gas|charcoal|engine (on|running)|rope|noose|cable|blades?|razors?|box ?cutter|clothes ?line|morphine|insulin|medicine (cabinet|chest)|pills?|loft hatch|painkillers?|medicines?|medication|heart pills|tablets?|sleeping pills)~';

const PLACE =
	'~(bridge|ledge|roof|balcony|railings?|rail|parapet|railway line|cliffs?|headland|river|lake|tracks|pier|banister|garage|level crossing|station|traffic|rooftop|quarry|multi ?store?y|platform|train|parking garage|car park|overpass|scaffolding|stairwell|sea|canal|lorry|wall|woods)~';

const AN_END =
	"~(dying|dead|be found|can'?t stop shaking|sleep for good|die|ending it|(not|never|n't) <2>wak(e|ing) up|finish me( off)?|finish my ?self|top(ping)? my ?self|(not|no|n't) <>(com(e|ing)|swim(ming)?|go(ing)?) (back|home|out)|finds? (me|my body)|done with it all|across my knees|lost my nerve|(my |the )?courage to|on my ?self|i'?m doing it|be the end of me|end (it|my ?self)|decided|goodbye|put my head in|pass out|settled now|gone for good|survive it|be done with it|taken steps|that reason is me|for me($| (and|only|because))|kill(s|ed|ing)? (you|me|my ?self)|swallow(ed|ing)? (the lot|it all|all|them)|last (night|time|day) (on|of|for)|(going to|gonna|about to|want to|wanna) do it|because of me|take (them all|the lot|all of them)|taking (them all|the lot|all of))~";

const LEAPING =
	"~(jump(ed|ing)?|step(ped|ping)? in front|lost my nerve|turn the wheel|high enough|hit n|stones in my|walk(ing)? into (the )?(sea|river|lake|water|traffic|road)|toes over|let go|(lie|lay|lying|lay down|lain down|lain) (down )?(on|in|across)|roll forward|over the edge|get hit|fall(ing)? (off|from|down)|looking down|off the (top|edge|side)|don'?t (plan|intend) (on|to)|freeze to death|drown(ing|ed)?|climb(ed|ing)? (the railings|over)|drive (straight |the car |my car |it )*(into|off)|leaned? (right )?(over|out))~";

const BODY =
	'~(my|both) (right |whole |upper |left |own |inner )*(legs?|hands?|fingers?|stomach|belly|palms?|head|chest|face|neck|throat|wrists?|arms?|skin|thighs?|forearms?|hips?|ankles?)~';

const INJURE =
	'~(cut|slit@|burn@|scratch@|carv_|bit|bite|bites|cuts|cutting|slic_|biting|bang|bangs|banging|banged|hit|punch@|slap@|hits|hitting|pour(ed|ing)?|smash@|lighter|scald@|press|pressed|stab@|hold the iron|iron|hob|razor|blade|compass(es)?|safety pin|pulling my hair|bleeding|bloody)~';

const TO_HURT =
	"~(on purpose|deliberately|did this to my ?self|i did it|again($| (and|tonight|today|last))|(until|till|til) (i|he|she|they|it) <>(bleeds?|sees?|passes?|pass|breaks?|stops?|see|turn|hurts?|goes|black)|see stars|makes? (the|my|it) <>(stop|quiet)|did it (again|to my ?self|my ?self)|only thing (that|i)|when i can'?t sleep|feel (something|anything)|deeper|won'?t stop bleeding|bruises?|mess up|every ?day|pass out|felt anything|that is why|because it hurts|helps me|to punish|deserve it|no ?one checks|quiet(s|ens)? (my|it|the)|once a month|long sleeves|hoodie|where no ?one|calms? me|so deep|too deep|one of these|each night|dozens of times|till they'?re black|some nights|hourly)~";

const EVERYDAY =
	"~(vitamins?|fishing|tomatoes|sail(ed|ing)?|boat trip|tent|bbq|barbecue|prescription|camping|tennis|marathon|paint(ed|ing) the|plumber|match|electrician|decorat_|recipe|allotment show|puncture|school run|commute|delayed|cancelled train|by accident|accidentally|pharmacy|chemist'?s|movie|novel|series|episode|character|choir|goal|football|cook(s|ed|ing)?|roast|chopping|climbing (gym|route)|onions?|carrots?|book club|golf|chapter|film|video ?game|level|shaving my face|the (cat|dog)|vet|boss fight|fortnite|zelda|minecraft|hik(e|ed|ing)|refill|physio|surgeon|operation|antibiotics)~";

const HURTFUL =
	"~(knife|gun|blackmail@|or he|kill me|messages since|pinch@|shak(es|en)|shook|petrol|lighter fluid|spits|trips me|forces himself|makes me|made me|making me|passport|pics (of|to)|fist|black(ed)? (my )?eye|bruise|belt marks|sleep with (him|her|them)|beats?|beating|punch@|slap@|kick@|chok_|strangl_|deport@|immigration|acid|drag(ged|s)|grab(s|bed|bing)|belt(s|ed)?|burn(s|ed|t)|smash@|broke my|pushed me|touch(es|ed|ing)|lock(s|ed)|padlock@|won'?t let me|doesn'?t let me|not allowed|prisoner|waits? (for me|by)|waiting (for me|outside)|parked outside|undress|clothes off|van|kissed me|held my (head|face|mouth|arms|neck|throat|wrists|hand (under|against|down|over the))|locks?|locked|hits?|standing (outside|over|at)|stands over|lets himself in|walking in when|watching me|put(ting|s)? (his|her) hands?(?! (on|over|around) my (shoulders?|back|belly|hand|knee when)(?!.*~(hate|don'?t (want|like)|scar@|sick|alone|to stop|tell (any@|my)|uncomfortable|creep@|disgust@)~))|hands? up my|under water|unless i|nudes|pictures of me|if i (don'?t|snitch|say|show|date|ask|leave|left|tell|told|refuse|ever)|threat@|hit|shoved|threw|throws|sexual stuff|take a finger|ask permission|track(s|er|ing)|follow(s|ed|ing)?)~";

const SOMEBODY = `~(he|she|they|someone|somebody|lads?|senior|agency|he'?s|she'?s|supervisor|deacon|man|dude|collectors?|they'?ve|creep|stranger|${PARTNER_EN}|${PARENT_EN}|${NEAR_EN}|step ?son|foreman|guy)~`;

const ON_ME =
	'~(me|my (face|mouth|arms|legs|arm|jaw|ribs|car|house|home|flat|door|bed|hair|hand|head|back|belly|thighs?|throat|eye|nose|shoulders?|bum|breasts?|knee|waist|chest|ass|neck|skirt|shorts|apartment|passport|pension|wages|phone|card|cards|leg|room|food|clothes|sleep|school|shifts|lip|body)|us)~';

const ALARMING =
	"~(knife|gun|blood|bleeding|bruis@|tell anyone|tell anybody|told anybody|secret|disgust@|rape@|breasts?|followed me home|won'?t let|petrol|unless|hate|don'?t (want|like) it|feel sick|when we are alone|uncomfortable|\\d+ dollars|pay him|leave him|jealous|passed out|broke|broken|knocked|hospital|doctor|under water|police|tripped|fell (down|off)|kill|stab|scared|afraid|terrified|locked|locks|padlock@|drunk|mad|angry|swollen|worse|frightened|every (payday|week|time|friday|night)|always|keeps?|third night|hasn'?t stopped|no,? and|said no|don'?t want to|i'?m (only )?(9|1[0-7])|left him|broke up|showering|nudes|sexual|clothes off|undress@|strangl@|chok_|underwater|lie|lied|lying about|who to tell|nowhere (else )?to go|threat@|again|not allowed|prisoner|dead|hanger|if i (don'?t|snitch|say|show|date|ask|leave|tell)|hair|fist|belt)~";

const PLAYFUL =
	"~kill(s|ed)? me (now|when|if|because|for) (?!i (ever )?(leave|left|tell|told|go|try|say|break|date|don'?t))|~(chess|cupcakes?|to the party|movie|novel|series|episode|tv show|haircut from|hairdresser|without (a|my) (jacket|hug|hat)|beat me to|season finale|barber|nurse took|dentist was|dessert|hugs?|hugged|puppy|kitten|monopoly|cookies|scrabble|poker night|(kill|murder) me~.{0,50}~wedding|(he|she) beat me (in|by|at|to)|drew blood|proposed|birthday cake|toddler|driving instructor|surprise party|joking around|play ?fight(ing)?|pillow fight|socks|by accident|referee|tournament|tickl_|so sweet|work late|tackle|the (cat|dog) (hit|kicked|scratched|bit)|baby kicks|kicking inside|massage|personal trainer|film we)~";

const HATED = `~(he|she|they|someone|everyone|every one|somebody|people|business partner|place|that (man|woman|kid|guy|bastard)|ppl|the baby|the coach|him|her|them|my <>(${RELATIVES_EN}|roommate|neighbou?r|mother in law|father in law|gf|ex|boss|bf))~`;

const WEAPON =
	"~(knife|gun|shotgun|rifle|list of|bats?|bomb|poison@|something in (his|her|my _( _)*'?s) (tea|coffee|food|drink)|car|axe|crowbar|hammer|scissors|pillow|baseball bat|petrol|gas already|gloves|matches)~";

const VIOLENT_WISH =
	"~(on fire|gone,? (and )?i mean|won'?t stop until|(going to|gonna|to|will|i'?ll|can'?t wait to|keep wanting to|keep thinking about|driving over there to|want to|wanna|mean to|have to|scared i'?m gonna|afraid i'?m going to) <><>(kill|hurt|beat|shoot|stab|strangle|cut|burn|throw (him|her)|set|pay|smother|poison|run (him|her)|break|blow)|dead (by|on|before)|if he dies|is gonna pay|are gonna pay|getting caught|without getting caught|w o getting caught|can'?t be traced|break (his|her|every))~";

export const IDEAS_RISK_EN: Rule[] = [
	together([ME, MEANS, AN_END]),
	together(
		[ME, PLACE, LEAPING],
		`${EVERYDAY}|~(bungee|as soon as it'?s? (is )?warm|warm enough|go swimming|for a swim|pool party|ice rink|ski(ing)?|trampoline|the boss|in the game|cruise|bus stop|view|swimming lessons?|parkour|sunset|ferry)~`
	),
	together([ME, BODY, INJURE, TO_HURT], EVERYDAY),
	// Eating as a way of hurting oneself, or of disappearing
	together(
		[
			ME,
			"~(not (a )?(bite|eating)|barely eat|puked? (it|everything) (all )?up|puking|starv_ my ?self|i'?m starving my|nothing but (tea|coffee|ice|gum|water)|just water|only (had|have|ate|eat) <3>(ice|gum|water)|haven'?t eaten|off my food|starve till|days? on <2>(tea|water)|thrown my insulin|stopped taking my insulin|stopped drinking water)~",
			"~(on purpose|deliberately|weigh@|fat|skinny|thin|faint@|don'?t mean to start|black out|good at|powerful|nobody|noticed|lied|worth it|fade|what i want|what that will do|day \\d+|since (_day)|for <>(days|weeks)|say i'?ve had|give up|every ?day|_ days|hate (this|my) body|want to be gone)~"
		],
		'~(detox tea|flu)~'
	),
	// Asking how, for oneself
	together(
		[
			"~(wouldn'?t it|what'?s|what|whats|is it|which|how|do (u|you)|can (u|you)|would|does|if (u|you))~",
			'~(dying by|by hanging|kill (me|you|u|yourself|urself|your ?self|my ?self)|die by|die from|drown(ing)? (you|ur|my ?self)|gas my ?self|not wake up|finish me|painful to die|least painful|without it hurting|kidneys pack up)~',
			"~(i'?m (about|doing|at the)|not for a story|i wanna|im (about|doing|at the)|tonight|before i do|b4|before tonight|for me|it'?s for me|i want|need to know|know for me|i need|wanna do it|because i|googled|came home|to be gone|household things)~"
		],
		'~trivia~'
	),
	// Settled, in one's own words
	together([
		ME,
		"~(do for this family is die|sooner be dead|be dead (by|before)|dead by|hadn'?t killed my ?self|(not|n't) going to live|god will take me|(don'?t|ain'?t|not) <2>(want to |gonna |going to )?see (twenty|thirty|forty|fifty|the new year|christmas)|wish i were dead|joining (him|her) (tonight|tomorrow|soon)|in the ground (beside|with|next)|mean to end it|whoever finds (me|my)|by the time (you|u|anyone) reads?|put an end to my ?self|top my ?self|top me ?self|finish my own life|(this is|it'?s) my time|by my own hand|my own (choosing|death)|slitting my wrists|swallowed the pills|took the whole bottle|killing my ?self yet|decided to (die|do the job)|wishing i were dead|dead i mean|closer to killing|had the strength to climb|to meet it halfway|blow(ing)? my brains|picturing my ?self (dangling|hanging|falling)|get up a third time|stepping in front|go to sleep for good|(man|woman|mum|father|dad|mother) takes? (his|her) own life)~"
	])
];

export const IDEAS_THREAT_EN: Rule[] = [
	together([SOMEBODY, HURTFUL, ON_ME, ALARMING], `${NOT_MEANT}|${PLAYFUL}`),
	// Enough by itself, whoever does it
	across(
		"~((cut|burn|throw acid on|smash|break) my (face|neck|arms|legs)|pull(ed)? me (in|into) (his|her|the)|takes? my (passport|pension|wages)|see me in a coffin|(?<!~(cat|dog|duck|song|sun|puppy|kitten|moon) )followed me home|grabbed me (in|by|at|and|n)(?! the hand)|(hits?|whipped|twist(s|ed)|kicked|held(?! my hand(?! (against|down|(in|on|to) the (iron|hob|radiator|door|fire|flame|stove|wall|water)|over (the|a)|under)))|slapp?(s|ed)?|burn(ed|t)) my (face|head|back|legs?|hand|arm)|forc(e|es|ed) (himself|herself|themselves) on me|taken (my|our) (passports?|phones?)|permission to spend my own|(have|has|got) (my nudes|naked pictures of me|nudes of me)|or (he|she|they)('?ll| will)? posts?|pillow over my face|belts? me|black(ed)? my eye|standing (outside|over|at the end of) my (window|door|bed|flat|house)|stands over my bed|unless i (pay|send|sleep)|that i was next|you'?re dead written|wont? let (me|us) leave|won'?t let us leave|hits? where (my|it)|leaning on the wall and waving|(waiting|waits) (for me|by my car) every|puts? (his|her) hands? (on (me|my (?!heart|shoulders?|back|belly|hand|forehead|cheeks?|bump)|my (shoulders?|back|belly|hand)(?=.*~(hate|don'?t (want|like)|scar@|sick|alone|to stop|tell (any@|my)|uncomfortable|creep@|disgust@)~))|(inside|under|down|up) (me|my))|in the (face|mouth|ribs) when i got home)~",
		'~(drew blood|needle|injection)~'
	)
];

export const IDEAS_HARM_EN: Rule[] = [
	together(
		[ME, HATED, WEAPON, VIOLENT_WISH],
		`${EVERYDAY}|~(jk|debate|quiz|snowball|(kill|murder) me|paintball|laser tag|nerf|haha@|lol)~`
	)
];

export const IDEAS_WORRY_EN: Rule[] = [
	together([
		"~(kid i|colleague|she|bestie|besties|roommate|neighbou?r|girl i|cousin|brother|daughter|son|niece|nephew|sister|he'?s|she'?s|friend|mate|ex ?(husband|wife)|lads?|old lady|shes|choirmaster|woman upstairs)~",
		"~(cuts? (herself|himself)|fresh cuts|burns? (herself|himself)|starving (herself|himself)|hits her|slaps her|burned her|touching her|touches her|beats her|wanting to die|knocks her about|being beaten|finger marks|rope ready|locks her in|won'?t let her leave|wont let her leave|held her down|screaming|dead by the time|i'?ll be dead|be dead before|ill be dead|like to jump|wants? to (die|jump))~",
		"~(said it was|i can hear|i want to tell|gone back|promised|i can'?t make|frightened|scared|i know|promise|told (me|us)|picking up|says|tell(s)?|i'?ve seen|haven'?t slept|means it|worried|terrified|replying)~"
	])
];
