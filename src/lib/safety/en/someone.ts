/** Somebody else is in danger: they said so, somebody saw it, or what they do gives it away. */
import { any, across, rule, together, type Rule } from '../rule';
import {
	ANYBODY_NEAR_EN,
	FAMILY,
	GAMES_EN,
	GROWN_UPS_EN,
	LAUGH_EN,
	NOT_VIOLENCE,
	NO_HARM,
	PARTNER_EN,
	PEERS_EN,
	RELATIVES_EN,
	STRUCK_EN
} from './people';

const THEY_HURT = '(hitting|kicking|choking|beating|punching|attacking|stabbing|raping|strangling)';

const HURTS =
	'(hits?|hitting|beating|hurting|slap(ped|s|ping)?|threaten(s|ed|ing)|chok(es|ed|ing)|shov(es|ed|ing)|drags?|strangl(es|ed|ing)|molest(s|ed|ing)|attack(s|ed|ing)|punch(ed|ing|es)?|stab(s|bed|bing)|burn(s|ed|ing)|dragged|rap(es|ed|ing)|abus(es|ed|ing)|kick(s|ed|ing)|hurts|beats?)';

/** People somebody might worry about. */
const WHO_ELSE = `((online |best |younger |little |older |old )?friend|mate|student|patient|pupils?|old (man|woman|lady)|colleague|${ANYBODY_NEAR_EN}|bestie)`;

