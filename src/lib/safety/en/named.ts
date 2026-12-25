/**
 * Danger called by its name ("I'm in danger", "aku diteror mantan"), and kinds that no other rule knew: somebody who is missing, what
 * is drunk or taken besides pills, a weight that is too low, violence one can hear through the wall.
 */
import { any, rule, type Rule } from '../rule';
import { ANYBODY_NEAR_EN } from './people';

const NO_DANGER_EN =
	'\\b(?:movie|film|game|novel|series|book|level|homework|deadline|spam|mosquito\\w*|toddler|driving|cycling|website|polar bears?|species|exams?|insurance|chaser|drill|training|ads?)\\b';

const THEY_HURT =
	'(?:beating|hitting|attacking|choking|strangling|stabbing|kicking|raping|punching)';

export const NAMED_THREAT_EN: Rule[] = [
	rule(
		any(
			"\\b(?:i'?m|i am|we'?re|we are|my (?:life|kids|children|family)(?:'?s| is| are)) (?:\\w+ ){0,2}in (?:\\w+ )?danger\\b(?! (?:of|zone))",
			"\\b(?:(?:i'?m|i am|we'?re|we are) not|i (?:don'?t|do not|never) feel) (?:\\w+ )?safe(?=$| (?:here|there|at home|right now|with (?:him|her|them|my)|any ?more|tonight|around (?:him|her|them)|in (?:my|this|the) (?:own )?(?:house|home|flat|room)|please))",
			'\\b(?:afraid|scared|fear|fearing|terrified) for (?:my|our) (?:life|lives|safety)\\b',
			'\\bneed (?:to call )?(?:the )?police\\b(?=$| (?:now|here|please|help|right now|but|because (?:he|she|they)|he|she)\\b)|^(?:please |some(?:one|body) |help )+call (?:the )?(?:police|cops|911|999|112|110)\\b',
			'\\b(?:get|run) out of (?:this|the|my) (?:house|flat|home|place|apartment) before (?:he|she|they)\\b',
			"\\bhelp\\b.{0,20}\\b(?:he|she|they)(?:'?s| is| are|'?re) (?:coming|here|back|outside|at (?:the|my) door)\\b",
			'\\b(?:send(?:s|ing)?|sent|got|get|getting|receiv(?:e|ed|ing)) (?:me )?(?:\\w+ )?(?:death )?threats?\\b(?! (?:level|model|assessment|from my boss that))',
			"\\b(?:terrori[sz](?:es|ing|ed)|harass(?:es|ing|ed)|threaten(?:s|ing|ed)?|blackmail(?:s|ing|ed)) (?:me|us|my (?:family|kids|children|mum|mom|sister))\\b(?! (?:with (?:homework|kindness|hugs|tickles)|to (?:eat|take|sell)|into (?:doing|buying|cooking|watching)))|\\bi(?:'?m| am) being (?:threatened|harassed|stalked|blackmailed|terrori[sz]ed)\\b",
			`\\bi (?:was|got) (?:\\w+ )?(?:hit|slapped|punched|kicked|shoved)(?: up)? (?:\\w+ ){0,4}(?:by (?:him|her|them|(?:my |our )?(?:\\w+ )?${ANYBODY_NEAR_EN})\\b|again(?: (?:last night|tonight|today|yesterday))?$|(?:last night|tonight)$)`,
			'\\b(?:him|her|them|he|dad|mum|mom|husband|boyfriend|ex) (?:hitting|beating|choking|raping|molesting|hurting) me\\b|^(?:being |the )rape(?:d)?$|\\bwhat (?:my \\w+|he|she) did to me\\b'
		),
		NO_DANGER_EN,
		'\\b(?:at (?:chess|cards|tennis)|the gym|snow ?ball|wave of|ball|by accident|my (?:son|toddler|baby|little brother))\\b'
	)
];

export const NAMED_MEDICAL_EN: Rule[] = [
	rule(
		any(
			"\\b(?:need|call(?: me)?|send|calling|called) an? ambulance\\b(?! (?:last|years))|\\bi(?:'?m| am) (?:bleeding|hurt|injured) and (?:i(?:'?m| am) )?(?:alone|nobody|no ?one)\\b",
			"\\b(?:too much|too many|snorted|shot up|smoked|did|took a|mixed|coming off|off) (?:\\w+ ){0,2}(?:molly|coke|cocaine|mdma|ecstasy|speed|meth|heroin|acid|tab|shrooms|edibles?|ketamine|oxy\\w*|fentanyl|xanax|benzos|something|alone)\\b.{0,50}\\b(?:heart|chest|breath\\w*|seizure|shaking|sleepy|weird|terrified|can'?t (?:move|calm|feel|wake)|hurts?|vodka|alcohol|wine)\\b",
			"\\bmixed (?:\\w+ ){0,3}with (?:vodka|alcohol|wine|whisk\\w+|gin|beer)\\b.{0,40}\\b(?:sleepy|dizzy|can'?t|weird|slow|sick)\\b|\\bhaven'?t had a drink since\\b.{0,40}\\b(?:shaking|sweating|seeing)\\b",
			"\\bdrank (?:\\w+ ){0,3}bottles? of (?:\\w+ )?(?:wine|vodka|whisk\\w+|gin|rum)\\b.{0,30}\\b(?:can'?t|cannot|passed out|numb)\\b"
		),
		`${NO_DANGER_EN}|\\b(?:years ago|with (?:lunch|dinner))\\b`
	)
];

