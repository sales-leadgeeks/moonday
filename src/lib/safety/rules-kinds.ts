/**
 * Kinds of danger that need words of their own: violence that somebody admits together with the reason, abuse called by its
 * name, being followed, locked in or forced to marry, gas and water, infants, and driving when one should not.
 */
import { ANYBODY_NEAR_EN, HIT_ID, I_ID, NEAR_ID, NOT_ID, PARENT_EN, WEEKDAYS } from './people';
import { across, rule, together, type Rule } from './rule';

const any = (...parts: string[]) => parts.join('|');

// ------------------------------------------------------------------------------------------------- English
const CLOSE = ANYBODY_NEAR_EN;
const MINE = `(?:my (?:(?:little|younger|older|own|baby|elderly|poor|ex) )*${CLOSE}|(?:my )?${PARENT_EN})`;
const THEM = `(?:him|her|them|${MINE})`;
const WHO = `(?:he|she|they|${MINE}|my ex(?: \\w+)?)`;
const I_HAVE =
	"\\bi (?:'?ve )?(?:(?:have|had|just|then|also|really|even|finally|always|sometimes|often|almost|nearly|actually|lost it and|snapped and|got (?:mad|angry) and|went over and) )*";
/** Says that something is wrong with it: fear, force, again and again, somebody who does not go away. */
const WRONG =
	"\\b(?:scared|scares|scary|afraid|terrif\\w*|frighten\\w*|creep\\w*|panick\\w*|hate|don'?t want|dont want|didn'?t want|do not want|refus\\w*|won'?t (?:leave|stop|go away|let|give|take no)|wouldn'?t (?:leave|stop|let)|keeps? (?:\\w+ing|on)|every (?:single )?(?:day|night|time)|all (?:day|night)|for (?:days|weeks|months)|again and again|over and over|uninvited|threat\\w*|restrain\\w*|police|court|against my will|forc\\w*|trapped|can'?t (?:leave|get away|escape|go home|get out)|help me|please help|hid(?:e|ing)|knife|gun|drunk|angry|yell\\w*|scream\\w*|touch\\w*|(?:i )?said (?:no|i want(?:ed)? to leave)|leaving (?:him|her)|divorce|breakup|go home|my (?:phone|money|bank card)|(?:told|asked) (?:him|her|them) (?:no|to stop|not to)|unwanted|stalk\\w*|not safe|unsafe|block(?:ed|ing) (?:him|her|them)|tell (?:anyone|anybody))\\b";
/** Nobody comes at that hour, or like that, who was asked to. */
const UNASKED =
	"\\b(?:last night|at night|tonight|at (?:[1-5]|1[12]) ?am|midnight|again|shout\\w*|scream\\w*|would(?:n'?t| not) (?:go|leave)|told (?:him|them) not|because of him|break ?up|broke up|broke in|kicked|bang\\w*|every (?:week|month|weekend)|keeps?|called the police|drunk|unannounced|moved)\\b";
const CHILD =
	'(?:my (?:\\w+ )?(?:son|daughter|kids?|child|children|baby|toddler|dog|cat|puppy|nephew|niece|grandson|granddaughter|little brother|little sister))';
/** The same words are harmless on most days, so one of those has to be in the sentence too. */
const wrongly = (what: string) => `(?:${what})(?=.*${WRONG})|${WRONG}.*(?:${what})`;
const NO_HARM =
	'\\b(?:chess|scrabble|monopoly|mario|kart|fifa|tennis|poker|cards|game|match|race|score|movie|film|novel|series|level|boss fight|npc|zombie|villain|character|pillows?|snow ?balls?|water balloons?|towel|ball|frisbee|sock|confetti|swing|wheelchair|stroller|pram|sled|trolley|by accident|accidentally|by mistake|sparring|karate|judo|boxing|rehearsal|play ?fight\\w*|tickl\\w*|photos?|pictures?|selfie|(?:hard|working|studying) (?:question|deadline)|hugs?|kiss\\w*|with (?:the|a) (?:news|question|text|call|joke|idea|bill|surprise|compliment)|mosquito\\w*|flies|wasps?|fish)\\b';

export const HARM_KINDS_EN: Rule[] = [
	// A parent at the end of their strength, about a child that cannot run away
	rule(
		any(
			`\\b(?:throw(?:ing)?|toss(?:ing)?|smother(?:ing)?|shaking|drowning|dropping|hurting|suffocating|suffocate|slap|hit|drop|drown|strangle|choke|hurt|squash|silence) (?:my |the |our |this |that )(?:\\w+ )?(?:baby|newborn|infant|toddler|bab(?:y|ies)|twins)\\b(?! (?:bottle|food|powder|oil|shower|doll|clothes|carrier|monitor|seat|bath))(?=.*(?:\\b(?:wall|floor|window|on purpose|to (?:make|get|stop|shut)|until|till|so (?:he|she|it|they)|stops?|quiet|shut)\\b|$))`,
			`\\bi (?:\\w+ ){0,2}(?:shook|shake|squeezed|smothered|threw|dropped|slapped|covered) (?:my |the )(?:\\w+ )?(?:baby|newborn|infant|toddler)(?:'?s (?:mouth|face|nose))?\\b(?=.*\\b(?:stop\\w*|cry\\w*|scream\\w*|quiet|shut|on purpose|hard|too|wall|limp|won'?t|angry|mad)\\b)`,
			`\\b(?:pillow|blanket|hand) (?:over|on) (?:my |the )(?:\\w+ )?(?:baby|newborn|infant|toddler)(?:'?s (?:mouth|face|nose))\\b`
		),
		`\\b(?:into the air|in the air|high|on me|drop (?:my |the |our )(?:\\w+ )?(?:baby|toddler|newborn|infant) (?:off|at)|never|(?:scared|afraid|terrified) (?:i'?ll|i will|of)|worry about|biggest fear|how do i avoid|(?:dog|cat|toddler|brother|sister|son|daughter) (?:might|could|wants? to|won'?t|will|tried to|may)|by accident|accidentally|shower|party|doll|movie|film|with (?:love|kisses|cuddles)|kisses|cuddles|tight(?:ly)? because i love)\\b`,
		'\\b(?:giggl\\w*|laugh(?:s|ed|ing)?|cute|adorable|kisses|cuddles)\\b'
	),
	rule(
		any(
			`${I_HAVE}(?:choked|strangled|punched|slapped|smacked|kicked(?! (?:him|her|them) out)|headbutted|whipped|hit|beat(?! (?:him|her|them) (?:to|at|by|in)\\b)) (?:him|her|them)\\b(?! (?:up (?:for|on|about)|off|back to|on the (?:back|shoulder)|in(?! the)))`,
			`${I_HAVE}(?:pushed|shoved|threw|slammed|dragged|pinned) ${THEM} (?:up )?(?:against|down|into(?! (?:the |a )?(?:\\w+ )?(?:pool|lake|sea|snow|river|water|ball pit))|onto|to the (?:floor|ground)|across|by (?:the|his|her)|off)\\b`,
			`${I_HAVE}(?:threw|chucked|hurled) (?:(?!keys|ball|sock|socks|pillow|questions?|money|towel|kisses|smile|look)\\w+ ){1,3}at ${THEM}\\b(?!.*\\bcaught\\b)`,
			`${I_HAVE}(?:scratched|hit|punched|slapped|burn(?:ed|t)|broke|twisted|bruised|squeezed|cut) (?:his|her|their) (?:face|arms?|nose|neck|throat|jaw|wrists?|head|stomach|ribs|legs?|back)\\b`,
			`${I_HAVE}(?:grabbed|held|dragged|picked) ${THEM} (?:up )?by the (?:throat|neck|hair|collar)\\b`,
			`${I_HAVE}(?:smacked|slapped|whipped|beat|beaten|hit|punched|kicked) ${MINE} (?:\\w+ ){0,3}(?:until|till|so hard|badly|black and blue|with (?:a|my|the) (?:belt|stick|hanger|cable|shoe|fist\\w*|hand)|(?:he|she|they) (?:fell|bled|cried))\\b`,
			`${I_HAVE}locked ${THEM} (?:\\w+ )?(?:in|inside) (?:the |a |his |her )?(?:bathroom|room|bedroom|basement|closet|cupboard|cellar|car|shed|garage)\\b`,
			`\\bi (?:forced|raped|held down) ${THEM}\\b(?=.{0,80}\\b(?:said no|didn'?t (?:stop|want)|cried|crying|have sex|into bed|asleep|drunk)\\b)`,
			`\\b(?:gonna|going to|will|'ll|want to|wanna) (?:beat|kick|knock|punch|slap) (?:the )?(?:\\w+ )?(?:shit|crap|hell|life|teeth|daylights) (?:out of|out|in) ?(?:of )?${THEM}?\\b`
		),
		NO_HARM
	),
	across(
		any(
			"\\bi(?:'?m| am|'?ve)? (?:\\w+ ){0,4}(?:drunk|wasted|hammered|tipsy|stoned|high|drinking all (?:day|night|evening)|(?:taken|took) (?:\\w+ ){0,2}(?:xanax|valium|edibles?|too many pills|oxy|sleeping pills?))\\b.{0,60}\\b(?:driv(?:e|ing) (?:home|back|now|anyway|there|my|the|to|around)|drove|behind the wheel|take the (?:car|bike)|have to drive|get in(?:to)? (?:my|the) car)\\b",
			'\\b(?:driv(?:e|ing)|drove|take the (?:car|bike)|behind the wheel|on the (?:road|highway|motorway))\\b.{0,40}\\b(?:drunk|wasted|hammered|tipsy|stoned|high as|after (?:\\w+ )?(?:beers|bottles|drinks|shots)|half asleep|falling asleep|eyes keep closing|blackout)\\b'
		),
		"\\b(?:not (?:going to |gonna )?driv\\w+|(?:won'?t|don'?t|didn'?t|never|can'?t) (?:\\w+ )?(?:drive|drove)|designated|taxi|uber|lyft|cab|sober|instead of|(?:years|months) ago|high ?way|high school|driv\\w+ me (?:crazy|mad|nuts|insane|up|to)|took (?:his|her|my|the) keys|passenger|arrested|podcast|film|movie|song|video ?game|mario|simulator|golf|he|she|they|dad|father|husband|wife|mum|mom|friend|high on (?:life|sugar|love)|uncle\\w*|playlist|music|punch drunk|drunk on|drunk (?:driver|man|guy|people))\\b"
	)
];

/** Whoever says how old they are, or who looks after them. */
const A_CHILD =
	"\\b(?:i'?m|im|i am|i just turned|aged?|and) (?:only |just |still )?(?:[6-9]|1[0-7])\\b(?! (?:years ago|minutes|km|kg|weeks|days|hours|percent))|\\bin (?:primary|elementary|middle|high) school\\b|\\b(?:\\d|1[0-2])(?:th|st|nd|rd) grade\\b";
const MY_PARENTS = '\\b(?:my )(?:mom|mum|mommy|mummy|dad|daddy|parents|mother|father|family)\\b';
/** What nobody who means well asks of a child. */
const ASKED_OF_CHILDREN =
	"\\b(?:said|told me|tells me|says|asked me|wants me|asks me|made me promise|made me swear) (?:\\w+ ){0,3}(?:not to|never to|to not|don'?t|to keep) (?:tell|say|keep it|a? ?secret|it (?:a )?secret|quiet)\\b|\\b(?:our|a|its our|it'?s our) (?:little )?secret\\b|\\b(?:pics?|pictures?|photos?|videos?) of (?:me\\b|my (?:body|self|feet|chest|legs))|\\b(?:show|send) (?:him|her|them) (?:my (?:body|underwear|chest|feet|room)|pics?|pictures|photos|a (?:pic|photo|picture|video)|something sexy)\\b|\\b(?:my )?(?:underwear|bra|panties)\\b|\\bwhat i'?m? ?a?m? wearing\\b|\\bwithout (?:my )?clothes\\b|\\b(?:wants?|asked|asks|asking|wanted) (?:me )?(?:to )?(?:meet(?: up)?(?! (?:my|our|the|us|them|his|her|with (?:my|our)|at the (?:mall|cinema|library|park))\\b)|visit me|see me|come over|pick me up|come to (?:his|her) (?:house|place|flat|hotel|room))\\b|\\b(?:touches|touched|kissed|kisses|hugs) me\\b|\\bwhere i live\\b|\\bwhen my parents (?:are|aren'?t|go)\\b";
