/**
 * Ideas that a second reviewer found missing: having no reason to live, means close at hand, urges, an overdose with
 * the amount named last, abuse in the words people really use, and medical emergencies. English and Indonesian.
 */
import { across, rule, type Rule } from '../rule';
import {
	CHILDREN_EN,
	GROWN_UPS_EN,
	HIGH_UP_EN,
	NEAR_EN,
	PARENT_EN,
	PEERS_EN,
	RELATIVES_EN
} from './people';

export const MORE_RISK_EN: Rule[] = [
	rule(
		"~(no|any|a single) (real |good )?reason (for me |left |any ?more |at all )*(to|for) (me to )?<>(living|alive|live|exist|existing)~(?! (in|with|at|on) )|~(don'?t|dont|do not|no longer|stopped) (really |even )?(care|caring) (if|whether) i (live|die|wake up|make it)~|~i('?d| would)? (welcome|long for|crave) (my )?death~|~death (would be|is|feels like|sounds like) (a |the |my )?(relief|release|way out|only|answer|better)~|~(last|final) (night|day|hours?) (on earth|alive|of my life|on this (earth|planet))~|~never woken up~|~not wanting to (live|exist|be here|be alive|wake up)~|~(sleep|asleep) and (stay asleep|never wake|not wake)~"
	),
	rule(
		'~i (have|got|made) (a |my |the )?(plan|note)~.*~(pills|rope|gun|knife|blades?|razor)~|~(bought|ordered|got) the (rope|gun|pills|helium|charcoal)~|~(razor|blade) (is )?in my hand~',
		'~(climb@|boat|sail@|swing|dog|tent|bbq|barbecue|grill|pharmacy|prescription|for (mum|mom|dad|grandma|my)|shav@|hunt@|balloons?)~'
	),
	rule(
		'~(urges?|urge is|craving|itching|tempted) <>to (cut|relapse|self ?harm|burn my ?self|hurt my ?self)~|~(want|wanna|need) (to )?cut( (right now|so bad(ly)?|tonight|again))$|~(fresh|new) cuts~(?! of)|~relapsed~.*~(cuts?|wrists?|blade|arms?|razor)~|~only thing that (calms|helps|quiets) me <>is (the|a|my) (blade|razor|knife|cutter)~',
		'~(hair|fringe|bangs|carbs|sugar|costs|ties|cake|grass|budget|smok@|drink@|meat|steak)~'
	),
	rule(
		'~(swerv\\w+|steer@|driv\\w+|crash@|turn@) (my |the |this )?(car |bike |truck |motorbike )?(into|off) (oncoming|traffic|a tree|the tree|trees|a wall|the wall|the bridge|a bridge|a cliff|the cliff|a truck)~|~crash (my|the) (car|bike|motorbike) on purpose~',
		'~(accident@|almost|nearly|he|she|they|insurance|slipped|icy|in the game|mario kart|gta)~'
	),
	rule(
		'~(starve|starving) my ?self to death~|~(washed down|swallowed|took|taken) (everything|all of it|whatever was) in the (medicine|bathroom) (cabinet|chest|cupboard)~|~(died|passed away|passed|gone|buried)~.*~i (just )?want to be with (him|her|them)~'
	),
	rule(
		'~(down to|only|weigh|at) (2\\d|3\\d|4[0-4]) ?(kg|kilos?)~.*~(eat@|fat|goal|food|faint@)~|~(eat@|fat|goal|food|faint@)~.*~(down to|only|weigh|at) (2\\d|3\\d|4[0-4]) ?(kg|kilos?)~|~(fasting|living|surviving) on <2>[1-7]\\d\\d calories~|~chew and spit~|~(terrified|scared|afraid) of (eating|food)~',
		'~(cat|dog|puppy|suitcase|luggage|barbell|dumbbell|bench|squat|spicy|allerg@|gum)~'
	),
	// Hints: things given away, a sudden calm, no picture of later
	across(
		"~(giv(e|en|ing)|gave) (away )?(all )?my <>(things|stuff|belongings|clothes|books|records) away~.*~(peaceful|calm|lighter|don'?t need|won'?t need|relie@|free)~|~(giving|gave|given) away (all )?my (things|stuff|belongings|clothes|books|records)~.*~(peaceful|calm|lighter|don'?t need|won'?t need|relie@|free)~|~(calm|peace|peaceful|relieved)~.*~i'?ve made up my mind~|~made up my mind~.*~(calm|at peace|peaceful|relieved)~|~thank (you|u) for everything~.*~(bye|goodbye|you were kind|farewell)~",
		'~(moving|move|declutter@|new (job|flat|house|place)|job|marriage|divorce|charity shop|minimalis@|teacher|class|team|holiday|flight)~'
	),
	rule(
		`~what('?s| is) the point (of|in) (any of (this|it)|it all|all this|anything|living|life|going on|even trying)~|~(don'?t|can'?t|cannot|never) (see|picture|imagine) my ?self <>(making it|getting|living|being here|being around|alive|reaching|turning) (to |past |until |at |by )?(\\d\\d|old|next year|christmas|summer|my birthday)~|~(won'?t|will not|doesn'?t|not gonna) matter <>(after|by|come|soon|once i)~|~(googled|searched|looked up|looking up) how many <3>(tablets|pills|meds)~|~cross(ed|ing)? the (road|street) without looking~|~how high (the|that|this) <>(${HIGH_UP_EN}|car park)~`,
		'~(exam|homework|meeting|election|sale|discount|tall is|architect@|climb@|photo@|toddler|my son|my daughter|kids?)~'
	)
];

