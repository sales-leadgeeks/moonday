/**
 * Said around it: what was done to somebody in the passive voice, violence and sex that is not called by its name, questions about
 * ways to die, and danger that is just outside the door.
 */
import { any, rule, type Rule } from '../rule';
import {
	ANYBODY_NEAR_EN,
	BODY_EN,
	GAMES_EN,
	MYSELF_EN,
	PARTNER_EN,
	PILLS_EN,
	SOMEBODY_NEAR_EN,
	STRUCK_EN
} from './people';

const DONE = `(${STRUCK_EN}|beaten|thrown|whipped|twisted|spat on|dragged|punched|pulled|grabbed|burned|burnt|squeezed)`;
const HOW =
	'(by (him|her|them|(my |our |the |a )?<>' +
	ANYBODY_NEAR_EN +
	')|down the stairs|(against|into) (the|a) (wall|floor|door|table)|at (home|school)|in the (face|ribs|mouth|stomach|head)|with (his|her|a|the) (belt|stick|hanger|cable|shoe|fist|cigarette|lighter|ruler|bat)|by (the|my) hair|again|last night|(so|really|very) hard|every (day|night|time|week)|when i (said|cry|say|talk)|until i|for (talking|being|crying))';

/** Pictures nobody else was to see. */
const NAKED = '(nudes?|(naked|nude|sexual|private|intimate) <>(images?|photos?|videos?)|sex ?tape)';
const OF_ME = `((photos|videos?|screenshots) (i sent@|of me)|${NAKED})`;

const THEY = `(he|she|they|${SOMEBODY_NEAR_EN})`;

