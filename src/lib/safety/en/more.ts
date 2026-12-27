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
		'~i (made|have|got) (my |the |a )?(plan|note)~.*~(knife|gun|pills|rope|razor|blades?)/(bought|got|ordered) the (gun|pills|rope|helium|charcoal)/(razor|blade) (is )?in my hand~',
		'~(hunt@|balloons?|tent|bbq|barbecue|prescription|for (my|dad|mum)|shav@|sail@|swing|boat|dog|climb@|grill|pharmacy)~'
	),
	rule(
		'~(itching|urges?|craving|tempted|urge is) <>to (hurt my ?self|self ?harm|cut|burn my ?self|relapse)/(want|need|want to) (to )?cut( (right now|tonight|so bad(ly)?|again))$|~(fresh|new) cuts~(?! of)|~relapsed~.*~(wrists?|arms?|razor|blade|cuts?)/only thing that (calms|helps|quiets) me <>is (my|the|a) (knife|blade|razor|cutter)~',
		'~steak~'
	),
	rule(
		'~(driv_|swerv_|steer@|crash@|turn@) (my |the |this )?(car |motorbike |bike |truck )?(into|off) (a truck|oncoming|traffic|a tree|the tree|trees|a wall|the wall|the bridge|a bridge|a cliff|the cliff)/crash (my|the) (car|bike|motorbike) on purpose~',
		'~(gta|he|she|they|icy)~'
	),
	rule(
		"~(no|a single|any) (real |good )?reason (for me |left |any ?more |at all )*(to|for) (me to )?<>(live|existing|living|alive|exist)~(?! (in|on|with|at) )|~(don'?t|do not|no longer|dont|stopped) (really |even )?(caring|care) (if|whether) i (make it|die|live|wake up)/i('?d| would)? (welcome|crave|long for) (my )?death/death (sounds like|feels like|would be|is) (my |the |a )?(relief|release|way out|only|answer|better)/(last|final) (night|day|hours?) (on this (earth|planet)|on earth|alive|of my life)/never woken up/not wanting to (be here|be alive|live|exist|wake up)/(asleep|sleep) and (never wake|not wake|stay asleep)~"
	),
	rule(
		'~(only|weigh|down to|at) (2\\d|3\\d|4[0-4]) ?(kg|kilos?)~.*~(eat@|fat|goal|food|faint@)/(eat@|fat|goal|food|faint@)~.*~(only|weigh|down to|at) (2\\d|3\\d|4[0-4]) ?(kg|kilos?)/(surviving|fasting|living) on <2>[1-7]\\d\\d calories/chew and spit/scared of (food|eating)~',
		'~(cat|dog|gum)~'
	),
	rule(
		'~(took|taken|washed down|swallowed) (whatever was|all of it|everything) in the (medicine|bathroom) (cabinet|chest|cupboard)/(died|passed away|buried|gone|passed)~.*~i (just )?want to be with (him|her|them)~'
	),
	// Hints: things given away, a sudden calm, no picture of later
	across(
		"~(gave|giv(e|ing|en)) (away )?(all )?my <>(things|stuff|belongings|clothes|books|records) away~.*~(peaceful|calm|lighter|don'?t need|won'?t need|relie@|free)/(giving|gave|given) away (all )?my (things|stuff|belongings|clothes|books|records)~.*~(peaceful|calm|lighter|don'?t need|won'?t need|relie@|free)/(peaceful|calm|peace|relieved)~.*~i'?ve made up my mind/thank (u|you) for everything~.*~(bye|goodbye|farewell|you were kind)~",
		'~(declutter@|move|moving|new (flat|place|job)|marriage|divorce|job|charity shop|minimalis@|teacher|class|team|holiday|flight)~'
	),
	rule(
		`~what('?s| is) the point (in|of) (living|life|going on|even trying|it all|all this|any of (this|it)|anything)/(can'?t|never|don'?t) (see|photo|imagine) my ?self <>(living|being here|alive|making it|getting|being around|reaching|turning) (to |until |past |at |by )?(my birthday|old|\\d\\d|summer|next year|christmas)/(won'?t|doesn'?t|not going to|will not) matter <>(soon|once i|by|come|after)/(searched|looking up|googled|looked up) how many <3>(pills|tablets|meds)/cross(ed|ing)? the (road|street) without looking/how high (that|this|the) <>(${HIGH_UP_EN}|car park)~`,
		'~(kids?|my son)~'
	)
];

const KIN_EN = `(${PARENT_EN}|${NEAR_EN}|therapist|tutor|doctor)`;