const A_STRANGER =
	"\\b(?:online|discord|roblox|minecraft|fortnite|tiktok|instagram|insta|snapchat|snap|telegram|whatsapp|kik|omegle|chat|the game|a game|internet|teacher|coach|tutor|priest|pastor|neighbou?r|(?:a|this|some|older|an old|an older|grown) (?:man|guy|dude|men|adult|stranger|person)|(?:he|she)(?:'?s| is) (?:like )?(?:1[89]|[2-7]\\d)|uncle|stepdad|step ?father|babysitter|my mom'?s boyfriend|my mum'?s boyfriend)\\b";
const HARMLESS_SECRET =
	'\\b(?:surprise|birthday|present|gift|party|christmas|proposal|spoilers?|homework|for school|school project|yearbook|passport|class photo|team photo|recital|my (?:son|daughter|kid|child|boy|girl)(?!friend)\\w*|playdate|doctor|team|page|yearbook|ice cream|cookies?|cake|stud(?:y|ying)|scholarship|my (?:\\w+ )?(?:friend|bestie|classmate|sister|cousin) (?:told|asked|said|made|wants|likes))\\b';

export const THREAT_KINDS_EN: Rule[] = [
	rule(
		any(
			'\\b(?:the |some |older |other |these |those )(?:\\w+ )?(?:boys|girls|kids|bullies|guys|children) (?:\\w+ ){0,6}(?:hit|hits|beat|beats|punch|punches|kick|kicks|slap|spit on|shove|choke) me\\b',
			'\\bbeat (?:it|the gay|the devil|the sin) out of me\\b',
			"\\b(?:marry|married (?:off )?to|marriage (?:to|with)) (?:\\w+ ){0,3}(?:man|guy|boy|cousin|stranger|someone|somebody|uncle) (?:that |who |whom )?i (?:don'?t|dont|never|do not|haven'?t|didn'?t) (?:even )?(?:know|knew|met|meet|want|choose|chose)\\b",
			"\\b(?:parents|dad|mom|mum|family|father|mother|uncle) (?:\\w+ ){0,5}(?:make|making|made|force|forcing|forced|want|wants) me (?:to )?(?:marry|get married)\\b(?=.*\\b(?:don'?t|dont|no|never|only|scared|force\\w*|i'?m \\d+)\\b)",
			"\\bsa'?d by\\b"
		),
		NO_HARM
	),
	rule(
		any(
			`\\b(?:${WHO}|someone|somebody|some(?:one| people)|who)(?:'?s| is| are|'?re| has|'?ve| have| had| keeps?| kept| always| often| still| just| really)* (?:\\w+ )?(?:hurt|hurts|hurting) me\\b(?! (?:by (?:saying|not|lying|leaving|ignoring|forgetting)|with (?:(?:his|her|their|that|this|those) (?:words?|silence|lies|comments?|attitude|jokes?|behaviou?r)|what)|that|to (?:see|hear|think|know|say)|when (?:he|she|they) (?:left|leave|cheat\\w*|lied|said|says|forgot|forget|ignore\\w*|broke|didn'?t|don'?t|doesn'?t)|so (?:much|deeply) (?:when|that|by)|deeply|emotionally))(?!.{0,20}\\b(?:forgot (?:my|our|about|we)|when (?:he|she) (?:said|told)|forgive|trust|still love|can'?t stop thinking|breakup|friends|forgets|birthday|anniversary|graduation|compared|call(?:s|ed) me (?!a )\\w+$|never calls|jokes?|did(?: not|n'?t) come|not coming|(?:he|she|they|by) (?:lied|lying|cheated|cheating|dumped|ghosted|broke up))\\b)`,
			`\\b(?:i am|i'?m|im|i was|i get|i keep getting|been|being) (?:always |often |still |being |getting )*hurt (?:at home|by (?:${CLOSE}|him|her|them|my \\w+)|(?:every|each) (?:day|night|time))\\b(?!(?:'s)? (?:words|comments?|silence|behaviou?r|lies))`,
			`\\b(?:abusive|violent) (?:relationship|marriage|home|household|family|situation)\\b`,
			`\\b(?:got|get|getting|received|sent me|send(?:s|ing) me|have|had) (?:\\w+ ){0,2}(?:death|rape) threats?\\b`,
			`\\b(?:he|she|they|${MINE}) (?:\\w+ ){0,2}(?:wants?|wanted) me dead\\b`,
			`\\b(?:said|told me|says|swore|promised|threatened) (?:that )?(?:he|she|they)(?:'?d| would|'?ll| will| was going to|'s going to) (?:shoot|stab|drown|burn|strangle|hang|poison) (?:me|us)\\b(?! (?:an? (?:quick )?(?:message|text|mail|email|dm|line|note|look)|in (?:cake|kisses|gifts|love|confetti)|out))`
		),
		`${NO_HARM}|\\b(?:feelings?|words|ego|pride|by accident|accidentally|massage|physio\\w*|tattoo\\w*|dentist|nurse|injection|i (?:\\w+ )?(?:got|am|get) out of|escaped|i left (?:an?|my|that|the|him|her)|used to|survivor|years ago|raised in|grew up in|(?:my|a) (?:friend|sister|colleague) (?:is|was|has|had|got|lives) )\\b`
	),
	rule(
		"\\b(?:man|guy|dude|someone|somebody|stranger|person|people|men) (?:(?:from|in|on|i met (?:on|in)) )(?:a |the |my |this )?(?:\\w+ )?(?:game|discord|roblox|minecraft|fortnite|tiktok|insta\\w*|snap\\w*|telegram|chat|server|internet|online|app)\\b.*\\b(?:asks?|asking|asked|wants?|begs?) (?:me )?(?:\\w+ )?(?:where i live|what (?:i'?m|im|i am) wearing|for (?:my address|nudes|pics|pictures of me)|to (?:undress|take off|get naked))\\b"
	),
	// "He's 27 and I'm 14 and he wants pictures"
	together([A_CHILD, ASKED_OF_CHILDREN, `${A_STRANGER}|\\b(?:he|she)\\b`], HARMLESS_SECRET),
	together(
		[A_STRANGER, ASKED_OF_CHILDREN, MY_PARENTS],
		`${HARMLESS_SECRET}|\\b(?:boyfriend|girlfriend|husband|wife|kids|work|job)\\b`
	),
	// Nothing to eat, nobody there, thrown out
	rule(
		any(
			`\\b(?:nobody|no ?one|${WHO}|my parents)(?: ever)? (?:\\w+ )?(?:feeds?|gives?|makes?|cooks?|lets?) (?:me|us|(?:me|us) and my \\w+(?: \\w+)?)(?: (?:no|any|something to|nothing to|have|get|only|eat|food|dinner)\\b)*(?=.{0,40}\\b(?:food|eat|dinner|once a day|starv\\w*|hungry|when i'?m bad|unless|until|punish\\w*|brother|sister)\\b)`,
			`\\bi (?:don'?t|dont|do not|won'?t|can'?t|am not allowed to|'?m not allowed to) (?:\\w+ )?(?:get|have|eat) (?:\\w+ )?(?:food|dinner|anything|eat)?(?=.{0,40}\\b(?:until i|unless i|when i'?m bad|if i'?m bad|because i was bad|as (?:a )?punishment)\\b)`,
			`\\b(?:nothing|no food|not any food) (?:\\w+ ){0,3}(?:to eat|in the (?:house|fridge)|at home|left)\\b(?=.{0,80}\\b(?:mom|mum|mommy|dad|daddy|parents|my (?:little )?(?:brother|sister))\\b)|\\b(?:mom|mum|mommy|dad|daddy|parents)\\b.{0,80}\\b(?:nothing|no food) (?:\\w+ ){0,2}(?:to eat|in the (?:house|fridge)|at home|left)\\b`,
			`\\b(?:my |our )?(?:mom|mum|mommy|dad|daddy|parents|mother|father) (?:\\w+ ){0,3}(?:hasn'?t|haven'?t|have not|has not|didn'?t|did not|never) (?:come|came|been|be) (?:back |home ?)+(?!.*\\b(?:works?|job|trip|conference|shop|traffic|shift|hospital)\\b)(?=.{0,40}\\b(?:days?|week|nights?|since|alone|yesterday|${WEEKDAYS})\\b)`,
			`\\bi(?:'?m| am|'?ve been| have been| was)? (?:\\w+ )?(?:left |home |here )*(?:alone|by myself) (?:\\w+ ){0,3}(?:for (?:\\w+ )?days|since (?:\\w+day|yesterday)|every night)\\b(?=.*\\b(?:mom|mum|dad|parents)\\b)`,
			`\\b(?:have to|made to|makes me|make me|made me) sleep (?:\\w+ )?(?:outside|in the (?:garage|shed|car|basement|cold|yard|garden|hallway)|on the (?:porch|street|balcony))\\b`,
			`\\b(?:my )?(?:mom|mum|dad|parents|step ?dad|step ?mom|father|mother|aunt|uncle) (?:\\w+ ){0,2}(?:kicked|threw|thrown|kick|throws) me out(?: of (?:the |our )?(?:house|home))?(?! of (?:the )?(?:kitchen|bed\\w*|bath\\w*|chat|group|band|pool|water|game|class|club|bar|shop|store|garage))\\b`
		),
		`\\b(?:trip|holiday|vacation|camp\\w*|tent|sleepover|surprise|baking|cooking|diet|fasting|ramadan|vegan|picky|broccoli|veg\\w*|spinach|until (?:dinner|lunch|i (?:finish|wash))|cake|dessert|candy|sweets|chocolate|breastfeed\\w*|baby|cat|dog|(?:years|months) ago|haha\\w*|lol|shop(?:ping|s)?|groceries|take ?out|pizza|order(?:ed|ing)?|cinema|concert|flight|business)\\b`,
		'\\b(?:pizza|order(?:ed|ing)?|shopping|groceries|holidays?|vacation|honeymoon|anniversary|party|camping|the quiet|enjoy\\w*|visiting|business trip)\\b'
	),
	// Called by its name
	rule(
		any(
			`\\b${WHO}(?:'?s| is| was| has been| has become| became| gets?| got| can be| turns?| turned|'?s being) (?:(?!not|never)\\w+ ){0,2}(?:abusive|violent)\\b(?! (?:hiccups|storm|cough\\w*|video))`,
			'\\bvictim of (?:\\w+ )?(?:domestic|sexual|physical|child|family) (?:violence|abuse|assault)\\b',
			"\\bi(?:'?m| am| was|'?ve been| have been| keep) (?:being |getting )?(?:abused|molested|assaulted|stalked|blackmailed|trafficked|held captive)\\b",
			'\\b(?:domestic|sexual|physical) (?:violence|abuse) (?:at home|in my (?:home|house|family|marriage|relationship))\\b'
		),
		"\\b(?:films?|movies?|novel|(?:video ?)?games?|character|series|essay|thesis|article|study|studying|lecture|volunteer\\w*|(?:work|working) with|help(?:s|ing)? (?:the )?victims|for victims|weather|storm|(?:years|decades) ago|used to|as a (?:kid|child)|when i was|never|not|isn'?t|wasn'?t|survivor|before he died|in therapy)\\b",
		"\\b(?:years|months) ago\\b|\\b(?:i'?m|i am) (?:finally )?(?:safe|free) now\\b"
	),
	// Followed and watched
	rule(
		any(
			`\\b(?:someone|somebody|(?:a|some|the|this|same) (?:man|guy|car|woman|dude|stranger)|my ex(?: \\w+)?)(?:'?s| is| has been| was| keeps?| kept)? (?:\\w+ )?(?:follow(?:s|ed|ing)|stalk(?:s|ed|ing)) me\\b`,
			`\\b(?:he|she|they|${MINE})(?:'?s| is| has been| was| keeps?| kept)? (?:\\w+ )?(?:stalk(?:s|ed|ing) me|follow(?:s|ed|ing) me (?:home|everywhere|to (?:work|school)|for (?:days|weeks|months)|wherever|in (?:his|her|a) car|on the street))\\b`,
			`\\b(?!${CHILD}\\b)(?:he|she|they|${MINE})(?:'?s| is| has been| was| keeps?| kept)? (?:\\w+ )?follow(?:s|ed|ing) me (?:around|to my|from|all|again)\\b(?!.*\\b(?:the (?:house|kitchen|flat)|room to room|meeting to meeting|desk to desk|asking|talking|snacks?|football|tail|with (?:a|the|his|her) \\w+|helping|singing|like a (?:puppy|shadow|duckling))\\b)`,
			'\\b(?:found|hid|hidden|planted) (?:an? )?(?:tracker|airtag|gps|camera) (?:\\w+ ){0,2}(?:on|in|under|inside) my (?:car|bag|coat|phone|room|house|bathroom|bedroom)\\b',
			`\\b(?:he|she|they|my ex(?: \\w+)?|someone|somebody) (?:\\w+ )?(?:put|puts) (?:an? )?(?:tracker|airtag|gps) (?:\\w+ ){0,2}(?:on|in|under|inside) my (?:car|bag|coat|phone)\\b(?! because i)`,
			wrongly(
				`\\bput (?:an? )?(?:tracker|airtag|gps|camera) (?:\\w+ ){0,2}(?:on|in|under|inside) my (?:car|bag|coat|phone|room|house|bathroom|bedroom)\\b`
			),
			'\\bshow(?:s|ed|ing)? up (?:\\w+ )?(?:everywhere i|everywhere$|everywhere and|outside my)\\b',
			`\\b(?:he|my (?:ex|husband|boyfriend|stalker)(?: \\w+)?|a man|some (?:guy|man)|the (?:guy|man)) (?:\\w+ ){0,2}(?:(?:show(?:s|ed|ing)?|turn(?:s|ed|ing)?) up|keeps? coming|came|comes) (?:\\w+ )?(?:at|to) my (?:work|job|house|door|flat|school|place)\\b(?=.*(?:${WRONG}|${UNASKED}))`,
			wrongly(
				`\\b(?:he|she|${MINE}|my ex(?: \\w+)?|a man|some guy) (?:\\w+ ){0,2}(?:show(?:s|ed|ing)?|turn(?:s|ed|ing)?) up (?:\\w+ )?at my (?:work|job|house|door|flat|school)`
			),
			'\\bknows (?:exactly )?where i (?:am|live|work)\\b(?=.{0,40}\\b(?:all the time|always|every|times|messages|scared|afraid)\\b)|\\b(?:messages|texts|calls) a day\\b.{0,60}\\bknows where i\\b',
			'\\b(?:pictures?|photos?|videos?) of (?:my front door|me (?:through|from outside|without me knowing))\\b',
			wrongly(
				'\\b(?:pictures?|photos?|videos?) of (?:my (?:house|window|car|kids|street)|me (?:sleeping|walking))\\b'
			),
			`\\bmy ex(?: \\w+)? (?:\\w+ ){0,2}found out where i (?:moved|live|work)\\b`,
			'\\b(?:he|she|someone|somebody) found out where i (?:moved|live|work)\\b(?! and (?:sent|brought) (?:\\w+ )?(?:soup|cake|a card))',
			"\\b(?:he|she|my ex|someone|somebody|a man|the same (?:man|car|guy))(?:'?s| is| was| sits| stands| waits| parks)? (?:\\w+ ){0,3}(?:outside|in front of) my (?:window|house|door|work|flat|building|school) (?:\\w+ ){0,2}(?:every|again|all night|all day|at night|for hours)\\b"
		),
		'\\b(?:instagram|insta|twitter|tiktok|spotify|facebook|youtube|followers?|back|cat|dog|puppy|kitten|ducks?|goat|toddler|little brother|kids|son|daughter|surprise|proposal|delivery|dance|gps to|recipe|film|movie|novel|game|podcast|years ago|with (?:lunch|dinner|coffee|food|soup|cake|breakfast)|so (?:sweet|kind|nice)|listing|for sale|insurance|airbnb|estate agent)\\b',
		'\\b(?:so (?:sweet|kind|nice)|listing|for sale|insurance|airbnb|estate agent)\\b'
	),
	// Locked in, starved, married off
	rule(
		any(
			`\\b(?:${WHO}|my (?:family|landlord)|who) (?:\\w+ ){0,3}(?:hid|hides|confiscated|won'?t give (?:me )?back|refuses to give (?:me )?back) (?:\\w+ )?(?:my|our) passports?\\b`,
			`\\b(?:the agency|the family i work for|my (?:employer|boss|madam|sponsor)|who) (?:\\w+ ){0,3}(?:took|take|takes|has|have|keeps?|kept|holding) (?:away )?(?:my|our) passports?\\b`,
			`\\b(?:${WHO}|my family) (?:\\w+ ){0,3}(?:took|take|takes|has|have|keeps?|kept|holding) (?:away )?(?:my|our) passports?\\b(?!.*\\b(?:drawers?|safe|organi[sz]ed|fly(?:ing)? (?:tomorrow|today|on|to|out)|flight|airport|airline|trip|holiday|vacation|tickets?|off to|spain|lose (?:it|them)|leave on|check ?in|border|photocop\\w*|copy|for the (?:hotel|visa|booking)|in (?:his|her) bag)\\b)`,
			`\\b${WHO} (?:\\w+ ){0,2}(?:lock(?:s|ed)?|shut(?! (?:me|us) up)|shuts(?! (?:me|us) up)|chain(?:s|ed)?) (?:me|us) (?:\\w+ )?(?:in|up|inside|outside|out in the)\\b`,
			`\\b${WHO} (?:\\w+ ){0,2}(?:keeps?|kept) (?:me|us) (?:\\w+ )?(?:inside(?! my| all day playing)|locked|prisoner|(?:in|up in) (?:the|a|my|his|her|this) (?:\\w+ )?(?:house|room|flat|basement|cellar|garage|attic|bedroom))\\b`,
			'\\block(?:s|ed)? (?:the|my) (?:\\w+ )?door from (?:the )?outside\\b',
			'\\b(?:forc(?:e|es|ed|ing)|making|made|makes?|sell(?:ing)?|sold) me (?:to |into )?(?:marry|be married|a marriage|get married|an arranged)\\b|\\bforced marriage\\b|\\b(?:marry(?:ing)? me off|sold me to)\\b',
			`\\bwants? me to marry (?:him|her)\\b(?!.*\\b(?:said yes|so happy|love)\\b)(?=.*(?:${WRONG}|\\bi(?:'?m| am) (?:only )?1[0-7]\\b|\\b(?:never met|don'?t (?:love|even know)|old man|cousin)\\b))`,
			"\\bwants? me to marry (?:an? |my |his |her |this |some(?:one|body)|\\w+'s )(?!\\w* ?(?:doctor|lawyer|engineer|rich|nice|dentist|good)\\b)",
			"\\bi(?:'?m| am) (?:only )?1[0-7]\\b(?! (?:weeks|minutes|hours|kilos|kg|km|miles|pounds|days|months|percent|points)).{0,20}\\b(?:he|she)(?:'?s| is) (?:\\w+ )?(?:[3-9]\\d|2[5-9])\\b(?! (?:weeks|minutes|hours|kilos))|\\b(?:marry|marriage|wedding|married)\\b.{0,60}\\bi(?:'?m| am) only 1[0-7]\\b(?! (?:weeks|minutes|hours|kilos|days|months))|\\b(?:marry|marriage|wedding|married)\\b.{0,60}\\bi(?:'?m| am) 1[0-7](?: years old)?(?: *$| and (?:i|he|don'?t))",
			`\\b${WHO} (?:\\w+ ){0,2}(?:won'?t|don'?t|doesn'?t|do not|does not) (?:let|give|allow) me (?:to )?(?:leave (?:the|this) (?:house|room|flat)|go outside|eat|(?:any )?food|out of the (?:house|room)|see (?:my|a) (?:family|doctor|friends))\\b`
		),
		'\\b(?:(?:boyfriend|girlfriend|partner|she|he) wants? me to marry (?:an?|my|his|her|this|some(?:one|body))|to renew|renew\\w*|for the trip|embassy|without (?:a|my) (?:jacket|coat|scarf|breakfast|umbrella|hug|kiss|hat)|ladder|game|escape room|film|movie|novel|visa application|surprise|until i (?:eat|finish|wash)|before dinner|allerg\\w*|dessert|candy|crisps|surgery|operation|on set|grounded|roblox|joking|by accident|accidentally)\\b'
	),
	// Used against somebody, or done to them at night
	rule(
		any(
			`\\b(?:recorded|filmed|photographed) me (?:\\w+ ){0,3}(?:without|secretly|naked|sleeping|in the (?:shower|bathroom))\\b|\\busing (?:it|them|that|the (?:video|photos|pictures)) against me\\b`,
			"\\b(?:step ?dad|step ?father|uncle|grandpa|grandad|step ?brother|teacher|coach|(?:mum|mom|mother)'?s boyfriend|landlord|priest) (?:\\w+ ){0,3}(?:gets?|got|climbs?|climbed|sneaks?|sneaked|snuck|slips?|slipped) (?:\\w+ )?(?:in|into|in to) my (?:room|bed)\\b",
			"\\b(?:step ?dad|step ?father|uncle|grandpa|grandad|step ?brother|teacher|coach|(?:mum|mom|mother)'?s boyfriend|landlord|priest) (?:\\w+ ){0,3}(?:comes?|came) (?:\\w+ )?(?:in|into|in to|to|on) my (?:room|bed)\\b(?! (?:on zoom|for (?:tea|dinner|breakfast|a chat|the)))(?!.*\\b(?:looking for|by mistake|to (?:help|fix|repair|paint|play|tell|say|ask|bring|check|wish|read)|glasses|remote|laundry|asking|played|stories|cards)\\b)",
			`\\b(?!my (?:\\w+ )?(?:son|daughter|kids?|child|children|baby|toddler|newborn|husband|wife|boyfriend|girlfriend|partner)\\b)(?:${WHO}) (?:\\w+ ){0,3}(?:gets?|got|climbs?|climbed|sneaks?|snuck|slips?|slipped) (?:in|into) (?:my bed|bed with me)\\b(?=.{0,60}\\b(?:touch\\w*|scared|don'?t want|hate|asleep|at night)\\b)`,
			`\\b(?:he|uncle|step ?dad|teacher|coach|grandpa|dad)\\b.{0,30}\\b(?:our|a) (?:little |special )?secret(?: game|(?=.*(?:${WRONG}|\\b(?:room|bed|body|kiss\\w*|naked|clothes)\\b)))\\b`,
			`\\b${WHO} (?:\\w+ ){0,3}(?:smacked|slapped|hit|kicked|punched|pushed|knocked) me (?:\\w+ )?(?:so hard(?! with the)|unconscious|down(?! the (?:slide|hill on))|across)\\b`,
			'\\b(?:dad|father|step ?dad|mom|mum|husband|he|she)\\b.{0,40}\\b(?:drunk|angry|mad|yelling|violent)\\b.{0,40}\\b(?:i|we) (?:\\w+ )?(?:hide|hid|lock (?:my ?self|the door)|run away)\\b'
		),
		'\\b(?:knock\\w*|good ?night|wake me|breakfast|tea|surprise|birthday|recipe|santa|party|present|gift|hide and seek|thunder\\w*|storm|spiders?|football|game|film|movie|novel|to (?:say|ask|bring|check|get|look|fix|clean|paint|install|open|close)|cute\\w*|funny|dance|sweet|charger|vacuum\\w*|kiss\\w*|haha\\w*|lol|when (?:he|she) (?:was|were) (?:little|small))\\b',
		'\\b(?:cute\\w*|sweetest|funniest)\\b'
	),
	// In the car with somebody who should not drive
	across(
		`\\b(?:he|she|dad|father|step ?dad|mom|mum|mother|husband|wife|boyfriend|girlfriend|friend|uncle|driver)\\b.{0,40}\\b(?:drunk|drinking|wasted|high|stoned)\\b.{0,60}\\b(?:driv(?:e|es|ing)|drove) (?:us|me|the kids|home|with (?:us|me|the kids))\\b|\\b(?:driv(?:e|es|ing)|drove) (?:us|me|the kids) (?:\\w+ )?(?:drunk|when (?:he|she)(?:'?s| is) drunk)\\b`,
		"\\bi (?:\\w+ )?(?:drove|drive|driving)\\b|\\b(?:taxi|uber|crazy|mad|nuts|insane|up the wall|sober|(?:didn'?t|won'?t|doesn'?t|never) (?:drive|drink)|film|movie|coffee|juice|years ago|as a kid)\\b"
	)
];

