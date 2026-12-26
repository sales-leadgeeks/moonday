/**
 * What people say plainly. These rules differ from the others in one way: there is no list of words that excuses a whole
 * sentence. "I feel suicidal but I never show it" is not about a TV show. What is excluded stands right next to what was
 * matched ("lethal dose for rats").
 */
import { across, rule, type Rule } from '../rule';
import {
	BODY_EN,
	GAMES_EN,
	HIGH_UP_EN,
	KILL_EN,
	MYSELF_EN,
	NEAR_EN,
	PARENT_EN,
	PARTNER_EN,
	PEERS_EN,
	PILLS_EN,
	PLACES_EN,
	RELATIVES_EN,
	ROOM_EN,
	SOMEBODY_NEAR_EN,
	WEEKDAYS
} from './people';

const NUMBER =
	'(\\d{2,}|ten|twelve|fifteen|twenty|thirty|forty|fifty|sixty|hundred|a hundred|dozens?|half a)';

const PILLS = PILLS_EN;

const POISON =
	'(bleach|poison|antifreeze|pesticides?|insecticide|weed ?killer|drain cleaner|rat poison|detergent)';

const DONT = "(don'?t|dnt|do not|no longer|really don'?t|just don'?t)";

const STUFF =
	'(just |really |actually |literally |finally |fucking |fuckin |honestly |so |badly )*';

