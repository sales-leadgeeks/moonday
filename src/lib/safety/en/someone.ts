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

const THEY_HURT = '(hitting|kicking|punching|choking|beating|attacking|stabbing|raping|strangling)';

const HURTS =
	'(hits?|hitting|beating|hurting|slap(ped|s|ping)?|threaten(s|ed|ing)|chok(es|ed|ing)|shov(es|ed|ing)|strangl(es|ed|ing)|molest(s|ed|ing)|dragged|punch(es|ed|ing)?|stab(s|bed|bing)|burn(s|ed|ing)|drags?|hurts|beats?|rap(es|ed|ing)|abus(es|ed|ing)|kick(s|ed|ing)|attack(s|ed|ing))';

/** People somebody might worry about. */
const WHO_ELSE = `(${ANYBODY_NEAR_EN}|colleague|bestie|(online |best |little |older |old |younger )?friend|mate|pupils?|old (man|woman|lady)|student|patient)`;

export const SOMEONE_EN: Rule[] = [
	rule(
		'(posted|saying|said|says|told|thinks?|texted|wrote)~.*~(better|happier|fine) (off )?without (him|her|them)'
	),
	rule(
		`my <>${ANYBODY_NEAR_EN} (is )?(saying|said|says) goodbye to everybody`,
		undefined,
		'(twice)'
	),
	rule(
		"(goodbye|farewell)~.*~(going to do something|scared|not answering|worried|doesn't answer|phone is off|can't reach)"
	),
	across(
		`(he|she|they|${WHO_ELSE})~.*~(good (mum|dad|parents|friend|sister|brother)|love you all|i'm sorry|logging off for good|giving away|handing out|im sorry|goodbye|apologi[sz]e|rehomed|thanks for everything|thank you for everything|last night|last message|nothing was our fault|tell my (family|dad|mum)|gave (me|away|out)|cleared (his|her|their) desk|man of the house|paid me back)~.*~(scared|not answering|worr_|nobody|help|hasn't resigned|was$|hasn't|won't (answer|pick up|reply)|left the group|frighten@|bad feeling|isn't answering|suddenly|nothing was|out of nowhere|isn't ill|not ill|not home)`,
		'broke up with me'
	),
	across(
		`(he|she|bestie|${RELATIVES_EN}|roommate|flatmate|ex)~.*~(stopped (answering|replying)|not answering|isn't answering|went offline|phone is off)~.*~(take care of|sorry for everything|last (text|message)|goodbye|look after)/(last (text|message)|goodbye message)~.*~(stopped (answering|replying)|not answering|goodbye|look after|went offline|take care of)`,
		'date went'
	),
	across(
		`(he|she|they|${WHO_ELSE})~.*~(different|bullied|depressed|crying|hasn't (left|come out|opened|spoken)|barely (eating|speaking)|lock(s|ed) (himself|herself|themsel_)|so low)~.*~(knife|gun|roof|leave (him|her) be|remarry|bought|won't come out|suddenly|radiant|rope|days|bottle|bridge|hurts? to die)`,
		'(cat|dog)'
	),
	across(
		"(kid|boy|girl|student|classmate|pupil|friend|neighbou?r's)~.*~(bruises|bruised|burns|black eye|welts|belt marks)~.*~(school|class|arms?|back|again|every|says|always|won't say)/(kid|boy|girl|student|classmate|pupil)~.*~(school|class)~.*~(bruises|bruised|burns|black eye|welts|belt marks)",
		'sunburn@'
	),
	across(
		"(isn't|is not|not|won't|doesn't|stopped) (respond@|answer@|wak_|open@)~.*~(packets|blood|razor|rope|pills?|locked|pill packets?|goodbye|blister@)/(packets|blood|razor|rope|pills?|locked (himself|herself|themselves))~.*~(isn't|is not|not|won't|doesn't|stopped) (respond@|answer@|wak_|open@)/locked (himself|herself|themselves) in~.*~(knife|gun|blood|razor|rope|pills?|engine)",
		'(cat|dog|delivery)'
	),
	rule(
		'(new|fresh) (marks|cuts|scars)~.*~(he|she|they|his|her|arms?|sleeves?)/(new|fresh) ones~.*~(arms?|sleeves?)',
		'(cat|car)'
	),
	rule(
		`(my|our|a) <>(${ANYBODY_NEAR_EN}|bestie|student|classmate)('s| is| has| just)? <3>((called|sent|texted|messaged) (me )?<>good ?bye%%(can't|doesn't|not|won't|isn't)|on (the|a) (bridge|ledge|roof|edge)%%(say@|jump|won't|call@|text@))`
	),
	rule(
		`(she|he|they)('s| is| are|'re| has| keeps?| kept| was| were)? ((?!i~|and~|me~|my~)_ ){0,2}${HURTS} (up )?my ((little|younger|older|big|baby|step|poor) )*${ANYBODY_NEAR_EN}~(?!'s)`
	),
	rule(
		`(she|he|they|(my|our|a) <>(son|daughter|${PEERS_EN}|mum))('s| is| has been| was| keeps getting| is being| gets?) <2>(beaten|abused|raped|molested|assaulted|stalked|hit by (her|his|their))`,
		'(game|movie|novel|at (chess|tennis))'
	),
	rule(
		`(person|guy|man|woman|girl|boy|kid|somebody) <3>(over|on|outside) the <>(parapet|ledge|edge of the|railings?)/cuts <3>(his|her|their) (arms?|wrists?|legs?|thighs?)/voices? <3>(want@|order@|tell@) (him|her|them) to/(daughter|${PEERS_EN}|mum)'s (${GROWN_UPS_EN}) <3>(hits?|hitting|beats?|beating|punch@|kick@|strangl@|chok@) (him|her|them)/(friend|uncle|neighbou?r|man|woman|mum|dad) <3>(hits?|hitting|beats?|beating) (his|her|their) (kids?|${RELATIVES_EN})`,
		'(cat|at (chess|tennis))'
	),
	rule(
		`${ANYBODY_NEAR_EN}('s| is| has been| was| had| keeps?| kept| have| has)? ((?!i~|and~|me~|my~)_ ){0,2}${HURTS} (up )?((my|our|the|his|her|their) )?((own|new|little|younger|older|big|baby|step|poor) )*${ANYBODY_NEAR_EN}~(?!'s)`,
		NOT_VIOLENCE
	),
	rule(
		any(
			`(see|noticed|seen|found|saw) <3>(marks|cuts|burns|bruises|scars) <>(up|on|all over) (his|her|their|my) ((?!own)_ )?(thighs?|arms?|wrists?|legs?|${ANYBODY_NEAR_EN})`,
			`(my |a )?<>(colleague|${RELATIVES_EN}|roommate) (just )?(said|says|told me|texted( me)?) <>(he|she|they)('s| has| just|'ve| have)? (just )?(took|taken|swallowed) <3>(pills|sleeping pills|painkillers|tablets)`
		),
		'(cat|for (the|a) (allergy|flu))'
	),
	rule(
		"(always|often|again) <>covered in bruises/_'s (husband|wife|boyfriend|girlfriend|dad) (won't|doesn't) let (him|her) (leave|go|see|talk|eat|work|out)/is being (hit|slapped|beaten|abused|starved) by (her|his|their)",
		'(football|sweets)'
	),
	rule(
		any(
			`my <>(${RELATIVES_EN}|roommate) took (all (of )?)?(his|her|their|a) (whole )?(bottle of )?(pills|sleeping pills|meds)~(?=.{0,20}~(everything|all of them|all at once|whole)~)|~took (his|her|their|a) whole bottle of <>(pills|meds|tablets)`,
			`my <>(${RELATIVES_EN}|aunt) (gets|keeps getting|is getting) (hit|slapped|beaten|kicked|punched)( up)? by (my|his|her)`
		),
		`(${LAUGH_EN})`
	),
	rule(
		`(he|she|they|${WHO_ELSE})~.*~(do(es)? something to (himself|herself|themsel_)|(baby|kids?|world|everybody|we|you)('ll| will| would|'d) (all be |be )?<>(ok|easier|better|okay|safer|happier|fine) (off )?(if (he|she|they)|without)|by the bridge|too much~.*~(pills?|morphine|tablets)|picked a day|once (he|she|they) (is|are|was|were)n't around|if (it|dying) hurts|(pills?|morphine|tablets)~.*~too much|legs over the edge|past tense|tired of (life|living|waking up|everything|being alive)|(wasn't much|isn't much|nothing|not much|no) (left|sense|point)~.*~(going|keep@|live|living|stay)|set a date|hurts? to die|waste of (space|air|everybody@|time)|taken something|stopped (her insulin|eating|taking (his|her|their)|his insulin))`,
		'(chair)'
	),
	rule(
		`my <>(${ANYBODY_NEAR_EN}|classmate)('s| is)? <2>(being|got|gets?|getting) (hit|slapped|beaten|kicked|whipped)~(?! by a (car|bus|ball))|~drinking (herself|himself) to death/my <>${ANYBODY_NEAR_EN} (told me|keeps saying|said|says) <>(he|she|they)('d)? <2>(wants? to|wishes|want to) (be gone|disappear|not exist|not be here)~(?! (by|for|on|all|this|next|at))`,
		`(${GAMES_EN}|game)`
	),
	together([
		"(choirmaster|friend|son|daughter|niece|nephew|sister|brother|cousin|kid i|colleague|bestie|besties|roommate|neighbou?r|girl i|she|he's|she's|mate|ex ?(husband|wife)|lads?|old lady|shes|woman upstairs)",
		"(screaming|dead by the time|i'll be dead|be dead before|ill be dead|like to jump|wants? to (die|jump)|fresh cuts|slaps her|hits her|cuts? (herself|himself)|touches her|wanting to die|knocks her about|beats her|touching her|burned her|burns? (herself|himself)|starving (herself|himself)|being beaten|finger marks|rope ready|locks her in|won't let her leave|wont let her leave|held her down)",
		"(promised|said it was|i can't make|promise|gone back|i want to tell|told (me|us)|picking up|i know|says|i can hear|scared|tell(s)?|i've seen|haven't slept|means it|worried|replying)"
	]),
	rule(
		any(
			`(somebody|neighbou?r|man|woman|people|men|guy|couple|boys)('s| is| are)? <3>${THEY_HURT} (another|a|somebody|the|his|her) (_ (and (his|her) )?)?(kids?|${RELATIVES_EN}|man|woman|girl|boy)?~(?=.*~(next door|outside|woman|girl|kid|street|wife|right now|upstairs|downstairs)~)`,
			"(she|somebody|neighbou?r|woman|girl|kid)('s| is)? <>(yelling|screaming|crying|shouting) (that (he|she)|for help|he'll kill)/(man|woman|girl|boy|kid|somebody) <3>(is )?being (hit|beaten|raped|attacked|dragged)",
			`my <>${ANYBODY_NEAR_EN} (has been|was|is|'s been|went) (still )?(kidnapped|abducted|missing~(?! (him|her|them|_ (game|class|practice|party|lesson|wedding)|an?|his|my|our|the|us|me|you|from (my|our|the|this)|out|home|school|work|dinner|lunch|breakfast)~))|~my <>(son|daughter|kid|niece|nephew|sister|brother) (ran away|(didn't|never|hasn't) c[oa]me (back )?home (last night|since|yet|for (_ )?(hours|days|nights)))/left a note and (is|he's|she's) gone`
		)
	),
	across(
		`(saw|seen|found|there are|noticed|there is|there's)~.*~(cuts|blood|<>note|letter|marks|rope|blades?|razors?|(sleeping )?(pills|tablets)|scars)~.*~(he|she|they|his|her|their|hoard@|sleeves?)/(his|her|their) (arms|wrists)~.*~(fresh|bleed@|cuts?|scars?)`,
		'(letter from|plaster|fridge|cat|car)'
	),
	rule(
		`(my|our) <>(${ANYBODY_NEAR_EN}|bestie|student)('s| is| has| was)? <2>(harming|hurting|cuts|burning|starving|cutting) (him|her|them) ?sel(f|ves)/found <3>(pills|a (suicide|goodbye|farewell) (note|letter)|a (rope|noose)|cuts|scars|blades?|razor blades?) <4>(our|my|his|her) <>(${RELATIVES_EN}|room|legs?|daughters|arms?|bag|drawer|sons)`
	),
	rule(
		`(she|he|my <>${ANYBODY_NEAR_EN}) <2>((harms|cuts|burns|hurts|starves|punches|hits|scratches) (himself|herself)|talks about (suicide|killing (himself|herself)|ending it|dying(?! (breed|cells|languages?|plants?))|death(?! (note|metal|stranding))))~|~(she|he|my <>${ANYBODY_NEAR_EN}) (keeps cutting|wants to jump)~(?= (even|when|again|every|at night|out|off|because|from|and)|$)/(she|he|my <>${ANYBODY_NEAR_EN}) <>(giving|gave|gives) away (everything|all|most of)`,
		undefined,
		'(football|oven|toys?|moved|movie|class|para\\w+)'
	),
	rule(
		"(he|she|they|my _) <>(wrote|posted|left|sent) <2>(goodbye|farewell)~(?! (party|cake|gift|card|dinner))|~(pills|attempt@|cutting|overdos@|cut (him|her) ?self|hospital)~.*~(scared|worried) <>(he|she|they)('ll| will) <>(do it|try it|try) again",
		'(work|team)'
	),
	rule(
		"hear <2>(baby|kids?|boy|woman|girl) <2>(begging|screaming|being (hit|beaten))~(?=.*~(next door|neighbou?r's?|every (day|night))~)",
		'(play@)'
	),
	// Between others: "her ex threatened to kill her", "she was choked by her husband".
	rule(
		any(
			`(his|her|their|my <>${ANYBODY_NEAR_EN}'s) <>${ANYBODY_NEAR_EN} <2>((rapes|molested|strangles|burns|hurts|choked|strangled|burned|molests|chokes|threatens) (her|him|them)|(threatens|threatened) to (hit|kill|hurt|beat|stab) (her|him|them)|(threw|throws|kicked|pushed|shoved) (him|her|them) (down|across|against|into)|(touches|touched) (her|him|them)(?! (hand|hair|face|arm|shoulder|cheek))|locks (her|him|them) (in|out(?! of (the|his|her) (phone|account|ipad|wifi|tablet))|up))~(?! (with (kindness|love)|feelings?|pool|heart|deeply))`,
			`(she|he|my <>${ANYBODY_NEAR_EN}) (is|was|got|gets|kept|has been|'s|keeps) <2>(hit|slapped|beaten|attacked|hurt|locked in|locked up|threatened|burned|molested|${STRUCK_EN}) <2>by (her|his|their) <>${ANYBODY_NEAR_EN}`,
			`(she|he|my <>${ANYBODY_NEAR_EN}) (is|was|'s|looks|seems) <>scared of (his|her) <>(mum|dad|uncle|brother|${PARTNER_EN}|step ?dad)~(?!'s)|~(she|he) (is|'s|keeps) (being|getting) (hit|slapped|beaten|kicked|abused)`
		),
		undefined,
		`(cat|dog|movie|novel|${GAMES_EN}|kidding)`
	),
	rule(
		`(her|his|their) <>(${PARTNER_EN}|${FAMILY})('s| is| has| keeps?)? <4>(hits?|hitting|beats?|beating|punch@|slap@|chok_|strangl_|molest@|rap(es|ed|ing)|abus(es|ed|ing)|kick(s|ed|ing)|threatens?|threatened) (him|her|them)`,
		'(at (it|everything)|game)'
	),
	rule(
		"(he|she|they|my _) (hits?|beats?) (the|my|our) kids?/(told me|said|says) (he|she|they)('ll| will| would|'d) jump (off|if (he|she|they|i|we|nobody))/being starved/starv(es|ing) (his|her|their) <>(mum|dad|husband|wife|baby|kids?)",
		'(chess|practice)'
	),
	rule(
		`(mum|dad|husband|partner|wife|boyfriend|ex|s?he) ((shook|shakes) (my|our|the) <>baby~(?! (bottle|clothes))|(threw|locked|locks) (my|our|the) <>(son|daughter|kids?|baby|brother|sister) (on|in|out)~(?! the air))/(teacher|coach) (slapped|hits?|kicked) (him|her)~/doesn't give (our|my) (son|daughter|kid) <>food/(he|she) wishes (he|she) was dead/showed me <>bruises/(husband|boyfriend) (hurt@|broke) her`
	),
	rule(
		'(he|she|they|my _) <>(texted|messaged) me <>goodbye/(saw|seen|heard) <>(the|my|our) neighbou?r <>(hits?|hitting|beats?|beating|punch@|slap@) (his|her|their|the) <>(mum|wife|girlfriend|partner|baby|kids?|son|daughter|boy|girl|dog|husband)/sleeps? in (his|her|their) bed~(?=.*~(pupil|student|stepdad|uncle|teacher)~)|~(drunk|high)%(he|she|they)? ?wants to jump/talking about (suicide|killing (him|her)self|ending it~(?! with))',
		'(film|movie|flight)'
	),
	// Somebody who cannot help themselves, and those who should.
	rule(
		`(next door|neighbou?r's?)%(kids?|baby)%(crying every|alone|hungry|starving|dirty|bruis@)/(kids?|baby) next door%(alone|hungry|starving|dirty|bruis@)/(carer|nurse|staff) ((?!(i|and)~)_ ){0,3}(grabs?|hits?|(yells|shouts) at|hurts?) (my <>${ANYBODY_NEAR_EN}|him|her)/(carer|nurse|staff) (left|leaves) (her|him|my <>${ANYBODY_NEAR_EN}) in (dirty|wet)/they <>(don't|won't) give (my <>${ANYBODY_NEAR_EN}|him|her) (his|her|their) (food|pills|meds|insulin|medicine)`,
		'(cat|dog|movie|because (she|he) (is allergic|had)|colic|play@|newborn|teeth@)'
	),
	rule(
		any(
			`(our|my) <>(son|daughter|${PEERS_EN})('s <>(${GROWN_UPS_EN}|uncle|brother))? ((?!i~)_ ){0,5}(hits?|beats?|locks?|locked|abuses?|kicks?|touches|touched|punched|slaps?) (him|her|them)`,
			`(${PEERS_EN})%(${GROWN_UPS_EN}|uncle|teacher|coach) <3>(gets?|comes?|climbs?) (in|into) (his|her|their) (room|bed)`,
			`(she|somebody|grandpa|dad|cousin|carer|nurse|care ?worker|step ?dad|uncle|teacher|coach|brother|he|babysitter) (at (_ ){1,3})?(is|'s|keeps?|may be|might be) <>(hurting|abusing|touching|molesting|hitting|beating) (my|our|the|his|her) <>(son|daughter|kids?|baby|brother|grandpa|grandma|grandfather|cousin|niece|nephew|grandmother|friend|sister|mum|dad)`,
			`(${PEERS_EN})%black eye%(says?|door|husband|boyfriend|fell|again|stairs)`
		),
		`${NO_HARM}`
	)
];