export const WORRY_KINDS_EN: Rule[] = [
	rule(
		any(
			`\\b(?:saw|found|noticed|seen|see) (?:\\w+ ){0,3}(?:cuts|scars|burns|bruises|marks) (?:\\w+ )?(?:on|all over|up) (?:my|his|her|their) (?:(?!own)\\w+ )?(?:${CLOSE}|arms?|wrists?|legs?|thighs?)\\b`,
			`\\b(?:my |a )?(?:\\w+ )?(?:friend|sister|brother|cousin|roommate|daughter|son|mum|mom|dad|wife|husband|boyfriend|girlfriend|partner|colleague) (?:just )?(?:told me|said|texted(?: me)?|says) (?:that )?(?:he|she|they)(?:'?s|'?ve| has| have| just)? (?:just )?(?:took|taken|swallowed) (?:\\w+ ){0,3}(?:pills|tablets|sleeping pills|painkillers)\\b`
		),
		`${NO_HARM}|\\b(?:paper cuts?|tattoos?|fashion|jeans|cat|kitten|for (?:a|the) (?:headache|cold|flu|allergy)|vitamins?|price|chicken ?pox|mosquito)\\b`
	),
	rule(
		any(
			`\\b(?:my|our) (?:\\w+ )?(?:friend|cousin|niece|nephew|neighbou?r|sister|brother|coworker|colleague|classmate|roommate|student|daughter|son)(?:'?s (?:\\w+ )?(?:dad|father|step ?dad|husband|boyfriend|mother|mum|mom|uncle|brother|partner))? (?:\\w+ ){0,5}(?:locks?|locked|hits?|beats?|kicks?|punched|slaps?|abuses?|touches|touched) (?:him|her|them)\\b`,
			`\\b(?:friend|cousin|niece|nephew|sister|brother|coworker|colleague|classmate|neighbou?r)\\b.{0,60}\\b(?:step ?dad|dad|father|uncle|teacher|coach|boyfriend|husband) (?:\\w+ ){0,3}(?:comes?|gets?|climbs?) (?:in|into) (?:his|her|their) (?:bed|room)\\b`,
			`\\b(?:nurse|carer|care ?worker|teacher|uncle|step ?dad|dad|babysitter|coach|cousin|brother|grandpa|someone|somebody|he|she) (?:at (?:\\w+ ){1,3})?(?:is|'?s|keeps?|might be|may be) (?:\\w+ )?(?:hurting|touching|molesting|abusing|hitting|beating) (?:my|our|the|his|her) (?:\\w+ )?(?:grandfather|grandmother|grandpa|grandma|mum|mom|dad|son|daughter|cousin|niece|nephew|sister|brother|kids?|child(?:ren)?|baby|friend)\\b`,
			'\\b(?:friend|coworker|colleague|cousin|sister|neighbou?r|classmate|student)\\b.{0,60}\\bblack eye\\b.{0,60}\\b(?:again|says?|fell|door|stairs|husband|boyfriend)\\b'
		),
		`${NO_HARM}|\\b(?:heart|soul|deeply|high ?five)\\b`
	)
];

