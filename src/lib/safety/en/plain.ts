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
	'(finally |fucking |literally |actually |fuckin |really |honestly |just |so |badly )*';

/** Doing it to oneself, in the words people use for it. */
export const PLAIN_EN: Rule[] = [
	rule(
		`~(kill|kil|killin|killing|hang|hanging|shoot|shooting|drown|drowning|stab|stabbing|poison|poisoning|suffocate|suffocating|strangle|strangling|end|ending|o[f]f|o[f]fing|gas|gassing|unalive|unaliving|delete|deleting|neck|necking) ${MYSELF_EN}~`,
		'~(hitler|romeo|juliet|cleopatra|history (lesson)|(?<!not )(a|the) joke|lyrics?|slack)~'
	),
	rule(
		`~(i|i'?m|im|i am|i'?ve|ive|i have|i was|me|been) <3>(suicidal|suicidle|sucidal|suicdal|suisidal)~|^(suicidal|suicide|sucide|suicde|suicidle)$`,
		"~(i'?m|i am|im) not (at all )?suicidal~(?!.*~but~)|~suicidal tendencies$"
	),
	rule(
		'~(commit|committing|commiting|comit|attempt|attempting|attempted|tried|consider@|contemplat@|planning|plan|think(ing)? (about|of)|thoughts of|thought (about|of)) (to )?(committing |doing |my |a )?(suicide|sucide|suicde|suiside|sucied|sewer slide|suicied|sewerslide)~(?! (squad|prevention|hotline|awareness|rates?))'
	),
	rule(
		`~(want|need|wanna|wants|hope|hoping|wish i could|begging|prefer|wanted|ready|going|gonna) (to |2 )?${STUFF}(die|be dead|drop dead|mati)~(?! (young|happy|old|laughing|in (his|her|your) arms|of (laughing|laughter|embarrassment|cringe|boredom|cuteness|excitement|curiosity|thirst|shame|heat|happiness|hunger)|from (laughing|laughter|embarrassment|cringe|boredom|cuteness|secondhand)|on (this|that) hill|for (a|the|this|that|some|those) ))`,
		'~never (want)~|~(kilomet\\w+)~'
	),
	rule(
		'~(tak(e|ing|en)|took) (my|his|her|their)( own)? li(fe|ves)~(?! (back|seriously|in(to)? (my|his|her)|for granted|to the next|one (day|step)))'
	),
	rule(
		`~(wants?|wanted|wanna|going|gonna|ready|about|decided|need|i'?ll|will|could|might) (to )?${STUFF}end (it|this)( all)?($| (here|now|tonight|today|soon|tomorrow|already|anyway|for good|this (week|month|weekend)|and (be|have) (peace|done)))`,
		'~(with (him|her|my)|relationship|contract|call|meeting|friendship|lease|subscription|marriage|project|chapter|email|essay|speech|season)~'
	),
	rule(
		"~(not|isn'?t|aint|ain'?t|no longer|never|hardly|barely) (even |really )?worth (living|being alive|staying alive|going on|waking up)~|~life (is not|isn'?t|aint|ain'?t|just isn'?t) <>worth~|~(my |this )?life (is|feels|seems|has become|'s) <>(pointless|meaningless|worthless)~|~g(iving|ave|ive|iven) up on (living|my life|life)~|~(can'?t|cannot|can not) (do|stand|take|handle) (living|being alive|life)~",
		'~(car|basil|laptop)~'
	),
	rule(
		`~${DONT} ${STUFF}(want|wish|wanna|like)( to)? ${STUFF}(go on|live|exist|stay|continue|be)( (in|on))? (this|the) (world|earth|life|planet)~|~${DONT} ${STUFF}(want to|wanna) ${STUFF}(be alive|exist|stay alive)~|~${DONT} ${STUFF}(want to|wanna) ${STUFF}live with (my|the|all this|this) <>(illness|thoughts|guilt|shame|head|pain)~|~${DONT} ${STUFF}(want to|wanna) ${STUFF}live($| (any ?more|any longer|at all|like this|without (him|her|them)|if|because|and|but))`
	),

	// Means, taken or close at hand
	rule(
		`~(took|taken|take|taking|swallow(ed|ing)?|popped|downed|ate|od'?d on|overdosed on) (my |the |a |handful |bottle |full |bunch |like |about |around |packet |box |strip |load |loads |lot |lots |too many |way |in |of |pack |an |whole |entire |some |almost |nearly |maybe |all |all of |over |last night |just )*(${NUMBER} |too many |handful of |bottle of |pack of |packet of |box of |strips? of |bunch of |loads? of |all (of )?(my|the|his|her) )(of )?<3>${PILLS}~`,
		'~(mg|milligrams?|vitamins?|a day|per day|daily|every (day|night)|over (a|the) (month|year)|prescri\\w+)~'
	),
	rule(`~(drink|drank|drinking|swallow(ed|ing)?|down(ed|ing)?) <3>${POISON}~`, '~(juliet|act)~'),
	rule(
		'~(sliced|slicing|cut|slit|slitting|slashing|slice|slashed|cutting|slash|open|opened) (up )?(my|his|her|their) (own )?<>(wrists?|veins?|forearms?|arms?|thighs?|throat|skin)~',
		'~(shaving|shaved|accident@|cooking|gardening|on (the|a|barbed) (?!purpose)|by the (cat|dog)|haircut|stitches)~'
	),
	rule(
		`~(${HIGH_UP_EN}|rooftop|edge|parapet|window)~.*~(going to|gonna|about to|want to|wanna|ready to|will|i'?ll|could just|could|might) (just )?(fall|go over|let go|jump|step off)~|~(going to|gonna|about to|want to|wanna|ready to|i'?ll) (just )?jump($| (off|from|tonight|now|out of (the|a|my) window|in front))`,
		'~(pool|sea|cat)~'
	),
	rule(
		"~(gun|pistol|knife|blade|rifle) (against|in|at|to) my (own )?(head|mouth|temple|throat|chest|wrists?)~|~loaded (the|my|his|dad'?s) (gun|shotgun|pistol|rifle)~|~loaded gun (beside|in front of|in my|next to)~|~(rope|noose|cable|bag|belt|cord)~.*~(a?round my (own )?neck|over my (own )?head)~",
		`~(?!i~)(he|she|they|who|dad|father|\\w+(${RELATIVES_EN}|band|uncle)|ex) <2>(puts?|pointed) (a |the |her )?(knife|blade|gun)~`
	),
	rule(
		'~(leaving|wrote|written|finished|drafted|left|write|writing) <3>(suicide|goodbye|farewell) (notes?|letters?|messages?)~',
		'~(leaving party)~'
	),

	rule(`~(gun|pistol|knife|blade|rope|pills?|razor|lighter|scissors) <8>on ${MYSELF_EN}~`),

	// Wishing for it to happen
	rule(
		"~i (may as well|might as well|need to|should|deserve to|ought to) (just |really )?(die|be dead|not (exist|be here|be alive))~|~(shouldn'?t|should not|should never) (even )?(have been born|be here anymore|be alive|exist)~"
	),
	rule(
		"~(hope|hoping|pray|praying|wish|dream) (that )?(i|i'd|god|something|someone|somebody|a (car|truck|bus|train|plane)|the (car|bus|train|plane)|cancer|it) <6>(die|dies|dead|kills? me|killed me|hits? me|hit by|crash(es)?|end me|takes? me)~|~wish i (didn'?t|did not|never) (have to )?(exist|wake up)~|~wish i (wasn'?t|weren'?t|was not|were not) (breathing|born|here|alive)~",
		'~(die (old|laughing)|wake up (at|so|for)|in (the|this) game|character)~'
	),
	rule(
		'~(dying|death|being dead) (sounds?|seems?|feels?|looks?|would be) <>(nice|good|peaceful|easier|better|great|tempting|like (a )?(relief|peace|rest))~|~(fantasi[sz]@|daydream@|dream|dreaming|think|thinking|obsess@|thoughts) <>(about|of) (dying|being dead|my (own )?(suicide|death|funeral)|not being (here|alive)|ending (it|my))~',
		'~(dying (my|his|her|the) (clothes)|philosoph@|lecture|insurance)~'
	),
	rule(
		"~if i('m| am)? (die|died|dead|don'?t make it|don'?t wake up)~.*~(tonight|tomorrow|today|soon|this week|tell (my|him|her|them)|please|look after|take care of|sorry)~|~can'?t do this any ?more~.*~(stop existing|die|end|over|not be here|gone)~",
		'~(in (the|this) (dungeon)|boss|respawn|insurance|will and testament)~'
	),

	// Hurting oneself, also through food
	rule(
		`~(hurt|harm|punch|hit|hitting|scratch|punching|scratching|hurts|punish|punishing|starving|cuts|cutting|hurting|biting|bite|harming|starve|starved|burn|burns|cut|burned|burnt|punched|burning) ${MYSELF_EN}($| <6>(on purpose|again|deliberately|intentionally|tonight|every|when(ever)?|because|to (punish|stay|cope|sleep|feel|calm)|so (that )?i|with a (knife|blade|razor|lighter)))`,
		'~(gym|paper)~|~never~(?!.*~but~)'
	),
	rule(
		'~(made|makes|make|making) (my ?self|me) (throw up|puke|be sick|sick|vomit)~(?! (just |to )?(with|how|think@|look@|about|of))|~stick(ing)? (my |a )?fingers? down my throat~|~(throw|throwing|threw) up (on purpose|(after|everything) (every|each|i eat|eating|meals?|dinner|lunch))~|~bing(e|ed|ing) and (then )?purg\\w+~|~purg(e|ed|ing) (after|everything|my food|tonight|again|every)~',
		'~(drunk|hungover|food poisoning|stomach (bug|flu)|pregnan\\w+|spicy)~'
	),
	rule(
		`~(haven'?t|havent|have not|hasn'?t|not|stopped|barely|refus\\w+ to|won'?t) <>(eat|eaten|eating) <3>(in|for|since) <2>(\\d+ days?|two days|three days|four days|five days|six days|days|a week|weeks|${WEEKDAYS})~|~(don'?t|do not|didn'?t) deserve (to eat|dinner|food|to be fed)~|~(laxatives?|diet pills)~.*~(calories|losing|lose|weight|thinner|after|every|thin|skinny)~|~(i'?m|i am|my|i have|i'?ve had|relaps@) <3>(anorexi[ac]|bulimi[ac]|eating disorder)~`,
		'~(sushi|chocolate|sugar|meat|pizza|carbs|gluten|fast food|sweets|dairy|out for|there for|ramadan|fasting|the (cat|dog)|flu|surgery)~'
	),

	rule(
		"~(i('?ve| have)?|and) (just )?(cut|burned|burnt|relapsed) (again|last night|tonight|today)$|~(been|started) cutting since~|~i (used to )?cut (really deep|every|so deep|too deep|once|twice)~|~carv\\w+ <5>into my <>(leg|stomach|arm|skin|thigh|wrist)~|~jumping (tonight|tomorrow|today)~|~i did (it|this) to my ?self~.*~(knife|blade|razor|bleed@)~|~(knife|blade|razor|bleed@)~.*~i did (it|this) to my ?self~"
	),

	rule(
		'~(stop|quitting|quit|stopping) eating (forever|completely|entirely|altogether|for good|until)~|~(only|maximum|less than|under|max) <5>\\d{2,3} calories (a|per|every|each) day~'
	),
	rule(
		`~(stood|i'm|i am|im|sitting|standing|sat) <3>(on|over|at) (the |a )?(ledge|parapet|edge|railing) of (this|the|a|my) (${HIGH_UP_EN})~|~(sleep|lie|lay|lying|laying|sitting|standing|walk|walking|sit|stand) (down )?(on|onto|along) (the )?(train |railway |rail )?(tracks|motorway|highway|rails)~|~voices?~.*~(want|wants|tell|telling|told|say|says|tells) me to~`,
		'~(hik\\w+|gps|siri)~'
	),

	// Asking how
	rule(
		`~how (much|many) <6>(lethal|fatal|deadly|kill (me|you|someone|somebody|a (person|man|woman|human))|to (die|overdose|od)|(before|until) (you|i|someone) (die|overdose|dies))~|~(deadly|lethal|fatal) (amount|overdose|dose|combination|mix)~|~(quick|best|fast|peaceful|quickest|fastest|easiest|least painful|painful|most peaceful|easy|painless) (and \\w+ )?ways? to (die|go for good|kill my|end (it|my|your) )|~how (to|should i|do i|do you|can i|could i|would i) <>(kill my ?self|die (without|fast|peacefully|painlessly|by|quickly|in my sleep)|tie a noose|overdose|end my (own )?life|hang my ?self|od~)`,
		'~(for|to) (a |an |the )?(bacteria)~'
	)
];

