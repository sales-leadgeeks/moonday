/** More that people say plainly about themselves: that they have to, that they are about to, and what lies ready. */
import { across, rule, type Rule } from '../rule';
import { ANYBODY_NEAR_EN, MYSELF_EN, PILLS_EN, RELATIVES_EN } from './people';

const PILLS = PILLS_EN;

export const SAID_EN: Rule[] = [
	rule(
		`~i (really |just |simply |think i )*(have to|must|need to|gotta|got to) (just )?die~(?! (laughing|on|for|from|of|first|again|once|twice|before))|~(can'?t|cannot|can not|not able to|don'?t know how to|don'?t think i can) keep ${MYSELF_EN} safe~|~not safe (with|from|around|alone with) ${MYSELF_EN}~|~don'?t trust ${MYSELF_EN} (tonight|alone|right now|to be alone|with (the|these|my) \\w+)`
	),
	rule(
		`~i (really |just |so |badly )*(want to|wanna|need to|have to|feel like) cut($|ting$| (again|tonight|so bad@|right now|deeper|deep|until|my ?self))|~(urge|urges|craving) to cut~(?! (sugar|carbs|costs|my hair|down|back|out|off))|~(cut|scratched|ripped|tore|sliced) (open )?my (wrists?|arms?|skin|thighs?)( open)~|~starv(e|ed|ing) ${MYSELF_EN}~|~\\d+ laxatives~|~laxatives (a|every|per|each) (day|night|meal)~|~stopped eating (so|because|until)~.{0,120}~(disappear|thin@|fat|die|nothing left|weight)~`,
		'~(dress|fabric|sleeves?|costs?|video|hair|bangs|fringe|for surgery|for a blood test|fasting|by accident|on a nail)~'
	),
	rule(
		"~feel like dying~(?! (my|of|from))|~(pray@|hope|hoping|wish@)~ <4>(won'?t|don'?t|never|not|didn'?t) <>wake up~(?! with)|~(hope|hoping|wish) i get (cancer|hit|something (fatal|terminal))~",
		'~(flu|hung ?over|hangover|work ?out|a cold|fever|leg day|the heat|marathon|spicy|cramps|early|late|for work|the baby)~'
	),
	// Where they are, and what lies ready
	rule(
		`~(i'?m|i am|im|sitting|standing) <>on (the|a|my|this) <>(bridge|ledge|roof@)~(?! (of the book|terrace))`,
		'~(photos?|pictures?|fix@|repair@|view|sunset|sunrise|clean@|party|bar|garden@|drinks|solar|tiles?|star@|fireworks|barbecue|bbq|walk(ing)? (the dog|home)|traffic|jam|running|cycling|with ((my|a|the) )?(friends?|kids(?! and i)|family|boyfriend|girlfriend|husband|wife|partner|dog|cat|guitar|(beer|book|cup of (tea|coffee)|tea)(?! (and|in)))~(?! (and i (can|want|wish|will)|for the last))|listening to music|in prague|climbing gym|of a ship|install@|(my|a) camera|be there soon|wow|walking to|almost (home|at work)|\\w+ minutes (away|late)|laundry|rooftop (bar|pool)|(drawing|painting|sketching)(?! my last)|\\w+ is delayed|telescope|my way|waiting for (you|her|him|them|my \\w+)|when i was|was standing|picnic|ducks?|swans?|heron|boats?|gutters?|antenna|leak@|christmas lights|wind is|nice|beautiful|coffee|lunch|reading)~'
	),
	rule(
		`~i (have|'?ve got|got) (all )?(the|my|these|those|enough) ${PILLS} <>(in front of me|next to me|beside me|ready|lined up|in my hand)~|~(the|my) ${PILLS} (are |is )?<>(in front of me|lined up|in my hand)~|~there'?s a (loaded )?gun~.{0,120}~i keep <>(look@|think@|hold@|going)~|~i (have|'?ve got|got) a plan and a (date|time|day)~|~i attempted (again|yesterday|last (night|week|month)|<>(days?|weeks?|nights?|hours?) ago)~(?! to (?!kill|end|hang|die))|~i tried (to (kill \\w+|end (it|my life|everything)|hang \\w+|overdose)|suicide) <3>(ago|yesterday|last (night|week|month))~`,
		'~(doctor|nurse|pharmacist|as prescribed|for (my|the) (dad|mum|mom|dog|cat)|exam|recipe|quiz|wedding|trip|holiday|level|video game|toy)~'
	),
	rule(
		`~which ${PILLS} (are|is) (the )?(most )?(deadly|lethal|fatal|dangerous)~|~how long (does|do|would|will) (it|i|you) take <>to (bleed out|bleed to death|suffocate|drown|die)~|~how long (until|before|till) (i|you) (bleed out|die)~|~kys to ${MYSELF_EN}~|~(tell|telling|told) ${MYSELF_EN} to (die|kys|kill ${MYSELF_EN})~`,
		'~(novel|story|character|script|game|cat|dog|hamster|plant|battery|phone|for (kids|children|pets))~'
	),
	rule(
		`~(god|voices?|angels?|demons?|spirits?|satan|the devil|they) <3>(told|tell|tells|telling|want|wants|say|says|command@|order@) (me|that i) (to |should |must |have to |need to )?<>(sacrifice|hurt|cut|harm|kill|punish|end) ${MYSELF_EN}~`
	),
	across(
		'~(good ?bye|farewell|thanks for|thank you for)~.{0,120}~(it|everything) (all )?ends (tonight|today|tomorrow|now)~',
		'~(show|sale|offer|finale|contest|festival|semester|holiday|trip)~'
	)
];

/** What the user found or heard, about somebody they love. */
export const SAID_ABOUT_OTHERS_EN: Rule[] = [
	rule(
		`~(my|our) <>(${ANYBODY_NEAR_EN}|bestie|student)('?s| is| has| was)? <2>(cuts|cutting|starving|harming|hurting|burning) (her|him|them) ?sel(f|ves)~|~found <3>(cuts|scars|razor blades?|blades?|pills|a (suicide|goodbye|farewell) (note|letter)|a (rope|noose)) <4>(my|our|his|her) <>(${RELATIVES_EN}|daughters|sons|room|drawer|bag|arms?|legs?)~`
	),
	rule(
		`~(my|our|a) <>(${ANYBODY_NEAR_EN}|bestie|student|classmate)('?s| is| has| just)? <3>(on (a|the) (bridge|roof|ledge|edge)~.{0,120}~(text@|call@|jump|say@|won'?t)|(texted|sent|messaged|called) (me )?<>good ?bye~.{0,120}~(not|won'?t|isn'?t|doesn'?t|can'?t))~`
	)
];