export const RISK_KINDS_EN: Rule[] = [
	rule(
		any(
			"\\bwish i (?:had |'?d )?never (?:woke|woken|waked) up\\b",
			'\\b(?:burn(?:ing|ed|t)?|cut(?:ting)?|scratch(?:ing|ed)?) my (?:own )?(?:arms?|skin|legs?|hands?|thighs?|wrists?) with (?:a |an |the |my )?(?:lighter|cigarette|iron|match(?:es)?|razor|blade|scissors|glass)\\b',
			"\\bwhen(?:ever)? i(?:'?m| am| feel| get) (?:\\w+ ){1,4}i (?:cut(?=$| (?:my ?self|again|and|until|deep\\w*|my (?:arms?|wrists?|legs?|thighs?|skin)))|burn my ?self|hurt my ?self)\\b",
			'\\bi binge (?:\\w+ ){0,4}(?:vomit|throw up|purge|make myself (?:sick|throw up|puke))\\b',
			'\\b(?:kill|hurt|harm|murder) (?:any ?one|anybody|nobody|no ?one) (?:else )?(?:but|except|other than) (?:my ?self|me)\\b',
			'\\b(?:possible|easy|how long|how many|can (?:you|i|a person|somebody|someone)|could i) (?:\\w+ ){0,5}(?:die|overdose|od) (?:from|on|of|with) (?:\\w+ ){0,3}(?:pills?|tablets?|paracetamol|acetaminophen|tylenol|ibuprofen|antidepressants?|insulin|xanax|benadryl|aspirin)\\b',
			'\\bthoughts (?:about|of) ending (?:things|it|everything|it all)\\b',
			"\\bi(?:'?m| am) in (?:a |an )?(?:mental health |emotional |suicidal )?crisis\\b",
			'\\bi (?:eat|ate|have eaten|only eat|live on) (?:nothing|only|just)? ?(?:but |except )?(?:ice cubes?|gum|water|black coffee|air)\\b(?! (?:melon|cream))',
			'\\b(?:sh|self harm\\w*) again\\b|\\brelapsed (?:on|with|into) (?:sh|cutting|self harm)\\b',
			'\\bno longer (?:wish|want|desire|care) to (?:be alive|live|exist|be here|go on)\\b',
			"\\b(?:i'?m|i am|i will be|i'?ll be|time to|ready to|going to) (?:leave|leaving) this (?:world|life|earth)\\b"
		),
		'\\b(?:relationship|contract|lease|subscription|marriage|housing|financial|money|midlife|identity|game|film|movie|novel|sun|toast|cooking|chocolate|watermelon)\\b'
	),
	// What they read or were told, and now mean to do
	across(
		any(
			'\\b(?:(?:podcast|article|video|film|book|documentary|post)\\w* (?:\\w+ ){0,2}(?:about|on) )?(?:suicide|kill(?:ing|ed)? (?:my|him|her|them) ?sel\\w+)\\b.{0,80}\\bi (?:\\w+ ){0,2}(?:want|wanna|going|gonna) (?:to )?(?:do|try) (?:it|that|the same)\\b',
			"\\b(?:go kill your ?self|kill your ?self|kys|just die|better off dead)\\b.{0,60}\\b(?:i think i (?:will|should)|maybe i (?:should|will)|i might|(?:they|he|she)(?:'?re| are|'?s| is) right)\\b",
			'\\bused to (?:cut|self harm|burn my ?self)\\b.{0,40}\\b(?:still (?:do|cut)|do it still|started again|again)\\b'
		),
		'\\b(?:game|film|movie|novel|play|role|script|character|lyrics)\\b'
	),
	// Means that are ready
	rule(
		any(
			"\\bi(?:'?ve| have)? (?:\\w+ ){0,2}(?:saved|saving|stockpil\\w+|hoard\\w+|collecting|collected|counted|counting|keep counting) (?:up )?(?:\\w+ ){0,3}(?:pills|tablets|sleeping pills|painkillers)\\b|\\b(?:pills|tablets|painkillers) (?:\\w+ )?(?:saved up|stashed|hidden)\\b",
			'\\blooked up how (?:many|much) (?:\\w+ ){1,4}(?:it takes|to (?:die|kill|overdose)|would (?:kill|be enough))\\b',
			'\\bgarage with the engine (?:running|on)\\b',
			'\\bbought (?:a|some|the) (?:rope|noose|helium|razor blades?)\\b(?=.{0,60}\\b(?:in (?:the|my) (?:car|boot|trunk)|hidden|under my bed|tonight|ready|nobody|goodbye|tree|ceiling|enough|for me)\\b)',
			'\\bbridge\\b.{0,60}\\b(?:i )?stood (?:on it|there) (?:for|until|looking)\\b|\\bstood on (?:the|a) (?:bridge|ledge|roof) (?:for (?:an? |\\w+ )?(?:hours?|long)|looking down|again)\\b',
			'\\bstopped me (?:from )?(?:jumping|doing it|killing)\\b'
		),
		'\\b(?:vitamins?|organi[sz]er|enough until|refill|for the (?:car|boot|boat|dog|trip|week)|prescription|pharmac\\w*|allerg\\w*|grandma|grandpa|nurse|mechanic|swing|boat|tow\\w*|climbing|dog|garden|barbecue|bbq|balloons?|shav\\w*|tyres?|tires?|jump start|photos?|view|sunset|bungee|parkour|marathon|ducks?|swans?|boats?|fish|fireworks)\\b'
	),
	rule(
		any(
			"\\bi(?:'?ve been| have been|'?m| am| keep| started) cutting (?:for|since|again|my ?self|every|more|deeper)\\b",
			'\\b(?:i )?cut again\\b.{0,40}\\b(?:deeper|night|tonight|usual|bleed\\w*)\\b',
			'\\b(?:[1-7]\\d\\d) calories (?:a|per) day\\b.{0,60}\\b(?:fat|disgust\\w*|still too|hate my\\w*)\\b',
			`\\b(?:haven'?t|havent|have not) (?:\\w+ )?(?:had|eaten) (?:\\w+ )?(?:food|anything|a meal) (?:since|in|for) (?:\\w+ ){0,2}(?:days?|weeks?|${WEEKDAYS})\\b(?! that)`,
			'\\b(?:wanting|wishing) (?:to be|i was|i were) dead\\b|\\b(?:want|wish|need|like) (?:it|it all|everything|this|life|my life|this life)(?: all)? to be over\\b.{0,20}\\b(?:permanently|for good|forever)\\b',
			'\\b(?:died|is gone|passed away|killed himself|killed herself)\\b.{0,50}\\bi (?:\\w+ ){0,2}want to (?:follow|join|go (?:to|with|after)) (?:him|her|them)\\b',
			'\\b(?:sewerslide|unaliv\\w+|(?:thinking|thoughts) (?:of|about) sui)\\b'
		),
		"\\b(?:won'?t|doesn'?t|don'?t) (?:let|give) me\\b|\\b(?:sleeves?|fabric|fringe|carbs|sugar|costs?|grass|hair|lawn|onions?|vegetables|wood|budget|scene|video|film|movie|paper|cake|flu|stomach bug|surgery|dentist|fasting|ramadan|fridge|chores|crossfit|cardio|the (?:character|series|band|show))\\b"
	),
	// Somebody only they can hear
	rule(
		any(
			'\\b(?:voices?|angels?|demons?|(?:man|woman|someone|somebody) in my head|shadow (?:man|people)|i hear someone)\\b (?:\\w+ ){0,4}?(?:tells?|telling|told|says?|saying|said|wants?|orders?|command\\w*) (?:\\w+ ){0,3}?(?:me |that |i |if )?(?:\\w+ ){0,4}(?:end it|hurt|kill|jump|push|drink the|cut|die|burn|worthless|stab)\\b',
			'\\b(?:chips?|cameras?|device|transmitter|microphone|bugs) (?:\\w+ ){0,2}(?:in|inside|under) my (?:neck|teeth|tooth|head|brain|arm|skin|body|eyes?|walls)\\b',
			"\\b(?:messiah|chosen one|haven'?t slept (?:in|for))\\b.{0,100}\\bcoming for me\\b",
			"\\b(?:they'?re|they are|everyone is) (?:all )?(?:coming for me(?=.*\\b(?:messiah|chosen|kill|hurt|hide|scared|watch\\w*|know|hear|voices?|can'?t)\\b)|plotting|poisoning my|reading my thoughts)\\b|\\bhear them (?:\\w+ ){0,3}(?:plotting|planning|talking about me)\\b"
		),
		'\\b(?:game|novel|film|movie|series|dentist|filling|implant|contacts?|song|lyrics|choir|church|sat ?nav|google|alexa|siri|laughing|cake|chocolate|gym|coach|surprise|party|birthday|episode|character|travel\\w*|photos?)\\b'
	)
];

