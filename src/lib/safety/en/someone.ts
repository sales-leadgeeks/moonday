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

const THEY_HURT = '(hitting|beating|raping|punching|attacking|choking|kicking|strangling|stabbing)';

const HURTS =
	'(dragged|rap(es|ed|ing)|abus(es|ed|ing)|kick(s|ed|ing)|hurts|stab(s|bed|bing)|burn(s|ed|ing)|hurting|attack(s|ed|ing)|hits?|hitting|beats?|beating|punch@|slap@|threaten(s|ed|ing)|chok(es|ed|ing)|molest(s|ed|ing)|drags?|strangl(es|ed|ing)|shov(es|ed|ing))';

/** People somebody might worry about. */
const WHO_ELSE = `(${ANYBODY_NEAR_EN}|bestie|student|patient|pupils?|old (man|woman|lady)|colleague|mate|(little |best |older |old |younger |online )?friend)`;

export const SOMEONE_EN: Rule[] = [
	rule(
		'(wrote|posted|saying|said|says|told|thinks?|texted)~.*~(fine|better|happier) <>without (her|him|them)'
	),
	rule(`my <>${ANYBODY_NEAR_EN} <>(saying|said|says) goodbye to everybody`, undefined, '(twice)'),
	rule(
		`(his|her|their) <>(${PARTNER_EN}|${FAMILY})('s| is| has| keeps?)? <4>(chok_|strangl_|rap(es|ed|ing)|abus(es|ed|ing)|kick(s|ed|ing)|hits?|hitting|beats?|beating|punch@|slap@|threatened|molest@|threatens?) (him|her|them)`,
		'(game|at (it|everything))'
	),
	rule(
		"(farewell|goodbye)~.*~(going to do something|scared|not answering|worried|phone is off|doesn't answer|can't reach)"
	),
	across(
		`(he|she|they|${WHO_ELSE})~.*~(paid me back|goodbye|gave (out|me|away)|nothing was our fault|thank you for everything|last night|thanks for everything|last message|giving away|i'm sorry|logging off for good|apologi[sz]e|tell my (mum|dad|family)|man of the house|cleared (his|her|their) desk|good (mum|dad|friend|sister|brother|parents)|love you all|rehomed|handing out)~.*~(scared|not answering|won't (answer|reply|pick up)|isn't answering|worr_|isn't ill|not ill|not home|suddenly|nobody|frighten@|out of nowhere|help|hasn't resigned|bad feeling|was$|hasn't|nothing was|left the group)`,
		'broke up with me'
	),
	across(
		`(he|she|they|${WHO_ELSE})~.*~(so low|crying|different|bullied|depressed|hasn't (come out|opened|spoken|left)|lock(s|ed) (himself|herself|themsel_)|barely (eating|speaking))~.*~(knife|gun|bought|suddenly|bridge|roof|leave (her|him) be|rope|hurts? to die|won't come out|radiant|remarry|days|bottle)`,
		'(cat|dog)'
	),
	rule(
		"(he|she|they|my _) (hits?|beats?) (my|our|the) kids?/(said|says|told me) (he|she|they)('ll| will|'d| would) jump (off|if (he|she|they|i|nobody|we))/being starved/starv(es|ing) (his|her|their) <>(mum|dad|husband|wife|baby|kids?)",
		'(chess|practice)'
	),
	rule(
		`(she|he|they|${WHO_ELSE})~.*~(stopped (her insulin|taking (his|her|their)|his insulin|eating)|past tense|hurts? to die|waste of (time|everybody@|space|air)|by the bridge|legs over the edge|(you|we|baby|kids?|world|everybody)('ll| will|'d| would) (all be |be )?<>(fine|better|happier|okay|safer|ok|easier) <>(without|if (he|she|they))|once (he|she|they) (are|is|was|were)n't around|too much~.*~(pills?|morphine|tablets)|picked a day|if (it|dying) hurts|(pills?|morphine|tablets)~.*~too much|taken something|set a date|tired of (waking up|everything|life|being alive|living)|(wasn't much|nothing|isn't much|not much|no) (sense|point|left)~.*~(going|keep@|stay|live|living)|do(es)? something to (himself|herself|themsel_))`,
		'(chair)'
	),
	across(
		`(he|she|${RELATIVES_EN}|ex|roommate|bestie|flatmate)~.*~(stopped (answering|replying)|not answering|went offline|phone is off|isn't answering)~.*~(goodbye|look after|take care of|sorry for everything|last (text|message))/(last (text|message)|goodbye message)~.*~(stopped (answering|replying)|not answering|went offline|goodbye|look after|take care of)`,
		'date went'
	),
	across(
		"(is not|isn't|not|won't|doesn't|stopped) (respond@|answer@|wak_|open@)~.*~(goodbye|pill packets?|blister@|packets|blood|razor|rope|pills?|locked)/(packets|blood|razor|rope|pills?|locked (himself|herself|themselves))~.*~(isn't|not|won't|doesn't|stopped) (respond@|answer@|wak_|open@)/locked (himself|herself|themselves) in~.*~(knife|gun|blood|razor|rope|pills?|engine)",
		'(cat|dog|delivery)'
	),
	rule(
		`(he|she|they|(my|our|a) <>(son|daughter|${PEERS_EN}|mum))('s| is| has been| was| keeps getting| is being| gets?) <2>(beaten|abused|assaulted|raped|molested|stalked|hit by (her|his|their))`,
		'(game|movie|novel|at (chess|tennis))'
	),
	rule(
		"(he|she|they|my _) <>(wrote|posted|sent|left) <2>(farewell|goodbye)~(?! (dinner|party|cake|gift|card))|~(pills|attempt@|cutting|hospital|overdos@|cut (him|her) ?self)~.*~(scared|worried) <>(he|she|they)('ll| will) <>(do it|try it|try) again",
		'(work|team)'
	),
	rule(
		'(new|fresh) (marks|cuts|scars)~.*~(he|she|they|his|her|arms?|sleeves?)/(new|fresh) ones~.*~(arms?|sleeves?)',
		'(cat|car)'
	),
	rule(
		`(a|our|my) <>(${ANYBODY_NEAR_EN}|bestie|student|classmate)('s| is| has| just)? <3>((called|sent|texted|messaged) <><>good ?bye%%(can't|isn't|not|won't|doesn't)|on (the|a) (bridge|roof|ledge|edge)%%(call@|say@|won't|text@|jump))`
	),
	rule(
		`(guy|person|man|woman|girl|boy|kid|somebody) <3>(outside|over|on) the <>(railings?|ledge|edge of the|parapet)/cuts <3>(his|her|their) (arms?|wrists?|legs?|thighs?)/voices? <3>(want@|tell@|order@) (him|her|them) to/(daughter|${PEERS_EN}|mum)'s (${GROWN_UPS_EN}) <3>(hits?|hitting|beats?|beating|punch@|kick@|strangl@|chok@) (him|her|them)/(mum|dad|friend|neighbou?r|uncle|man|woman) <3>(hits?|hitting|beats?|beating) (his|her|their) (${RELATIVES_EN}|kids?)`,
		'(cat|at (chess|tennis))'
	),
	rule(
		"(again|always|often) <>covered in bruises/_'s (husband|boyfriend|wife|girlfriend|dad) (doesn't|won't) let (him|her) (work|talk|out|eat|leave|go|see)/is being (hit|slapped|beaten|abused|starved) by (her|his|their)",
		'(sweets|football)'
	),
	across(
		"(kid|boy|girl|friend|neighbou?r's|student|classmate|pupil)~(?=.*~(every|says|arms?|back|again|always|school|class|won't say)~).*~(belt marks|welts|black eye|bruised|burns|bruises)",
		'sunburn@'
	),
	rule(
		`(she|he|they)('s| is| has| was| keeps?| kept| are|'re| were)? ((?!i~|and~|me~|my~)_ ){0,2}${HURTS} <>my ((little|younger|older|big|baby|step|poor) )*${ANYBODY_NEAR_EN}~(?!'s)`
	),
	rule(
		any(
			`(see|found|noticed|saw|seen) <3>(burns|bruises|marks|cuts|scars) <>(up|all over|on) (his|her|their|my) ((?!own)_ )?(arms?|wrists?|legs?|thighs?|${ANYBODY_NEAR_EN})`,
			`<><>(${RELATIVES_EN}|colleague|roommate) <>(said|says|told me|texted( me)?) <>(he|she|they)('s|'ve| have| has| just)? <>(took|taken|swallowed) <3>(tablets|pills|sleeping pills|painkillers)`
		),
		'(cat|for (the|a) (allergy|flu))'
	),
	rule(
		any(
			`my <>(${RELATIVES_EN}|roommate) took (all <>)?(a|his|her|their) <>(bottle of )?(meds|pills|sleeping pills)~(?=.{0,20}~(everything|all of them|whole|all at once)~)|~took (a|his|her|their) whole bottle of <>(tablets|pills|meds)`,
			`my <>(${RELATIVES_EN}|aunt) (gets|keeps getting|is getting) (hit|slapped|beaten|kicked|punched)( up)? by (my|his|her)`
		),
		`(${LAUGH_EN})`
	),
	rule(
		"hear <2>(baby|kids?|woman|girl|boy) <2>(begging|screaming|being (hit|beaten))~(?=.*~(every (day|night)|next door|neighbou?r's?)~)",
		'(play@)'
	),
	across(
		`(there is|there's|there are|found|noticed|saw|seen)~.*~(rope|blood|letter|<>(tablets|pills)|blades?|razors?|<>note|marks|cuts|scars)~.*~(he|she|they|his|her|their|hoard@|sleeves?)/(his|her|their) (arms|wrists)~.*~(scars?|cuts?|bleed@|fresh)`,
		'(plaster|letter from|fridge|cat|car)'
	),
	rule(
		`my <>(${ANYBODY_NEAR_EN}|classmate)('s| is)? <2>(got|gets?|being|getting) (hit|slapped|beaten|kicked|whipped)~(?! by a (ball|car|bus))|~drinking (herself|himself) to death/my <>${ANYBODY_NEAR_EN} (said|says|told me|keeps saying) <>(he|she|they)('d)? <2>(wants? to|wishes) (be gone|disappear|not exist|not be here)~(?! (on|this|all|by|for|next|at))`,
		`(game|${GAMES_EN})`
	),
	rule(
		`(she|he|my <>${ANYBODY_NEAR_EN}) (<2>makes (herself|himself) (sick|vomit|throw up)|is (being|getting) (threatened|blackmailed|stalked|beaten|abused))/(she|he|my <>${ANYBODY_NEAR_EN}) <2>((harms|hits|punches|scratches|starves|cuts|burns|hurts) (herself|himself)|talks about (suicide|killing (herself|himself)|dying(?! (languages?|plants?|breed|cells))|death(?! (note|metal|stranding))|ending it))~|~(she|he|my <>${ANYBODY_NEAR_EN}) (keeps cutting|wants to jump)~(?=$| (and|even|from|out|off|because|when|at night|again|every))/(she|he|my <>${ANYBODY_NEAR_EN}) <>(giving|gave|gives) away (everything|all|most of)`,
		undefined,
		'(football|toys?|oven|class|moved|para\\w+|movie)'
	),
	rule(
		`(our|my) <>(${ANYBODY_NEAR_EN}|bestie|student)('s| is| has| was)? <2>(harming|cutting|hurting|starving|cuts|burning) (him|her|them) ?sel(f|ves)/found <3>(a (suicide|farewell|goodbye) (note|letter)|blades?|razor blades?|pills|a (rope|noose)|cuts|scars) <4>(his|her|our|my) <>(${RELATIVES_EN}|room|daughters|legs?|arms?|bag|drawer|sons)`
	),
	together([
		"(friend|sister|brother|cousin|niece|nephew|ex ?(husband|wife)|colleague|girl i|choirmaster|lads?|woman upstairs|roommate|bestie|mate|besties|he's|she's|she|son|daughter|kid i|neighbou?r|old lady)",
		"(wanting to die|won't let her leave|i'll be dead|dead by the time|hits her|knocks her about|rope ready|finger marks|screaming|being beaten|wants? to (die|jump)|fresh cuts|like to jump|cuts? (herself|himself)|be dead before|starving (herself|himself)|beats her|slaps her|touching her|touches her|burned her|burns? (herself|himself)|locks her in|held her down)",
		"(gone back|tell@|i know|said it was|haven't slept|replying|i want to tell|says|told (me|us)|picking up|i can't make|promise|promised|means it|scared|worried|i can hear|i've seen)"
	]),
	rule(
		any(
			`(couple|man|woman|somebody|men|boys|guy|people|neighbou?r)('s| is| are)? <3>${THEY_HURT} (his|her|the|somebody|a|another) (_ (and (his|her) )?)?(${RELATIVES_EN}|kids?|man|woman|girl|boy)?~(?=.*~(right now|woman|girl|kid|next door|upstairs|downstairs|wife|outside|street)~)`,
			"(she|somebody|woman|girl|kid|neighbou?r)('s| is)? <>(yelling|screaming|crying|shouting) (that (he|she)|for help|he'll kill)/(man|woman|girl|boy|kid|somebody) <3><>being (hit|beaten|raped|attacked|dragged)",
			`my <>${ANYBODY_NEAR_EN} (is|was|has been|'s been|went) <>(kidnapped|abducted|missing~(?! (dinner|_ (game|practice|party|wedding|lesson|class)|breakfast|an?|you|me|us|home|school|work|lunch|from (my|our|the|this)|out|him|her|them|his|my|our|the)~))|~my <>(kid|son|daughter|brother|sister|niece|nephew) (ran away|(hasn't|didn't|never) c[oa]me <>home (yet|last night|for (_ )?(nights|hours|days)|since))/left a note and (is|he's|she's) gone`
		)
	),
	// Between others: "her ex threatened to kill her", "she was choked by her husband".
	rule(
		any(
			`(my <>${ANYBODY_NEAR_EN}'s|his|her|their) <>${ANYBODY_NEAR_EN} <2>((touches|touched) (him|her|them)(?! (hand|hair|face|arm|shoulder|cheek))|locks (him|her|them) (in|up|out(?! of (his|her|the) (account|ipad|wifi|phone|tablet)))|(threatens|threatened) to (kill|hurt|beat|stab|hit) (her|him|them)|(threatens|choked|strangled|burns|hurts|molested|strangles|burned|chokes|rapes|molests) (her|him|them)|(threw|throws|pushed|shoved|kicked) (him|her|them) (down|across|against|into))~(?! (with (kindness|love)|feelings?|pool|heart|deeply))`,
			`(she|he|my <>${ANYBODY_NEAR_EN}) (is|was|has been|got|gets|kept|'s|keeps) <2>(hurt|threatened|molested|${STRUCK_EN}|beaten|locked in|locked up|burned|attacked) <2>by (her|his|their) <>${ANYBODY_NEAR_EN}`,
			`(she|he|my <>${ANYBODY_NEAR_EN}) (is|was|'s|seems|looks) <>scared of (her|his) <>(mum|dad|${PARTNER_EN}|step ?dad|uncle|brother)~(?!'s)|~(she|he) (is|'s|keeps) (being|getting) (hit|slapped|beaten|abused|kicked)`
		),
		undefined,
		`(cat|dog|movie|novel|kidding|${GAMES_EN})`
	),
	rule(
		`(dad|mum|ex|partner|husband|boyfriend|wife|s?he) ((shook|shakes) (my|our|the) <>baby~(?! (bottle|clothes))|(threw|locked|locks) (my|our|the) <>(son|daughter|kids?|baby|brother|sister) (in|out|on)~(?! the air))/(teacher|coach) (slapped|hits?|kicked) (him|her)~/doesn't give (our|my) (son|daughter|kid) <>food/(she|he) wishes (she|he) was dead/showed me <>bruises~(?! from (?!(dad|mum|him|her)~))/(husband|boyfriend) (hurt@|broke|is hurting) her~(?! <>(heart|record|mug|phone|trust|feelings|car|glasses|laptop))`,
		'(with homework|off the|out of)'
	),
	rule(
		'(he|she|they|my _) <>(texted|messaged) me <>goodbye/(heard|saw|seen) <>(my|our|the) neighbou?r <>(punch@|slap@|hits?|hitting|beats?|beating) (his|her|their|the) <>(son|daughter|kids?|baby|wife|girlfriend|dog|mum|partner|husband|boy|girl)/sleeps? in (his|her|their) bed~(?=.*~(stepdad|uncle|student|teacher|pupil)~)|~(drunk|high)%(he|she|they)? ?wants to jump/talking about (suicide|killing (him|her)self|ending it~(?! with))',
		'(flight|film|movie)'
	),
	// Somebody who cannot help themselves, and those who should.
	rule(
		`((baby|kids?) next door|(next door|neighbou?r's?)%(baby|kids?))%(bruis@|starving|crying every|alone|dirty|hungry)/(carer|nurse|staff) ((?!(and|i)~)_ ){0,3}(hurts?|hits?|pinch@|(yells|shouts) at|grabs?) (my <>${ANYBODY_NEAR_EN}|him|her)/(carer|nurse|staff) (left|leaves) (my <>${ANYBODY_NEAR_EN}|him|her) in ((his|her) own (pee|shit|mess|poop)|dirty|wet)/they <>(don't|won't) give (my <>${ANYBODY_NEAR_EN}|him|her) (his|her|their) (food|insulin|meds|pills|medicine)`,
		'(cat|dog|play@|because (she|he) (is allergic|had)|colic|teeth@|newborn|movie)'
	),
	rule(
		`${ANYBODY_NEAR_EN}('s| is| has| was| keeps?| kept| has been| have| had)? ((?!i~|and~|me~|my~)_ ){0,2}${HURTS} <>((my|our|the|his|her|their) )?((new|little|younger|own|older|big|baby|step|poor) )*${ANYBODY_NEAR_EN}~(?!'s)`,
		NOT_VIOLENCE
	),
	rule(
		any(
			`(my|our) <>(son|daughter|${PEERS_EN})('s <>(${GROWN_UPS_EN}|uncle|brother))? ((?!i~)_ ){0,5}(slaps?|kicks?|beats?|locked|locks?|hits?|touches|touched|punched|abuses?) (him|her|them)`,
			`(${PEERS_EN})%(teacher|coach|uncle|${GROWN_UPS_EN}) <3>(gets?|climbs?|comes?) (in|into) (his|her|their) (bed|room)`,
			`(she|somebody|step ?dad|uncle|teacher|coach|he|babysitter|care ?worker|carer|nurse|brother|cousin|grandpa|dad) (at (_ ){1,3})?(may be|'s|might be|keeps?|is) <>(touching|abusing|hitting|beating|hurting|molesting) (his|her|my|our|the) <>(son|daughter|kids?|baby|brother|sister|grandpa|grandmother|cousin|niece|nephew|grandma|grandfather|mum|dad|friend)`,
			`(${PEERS_EN})%black eye%(again|fell|says?|husband|boyfriend|stairs|door)`
		),
		`${NO_HARM}`
	)
];