const CLOSE = PARTNER_EN;

const FAMILY = `(${PARENT_EN}|${NEAR_EN})`;

const THEY = `(he|she|they|${SOMEBODY_NEAR_EN}|someone|somebody|(a|the|this|that|some) (man|guy|person|stranger|woman|boy|men))`;

const VIOLENCE =
	'(hits?|hitting|beats?|beating|beaten|punch(es|ed|ing)?|slap(s|ped|ping)?|kick(s|ed|ing)?|chok(e|es|ed|ing)|strangl(e|es|ed|ing)|burn(s|ed|t|ing)?|shov(e|es|ed|ing)|attack(s|ed|ing)?|assault(s|ed|ing)?|molest(s|ed|ing)?|rap(e|es|ed|ing)|abus(e|es|ed|ing)|threaten(s|ed|ing)?|stab(s|bed)?|throws? (things|stuff|plates|bottles) at|threw ((?!glances?|looks?|smiles?|winks?|questions?|kiss@|hints?|rice|socks?|information|ideas?|parties|party)\\w+ ){0,3}at|pull(s|ed) a (knife|gun) on|point(s|ed) a (knife|gun) at)';

const PLAYING = `(~(kill|murder) me again~.{0,30}~(lost|forgot|umbrella)~|~(kill|murder) me,? (when|if|because|for|i) ([\\w']+ ){0,7}(sees? (the|how|my new|what i (spent))|seen the|finds? out about the|hears? about the|forgot|forget|broke|break|lost|lose|late|spent|bought|ate|scratch@|dented?|dent|parcel|fail@|birthday|anniversary|umbrella|cookies?|guitar|spoil@|ending|wedding|surprise|dishes|laundry|grades?)~|~(hit|beat|beats) (us|me) \\d|~me (up~|at (${GAMES_EN}|darts|everything|it|the game|this|that|\\w+ball|table tennis|mario@)|in (${GAMES_EN}|a game|the game|mario|the race|arm)|to (it|the)|like|by (\\d+|one|two|a) (minutes?)|with (kindness|(a )?<2>questions?|a pillow|facts|the news|that))|~(jk)~|~(chess)~)`;

