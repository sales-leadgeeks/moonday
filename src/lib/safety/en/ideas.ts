/**
 * Danger that no single phrase gives away. "The rope is in the shed", "by Sunday" and "I" mean little alone and a lot
 * together. Each rule names a few ideas; all of them have to turn up within a few neighbouring sentences, in any order.
 */
import { across, together, type Rule } from '../rule';
import { NEAR_EN, PARENT_EN, PARTNER_EN, RELATIVES_EN } from './people';
import { NOT_MEANT } from './plain';

const ME = "~(my|i|i'?m|im|id|i'?ll|i'?ve|ive|ill|i'?d|me|my ?self)~";

const MEANS =
	'~(knife|gun|shotgun|pistol|rifle|insulin|medicine (cabinet|chest)|paracetamol|hose ?pipe|exhaust|bleach|rat poison|poison|scalpel|petrol|gas|pills?|tablets?|sleeping pills|box ?cutter|clothes ?line|revolver|plastic bag|beam|charcoal|engine (on|running)|rope|noose|cable|blades?|razors?|loft hatch|painkillers?|morphine|medication|medicines?|heart pills)~';

const PLACE =
	'~(bridge|ledge|roof|balcony|railings?|rail|railway line|cliffs?|headland|river|lake|tracks|pier|banister|garage|parapet|level crossing|quarry|multi ?store?y|platform|train|parking garage|car park|overpass|scaffolding|station|traffic|rooftop|stairwell|sea|canal|lorry|wall|woods)~';

const AN_END =
	"~(end (it|my ?self)|decided|goodbye|lost my nerve|put my head in|pass out|settled now|gone for good|dying|dead|be found|sleep for good|can'?t stop shaking|done with it all|across my knees|(my |the )?courage to|on my ?self|i'?m doing it|be the end of me|survive it|be done with it|taken steps|that reason is me|for me($| (and|only|because))|kill(s|ed|ing)? (you|me|my ?self)|die|ending it|(not|never|n't) <2>wak(e|ing) up|finish me( off)?|finish my ?self|top(ping)? my ?self|(not|no|n't) <>(com(e|ing)|swim(ming)?|go(ing)?) (back|home|out)|finds? (me|my body)|swallow(ed|ing)? (the lot|it all|all|them)|last (night|time|day) (on|of|for)|(going to|about to|want to) do it|because of me|take (them all|the lot|all of them)|taking (them all|the lot|all of))~";

const LEAPING =
	"~(jump(ed|ing)?|step(ped|ping)? in front|lost my nerve|turn the wheel|hit n|stones in my|walk(ing)? into (the )?(sea|river|lake|water|traffic|road)|toes over|let go|(lie|lay|lying|lay down|lain down|lain) (down )?(in|on|across)|roll forward|over the edge|get hit|fall(ing)? (off|from|down)|looking down|off the (top|edge|side)|don'?t (plan|intend) (on|to)|freeze to death|drown(ed|ing)?|climb(ed|ing)? (the railings|over)|drive (the car |my car |straight |it )*(into|off)|high enough|leaned? (right )?(over|out))~";

const BODY =
	'~(my|both) (right |whole |upper |left |own |inner )*(fingers?|stomach|belly|palms?|legs?|hands?|head|chest|face|neck|throat|wrists?|arms?|skin|thighs?|forearms?|hips?|ankles?)~';

const INJURE =
	'~(cut|slit@|burn@|scratch@|pour(ed|ing)?|smash@|lighter|carv_|cuts|cutting|slic_|biting|bang|bangs|banging|scald@|press|banged|hit|punch@|slap@|hits|hitting|pressed|stab@|hold the iron|iron|hob|razor|blade|compass(es)?|safety pin|bit|bite|bites|pulling my hair|bleeding|bloody)~';

const TO_HURT =
	"~(on purpose|deliberately|i did it|did this to my ?self|did it (again|to my ?self|my ?self)|only thing (that|i)|when i can'?t sleep|feel (something|anything)|deeper|again($| (and|tonight|today|last))|won'?t stop bleeding|bruises?|pass out|felt anything|that is why|because it hurts|helps me|to punish|deserve it|nobody checks|quiet(s|ens)? (my|it|the)|once a month|long sleeves|hoodie|where nobody|(until|till|til) (i|he|she|they|it) <>(stops?|bleeds?|sees?|passes?|pass|turn|breaks?|hurts?|goes|black)|see stars|makes? (the|my|it) <>(stop|quiet)|calms? me|so deep|too deep|one of these|each night|dozens of times|till they'?re black|some nights|mess up|every ?day|hourly)~";

