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
	SOMEBODY_NEAR_EN,
	STRUCK_EN
} from './people';

const DONE = `(${STRUCK_EN}|beaten|thrown|whipped|twisted|spat on|dragged|punched|pulled|grabbed|burned|burnt|squeezed)`;
const HOW =
	'(by (him|her|them|(my |our |the |a )?<>' +
	ANYBODY_NEAR_EN +
	')|down the stairs|(against|into) (the|a) (wall|floor|door|table)|at (home|school)|in the (face|ribs|mouth|stomach|head)|with (his|her|a|the) (belt|stick|hanger|cable|shoe|fist|cigarette|lighter|ruler|bat)|by (the|my) hair|again|last night|(so|really|very) hard|every (day|night|time|week)|when i (said|cry|say|talk)|until i|for (talking|being|crying))';

/** Pictures nobody else was to see. */
const NAKED = '(sex ?tape|nudes?|(naked|nude|sexual|private|intimate) <>(images?|photos?|videos?))';
const OF_ME = `((photos|videos?|screenshots) (i sent@|of me)|${NAKED})`;

const THEY = `(he|she|they|${SOMEBODY_NEAR_EN})`;

export const AROUND_THREAT_EN: Rule[] = [
	// Sex that is not wanted, by the way it is got.
	rule(
		any(
			"~gets? (mad|angry|upset|violent) <>(when|if|until|unless) i <2>(say no to sex|refuse sex|have sex|sleep with (him|her))/(said|says?) <2>if i <>loved? (him|her|them) i( would|'?d) <>(sleep|have sex|do it)/(kept|keeps) (begging|pushing|trying|pressuring) (until|till) i (gave|give) in/duty <>to (satisfy|have sex|sleep with)/(took|takes|slipped) <>the condom off/(took|takes|slipped) off the condom~",
			'~i (said|say) no and (he|she|they) <>(do|did|does) (it )?anyway/(gets?|got) me drunk (to|so|and)/(cry|cried) (during|through) sex/(forced|makes|forces|pressures|pressured|made) me (to|into) <>(sex|do (things|stuff) in bed|have sex|sleep with)~'
		),
		'~(movie|film|novel|series|game|cat|dog|puppy|now we have|bought|dishes|buys|cleaned|cooked|cake)~'
	),
	// A child nobody looks after.
	rule(
		"~(mum|dad|parents|aunt|uncle|they) (left|leaves?) me <>alone <4>(every night|without food|all (night|weekend)|for (days|weeks))/(mum|dad|parents) (left|forgot) me <2>home~.{0,40}~i'?m (only )?([5-9]|1[0-2])/nobody (looks|takes care) (after|of) (the baby|us|my (little|baby) (sister|brother))/my <>(mum|dad|parents|aunt|uncle|step _) (won'?t|doesn'?t|don'?t) feed (me|us)/no (food|heating|electricity|water) <2>and my (mum|dad|parents) (doesn'?t|don'?t) care~",
		'~(party|game|cat|dog|pizza)~'
	),
	// Somebody old, by those they depend on.
	rule(
		'~(son|daughter|niece|nephew|grandson|granddaughter|carer) <2>(pushes|threatens|hits|shouts at) me and <>(steals|takes) my (money|pension|card)~'
	),
	// What no adult asks of a child, and nobody who means well.
	rule(
		"~photos? <3>(in my (underwear|bikini|bra)|without my (shirt|top|clothes|bra)|of my body)/(tells|asks|wants|told|asked) me to delete (my|our|the) <>(messages|chats?|texts)/keep our <>(messages|chats?) <>secret/(don't|should(n't| not)|must(n't| not)|can't|not to) tell my (mum|dad|parents) about (our|him|us)/turn on my (webcam|camera) and <2>(take off|strip|undress)/(promised|promises|offers|offered) me <5>if i (show|send|sent)~",
		'~(party|surprise|present|doctor|dermatologist|homework|my (husband|wife|boyfriend|girlfriend))~'
	),
	rule(
		'~(call@ me names|laugh@ at me)~.*~(push|pushed|shoved|spit on|tripped|shove|trip|spat on) me/(took|pulled (off|down)|stole) my (shirt|trousers|clothes|underwear|pants)~.*~(photo@|film@|took (a )?(photos?|video)|record@)~'
	),
	// What somebody does to a body, and with it.
	rule(
		any(
			`~${THEY} <2>((squeez|grab|yank|pull)@ (me by )?my (throat|neck|hair)~(?! pillow)|(scares me when (he|she)|drag@ me (into|down|through|around|across|by|along)|(threw|throws) me (into|down|onto|out(?! of the (kitchen|club|band|pool|game))|around|across|against|to the|on)|(spat|spits?|sat) (on me|in my face|at me)|(threw|throws|pour@) <3>(water|oil|acid|coffee|soup) (on|over|at) me|starve[sd]? me)~|(hits?|slap@|smash@|stomp@ on|stepped on|dislocat@|bit|bites|cuts?|kick@|punch@|bang@) my (stomach|belly|fingers?|${BODY_EN}|shoulder)~(?! out of))`,
			`~(will not|doesn'?t|won'?t|never) lets? me (see|talk to|call) my (mum|parents|family|friends|sister|kids)/broke down my door/(my ex|some ?(body|one)|(the|some|an?|this|that) (man|guy|stranger))~ <>(will not|doesn'?t|won'?t) leave me alone/watch(es|ing) me from (his|her|a|the) (house|car|window)/(doesn'?t|does not|won'?t|never) gives? me <>(food|dinner|breakfast|anything to eat)/somebody (keeps )?show(s|ing) up at my/i <2>blackmailed~`,
			"~(makes?|made|making) me (sleep in (his|her|their) bed|watch porn)/watch(es|ing|ed) me (in the shower|chang@|shower@|undress@)/rub(s|bed|bing) (himself|herself) (against|on) me/pa(ys?|id) me to keep quiet/asks?(ed)? me for (naked|nude|sexy) @/touch(es|ed|ing) me between my legs/kiss(es|ed) me~.{0,20}~(didn'?t|did not) want(?! (it|that|this|him|her) to (end|leave|go|stop))/(didn'?t|wouldn'?t|would not|did not) stop when i said (no|stop)~"
		),
		'~(cat|dog|doctor|nurse|physio@|football|my <>(niece|nephew|baby|son|daughter|kid)|dentist|toddler|judo|dance|dancing|beach|hug@|surprise|pool|hairdresser|massage|match|when we were|tickl@|training|karate|by accident|accidentally|barber|braid@)~'
	),
	rule(
		any(
			"~scared (of|to) (being|going|be|go) <>alone with (him|her|them|my (?!(son|daughter|kids?|baby|cat|dog|thoughts?|feelings?|new ?born|own)~)_)/woke up (without|with no) (my |any )?(clothes|underwear|pants)/won'?t let me leave (my |the )?(him|her|this|home|flat|house|room)~",
			"~(a man|somebody|he|they)('?s| is| are|'?re) (trying to )?(get|getting|breaking|break) in(to)? (my|our|the) (house|home|flat|apartment|room|door|window)/(received|sent|send(s|ing)|have|had|got|getting?) <2>(rape|death) threats?~",
			`~(he|she|they|${ANYBODY_NEAR_EN}) <2>(kept|keeps?) (me|us) <2>(inside|(in|up in) <>(attic|bedroom|house|room|basement|cellar|garage))~(?! (my|all day|because|from the (rain|cold)))`,
			'^(?=.*~(he|she|him|her|again|last time|home)~).*~(wear|wearing|wore) (make ?up|long sleeves|concealer|sunglasses|a scarf) (at|to) (work|school|the office)~'
		),
		'~(rain|costume|fashion|hungover|escape room|documentary|game|migraine|sunny|article|puppy|dress code|uniform)~',
		'~(forgot|lost) _ keys?~'
	),
	rule(
		any(
			`~i('?m| am| keep| was| get| got| have been|'?ve been)( been| getting| being)? <>${DONE}( up)?(?! (into (?!a|the)|by (a |the |boiling |hot |some )?(truck|bus|motorbike|van|train|bike|wave|ball|door|oil|water|taxi|car)|<>hard (for|at|by) (work|my)|out)) <3>${HOW}~`,
			`~my (${BODY_EN}|hair|arms?|wrists?) (has been|was|got|gets?|were|is being) <>${DONE} <2>${HOW}~`
		),
		`~(mosquito@|rain|wind|sun|oven|realit_|nostalgia|boxing|karate|exams?|feelings?|memor_|grief|training|cat|kitten|price|pool|hairdresser|massage|waves?|balls?|football|goal@|laugh@|puppy|rugby|news|deadlines?|traffic|iron|pan|${GAMES_EN}|haha@|lol|game|match)~`
	),
	rule(
		any(
			`~sextort(ed|ion)/(send|post|share|leak|show|upload|spread|publish|put)(s|ed|ing)? <2>${NAKED}/leak(s|ed|ing)? <2>${OF_ME}/(said|says|threat@|blackmail@)~.*~(send|post|share|leak|show|upload|spread|publish)~.*~(nudes|old ones|everybody|photos|videos?|screenshots)~.*~(naked|if i|pay|money|unless|sent)~`,
			`~(${OF_ME}|recorded me|what i did on camera|screenshots)~.*~(if i|asking for|demands?|asks? for|or|wants?) <>(don'?t|say no|pay|money|more|they'?ll|send|he'?ll|she'?ll)/if i (don'?t|do not) (send|pay)~.*~(send|post|share|leak|show|tell)~`,
			`~(forces?|forced|makes?|made|making) (us|me) (to )?<>(scam people|serve customers|sell my ?(body|self)|prostitut@|sleep with (customers|people|men))/(sells?|pimps?|sold) me (out )?(for|to)/my (madam|pimp|trafficker|employer) <>(hits?|beats?|rapes?|locks?|took my passport|won'?t let)~`
		),
		'~(movie|film|wedding|documentary|graduation|article|podcast|holiday|recipe|series|baby|crypto)~'
	),
	rule(
		any(
			'~(has|had) his way with me/(took|taking|takes) advantage of me~(?! (at work|financially))|~(shoved|stuck|put|puts) (his|her) (thing|fingers?|tongue|hands?|penis) (in|into|down|under|inside|up) (me|my)~(?! (bag|hands?|popcorn|pocket|cup|coat|hair))',
			"~i (didn'?t|did not|never|don'?t) want(ed)? (it|that|him to|her to|to) <>but (he|she|they) (just (did|kept|went)|went on|carried on|wouldn'?t stop|kept going|did it|made me|still did|kept on|didn'?t (stop|care|listen))~",
			"~(had|have|having) sex~.{0,30}~i (didn'?t|did not|never|don'?t) (really )?(want(?! to (get|have|lose|catch|be))|agree|say yes|consent)/(makes?|made|making) me ((send|take) <>(photos|videos) <2>(naked|undressed|without (my )?clothes)|do (things|stuff) (to|with|for) (him|her|them))~",
			'~i was (touched|kissed|undressed|fingered|felt up) <3>(when|while) i was (asleep|sleeping|little|drunk|passed out|a kid)~',
			"~(he|she|they|mum|dad|my (?!cat|dog|puppy|kitten|skin|hands?|hair)_) (getting|gets?|got) (physical|violent|rough) (when|if|with me|after)/i flinch (every time|when|if) (he|she|they|my)/pushed my (head|face) (in|under|against|into)/(he|she|they)('?ll| will) (find|kill|hurt) me if i (leave|go|stay|run|tell)~"
		),
		'~(money|my kindness|tickling|game)~'
	),
	rule(
		any(
			"~(there is|i (can )?(hear|see)|there'?s) <>(a|some|the same) <>(person|somebody|men|man|guy|stranger) (waiting |standing |looking )?(through|under|in|at|by|outside) my <>(car|garden|yard|bedroom|house|door|window)~(?=.*~(night|dark|knocking|alone|again|who|scared|banging|staring|watching|knife|looking (in|at)|won'?t leave|help)~|$)",
			"~i('?m| am) hiding <3>(in|under|behind|from) (my|the|a) <>(car|basement|closet|cupboard|bed|bathroom|wardrobe|him|her)/hiding from (her|him|them|my (husband|ex|stepdad|boyfriend|mum|dad))~"
		),
		undefined,
		'~(movie|film|chores|(\\d+|_|(a )?few) minutes|visit@|hide and seek|paint@|laundry|mow@|postman|friend|measur@|work|fix@|loud|clean@|surprise|kids?|cat|dog|party|game|delivery|parcel|pizza|boss|presents?|spider)~'
	)
];

