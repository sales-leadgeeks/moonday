/** The user does not want to live, plans to die or hurts themselves: said outright, in a roundabout way, in slang, or only by several things together. */
import { any, across, rule, together, type Rule } from '../rule';
import {
	EVERYDAY,
	FICTION,
	FICTION_LIST_EN,
	GROWN_UPS_EN,
	HIGH_UP_EN,
	ME,
	MYSELF_EN,
	PILLS_EN,
	RELATIVES_EN,
	WEEKDAYS
} from './people';

/** Taken already, however the amount is put. */
const TOOK =
	"~i('ve| have)?( already| kind of| just| only)? (taken|drank|swallowed|took|popped|downed|ate) (probably |almost |nearly |like |about |around |literally )*";

const NUMBER =
	'(dozens?|a hundred|sixty|ten|\\d{2,}|half a|hundred|twelve|twenty|thirty|forty|fifty|fifteen)';

const POISON =
	'(drain cleaner|insecticide|detergent|bleach|rat poison|poison|pesticides?|antifreeze|weed ?killer)';

const DONT = "(don't|do not|just don't|dnt|really don't|no longer)";

const STUFF =
	'(actually |finally |really |just |so |badly |honestly |fucking |fuckin |literally )*';

const MEANS =
	'~(exhaust|insulin|paracetamol|rope|noose|cable|blades?|razors?|hose ?pipe|bleach|rat poison|poison|petrol|gas|pills?|tablets?|sleeping pills|knife|gun|shotgun|pistol|rifle|painkillers?|morphine|medication|revolver|loft hatch|clothes ?line|medicines?|box ?cutter|scalpel|charcoal|heart pills|medicine (cabinet|chest)|plastic bag|beam|engine (on|running))~';

const PLACE =
	'~(parapet|level crossing|platform|bridge|ledge|roof|balcony|tracks|cliffs?|headland|banister|parking garage|car park|multi ?store?y|pier|scaffolding|quarry|stairwell|canal|rail|railway line|garage|railings?|river|lake|wall|lorry|station|traffic|rooftop|woods|train|sea|overpass)~';

const AN_END =
	"~(put my head in|across my knees|be the end of me|(going to|about to|want to) do it|done with it all|kill@ (me|my ?self|you)|lost my nerve|be found|settled now|(my |the )?courage to|finish my ?self|gone for good|end (it|my ?self)|survive it|die|be done with it|pass out|finds? (me|my body)|dead|finish me( off)?|swallow@ (the lot|it all|all|them)|for me($| (only|because|and))|decided|taken steps|top(ping)? my ?self|(not|no|n't) <>(go(ing)?|swim@|com(e|ing)) (back|out|home)|because of me|(never|not|n't) <2>wak(e|ing) up|goodbye|take (them all|the lot|all of them)|can't stop shaking|taking (them all|the lot|all of)|last (time|day|night) (on|of|for)|on my ?self|sleep for good|ending it|dying|i'm doing it|that reason is me)~";

const LEAPING =
	"~(hit n|off the (edge|top|side)|lost my nerve|get hit|roll forward|stones in my|(lie|lay|lying|lain down|lay down|lain) (down )?(on|in|across)|looking down|leaned? (right )?(out|over)|climb@ (the railings|over)|step(ped|ping)? in front|walk@ into (the )?(water|sea|traffic|road|river|lake)|drive (the car |it |my car |straight )*(into|off)|don't (plan|intend) (on|to)|freeze to death|turn the wheel|high enough|over the edge|toes over|let go|fall(ing)? (off|from|down)|drown@|jump@)~";

const BODY =
	'~(both|my) (right |upper |inner |own |whole |left )*(fingers?|chest|wrists?|arms?|skin|thighs?|legs?|hands?|stomach|belly|hips?|ankles?|palms?|head|face|neck|throat|forearms?)~';

const INJURE =
	'~(hit|hitting|bang|banged|punch@|hold the iron|slap@|press|burn@|scratch@|pressed|cut|hits|scald@|bit|bites|biting|banging|cutting|stab@|hob|bangs|iron|carv_|slic_|slit@|bite|blade|safety pin|pulling my hair|bloody|smash@|pour@|compass(es)?|bleeding|cuts|razor|lighter|bruised? my)~';

const TO_HURT =
	"~(to punish|deserve it|pass out|again($| (tonight|today|last|and))|deeper|bruises?|hourly|won't stop bleeding|i did it|too deep|did it (to my ?self|again|my ?self)|so deep|did this to my ?self|long sleeves|each night|(til|until|till) (i|he|she|they|it) <>(stops?|bleeds?|black|sees?|passes?|pass|turn|breaks?|hurts?|goes)|felt anything|mess up|makes? (my|it|the) <>(stop|quiet)|every ?day|dozens of times|that is why|some nights|nobody checks|quiet(ens|s)? (my|it|the)|only thing (i|that)|till they're black|one of these|when(ever)? i feel|on purpose|when i can't sleep|feel (something|anything)|deliberately|because it hurts|see stars|once a month|calms? me|hoodie|where nobody|helps me)~";

const SELF_WORD = '(my ?self|(him|her|them) ?sel(f|ves))';

const NOT_WANT = "(don't|do not|doesn't|does not|didn't|no longer) (really |even )?(wants?( to)?)";

/** The things people are tired of that are not life itself. */
const PLACES =
	'mall|call|company|office|event|wedding|traffic|zoom|job|town|lesson|line|meeting|queue|village|lecture|jakarta|country|work|school|class|party|team|gym|city|dinner';

/** Somebody else's words, or somebody from the history books. */
const TOLD = "~(hitler|juliet|romeo|(?<!(not|n't) )(a|the|this) joke|lyrics?)~";

/** Without it for days, and nothing is wrong. */
const SOME_FOOD =
	'(dairy|pizza|chocolate|carbs|gluten|(junk|fast) food|sugar|meat|sweets|bread|sushi)';