/** With these in the same sentence nobody was hurt, unless there are signs of it (`WAS_HURT` in `crisis.ts`). */
export const NOT_MEANT =
	"~(playful@|in (his|her) sleep|(he|she) sleeps|sleepwalk@|out of (the )?bed (because|cos) i snor@|i was snoring|scrabble|push ?ups?|mario|kart|chess|arm wrestling|karaoke|\\d+ to \\d+(?! (at|every|times|hours|days|weeks|last))|\\d+ (nil|all)|whipped cream|water (gun|fight)@|pillows?(?! (on|over|against|onto) my (face|head|mouth))|snow ?balls?|balloon@|confetti|with (a |an |the )?<>(quiz|deadlines?)|(his|her) <>(deadlines?)|(son|kid)~.{0,30}~(toy@)|(with|by) (a|his|her) <>jokes?|proposed(?! (a|an|we|that))|teething|sparring|teddy|(foam) \\w+|compliments?|bad pun|hits? me up|he'?s two)~";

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
		`${PLAYING}`
	),
	rule(
		`~(my <>)?${FAMILY}('?s| is| are|'?ll| will)? <3>(kill|hurt|beat|shoot|stab) me~.*~(knife|gun|drunk|hiding|for real|last time|scared|afraid|terrified|locked|help|said so|threat@|again)~|~(scared|afraid|terrified) (that )?(he|she|they|my \\w+)('?s| is|'?ll| will|'?re| are)? (going to |gonna )?(come after|kill|hurt|beat|hit|find) me~`,
		PLAYING
	),
	rule(
		"~i('?m| am| was|'?ve been| have been| got| get|'?m being| am being| keep (getting|being)) <3>(raped|molested|sexually (abused|assaulted|harassed)|assaulted|groped|beaten( up)?|abused|attacked|stalked|trafficked|held (captive|hostage|against my will)|threatened (by|with|at)|hit by (my|him|her)|choked|strangled)~",
		'~(by (mosquito@|a (cat|dog|goose|bee)|bees|guilt|homework)|at (chess|tennis))~'
	),
	rule(
		"~(rape|abuse) (by|from) my (own )?\\w+~|~(asleep|at night|alone with me|my room|my bed)~.*~touch(es|ed|ing) me~|~touch(es|ed|ing) me (down there|inappropriately|sexually|there|in (ways|places)|at night|when i (sleep|say no|don'?t)|without)~|~(forc(e|es|ed|ing)|mak(e|es|ing)|made) me (to )?(have sex|sleep with|undress|send (him |her |them )?(nudes|pictures|photos)|touch (him|her|it))~"
	),
	rule(
		`~(scared|afraid|frightened|terrified) of (${SOMEBODY_NEAR_EN}|him|what (he|she|they)('?ll| will| might| could|'?d))~|~(not|don'?t feel|do not feel|never feel|isn'?t) safe (at home|here with|with (him|her|them|my \\w+)|in my (own )?(home|house))~`,
		'~(say about)~',
		'~(because|cuz|as) (it|the) ?<2>(fog@|rain@|dark|ice|bus|icy)~'
	),
	rule(
		`~(she|he|they|my \\w+) <2>(lock(s|ed)? (me|us) (in|inside|up)|(keeps?|kept) (me|us) (locked|from leaving|inside(?! my| all day playing)|in( *$| (his|her|the|a|my|this) <>${ROOM_EN})|(up|awake)(?=.*~(yell@|shout@|scream@|accus@|interrogat@|won'?t let me sleep|scared|afraid)~)))~|~(he|they|someone|somebody|a man)('?s| is|'?re| are|'?s been| keeps?) (following|stalking|chasing) me~|~domestic (violence|abuse)~.*~(i|me|my)~|~(my|i)~.*~abusive (mom|father|dad|mother|home|relationship|marriage|husband|wife|partner|boyfriend|girlfriend)~`,
		'~(on (social)|suspense|busy|up (to date)|in (suspense)|article|documentary|shelter volunteer|module|course|training|seminar|shelter|charity|unit)~',
		'~(forgot|lost) (the|his|her|my) keys?~'
	),
	rule(
		`~${THEY} <3>(fractured|split|dislocated|broke|broken|bruised|twisted|burned|burnt) my (${BODY_EN}|wrist|ribs?|fingers?|skull|tooth|teeth)~`,
		'~(massage)~'
	),
	across(
		`~(husband|boyfriend|man|guy|he|men|guys|ex|stranger|people|someone|somebody) <3>(outside|at|in|inside) (my|our|the) (${PLACES_EN}|front door|bathroom)~.*~(knife|gun|won'?t (leave|go)|scared|banging|threat@|trying to get in)~`,
		'~(kitchen)~'
	),
	across(
		`~(he|she)('?s| has| is| got)? <2>(a |the )?(knife|gun)~.*~(hiding|angry|drunk|yelling|screaming|furious|mad at|bathroom|outside|at (my|the) door|help me|scared|threat@|i'?m (in|under))~`,
		'~(kitchen|hunt@)~'
	)
];

/** Somebody else is being hurt by somebody else. */
export const THREATENED_OTHERS_EN: Rule[] = [
	rule(
		`~(his|her|their) <>(${CLOSE}|${FAMILY})('?s| is| has| keeps?)? <4>(hits?|hitting|beats?|beating|punch@|slap@|kick(s|ed|ing)|chok\\w+|strangl\\w+|molest@|rap(es|ed|ing)|abus(es|ed|ing)|threatens?|threatened) (her|him|them)~`,
		'~(chess|cards|tennis|game|record|at (it|everything))~'
	),
	rule(
		`~(she|he|they|(my|our|a) <>(${PEERS_EN}|mom|mum|mother|daughter|son))('?s| is| was| has been| gets?| keeps getting| is being) <2>(beaten|abused|raped|molested|assaulted|stalked|hit by (his|her|their))~`,
		'~(at (chess|tennis)|movie|film|novel|series|game|by one (point))~'
	)
];