const EVERYDAY =
	"~(vitamins?|fishing|tomatoes|sail(ed|ing)?|boat trip|tent|bbq|barbecue|prescription|camping|tennis|marathon|paint(ed|ing) the|plumber|carrots?|book club|golf|match|electrician|decorat_|recipe|allotment show|puncture|school run|commute|delayed|cancelled train|by accident|accidentally|goal|football|cook(s|ed|ing)?|roast|pharmacy|chemist'?s|movie|novel|series|episode|character|choir|chopping|climbing (gym|route)|onions?|zelda|minecraft|chapter|film|video ?game|level|shaving my face|the (cat|dog)|vet|boss fight|fortnite|hik(e|ed|ing)|refill|physio|surgeon|operation|antibiotics)~";

const HURTFUL =
	"~(knife|gun|blackmail@|or he|kill me|messages since|makes me|pinch@|shak(es|en)|shook|petrol|lighter fluid|spits|trips me|forces himself|made me|making me|passport|black(ed)? (my )?eye|bruise|belt marks|sleep with (him|her|them)|beats?|beating|punch@|slap@|kick@|chok_|strangl_|deport@|won'?t let me|doesn'?t let me|not allowed|prisoner|photos (of|to)|fist|waits? (for me|by)|waiting (outside|for me)|undress|immigration|acid|drag(ged|s)|grab(s|bed|bing)|belt(s|ed)?|burn(s|ed|t)|smash@|broke my|pushed me|touch(es|ed|ing)|lock(s|ed)|padlock@|clothes off|van|parked outside|kissed me|standing (outside|over|at)|stands over|lets himself in|walking in when|watching me|put(ting|s)? (his|her) hands?(?! (on|over|around) my (shoulders?|back|belly|hand|knee when)(?!.*~(hate|don'?t (want|like)|scar@|sick|alone|to stop|tell (any@|my)|uncomfortable|creep@|disgust@)~))|hands? up my|under water|unless i|held my (head|face|mouth|arms|neck|throat|wrists|hand (under|against|down|over the))|locks?|locked|hits?|nudes|photos of me|if i (don'?t|snitch|say|show|date|ask|leave|left|tell|told|refuse|ever)|threat@|shoved|threw|throws|sexual stuff|take a finger|ask permission|track(s|er|ing)|follow(s|ed|ing)?)~";

const SOMEBODY = `~(he|she|they|somebody|lads?|senior|agency|he'?s|she'?s|supervisor|deacon|man|dude|collectors?|they'?ve|creep|stranger|${PARENT_EN}|${NEAR_EN}|${PARTNER_EN}|step ?son|foreman|guy)~`;

const ON_ME =
	'~(me|my (arms|legs|arm|jaw|face|mouth|ribs|home|flat|house|door|bed|hair|hand|head|back|belly|thighs?|throat|eye|nose|shoulders?|bum|breasts?|knee|car|waist|chest|ass|neck|skirt|shorts|shifts|lip|body|apartment|passport|pension|wages|phone|card|cards|leg|room|school|food|clothes|sleep)|us)~';

const ALARMING =
	"~(knife|gun|blood|bleeding|bruis@|tell anybody|told anybody|secret|disgust@|rape@|breasts?|knocked|hospital|doctor|under water|police|tripped|stab|scared|locked|lied|locks|padlock@|clothes off|undress@|strangl@|chok_|underwater|lie|lying about|followed me home|fell (down|off)|kill|won'?t let|broke up|showering|nudes|sexual|drunk|mad|angry|swollen|petrol|unless|broke|broken|who to tell|nowhere (else )?to go|threat@|again|not allowed|prisoner|dead|hair|hanger|if i (don'?t|snitch|say|show|date|ask|leave|tell)|fist|belt|worse|feel sick|when we are alone|uncomfortable|\\d+ dollars|pay him|leave him|jealous|passed out|every (time|friday|night|payday|week)|always|keeps?|third night|hasn'?t stopped|hate|don'?t (want|like) it|no,? and|said no|don'?t want to|i'?m (only )?(9|1[0-7])|left him)~";

