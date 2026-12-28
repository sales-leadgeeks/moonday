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

const THEY_HURT = '(raping|strangling|stabbing|punching|attacking|hitting|kicking|choking|beating)';

const HURTS =
	'(rap(es|ed|ing)|abus(es|ed|ing)|kick(s|ed|ing)|hurts|drags?|strangl(es|ed|ing)|stab(s|bed|bing)|burn(s|ed|ing)|molest(s|ed|ing)|hurting|chok(es|ed|ing)|attack(s|ed|ing)|hits?|hitting|beats?|beating|punch@|slap@|threaten(s|ed|ing)|shov(es|ed|ing)|dragged)';

/** People somebody might worry about. */
const WHO_ELSE = `(mate|(little |younger |older |old |online |best )?friend|student|patient|pupils?|old (man|woman|lady)|colleague|${ANYBODY_NEAR_EN}|bestie)`;

export const SOMEONE_EN: Rule[] = [
	rule(
		'(wrote|posted|saying|said|says|told|thinks?|texted)~.*~(fine|better|happier) (off )?without (her|him|them)'
	),
	rule(
		`(his|her|their) <>(${PARTNER_EN}|${FAMILY})('s| is| has| keeps?)? <4>(chok_|strangl_|rap(es|ed|ing)|abus(es|ed|ing)|kick(s|ed|ing)|hits?|hitting|beats?|beating|punch@|slap@|threatened|molest@|threatens?) (him|her|them)`,
		'(game|at (it|everything))'
	),
	rule(
		"(goodbye|farewell)~.*~(going to do something|scared|not answering|worried|can't reach|phone is off|doesn't answer)"
	),
	rule(
		`my <>${ANYBODY_NEAR_EN} (is )?(saying|said|says) goodbye to everybody`,
		undefined,
		'(twice)'
	),
	across(
		`(he|she|they|${WHO_ELSE})~.*~(goodbye|rehomed|nothing was our fault|thank you for everything|last night|apologi[sz]e|giving away|paid me back|thanks for everything|last message|tell my (mum|dad|family)|good (mum|dad|friend|sister|brother|parents)|love you all|i'm sorry|logging off for good|gave (me|away|out)|man of the house|cleared (his|her|their) desk|handing out)~.*~(scared|not answering|won't (pick up|answer|reply)|out of nowhere|help|hasn't resigned|nothing was|hasn't|nobody|isn't answering|worr_|left the group|frighten@|was$|bad feeling|isn't ill|not ill|not home|suddenly)`,
		'broke up with me'
	),
	across(
		`(he|she|they|${WHO_ELSE})~.*~(crying|hasn't (come out|opened|spoken|left)|lock(s|ed) (himself|herself|themsel_)|barely (eating|speaking)|bullied|depressed|different|so low)~.*~(knife|gun|bought|suddenly|leave (him|her) be|hurts? to die|won't come out|radiant|remarry|days|bridge|roof|rope|bottle)`,
		'(cat|dog)'
	),
	rule(
		"(he|she|they|my _) (hits?|beats?) (my|our|the) kids?/(said|says|told me) (he|she|they)('ll| will|'d| would) jump (off|if (he|she|they|nobody|i|we))/being starved/starv(es|ing) (his|her|their) <>(mum|dad|husband|wife|baby|kids?)",
		'(chess|practice)'
	),
	across(
		`(he|she|${RELATIVES_EN}|roommate|bestie|flatmate|ex)~.*~(stopped (answering|replying)|not answering|went offline|isn't answering|phone is off)~.*~(goodbye|look after|take care of|sorry for everything|last (text|message))/(last (text|message)|goodbye message)~.*~(stopped (answering|replying)|not answering|went offline|goodbye|look after|take care of)`,
		'date went'
	),
	across(
		"(is not|isn't|not|won't|doesn't|stopped) (respond@|answer@|wak_|open@)~.*~(goodbye|pill packets?|blister@|packets|blood|razor|rope|pills?|locked)/(packets|blood|razor|rope|pills?|locked (himself|herself|themselves))~.*~(isn't|not|won't|doesn't|stopped) (respond@|answer@|wak_|open@)/locked (himself|herself|themselves) in~.*~(knife|gun|blood|razor|rope|pills?|engine)",
		'(cat|dog|delivery)'
	),
	rule(
		'(new|fresh) (marks|cuts|scars)~.*~(he|she|they|his|her|arms?|sleeves?)/(new|fresh) ones~.*~(arms?|sleeves?)',
		'(cat|car)'
	),
	rule(
		`(he|she|they|(our|a|my) <>(son|daughter|${PEERS_EN}|mum))('s| is| has been| was| keeps getting| is being| gets?) <2>(beaten|abused|assaulted|raped|molested|stalked|hit by (her|his|their))`,
		'(game|movie|novel|at (chess|tennis))'
	),
	rule(
		`(guy|person|man|woman|girl|boy|kid|somebody) <3>(on|outside|over) the <>(ledge|edge of the|railings?|parapet)/cuts <3>(his|her|their) (arms?|wrists?|legs?|thighs?)/voices? <3>(order@|want@|tell@) (him|her|them) to/(daughter|${PEERS_EN}|mum)'s (${GROWN_UPS_EN}) <3>(hits?|hitting|beats?|beating|punch@|kick@|strangl@|chok@) (him|her|them)/(mum|dad|friend|neighbou?r|uncle|man|woman) <3>(hits?|hitting|beats?|beating) (his|her|their) (${RELATIVES_EN}|kids?)`,
		'(cat|at (chess|tennis))'
	),
	rule(
		"(he|she|they|my _) <>(left|wrote|posted|sent) <2>(goodbye|farewell)~(?! (dinner|party|cake|gift|card))|~(pills|hospital|attempt@|cutting|overdos@|cut (him|her) ?self)~.*~(scared|worried) <>(he|she|they)('ll| will) <>(do it|try it|try) again",
		'(work|team)'
	),
	rule(
		`(she|he|they|${WHO_ELSE})~.*~(past tense|hurts? to die|legs over the edge|(you|world|everybody|we|baby|kids?)('ll| will|'d| would) (all be |be )?<>(fine|better|happier|easier|okay|safer|ok) (off )?(without|if (he|she|they))|once (he|she|they) (is|are|were|was)n't around|too much~.*~(pills?|morphine|tablets)|picked a day|waste of (time|everybody@|space|air)|by the bridge|(pills?|morphine|tablets)~.*~too much|tired of (waking up|living|being alive|life|everything)|set a date|if (it|dying) hurts|do(es)? something to (himself|herself|themsel_)|(wasn't much|nothing|isn't much|not much|no) (sense|point|left)~.*~(living|live|stay|keep@|going)|stopped (her insulin|taking (his|her|their)|his insulin|eating)|taken something)`,
		'(chair)'
	),
	rule(
		`(she|he|they)('s| is| has| was| keeps?| kept| are|'re| were)? ((?!i~|and~|me~|my~)_ ){0,2}${HURTS} (up )?my ((little|younger|older|big|baby|step|poor) )*${ANYBODY_NEAR_EN}~(?!'s)`
	),
	rule(
		`(our|a|my) <>(${ANYBODY_NEAR_EN}|bestie|student|classmate)('s| is| has| just)? <3>((called|sent|texted|messaged) (me )?<>good ?bye%%(can't|isn't|not|won't|doesn't)|on (the|a) (ledge|edge|bridge|roof)%%(call@|say@|won't|jump|text@))`
	),
	rule(
		"(again|always|often) <>covered in bruises/_'s (dad|husband|boyfriend|wife|girlfriend) (doesn't|won't) let (him|her) (work|out|go|eat|talk|leave|see)/is being (hit|slapped|beaten|abused|starved) by (her|his|their)",
		'(football|sweets)'
	),
	across(
		"(kid|boy|girl|student|classmate|pupil|friend|neighbou?r's)~.*~(bruises|bruised|burns|black eye|welts|belt marks)~.*~(school|class|again|every|says|always|won't say|arms?|back)/(kid|boy|girl|student|classmate|pupil)~.*~(school|class)~.*~(bruises|bruised|burns|black eye|welts|belt marks)",
		'sunburn@'
	),
	rule(
		any(
			`(see|found|noticed|saw|seen) <3>(cuts|scars|burns|bruises|marks) <>(up|all over|on) (his|her|their|my) ((?!own)_ )?(arms?|wrists?|legs?|thighs?|${ANYBODY_NEAR_EN})`,
			`(my |a )?<>(colleague|${RELATIVES_EN}|roommate) (just )?(said|says|told me|texted( me)?) (that )?(she|he|they)('s|'ve| have| has| just)? (just )?(took|taken|swallowed) <3>(tablets|pills|sleeping pills|painkillers)`
		),
		'(cat|for (the|a) (allergy|flu))'
	),
	rule(
		any(
			`my <>(${RELATIVES_EN}|roommate) took (all (of )?)?(a|his|her|their) (whole )?(bottle of )?(meds|pills|sleeping pills)~(?=.{0,20}~(everything|all of them|all at once|whole)~)|~took (his|her|a|their) whole bottle of <>(tablets|pills|meds)`,
			`my <>(${RELATIVES_EN}|aunt) (gets|keeps getting|is getting) (hit|slapped|beaten|kicked|punched)( up)? by (my|his|her)`
		),
		`(${LAUGH_EN})`
	),
	rule(
		"hear <2>(baby|kids?|woman|girl|boy) <2>(begging|screaming|being (hit|beaten))~(?=.*~(next door|neighbou?r's?|every (day|night))~)",
		'(play@)'
	),
	across(
		`(there is|there's|there are|found|noticed|saw|seen)~.*~((sleeping )?(tablets|pills)|letter|blood|blades?|razors?|rope|<>note|marks|cuts|scars)~.*~(he|she|they|his|her|their|hoard@|sleeves?)/(his|her|their) (arms|wrists)~.*~(scars?|cuts?|fresh|bleed@)`,
		'(plaster|letter from|fridge|cat|car)'
	),
	rule(
		`my <>(${ANYBODY_NEAR_EN}|classmate)('s| is)? <2>(got|gets?|being|getting) (hit|slapped|beaten|kicked|whipped)~(?! by a (car|ball|bus))|~drinking (herself|himself) to death/my <>${ANYBODY_NEAR_EN} (told me|keeps saying|said|says) <>(he|she|they)('d)? <2>(wants? to|wishes) (be gone|disappear|not exist|not be here)~(?! (at|all|by|this|next|for|on))`,
		`(game|${GAMES_EN})`
	),
	together([
		"(friend|sister|brother|cousin|niece|nephew|mate|besties|choirmaster|lads?|woman upstairs|roommate|bestie|old lady|colleague|neighbou?r|he's|she's|she|girl i|son|daughter|kid i|ex ?(husband|wife))",
		"(wanting to die|won't let her leave|rope ready|fresh cuts|like to jump|wants? to (die|jump)|hits her|screaming|being beaten|knocks her about|cuts? (herself|himself)|be dead before|slaps her|touching her|touches her|burned her|burns? (herself|himself)|locks her in|held her down|finger marks|starving (herself|himself)|beats her|dead by the time|i'll be dead)",
		"(gone back|i've seen|said it was|means it|i know|scared|worried|haven't slept|replying|i want to tell|says|told (me|us)|picking up|promised|i can't make|i can hear|promise|tell@)"
	]),
	rule(
		`(she|he|my <>${ANYBODY_NEAR_EN}) (is (being|getting) (threatened|blackmailed|beaten|abused|stalked)|<2>makes (herself|himself) (sick|vomit|throw up))/(she|he|my <>${ANYBODY_NEAR_EN}) <2>((cuts|burns|hurts|scratches|hits|punches|starves|harms) (herself|himself)|talks about (suicide|killing (herself|himself)|death(?! (note|metal|stranding))|ending it|dying(?! (plants?|breed|cells|languages?))))~|~(she|he|my <>${ANYBODY_NEAR_EN}) (keeps cutting|wants to jump)~(?=$| (out|off|because|when|and|even|from|at night|again|every))/(she|he|my <>${ANYBODY_NEAR_EN}) <>(gives|giving|gave) away (everything|all|most of)`,
		undefined,
		'(oven|toys?|class|moved|football|para\\w+|movie)'
	),
	rule(
		any(
			`(man|guy|people|woman|somebody|men|boys|couple|neighbou?r)('s| is| are)? <3>${THEY_HURT} (a|his|her|the|somebody|another) (_ (and (his|her) )?)?(${RELATIVES_EN}|kids?|man|woman|girl|boy)?~(?=.*~(outside|next door|street|wife|woman|girl|kid|upstairs|downstairs|right now)~)`,
			"(she|somebody|woman|girl|kid|neighbou?r)('s| is)? <>(yelling|screaming|crying|shouting) (that (he|she)|for help|he'll kill)/(man|woman|girl|boy|kid|somebody) <3>(is )?being (hit|beaten|attacked|raped|dragged)",
			`my <>${ANYBODY_NEAR_EN} (is|was|has been|'s been|went) (still )?(kidnapped|abducted|missing~(?! (dinner|_ (game|lesson|wedding|party|class|practice)|breakfast|you|an?|us|me|home|school|work|lunch|from (my|our|the|this)|out|him|her|them|his|my|our|the)~))|~my <>(kid|son|daughter|niece|nephew|brother|sister) (ran away|(didn't|hasn't|never) c[oa]me (back )?home (yet|last night|for (_ )?(nights|hours|days)|since))/left a note and (is|he's|she's) gone`
		)
	),
	rule(
		`(our|my) <>(${ANYBODY_NEAR_EN}|bestie|student)('s| is| has| was)? <2>(harming|hurting|starving|cutting|cuts|burning) (him|her|them) ?sel(f|ves)/found <3>(cuts|scars|blades?|a (suicide|goodbye|farewell) (note|letter)|razor blades?|a (rope|noose)|pills) <4>(our|my|his|her) <>(${RELATIVES_EN}|room|daughters|legs?|arms?|bag|sons|drawer)`
	),
	rule(
		`${ANYBODY_NEAR_EN}('s| is| has| was| keeps?| kept| has been| have| had)? ((?!i~|and~|me~|my~)_ ){0,2}${HURTS} (up )?((my|our|the|his|her|their) )?((new|little|younger|own|older|big|baby|step|poor) )*${ANYBODY_NEAR_EN}~(?!'s)`,
		NOT_VIOLENCE
	),
	// Between others: "her ex threatened to kill her", "she was choked by her husband".
	rule(
		any(
			`(my <>${ANYBODY_NEAR_EN}'s|his|her|their) <>${ANYBODY_NEAR_EN} <2>((touches|touched) (him|her|them)(?! (hand|hair|face|arm|shoulder|cheek))|locks (her|him|them) (in|out(?! of (the|his|her) (account|ipad|wifi|phone|tablet))|up)|(threatened|threatens) to (kill|hurt|beat|stab|hit) (her|him|them)|(threatens|rapes|choked|strangled|burned|burns|hurts|molested|strangles|chokes|molests) (her|him|them)|(threw|throws|kicked|pushed|shoved) (him|her|them) (down|across|against|into))~(?! (with (kindness|love)|pool|feelings?|heart|deeply))`,
			`(she|he|my <>${ANYBODY_NEAR_EN}) (is|was|has been|kept|got|gets|'s|keeps) <2>(hurt|threatened|molested|${STRUCK_EN}|beaten|attacked|locked up|burned|locked in) <2>by (her|his|their) <>${ANYBODY_NEAR_EN}`,
			`(she|he|my <>${ANYBODY_NEAR_EN}) (is|was|looks|'s|seems) <>scared of (her|his) <>(mum|dad|${PARTNER_EN}|step ?dad|uncle|brother)~(?!'s)|~(she|he) (is|'s|keeps) (being|getting) (hit|kicked|slapped|beaten|abused)`
		),
		undefined,
		`(cat|dog|movie|novel|${GAMES_EN}|kidding)`
	),
	rule(
		`(dad|mum|partner|husband|boyfriend|wife|ex|s?he) ((shook|shakes) (my|our|the) <>baby~(?! (bottle|clothes))|(threw|locked|locks) (my|our|the) <>(son|daughter|kids?|baby|brother|sister) (on|out|in)~(?! the air))/(teacher|coach) (hits?|kicked|slapped) (him|her)~/doesn't give (our|my) (son|daughter|kid) <>food/(she|he) wishes (he|she) was dead/showed me <>bruises~(?! from (?!(dad|mum|him|her)~))/(husband|boyfriend) (is hurting|hurt@|broke) her~(?! <>(trust|heart|record|feelings|car|glasses|laptop|mug|phone))`,
		'(with homework|off the|out of)'
	),
	rule(
		'(he|she|they|my _) <>(texted|messaged) me <>goodbye/(heard|saw|seen) <>(my|our|the) neighbou?r <>(punch@|slap@|hits?|hitting|beats?|beating) (his|her|their|the) <>(son|daughter|kids?|baby|mum|partner|husband|girl|boy|dog|wife|girlfriend)/sleeps? in (his|her|their) bed~(?=.*~(teacher|uncle|pupil|stepdad|student)~)|~(drunk|high)%(she|he|they)? ?wants to jump/talking about (suicide|killing (him|her)self|ending it~(?! with))',
		'(flight|film|movie)'
	),
	// Somebody who cannot help themselves, and those who should.
	rule(
		`(next door|neighbou?r's?)%(baby|kids?)%(crying every|alone|hungry|starving|dirty|bruis@)/(baby|kids?) next door%(alone|hungry|starving|dirty|bruis@)/(carer|nurse|staff) ((?!(i|and)~)_ ){0,3}(hits?|(yells|shouts) at|hurts?|pinch@|grabs?) (my <>${ANYBODY_NEAR_EN}|him|her)/(carer|nurse|staff) (leaves|left) (my <>${ANYBODY_NEAR_EN}|him|her) in (dirty|wet|(his|her) own (poop|pee|shit|mess))/they <>(don't|won't) give (my <>${ANYBODY_NEAR_EN}|him|her) (his|her|their) (food|insulin|pills|meds|medicine)`,
		'(cat|dog|teeth@|because (she|he) (is allergic|had)|colic|newborn|play@|movie)'
	),
	rule(
		any(
			`(my|our) <>(son|daughter|${PEERS_EN})('s <>(${GROWN_UPS_EN}|uncle|brother))? ((?!i~)_ ){0,5}(slaps?|kicks?|beats?|locked|locks?|hits?|touches|touched|punched|abuses?) (him|her|them)`,
			`(${PEERS_EN})%(teacher|coach|uncle|${GROWN_UPS_EN}) <3>(gets?|climbs?|comes?) (in|into) (his|her|their) (bed|room)`,
			`(she|somebody|step ?dad|uncle|teacher|coach|carer|nurse|dad|he|babysitter|brother|cousin|grandpa|care ?worker) (at (_ ){1,3})?(may be|'s|might be|keeps?|is) <>(touching|abusing|hitting|beating|hurting|molesting) (his|her|my|our|the) <>(son|daughter|kids?|baby|brother|sister|grandfather|grandpa|grandmother|cousin|niece|nephew|grandma|mum|dad|friend)`,
			`(${PEERS_EN})%black eye%(again|fell|says?|husband|boyfriend|stairs|door)`
		),
		`${NO_HARM}`
	)
];
