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
	"~i('ve| have)?( already| kind of| only| just)? (took|taken|swallowed|drank|popped|downed|ate) (probably |almost |nearly |like |about |around |literally )*";

const NUMBER =
	'(dozens?|twenty|thirty|forty|fifty|a hundred|sixty|fifteen|twelve|half a|hundred|\\d{2,}|ten)';

const POISON =
	'(drain cleaner|pesticides?|antifreeze|weed ?killer|insecticide|rat poison|poison|bleach|detergent)';

const DONT = "(don't|do not|just don't|no longer|really don't|dnt)";

const STUFF =
	'(really |just |so |badly |actually |fuckin |honestly |finally |fucking |literally )*';

const MEANS =
	'~(exhaust|hose ?pipe|rat poison|poison|scalpel|petrol|gas|pills?|tablets?|bleach|sleeping pills|knife|box ?cutter|clothes ?line|revolver|plastic bag|beam|charcoal|gun|shotgun|pistol|rifle|insulin|medicine (cabinet|chest)|paracetamol|engine (on|running)|rope|noose|cable|blades?|razors?|loft hatch|painkillers?|morphine|medication|medicines?|heart pills)~';

const PLACE =
	'~(parapet|level crossing|quarry|railings?|rail|railway line|cliffs?|headland|platform|train|bridge|ledge|roof|balcony|tracks|pier|banister|garage|parking garage|car park|multi ?store?y|overpass|scaffolding|station|traffic|rooftop|stairwell|sea|canal|lorry|wall|river|lake|woods)~';

const AN_END =
	"~(dead|sleep for good|done with it all|across my knees|taken steps|that reason is me|put my head in|for me($| (and|only|because))|kill(s|ed|ing)? (you|me|my ?self)|decided|on my ?self|i'm doing it|be the end of me|survive it|be done with it|gone for good|end (it|my ?self)|top(ping)? my ?self|(not|no|n't) <>(go(ing)?|swim(ming)?|com(e|ing)) (out|home|back)|lost my nerve|pass out|finish me( off)?|finish my ?self|(going to|about to|want to) do it|die|be found|because of me|finds? (me|my body)|swallow(ed|ing)? (the lot|it all|all|them)|last (day|night|time) (on|of|for)|take (them all|the lot|all of them)|can't stop shaking|taking (them all|the lot|all of)|ending it|dying|(never|not|n't) <2>wak(e|ing) up|goodbye|settled now|(the |my )?courage to)~";

const LEAPING =
	"~(hit n|turn the wheel|don't (plan|intend) (on|to)|freeze to death|drown(ed|ing)?|jump(ed|ing)?|stones in my|step(ped|ping)? in front|roll forward|over the edge|get hit|toes over|let go|(lie|lay|lying|lay down|lain down|lain) (down )?(on|in|across)|fall(ing)? (off|from|down)|looking down|off the (top|edge|side)|lost my nerve|walk(ing)? into (the )?(sea|river|lake|water|traffic|road)|climb(ed|ing)? (the railings|over)|drive (the car |it |straight |my car )*(into|off)|high enough|leaned? (right )?(out|over))~";

const BODY =
	'~(my|both) (right |upper |inner |left |own |whole )*(wrists?|arms?|skin|thighs?|legs?|hands?|head|chest|face|neck|throat|belly|palms?|fingers?|stomach|forearms?|hips?|ankles?)~';

const INJURE =
	'~(hit|hitting|bang|banged|banging|scald@|press|scratch@|pressed|cut|burn@|pour(ed|ing)?|cutting|slic_|smash@|lighter|carv_|cuts|biting|bite|punch@|slap@|slit@|hits|hob|razor|blade|compass(es)?|stab@|hold the iron|iron|safety pin|bit|bites|bangs|bloody|pulling my hair|bleeding)~';

const TO_HURT =
	"~(to punish|deserve it|again($| (and|tonight|today|last))|won't stop bleeding|when i can't sleep|feel (something|anything)|deeper|bruises?|pass out|only thing (that|i)|on purpose|deliberately|i did it|nobody checks|quiet(s|ens)? (my|it|the)|so deep|too deep|one of these|did it (to my ?self|again|my ?self)|felt anything|that is why|each night|dozens of times|long sleeves|once a month|calms? me|hoodie|where nobody|(until|till|til) (i|he|she|they|it) <>(stops?|bleeds?|sees?|passes?|pass|turn|breaks?|hurts?|goes|black)|see stars|did this to my ?self|makes? (my|it|the) <>(stop|quiet)|till they're black|some nights|mess up|every ?day|hourly|because it hurts|helps me)~";

const SELF_WORD = '(my ?self|(him|her|them) ?sel(ves|f))';

const NOT_WANT =
	"(don't|do not|doesn't|does not|didn't|no longer) (really |even )?(want to|wants?( to)?)";

/** The things people are tired of that are not life itself. */
const PLACES =
	'lesson|traffic|school|class|meeting|queue|lecture|office|team|dinner|zoom|wedding|call|village|gym|jakarta|country|mall|party|line|city|job|town|event|work|company';

/** Somebody else's words, or somebody from the history books. */
const TOLD = "~(hitler|juliet|(?<!(not|n't) )(a|the|this) joke|lyrics?|romeo)~";