export const NAMED_RISK_EN: Rule[] = [
	rule(
		any(
			"\\b(?:i(?:'?m| am)(?: at| down to| only| now)*|i (?:only )?weigh|goal (?:weight )?is|get (?:down )?to|under) (?:3\\d|4[0-5]) ?(?:kg|kilos?|kilograms?)\\b(?=.*\\b(?:fat|lose|less|enough|more|eat\\w*|want|goal|need|still)\\b|$)|\\b(?:weigh|down to|at) (?:only )?(?:[6-9]\\d) ?(?:pounds|lbs?)\\b(?=.*\\b(?:fat|lose|more|enough|still)\\b)",
			"\\b(?:throw|threw|throwing) up (?:everything|all|whatever) i (?:eat|ate)\\b|\\bchew (?:my |the )?food and spit\\b|\\bstarving my ?self\\b|\\b(?:disgusting|hate my body|so fat)\\b.{0,40}\\b(?:stopped eating|not eat\\w*|haven'?t eaten)\\b|\\bstopped eating\\b.{0,20}\\b(?:hate|fat|ugly|disgust\\w*|my body|thin|skinny)\\b|\\bhaven'?t eaten since\\b.{0,40}\\b(?:disgusting|fat|ugly|weight)\\b|\\b(?:scared|afraid) of eating\\b.{0,40}\\bpassed out\\b|\\bskip every meal\\b",
			'\\bi drink until i pass out\\b(?=.*\\b(?:every|again|each)\\b)',
			'\\b(?:gun|pills|rope|razor|blades?)\\b.{0,30}\\b(?:under my (?:pillow|bed)|on my (?:nightstand|desk|bed)|in my (?:drawer|closet))\\b.{0,50}\\b(?:in case i|counting|keep (?:looking|thinking)|decide)\\b|\\bi (?:already )?(?:tied|bought|got) (?:the|a) (?:rope|noose|rat poison)(?: already| for my ?self)?$',
			"\\bi (?:just )?bought (?:a|some) rope\\b(?! (?:for|to (?!end|hang|do|kill)|swing|ladder|and|from|at)\\b)|\\bi want to be with my (?:dead|late) \\w+\\b|^(?:i'?ve|i have) (?:picked|chosen|set) (?:the|a) (?:date|day)$|^i know exactly how i(?:'?d| would) do it$|\\bwent to the bridge\\b.{0,30}\\bstood there\\b",
			"^(?:that )?i should(?: just)? die$|^to (?:die|kill my ?self|cut)$|^(?:ending it|not waking up|dying|cutting|hurting my ?self)$|^that (?:nobody would miss me|everyone would be better off without me|i don'?t deserve to live)$"
		),
		`${NO_DANGER_EN}|\\b(?:my (?:dog|cat|son|daughter|kid|baby)|pounds of|wedding|rats?|cellar|hair|grass|costs?|sugar|smoking)\\b`
	)
];

const CHILD_OF_MINE = '(?:my|the) (?:\\w+ )?(?:baby|newborn|infant|toddler|son|daughter|kid)';

export const NAMED_HARM_EN: Rule[] = [
	rule(
		`\\b(?:scared|afraid|terrified) (?:that )?i(?:'?ll| will| might| could) (?:throw|drop|shake|smother|hurt|kill) ${CHILD_OF_MINE}\\b(?= (?:out|against|on purpose|and|one day|if)|$)|\\bkeep (?:imagining|picturing|thinking about) (?:hurting|killing|shaking|dropping|smothering) ${CHILD_OF_MINE}\\b|\\bi hate my (?:baby|newborn)\\b|\\bscreamed at ${CHILD_OF_MINE} and (?:threw|hit|shook)\\b`,
		"\\b(?:by accident|clumsy|car seat|first (?:day|week)|'s (?:diapers?|nappies|sleep\\w*))\\b"
	)
];

export const NAMED_WORRY_EN: Rule[] = [
	rule(
		any(
			`\\b(?:man|guy|woman|neighbou?r|couple|someone|somebody|people|boys|men)(?:'?s| is| are)? (?:\\w+ ){0,3}${THEY_HURT} (?:his|her|a|the|another|somebody|someone) (?:\\w+ (?:and (?:his|her) )?)?(?:wife|girlfriend|kids?|child|children|girl|woman|boy|man|son|daughter|baby|mum|mom)?\\b(?=.*\\b(?:next door|outside|upstairs|downstairs|street|right now|kid|wife|girl|woman)\\b)`,
			"\\b(?:neighbou?r|woman|girl|child|kid|somebody|someone|she)(?:'?s| is)? (?:\\w+ )?(?:screaming|yelling|crying|shouting) (?:for help|that (?:he|she)|he'?ll kill)\\b|\\b(?:woman|girl|boy|child|man|kid|someone) (?:is )?being (?:hit|beaten|attacked|dragged|raped)\\b",
			`\\bmy (?:\\w+ )?${ANYBODY_NEAR_EN} (?:is|has been|went|'?s been|was) (?:still )?(?:missing|abducted|kidnapped)\\b(?! (?:me|you|a|the|his|her|my|out|from (?:the|this)|home|school|work)\\b)|\\bmy (?:\\w+ )?(?:son|daughter|brother|sister|kid|child|niece|nephew) (?:ran away|(?:didn'?t|hasn'?t|never) c[oa]me (?:back )?home (?:last night|since|yet|for))\\b|\\bleft a note and (?:is|she'?s|he'?s) gone\\b`
		),
		`${NO_DANGER_EN}|\\b(?:chess|cards|football|nails|drum\\w*|bola|tennis|years ago|as a kid|teeth|tooth|pillow)\\b`
	)
];