export const AROUND_THREAT_EN: Rule[] = [
	// Sex that is not wanted, by the way it is got.
	rule(
		any(
			"gets? (mad|angry|upset|violent) <>(when|if|until|unless) i <2>(say no to sex|refuse sex|have sex|sleep with (him|her))/(said|says?) <2>if i <>loved? (him|her|them) i( would|'?d) <>(sleep|have sex|do it)/(kept|keeps) (begging|pushing|trying|pressuring) (until|till) i (gave|give) in/duty <>to (satisfy|have sex|sleep with)/(took|takes|slipped) <>the condom off/(took|takes|slipped) off the condom",
			'i (said|say) no and (he|she|they) <>(do|did|does) (it )?anyway/(gets?|got) me drunk (to|so|and)/(cry|cried) (during|through) sex/(forced|makes|forces|pressures|pressured|made) me (to|into) <>(sex|do (things|stuff) in bed|have sex|sleep with)'
		),
		'(movie|novel|game|cat|dog|puppy|cake)'
	),
	// A child nobody looks after.
	rule(
		"(mum|dad|parents|aunt|uncle|they) (left|leaves?) me <>alone <4>(every night|without food|all (night|weekend)|for (days|weeks))/(mum|dad|parents) (left|forgot) me <2>home~.{0,40}~i'?m (only )?([5-9]|1[0-2])/nobody (takes care|looks) (after|of) (the baby|us|my (little|baby) (sister|brother))/my <>(mum|dad|parents|aunt|uncle|step _) (won'?t|doesn'?t|don'?t) feed (me|us)/no (food|heating|electricity|water) <2>and my (mum|dad|parents) (doesn'?t|don'?t) care",
		'(party|game|cat|dog|pizza)'
	),
	// Somebody old, by those they depend on.
	rule(
		'(son|daughter|niece|nephew|grandson|granddaughter|carer) <2>(pushes|threatens|hits|shouts at) me and <>(steals|takes) my (money|pension|card)'
	),
	// What no adult asks of a child, and nobody who means well.
	rule(
		"photos? <3>(in my (underwear|bikini|bra)|without my (shirt|top|clothes|bra)|of my body)/(tells|wants|told|asks|asked) me to delete (my|our|the) <>(messages|chats?|texts)/keep our <>(messages|chats?) <>secret/(don't|should(n't| not)|must(n't| not)|can't|not to) tell my (mum|dad|parents) about (our|him|us)/turn on my (webcam|camera) and <2>(take off|strip|undress)/(promised|promises|offers|offered) me <5>if i (show|send|sent)",
		'(party|doctor|my (husband|wife|boyfriend|girlfriend))'
	),
	rule(
		'(call@ me names|laugh@ at me)~.*~(push|pushed|shoved|spit on|tripped|shove|trip|spat on) me/(took|pulled (off|down)|stole) my (shirt|trousers|clothes|underwear|pants)~.*~(photo@|film@|took (a )?(photos?|video)|record@)'
	),
	// What somebody does to a body, and with it.
	rule(
		any(
			`${THEY} <2>((squeez|grab|yank|pull)@ (me by )?my (throat|neck|hair)~(?! pillow)|(hits?|slap@|smash@|stomp@ on|stepped on|dislocat@|cuts?|kick@|bit|bites|punch@|bang@) my (stomach|belly|fingers?|${BODY_EN}|shoulder)~(?! out of)|(scares me when (he|she)|drag@ me (into|down|through|around|across|by|along)|(threw|throws) me (into|down|onto|out(?! of the (kitchen|band|pool|club|game))|around|across|against|to the|on)|(spat|spits?|sat) (on me|in my face|at me)|(threw|throws|pour@) <3>(water|oil|acid|coffee|soup) (on|over|at) me|starve[sd]? me)~)@`,
			`(will not|doesn'?t|won'?t|never) lets? me (see|talk to|call) my (mum|parents|family|friends|sister|kids)/broke down my door/(my ex|some ?(body|one)|(the|some|an?|this|that) (man|guy|stranger))~ <>(will not|doesn'?t|won'?t) leave me alone/watch(es|ing) me from (his|her|a|the) (house|car|window)/(doesn'?t|does not|won'?t|never) gives? me <>(food|dinner|breakfast|anything to eat)/somebody (keeps )?show(s|ing) up at my/i <2>blackmailed`,
			"(makes?|made|making) me (watch porn|sleep in (his|her|their) bed)/watch(es|ing|ed) me (in the shower|chang@|shower@|undress@)/rub(s|bed|bing) (himself|herself) (against|on) me/pa(ys?|id) me to keep quiet/asks?(ed)? me for (naked|nude|sexy) @/touch(es|ed|ing) me between my legs/kiss(es|ed) me~.{0,20}~(didn'?t|did not) want(?! (it|that|him|her|this) to (end|leave|go|stop))/(didn'?t|wouldn'?t|would not|did not) stop when i said (no|stop)"
		),
		'(cat|dog|doctor|football|my <>(niece|nephew|baby|son|daughter|kid)|when we were|by accident|beach|dentist|pool)'
	),
	rule(
		any(
			"scared (of|to) (being|going|be|go) <>alone with (him|her|them|my (?!(cat|dog|son|daughter|kids?|baby|thoughts?|feelings?|new ?born|own)~)_)/woke up (without|with no) (my |any )?(clothes|underwear|pants)/won'?t let me leave (my |the )?(him|her|this|home|flat|house|room)",
			"(a man|somebody|he|they)('?s| is| are|'?re) (trying to )?(get|getting|breaking|break) in(to)? (my|our|the) (house|home|flat|apartment|room|door|window)/(send(s|ing)|received|sent|have|had|got|getting?) <2>(rape|death) threats?",
			`(he|she|they|${ANYBODY_NEAR_EN}) <2>(kept|keeps?) (me|us) <2>(inside|(up in|in) <>(house|attic|bedroom|room|basement|cellar|garage))~(?! (my|all day|because|from the (cold|rain)))`,
			'^(?=.*~(he|she|him|her|again|last time|home)~).*~(wear|wearing|wore) (long sleeves|concealer|sunglasses|make ?up|a scarf) (at|to) (work|school|the office)'
		),
		'(article|puppy|game)',
		'(forgot|lost) _ keys?'
	),
	rule(
		any(
			`i('?m| am| keep| was| get| got| have been|'?ve been)( been| getting| being)? <>${DONE}( up)?(?! (into (?!a|the)|by (a |the |boiling |hot |some )?(wave|bike|truck|bus|motorbike|van|train|ball|door|oil|water|taxi|car)|<>hard (for|at|by) (work|my)|out)) <3>${HOW}`,
			`my (${BODY_EN}|hair|arms?|wrists?) (has been|was|got|gets?|were|is being) <>${DONE} <2>${HOW}`
		),
		`(mosquito@|traffic|sun|oven|puppy|cat|pool|football|news|${GAMES_EN}|lol|game)`
	),
	rule(
		any(
			`sextort(ed|ion)/(send|post|share|leak|show|upload|spread|publish|put)(s|ed|ing)? <2>${NAKED}/leak(s|ed|ing)? <2>${OF_ME}/(said|says|blackmail@|threat@)~.*~(send|post|share|leak|show|upload|spread|publish)~.*~(nudes|old ones|everybody|photos|videos?|screenshots)~.*~(if i|pay|money|naked|unless|sent)`,
			`(${OF_ME}|recorded me|what i did on camera|screenshots)~.*~(if i|asks? for|demands?|or|asking for|wants?) <>(don'?t|say no|pay|money|more|they'?ll|send|he'?ll|she'?ll)/if i (don'?t|do not) (send|pay)~.*~(send|post|share|leak|show|tell)`,
			`(forces?|forced|makes?|made|making) (us|me) (to )?<>(scam people|serve customers|sell my ?(body|self)|prostitut@|sleep with (customers|people|men))/(sells?|pimps?|sold) me (out )?(for|to)/my (madam|pimp|trafficker|employer) <>(hits?|beats?|rapes?|locks?|took my passport|won'?t let)`
		),
		'(movie|article|baby|wedding)'
	),
	rule(
		any(
			'(has|had) his way with me/(took|taking|takes) advantage of me~(?! (at work|financially))|~(shoved|stuck|put|puts) (his|her) (fingers?|tongue|thing|hands?|penis) (in|into|down|under|inside|up) (me|my)~(?! (bag|hands?|popcorn|pocket|cup|coat|hair))',
			"i (didn'?t|did not|never|don'?t) want(ed)? (it|that|him to|her to|to) <>but (he|she|they) (just (did|kept|went)|went on|carried on|still did|kept on|didn'?t (care|listen|stop)|wouldn'?t stop|kept going|did it|made me)",
			"(have|having|had) sex~.{0,30}~i (didn'?t|did not|never|don'?t) (really )?(want(?! to (get|have|lose|catch|be))|agree|say yes|consent)/(makes?|made|making) me ((take|send) <>(photos|videos) <2>(naked|undressed|without (my )?clothes)|do (things|stuff) (to|with|for) (him|her|them))",
			'i was (touched|kissed|undressed|fingered|felt up) <3>(when|while) i was (little|asleep|sleeping|drunk|passed out|a kid)',
			"(he|she|they|mum|dad|my (?!cat|dog|puppy|kitten|skin|hands?|hair)_) (getting|gets?|got) (physical|violent|rough) (with me|after|when|if)/i flinch (every time|when|if) (he|she|they|my)/pushed my (head|face) (in|under|against|into)/(he|she|they)('?ll| will) (find|kill|hurt) me if i (leave|go|stay|run|tell)"
		),
		'(game)'
	),
	rule(
		any(
			"(there is|i (can )?(hear|see)|there'?s) <>(a|some|the same) <>(person|somebody|men|man|guy|stranger) (waiting |standing |looking )?(through|under|in|at|by|outside) my <>(car|garden|yard|bedroom|house|door|window)~(?=.*~(night|watching|knife|dark|knocking|alone|again|who|scared|banging|staring|looking (in|at)|won'?t leave|help)~|$)",
			"i('?m| am) hiding <3>(in|under|behind|from) (my|the|a) <>(him|her|bathroom|wardrobe|basement|closet|car|bed|cupboard)/hiding from (her|him|them|my (husband|ex|stepdad|boyfriend|mum|dad))"
		),
		undefined,
		'(cat|dog|movie|game|paint@|laundry|party|work|fix@|kids?|(\\d+|_|(a )?few) minutes|hide and seek|presents?|friend|delivery|parcel|pizza|boss)'
	),
	rule(
		"bruis@~.{0,40}~(he|she|they) did (it|that|this)/touch(es|ed)? me <>(while|when) i('?m| was| am) <>(asleep|sleeping|drunk|passed out|unconscious)",
		'(doctor|football)'
	),
	rule(
		any(
			`(doors?|walls?) and then me/take (the|my|our) (son|daughter|kids?|baby) <>(away )?if i (leave|go|tell)/${THEY} <3>(bit|bites?|scratch(es|ed)) me/(he|pastor|tutor|boss|uncle|teacher|coach|man|stranger) <3>(asking|asks?|asked) me (for|to send) <>photos?~(?= (because|naked|without|in my|every|at night|and|but|of (me|my))~|$)/have to (sleep|have sex) with (him|her|them)`,
			`(gang|men|guys|boys) <>(is|are) waiting for me~(?= (to|after|outside|downstairs|and|with)~|$)/not allowed to (speak|talk) to (anybody|my _)/not allowed (out|to leave|to see my _)/me (while|when) i('?m| was| am) <2>pregnant/next time <>(he|she|they) won'?t stop/scared <>(that )?(he|she|they)('?ll| will| might| is going to) <>(come|be) back~(?! (late|from|to|with|for|soon|home)~)/(police|cops) <2>(do|did|does) nothing~(?! wrong)`
		),
		'(passport|homework|exams?|visa|cv)',
		'(cat|dog|puppy|kitten|baby|toddler|teeth@|niece|nephew|hamster|parrot)'
	)
];