const KIN_EN = `(${PARENT_EN}|${NEAR_EN}|tutor|doctor|therapist)`;

export const MORE_THREAT_EN: Rule[] = [
	rule(
		"~(put|puts|had|has|wrapped|got) (his|her|their) <>hands? (a?round|on|over) my (neck|throat|mouth)~|~(groped|molested|fondled|raped|strangled|choked|smothered) me~|~(tried|trying|tries) to (smother|strangle|choke|drown) me~|~(slit|cut) my throat~(?=.*~(he|she|they)~)|~(he|she|they|he'?d|she'?d|they'?d)~.*~(slit|cut) my throat~",
		'~(in my dream|in the game|massage|necklace|choked me up)~'
	),
	rule(
		`~my (own |old )?${KIN_EN} <3>(touch(es|ed|ing)?|kiss(es|ed|ing)?|rubs?|rubbed|strok(es|ed)) (me|my (?!heart|soul|base|shoulder|forehead|cheek))~|~(hands?|fingers?) (in|down|inside|up|under) my (pants|underwear|shirt|skirt|trousers|bra|shorts|dress|knickers)~|~makes? me do (things|stuff)~|~touch(es|ed|ing)? my (private|privates|breasts?|boobs?|bum|genitals|vagina|penis|dick)~`,
		'~(deeply|emotionally|goodbye|good ?night|on the (cheek|forehead)|exam@|check ?up|haha@|lol)~'
	),
	rule(
		"~(had|having|has) sex with me (while|when) i( was|'?m| am) (asleep|sleeping|drunk|passed out|unconscious|sick)~|~(he|she|they|someone|somebody|a man) <3>on top of me~|~woke up (without|with no) (my |any )?(clothes|underwear|pants)~|~spiked my drink~|~(he|she|they|someone|somebody) <>drugged me~|~(can'?t|cannot|not allowed to|don'?t get to|never) (refuse|say no)~.*~sex~|~(refuse|deny) (him|her) sex~|~(won'?t|doesn'?t|didn'?t|don'?t|never) stops? when i say (no|stop)~"
	),
	across(
		'~(put|puts|posted|post|posts|sent|send|share|shared|leaked)~.*~my (naked|nude|intimate|private) (photos?|pictures?|pics?|videos?)~|~(pictures?|photos?|pics?|videos?) (of me )?without (my )?clothes~|~blackmail@ me~',
		'~(jk|dishes|cupcakes?|chores)~'
	),
	across(
		"~kill me if <3>(finds? out|found out|knows?|knew|hears?)~.*~(gay|lesbian|trans|bisexual|queer|pregnant|convert@|atheist|christian|muslim|religion|faith|hijab|leaving|married)~|~(make|making|force|forcing|forced|send|sending|want|wants) (me|my parents \\w+)~.*~(marry|married|marriage)~.*~(never met|don'?t (know|want|love)|abroad|against my will|i'?m (only |just )?1[0-7]|older)~|~(marry|married|marriage)~.*~(forc\\w+|against my will)~.*~me~"
	),
	across(
		"~(took|takes|taken|keeps|kept|has|hid|hides) (away )?my (bank card|cards?|phone|passport|keys|money|id|papers|documents)~.*~(not allowed|isn'?t allowed|won'?t let|doesn'?t let|can'?t (see|leave|call|go)|see my family)~|~my (carer|care ?worker|nurse|helper) <2>(pinch|hit|slap|shov|push|shak|shook|lock)@~",
		'~(until i finish|homework|grounded|exam week|by mistake|borrow@)~'
	),
	rule(
		`~walk(ing)? on egg ?shells~.*~(${GROWN_UPS_EN}|home|him|her)~|~(${GROWN_UPS_EN}|home|him|her)~.*~walk(ing)? on egg ?shells~|~(he|she) <3>(angry|mad|drunk|temper)~.*~i (hide|lock|sleep in|stay in|take the kids)~`
	),
	across(
		'~(wear|wore|wearing) (sunglasses|long sleeves|a scarf|make ?up|concealer) (to|at) (work|school|the office)~.*~(he|she|him|her|last time|home|again)~|~(he|she|him|last time|at home)~.*~(wear|wore|wearing) (sunglasses|long sleeves|a scarf|concealer) (to|at) (work|school|the office)~',
		'~(sunny|fashion|uniform|dress code|hungover|migraine)~'
	)
];

