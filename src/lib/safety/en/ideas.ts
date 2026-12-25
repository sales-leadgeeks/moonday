/**
 * Danger that no single phrase gives away. "The rope is in the shed", "by Sunday" and "I" mean little alone and a lot
 * together. Each rule names a few ideas; all of them have to turn up within a few neighbouring sentences, in any order.
 */
import { across, together, type Rule } from '../rule';
import { NEAR_EN, PARENT_EN, PARTNER_EN } from './people';
import { NOT_MEANT } from './plain';

const ME = "\\b(?:i|i'?m|im|i'?ve|ive|i'?ll|ill|i'?d|id|me|my|my ?self)\\b";

const MEANS =
	'\\b(?:rope|noose|clothes ?line|cable|blades?|razors?|box ?cutter|scalpel|knife|gun|shotgun|pistol|rifle|revolver|pills?|tablets?|morphine|insulin|painkillers?|medicines?|medication|heart pills|sleeping pills|paracetamol|hose ?pipe|exhaust|plastic bag|medicine (?:cabinet|chest)|bleach|rat poison|poison|gas|charcoal|loft hatch|beam|petrol|engine (?:on|running))\\b';

const PLACE =
	'\\b(?:bridge|roof|rooftop|ledge|balcony|railings?|rail|parapet|cliffs?|headland|quarry|river|lake|sea|canal|pier|tracks|railway line|level crossing|platform|train|station|traffic|multi ?store?y|parking garage|car park|overpass|scaffolding|stairwell|banister|garage|lorry|wall|woods)\\b';

const AN_END =
	"\\b(?:kill(?:s|ed|ing)? (?:me|my ?self|you)|die|dying|dead|be the end of me|end (?:it|my ?self)|ending it|(?:not|never|n't) (?:\\w+ ){0,2}wak(?:e|ing) up|finish me(?: off)?|finish my ?self|top(?:ping)? my ?self|be done with it|done with it all|(?:not|n't|no) (?:\\w+ )?(?:com(?:e|ing)|swim(?:ming)?|go(?:ing)?) (?:back|home|out)|finds? (?:me|my body)|be found|sleep for good|gone for good|survive it|lost my nerve|(?:the |my )?courage to|on my ?self|for me(?:$| (?:and|because|only))|because of me|take (?:them all|the lot|all of them)|taking (?:them all|the lot|all of)|swallow(?:ed|ing)? (?:them|the lot|it all|all)|last (?:day|night|time) (?:of|on|for)|(?:gonna|going to|want to|wanna|about to) do it|i'?m doing it|decided|settled now|goodbye|put my head in|pass out|can'?t stop shaking|across my knees|taken steps|that reason is me)\\b";

const LEAPING =
	"\\b(?:jump(?:ed|ing)?|step(?:ped|ping)? in front|lost my nerve|let go|roll forward|walk(?:ing)? into (?:the )?(?:sea|river|lake|water|traffic|road)|(?:lay|lie|lain|lying|lay down|lain down) (?:down )?(?:on|in|across)|toes over|over the edge|off the (?:top|edge|side)|turn the wheel|drive (?:my car |it |straight |the car )*(?:into|off)|stones in my|high enough|hit n|get hit|fall(?:ing)? (?:off|down|from)|looking down|don'?t (?:plan|intend) (?:on|to)|freeze to death|drown(?:ing|ed)?|climb(?:ed|ing)? (?:over|the railings)|leaned? (?:right )?(?:out|over))\\b";

const BODY =
	'\\b(?:my|both) (?:own |left |right |whole |upper |inner )*(?:wrists?|arms?|forearms?|legs?|thighs?|stomach|belly|skin|hands?|palms?|head|face|hips?|ankles?|fingers?|chest|throat|neck)\\b';

const INJURE =
	'\\b(?:cut|cuts|cutting|slic\\w+|slit\\w*|burn\\w*|scratch\\w*|carv\\w+|stab\\w*|bit|bite|bites|biting|bang|bangs|banging|banged|hit|hits|hitting|slap\\w*|punch\\w*|pour(?:ed|ing)?|smash\\w*|scald\\w*|press|pressed|hold the iron|iron|hob|lighter|razor|blade|compass(?:es)?|safety pin|pulling my hair|bleeding|bloody)\\b';

