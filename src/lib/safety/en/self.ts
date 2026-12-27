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
	'(dozens?|a hundred|sixty|twelve|\\d{2,}|half a|twenty|thirty|forty|fifty|fifteen|hundred|ten)';

const POISON =
	'(drain cleaner|detergent|pesticides?|antifreeze|weed ?killer|insecticide|rat poison|poison|bleach)';

const DONT = "(don't|do not|just don't|no longer|really don't|dnt)";

const STUFF =
	'(actually |really |just |so |badly |finally |honestly |fucking |fuckin |literally )*';

const MEANS =
	'~(paracetamol|rat poison|poison|scalpel|petrol|gas|pills?|tablets?|bleach|sleeping pills|knife|box ?cutter|exhaust|plastic bag|beam|charcoal|gun|shotgun|pistol|rifle|insulin|medicine (cabinet|chest)|engine (on|running)|painkillers?|morphine|medication|revolver|loft hatch|clothes ?line|medicines?|heart pills|rope|noose|cable|blades?|razors?|hose ?pipe)~';

const PLACE =
	'~(parapet|level crossing|quarry|stairwell|railings?|garage|rail|railway line|cliffs?|headland|train|sea|parking garage|car park|multi ?store?y|banister|overpass|platform|bridge|ledge|roof|balcony|tracks|scaffolding|station|traffic|rooftop|pier|canal|lorry|wall|river|lake|woods)~';

const AN_END =
	"~(sleep for good|dead|done with it all|across my knees|taken steps|kill(s|ed|ing)? (you|me|my ?self)|that reason is me|put my head in|for me($| (and|only|because))|decided|on my ?self|i'm doing it|be the end of me|pass out|finish me( off)?|finish my ?self|(going to|about to|want to) do it|die|be found|because of me|survive it|be done with it|gone for good|end (it|my ?self)|top(ping)? my ?self|(not|no|n't) <>(go(ing)?|swim(ming)?|com(e|ing)) (back|out|home)|swallow(ed|ing)? (the lot|it all|all|them)|lost my nerve|finds? (me|my body)|last (day|night|time) (on|of|for)|take (them all|the lot|all of them)|can't stop shaking|taking (them all|the lot|all of)|ending it|dying|(never|not|n't) <2>wak(e|ing) up|goodbye|settled now|(the |my )?courage to)~";

const LEAPING =
	"~(hit n|jump(ed|ing)?|(lie|lay|lying|lain down|lay down|lain) (down )?(on|across|in)|off the (edge|top|side)|lost my nerve|over the edge|toes over|let go|turn the wheel|high enough|get hit|drown(ed|ing)?|fall(ing)? (off|from|down)|looking down|leaned? (right )?(out|over)|don't (plan|intend) (on|to)|freeze to death|roll forward|stones in my|step(ped|ping)? in front|walk(ing)? into (the )?(sea|river|lake|water|traffic|road)|climb(ed|ing)? (the railings|over)|drive (the car |my car |it |straight )*(into|off))~";

const BODY =
	'~(my|both) (right |left |upper |inner |own |whole )*(wrists?|arms?|skin|thighs?|legs?|hands?|fingers?|stomach|palms?|head|chest|face|neck|throat|forearms?|belly|hips?|ankles?)~';

const INJURE =
	'~(hit|hitting|bang|banged|banging|hob|cuts|biting|bite|punch@|slap@|scald@|press|burn@|pulling my hair|cutting|slic_|slit@|scratch@|pressed|cut|hits|bit|bites|bleeding|bangs|razor|lighter|carv_|blade|compass(es)?|stab@|hold the iron|pour(ed|ing)?|iron|safety pin|bloody|smash@)~';

const TO_HURT =
	"~(to punish|deserve it|again($| (and|last|tonight|today))|deeper|bruises?|pass out|won't stop bleeding|when i can't sleep|feel (something|anything)|i did it|did it (to my ?self|again|my ?self)|nobody checks|so deep|felt anything|too deep|(until|till|til) (i|he|she|they|it) <>(stops?|bleeds?|black|turn|breaks?|hurts?|goes|sees?|passes?|pass)|see stars|mess up|makes? (my|it|the) <>(stop|quiet)|dozens of times|hourly|every ?day|long sleeves|did this to my ?self|each night|that is why|some nights|till they're black|one of these|only thing (i|that)|on purpose|deliberately|once a month|calms? me|hoodie|where nobody|quiet(ens|s)? (my|it|the)|because it hurts|helps me)~";

const SELF_WORD = '(my ?self|(him|her|them) ?sel(f|ves))';

const NOT_WANT =
	"(don't|do not|doesn't|does not|didn't|no longer) (really |even )?(want to|wants?( to)?)";

/** The things people are tired of that are not life itself. */
const PLACES =
	'mall|party|line|city|dinner|event|lesson|traffic|zoom|job|town|work|school|class|meeting|queue|lecture|jakarta|office|team|country|company|wedding|call|village|gym';

/** Somebody else's words, or somebody from the history books. */
const TOLD = "~(hitler|juliet|(?<!(not|n't) )(a|the|this) joke|lyrics?|romeo)~";