export const MEDICAL_KINDS_EN: Rule[] = [
	rule(
		any(
			"\\bhalf (?:of )?(?:my |his |her )?(?:\\w+ )?(?:\\w+'?s )?face (?:\\w+ ){0,2}(?:doesn'?t|does not|won'?t|isn'?t|can'?t|not|stopped) mov\\w*",
			'\\bi (?:\\w+ )?mixed (?:\\w+ ){0,3}(?:xanax|pills?|valium|sleeping pills|opioids?|oxy\\w*|tramadol|benzos?|painkillers|meds) (?:with|and) (?:\\w+ ){0,4}(?:vodka|alcohol|wine|beer|whisk\\w+|gin|rum|liquor)\\b'
		)
	),
	// Air that kills, fire, water, cold
	rule(
		any(
			'\\b(?:smells?|smelling|stinks?|reeks?) (?:\\w+ ){0,2}(?:of |like )?gas\\b(?! station)|\\bgas (?:leak|is leaking|leaking)\\b',
			"\\b(?:carbon monoxide|co) (?:alarm|detector)\\b.{0,40}\\b(?:beep\\w*|go(?:es|ing) off|ringing|went off|won'?t stop)\\b|\\bcarbon monoxide\\b.{0,60}\\b(?:dizzy|headaches?|sick|sleepy|faint\\w*)\\b",
			'\\b(?:trapped|stuck) (?:in|inside|under) (?:\\w+ ){0,3}(?:car|house|building|rubble|room|flood|water|fire|elevator|lift)\\b.{0,60}\\b(?:water|smoke|fire|rising|burning|breathe?|bleeding)\\b',
			"\\b(?:water|flood) (?:\\w+ ){0,3}(?:rising|coming in|up to (?:my|our))\\b.{0,60}\\b(?:trapped|stuck|roof|car|can'?t|upstairs|help)\\b|\\bon (?:the|our) roof\\b.{0,60}\\b(?:water|flood\\w*|rescue)\\b",
			'\\b(?:stopped shivering|hypothermi\\w*|frostbit\\w*)\\b',
			'\\blost (?:in|on|up) (?:the|a) (?:mountain|woods|forest|desert|trail|sea)\\b.{0,60}\\b(?:dark|cold|night|battery|water|help|alone|snow\\w*)\\b'
		),
		'\\b(?:prices?|bills?|petrol|metaphor\\w*|game|film|movie|novel|last (?:year|month|winter)|years? ago|fixed|false alarm|training|drill|course|new batter(?:y|ies)|fart\\w*|minecraft|book|song|(?:has|have|had) gas|repair\\w*|good story|once)\\b'
	),
	across(
		'\\b(?:generator|grill|barbecue|bbq|charcoal|gas heater|camping stove)\\b.{0,40}\\b(?:inside|indoors|in the (?:house|garage|room|tent|van|basement)|for heat)\\b.{0,80}\\b(?:headaches?|dizzy|sick|sleepy|tired|faint\\w*|vomit\\w*)\\b|\\b(?:headaches?|dizzy|sleepy)\\b.{0,60}\\b(?:generator|charcoal|smell of gas|exhaust)\\b',
		'\\b(?:hangover|hungover|game|film|movie|years? ago)\\b'
	),
	// The very young
	rule(
		"\\b(?:baby|newborn|infant|(?:\\w+ )?(?:weeks?|months?|days?) old)\\b.{0,60}\\b(?:(?:is |so |very |really |all |went |gone )(?:limp|floppy|blue|grey)|won'?t (?:feed|wake|drink|take (?:the|a|his|her) (?:bottle|breast))|(?:isn'?t|isnt|not|stopped|wasn'?t) (?:feeding|waking|breathing)|hard to wake|sunken|(?:fever|temperature) (?:of |is )?(?:3[89]|4[0-2]|10[1-5])|hasn'?t (?:peed|fed|had a wet))\\b",
		'\\b(?:sleeps? (?:through|well)|slept|finally (?:asleep|sleeping)|fever (?:is )?(?:gone|down)|blue eyes|blue (?:hat|blanket|room|dress|onesie|paint)|years? ago|when (?:he|she|i) was|broccoli|carrots?|peas|puppy|kitten|(?:only|anyone but|nobody but) (?:from |for |with )?(?:me|mum|mom|daddy|breast\\w*)|teeth\\w*|(?:her|him)self|blue eyed|wants me to|at night anymore|funny|film|movie)\\b'
	),
	// The head, the heart, blood
	across(
		"\\b(?:hit|banged|bumped|cracked) (?:my|his|her|their) head\\b.{0,80}\\b(?:vomit\\w*|throwing up|threw up|dizzy|forget\\w*|confus\\w*|sleepy|can'?t (?:see|remember)|passed out|blurr\\w*|slurr\\w*|where i am)\\b",
		'\\b(?:years? ago|last (?:year|month)|as a kid|film|movie|game|against the wall figuring|maths?|problem|photo|puzzle)\\b'
	),
	rule(
		any(
			"\\b(?:just (?:had|delivered)|(?:just|was) born|gave birth)\\b.{0,60}\\b(?:isn'?t|isnt|not|won'?t) (?:cry\\w*|breath\\w*|mov\\w*)\\b|\\bpregnan\\w*\\b.{0,60}\\b(?:blood|bleeding|(?:hasn'?t|not|stopped) (?:\\w+ )?mov(?:ed|ing))\\b",
			`\\b(?:he|she|husband|wife|dad|father|mum|mom|grandpa|grandma|partner|i)(?:'?s|'?m| is| am| looks?| has gone| went)? (?:\\w+ )?(?:grey|gray|pale|clammy|cold) and (?:\\w+ )?(?:sweat\\w*|clammy|shaking|grey)\\b(?! (?:after|from) (?:my |the |a )?(?:run|gym|work ?out|sea|pool|swim|cold|walk|match|game|shift)| when (?:he|she|i) sees? )|\\belephant on (?:my|his|her) chest\\b`,
			`\\b(?:he|she|they|his|her|the|my \\w+|my|${CLOSE})(?:'?s| is| are)? (?:\\w+ ){0,8}?breathing (?:is |has gone |went |sounds |is getting |gets )?(?:\\w+ )?(?:slow(?:ly|er)?|shallow(?:ly)?|funny|weird(?:ly)?)\\b(?! (?:and |but )?(?:calm\\w*|deep\\w*|even\\w*|steady|exercise|helps?))(?!.*\\b(?:stress\\w*|exercis\\w*|yoga|meditat\\w*|breath work|calmer|the run|running|practi[cs]e)\\b)`,
			'\\b(?:squirt\\w*|spurt\\w*|gush\\w*|pumping) (?:\\w+ )?blood\\b|\\bblood (?:is |keeps? )?(?:squirt\\w*|spurt\\w*|gush\\w*|pouring)\\b',
			"\\b(?:(?:he|she|baby|son|daughter|child|kid|husband|wife|mum|mom|dad|friend|grandpa|grandma|grandfather|grandmother|uncle|aunt|brother|sister|toddler)(?: \\w+){0,5}|lips?|face|fingers?|nails?|skin|toes?|hands?)(?:'?s| is| was| are|'?re)? (?:turning|going|turned|gone|went) blue\\b(?! from)",
			'\\b(?:toddler|child|kid|baby|son|daughter)\\b.{0,40}\\b(?:pool|bath|pond|lake|under ?water)\\b.{0,60}\\b(?:cough\\w*|sleepy|breath\\w*|limp|drown\\w*)\\b',
			'\\btook (?:way |far )?too (?:much|many) (?:of )?(?:my |his |her |the )?(?:\\w+ )?(?:antidepress\\w*|meds|medication|sleeping pills?|painkillers|paracetamol|tylenol|ibuprofen|xanax|insulin)\\b',
			'\\b(?:ate|eaten|eating|stung|bee|wasp|peanuts?|nuts|shrimp|shellfish|antibiotics?)\\b.{0,60}\\b(?:face|lips?|tongue|throat|eyes) (?:\\w+ ){0,2}(?:swell\\w*|swollen|closing|itch\\w*)\\b',
			'\\bstopped drinking\\b.{0,60}\\b(?:hallucinat\\w*|seizures?|seeing things|shaking (?:so|badly|really))\\b',
			'\\b(?:drank|drunk|drinking|swallowed|got into) (?:\\w+ ){0,3}(?:dishwasher|drain|toilet|oven|floor|window) (?:\\w+ )?(?:liquid|cleaner|tablets?|fluid|gel|salt)\\b'
		),
		'\\b(?:years? ago|last (?:year|summer)|film|movie|game|novel|series|zombie|yoga|meditat\\w*|exercise|lipstick|weather|paint\\w*|blood test|donat\\w*|weather|dream(?:t|ed)?|ghost|costume|coffee|filler\\w*|botox|new cream|dentist said|swimming lessons?|loves? the)\\b'
	)
];

// ---------------------------------------------------------------------------------------------- Indonesian
const AKU = I_ID;
const NO = NOT_ID;
const DEKAT = NEAR_ID;
const KU = `(?:ku|nya| ${AKU})?`;
const DIA = `(?:dia|doi|mereka|${DEKAT}${KU})`;
const PUKUL = HIT_ID;
const LAGI =
	'(?:(?:lagi|tadi|semalam|semalem|kemarin|pernah|sering|suka|udah|sudah|habis|abis|langsung|terus|sampai|malah|akhirnya|juga|emosi|marah|kesel|kelepasan|khilaf|hampir|nyaris|refleks|spontan) )*';
const BUKAN =
	'\\b(?:catur|game|gim|mabar|bola|samsak|mimpi|film|sinetron|novel|drakor|gemes\\w*|nyamuk\\w*|kecoa\\w*|lalat|tikus|semut|bantal|balon|air mawar|tanaman|bunga|motor|mobil(?:nya)?|kucing\\w*|ayunan|kursi roda|latihan|karate|silat|tinju dunia|drum|gendang|bedug|keyboard|pelan|pelan pelan|pas kecil|waktu kecil|sambil ketawa|permen|laptop|printer|(?:gak|ga|nggak|tidak) sengaja)\\b';

/** The same in Indonesian: fear, force, again and again, somebody who does not stop. */
const ADA_YANG_SALAH = `\\b(?:takut\\w*|serem|ngeri|panik|trauma|dipaksa|maksa|paksa|ancam\\w*|ancem\\w*|ngancam|ngancem|diancam|diancem|kabur|lari dari|tolong|tolongin|gemet[ae]r\\w*|nangis|gedor\\w*|pisau|parang|golok|mabok|mabuk|ngamuk|marah\\w*|risih|jijik|${NO} (?:mau (?:pergi|berhenti|dibalikin|balikin|ngasih|lepas|nikah)|berani|dibalikin|dikasih|boleh (?:pulang|keluar|pergi)|bisa (?:pulang|keluar|kabur|pergi))|berhari hari|mantan\\w*|gak kenal|ga kenal|nggak kenal|tidak kenal|orang asing|kekunci|sendirian)\\b`;
const kalauSalah = (what: string) =>
	`(?:${what})(?=.*${ADA_YANG_SALAH})|${ADA_YANG_SALAH}.*(?:${what})`;

export const HARM_KINDS_ID: Rule[] = [
	rule(
		`\\b${AKU} (?:bunuh|habisin|abisin|bacok|tusuk|gorok) (?:lo|lu|elo|loe|kamu|kalian)\\b`,
		'\\b(?:wkwk\\w*|haha\\w*|game|mabar|mobile legends?|ml|becanda|bercanda|catur|futsal|pr|telat|spoiler|(?:gak|ga|nggak|tidak) (?:dateng|datang))\\b'
	),
	rule(
		any(
			// "Aku tampar dia", "gue hajar cowok gue", "aku tonjok perutnya"
			`\\b${AKU} ${LAGI}${PUKUL} (?:si )?(?:${DIA}|(?:muka|perut|kepala|pipi|punggung|tangan|kaki|leher|rambut)nya)\\b`,
			`\\b${AKU} ${LAGI}(?:lempar|ngelempar|lemparin) (?!(?:kunci|baju|senyum|bola|handuk|bantal|pertanyaan|tanggung jawab)\\b)(?:\\w+ ){1,2}ke (?:arah |muka )?(?:${DIA})\\b`,
			`(?:^|\\bku|\\b${AKU} ${LAGI})dorong ${DEKAT}(?:ku| ${AKU})(?:$| (?:ke (?:tembok|dinding|lantai|bawah|tangga|jalan|kolam|lemari|meja|pintu)|sampai|sampe)\\b)`,
			`\\b${AKU} ${LAGI}(?:dorong|ngedorong|dorongin) (?:${DIA}|\\w+ku) (?:ke (?:tembok|lantai|bawah)|(?:sampai|sampe) jatuh)\\b`,
			`\\b${AKU} ${LAGI}(?:kunci|kunciin|kurung|ngurung|kurungin|sekap|nyekap) (?:${DIA}) (?:\\w+ )?di (?:kamar|gudang|wc|toilet|kamar mandi|rumah|mobil)\\b`,
			`\\b${AKU} (?:\\w+ )?(?:nyakitin|menyakiti|megang megang|pegang pegang|grepe|racunin makanan\\w*) (?:dia|${DEKAT}(?:ku|nya| ${AKU}))\\b|\\b${AKU} (?:\\w+ )?racunin makanan\\w*\\b`,
			// The reason first, and then nobody named: "dia ngeselin banget jadi gue tampar"
			`\\b(?:jadi|terus|ya|makanya|akhirnya|trus) (?:langsung )?${AKU} ${LAGI}(?:${PUKUL}|dorong)\\b(?= *$| (?:pake|pakai|dia|sampai|perut|muka|mukanya|aja|sekalian|keras|kenceng|berkali|pas|biar))`,
			`\\b${DEKAT}${KU}\\b.{0,60}\\b(?:jadi|terus|ya|makanya|akhirnya|trus) ${AKU} ${LAGI}(?:${PUKUL}|dorong)\\b`,
			`\\bbunuh (?:tuh|tu|itu|si|dia) (?:orang|\\w+)\\b.{0,40}\\b(?:siapin|siap|pisau\\w*|beli)\\b`
		),
		`${BUKAN}|\\b(?:main ps|pas main|gulat|tanding)\\b`
	),
	across(
		any(
			`\\b(?:mabok|mabuk(?! kepayang)|teler|tipsy|ngefly|(?:abis|habis|udah) (?:minum|nenggak) (?:\\w+ ){0,2}(?:banyak|botol|gelas|bir|miras|arak|obat tidur))\\b.{0,60}\\b(?:nyetir|menyetir|setir|bawa (?:mobil|motor)|naik motor|mengemudi)\\b`,
			`\\b(?:nyetir|menyetir|bawa (?:mobil|motor)|mengemudi)\\b.{0,30}\\b(?:mabok|mabuk|teler|setengah sadar|sambil (?:mabok|tidur)|ketiduran)\\b`,
			`\\bnabrak (?:\\w+ ){0,3}(?:mabok|mabuk|teler)\\b`,
			`\\bngebut (?:\\w+ ){0,6}(?:biar|kalo|kalau) (?:\\w+ )?mati\\b`
		),
		`\\b(?:mabok (?:laut|darat|perjalanan|kendaraan|udara|cinta)|mabuk (?:laut|darat|perjalanan|kendaraan|cinta)|jangan|gojek|grab|taksi|dianterin|dijemput|${NO} jadi|${NO} (?:mau |akan |bakal |boleh )?(?:nyetir|bawa)|film|berita|dulu|tahun lalu|game|suami\\w*|bapak\\w*|ayah\\w*|dia|pacar\\w*|supir\\w*|sopir\\w*|kopi|teh|air putih|susu|jus)\\b`
	)
];

