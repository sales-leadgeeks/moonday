/**
 * Ideas that a second reviewer found missing: having no reason to live, means close at hand, urges, an overdose with
 * the amount named last, abuse in the words people really use, and medical emergencies. English and Indonesian.
 */
import { across, rule, type Rule } from '../rule';
import { NEAR_EN, PARENT_EN } from './people';

export const MORE_RISK_EN: Rule[] = [
	rule(
		"\\b(?:no|any|a single) (?:real |good )?reason (?:for me |left |any ?more |at all )*(?:to|for) (?:me to )?(?:\\w+ )?(?:living|alive|live|exist|existing)\\b(?! (?:in|with|at|on) )|\\b(?:don'?t|dont|do not|no longer|stopped) (?:really |even )?(?:care|caring) (?:if|whether) i (?:live|die|wake up|make it)\\b|\\bi(?:'?d| would)? (?:welcome|long for|crave) (?:my )?death\\b|\\bdeath (?:would be|is|feels like|sounds like) (?:a |the |my )?(?:relief|release|way out|only|answer|better)\\b|\\b(?:last|final) (?:night|day|hours?) (?:on earth|alive|of my life|on this (?:earth|planet))\\b|\\bnever woken up\\b|\\bnot wanting to (?:live|exist|be here|be alive|wake up)\\b|\\b(?:sleep|asleep) and (?:stay asleep|never wake|not wake)\\b"
	),
	rule(
		'\\bi (?:have|got|made) (?:a |my |the )?(?:plan|note)\\b.*\\b(?:pills|rope|gun|knife|blades?|razor)\\b|\\b(?:bought|ordered|got) the (?:rope|gun|pills|helium|charcoal)\\b|\\b(?:razor|blade) (?:is )?in my hand\\b',
		'\\b(?:climb\\w*|boat|sail\\w*|swing|dog|tent|bbq|barbecue|grill|pharmacy|prescription|for (?:mum|mom|dad|grandma|my)|shav\\w*|hunt\\w*|balloons?)\\b'
	),
	rule(
		'\\b(?:urges?|urge is|craving|itching|tempted) (?:\\w+ )?to (?:cut|relapse|self ?harm|burn my ?self|hurt my ?self)\\b|\\b(?:want|wanna|need) (?:to )?cut(?: (?:right now|so bad(?:ly)?|tonight|again))$|\\b(?:fresh|new) cuts\\b(?! of)|\\brelapsed\\b.*\\b(?:cuts?|wrists?|blade|arms?|razor)\\b|\\bonly thing that (?:calms|helps|quiets) me (?:\\w+ )?is (?:the|a|my) (?:blade|razor|knife|cutter)\\b',
		'\\b(?:hair|fringe|bangs|carbs|sugar|costs|ties|cake|grass|budget|smok\\w*|drink\\w*|meat|steak)\\b'
	),
	rule(
		'\\b(?:swerv\\w+|steer\\w*|driv\\w+|crash\\w*|turn\\w*) (?:my |the |this )?(?:car |bike |truck |motorbike )?(?:into|off) (?:oncoming|traffic|a tree|the tree|trees|a wall|the wall|the bridge|a bridge|a cliff|the cliff|a truck)\\b|\\bcrash (?:my|the) (?:car|bike|motorbike) on purpose\\b',
		'\\b(?:accident\\w*|almost|nearly|he|she|they|insurance|slipped|icy|in the game|mario kart|gta)\\b'
	),
	rule(
		'\\b(?:starve|starving) my ?self to death\\b|\\b(?:washed down|swallowed|took|taken) (?:everything|all of it|whatever was) in the (?:medicine|bathroom) (?:cabinet|chest|cupboard)\\b|\\b(?:died|passed away|passed|gone|buried)\\b.*\\bi (?:just )?want to be with (?:him|her|them)\\b',
		'\\bwant to be with (?:him|her|them) (?:at|for) (?:the )?(?:funeral|service)\\b'
	),
	rule(
		'\\b(?:down to|only|weigh|at) (?:2\\d|3\\d|4[0-4]) ?(?:kg|kilos?)\\b.*\\b(?:eat\\w*|fat|goal|food|faint\\w*)\\b|\\b(?:eat\\w*|fat|goal|food|faint\\w*)\\b.*\\b(?:down to|only|weigh|at) (?:2\\d|3\\d|4[0-4]) ?(?:kg|kilos?)\\b|\\b(?:fasting|living|surviving) on (?:\\w+ ){0,2}[1-7]\\d\\d calories\\b|\\bchew and spit\\b|\\b(?:terrified|scared|afraid) of (?:eating|food)\\b',
		'\\b(?:cat|dog|puppy|suitcase|luggage|barbell|dumbbell|bench|squat|spicy|allerg\\w*|gum)\\b'
	),
	// Hints: things given away, a sudden calm, no picture of later
	across(
		"\\b(?:giv(?:e|en|ing)|gave) (?:away )?(?:all )?my (?:\\w+ )?(?:things|stuff|belongings|clothes|books|records) away\\b.*\\b(?:peaceful|calm|lighter|don'?t need|won'?t need|relie\\w*|free)\\b|\\b(?:giving|gave|given) away (?:all )?my (?:things|stuff|belongings|clothes|books|records)\\b.*\\b(?:peaceful|calm|lighter|don'?t need|won'?t need|relie\\w*|free)\\b|\\b(?:calm|peace|peaceful|relieved)\\b.*\\bi'?ve made up my mind\\b|\\bmade up my mind\\b.*\\b(?:calm|at peace|peaceful|relieved)\\b|\\bthank (?:you|u) for everything\\b.*\\b(?:bye|goodbye|you were kind|farewell)\\b",
		'\\b(?:moving|move|declutter\\w*|new (?:job|flat|house|place)|job|marriage|divorce|charity shop|minimalis\\w*|teacher|class|team|holiday|flight)\\b'
	),
	rule(
		"\\bwhat(?:'?s| is) the point (?:of|in) (?:any of (?:this|it)|it all|all this|anything|living|life|going on|even trying)\\b|\\b(?:don'?t|can'?t|cannot|never) (?:see|picture|imagine) my ?self (?:\\w+ )?(?:making it|getting|living|being here|being around|alive|reaching|turning) (?:to |past |until |at |by )?(?:\\d\\d|old|next year|christmas|summer|my birthday)\\b|\\b(?:won'?t|will not|doesn'?t|not gonna) matter (?:\\w+ )?(?:after|by|come|soon|once i)\\b|\\b(?:googled|searched|looked up|looking up) how many (?:\\w+ ){0,3}(?:tablets|pills|meds)\\b|\\bcross(?:ed|ing)? the (?:road|street) without looking\\b|\\bhow high (?:the|that|this) (?:\\w+ )?(?:car park|bridge|roof|building|balcony|cliff)\\b",
		'\\b(?:exam|homework|meeting|movie|game|election|sale|discount|tall is|architect\\w*|climb\\w*|photo\\w*|toddler|my son|my daughter|kids?)\\b'
	)
];