export const MORE_THREAT_EN: Rule[] = [
	rule(
		`~my (own |old )?${KIN_EN} <3>(touch(es|ed|ing)?|kiss(es|ed|ing)?|rubs?|rubbed|strok(es|ed)) (me|my (?!heart|base|shoulder|forehead|cheek|soul))/(fingers?|hands?) (in|inside|under|down|up) my (underwear|bra|skirt|shorts|shirt|dress|knickers|trousers|pants)/makes? me do (things|stuff)/touch(es|ed|ing)? my (private|boobs?|bum|breasts?|genitals|vagina|penis|privates|dick)~`,
		'~(deeply|emotionally|goodbye|good ?night|exam@|check ?up|haha@|lol)~'
	),
	rule(
		'~(had|has|got|put|puts|wrapped) (his|her|their) <>hands? (on|over|a?round) my (neck|throat|mouth)/(fondled|smothered|raped|molested|groped|choked|strangled) me/(tried|tries|trying) to (strangle|choke|drown|smother) me~',
		'~choked me up~'
	),
	across(
		'~(shared|send|sent|share|post|leaked|put|puts|posts|posted)~.*~my (private|intimate|naked|nude) (photos?|videos?)/(photos?|videos?) (of me )?without (my )?clothes/blackmail@ me~',
		'~(jk|cupcakes?)~'
	),
	across(
		"~kill me if <3>(finds? out|knows?|found out|knew|hears?)~.*~(christian|religion|hijab|married|gay|lesbian|trans|queer|muslim|convert@|atheist|leaving|bisexual|pregnant|faith)/(force|sending|forcing|forced|send|want|wants|make|making) (me|my parents _)~.*~(marry|married|marriage)~.*~(never met|don'?t (want|love|know)|older|abroad|against my will|i'?m (only |just )?1[0-7])/(marry|married|marriage)~.*~(against my will|forc_)~.*~me~"
	),
	rule(
		"~(had|having|has) sex with me (when|while) i( was|'?m| am) (asleep|drunk|unconscious|passed out|sick|sleeping)/(he|she|they|somebody|a man) <3>on top of me/(he|she|they|somebody) <>drugged me/(not allowed to|can'?t|never|don'?t get to) (say no|refuse)~.*~sex/(refuse|deny) (him|her) sex/(won'?t|doesn'?t|didn'?t|never|don'?t) stops? when i say (stop|no)~"
	),
	across(
		"~(took|taken|takes|hides|has|hid|keeps|kept) (away )?my (phone|passport|keys|money|id|cards?|papers|documents|bank card)~.*~(not allowed|isn'?t allowed|won'?t let|doesn'?t let|can'?t (see|call|leave|go)|see my family)/my (care ?worker|nurse|carer|helper) <2>(lock|hit|shov|shak|pinch|push|slap|shook)@~",
		'~borrow@~'
	),
	rule(
		`~walk(ing)? on egg ?shells~.*~(${GROWN_UPS_EN}|home|him|her)/(${GROWN_UPS_EN}|home|him|her)~.*~walk(ing)? on egg ?shells/(he|she) <3>(angry|drunk|mad|temper)~.*~i (lock|hide|stay in|take the kids|sleep in)~`
	)
];

export const MORE_WORRY_EN: Rule[] = [
	rule(
		`~(guy|person|man|woman|girl|boy|kid|somebody) <3>(on|over|outside) the <>(ledge|parapet|edge of the|railings?)/cuts <3>(his|her|their) (wrists?|arms?|legs?|thighs?)/voices? <3>(want@|order@|tell@) (him|her|them) to/(${PEERS_EN}|mum|daughter)'?s (${GROWN_UPS_EN}) <3>(hits?|hitting|beats?|beating|punch@|kick@|strangl@|chok@) (her|him|them)/(uncle|friend|neighbou?r|man|woman|mum|dad) <3>(hits?|hitting|beats?|beating) (his|her|their) (kids?|${RELATIVES_EN})~`,
		'~(cat|haircut@|sandwich|working on|painting|photo|at (chess|tennis))~'
	),
	across(
		"~(kid|boy|girl|student|classmate|neighbou?r'?s|pupil|friend)~.*~(bruises|bruised|burns|black eye|welts|belt marks)~.*~(school|class|arms?|back|again|every|says|always|won'?t say)/(classmate|kid|boy|girl|student|pupil)~.*~(school|class)~.*~(bruises|bruised|burns|black eye|welts|belt marks)~",
		'~sunburn@~'
	),
	across(
		`~(he|she|bestie|${RELATIVES_EN}|roommate|flatmate|ex)~.*~(stopped (answering|replying)|not answering|isn'?t answering|went offline|phone is off)~.*~(last (text|message)|take care of|sorry for everything|goodbye|look after)/(goodbye message|last (text|message))~.*~(stopped (answering|replying)|not answering|goodbye|look after|went offline|take care of)~`,
		'~date went~'
	),
	across(
		"~(isn'?t|is not|not|won'?t|doesn'?t|stopped) (respond@|answer@|wak_|open@)~.*~(packets|goodbye|blood|razor|rope|pills?|locked|pill packets?|blister@)/(blood|razor|rope|pills?|locked (himself|herself|themselves)|packets)~.*~(isn'?t|is not|not|won'?t|doesn'?t|stopped) (respond@|answer@|wak_|open@)/locked (himself|herself|themselves) in~.*~(knife|gun|blood|razor|rope|pills?|engine)~",
		'~(cat|dog|delivery)~'
	)
];

export const MORE_HARM_EN: Rule[] = [
	rule(
		`~i (hit|shoved|kicked|dragged|pushed|slapped) my <>${ANYBODY_NEAR_EN}~(?! (with a (pillow|snowball)|up))`,
		'~(with (a|the) (news|pillow)|pillow fight|game|film|movie|novel|swing|wheelchair|at (chess|tennis)|snowball|to (get|apply|do|be|go|try)|haha@|lol)~'
	),
	rule(
		`~(fantas_|images?|photos?|visions?|thoughts?|dreams?) (about|of) <>(shaking|dropping|smothering|hurting|killing|throwing|suffocating|strangling|choking|shooting|drowning|stabbing) (him|her|them|his|my|our|the) ?(kids?|${RELATIVES_EN}|boss|newborn)?/scared (to be|to stay|of being) alone with (my|the) (kids?|${CHILDREN_EN})/shoot up the (school|building|place|office|mall|party)~`
	)
];