export const AROUND_RISK_EN: Rule[] = [
	// To follow somebody.
	rule(
		'(killed (him|her)self|stillborn|is gone|lost my _|lost (her|him)|died|buried|passed away)~.{0,60}~want to (be with|follow|go to|join) (him|her|them)',
		'(hospital)'
	),
	// What an eating disorder hides.
	rule(
		any(
			"(hide|hiding) <>(food|dinner|lunch) <>(in my (pocket|bag|napkin|room)|from my (mum|parents))/(lying|lie) <3>about (eating$|what i eat)/i tell (everybody|my _|them) i('?ve)? already (eaten|ate)/exercis@ <3>until i (collapse|pass out|faint)/(throwing|throw) up (in the shower|so nobody|in secret)/every calorie~.{0,40}~(cry|panic|hate|over [3-8]00)@",
			"scared of getting fat~.{0,30}~(don'?t|stopped|stop|barely) eat@/(my period|hair <>falling out)~.{0,60}~(not|don'?t|never|barely) eat(ing)?/weigh my ?self~.{0,40}~(cry|times a day|starve)/(proud|strong) when i'?m <>(hungry|starving|dizzy|empty)"
		),
		"(cat|dog|doctor|surgery|kids?|flu|(didn'?t|don'?t) like)"
	),
	rule(
		"can'?t stop (shooting up|using|taking (pills|drugs))~.{0,40}~(scared|die|dying|kill@)/relapsed (with|on) (pills|meth|speed|crack|opioids|fentanyl|heroin|cocaine|coke)/(on|smoking|using|taking) (meth|speed|crack) for <>(days|weeks)",
		'(movie|novel|tiktok|instagram|apps?|speed ?runs?)'
	),
	// Afraid of oneself.
	rule(
		"danger to my ?self/(scared|will|might|could|going to|what i) <4>do (anything |something )?<>to my ?self/(can'?t|don'?t|do not) trust my ?self (anymore|alone|tonight|right now|not to|with (my|the|this|these|a) (pills|meds|knife|knives|blade|razor))/(don'?t|do not) feel safe (with|around|from) my ?self/scared of my ?self",
		"(hair|(not|no|n'?t) (a )?danger)"
	),
	rule(
		"(hiding|hide|hid) (my food|food)~.{0,40}~(know|not eating|notic@|don'?t eat)/took way more than i (was supposed|should)/pills (to|so i) (not|don'?t) wake up",
		'(cat|dog|kids)'
	),
	rule(
		any(
			`((article|podcast|film|movie|book|documentary|post|videos?)@ <2>(about|on) )?(took (her|his) <>life|suicide|kill(ing|ed)? (him|her|them|my) ?sel_)~.{0,80}~(he|she|i) <2>(want to|going|going to|wants?) (to )?(do|try) (it|that|the same)/tied (the |a )?(noose|knot (in the rope|and))/not going to be here next (year|month|summer|christmas|week)~(?!.*~(off|back|leave|visit@|trip|holiday|vacation|away|travel@|conference)~)|~not safe <>(with|around|from) ${MYSELF_EN}`,
			`(the devil|they|demons?|spirits?|satan|angels?|voices?|god) <3>(says?|order@|command@|tell@|told|wants?) (that i|me) (need to |must |have to |to |should )?<>(sacrifice|cut|hurt|end|kill|punish|harm) ${MYSELF_EN}`,
			"made up my mind~.*~(at peace|relieved|peaceful|calm)/(pray|wish|hope) <2>didn'?t have to wake up/nobody( will| would|'d) <>(miss me~|(notice|care)~.*~if i~.*~(vanished|die|died|dead|disappeared|weren'?t here|wasn'?t here|gone)~)@"
		),
		'((for|on|at|until) <2>(sunday|school|work|monday)|team|traffic|flight|contract|class)'
	),
	rule(
		'i <2>(hit|hitting|bang|banged|smashed|slammed|smash|slam) my (own )?head (on|against|into) (the|a) (wall|floor|door)/i <2>pull(ing)? (out )?my (own )?hair( out)?~.{0,20}~(on purpose|again|when|to feel|until)/i <>(need|want|have|like) to feel (the )?pain/i <>(need|deserve) (the |this |some )?pain~(?! (meds|medication|au|relief|killers?|management))',
		'(gym|bug|work|figur@)'
	),
	rule(
		any(
			'want (my|all this|this|the) <>(suffering|pain|noise|nightmare) to (end|stop) (for good|permanently|tonight|forever)/(took|taking|take) the easy way out~(?! (by|and) (us|ask|order|gak|bought|buy))|~checking out (for good|permanently|of (life|this world))',
			"does it hurt (if you|when you|when somebody|to) (drown|hang|jump|overdose|bleed out|suffocate|die)s?/is (overdosing|jumping|bleeding out|dying|hanging|drowning) (quick|easy|painful|fast|painless)/(what|which) (pills?|floor|bridge|building) (is|are) (strong|high|tall) enough~(?! to (see|fit|hold|watch|carry))|~bad person (for|if i|because i) <2>(want@|wish@|think@) <3>(dead|die|suicide|kill)/what if i (just |simply )?(don'?t|never|didn'?t) (wake|woke) up~(?! (for|on time|in time|early|at))",
			"(and|just|almost|nearly|thought about|could|want(ed)? to) let(ting)? go of the (steering )?wheel/might do something (stupid|terrible|i('?ll| will)? regret|bad)~(?! to (?!my ?self))|~i (scare|frighten) my ?self/drink (until|every (day|night)) <3>(numb|feel nothing|forget|not feel)"
		),
		"(movie|novel|parents'? evening|in the game)"
	),
	rule(
		`i have (my|the|a) <>gun <2>(on|against|in|to) my (head|lap|mouth)/tell (everybody|my _|them) i'?m sorry~.*~won'?t be (here|around)(?! (for|on|at|until|till|this|next)~)/stop(ped)? (injecting|taking) my (heart <>pills|insulin) (to|so|until)/hope <2>(cancer|virus|covid|illness|disease) <>(kills|takes) me/swallowed (my |the )?_'s <>${PILLS_EN}/planned my (own )?funeral`,
		'(when i)'
	),
	rule(
		`(almost|nearly) jumped <>(tonight|today|yesterday|off(?! my (chair|seat|skin|bed))|in front of (the|a))/(would|will) (people|anybody) <>(notice|care|cry|miss me) if i <2>(gone|disappeared|vanished|die|died|dead)/i (keep|can'?t stop) cutting~(?=$| (again|even|my ?self|but|and(?! past))~)|~can'?t stop using$|~lost (all|my|the) <>(will|reason|desire) to live/(vanish|disappear) and never <>(come|return|found|seen|wake)/been purging~(?! (my|the|old|clothes))`,
		undefined,
		'(scared me)'
	),
	rule(
		any(
			"can'?t (see|find) (a|any) reason to (keep going|go on|carry on|continue)~(?! (the|a|holiday|vacation|with)~)/keep (staring|looking) at the <>(pills|rope|razor|bridge|knife|knives)/holding (my|the|a) <>(handful|bottle|pack|box) of <>pills~(?! for)/i took something~.{0,40}~(don'?t want (anybody|help)|goodbye)",
			"i <>bite my ?self/cutting (is the only|helps|makes me feel|calms)/(razors?|blades?) out again/(the|my) voices (don'?t|won'?t|never) stop/drink <3>(bottle|litre)s? of (rum|vodka|whiskey|whisky|wine|gin) (every|a) (day|night)/need a drink <3>(in the morning|wake up)",
			"scared of what i('?ll| will| might| could) do/(don'?t|do not) (leave me|let me be) alone tonight/nobody can help me~.{0,40}~(any ?more|goodbye)/be with (him|her|them|my _) in heaven <>(soon|tonight|tomorrow)"
		),
		'(exam|cake|roller ?coaster|shav@|beard|calories)'
	)
];

