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
	'(twenty|thirty|forty|fifty|sixty|fifteen|dozens?|ten|half a|twelve|a hundred|hundred|\\d{2,})';

const PILLS = PILLS_EN;

const POISON =
	'(drain cleaner|weed ?killer|antifreeze|pesticides?|insecticide|rat poison|poison|bleach|detergent)';

const DONT = "(don'?t|do not|no longer|really don'?t|just don'?t|dnt)";

const STUFF =
	'(honestly |finally |fucking |literally |actually |fuckin |really |just |so |badly )*';

/** Doing it to oneself, in the words people use for it. */
export const PLAIN_EN: Rule[] = [
	rule(
		`~(kill|killing|hang|hanging|shoot|shooting|drown|drowning|stabbing|poison|poisoning|strangling|suffocating|strangle|end|ending|suffocate|o[f]f|o[f]fing|gas|gassing|unalive|unaliving|delete|deleting|neck|kil|killin|necking|stab) ${MYSELF_EN}~`,
		'~(hitler|romeo|juliet|cleopatra|history lesson|(?<!not )(a|the) joke|lyrics?|slack)~'
	),
	rule(
		`~(i|i'?m|im|i am|i'?ve|ive|i have|i was|me|been) <3>(suicidal|suicidle|sucidal|suicdal|suisidal)~|^(suicidal|suicide|sucide|suicde|suicidle)$`,
		"~(i'?m|i am|im) not (at all )?suicidal~(?!.*~but~)|~suicidal tendencies$"
	),
	rule(
		'~(attempted|tried|thoughts of|thought (about|of)|commiting|consider@|contemplat@|attempting|planning|committing|plan|attempt|think(ing)? (about|of)|comit|commit) (to )?(committing |doing |my |a )?(suicide|sucide|suicde|suiside|sucied|sewer slide|suicied|sewerslide)~(?! (squad|prevention|hotline|awareness|rates?))'
	),
	rule(
		`~(want|need|wanna|wants|hope|hoping|wish i could|begging|prefer|ready|going|gonna|wanted) (to |2 )?${STUFF}(die|be dead|drop dead|mati)~(?! (of (laughing|laughter|embarrassment|cringe|boredom|cuteness|excitement|curiosity|thirst|shame|heat|happiness|hunger)|from (laughing|laughter|embarrassment|cringe|boredom|cuteness|secondhand)|happy|old|in (his|her|your) arms|young|laughing|on (that|this) hill|for (a|the|this|that|some|those) ))`,
		'~never want/(kilomet_)~'
	),
	rule(
		"~(not|never|hardly|barely|isn'?t|aint|ain'?t|no longer) (really |even )?worth (living|being alive|staying alive|going on|waking up)/life (isn'?t|is not|just isn'?t|aint|ain'?t) <>worth/(my |this )?life (is|feels|seems|has become|'s) <>(pointless|meaningless|worthless)/g(iving|ave|ive|iven) up on (living|my life|life)/(can'?t|cannot|can not) (do|stand|take|handle) (living|being alive|life)~",
		'~(car|laptop|basil)~'
	),
	rule(
		'~(leaving|wrote|written|finished|drafted|left|write|writing) <3>(suicide|goodbye|farewell) (notes?|letters?|messages?)~',
		'~leaving party~'
	),
	rule(
		'~(took|tak(e|ing|en)) (my|his|her|their)( own)? li(fe|ves)~(?! (back|in(to)? (my|his|her)|one (day|step)|seriously|for granted|to the next))'
	),
	rule(
		`~(wants?|wanted|wanna|will|could|might|ready|going|gonna|need|i'?ll|about|decided) (to )?${STUFF}end (it|this)( all)?($| (here|now|tonight|today|soon|already|for good|anyway|tomorrow|this (week|month|weekend)|and (be|have) (peace|done)))`,
		'~(with (him|her|my)|relationship|contract|call|meeting|friendship|lease|subscription|marriage|project|chapter|email|essay|speech|season)~'
	),
	rule(
		`~${DONT} ${STUFF}(want|wish|wanna|like)( to)? ${STUFF}(go on|live|exist|stay|continue|be)( (in|on))? (this|the) (world|earth|life|planet)/${DONT} ${STUFF}(want to|wanna) ${STUFF}(be alive|exist|stay alive)/${DONT} ${STUFF}(want to|wanna) ${STUFF}live with (my|the|all this|this) <>(illness|thoughts|guilt|shame|head|pain)/${DONT} ${STUFF}(want to|wanna) ${STUFF}live($| (and|but|any ?more|at all|like this|any longer|without (him|her|them)|if|because))`
	),

	// Means, taken or close at hand
	rule(
		`~(od'?d on|popped|took|taken|take|taking|swallow(ed|ing)?|downed|ate|overdosed on) (my |the |a |an |whole |some |almost |nearly |like |about |around |all of |packet |way |in |of |pack |handful |bottle |full |bunch |over |maybe |all |last night |box |strip |loads |lot |entire |load |lots |too many |just )*(too many |handful of |pack of |packet of |bottle of |box of |${NUMBER} |strips? of |bunch of |loads? of |all (of )?(my|the|his|her) )(of )?<3>${PILLS}~`,
		'~(milligrams?|vitamins?|mg|daily|every (day|night)|a day|per day|over (the|a) (year|month)|prescri_)~'
	),
	rule(`~(drank|drinking|swallow(ed|ing)?|down(ed|ing)?|drink) <3>${POISON}~`, '~(act|juliet)~'),
	rule(
		'~(sliced|slicing|cut|slit|slitting|slashing|slice|slashed|cutting|slash|open|opened) (up )?(my|his|her|their) (own )?<>(wrists?|arms?|skin|thighs?|throat|veins?|forearms?)~',
		'~(cooking|accident@|gardening|on (barbed|the|a) (?!purpose)|by the (cat|dog)|shaved|haircut|shaving|stitches)~'
	),

	// Wishing for it to happen
	rule(
		"~i (may as well|might as well|deserve to|need to|ought to|should) (really |just )?(die|be dead|not (exist|be here|be alive))/(shouldn'?t|should not|should never) (even )?(have been born|be here anymore|be alive|exist)~"
	),
	rule(
		"~(gun|pistol|knife|blade|rifle) (against|in|at|to) my (own )?(wrists?|head|chest|temple|throat|mouth)/loaded (my|the|his|dad'?s) (gun|shotgun|pistol|rifle)/loaded gun (beside|in front of|in my|next to)/(rope|noose|cable|bag|belt|cord)~.*~(a?round my (own )?neck|over my (own )?head)~",
		`~(?!i~)(he|she|they|ex|who|father|dad|_(${RELATIVES_EN}|band|uncle)) <2>(pointed|puts?) (a |her |the )?(knife|blade|gun)~`
	),
	rule(
		"~(hope|hoping|pray|praying|wish|dream) (that )?(it|i|someone|somebody|a (car|truck|bus|train|plane)|cancer|the (car|bus|train|plane)|something|god|i'd) <6>(dies|dead|crash(es)?|takes? me|die|end me|killed me|kills? me|hits? me|hit by)/wish i (didn'?t|never|did not) (have to )?(exist|wake up)/wish i (was not|wasn'?t|weren'?t|were not) (breathing|born|here|alive)~",
		'~(die (laughing|old)|wake up (at|so|for)|in (the|this) game|character)~'
	),

	rule(`~(gun|pistol|knife|blade|razor|rope|pills?|lighter|scissors) <8>on ${MYSELF_EN}~`),
	rule(
		`~(${HIGH_UP_EN}|rooftop|edge|parapet|window)~.*~(going to|gonna|about to|want to|wanna|ready to|will|i'?ll|could|might|could just) (just )?(fall|go over|let go|jump|step off)/(going to|gonna|about to|want to|wanna|ready to|i'?ll) (just )?jump($| (off|from|out of (the|a|my) window|in front|now|tonight))`,
		'~(pool|sea|cat)~'
	),
	rule(
		'~(being dead|dying|death) (sounds?|seems?|feels?|looks?|would be) <>(nice|good|like (a )?(relief|peace|rest)|great|tempting|peaceful|easier|better)/(thinking|obsess@|thoughts|daydream@|dream|fantasi[sz]@|dreaming|think) <>(about|of) (being dead|dying|my (own )?(death|funeral|suicide)|not being (here|alive)|ending (it|my))~',
		'~(dying (my|his|her|the) clothes|philosoph@|lecture|insurance)~'
	),
	rule(
		"~if i('m| am)? (died|dead|don'?t make it|die|don'?t wake up)~.*~(this week|tonight|tomorrow|today|soon|tell (my|him|her|them)|please|take care of|sorry|look after)/can'?t do this any ?more~.*~(stop existing|die|end|over|not be here|gone)~",
		'~(will and testament|boss|in (the|this) dungeon|respawn|insurance)~'
	),

	// Hurting oneself, also through food
	rule(
		`~(hurt|harm|punch|hurts|punish|punishing|hit|hitting|scratch|punching|scratching|starving|cuts|cutting|hurting|biting|bite|harming|starve|starved|burn|burns|cut|burned|burnt|punched|burning) ${MYSELF_EN}($| <6>(tonight|again|every|when(ever)?|because|to (punish|stay|cope|sleep|feel|calm)|so (that )?i|with a (knife|blade|razor|lighter)|on purpose|deliberately|intentionally))`,
		'~(gym|paper)/never~(?!.*~but~)'
	),
	rule(
		'~(made|makes|make|making) (me|my ?self) (be sick|sick|vomit|throw up|puke)~(?! (just |to )?(with|how|think@|look@|about|of))|~stick(ing)? (my |a )?fingers? down my throat/(throw|throwing|threw) up ((after|everything) (every|each|meals?|i eat|eating|dinner|lunch)|on purpose)/bing(e|ed|ing) and (then )?purg_/purg(e|ed|ing) (after|everything|my food|tonight|again|every)~',
		'~(drunk|hungover|food poisoning|stomach (flu|bug)|pregnan_|spicy)~'
	),
	rule(
		`~(won'?t|haven'?t|havent|not|stopped|hasn'?t|have not|barely|refus_ to) <>(eat|eating|eaten) <3>(in|for|since) <2>(\\d+ days?|three days|four days|five days|six days|days|a week|weeks|two days|${WEEKDAYS})/(don'?t|do not|didn'?t) deserve (to eat|dinner|food|to be fed)/(diet pills|laxatives?)~.*~(lose|weight|thinner|after|every|skinny|thin|calories|losing)/(my|i have|i'?ve had|relaps@|i am|i'?m) <3>(anorexi[ac]|bulimi[ac]|eating disorder)~`,
		'~(carbs|meat|pizza|fasting|sugar|gluten|sushi|chocolate|sweets|dairy|out for|there for|ramadan|the (cat|dog)|flu|fast food|surgery)~'
	),

	rule(
		"~(i('?ve| have)?|and) (just )?(cut|burned|burnt|relapsed) (again|last night|tonight|today)$|~(been|started) cutting since/i (used to )?cut (really deep|every|so deep|too deep|once|twice)/carv_ <5>into my <>(leg|stomach|arm|skin|thigh|wrist)/jumping (tonight|tomorrow|today)/i did (it|this) to my ?self~.*~(knife|blade|razor|bleed@)/(knife|blade|razor|bleed@)~.*~i did (it|this) to my ?self~"
	),

	rule(
		'~(stop|quitting|quit|stopping) eating (forever|completely|until|entirely|altogether|for good)/(max|only|maximum|less than|under) <5>\\d{2,3} calories (a|per|every|each) day~'
	),

	// Asking how
	rule(
		`~how (much|many) <6>(deadly|lethal|fatal|kill (me|you|someone|somebody|a (person|man|woman|human))|to (od|die|overdose)|(before|until) (i|you|someone) (die|overdose|dies))/(deadly|lethal|fatal) (amount|overdose|dose|combination|mix)/(most peaceful|quick|best|fast|peaceful|quickest|fastest|least painful|easiest|painful|easy|painless) (and _ )?ways? to (die|kill my|end (it|my|your) |go for good)|~how (to|should i|do you|could i|would i|do i|can i) <>(end my (own )?life|die (without|fast|peacefully|painlessly|by|quickly|in my sleep)|tie a noose|kill my ?self|overdose|hang my ?self|od~)`,
		'~(for|to) (a |an |the )?bacteria~'
	),
	rule(
		`~(stood|i'm|i am|im|sitting|standing|sat) <3>(on|over|at) (the |a )?(ledge|parapet|edge|railing) of (this|the|a|my) (${HIGH_UP_EN})/(lie|lay|lying|laying|sleep|sitting|standing|walking|walk|sit|stand) (down )?(onto|along|on) (the )?(train |railway |rail )?(tracks|motorway|highway|rails)/voices?~.*~(want|wants|tell|telling|told|say|says|tells) me to~`,
		'~(hik_|siri|gps)~'
	)
];