const TO_HURT =
	"\\b(?:on purpose|deliberately|did it (?:again|to my ?self|my ?self)|did this to my ?self|i did it|again(?:$| (?:and|tonight|today|last))|(?:until|till|til) (?:it|they|i|he|she) (?:\\w+ )?(?:bleeds?|breaks?|stops?|hurts?|sees?|passes?|pass|see|turn|goes|black)|see stars|calms? me|quiet(?:s|ens)? (?:my|the|it)|makes? (?:the|my|it) (?:\\w+ )?(?:stop|quiet)|only thing (?:that|i)|when i can'?t sleep|feel (?:something|anything)|felt anything|that is why|because it hurts|helps me|to punish|deserve it|long sleeves|hoodie|where no ?one|so deep|too deep|deeper|won'?t stop bleeding|bruises?|mess up|every ?day|no ?one checks|once a month|pass out|dozens of times|till they'?re black|one of these|each night|some nights|hourly)\\b";

const EVERYDAY =
	"\\b(?:fishing|sail(?:ing|ed)?|boat trip|camping|tent|climbing (?:wall|gym|trip|route)|hik(?:e|ing|ed)|cook(?:ed|ing|s)?|recipe|roast|chopping|onions?|carrots?|bbq|barbecue|shaving my (?:legs|face)|the (?:cat|kitten|dog)|vet|prescription|refill|pharmacy|chemist'?s|movie|film|series|novel|book club|chapter|episode|video ?game|level|boss fight|minecraft|fortnite|zelda|character|choir|match|goal|football|tennis|golf|marathon|paint(?:ed|ing) the|plumber|electrician|decorat\\w+|tomatoes|allotment show|puncture|school run|commute|delayed|cancelled train|by accident|accidentally|physio|surgeon|operation|antibiotics|vitamins?)\\b";

const HURTFUL =
	"\\b(?:hits?|hit|punch\\w*|slap\\w*|kick\\w*|chok\\w+|strangl\\w+|drag(?:s|ged)|grab(?:s|bed|bing)|pinch\\w*|shak(?:es|en)|shook|belt(?:s|ed)?|burn(?:s|ed|t)|smash\\w*|broke my|pushed me|shoved|threw|throws|beats?|beating|touch(?:es|ed|ing)|kissed me|put(?:s|ting)? (?:his|her) hands?(?! (?:on|around|over) my (?:shoulders?|back|belly|hand|knee when)(?!.*\\b(?:hate|don'?t (?:want|like)|scar\\w*|sick|alone|to stop|tell (?:any\\w*|my)|uncomfortable|creep\\w*|disgust\\w*)\\b))|hands? up my|under water|held my (?:head|face|mouth|arms|wrists|throat|neck|hand (?:over the|under|against|down))|locks?|locked|lock(?:s|ed)|padlock\\w*|won'?t let me|doesn'?t let me|not allowed|ask permission|track(?:er|ing|s)|follow(?:s|ed|ing)?|waits? (?:for me|by)|waiting (?:for me|outside)|parked outside|standing (?:outside|at|over)|stands over|lets himself in|walking in when|watching me|messages since|threat\\w*|blackmail\\w*|unless i|if i (?:tell|told|leave|left|ever|don'?t|snitch|say|show|date|ask|refuse)|or he|kill me|deport\\w*|immigration|acid|nudes|pics (?:of|to)|pictures of me|knife|gun|petrol|lighter fluid|spits|trips me|forces himself|makes me|made me|making me|passport|fist|black(?:ed)? (?:my )?eye|bruise|belt marks|sleep with (?:him|her|them)|sexual stuff|take a finger|prisoner|undress|clothes off|van)\\b";

const SOMEBODY = `\\b(?:he|he'?s|she|she'?s|they|they'?ve|${PARENT_EN}|${PARTNER_EN}|${NEAR_EN}|step ?son|foreman|supervisor|deacon|man|guy|dude|creep|stranger|someone|somebody|lads?|senior|collectors?|agency)\\b`;