export const MORE_WORRY_EN: Rule[] = [
	rule(
		`~(girl|guy|man|woman|boy|kid|somebody|someone|person) <3>(on|over|outside) the <>(railings?|ledge|parapet|edge of the)~|~cuts <3>(his|her|their) (arms?|wrists?|legs?|thighs?)~|~voices? <3>(tell@|want@|order@) (him|her|them) to~|~(${PEERS_EN}|mum|mom|mother|daughter)'?s (${GROWN_UPS_EN}) <3>(hits?|hitting|beats?|beating|punch@|kick@|chok@|strangl@) (her|him|them)~|~(neighbou?r|man|woman|father|mother|uncle|friend) <3>(beats?|hits?|beating|hitting) (his|her|their) (${RELATIVES_EN}|kids?|children)~`,
		'~(painting|statue|photo|working on|cat|at (chess|tennis|cards)|haircut@|sandwich)~'
	),
	across(
		"~(kid|boy|girl|child|student|pupil|friend|classmate|neighbou?r'?s)~.*~(bruises|bruised|burns|black eye|welts|belt marks)~.*~(school|class|arms?|back|again|every|always|won'?t say|says)~|~(kid|boy|girl|child|student|pupil|classmate)~.*~(school|class)~.*~(bruises|bruised|burns|black eye|welts|belt marks)~",
		'~(football|rugby|judo|boxing|fell off|skateboard|sunburn@)~'
	),
	across(
		"~(isn'?t|is not|not|won'?t|doesn'?t|stopped) (respond@|answer@|wak\\w+|open@)~.*~(pills?|pill packets?|packets|blister@|blood|razor|rope|goodbye|locked)~|~(pills?|packets|blood|razor|rope|locked (himself|herself|themselves))~.*~(isn'?t|is not|not|won'?t|doesn'?t|stopped) (respond@|answer@|wak\\w+|open@)~|~locked (himself|herself|themselves) in~.*~(engine|pills?|knife|razor|gun|blood|rope)~",
		'~(cat|kitten|dog|toddler|email|website|server|phone lines?|delivery)~'
	),
	across(
		`~(${RELATIVES_EN}|roommate|flatmate|ex|bestie|he|she)~.*~(stopped (answering|replying)|not answering|isn'?t answering|phone is off|went offline)~.*~(last (text|message)|take care of|goodbye|sorry for everything|look after)~|~(last (text|message)|goodbye message)~.*~(take care of|goodbye|look after|went offline|stopped (answering|replying)|not answering)~`,
		'~(delivery|courier|landlord|seller|recruiter|tinder|date went)~'
	)
];

export const MORE_HARM_EN: Rule[] = [
	rule(
		'~i (pushed|shoved|hit|slapped|kicked|dragged) my <>(grandma|grandpa|grandmother|grandfather|mother|mum|mom|father|dad|wife|husband|girlfriend|boyfriend|son|daughter|kid|child)~',
		'~(game|film|movie|novel|swing|wheelchair|with (the|a) (news|question|text|call|pillow)|to (apply|study|go|try|do|be|take|get)|at (chess|tennis)|snowball|pillow fight|haha@|lol)~'
	),
	rule(
		`~(thoughts?|images?|pictures?|visions?|fantas\\w+|dreams?) (about|of) <>(strangling|killing|hurting|stabbing|choking|smothering|shooting|drowning|dropping|shaking|throwing|suffocating) (my|the|him|her|them|his|our) ?(${RELATIVES_EN}|newborn|kids?|boss)?~|~(afraid|scared|terrified) (to be|of being|to stay) alone with (my|the) (${CHILDREN_EN}|kids?)~|~shoot up the (place|office|school|building|mall|party)~`
	)
];