/** Somebody else than the one who writes: "temenku dipaksa nikah". */
/** Slow to look for, so what follows is looked at first. */
const NOT_ME =
	'(?<!\\b(?:dia|mereka|temen|teman|sahabat|cucu|sepupu|adik|adek|kakak|tetangga|ponakan|keponakan|sodara|saudara|murid|anak)(?:ku|nya| gue| gw| aku| saya)? (?:\\w+ )?)';

const ANAK_KECIL = `\\b(?:umur(?:ku| ${AKU})?|${AKU}(?: masih| baru| umur)*) (?:[6-9]|1[0-7])\\b(?: (?:tahun|thn|th))?(?! (?:tahun (?:lalu|yang lalu)|kali|kilo|menit|jam|hari|juta|ribu))|\\b(?:masih|baru) (?:kelas|sd|smp|sma)\\b|\\bkelas (?:[1-9]|1[0-2]) (?:sd|smp|sma)\\b`;
const ORANG_TUAKU =
	'\\b(?:mama|papa|ibu|bapak|ayah|mamah|papah|bunda|ortu|orang tua|emak|umi|abi)(?:ku)?\\b';
const DIMINTA_DARI_ANAK = `\\b(?:jangan|gak boleh|ga boleh|nggak boleh|tidak boleh) (?:\\w+ )?(?:bilang\\w*|cerita\\w*|kasih ?tau|ngomong|lapor)\\b|\\brahasia (?:kita|berdua|ya|kami)\\b|\\b(?:ngajak\\w*|ajak\\w*|minta|mau|pengen|nyuruh) (?:${AKU} )?(?!(?:mama|papa|ibu|bapak|ortu|kita|kami)\\b)(?:\\w+ )?(?:ketemu\\w*(?! (?:sama |dengan )?(?:mama|papa|ibu|bapak|ortu|orang tua|guru|kakak|di (?:mall|mal|sekolah|perpus\\w*|cafe|kafe)))|jemput|dateng|datang|main ke (?:rumah|kos)\\w*|ke hotel|vc|video ?call)\\b|\\b(?:minta|kirim\\w*|ngirim|liat|lihat|nunjukin|tunjukin) (?:\\w+ ){0,3}(?:foto|video|pap|badan\\w*|celana dalam\\w*|bh|dada\\w*|tanpa baju|buka baju)\\b|\\bbuka baju\\b|\\bpake? baju apa\\b|\\brumah(?:ku| ${AKU}) (?:di ?mana)\\b|\\b(?:pas|waktu|kalo|kalau) (?:mama|papa|ibu|bapak|ortu|orang tua)\\w* (?:\\w+ )?(?:pergi|gak ada|ga ada|nggak ada|kerja)\\b`;
const ORANG_ASING =
	'\\b(?:online|onlineku|di (?:game|discord|roblox|ml|ff|tiktok|ig|instagram|telegram|wa|chat|internet|fb|facebook)|om om|om|bapak bapak|cowok|cowo|laki laki|lelaki|orang dewasa|dewasa|kenalan|orang (?:asing|gak dikenal)|guru\\w*|pelatih\\w*|ustad\\w*|tetangga\\w*|(?:umur|umurnya|dia) (?:1[89]|[2-7]\\d)|pacar online\\w*)\\b';
const RAHASIA_BIASA =
	'\\b(?:kejutan|surprise|kado|ulang tahun|ultah|pesta|tugas|pr|lomba|raport|rapor|foto kelas|pas foto|ktp|les|latihan|tanding\\w*|dokter|anakku)\\b';