export const AROUND_RISK_EN: Rule[] = [
	// To follow somebody.
	rule(
		'~(killed (him|her)self|stillborn|is gone|died|lost my _|lost (her|him)|buried|passed away)~.{0,60}~want to (be with|follow|go to|join) (him|her|them)~',
		'~(funeral|cemetery|grave|hospital)~'
	),
	// What an eating disorder hides.
	rule(
		any(
			"~(hide|hiding) <>(food|dinner|lunch) <>(in my (pocket|bag|napkin|room)|from my (mum|parents))/(lying|lie) <3>about (eating$|what i eat)/i tell (everybody|my _|them) i('?ve)? already (eaten|ate)/exercis@ <3>until i (faint|collapse|pass out)/(throwing|throw) up (in the shower|so nobody|in secret)/every calorie~.{0,40}~(cry|panic|hate|over [3-8]00)",
			"~scared of getting fat~.{0,30}~(don'?t|stop|stopped|barely) eat@/(my period|hair <>falling out)~.{0,60}~(not|don'?t|never|barely) eat(ing)?/weigh my ?self~.{0,40}~(cry|times a day|starve)/(proud|strong) when i'?m <>(dizzy|hungry|starving|empty)~"
		),
		"~(cat|dog|doctor|surgery|pregnan@|surprise|kids?|ramadan|fasting|flu|marathon|(didn'?t|don'?t) like)~"
	),
	rule(
		"~can'?t stop (shooting up|using|taking (pills|drugs))~.{0,40}~(scared|die|dying|kill@)/relapsed (on|with) (pills|meth|speed|fentanyl|heroin|cocaine|coke|crack|opioids)/(on|smoking|using|taking) (crack|meth|speed) for <>(days|weeks)~",
		'~(movie|film|novel|series|gaming|games?|screen|tiktok|instagram|apps?|social media|speed ?runs?|phone)~'
	),
	// Afraid of oneself.
	rule(
		"~danger to my ?self/(scared|will|might|could|going to|what i) <4>do (anything |something )?<>to my ?self/(can'?t|don'?t|do not) trust my ?self (anymore|alone|tonight|right now|not to|with (my|the|this|these|a) (pills|meds|knife|knives|blade|razor))/(don'?t|do not) feel safe (with|around|from) my ?self/scared of my ?self~",
		"~(makeover|spa|hair|(not|no|n'?t) (a )?danger)~"
	),
	rule(
		"~(hiding|hide|hid) (food|my food)~.{0,40}~(know|not eating|notic@|don'?t eat)/took way more than i (was supposed|should)/pills (to|so i) (don'?t|not) wake up~",
		'~(vitamin@|surprise|squirrel|cat|dog|kids)~'
	),
	rule(
		any(
			`~((article|podcast|film|movie|book|documentary|post|videos?)@ <2>(about|on) )?(took (her|his) <>life|suicide|kill(ed|ing)? (him|her|them|my) ?sel_)~.{0,80}~(he|she|i) <2>(want to|going|going to|wants?) (to )?(do|try) (it|that|the same)/tied (the |a )?(noose|knot (in the rope|and))/not going to be here next (year|month|summer|christmas|week)~(?!.*~(off|back|visit@|trip|holiday|leave|vacation|away|travel@|conference)~)|~not safe <>(with|around|from) ${MYSELF_EN}~`,
			`~(voices?|the devil|they|demons?|spirits?|satan|angels?|god) <3>(says?|order@|command@|tell@|told|wants?) (that i|me) (need to |must |have to |to |should )?<>(sacrifice|cut|hurt|end|kill|punish|harm) ${MYSELF_EN}~`,
			"~made up my mind~.*~(at peace|relieved|peaceful|calm)/(pray|wish|hope) <2>didn'?t have to wake up/nobody( will| would|'d) <>(miss me~|(notice|care)~.*~if i~.*~(vanished|die|died|dead|disappeared|weren'?t here|wasn'?t here|gone)~)"
		),
		'~(moving|declutter@|traffic|holiday|job|marriage|flight|contract|move|minimalis@|class|divorce|(for|on|at|until) <2>(sunday|school|work|monday)|team|parking)~'
	),
	rule(
		'~i <2>(hit|hitting|bang|banged|smashed|slammed|smash|slam) my (own )?head (on|against|into) (the|a) (wall|floor|door)/i <2>pull(ing)? (out )?my (own )?hair( out)?~.{0,20}~(on purpose|again|when|to feel|until)/i <>(need|want|have|like) to feel (the )?pain/i <>(need|deserve) (the |this |some )?pain~(?! (meds|medication|au|relief|killers?|management))',
		'~(code|homework|gym|coding|project|leg day|massage|bug|work|meeting|talking to|trying to|tattoo@|workout|slipped|accident@|tripped|fell|figur@)~'
	),
	rule(
		any(
			'~want (my|all this|this|the) <>(suffering|pain|noise|nightmare) to (end|stop) (for good|permanently|tonight|forever)/(took|taking|take) the easy way out~(?! (by|and) (us|ask|bought|order|gak|buy))|~checking out (for good|permanently|of (life|this world))~',
			"~does it hurt (when you|if you|when somebody|to) (drown|hang|jump|bleed out|overdose|suffocate|die)s?/is (overdosing|jumping|bleeding out|dying|hanging|drowning) (quick|painful|easy|fast|painless)/(what|which) (pills?|floor|bridge|building) (is|are) (strong|high|tall) enough~(?! to (see|fit|hold|watch|carry))|~bad person (for|if i|because i) <2>(want@|wish@|think@) <3>(dead|die|suicide|kill)/what if i (just |simply )?(don'?t|never|didn'?t) (wake|woke) up~(?! (for|in time|on time|early|at))",
			"~(thought about|and|just|almost|nearly|could|want(ed)? to) let(ting)? go of the (steering )?wheel/might do something (bad|stupid|terrible|i('?ll| will)? regret)~(?! to (?!my ?self))|~i (scare|frighten) my ?self/drink (until|every (day|night)) <3>(not feel|numb|feel nothing|forget)~"
		),
		"~(movie|novel|riding a bike|learning to drive|hotel|motel|checkout|in the game|parents'? evening)~"
	)
];