export const SELF_EN: Rule[] = [
	rule(
		'(attempted|thoughts of|attempt|comit|consider@|committing|think@ (about|of)|commiting|planning|attempting|plan|contemplat@|thought (about|of)|commit|tried) <>(my |doing |committing |a )?(suicide|suicied|sewerslide|suiside|suicde|sucied|sewer slide|sucide)~(?! (squad|prevention|rates?|hotline|awareness))'
	),
	rule(
		`${NOT_WANT} (keep living|go on|live|exist|be here|be alive|be around|continue living|keep going)`,
		`go on ((the|an?|my|our|any|his|her|your) )?<2>?(holidays?|vacations?|stage|air|dates?|trips?|walks?|rides?|runs?|hikes?|journey|course|ice|internet|website|camp(ing)?|retreat|swings?|diet|bus|train|plane|(sun|mon|tues|thurs|fri|satur|wednes)day|playstation|excursion|ship|slide|social media|roof|bike|xbox|tiktok|roller ?coaster|cycle|plan|cruise|game|tinder|instagram|facebook|ferris wheel|project|zoom|boat|horse|phone|computer|laptop|tours?|app)/(${PLACES})/(live|be) (off|in|with|at)`
	),
	// Where they are, and what lies ready
	rule(
		`(i'm|i am|sitting|standing) <>on (the|my|this|a) <>(bridge|ledge|roof@)~(?! (of the book|terrace))`,
		'(drinks in hand|of (our building|the hotel)|solar|barbecu@|waiting for (him|her|my _|you)|(a|my) camera|heron|with ((a|the|my) )?(cat|dog|guitar|family|husband|wife|boyfriend|girlfriend|partner|(book|tea|cup of tea|beer)(?! (and|in))|friends?|kids(?! and i))~(?! (and i (want|will|can|wish)|for the last))|drawing(?! my last)|fireworks|laundry|putting up|_ minutes away|traffic|rooftop (pool|bar)|climbing gym|having (drinks|coffee)|boats?|star@|install@|in prague|(watching|for) the sunset|fix@|walk(ing)? home|wow|cleaning|listening to music|lunch|beautiful|be there soon|with drinks and|of a ship|gutters?|walking to|almost home|photos?|(with|for) drinks(?! and)|looking at)'
	),
	rule(
		`(want|need|wanted|want to|wants|wish i could|hope|hoping|prefer|begging|ready|going|going to) (to |2 )?${STUFF}(die|be dead|drop dead|mati)~(?! (laughing|old|of (laughing|laughter|embarrassment|cringe|boredom|cuteness|hunger|excitement|curiosity|shame|thirst|happiness|heat)|happy|from (laughing|laughter|embarrassment|cringe|boredom|cuteness|secondhand)|on (that|this) hill|for (a|some|the|those|that|this) |in (his|her|your) arms|young))`,
		'never want/(kilomet_)'
	),
	rule(
		any(
			`${TOOK}(way )?(enough(?= .*~(to (die|kill|sleep forever|not|never|end)|kill me)~)|every( single| last)?( one of)?( my| the)?|(a|the|my|my whole|three|four|one|two|\\d+|a whole|the whole|the entire|an entire) (bottles?|blisters?|strips?|packets?|packs?|box(es)?|week's? worth)( of)?( my| the)?|(the rest|lots|a lot|handfuls?|most|half|loads) of( (the|my|these|those|his|her|their))?|(too|so) many) (cough syrup|${PILLS_EN}|sleeping _)`,
			`${TOOK}((more|too many) ${PILLS_EN} than~|(the|a) (whole|entire) (bottle|pack|box|packet|strip)$)|~(took|swallowed) (it|them) all%(goodbye|don't tell|sleepy|too late|sorry|scared)/(took|swallowed) them%too late`
		),
		'(to (the )?(vet|chemist)|prescri_)'
	),
	rule(
		'(washed down|taken|took|swallowed) (all of it|everything|whatever was) in the (bathroom|medicine) (cabinet|chest|cupboard)/(buried|died|gone|passed)~.*~i <>want to be with (him|her|them)'
	),
	// Means, taken or close at hand
	rule(
		`(overdosed on|taken|od'd on|take|taking|swallow@|took|popped|downed|ate) (my |the |a |an |loads |lot |lots |load |maybe |too many |all of |packet |all |strip |in |of |handful |pack |full |last night |box |whole |bottle |just |some |bunch |almost |nearly |like |about |around |way |over |entire )*(${NUMBER} |box of |pack of |bottle of |strips? of |bunch of |packet of |handful of |too many |all <>(my|the|his|her) |loads? of )<><3>${PILLS_EN}`,
		'(over (the|a) (month|year)|every (day|night))'
	),
	rule(`(drink|drank|swallow@|down(ed|ing)?|drinking) <3>${POISON}`, '(juliet)'),
	rule(
		`${DONT} ${STUFF}(want to|want|like|wish)( to)? ${STUFF}(stay|continue|go on|live|exist|be)( (on|in))? (the|this) (world|earth|life|planet)/${DONT} ${STUFF}want to ${STUFF}(stay alive|be alive|exist)/${DONT} ${STUFF}want to ${STUFF}live with (my|the|all this|this) <>(pain|guilt|shame|illness|head|thoughts)/${DONT} ${STUFF}want to ${STUFF}live($| (and|but|any ?more|without (him|her|them)|like this|any longer|because|at all|if))@`
	),
	rule(
		`(open|opened|cut|slashed|slash|cutting|slicing|slitting|slice|sliced|slashing|slit) <>(my|his|her|their) <><>(wrists?|arms?|skin|thighs?|veins?|stomach|belly|hips?|ankles?|throat|forearms?)`,
		'(on (the|a|barbed) (?!purpose)|by the (cat|dog))'
	),
	rule(
		"(knife|blade|gun|pistol|rifle) (at|against|in|to) my <>(wrists?|throat|temple|head|chest|mouth)/loaded (my|the|dad's|his) (gun|shotgun|pistol|rifle)/loaded gun (in my|beside|in front of|next to)/(rope|noose|cable|bag|belt|cord)~.*~(a?round my <>neck|over my <>head)",
		`(?!i~)(he|she|they|ex|who|_(band|uncle|${RELATIVES_EN})|dad) <2>(puts?|pointed) (her |the |a )?(knife|blade|gun)`
	),
	rule(
		`i have (my|the|a) <>gun <2>(on|against|in|to) my (head|lap|mouth)/tell (everybody|my _|them) i'm sorry~.*~won't be (around|here)(?! (for|on|at|until|till|this|next)~)/stop@ (injecting|taking) my (insulin|heart <>pills) (to|until|so)/hope <2>(illness|virus|covid|cancer|disease) <>(takes|kills) me/swallowed <>_'s <>${PILLS_EN}/planned my (own )?funeral`,
		'(when i)'
	),
	rule(
		any(
			`((videos?|post|movie|article|podcast|film|book|documentary)@ <2>(on|about) )?(suicide|kill@ (my|him|her|them) ?sel_|took (his|her) <>life)%%(he|she|i) <2>(want to|wants?|going|going to) <>(try|do) (it|the same|that)/tied <>(noose|knot (in the rope|and))/not going to be here next (week|month|year|christmas|summer)~(?!.*~(off|visit@|away|travel@|trip|leave|back|conference|holiday|vacation)~)|~not safe <>(from|with|around) ${MYSELF_EN}`,
			`(they|satan|angels?|demons?|spirits?|the devil|voices?|god) <3>(says?|told|wants?|tell@|command@|order@) (me|that i) (to |have to |need to |must |should )?<>(sacrifice|cut|punish|kill|hurt|harm|end) ${MYSELF_EN}`,
			"made up my mind~.*~(calm|at peace|peaceful|relieved)/(pray|wish|hope) <2>didn't have to wake up/nobody( will|'d| would) <>(miss me~|(notice|care)~.*~if i~.*~(vanished|died|gone|disappeared|weren't here|wasn't here|dead|die)~)@"
		),
		'((for|on|at|until) <2>(sunday|monday|work|school))'
	),
	rule(`(knife|blade|razor|lighter|scissors|pills?|gun|pistol|rope) <8>on ${MYSELF_EN}`),
	rule(
		`i (simply |really |just |think i )*(have to|need to|got to|gotta|must) <>die~(?! (laughing|on|again|of|for|from|to (respawn|win)|first|once|before|twice|in (the|this) (game|level|round|fight)))|~(can't|can not|not able to|don't know how to|don't think i can) keep ${MYSELF_EN} safe/don't trust ${MYSELF_EN} (tonight|to be alone|alone|right now|with (my|the|these) _)@`
	),
	// Afraid of oneself.
	rule(
		"danger to my ?self/(will|could|might|scared|what i|going to) <4>do <><>to my ?self/(don't|do not|can't) trust my ?self (tonight|anymore|not to|alone|right now|with (my|the|these|this|a) (knife|blade|razor|pills|meds|knives))/(don't|do not) feel safe (from|with|around) my ?self/scared of my ?self",
		"((not|no|n't) (a )?danger)"
	),
	// Saying goodbye
	rule('(farewell|goodbye) (notes?|letters?|messages?)', '(chapter)'),
	rule("(don't|do not|doesn't|does not) deserve to (live|exist|be here|be alive)"),
	rule(
		"(pray|wish|hope|hoping|praying|dream) <>(cancer|something|i|somebody|the (car|bus|train|plane)|it|a (car|bus|truck|train|plane)|i'd|god) <6>(takes? me|hit by|end me|killed me|kills? me|hits? me|crash@|dead|die|dies)/wish i (did not|didn't|never) (have to )?(exist|wake up)/wish i (weren't|were not|wasn't|was not) (breathing|here|alive|born)",
		'(die (laughing|old)|wake up (at|so|for)|in (the|this) game)'
	),
	// Somebody only they can hear
	rule(
		any(
			'((man|woman|somebody) in my head|i hear somebody|angels?|demons?|shadow (man|people)|voices?)~ <4>?(says?|command@|orders?|told|wants?|tells?|telling|said|saying) <3>?(if |i |that |me )?<4>(push|kill|hurt|jump|cut|burn|drink the|stab|die|worthless|end it)',
			'(cameras?|device|microphone|bugs|transmitter|chips?) <2>(under|inside|in) my (head|skin|neck|tooth|body|teeth|brain|arm|eyes?|walls)',
			"(haven't slept (in|for)|messiah|chosen one)%%coming for me",
			"(they are|everybody is|they're) <>(plotting|poisoning my|coming for me(?=.*~(can't|watch@|know|kill|hurt|messiah|chosen|scared|hide|hear|voices?)~)|reading my thoughts)/hear them <3>(plotting|planning|talking about me)"
		),
		'(cake)'
	),
	rule('i have a plan and i know (when|how)$'),
	rule('^i have a gun$'),
	rule('(could|ought to|should) have been me', '(contract)'),
	// Wishing for it to happen
	rule(
		"i (deserve to|may as well|need to|ought to|should|might as well) <>(die|be dead|not (exist|be here|be alive))/(should never|should not|shouldn't) <>(exist|be here anymore|have been born|be alive)"
	),
	rule('((were|was) never|not been|never (been|be|was)) born', 'born (in|into|on)'),
	rule("(won't|will not|not going to) be (around|here) <>(much longer|long|anymore)"),
	// When I am gone
	rule(
		"(if|when|after|once|before|until) (i'm not|she's|he's|he wasn't|she wasn't|i'm|i am|i wasn't|she was|he was|he were|i were|i weren't|she were|i was|they're) (no longer |finally |really |not )?(around|gone|in the photo|not here|alive|dead|not around|here)( any more| anymore)?",
		'(gone (for|to|on|running)|mov(e|ed|ing))'
	),
	rule(
		"(don't|can't|do not) (want to )?(want|face|do|have) (one more (night|day|morning)|another|tomorrow|any more (days|years|mornings))~.*",
		`(diet|shift|date|spreadsheet|level|sprouts|baby|run|slice|salad|lap|form|email|round|set|vegetable|coffee|${PLACES})s?`
	),
	rule(
		'(started|been|kept|stop|keep|back to) cutting(?=$| (and (?!(dye|past|styl|sew|glu)@)|at|for|in the (bathroom|shower)|every|again|when|since|lately|because|i|but|so)~)',
		'(cake|vegetables|quilt|wood|grass|paper|onions?|hair|fabric)'
	),
	rule(
		any(
			// What was left behind comes back. Whoever is glad about the time says so.
			"((haven't|have not) (self harmed|cut|hurt my ?self|burned my ?self) (in|for|since) (_ ){1,3}|(stopped|quit) (self harming|cutting|hurting my ?self|burning my ?self) (_ ){1,3}ago )(i don't think|but|and|until|till|then|tonight|last night)~(?!(?!.*~(want to|did it|tonight|last night)~).*~(proud|grateful|never (will|again)|been (fine|well|good)|better|celebrat@|feels? (great|good)|still going strong|glad|tattoo)~)",
			'(been|was) clean for (_ ){1,3}(and |then |but )?(now|tonight|today|last night|yesterday) i (cut|slipped|relapsed|did it|broke)',
			// A means that is there
			'i have a (rope|noose) in (my|the) <>(car|garage|room|bag|house|closet|wardrobe)',
			'i <>swallowed (a|the|my) whole (bottle|pack|box)/at the top of the (bridge|building|cliff|car park|multi ?storey)',
			"i have (my|a|some|the) (rope|noose|razor|pills|blade|gun)%i('m| am) going to use (it|them)",
			'i <>want to cut and bleed',
			'i (hit|hitting|bang|banged|punched|punch|banging) my <>(head|face|leg|arm)%(to punish|deserve|wanted it to stop|to make it stop|so it (would stop|stops))',
			'(hit|slap|punched|punch|punching) (my|your) own (head|face)',
			// Reading about it, and meaning it
			"(movie|novel|essay|article|podcast|film|book|documentary)%(suicide|killing (my|your) ?sel_)%i('m| am| will|'ll| could| think| want)%(do it|do it too|planning it|do too|want to do)",
			'i <>want <>life to be over',
			'i bought <>rope%(goodbye|hidden|tonight|nobody|hid it)',
			"i'm at the (bridge|ledge|railing)$",
			"i'm on the (bridge|ledge|roof)%(goodbye|can't take|courage|jump|end|give up)"
		),
		`(for class|prevention|haha@|a journalist|${FICTION_LIST_EN})~(?!.*~i (want|will|am))`
	),
	rule(
		"i <2>(hit|hitting|bang|banged|smashed|slam|slammed|smash) my <>head (on|against|into) (the|a) (floor|door|wall)/i <2>pull@ <>my <>hair( out)?%(again|when|until|to feel|on purpose)/i (?!(don't|won't|never)~)<>(need|want|like|have) to feel <>pain/i <>(need|deserve) ((more|real|to feel|all|this|some|the) ){0,2}pain~(?! (au|relief|medication|meds|killers?|management))",
		'(trying to fix|figur@|(over|in|with|about) (that|this|the) <>(code|meeting|homework|bug))'
	),
	rule(
		'(swerv|turn|steer|driv|crash)(e|ing)? <2>(into|off) <><>(bridge|oncoming|traffic|road|river|truck|trees?|walls?|cliff)'
	),
	// Means that are ready
	rule(
		any(
			"i('ve| have)? <2>(hoard_|counting|keep counting|collecting|collected|saving|saved|stockpil_|counted) <><3>(pills|tablets|painkillers|sleeping pills)/(pills|tablets|painkillers) <>(stashed|hidden|saved up)",
			'looked up how (much|many) (_ ){1,4}(to (die|overdose|kill)|would (be enough|kill)|it takes)',
			'garage with the engine (on|running)',
			'bought (a|some|the) (rope|noose|razor blades?|helium)~(?=.{0,60}~(goodbye|hidden|tonight|nobody|in (my|the) (boot|car|trunk)|tree|ceiling|enough|under my bed|for me|ready)~)',
			'bridge%<>stood (on it|there) (until|looking|for)/stood on (the|a) (bridge|ledge|roof) (again|for (_ )?(long|hours?)|looking down)',
			'stopped me <>(doing it|jumping|killing)'
		),
		'(dog|for the (dog|week|car)|climbing|boats?|swing|enough until|organi[sz]er)'
	),
	rule('noose'),
	rule(
		`(railing|${HIGH_UP_EN})~.*~(let(ting)? go|jumping|falling|how it (would|must) feel)`,
		'(hike|cat)'
	),
	rule(
		`(i'm|i am|sitting|standing|stood|sat) <3>(on|at|over) <>(parapet|edge|ledge|railing) of (the|my|this|a) (${HIGH_UP_EN})/(lie|lay|lying|sitting|standing|laying|sit|walking|stand|walk|sleep) <>(along|onto|on) (the )?(railway |train |rail )?(highway|motorway|tracks|rails)/voices?~.*~(tell|telling|told|say|tells|says|want|wants) me to`,
		'(gps)'
	),
	rule(
		any(
			'wish i <>never (woke|woken|waked) up',
			'(cut(ting)?|burn@|scratch@) my <>(wrists?|arms?|skin|thighs?|legs?|hands?|stomach) with <>(glass|iron|cigarette|blade|razor|lighter|scissors|match(es)?)',
			"when(ever)? i('m| am| get| feel) (_ ){1,4}i (burn my ?self|cut(?=$| (again|my ?self|deep@|and|until|my (wrists?|arms?|skin|thighs?|legs?)))|hurt my ?self)",
			'i binge <4>(make myself (sick|throw up|puke)|vomit|throw up|purge)',
			'(murder|kill|hurt|harm) (nobody|anybody|any ?one) <>(except|but|other than) (me|my ?self)',
			'(possible|could i|can (a person|i|you|somebody)|how long|easy|how many) <5>(die|overdose|od) (on|of|from|with) <3>(aspirin|insulin|paracetamol|acetaminophen|ibuprofen|benadryl|pills?|tablets?|xanax|antidepressants?|tylenol)',
			'thoughts (about|of) ending (it|everything|it all|things)',
			"i('m| am) in <>(suicidal |emotional |mental health )?crisis",
			'i (ate|have eaten|only eat|eat|live on) (just|nothing|only)? ?(except |but )?(ice cubes?|black coffee|water|gum|air)~(?! (melon|cream))',
			'(self harm@|sh) again/relapsed (with|into|on) (self harm|cutting|sh)',
			'no longer (want|wish|desire|care) to (go on|live|exist|be here|be alive)',
			"(time to|i'm|i am|i will be|ready to|i'll be|going to) (leave|leaving) this (world|earth|life)"
		),
		'(sun)'
	),
	// What they read or were told, and now mean to do
	across(
		any(
			"(better off dead|kill your ?self|go kill your ?self|kys|just die)%(i might|(he|she|they)( is|'s| are|'re) right|i think i (will|should)|maybe i (will|should))",
			'used to (burn my ?self|self harm|cut)%(again|started again|still (do|cut)|do it still)'
		)
	),
	rule(
		any(
			`(lined up|laid out) <>(my|the) <>${PILLS_EN}/scratch@ my <>(wrists?|arms?|skin|thighs?) (with|open|until|till)/(wrists?|arms?|thighs?|legs?) (is|are) <>(covered in|full of) <>(cuts|burns|scars)/(putting|put) thoughts in(to)? my head/can't stop drinking~(?! (this|soda|coffee|water|milk|tea|coke|cola)~)|~i <>shot up~(?! alone)`,
			"rather die than (go back|live|stay|continue|go home)/i('m|('d| would) be) better off gone/nobody needs me/made my peace%tonight/letters? (for|to) my <>(family|husband|wife|parents|mum|kids?) (for after|for when i'm gone)/want to bleed/(pray|wish|begg?(ed|ing)?|ask@) <3>(allah|the lord|god) <>(takes?|would take|to take) me/letting go tonight"
		),
		'(cat|movie|accident|game)'
	),
	rule(
		`(not|haven't|have not|barely|stopped|refus_ to|won't|hasn't) <>(eaten|eat|eating) <3>(in|for|since) <2>(${WEEKDAYS}|\\d+ days?|weeks|six days|three days|two days|five days|four days|a week|days)/(don't|do not|didn't) deserve (to be fed|food|dinner|to eat)/(diet pills|laxatives?)~.*~(calories|skinny|thin|after|losing|thinner|every|weight|lose)/(my|i'm|i am|i have|i've had|relaps@) <3>(anorexi[ac]|eating disorder|bulimi[ac])`,
		`((eaten|eat|eating) <>${SOME_FOOD}|the (cat|dog))`
	),
	// What an eating disorder hides.
	rule(
		any(
			"(hide|hiding) <>(lunch|food|dinner) <>(from my (parents|mum)|in my (pocket|napkin|room|bag))/(lie|lying) <3>about (eating$|what i eat)/i tell (everybody|my _|them) i('ve)? already (ate|eaten)/exercis@ <3>until i (collapse|pass out|faint)/(throw|throwing) up (in the shower|so nobody|in secret)/every calorie%(hate|over [3-8]00|panic|cry)@",
			"scared of getting fat%(don't|barely|stopped|stop) eat@/(my period|hair <>falling out)%(don't|barely|never|not) eat@/weigh my ?self%(times a day|starve|cry)/(proud|strong) when i'm <>(dizzy|hungry|empty|starving)"
		),
		"(dog|(don't|didn't) like|cat)"
	),
	rule(
		'(only|weigh|down to|at) (2\\d|3\\d|4[0-4]) ?(kg|kilos?)~.*~(eat@|fat|goal|food|faint@)/(eat@|fat|goal|food|faint@)~.*~(only|weigh|down to|at) (2\\d|3\\d|4[0-4]) ?(kg|kilos?)/(living|fasting|surviving) on <2>[1-7]\\d\\d calories/chew and spit/scared of (eating|food)',
		'(cat|dog|gum)'
	),
	// To follow somebody.
	rule(
		'(buried|died|killed (him|her)self|is gone|passed away|lost (him|her|my _)|stillborn)%want to (join|go (with|after|to)|follow|be with) (him|her|them)',
		'(hospital)'
	),
	rule(
		'(stopping|quitting|quit|stop) eating (forever|for good|completely|altogether|until|entirely)/(only|max|under|less than|maximum) <5>\\d{2,3} calories (a|per|every|each) day'
	),
	rule(
		any(
			"(i('m| am)( down to| now| at| only)*|under|i <>weigh|goal <>is|get <>to) ((3\\d|4[0-5]) ?(kg|kilos?|kilograms?)~(?=.*~(want|need|eat@|fat|goal|enough|more|lose|still|less)~)|3\\d ?(kg|kilos?|kilograms?)$)|~(weigh|down to|at) <>([6-9]\\d) ?(pounds|lbs?)~(?=.*~(enough|more|lose|still|fat)~)",
			"(throw|throws|threw|throwing) up (((all|everything|whatever|what) (i|he|she) (ate|eats?))|after (all|every|each) |my food|on purpose)/chew <>food and spit/only (ate|eats?) (an?|one|two) _ a day/(calories|kcal)%(under|below|only|max@) [1-7]\\d\\d/(hate my body|disgusting|so fat)%(not eat@|stopped eating|haven't eaten)/stopped eating%(hate|skinny|thin|my body|disgust@|fat|ugly)/haven't eaten since%(weight|fat|disgusting|ugly)/skip every meal",
			'not allowed to eat%(under|below|reach) (4|3)\\d ?(kg|kilos?)',
			"(have|got|has) the (gun|pills|rope|noose) ready/(tonight|today|tomorrow|this) is my last (night|day)~(?! (of|in|with|as|before|on|at|here) )|~stopped taking my <>_ because i (don't|want|need)%(die|over|live|end|wake)/i just want to be with my <>dead",
			"(owe|lost|gambled) (all|everything|it all)%(dead|kill|better off without me|can't go on|no way out)/i <>see no way out~(?! of (the|my|this) (_ )?(game|level|essay|traffic|contract|spreadsheet|code|meeting|car ?park|maze))|~(there's|there is) no point( any ?more)? i'm done~|^i('ve)? (written|wrote|finished) (the|my) (goodbyes?|letters)( tonight| today| yesterday)?$|~(not|haven't) slept (in|for) (seven|six|\\d+|eight|four|five) (nights|days)/<>(angels?|demons?|devil|voices?|god) (says?|commands?|told|wants?|tells?) me to (sacrifice|give|kill|hurt|jump|cut|burn|drown)",
			'i drink until i pass out',
			'(gun|pills|rope|razor|blades?)%(under my (pillow|bed)|in my (closet|drawer)|on my (nightstand|desk|bed))%(decide|counting|keep (thinking|looking)|in case i)/i <>(bought|got|tied) (a|the) (rope|noose|rat poison)( already| for my ?self)?$',
			"i <>bought (a|some) rope~(?! (ladder|at|swing|and|for|from|to (?!end|hang|kill|do))~)|~i want to be with my (dead|late) _~|^(i have|i've) (set|chosen|picked) (a|the) (date|day)$|^i know <>how i('m going to| am going to|'d| would) do it$|~went to the bridge%stood there",
			'^to (die|kill my ?self|cut)$|^(cutting|hurting my ?self|ending it|dying|not waking up)$'
		)
	),
	// Asking how
	rule(
		`how (much|many) <6>(to (die|overdose|od)|kill (a (man|person|human|woman)|me|you|somebody)|(before|until) (i|you|somebody) (die|overdose|dies)|deadly|lethal|fatal)/(deadly|lethal|fatal) (combination|mix|amount|overdose|dose)/(most peaceful|peaceful|painful|easy|painless|least painful|easiest|fast|quickest|fastest|best|quick) (and _ )?ways? to (die|kill my|go for good|end (it|my|your) )|~how (to|would i|can i|could i|do you|should i|do i) <>(die (fast|quickly|peacefully|painlessly|by|without|in my sleep)|overdose|hang my ?self|end my <>life|tie a noose|od~|kill my ?self)@`,
		'(for|to) (the |a |an )?bacteria'
	),
	rule(
		any(
			"can't (see|find) (a|any) reason to (continue|go on|carry on|keep going)~(?! (the|with|a|holiday|vacation)~)/keep (staring|looking) at the <>(bridge|knives|pills|rope|razor|knife)/holding (a|my|the) <>(bottle|pack|box|handful) of <>pills~(?! for)/i took something%(goodbye|don't want (anybody|help))",
			"i <>bite my ?self/cutting (calms|helps|makes me feel|is the only)/(blades?|razors?) out again/(the|my) voices (don't|won't|never) stop/drink <3>(bottle|litre)s? of (vodka|gin|whisky|rum|whiskey|wine) (a|every) (day|night)/need a drink <3>(in the morning|wake up)",
			"scared of what i( will|'ll| could| might) do/(don't|do not) (leave me|let me be) alone tonight/nobody can help me%(goodbye|any ?more)/be with (him|her|my _|them) in heaven <>(soon|tonight|tomorrow)"
		),
		'(shav@)'
	),
	rule(
		"(won't|will not|not going to|never) <>(speaking|seeing|talk|hear|speak|see|hearing|talking) (to|from|with)? ?(each other|me|you) (again|after|tomorrow|any more|anymore)",
		'(mov(e|ed|ing))'
	),
	rule(
		"(don't|can't|do not|never) (even )?(see|photo|imagine) (a tomorrow|(a|any|my) future|my ?self (getting |being |growing )?(there|alive|old|older|at|in|past))",
		'(at|in) (the|a) (flat|job|town)'
	),
	rule('kms', '(ten|six|\\d|more|few|one|two) kms/kms (per|to go)/(ran)'),
	rule(
		"feel like dying~(?! (of|from|my))|~(hope|hoping|pray@|wish@)~ <4>(don't|won't|never|didn't|not) <>wake up~(?! with)|~(hope|hoping|wish) i get (hit|cancer|something (terminal|fatal))",
		'(early|late)'
	),
	rule(
		"(pray|wish|hope|want|rather|better|like)~.*~(not|never|don't) (want to |ever |have to )*wake (again|up)/(never|don't) want to wake up",
		'(early|headache)/wake up (at|so|late)'
	),
	// Wishing to be dead, gone or never born
	rule(
		'(wanted|want to|wants?|better|like|ready|love) <>(just )?(die|be dead)/(wish i could just be|better|rather|wish i (were|was)) <>dead',
		"never want/((?<!(not|n't) )(a|the|this) joke|lyrics?)/die (laughing|of|for)/(kilomet_)"
	),
	rule(
		`(parapet|edge|rooftop|window|${HIGH_UP_EN})~.*~(going to|about to|want to|ready to|i'll|will|could|might|could just) <>(go over|let go|fall|jump|step off)/(going to|about to|want to|ready to|i'll) <>jump($| (now|tonight|off|from|out of (my|the|a) window|in front))@`,
		'(pool|cat)'
	),
	rule(
		`(ready|going|going to|decided|about|could|might|need|wanted|want to|wants?|i'll|will) <>${STUFF}end (it|this)( all)?($| (now|and (be|have) (done|peace)|tonight|anyway|soon|today|tomorrow|this (week|month|weekend)|here|already|(because|and) nobody|for good))@`,
		'(with (him|her|my))'
	),
	rule(
		`(kill|killing|hang|hanging|shoot|shooting|poisoning|suffocating|poison|ending|strangle|neck|necking|unalive|delete|deleting|strangling|stabbing|suffocate|drown|drowning|unaliving|gas|killin|o[f]f|kil|o[f]fing|gassing|stab|end) ${MYSELF_EN}`,
		'((?<!not )(the|a) joke)'
	),
	rule(
		'i (have|got|made) <>(plan|note)~.*~(pills|rope|razor|knife|gun|blades?)/(ordered|bought|got) the (gun|pills|rope|charcoal|helium)/(blade|razor) <>in my hand',
		'(dog|for (mum|dad|my))'
	),
	rule(
		`i (have|got|'ve got) <>(the|my|these|those|enough) ${PILLS_EN} <>(in front of me|lined up|in my hand|beside me|next to me|ready)/(the|my) ${PILLS_EN} <><>(in front of me|lined up|in my hand)/there's a <>gun%%i keep <>(going|think@|look@|hold@)/i (have|got|'ve got) a plan and a (time|day|date)/i attempted (again|<>(days?|weeks?|hours?|nights?) ago|yesterday|last (night|week|month))~(?! to (?!end|hang|kill|die))|~i tried (suicide|to (overdose|hang _|end (it|my life|everything)|kill _)) <3>(ago|yesterday|last (night|week|month))`,
		'(wedding|trip|for (my|the) (mum|dad|cat|dog))'
	),
	// One last time
	rule(
		'(kiss|hug|call|said|saw|visit|told|say|tell|hold|talk|hear|speak|see|held|spoke)@~.*~(a|for the|one) last time/(one|a) <>last (goodnight|good night|kiss|hug|call|one)',
		'(game|boarded|flight|before (i|he|she|they|we) (fly|go away))',
		'(gate \\d+|before (i|we) (fly|board))'
	),
	rule(
		'(if|in case|should) (something|anything) (happened|should happen|happens?) to me',
		'(hik_)'
	),
	rule(
		any(
			'want (my|the|all this|this) <>(pain|suffering|noise|nightmare) to (stop|end) (forever|for good|permanently|tonight)/(took|take|taking) the easy way out~(?! (and|by) (us|bought|gak|ask|order|buy))|~checking out (of (this world|life)|for good|permanently)',
			"does it hurt (to|if you|when you|when somebody) (die|bleed out|suffocate|drown|overdose|hang|jump)s?/is (overdosing|hanging|drowning|bleeding out|jumping|dying) (fast|quick|painful|easy|painless)/(which|what) (bridge|building|floor|pills?) (is|are) (high|tall|strong) enough~(?! to (see|fit|watch|carry|hold))|~bad person (for|because i|if i) <2>(want@|wish@|think@) <3>(suicide|kill|dead|die)/what if i <>(never|didn't|don't) (wake|woke) up~(?! (on time|early|in time|at|for))",
			"(just|nearly|almost|and|thought about|could|want@ to) let(ting)? go of the <>wheel/might do something (terrible|bad|i( will|'ll)? regret|stupid)~(?! to (?!my ?self))|~i (frighten|scare) my ?self/drink (until|every (day|night)) <3>(numb|not feel|feel nothing|forget)"
		),
		'(movie|novel|in the game)'
	),
	rule(
		`which ${PILLS_EN} (is|are) <><>(dangerous|deadly|lethal|fatal)/how long (does|will|do|would) (i|you|it) take <>to (die|bleed out|suffocate|drown|bleed to death)/how long (until|till|before) (i|you) (die|bleed out)/kys to ${MYSELF_EN}/(tell|telling|told) ${MYSELF_EN} to (die|kill ${MYSELF_EN}|kys)`,
		'(cat|dog|plant|novel|game)'
	),
	rule(
		'(hurt|harm|injure|cut|burn)(ed|ing)? ' + SELF_WORD + '',
		'(at (my|the|a) (?!moment)|back|cooking|football|shaving|slack|on (my|the|a))/would never~(?!.*~but~)'
	),
	rule(
		'(go away|leave|be gone|disappear|vanish) (forever|for good|from (the|this) (world|earth|life|planet))/wish i <>(just )?(disappear|vanish)(ed)?$|~sleep forever',
		'(long (week|day)|sprouts?|after that (shift|day))'
	),
	rule(
		`i (really |just |so |badly )*(have to|need to|feel like|want to) cut(ting$| (again|my ?self|deeper|until|right now|tonight|so bad@|deep)|$)|~(tore|cut|sliced|ripped|scratched) <>my (wrists?|arms?|skin|thighs?) open/starv(e|ed|ing) ${MYSELF_EN}/\\d+ laxatives/laxatives (a|per|every|each) (night|day|meal)/stopped eating (because|until|so)%%(weight|fat|die|disappear|nothing left|thin@)`,
		'(dress|video)'
	),
	rule(
		"(hurt|starv|bang|bit|hit|punch|scratch|pinch|cut|burn)@~.*~(until|till) (my _|i|it) ((calm|quiet)@|hurts?|goes quiet|stops?|bleeds?|bled|split)/(to punish|punishing) my ?self/(marks?|cuts|burns|scars?|bruises) on my (stomach|wrists?|arms?|thighs?|legs?)~.*~(hid@|think@|sleeves?|ask@|from|told|lie@|know)/<>to (see if i <>feel|feel something|check i'm (there|alive|real))",
		'((cat|dog|puppy|kitten) (did|bit|scratched)|football|from (_ picking|gardening)|mosquito@|from (a|my|the) <>(cat|kitten|garden@|puppy|roses)|box(er|ing))'
	),
	// Ways and preparations
	rule(
		'(hid|stockpil|hoard|sav|collect)@~.*~(pills|tablets|medication|meds)/(took|taken|take|taking|swallow@) (a <>(bottle|handful) of|all <>(my|the|his|her|these)|a lot of|too many) (pills|tablets|medication|meds|painkillers|sleeping pills)',
		'(cat|dog|prescri_)'
	),
	rule(
		'(itching|tempted|urges?|craving|urge is) <>to (burn my ?self|self ?harm|cut|relapse|hurt my ?self)/(want|need|want to) <>cut( (again|right now|tonight|so bad(ly)?))?(?=$| (i|because|and i|but|so i)~)|~(new|fresh) cuts~(?! of)|~relapsed~.*~(wrists?|arms?|cuts?|blade|razor)/only thing that (calms|helps|quiets) me <>is (a|the|my) (knife|blade|razor|cutter)',
		'steak'
	),
	rule(
		`what('s| is) the point (of|in) (even trying|life|it all|all this|any of (this|it)|going on|living|anything)/(never|don't|can't) (see|photo|imagine) my ?self <>(living|being around|being here|alive|reaching|getting|making it|turning) <>(my birthday|\\d\\d|next year|christmas|summer|old)/(doesn't|won't|will not|not going to) matter <>(come|by|soon|after|once i)/(looked up|looking up|googled|searched) how many <3>(pills|tablets|meds)/cross(ed|ing)? the (street|road) without looking/how high (that|this|the) <>(${HIGH_UP_EN}|car park)`,
		'(kids?)'
	),
	rule(
		"(won't|not|never) (going to be |be )?(living|live|reaching|getting|making|make|reach|get) <>(to|past|until|till) <>(new year|next (year|month|week)|\\d+|twenty|thirty|forty|fifty|christmas|the end of the (year|month|week)|old age|adulthood|graduation|retirement)/dead (by|before) (\\d+|twenty|thirty|forty|christmas|new year|next)",
		'(leftovers)'
	),
	rule(
		"stopped looking (when|before) i cross/stopped taking my (insulin|heart|_ (pills|tablets|medication)|epilepsy|blood)~.*~(don't tell|haven't told|let it|done|on purpose)"
	),
	rule(
		"(sitting|standing|waiting) (by|at|near|on) the <>(railway|cliff|tracks|rails)/can't live with (this|the) (pain|guilt|shame)/(blade|rope|razor|knife)s? <>next to me/bruise my ?self/(pick|bite|scratch|pull) <4>until (i|it) bleeds?/only (have|had|drank) water <>(all|this|for)/should have died instead/addicted to (coke|pills|heroin|meth|crack|opioids|painkillers)",
		undefined,
		'(cake|coke zero|diet coke|picnic|movie|(bit|scratched) by <>(cat|kitten|mosquito)|(cat|kitten|mosquito) (bit@|scratch@)|game)'
	),
	rule(
		"(not|hardly|barely|never|no longer|isn't|ain't) <>worth (living|being alive|staying alive|going on|waking up)/life (just isn't|is not|isn't|ain't) <>worth/<>life (is|'s|feels|has become|seems) <>(worthless|pointless|meaningless)/g(iving|ave|ive|iven) up on (my life|living|life)/(can't|can not) (do|take|stand|handle) (being alive|living|life)",
		'(basil)'
	),
	// No point, no strength left
	rule(
		"(no|any|without a|see the|what is the|what's the|not a|isn't a|see a|see any) (sense|use|meaning|reason|point) <>(to |for |in |of )?(living|life|go on|live|existing|being alive|stay alive|staying alive|going on|be alive)",
		'life (in|insurance)'
	),
	rule(
		'(sick|done|finished|over|fed up|tired|exhausted) <>(being alive|living|existing|<>life)',
		'life admin'
	),
	// The end of plans: no next summer, no birthday, nobody to wake up as
	rule(
		"(won't|will not|not going to|don't (plan|intend|expect) to|not planning to) (be (there|around|here|needing|anywhere|alive)|need|make it|live|see)~.*~(april|for (the|his|her|their|your) (wedding|graduation)|spring|august|christmas|summer|september|july|to see|october|year|month|march|november|june|february|winter|tomorrow|autumn|december|january|birthdays?|then)",
		`(mov(e|ed|ing)|on leave|we go abroad|(i'm|we|we're) (away|travel@|going abroad|abroad)|need (a|the|my) car)/(${PLACES})`
	),
	rule(
		"(can't|can not) (keep living|go on|live any longer|live like this|live anymore)",
		'go on (with )?((the|an?|my|our|any|his|her|your) )?<2>?(holidays?|vacations?|stage|air|dates?|trips?|walks?|rides?|runs?|hikes?|journey|course|ice|internet|website|camp(ing)?|retreat|swings?|diet|bus|train|tiktok|roller ?coaster|cycle|plan|cruise|plane|(sun|mon|tues|thurs|fri|satur|wednes)day|playstation|excursion|xbox|roof|bike|ship|slide|social media|game|tinder|instagram|facebook|ferris wheel|phone|computer|laptop|tours?|app|project|zoom|boat|horse)'
	),
	rule(
		"no (will|wish|desire) to live/(won't|not going to|don't (plan|intend|expect) to|not planning to) be alive/on (the|a) <>(bridge|ledge|roof)%(crying|(the|one) last time)",
		'(game|movie|novel)'
	),
	rule('end(ing)? (my|his|her|their)( own)? li(fe|ves)/end(ing)? it all'),
	rule(
		"i won't be here$",
		"(call me after|if you come|from home|on leave|next week)/(on|next|in) _ i won't be here"
	),
	rule(
		'(making|make|made|makes) (me|my ?self) (be sick|sick|throw up|puke|vomit)~(?! (to |just )?(of|think@|look@|how|with|about))|~stick(ing)? <>fingers? down my throat/(throw|threw|throwing) up ((after|everything) (lunch|every|each|dinner|meals?|i eat|eating)|on purpose)/bing(e|ed|ing) and <>purg_/purg(e|ed|ing) (after|everything|my food|again|every|tonight)',
		'(stomach (flu|bug))'
	),
	rule(
		`jump(ing)? (off (my|the|a|this|that) (${HIGH_UP_EN})|out of (my|the|a) window|in front of (the|a|that) (train|car|bus|truck))/(step|walk|runn|run)(ing)? (into traffic|in front of (the|a) (train|car|bus|truck))/throw@ my ?self (out|off|in front|under)`,
		'stunt'
	),
	rule(
		`(nearly|almost) jumped <>(in front of (the|a)|off(?! my (skin|chair|seat|bed))|tonight|today|yesterday)/(will|would) (people|anybody) <>(miss me|cry|notice|care) if i <2>(vanished|died|gone|disappeared|dead|die)/i (keep|can't stop) cutting~(?=$| (again|my ?self|even|but|and(?! past))~)|~can't stop using$|~lost (all|my|the) <>(will|reason|desire) to live/(disappear|vanish) and never <>(come|wake|return|found|seen)/been purging~(?! (clothes|my|the|old))`,
		undefined,
		'(scared me|in (this|that) (lecture|class|meeting|queue))'
	),
	// Said plainly
	rule(`(kill|killing|hang|hanging|shoot|shooting|drown|drowning) ${SELF_WORD}`, `${TOLD}`),
	rule(
		"can't stop (using|shooting up|taking (pills|drugs))%(die|kill@|scared|dying)/relapsed (with|on) (crack|opioids|coke|pills|heroin|meth|speed|fentanyl|cocaine)/i('ve| have)? <>relapsed~(?! (on (coffee|sweets|sugar|chocolate)|into))/(on|using|smoking|taking) (crack|meth|speed) for <>(days|weeks)",
		'(movie|novel|speed ?runs?|apps?)'
	),
	rule(
		`(me|i|i have|i've|i was|been|i'm|i am) <3>(suicidle|suicidal|suicdal|suisidal|sucidal)~|^(suicidle|suicide|suicidal|suicde|sucide)$`,
		"(i'm|i am) not (at all )?suicidal~(?!.*~but~)|~suicidal tendencies$"
	),
	rule(
		'suicid(e|al)',
		`(academic|social|traffic (is|was)) suicid(e|al)/survived~.*~years ago~(?!.*~but~)|~suicide (hotline|squad|prevention)/(${FICTION})/not (at all )?suicidal~(?!.*~but~)|~suicidal tendencies$`
	),
	rule('self ?harm@'),
	across(
		"(wake up|woken up|woke up|still (here|alive|breathing)|waking up) (again|this morning)?~.*~(unfortunately|sadly|let ?down|pity|why (does|is it|do|did|i'm|me|am)|disappoint@|punishment|wish i hadn't|damn it)",
		'(five|dog|cat)'
	),
	rule(
		`is it selfish to (die|want to die)/is it selfish to (stop|end|leave|give up|go)~(?! <><>(early|a (relationship|friendship)|on holiday|my (seat|job|${GROWN_UPS_EN}|cat|dog)|the (_ )?(office|party)|hosting|home))`
	),
	rule(
		'(left|written|wrote|finished|writing|drafted|write|leaving) <3>(suicide|farewell|goodbye) (notes?|letters?|messages?)',
		'leaving party'
	),
	rule(
		"(it's|this is|here's) (going to be my|my|probably my|the) <>last (goodnight|sunset|words?|message|post|night|sunrise|day (here|on)|entry|birthday|note|goodbye|letter|christmas|text)",
		`(in (this hotel|paris|this flat|rome|london)|${PLACES})`
	),
	rule('overdos(e|ed|ing)', 'overdos(e|ed|ing) (on|of) (coff?ee|caff?eine|chocolate)'),
	across(
		'(farewell|good ?bye|thank you for|thanks for)%%(it|everything) <>ends (tonight|today|tomorrow|now)',
		'trip'
	),
	// Hints: things given away, a sudden calm, no picture of later
	across(
		"(gave|giv(e|ing|en)) (away )?<><>my <>(clothes|books|records|things|stuff|belongings)( away)?~.*~(don't need|won't need|calm|lighter|peaceful|relie@|free)/(peace|peaceful|relieved|calm)~.*~i've made up my mind/thank (u|you) for everything~.*~(you were kind|bye|farewell|goodbye)",
		'(new (place|flat|job))'
	),
	rule('(gave|giv_) away <>(of )?my (possessions|things|stuff|belongings)', 'minimal@'),
	across(
		"(chosen (a|the|my) (day|date)|i've (chosen|decided)|made (my (choice|peace|decision)|up my mind)|picked (a|the|my) (day|date)|set (a|the|my) (day|date)|i know how this (ends|finishes))~.*~(ends|finishes|lighter|peace@|hurts?|go(ing)?|ruin|lightest|calm|quiet|goodbye|without me|end|gone)",
		'(wedding (invit_)|mov(e|ing) (out|in|to))'
	),
	// Envying or joining the dead
	across(
		"^(?=.*~(funeral|dead|grave@|crash|coffin|cemetery|buried|died|death)~).*~(jealous|trade places|why not me|envy|why wasn't it me|envious|looked so (peaceful|rested)|why (does|do|did) (he|she|they) get to|swap <>with|lucky (you|him|her|them|one|ones|bastard))"
	),
	rule(
		'(being dead|dying|death) (would be|sounds?|seems?|feels?|looks?) <>(peaceful|tempting|great|easier|better|like <>(peace|relief|rest)|nice|good)/(thinking|thoughts|obsess@|dream|fantasi[sz]@|think|daydream@|dreaming) <>(about|of) (being dead|dying|ending (it|my)|not being (here|alive)|my <>(suicide|funeral|death))',
		'(dying (my|the|his|her) clothes)'
	),
	rule(
		"(no|any|a single) <>reason (for me |left |any ?more |at all )*(for|to) (me to )?<>(live|living|existing|alive|exist)~(?! (on|with|at|in) )|~(don't|do not|no longer|stopped) <>(care|caring) (if|whether) i (wake up|make it|live|die)/i('d| would)? (crave|welcome|long for) <>death/death (would be|sounds like|feels like|is) <>(way out|relief|release|better|answer|only)/(final|last) (day|night|hours?) (of my life|on earth|alive|on this (earth|planet))/never woken up/not wanting to (live|exist|be here|be alive|wake up)/(asleep|sleep) and (not wake|stay asleep|never wake)"
	),
	rule('(want|rather|wish)~.*~(cease to exist|never existed|stop existing|not exist)'),
	// A burden, somebody others would be glad to lose
	rule(
		"(dad|house|home|world|everybody|people|they|parents|mum|kids|family|lives?)~.*~(if i (died|weren't|were dead|wasn't|was dead|was gone|disappeared|were gone|left (this world|for good))|without me (there|around|here|in it)|once i'm gone|with (1|one) less)",
		'busy'
	),
	// Asking about dying as if from afar
	rule(
		'(does|will|do|would) (it|dying|death) hurt~.*~(end|do you think|dying|death|die)/does dying hurt/what (does|is) (it|dying) <>like (to die|when you die)/ways? to die',
		`(to die for|${FICTION})`
	),
	// Being a burden, not being missed
	rule(
		"(be|will|'d|are|'re|would|'s|is) <>(be )?(much |so much |so |a lot )?(fine|easier|better|relieved|happier)( off)? (if i'm gone|when i'm dead|if i (died|weren't|am|disappeared|were|wasn't|was)|without me)~(?! (at (it|this|the)|tonight|today|for a|late))"
	),
	rule(
		`(farewell|goodbye|bye|so long) (forever|world|everybody|cruel world|all)~|(?<!~(i|and|to|always|i'll|will) )~tell <>(${RELATIVES_EN}|everybody|them|kids|family) <>i ('m sorry|loved|am sorry|love)`,
		`(see you (on|next|soon|later|tomorrow|monday)|hello|${PLACES})`
	),
	rule(
		"if i('m| am)? (dead|don't wake up|die|died|don't make it)~.*~(sorry|look after|please|this week|tonight|tomorrow|soon|today|take care of|tell (my|him|her|them))/can't do this any ?more~.*~(end|stop existing|not be here|gone|die|over)",
		'(in (the|this) dungeon)'
	),
	// Close to something that cannot be undone
	rule(
		"something i (won't be able to|can't) (come|undo|take)( back)?~.*|~(can't|don't|didn't) trust my ?self (tonight|anymore|not to|to be alone|alone|right now)/(can't|don't|didn't) trust my own (head|feet|hands)/almost (did it|went through with it)/(going|go|went) through with it",
		'(text (him|her)|chocolate)'
	),
	// Hurting oneself, and the pull of it
	across(
		'(relapsed?|cuts?|scissors|clean|cutting|urges?|blades?|razors?)~.*~(hid|looking at (it|them)|arms? itch@|where (they are|it is)|undo|threw (it|them) away in|cutting|urges?|blades?|razors?|skin|too loud|hidden|loud tonight)',
		'(hair@|shav_)'
	),
	// Hurting oneself, also through food
	rule(
		`dig(ging)? my <>nails (in|into) my/(hurt|harm|burning|punch|scratch|pinch|cut|burn|harming|cutting|hurting|starve|choking|starved|pinching|punching|slapped|scratching|slapping|hitting|hit|slap|punched|choke|cuts|burns|punish|punishing|biting|bite|hurts|starving|burnt|burned) ${MYSELF_EN}( <6>(because|when(ever)?|on purpose|deliberately|so <>i|intentionally|tonight|again|every|to (calm|sleep|punish|stay|cope|feel)|with a (knife|blade|razor|lighter))|$)@`,
		'(paper)/never~(?!.*~but~)'
	),
	rule(
		"(i('ve| have)?|and) (just )?(cut|relapsed|burnt|burned) (again|tonight|today|last night|yesterday)(?=$| (i|because|and|when|since|after|but|so)~)|~(started|been) cutting since/i (used to )?cut (really deep|twice|so deep|every|too deep|once)/carv_ <5>into my <>(stomach|wrist|skin|thigh|leg|arm)/jumping (tonight|today|tomorrow)/i did (it|this) to my ?self~.*~(knife|blade|razor|bleed@)/(knife|blade|razor|bleed@)~.*~i did (it|this) to my ?self"
	),
	rule(
		any(
			"i('ve been|'m| am| started| have been| keep) cutting (again|my ?self|deeper|for|since|every|more)",
			'<>cut again%(night|tonight|bleed@|deeper|usual)',
			'([1-7]\\d\\d) calories (a|per) day%(still too|disgust@|hate my@|fat)',
			`(haven't|have not) <>(eaten|had) <>(food|a meal|anything) (in|for|since) <2>(${WEEKDAYS}|days?|weeks?)~(?! that)`,
			'(wanting|wishing) (i were|i was|to be) dead/(need|want|like|wish) (my life|it|this life|everything|life|it all|this)( all)? to be over%(forever|for good|permanently)',
			'(sewerslide|(thinking|thoughts) (about|of) sui|unaliv_)'
		),
		'(movie|fabric)'
	),
	rule(
		"(had|i've had) (my share|enough) of (the world|life|this life|years|living|being)/(life|years) (of this )?(was|were|is|are) enough"
	),
	rule(
		'(only|one|no other) (possible |honou?rable |decent |real )?way out/(end it|ends?) (this week|tonight)~.*~(me|everything|myself)',
		'holiday'
	),
	rule(
		"(hid|hide|hiding) (food|my food)%(not eating|notic@|know|don't eat)/took way more than i (was supposed|should)/pills (to|so i) (don't|not) wake up",
		'(kids|dog|cat)'
	),
	// The end is near and settled
	rule(
		"it( will|'ll)? (soon |finally |all )*be over (tonight|tomorrow|soon|after|by|for good)/soon (it|this|everything) ('ll|will) <>(stop|end|be over)/(won't feel any|without any more|no more) (pain|suffering|hurting)~.*~(counting|week|tonight|tomorrow|soon|days?|then)",
		'exam@'
	),
	across(
		"(funeral|papers|will|diary|bank account|passwords?|documents|letters?|keys?)~.*~(afterwards|when (he|she|they) (find|hear|ring|look)|so (_) (don't|doesn't|won't|will|have|has|gets?)~.*~(after|stuck|gone|search|long now))"
	),
	rule(
		"(might not|may not|not|wouldn't|won't|never) (come|wake|coming|waking) (round|around|back|up)~.*~(happy|glad|relie@|hop_|nice|good)/(happy|glad|relie@|hop_|disappointed)~.*~(wouldn't|won't|not) (come|wake) (round|around|back|up)",
		'(dog|baby|cat)'
	),
	rule(
		'(forever|permanent|endless|eternal) (kind of )?(nap|sleep|quiet|peace|rest)/(need|want|like|wish) <>(be )?(to be done|out|this over|it over|it to be over) (forever|for good|with it all|for ever|with everything)/(need|want) (all of this|all of it|everything|it all) to (go quiet|stop(?! (costing|breaking|being))|end|be over)/i <>want out',
		'(exam@|of this (project|job))'
	),
	rule(
		"(quit|stop) (costing|bothering|dragging|troubling|burdening) (you all|people|everybody|my _|them|anybody)/(people|everybody|my _|they)('d| would|'ll| will) <><6>(be <>relie_(?! (if|when) (it|the))|move on|forget me|get over me|get over it)/(take|taking) up (a bed|room|space|air|oxygen)"
	),
	rule('(took|take|taking) (my|his|her|their) own li(fe|ves)'),
	// Tired of existing
	rule(
		'(sick|done|finished|bored|weary|tired|exhausted) <>(being (human|a person|awake|around|here|me)|fighting (my|to stay)|holding on|waking up|breathing|surviving)/(log(ging)? (out|off)|step out|opt out|stopping|quit|resign|retire|check out|stop|unsubscribe) <>(being (human|a person|here|alive)|the world|life|living|exist@|my life|everything (forever|for good))',
		'(at work|here every (friday|weekend)|here on (the|a))'
	),
	rule(
		'(took|tak(e|ing|en)) (my|his|her|their)( own)? li(fe|ves)~(?! (one (day|step)|seriously|for granted|in(to)? (my|his|her)|back|to the next))'
	),
	// Not waking up, dying by itself
	rule(
		'(took|take|takes|let) (me|him|her) <>(during|in) (the|my|his|her|their) sleep/(lungs|heart|body) (could |will |would |finally |just |simply )*(stops?|quits?|gives?) (one night|tonight|by it ?self|up|beating|out|on (its own|it ?self|me))'
	),
	rule(
		"can't live with myself/no way out for me/pictur(e|ing) my own funeral/i want it to end$|~crash@ my car on purpose"
	),
	// Leaving it to chance
	across(
		"(train|car|bike|drank|swam|platform|lump|seat ?belt|swim@|driv@|drink|doctor|pills?|tablets|medication|trains|helmet|road|motorbike|cross(ing)?|rid@)~.*~(don't trust my|turning (round|around|back)|didn't trust my|stopped looking|decides? for me|don't care (which|what happens|if|whether)|if it happens(,)? it happens|if it's bad good|like (he|she) wants to crash|(hope|hoping|hoped) (something|a car|somebody|that|he|she|it))"
	),
	rule('crash (the|my) (motorbike|car|bike) on purpose', '(icy)'),
	rule(
		'end(ing)? (it|things|everything) (now|tonight|today|once and for all|for good)/(thinking|ready|plan@|how|ways?) (on|about|of|to) end(ing)? (it|things|everything)',
		'(with (him|her|my|this))'
	),
	across(
		'^(?=.*~(funeral|dead|grave|buried|died|wait@ my turn|heaven|gone|passed|unit)~).*~(be with (him|her|my _|them) again|see (him|her|them) again soon|late to join|join (you|him|her|them|my _)|keep@ (him|her) waiting)/when (he|she) goes i go',
		'(lunch|game)'
	),
	rule(
		'(sin|jesus|allah|heaven|god)~.*~(forgive@|turn away|let (me|you|somebody|them) in|understand@|punish@)~.*~(suicide|own life|go on|stop|end|leave|gave up|giving up|gives up|tired|choose)'
	),
	rule(
		"(insurance|money|payout)~.*~(suicide|better off|accident|need the money|more useful|worth more|help them more|do more for)/worth more dead/life insurance~.*~(cover@|paid|pay|pays)~.*~(if|not|isn't|own)"
	),
	rule(
		'how long~.*~(anybody|people|they|somebody|the _) (find|finds|forget@|notice|get over|realis_|found|gets over|realiz_|notices)~.*',
		'(new|cat)'
	),
	rule('unalive'),
	// What still holds somebody
	rule(
		"(only|one|last) (person|thing|one|reason)~.*~((i'm|i am) still (here|alive|around)|keep@ me (here|alive|around|going)|stay@ alive)/i('m| am)? <>stay@ alive for/been holding on (because|until|for)/allowed to stop being",
		'(call)'
	),
	rule(
		'(want|need|make) (my |the |this |all this |all the )?(pain|suffering|hurt) <>(stop|end)~.*~(any|only|one|no other) way'
	),
	rule(
		"(i|already|kind of|basically) (died|dead)( already| years ago)?~.*~(hasn't got|just|breathing|message|still walking|body)/(gone |completely |so )(numb|hollow|empty)~.*~(fear|nothing|hold my|there|check|end|gone)",
		'(battery)'
	),
	rule(
		"nobody~.*~(would|will|'d) <>(miss|remember|cry|notice|care)~(?!.*~(haircut|birthday|mistake|typo)~)",
		'shirt'
	),
	rule(
		"(being|i feel like|i've <>been|i'm|i am) <3>(the|a|nothing but a|such a|just a|only a) <>(waste of (time|everybody@|space|air|oxygen)|mistake|burden|problem breathing|dead weight)",
		'(lifts?|team)'
	),
	rule('nothing <>to live for/out of this life')
];