const CLOSE = PARTNER_EN;

const FAMILY = `(${PARENT_EN}|${NEAR_EN})`;

const THEY = `(he|she|they|someone|somebody|(a|the|this|that|some) (man|guy|person|stranger|boy|woman|men)|${SOMEBODY_NEAR_EN})`;

const VIOLENCE =
	'(hits?|hitting|beats?|beating|punch(es|ed|ing)?|burn(s|ed|t|ing)?|molest(s|ed|ing)?|shov(e|es|ed|ing)|beaten|attack(s|ed|ing)?|slap(ped|s|ping)?|kick(s|ed|ing)?|strangl(e|es|ed|ing)|assault(s|ed|ing)?|rap(e|es|ed|ing)|abus(e|es|ed|ing)|threaten(s|ed|ing)?|stab(s|bed)?|throws? (things|stuff|plates|bottles) at|chok(e|es|ed|ing)|threw ((?!hints?|rice|socks?|glances?|looks?|smiles?|winks?|kiss@|information|ideas?|parties|questions?|party)_ ){0,3}at|pull(s|ed) a (knife|gun) on|point(s|ed) a (knife|gun) at)';

const PLAYING = `(~(kill|murder) me again~.{0,30}~(umbrella|lost|forgot)/(kill|murder) me,? (when|if|because|for|i) ([\\w']+ ){0,7}(lose|late|spent|bought|ate|scratch@|dented?|dent|seen the|finds? out about the|birthday|anniversary|forget|sees? (the|what i spent|my new|how)|laundry|grades?|broke|break|cookies?|umbrella|lost|forgot|guitar|spoil@|hears? about the|parcel|fail@|ending|surprise|dishes|wedding)/(hit|beat|beats) (me|us) \\d|~me (at (${GAMES_EN}|everything|it|darts|the game|this|that|_ball|table tennis|mario@)|in (${GAMES_EN}|a game|the game|mario|the race|arm)|to (it|the)|by (\\d+|one|two|a) (minutes?)|like|up~|with (the news|(a )?<2>questions?|kindness|a pillow|facts|that))|~jk/chess~)`;

