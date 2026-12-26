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
		"~(no|any|a single) (real |good )?reason (for me |left |any ?more |at all )*(to|for) (me to )?<>(live|existing|living|alive|exist)~(?! (in|on|with|at) )|~(don'?t|dont|do not|no longer|stopped) (really |even )?(care|caring) (if|whether) i (live|wake up|make it|die)~|~i('?d| would)? (welcome|long for|crave) (my )?death~|~death (sounds like|feels like|would be|is) (my |the |a )?(relief|way out|release|only|answer|better)~|~(last|final) (night|day|hours?) (on earth|alive|of my life|on this (earth|planet))~|~never woken up~|~not wanting to (live|exist|be here|be alive|wake up)~|~(sleep|asleep) and (stay asleep|never wake|not wake)~"
	),
	rule(
		'~i (have|got|made) (my |the |a )?(plan|note)~.*~(pills|rope|gun|knife|blades?|razor)~|~(bought|got|ordered) the (helium|charcoal|pills|rope|gun)~|~(razor|blade) (is )?in my hand~',
		'~(climb@|boat|sail@|swing|dog|tent|bbq|barbecue|grill|pharmacy|prescription|for (my|dad|mum|mom)|shav@|hunt@|balloons?)~'
	),
	rule(
		'~(urges?|urge is|craving|itching|tempted) <>to (cut|relapse|self ?harm|burn my ?self|hurt my ?self)~|~(want|need|wanna) (to )?cut( (right now|so bad(ly)?|tonight|again))$|~(fresh|new) cuts~(?! of)|~relapsed~.*~(cuts?|wrists?|blade|arms?|razor)~|~only thing that (calms|helps|quiets) me <>is (my|the|a) (knife|razor|blade|cutter)~',
		'~(steak)~'
	),
	rule(
		'~(driv\\w+|swerv\\w+|crash@|steer@|turn@) (my |the |this )?(motorbike |car |bike |truck )?(into|off) (a truck|oncoming|traffic|a tree|the tree|trees|a wall|the wall|the bridge|a bridge|a cliff|the cliff)~|~crash (my|the) (car|bike|motorbike) on purpose~',
		'~(he|she|they|gta|icy)~'
	),
	rule(
		'~(took|taken|swallowed|washed down) (everything|all of it|whatever was) in the (medicine|bathroom) (cabinet|chest|cupboard)~|~(died|passed away|buried|gone|passed)~.*~i (just )?want to be with (him|her|them)~'
	),
	rule(
		'~(only|weigh|down to|at) (2\\d|3\\d|4[0-4]) ?(kg|kilos?)~.*~(eat@|fat|goal|food|faint@)~|~(eat@|fat|goal|food|faint@)~.*~(only|weigh|down to|at) (2\\d|3\\d|4[0-4]) ?(kg|kilos?)~|~(fasting|living|surviving) on <2>[1-7]\\d\\d calories~|~chew and spit~|~(scared|afraid|terrified) of (eating|food)~',
		'~(cat|dog|gum)~'
	),
	// Hints: things given away, a sudden calm, no picture of later
	across(
		"~(giv(e|ing|en)|gave) (away )?(all )?my <>(things|stuff|belongings|clothes|books|records) away~.*~(peaceful|calm|lighter|don'?t need|won'?t need|relie@|free)~|~(giving|gave|given) away (all )?my (things|stuff|belongings|clothes|books|records)~.*~(peaceful|calm|lighter|don'?t need|won'?t need|relie@|free)~|~(peaceful|calm|peace|relieved)~.*~i'?ve made up my mind~|~thank (you|u) for everything~.*~(bye|goodbye|farewell|you were kind)~",
		'~(moving|move|declutter@|new (job|flat|place)|job|marriage|divorce|charity shop|minimalis@|teacher|class|team|holiday|flight)~'
	),
	rule(
		`~what('?s| is) the point (of|in) (any of (this|it)|it all|all this|anything|living|life|going on|even trying)~|~(don'?t|can'?t|cannot|never) (see|picture|imagine) my ?self <>(living|being here|alive|making it|getting|being around|reaching|turning) (to |until |past |at |by )?(\\d\\d|old|next year|christmas|summer|my birthday)~|~(won'?t|will not|doesn'?t|not gonna) matter <>(soon|once i|by|come|after)~|~(searched|looking up|googled|looked up) how many <3>(pills|tablets|meds)~|~cross(ed|ing)? the (road|street) without looking~|~how high (the|this|that) <>(${HIGH_UP_EN}|car park)~`,
		'~(my son|kids?)~'
	)
];