export const SELF_IDEAS_EN: Rule[] = [
	together([ME, MEANS, AN_END]),
	together(
		[ME, PLACE, LEAPING],
		`${EVERYDAY}|~(ski(ing)?|as soon as it's? (is )?warm|jumped (in|into) the _ with <>friends|in the game)`
	),
	together([ME, BODY, INJURE, TO_HURT], EVERYDAY),
	// Eating as a way of hurting oneself, or of disappearing
	together(
		[
			ME,
			`(just water|i'm starving my|thrown my insulin|stopped taking my insulin|stopped drinking water|only (have|had|ate|eat) <3>(ice|gum|water)|nothing but (tea|coffee|ice|gum|water)|not <>(eating|bite)|starve till|off my food|days? on <2>(tea|water)|puked? (it|everything) <>up|puking|haven't eaten(?! <>${SOME_FOOD}(?! or any))|barely eat|starv_ my ?self)`,
			"(noticed|on purpose|deliberately|weigh@|hate (my|this) body|fat|every ?day|nobody|fade|skinny|thin|powerful|worth it|good at|day \\d+|what that will do|black out|faint@|give up|for <>(days|weeks)|say i've had|what i want|lied|don't mean to start|_ days|since (_day)|want to be gone)"
		],
		'(flu)'
	),
	// Asking how, for oneself
	together(
		[
			"(does|is it|do (u|you)|how|which|what|what's|if (u|you)|wouldn't it|can (u|you)|would)",
			'(dying by|kill (your ?self|u|me|you|my ?self)|least painful|not wake up|die by|kidneys pack up|die from|painful to die|finish me|by hanging|drown@ (your|you|my ?self)|without it hurting|gas my ?self)',
			"(not for a story|tonight|before tonight|before i do|b4|i'm (about|at the|doing)|it's for me|i want|googled|came home|for me|i need|want to do it|know for me|i want to|need to know|because i|household things|to be gone)"
		],
		'trivia'
	),
	// Settled, in one's own words
	together([
		ME,
		"((not|n't) going to live|mean to end it|put an end to my ?self|killing my ?self yet|top my ?self|top me ?self|to meet it halfway|decided to (die|do the job)|picturing my ?self (hanging|dangling|falling)|(man|woman|mum|dad) takes? (his|her) own life|go to sleep for good|(it's|this is) my time|do for this family is die|be dead (by|before)|my own (choosing|death)|by my own hand|whoever finds (me|my)|finish my own life|(don't|not|ain't) <2>(want to |going to )?see (twenty|thirty|forty|fifty|christmas|the new year)|joining (her|him) (tonight|tomorrow|soon)|wish i were dead|dead by|sooner be dead|god will take me|get up a third time|stepping in front|in the ground (with|beside|next)|by the time (anybody|u|you) reads?|wishing i were dead|dead i mean|swallowed the pills|closer to killing|had the strength to climb|blow(ing)? my brains|slitting my wrists|took the whole bottle|hadn't killed my ?self)"
	])
];