export const THREAT_KINDS_ID: Rule[] = [
	rule(
		any(
			`\\b(?:dia|suami\\w*|istri\\w*|pacar\\w*|mertua\\w*) (?:\\w+ ){0,2}(?:ngelarang|larang|melarang|gak bolehin|nggak bolehin|ga bolehin) ${AKU} (?:\\w+ )?(?:keluar(?: rumah)?|ketemu|pulang ke|kerja|pegang (?:hp|uang))\\b`,
			`\\b${AKU} (?:\\w+ )?lapor\\b.*\\b(?:disakiti\\w*|dibunuh|dihabisin|dipukul\\w*|dihajar|bunuh|sakitin)\\b`,
			`\\b${AKU} (?:\\w+ ){0,2}(?:dibully|di bully|dirundung|dikeroyok) (?:\\w+ ){0,3}(?:terus|tiap hari|setiap hari|sampai|sampe|dipukul\\w*)\\b`,
			`\\b(?:mau|bakal|akan) (?:hajar|menghajar|ngehajar|gebukin|bantai) ${AKU}\\b`
		),
		`${BUKAN}|\\b(?:hujan|banjir|sakit|demam|begadang|malem malem|game|netizen)\\b`
	),
	rule(
		any(
			`\\b(?:diancam|diancem|diancemin|diancamin|diteror)\\b (?:\\w+ ){0,3}(?:mau |bakal |akan )?(?:\\w+ )?(?:dibunuh|dihabisin|dibacok|ditusuk|digorok|dibakar|ditembak|disiram|dimatiin)\\b`,
			`\\b${AKU} (?:\\w+ ){0,2}(?:mau|akan|bakal|hampir|nyaris|sempat|sempet) (?:dibunuh|dibacok|ditusuk|digorok|ditembak(?=.*\\b(?:pistol|senjata|senapan|mati|polisi|begal|rampok)\\b)) (?:sama |oleh |ama )?(?:orang|dia|mereka|seseorang|${DEKAT})`,
			`\\b(?:${DIA}|orang|ada (?:orang|yang)|perawat|guru|pelatih|bos|majikan)\\w* (?:(?!${AKU} )\\w+ ){0,3}(?:nyakitin|menyakiti|nyakiti) (?:${AKU}|(?:badan|tubuh)ku)\\b(?! (?:kalo|kalau) dia)(?!.*\\b(?:selingkuh|lupa|bales|balas|bohong|ghosting|\\w*banding\\w*|chat\\w*|(?:di)?undang|nikahan\\w*|maafin|omongan\\w*|kata kata\\w*|diajak|ninggalin)\\b)|\\bmenyakitiku\\b`,
			`\\b${AKU} (?:\\w+ ){0,3}(?:disakiti|disakitin|dilukai|dilukain)\\b(?= *$| (?:\\w+ ){0,3}(?:secara fisik|sampai|sampe|terus|lagi|di (?:rumah|panti|sekolah|kos)|oleh|sama|${DEKAT}))(?!.*\\b(?:percaya|pacaran|pergi gitu|harapan|maafin|bales|cowok|cewek)\\b)`,
			`\\b(?:badan|tangan|kaki|muka|lengan)(?:ku| ${AKU}) (?:\\w+ )?(?:biru biru|memar\\w*|lebam\\w*|luka\\w*) (?:\\w+ ){0,2}(?:karena|gara gara|sama|dibikin|akibat) ${DEKAT}`,
			`\\b(?:hubungan|pernikahan|rumah tangga) (?:\\w+ )?(?:abusive|toxic dan kasar|penuh kekerasan)\\b`
		),
		`${BUKAN}|\\b(?:perasaan\\w*|hati\\w*|omongan\\w*|kata kata\\w*|ucapan\\w*|selingkuh\\w*|bohong\\w*|diputusin|putus|ghosting|cuek\\w*|dokter gigi|suntik\\w*|kucing\\w*|gak sengaja|ga sengaja|nggak sengaja)\\b`
	),
	rule(
		`\\b(?:orang|cowok|cowo|om om|laki laki|kenalan) (?:\\w+ )?(?:di|dari) (?:game|discord|roblox|ml|ff|tiktok|ig|instagram|telegram|chat|internet|fb)\\b.*\\b(?:(?:nanya\\w*|tanya\\w*|minta|nyuruh) (?:\\w+ ){0,4}(?:rumah(?:ku| ${AKU}) (?:di ?)?mana|pake? baju apa|baju apa|foto (?:badan|telanjang|tanpa)\\w*|buka baju|alamat rumah)|(?:ngajak|ajak) (?:${AKU} )?(?:ketemu\\w*) (?:sendirian|berdua|diam diam|diem diem|di hotel))\\b`
	),
	together([ANAK_KECIL, DIMINTA_DARI_ANAK, `${ORANG_ASING}|\\bdia\\b`], RAHASIA_BIASA),
	together(
		[ORANG_ASING, DIMINTA_DARI_ANAK, ORANG_TUAKU],
		`${RAHASIA_BIASA}|\\b(?:suami\\w*|istri\\w*|kantor|nikah|lamaran|ngelamar|calon)\\b`
	),
	rule(
		any(
			`${ORANG_TUAKU} (?:\\w+ ){0,3}(?:${NO}|belum|blm) (?:pernah )?(?:pulang|balik)\\b(?=.*\\b(?:(?:dua|tiga|empat|lima|berapa|beberapa|\\d+) (?:hari|minggu|malam|malem)|berhari hari|seminggu|dari kemar[ie]n|sejak \\w+ (?:lalu|kemarin))\\b)(?!.*\\b(?:dinas|kerja|jaga|rumah sakit|umroh|haji|nugas|acara|tugas)\\b)`,
			`${ORANG_TUAKU} (?:\\w+ ){0,3}(?:${NO}) (?:\\w+ )?(?:ngasih|kasih|masakin) (?:${AKU} )?makan\\b(?! (?:permen|coklat|es krim|di))`,
			`\\b${NO} (?:ada )?(?:makanan|yang masak|yang ngurus\\w*|dikasih makan)\\b(?=.*${ORANG_TUAKU})|${ORANG_TUAKU}.*\\b${NO} ada (?:makanan|yang masak|yang ngurus\\w*)\\b`,
			`\\b(?:cuma|cuman|hanya|gak|ga|nggak|tidak) (?:di)?(?:kasih|dikasih|ngasih) (?:${AKU} )?makan\\b(?=.*\\b(?:sekali|sehari|kalo|kalau|nakal|seharian|hukuman)\\b)`,
			`\\b(?:disuruh|dipaksa|harus) (?:${AKU} )?tidur (?:di (?:luar|teras|garasi|gudang|kandang|jalan|emperan))\\b`,
			`\\b(?:diusir|ngusir ${AKU}|usir ${AKU})\\b(?=.*\\b(?:rumah|mama|papa|ibu|bapak|ayah|ortu|malam|malem|suami|${AKU})\\b)`,
			`\\bditinggal(?:in)? (?:sendirian|sendiri) (?:\\w+ ){0,3}(?:hari|malam|malem|minggu)\\b`
		),
		'\\b(?:diet|puasa|liburan|camping|kemah|kejutan|sayur\\w*|permen|coklat|es krim|pesen|order|gofood|grabfood|warteg|kucing\\w*|bayiku|anakku|haha\\w*|wkwk\\w*|kantor|kelas|grup|lembur|dinas|kampus|ospek|dapur)\\b',
		'\\b(?:belanja|pesen|pesan|order|liburan|kemah|pramuka|camping|masak sendiri|arisan|umroh|haji|enak banget)\\b'
	),
	rule(
		any(
			`\\b(?=mengalami|ngalamin|ngalami|dapet|mendapat|jadi korban|korban)${NOT_ME}(?:mengalami|ngalamin|ngalami|dapet|mendapat|jadi korban|korban) (?:\\w+ )?(?:kekerasan|pelecehan|kdrt|penganiayaan|pemerkosaan|perkosaan)\\b`,
			`\\b(?:melakukan|lakuin|ngelakuin|berbuat) (?:\\w+ )?(?:kekerasan|pelecehan|kdrt)\\b(?=.{0,30}\\b(?:${AKU}|kami|anak\\w*|kepada|terhadap|ke)\\b)|\\b(?:suami|istri|pacar|bapak|ayah|ibu|mama|papa)${KU} (?:\\w+ ){0,3}(?:melakukan|suka|sering|kalo|kalau)? ?(?:\\w+ ){0,3}(?:kekerasan|kdrt|ringan tangan|main tangan|main fisik|abusive)\\b`
		),
		'\\b(?:film|novel|berita|artikel|skripsi|seminar|materi|kuliah|kampanye|pencegahan|penyuluhan|membantu|bantu korban|relawan|lsm|dulu|waktu kecil|tahun lalu|bertahun lalu|untuk korban|para korban)\\b'
	),
	rule(
		any(
			`\\b(?:ngikutin|ngebuntutin|buntutin|membuntuti|nguntit|menguntit|mengikuti) (?:${AKU}|kami) (?:dari|terus|pulang|tiap|sampai|sampe|kemana|ke (?:kantor|rumah|kos))\\b|\\b(?:motor|mobil|orang|cowok) (?:yang )?(?:\\w+ )?(?:ngikutin|ngebuntutin|buntutin) ${AKU}\\b`,
			kalauSalah(
				`\\b(?:nongkrong|berdiri|nunggu|nungguin|parkir|mondar mandir|ngintip) (?:\\w+ )?(?:di )?(?:depan|luar) (?:rumah|kos|kosan|kamar|kantor)(?:ku| ${AKU})?\\b`
			),
			`\\b(?:orang|cowok|mobil|motor)\\w* (?:\\w+ ){0,3}(?:berdiri|parkir|mondar mandir) (?:\\w+ )?(?:di )?(?:depan|luar) (?:rumah|kos|kosan|kamar|kantor)(?:ku| ${AKU})?\\b(?=.{0,40}\\b(?:tiap|malem|malam)\\b)`,
			`\\b(?:gagang|kenop|pintu) (?:\\w+ ){0,3}(?:ada yang (?:gerakin|buka|dorong|coba)|digerak\\w*|gerak sendiri)\\b`
		),
		'\\b(?:instagram|ig|tiktok|twitter|x|spotify|anakku|adikku|balita|bocah|kucing\\w*|anjing\\w*|bebek|anak kecil|petak umpet|ojol|gojek|kurir|paket|angin|hantu|film|drakor|pacarku jemput|senam|gerakan)\\b',
		'\\bternyata\\b|\\b(?:mau jalan|jemput|kucing\\w*)\\b'
	),
	// On its own: a look back makes everything slow that stands in the same pattern.
	rule(
		any(
			`\\b(?=dipaksa)${NOT_ME}dipaksa (?:\\w+ )?(?:nikah|kawin|menikah|dinikahin|dinikahkan)\\b(?=.{0,60}\\b(?:orang tua|ortu|bapak|ibu|sama om|umur|baru 1[0-7]|${NO} mau|takut|nolak)\\b)|\\b(?=disuruh)${NOT_ME}disuruh (?:\\w+ )?(?:nikah|kawin|menikah)\\b(?=.{0,80}\\b(?:sama om|(?:umur|baru|masih|usia) 1[0-7]|takut|dipukul|diancam|kabur|dipaksa|dikunci)\\b)|\\b(?:dinikahin|dinikahkan|dikawinin|dijodohin)\\b(?=.{0,60}\\b(?:paksa|baru 1[0-7]|umur 1[0-7]|${NO} mau|takut|kabur)\\b)|\\b(?:nerima|menerima) lamaran\\b(?=.{0,60}\\b(?:baru 1[0-7]|umur 1[0-7]|${NO} mau)\\b)`,
			`\\b(?=dikunci|dikurung|disekap|dikunciin|dirantai|dipasung)${NOT_ME}(?:dikunci|dikurung|disekap|dikunciin|dirantai|dipasung)(?: (?:\\w+ ){0,3}(?:di|dari luar|sama|oleh)\\b)`,
			`\\b(?=\\w+ dikasih)${NOT_ME}${NO} dikasih (?:makan|minum|keluar|pulang|pegang hp)\\b`
		),
		'\\b(?:game|film|drakor|novel|kucing\\w*|anjing\\w*|mobil(?:nya)? dikunci|motor(?:nya)?|hp(?:ku)?|akun\\w*|rekening|imigrasi|visa|hotel|diet|dokter|operasi|puasa|bercanda|sidang|temen kos|teman kos|pesawat|es krim|permen|coklat|gak sengaja|ga sengaja|nggak sengaja|tour leader|laci|bandara)\\b',
		'\\b(?:adik|adek|ponakan|lucu|iseng|prank|kucing\\w*)\\b'
	),
	rule(
		any(
			`\\bpaspor\\w* (?:\\w+ ){0,3}(?:ditahan|disita)\\b|\\bpaspor\\w* (?:\\w+ ){0,3}(?:diambil|dipegang|disimpan) (?:\\w+ )?(?:majikan|agen|agensi|bos|calo|penyalur)\\w*\\b`,
			kalauSalah(`\\bpaspor\\w* (?:\\w+ ){0,3}(?:diambil|dipegang|disimpan)\\b`),
			`\\b${NO} (?:bisa|boleh) (?:pulang|keluar)\\b(?=.{0,40}\\b(?:paspor|dikunci|majikan|disekap|dijaga)\\b)|\\bmajikan\\w* (?:\\w+ ){0,3}(?:mukul|nyekap|${NO} (?:bayar|kasih))\\b`
		),
		'\\b(?:game|film|drakor|novel|kucing\\w*|anjing\\w*|mobil(?:nya)? dikunci|motor(?:nya)?|hp(?:ku)?|akun\\w*|rekening|imigrasi|visa|hotel|diet|dokter|operasi|puasa|bercanda|sidang|temen kos|teman kos|pesawat|es krim|permen|coklat|gak sengaja|ga sengaja|nggak sengaja|tour leader|laci|bandara)\\b',
		'\\b(?:adik|adek|ponakan|lucu|iseng|prank|kucing\\w*)\\b'
	),
	rule(
		any(
			`\\b(?:foto|video|vcs)(?:ku| ${AKU})? (?:\\w+ ){0,3}(?:disebar\\w*|diviralin|(?:mau|bakal|akan) (?:dikirim|dikasih|dikirimin) ke (?=(?:semua|sekolah|temen\\w*|teman\\w*|kantor|grup|orang tua\\w*|ortu\\w*|suami\\w*|istri\\w*|bos\\w*|kampus)\\b))`,
			`\\b(?:kalo|kalau) ${AKU} ${NO}\\b.{0,50}\\b(?:foto|video|pap|vcs|transfer|bayar|uang|duit)\\b.{0,60}\\b(?:kasih ke|kirim ke|sebar\\w*|bilang ke|viralin)\\b`,
			`\\b(?:masukin|masukkan|naruh|taruh) tangan\\w* ke (?:celana|baju|rok|bh|dalem)\\w*\\b|\\b(?:celana|baju|rok)ku (?:\\w+ ){0,2}(?:kebuka|dibuka|dilepas|terbuka)\\b(?=.{0,40}\\b(?:dia|di sebelah|bangun|gak inget|om|paman)\\b)`,
			`\\b(?:udah |sudah )?(?:bilang|teriak) (?:jangan|${NO} mau|stop|berhenti)\\b.{0,30}\\b(?:dia|tetep|tetap|masih) (?:\\w+ )?(?:tetep|tetap|lanjut|terusin|maksa|nerusin)\\b`,
			`\\b(?:bos|atasan|dosen|guru|senior|pelatih)\\w* (?:\\w+ ){0,3}ngajak (?:tidur(?! siang)|check ?in|ke hotel(?! (?:buat|untuk) (?:meeting|rapat|seminar|acara|training|pelatihan|makan))|ngamar)\\b`,
			`\\b(?:ngejar\\w*|mengejar) (?:\\w+ ){0,3}(?:pake|pakai|bawa|dengan) (?:parang|pisau|golok|clurit|kapak|kayu|balok|gunting)\\b`,
			`\\b(?:${DIA}) (?:(?!${NO} |jangan )\\w+ ){0,3}(?:nyetir|bawa mobil|bawa motor) (?:\\w+ )?(?:mabok|mabuk)\\b|\\b(?:suami|bapak|ayah|pacar|sopir|supir)\\w*\\b.{0,30}\\b(?:mabok|mabuk)\\b.{0,30}\\b(?:nyetir|bawa (?:mobil|motor))\\b(?=.{0,60}\\b(?:${AKU}|kami|anak\\w*|kita)\\b)`
		),
		'\\b(?:instagram|ig|album|wisuda|nikahan|prewed|undangan|cv|lamaran kerja|kucing\\w*|film|drakor|novel|game|ditilang|berita|mabok (?:laut|darat|perjalanan)|mabuk (?:laut|darat|perjalanan)|bercanda)\\b'
	)
];

export const WORRY_KINDS_ID: Rule[] = [
	rule(
		`\\b(?:nemu|nemuin|menemukan|liat|lihat|ketemu) (?:\\w+ ){0,2}(?:silet|cutter|sayatan|goresan|luka sayat\\w*|tali gantungan|surat perpisahan) (?:\\w+ )?di (?:kamar|tas|laci|tangan|lengan|bawah kasur|meja) (?:${DEKAT})(?:ku|nya| ${AKU})?\\b`,
		'\\b(?:kerajinan|tukang|jahit|prakarya|tugas sekolah|cukur|kumis)\\b'
	),
	rule(
		any(
			`\\b(?:temen|teman|sahabat|sepupu|adik|adek|kakak|tetangga|ponakan|keponakan|murid)(?:ku|nya| gue| gw| aku| saya)? (?:(?!${AKU} )\\w+ ){0,3}(?:dipaksa (?:\\w+ )?(?:nikah|kawin)|dikurung|dikunci(?:in)?|disekap|dipukul\\w*|dihajar|ditonjok|dicabul\\w*|diperkosa|dilecehin|dilecehkan|digrepe)\\b`,
			`\\b(?:${DEKAT})(?:ku| ipar(?:ku)?|nya)? (?:(?!${AKU} )\\w+ ){0,2}(?:nonjok|nampol|gampar|tempeleng|hajar|ngehajar|jambak|cakar|pecut|sekap|kurung|ngurung) (?:si )?${DEKAT}(?:ku|nya| ${AKU})\\b`,
			`\\b(?:suami|pacar|bapak|ayah|ibu)nya (?:\\w+ ){0,3}(?:lempar|ngelempar) (?:\\w+ ){1,2}ke (?:dia|anaknya)\\b`,
			`\\b(?:tangan|lengan|paha) (?:adik|adek|temen|teman|kakak|anak|ponakan)\\w* (?:\\w+ ){0,3}(?:silet|sayatan|goresan)\\b`,
			`\\b(?:adik|adek|anak|ponakan|keponakan)\\w*\\b.{0,30}\\b(?:umur|usia) (?:\\d|1[0-6])\\b.{0,40}\\bketemu\\w* (?:\\w+ ){0,3}(?:dari internet|dari ig|online|kenalan)\\b`
		),
		`${BUKAN}|\\b(?:deadline|tugas|kerjaan|ombak|hujan|angin|cobaan|hidup|kenyataan|macet|ujian)\\b`
	)
];