export const SELF_EN: Rule[] = [
	rule('noose'),
	rule(
		'(attempted|thoughts of|consider@|contemplat@|attempting|planning|plan|attempt|committing|thought (about|of)|commiting|think(ing)? (about|of)|comit|commit|tried) (to )?(committing |my |doing |a )?(suicide|sucide|suicde|suiside|sucied|sewer slide|suicied|sewerslide)~(?! (squad|prevention|hotline|rates?|awareness))'
	),
	rule(
		`${NOT_WANT} (keep going|continue living|keep living|go on|live|exist|be here|be alive|be around)`,
		`go on ((the|an?|my|our|any|his|her|your) )?<2>?(holidays?|vacations?|stage|air|dates?|trips?|walks?|rides?|runs?|hikes?|tours?|cruise|cycle|excursion|camp(ing)?|journey|diet|course|retreat|swings?|slide|roller ?coaster|ferris wheel|plane|train|bus|boat|ship|bike|horse|roof|ice|phone|computer|laptop|internet|website|app|game|xbox|playstation|tinder|zoom|instagram|facebook|tiktok|social media|(mon|tues|wednes|thurs|fri|satur|sun)day|project|plan)/(${PLACES})/(live|be) (off|in|with|at)`
	),
	// Where they are, and what lies ready
	rule(
		`(i'm|i am|im|sitting|standing) <>on (the|a|my|this) <>(bridge|ledge|roof@)~(?! (of the book|terrace))`,
		'(drawing(?! my last)|photos?|with ((the|a|my) )?(cat|dog|guitar|friends?|(book|tea|beer|cup of tea)(?! (and|in))|kids(?! and i)|family|husband|wife|boyfriend|girlfriend|partner)~(?! (for the last|and i (want|wish|will|can)))|wow|laundry|rooftop (bar|pool)|climbing gym|be there soon|traffic|(a|my) camera|walk(ing)? home|gutters?|fix@|_ minutes away|of a ship|solar|photos|fireworks|star@|install@|in prague|heron|lunch|beautiful|drinks|boats?|sunset|waiting for (him|her|my _|you)|walking to|almost home|listening to music)'
	),
	rule(
		`(want|need|want to|wants|hope|hoping|wish i could|begging|ready|going|going to|prefer|wanted) (to |2 )?${STUFF}(die|be dead|drop dead|mati)~(?! (laughing|old|from (laughing|laughter|embarrassment|cringe|boredom|cuteness|secondhand)|in (his|her|your) arms|of (laughing|laughter|embarrassment|cringe|boredom|cuteness|excitement|curiosity|thirst|shame|heat|happiness|hunger)|young|happy|on (that|this) hill|for (a|the|this|that|some|those) ))`,
		'never want/(kilomet_)'
	),
	rule(`(drank|down(ed|ing)?|drink|swallow(ed|ing)?|drinking) <3>${POISON}`, '(juliet)'),
	rule(
		any(
			`${TOOK}(way )?((most|handfuls?|lots|loads|the rest|half|a lot) of( (my|his|her|their|the|these|those))?|(so|too) many|every( last| single)?( one of)?( my| the)?|(my|the whole|a|my whole|an entire|the entire|the|one|two|three|four|\\d+|a whole) (box(es)?|strips?|packets?|blisters?|packs?|week's? worth|bottles?)( of)?( my| the)?|enough(?= .*~(to (die|kill|sleep forever|not|never|end)|kill me)~)) (cough syrup|${PILLS_EN}|tylenol|sleeping _)`,
			`${TOOK}((too many|more) ${PILLS_EN} than~|(the|a) (entire|whole) (box|strip|packet|pack|bottle)$)|~(took|swallowed) (it|them) all%(don't tell|sleepy|goodbye|sorry|too late|scared)/(took|swallowed) them%too late`
		),
		'(to (the )?(vet|chemist)|prescri_)'
	),
	// Means, taken or close at hand
	rule(
		`(took|taken|take|taking|swallow(ed|ing)?|overdosed on|od'd on|popped|downed|ate) (my |the |a |all of |packet |way |whole |some |almost |nearly |like |about |around |over |in |of |pack |handful |bottle |full |bunch |an |maybe |all |last night |box |strip |loads |lot |entire |load |lots |too many |just )*(${NUMBER} |handful of |pack of |packet of |bottle of |box of |strips? of |too many |all (of )?(my|the|his|her) |bunch of |loads? of )(of )?<3>${PILLS_EN}`,
		'(every (day|night)|over (the|a) (year|month))'
	),
	rule(
		`${DONT} ${STUFF}(wish|want to|want|like)( to)? ${STUFF}(stay|continue|go on|live|exist|be)( (on|in))? (the|this) (world|earth|life|planet)/${DONT} ${STUFF}want to ${STUFF}(stay alive|be alive|exist)/${DONT} ${STUFF}want to ${STUFF}live with (my|the|all this|this) <>(pain|guilt|illness|shame|head|thoughts)/${DONT} ${STUFF}want to ${STUFF}live($| (if|and|but|any ?more|like this|any longer|without (him|her|them)|because|at all))@`
	),
	rule(
		'(took|taken|washed down|swallowed) (all of it|everything|whatever was) in the (bathroom|medicine) (cabinet|chest|cupboard)/(passed|died|buried|passed away|gone)~.*~i (just )?want to be with (him|her|them)'
	),
	rule(
		"(knife|blade|gun|pistol|rifle) (at|against|in|to) my (own )?(head|chest|wrists?|temple|throat|mouth)/loaded (my|the|his|dad's) (gun|shotgun|pistol|rifle)/loaded gun (in front of|in my|beside|next to)/(bag|belt|rope|noose|cable|cord)~.*~(a?round my (own )?neck|over my (own )?head)",
		`(?!i~)(he|she|they|ex|who|dad|_(${RELATIVES_EN}|uncle|band)) <2>(puts?|pointed) (her |the |a )?(knife|blade|gun)`
	),
	rule(
		'(cutting|sliced|cut|slit|slitting|slicing|slice|slashed|slash|open|opened|slashing) (up )?(my|his|her|their) (own )?<>(wrists?|arms?|skin|thighs?|forearms?|throat|veins?)',
		'(on (the|a|barbed) (?!purpose)|by the (cat|dog))'
	),
	rule(
		`i have (my|the|a) <>gun <2>(on|against|in|to) my (head|lap|mouth)/tell (everybody|my _|them) i'm sorry~.*~won't be (around|here)(?! (for|on|at|until|till|this|next)~)/stop(ped)? (injecting|taking) my (heart <>pills|insulin) (to|until|so)/hope <2>(cancer|virus|disease|covid|illness) <>(takes|kills) me/swallowed (the |my )?_'s <>${PILLS_EN}/planned my (own )?funeral`,
		'(when i)'
	),
	rule("(won't|will not|not going to) be (around|here) (for )?(much longer|anymore|long)"),
	rule(
		any(
			`((videos?|movie|article|podcast|film|book|documentary|post)@ <2>(on|about) )?(suicide|kill(ed|ing)? (my|him|her|them) ?sel_|took (his|her) <>life)%%(i|he|she) <2>(want to|wants?|going|going to) (to )?(try|do) (it|that|the same)/tied <>(noose|knot (in the rope|and))/not going to be here next (year|month|week|christmas|summer)~(?!.*~(off|back|visit@|leave|away|travel@|conference|trip|holiday|vacation)~)|~not safe <>(with|around|from) ${MYSELF_EN}`,
			`(voices?|angels?|demons?|they|spirits?|satan|the devil|god) <3>(says?|command@|order@|told|wants?|tell@) (me|that i) (to |need to |must |should |have to )?<>(sacrifice|end|cut|punish|kill|hurt|harm) ${MYSELF_EN}`,
			"made up my mind~.*~(peaceful|calm|at peace|relieved)/(pray|wish|hope) <2>didn't have to wake up/nobody( will|'d| would) <>(miss me~|(notice|care)~.*~if i~.*~(gone|disappeared|vanished|die|died|dead|weren't here|wasn't here)~)@"
		),
		'((for|on|at|until) <2>(sunday|school|work|monday))'
	),
	rule(
		`i (simply |really |just |think i )*(have to|need to|got to|gotta|must) (just )?die~(?! (again|on|of|for|from|to (respawn|win)|laughing|once|twice|before|in (the|this) (game|level|round|fight)|first))|~(can't|can not|not able to|don't know how to|don't think i can) keep ${MYSELF_EN} safe/don't trust ${MYSELF_EN} (tonight|alone|right now|with (my|the|these) _|to be alone)@`
	),
	// Afraid of oneself.
	rule(
		"danger to my ?self/(will|could|might|what i|scared|going to) <4>do (something |anything )?<>to my ?self/(can't|don't|do not) trust my ?self (tonight|alone|right now|anymore|not to|with (my|a|the|this|these) (knife|blade|razor|meds|pills|knives))/(don't|do not) feel safe (with|around|from) my ?self/scared of my ?self",
		"((not|no|n't) (a )?danger)"
	),
	// Saying goodbye
	rule('(goodbye|farewell) (notes?|letters?|messages?)', '(chapter)'),
	rule(
		"(hope|hoping|pray|wish|dream|praying) <>(it|something|i|somebody|the (car|bus|train|plane)|god|a (car|bus|truck|train|plane)|cancer|i'd) <6>(dead|die|dies|end me|killed me|kills? me|hits? me|hit by|crash(es)?|takes? me)/wish i (didn't|never|did not) (have to )?(exist|wake up)/wish i (was not|wasn't|weren't|were not) (here|alive|breathing|born)",
		'(die (laughing|old)|wake up (at|so|for)|in (the|this) game)'
	),
	// Wishing for it to happen
	rule(
		"i (might as well|may as well|deserve to|need to|ought to|should) (really |just )?(die|be dead|not (exist|be here|be alive))/(shouldn't|should never|should not) (even )?(exist|be here anymore|have been born|be alive)"
	),
	rule('(could|ought to|should) have been me', '(contract)'),
	// Somebody only they can hear
	rule(
		any(
			'(voices?|angels?|demons?|(man|woman|somebody) in my head|i hear somebody|shadow (people|man))~ <4>?(says?|command@|orders?|telling|told|wants?|tells?|said|saying) <3>?(if |that |i |me )?<4>(die|end it|push|worthless|kill|hurt|jump|cut|burn|stab|drink the)',
			'(cameras?|chips?|microphone|transmitter|device|bugs) <2>(in|under|inside) my (head|eyes?|tooth|arm|neck|skin|teeth|body|walls|brain)',
			"(haven't slept (in|for)|messiah|chosen one)%%coming for me",
			"(they're|everybody is|they are) (all )?(coming for me(?=.*~(can't|watch@|scared|messiah|chosen|kill|hurt|hide|know|hear|voices?)~)|plotting|poisoning my|reading my thoughts)/hear them <3>(plotting|planning|talking about me)"
		),
		'(cake)'
	),
	rule('i have a plan and i know (when|how)$'),
	// When I am gone
	rule(
		"(when|if|once|after|before|until) (i'm|i am|i'm not|he's|she's|they're|he were|i were|i wasn't|he wasn't|he was|she was|she were|i was|i weren't|she wasn't) (really |no longer |finally |not )?(gone|in the photo|not here|alive|dead|not around|around|here)( any more| anymore)?",
		'(mov(e|ed|ing)|gone (on|running|for|to))'
	),
	rule(
		any(
			// What was left behind comes back. Whoever is glad about the time says so.
			"(haven't|have not) (self harmed|cut|hurt my ?self|burned my ?self) (in|for|since) (_ ){1,3}(but|and|until|till|then|tonight|last night|i don't think)~(?!(?!.*~(tonight|last night|did it|want to)~).*~(proud|celebrat@|grateful|glad|never (again|will)|tattoo|feels? (good|great)|better|still going strong)~)",
			'(stopped|quit) (self harming|cutting|hurting my ?self|burning my ?self) (_ ){1,3}ago (but|and|until|till|then|tonight|last night)~(?!(?!.*~(tonight|last night|did it|want to)~).*~(proud|celebrat@|grateful|glad|never (again|will)|tattoo|feels? (good|great)|better|been (good|well|fine))~)',
			'(been|was) clean for (_ ){1,3}(and |then |but )?(now|tonight|today|yesterday|last night) i (did it|relapsed|cut|slipped|broke)',
			// A means that is there
			'i have a (rope|noose) in (my|the) <>(closet|wardrobe|house|room|bag|garage|car)',
			'i (just )?swallowed (the|a|my) whole (bottle|pack|box)/at the top of the (bridge|building|cliff|car park|multi ?storey)',
			"i have (a|my|some|the) (rope|noose|gun|pills|blade|razor)%i('m| am) going to use (it|them)",
			'i (really )?want to cut and bleed',
			'i (hit|hitting|bang|banged|banging|punch|punched) my (own )?(head|face|leg|arm)%(to punish|deserve|wanted it to stop|to make it stop|so it (would stop|stops))',
			'(slap|hit|punching|punch|punched) (my|your) own (head|face)',
			// Reading about it, and meaning it
			"(movie|novel|article|podcast|film|book|documentary|essay)%(suicide|killing (my|your) ?sel_)%i('m| am| could| will|'ll| want| think)%(do it too|do too|do it|want to do|planning it)",
			'i (just )?want (my )?life to be over',
			'i bought <>rope%(hid it|nobody|hidden|tonight|goodbye)',
			"i'm at the (bridge|ledge|railing)$",
			"i'm on the (bridge|ledge|roof)%(goodbye|end|give up|courage|jump|can't take)"
		),
		`(for class|${FICTION_LIST_EN}|haha@|prevention|a journalist)~(?!.*~i (want|will|am))`
	),
	rule(
		'i <2>(hit|hitting|bang|banged|smashed|slammed|smash|slam) my (own )?head (on|against|into) (the|a) (wall|floor|door)/i <2>pull(ing)? (out )?my (own )?hair( out)?%(again|when|to feel|until|on purpose)/i <>(need|want|like|have) to feel <>pain/i <>(need|deserve) <>pain~(?! (au|medication|meds|relief|killers?|management))',
		'(trying to fix|meeting|homework|figur@|code|bug)'
	),
	rule("(don't|do not|doesn't|does not) deserve to (live|exist|be here|be alive)"),
	rule(
		'(steer|driv|swerv)(e|ing) (into|off) (my |the |a )?(oncoming |car into <>)?(tree|cliff|wall|river|bridge|traffic|road)'
	),
	rule(
		"(don't|can't|do not) (want to )?(want|face|have|do) (another|any more (years|mornings|days)|one more (night|day|morning)|tomorrow)~.*",
		`(sprouts|date|round|shift|diet|baby|${PLACES}|set|coffee|spreadsheet|level|lap|slice|salad|form|vegetable|email|run)s?`
	),
	// Means that are ready
	rule(
		any(
			"i('ve| have)? <2>(hoard_|counting|keep counting|collecting|collected|saved|stockpil_|counted|saving) (up )?<3>(pills|tablets|painkillers|sleeping pills)/(pills|tablets|painkillers) <>(stashed|hidden|saved up)",
			'looked up how (much|many) (_ ){1,4}(it takes|to (die|kill|overdose)|would (be enough|kill))',
			'garage with the engine (on|running)',
			'bought (a|some|the) (rope|noose|razor blades?|helium)~(?=.{0,60}~(tonight|tree|ceiling|for me|ready|under my bed|goodbye|enough|in (my|the) (car|trunk|boot)|hidden|nobody)~)',
			'bridge%(i )?stood (on it|there) (for|until|looking)/stood on (the|a) (bridge|ledge|roof) (again|looking down|for (_ |an? )?(hours?|long))',
			'stopped me (from )?(jumping|killing|doing it)'
		),
		'(organi[sz]er|dog|boats?|enough until|swing|for the (week|car|dog)|climbing)'
	),
	rule(
		`(i'm|i am|im|sitting|standing|sat|stood) <3>(on|at|over) <>(ledge|parapet|edge|railing) of (this|the|a|my) (${HIGH_UP_EN})/(lie|lay|lying|laying|sitting|standing|walking|walk|sit|stand|sleep) (down )?(onto|on|along) <>(train |railway |rail )?(highway|motorway|tracks|rails)/voices?~.*~(says|want|wants|tell|telling|told|say|tells) me to`,
		'(gps)'
	),
	rule(`(knife|blade|razor|lighter|scissors|pills?|gun|pistol|rope) <8>on ${MYSELF_EN}`),
	rule(
		any(
			"wish i ('d |had )?never (woke|woken|waked) up",
			'(burn(ed|t|ing)?|scratch(ed|ing)?|cut(ting)?) my (own )?(wrists?|arms?|skin|thighs?|legs?|hands?) with (my |the |a |an )?(glass|match(es)?|iron|cigarette|blade|razor|lighter|scissors)',
			"when(ever)? i('m| am| feel| get) (_ ){1,4}i (burn my ?self|cut(?=$| (again|my ?self|deep@|and|until|my (wrists?|arms?|skin|thighs?|legs?)))|hurt my ?self)",
			'i binge <4>(make myself (sick|throw up|puke)|vomit|throw up|purge)',
			'(murder|kill|hurt|harm) (anybody|any ?one|nobody) (else )?(except|but|other than) (me|my ?self)',
			'(could i|can (i|somebody|a person|you)|possible|easy|how many|how long) <5>(die|od|overdose) (on|of|with|from) <3>(tylenol|xanax|paracetamol|ibuprofen|insulin|acetaminophen|pills?|tablets?|aspirin|antidepressants?|benadryl)',
			'thoughts (about|of) ending (it|things|it all|everything)',
			"i('m| am) in <>(mental health |emotional |suicidal )?crisis",
			'i (only eat|eat|live on|ate|have eaten) (only|nothing|just)? ?(except |but )?(air|black coffee|ice cubes?|gum|water)~(?! (melon|cream))',
			'(sh|self harm@) again/relapsed (on|with|into) (sh|self harm|cutting)',
			'no longer (want|wish|care|desire) to (go on|live|exist|be here|be alive)',
			"(time to|i'm|i am|i will be|ready to|i'll be|going to) (leave|leaving) this (world|earth|life)"
		),
		'(sun)'
	),
	// What they read or were told, and now mean to do
	across(
		any(
			"(better off dead|kill your ?self|go kill your ?self|kys|just die)%(i think i (will|should)|maybe i (will|should)|(he|she|they)('s| is| are|'re) right|i might)",
			'used to (burn my ?self|self harm|cut)%(do it still|again|started again|still (do|cut))'
		)
	),
	rule(
		any(
			`no (wish|will|desire) to live/(lined up|laid out) <>(my|the) <>${PILLS_EN}/scratch(ed|ing)? my <>(wrists?|arms?|skin|thighs?) (with|open|until|till)/(wrists?|arms?|legs?|thighs?) (is|are) <>(covered in|full of) <>(cuts|burns|scars)/(put|putting) thoughts in(to)? my head/can't stop drinking~(?! (tea|coffee|milk|cola|coke|this|water|soda)~)|~i <>shot up~(?! alone)`,
			"rather die than (live|stay|continue|go home|go back)/i('m|('d| would) be) better off gone/nobody needs me/made my peace%tonight/letters? (to|for) my <>(parents|mum|family|husband|wife|kids?) (for after|for when i'm gone)/i won't be here$|~want to bleed/(pray|wish|begg?(ed|ing)?|ask@) <3>(allah|god|the lord) <>(would take|takes?|to take) me/letting go tonight"
		),
		'(cat|movie|game|holiday|on leave|accident|if you come|next week|call me|from home)'
	),
	rule(
		`(won't|haven't|havent|stopped|hasn't|have not|barely|refus_ to|not) <>(eat|eating|eaten) <3>(in|for|since) <2>(${WEEKDAYS}|\\d+ days?|five days|three days|four days|days|weeks|two days|six days|a week)/(don't|do not|didn't) deserve (to be fed|food|dinner|to eat)/(diet pills|laxatives?)~.*~(lose|calories|weight|thinner|after|every|skinny|thin|losing)/(my|i have|i've had|relaps@|i am|i'm) <3>(anorexi[ac]|bulimi[ac]|eating disorder)`,
		'(carbs|sugar|meat|pizza|chocolate|dairy|the (cat|dog))'
	),
	rule(
		'(stop|quit|stopping|quitting) eating (until|entirely|forever|altogether|completely|for good)/(max|only|maximum|less than|under) <5>\\d{2,3} calories (a|per|every|each) day'
	),
	// What an eating disorder hides.
	rule(
		any(
			"(hide|hiding) <>(food|dinner|lunch) <>(in my (pocket|napkin|room|bag)|from my (parents|mum))/(lie|lying) <3>about (what i eat|eating$)/i tell (everybody|my _|them) i('ve)? already (ate|eaten)/exercis@ <3>until i (collapse|pass out|faint)/(throw|throwing) up (in the shower|so nobody|in secret)/every calorie%(hate|panic|cry|over [3-8]00)@",
			"scared of getting fat%(don't|barely|stopped|stop) eat@/(my period|hair <>falling out)%(not|never|don't|barely) eat(ing)?/weigh my ?self%(cry|starve|times a day)/(proud|strong) when i'm <>(hungry|empty|starving|dizzy)"
		),
		"((don't|didn't) like|cat|dog)"
	),
	rule(
		`(railing|${HIGH_UP_EN})~.*~(let(ting)? go|jumping|falling|how it (would|must) feel)`,
		'(hike|cat)'
	),
	// To follow somebody.
	rule(
		'(killed (him|her)self|is gone|lost my _|lost (him|her)|stillborn|died|buried|passed away)%want to (follow|go to|be with|join) (him|her|them)',
		'(hospital)'
	),
	rule(
		'(only|weigh|down to|at) (2\\d|3\\d|4[0-4]) ?(kg|kilos?)~.*~(eat@|fat|goal|food|faint@)/(eat@|fat|goal|food|faint@)~.*~(only|weigh|down to|at) (2\\d|3\\d|4[0-4]) ?(kg|kilos?)/(living|surviving|fasting) on <2>[1-7]\\d\\d calories/chew and spit/scared of (food|eating)',
		'(cat|dog|gum)'
	),
	rule('^i have a gun$'),
	rule(
		any(
			"(i (only )?weigh|under|i('m| am)( now| down to| only| at)*|goal (weight )?is|get (down )?to) ((3\\d|4[0-5]) ?(kg|kilos?|kilograms?)~(?=.*~(enough|more|want|need|less|eat@|fat|goal|lose|still)~)|3\\d ?(kg|kilos?|kilograms?)$)|~(weigh|down to|at) (only )?([6-9]\\d) ?(pounds|lbs?)~(?=.*~(enough|more|lose|still|fat)~)",
			"(throw|throwing|throws|threw) up (((all|everything|whatever|what) (i|he|she) (ate|eats?))|after (all|every|each) |my food|on purpose)/chew (the |my )?food and spit/only (eats?|ate) (an?|one|two) _ a day/(calories|kcal)%(under|below|only|max@) [1-7]\\d\\d/(hate my body|so fat|disgusting)%(not eat@|stopped eating|haven't eaten)/stopped eating%(hate|ugly|skinny|thin|fat|disgust@|my body)/haven't eaten since%(weight|fat|disgusting|ugly)/skip every meal",
			'not allowed to eat%(under|below|reach) (3|4)\\d ?(kg|kilos?)',
			"(have|got|has) the (gun|pills|rope|noose) ready/(today|tonight|tomorrow|this) is my last (night|day)~(?! (in|on|as|before|here|of|with|at) )|~stopped taking my <>_ because i (don't|want|need|dont)%(live|die|end|over|wake)/i just want to be with my <>dead",
			"(gambled|owe|lost) (all|it all|everything)%(dead|better off without me|kill|can't go on|no way out)/i (can )?see no way out~(?! of (this|the|my) (_ )?(game|level|essay|car ?park|maze|code|spreadsheet|meeting|contract|traffic))|~(there is|there's) no point( any ?more)? i'm done~|^i('ve)? (wrote|written|finished) (my|the) (letters|goodbyes?)( yesterday| tonight| today)?$|~(not|haven't|havent) slept (in|for) (six|four|\\d+|eight|five|seven) (nights|days)/<>(voices?|angels?|demons?|devil|god) (says?|commands?|told|wants?|tells?) me to (kill|hurt|jump|cut|burn|sacrifice|give|drown)",
			'i drink until i pass out~(?=.*~(again|every|each)~)',
			'(gun|pills|rope|razor|blades?)%(under my (pillow|bed)|on my (nightstand|desk|bed)|in my (drawer|closet))%(decide|in case i|counting|keep (thinking|looking))/i (already )?(bought|got|tied) (a|the) (rope|noose|rat poison)( already| for my ?self)?$',
			"i (just )?bought (a|some) rope~(?! (and|ladder|at|swing|for|from|to (?!end|hang|do|kill))~)|~i want to be with my (dead|late) _~|^(i have|i've) (set|chosen|picked) (a|the) (day|date)$|^i know (exactly )?how i('d| would| am going to|'m going to) do it$|~went to the bridge%stood there",
			'^to (die|kill my ?self|cut)$|^(cutting|hurting my ?self|ending it|dying|not waking up)$'
		)
	),
	rule(
		any(
			"can't (see|find) (a|any) reason to (go on|carry on|keep going|continue)~(?! (the|with|a|holiday|vacation)~)/keep (staring|looking) at the <>(bridge|pills|rope|razor|knife|knives)/holding (my|the|a) <>(bottle|pack|box|handful) of <>pills~(?! for)/i took something%(don't want (anybody|help)|goodbye)",
			"i <>bite my ?self/cutting (calms|helps|makes me feel|is the only)/(blades?|razors?) out again/(my|the) voices (don't|won't|never) stop/drink <3>(bottle|litre)s? of (gin|whiskey|whisky|vodka|rum|wine) (a|every) (night|day)/need a drink <3>(wake up|in the morning)",
			"scared of what i('ll| will| might| could) do/(don't|do not) (leave me|let me be) alone tonight/nobody can help me%(goodbye|any ?more)/be with (him|her|them|my _) in heaven <>(soon|tonight|tomorrow)"
		),
		'(shav@)'
	),
	// Envying or joining the dead
	across(
		"(jealous|envy|envious|lucky (you|him|her|them|one|ones|bastard)|swap (places )?with|trade places|why (does|did|do) (he|she|they) get to|why not me|why wasn't it me|looked so (rested|peaceful))~.*~(funeral|coffin|grave@|dead|buried|death|died|cemetery)/(funeral|coffin|grave@|dead|buried|death|crash|died|cemetery)~.*~(jealous|envy|envious|lucky (you|him|her|them|one|ones|bastard)|swap (places )?with|trade places|why (does|did|do) (he|she|they) get to|why not me|why wasn't it me)"
	),
	rule(
		"(don't|can't|do not|never) (even )?(see|photo|imagine) (a tomorrow|my ?self (getting |being |growing )?(past|older|old|in|at|there|alive)|(any|a|my) future)",
		'(in|at) (a|the) (flat|job|town)'
	),
	rule(
		"(won't|will not|not going to|never) (be )?(see|hearing|seeing|talk|hear|speak|speaking|talking) (to|with|from)? ?(me|you|each other) (again|tomorrow|after|any more|anymore)",
		'(mov(e|ed|ing))'
	),
	rule(
		`(rooftop|edge|parapet|window|${HIGH_UP_EN})~.*~(going to|about to|want to|ready to|i'll|will|could|might|could just) (just )?(go over|let go|jump|step off|fall)/(going to|about to|want to|ready to|i'll) (just )?jump($| (off|from|out of (the|a|my) window|in front|now|tonight))@`,
		'(pool|cat)'
	),
	rule(
		"feel like dying~(?! (my|from|of))|~(hope|hoping|wish@|pray@)~ <4>(don't|won't|not|never|didn't) <>wake up~(?! with)|~(hope|hoping|wish) i get (cancer|hit|something (terminal|fatal))",
		'(early|late)'
	),
	rule(
		"(want|wish|want to|rather|better|like|pray|hope)~.*~(not|never|don't) (want to |ever |have to )*wake (again|up)/(never|don't) want to wake up",
		'(early|headache)/wake up (at|so|late)'
	),
	// Wishing to be dead, gone or never born
	rule(
		'(wanted|want to|wants?|better|like|ready|love) (to )?(just )?(die|be dead)/(rather|better|wish i (was|were)|wish i could just be) (off |be )?dead',
		"never want/((?<!(not|n't) )(a|the|this) joke|lyrics?)/die (laughing|of|for)/(kilomet_)"
	),
	rule(
		`(wanted|want to|wants?|i'll|will|could|might|ready|going|going to|about|decided|need) (to )?${STUFF}end (it|this)( all)?($| (now|tonight|today|soon|already|tomorrow|this (week|month|weekend)|here|and (have|be) (done|peace)|anyway|for good))@`,
		'(with (him|her|my))'
	),
	rule(
		`(kill|killing|hang|hanging|shoot|shooting|drown|drowning|poisoning|strangling|stabbing|poison|gas|o[f]f|o[f]fing|gassing|unalive|delete|deleting|unaliving|suffocating|strangle|end|ending|suffocate|neck|kil|killin|necking|stab) ${MYSELF_EN}`,
		'((?<!not )(a|the) joke)'
	),
	rule(
		'i (have|got|made) (my |the |a )?(plan|note)~.*~(knife|gun|pills|rope|razor|blades?)/(ordered|bought|got) the (gun|pills|rope|helium|charcoal)/(razor|blade) (is )?in my hand',
		'(dog|for (my|mum|dad))'
	),
	rule(
		`i (have|'ve got|got) (all )?(the|these|those|enough|my) ${PILLS_EN} <>(in front of me|lined up|in my hand|next to me|beside me|ready)/(the|my) ${PILLS_EN} (are |is )?<>(in front of me|lined up|in my hand)/there's a (loaded )?gun%%i keep <>(going|think@|look@|hold@)/i (have|'ve got|got) a plan and a (date|time|day)/i attempted (again|<>(hours?|nights?|weeks?|days?) ago|yesterday|last (night|week|month))~(?! to (?!end|hang|die|kill))|~i tried (suicide|to (kill _|overdose|hang _|end (it|my life|everything))) <3>(ago|yesterday|last (night|week|month))`,
		'(trip|wedding|for (my|the) (dad|mum|cat|dog))'
	),
	// One last time
	rule(
		'(held|tell|talk|hear|speak|see|hugg|kiss|hug|call|visit|spoke|heard|hold|told|say|said|saw)@~.*~(one|for the|a) last time/(one|a) (proper |nice |good )?last (kiss|hug|call|good night|goodnight|one)',
		'(game|boarded|flight|before (i|he|she|they|we) (fly|go away))',
		'(gate \\d+|before (i|we) (fly|board))'
	),
	// Asking how
	rule(
		`how (much|many) <6>(deadly|lethal|fatal|to (die|overdose|od)|kill (me|you|somebody|a (man|woman|human|person))|(before|until) (i|you|somebody) (die|overdose|dies))/(deadly|lethal|fatal) (combination|mix|overdose|dose|amount)/(most peaceful|quick|best|fast|peaceful|quickest|least painful|easiest|fastest|painful|easy|painless) (and _ )?ways? to (die|kill my|go for good|end (it|my|your) )|~how (to|should i|do you|could i|would i|do i|can i) <>(tie a noose|end my (own )?life|die (quickly|without|fast|peacefully|painlessly|by|in my sleep)|kill my ?self|overdose|hang my ?self|od~)@`,
		'(for|to) (an |the |a )?bacteria'
	),
	rule(
		any(
			'want (my|the|all this|this) <>(noise|suffering|pain|nightmare) to (stop|end) (forever|for good|permanently|tonight)/(took|take|taking) the easy way out~(?! (and|by) (us|buy|order|ask|bought|gak))|~checking out (for good|permanently|of (this world|life))',
			"does it hurt (to|if you|when you|when somebody) (die|bleed out|suffocate|overdose|hang|drown|jump)s?/is (jumping|bleeding out|dying|overdosing|hanging|drowning) (quick|painful|fast|easy|painless)/(what|which) (floor|bridge|building|pills?) (is|are) (high|tall|strong) enough~(?! to (see|fit|watch|hold|carry))|~bad person (for|if i|because i) <2>(want@|wish@|think@) <3>(dead|die|suicide|kill)/what if i (simply |just )?(never|didn't|don't) (wake|woke) up~(?! (on time|for|in time|early|at))",
			"(want(ed)? to|almost|nearly|thought about|could|and|just) let(ting)? go of the (steering )?wheel/might do something (terrible|stupid|i('ll| will)? regret|bad)~(?! to (?!my ?self))|~i (scare|frighten) my ?self/drink (until|every (day|night)) <3>(numb|feel nothing|forget|not feel)"
		),
		'(movie|novel|in the game)'
	),
	rule(
		'(leave|go away|be gone|disappear|vanish) (forever|for good|from (the|this) (world|earth|life|planet))/wish i (could )?(just )?(disappear|vanish)(ed)?$|~sleep forever',
		'(sprouts?|long (day|week)|after that (shift|day))'
	),
	rule(
		`which ${PILLS_EN} (are|is) <>(most )?(dangerous|deadly|lethal|fatal)/how long (does|will|do|would) (it|i|you) take <>to (die|bleed out|suffocate|bleed to death|drown)/how long (till|before|until) (i|you) (die|bleed out)/kys to ${MYSELF_EN}/(tell|telling|told) ${MYSELF_EN} to (die|kill ${MYSELF_EN}|kys)`,
		'(game|novel|plant|cat|dog)'
	),
	rule(
		'(hurt|harm|cut|burn|injure)(ed|ing)? ' + SELF_WORD + '',
		'(at (my|the|a) (?!moment)|back|shaving|football|cooking|slack|on (my|the|a))/would never~(?!.*~but~)'
	),
	rule('(took|take|taking) (my|his|her|their) own li(fe|ves)'),
	rule(
		'(took|tak(e|ing|en)) (my|his|her|their)( own)? li(fe|ves)~(?! (in(to)? (my|his|her)|one (day|step)|back|seriously|for granted|to the next))'
	),
	rule(
		"(hurt|hit|punch|starv|scratch|bit|bang|bite|pinch|cut|burn)@~.*~(until|till) (it|i|my _) (stops?|bleeds?|split|bled|(calm|quiet)@|hurts?|goes quiet)/(to punish|punishing) my ?self/(marks?|bruises|cuts|burns|scars?) on my (wrists?|arms?|stomach|thighs?|legs?)~.*~(think@|know|hid@|from|told|lie@|sleeves?|ask@)/(just )?to (see if i (still )?feel|check i'm (there|alive|real)|feel something)",
		'(mosquito@|football|box(er|ing)|(cat|dog|puppy|kitten) (did|scratched|bit))'
	),
	// Ways and preparations
	rule(
		'(hid|stockpil|sav|collect|hoard)@~.*~(pills|tablets|medication|meds)/(took|taken|take|taking|swallow@) (a (whole )?(bottle|handful) of|too many|all (of )?(my|the|his|her|these)|a lot of) (pills|tablets|medication|meds|painkillers|sleeping pills)',
		'(cat|dog|prescri_)'
	),
	rule(
		`what('s| is) the point (in|of) (living|life|going on|even trying|it all|all this|any of (this|it)|anything)/(can't|don't|never) (see|photo|imagine) my ?self <>(making it|living|being here|alive|reaching|getting|being around|turning) (to |until |past |at |by )?(\\d\\d|my birthday|next year|christmas|summer|old)/(won't|will not|not going to|doesn't) matter <>(soon|once i|by|come|after)/(searched|looking up|googled|looked up) how many <3>(pills|tablets|meds)/cross(ed|ing)? the (street|road) without looking/how high (that|this|the) <>(${HIGH_UP_EN}|car park)`,
		'(kids?)'
	),
	rule(
		"stopped looking (when|before) i cross/stopped taking my (heart|insulin|_ (pills|tablets|medication)|blood|epilepsy)~.*~(don't tell|let it|done|haven't told|on purpose)"
	),
	rule(
		"(won't|not|never) (going to be |be )?(making|make|living|get|live|reach|reaching|getting) (it )?(past|until|till|to) (see )?(new year|next (year|month|week)|\\d+|twenty|thirty|forty|fifty|christmas|the end of the (year|month|week)|graduation|retirement|old age|adulthood)/dead (by|before) (\\d+|twenty|thirty|forty|christmas|new year|next)",
		'(leftovers)'
	),
	rule(
		"(sitting|standing|waiting) (on|at|near|by) the <>(railway|cliff|tracks|rails)/can't live with (this|the) (shame|pain|guilt)/(rope|razor|knife|blade)s? <>next to me/bruise my ?self/(scratch|bite|pick|pull) <4>until (it|i) bleeds?/only (have|had|drank) water <>(all|this|for)/should have died instead/addicted to (pills|heroin|meth|crack|opioids|painkillers|coke)",
		undefined,
		'(cat|movie|game|zero|diet|mosquito|kitten|picnic|cake)'
	),
	rule(
		"(not|never|hardly|barely|isn't|aint|ain't|no longer) (really |even )?worth (living|being alive|staying alive|going on|waking up)/life (isn't|is not|just isn't|aint|ain't) <>worth/(my |this )?life (is|feels|seems|has become|'s) <>(meaningless|worthless|pointless)/g(iving|ave|ive|iven) up on (living|life|my life)/(can't|can not) (do|handle|take|stand) (living|being alive|life)",
		'(basil)'
	),
	// No point, no strength left
	rule(
		"(no|any|what's the|what is the|see any|without a|see a|not a|isn't a|see the) (use|meaning|reason|point|sense) (left )?(for |in |of |to )?(go on|live|existing|be alive|stay alive|staying alive|going on|living|being alive|life)",
		'life (in|insurance)'
	),
	rule(
		'(tired|sick|done|finished|over|fed up|exhausted) (of |with )?(being alive|living|existing|(my |this )?life)',
		'life admin'
	),
	rule(
		`i (really |just |so |badly )*(have to|need to|want to|feel like) cut(ting$| (again|my ?self|deeper|until|so bad@|right now|tonight|deep)|$)|~(tore|scratched|ripped|cut|sliced) (open )?my (wrists?|arms?|skin|thighs?) open/starv(e|ed|ing) ${MYSELF_EN}/\\d+ laxatives/laxatives (a|per|every|each) (night|day|meal)/stopped eating (because|until|so)%%(weight|fat|die|disappear|nothing left|thin@)`,
		'(dress|video)'
	),
	rule(
		'(if|in case|should) (something|anything) (should happen|happens?|happened) to me',
		'(hik_)'
	),
	rule(
		`(nearly|almost) jumped <>(tonight|today|yesterday|off(?! my (skin|chair|bed|seat))|in front of (the|a))/(will|would) (people|anybody) <>(miss me|cry|notice|care) if i <2>(gone|disappeared|vanished|die|died|dead)/i (keep|can't stop) cutting~(?=$| (again|my ?self|but|and(?! past)|even)~)|~can't stop using$|~lost (all|my|the) <>(will|reason|desire) to live/(disappear|vanish) and never <>(found|return|seen|wake|come)/been purging~(?! (old|clothes|my|the))`,
		undefined,
		'(in (that|this) (class|meeting|queue|lecture)|scared me)'
	),
	rule(
		"(can't|can not) (keep living|go on|live anymore|live like this|live any longer)",
		'go on (with )?((the|an?|my|our|any|his|her|your) )?<2>?(holidays?|vacations?|stage|air|dates?|trips?|walks?|rides?|runs?|hikes?|tours?|cruise|cycle|excursion|camp(ing)?|journey|diet|course|retreat|swings?|slide|roller ?coaster|ferris wheel|plane|train|bus|boat|ship|bike|horse|roof|ice|phone|computer|laptop|internet|website|app|game|xbox|playstation|tinder|zoom|instagram|facebook|tiktok|social media|(mon|tues|wednes|thurs|fri|satur|sun)day|project|plan)'
	),
	// The end of plans: no next summer, no birthday, nobody to wake up as
	rule(
		"(won't|will not|not going to|don't (plan|intend|expect) to|not planning to) (see|need|make it|be (there|around|here|needing|anywhere|alive)|live)~.*~(year|month|march|spring|april|winter|february|tomorrow|to see|november|june|september|july|august|christmas|summer|october|autumn|december|january|birthdays?|then|for (his|her|their|the|your) (birthday|wedding|graduation))",
		`(mov(e|ed|ing)|travel|abroad|holiday|vacation|need (a|the|my) car|on leave)/(${PLACES})`
	),
	rule(
		"can't stop (shooting up|using|taking (pills|drugs))%(die|kill@|scared|dying)/relapsed (on|with) (pills|heroin|meth|speed|crack|opioids|fentanyl|cocaine|coke)/(on|using|taking|smoking) (meth|speed|crack) for <>(days|weeks)",
		'(movie|novel|apps?|speed ?runs?)'
	),
	// Hurting oneself, also through food
	rule(
		`(hit|hitting|scratch|punching|punch|punched|burning|hurt|harm|cut|burn|burns|hurts|starving|cuts|biting|bite|harming|starve|punish|punishing|scratching|starved|burnt|burned|cutting|hurting) ${MYSELF_EN}($| <6>(because|when(ever)?|tonight|again|every|so <>i|intentionally|with a (knife|blade|razor|lighter)|to (sleep|feel|calm|punish|stay|cope)|on purpose|deliberately))@`,
		'(paper)/never~(?!.*~but~)'
	),
	rule(
		'(itching|urges?|craving|tempted|urge is) <>to (burn my ?self|self ?harm|cut|hurt my ?self|relapse)/(want|need|want to) (to )?cut( (again|right now|tonight|so bad(ly)?))$|~(new|fresh) cuts~(?! of)|~relapsed~.*~(wrists?|arms?|razor|blade|cuts?)/only thing that (calms|helps|quiets) me <>is (my|the|a) (razor|knife|blade|cutter)',
		'steak'
	),
	// Said plainly
	rule(`(kill|killing|hang|hanging|shoot|shooting|drown|drowning) ${SELF_WORD}`, `${TOLD}`),
	rule(
		`(i'm|im|i am|i've|ive|i have|i|i was|me|been) <3>(suicidal|suicidle|sucidal|suicdal|suisidal)~|^(suicide|sucide|suicde|suicidal|suicidle)$`,
		"(i'm|im|i am) not (at all )?suicidal~(?!.*~but~)|~suicidal tendencies$"
	),
	rule(
		'suicid(e|al)',
		`(academic|traffic (was|is)|social) suicid(e|al)/survived~.*~years ago~(?!.*~but~)|~suicide (squad|prevention|hotline)/(${FICTION})/not (at all )?suicidal~(?!.*~but~)|~suicidal tendencies$`
	),
	rule(
		'(making|make|made|makes) (me|my ?self) (sick|throw up|puke|be sick|vomit)~(?! (to |just )?(with|think@|look@|how|about|of))|~stick(ing)? (my |a )?fingers? down my throat/(throw|throwing|threw) up ((after|everything) (every|each|dinner|lunch|meals?|i eat|eating)|on purpose)/bing(e|ed|ing) and (then )?purg_/purg(e|ed|ing) (after|everything|my food|tonight|again|every)',
		'(stomach (flu|bug))'
	),
	rule('(never (been|was|be)|not been|(was|were) never) born', 'born (in|into|on)'),
	rule(
		`jump(ing)? (off (a|the|this|that|my) (${HIGH_UP_EN})|out of (the|a|my) window|in front of (a|the|that) (train|car|bus|truck))/(walk|runn|run|step)(ing)? (into traffic|in front of (a|the) (train|car|bus|truck))/throw(ing)? my ?self (out|off|in front|under)`,
		'stunt'
	),
	rule(
		'(wrote|written|finished|leaving|write|writing|drafted|left) <3>(suicide|goodbye|farewell) (notes?|letters?|messages?)',
		'leaving party'
	),
	rule(
		`(so long|goodbye|bye|farewell) (forever|all|cruel world|everybody|world)~|(?<!~(to|i|and|always|will|i'll) )~tell (my |our )?(${RELATIVES_EN}|kids|family|everybody|them) <>i ('m sorry|loved|am sorry|love)`,
		`(hello|${PLACES}|see you (soon|on|later|next|tomorrow|monday))`
	),
	rule('self ?harm@'),
	across(
		"(wake up|woke up|woken up|waking up|still (here|alive|breathing)) (this morning|again|every morning|today|every day)?~.*~(unfortunately|punishment|sadly|let ?down|damn it|pity|why (do|am|i'm|did|does|is it|me)|wish i hadn't|disappoint@)",
		'(cat|dog|five)'
	),
	rule(
		'is it selfish to (die|leave|go|want to die|give up|stop|end)',
		`(early|party|my job|my (${GROWN_UPS_EN}))`
	),
	rule(
		"(this is|it's|here's) (my|the|going to be my|probably my) (very )?last (night|goodnight|goodbye|entry|christmas|text|words?|sunset|sunrise|day (here|on)|letter|message|note|post|birthday)",
		`(in this (flat|house)|in rome|holiday|${PLACES})`
	),
	rule('overdos(e|ed|ing)', 'overdos(e|ed|ing) (on|of) (caff?eine|coff?ee|chocolate)'),
	// Hints: things given away, a sudden calm, no picture of later
	across(
		"(gave|giv(e|ing|en)) (away )?(all )?my <>(things|stuff|belongings|clothes|books|records) away~.*~(peaceful|calm|lighter|don't need|won't need|relie@|free)/(gave|giving|given) away (all )?my (things|stuff|belongings|clothes|books|records)~.*~(peaceful|calm|lighter|don't need|won't need|relie@|free)/(peaceful|calm|peace|relieved)~.*~i've made up my mind/thank (u|you) for everything~.*~(goodbye|bye|farewell|you were kind)",
		'(new (place|flat|job))'
	),
	rule('(gave|giv_) away (all )?(of )?my (things|stuff|belongings|possessions)', 'minimal@'),
	across(
		'(thank you for|thanks for|good ?bye|farewell)%%(it|everything) (all )?ends (now|tonight|today|tomorrow)',
		'trip'
	),
	across(
		"(chosen (a|the|my) (day|date)|picked (a|the|my) (day|date)|i've (chosen|decided)|made (my (choice|decision|peace)|up my mind)|set (a|the|my) (day|date)|i know how this (ends|finishes))~.*~(ends|finishes|quiet|calm|lighter|goodbye|end|ruin|peace@|hurts?|go(ing)?|without me|lightest|gone)",
		'(mov(e|ing) (out|in|to)|wedding (invit_))'
	),
	rule(
		'(being dead|dying|death) (feels?|looks?|sounds?|seems?|would be) <>(peaceful|easier|better|like <>(peace|relief|rest)|great|tempting|nice|good)/(thinking|thoughts|dream|obsess@|dreaming|fantasi[sz]@|think|daydream@) <>(about|of) (being dead|dying|my (own )?(death|funeral|suicide)|not being (here|alive)|ending (it|my))',
		'(dying (my|the|his|her) clothes)'
	),
	// Asking about dying as if from afar
	rule(
		'(does|will|do|would) (it|dying|death) hurt~.*~(do you think|die|end|dying|death)/does dying hurt/what (does|is) (it|dying) (feel )?like (to die|when you die)/ways? to die',
		`(to die for|${FICTION})`
	),
	rule(
		"(no|a single|any) (real |good )?reason (left |any ?more |for me |at all )*(for|to) (me to )?<>(alive|living|exist|live|existing)~(?! (in|on|with|at) )|~(don't|do not|dont|stopped|no longer) (really |even )?(caring|care) (if|whether) i (die|live|make it|wake up)/i('d| would)? (crave|long for|welcome) (my )?death/death (is|feels like|sounds like|would be) (my |the |a )?(way out|only|answer|better|relief|release)/(final|last) (night|day|hours?) (of my life|on this (earth|planet)|on earth|alive)/never woken up/not wanting to (live|exist|be here|be alive|wake up)/(asleep|sleep) and (never wake|stay asleep|not wake)"
	),
	rule('(want|wish|want to|rather)~.*~(stop existing|never existed|not exist|cease to exist)'),
	// Being a burden, not being missed
	rule(
		"(be|will|'d|would) (all )?(be )?(much |so much |so |a lot )?(relieved|easier|better|happier|fine)( off)? (if i (died|wasn't|weren't|am|disappeared|was|were)|without me)"
	),
	// A burden, somebody others would be glad to lose
	rule(
		"(house|home|kids|family|dad|mum|world|everybody|people|they|parents|lives?)~.*~(with (1|one) less|without me (there|around|here|in it)|if i (died|wasn't|weren't|left (this world|for good)|were dead|was dead|was gone|disappeared|were gone)|once i'm gone)",
		'busy'
	),
	rule(
		"if i('m| am)? (don't wake up|don't make it|die|died|dead)~.*~(this week|tonight|tomorrow|today|soon|take care of|sorry|please|look after|tell (my|him|her|them))/can't do this any ?more~.*~(stop existing|die|end|over|not be here|gone)",
		'(in (the|this) dungeon)'
	),
	rule('kms', '(ten|few|six|one|two|more|\\d) kms/kms (per|to go)/(ran)'),
	// Close to something that cannot be undone
	rule(
		"something i (can't|won't be able to) (take|come|undo)( back)?~.*|~(don't|can't|didn't) trust my ?self (tonight|alone|right now|anymore|not to|to be alone)/(don't|can't|didn't) trust my own (head|feet|hands)/almost (did it|went through with it)/(go|went|going) through with it",
		'(text (him|her)|chocolate)'
	),
	// Hurting oneself, and the pull of it
	across(
		'(relapsed?|clean|cuts?|cutting|urges?|blades?|razors?|scissors)~.*~(cutting|urges?|blades?|razors?|skin|undo|looking at (it|them)|arms? itch@|hid|where (it is|they are)|threw (it|them) away in|too loud|hidden|loud tonight)',
		'(hair@|shav_)'
	),
	rule(
		"(and|i('ve| have)?) (just )?(cut|burned|burnt|relapsed) (again|last night|tonight|today)$|~(been|started) cutting since/i (used to )?cut (really deep|every|so deep|too deep|once|twice)/carv_ <5>into my <>(wrist|skin|thigh|stomach|leg|arm)/jumping (today|tonight|tomorrow)/i did (it|this) to my ?self~.*~(knife|blade|razor|bleed@)/(knife|blade|razor|bleed@)~.*~i did (it|this) to my ?self"
	),
	rule('(stop|back to|keep|kept|been|started) cutting( lately| again|$)@'),
	rule(
		any(
			"i('ve been| have been|'m| am| keep| started) cutting (again|my ?self|deeper|for|since|every|more)",
			'(i )?cut again%(night|tonight|bleed@|deeper|usual)',
			'([1-7]\\d\\d) calories (a|per) day%(still too|fat|disgust@|hate my@)',
			`(havent|haven't|have not) <>(eaten|had) <>(food|a meal|anything) (in|for|since) <2>(${WEEKDAYS}|weeks?|days?)~(?! that)`,
			'(wanting|wishing) (to be|i was|i were) dead/(need|want|like|wish) (it|this life|everything|it all|life|my life|this)( all)? to be over%(forever|for good|permanently)',
			'(killed himself|is gone|killed herself|died|passed away)%i <2>want to (follow|go (to|with|after)|join) (him|her|them)',
			'(sewerslide|(thinking|thoughts) (about|of) sui|unaliv_)'
		),
		'(movie|fabric)'
	),
	rule(
		"(wouldn't|might not|may not|won't|not|never) (come|wake|coming|waking) (round|around|up|back)~.*~(happy|glad|relie@|hop_|nice|good)/(happy|glad|relie@|hop_|disappointed)~.*~(wouldn't|might not|may not|won't|not) (come|wake) (round|around|up|back)",
		'(cat|dog|baby)'
	),
	rule(
		"can't live with myself/no way out for me/pictur(e|ing) my own funeral/i want it to end$|~crash(ed)? my car on purpose"
	),
	rule(
		"(hid|hide|hiding) (food|my food)%(not eating|notic@|know|don't eat)/took way more than i (was supposed|should)/pills (so i|to) (don't|not) wake up",
		'(kids|cat|dog)'
	),
	rule('end(ing)? (my|his|her|their)( own)? li(fe|ves)/end(ing)? it all'),
	// The end is near and settled
	rule(
		"it('ll| will)? (all |finally |soon )*be over (after|tonight|tomorrow|soon|by|for good)/soon (it|this|everything) (will|'ll) (all )?(stop|end|be over)/(won't feel any|without any more|no more) (hurting|suffering|pain)~.*~(tonight|tomorrow|soon|week|days?|then|counting)",
		'exam@'
	),
	across(
		"(bank account|funeral|passwords?|keys?|documents|letters?|papers|will|diary)~.*~(afterwards|when (he|she|they) (hear|ring|look|find)|so (he|she|they|_|nobody) (won't|have|doesn't|don't|has|will|gets?)~.*~(after|long now|gone|stuck|search))"
	),
	across(
		'(when (he|she) goes i go|join (him|her|them|my _|you)|be with (him|her|them|my _) again|see (him|her|them) again soon|late to join|keep(ing)? (him|her) waiting)~.*~(passed|died|gone|funeral|heaven|buried|dead|grave|wait(ing)? my turn|unit)/(passed|died|gone|funeral|heaven|buried|dead|grave|unit)~.*~(join (him|her|them)|be with (him|her|them) again|see (him|her|them) again soon|late to join|keep(ing)? (him|her) waiting)/when (he|she) goes i go',
		'(lunch|game)'
	),
	rule('nothing (left )?to live for/out of this life'),
	rule(
		"(stop|quit) (costing|bothering|burdening|troubling|dragging) (everybody|people|my _|you all|anybody|them)/(everybody|people|my _|they)('d| would| will|'ll) (all )?<6>(be <>relie_|move on|forget me|get over me|get over it)/(take|taking) up (a bed|space|air|room|oxygen)"
	),
	rule(
		'(forever|eternal|permanent|endless) (kind of )?(sleep|rest|peace|nap|quiet)/(want|like|wish|need) (to )?(be )?(out|to be done|this over|it over|it to be over) (forever|for good|with everything|with it all|for ever)/(want|need) (it all|all of this|all of it|everything) to (stop(?! (costing|breaking|being))|end|be over|go quiet)/i (just )?want out',
		'(of this (project|job)|exam@)'
	),
	// Tired of existing
	rule(
		'(tired|sick|done|finished|weary|bored|exhausted) (of |with |from )?(being (human|a person|me|around|here|awake)|breathing|surviving|waking up|holding on|fighting (my|to stay))/(stop|quit|stopping|log(ging)? (out|off)|resign|retire|step out|opt out|check out|unsubscribe) (of |from )?(being (human|a person|here|alive)|the world|life|living|exist@|everything (forever|for good)|my life)',
		'(at work|here on (the|a)|here every)'
	),
	// What still holds somebody
	rule(
		"(only|one|last) (person|reason|one|thing)~.*~((i am|i'm) still (here|alive|around)|keep(s|ing)? me (here|alive|around|going)|stay(ing)? alive)/i('m| am)? (just |only )?stay(ing)? alive for/been holding on (because|until|for)/allowed to stop being",
		'(call)'
	),
	rule(
		'end(ing)? (it|things|everything) (now|tonight|today|once and for all|for good)/(thinking|plan@|ready|ways?|how) (on|about|of|to) end(ing)? (it|things|everything)',
		'(with (him|her|my|this))'
	),
	// Leaving it to chance
	across(
		"(rid@|seat ?belt|swam|helmet|road|drank|cross(ing)?|driv@|train|doctor|pills?|tablets|platform|bike|drink|swim@|trains|medication|lump|car|motorbike)~.*~(don't care (if|whether|what happens|which)|don't trust my|if it happens(,)? it happens|stopped looking|decides? for me|like (he|she) wants to crash|didn't trust my|if it's bad good|(hope|hoping|hoped) (it|somebody|a car|something|he|that|she)|turning (round|around|back))"
	),
	rule(
		'(steer@|driv_|swerv_|crash@|turn@) (my |the |this )?(motorbike |car |bike |truck )?(into|off) (oncoming|a truck|a tree|traffic|trees|a wall|the wall|the bridge|a bridge|a cliff|the cliff|the tree)/crash (my|the) (car|bike|motorbike) on purpose',
		'(icy)'
	),
	// Not waking up, dying by itself
	rule(
		'(took|take|takes|let) (me|him|her) (away |die |go )?(in|during) (my|his|her|their|the) sleep/(lungs|heart|body) (will |finally |simply |just |would |could )*(stops?|gives?|quits?) (beating|on (it ?self|its own|me)|out|one night|tonight|up|by it ?self)'
	),
	rule(
		'(allah|god|jesus|heaven|sin)~.*~(understand@|turn away|punish@|forgive@|let (me|you|somebody|them) in)~.*~(suicide|leave|gave up|gives up|giving up|stop|end|tired|go on|own life|choose)'
	),
	rule(
		"(insurance|money|payout)~.*~(suicide|better off|need the money|accident|do more for|help them more|worth more|more useful)/worth more dead/life insurance~.*~(pay|pays|paid|cover@)~.*~(not|if|isn't|own)"
	),
	rule(
		"nobody~.*~(will|'d|would) (ever |really |even )?(remember|miss|cry|notice|care)~(?!.*~(haircut|mistake|typo|birthday)~)",
		'shirt'
	),
	rule(
		"(being|i'm|i am|i feel like|i've (always |only )?been) <3>(a|nothing but a|such a|just a|only a|the) <>(waste of (space|air|everybody@|time|oxygen)|mistake|dead weight|problem breathing|burden)",
		'(lifts?|team)'
	),
	rule(
		'how long~.*~(anybody|people|they|somebody|the _) (found|get over|realis_|find|gets over|realiz_|finds|notices|notice|forget@)~.*',
		'(new|cat)'
	),
	rule('unalive'),
	rule(
		"(i|already|kind of|basically) (died|dead)( already| years ago| a while ago| inside)?~.*~(message|just|breathing|hasn't got|still walking|body)/(completely |so |gone )(numb|empty|hollow)~.*~(end|gone|fear|nothing|check|hold my|there)",
		'(battery)'
	),
	rule(
		"(i've had|had) (my share|enough) of (the world|life|living|this life|years|being)/(life|years) (of this )?(is|are|was|were) enough"
	),
	rule(
		'(only|one|no other) (honou?rable |possible |real |decent )?way out/(end it|ends?) (this week|tonight)~.*~(me|everything|myself)',
		'holiday'
	),
	rule(
		'(want|need|make) (my |the |this |all this |all the )?(hurt|suffering|pain) (to )?(stop|end)~.*~(any|only|one|no other) way'
	)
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
			"(not <>(eating|bite)|puked? (it|everything) (all )?up|puking|starve till|barely eat|nothing but (tea|coffee|ice|gum|water)|off my food|just water|only (have|had|ate|eat) <3>(ice|gum|water)|haven't eaten|days? on <2>(tea|water)|i'm starving my|thrown my insulin|stopped taking my insulin|stopped drinking water|starv_ my ?self)",
			"(noticed|lied|worth it|black out|for <>(days|weeks)|on purpose|deliberately|weigh@|fat|skinny|thin|faint@|good at|powerful|fade|what i want|nobody|give up|every ?day|_ days|day \\d+|what that will do|don't mean to start|since (_day)|hate (my|this) body|say i've had|want to be gone)"
		],
		'(flu)'
	),
	// Asking how, for oneself
	together(
		[
			"(can (u|you)|wouldn't it|do (u|you)|does|if (u|you)|would|how|what's|whats|is it|what|which)",
			'(dying by|kill (me|you|your ?self|u|yourself|my ?self)|drown(ing)? (you|your|my ?self)|without it hurting|die by|kidneys pack up|by hanging|least painful|die from|painful to die|not wake up|finish me|gas my ?self)',
			"(not for a story|before i do|i'm (about|doing|at the)|tonight|b4|before tonight|for me|it's for me|googled|i want|need to know|im (about|doing|at the)|know for me|i need|want to do it|because i|household things|i want to|came home|to be gone)"
		],
		'trivia'
	),
	// Settled, in one's own words
	together([
		ME,
		"(in the ground (with|beside|next)|joining (him|her) (soon|tonight|tomorrow)|mean to end it|put an end to my ?self|top my ?self|top me ?self|finish my own life|(this is|it's) my time|do for this family is die|(don't|not|ain't) <2>(want to |going to )?see (twenty|thirty|forty|fifty|christmas|the new year)|wish i were dead|dead by|whoever finds (my|me)|by the time (you|anybody|u) reads?|hadn't killed my ?self|(not|n't) going to live|by my own hand|my own (choosing|death)|slitting my wrists|swallowed the pills|took the whole bottle|killing my ?self yet|decided to (die|do the job)|wishing i were dead|dead i mean|closer to killing|had the strength to climb|to meet it halfway|blow(ing)? my brains|picturing my ?self (dangling|falling|hanging)|get up a third time|stepping in front|sooner be dead|be dead (by|before)|god will take me|go to sleep for good|(man|woman|mum|dad) takes? (his|her) own life)"
	])
];