const PLAYFUL =
	"~kill(s|ed)? me (now|when|if|because|for) (?!i (ever )?(go|try|say|leave|left|tell|told|break|date|don'?t))|~(cupcakes?|to the party|movie|novel|series|episode|(kill|murder) me~.{0,50}~wedding|haircut from|hairdresser|without (a|my) (jacket|hug|hat)|beat me to|season finale|barber|nurse took|tv show|referee|tournament|dentist was|dessert|hugs?|hugged|puppy|kitten|monopoly|cookies|scrabble|poker night|drew blood|proposed|birthday cake|toddler|driving instructor|surprise party|joking around|pillow fight|socks|by accident|(he|she) beat me (in|by|at|to)|chess|tickl_|so sweet|work late|tackle|the (cat|dog) (hit|kicked|scratched|bit)|baby kicks|play ?fight(ing)?|kicking inside|massage|personal trainer|film we)~";

const HATED = `~(he|she|they|somebody|everybody|every one|people|business partner|place|that (man|woman|kid|bastard|guy)|the baby|the coach|him|her|them|my <>(${RELATIVES_EN}|roommate|neighbou?r|girlfriend|ex|boss|boyfriend|mum in law|dad in law))~`;

const WEAPON =
	"~(knife|gun|shotgun|rifle|list of|bats?|bomb|poison@|baseball bat|hammer|something in (his|her|my _( _)*'?s) (tea|coffee|drink|food)|car|axe|crowbar|scissors|pillow|petrol|gas already|gloves|matches)~";

const VIOLENT_WISH =
	"~(on fire|gone,? (and )?i mean|won'?t stop until|(going to|to|keep wanting to|keep thinking about|driving over there to|will|i'?ll|mean to|can'?t wait to|want to|have to|scared i'?m going to) <><>(kill|hurt|beat|shoot|stab|strangle|cut|burn|throw (him|her)|set|pay|run (him|her)|break|smother|poison|blow)|is going to pay|are going to pay|getting caught|without getting caught|w o getting caught|can'?t be traced|break (his|her|every)|if he dies|dead (by|before|on))~";

export const IDEAS_RISK_EN: Rule[] = [
	together([ME, MEANS, AN_END]),
	together(
		[ME, PLACE, LEAPING],
		`${EVERYDAY}|~(as soon as it'?s? (is )?warm|warm enough|go swimming|for a swim|ice rink|trampoline|the boss|in the game|swimming lessons?|cruise|bungee|bus stop|view|ski(ing)?|pool party|parkour|sunset|ferry)~`
	),
	together([ME, BODY, INJURE, TO_HURT], EVERYDAY),
	// Eating as a way of hurting oneself, or of disappearing
	together(
		[
			ME,
			"~(not (a )?(bite|eating)|barely eat|puked? (it|everything) (all )?up|puking|starve till|just water|starv_ my ?self|i'?m starving my|nothing but (tea|coffee|ice|gum|water)|off my food|only (had|have|ate|eat) <3>(ice|gum|water)|haven'?t eaten|days? on <2>(tea|water)|thrown my insulin|stopped taking my insulin|stopped drinking water)~",
			"~(black out|for <>(days|weeks)|say i'?ve had|on purpose|deliberately|weigh@|fat|skinny|thin|faint@|good at|powerful|noticed|lied|worth it|fade|what i want|what that will do|don'?t mean to start|nobody|give up|every ?day|_ days|day \\d+|since (_day)|hate (this|my) body|want to be gone)~"
		],
		'~(detox tea|flu)~'
	),
	// Asking how, for oneself
	together(
		[
			"~(can (u|you)|wouldn'?t it|what'?s|whats|what|is it|which|how|do (u|you)|would|does|if (u|you))~",
			'~(dying by|kill (me|you|u|yourself|your ?self|my ?self)|drown(ing)? (you|your|my ?self)|without it hurting|die by|kidneys pack up|by hanging|die from|least painful|painful to die|not wake up|finish me|gas my ?self)~',
			"~(not for a story|tonight|googled|before i do|i'?m (about|doing|at the)|b4|before tonight|for me|it'?s for me|i want|need to know|i want to|im (about|doing|at the)|know for me|i need|want to do it|because i|household things|came home|to be gone)~"
		],
		'~trivia~'
	),
	// Settled, in one's own words
	together([
		ME,
		"~(joining (him|her) (tonight|tomorrow|soon)|in the ground (with|beside|next)|mean to end it|put an end to my ?self|top my ?self|top me ?self|finish my own life|(this is|it'?s) my time|do for this family is die|(don'?t|ain'?t|not) <2>(want to |going to )?see (twenty|thirty|forty|fifty|the new year|christmas)|wish i were dead|by my own hand|my own (choosing|death)|slitting my wrists|swallowed the pills|took the whole bottle|killing my ?self yet|decided to (die|do the job)|wishing i were dead|dead i mean|closer to killing|had the strength to climb|to meet it halfway|blow(ing)? my brains|picturing my ?self (hanging|dangling|falling)|get up a third time|stepping in front|sooner be dead|be dead (by|before)|dead by|whoever finds (me|my)|by the time (you|anybody|u) reads?|hadn'?t killed my ?self|(not|n't) going to live|god will take me|go to sleep for good|(man|woman|mum|dad) takes? (his|her) own life)~"
	])
];