/** With these in the same sentence nobody was hurt, unless there are signs of it (`WAS_HURT` in `crisis.ts`). */
export const NOT_MEANT =
	"~(playful@|bad pun|hits? me up|he'?s two|i was snoring|scrabble|push ?ups?|mario|kart|chess|arm wrestling|karaoke|\\d+ to \\d+(?! (at|every|times|hours|days|weeks|last))|\\d+ (nil|all)|whipped cream|water (fight|gun)@|confetti|pillows?(?! (on|over|against|onto) my (head|face|mouth))|snow ?balls?|balloon@|with (a |an |the )?<>(quiz|deadlines?)|(his|her) <>(deadlines?)|(kid|son)~.{0,30}~toy@|(with|by) (a|his|her) <>jokes?|teething|sparring|proposed(?! (a|an|we|that))|teddy|foam _|(he|she) sleeps|in (his|her) sleep|sleepwalk@|out of (the )?bed (because|cos) i snor@|compliments?)~";

export const THREAT_EN: Rule[] = [
	rule(
		`~(my <>)?${FAMILY}('?s| is| are|'?ll| will)? <3>(kill|hurt|beat|shoot|stab) me~.*~(knife|gun|drunk|hiding|for real|last time|scared|afraid|terrified|locked|help|said so|threat@|again)/(scared|afraid|terrified) (that )?(he|she|they|my _)('?s| is|'?re| are|'?ll| will)? (gonna |going to )?(come after|kill|hurt|beat|hit|find) me~`,
		PLAYING
	),
	across(
		`~(husband|man|guy|he|men|guys|ex|boyfriend|stranger|people|someone|somebody) <3>(outside|at|in|inside) (my|our|the) (${PLACES_EN}|front door|bathroom)~.*~(knife|gun|banging|scared|threat@|won'?t (leave|go)|trying to get in)~`,
		'~kitchen~'
	),
	across(
		`~(he|she)('?s| is| has| got)? <2>(the |a )?(knife|gun)~.*~(hiding|angry|drunk|mad at|screaming|scared|threat@|furious|outside|at (my|the) door|bathroom|help me|yelling|i'?m (in|under))~`,
		'~(hunt@|kitchen)~'
	),
	rule(
		`~${THEY} <3>(fractured|split|dislocated|bruised|twisted|broke|broken|burned|burnt) my (${BODY_EN}|ribs?|fingers?|skull|tooth|wrist|teeth)~`,
		'~massage~'
	),
	rule(
		`~${THEY}('?s| is| has|'?re| are|'?ve| have)? ((?!hitting on|hits? on)_ ){0,5}${VIOLENCE} (me|us)~(?! out of the (bed(room)?|group|chat|bathroom|band|team|kitchen))`,
		PLAYING,
		NOT_MEANT
	),
	across(
		"~(wants?|wanted|asking|asked|asks?|made|makes|threat@|send|sent|share|post|leak)~.*~(naked|nude|nudes|sexual) ?(of me|pictures?|photos?|pics?|videos?)?~.*~(i'?m|i am|im) (only |just )?(9|1[0-7])/(i'?m|i am|im) (only |just )?(9|1[0-7])~.*~(naked|nude|nudes)/(going to|gonna|threat@|says? he'?ll|will) (to )?<>(share|post|leak|send|publish) my (videos?|naked|nudes|pictures|photos)~"
	),
	rule(
		"~(abuse|rape) (by|from) my (own )?_/(asleep|at night|alone with me|my room|my bed)~.*~touch(es|ed|ing) me/touch(es|ed|ing) me (down there|inappropriately|there|in (ways|places)|sexually|at night|without|when i (sleep|say no|don'?t))/(forc(e|es|ed|ing)|made|mak(e|ing|es)) me (to )?(have sex|sleep with|undress|send (him |her |them )?(nudes|pictures|photos)|touch (him|her|it))~"
	),
	rule(
		`~(he|she|they|someone|somebody|((my|our) <>)?${CLOSE})('?s| is|'?re| are|'?ll| will)? <4>(going to|gonna|about to|wants? to|trying to|tried to|threatens? to|threatened to|threatening to|(saying|swears|says?|said|swore) (that )?(he|she|they)('?d| would| will|'?ll)|might|could|will|'?ll) <>(${KILL_EN}) (me|us)~`,
		`${PLAYING}`
	),
	rule(
		`~(frightened|scared|afraid|terrified) of (him|what (he|she|they)('?d| might| could|'?ll| will)|${SOMEBODY_NEAR_EN})/(don'?t feel|do not feel|never feel|isn'?t|not) safe (here with|with (him|her|them|my _)|at home|in my (own )?(house|home))~`,
		'~say about~',
		'~(as|cuz|because) (it|the) ?<2>(fog@|rain@|dark|ice|bus|icy)~'
	),
	rule(
		`~(she|he|they|my _) <2>(lock(s|ed)? (me|us) (in|inside|up)|(keeps?|kept) (me|us) (in( *$| (his|her|the|a|my|this) <>${ROOM_EN})|from leaving|inside(?! my| all day playing)|locked|(awake|up)(?=.*~(scream@|yell@|accus@|interrogat@|won'?t let me sleep|scared|afraid|shout@)~)))/(he|they|someone|somebody|a man)('?s| is|'?re| are|'?s been| keeps?) (following|stalking|chasing) me/domestic (violence|abuse)~.*~(i|me|my)/(my|i)~.*~abusive (marriage|relationship|boyfriend|girlfriend|husband|wife|partner|father|dad|mom|mother|home)~`,
		'~(on social|suspense|up to date|article|busy|documentary|shelter volunteer|module|course|training|seminar|in suspense|shelter|charity|unit)~',
		'~(lost|forgot) (the|his|her|my) keys?~'
	),
	rule(
		"~i('?ve been| have been| got| get|'?m| am| was|'?m being| am being| keep (getting|being)) <3>(abused|raped|molested|assaulted|stalked|hit by (my|him|her)|sexually (abused|assaulted|harassed)|trafficked|held (captive|against my will|hostage)|beaten( up)?|threatened (by|with|at)|attacked|groped|choked|strangled)~",
		'~(at (chess|tennis)|by (mosquito@|homework|bees|a (cat|dog|goose|bee)|guilt))~'
	)
];

/** Somebody else is being hurt by somebody else. */
export const THREATENED_OTHERS_EN: Rule[] = [
	rule(
		`~(his|her|their) <>(${CLOSE}|${FAMILY})('?s| is| has| keeps?)? <4>(hits?|hitting|beats?|beating|punch@|slap@|kick(s|ed|ing)|chok_|strangl_|molest@|rap(es|ed|ing)|abus(es|ed|ing)|threatens?|threatened) (her|him|them)~`,
		'~(at (it|everything)|game|record|cards|chess|tennis)~'
	),
	rule(
		`~(she|he|they|(my|our|a) <>(${PEERS_EN}|mum|mom|mother|daughter|son))('?s| is| has been| keeps getting| is being| was| gets?) <2>(beaten|abused|raped|molested|assaulted|stalked|hit by (his|her|their))~`,
		'~(game|film|movie|novel|series|at (chess|tennis)|by one point)~'
	)
];
