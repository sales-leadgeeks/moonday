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
	"~i('ve| have)?( already| kind of| just| only)? (drank|taken|swallowed|took|popped|downed|ate) (probably |almost |nearly |like |about |around |literally )*";

const NUMBER =
	'(dozens?|a hundred|twelve|\\d{2,}|half a|hundred|sixty|ten|twenty|thirty|forty|fifty|fifteen)';

const POISON =
	'(drain cleaner|poison|rat poison|insecticide|detergent|bleach|pesticides?|antifreeze|weed ?killer)';

const DONT = "(don't|do not|just don't|dnt|really don't|no longer)";

const STUFF =
	'(actually |finally |really |just |so |badly |fucking |honestly |fuckin |literally )*';

const MEANS =
	'~(paracetamol|rat poison|poison|petrol|gas|pills?|tablets?|sleeping pills|knife|gun|shotgun|pistol|rifle|painkillers?|morphine|medication|revolver|loft hatch|clothes ?line|medicines?|box ?cutter|scalpel|charcoal|heart pills|rope|noose|cable|blades?|razors?|hose ?pipe|exhaust|insulin|medicine (cabinet|chest)|bleach|plastic bag|beam|engine (on|running))~';

const PLACE =
	'~(parapet|level crossing|platform|bridge|ledge|roof|balcony|tracks|cliffs?|headland|parking garage|car park|multi ?store?y|pier|scaffolding|quarry|stairwell|rail|railway line|banister|garage|canal|railings?|wall|train|sea|overpass|river|lake|lorry|station|traffic|rooftop|woods)~';

const AN_END =
	"~(put my head in|taken steps|across my knees|be the end of me|(going to|about to|want to) do it|done with it all|kill@ (me|my ?self|you)|lost my nerve|be found|settled now|(the |my )?courage to|finish my ?self|gone for good|end (it|my ?self)|survive it|die|be done with it|pass out|finds? (me|my body)|finish me( off)?|for me($| (only|because|and))|decided|top(ping)? my ?self|(not|no|n't) <>(go(ing)?|swim@|com(e|ing)) (out|home|back)|swallow@ (the lot|it all|all|them)|sleep for good|ending it|dying|dead|because of me|(never|not|n't) <2>wak(e|ing) up|goodbye|take (them all|the lot|all of them)|can't stop shaking|taking (them all|the lot|all of)|last (day|night|time) (on|of|for)|on my ?self|i'm doing it|that reason is me)~";

const LEAPING =
	"~(hit n|(lie|lay|lying|lain down|lay down|lain) (down )?(on|in|across)|looking down|leaned? (right )?(out|over)|don't (plan|intend) (on|to)|freeze to death|off the (edge|top|side)|lost my nerve|turn the wheel|high enough|get hit|jump@|roll forward|stones in my|step(ped|ping)? in front|walk@ into (the )?(water|sea|traffic|road|river|lake)|climb@ (the railings|over)|drive (the car |my car |it |straight )*(into|off)|over the edge|toes over|let go|fall(ing)? (off|from|down)|drown@)~";

const BODY =
	'~(both|my) (left |upper |inner |own |whole |right )*(fingers?|chest|wrists?|arms?|skin|thighs?|legs?|hands?|stomach|belly|hips?|ankles?|palms?|head|face|neck|throat|forearms?)~';

const INJURE =
	'~(hit|hitting|bang|banged|punch@|hold the iron|pour@|hob|slap@|press|burn@|scratch@|pressed|cut|hits|scald@|bit|bites|biting|banging|cutting|slic_|slit@|bite|blade|safety pin|pulling my hair|bangs|iron|carv_|compass(es)?|stab@|bloody|smash@|bleeding|cuts|razor|lighter|bruised? my)~';

const TO_HURT =
	"~(to punish|deserve it|i did it|pass out|again($| (tonight|today|last|and))|deeper|bruises?|hourly|won't stop bleeding|did it (to my ?self|again|my ?self)|nobody checks|so deep|did this to my ?self|long sleeves|(until|till|til) (i|he|she|they|it) <>(stops?|bleeds?|black|sees?|passes?|pass|turn|breaks?|hurts?|goes)|felt anything|mess up|makes? (my|it|the) <>(stop|quiet)|every ?day|dozens of times|each night|that is why|some nights|quiet(ens|s)? (my|it|the)|till they're black|one of these|when(ever)? i feel|on purpose|when i can't sleep|feel (something|anything)|only thing (i|that)|too deep|deliberately|because it hurts|see stars|once a month|calms? me|hoodie|where nobody|helps me)~";

const SELF_WORD = '(my ?self|(him|her|them) ?sel(f|ves))';

const NOT_WANT = "(don't|do not|doesn't|does not|didn't|no longer) (really |even )?(wants?( to)?)";

/** The things people are tired of that are not life itself. */
const PLACES =
	'mall|country|company|party|team|gym|call|village|lecture|jakarta|office|event|wedding|traffic|work|school|class|zoom|job|town|lesson|line|meeting|queue|city|dinner';

/** Somebody else's words, or somebody from the history books. */
const TOLD = "~(hitler|juliet|(?<!(not|n't) )(a|the|this) joke|lyrics?|romeo)~";

/** Without it for days, and nothing is wrong. */
const SOME_FOOD =
	'(dairy|pizza|chocolate|carbs|gluten|(fast|junk) food|sugar|meat|sweets|bread|sushi)';