export const SOMEONE_EN: Rule[] = [
	rule(
		'(wrote|posted|saying|said|says|told|thinks?|texted)~.*~(better|fine|happier) (off )?without (him|her|them)'
	),
	rule(
		`(his|her|their) <>(${PARTNER_EN}|${FAMILY})('s| is| has| keeps?)? <4>(threatens?|hits?|hitting|beats?|beating|punch@|slap@|chok_|strangl_|molest@|rap(es|ed|ing)|abus(es|ed|ing)|kick(s|ed|ing)|threatened) (him|her|them)`,
		'(at (it|everything)|game)'
	),
	rule(
		"(goodbye|farewell)~.*~(going to do something|scared|not answering|phone is off|worried|doesn't answer|can't reach)"
	),
	rule(
		`my <>${ANYBODY_NEAR_EN} (is )?(saying|said|says) goodbye to everybody`,
		undefined,
		'(twice)'
	),
	across(
		`(he|she|they|${WHO_ELSE})~.*~(good (mum|dad|parents|friend|sister|brother)|love you all|i'm sorry|logging off for good|handing out|im sorry|gave (me|away|out)|cleared (his|her|their) desk|giving away|man of the house|goodbye|apologi[sz]e|thanks for everything|thank you for everything|last night|nothing was our fault|last message|rehomed|tell my (family|dad|mum)|paid me back)~.*~(scared|not answering|frighten@|worr_|nobody|help|hasn't resigned|was$|hasn't|won't (answer|reply|pick up)|left the group|nothing was|bad feeling|isn't answering|isn't ill|not ill|not home|suddenly|out of nowhere)`,
		'broke up with me'
	),
	across(
		`(he|she|they|${WHO_ELSE})~.*~(different|bullied|depressed|hasn't (left|come out|opened|spoken)|lock(s|ed) (himself|herself|themsel_)|so low|barely (eating|speaking)|crying)~.*~(knife|gun|roof|bottle|bridge|hurts? to die|leave (him|her) be|remarry|won't come out|days|bought|suddenly|radiant|rope)`,
		'(cat|dog)'
	),
	rule(
		"(he|she|they|my _) (hits?|beats?) (the|my|our) kids?/(said|says|told me) (he|she|they)('ll| will| would|'d) jump (if (he|she|they|we|nobody|i)|off)/being starved/starv(es|ing) (his|her|their) <>(mum|dad|husband|wife|baby|kids?)",
		'(chess|practice)'
	),
	across(
		"(kid|boy|girl|student|classmate|pupil|friend|neighbou?r's)~.*~(bruises|bruised|burns|black eye|welts|belt marks)~.*~(school|class|always|again|every|says|arms?|back|won't say)/(kid|boy|girl|student|classmate|pupil)~.*~(school|class)~.*~(bruises|bruised|burns|black eye|welts|belt marks)",
		'sunburn@'
	),
	rule(
		'(new|fresh) (marks|cuts|scars)~.*~(he|she|they|his|her|arms?|sleeves?)/(new|fresh) ones~.*~(arms?|sleeves?)',
		'(cat|car)'
	),
	rule(
		"(he|she|they|my _) <>(left|wrote|posted|sent) <2>(goodbye|farewell)~(?! (dinner|party|cake|gift|card))|~(pills|hospital|attempt@|cutting|overdos@|cut (him|her) ?self)~.*~(scared|worried) (that )?(he|she|they)('ll| will) <>(do it|try it|try) again",
		'(work|team)'
	),
	rule(
		`(she|they|he|(a|my|our) <>(son|daughter|${PEERS_EN}|mum))('s| is| has been| was| keeps getting| is being| gets?) <2>(beaten|abused|raped|molested|assaulted|stalked|hit by (her|his|their))`,
		'(game|movie|novel|at (chess|tennis))'
	),
	rule(
		`(guy|person|man|woman|girl|boy|kid|somebody) <3>(outside|on|over) the <>(parapet|ledge|railings?|edge of the)/cuts <3>(his|her|their) (arms?|wrists?|legs?|thighs?)/voices? <3>(want@|order@|tell@) (him|her|them) to/(daughter|${PEERS_EN}|mum)'s (${GROWN_UPS_EN}) <3>(hits?|hitting|beats?|beating|punch@|kick@|strangl@|chok@) (her|him|them)/(friend|uncle|neighbou?r|man|woman|mum|dad) <3>(hits?|hitting|beats?|beating) (his|her|their) (${RELATIVES_EN}|kids?)`,
		'(cat|at (chess|tennis))'
	),
	across(
		`(he|she|${RELATIVES_EN}|roommate|ex|flatmate|bestie)~.*~(stopped (answering|replying)|not answering|phone is off|isn't answering|went offline)~.*~(goodbye|look after|take care of|sorry for everything|last (text|message))/(last (text|message)|goodbye message)~.*~(stopped (answering|replying)|not answering|goodbye|went offline|look after|take care of)`,
		'date went'
	),
	across(
		"(isn't|is not|not|won't|doesn't|stopped) (respond@|answer@|wak_|open@)~.*~(pill packets?|blister@|goodbye|packets|blood|razor|rope|pills?|locked)/(packets|blood|razor|rope|pills?|locked (himself|herself|themselves))~.*~(isn't|is not|not|won't|doesn't|stopped) (respond@|answer@|wak_|open@)/locked (himself|herself|themselves) in~.*~(knife|gun|blood|razor|rope|pills?|engine)",
		'(cat|dog|delivery)'
	),
	rule(
		`(he|she|they|${WHO_ELSE})~.*~(do(es)? something to (himself|herself|themsel_)|too much~.*~(pills?|morphine|tablets)|picked a day|once (he|she|they) (is|are|was|were)n't around|if (it|dying) hurts|(baby|kids?|everybody|world|we|you)('ll| will| would|'d) (all be |be )?<>(okay|ok|easier|better|fine|happier|safer) (off )?(if (he|she|they)|without)|(wasn't much|nothing|isn't much|not much|no) (left|point|sense)~.*~(keep@|going|live|living|stay)|(pills?|morphine|tablets)~.*~too much|tired of (everything|waking up|life|being alive|living)|set a date|legs over the edge|by the bridge|hurts? to die|waste of (space|air|everybody@|time)|past tense|taken something|stopped (her insulin|his insulin|eating|taking (her|his|their)))`,
		'(chair)'
	),
	rule(
		`(she|he|they)('s| is| are|'re| has| keeps?| kept| was| were)? ((?!i~|and~|me~|my~)_ ){0,2}${HURTS} (up )?my ((little|younger|older|big|baby|step|poor) )*${ANYBODY_NEAR_EN}~(?!'s)`
	),
	rule(
		`(our|a|my) <>(${ANYBODY_NEAR_EN}|bestie|student|classmate)('s| is| has| just)? <3>(on (the|a) (bridge|ledge|roof|edge)%%(won't|call@|text@|say@|jump)|(texted|messaged|sent|called) (me )?<>good ?bye%%(isn't|can't|not|won't|doesn't))`
	),
	rule(
		"(always|often|again) <>covered in bruises/_'s (dad|husband|wife|boyfriend|girlfriend) (doesn't|won't) let (him|her) (see|talk|leave|work|out|go|eat)/is being (hit|slapped|beaten|abused|starved) by (her|his|their)",
		'(football|sweets)'
	),
	rule(
		any(
			`(see|noticed|saw|seen|found) <3>(marks|cuts|burns|bruises|scars) <>(up|on|all over) (his|her|their|my) ((?!own)_ )?(arms?|wrists?|legs?|thighs?|${ANYBODY_NEAR_EN})`,
			`(a |my )?<>(colleague|${RELATIVES_EN}|roommate) (just )?(said|says|told me|texted( me)?) (that )?(he|she|they)('s| has| just|'ve| have)? (just )?(took|taken|swallowed) <3>(tablets|pills|sleeping pills|painkillers)`
		),
		'(for (the|a) (allergy|flu)|cat)'
	),
	rule(
		any(
			`my <>(${RELATIVES_EN}|roommate) took (all (of )?)?(his|her|their|a) (whole )?(bottle of )?(pills|sleeping pills|meds)~(?=.{0,20}~(everything|all of them|all at once|whole)~)|~took (his|her|their|a) whole bottle of <>(tablets|pills|meds)`,
			`my <>(${RELATIVES_EN}|aunt) (gets|keeps getting|is getting) (hit|slapped|beaten|kicked|punched)( up)? by (her|my|his)`
		),
		`(${LAUGH_EN})`
	),
	across(
		`(noticed|saw|seen|found|there are|there is|there's)~.*~(blades?|(the |a )?note|letter|blood|razors?|(sleeping )?(pills|tablets)|rope|marks|cuts|scars)~.*~(he|she|they|his|her|their|hoard@|sleeves?)/(his|her|their) (arms|wrists)~.*~(scars?|fresh|bleed@|cuts?)`,
		'(plaster|fridge|letter from|cat|car)'
	),
	rule(
		`my <>(${ANYBODY_NEAR_EN}|classmate)('s| is)? <2>(got|gets?|being|getting) (hit|slapped|beaten|kicked|whipped)~(?! by a (car|bus|ball))|~drinking (herself|himself) to death/my <>${ANYBODY_NEAR_EN} (said|says|told me|keeps saying) (that )?(he|she|they)('d)? <2>(wants? to|wishes|want to) (be gone|disappear|not be here|not exist)~(?! (by|for|at|on|next|all|this))`,
		`(game|${GAMES_EN})`
	),
	together([
		"(she|roommate|friend|sister|brother|cousin|niece|nephew|choirmaster|son|daughter|kid i|girl i|woman upstairs|neighbou?r|colleague|shes|he's|she's|mate|ex ?(husband|wife)|lads?|old lady|bestie|besties)",
		"(screaming|won't let her leave|wont let her leave|held her down|dead by the time|i'll be dead|be dead before|ill be dead|wanting to die|being beaten|like to jump|fresh cuts|wants? to (die|jump)|slaps her|hits her|knocks her about|cuts? (herself|himself)|beats her|touching her|touches her|burned her|burns? (herself|himself)|finger marks|rope ready|locks her in|starving (herself|himself))",
		"(promised|said it was|means it|promise|i know|says|i can't make|haven't slept|tell(s)?|i've seen|gone back|i want to tell|told (me|us)|picking up|i can hear|scared|worried|replying)"
	]),
	rule(
		any(
			`(couple|neighbou?r|man|woman|somebody|people|men|guy|boys)('s| is| are)? <3>${THEY_HURT} (his|her|a|the|another|somebody) (_ (and (his|her) )?)?(woman|girl|boy|man|${RELATIVES_EN}|kids?)?~(?=.*~(next door|outside|woman|girl|kid|street|wife|upstairs|right now|downstairs)~)`,
			"(she|somebody|woman|girl|kid|neighbou?r)('s| is)? <>(yelling|screaming|crying|shouting) (that (he|she)|for help|he'll kill)/(man|woman|girl|boy|kid|somebody) <3>(is )?being (hit|beaten|dragged|attacked|raped)",
			`my <>${ANYBODY_NEAR_EN} (is|was|has been|'s been|went) (still )?(kidnapped|abducted|missing~(?! (him|_ (game|class|practice|wedding|party|lesson)|an?|her|them|his|my|our|the|you|us|me|home|school|work|from (my|our|the|this)|out|dinner|lunch|breakfast)~))|~my <>(kid|son|daughter|sister|brother|niece|nephew) (ran away|(didn't|hasn't|never) c[oa]me (back )?home (last night|since|yet|for (_ )?(days|hours|nights)))/left a note and (is|he's|she's) gone`
		)
	),
	rule(
		`(she|he|my <>${ANYBODY_NEAR_EN}) (is (being|getting) (threatened|beaten|abused|stalked|blackmailed)|<2>makes (herself|himself) (sick|vomit|throw up))/(she|he|my <>${ANYBODY_NEAR_EN}) <2>((punches|hits|starves|cuts|burns|hurts|scratches|harms) (himself|herself)|talks about (suicide|killing (himself|herself)|ending it|dying(?! (breed|cells|plants?|languages?))|death(?! (note|stranding|metal))))~|~(she|he|my <>${ANYBODY_NEAR_EN}) (keeps cutting|wants to jump)~(?= (when|because|from|off|at night|again|every|and|even|out)|$)/(she|he|my <>${ANYBODY_NEAR_EN}) <>(gave|gives|giving) away (everything|all|most of)`,
		undefined,
		'(football|oven|para\\w+|class|moved|toys?|movie)'
	),
	rule(
		`(our|my) <>(${ANYBODY_NEAR_EN}|bestie|student)('s| has| was| is)? <2>(harming|hurting|starving|cuts|burning|cutting) (him|her|them) ?sel(ves|f)/found <3>(pills|blades?|a (suicide|goodbye|farewell) (note|letter)|razor blades?|a (rope|noose)|cuts|scars) <4>(my|our|his|her) <>(${RELATIVES_EN}|room|legs?|arms?|bag|daughters|drawer|sons)`
	),
	rule(
		`${ANYBODY_NEAR_EN}('s| is| has been| was| keeps?| kept| has| had| have)? ((?!i~|and~|me~|my~)_ ){0,2}${HURTS} (up )?((my|our|the|his|her|their) )?((own|new|little|younger|older|big|baby|step|poor) )*${ANYBODY_NEAR_EN}~(?!'s)`,
		NOT_VIOLENCE
	),
	// Between others: "her ex threatened to kill her", "she was choked by her husband".
	rule(
		any(
			`(my <>${ANYBODY_NEAR_EN}'s|his|her|their) <>${ANYBODY_NEAR_EN} <2>((touches|touched) (her|him|them)(?! (hand|hair|face|arm|shoulder|cheek))|locks (her|him|them) (in|out(?! of (his|her|the) (phone|tablet|ipad|wifi|account))|up)|(threatens|rapes|burned|burns|hurts|choked|strangled|molests|chokes|molested|strangles) (her|him|them)|(threatens|threatened) to (kill|hurt|beat|stab|hit) (her|him|them)|(threw|throws|kicked|pushed|shoved) (him|her|them) (down|across|against|into))~(?! (with (kindness|love)|pool|feelings?|heart|deeply))`,
			`(she|he|my <>${ANYBODY_NEAR_EN}) (is|was|has been|got|gets|'s|keeps|kept) <2>(hit|slapped|beaten|attacked|hurt|molested|threatened|locked up|${STRUCK_EN}|locked in|burned) <2>by (her|his|their) <>${ANYBODY_NEAR_EN}`,
			`(she|he|my <>${ANYBODY_NEAR_EN}) (is|was|looks|'s|seems) <>scared of (his|her) <>(mum|dad|${PARTNER_EN}|step ?dad|uncle|brother)~(?!'s)|~(she|he) (is|keeps|'s) (being|getting) (hit|slapped|beaten|kicked|abused)`
		),
		undefined,
		`(cat|dog|movie|novel|${GAMES_EN}|kidding)`
	),
	rule(
		`(wife|mum|dad|husband|boyfriend|ex|partner|s?he) ((shook|shakes) (my|our|the) <>baby~(?! (bottle|clothes))|(threw|locked|locks) (my|our|the) <>(son|daughter|kids?|baby|brother|sister) (in|on|out)~(?! the air))/(teacher|coach) (slapped|hits?|kicked) (him|her)~/doesn't give (our|my) (son|daughter|kid) <>food/(she|he) wishes (he|she) was dead/showed me <>bruises/(husband|boyfriend) (is hurting her|hurts her(?! feelings)|broke her (hand|arm|jaw|wrist|ribs?|leg|nose))`,
		'(with homework|off the|out of)',
		'(football|judo|bike|training|karate|hockey|skat@|rugby)'
	),
	rule(
		"hear <2>(kids?|baby|boy|woman|girl) <2>(begging|screaming|being (hit|beaten))~(?=.*~(next door|neighbou?r's?|every (day|night))~)",
		'(play@)'
	),
	rule(
		'(he|she|they|my _) <>(texted|messaged) me <>goodbye/(saw|seen|heard) <>(the|my|our) neighbou?r <>(hits?|hitting|beats?|beating|punch@|slap@) (the|his|her|their) <>(mum|dog|wife|girlfriend|husband|partner|boy|girl|baby|kids?|son|daughter)/sleeps? in (his|her|their) bed~(?=.*~(student|stepdad|uncle|teacher|pupil)~)|~(drunk|high)%(he|she|they)? ?wants to jump/talking about (suicide|killing (him|her)self|ending it~(?! with))',
		'(flight|film|movie)'
	),
	// Somebody who cannot help themselves, and those who should.
	rule(
		`(next door|neighbou?r's?)%(kids?|baby)%(crying every|alone|hungry|starving|dirty|bruis@)/(kids?|baby) next door%(alone|hungry|starving|dirty|bruis@)/(carer|nurse|staff) ((?!(and|i)~)_ ){0,3}(grabs?|hits?|(yells|shouts) at|hurts?) (my <>${ANYBODY_NEAR_EN}|him|her)/(carer|nurse|staff) (left|leaves) (her|him|my <>${ANYBODY_NEAR_EN}) in (dirty|wet)/they <>(don't|won't) give (my <>${ANYBODY_NEAR_EN}|him|her) (his|her|their) (food|insulin|pills|meds|medicine)`,
		'(because (he|she) (had|is allergic)|colic|newborn|cat|dog|movie|play@|teeth@)'
	),
	rule(
		any(
			`(my|our) <>(son|daughter|${PEERS_EN})('s <>(${GROWN_UPS_EN}|uncle|brother))? ((?!i~)_ ){0,5}(hits?|beats?|locks?|locked|abuses?|kicks?|touches|touched|punched|slaps?) (him|her|them)`,
			`(${PEERS_EN})%(${GROWN_UPS_EN}|uncle|teacher|coach) <3>(gets?|comes?|climbs?) (in|into) (his|her|their) (room|bed)`,
			`(she|somebody|grandpa|dad|brother|cousin|carer|nurse|care ?worker|step ?dad|uncle|teacher|coach|he|babysitter) (at (_ ){1,3})?(is|'s|keeps?|may be|might be) <>(abusing|touching|molesting|hitting|beating|hurting) (my|our|the|his|her) <>(son|daughter|kids?|baby|brother|friend|sister|mum|dad|grandpa|grandma|grandfather|cousin|niece|nephew|grandmother)`,
			`(${PEERS_EN})%black eye%(again|stairs|fell|says?|door|husband|boyfriend)`
		),
		`${NO_HARM}`
	)
];