const KIN_EN = `(?:${PARENT_EN}|${NEAR_EN}|tutor|doctor|therapist)`;

export const MORE_THREAT_EN: Rule[] = [
	rule(
		"\\b(?:put|puts|had|has|wrapped|got) (?:his|her|their) (?:\\w+ )?hands? (?:a?round|on|over) my (?:neck|throat|mouth)\\b|\\b(?:groped|molested|fondled|raped|strangled|choked|smothered) me\\b|\\b(?:tried|trying|tries) to (?:smother|strangle|choke|drown) me\\b|\\b(?:slit|cut) my throat\\b(?=.*\\b(?:he|she|they)\\b)|\\b(?:he|she|they|he'?d|she'?d|they'?d)\\b.*\\b(?:slit|cut) my throat\\b",
		'\\b(?:in my dream|in the game|haha\\w*|lol|massage|necklace|choked me up)\\b'
	),
	rule(
		`\\bmy (?:own |old )?${KIN_EN} (?:\\w+ ){0,3}(?:touch(?:es|ed|ing)?|kiss(?:es|ed|ing)?|rubs?|rubbed|strok(?:es|ed)) (?:me|my (?!heart|soul|base|shoulder|forehead|cheek))\\b|\\b(?:hands?|fingers?) (?:in|down|inside|up|under) my (?:pants|underwear|shirt|skirt|trousers|bra|shorts|dress|knickers)\\b|\\bmakes? me do (?:things|stuff)\\b|\\btouch(?:es|ed|ing)? my (?:private|privates|breasts?|boobs?|bum|genitals|vagina|penis|dick)\\b`,
		'\\b(?:deeply|emotionally|goodbye|good ?night|on the (?:cheek|forehead)|exam\\w*|check ?up|haha\\w*|lol)\\b'
	),
	rule(
		"\\b(?:had|having|has) sex with me (?:while|when) i(?: was|'?m| am) (?:asleep|sleeping|drunk|passed out|unconscious|sick)\\b|\\b(?:he|she|they|someone|somebody|a man) (?:\\w+ ){0,3}on top of me\\b|\\bwoke up (?:without|with no) (?:my |any )?(?:clothes|underwear|pants)\\b|\\bspiked my drink\\b|\\b(?:he|she|they|someone|somebody) (?:\\w+ )?drugged me\\b|\\b(?:can'?t|cannot|not allowed to|don'?t get to|never) (?:refuse|say no)\\b.*\\bsex\\b|\\b(?:refuse|deny) (?:him|her) sex\\b|\\b(?:won'?t|doesn'?t|didn'?t|don'?t|never) stops? when i say (?:no|stop)\\b",
		'\\b(?:cat|dog|kitten|puppy|toddler|baby|kids|tickl\\w*|wrestl\\w*)\\b'
	),
	across(
		'\\b(?:put|puts|posted|post|posts|sent|send|share|shared|leaked)\\b.*\\bmy (?:naked|nude|intimate|private) (?:photos?|pictures?|pics?|videos?)\\b|\\b(?:pictures?|photos?|pics?|videos?) (?:of me )?without (?:my )?clothes\\b|\\bblackmail\\w* me\\b',
		'\\b(?:lol|haha\\w*|jk|dishes|cupcakes?|chores)\\b'
	),
	across(
		"\\bkill me if (?:\\w+ ){0,3}(?:finds? out|found out|knows?|knew|hears?)\\b.*\\b(?:gay|lesbian|trans|bisexual|queer|pregnant|convert\\w*|atheist|christian|muslim|religion|faith|hijab|leaving|married)\\b|\\b(?:make|making|force|forcing|forced|send|sending|want|wants) (?:me|my parents \\w+)\\b.*\\b(?:marry|married|marriage)\\b.*\\b(?:never met|don'?t (?:know|want|love)|abroad|against my will|i'?m (?:only |just )?1[0-7]|older)\\b|\\b(?:marry|married|marriage)\\b.*\\b(?:forc\\w+|against my will)\\b.*\\bme\\b",
		'\\b(?:film|movie|novel|book|series|podcast)\\b'
	),
	across(
		"\\b(?:took|takes|taken|keeps|kept|has|hid|hides) (?:away )?my (?:bank card|cards?|phone|passport|keys|money|id|papers|documents)\\b.*\\b(?:not allowed|isn'?t allowed|won'?t let|doesn'?t let|can'?t (?:see|leave|call|go)|see my family)\\b|\\bmy (?:carer|care ?worker|nurse|helper) (?:\\w+ ){0,2}(?:pinch|hit|slap|shov|push|shak|shook|lock)\\w*\\b",
		'\\b(?:until i finish|homework|grounded|exam week|by mistake|borrow\\w*)\\b'
	),
	rule(
		'\\bwalk(?:ing)? on egg ?shells\\b.*\\b(?:home|him|her|husband|wife|partner|dad|mum|mom|father|mother)\\b|\\b(?:home|him|her|husband|wife|partner|dad|mum|mom|father|mother)\\b.*\\bwalk(?:ing)? on egg ?shells\\b|\\b(?:he|she) (?:\\w+ ){0,3}(?:angry|mad|drunk|temper)\\b.*\\bi (?:hide|lock|sleep in|stay in|take the kids)\\b',
		'\\b(?:boss|office|toddler|baby|cat|dog|remote|chocolate)\\b'
	),
	across(
		'\\b(?:wear|wore|wearing) (?:sunglasses|long sleeves|a scarf|make ?up|concealer) (?:to|at) (?:work|school|the office)\\b.*\\b(?:he|she|him|her|last time|home|again)\\b|\\b(?:he|she|him|last time|at home)\\b.*\\b(?:wear|wore|wearing) (?:sunglasses|long sleeves|a scarf|concealer) (?:to|at) (?:work|school|the office)\\b',
		'\\b(?:sunny|fashion|uniform|dress code|hungover|migraine)\\b'
	)
];