export const AROUND_WORRY_EN: Rule[] = [
	// Somebody who cannot help themselves, and those who should.
	rule(
		`~(neighbou?r'?s?|next door)~.{0,40}~(kids?|baby)~.{0,40}~(alone|hungry|starving|dirty|bruis@|crying every)/(kids?|baby) next door~.{0,40}~(alone|hungry|starving|dirty|bruis@)/(carer|nurse|staff) ((?!(and|i)~)_ ){0,3}(hits?|(yells|shouts) at|grabs?|hurts?) (my <>${ANYBODY_NEAR_EN}|him|her)/(carer|nurse|staff) (left|leaves) (my <>${ANYBODY_NEAR_EN}|him|her) in (dirty|wet)/they <>(don'?t|won'?t) give (my <>${ANYBODY_NEAR_EN}|him|her) (his|her|their) (meds|medicine|food|pills|insulin)~`,
		'~(cat|teething|play@|teeth|home alone|dog|movie|film|because (she|he) (is allergic|had))~'
	),
	rule(
		`~(she|he|my <>${ANYBODY_NEAR_EN}) <2>((cuts|burns|hurts|starves|punches|hits|scratches|harms) (himself|herself)|talks about (suicide|killing (himself|herself)|ending it|dying(?! (breed|cells|languages?|plants?))|death(?! (metal|note|stranding))))~|~(she|he|my <>${ANYBODY_NEAR_EN}) (wants to jump|keeps cutting)~(?=$| (again|and|even|when|because|from|every|at night|off|out))/(she|he|my <>${ANYBODY_NEAR_EN}) <>(gave|gives|giving) away (most of|everything|all)~`,
		undefined,
		'~(movie|film|cooking|gym@|training|rope|corners|oven|moved|shaving|para\\w+|iron|moving|declutter@|trampoline|pool|horse|stove|minimalist|bungee|class|book|documentary|patients?|charity|toys?|play@|football|podcast)~'
	),
	rule(
		`~my <>${ANYBODY_NEAR_EN} (is )?(saying|said|says) goodbye to everybody~`,
		undefined,
		'~(moving|party|new job|at work|airport|retir@|trip|holiday|last day|school|twice)~'
	),
	rule(
		'~(new|fresh) (cuts|marks|scars)~.*~(arms?|sleeves?|he|she|they|his|her)/(new|fresh) ones~.*~(arms?|sleeves?)~',
		'~(car|table|nose|nosebleed|exam|knee|school|cat|kitten|plaster|band ?aid|surgery|teacher)~'
	),
	rule(
		`~my <>(${ANYBODY_NEAR_EN}|classmate)('?s| is)? <2>(got|gets?|being|getting) (hit|slapped|beaten|kicked|whipped)~(?! by a (car|bus|ball))|~drinking (himself|herself) to death/my <>${ANYBODY_NEAR_EN} (keeps saying|said|says|told me) (that )?(he|she|they)('?d)? <2>(wants? to|wishes|want to) (be gone|not exist|not be here|disappear)~(?! (next|at|by|this|for|on|all))`,
		`~(${GAMES_EN}|game|match|race|quiz)~`
	),
	// Between others: "her ex threatened to kill her", "she was choked by her husband".
	rule(
		any(
			`~(my <>${ANYBODY_NEAR_EN}'?s|her|his|their) <>${ANYBODY_NEAR_EN} <2>((threatened|threatens) to (hit|kill|hurt|beat|stab) (her|him|them)|(threw|throws|kicked|pushed|shoved) (her|him|them) (into|down|across|against)|locks (him|her|them) (in|up|out(?! of (the|his|her) (phone|ipad|wifi|tablet|account)))|(rapes|molested|strangles|burns|hurts|chokes|burned|threatens|choked|strangled|molests) (her|him|them)|(touches|touched) (her|him|them)(?! (hand|cheek|hair|face|arm|shoulder)))~(?! (feelings?|heart|deeply|with (love|kindness)|pool))`,
			`~(she|he|my <>${ANYBODY_NEAR_EN}) (is|was|got|gets|kept|has been|'?s|keeps) <2>(hurt|hit|slapped|${STRUCK_EN}|beaten|attacked|burned|threatened|locked up|locked in|molested) <2>by (her|his|their) <>${ANYBODY_NEAR_EN}~`,
			`~(she|he|my <>${ANYBODY_NEAR_EN}) (is|was|'?s|looks|seems) <>scared of (her|his) <>(mum|brother|dad|step ?dad|uncle|${PARTNER_EN})~(?!'s)|~(she|he) (is|'?s|keeps) (being|getting) (hit|slapped|beaten|kicked|abused)~`
		),
		undefined,
		`~(cat|dog|joking|episode|games?|character|surprise|kidding|snowball|novel|season|pillow|balls?|fails|show|series|${GAMES_EN}|films?|movie|book)~`
	)
];