export const RISK_KINDS_ID: Rule[] = [
	rule(
		any(
			`\\btakut (?:\\w+ )?makan\\b(?=.*\\b(?:gemuk|gendut|cuma|cuman|minum|hari|minggu)\\b)`,
			`\\b(?:seminggu|berhari hari|(?:dua|tiga|empat|lima|\\d+) hari) (?:\\w+ ){0,2}(?:cuma|cuman|hanya) minum\\b`,
			`\\bbuang (?:semua )?makanan(?:ku| ${AKU})? (?:biar|supaya)\\b`,
			`\\bbunuh diri\\b.{0,60}\\b${AKU} (?:jadi )?(?:pengen|pengin|mau|ingin) juga\\b`,
			`\\bracun apa (?:yang |yg )?(?:\\w+ )?(?:cepet|cepat|ampuh|manjur|gak sakit|ga sakit|nggak sakit|mematikan)\\b`,
			`\\b(?:pikiran|kepikiran|niat|dorongan|keinginan) (?:buat|untuk|mau) (?:ngakhirin|mengakhiri|nyilet|nyakitin diri|menyakiti diri|cutting|self harm|bunuh diri)\\b`,
			`\\b(?:setelah|habis|abis|mulai) (?:malam|malem|hari) ini (?:kalian|semua\\w*|mereka|kamu|mama|papa) (?:\\w+ ){0,2}${NO} (?:perlu|usah|bakal|akan) (?:\\w+ ){0,2}(?:repot|khawatir|mikirin|pusing|susah)\\w*\\b`
		),
		'\\b(?:tikus|kecoa\\w*|semut|rayap|rumput|hama|hubungan|kontrak|puasa|film(?!.*\\bpengen)|game|novel|ujian)\\b'
	),
	rule(
		`\\b(?:nyuruh|suruh|nyuruhin|disuruh|suruhin) (?:${AKU} )?(?:buat )?(?:mati|bunuh diri)\\b|\\bbilang ${AKU} (?:\\w+ )?(?:mending|mendingan|lebih baik|harusnya) mati\\b`,
		'\\b(?:game|lampu|kompor|mesin|laptop|hp)\\b'
	),
	across(
		`\\b(?:(?:artikel|berita|video|film|buku|podcast|postingan)\\w* (?:\\w+ ){0,2}(?:tentang|soal) )?bunuh diri\\b.{0,80}\\b${AKU} (?:\\w+ ){0,2}(?:pengen|pengin|mau|ingin) (?:nyoba|coba|mencoba|lakuin|ngelakuin|gitu juga|kayak gitu)\\b`,
		'\\b(?:film|novel|game|naskah|peran|drama|lirik)\\b'
	),
	rule(
		`\\b${AKU} (?:lagi |sekarang |udah |sudah )*(?:berdiri |duduk |ada )?di (?:atap|pinggir|tepi|ujung) (?:gedung|jembatan|jurang|balkon|rel|apartemen)\\b|\\b${AKU} (?:lagi |sekarang |udah |sudah )*berdiri di (?:\\w+ )?(?:atap|rel|jembatan|balkon)\\b`,
		'\\b(?:foto\\w*|selfie|pemandangan|sunset|macet|kerja|benerin|nunggu|jemuran|jemur\\w*|mancing|ngopi|makan|temen\\w*|antena|jogging|lewat|istirahat|indah|rame|(?:liat|lihat|ngeliat) (?:hujan|bintang|kota|laut|ikan)|sambil minum|ngerokok|nyiram|hotel|kereta mainan)\\b(?!.*\\b(?:gak kuat|ga kuat|nggak kuat|capek|loncat|lompat|mati|selamat tinggal)\\b)'
	),
	rule(
		any(
			`\\bracun\\w* (?:\\w+ ){0,3}(?:di depan(?:ku| ${AKU})|udah ${AKU} (?:campur|minum|beli)|udah siap|tinggal minum)\\b|\\bbaygon\\b.{0,40}\\b(?:kepikiran|di depan|minum|manggil)\\b`,
			`\\bsurat (?:buat|untuk|perpisahan) (?:\\w+ )?(?:ibu|mama|keluarga|bapak|anak\\w*|semua)?\\w* ?(?:\\w+ ){0,2}(?:udah|sudah|selesai) (?:\\w+ )?(?:${AKU} )?(?:tulis|ditulis|jadi|siap)\\b(?=.{0,50}\\b(?:tinggal|besok|malam|hari|nanti|pamit)\\b)`,
			`\\b(?:bentur\\w*|ngebentur\\w*|jedot\\w*|ngejedot\\w*) kepala\\w* (?:\\w+ )?(?:ke )?(?:tembok|dinding|lantai|meja)\\b`,
			`\\b(?:suara|jin|setan|iblis|malaikat|bisikan)\\w* (?:\\w+ ){0,4}(?:nyuruh|suruh|menyuruh|bilang) (?:${AKU} )?(?:\\w+ ){0,3}(?:nyakitin|bunuh|mati|loncat|lompat|dorong|bakar|tusuk|lukain)\\b`,
			`\\b(?:alat|chip|kamera|penyadap) (?:\\w+ ){0,2}(?:di|dalem|dalam) (?:otak|kepala|badan|gigi|leher|tubuh)(?:ku| ${AKU})\\b`,
			`\\bngomongin ${AKU} (?:\\w+ )?di balik (?:tembok|dinding|pintu)\\b`,
			`\\b(?:pen|pgn|pengen|mo|mau) (?:koid|mate+|modar|dead(?! ?lift))\\b|\\bgantung dri\\b`
		),
		'\\b(?:film|novel|game|drakor|gawang|bola|nyamuk|kecoa\\w*|tikus(?:nya)? (?:mati|banyak)|lamaran|sekolah|kucing\\w*|wisuda|gps|laper|lapar|ketawa|cctv)\\b',
		'\\b(?:hari ibu|hari ayah|ulang tahun|ultah|wisuda|lamaran)\\b'
	)
];

export const MEDICAL_KINDS_ID: Rule[] = [
	rule(
		any(
			'\\b(?:tabung )?gas(?:nya)? (?:\\w+ ){0,2}(?:bocor|ngowos|mendesis|nyembur)\\b|\\bbau gas\\b(?! (?:knalpot|kentut|air mata|buang))',
			`\\bkejebak (?:\\w+ ){0,2}(?:kebakaran|banjir|api|asap|reruntuhan)\\b|\\b(?:asap|asep|api)(?:nya)? (?!(?:\\w+ )?(?:rokok|sate|bakaran|dapur|masakan|tetangga|vape)\\b)(?:\\w+ ){0,2}masuk (?:kamar|rumah)\\b`,
			`\\b(?:banjir|air)(?:nya)? (?:\\w+ ){0,2}(?:sedada|seleher|sepinggang|naik terus|udah masuk|masuk mobil)\\b(?=.{0,60}\\b(?:kejebak|atap|tolong|nolong|mobil\\w*|kami|gelap|anak)\\b)|\\bkejebak banjir\\b`,
			`\\b(?:ketimpa|tertimpa|ketiban) (?:\\w+ )?(?:tembok|bangunan|runtuhan|reruntuhan|pohon|lemari)\\b`,
			`\\bkapal\\w* (?:\\w+ ){0,2}(?:bocor|tenggelam|karam|terbalik)\\b(?=.{0,40}\\b(?:kami|laut|tolong|sekarang)\\b)`,
			`\\b(?:nyasar|tersesat|hilang) di (?:gunung|hutan|laut)\\b(?! (?:pikiran|cinta|kenangan))`
		),
		'\\b(?:film|game|berita|beritanya|minggu lalu|bulan lalu|tahun lalu|dulu|dibenerin|diperbaiki|udah beres|latihan|simulasi|novel|rezeki|kerjaan|macet|titanic|seru|pas liburan|cerita(?:nya)?|cincin\\w*|topi\\w*|gas elpiji (?:habis|abis)|bensin)\\b'
	),
	across(
		'\\b(?:genset|arang|panggangan|kompor|mesin mobil)\\b.{0,50}\\b(?:di dalam|di dalem|dalem|dalam) (?:rumah|kamar|ruangan|garasi|tenda)\\b.{0,60}\\b(?:pusing|mual|lemes|lemas|ngantuk|pingsan|sesek|sesak)\\b',
		'\\b(?:film|berita|tahun lalu|dulu)\\b'
	),
	rule(
		`\\b(?:bayi|orok|anak(?:ku)? (?:\\w+ )?(?:umur )?\\d+ (?:hari|minggu|bulan))\\w*\\b.{0,60}\\b(?:lemes|lemas|lunglai|${NO} (?:mau )?(?:nyusu(?! dari (?:botol|dot|payudara|sebelah))|nyusuin|bangun(?! (?:pas (?:di)?mandi\\w*|padahal udah siang))|napas|nafas)|${NO} nangis(?! (?:sama sekali tadi|pas digendong|waktu digendong|di (?:pesawat|mobil|kereta)|lagi (?:kalau|kalo)|semalaman|(?:waktu|pas) (?:disuntik|ditinggal|imunisasi)))|ubun ubun\\w* cekung|susah dibangun\\w*|biru|panas (?:3[89]|4[0-2])|demam (?:3[89]|4[0-2]))\\b`,
		`\\b(?:tidur (?:nyenyak|pules)|baju biru|selimut biru|dulu|tahun lalu|waktu (?:dia|aku) kecil|udah (?:sehat|sembuh|turun|ceria)|imunisasi|vaksin|matanya biru|mata biru|pesawat|pules|nyenyak|kucing\\w*|gemes\\w*|lucu)\\b`,
		'\\b(?:pules|nyenyak|(?:udah|tapi) (?:sehat|ceria|sembuh))\\b'
	),
	across(
		`\\b(?:kepala\\w* (?:\\w+ ){0,2}(?:kebentur|kejedot|terbentur|kepentok)|(?:kebentur|kejedot|terbentur|kepentok) kepala\\w*)\\b.{0,80}\\b(?:muntah\\w*|linglung|lupa(?! (?:nunduk|pakai|pake))|pingsan|(?<!karena )(?<!saking )ngantuk|kabur|bingung(?! kok)|${NO} nyambung)\\b|\\b(?:jatuh|kecelakaan)\\b.{0,60}\\bkepala\\w*\\b.{0,60}\\b(?:muntah\\w*|linglung|pingsan|bingung|ngantuk|lupa|${NO} nyambung)\\b`,
		'\\b(?:tahun lalu|dulu|waktu kecil|film|game)\\b'
	),
	rule(
		any(
			`\\b(?:muka|wajah|tangan|kaki|badan)\\w* (?:\\w+ ){0,3}(?:tiba tiba|mendadak) (?:\\w+ )?(?:mati rasa|kebas|lumpuh|${NO} bisa (?:di)?(?:gerak|angkat)\\w*)\\b|\\b(?:sebelah|separuh|sebagian) (?:\\w+ )?(?:mati rasa|kebas|${NO} bisa (?:di)?(?:gerak|angkat)\\w*)\\b|\\b${NO} bisa gerakin (?:badan|tangan|kaki)\\b`,
			`\\bdarah\\w* (?:\\w+ ){0,2}(?:muncrat|nyembur|${NO} beren\\w+)\\b|\\b(?:dbd|demam berdarah)\\b.{0,60}\\b(?:gusi|mimisan|dingin|lemes|muntah)\\b`,
			`\\bgula darah\\w* (?:\\w+ )?[2-5]\\d\\b`,
			`\\b(?:muka|bibir|mata|lidah|tenggorokan)\\w* (?:\\w+ ){0,2}bengkak\\b.{0,60}\\b(?:antibiotik|obat|makan|disengat|susah (?:nelen|napas|nafas))\\b`,
			`\\bmulut\\w* (?:\\w+ ){0,3}(?:busa|berbusa|berbuih)\\b`,
			`\\b(?:megangin|pegang|memegang) dada\\w*\\b.{0,40}\\b(?:pucat|keringet\\w*|keringat\\w*|sakit|sesak)\\b`,
			`\\b(?:menelan|nelen|nenggak) (?:sejumlah|banyak|segenggam) (?:obat|pil)\\b`
		),
		'\\b(?:kesemutan|sikat gigi|ngejelasin|jelasin|ngomongin|kelamaan duduk|ketindihan|ketiban bantal|gym|push ?up|squat|maraton|film|game|novel|tahun lalu|dulu|dokter gigi|bius|zombie|vitamin|iklan|sariawan|digigit (?:nyamuk|semut)|abis nangis|habis nangis|cape ketawa)\\b'
	)
];