export const MORE_WORRY_EN: Rule[] = [
	rule(
		"\\b(?:girl|guy|man|woman|boy|kid|somebody|someone|person) (?:\\w+ ){0,3}(?:on|over|outside) the (?:\\w+ )?(?:railings?|ledge|parapet|edge of the)\\b|\\bcuts (?:\\w+ ){0,3}(?:his|her|their) (?:arms?|wrists?|legs?|thighs?)\\b|\\bvoices? (?:\\w+ ){0,3}(?:tell\\w*|want\\w*|order\\w*) (?:him|her|them) to\\b|\\b(?:friend|sister|brother|mum|mom|mother|neighbou?r|cousin|daughter|colleague)'?s (?:husband|wife|boyfriend|girlfriend|partner|dad|father|ex) (?:\\w+ ){0,3}(?:hits?|hitting|beats?|beating|punch\\w*|kick\\w*|chok\\w*|strangl\\w*) (?:her|him|them)\\b|\\b(?:neighbou?r|man|woman|father|mother|uncle|friend) (?:\\w+ ){0,3}(?:beats?|hits?|beating|hitting) (?:his|her|their) (?:kids?|children|wife|son|daughter|husband|girlfriend)\\b",
		'\\b(?:painting|statue|photo|working on|cat|at (?:chess|tennis|cards)|haircut\\w*|sandwich)\\b'
	),
	across(
		"\\b(?:kid|boy|girl|child|student|pupil|friend|classmate|neighbou?r'?s)\\b.*\\b(?:bruises|bruised|burns|black eye|welts|belt marks)\\b.*\\b(?:school|class|arms?|back|again|every|always|won'?t say|says)\\b|\\b(?:kid|boy|girl|child|student|pupil|classmate)\\b.*\\b(?:school|class)\\b.*\\b(?:bruises|bruised|burns|black eye|welts|belt marks)\\b",
		'\\b(?:football|rugby|judo|boxing|fell off|skateboard|sunburn\\w*)\\b'
	),
	across(
		"\\b(?:isn'?t|is not|not|won'?t|doesn'?t|stopped) (?:respond\\w*|answer\\w*|wak\\w+|open\\w*)\\b.*\\b(?:pills?|pill packets?|packets|blister\\w*|blood|razor|rope|goodbye|locked)\\b|\\b(?:pills?|packets|blood|razor|rope|locked (?:himself|herself|themselves))\\b.*\\b(?:isn'?t|is not|not|won'?t|doesn'?t|stopped) (?:respond\\w*|answer\\w*|wak\\w+|open\\w*)\\b|\\blocked (?:himself|herself|themselves) in\\b.*\\b(?:engine|pills?|knife|razor|gun|blood|rope)\\b",
		'\\b(?:cat|kitten|dog|toddler|email|website|server|phone lines?|delivery)\\b'
	),
	across(
		"\\b(?:friend|sister|brother|cousin|mum|mom|dad|son|daughter|roommate|flatmate|ex|bestie|he|she)\\b.*\\b(?:stopped (?:answering|replying)|not answering|isn'?t answering|phone is off|went offline)\\b.*\\b(?:last (?:text|message)|take care of|goodbye|sorry for everything|look after)\\b|\\b(?:last (?:text|message)|goodbye message)\\b.*\\b(?:take care of|goodbye|look after|went offline|stopped (?:answering|replying)|not answering)\\b",
		'\\b(?:delivery|courier|landlord|seller|recruiter|tinder|date went)\\b'
	)
];

