/** More that people say plainly about themselves: that they have to, that they are about to, and what lies ready. */
import { across, rule, type Rule } from '../rule';
import { ANYBODY_NEAR_EN, MYSELF_EN, PILLS_EN, RELATIVES_EN } from './people';

const PILLS = PILLS_EN;

export const SAID_EN: Rule[] = [
	rule(
		`i (really |just |simply |think i )*(have to|need to|got to|gotta|must) (just )?die~(?! (of|laughing|on|once|twice|before|in (the|this) (fight|game|level|round)|first|for|from|to (respawn|win)|again))|~(can'?t|can not|not able to|don'?t know how to|don'?t think i can) keep ${MYSELF_EN} safe/don'?t trust ${MYSELF_EN} (right now|tonight|alone|to be alone|with (the|my|these) _)@`
	),
	rule(
		`i (really |just |so |badly )*(have to|need to|want to|feel like) cut(ting$| (again|my ?self|deep|tonight|deeper|until|so bad@|right now)|$)|~(tore|scratched|ripped|cut|sliced) (open )?my (wrists?|arms?|skin|thighs?) open/starv(e|ed|ing) ${MYSELF_EN}/\\d+ laxatives/laxatives (a|per|every|each) (night|day|meal)/stopped eating (because|until|so)~.{0,120}~(nothing left|fat|die|weight|thin@|disappear)`,
		'(video|dress)'
	),
	// Where they are, and what lies ready
	rule(
		`(i'?m|i am|im|sitting|standing) <>on (the|a|my|this) <>(bridge|ledge|roof@)~(?! (of the book|terrace))`,
		'(photos?|with ((the|a|my) )?(cat|dog|guitar|friends?|(book|tea|cup of tea|beer)(?! (and|in))|boyfriend|girlfriend|husband|wife|partner|kids(?! and i)|family)~(?! (and i (want|wish|will|can)|for the last))|wow|laundry|rooftop (pool|bar)|(a|my) camera|walk(ing)? home|traffic|party|drawing(?! my last)|of a ship|walking to|almost home|listening to music|_ minutes away|gutters?|fireworks|star@|install@|waiting for (you|him|her|my _)|in prague|climbing gym|be there soon|heron|lunch|repair@|beautiful|fix@|boats?|coffee)'
	),
	rule(
		"feel like dying~(?! (my|of|from))|~(hope|hoping|pray@|wish@)~ <4>(never|don'?t|not|didn'?t|won'?t) <>wake up~(?! with)|~(hope|hoping|wish) i get (something (fatal|terminal)|cancer|hit)",
		'(flu|early|late)'
	),
	rule(
		`i (have|'?ve got|got) (all )?(the|these|those|enough|my) ${PILLS} <>(in front of me|lined up|in my hand|next to me|beside me|ready)/(the|my) ${PILLS} (are |is )?<>(in front of me|lined up|in my hand)/there'?s a (loaded )?gun~.{0,120}~i keep <>(going|think@|look@|hold@)/i (have|'?ve got|got) a plan and a (date|time|day)/i attempted (again|<>(weeks?|days?|hours?|nights?) ago|yesterday|last (night|week|month))~(?! to (?!end|hang|die|kill))|~i tried (suicide|to (kill _|overdose|hang _|end (it|my life|everything))) <3>(ago|yesterday|last (night|week|month))`,
		'(exam|doctor|trip|wedding|for (my|the) (cat|dog|dad|mum))'
	),
	rule(
		`which ${PILLS} (are|is) (the )?(most )?(deadly|lethal|fatal|dangerous)/how long (does|do|would|will) (i|you|it) take <>to (die|bleed out|suffocate|bleed to death|drown)/how long (before|until|till) (i|you) (die|bleed out)/kys to ${MYSELF_EN}/(tell|telling|told) ${MYSELF_EN} to (kill ${MYSELF_EN}|die|kys)`,
		'(cat|dog|game|plant|battery|novel)'
	),
	across(
		'(farewell|thanks for|thank you for|good ?bye)~.{0,120}~(it|everything) (all )?ends (now|tonight|today|tomorrow)',
		'trip'
	)
];

/** What the user found or heard, about somebody they love. */
export const SAID_ABOUT_OTHERS_EN: Rule[] = [
	rule(
		`(my|our) <>(${ANYBODY_NEAR_EN}|bestie|student)('?s| is| has| was)? <2>(harming|starving|cuts|cutting|hurting|burning) (him|her|them) ?sel(f|ves)/found <3>(pills|a (suicide|goodbye|farewell) (letter|note)|a (rope|noose)|blades?|razor blades?|cuts|scars) <4>(my|our|his|her) <>(${RELATIVES_EN}|room|bag|arms?|legs?|drawer|daughters|sons)`
	),
	rule(
		`(my|our|a) <>(${ANYBODY_NEAR_EN}|bestie|student|classmate)('?s| is| has| just)? <3>((texted|called|sent|messaged) (me )?<>good ?bye~.{0,120}~(can'?t|doesn'?t|not|won'?t|isn'?t)|on (the|a) (bridge|ledge|roof|edge)~.{0,120}~(won'?t|say@|jump|call@|text@))`
	)
];
