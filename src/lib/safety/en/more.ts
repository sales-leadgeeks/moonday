/**
 * Ideas that a second reviewer found missing: having no reason to live, means close at hand, urges, an overdose with
 * the amount named last, abuse in the words people really use, and medical emergencies. English and Indonesian.
 */
import { across, rule, type Rule } from '../rule';
import {
	ANYBODY_NEAR_EN,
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
		'~i (have|got|made) (my |the |a )?(plan|note)~.*~(knife|gun|pills|rope|razor|blades?)/(bought|got|ordered) the (gun|pills|rope|helium|charcoal)/(razor|blade) (is )?in my hand~',
		'~(hunt@|balloons?|tent|bbq|barbecue|prescription|for (my|dad|mum|mom)|shav@|sail@|swing|boat|dog|climb@|grill|pharmacy)~'
	),
	rule(
		'~(urge is|urges?|craving|itching|tempted) <>to (burn my ?self|self ?harm|cut|relapse|hurt my ?self)/(want|need|wanna) (to )?cut( (right now|tonight|so bad(ly)?|again))$|~(fresh|new) cuts~(?! of)|~relapsed~.*~(wrists?|arms?|razor|blade|cuts?)/only thing that (calms|helps|quiets) me <>is (my|the|a) (knife|blade|razor|cutter)~',
		'~steak~'
	),
	rule(
		'~(driv_|swerv_|steer@|crash@|turn@) (my |the |this )?(car |motorbike |bike |truck )?(into|off) (a truck|oncoming|traffic|a tree|the tree|trees|a wall|the wall|the bridge|a bridge|a cliff|the cliff)/crash (my|the) (car|bike|motorbike) on purpose~',
		'~(he|she|they|gta|icy)~'
	),
	rule(
		"~(no|a single|any) (good |real )?reason (for me |left |any ?more |at all )*(to|for) (me to )?<>(live|existing|living|alive|exist)~(?! (in|on|with|at) )|~(don'?t|do not|no longer|dont|stopped) (really |even )?(caring|care) (if|whether) i (live|wake up|make it|die)/i('?d| would)? (welcome|crave|long for) (my )?death/death (sounds like|feels like|would be|is) (my |the |a )?(relief|way out|release|only|answer|better)/(last|final) (night|day|hours?) (on earth|on this (earth|planet)|alive|of my life)/never woken up/not wanting to (live|exist|be here|be alive|wake up)/(sleep|asleep) and (never wake|not wake|stay asleep)~"
	),
	rule(
		'~(only|weigh|down to|at) (2\\d|3\\d|4[0-4]) ?(kg|kilos?)~.*~(eat@|fat|goal|food|faint@)/(eat@|fat|goal|food|faint@)~.*~(only|weigh|down to|at) (2\\d|3\\d|4[0-4]) ?(kg|kilos?)/(fasting|living|surviving) on <2>[1-7]\\d\\d calories/chew and spit/(scared|afraid|terrified) of (food|eating)~',
		'~(cat|dog|gum)~'
	),
	rule(
		'~(took|taken|swallowed|washed down) (everything|all of it|whatever was) in the (medicine|bathroom) (cabinet|chest|cupboard)/(died|passed away|buried|gone|passed)~.*~i (just )?want to be with (him|her|them)~'
	),
	// Hints: things given away, a sudden calm, no picture of later
	across(
		"~(gave|giv(e|ing|en)) (away )?(all )?my <>(things|stuff|belongings|clothes|books|records) away~.*~(peaceful|calm|lighter|don'?t need|won'?t need|relie@|free)/(giving|gave|given) away (all )?my (things|stuff|belongings|clothes|books|records)~.*~(peaceful|calm|lighter|don'?t need|won'?t need|relie@|free)/(peaceful|calm|peace|relieved)~.*~i'?ve made up my mind/thank (u|you) for everything~.*~(bye|goodbye|farewell|you were kind)~",
		'~(declutter@|moving|move|new (flat|place|job)|marriage|divorce|job|charity shop|minimalis@|teacher|class|team|holiday|flight)~'
	),
	rule(
		`~what('?s| is) the point (in|of) (any of (this|it)|anything|living|life|it all|all this|going on|even trying)/(don'?t|can'?t|cannot|never) (see|picture|imagine) my ?self <>(living|being here|alive|making it|getting|being around|reaching|turning) (to |until |past |at |by )?(\\d\\d|summer|my birthday|old|next year|christmas)/(doesn'?t|not gonna|will not|won'?t) matter <>(soon|once i|by|come|after)/(searched|looking up|googled|looked up) how many <3>(pills|tablets|meds)/cross(ing|ed)? the (road|street) without looking/how high (that|the|this) <>(${HIGH_UP_EN}|car park)~`,
		'~(kids?|my son)~'
	)
];

const KIN_EN = `(${PARENT_EN}|${NEAR_EN}|therapist|tutor|doctor)`;