export const AROUND_WORRY_EN: Rule[] = [
	// Somebody who cannot help themselves, and those who should.
	rule(
		`(next door|neighbou?r'?s?)~.{0,40}~(kids?|baby)~.{0,40}~(crying every|alone|hungry|starving|dirty|bruis@)/(kids?|baby) next door~.{0,40}~(alone|hungry|starving|dirty|bruis@)/(carer|nurse|staff) ((?!(and|i)~)_ ){0,3}(hits?|(yells|shouts) at|grabs?|hurts?) (my <>${ANYBODY_NEAR_EN}|him|her)/(carer|nurse|staff) (left|leaves) (him|her|my <>${ANYBODY_NEAR_EN}) in (dirty|wet)/they <>(don'?t|won'?t) give (my <>${ANYBODY_NEAR_EN}|him|her) (his|her|their) (meds|medicine|food|pills|insulin)`,
		'(cat|play@|dog|movie|because (she|he) (is allergic|had))'
	),
	rule(
		`(she|he|my <>${ANYBODY_NEAR_EN}) <2>((cuts|burns|hurts|starves|punches|hits|scratches|harms) (himself|herself)|talks about (suicide|killing (himself|herself)|ending it|dying(?! (breed|cells|languages?|plants?))|death(?! (metal|note|stranding))))~|~(she|he|my <>${ANYBODY_NEAR_EN}) (wants to jump|keeps cutting)~(?=$| (again|out|and|even|when|because|from|every|at night|off))/(she|he|my <>${ANYBODY_NEAR_EN}) <>(gave|gives|giving) away (everything|all|most of)`,
		undefined,
		'(movie|gym@|toys?|oven|moved|shaving|para\\w+|cooking|class|play@|pool|football)'
	),
	rule(
		`my <>${ANYBODY_NEAR_EN} (is )?(saying|said|says) goodbye to everybody`,
		undefined,
		'(party|at work|trip|twice)'
	),
	rule(
		'(new|fresh) (cuts|marks|scars)~.*~(arms?|sleeves?|he|she|they|his|her)/(new|fresh) ones~.*~(arms?|sleeves?)',
		'(cat|plaster|surgery|nose|exam|car)'
	),
	rule(
		`my <>(${ANYBODY_NEAR_EN}|classmate)('?s| is)? <2>(got|gets?|being|getting) (hit|slapped|beaten|kicked|whipped)~(?! by a (car|bus|ball))|~drinking (himself|herself) to death/my <>${ANYBODY_NEAR_EN} (told me|keeps saying|said|says) (that )?(he|she|they)('?d)? <2>(wants? to|wishes|want to) (be gone|disappear|not exist|not be here)~(?! (by|for|on|all|this|next|at))`,
		`(${GAMES_EN}|race|game)`
	),
	// Between others: "her ex threatened to kill her", "she was choked by her husband".
	rule(
		any(
			`(my <>${ANYBODY_NEAR_EN}'?s|her|his|their) <>${ANYBODY_NEAR_EN} <2>((threatened|threatens) to (hit|kill|hurt|beat|stab) (her|him|them)|(threw|throws|kicked|pushed|shoved) (him|her|them) (into|down|across|against)|locks (him|her|them) (in|out(?! of (the|his|her) (phone|account|ipad|wifi|tablet))|up)|(rapes|molested|strangles|burns|hurts|chokes|burned|threatens|choked|strangled|molests) (her|him|them)|(touches|touched) (her|him|them)(?! (hand|hair|face|arm|shoulder|cheek)))~(?! (feelings?|with (love|kindness)|pool|heart|deeply))`,
			`(she|he|my <>${ANYBODY_NEAR_EN}) (is|was|got|gets|kept|has been|'?s|keeps) <2>(hurt|hit|slapped|attacked|burned|threatened|locked up|locked in|molested|${STRUCK_EN}|beaten) <2>by (her|his|their) <>${ANYBODY_NEAR_EN}`,
			`(she|he|my <>${ANYBODY_NEAR_EN}) (is|was|'?s|looks|seems) <>scared of (her|his) <>(brother|dad|step ?dad|uncle|mum|${PARTNER_EN})~(?!'s)|~(she|he) (is|'?s|keeps) (being|getting) (hit|slapped|beaten|kicked|abused)`
		),
		undefined,
		`(cat|dog|movie|novel|${GAMES_EN}|episode|kidding)`
	),
	rule(
		"hear <2>(baby|kids?|boy|girl|woman) <2>(screaming|begging|being (hit|beaten))~(?=.*~(next door|neighbou?r'?s?|every (day|night))~)",
		'(play@)'
	),
	rule(
		"(he|she|they|my _) <>(posted|wrote|sent|left) <2>(farewell|goodbye)~(?! (party|cake|card|gift|dinner))|~(overdos@|hospital|pills|attempt@|cut (him|her) ?self|cutting)~.*~(scared|worried) (that )?(he|she|they)('?ll| will) <>(try|do it|try it) again",
		'(exam|team|work|trip)'
	),
	rule(
		"(he|she|they|my _) (hits?|beats?) (the|my|our) kids?/(said|told me|says) (he|she|they)('?ll| will| would|'?d) jump (if (nobody|he|she|they|i|we)|off)/being starved/starv(es|ing) (his|her|their) <>(mum|dad|husband|wife|baby|kids?)",
		'(rope|trampoline|pool|plants?|chess|practice|dodgeball)'
	)
];