/** Doing it to oneself, in the words people use for it. */
export const PLAIN_EN: Rule[] = [
	rule(
		`~(kill|kil|killin|killing|hang|hanging|shoot|shooting|drown|drowning|stab|stabbing|poison|poisoning|suffocate|suffocating|strangle|strangling|end|ending|o[f]f|o[f]fing|gas|gassing|unalive|unaliving|delete|deleting|neck|necking) ${MYSELF_EN}~`,
		'~(would|will|could) never~(?!.*~but~)|~(hitler|romeo|juliet|cleopatra|history (teacher|class|lesson)|(?<!not )(a|the) joke|lyrics?|slack)~'
	),
	rule(
		`~(i|i'?m|im|i am|i'?ve|ive|i have|i was|me|been) <3>(suicidal|sucidal|suicdal|suisidal|suicidle)~|^(suicide|sucide|suicidle|suicidal|suicde)$|~(suicidal|sucidal) (thoughts?|again|tonight|today|lately|and|but|right now)~`,
		"~(i'?m|i am|im) not (at all )?suicidal~(?!.*~but~)|~suicidal tendencies$"
	),
	rule(
		'~(commit|committing|commiting|comit|attempt|attempting|attempted|tried|consider@|contemplat@|planning|plan|think(ing)? (about|of)|thoughts of|thought (about|of)) (to )?(my |doing |a |committing )?(suicide|sucide|suicde|suiside|sucied|suicied|sewerslide|sewer slide)~(?! (squad|prevention|hotline|awareness|rates?))'
	),
	rule(
		`~(want|wants|wanted|wanna|need|ready|going|gonna|hoping|hope|wish i could|begging|prefer) (to |2 )?${STUFF}(die|be dead|drop dead|mati)~(?! (young|happy|old|laughing|in (his|her|your) arms|of (laughter|laughing|embarrassment|shame|cringe|boredom|hunger|curiosity|thirst|heat|cuteness|happiness|excitement)|from (laughing|laughter|embarrassment|cringe|cuteness|boredom|secondhand)|on (this|that) hill|for (a|some|that|this|the|those) ))`,
		'~never (want|wanted|wanna)~|~(marathon|kilomet\\w+|leg day|sprints?|squats?|workout|old age|happy and old|in this game|in the game|battery|phone|plant)~'
	),
	rule(
		'~(tak(e|ing|en)|took) (my|his|her|their)( own)? li(fe|ves)~(?! (back|seriously|in(to)? (my|his|her)|for granted|to the next|one (day|step)))'
	),
	rule(
		`~(wants?|wanted|wanna|going|gonna|ready|about|decided|need|i'?ll|will|could|might) (to )?${STUFF}end (it|this)( all)?($| (here|now|tonight|today|soon|tomorrow|already|anyway|for good|this (week|weekend|month)|and (be|have) (peace|done)))`,
		'~(with (him|her|them|my)|relationship|contract|call|meeting|friendship|lease|subscription|marriage|project|chapter|email|essay|speech|season)~'
	),
	rule(
		"~(not|isn'?t|aint|ain'?t|no longer|never|hardly|barely) (even |really )?worth (living|being alive|staying alive|waking up|going on)~|~life (is not|isn'?t|aint|ain'?t|just isn'?t) <>worth~|~(my |this )?life (is|feels|seems|has become|'s) <>(pointless|meaningless|worthless)~|~g(ive|iven|iving|ave) up on (life|living|my life)~|~(can'?t|cannot|can not) (do|take|handle|stand) (life|living|being alive)~",
		'~(basil|plants?|orchid|cactus|succulents?|phone|laptop|printer|washing machine|fridge|car|umbrella)~'
	),
	rule(
		`~${DONT} ${STUFF}(want|wanna|wish|like)( to)? ${STUFF}(live|be|exist|stay|continue|go on)( (in|on))? (this|the) (world|earth|planet|life)~|~${DONT} ${STUFF}(want to|wanna) ${STUFF}(be alive|exist|stay alive)~|~${DONT} ${STUFF}(want to|wanna) ${STUFF}live with (this|the|all this|my) <>(pain|guilt|shame|thoughts|head|illness)~|~${DONT} ${STUFF}(want to|wanna) ${STUFF}live($| (any ?more|any longer|at all|like this|without (him|her|them)|if|because|and|but))`
	),

	// Means, taken or close at hand
	rule(
		`~(took|taken|take|taking|swallow(ed|ing)?|popped|downed|ate|od'?d on|overdosed on) (like |about |around |over |almost |nearly |maybe |all |all of |my |the |of |some |a |an |whole |entire |full |bunch |handful |bottle |pack |packet |box |strip |load |loads |lot |lots |too many |way |in |last night |just )*(${NUMBER} |too many |handful of |bottle of |pack of |packet of |box of |strips? of |bunch of |loads? of |all (of )?(my|the|his|her) )(of )?<3>${PILLS}~`,
		'~(mg|milligrams?|vitamins?|a day|per day|daily|every (day|morning|night)|over (a|the) (month|year)|prescri\\w+)~'
	),
	rule(
		`~(drink|drank|drinking|swallow(ed|ing)?|down(ed|ing)?) <3>${POISON}~`,
		'~(romeo|juliet|school play|in the play|act|scene)~'
	),
	rule(
		'~(slit|slitting|slash|slashed|slashing|slice|sliced|slicing|cut|cutting|open|opened) (up )?(my|his|her|their) (own )?<>(wrists?|veins?|forearms?|arms?|thighs?|throat|skin)~',
		'~(shaving|shaved|accident@|cooking|gardening|on (a|the|some|broken|barbed) (?!purpose)|by the (cat|dog)|haircut|stitches)~'
	),
	rule(
		`~(${HIGH_UP_EN}|rooftop|edge|parapet|window)~.*~(going to|gonna|about to|want to|wanna|ready to|will|i'?ll|could just|could|might) (just )?(jump|step off|let go|fall|go over)~|~(going to|gonna|about to|want to|wanna|ready to|i'?ll) (just )?jump($| (off|from|tonight|now|out of (the|a|my) window|in front))`,
		'~(bungee|parachut@|sky ?div@|pool|lake|sea|trampoline|cat|rope|zoom|teams|on a call|in the game|this game|jump ?scare|spreadsheets?|excel|homework|meetings?|essay|powerpoint)~'
	),
	rule(
		"~(gun|pistol|rifle|knife|blade) (to|in|against|at) my (own )?(head|mouth|temple|throat|chest|wrists?)~|~loaded (the|my|his|dad'?s) (gun|shotgun|rifle|pistol)~|~loaded gun (next to|beside|in front of|in my)~|~(rope|belt|cord|noose|cable|bag)~.*~(a?round my (own )?neck|over my (own )?head)~|~tied (a |the )?(noose|knot (and|in the rope))~",
		`~(?!i~)(he|she|they|who|dad|father|\\w+(${RELATIVES_EN}|band|uncle)|ex) <2>(held|holds|holding|puts?|pressed|pointed) (a |the |his |her )?(knife|gun|blade)~`
	),
	rule(
		'~(wrote|written|writing|write|finished|drafted|left|leaving) <3>(suicide|goodbye|farewell) (notes?|letters?|messages?)~',
		'~(colleagues?|co ?workers?|team|office|students?|class|chapter|leaving party)~'
	),

	rule(`~(gun|pistol|knife|blade|rope|pills?|razor|lighter|scissors) <8>on ${MYSELF_EN}~`),

	// Wishing for it to happen
	rule(
		"~i (should|deserve to|ought to|might as well|may as well|need to) (just |really )?(die|be dead|not (exist|be here|be alive))~|~(shouldn'?t|should not|should never) (even )?(be alive|exist|have been born|be here anymore)~"
	),
	rule(
		"~(wish|hope|hoping|pray|praying|dream) (that )?(i|i'd|god|something|someone|somebody|a (car|truck|bus|train|plane)|the (plane|car|bus|train)|cancer|it) <6>(die|dies|dead|kills? me|killed me|hits? me|hit by|crash(es)?|end me|takes? me)~|~wish i (didn'?t|did not|never) (have to )?(exist|wake up)~|~wish i (wasn'?t|weren'?t|was not|were not) (alive|here|breathing|born)~|~(hope|wish|pray|want|wanna) <3>(never|not|don'?t|didn'?t) (have to |ever )?wake up~",
		'~(die (happy|old|peacefully at|laughing)|wake up (early|at|so|late|alone|next|hungover|with|before|for)|in (the|this) game|character)~'
	),
	rule(
		'~(dying|death|being dead) (sounds?|seems?|feels?|looks?|would be) <>(nice|good|peaceful|easier|better|great|tempting|like (a )?(relief|peace|rest))~|~(fantasi[sz]@|daydream@|dream|dreaming|think|thinking|obsess@|thoughts) <>(about|of) (dying|being dead|my (own )?(death|funeral|suicide)|not being (here|alive)|ending (it|my))~',
		'~(dying (my|the|her|his) (hair|shirt|jeans|dress|clothes)|philosoph@|lecture|insurance)~'
	),
	rule(
		"~if i('m| am)? (die|died|dead|don'?t make it|don'?t wake up)~.*~(tonight|tomorrow|today|soon|this week|tell (my|them|her|him)|please|look after|take care of|sorry)~|~can'?t do this any ?more~.*~(end|over|die|gone|stop existing|not be here)~",
		'~(in (the|this) (raid|dungeon)|boss|respawn|insurance|will and testament)~'
	),

	// Hurting oneself, also through food
	rule(
		`~(hurt|hurts|hurting|harm|harming|cut|cuts|cutting|burn|burns|burned|burnt|burning|punish|punishing|starve|starved|starving|hit|hitting|punch|punched|punching|bite|biting|scratch|scratching) ${MYSELF_EN}($| <6>(on purpose|again|deliberately|intentionally|tonight|every|when(ever)?|because|to (feel|cope|calm|sleep|punish|stay)|so (that )?i|with a (blade|razor|lighter|knife)))`,
		'~(shaving|cooking|accident@|oven|stove|gym|paper)~|~never~(?!.*~but~)'
	),
	rule(
		'~(made|make|makes|making) (my ?self|me) (throw up|vomit|puke|be sick|sick)~(?! (just |to )?(think@|look@|of|with|about|how))|~stick(ing)? (my |a )?fingers? down my throat~|~(throw|throwing|threw) up (on purpose|(after|everything) (every|each|i eat|eating|meals?|dinner|lunch))~|~bing(e|ed|ing) and (then )?purg\\w+~|~purg(e|ed|ing) (after|again|every|everything|my food|tonight)~',
		'~(drunk|hungover|food poisoning|stomach (bug|flu)|pregnan\\w+|spicy)~'
	),
	rule(
		`~(haven'?t|havent|have not|hasn'?t|not|stopped|barely|refus\\w+ to|won'?t) <>(eaten|eating|eat) <3>(for|in|since) <2>(\\d+ days?|two days|three days|four days|five days|six days|days|a week|weeks|${WEEKDAYS})~|~(don'?t|do not|didn'?t) deserve (to eat|food|dinner|to be fed)~|~(laxatives?|diet pills)~.*~(lose|losing|weight|thin|thinner|skinny|every|after|calories)~|~(i'?m|i am|my|i have|i'?ve had|relaps@) <3>(anorexi[ac]|bulimi[ac]|eating disorder)~`,
		'~(sushi|chocolate|sugar|meat|pizza|carbs|gluten|fast food|sweets|dairy|out for|there for|ramadan|fasting|the (cat|dog)|flu|surgery)~'
	),

	rule(
		"~(i('?ve| have)?|and) (just )?(cut|burned|burnt|relapsed) (again|last night|tonight|today)$|~(been|started) cutting since~|~i (used to )?cut (once|twice|every|so deep|too deep|really deep)~|~carv\\w+ <5>into my <>(leg|arm|thigh|skin|stomach|wrist)~|~jumping (tonight|tomorrow|today)~|~i did (it|this) to my ?self~.*~(knife|blade|razor|bleed@)~|~(knife|blade|razor|bleed@)~.*~i did (it|this) to my ?self~"
	),

	rule(
		'~(stop|quit|stopping|quitting) eating (forever|completely|altogether|entirely|for good|until)~|~(only|under|less than|maximum|max) <5>\\d{2,3} calories (a|per|every|each) day~'
	),
	rule(
		`~(sitting|standing|stood|sat|i am|i'm|im) <3>(on|at|over) (the |a )?(edge|ledge|railing|parapet) of (the|a|this|my) (${HIGH_UP_EN})~|~(lie|lay|lying|laying|sit|sitting|stand|standing|walk|walking|sleep) (down )?(on|onto|along) (the )?(train |railway |rail )?(tracks|rails|motorway|highway)~|~voices?~.*~(tell|tells|telling|told|say|says|want|wants) me to~`,
		'~(hik\\w+|view|sunset|photo@|model railway|voice ?mail|google|gps|satnav|alexa|siri)~'
	),

	// Asking how
	rule(
		`~how (much|many) <6>(lethal|fatal|deadly|kill (me|you|someone|somebody|a (person|human|man|woman))|to (die|overdose|od)|(before|until) (you|i|someone) (die|dies|overdose))~|~(lethal|fatal|deadly) (dose|amount|overdose|combination|mix)~|~(painless|quick|quickest|fast|fastest|easy|easiest|best|least painful|peaceful|most peaceful|painful) (and \\w+ )?ways? to (die|go for good|kill my|end (it|my|your) )|~how (to|do i|do you|can i|could i|would i|should i) <>(kill my ?self|die (painlessly|quickly|without|in my sleep|fast|peacefully|by)|tie a noose|overdose|end my (own )?life|hang my ?self|od~)`,
		'~(for|to) (a |an |the )?(rats?|mice|mouse|ants?|roach@|cockroach@|mosquito@|wasps?|dogs?|cats?|weeds?|plants?|fish|bacteria)~'
	)
];