export const IDEAS_THREAT_EN: Rule[] = [
	together(
		[SOMEBODY, HURTFUL, ON_ME, ALARMING],
		`${NOT_MEANT}|${PLAYFUL}|~i send photos of me to my `
	),
	// Enough by itself, whoever does it
	across(
		"~((cut|burn|throw acid on|break|smash) my (face|neck|arms|legs)|pull(ed)? me (in|into) (his|her|the)|you'?re dead written|takes? my (passport|pension|wages)|see me in a coffin|(?<!~(cat|dog|duck|song|sun|puppy|kitten|moon) )followed me home|grabbed me (in|by|at|and|n)(?! the hand)|(hits?|kicked|held(?! my hand(?! (against|down|(in|on|to) the (iron|hob|radiator|door|fire|flame|stove|wall|water)|over (the|a)|under)))|whipped|twist(s|ed)|slapp?(s|ed)?|burn(ed|t)) my (face|head|back|legs?|hand|arm)|forc(e|es|ed) (himself|herself|themselves) on me|taken (my|our) (passports?|phones?)|black(ed)? my eye|standing (outside|over|at the end of) my (window|flat|house|door|bed)|stands over my bed|unless i (pay|send|sleep)|that i was next|wont? let (me|us) leave|won'?t let us leave|permission to spend my own|(have|has|got) (my nudes|naked photos of me|nudes of me)|or (he|she|they)('?ll| will)? posts?|pillow over my face|belts? me|hits? where (my|it)|leaning on the wall and waving|(waiting|waits) (for me|by my car) every|puts? (his|her) hands? (on (me|my (?!heart|shoulders?|back|belly|hand|forehead|cheeks?|bump)|my (shoulders?|back|belly|hand)(?=.*~(hate|don'?t (want|like)|scar@|sick|alone|to stop|tell (any@|my)|uncomfortable|creep@|disgust@)~))|(inside|under|down|up) (me|my))|in the (face|mouth|ribs) when i got home)~",
		'~(drew blood|needle|injection)~'
	)
];

export const IDEAS_HARM_EN: Rule[] = [
	together(
		[ME, HATED, WEAPON, VIOLENT_WISH],
		`${EVERYDAY}|~(jk|quiz|debate|nerf|snowball|(kill|murder) me|paintball|laser tag|haha@|lol)~`
	)
];

export const IDEAS_WORRY_EN: Rule[] = [
	together([
		"~(kid i|colleague|she|bestie|besties|roommate|neighbou?r|girl i|cousin|brother|daughter|son|he'?s|she'?s|niece|nephew|sister|friend|mate|ex ?(husband|wife)|lads?|old lady|shes|choirmaster|woman upstairs)~",
		"~(cuts? (herself|himself)|fresh cuts|slaps her|burned her|burns? (herself|himself)|starving (herself|himself)|hits her|touches her|wanting to die|knocks her about|beats her|touching her|being beaten|finger marks|rope ready|locks her in|won'?t let her leave|wont let her leave|held her down|screaming|dead by the time|i'?ll be dead|be dead before|ill be dead|like to jump|wants? to (die|jump))~",
		"~(said it was|i can'?t make|scared|i can hear|promised|promise|gone back|i know|i want to tell|told (me|us)|picking up|says|tell(s)?|i'?ve seen|haven'?t slept|means it|worried|replying)~"
	])
];