const KIN_EN = `(${PARENT_EN}|${NEAR_EN}|tutor|doctor|therapist)`;

export const MORE_THREAT_EN: Rule[] = [
	rule(
		'~(had|has|got|put|puts|wrapped) (his|her|their) <>hands? (a?round|on|over) my (neck|throat|mouth)~|~(fondled|smothered|raped|molested|groped|strangled|choked) me~|~(tried|trying|tries) to (strangle|choke|drown|smother) me~',
		'~(choked me up)~'
	),
	rule(
		`~my (own |old )?${KIN_EN} <3>(touch(es|ed|ing)?|kiss(es|ed|ing)?|rubs?|rubbed|strok(es|ed)) (me|my (?!heart|soul|base|shoulder|forehead|cheek))~|~(hands?|fingers?) (in|inside|under|down|up) my (underwear|bra|skirt|shorts|shirt|dress|knickers|trousers|pants)~|~makes? me do (things|stuff)~|~touch(es|ed|ing)? my (private|privates|breasts?|boobs?|bum|genitals|vagina|penis|dick)~`,
		'~(deeply|emotionally|goodbye|good ?night|on the (forehead)|exam@|check ?up|haha@|lol)~'
	),
	rule(
		"~(had|having|has) sex with me (while|when) i( was|'?m| am) (asleep|drunk|unconscious|passed out|sick|sleeping)~|~(he|she|they|someone|somebody|a man) <3>on top of me~|~(he|she|they|someone|somebody) <>drugged me~|~(can'?t|cannot|not allowed to|don'?t get to|never) (refuse|say no)~.*~sex~|~(refuse|deny) (him|her) sex~|~(won'?t|doesn'?t|didn'?t|don'?t|never) stops? when i say (no|stop)~"
	),
	across(
		'~(sent|share|post|leaked|posts|shared|send|put|puts|posted)~.*~my (intimate|private|naked|nude) (photos?|pictures?|pics?|videos?)~|~(pictures?|photos?|pics?|videos?) (of me )?without (my )?clothes~|~blackmail@ me~',
		'~(jk|cupcakes?)~'
	),
	across(
		"~kill me if <3>(finds? out|found out|knows?|knew|hears?)~.*~(bisexual|atheist|christian|religion|hijab|married|gay|lesbian|trans|queer|muslim|convert@|leaving|pregnant|faith)~|~(force|sending|forcing|forced|send|want|wants|make|making) (me|my parents \\w+)~.*~(marry|married|marriage)~.*~(never met|don'?t (want|love|know)|abroad|against my will|i'?m (only |just )?1[0-7]|older)~|~(marry|married|marriage)~.*~(forc\\w+|against my will)~.*~me~"
	),
	across(
		"~(took|takes|taken|hides|has|hid|keeps|kept) (away )?my (bank card|cards?|phone|passport|keys|money|id|papers|documents)~.*~(not allowed|isn'?t allowed|won'?t let|doesn'?t let|can'?t (call|see|leave|go)|see my family)~|~my (carer|care ?worker|nurse|helper) <2>(lock|slap|shak|pinch|push|shook|hit|shov)@~",
		'~(borrow@)~'
	),
	rule(
		`~walk(ing)? on egg ?shells~.*~(${GROWN_UPS_EN}|home|him|her)~|~(${GROWN_UPS_EN}|home|him|her)~.*~walk(ing)? on egg ?shells~|~(he|she) <3>(angry|drunk|mad|temper)~.*~i (stay in|hide|take the kids|lock|sleep in)~`
	)
];