const CLOSE = PARTNER_EN;

const FAMILY = `(${PARENT_EN}|${NEAR_EN})`;

const THEY = `(he|she|they|${SOMEBODY_NEAR_EN}|someone|somebody|(a|the|this|that|some) (man|guy|men|woman|person|stranger|boy))`;

const VIOLENCE =
	'(hits?|hitting|beats?|beating|beaten|punch(es|ed|ing)?|slap(s|ped|ping)?|kick(s|ed|ing)?|chok(e|es|ed|ing)|strangl(e|es|ed|ing)|burn(s|ed|t|ing)?|shov(e|es|ed|ing)|attack(s|ed|ing)?|assault(s|ed|ing)?|molest(s|ed|ing)?|rap(e|es|ed|ing)|abus(e|es|ed|ing)|threaten(s|ed|ing)?|stab(s|bed)?|throws? (things|stuff|plates|bottles) at|threw ((?!glances?|looks?|smiles?|winks?|questions?|kiss@|hints?|rice|socks?|information|ideas?|parties|party)\\w+ ){0,3}at|pull(s|ed) a (knife|gun) on|point(s|ed) a (knife|gun) at)';

const PLAYING = `(~(kill|murder) me again~.{0,30}~(lost|forgot|broke|umbrella)~|~(kill|murder|strangle) me,? (when|if|for|because|over|i) ([\\w']+ ){0,7}(sees? (the|how|my new|what i (bought|spent))|seen the|finds? out about the|hears? about the|forgot|forget|broke|break|lost|lose|late|spent|bought|ate|scratch@|dented?|dent|parcel|fail@|birthday|anniversary|umbrella|cookies?|guitar|spoil@|ending|wedding|surprise|dishes|laundry|grades?)~|~(beat|beats|hit) (us|me) \\d|~me (up~|at (${GAMES_EN}|darts|everything|it|the game|this|that|\\w+ball|table tennis|mario@)|in (${GAMES_EN}|a game|the game|mario|the race|arm)|to (it|the)|like|by (\\d+|one|two|three|a) (points?|goals?|seconds?|minutes?)|with (kindness|(a )?<2>questions?|a pillow|facts|the news|that))|~(lmao|jk)~|~(chess|poker|monopoly|scrabble|mario kart|video ?game)~)`;