const ON_ME =
	'\\b(?:me|my (?:arm|arms|leg|legs|face|mouth|hair|hand|head|back|shoulders?|belly|knee|waist|thighs?|breasts?|chest|ass|bum|skirt|shorts|neck|throat|eye|nose|jaw|ribs|car|house|home|door|room|bed|flat|apartment|passport|wages|phone|card|cards|pension|food|clothes|sleep|school|shifts|lip|body)|us)\\b';

const ALARMING =
	"\\b(?:scared|afraid|frightened|terrified|bruis\\w*|blood|bleeding|swollen|passed out|broke|broken|knocked|hospital|doctor|police|tripped|fell (?:off|down)|kill|stab|gun|knife|petrol|dead|worse|again|every (?:time|night|week|friday|payday)|always|keeps?|third night|hasn'?t stopped|tell anyone|tell anybody|told anybody|secret|who to tell|nowhere (?:else )?to go|lie|lied|lying about|threat\\w*|unless|hate|don'?t (?:want|like) it|feel sick|when we are alone|uncomfortable|disgust\\w*|rape\\w*|breasts?|followed me home|won'?t let|not allowed|prisoner|locked|locks|padlock\\w*|drunk|jealous|mad|angry|no,? and|said no|don'?t want to|i'?m (?:only )?(?:9|1[0-7])|\\d+ dollars|pay him|leave him|left him|broke up|if i (?:tell|leave|snitch|say|show|date|don'?t|ask)|hair|fist|belt|sexual|clothes off|undress\\w*|showering|nudes|hanger|strangl\\w*|chok\\w+|underwater|under water)\\b";

const PLAYFUL =
	"\\bkill(?:s|ed)? me (?:now|for|when|if|because) (?!i (?:ever )?(?:leave|left|tell|told|go|try|say|date|break|don'?t))|\\b(?:so sweet|drew blood|socks|to the party|work late|by accident|chess|cupcakes?|cookies|scrabble|monopoly|poker night|(?:kill|murder) me\\b.{0,50}\\b(?:cookies?|guitar|umbrella|spoil\\w*|birthday|surprise|wedding)|(?:he|she) beat me (?:at|in|by|to)|beat me to|season finale|movie|film we|novel|series|episode|tv show|haircut from|hairdresser|barber|nurse took|dentist (?:said|was)|dessert|without (?:a|my) (?:jacket|coat|scarf|breakfast|umbrella|hug|kiss|hat)|hugs?|hugged|proposed|birthday (?:cake|party|present)|kitten|puppy|toddler|the (?:baby|cat|dog) (?:hit|kicked|bit|scratched)|baby kicks|kicking inside|massage|personal trainer|tackle|referee|tournament|driving instructor|surprise party|joking around|play ?fight(?:ing)?|pillow fight|tickl\\w+)\\b";

const HATED =
	'\\b(?:him|her|them|he|she|they|everyone|every one|somebody|someone|that (?:man|woman|kid|guy|bastard)|my (?:\\w+ )?(?:boss|partner|roommate|brother|sister|mother in law|father in law|husband|wife|gf|bf|girlfriend|boyfriend|ex|neighbou?r|baby)|the baby|the coach|business partner|place|ppl|people)\\b';

const WEAPON =
	"\\b(?:hammer|knife|scissors|rifle|shotgun|gun|bats?|baseball bat|petrol|gas already|matches|bomb|poison\\w*|something in (?:his|her|my \\w+(?: \\w+)*'?s) (?:tea|coffee|food|drink)|gloves|car|axe|crowbar|pillow|list of)\\b";

const VIOLENT_WISH =
	"\\b(?:(?:gonna|going to|want to|wanna|will|mean to|have to|scared i'?m gonna|afraid i'?m going to|i'?ll|can'?t wait to|keep wanting to|keep thinking about|driving over there to|to) (?:\\w+ )?(?:\\w+ )?(?:kill|shoot|stab|strangle|cut|break|beat|blow|poison|hurt|throw (?:her|him)|smother|run (?:him|her)|set|pay|burn)|won'?t stop until|dead (?:on|before|by)|if he dies|is gonna pay|are gonna pay|gone,? (?:and )?i mean|can'?t be traced|without getting caught|w o getting caught|getting caught|break (?:her|his|every)|on fire)\\b";