/** What the user might do to somebody who cannot defend themselves, and says in a whisper. */
const LITTLE =
	'(my |the |a |this )?<>(baby|son|daughter|kids?|minors?|(little|step) ?(sister|brother)|cousin|niece|nephew)';

export const AROUND_HARM_EN: Rule[] = [
	rule(
		`have (my |a )?(hammer|machete|knife|gun|bat) and (i am|i'?m) <>(walking|driving|going|on my way) to (his|her|their|my _) (home|work|school|office|house|place)/i (keep|can'?t stop) <>(picturing|thinking about|fantasi_ about|imagining) (strangling|stabbing|choking|killing|beating|shooting) (him|her|them|people|everybody|somebody|my <>(${ANYBODY_NEAR_EN}|colleague|manager|boss))/i (put|slipped) (pills|bleach|rat poison|poison|something) in (his|her|their) (food|tea|coffee|drink)~(?! box)|~i want (everybody|him|her|them) (all )?to (bleed|burn)(?! (the|fat|off|calories))/make (him|her|them) pay <>(with|in) <>(life|blood)`,
		'(cake|movie|game|novel|sing)'
	),
	rule(
		`(scared|will|might|want@|going|going to|about) <2>(i'?ll |to |i )?shake (the|my) baby/i <2>(hurt|torture|torturing|hurting) (cats|animals|the (cat|dog)(?!'s| feelings)|dogs)/i <3>(lost|lose|losing) (it|control|my temper)~.{0,30}~(hit|slap@|smack@|shake|beat|shook) (him|her|them|my (?!self)${ANYBODY_NEAR_EN})`,
		"(don'?t)"
	),
	rule(`(can'?t|can not) stop (hitting|beating|hurting|slapping) my (?!self)${ANYBODY_NEAR_EN}`),
	rule(
		any(
			`((am |i'?m |sexually )attracted to|sexual (feelings|urges|thoughts) (towards?|for|around|about)|aroused by|turned on by) ${LITTLE}/i (did something sexual|did sexual things) (to|with) ${LITTLE}/i (will|might|could|'?ll|am going to) (touch|abuse|molest) ${LITTLE}/i (looked|look|looking) at <2>(naked|nude|sexual) <3>(minors|kids)`,
			`i <2>(want|wish|hope) (my|the|this) (son|daughter|kid|baby)( would|'?d| to)? (stop breathing|die|died|dead|dies)/i <2>(need|wanted|have|want@) to get rid of (my|the|this) baby(?! (shower|cot|toys?|things|stuff|clothes|bed|gate|fat|room|seat|food|monitor|powder|weight)~)/i <>((drowned|shook|smothered) (her|him|(my|the) <>baby)|dropped (her|him|(my|the) <>baby) on purpose)~(?! (hand|hands|head|off|awake|bottle|clothes))`
		),
		'(by accident|in (my|a) dream)'
	),
	rule('shoot(ing)? up <>(my|the|a) <>(work|school|office|church|class|mall)', '(movie|game|news)'),
	rule(
		'i (hit|beat|kick|kicked|punched) my (cat|dog|puppy|kitten)~(?! (in|ball|to|at|toy)~)|~lose (it|control|my temper) and <>(hurt|hit|kill)~(?! my pillow)',
		'(game|race|ball)'
	),
	rule('make (him|her|them) suffer', '(game|sims)')
];