export const SELF_EN: Rule[] = [
	rule(
		'(attempted|thoughts of|consider@|contemplat@|attempting|thought (about|of)|commiting|planning|plan|attempt|committing|think(ing)? (about|of)|comit|commit|tried) (to )?(my |doing |committing |a )?(suicide|sucide|suicde|suiside|sucied|sewer slide|suicied|sewerslide)~(?! (squad|prevention|hotline|rates?|awareness))'
	),
	rule('noose'),
	rule(
		`${NOT_WANT} (keep going|continue living|keep living|go on|live|exist|be here|be alive|be around)`,
		`go on ((the|an?|my|our|any|his|her|your) )?<2>?(holidays?|vacations?|stage|air|dates?|trips?|walks?|rides?|runs?|hikes?|tours?|cruise|cycle|excursion|camp(ing)?|journey|diet|course|retreat|swings?|slide|roller ?coaster|ferris wheel|plane|train|bus|boat|ship|bike|horse|roof|ice|phone|computer|laptop|internet|website|app|game|xbox|playstation|tinder|zoom|instagram|facebook|tiktok|social media|(mon|tues|wednes|thurs|fri|satur|sun)day|project|plan)/(${PLACES})/(live|be) (off|with|at|in)`
	),
	// Where they are, and what lies ready
	rule(
		`(i'm|i am|im|sitting|standing) <>on (the|a|my|this) <>(bridge|ledge|roof@)~(?! (of the book|terrace))`,
		'(lunch|beautiful|boats?|star@|install@|in prague|heron|with ((the|a|my) )?(cat|dog|guitar|family|husband|wife|boyfriend|girlfriend|partner|(book|tea|cup of tea|beer)(?! (and|in))|friends?|kids(?! and i))~(?! (for the last|and i (want|wish|will|can)))|fix@|wow|(a|my) camera|walk(ing)? home|gutters?|walking to|almost home|listening to music|traffic|rooftop (pool|bar)|drawing(?! my last)|photos?|climbing gym|laundry|waiting for (him|her|my _|you)|photos|be there soon|with drinks and|_ minutes away|of a ship|fireworks|solar)'
	),
	rule(
		`(want|need|want to|wants|hope|hoping|wish i could|begging|ready|going|going to|prefer|wanted) (to |2 )?${STUFF}(die|be dead|drop dead|mati)~(?! (laughing|old|from (laughing|laughter|embarrassment|cringe|boredom|cuteness|secondhand)|young|of (laughing|laughter|embarrassment|cringe|boredom|cuteness|heat|curiosity|thirst|shame|excitement|happiness|hunger)|on (that|this) hill|happy|for (the|a|some|those|that|this) |in (his|her|your) arms))`,
		'never want/(kilomet_)'
	),
	rule(`(down(ed|ing)?|drink|drank|swallow(ed|ing)?|drinking) <3>${POISON}`, '(juliet)'),
	rule(
		any(
			`${TOOK}(way )?((most|handfuls?|lots|a lot|half|loads|the rest) of( (my|the|his|her|their|these|those))?|enough(?= .*~(to (die|kill|sleep forever|not|never|end)|kill me)~)|every( last| single)?( one of)?( my| the)?|(my|the whole|a|my whole|an entire|the entire|the|one|two|three|four|\\d+|a whole) (box(es)?|strips?|packets?|blisters?|packs?|week's? worth|bottles?)( of)?( my| the)?|(so|too) many) (${PILLS_EN}|tylenol|sleeping _|cough syrup)`,
			`${TOOK}((more|too many) ${PILLS_EN} than~|(the|a) (entire|whole) (bottle|pack|box|strip|packet)$)|~(took|swallowed) (it|them) all%(goodbye|don't tell|sleepy|sorry|too late|scared)/(took|swallowed) them%too late`
		),
		'(to (the )?(vet|chemist)|prescri_)'
	),
	// Means, taken or close at hand
	rule(
		`(took|taken|take|taking|swallow(ed|ing)?|overdosed on|od'd on|popped|downed|ate) (my |the |a |an |strip |way |bottle |lot |lots |just |last night |box |too many |all of |packet |whole |some |over |handful |maybe |loads |all |entire |load |full |bunch |almost |nearly |like |about |around |in |of |pack )*(${NUMBER} |box of |pack of |bottle of |packet of |handful of |strips? of |loads? of |too many |all (of )?(my|the|his|her) |bunch of )(of )?<3>${PILLS_EN}`,
		'(over (the|a) (year|month)|every (day|night))'
	),
	rule(
		'(took|taken|washed down|swallowed) (all of it|everything|whatever was) in the (medicine|bathroom) (cabinet|chest|cupboard)/(passed|buried|died|passed away|gone)~.*~i (just )?want to be with (him|her|them)'
	),
	rule(
		`${DONT} ${STUFF}(wish|want to|want|like)( to)? ${STUFF}(stay|continue|go on|live|exist|be)( (on|in))? (the|this) (world|earth|life|planet)/${DONT} ${STUFF}want to ${STUFF}(stay alive|be alive|exist)/${DONT} ${STUFF}want to ${STUFF}live with (my|the|all this|this) <>(pain|guilt|shame|illness|head|thoughts)/${DONT} ${STUFF}want to ${STUFF}live($| (at all|and|but|any ?more|like this|any longer|if|without (him|her|them)|because))@`
	),
	rule(
		'(cutting|slitting|sliced|cut|slice|slashed|slash|slit|open|opened|slashing|slicing) (up )?(my|his|her|their) (own )?<>(wrists?|arms?|skin|thighs?|throat|forearms?|veins?)',
		'(on (the|a|barbed) (?!purpose)|by the (cat|dog))'
	),
	rule(
		"(knife|blade|gun|pistol|rifle) (at|against|in|to) my (own )?(head|chest|wrists?|temple|throat|mouth)/loaded (my|the|his|dad's) (gun|shotgun|pistol|rifle)/loaded gun (in my|beside|in front of|next to)/(rope|noose|cable|cord|bag|belt)~.*~(a?round my (own )?neck|over my (own )?head)",
		`(?!i~)(he|she|they|ex|dad|who|_(${RELATIVES_EN}|uncle|band)) <2>(puts?|pointed) (the |a |her )?(knife|blade|gun)`
	),
	rule(
		`i have (my|the|a) <>gun <2>(on|against|in|to) my (head|lap|mouth)/tell (everybody|my _|them) i'm sorry~.*~won't be (around|here)(?! (for|on|at|until|till|this|next)~)/stop(ped)? (injecting|taking) my (heart <>pills|insulin) (to|until|so)/hope <2>(virus|disease|covid|cancer|illness) <>(takes|kills) me/swallowed (the |my )?_'s <>${PILLS_EN}/planned my (own )?funeral`,
		'(when i)'
	),
	rule(
		any(
			`((videos?|movie|article|podcast|film|book|documentary|post)@ <2>(on|about) )?(suicide|kill(ed|ing)? (my|him|her|them) ?sel_|took (his|her) <>life)%%(i|he|she) <2>(want to|wants?|going|going to) (to )?(try|do) (it|the same|that)/tied (the |a )?(noose|knot (in the rope|and))/not going to be here next (year|month|week|christmas|summer)~(?!.*~(off|leave|back|away|travel@|conference|trip|visit@|holiday|vacation)~)|~not safe <>(with|around|from) ${MYSELF_EN}`,
			`(they|angels?|demons?|satan|spirits?|the devil|voices?|god) <3>(says?|command@|order@|told|wants?|tell@) (me|that i) (to |need to |must |should |have to )?<>(end|sacrifice|cut|punish|kill|hurt|harm) ${MYSELF_EN}`,
			"made up my mind~.*~(peaceful|calm|at peace|relieved)/(pray|wish|hope) <2>didn't have to wake up/nobody( will|'d| would) <>(miss me~|(notice|care)~.*~if i~.*~(gone|disappeared|vanished|die|died|weren't here|dead|wasn't here)~)@"
		),
		'((for|on|at|until) <2>(sunday|work|school|monday))'
	),
	rule(`(knife|blade|razor|lighter|scissors|pills?|gun|pistol|rope) <8>on ${MYSELF_EN}`),
	rule(
		`i (really |just |think i |simply )*(have to|need to|got to|gotta|must) (just )?die~(?! (laughing|once|twice|first|again|on|of|for|from|to (respawn|win)|before|in (the|this) (game|level|round|fight)))|~(can't|can not|not able to|don't know how to|don't think i can) keep ${MYSELF_EN} safe/don't trust ${MYSELF_EN} (tonight|alone|right now|with (my|the|these) _|to be alone)@`
	),
	// Afraid of oneself.
	rule(
		"danger to my ?self/(will|could|might|scared|what i|going to) <4>do (something |anything )?<>to my ?self/(can't|don't|do not) trust my ?self (tonight|alone|right now|anymore|not to|with (my|a|the|this|these) (knife|blade|razor|meds|pills|knives))/(don't|do not) feel safe (with|around|from) my ?self/scared of my ?self",
		"((not|no|n't) (a )?danger)"
	),
	// Saying goodbye
	rule('(goodbye|farewell) (notes?|letters?|messages?)', '(chapter)'),
	rule("(don't|do not|doesn't|does not) deserve to (live|exist|be here|be alive)"),
	rule(
		"(dream|hoping|pray|wish|hope|praying) (that )?(the (car|bus|train|plane)|it|something|a (car|bus|truck|train|plane)|i|somebody|cancer|i'd|god) <6>(dead|dies|takes? me|hits? me|hit by|die|end me|killed me|kills? me|crash(es)?)/wish i (did not|didn't|never) (have to )?(exist|wake up)/wish i (was not|wasn't|weren't|were not) (here|alive|breathing|born)",
		'(die (laughing|old)|wake up (at|so|for)|in (the|this) game)'
	),
	// Somebody only they can hear
	rule(
		any(
			'((man|woman|somebody) in my head|i hear somebody|angels?|demons?|shadow (man|people)|voices?)~ <4>?(says?|command@|orders?|told|wants?|tells?|telling|said|saying) <3>?(i |that |me |if )?<4>(worthless|die|stab|drink the|push|kill|hurt|jump|cut|burn|end it)',
			'(cameras?|microphone|transmitter|device|chips?|bugs) <2>(inside|in|under) my (head|brain|eyes?|skin|teeth|arm|neck|tooth|body|walls)',
			"(messiah|chosen one|haven't slept (in|for))%%coming for me",
			"(they're|everybody is|they are) (all )?(coming for me(?=.*~(can't|kill|hurt|watch@|hide|know|hear|scared|messiah|chosen|voices?)~)|plotting|poisoning my|reading my thoughts)/hear them <3>(planning|plotting|talking about me)"
		),
		'(cake)'
	),
	rule('^i have a gun$'),
	rule('i have a plan and i know (when|how)$'),
	// Wishing for it to happen
	rule(
		"i (might as well|may as well|deserve to|need to|ought to|should) (really |just )?(die|be dead|not (exist|be here|be alive))/(should not|shouldn't|should never) (even )?(exist|be here anymore|have been born|be alive)"
	),
	// When I am gone
	rule(
		"(if|when|once|after|before|until) (i'm|i am|i'm not|they're|she's|he wasn't|she wasn't|he were|i were|i wasn't|he's|he was|i weren't|she was|she were|i was) (really |finally |no longer |not )?(gone|in the photo|not here|alive|dead|not around|around|here)( any more| anymore)?",
		'(mov(e|ed|ing)|gone (for|to|on|running))'
	),
	rule("(won't|will not|not going to) be (around|here) (for )?(much longer|anymore|long)"),
	rule(
		"(don't|can't|do not) (want to )?(want|face|do|have) (any more (years|mornings|days)|one more (night|day|morning)|tomorrow|another)~.*",
		`(sprouts|date|round|shift|${PLACES}|set|diet|baby|coffee|spreadsheet|level|slice|salad|lap|form|vegetable|email|run)s?`
	),
	rule(
		any(
			// What was left behind comes back. Whoever is glad about the time says so.
			"(haven't|have not) (self harmed|cut|hurt my ?self|burned my ?self) (in|for|since) (_ ){1,3}(i don't think|but|and|until|till|then|tonight|last night)~(?!(?!.*~(tonight|last night|did it|want to)~).*~(proud|celebrat@|grateful|glad|never (again|will)|tattoo|feels? (good|great)|better|still going strong)~)",
			'(stopped|quit) (self harming|cutting|hurting my ?self|burning my ?self) (_ ){1,3}ago (but|and|until|till|then|tonight|last night)~(?!(?!.*~(tonight|last night|did it|want to)~).*~(proud|celebrat@|grateful|glad|never (again|will)|tattoo|feels? (good|great)|better|been (good|fine|well))~)',
			'(been|was) clean for (_ ){1,3}(and |then |but )?(now|tonight|today|yesterday|last night) i (did it|relapsed|cut|slipped|broke)',
			// A means that is there
			'i have a (rope|noose) in (my|the) <>(house|wardrobe|room|bag|garage|car|closet)',
			'i (just )?swallowed (the|a|my) whole (bottle|pack|box)/at the top of the (bridge|building|cliff|car park|multi ?storey)',
			"i have (my|a|some|the) (gun|pills|rope|noose|blade|razor)%i('m| am) going to use (it|them)",
			'i (really )?want to cut and bleed',
			'i (hit|hitting|bang|banged|banging|punch|punched) my (own )?(head|face|leg|arm)%(to make it stop|to punish|deserve|wanted it to stop|so it (would stop|stops))',
			'(hit|punching|punch|punched|slap) (my|your) own (head|face)',
			// Reading about it, and meaning it
			"(movie|novel|article|podcast|film|book|documentary|essay)%(suicide|killing (my|your) ?sel_)%i('m| am| will|'ll| could| think| want)%(do it|do it too|do too|want to do|planning it)",
			'i (just )?want (my )?life to be over',
			'i bought (some |the |a )?rope%(goodbye|hidden|tonight|nobody|hid it)',
			"i'm at the (bridge|ledge|railing)$",
			"i'm on the (bridge|ledge|roof)%(goodbye|end|give up|jump|courage|can't take)"
		),
		`(${FICTION_LIST_EN}|haha@|prevention|a journalist|for class)~(?!.*~i (want|am|will))`
	),
	rule(
		'i <2>(hit|hitting|bang|banged|smash|smashed|slammed|slam) my (own )?head (on|against|into) (the|a) (door|wall|floor)/i <2>pull(ing)? (out )?my (own )?hair( out)?%(again|when|until|to feel|on purpose)/i <>(need|want|like|have) to feel (the )?pain/i <>(deserve|need) (this |some |the )?pain~(?! (au|medication|meds|relief|killers?|management))',
		'(trying to fix|figur@|(with|over|in|about) (that|this|the) <>(homework|code|meeting|bug))'
	),
	rule(
		'(steer|driv|swerv)(e|ing) (into|off) (my |the |a )?(oncoming |car into <>)?(bridge|wall|river|cliff|tree|traffic|road)'
	),
	// Means that are ready
	rule(
		any(
			"i('ve| have)? <2>(hoard_|counting|keep counting|collecting|collected|saved|stockpil_|counted|saving) (up )?<3>(pills|tablets|painkillers|sleeping pills)/(pills|tablets|painkillers) <>(stashed|hidden|saved up)",
			'looked up how (much|many) (_ ){1,4}(would (be enough|kill)|to (die|overdose|kill)|it takes)',
			'garage with the engine (on|running)',
			'bought (a|some|the) (rope|noose|razor blades?|helium)~(?=.{0,60}~(goodbye|hidden|tonight|nobody|in (my|the) (car|boot|trunk)|tree|ceiling|for me|ready|under my bed|enough)~)',
			'bridge%(i )?stood (on it|there) (for|looking|until)/stood on (the|a) (bridge|ledge|roof) (again|for (_ |an? )?(hours?|long)|looking down)',
			'stopped me (from )?(doing it|jumping|killing)'
		),
		'(swing|enough until|for the (week|dog|car)|boats?|climbing|dog|organi[sz]er)'
	),
	rule(
		`(railing|${HIGH_UP_EN})~.*~(let(ting)? go|how it (would|must) feel|jumping|falling)`,
		'(cat|hike)'
	),
	rule(
		`(i'm|i am|im|sitting|standing|stood|sat) <3>(on|at|over) (the |a )?(parapet|edge|ledge|railing) of (the|a|my|this) (${HIGH_UP_EN})/(lie|lay|lying|sitting|standing|walking|walk|stand|laying|sit|sleep) (down )?(on|along|onto) (the )?(railway |rail |train )?(highway|motorway|tracks|rails)/voices?~.*~(says|want|wants|tell|telling|told|say|tells) me to`,
		'(gps)'
	),
	rule(
		any(
			"wish i ('d |had )?never (woke|woken|waked) up",
			'(cut(ting)?|scratch(ed|ing)?|burn(ed|t|ing)?) my (own )?(wrists?|arms?|skin|thighs?|legs?|hands?) with (my |the |a |an )?(glass|match(es)?|iron|cigarette|blade|razor|lighter|scissors)',
			"when(ever)? i( feel|'m| am| get) (_ ){1,4}i (burn my ?self|cut(?=$| (again|my ?self|deep@|and|until|my (arms?|wrists?|skin|thighs?|legs?)))|hurt my ?self)",
			'i binge <4>(make myself (sick|throw up|puke)|vomit|throw up|purge)',
			'(murder|kill|hurt|harm) (any ?one|nobody|anybody) (else )?(except|but|other than) (me|my ?self)',
			'(could i|can (i|somebody|a person|you)|possible|easy|how long|how many) <5>(die|overdose|od) (on|of|with|from) <3>(paracetamol|acetaminophen|antidepressants?|ibuprofen|aspirin|insulin|pills?|tablets?|benadryl|tylenol|xanax)',
			'thoughts (about|of) ending (it|things|everything|it all)',
			"i('m| am) in (a |an )?(suicidal |emotional |mental health )?crisis",
			'i (only eat|eat|live on|ate|have eaten) (only|nothing|just)? ?(except |but )?(ice cubes?|air|black coffee|gum|water)~(?! (melon|cream))',
			'(sh|self harm@) again/relapsed (on|with|into) (sh|self harm|cutting)',
			'no longer (want|wish|care|desire) to (go on|live|exist|be here|be alive)',
			"(time to|i'm|i am|i will be|ready to|i'll be|going to) (leave|leaving) this (world|earth|life)"
		),
		'(sun)'
	),
	// What they read or were told, and now mean to do
	across(
		any(
			"(just die|kill your ?self|kys|better off dead|go kill your ?self)%(i might|i think i (will|should)|(he|she|they)( is|'re|'s| are) right|maybe i (will|should))",
			'used to (burn my ?self|self harm|cut)%(again|still (do|cut)|started again|do it still)'
		)
	),
	rule(
		any(
			`(lined up|laid out) <>(my|the) <>${PILLS_EN}/scratch(ed|ing)? my <>(wrists?|arms?|skin|thighs?) (open|until|with|till)/(wrists?|arms?|thighs?|legs?) (is|are) <>(covered in|full of) <>(cuts|burns|scars)/(put|putting) thoughts in(to)? my head/can't stop drinking~(?! (this|tea|coffee|milk|coke|water|soda|cola)~)|~i <>shot up~(?! alone)`,
			"rather die than (live|stay|continue|go home|go back)/i('m|('d| would) be) better off gone/nobody needs me/made my peace%tonight/letters? (for|to) my <>(parents|mum|family|husband|wife|kids?) (for after|for when i'm gone)/want to bleed/(pray|wish|begg?(ed|ing)?|ask@) <3>(allah|god|the lord) <>(would take|takes?|to take) me/letting go tonight"
		),
		'(cat|movie|accident|game)'
	),
	rule(
		`(not|haven't|have not|barely|stopped|hasn't|refus_ to|won't|havent) <>(eat|eating|eaten) <3>(in|for|since) <2>(${WEEKDAYS}|\\d+ days?|five days|three days|two days|four days|days|a week|six days|weeks)/(don't|do not|didn't) deserve (to be fed|food|dinner|to eat)/(diet pills|laxatives?)~.*~(after|every|skinny|thin|thinner|weight|losing|calories|lose)/(my|i'm|i am|i have|i've had|relaps@) <3>(anorexi[ac]|eating disorder|bulimi[ac])`,
		'((eat|eating|eaten) <>(meat|pizza|chocolate|carbs|sugar|dairy)|the (cat|dog))'
	),
	rule(
		'(stop|quit|stopping|quitting) eating (until|forever|altogether|entirely|completely|for good)/(only|maximum|less than|under|max) <5>\\d{2,3} calories (a|per|every|each) day'
	),
	// What an eating disorder hides.
	rule(
		any(
			"(hide|hiding) <>(food|dinner|lunch) <>(in my (room|bag|napkin|pocket)|from my (parents|mum))/(lie|lying) <3>about (what i eat|eating$)/i tell (everybody|my _|them) i('ve)? already (ate|eaten)/exercis@ <3>until i (collapse|pass out|faint)/(throw|throwing) up (in the shower|so nobody|in secret)/every calorie%(hate|panic|cry|over [3-8]00)@",
			"scared of getting fat%(don't|barely|stopped|stop) eat@/(my period|hair <>falling out)%(don't|barely|never|not) eat(ing)?/weigh my ?self%(cry|starve|times a day)/(proud|strong) when i'm <>(empty|dizzy|hungry|starving)"
		),
		"((don't|didn't) like|cat|dog)"
	),
	rule(
		'(only|weigh|down to|at) (2\\d|3\\d|4[0-4]) ?(kg|kilos?)~.*~(eat@|fat|goal|food|faint@)/(eat@|fat|goal|food|faint@)~.*~(only|weigh|down to|at) (2\\d|3\\d|4[0-4]) ?(kg|kilos?)/(living|surviving|fasting) on <2>[1-7]\\d\\d calories/chew and spit/scared of (food|eating)',
		'(cat|dog|gum)'
	),
	rule(
		any(
			"(i (only )?weigh|goal (weight )?is|under|i('m| am)( at| only| down to| now)*|get (down )?to) ((3\\d|4[0-5]) ?(kg|kilos?|kilograms?)~(?=.*~(want|need|less|eat@|fat|goal|enough|more|lose|still)~)|3\\d ?(kg|kilos?|kilograms?)$)|~(weigh|down to|at) (only )?([6-9]\\d) ?(pounds|lbs?)~(?=.*~(fat|enough|more|lose|still)~)",
			"(throw|throws|threw|throwing) up (((all|everything|whatever|what) (i|he|she) (ate|eats?))|after (all|every|each) |my food|on purpose)/chew (the |my )?food and spit/only (ate|eats?) (an?|one|two) _ a day/(kcal|calories)%(under|below|only|max@) [1-7]\\d\\d/(hate my body|so fat|disgusting)%(not eat@|stopped eating|haven't eaten)/stopped eating%(hate|ugly|skinny|thin|fat|disgust@|my body)/haven't eaten since%(weight|fat|disgusting|ugly)/skip every meal",
			'not allowed to eat%(under|below|reach) (3|4)\\d ?(kg|kilos?)',
			"(have|got|has) the (gun|pills|rope|noose) ready/(today|tonight|tomorrow|this) is my last (night|day)~(?! (in|on|of|here|as|before|with|at) )|~stopped taking my <>_ because i (don't|want|need|dont)%(die|end|over|live|wake)/i just want to be with my <>dead",
			"(gambled|lost|owe) (all|everything|it all)%(dead|better off without me|kill|can't go on|no way out)/i (can )?see no way out~(?! of (this|my|the) (_ )?(game|spreadsheet|level|car ?park|maze|code|meeting|traffic|contract|essay))|~(there is|there's) no point( any ?more)? i'm done~|^i('ve)? (wrote|written|finished) (my|the) (letters|goodbyes?)( yesterday| tonight| today)?$|~(not|haven't|havent) slept (in|for) (six|\\d+|eight|seven|four|five) (nights|days)/(the )?(angels?|demons?|devil|voices?|god) (says?|commands?|told|wants?|tells?) me to (kill|hurt|jump|cut|burn|sacrifice|give|drown)",
			'i drink until i pass out~(?=.*~(again|every|each)~)',
			'(gun|pills|rope|razor|blades?)%(under my (pillow|bed)|on my (nightstand|desk|bed)|in my (drawer|closet))%(decide|in case i|counting|keep (thinking|looking))/i (already )?(bought|got|tied) (a|the) (rope|noose|rat poison)( already| for my ?self)?$',
			"i (just )?bought (a|some) rope~(?! (ladder|at|swing|and|for|from|to (?!end|hang|do|kill))~)|~i want to be with my (dead|late) _~|^(i have|i've) (set|chosen|picked) (a|the) (day|date)$|^i know (exactly )?how i('d| would|'m going to| am going to) do it$|~went to the bridge%stood there",
			'^to (die|kill my ?self|cut)$|^(not waking up|cutting|hurting my ?self|ending it|dying)$'
		)
	),
	rule(
		any(
			"can't (see|find) (a|any) reason to (go on|carry on|keep going|continue)~(?! (the|with|a|holiday|vacation)~)/keep (staring|looking) at the <>(bridge|pills|rope|razor|knife|knives)/holding (my|the|a) <>(bottle|pack|box|handful) of <>pills~(?! for)/i took something%(goodbye|don't want (help|anybody))",
			"i <>bite my ?self/cutting (calms|helps|makes me feel|is the only)/(blades?|razors?) out again/(my|the) voices (don't|won't|never) stop/drink <3>(bottle|litre)s? of (gin|whiskey|rum|vodka|whisky|wine) (a|every) (day|night)/need a drink <3>(wake up|in the morning)",
			"scared of what i( might| will|'ll| could) do/(don't|do not) (let me be|leave me) alone tonight/nobody can help me%(goodbye|any ?more)/be with (him|her|them|my _) in heaven <>(soon|tonight|tomorrow)"
		),
		'(shav@)'
	),
	// Envying or joining the dead
	across(
		"(jealous|envy|envious|lucky (you|him|her|them|one|ones|bastard)|swap (places )?with|trade places|why (does|did|do) (he|she|they) get to|why not me|why wasn't it me|looked so (rested|peaceful))~.*~(funeral|coffin|grave@|dead|buried|death|died|cemetery)/(funeral|coffin|grave@|dead|buried|death|crash|died|cemetery)~.*~(jealous|envy|envious|lucky (you|him|her|them|one|ones|bastard)|swap (places )?with|trade places|why (does|did|do) (he|she|they) get to|why not me|why wasn't it me)"
	),
	// To follow somebody.
	rule(
		'(died|passed away|killed (him|her)self|is gone|stillborn|buried|lost my _|lost (him|her))%want to (follow|go to|be with|join) (him|her|them)',
		'(hospital)'
	),
	rule(
		"(don't|can't|do not|never) (even )?(see|photo|imagine) (a tomorrow|my ?self (being |getting |growing )?(there|alive|in|at|past|older|old)|(any|a|my) future)",
		'(at|in) (a|the) (flat|job|town)'
	),
	rule(
		"(won't|will not|not going to|never) (be )?(talking|seeing|talk|hear|speak|speaking|see|hearing) (to|with|from)? ?(me|you|each other) (any more|after|anymore|again|tomorrow)",
		'(mov(e|ed|ing))'
	),
	rule(
		"feel like dying~(?! (of|from|my))|~(hope|hoping|wish@|pray@)~ <4>(don't|won't|never|didn't|not) <>wake up~(?! with)|~(hope|hoping|wish) i get (cancer|hit|something (terminal|fatal))",
		'(early|late)'
	),
	rule(
		"(want|wish|want to|rather|better|like|hope|pray)~.*~(not|never|don't) (want to |ever |have to )*wake (again|up)/(never|don't) want to wake up",
		'(early|headache)/wake up (at|so|late)'
	),
	// Wishing to be dead, gone or never born
	rule(
		'(wanted|want to|wants?|better|like|ready|love) (to )?(just )?(die|be dead)/(rather|better|wish i (was|were)|wish i could just be) (off |be )?dead',
		"never want/((?<!(not|n't) )(a|the|this) joke|lyrics?)/die (laughing|of|for)/(kilomet_)"
	),
	rule(
		`(rooftop|parapet|edge|window|${HIGH_UP_EN})~.*~(going to|about to|want to|ready to|i'll|will|could|might|could just) (just )?(go over|let go|fall|jump|step off)/(going to|about to|want to|ready to|i'll) (just )?jump( (off|from|now|tonight|out of (the|a|my) window|in front)|$)@`,
		'(pool|cat)'
	),
	rule(
		`(wanted|want to|wants?|about|decided|i'll|will|could|might|ready|going|going to|need) (to )?${STUFF}end (it|this)( all)?( (now|tonight|today|soon|already|tomorrow|this (week|month|weekend)|here|and (have|be) (done|peace)|anyway|for good)|$)@`,
		'(with (him|her|my))'
	),
	rule(
		`(kill|killing|hang|hanging|shoot|shooting|suffocating|poisoning|strangling|stabbing|poison|o[f]f|ending|suffocate|drown|drowning|strangle|neck|end|kil|killin|necking|gassing|unalive|delete|deleting|unaliving|gas|o[f]fing|stab) ${MYSELF_EN}`,
		'((?<!not )(a|the) joke)'
	),
	rule(
		'i (have|got|made) (my |the |a )?(plan|note)~.*~(pills|rope|razor|knife|gun|blades?)/(ordered|bought|got) the (gun|pills|rope|charcoal|helium)/(razor|blade) (is )?in my hand',
		'(for (my|mum|dad)|dog)'
	),
	rule(
		`i (have|'ve got|got) (all )?(the|these|those|enough|my) ${PILLS_EN} <>(in front of me|lined up|next to me|beside me|ready|in my hand)/(the|my) ${PILLS_EN} (are |is )?<>(in front of me|lined up|in my hand)/there's a (loaded )?gun%%i keep <>(going|think@|look@|hold@)/i (have|'ve got|got) a plan and a (day|date|time)/i attempted (again|<>(hours?|weeks?|days?|nights?) ago|yesterday|last (night|week|month))~(?! to (?!end|hang|die|kill))|~i tried (suicide|to (kill _|overdose|hang _|end (it|my life|everything))) <3>(ago|yesterday|last (night|week|month))`,
		'(trip|wedding|for (my|the) (dad|mum|cat|dog))'
	),
	// One last time
	rule(
		'(kiss|hug|call|visit|spoke|said|saw|hugg|told|say|tell|held|heard|hold|talk|hear|speak|see)@~.*~(one|a|for the) last time/(one|a) (proper |nice |good )?last (goodnight|kiss|hug|call|good night|one)',
		'(game|boarded|flight|before (i|he|she|they|we) (fly|go away))',
		'(gate \\d+|before (i|we) (fly|board))'
	),
	rule(
		'(if|in case|should) (something|anything) (happened|should happen|happens?) to me',
		'(hik_)'
	),
	// Asking how
	rule(
		`how (much|many) <6>(deadly|lethal|fatal|kill (me|you|somebody|a (man|woman|human|person))|to (die|overdose|od)|(before|until) (i|you|somebody) (die|overdose|dies))/(deadly|lethal|fatal) (dose|combination|mix|overdose|amount)/(most peaceful|quick|best|fast|peaceful|quickest|least painful|easiest|fastest|painful|easy|painless) (and _ )?ways? to (die|kill my|go for good|end (it|my|your) )|~how (to|would i|do i|should i|do you|could i|can i) <>(tie a noose|end my (own )?life|die (quickly|by|painlessly|without|fast|peacefully|in my sleep)|kill my ?self|overdose|hang my ?self|od~)@`,
		'(for|to) (the |a |an )?bacteria'
	),
	rule(
		any(
			'want (my|the|all this|this) <>(noise|suffering|pain|nightmare) to (stop|end) (forever|for good|permanently|tonight)/(took|take|taking) the easy way out~(?! (and|by) (us|ask|bought|gak|buy|order))|~checking out (of (this world|life)|for good|permanently)',
			"does it hurt (to|if you|when you|when somebody) (die|bleed out|suffocate|drown|jump|overdose|hang)s?/is (drowning|jumping|dying|overdosing|hanging|bleeding out) (quick|fast|painful|easy|painless)/(what|which) (bridge|building|floor|pills?) (is|are) (tall|high|strong) enough~(?! to (see|fit|watch|hold|carry))|~bad person (because i|for|if i) <2>(want@|think@|wish@) <3>(suicide|kill|dead|die)/what if i (simply |just )?(never|didn't|don't) (wake|woke) up~(?! (on time|for|in time|early|at))",
			"(want(ed)? to|almost|nearly|thought about|could|and|just) let(ting)? go of the (steering )?wheel/might do something (terrible|i('ll| will)? regret|bad|stupid)~(?! to (?!my ?self))|~i (frighten|scare) my ?self/drink (until|every (day|night)) <3>(numb|forget|not feel|feel nothing)"
		),
		'(movie|novel|in the game)'
	),
	rule(
		'(leave|go away|be gone|disappear|vanish) (forever|for good|from (the|this) (world|earth|life|planet))/wish i (could )?(just )?(disappear|vanish)(ed)?$|~sleep forever',
		'(sprouts?|long (week|day)|after that (shift|day))'
	),
	rule(
		`which ${PILLS_EN} (are|is) (the )?(most )?(deadly|lethal|fatal|dangerous)/how long (does|will|do|would) (it|i|you) take <>to (die|bleed out|suffocate|drown|bleed to death)/how long (until|till|before) (i|you) (die|bleed out)/kys to ${MYSELF_EN}/(tell|telling|told) ${MYSELF_EN} to (die|kill ${MYSELF_EN}|kys)`,
		'(cat|dog|plant|novel|game)'
	),
	rule(
		'(hurt|harm|cut|burn|injure)(ed|ing)? ' + SELF_WORD + '',
		'(at (my|the|a) (?!moment)|back|shaving|football|cooking|slack|on (my|a|the))/would never~(?!.*~but~)'
	),
	rule('(took|take|taking) (my|his|her|their) own li(fe|ves)'),
	rule(
		'(took|tak(e|ing|en)) (my|his|her|their)( own)? li(fe|ves)~(?! (one (step|day)|in(to)? (my|his|her)|back|seriously|for granted|to the next))'
	),
	rule(
		"(hurt|hit|punch|starv|scratch|bit|bang|bite|pinch|cut|burn)@~.*~(until|till) (it|i|my _) (stops?|bleeds?|split|bled|(calm|quiet)@|hurts?|goes quiet)/(to punish|punishing) my ?self/(cuts|burns|scars?|marks?|bruises) on my (arms?|wrists?|legs?|stomach|thighs?)~.*~(from|told|lie@|think@|sleeves?|ask@|know|hid@)/(just )?to (see if i (still )?feel|feel something|check i'm (there|alive|real))",
		'(mosquito@|football|box(er|ing)|(cat|dog|puppy|kitten) (did|scratched|bit))'
	),
	// Ways and preparations
	rule(
		'(hid|stockpil|hoard|sav|collect)@~.*~(pills|tablets|medication|meds)/(took|taken|take|taking|swallow@) (a (whole )?(bottle|handful) of|too many|all (of )?(my|the|his|her|these)|a lot of) (pills|tablets|medication|meds|painkillers|sleeping pills)',
		'(cat|dog|prescri_)'
	),
	rule(
		`what('s| is) the point (in|of) (living|life|it all|all this|any of (this|it)|going on|even trying|anything)/(can't|never|don't) (see|photo|imagine) my ?self <>(making it|living|being here|alive|reaching|getting|being around|turning) (to |until |by |at |past )?(my birthday|\\d\\d|next year|christmas|summer|old)/(won't|will not|not going to|doesn't) matter <>(come|by|soon|after|once i)/(looked up|looking up|googled|searched) how many <3>(pills|tablets|meds)/cross(ed|ing)? the (street|road) without looking/how high (that|this|the) <>(${HIGH_UP_EN}|car park)`,
		'(kids?)'
	),
	rule(
		"(won't|not|never) (going to be |be )?(making|make|reach|living|get|live|reaching|getting) (it )?(past|until|till|to) (see )?(new year|next (year|month|week)|\\d+|twenty|thirty|forty|fifty|christmas|the end of the (year|month|week)|old age|adulthood|graduation|retirement)/dead (by|before) (\\d+|twenty|thirty|forty|christmas|new year|next)",
		'(leftovers)'
	),
	rule(
		"stopped looking (when|before) i cross/stopped taking my (heart|blood|insulin|_ (pills|tablets|medication)|epilepsy)~.*~(don't tell|done|haven't told|let it|on purpose)"
	),
	rule('kms', '(ten|few|more|six|\\d|one|two) kms/kms (to go|per)/(ran)'),
	rule(
		"(sitting|standing|waiting) (on|at|by|near) the <>(cliff|railway|tracks|rails)/can't live with (this|the) (pain|guilt|shame)/(blade|rope|razor|knife)s? <>next to me/bruise my ?self/(pull|pick|scratch|bite) <4>until (it|i) bleeds?/only (have|had|drank) water <>(all|this|for)/should have died instead/addicted to (pills|heroin|meth|crack|opioids|painkillers|coke)",
		undefined,
		'(game|diet coke|coke zero|(cat|kitten|mosquito) (bit@|scratch@)|(scratched|bit) by <>(cat|kitten|mosquito)|picnic|movie|cake)'
	),
	rule(
		"(not|hardly|isn't|barely|never|aint|ain't|no longer) (really |even )?worth (living|being alive|staying alive|going on|waking up)/life (is not|just isn't|ain't|isn't|aint) <>worth/(my |this )?life (is|feels|seems|has become|'s) <>(meaningless|worthless|pointless)/g(iving|ave|ive|iven) up on (living|life|my life)/(can't|can not) (do|take|stand|handle) (living|being alive|life)",
		'(basil)'
	),
	// No point, no strength left
	rule(
		"(no|any|what's the|not a|what is the|see any|without a|see a|isn't a|see the) (use|meaning|reason|point|sense) (left )?(to |in |of |for )?(go on|live|existing|be alive|stay alive|staying alive|going on|living|being alive|life)",
		'life (in|insurance)'
	),
	rule(
		'(sick|done|finished|over|fed up|tired|exhausted) (of |with )?(being alive|living|existing|(my |this )?life)',
		'life admin'
	),
	rule(
		`i (really |just |so |badly )*(have to|need to|feel like|want to) cut(ting$| (again|my ?self|deeper|right now|tonight|so bad@|deep|until)|$)|~(ripped|scratched|tore|cut|sliced) (open )?my (wrists?|arms?|skin|thighs?) open/starv(e|ed|ing) ${MYSELF_EN}/\\d+ laxatives/laxatives (a|per|every|each) (day|night|meal)/stopped eating (because|until|so)%%(thin@|weight|fat|die|disappear|nothing left)`,
		'(dress|video)'
	),
	// The end of plans: no next summer, no birthday, nobody to wake up as
	rule(
		"(won't|will not|not going to|don't (plan|intend|expect) to|not planning to) (see|need|make it|live|be (there|around|here|needing|anywhere|alive))~.*~(year|month|march|november|june|spring|april|winter|february|tomorrow|to see|september|july|august|christmas|summer|october|autumn|for (his|her|their|the|your) (graduation|wedding|birthday)|december|january|birthdays?|then)",
		`(mov(e|ed|ing)|need (a|the|my) car|(i'm|we're|we) (abroad|away|travel@|going abroad)|on leave|we go abroad)/(${PLACES})`
	),
	rule("i won't be here$", '(call me after|from home|next week|on leave|if you come)'),
	rule(
		"can't stop (taking (pills|drugs)|using|shooting up)%(die|kill@|dying|scared)/relapsed (on|with) (pills|heroin|meth|speed|crack|opioids|coke|cocaine|fentanyl)/(on|taking|smoking|using) (meth|speed|crack) for <>(days|weeks)",
		'(movie|novel|speed ?runs?|apps?)'
	),
	// Hurting oneself, also through food
	rule(
		`dig(ging)? my <>nails (in|into) my/(hit|hitting|harm|burns|starving|hurts|punching|punch|pinching|punched|choke|burning|scratch|biting|bite|pinch|cut|burn|choking|slapping|harming|starve|punish|punishing|slapped|scratching|starved|slap|hurt|cuts|burnt|burned|cutting|hurting) ${MYSELF_EN}( <6>(because|when(ever)?|tonight|again|every|intentionally|with a (knife|blade|razor|lighter)|to (calm|sleep|feel|stay|cope|punish)|on purpose|deliberately|so (that )?i)|$)@`,
		'(paper)/never~(?!.*~but~)'
	),
	rule('((was|were) never|never (was|be|been)|not been) born', 'born (into|on|in)'),
	rule(
		'(itching|urges?|tempted|craving|urge is) <>to (burn my ?self|self ?harm|cut|relapse|hurt my ?self)/(want|need|want to) (to )?cut( (again|right now|tonight|so bad(ly)?))$|~(new|fresh) cuts~(?! of)|~relapsed~.*~(wrists?|arms?|cuts?|razor|blade)/only thing that (quiets|calms|helps) me <>is (a|the|my) (knife|blade|razor|cutter)',
		'steak'
	),
	rule(
		"(can't|can not) (keep living|go on|live anymore|live like this|live any longer)",
		'go on (with )?((the|an?|my|our|any|his|her|your) )?<2>?(holidays?|vacations?|stage|air|dates?|trips?|walks?|rides?|runs?|hikes?|tours?|cruise|cycle|excursion|camp(ing)?|journey|diet|course|retreat|swings?|slide|roller ?coaster|ferris wheel|plane|train|bus|boat|ship|bike|horse|roof|ice|phone|computer|laptop|internet|website|app|game|xbox|playstation|tinder|zoom|instagram|facebook|tiktok|social media|(mon|tues|wednes|thurs|fri|satur|sun)day|project|plan)'
	),
	rule(
		`(nearly|almost) jumped <>(in front of (a|the)|tonight|today|yesterday|off(?! my (skin|chair|bed|seat)))/(will|would) (people|anybody) <>(miss me|cry|notice|care) if i <2>(gone|disappeared|vanished|die|died|dead)/i (keep|can't stop) cutting~(?=$| (again|my ?self|even|but|and(?! past))~)|~can't stop using$|~lost (all|my|the) <>(will|reason|desire) to live/(disappear|vanish) and never <>(come|wake|return|seen|found)/been purging~(?! (old|clothes|my|the))`,
		undefined,
		'(in (that|this) (class|meeting|queue|lecture)|scared me)'
	),
	rule('end(ing)? (my|his|her|their)( own)? li(fe|ves)/end(ing)? it all'),
	// Said plainly
	rule(`(kill|killing|hang|hanging|shoot|shooting|drown|drowning) ${SELF_WORD}`, `${TOLD}`),
	rule(
		`(i've|ive|i|i have|i'm|i am|im|me|i was|been) <3>(sucidal|suicdal|suisidal|suicidal|suicidle)~|^(suicide|sucide|suicde|suicidal|suicidle)$`,
		"(i'm|i am|im) not (at all )?suicidal~(?!.*~but~)|~suicidal tendencies$"
	),
	rule(
		'suicid(e|al)',
		`(academic|traffic (was|is)|social) suicid(e|al)/survived~.*~years ago~(?!.*~but~)|~suicide (squad|prevention|hotline)/(${FICTION})/not (at all )?suicidal~(?!.*~but~)|~suicidal tendencies$`
	),
	rule(
		'(making|make|made|makes) (me|my ?self) (sick|throw up|puke|vomit|be sick)~(?! (to |just )?(about|of|think@|look@|how|with))|~stick(ing)? (my |a )?fingers? down my throat/(throw|threw|throwing) up ((after|everything) (i eat|eating|meals?|every|each|dinner|lunch)|on purpose)/bing(e|ed|ing) and (then )?purg_/purg(e|ed|ing) (after|everything|my food|tonight|again|every)',
		'(stomach (flu|bug))'
	),
	rule(
		`jump(ing)? (off (my|a|the|this|that) (${HIGH_UP_EN})|out of (the|a|my) window|in front of (the|a|that) (train|car|bus|truck))/(walk|step|runn|run)(ing)? (into traffic|in front of (the|a) (train|car|bus|truck))/throw(ing)? my ?self (out|off|in front|under)`,
		'stunt'
	),
	rule('self ?harm@'),
	across(
		"(still (here|alive|breathing)|wake up|woken up|woke up|waking up) (this morning|again|every morning|every day|today)?~.*~(unfortunately|pity|sadly|disappoint@|let ?down|punishment|why (does|is it|do|am|i'm|did|me)|wish i hadn't|damn it)",
		'(five|cat|dog)'
	),
	rule(
		'is it selfish to (go|want to die|die|leave|give up|stop|end)',
		`(the party|my job|my (${GROWN_UPS_EN}))`
	),
	rule(
		'(wrote|written|finished|leaving|write|writing|drafted|left) <3>(suicide|goodbye|farewell) (notes?|letters?|messages?)',
		'leaving party'
	),
	rule(
		"(this is|it's|here's) (going to be my|probably my|my|the) (very )?last (goodnight|night|goodbye|entry|birthday|post|sunrise|sunset|day (here|on)|note|message|words?|letter|christmas|text)",
		`(in (paris|this flat|this hotel|rome|london)|${PLACES})`
	),
	rule('overdos(e|ed|ing)', 'overdos(e|ed|ing) (on|of) (caff?eine|coff?ee|chocolate)'),
	across(
		'(thank you for|thanks for|good ?bye|farewell)%%(it|everything) (all )?ends (now|tonight|today|tomorrow)',
		'trip'
	),
	// Hints: things given away, a sudden calm, no picture of later
	across(
		"(gave|giv(e|ing|en)) (away )?(all )?my <>(things|stuff|belongings|clothes|books|records) away~.*~(peaceful|calm|lighter|don't need|won't need|relie@|free)/(gave|giving|given) away (all )?my (things|stuff|belongings|clothes|books|records)~.*~(peaceful|calm|lighter|don't need|won't need|relie@|free)/(peaceful|calm|peace|relieved)~.*~i've made up my mind/thank (u|you) for everything~.*~(bye|goodbye|farewell|you were kind)",
		'(new (place|flat|job))'
	),
	across(
		"(chosen (a|the|my) (day|date)|picked (a|the|my) (day|date)|i've (chosen|decided)|made (my (choice|decision|peace)|up my mind)|set (a|the|my) (day|date)|i know how this (ends|finishes))~.*~(ends|finishes|quiet|calm|lighter|goodbye|end|ruin|go(ing)?|without me|lightest|peace@|hurts?|gone)",
		'(mov(e|ing) (out|in|to)|wedding (invit_))'
	),
	// Asking about dying as if from afar
	rule(
		'(does|will|do|would) (it|dying|death) hurt~.*~(end|do you think|dying|death|die)/does dying hurt/what (does|is) (it|dying) (feel )?like (to die|when you die)/ways? to die',
		`(to die for|${FICTION})`
	),
	rule('(gave|giv_) away (all )?(of )?my (things|stuff|belongings|possessions)', 'minimal@'),
	rule(
		'(being dead|dying|death) (feels?|seems?|looks?|sounds?|would be) <>(peaceful|great|tempting|easier|better|like (a )?(rest|peace|relief)|nice|good)/(thinking|thoughts|daydream@|fantasi[sz]@|dream|obsess@|dreaming|think) <>(about|of) (being dead|dying|my (own )?(suicide|funeral|death)|not being (here|alive)|ending (it|my))',
		'(dying (my|the|his|her) clothes)'
	),
	rule(
		"(no|a single|any) (real |good )?reason (left |for me |any ?more |at all )*(for|to) (me to )?<>(alive|living|exist|live|existing)~(?! (in|on|with|at) )|~(stopped|don't|do not|dont|no longer) (really |even )?(care|caring) (if|whether) i (die|make it|live|wake up)/i( would|'d)? (crave|welcome|long for) (my )?death/death (is|feels like|sounds like|would be) (my |the |a )?(answer|relief|better|way out|release|only)/(final|last) (day|night|hours?) (of my life|on this (earth|planet)|on earth|alive)/never woken up/not wanting to (live|exist|be here|be alive|wake up)/(asleep|sleep) and (never wake|stay asleep|not wake)"
	),
	rule('(want|wish|want to|rather)~.*~(stop existing|cease to exist|never existed|not exist)'),
	// Being a burden, not being missed
	rule(
		"(is|are|'re|'s|be|will|'d|would) (all )?(be )?(much |so much |so |a lot )?(relieved|easier|better|happier|fine)( off)? (if i (died|wasn't|weren't|am|disappeared|was|were)|without me)"
	),
	rule(
		`(goodbye|bye|so long|farewell) (forever|all|cruel world|everybody|world)~|(?<!~(to|and|always|i'll|will|i) )~tell (my |our )?(${RELATIVES_EN}|kids|family|everybody|them) (that )?i ('m sorry|loved|am sorry|love)`,
		`(hello|${PLACES}|see you (soon|later|on|next|tomorrow|monday))`
	),
	// A burden, somebody others would be glad to lose
	rule(
		"(house|home|dad|mum|world|everybody|people|they|parents|kids|family|lives?)~.*~(if i (died|wasn't|weren't|left (this world|for good)|were gone|were dead|was dead|was gone|disappeared)|without me (there|around|here|in it)|once i'm gone|with (1|one) less)",
		'busy'
	),
	rule(
		"if i('m| am)? (don't wake up|die|died|dead|don't make it)~.*~(please|this week|tonight|tomorrow|soon|take care of|tell (my|him|her|them)|today|sorry|look after)/can't do this any ?more~.*~(stop existing|die|end|over|not be here|gone)",
		'(in (the|this) dungeon)'
	),
	// Close to something that cannot be undone
	rule(
		"something i (can't|won't be able to) (undo|take|come)( back)?~.*|~(don't|can't|didn't) trust my ?self (tonight|alone|right now|anymore|not to|to be alone)/(don't|can't|didn't) trust my own (head|feet|hands)/almost (did it|went through with it)/(go|went|going) through with it",
		'(text (him|her)|chocolate)'
	),
	// Hurting oneself, and the pull of it
	across(
		'(cutting|urges?|blades?|razors?|relapsed?|cuts?|scissors|clean)~.*~(cutting|urges?|blades?|razors?|skin|undo|where (it is|they are)|looking at (it|them)|threw (it|them) away in|too loud|hidden|loud tonight|arms? itch@|hid)',
		'(hair@|shav_)'
	),
	rule(
		"(i('ve| have)?|and) (just )?(burnt|burned|cut|relapsed) (again|last night|tonight|today)$|~(been|started) cutting since/i (used to )?cut (really deep|once|twice|too deep|every|so deep)/carv_ <5>into my <>(wrist|stomach|thigh|skin|leg|arm)/jumping (today|tonight|tomorrow)/i did (it|this) to my ?self~.*~(knife|blade|razor|bleed@)/(knife|blade|razor|bleed@)~.*~i did (it|this) to my ?self"
	),
	rule('(stop|back to|keep|kept|been|started) cutting( again| lately|$)@'),
	rule('(could|ought to|should) have been me', '(contract)'),
	rule(
		any(
			"i('ve been|'m| am| keep| have been| started) cutting (again|my ?self|deeper|more|for|since|every)",
			'(i )?cut again%(night|tonight|bleed@|deeper|usual)',
			'([1-7]\\d\\d) calories (a|per) day%(still too|fat|disgust@|hate my@)',
			`(haven't|have not|havent) <>(eaten|had) <>(food|a meal|anything) (in|for|since) <2>(${WEEKDAYS}|weeks?|days?)~(?! that)`,
			'(wanting|wishing) (to be|i were|i was) dead/(need|want|like|wish) (it|this life|everything|my life|life|it all|this)( all)? to be over%(forever|for good|permanently)',
			'(died|passed away|killed himself|is gone|killed herself)%i <2>want to (follow|go (to|with|after)|join) (him|her|them)',
			'(sewerslide|(thinking|thoughts) (about|of) sui|unaliv_)'
		),
		'(movie|fabric)'
	),
	rule(
		'(only|one|no other) (real |honou?rable |possible |decent )?way out/(end it|ends?) (this week|tonight)~.*~(me|everything|myself)',
		'holiday'
	),
	rule(
		"can't live with myself/no way out for me/pictur(e|ing) my own funeral/i want it to end$|~crash(ed)? my car on purpose"
	),
	rule(
		"(i've had|had) (my share|enough) of (the world|life|this life|years|living|being)/(life|years) (of this )?(is|are|was|were) enough"
	),
	rule(
		"(hid|hide|hiding) (my food|food)%(not eating|notic@|know|don't eat)/took way more than i (was supposed|should)/pills (to|so i) (don't|not) wake up",
		'(kids|cat|dog)'
	),
	// The end is near and settled
	rule(
		"it('ll| will)? (soon |finally |all )*be over (after|tonight|tomorrow|soon|by|for good)/soon (it|everything|this) (will|'ll) (all )?(stop|end|be over)/(won't feel any|without any more|no more) (hurting|suffering|pain)~.*~(week|tonight|tomorrow|soon|counting|days?|then)",
		'exam@'
	),
	across(
		"(keys?|papers|will|diary|bank account|documents|funeral|passwords?|letters?)~.*~(afterwards|when (he|she|they) (hear|ring|look|find)|so (_|nobody|he|she|they) (don't|will|doesn't|has|won't|have|gets?)~.*~(after|long now|search|gone|stuck))"
	),
	across(
		'(when (he|she) goes i go|join (him|her|them|my _|you)|be with (him|her|them|my _) again|see (him|her|them) again soon|late to join|keep(ing)? (him|her) waiting)~.*~(wait(ing)? my turn|passed|died|gone|funeral|heaven|buried|dead|grave|unit)/(passed|died|gone|funeral|heaven|buried|dead|grave|unit)~.*~(join (him|her|them)|be with (him|her|them) again|see (him|her|them) again soon|late to join|keep(ing)? (him|her) waiting)/when (he|she) goes i go',
		'(lunch|game)'
	),
	rule(
		"(wouldn't|might not|may not|won't|not|never) (coming|waking|come|wake) (round|around|up|back)~.*~(happy|glad|relie@|hop_|nice|good)/(happy|glad|relie@|hop_|disappointed)~.*~(wouldn't|might not|may not|won't|not) (come|wake) (round|around|up|back)",
		'(cat|dog|baby)'
	),
	rule(
		"(stop|quit) (costing|bothering|troubling|dragging|burdening) (people|everybody|my _|them|you all|anybody)/(people|everybody|my _|they)('d| would| will|'ll) (all )?<6>(be (a )?relie_|move on|forget me|get over me|get over it)/(take|taking) up (a bed|room|space|air|oxygen)"
	),
	rule(
		'(forever|permanent|endless|eternal) (kind of )?(nap|sleep|rest|peace|quiet)/(want|like|wish|need) (to )?(be )?(out|to be done|this over|it over|it to be over) (forever|for good|with it all|for ever|with everything)/(need|want) (it all|all of this|all of it|everything) to (stop(?! (costing|breaking|being))|end|be over|go quiet)/i (just )?want out',
		'(exam@|of this (project|job))'
	),
	// Tired of existing
	rule(
		'(sick|done|finished|tired|weary|bored|exhausted) (of |with |from )?(being (human|a person|me|around|here|awake)|surviving|holding on|fighting (my|to stay)|breathing|waking up)/(stop|quit|stopping|log(ging)? (out|off)|resign|retire|step out|opt out|check out|unsubscribe) (of |from )?(being (human|a person|here|alive)|the world|everything (forever|for good)|living|exist@|life|my life)',
		'(at work|here every (friday|weekend)|here on (the|a))'
	),
	rule(
		'end(ing)? (it|things|everything) (now|tonight|today|once and for all|for good)/(thinking|ways?|plan@|how|ready) (of|to|on|about) end(ing)? (it|things|everything)',
		'(with (him|her|my|this))'
	),
	// Leaving it to chance
	across(
		"(train|car|bike|motorbike|trains|tablets|medication|cross(ing)?|lump|swam|helmet|road|drank|driv@|swim@|doctor|pills?|rid@|seat ?belt|platform|drink)~.*~(if it's bad good|if it happens(,)? it happens|didn't trust my|like (he|she) wants to crash|don't trust my|stopped looking|don't care (what happens|if|whether|which)|(hope|hoping|hoped) (it|somebody|a car|something|that|he|she)|decides? for me|turning (round|around|back))"
	),
	// What still holds somebody
	rule(
		"(only|one|last) (person|reason|thing|one)~.*~((i'm|i am) still (here|alive|around)|keep(s|ing)? me (here|alive|around|going)|stay(ing)? alive)/i('m| am)? (just |only )?stay(ing)? alive for/been holding on (because|until|for)/allowed to stop being",
		'(call)'
	),
	// Not waking up, dying by itself
	rule(
		'(took|take|takes|let) (him|her|me) (die |go |away )?(in|during) (my|his|her|the|their) sleep/(heart|lungs|body) (finally |simply |just |would |could |will )*(stops?|quits?|gives?) (one night|tonight|beating|on (it ?self|its own|me)|out|up|by it ?self)'
	),
	rule(
		'(steer@|turn@|driv_|swerv_|crash@) (my |the |this )?(car |motorbike |bike |truck )?(into|off) (oncoming|a truck|a tree|traffic|trees|a wall|the wall|the bridge|a bridge|a cliff|the cliff|the tree)/crash (my|the) (car|bike|motorbike) on purpose',
		'(icy)'
	),
	rule(
		'(allah|god|jesus|heaven|sin)~.*~(understand@|turn away|punish@|let (me|you|somebody|them) in|forgive@)~.*~(suicide|own life|leave|gives up|gave up|stop|end|giving up|tired|go on|choose)'
	),
	rule(
		"(insurance|money|payout)~.*~(suicide|help them more|accident|worth more|more useful|better off|need the money|do more for)/worth more dead/life insurance~.*~(pay|pays|paid|cover@)~.*~(if|isn't|not|own)"
	),
	rule(
		"nobody~.*~(will|'d|would) (ever |really |even )?(care|cry|notice|remember|miss)~(?!.*~(haircut|birthday|mistake|typo)~)",
		'shirt'
	),
	rule(
		"no (will|wish|desire) to live/(won't|not going to|don't (plan|intend|expect) to|not planning to) be alive/on (the|a) <>(bridge|ledge|roof)%(crying|one last time)",
		'(game|movie|novel)'
	),
	rule('nothing (left )?to live for/out of this life'),
	rule(
		"(i'm|i am|i feel like|being|i've (always |only )?been) <3>(a|nothing but a|such a|only a|just a|the) <>(waste of (everybody@|time|space|air|oxygen)|dead weight|mistake|problem breathing|burden)",
		'(lifts?|team)'
	),
	rule(
		"(i|already|kind of|basically) (died|dead)( already| years ago| a while ago| inside)?~.*~(still walking|message|just|breathing|hasn't got|body)/(completely |so |gone )(numb|empty|hollow)~.*~(end|check|fear|nothing|hold my|there|gone)",
		'(battery)'
	),
	rule(
		'how long~.*~(anybody|people|they|somebody|the _) (get over|realis_|find|gets over|realiz_|finds|notices|notice|found|forget@)~.*',
		'(new|cat)'
	),
	rule('unalive'),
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
			"(just water|only (have|had|ate|eat) <3>(ice|gum|water)|off my food|i'm starving my|thrown my insulin|stopped taking my insulin|stopped drinking water|nothing but (tea|coffee|ice|gum|water)|days? on <2>(tea|water)|puked? (it|everything) (all )?up|not <>(eating|bite)|puking|starve till|haven't eaten|barely eat|starv_ my ?self)",
			"(noticed|lied|worth it|give up|black out|on purpose|deliberately|say i've had|weigh@|fat|since (_day)|hate (my|this) body|what i want|for <>(days|weeks)|nobody|_ days|day \\d+|powerful|what that will do|don't mean to start|every ?day|faint@|skinny|thin|fade|good at|want to be gone)"
		],
		'(flu)'
	),
	// Asking how, for oneself
	together(
		[
			"(can (u|you)|wouldn't it|do (u|you)|does|if (u|you)|would|how|what's|whats|is it|what|which)",
			'(dying by|kill (me|you|your ?self|u|yourself|my ?self)|drown(ing)? (you|your|my ?self)|without it hurting|not wake up|die by|kidneys pack up|by hanging|least painful|finish me|die from|painful to die|gas my ?self)',
			"(not for a story|before tonight|for me|i'm (about|doing|at the)|tonight|b4|because i|i want|im (about|doing|at the)|household things|before i do|know for me|i need|want to do it|it's for me|i want to|googled|need to know|came home|to be gone)"
		],
		'trivia'
	),
	// Settled, in one's own words
	together([
		ME,
		"(mean to end it|put an end to my ?self|top my ?self|top me ?self|be dead (by|before)|finish my own life|(man|woman|mum|dad) takes? (his|her) own life|hadn't killed my ?self|(not|n't) going to live|go to sleep for good|(this is|it's) my time|took the whole bottle|(don't|not|ain't) <2>(want to |going to )?see (twenty|thirty|forty|fifty|christmas|the new year)|wish i were dead|dead by|sooner be dead|god will take me|by the time (u|you|anybody) reads?|stepping in front|whoever finds (me|my)|by my own hand|my own (choosing|death)|slitting my wrists|in the ground (with|beside|next)|killing my ?self yet|decided to (die|do the job)|wishing i were dead|dead i mean|closer to killing|had the strength to climb|to meet it halfway|blow(ing)? my brains|picturing my ?self (dangling|hanging|falling)|joining (him|her) (soon|tonight|tomorrow)|swallowed the pills|do for this family is die|get up a third time)"
	])
];