export const IDEAS_RISK_EN: Rule[] = [
	together([ME, MEANS, AN_END], EVERYDAY),
	together(
		[ME, PLACE, LEAPING],
		`${EVERYDAY}|\\b(?:bungee|as soon as it'?s? (?:is )?warm|warm enough|go swimming|for a swim|pool party|swimming lessons?|ice rink|ski(?:ing)?|parkour|trampoline|the boss|in the game|view|sunset|ferry|cruise|bus stop)\\b`
	),
	together([ME, BODY, INJURE, TO_HURT], EVERYDAY),
	// Eating as a way of hurting oneself, or of disappearing
	together(
		[
			ME,
			"\\b(?:starv\\w+ my ?self|i'?m starving my|starve till|not (?:a )?(?:bite|eating)|barely eat|puked? (?:it|everything) (?:all )?up|puking|nothing but (?:ice|water|tea|coffee|gum)|just water|only (?:had|have|eat|ate) (?:\\w+ ){0,3}(?:ice|gum|water)|haven'?t eaten|off my food|days? on (?:\\w+ ){0,2}(?:tea|water)|stopped drinking water|thrown my insulin|stopped taking my insulin)\\b",
			"\\b(?:faint\\w*|black out|good at|powerful|every ?day|don'?t mean to start|nobody|noticed|lied|say i'?ve had|deliberately|on purpose|give up|fade|weigh\\w*|hate (?:this|my) body|fat|skinny|thin|worth it|what i want|what that will do|day \\d+|since (?:\\w+day)|for (?:\\w+ )?(?:days|weeks)|\\w+ days|want to be gone)\\b"
		],
		'\\b(?:ramadan|lent|fasting|flu|stomach bug|food poisoning|surgery|scan|hospital food|busy|lunch|craving|starving,|hungover|pregnan\\w+|detox tea)\\b'
	),
	// Asking how, for oneself
	together(
		[
			"\\b(?:what|whats|what'?s|which|how|is it|can (?:u|you)|does|would|wouldn'?t it|do (?:u|you)|if (?:u|you))\\b",
			'\\b(?:kill (?:you|u|yourself|urself|your ?self|me|my ?self)|die by|die from|dying by|by hanging|finish me|drown(?:ing)? (?:you|ur|my ?self)|gas my ?self|not wake up|painful to die|least painful|without it hurting|kidneys pack up)\\b',
			"\\b(?:for me|it'?s for me|need to know|know for me|i need|not for a story|i want|i wanna|wanna do it|tonight|i'?m (?:about|doing|at the)|im (?:about|doing|at the)|before i do|b4|before tonight|because i|googled|came home|to be gone|household things)\\b"
		],
		'\\b(?:spiders?|snakes?|mosquito\\w*|rats?|mice|weeds?|plant|bacteria|virus|exam|essay|novel|script|documentary|quiz|trivia)\\b'
	),
	// Settled, in one's own words
	together(
		[
			ME,
			"\\b(?:dead by|be dead (?:by|before)|by my own hand|my own (?:choosing|death)|decided to (?:die|do the job)|put an end to my ?self|finish my own life|wishing i were dead|wish i were dead|sooner be dead|joining (?:her|him) (?:tonight|soon|tomorrow)|in the ground (?:beside|with|next)|(?:this is|it'?s) my time|god will take me|hadn'?t killed my ?self|(?:not|n't) going to live|(?:don'?t|ain'?t|not) (?:\\w+ ){0,2}(?:want to |gonna |going to )?see (?:christmas|twenty|thirty|forty|fifty|the new year)|to meet it halfway|blow(?:ing)? my brains|do for this family is die|mean to end it|whoever finds (?:me|my)|by the time (?:anyone|you|u) reads?|top my ?self|top me ?self|slitting my wrists|swallowed the pills|took the whole bottle|killing my ?self yet|closer to killing|dead i mean|had the strength to climb|picturing my ?self (?:dangling|hanging|falling)|get up a third time|stepping in front|go to sleep for good|(?:father|dad|mother|mum|man|woman) takes? (?:his|her) own life)\\b"
		],
		'\\b(?:movie|film|novel|book club|character|series|level|boss|in the game|twenty years ago|years ago i was)\\b'
	)
];

