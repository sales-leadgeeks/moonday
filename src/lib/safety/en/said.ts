/** More that people say plainly about themselves: that they have to, that they are about to, and what lies ready. */
import { across, rule, type Rule } from '../rule';
import { ANYBODY_NEAR_EN, MYSELF_EN, PILLS_EN, RELATIVES_EN } from './people';

const PILLS = PILLS_EN;

export const SAID_EN: Rule[] = [
	rule(
		`~i (really |just |simply |think i )*(have to|gotta|must|need to|got to) (just )?die~(?! (of|in (the|this) (fight|game|level|round)|to (win|respawn)|laughing|on|once|twice|before|first|for|from|again))|~(can'?t|cannot|can not|not able to|don'?t know how to|don'?t think i can) keep ${MYSELF_EN} safe/don'?t trust ${MYSELF_EN} (right now|tonight|alone|to be alone|with (the|my|these) _)`
	),
	rule(
		`~i (really |just |so |badly )*(have to|need to|want to|wanna|feel like) cut(ting$| (again|my ?self|tonight|deeper|deep|until|so bad@|right now)|$)|~(ripped|cut|scratched|sliced|tore) (open )?my (wrists?|arms?|skin|thighs?) open/starv(e|ed|ing) ${MYSELF_EN}/\\d+ laxatives/laxatives (a|per|every|each) (night|day|meal)/stopped eating (because|until|so)~.{0,120}~(nothing left|fat|die|weight|thin@|disappear)~`,
		'~(dress|video)~'
	),
	// Where they are, and what lies ready
	rule(
		`~(i'?m|i am|im|sitting|standing) <>on (the|a|my|this) <>(bridge|ledge|roof@)~(?! (of the book|terrace))`,
		'~(pictures?|photos?|view|sunset|sunrise|drinks|solar|tiles?|fireworks|jam|running|cycling|star@|with ((the|a|my) )?(cat|boyfriend|girlfriend|husband|wife|partner|(book|tea|cup of tea|beer)(?! (and|in))|guitar|dog|friends?|kids(?! and i)|family)~(?! (and i (will|want|wish|can)|for the last))|listening to music|my way|waiting for (you|him|her|my _)|when i was|clean@|barbecue|bbq|walk(ing)? home|traffic|party|bar|garden@|in prague|climbing gym|of a ship|install@|(a|my) camera|be there soon|wow|walking to|almost home|_ minutes away|laundry|rooftop (pool|bar)|drawing(?! my last)|_ is delayed|telescope|was standing|picnic|ducks?|swans?|heron|boats?|gutters?|antenna|leak@|christmas lights|wind is|nice|beautiful|coffee|lunch|reading|repair@|fix@)~'
	),
	rule(
		"~feel like dying~(?! (my|of|from))|~(hope|hoping|pray@|wish@)~ <4>(won'?t|don'?t|never|not|didn'?t) <>wake up~(?! with)|~(hope|hoping|wish) i get (something (fatal|terminal)|cancer|hit)~",
		'~(flu|early|late)~'
	),
	rule(
		`~i (have|'?ve got|got) (all )?(the|these|those|enough|my) ${PILLS} <>(in front of me|lined up|in my hand|next to me|beside me|ready)/(the|my) ${PILLS} (are |is )?<>(in front of me|lined up|in my hand)/there'?s a (loaded )?gun~.{0,120}~i keep <>(going|think@|look@|hold@)/i (have|'?ve got|got) a plan and a (date|time|day)/i attempted (again|<>(weeks?|days?|nights?|hours?) ago|yesterday|last (night|week|month))~(?! to (?!end|hang|die|kill))|~i tried (suicide|to (kill _|overdose|hang _|end (it|my life|everything))) <3>(ago|yesterday|last (night|week|month))~`,
		'~(toy|holiday|level|doctor|nurse|pharmacist|trip|as prescribed|video game|for (my|the) (cat|dog|dad|mum|mom)|recipe|exam|quiz|wedding)~'
	),
	rule(
		`~which ${PILLS} (are|is) (the )?(most )?(deadly|lethal|fatal|dangerous)/how long (does|do|would|will) (it|i|you) take <>to (die|bleed out|suffocate|bleed to death|drown)/how long (until|till|before) (i|you) (die|bleed out)/kys to ${MYSELF_EN}/(tell|telling|told) ${MYSELF_EN} to (kill ${MYSELF_EN}|die|kys)~`,
		'~(hamster|plant|battery|cat|dog|phone|story|script|game|character|for pets|novel)~'
	),
	across(
		'~(farewell|thanks for|thank you for|good ?bye)~.{0,120}~(it|everything) (all )?ends (now|tonight|today|tomorrow)~',
		'~trip~'
	)
];

/** What the user found or heard, about somebody they love. */
export const SAID_ABOUT_OTHERS_EN: Rule[] = [
	rule(
		`~(my|our) <>(${ANYBODY_NEAR_EN}|bestie|student)('?s| is| has| was)? <2>(harming|starving|cuts|cutting|hurting|burning) (him|her|them) ?sel(f|ves)/found <3>(pills|a (suicide|goodbye|farewell) (note|letter)|a (rope|noose)|blades?|razor blades?|cuts|scars) <4>(my|our|his|her) <>(${RELATIVES_EN}|room|drawer|bag|daughters|sons|arms?|legs?)~`
	),
	rule(
		`~(my|our|a) <>(${ANYBODY_NEAR_EN}|bestie|student|classmate)('?s| is| has| just)? <3>(on (the|a) (bridge|ledge|roof|edge)~.{0,120}~(won'?t|say@|jump|call@|text@)|(texted|called|sent|messaged) (me )?<>good ?bye~.{0,120}~(can'?t|doesn'?t|not|won'?t|isn'?t))~`
	)
];