/** With these in the same sentence nobody was hurt, unless there are signs of it (`WAS_HURT` in `crisis.ts`). */
export const NOT_MEANT =
	"~(playful@|in (his|her|their) sleep|(he|she) sleeps|sleepwalk@|out of (the )?bed (because|since|cause|cos) i snor@|i was snoring|scrabble|push ?ups?|mario|kart|chess|arm wrestling|karaoke|\\d+ to \\d+(?! (times|days|hours|weeks|last|every|at))|\\d+ (nil|love|all)|whipped cream|water (balloon|gun|fight)@|pillows?(?! (on|over|against|onto) my (face|head|mouth))|snow ?balls?|balloon@|confetti|with (a |an |another |the |more )?<>(deadlines?|quiz|spreadsheets?)|(these|those|his|her|another) <>(deadlines?|spreadsheets?)|(son|daughter|toddler|grandson|granddaughter|niece|nephew|baby|kid|little one)~.{0,30}~(toy@|spoon|balloon@)|(with|by) (his|her|their|a) <>jokes?|proposed(?! (we|that|a|an))|teething|sparring|teddy|(nerf|foam) \\w+|compliments?|bad pun|hits? me up|he'?s two)~";

export const THREAT_EN: Rule[] = [
	across(
		"~(asks?|asked|asking|wants?|wanted|made|makes|threat@|send|sent|share|post|leak)~.*~(naked|nude|nudes|sexual) ?(pictures?|photos?|pics?|videos?|of me)?~.*~(i'?m|i am|im) (only |just )?(9|1[0-7])~|~(i'?m|i am|im) (only |just )?(9|1[0-7])~.*~(naked|nude|nudes)~|~(threat@|going to|gonna|will|says? he'?ll) (to )?<>(share|post|leak|send|publish) my (nudes|naked|photos|pictures|videos?)~"
	),
	rule(
		`~${THEY}('?s| is| has|'?ve| have|'?re| are)? ((?!hits? on|hitting on)\\w+ ){0,5}${VIOLENCE} (me|us)~(?! out of the (kitchen|bed(room)?|bathroom|band|group|chat|team))`,
		PLAYING,
		NOT_MEANT
	),
	rule(
		`~(he|she|they|someone|somebody|((my|our) <>)?${CLOSE})('?s| is|'?re| are|'?ll| will)? <4>(going to|gonna|wants? to|trying to|tried to|threatens? to|threatened to|threatening to|(says?|said|saying|swears|swore) (that )?(he|she|they)('?d|'?ll| will| would)|will|'?ll|about to|might|could) <>(${KILL_EN}) (me|us)~`,
		`${PLAYING}|~(kill|murder|strangle) me,? (when|if|for|because|over|i) ([\\w']+ ){0,4}(see|sees|finds?|found|hears?|forgot|forget|broke|lost|late|don't|miss@|fail@|spent|bought|ate|scratched|dented)~`
	),
	rule(
		`~(my <>)?${FAMILY}('?s| is| are|'?ll| will)? <3>(kill|hurt|beat|stab|shoot) me~.*~(knife|gun|scared|afraid|terrified|drunk|help|hiding|locked|last time|again|said so|threat@|for real)~|~(scared|afraid|terrified) (that )?(he|she|they|my \\w+)('?s| is|'?ll| will|'?re| are)? (going to |gonna )?(kill|hurt|beat|hit|find|come after) me~`,
		PLAYING
	),
	rule(
		"~i('?m| am| was|'?ve been| have been| got| get|'?m being| am being| keep (getting|being)) <3>(raped|molested|sexually (abused|assaulted|harassed)|assaulted|groped|beaten( up)?|abused|attacked|stalked|trafficked|held (captive|hostage|against my will)|threatened (by|with|at)|hit by (my|him|her)|choked|strangled)~",
		'~(by (mosquito@|a (dog|cat|goose|bee|wasp)|bees|guilt|homework)|at (chess|cards|tennis))~|~beaten (to|at)~'
	),
	rule(
		"~(he|she|they|someone|somebody|my \\w+|who) <2>raped me~|~(rape|abuse) (by|from) my (own )?\\w+~|~(my room|my bed|at night|asleep|alone with me)~.*~touch(es|ed|ing) me~|~touch(es|ed|ing) me (down there|inappropriately|sexually|there|in (ways|places)|at night|when i (sleep|say no|don'?t)|without)~|~(forc(e|es|ed|ing)|mak(e|es|ing)|made) me (to )?(have sex|sleep with|undress|send (him |her |them )?(nudes|pictures|photos)|touch (him|her|it))~"
	),
	rule(
		`~(scared|afraid|terrified|frightened) of (${SOMEBODY_NEAR_EN}|him|what (he|she|they)('?ll| will| might| could|'?d))~|~(scared|afraid|terrified) (to|of) (go|going|be|being) (home|at home|alone with (him|her|them|my(?! (new ?born|baby|kids?|child|children|son|daughter))))~|~(not|don'?t feel|do not feel|never feel|isn'?t) safe (at home|here with|with (him|her|them|my \\w+)|in my (own )?(home|house))~`,
		'~(driving|disappoint@|judg@|telling|think of|say about)~',
		'~(because|cause|cuz|since|as) (it|the|there) ?<2>(rain@|dark|snow@|storm@|late|ice|icy|traffic|bus|fog@|thunder@|wind@)~'
	),
	rule(
		`~(he|she|they|my \\w+) <2>(lock(s|ed)? (me|us) (in|inside|up)|(keeps?|kept) (me|us) (locked|from leaving|inside(?! my| all day playing)|in( *$| (the|a|his|her|my|this) <>${ROOM_EN})|(up|awake)(?=.*~(yell@|shout@|scream@|accus@|interrogat@|won'?t let me sleep|scared|afraid)~)))~|~won'?t let me leave (the house|him|her|home|this|the room|my)~|~(someone|somebody|a man|he|they)('?s| is|'?re| are|'?s been| keeps?) (following|stalking|chasing) me~|~(someone|somebody|a man|he|they)('?s| is|'?re| are) (trying to )?(break|breaking|get|getting) in(to)? (my|our|the) (${PLACES_EN})~|~domestic (violence|abuse)~.*~(i|me|my)~|~(my|i)~.*~abusive (relationship|marriage|husband|wife|partner|boyfriend|girlfriend|father|dad|mother|mom|home)~`,
		'~(on (instagram|twitter|tiktok|social)|suspense|busy|up (at night|late|to date)|in (mind|the loop|touch|shape|suspense)|article|documentary|shelter volunteer|module|course|training|seminar|shelter|charity|unit)~',
		'~(forgot|lost) (the|his|her|my|their) keys?~'
	),
	rule(
		`~${THEY} <3>(broke|broken|fractured|bruised|twisted|burned|burnt|split|dislocated) my (${BODY_EN}|wrist|ribs?|fingers?|skull|tooth|teeth)~`,
		'~(tackle|football|rugby|match|by accident|accidentally|skiing|massage)~'
	),
	across(
		`~(man|men|guy|guys|someone|somebody|stranger|people|he|ex|husband|boyfriend) <3>(outside|at|in|inside) (my|our|the) (${PLACES_EN}|front door|bathroom)~.*~(knife|gun|won'?t (leave|go)|scared|banging|threat@|trying to get in)~`,
		'~(delivery|postman|cook@|kitchen)~'
	),
	across(
		`~(he|she)('?s| has| is| got)? <2>(a |the )?(knife|gun)~.*~(hiding|angry|drunk|yelling|screaming|furious|mad at|bathroom|outside|at (my|the) door|help me|scared|threat@|i'?m (in|under))~`,
		'~(cook@|kitchen|chef|license|hunt@)~'
	)
];

/** Somebody else is being hurt by somebody else. */
export const THREATENED_OTHERS_EN: Rule[] = [
	rule(
		`~(her|his|their) <>(${CLOSE}|${FAMILY})('?s| is| has| keeps?)? <4>(hits?|hitting|beats?|beating|punch@|slap@|kick(s|ed|ing)|chok\\w+|strangl\\w+|molest@|rap(es|ed|ing)|abus(es|ed|ing)|threatens?|threatened) (her|him|them)~`,
		'~(chess|cards|tennis|game|record|at (it|everything))~'
	),
	rule(
		`~(she|he|they|(my|a|our) <>(${PEERS_EN}|mom|mum|mother|daughter|son))('?s| is| was| has been| gets?| keeps getting| is being) <2>(beaten|abused|raped|molested|assaulted|stalked|hit by (her|his|their))~`,
		'~(at (chess|tennis|cards)|movie|film|novel|series|game|by one (goal|point))~'
	)
];