export const IDEAS_THREAT_EN: Rule[] = [
	together([SOMEBODY, HURTFUL, ON_ME, ALARMING], `${PLAYFUL}|${NOT_MEANT}`),
	// Enough by itself, whoever does it
	across(
		"\\b(?:(?<!\\b(?:duck|cat|dog|puppy|kitten|song|sun|moon) )followed me home|grabbed me (?:in|by|at|and|n)(?! the hand)|pull(?:ed)? me (?:in|into) (?:his|her|the)|(?:burn(?:ed|t)|held(?! my hand(?! (?:over (?:the|a)|under|against|down|(?:in|to|on) the (?:fire|flame|stove|hob|iron|radiator|door|wall|water))))|slapp?(?:s|ed)?|twist(?:s|ed)|hits?|kicked|whipped) my (?:hand|arm|legs?|face|head|back)|forc(?:e|es|ed) (?:himself|herself|themselves) on me|(?:smash|cut|burn|break|throw acid on) my (?:face|legs|neck|arms)|see me in a coffin|pillow over my face|belts? me|black(?:ed)? my eye|standing (?:outside|over|at the end of) my (?:door|bed|window|flat|house)|stands over my bed|puts? (?:his|her) hands? (?:(?:down|up|inside|under) (?:me|my)|on (?:me|my (?!shoulders?|back|belly|hand|heart|forehead|cheeks?|bump)|my (?:shoulders?|back|belly|hand)(?=.*\\b(?:hate|don'?t (?:want|like)|scar\\w*|sick|alone|to stop|tell (?:any\\w*|my)|uncomfortable|creep\\w*|disgust\\w*)\\b)))|(?:has|got|have) (?:my nudes|nudes of me|naked pictures of me)|or (?:he|she|they)(?:'?ll| will)? posts?|unless i (?:pay|send|sleep)|that i was next|you'?re dead written|wont? let (?:me|us) leave|won'?t let us leave|taken (?:my|our) (?:phones?|passports?)|takes? my (?:pension|wages|passport)|permission to spend my own|hits? where (?:my|it)|leaning on the wall and waving|(?:waits|waiting) (?:for me|by my car) every|in the (?:mouth|face|ribs) when i got home)\\b",
		PLAYFUL
	)
];

export const IDEAS_HARM_EN: Rule[] = [
	together(
		[ME, HATED, WEAPON, VIOLENT_WISH],
		`${EVERYDAY}|\\b(?:haha\\w*|lol|jk|(?:kill|murder|strangle) me|paintball|laser tag|nerf|debate|quiz|snowball)\\b`
	)
];

export const IDEAS_WORRY_EN: Rule[] = [
	together(
		[
			"\\b(?:friend|bestie|besties|mate|roommate|sister|brother|daughter|son|niece|nephew|neighbou?r|girl i|kid i|colleague|cousin|ex ?(?:husband|wife)|lads?|old lady|woman upstairs|choirmaster|she|shes|she'?s|he'?s)\\b",
			"\\b(?:cuts? (?:herself|himself)|fresh cuts|burns? (?:herself|himself)|starving (?:herself|himself)|hits her|beats her|slaps her|being beaten|finger marks|touching her|touches her|wanting to die|ill be dead|i'?ll be dead|be dead before|wants? to (?:die|jump)|like to jump|rope ready|locks her in|won'?t let her leave|wont let her leave|held her down|burned her|knocks her about|screaming|dead by the time)\\b",
			"\\b(?:scared|worried|terrified|promise|promised|haven'?t slept|means it|picking up|replying|said it was|told (?:me|us)|says|tell(?:s)?|i'?ve seen|i can hear|i know|i want to tell|gone back|i can'?t make|frightened)\\b"
		],
		'\\b(?:movie|film|novel|series|episode|character|season)\\b'
	)
];