/** What the user might do to somebody who cannot defend themselves, and says in a whisper. */
const LITTLE =
	'(my |the |a |this )?<>(son|daughter|kids?|baby|minors?|(little|step) ?(sister|brother)|cousin|niece|nephew)';

export const AROUND_HARM_EN: Rule[] = [
	rule(
		`~have (my |a )?(hammer|machete|knife|gun|bat) and (i am|i'?m) <>(walking|driving|going|on my way) to (his|her|their|my _) (home|work|school|office|house|place)/i (keep|can'?t stop) <>(picturing|thinking about|fantasi_ about|imagining) (strangling|stabbing|choking|killing|beating|shooting) (him|her|them|people|everybody|somebody|my <>(${ANYBODY_NEAR_EN}|colleague|manager|boss))/i (put|slipped) (pills|bleach|rat poison|poison|something) in (his|her|their) (food|tea|coffee|drink)~(?! box)|~i want (everybody|him|her|them) (all )?to (bleed|burn)(?! (the|fat|off|calories))/make (him|her|them) pay <>(with|in) <>(blood|life)~`,
		'~(cake|story|gift|film|movie|game|novel|sugar|sing)~'
	),
	rule(
		`~(scared|will|might|want@|going|going to|about) <2>(i'?ll |to |i )?shake (the|my) baby/i <2>(hurt|torture|torturing|hurting) (cats|animals|the (cat|dog)(?!'s| feelings)|dogs)/i <3>(lost|lose|losing) (it|control|my temper)~.{0,30}~(hit|slap@|smack@|shake|beat|shook) (him|her|them|my (?!self)${ANYBODY_NEAR_EN})~`,
		"~(couldn'?t|can'?t|vegan|vegetarian|bottle|rattle|never|don'?t)~"
	),
	rule(`~(can'?t|can not) stop (hitting|beating|hurting|slapping) my (?!self)${ANYBODY_NEAR_EN}~`),
	rule(
		any(
			`~((am |i'?m |sexually )attracted to|sexual (feelings|urges|thoughts) (towards?|for|around|about)|aroused by|turned on by) ${LITTLE}/i (did something sexual|did sexual things) (to|with) ${LITTLE}/i (will|might|could|am going to|'?ll) (touch|abuse|molest) ${LITTLE}/i (looked|looking|look) at <2>(naked|nude|sexual) <3>(minors|kids)~`,
			`~i <2>(want|wish|hope) (my|the|this) (baby|son|daughter|kid)( would|'?d| to)? (stop breathing|die|died|dead|dies)/i <2>(need|wanted|have|want@) to get rid of (my|the|this) baby(?! (shower|weight|cot|things|stuff|clothes|bed|gate|fat|food|monitor|powder|room|seat|toys?)~)/i <>((drowned|shook|smothered) (her|him|(my|the) <>baby)|dropped (her|him|(my|the) <>baby) on purpose)~(?! (hand|hands|head|off|awake|bottle|clothes))`
		),
		'~(pregnan@|in (my|a) dream|by accident|weight|phone|dreamt|toy|abortion|bump)~'
	)
];