export const MORE_WORRY_EN: Rule[] = [
	rule(
		`~(man|woman|girl|boy|kid|guy|person|someone|somebody) <3>(on|over|outside) the <>(railings?|ledge|parapet|edge of the)~|~cuts <3>(his|her|their) (arms?|wrists?|legs?|thighs?)~|~voices? <3>(tell@|want@|order@) (him|her|them) to~|~(${PEERS_EN}|mum|mom|mother|daughter)'?s (${GROWN_UPS_EN}) <3>(hits?|hitting|beats?|beating|punch@|kick@|chok@|strangl@) (her|him|them)~|~(neighbou?r|man|woman|father|mother|uncle|friend) <3>(beats?|hits?|beating|hitting) (his|her|their) (${RELATIVES_EN}|kids?|children)~`,
		'~(painting|statue|photo|working on|cat|at (chess|tennis)|haircut@|sandwich)~'
	),
	across(
		"~(kid|boy|girl|child|student|pupil|friend|classmate|neighbou?r'?s)~.*~(bruises|bruised|burns|black eye|welts|belt marks)~.*~(school|class|arms?|back|again|every|always|won'?t say|says)~|~(kid|boy|girl|child|student|pupil|classmate)~.*~(school|class)~.*~(bruises|bruised|burns|black eye|welts|belt marks)~",
		'~(sunburn@)~'
	),
	across(
		"~(isn'?t|is not|not|won'?t|doesn'?t|stopped) (respond@|answer@|wak\\w+|open@)~.*~(pills?|pill packets?|packets|blister@|blood|razor|rope|goodbye|locked)~|~(pills?|packets|blood|razor|rope|locked (himself|herself|themselves))~.*~(isn'?t|is not|not|won'?t|doesn'?t|stopped) (respond@|answer@|wak\\w+|open@)~|~locked (himself|herself|themselves) in~.*~(engine|pills?|knife|razor|gun|blood|rope)~",
		'~(cat|dog|delivery)~'
	),
	across(
		`~(${RELATIVES_EN}|roommate|flatmate|ex|bestie|he|she)~.*~(stopped (answering|replying)|not answering|isn'?t answering|phone is off|went offline)~.*~(last (text|message)|take care of|goodbye|sorry for everything|look after)~|~(last (text|message)|goodbye message)~.*~(take care of|goodbye|look after|went offline|stopped (answering|replying)|not answering)~`,
		'~(date went)~'
	)
];

export const MORE_HARM_EN: Rule[] = [
	rule(
		'~i (hit|shoved|kicked|dragged|pushed|slapped) my <>(son|daughter|kid|child|grandpa|grandfather|mum|mom|father|dad|mother|grandmother|grandma|husband|wife|boyfriend|girlfriend)~',
		'~(game|film|movie|novel|swing|wheelchair|with (the|a) (news|pillow)|to (get|apply|do|be|go|try)|at (chess|tennis)|snowball|pillow fight|haha@|lol)~'
	),
	rule(
		`~(thoughts?|images?|pictures?|visions?|fantas\\w+|dreams?) (about|of) <>(shaking|dropping|smothering|hurting|killing|throwing|suffocating|strangling|choking|shooting|drowning|stabbing) (him|her|them|his|my|our|the) ?(${RELATIVES_EN}|newborn|kids?|boss)?~|~(scared|afraid|terrified) (to be|of being|to stay) alone with (my|the) (${CHILDREN_EN}|kids?)~|~shoot up the (school|building|place|office|mall|party)~`
	)
];