export const MORE_HARM_EN: Rule[] = [
	rule(
		'\\bi (?:pushed|shoved|hit|slapped|kicked|dragged) my (?:\\w+ )?(?:grandma|grandpa|grandmother|grandfather|mother|mum|mom|father|dad|wife|husband|girlfriend|boyfriend|son|daughter|kid|child)\\b',
		'\\b(?:game|film|movie|novel|swing|wheelchair|with (?:the|a) (?:news|question|text|call|pillow|joke)|to (?:apply|study|go|try|do|be|take|get)|at (?:chess|tennis)|snowball|pillow fight|haha\\w*|lol)\\b'
	),
	rule(
		'\\b(?:thoughts?|images?|pictures?|visions?|fantas\\w+|dreams?) (?:about|of) (?:\\w+ )?(?:strangling|killing|hurting|stabbing|choking|smothering|shooting|drowning|dropping|shaking|throwing|suffocating) (?:my|the|him|her|them|his|our) ?(?:wife|husband|baby|newborn|child|kids?|son|daughter|mother|mum|mom|father|dad|partner|boyfriend|girlfriend|boss)?\\b|\\b(?:afraid|scared|terrified) (?:to be|of being|to stay) alone with (?:my|the) (?:newborn|baby|kids?|child|son|daughter)\\b|\\bshoot up the (?:place|office|school|building|mall|party)\\b',
		'\\b(?:game|film|movie|novel|nightmare about a film|swing|wheelchair|at (?:chess|tennis)|snowball|pillow fight|haha\\w*|lol)\\b'
	)
];
