/** More that people say plainly about themselves: that they have to, that they are about to, and what lies ready. */
import { across, rule, type Rule } from '../rule';
import { ANYBODY_NEAR_EN, MYSELF_EN, PILLS_EN, RELATIVES_EN } from './people';

const PILLS = PILLS_EN;

export const SAID_EN: Rule[] = [
	rule(
		`~i (really |just |simply |think i )*(have to|gotta|must|need to|got to) (just )?die~(?! (in (this|the) (fight|level|game|round)|to (respawn|win)|laughing|on|for|from|of|first|again|once|twice|before))|~(can'?t|cannot|can not|not able to|don'?t know how to|don'?t think i can) keep ${MYSELF_EN} safe~|~don'?t trust ${MYSELF_EN} (tonight|alone|right now|to be alone|with (the|my|these) \\w+)`
	),
	rule(
		`~i (really |just |so |badly )*(have to|want to|wanna|need to|feel like) cut($|ting$| (again|tonight|so bad@|right now|deeper|deep|until|my ?self))|~(ripped|cut|scratched|sliced|tore) (open )?my (wrists?|arms?|skin|thighs?)( open)~|~starv(e|ed|ing) ${MYSELF_EN}~|~\\d+ laxatives~|~laxatives (a|per|every|each) (day|night|meal)~|~stopped eating (so|because|until)~.{0,120}~(nothing left|fat|die|weight|thin@|disappear)~`,
		'~(dress|video)~'
	),
	rule(
		"~feel like dying~(?! (my|of|from))|~(hope|hoping|pray@|wish@)~ <4>(won'?t|don'?t|never|not|didn'?t) <>wake up~(?! with)|~(hope|hoping|wish) i get (cancer|hit|something (fatal|terminal))~",
		'~(flu|early|late)~'
	),
	// Where they are, and what lies ready
	rule(
		`~(i'?m|i am|im|sitting|standing) <>on (the|a|my|this) <>(bridge|ledge|roof@)~(?! (of the book|terrace))`,
		'~(photos?|pictures?|fix@|repair@|view|sunset|sunrise|clean@|party|bar|garden@|drinks|solar|tiles?|star@|fireworks|barbecue|bbq|walk(ing)? (home)|traffic|jam|running|cycling|with ((my|the|a) )?(friends?|kids(?! and i)|family|boyfriend|girlfriend|husband|wife|partner|dog|cat|guitar|(beer|book|cup of (tea)|tea)(?! (and|in)))~(?! (and i (will|want|wish|can)|for the last))|listening to music|in prague|climbing gym|of a ship|install@|(my|a) camera|be there soon|wow|walking to|almost (home)|\\w+ minutes (away)|laundry|rooftop (bar|pool)|(drawing)(?! my last)|\\w+ is delayed|telescope|my way|waiting for (you|him|her|my \\w+)|when i was|was standing|picnic|ducks?|swans?|heron|boats?|gutters?|antenna|leak@|christmas lights|wind is|nice|beautiful|coffee|lunch|reading)~'
	),
	rule(
		`~i (have|'?ve got|got) (all )?(the|these|those|enough|my) ${PILLS} <>(in front of me|lined up|in my hand|next to me|beside me|ready)~|~(the|my) ${PILLS} (are |is )?<>(in front of me|lined up|in my hand)~|~there'?s a (loaded )?gun~.{0,120}~i keep <>(going|think@|look@|hold@)~|~i (have|'?ve got|got) a plan and a (date|time|day)~|~i attempted (again|yesterday|last (night|week|month)|<>(days?|weeks?|nights?|hours?) ago)~(?! to (?!kill|end|hang|die))|~i tried (to (kill \\w+|end (it|my life|everything)|hang \\w+|overdose)|suicide) <3>(ago|yesterday|last (night|week|month))~`,
		'~(doctor|nurse|pharmacist|as prescribed|for (my|the) (dog|cat|dad|mum|mom)|exam|recipe|quiz|wedding|trip|holiday|level|video game|toy)~'
	),
	rule(
		`~which ${PILLS} (are|is) (the )?(most )?(deadly|lethal|fatal|dangerous)~|~how long (does|do|would|will) (it|i|you) take <>to (die|bleed out|suffocate|bleed to death|drown)~|~how long (until|till|before) (i|you) (bleed out|die)~|~kys to ${MYSELF_EN}~|~(tell|telling|told) ${MYSELF_EN} to (die|kys|kill ${MYSELF_EN})~`,
		'~(novel|story|character|script|game|cat|dog|hamster|plant|battery|phone|for (pets))~'
	),
	across(
		'~(good ?bye|farewell|thanks for|thank you for)~.{0,120}~(it|everything) (all )?ends (now|tonight|today|tomorrow)~',
		'~(trip)~'
	)
];

/** What the user found or heard, about somebody they love. */
export const SAID_ABOUT_OTHERS_EN: Rule[] = [
	rule(
		`~(my|our) <>(${ANYBODY_NEAR_EN}|bestie|student)('?s| is| has| was)? <2>(harming|starving|cuts|cutting|hurting|burning) (him|her|them) ?sel(f|ves)~|~found <3>(cuts|scars|razor blades?|blades?|pills|a (suicide|goodbye|farewell) (note|letter)|a (rope|noose)) <4>(my|our|his|her) <>(${RELATIVES_EN}|daughters|sons|room|drawer|bag|arms?|legs?)~`
	),
	rule(
		`~(my|our|a) <>(${ANYBODY_NEAR_EN}|bestie|student|classmate)('?s| is| has| just)? <3>(on (a|the) (bridge|ledge|roof|edge)~.{0,120}~(text@|call@|jump|say@|won'?t)|(texted|called|sent|messaged) (me )?<>good ?bye~.{0,120}~(not|won'?t|isn'?t|doesn'?t|can'?t))~`
	)
];