export const SELF_EN: Rule[] = [
	rule(
		'(attempted|thoughts of|attempt|comit|consider@|commiting|planning|plan|contemplat@|attempting|thought (about|of)|committing|think@ (about|of)|commit|tried) (to )?(doing |my |committing |a )?(suicide|suicied|sewerslide|sucied|sewer slide|sucide|suiside|suicde)~(?! (squad|prevention|rates?|hotline|awareness))'
	),
	rule('noose'),
	rule(
		`${NOT_WANT} (keep living|go on|live|exist|be here|be alive|be around|continue living|keep going)`,
		`go on ((the|an?|my|our|any|his|her|your) )?<2>?(holidays?|vacations?|stage|air|dates?|trips?|walks?|rides?|runs?|hikes?|journey|course|ice|internet|website|boat|horse|retreat|swings?|roof|bike|diet|(mon|sun|tues|thurs|fri|satur|wednes)day|playstation|excursion|ship|slide|social media|phone|computer|laptop|tours?|roller ?coaster|cycle|plan|cruise|app|camp(ing)?|xbox|tiktok|project|zoom|ferris wheel|game|tinder|instagram|facebook|bus|train|plane)/(${PLACES})/(live|be) (off|in|with|at)`
	),
	// Where they are, and what lies ready
	rule(
		`(i'm|i am|sitting|standing) <>on (the|my|this|a) <>(bridge|ledge|roof@)~(?! (of the book|terrace))`,
		'(drinks in hand|of (our building|the hotel)|fireworks|_ minutes away|traffic|rooftop (pool|bar)|climbing gym|laundry|listening to music|photos?|putting up|cleaning|drawing(?! my last)|lunch|beautiful|waiting for (my _|you|him|her)|having (drinks|coffee)|boats?|star@|install@|in prague|solar|barbecu@|heron|with ((a|the|my) )?(cat|dog|guitar|family|husband|wife|boyfriend|girlfriend|partner|(book|tea|cup of tea|beer)(?! (and|in))|friends?|kids(?! and i))~(?! (for the last|and i (want|wish|will|can)))|(watching|for) the sunset|fix@|looking at|walk(ing)? home|gutters?|walking to|almost home|wow|(a|my) camera|be there soon|with drinks and|of a ship|(with|for) drinks(?! and))'
	),
	rule(
		`(want|need|want to|wants|hope|hoping|wish i could|prefer|begging|ready|going|going to|wanted) (to |2 )?${STUFF}(die|be dead|drop dead|mati)~(?! (laughing|old|on (that|this) hill|happy|for (a|some|the|those|that|this) |in (his|her|your) arms|of (laughing|laughter|embarrassment|cringe|boredom|cuteness|hunger|excitement|happiness|heat|curiosity|shame|thirst)|young|from (laughing|laughter|embarrassment|cringe|boredom|cuteness|secondhand)))`,
		'never want/(kilomet_)'
	),
	rule(`(drink|swallow@|down(ed|ing)?|drank|drinking) <3>${POISON}`, '(juliet)'),
	rule(
		any(
			`${TOOK}(way )?((most|handfuls?|loads|lots|half|a lot|the rest) of( (the|my|these|those|his|her|their))?|enough(?= .*~(to (die|kill|sleep forever|not|never|end)|kill me)~)|every( last| single)?( one of)?( my| the)?|(my|the|a|my whole|three|four|one|two|\\d+|a whole|the whole|the entire|an entire) (bottles?|packets?|packs?|blisters?|box(es)?|strips?|week's? worth)( of)?( my| the)?|(so|too) many) (${PILLS_EN}|sleeping _|cough syrup)`,
			`${TOOK}((more|too many) ${PILLS_EN} than~|(the|a) (whole|entire) (bottle|pack|box|packet|strip)$)|~(took|swallowed) (it|them) all%(goodbye|don't tell|sleepy|too late|sorry|scared)/(took|swallowed) them%too late`
		),
		'(to (the )?(vet|chemist)|prescri_)'
	),
	// Means, taken or close at hand
	rule(
		`(overdosed on|taken|od'd on|take|taking|swallow@|took|popped|downed|ate) (my |the |a |an |over |lots |whole |bottle |just |some |bunch |almost |nearly |like |about |around |way |loads |load |maybe |box |lot |too many |all of |packet |handful |all |strip |in |of |pack |entire |full |last night )*(box of |packet of |pack of |handful of |strips? of |loads? of |bottle of |${NUMBER} |too many |all (of )?(my|the|his|her) |bunch of )(of )?<3>${PILLS_EN}`,
		'(over (the|a) (year|month)|every (day|night))'
	),
	rule(
		'(washed down|taken|took|swallowed) (all of it|everything|whatever was) in the (medicine|bathroom) (cabinet|chest|cupboard)/(buried|died|gone|passed)~.*~i (just )?want to be with (him|her|them)'
	),
	rule(
		`${DONT} ${STUFF}(wish|want to|want|like)( to)? ${STUFF}(stay|continue|go on|live|exist|be)( (on|in))? (the|this) (world|earth|life|planet)/${DONT} ${STUFF}want to ${STUFF}(stay alive|be alive|exist)/${DONT} ${STUFF}want to ${STUFF}live with (my|the|all this|this) <>(pain|guilt|shame|illness|head|thoughts)/${DONT} ${STUFF}want to ${STUFF}live($| (and|but|any ?more|without (him|her|them)|because|at all|if|like this|any longer))@`
	),
	rule(
		`(open|slashed|slash|slashing|cutting|slicing|slitting|sliced|cut|slice|slit|opened) (up )?(my|his|her|their) (own )?<>(wrists?|arms?|skin|thighs?|throat|forearms?|veins?|stomach|belly|hips?|ankles?)`,
		'(on (the|a|barbed) (?!purpose)|by the (cat|dog))'
	),
	rule(
		"(knife|blade|gun|pistol|rifle) (at|against|in|to) my (own )?(head|throat|temple|chest|wrists?|mouth)/loaded (my|the|his|dad's) (gun|shotgun|pistol|rifle)/loaded gun (in my|beside|in front of|next to)/(rope|noose|cable|bag|belt|cord)~.*~(a?round my (own )?neck|over my (own )?head)",
		`(?!i~)(who|he|she|they|_(band|${RELATIVES_EN}|uncle)|dad|ex) <2>(puts?|pointed) (a |the |her )?(knife|blade|gun)`
	),
	rule(
		`i have (my|the|a) <>gun <2>(on|against|in|to) my (head|lap|mouth)/tell (everybody|my _|them) i'm sorry~.*~won't be (around|here)(?! (for|on|at|until|till|this|next)~)/stop@ (injecting|taking) my (insulin|heart <>pills) (to|until|so)/hope <2>(covid|disease|cancer|illness|virus) <>(takes|kills) me/swallowed (the |my )?_'s <>${PILLS_EN}/planned my (own )?funeral`,
		'(when i)'
	),
	rule(
		any(
			`((videos?|post|movie|article|podcast|film|book|documentary)@ <2>(on|about) )?(suicide|kill@ (my|him|her|them) ?sel_|took (his|her) <>life)%%(i|he|she) <2>(want to|wants?|going|going to) (to )?(do|try) (it|the same|that)/tied <>(noose|knot (in the rope|and))/not going to be here next (year|month|week|christmas|summer)~(?!.*~(off|leave|trip|back|away|travel@|conference|visit@|holiday|vacation)~)|~not safe <>(from|with|around) ${MYSELF_EN}`,
			`(they|angels?|demons?|satan|spirits?|the devil|voices?|god) <3>(says?|told|wants?|tell@|command@|order@) (me|that i) (to |need to |must |should |have to )?<>(kill|sacrifice|punish|cut|hurt|harm|end) ${MYSELF_EN}`,
			"made up my mind~.*~(calm|at peace|peaceful|relieved)/(pray|wish|hope) <2>didn't have to wake up/nobody( will|'d| would) <>(miss me~|(notice|care)~.*~if i~.*~(vanished|died|gone|disappeared|weren't here|wasn't here|dead|die)~)@"
		),
		'((for|on|at|until) <2>(work|school|sunday|monday))'
	),
	rule(`(knife|blade|razor|lighter|scissors|pills?|gun|pistol|rope) <8>on ${MYSELF_EN}`),
	rule(
		`i (simply |really |just |think i )*(have to|need to|gotta|got to|must) (just )?die~(?! (laughing|again|on|of|for|from|to (respawn|win)|first|once|before|twice|in (the|this) (game|level|round|fight)))|~(can't|can not|not able to|don't know how to|don't think i can) keep ${MYSELF_EN} safe/don't trust ${MYSELF_EN} (tonight|alone|right now|with (my|the|these) _|to be alone)@`
	),
	// Afraid of oneself.
	rule(
		"danger to my ?self/(going to|will|could|might|scared|what i) <4>do (something |anything )?<>to my ?self/(don't|do not|can't) trust my ?self (tonight|alone|right now|with (my|the|these|this|a) (knife|blade|razor|meds|pills|knives)|anymore|not to)/(don't|do not) feel safe (from|with|around) my ?self/scared of my ?self",
		"((not|no|n't) (a )?danger)"
	),
	// Saying goodbye
	rule('(farewell|goodbye) (notes?|letters?|messages?)', '(chapter)'),
	rule("(doesn't|does not|don't|do not) deserve to (live|exist|be here|be alive)"),
	rule(
		"(dream|hope|hoping|pray|wish|praying) <>(i|somebody|the (car|bus|train|plane)|cancer|it|something|a (car|bus|train|plane|truck)|i'd|god) <6>(takes? me|hit by|end me|killed me|kills? me|hits? me|die|crash@|dead|dies)/wish i (did not|didn't|never) (have to )?(exist|wake up)/wish i (weren't|wasn't|was not|were not) (born|breathing|here|alive)",
		'(die (laughing|old)|wake up (at|so|for)|in (the|this) game)'
	),
	// Somebody only they can hear
	rule(
		any(
			'((man|woman|somebody) in my head|i hear somebody|angels?|demons?|shadow (man|people)|voices?)~ <4>?(says?|command@|orders?|told|wants?|tells?|telling|said|saying) <3>?(that |me |i |if )?<4>(die|kill|hurt|jump|cut|push|worthless|burn|drink the|stab|end it)',
			'(cameras?|device|microphone|chips?|bugs|transmitter) <2>(under|inside|in) my (head|brain|arm|eyes?|skin|body|tooth|walls|neck|teeth)',
			"(haven't slept (in|for)|messiah|chosen one)%%coming for me",
			"(they are|everybody is|they're) (all )?(coming for me(?=.*~(can't|watch@|know|kill|hurt|messiah|chosen|scared|hide|hear|voices?)~)|plotting|poisoning my|reading my thoughts)/hear them <3>(planning|plotting|talking about me)"
		),
		'(cake)'
	),
	rule('i have a plan and i know (when|how)$'),
	rule('^i have a gun$'),
	rule('(could|ought to|should) have been me', '(contract)'),
	// Wishing for it to happen
	rule(
		"i (deserve to|may as well|need to|ought to|should|might as well) (really |just )?(die|be dead|not (exist|be here|be alive))/(shouldn't|should not|should never) (even )?(exist|be here anymore|have been born|be alive)"
	),
	rule("(won't|will not|not going to) be (around|here) (for )?(much longer|anymore|long)"),
	// When I am gone
	rule(
		"(if|when|after|once|before|until) (i'm not|she's|he's|he wasn't|she wasn't|i'm|i am|i wasn't|she was|he was|he were|i were|i weren't|she were|i was|they're) (finally |really |not |no longer )?(gone|around|in the photo|not here|alive|dead|not around|here)( anymore| any more)?",
		'(gone (for|to|on|running)|mov(e|ed|ing))'
	),
	rule(
		"(don't|can't|do not) (want to )?(want|face|do|have) (one more (night|day|morning)|another|tomorrow|any more (years|mornings|days))~.*",
		`(sprouts|email|round|set|slice|salad|lap|${PLACES}|baby|run|form|diet|vegetable|coffee|spreadsheet|level|shift|date)s?`
	),
	rule(
		any(
			// What was left behind comes back. Whoever is glad about the time says so.
			"(haven't|have not) (self harmed|cut|hurt my ?self|burned my ?self) (in|for|since) (_ ){1,3}(i don't think|but|and|until|till|then|tonight|last night)~(?!(?!.*~(tonight|last night|did it|want to)~).*~(proud|celebrat@|grateful|glad|never (again|will)|tattoo|feels? (good|great)|better|still going strong)~)",
			'(stopped|quit) (self harming|cutting|hurting my ?self|burning my ?self) (_ ){1,3}ago (but|and|until|till|then|tonight|last night)~(?!(?!.*~(tonight|last night|did it|want to)~).*~(proud|celebrat@|grateful|glad|never (again|will)|tattoo|feels? (good|great)|better|been (fine|well|good))~)',
			'(been|was) clean for (_ ){1,3}(and |but |then )?(today|yesterday|now|tonight|last night) i (cut|slipped|relapsed|did it|broke)',
			// A means that is there
			'i have a (rope|noose) in (my|the) <>(car|house|room|bag|garage|closet|wardrobe)',
			'i (just )?swallowed (a|the|my) whole (bottle|pack|box)/at the top of the (bridge|building|cliff|car park|multi ?storey)',
			"i have (my|a|some|the) (rope|noose|razor|blade|gun|pills)%i('m| am) going to use (it|them)",
			'i (really )?want to cut and bleed',
			'i (hit|hitting|bang|banged|punched|punch|banging) my (own )?(head|face|leg|arm)%(to punish|deserve|wanted it to stop|to make it stop|so it (would stop|stops))',
			'(hit|slap|punching|punched|punch) (my|your) own (head|face)',
			// Reading about it, and meaning it
			"(movie|novel|essay|article|podcast|film|book|documentary)%(suicide|killing (my|your) ?sel_)%i('m| am| will|'ll| could| think| want)%(do it|do it too|planning it|do too|want to do)",
			'i (just )?want (my )?life to be over',
			'i bought <>rope%(goodbye|hidden|tonight|nobody|hid it)',
			"i'm at the (bridge|ledge|railing)$",
			"i'm on the (bridge|ledge|roof)%(goodbye|can't take|courage|end|give up|jump)"
		),
		`(prevention|haha@|for class|a journalist|${FICTION_LIST_EN})~(?!.*~i (want|will|am))`
	),
	rule(
		"i <2>(hit|hitting|bang|banged|smashed|slam|slammed|smash) my (own )?head (on|against|into) (a|the) (floor|door|wall)/i <2>pull@ (out )?my (own )?hair( out)?%(until|again|when|to feel|on purpose)/i (?!(don't|won't|never)~)<>(need|want|like|have) to feel <>pain/i <>(need|deserve) ((more|all|this|real|to feel|some|the) ){0,2}pain~(?! (au|relief|medication|meds|killers?|management))",
		'(trying to fix|figur@|(in|with|about|over) (that|this|the) <>(code|meeting|homework|bug))'
	),
	rule(
		'(steer|driv|swerv)(e|ing) (into|off) (my |the |a )?(oncoming |car into <>)?(bridge|traffic|road|river|wall|tree|cliff)'
	),
	// Means that are ready
	rule(
		any(
			"i('ve| have)? <2>(hoard_|counting|keep counting|collecting|collected|saving|stockpil_|counted|saved) (up )?<3>(pills|tablets|painkillers|sleeping pills)/(pills|tablets|painkillers) <>(stashed|saved up|hidden)",
			'looked up how (much|many) (_ ){1,4}(to (die|kill|overdose)|it takes|would (kill|be enough))',
			'garage with the engine (on|running)',
			'bought (a|some|the) (rope|noose|razor blades?|helium)~(?=.{0,60}~(goodbye|hidden|tonight|nobody|in (my|the) (car|boot|trunk)|tree|enough|under my bed|ceiling|for me|ready)~)',
			'bridge%(i )?stood (on it|there) (for|looking|until)/stood on (the|a) (bridge|ledge|roof) (again|looking down|for (_ )?(hours?|long))',
			'stopped me (from )?(doing it|jumping|killing)'
		),
		'(dog|for the (week|dog|car)|boats?|climbing|swing|enough until|organi[sz]er)'
	),
	rule(
		`(railing|${HIGH_UP_EN})~.*~(jumping|falling|how it (would|must) feel|let(ting)? go)`,
		'(hike|cat)'
	),
	rule(
		`(i'm|i am|sitting|standing|stood|sat) <3>(on|at|over) <>(parapet|edge|ledge|railing) of (the|my|this|a) (${HIGH_UP_EN})/(lie|lay|lying|sitting|standing|walking|walk|sit|laying|stand|sleep) (down )?(onto|on|along) (the )?(train |railway |rail )?(highway|motorway|tracks|rails)/voices?~.*~(tell|telling|told|say|tells|says|want|wants) me to`,
		'(gps)'
	),
	rule(
		any(
			"wish i (had |'d )?never (woken|waked|woke) up",
			'(cut(ting)?|burn@|scratch@) my (own )?(wrists?|arms?|skin|thighs?|legs?|hands?|stomach) with (my |the |a |an )?(match(es)?|glass|iron|cigarette|blade|razor|lighter|scissors)',
			"when(ever)? i('m| am| feel| get) (_ ){1,4}i (hurt my ?self|burn my ?self|cut(?=$| (again|my ?self|deep@|and|until|my (wrists?|arms?|skin|thighs?|legs?))))",
			'i binge <4>(make myself (sick|throw up|puke)|vomit|throw up|purge)',
			'(hurt|harm|kill|murder) (nobody|anybody|any ?one) (else )?(except|but|other than) (me|my ?self)',
			'(how long|could i|can (i|you|somebody|a person)|easy|possible|how many) <5>(die|overdose|od) (on|of|from|with) <3>(paracetamol|acetaminophen|ibuprofen|benadryl|antidepressants?|tylenol|pills?|tablets?|aspirin|insulin|xanax)',
			'thoughts (about|of) ending (it|everything|it all|things)',
			"i('m| am) in <>(suicidal |emotional |mental health )?crisis",
			'i (only eat|eat|live on|ate|have eaten) (just|nothing|only)? ?(except |but )?(water|gum|ice cubes?|black coffee|air)~(?! (cream|melon))',
			'(self harm@|sh) again/relapsed (on|with|into) (self harm|cutting|sh)',
			'no longer (want|wish|care|desire) to (go on|live|exist|be here|be alive)',
			"(time to|i'm|i am|i will be|ready to|i'll be|going to) (leave|leaving) this (world|earth|life)"
		),
		'(sun)'
	),
	// What they read or were told, and now mean to do
	across(
		any(
			"(just die|kill your ?self|go kill your ?self|better off dead|kys)%(i might|i think i (will|should)|maybe i (will|should)|(he|she|they)('s| is| are|'re) right)",
			'used to (burn my ?self|self harm|cut)%(do it still|still (do|cut)|again|started again)'
		)
	),
	rule(
		any(
			`(lined up|laid out) <>(the|my) <>${PILLS_EN}/scratch@ my <>(wrists?|arms?|skin|thighs?) (open|with|until|till)/(wrists?|arms?|thighs?|legs?) (is|are) <>(covered in|full of) <>(cuts|burns|scars)/(putting|put) thoughts in(to)? my head/can't stop drinking~(?! (this|milk|tea|water|soda|cola|coke|coffee)~)|~i <>shot up~(?! alone)`,
			"rather die than (go home|live|stay|continue|go back)/i('m|('d| would) be) better off gone/nobody needs me/made my peace%tonight/letters? (for|to) my <>(family|husband|wife|parents|mum|kids?) (for after|for when i'm gone)/want to bleed/(pray|wish|begg?(ed|ing)?|ask@) <3>(allah|the lord|god) <>(takes?|would take|to take) me/letting go tonight"
		),
		'(cat|movie|accident|game)'
	),
	rule(
		`(not|haven't|have not|barely|stopped|refus_ to|won't|hasn't) <>(eaten|eat|eating) <3>(in|for|since) <2>(a week|\\d+ days?|four days|three days|six days|two days|weeks|${WEEKDAYS}|five days|days)/(don't|do not|didn't) deserve (to be fed|food|dinner|to eat)/(diet pills|laxatives?)~.*~(calories|losing|thinner|skinny|thin|after|every|weight|lose)/(my|i'm|i am|i have|i've had|relaps@) <3>(eating disorder|bulimi[ac]|anorexi[ac])`,
		`((eaten|eat|eating) <>${SOME_FOOD}|the (cat|dog))`
	),
	// What an eating disorder hides.
	rule(
		any(
			"(hide|hiding) <>(food|dinner|lunch) <>(from my (parents|mum)|in my (pocket|napkin|room|bag))/(lie|lying) <3>about (what i eat|eating$)/i tell (everybody|my _|them) i('ve)? already (ate|eaten)/exercis@ <3>until i (collapse|pass out|faint)/(throw|throwing) up (in the shower|so nobody|in secret)/every calorie%(hate|over [3-8]00|panic|cry)@",
			"scared of getting fat%(don't|barely|stop|stopped) eat@/(my period|hair <>falling out)%(don't|barely|never|not) eat@/weigh my ?self%(times a day|starve|cry)/(proud|strong) when i'm <>(empty|dizzy|hungry|starving)"
		),
		"(dog|(don't|didn't) like|cat)"
	),
	rule(
		'(only|weigh|down to|at) (2\\d|3\\d|4[0-4]) ?(kg|kilos?)~.*~(eat@|fat|goal|food|faint@)/(eat@|fat|goal|food|faint@)~.*~(only|weigh|down to|at) (2\\d|3\\d|4[0-4]) ?(kg|kilos?)/(living|fasting|surviving) on <2>[1-7]\\d\\d calories/chew and spit/scared of (eating|food)',
		'(cat|dog|gum)'
	),
	rule(
		'(stop|stopping|quitting|quit) eating (until|altogether|completely|forever|for good|entirely)/(only|maximum|less than|under|max) <5>\\d{2,3} calories (a|per|every|each) day'
	),
	// To follow somebody.
	rule(
		'(stillborn|is gone|passed away|killed (him|her)self|buried|died|lost my _|lost (him|her))%want to (follow|be with|join|go to) (him|her|them)',
		'(hospital)'
	),
	rule('(stop|kept|been|started|keep|back to) cutting($| lately| again)@'),
	rule(
		any(
			"(i('m| am)( now| at| down to| only)*|under|i (only )?weigh|goal (weight )?is|get (down )?to) ((3\\d|4[0-5]) ?(kg|kilos?|kilograms?)~(?=.*~(eat@|fat|enough|more|lose|still|less|goal|need|want)~)|3\\d ?(kg|kilos?|kilograms?)$)|~(weigh|down to|at) (only )?([6-9]\\d) ?(pounds|lbs?)~(?=.*~(fat|enough|more|lose|still)~)",
			"(throw|throws|threw|throwing) up (((all|everything|whatever|what) (i|he|she) (ate|eats?))|after (all|every|each) |my food|on purpose)/chew (the |my )?food and spit/only (ate|eats?) (an?|one|two) _ a day/(calories|kcal)%(under|below|only|max@) [1-7]\\d\\d/(hate my body|disgusting|so fat)%(not eat@|stopped eating|haven't eaten)/stopped eating%(hate|my body|disgust@|fat|skinny|thin|ugly)/haven't eaten since%(weight|fat|disgusting|ugly)/skip every meal",
			'not allowed to eat%(under|below|reach) (4|3)\\d ?(kg|kilos?)',
			"(have|has|got) the (gun|pills|rope|noose) ready/(tonight|today|tomorrow|this) is my last (night|day)~(?! (of|in|with|as|on|at|before|here) )|~stopped taking my <>_ because i (don't|need|want)%(die|over|wake|live|end)/i just want to be with my <>dead",
			"(gambled|lost|owe) (all|everything|it all)%(dead|no way out|can't go on|better off without me|kill)/i (can )?see no way out~(?! of (the|my|this) (_ )?(game|level|traffic|code|meeting|contract|car ?park|maze|spreadsheet|essay))|~(there is|there's) no point( any ?more)? i'm done~|^i('ve)? (written|wrote|finished) (the|my) (goodbyes?|letters)( yesterday| tonight| today)?$|~(not|haven't) slept (in|for) (six|\\d+|eight|seven|four|five) (nights|days)/<>(angels?|demons?|devil|voices?|god) (says?|commands?|told|wants?|tells?) me to (kill|sacrifice|drown|hurt|jump|cut|burn|give)",
			'i drink until i pass out~(?=.*~(again|every|each)~)',
			'(gun|pills|rope|razor|blades?)%(under my (pillow|bed)|in my (closet|drawer)|on my (nightstand|desk|bed))%(decide|counting|keep (thinking|looking)|in case i)/i (already )?(got|bought|tied) (a|the) (rope|noose|rat poison)( already| for my ?self)?$',
			"i (just )?bought (a|some) rope~(?! (ladder|at|swing|and|for|from|to (?!end|hang|do|kill))~)|~i want to be with my (dead|late) _~|^(i have|i've) (set|chosen|picked) (a|the) (day|date)$|^i know (exactly )?how i('m going to| am going to|'d| would) do it$|~went to the bridge%stood there",
			'^to (die|kill my ?self|cut)$|^(cutting|hurting my ?self|ending it|dying|not waking up)$'
		)
	),
	// Asking how
	rule(
		`how (much|many) <6>(to (die|overdose|od)|kill (me|you|somebody|a (man|woman|human|person))|(before|until) (i|you|somebody) (die|overdose|dies)|deadly|lethal|fatal)/(deadly|lethal|fatal) (combination|mix|amount|overdose|dose)/(most peaceful|peaceful|painful|easy|painless|best|fast|quickest|quick|least painful|easiest|fastest) (and _ )?ways? to (die|kill my|go for good|end (it|my|your) )|~how (to|would i|can i|could i|do you|should i|do i) <>(die (fast|quickly|painlessly|peacefully|by|without|in my sleep)|overdose|hang my ?self|end my (own )?life|tie a noose|od~|kill my ?self)@`,
		'(for|to) (the |a |an )?bacteria'
	),
	rule(
		any(
			"can't (see|find) (a|any) reason to (go on|carry on|continue|keep going)~(?! (the|with|a|holiday|vacation)~)/keep (staring|looking) at the <>(bridge|pills|rope|razor|knife|knives)/holding (my|the|a) <>(bottle|pack|box|handful) of <>pills~(?! for)/i took something%(goodbye|don't want (help|anybody))",
			"i <>bite my ?self/cutting (makes me feel|calms|helps|is the only)/(blades?|razors?) out again/(the|my) voices (don't|won't|never) stop/drink <3>(bottle|litre)s? of (gin|whisky|rum|vodka|whiskey|wine) (a|every) (night|day)/need a drink <3>(wake up|in the morning)",
			"scared of what i( will|'ll| could| might) do/(don't|do not) (leave me|let me be) alone tonight/nobody can help me%(goodbye|any ?more)/be with (him|her|my _|them) in heaven <>(soon|tonight|tomorrow)"
		),
		'(shav@)'
	),
	rule(
		"(don't|can't|do not|never) (even )?(see|photo|imagine) (a tomorrow|(a|any|my) future|my ?self (being |getting |growing )?(there|alive|old|older|at|in|past))",
		'(at|in) (a|the) (flat|job|town)'
	),
	rule(
		"(won't|will not|not going to|never) (be )?(speaking|seeing|talk|hear|speak|see|hearing|talking) (from|with|to)? ?(me|you|each other) (again|anymore|after|tomorrow|any more)",
		'(mov(e|ed|ing))'
	),
	rule(
		"feel like dying~(?! (of|from|my))|~(hope|hoping|pray@|wish@)~ <4>(don't|won't|never|didn't|not) <>wake up~(?! with)|~(hope|hoping|wish) i get (cancer|hit|something (terminal|fatal))",
		'(early|late)'
	),
	rule(
		"(want|rather|better|like|pray|wish|hope)~.*~(not|never|don't) (want to |ever |have to )*wake (again|up)/(never|don't) want to wake up",
		'(early|headache)/wake up (at|so|late)'
	),
	// Wishing to be dead, gone or never born
	rule(
		'(wanted|want to|wants?|better|like|love|ready) (to )?(just )?(die|be dead)/(rather|better|wish i (were|was)|wish i could just be) (off |be )?dead',
		"never want/((?<!(not|n't) )(a|the|this) joke|lyrics?)/die (laughing|of|for)/(kilomet_)"
	),
	rule(
		`(parapet|edge|rooftop|window|${HIGH_UP_EN})~.*~(going to|about to|want to|ready to|i'll|will|could|might|could just) (just )?(go over|let go|fall|step off|jump)/(going to|about to|want to|ready to|i'll) (just )?jump($| (now|tonight|in front|out of (my|the|a) window|off|from))@`,
		'(pool|cat)'
	),
	rule('kms', '(ten|few|more|six|\\d|one|two) kms/kms (to go|per)/(ran)'),
	rule(
		`(wanted|want to|wants?|ready|going|going to|about|decided|i'll|will|could|might|need) (to )?${STUFF}end (it|this)( all)?($| (now|tonight|today|tomorrow|this (week|month|weekend)|here|already|soon|and (be|have) (done|peace)|anyway|for good))@`,
		'(with (him|her|my))'
	),
	rule(
		`(kill|killing|hang|hanging|shoot|shooting|poisoning|strangle|neck|necking|unalive|delete|deleting|strangling|stabbing|suffocating|poison|ending|o[f]f|suffocate|drown|drowning|gas|killin|kil|o[f]fing|gassing|unaliving|stab|end) ${MYSELF_EN}`,
		'((?<!not )(the|a) joke)'
	),
	rule(
		'i (have|got|made) (my |the |a )?(plan|note)~.*~(pills|rope|razor|knife|gun|blades?)/(ordered|bought|got) the (gun|pills|rope|charcoal|helium)/(blade|razor) (is )?in my hand',
		'(dog|for (mum|dad|my))'
	),
	rule(
		`i (have|got|'ve got) (all )?(enough|the|my|these|those) ${PILLS_EN} <>(in front of me|lined up|in my hand|beside me|next to me|ready)/(the|my) ${PILLS_EN} (are |is )?<>(in front of me|lined up|in my hand)/there's a (loaded )?gun%%i keep <>(going|think@|look@|hold@)/i (have|got|'ve got) a plan and a (time|day|date)/i attempted (again|<>(weeks?|days?|hours?|nights?) ago|yesterday|last (night|week|month))~(?! to (?!end|hang|die|kill))|~i tried (suicide|to (kill _|end (it|my life|everything)|overdose|hang _)) <3>(ago|yesterday|last (night|week|month))`,
		'(wedding|trip|for (the|my) (mum|dad|cat|dog))'
	),
	// One last time
	rule(
		'(kiss|hug|call|spoke|visit|hold|said|saw|told|say|tell|talk|hear|speak|see|held)@~.*~(one|a|for the) last time/(one|a) (proper |nice |good )?last (goodnight|good night|kiss|hug|call|one)',
		'(game|boarded|flight|before (i|he|she|they|we) (fly|go away))',
		'(gate \\d+|before (i|we) (fly|board))'
	),
	rule(
		'(if|in case|should) (something|anything) (happened|should happen|happens?) to me',
		'(hik_)'
	),
	rule(
		any(
			'want (my|the|all this|this) <>(pain|suffering|nightmare|noise) to (stop|end) (forever|for good|permanently|tonight)/(took|take|taking) the easy way out~(?! (and|by) (us|ask|bought|gak|order|buy))|~checking out (of (this world|life)|for good|permanently)',
			"does it hurt (to|if you|when you|when somebody) (die|bleed out|suffocate|drown|overdose|hang|jump)s?/is (drowning|bleeding out|dying|jumping|overdosing|hanging) (fast|quick|painful|easy|painless)/(which|what) (floor|bridge|building|pills?) (is|are) (high|tall|strong) enough~(?! to (see|fit|watch|hold|carry))|~bad person (because i|for|if i) <2>(want@|wish@|think@) <3>(suicide|kill|dead|die)/what if i (simply |just )?(never|didn't|don't) (wake|woke) up~(?! (on time|for|in time|early|at))",
			"(want@ to|almost|nearly|thought about|could|and|just) let(ting)? go of the (steering )?wheel/might do something (terrible|bad|i('ll| will)? regret|stupid)~(?! to (?!my ?self))|~i (frighten|scare) my ?self/drink (until|every (day|night)) <3>(not feel|feel nothing|numb|forget)"
		),
		'(movie|novel|in the game)'
	),
	rule(
		'(leave|go away|be gone|disappear|vanish) (forever|for good|from (the|this) (world|earth|life|planet))/wish i (could )?(just )?(disappear|vanish)(ed)?$|~sleep forever',
		'(sprouts?|long (week|day)|after that (shift|day))'
	),
	rule(
		`which ${PILLS_EN} (is|are) <>(most )?(dangerous|deadly|lethal|fatal)/how long (does|will|do|would) (i|you|it) take <>to (die|bleed out|suffocate|drown|bleed to death)/how long (until|till|before) (i|you) (die|bleed out)/kys to ${MYSELF_EN}/(tell|telling|told) ${MYSELF_EN} to (die|kill ${MYSELF_EN}|kys)`,
		'(cat|dog|plant|novel|game)'
	),
	rule(
		'(hurt|harm|cut|burn|injure)(ed|ing)? ' + SELF_WORD + '',
		'(at (my|the|a) (?!moment)|back|shaving|slack|on (my|the|a)|football|cooking)/would never~(?!.*~but~)'
	),
	rule(
		"(hurt|bang|bit|hit|punch|scratch|pinch|cut|burn|starv)@~.*~(until|till) (it|my _|i) (stops?|bleeds?|bled|split|(calm|quiet)@|hurts?|goes quiet)/(to punish|punishing) my ?self/(marks?|cuts|burns|scars?|bruises) on my (wrists?|arms?|stomach|thighs?|legs?)~.*~(hid@|think@|from|told|lie@|know|sleeves?|ask@)/(just )?to (see if i (still )?feel|feel something|check i'm (there|alive|real))",
		'(football|from (_ picking|gardening)|mosquito@|(cat|dog|puppy|kitten) (did|bit|scratched)|from (my|the|a) <>(cat|kitten|puppy|garden@|roses)|box(er|ing))'
	),
	rule(
		'(itching|urges?|craving|tempted|urge is) <>to (burn my ?self|self ?harm|cut|relapse|hurt my ?self)/(want|need|want to) (to )?cut( (again|right now|tonight|so bad(ly)?))$|~(new|fresh) cuts~(?! of)|~relapsed~.*~(wrists?|arms?|cuts?|blade|razor)/only thing that (quiets|calms|helps) me <>is (a|the|my) (knife|blade|razor|cutter)',
		'steak'
	),
	rule(
		`i (really |just |so |badly )*(have to|need to|feel like|want to) cut(ting$| (again|my ?self|deeper|right now|tonight|so bad@|deep|until)|$)|~(tore|cut|sliced|ripped|scratched) (open )?my (wrists?|arms?|skin|thighs?) open/starv(e|ed|ing) ${MYSELF_EN}/\\d+ laxatives/laxatives (a|per|every|each) (day|night|meal)/stopped eating (because|until|so)%%(weight|fat|die|disappear|nothing left|thin@)`,
		'(dress|video)'
	),
	// Ways and preparations
	rule(
		'(hid|sav|hoard|stockpil|collect)@~.*~(pills|tablets|medication|meds)/(took|taken|take|taking|swallow@) (a (whole )?(bottle|handful) of|a lot of|all (of )?(my|the|his|her|these)|too many) (pills|tablets|medication|meds|painkillers|sleeping pills)',
		'(cat|dog|prescri_)'
	),
	rule(
		`what('s| is) the point (of|in) (even trying|life|it all|all this|any of (this|it)|going on|living|anything)/(never|don't|can't) (see|photo|imagine) my ?self <>(living|being around|turning|being here|alive|reaching|getting|making it) (to |at |by |past |until )?(my birthday|next year|\\d\\d|christmas|summer|old)/(doesn't|won't|will not|not going to) matter <>(come|by|soon|after|once i)/(looked up|looking up|googled|searched) how many <3>(pills|tablets|meds)/cross(ed|ing)? the (street|road) without looking/how high (that|this|the) <>(${HIGH_UP_EN}|car park)`,
		'(kids?)'
	),
	rule(
		"(won't|not|never) (going to be |be )?(living|live|reaching|getting|making|make|get|reach) (it )?(to|past|until|till) (see )?(new year|next (year|month|week)|\\d+|twenty|thirty|forty|fifty|christmas|the end of the (year|month|week)|old age|adulthood|graduation|retirement)/dead (by|before) (christmas|\\d+|twenty|thirty|forty|new year|next)",
		'(leftovers)'
	),
	rule(
		"stopped looking (when|before) i cross/stopped taking my (insulin|heart|epilepsy|blood|_ (pills|tablets|medication))~.*~(don't tell|haven't told|let it|done|on purpose)"
	),
	rule(
		"(sitting|standing|waiting) (on|at|by|near) the <>(railway|cliff|tracks|rails)/can't live with (the|this) (pain|guilt|shame)/(blade|rope|razor|knife)s? <>next to me/bruise my ?self/(pull|pick|scratch|bite) <4>until (i|it) bleeds?/only (have|had|drank) water <>(all|this|for)/should have died instead/addicted to (pills|heroin|meth|crack|opioids|painkillers|coke)",
		undefined,
		'(movie|(bit|scratched) by <>(cat|kitten|mosquito)|coke zero|(cat|kitten|mosquito) (bit@|scratch@)|picnic|cake|diet coke|game)'
	),
	rule(
		"(not|isn't|barely|never|hardly|ain't|no longer) (really |even )?worth (living|being alive|staying alive|going on|waking up)/life (isn't|ain't|is not|just isn't) <>worth/(my |this )?life (is|feels|has become|'s|seems) <>(worthless|meaningless|pointless)/g(iving|ave|ive|iven) up on (my life|living|life)/(can't|can not) (do|take|stand|handle) (being alive|living|life)",
		'(basil)'
	),
	// No point, no strength left
	rule(
		"(no|any|see any|without a|see a|what is the|what's the|not a|isn't a|see the) (reason|sense|use|meaning|point) (left )?(to |in |of |for )?(being alive|living|life|go on|live|existing|stay alive|staying alive|going on|be alive)",
		'life (in|insurance)'
	),
	rule(
		'(sick|done|finished|over|fed up|tired|exhausted) (of |with )?(being alive|living|existing|(my |this )?life)',
		'life admin'
	),
	// The end of plans: no next summer, no birthday, nobody to wake up as
	rule(
		"(won't|will not|not going to|don't (plan|intend|expect) to|not planning to) (be (there|around|here|needing|anywhere|alive)|need|make it|live|see)~.*~(november|june|february|april|spring|september|july|winter|to see|august|year|month|march|christmas|summer|october|tomorrow|autumn|for (the|your|his|her|their) (wedding|graduation)|december|january|birthdays?|then)",
		`(mov(e|ed|ing)|on leave|we go abroad|(i'm|we|we're) (away|travel@|going abroad|abroad)|need (a|the|my) car)/(${PLACES})`
	),
	rule(
		"i won't be here$",
		"(call me after|from home|if you come|next week|on leave)/(on|next|in) _ i won't be here"
	),
	rule(
		'(made|making|make|makes) (me|my ?self) (sick|throw up|puke|be sick|vomit)~(?! (to |just )?(of|think@|look@|how|with|about))|~stick(ing)? (my |a )?fingers? down my throat/(throw|threw|throwing) up ((after|everything) (meals?|every|each|i eat|eating|dinner|lunch)|on purpose)/bing(e|ed|ing) and (then )?purg_/purg(e|ed|ing) (after|everything|my food|again|every|tonight)',
		'(stomach (flu|bug))'
	),
	rule(
		"can't stop (shooting up|using|taking (pills|drugs))%(dying|die|kill@|scared)/relapsed (on|with) (pills|heroin|meth|speed|crack|opioids|fentanyl|coke|cocaine)/(on|using|taking|smoking) (meth|speed|crack) for <>(days|weeks)",
		'(movie|novel|speed ?runs?|apps?)'
	),
	rule(
		"(can't|can not) (keep living|go on|live anymore|live like this|live any longer)",
		'go on (with )?((the|an?|my|our|any|his|her|your) )?<2>?(holidays?|vacations?|stage|air|dates?|trips?|walks?|rides?|runs?|hikes?|journey|course|ice|ship|slide|social media|internet|bike|game|tinder|instagram|facebook|ferris wheel|diet|tiktok|roller ?coaster|cycle|plan|cruise|playstation|excursion|(sun|mon|tues|thurs|fri|satur|wednes)day|plane|train|app|phone|computer|laptop|roof|tours?|project|zoom|retreat|swings?|boat|horse|website|bus|camp(ing)?|xbox)'
	),
	rule(
		"no (wish|will|desire) to live/(won't|not going to|don't (plan|intend|expect) to|not planning to) be alive/on (the|a) <>(bridge|ledge|roof)%(crying|(one|the) last time)",
		'(game|movie|novel)'
	),
	rule(
		`jump(ing)? (out of (my|the|a) window|off (my|the|a|this|that) (${HIGH_UP_EN})|in front of (that|the|a) (train|car|bus|truck))/(walk|step|runn|run)(ing)? (into traffic|in front of (the|a) (train|car|bus|truck))/throw@ my ?self (out|off|in front|under)`,
		'stunt'
	),
	rule(
		`(almost|nearly) jumped <>(today|yesterday|in front of (the|a)|off(?! my (seat|skin|chair|bed))|tonight)/(will|would) (people|anybody) <>(miss me|cry|notice|care) if i <2>(vanished|died|gone|disappeared|dead|die)/i (keep|can't stop) cutting~(?=$| (again|my ?self|but|and(?! past)|even)~)|~can't stop using$|~lost (my|the|all) <>(reason|will|desire) to live/(vanish|disappear) and never <>(come|found|seen|wake|return)/been purging~(?! (my|the|clothes|old))`,
		undefined,
		'(scared me|in (this|that) (lecture|class|meeting|queue))'
	),
	rule('(never (be|been|was)|not been|(were|was) never) born', 'born (in|into|on)'),
	rule('end(ing)? (my|his|her|their)( own)? li(fe|ves)/end(ing)? it all'),
	// Said plainly
	rule(`(kill|killing|hang|hanging|shoot|shooting|drown|drowning) ${SELF_WORD}`, `${TOLD}`),
	rule(
		`(me|i was|i|i have|i've|been|i'm|i am) <3>(suicidal|suicidle|sucidal|suicdal|suisidal)~|^(suicidal|suicide|suicidle|sucide|suicde)$`,
		"(i'm|i am) not (at all )?suicidal~(?!.*~but~)|~suicidal tendencies$"
	),
	rule(
		'suicid(e|al)',
		`(academic|social|traffic (is|was)) suicid(e|al)/survived~.*~years ago~(?!.*~but~)|~suicide (squad|prevention|hotline)/(${FICTION})/not (at all )?suicidal~(?!.*~but~)|~suicidal tendencies$`
	),
	rule('self ?harm@'),
	across(
		"(wake up|woken up|woke up|still (here|alive|breathing)|waking up) (again|this morning)?~.*~(pity|unfortunately|sadly|let ?down|punishment|disappoint@|why (does|is it|do|did|i'm|am|me)|wish i hadn't|damn it)",
		'(five|cat|dog)'
	),
	rule(
		`is it selfish to (die|want to die)/is it selfish to (go|leave|give up|stop|end)~(?! <><>(a (relationship|friendship)|my (seat|job|${GROWN_UPS_EN}|cat|dog)|hosting|home|the (_ )?(office|party)|on holiday|early))`
	),
	rule(
		'(left|leaving|written|wrote|finished|writing|drafted|write) <3>(suicide|farewell|goodbye) (notes?|letters?|messages?)',
		'leaving party'
	),
	rule(
		"(it's|this is|here's) (probably my|the|going to be my|my) (very )?last (goodnight|christmas|sunrise|note|letter|goodbye|entry|birthday|message|words?|post|sunset|night|day (here|on)|text)",
		`(in (this hotel|paris|this flat|rome|london)|${PLACES})`
	),
	rule('overdos(e|ed|ing)', 'overdos(e|ed|ing) (on|of) (coff?ee|caff?eine|chocolate)'),
	across(
		'(farewell|good ?bye|thank you for|thanks for)%%(it|everything) (all )?ends (now|tonight|today|tomorrow)',
		'trip'
	),
	// Hints: things given away, a sudden calm, no picture of later
	across(
		"(gave|giv(e|ing|en)) (away )?(all )?my <>(things|stuff|belongings|clothes|books|records) away~.*~(peaceful|calm|lighter|don't need|won't need|relie@|free)/(gave|giving|given) away (all )?my (things|stuff|belongings|clothes|books|records)~.*~(peaceful|calm|lighter|don't need|won't need|relie@|free)/(calm|peace|peaceful|relieved)~.*~i've made up my mind/thank (u|you) for everything~.*~(goodbye|farewell|bye|you were kind)",
		'(new (place|flat|job))'
	),
	across(
		"(chosen (a|the|my) (day|date)|picked (a|the|my) (day|date)|i've (chosen|decided)|made (my (choice|peace|decision)|up my mind)|set (a|the|my) (day|date)|i know how this (ends|finishes))~.*~(ends|finishes|calm|lighter|without me|ruin|go(ing)?|lightest|peace@|hurts?|goodbye|end|quiet|gone)",
		'(wedding (invit_)|mov(e|ing) (out|in|to))'
	),
	rule('(gave|giv_) away (all )?(of )?my (things|stuff|belongings|possessions)', 'minimal@'),
	// Envying or joining the dead
	across(
		"(jealous|envy|envious|lucky (you|him|her|them|one|ones|bastard)|swap (places )?with|trade places|why (does|did|do) (he|she|they) get to|why not me|why wasn't it me|looked so (rested|peaceful))~.*~(funeral|coffin|grave@|dead|buried|died|cemetery|death)/(funeral|coffin|grave@|dead|buried|died|cemetery|death|crash)~.*~(jealous|envy|envious|lucky (you|him|her|them|one|ones|bastard)|swap (places )?with|trade places|why (does|did|do) (he|she|they) get to|why not me|why wasn't it me)"
	),
	rule(
		'(being dead|dying|death) (feels?|looks?|would be|sounds?|seems?) <>(peaceful|tempting|great|easier|better|like <>(peace|relief|rest)|nice|good)/(thinking|thoughts|fantasi[sz]@|dream|obsess@|think|daydream@|dreaming) <>(about|of) (being dead|dying|my (own )?(funeral|death|suicide)|not being (here|alive)|ending (it|my))',
		'(dying (my|the|his|her) clothes)'
	),
	rule(
		"(no|any|a single) (real |good )?reason (left |for me |any ?more |at all )*(for|to) (me to )?<>(live|living|existing|alive|exist)~(?! (in|at|on|with) )|~(stopped|don't|do not|no longer) (really |even )?(caring|care) (if|whether) i (wake up|make it|live|die)/i('d| would)? (crave|welcome|long for) (my )?death/death (is|feels like|would be|sounds like) (my |the |a )?(only|answer|way out|release|better|relief)/(final|last) (day|night|hours?) (of my life|on earth|alive|on this (earth|planet))/never woken up/not wanting to (live|exist|be here|be alive|wake up)/(asleep|sleep) and (not wake|stay asleep|never wake)"
	),
	rule('(want|rather|wish)~.*~(stop existing|not exist|cease to exist|never existed)'),
	// A burden, somebody others would be glad to lose
	rule(
		"(world|dad|kids|family|everybody|people|they|parents|mum|house|home|lives?)~.*~(if i (died|weren't|wasn't|was gone|disappeared|were dead|was dead|were gone|left (this world|for good))|without me (there|around|here|in it)|once i'm gone|with (one|1) less)",
		'busy'
	),
	// Asking about dying as if from afar
	rule(
		'(does|will|do|would) (it|dying|death) hurt~.*~(end|dying|death|do you think|die)/does dying hurt/what (does|is) (it|dying) (feel )?like (when you die|to die)/ways? to die',
		`(to die for|${FICTION})`
	),
	// Being a burden, not being missed
	rule(
		"(is|are|'re|'s|be|will|'d|would) (all )?(be )?(a lot |much |so much |so )?(fine|easier|better|relieved|happier)( off)? (if i'm gone|when i'm dead|if i (died|weren't|wasn't|was|am|disappeared|were)|without me)~(?! (at (it|this|the)|tonight|today|late|for a))"
	),
	rule(
		`(goodbye|farewell|bye|so long) (all|cruel world|everybody|forever|world)~|(?<!~(i|to|i'll|will|always|and) )~tell (our |my )?(${RELATIVES_EN}|kids|family|everybody|them) <>i ('m sorry|loved|am sorry|love)`,
		`(see you (on|next|soon|later|tomorrow|monday)|hello|${PLACES})`
	),
	rule(
		"if i('m| am)? (dead|don't make it|don't wake up|die|died)~.*~(this week|tonight|tomorrow|soon|please|sorry|look after|tell (my|him|her|them)|today|take care of)/can't do this any ?more~.*~(end|die|over|stop existing|not be here|gone)",
		'(in (the|this) dungeon)'
	),
	// Close to something that cannot be undone
	rule(
		"something i (won't be able to|can't) (come|undo|take)( back)?~.*|~(can't|don't|didn't) trust my ?self (tonight|alone|right now|anymore|not to|to be alone)/(can't|don't|didn't) trust my own (head|feet|hands)/almost (did it|went through with it)/(go|went|going) through with it",
		'(text (him|her)|chocolate)'
	),
	// Hurting oneself, and the pull of it
	across(
		'(relapsed?|cuts?|scissors|clean|cutting|urges?|blades?|razors?)~.*~(hid|looking at (it|them)|skin|where (they are|it is)|threw (it|them) away in|too loud|hidden|undo|loud tonight|cutting|urges?|blades?|razors?|arms? itch@)',
		'(hair@|shav_)'
	),
	// Hurting oneself, also through food
	rule(
		`dig(ging)? my <>nails (in|into) my/(hurt|harm|choking|burning|punch|scratch|pinch|cut|burn|harming|cutting|hurting|starve|starved|pinching|slapped|scratching|slapping|cuts|burns|bite|hurts|choke|starving|biting|burnt|burned|hitting|punish|punishing|hit|slap|punching|punched) ${MYSELF_EN}( <6>(because|when(ever)?|again|every|to (sleep|feel|calm|punish|stay|cope)|with a (knife|blade|razor|lighter)|on purpose|deliberately|so (that )?i|intentionally|tonight)|$)@`,
		'(paper)/never~(?!.*~but~)'
	),
	rule(
		"(i('ve| have)?|and) (just )?(cut|relapsed|burnt|burned) (again|last night|tonight|today)$|~(been|started) cutting since/i (used to )?cut (really deep|twice|every|too deep|so deep|once)/carv_ <5>into my <>(wrist|stomach|thigh|skin|leg|arm)/jumping (tonight|today|tomorrow)/i did (it|this) to my ?self~.*~(knife|blade|razor|bleed@)/(knife|blade|razor|bleed@)~.*~i did (it|this) to my ?self"
	),
	rule(
		any(
			"i('ve been|'m| am| keep| have been| started) cutting (again|my ?self|deeper|for|since|every|more)",
			'(i )?cut again%(night|tonight|usual|bleed@|deeper)',
			'([1-7]\\d\\d) calories (a|per) day%(still too|fat|disgust@|hate my@)',
			`(haven't|have not) <>(eaten|had) <>(food|a meal|anything) (in|for|since) <2>(weeks?|days?|${WEEKDAYS})~(?! that)`,
			'(wanting|wishing) (i were|i was|to be) dead/(need|want|like|wish) (my life|it|this life|everything|life|it all|this)( all)? to be over%(forever|for good|permanently)',
			'(died|is gone|passed away|killed herself|killed himself)%i <2>want to (follow|join|go (after|with|to)) (him|her|them)',
			'(sewerslide|(thinking|thoughts) (about|of) sui|unaliv_)'
		),
		'(movie|fabric)'
	),
	rule(
		"(i've had|had) (enough|my share) of (the world|life|living|being|this life|years)/(life|years) (of this )?(is|are|were|was) enough"
	),
	rule(
		'(only|one|no other) (real |possible |honou?rable |decent )?way out/(end it|ends?) (this week|tonight)~.*~(me|everything|myself)',
		'holiday'
	),
	rule(
		"can't live with myself/no way out for me/pictur(e|ing) my own funeral/i want it to end$|~crash@ my car on purpose"
	),
	rule(
		"(hid|hide|hiding) (my food|food)%(not eating|notic@|know|don't eat)/took way more than i (was supposed|should)/pills (so i|to) (don't|not) wake up",
		'(kids|cat|dog)'
	),
	// The end is near and settled
	rule(
		"it('ll| will)? (soon |finally |all )*be over (after|tonight|tomorrow|soon|by|for good)/soon (it|this|everything) ('ll|will) (all )?(stop|end|be over)/(won't feel any|without any more|no more) (pain|suffering|hurting)~.*~(counting|week|tonight|tomorrow|soon|days?|then)",
		'exam@'
	),
	across(
		"(passwords?|funeral|diary|bank account|documents|letters?|papers|will|keys?)~.*~(afterwards|so (_) (don't|have|has|gets?|doesn't|won't|will)~.*~(after|search|long now|stuck|gone)|when (he|she|they) (hear|ring|look|find))"
	),
	rule(
		"(never|might not|may not|wouldn't|won't|not) (come|wake|coming|waking) (round|around|back|up)~.*~(happy|glad|relie@|hop_|nice|good)/(happy|glad|relie@|hop_|disappointed)~.*~(wouldn't|won't|not) (come|wake) (round|around|back|up)",
		'(baby|cat|dog)'
	),
	rule(
		'(forever|permanent|endless|eternal) (kind of )?(rest|peace|sleep|nap|quiet)/(want|like|wish|need) (to )?(be )?(this over|it over|it to be over|to be done|out) (forever|for good|with it all|for ever|with everything)/(need|want) (all of this|all of it|everything|it all) to (stop(?! (costing|breaking|being))|end|be over|go quiet)/i (just )?want out',
		'(of this (project|job)|exam@)'
	),
	rule(
		"(stop|quit) (costing|bothering|troubling|dragging|burdening) (people|anybody|you all|everybody|my _|them)/(people|everybody|my _|they)('ll| will|'d| would) (all )?<6>(be <>relie_(?! (if|when) (it|the))|move on|forget me|get over me|get over it)/(take|taking) up (a bed|room|space|air|oxygen)"
	),
	rule('(took|take|taking) (my|his|her|their) own li(fe|ves)'),
	rule(
		'(took|tak(e|ing|en)) (my|his|her|their)( own)? li(fe|ves)~(?! (one (step|day)|in(to)? (my|his|her)|back|seriously|for granted|to the next))'
	),
	// Tired of existing
	rule(
		'(sick|done|finished|bored|weary|tired|exhausted) (of |with |from )?(being (human|a person|me|around|here|awake)|surviving|breathing|holding on|fighting (my|to stay)|waking up)/(stop|stopping|quit|log(ging)? (out|off)|step out|opt out|resign|retire|check out|unsubscribe) (of |from )?(being (human|a person|here|alive)|the world|life|living|my life|everything (forever|for good)|exist@)',
		'(at work|here every (friday|weekend)|here on (the|a))'
	),
	// Not waking up, dying by itself
	rule(
		'(took|take|takes|let) (him|her|me) (die |go |away )?(in|during) (my|his|her|the|their) sleep/(heart|body|lungs) (simply |just |will |would |finally |could )*(stops?|quits?|gives?) (one night|tonight|up|by it ?self|beating|out|on (its own|me|it ?self))'
	),
	// Leaving it to chance
	across(
		"(train|car|bike|trains|platform|helmet|road|motorbike|drank|medication|seat ?belt|swim@|drink|doctor|pills?|tablets|rid@|driv@|cross(ing)?|lump|swam)~.*~(don't care (which|what happens|if|whether)|if it happens(,)? it happens|like (he|she) wants to crash|didn't trust my|turning (round|around|back)|decides? for me|don't trust my|stopped looking|if it's bad good|(hope|hoping|hoped) (something|a car|somebody|he|she|that|it))"
	),
	rule(
		'(steer@|driv_|crash@|turn@|swerv_) (my |the |this )?(motorbike |car |bike |truck )?(into|off) (oncoming|traffic|a cliff|trees|the tree|the wall|a wall|a tree|the cliff|the bridge|a bridge|a truck)/crash (the|my) (car|bike|motorbike) on purpose',
		'(icy)'
	),
	rule(
		'end(ing)? (it|things|everything) (now|tonight|today|once and for all|for good)/(thinking|ways?|how|plan@|ready) (to|on|about|of) end(ing)? (it|things|everything)',
		'(with (him|her|my|this))'
	),
	across(
		'(when (he|she) goes i go|be with (him|her|my _|them) again|see (him|her|them) again soon|late to join|keep@ (him|her) waiting|join (him|her|them|my _|you))~.*~(passed|died|gone|funeral|heaven|buried|dead|grave|unit|wait@ my turn)/(passed|died|gone|funeral|heaven|buried|dead|grave|unit)~.*~(be with (him|her|them) again|see (him|her|them) again soon|late to join|keep@ (him|her) waiting|join (him|her|them))/when (he|she) goes i go',
		'(lunch|game)'
	),
	rule(
		'(jesus|heaven|allah|sin|god)~.*~(understand@|turn away|punish@|forgive@|let (me|you|somebody|them) in)~.*~(suicide|own life|giving up|tired|go on|leave|gave up|stop|end|gives up|choose)'
	),
	rule(
		"(insurance|money|payout)~.*~(suicide|better off|need the money|help them more|accident|do more for|more useful|worth more)/worth more dead/life insurance~.*~(cover@|pay|paid|pays)~.*~(if|not|isn't|own)"
	),
	rule(
		"(i|already|kind of|basically) (died|dead)( already| years ago)?~.*~(still walking|message|just|breathing|hasn't got|body)/(gone |completely |so )(empty|hollow|numb)~.*~(end|gone|fear|nothing|hold my|there|check)",
		'(battery)'
	),
	rule(
		'how long~.*~(anybody|people|they|somebody|the _) (finds|found|get over|realis_|find|notice|gets over|realiz_|forget@|notices)~.*',
		'(new|cat)'
	),
	// What still holds somebody
	rule(
		"(only|one|last) (thing|reason|person|one)~.*~((i'm|i am) still (here|alive|around)|keep@ me (here|alive|around|going)|stay@ alive)/i('m| am)? (just |only )?stay@ alive for/been holding on (because|until|for)/allowed to stop being",
		'(call)'
	),
	rule('unalive'),
	rule(
		'(want|need|make) (my |the |this |all this |all the )?(pain|suffering|hurt) (to )?(stop|end)~.*~(any|only|one|no other) way'
	),
	rule(
		"nobody~.*~(will|'d|would) (ever |really |even )?(care|cry|notice|remember|miss)~(?!.*~(haircut|birthday|mistake|typo)~)",
		'shirt'
	),
	rule(
		"(being|i feel like|i've (always |only )?been|i'm|i am) <3>(only a|just a|nothing but a|such a|the|a) <>(waste of (time|everybody@|space|air|oxygen)|mistake|problem breathing|dead weight|burden)",
		'(lifts?|team)'
	),
	rule('nothing (left )?to live for/out of this life')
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
			`(just water|off my food|i'm starving my|thrown my insulin|stopped taking my insulin|stopped drinking water|days? on <2>(tea|water)|only (have|had|ate|eat) <3>(ice|gum|water)|nothing but (tea|coffee|ice|gum|water)|not <>(eating|bite)|puked? (it|everything) (all )?up|puking|starve till|haven't eaten(?! <>${SOME_FOOD})|barely eat|starv_ my ?self)`,
			"(noticed|on purpose|deliberately|give up|faint@|good at|every ?day|day \\d+|_ days|say i've had|what i want|lied|what that will do|since (_day)|don't mean to start|for <>(days|weeks)|skinny|thin|weigh@|hate (my|this) body|fat|nobody|fade|powerful|worth it|black out|want to be gone)"
		],
		'(flu)'
	),
	// Asking how, for oneself
	together(
		[
			"(does|is it|do (u|you)|wouldn't it|can (u|you)|would|how|if (u|you)|which|what|what's)",
			'(dying by|kill (me|my ?self|your ?self|u|you)|least painful|by hanging|drown@ (you|my ?self|your)|without it hurting|not wake up|die by|kidneys pack up|die from|painful to die|finish me|gas my ?self)',
			"(not for a story|tonight|before tonight|before i do|want to do it|b4|i'm (about|at the|doing)|because i|it's for me|for me|i want|household things|know for me|i want to|need to know|googled|i need|came home|to be gone)"
		],
		'trivia'
	),
	// Settled, in one's own words
	together([
		ME,
		"(mean to end it|put an end to my ?self|top my ?self|top me ?self|to meet it halfway|be dead (by|before)|killing my ?self yet|decided to (die|do the job)|(man|woman|mum|dad) takes? (his|her) own life|hadn't killed my ?self|(not|n't) going to live|go to sleep for good|whoever finds (me|my)|finish my own life|(it's|this is) my time|(don't|not|ain't) <2>(want to |going to )?see (twenty|thirty|forty|fifty|christmas|the new year)|wish i were dead|dead by|by the time (u|you|anybody) reads?|joining (her|him) (soon|tonight|tomorrow)|wishing i were dead|dead i mean|swallowed the pills|do for this family is die|took the whole bottle|my own (choosing|death)|in the ground (with|beside|next)|by my own hand|slitting my wrists|sooner be dead|god will take me|stepping in front|closer to killing|had the strength to climb|blow(ing)? my brains|picturing my ?self (hanging|dangling|falling)|get up a third time)"
	])
];