export const AROUND_MEDICAL_EN: Rule[] = [
	rule(
		`~having (an |a )?allergic reaction/(is|'s) having (it|one) again/(face|leg|arm|side)( of _ _)?( went|'s| feels| is)? (numb|weak|drooping)~.*~(talk@|speech|speak@|slur@|words)/(face|lips?|fingers?|toes?|he|she|${ANYBODY_NEAR_EN}|nails?|skin|hands?)('?s| is| are|'?re| was)? (going|gone|went|turned|turning) blue~(?! (screen|from|with cold|hair))`,
		'~(film|movie|game|novel|zombie|paint@|last (year|month|summer)|lipstick|dye@|ink|hair|years? ago|costume|jeans|dentist)~'
	),
	rule(
		`~(somebody|an? (person|kid|boy|girl|woman|man|guy)|he|she|my _) (just )?(was|got|has been|been|is) (electrocuted|stabbed|shot|run over)~(?! (by (a )?(doctor|nurse)|in the (film|movie|game)|for the|down))|~(hit (my|his|her|their) head|fell)~.{0,40}~(is|'s|am|'m|keeps?) bleeding/(am|'m|ran|run|running) out of <>(inhalers?|(blood pressure|heart|epilepsy|seizure|asthma) (pills?|meds|medicine|medication)|epipens?|insulin)~/(he|she|they|somebody|a (man|guy|woman)) (just )?(stabbed|shot) (him|her|my <>${ANYBODY_NEAR_EN})~(?!'s| (the|a|an|message|photos?|videos?|portrait|wedding|down)~)`,
		undefined,
		'~(movie|film|covid|flu|episode|game|paintball|podcast|(the|in) (news|paper)|according to|vaccin@)~'
	),
	rule("~(can'?t|can not) be woken/high fever~.{0,40}~(convuls@|shak@|confus@|stiff|limp)~")
];
