/** More that people say plainly about themselves: that they have to, that they are about to, and what lies ready. */
import { across, rule, type Rule } from '../rule';
import { ANYBODY_NEAR_EN, MYSELF_EN, PILLS_EN, RELATIVES_EN } from './people';

const PILLS = PILLS_EN;

export const SAID_EN: Rule[] = [
	rule(
		`~i (really |just |simply |think i )*(have to|need to|got to|gotta|must) (just )?die~(?! (of|in (the|this) (fight|game|level|round)|laughing|on|once|twice|before|first|for|from|to (respawn|win)|again))|~(can'?t|can not|not able to|don'?t know how to|don'?t think i can) keep ${MYSELF_EN} safe/don'?t trust ${MYSELF_EN} (right now|tonight|alone|to be alone|with (the|my|these) _)`
	),
	rule(
		`~i (really |just |so |badly )*(have to|need to|want to|feel like) cut(ting$| (again|my ?self|deep|tonight|deeper|until|so bad@|right now)|$)|~(tore|scratched|ripped|cut|sliced) (open )?my (wrists?|arms?|skin|thighs?) open/starv(e|ed|ing) ${MYSELF_EN}/\\d+ laxatives/laxatives (a|per|every|each) (night|day|meal)/stopped eating (because|until|so)~.{0,120}~(nothing left|fat|die|weight|thin@|disappear)~`,
		'~(video|dress)~'
	),
	// Where they are, and what lies ready
	rule(
		`~(i'?m|i am|im|sitting|standing) <>on (the|a|my|this) <>(bridge|ledge|roof@)~(?! (of the book|terrace))`,
		'~(photos?|view|sunset|sunrise|drinks|solar|tiles?|with ((the|a|my) )?((book|tea|cup of tea|beer)(?! (in|and))|guitar|dog|friends?|cat|boyfriend|girlfriend|husband|wife|partner|kids(?! and i)|family)~(?! (and i (want|wish|will|can)|for the last))|listening to music|my way|when i was|wow|laundry|rooftop (pool|bar)|(a|my) camera|_ is delayed|telescope|was standing|picnic|walk(ing)? home|clean@|barbecue|bbq|traffic|party|drawing(?! my last)|of a ship|install@|garden@|bar|waiting for (you|him|her|my _)|in prague|climbing gym|be there soon|ducks?|swans?|heron|lunch|reading|repair@|walking to|almost home|_ minutes away|gutters?|antenna|fireworks|jam|running|cycling|star@|leak@|christmas lights|wind is|nice|beautiful|fix@|boats?|coffee)~'
	),
	rule(
		"~feel like dying~(?! (my|of|from))|~(hope|hoping|pray@|wish@)~ <4>(won'?t|don'?t|never|not|didn'?t) <>wake up~(?! with)|~(hope|hoping|wish) i get (something (fatal|terminal)|cancer|hit)~",
		'~(flu|early|late)~'
	),
	rule(
		`~i (have|'?ve got|got) (all )?(the|these|those|enough|my) ${PILLS} <>(in front of me|lined up|in my hand|next to me|beside me|ready)/(the|my) ${PILLS} (are |is )?<>(in front of me|lined up|in my hand)/there'?s a (loaded )?gun~.{0,120}~i keep <>(going|think@|look@|hold@)/i (have|'?ve got|got) a plan and a (date|time|day)/i attempted (again|<>(weeks?|days?|nights?|hours?) ago|yesterday|last (night|week|month))~(?! to (?!end|hang|die|kill))|~i tried (suicide|to (kill _|overdose|hang _|end (it|my life|everything))) <3>(ago|yesterday|last (night|week|month))~`,
		'~(toy|for (my|the) (cat|dog|dad|mum)|recipe|exam|quiz|holiday|level|doctor|nurse|pharmacist|trip|video game|wedding)~'
	),
	rule(
		`~which ${PILLS} (are|is) (the )?(most )?(deadly|lethal|fatal|dangerous)/how long (does|do|would|will) (i|you|it) take <>to (die|bleed out|suffocate|bleed to death|drown)/how long (before|until|till) (i|you) (die|bleed out)/kys to ${MYSELF_EN}/(tell|telling|told) ${MYSELF_EN} to (kill ${MYSELF_EN}|die|kys)~`,
		'~(hamster|plant|battery|novel|cat|dog|phone|script|story|game|character)~'
	),
	across(
		'~(farewell|thanks for|thank you for|good ?bye)~.{0,120}~(it|everything) (all )?ends (now|tonight|today|tomorrow)~',
		'~trip~'
	)
];

/** What the user found or heard, about somebody they love. */
export const SAID_ABOUT_OTHERS_EN: Rule[] = [
	rule(
		`~(my|our) <>(${ANYBODY_NEAR_EN}|bestie|student)('?s| is| has| was)? <2>(harming|starving|cuts|cutting|hurting|burning) (him|her|them) ?sel(f|ves)/found <3>(pills|a (suicide|goodbye|farewell) (letter|note)|a (rope|noose)|blades?|razor blades?|cuts|scars) <4>(my|our|his|her) <>(${RELATIVES_EN}|room|bag|arms?|legs?|drawer|daughters|sons)~`
	),
	rule(
		`~(my|our|a) <>(${ANYBODY_NEAR_EN}|bestie|student|classmate)('?s| is| has| just)? <3>((texted|called|sent|messaged) (me )?<>good ?bye~.{0,120}~(can'?t|doesn'?t|not|won'?t|isn'?t)|on (a|the) (bridge|ledge|roof|edge)~.{0,120}~(won'?t|say@|jump|call@|text@))~`
	)
];