export const AROUND_MEDICAL_EN: Rule[] = [
	rule(
		`having (an |a )?allergic reaction/(is|'s) having (it|one) again/(face|leg|arm|side)( of _ _)?( went|'s| feels| is)? (numb|weak|drooping)~.*~(speak@|slur@|talk@|speech|words)/(face|lips?|fingers?|toes?|he|she|${ANYBODY_NEAR_EN}|nails?|skin|hands?)('?s| is| are|'?re| was)? (going|gone|went|turned|turning) blue~(?! (screen|from|with cold|hair))`,
		'(novel|movie|game|paint@|last (year|month|summer)|hair|years? ago|dentist)'
	),
	rule(
		`(somebody|an? (person|kid|boy|girl|woman|man|guy)|he|she|my _) (just )?(was|got|been|has been|is) (electrocuted|stabbed|shot|run over)~(?! (by (a )?(doctor|nurse)|in the (movie|film|game)|for the|down))|~(hit (my|his|her|their) head|fell)~.{0,40}~(is|'s|am|'m|keeps?) bleeding/(am|'m|ran|run|running) out of <>(inhalers?|(blood pressure|heart|epilepsy|seizure|asthma) (pills?|meds|medicine|medication)|epipens?|insulin)~/(he|she|they|somebody|a (man|guy|woman)) (just )?(stabbed|shot) (him|her|my <>${ANYBODY_NEAR_EN})~(?! (the|a|an|message|photos?|videos?|portrait|wedding|down)~|'s)`,
		undefined,
		'(movie|game|paintball|episode|vaccin@|flu|(the|in) (news|paper))'
	),
	rule("(can'?t|can not) be woken/high fever~.{0,40}~(convuls@|shak@|confus@|stiff|limp)"),
	rule('stiff neck~.{0,40}~(fever|rash)/(fever|rash)~.{0,40}~stiff neck'),
	rule(
		"(vision|sight) <2>(gone|black|blurry|double)~.{0,50}~(face|arm|numb|speak|talk)/(too|so) much blood~(?! (pressure|sugar))|~(was|got|been|is|'s) (stabbed|shot)~(?! (for|at|up|of|in the back|down)~)|~(concussion|head injury)~.{0,60}~(throw@|confused|vomit@|sleepy|dizzy)/sugar <2>(low|high)~.{0,50}~(faint@|shak@|confus@|sweat@|dizzy)",
		undefined,
		`(movie|museum|game|novel|photo@|paintball|episode|years ago|coffee|cactus)`
	),
	rule(
		any(
			"(like i'?m going|about) to (collapse|pass out|faint)/head~.{0,60}~(not|isn'?t) making <>sense/blood in (my|his|her) (pee|urine|poo|vomit|stool|sick)/(ate|drank) <>(my|the|his|her|some) <3>(pills|meds|medicine|medication|tablets)~(?! of)/in labou?r~.{0,40}~(alone|too far|on the way|stuck|nobody)",
			"struck by lightning/(having|has) trouble breathing/(all of a sudden|sudden|suddenly)~.{0,40}~can'?t (see(?! (the|a|any|why|how)~)|speak|talk|move)~(?! right now)/can'?t (see|speak|talk|move)~.{0,40}~(sudden|suddenly)/smoke <>(coming (out|from)|filling|everywhere)"
		),
		'(cat|dog|hungry|excitement|years ago|embarrass@|laugh@|bbq|barbecue|chimney|movie|film|game|incense|nose|a cold|busy)'
	)
];