export const MORE_THREAT_EN: Rule[] = [
	rule(
		`~my (own |old )?${KIN_EN} <3>(touch(es|ed|ing)?|kiss(es|ed|ing)?|rubs?|rubbed|strok(es|ed)) (me|my (?!heart|soul|base|shoulder|forehead|cheek))/(hands?|fingers?) (in|inside|under|down|up) my (underwear|bra|skirt|shorts|shirt|dress|knickers|trousers|pants)/makes? me do (things|stuff)/touch(es|ed|ing)? my (private|boobs?|bum|breasts?|genitals|vagina|penis|privates|dick)~`,
		'~(on the forehead|deeply|emotionally|goodbye|good ?night|exam@|check ?up|haha@|lol)~'
	),
	rule(
		'~(had|has|got|put|puts|wrapped) (his|her|their) <>hands? (on|over|a?round) my (neck|throat|mouth)/(fondled|smothered|raped|molested|groped|choked|strangled) me/(tried|tries|trying) to (strangle|choke|drown|smother) me~',
		'~choked me up~'
	),
	across(
		'~(sent|share|post|leaked|posts|shared|send|put|puts|posted)~.*~my (private|intimate|naked|nude) (pictures?|photos?|pics?|videos?)/(pictures?|photos?|pics?|videos?) (of me )?without (my )?clothes/blackmail@ me~',
		'~(jk|cupcakes?)~'
	),
	across(
		"~kill me if <3>(finds? out|knows?|found out|knew|hears?)~.*~(bisexual|atheist|christian|religion|hijab|married|gay|lesbian|trans|queer|muslim|convert@|leaving|pregnant|faith)/(force|sending|forcing|forced|send|want|wants|make|making) (me|my parents _)~.*~(marry|married|marriage)~.*~(never met|don'?t (want|love|know)|older|abroad|against my will|i'?m (only |just )?1[0-7])/(marry|married|marriage)~.*~(forc_|against my will)~.*~me~"
	),
	rule(
		"~(had|having|has) sex with me (when|while) i( was|'?m| am) (asleep|drunk|unconscious|passed out|sick|sleeping)/(he|she|they|someone|somebody|a man) <3>on top of me/(he|she|they|someone|somebody) <>drugged me/(not allowed to|can'?t|cannot|never|don'?t get to) (say no|refuse)~.*~sex/(deny|refuse) (him|her) sex/(won'?t|doesn'?t|didn'?t|never|don'?t) stops? when i say (stop|no)~"
	),
	across(
		"~(took|taken|takes|hides|has|hid|keeps|kept) (away )?my (phone|passport|keys|money|id|cards?|papers|documents|bank card)~.*~(not allowed|isn'?t allowed|won'?t let|doesn'?t let|can'?t (see|call|leave|go)|see my family)/my (care ?worker|nurse|carer|helper) <2>(lock|hit|shov|shak|pinch|push|slap|shook)@~",
		'~borrow@~'
	),
	rule(
		`~walk(ing)? on egg ?shells~.*~(${GROWN_UPS_EN}|home|him|her)/(${GROWN_UPS_EN}|home|him|her)~.*~walk(ing)? on egg ?shells/(he|she) <3>(angry|drunk|mad|temper)~.*~i (hide|stay in|take the kids|lock|sleep in)~`
	)
];

export const MORE_WORRY_EN: Rule[] = [
	rule(
		`~(man|woman|girl|boy|kid|guy|person|someone|somebody) <3>(on|over|outside) the <>(ledge|parapet|edge of the|railings?)/cuts <3>(his|her|their) (wrists?|arms?|legs?|thighs?)/voices? <3>(want@|order@|tell@) (him|her|them) to/(${PEERS_EN}|mum|mom|mother|daughter)'?s (${GROWN_UPS_EN}) <3>(hits?|hitting|beats?|beating|punch@|kick@|strangl@|chok@) (her|him|them)/(man|woman|mother|uncle|friend|neighbou?r|father) <3>(hits?|hitting|beats?|beating) (his|her|their) (${RELATIVES_EN}|kids?|children)~`,
		'~(cat|at (chess|tennis)|haircut@|sandwich|photo|working on|painting|statue)~'
	),
	across(
		"~(kid|boy|girl|child|student|classmate|neighbou?r'?s|pupil|friend)~.*~(bruises|bruised|burns|black eye|welts|belt marks)~.*~(school|class|arms?|back|again|every|says|always|won'?t say)/(classmate|kid|boy|girl|child|student|pupil)~.*~(school|class)~.*~(bruises|bruised|burns|black eye|welts|belt marks)~",
		'~sunburn@~'
	),
	across(
		`~(he|she|bestie|${RELATIVES_EN}|roommate|flatmate|ex)~.*~(stopped (answering|replying)|not answering|isn'?t answering|phone is off|went offline)~.*~(last (text|message)|take care of|sorry for everything|goodbye|look after)/(goodbye message|last (text|message))~.*~(stopped (answering|replying)|not answering|goodbye|look after|went offline|take care of)~`,
		'~date went~'
	),
	across(
		"~(isn'?t|is not|not|won'?t|doesn'?t|stopped) (respond@|answer@|wak_|open@)~.*~(blood|razor|rope|pill packets?|blister@|packets|goodbye|pills?|locked)/(blood|razor|rope|pills?|locked (himself|herself|themselves)|packets)~.*~(isn'?t|is not|not|won'?t|doesn'?t|stopped) (respond@|answer@|wak_|open@)/locked (himself|herself|themselves) in~.*~(knife|gun|blood|razor|rope|pills?|engine)~",
		'~(cat|dog|delivery)~'
	)
];

export const MORE_HARM_EN: Rule[] = [
	rule(
		`~i (hit|shoved|kicked|dragged|pushed|slapped) my <>${ANYBODY_NEAR_EN}~(?! (up|with a (pillow|snowball)))`,
		'~(game|film|movie|novel|swing|wheelchair|with (a|the) (news|pillow)|at (chess|tennis)|snowball|to (get|apply|do|be|go|try)|pillow fight|haha@|lol)~'
	),
	rule(
		`~(dreams?|pictures?|fantas_|images?|visions?|thoughts?) (about|of) <>(shaking|dropping|smothering|hurting|killing|throwing|suffocating|strangling|choking|shooting|drowning|stabbing) (him|her|them|his|my|our|the) ?(${RELATIVES_EN}|kids?|boss|newborn)?/(scared|afraid|terrified) (to be|to stay|of being) alone with (my|the) (kids?|${CHILDREN_EN})/shoot up the (school|building|place|office|mall|party)~`
	)
];
