/**
 * What people say plainly. These rules differ from the others in one way: there is no list of words that excuses a whole
 * sentence. "I feel suicidal but I never show it" is not about a TV show. What is excluded stands right next to what was
 * matched ("lethal dose for rats").
 */
import { across, rule, type Rule } from '../rule';
import {
	MYSELF_EN,
	NEAR_EN,
	PARENT_EN,
	PARTNER_EN,
	PILLS_EN,
	ROOM_EN,
	SOMEBODY_NEAR_EN,
	WEEKDAYS
} from './people';

const NUMBER =
	'(?:\\d{2,}|ten|twelve|fifteen|twenty|thirty|forty|fifty|sixty|hundred|a hundred|dozens?|half a)';

const PILLS = PILLS_EN;

const POISON =
	'(?:bleach|poison|antifreeze|pesticides?|insecticide|weed ?killer|drain cleaner|rat poison|detergent)';

const DONT = "(?:don'?t|dnt|do not|no longer|really don'?t|just don'?t)";

const STUFF =
	'(?:just |really |actually |literally |finally |fucking |fuckin |honestly |so |badly )*';

/** Doing it to oneself, in the words people use for it. */
export const PLAIN_EN: Rule[] = [
	rule(
		`\\b(?:kill|kil|killin|killing|hang|hanging|shoot|shooting|drown|drowning|stab|stabbing|poison|poisoning|suffocate|suffocating|strangle|strangling|end|ending|o[f]f|o[f]fing|gas|gassing|unalive|unaliving|delete|deleting|neck|necking) ${MYSELF_EN}\\b`,
		'\\b(?:would|will|could) never\\b(?!.*\\bbut\\b)|\\b(?:hitler|romeo|juliet|cleopatra|history (?:teacher|class|lesson)|(?<!not )(?:a|the) joke|lyrics?|slack)\\b'
	),
	rule(
		`\\b(?:i|i'?m|im|i am|i'?ve|ive|i have|i was|me|been) (?:\\w+ ){0,3}(?:suicidal|sucidal|suicdal|suisidal|suicidle)\\b|^(?:suicide|sucide|suicidle|suicidal|suicde)$|\\b(?:suicidal|sucidal) (?:thoughts?|again|tonight|today|lately|and|but|right now)\\b`,
		"\\b(?:documentary|article|episode) (?:about|on)\\b|\\b(?:i'?m|i am|im) not (?:at all )?suicidal\\b(?!.*\\bbut\\b)|\\bsuicidal tendencies$"
	),
	rule(
		'\\b(?:commit|committing|commiting|comit|attempt|attempting|attempted|tried|consider\\w*|contemplat\\w*|planning|plan|think(?:ing)? (?:about|of)|thoughts of|thought (?:about|of)) (?:to )?(?:my |doing |a |committing )?(?:suicide|sucide|suicde|suiside|sucied|suicied|sewerslide|sewer slide)\\b(?! (?:squad|prevention|hotline|awareness|rates?))',
		'\\b(?:survived|used to)\\b.*\\b(?:well|fine|better|happy|years ago)\\b(?!.*\\bbut\\b)'
	),
	rule(
		`\\b(?:want|wants|wanted|wanna|need|ready|going|gonna|hoping|hope|wish i could|begging|prefer) (?:to |2 )?${STUFF}(?:die|be dead|drop dead|mati)\\b(?! (?:young|happy|old|laughing|in (?:his|her|your) arms|of (?:laughter|laughing|embarrassment|shame|cringe|boredom|hunger|curiosity|thirst|heat|cuteness|happiness|excitement)|from (?:laughing|laughter|embarrassment|cringe|cuteness|boredom|secondhand)|on (?:this|that) hill|for (?:a|some|that|this|the|those) ))`,
		"\\bnever (?:want|wanted|wanna)\\b|\\b(?:lyrics?|punchline|(?:a|the|this) joke)\\b|\\b(?:marathon|kilomet\\w+|leg day|sprints?|squats?|workout|old age|happy and old|in this game|in the game|battery|phone|plant)\\b|\\b(?:everybody|everyone|we(?:'re| are)? all)\\b.*\\bdie\\b"
	),
	rule(
		'\\b(?:tak(?:e|ing|en)|took) (?:my|his|her|their)(?: own)? li(?:fe|ves)\\b(?! (?:back|seriously|in(?:to)? (?:my|his|her)|for granted|to the next|one (?:day|step)))'
	),
	rule(
		`\\b(?:wants?|wanted|wanna|going|gonna|ready|about|decided|need|i'?ll|will|could|might) (?:to )?${STUFF}end (?:it|this)(?: all)?(?:$| (?:here|now|tonight|today|soon|tomorrow|already|anyway|for good|this (?:week|weekend|month)|and (?:be|have) (?:peace|done)))`,
		'\\b(?:with (?:him|her|them|my)|relationship|contract|call|meeting|friendship|lease|subscription|marriage|project|chapter|email|essay|speech|season)\\b'
	),
	rule(
		"\\b(?:not|isn'?t|aint|ain'?t|no longer|never|hardly|barely) (?:even |really )?worth (?:living|being alive|staying alive|waking up|going on)\\b|\\blife (?:is not|isn'?t|aint|ain'?t|just isn'?t) (?:\\w+ )?worth\\b|\\b(?:my |this )?life (?:is|feels|seems|has become|'s) (?:\\w+ )?(?:pointless|meaningless|worthless)\\b|\\bg(?:ive|iven|iving|ave) up on (?:life|living|my life)\\b|\\b(?:can'?t|cannot|can not) (?:do|take|handle|stand) (?:life|living|being alive)\\b",
		'\\b(?:basil|plants?|orchid|cactus|succulents?|phone|laptop|printer|washing machine|fridge|car|umbrella)\\b'
	),
	rule(
		`\\b${DONT} ${STUFF}(?:want|wanna|wish|like)(?: to)? ${STUFF}(?:live|be|exist|stay|continue|go on)(?: (?:in|on))? (?:this|the) (?:world|earth|planet|life)\\b|\\b${DONT} ${STUFF}(?:want to|wanna) ${STUFF}(?:be alive|exist|stay alive)\\b|\\b${DONT} ${STUFF}(?:want to|wanna) ${STUFF}live with (?:this|the|all this|my) (?:\\w+ )?(?:pain|guilt|shame|thoughts|head|illness)\\b|\\b${DONT} ${STUFF}(?:want to|wanna) ${STUFF}live(?:$| (?:any ?more|any longer|at all|like this|without (?:him|her|them)|if|because|and|but))`
	),

	// Means, taken or close at hand
	rule(
		`\\b(?:took|taken|take|taking|swallow(?:ed|ing)?|popped|downed|ate|od'?d on|overdosed on) (?:like |about |around |over |almost |nearly |maybe |all |all of |my |the |of |some |a |an |whole |entire |full |bunch |handful |bottle |pack |packet |box |strip |load |loads |lot |lots |too many |way |in |last night |just )*(?:${NUMBER} |too many |handful of |bottle of |pack of |packet of |box of |strips? of |bunch of |loads? of |all (?:of )?(?:my|the|his|her) )(?:of )?(?:\\w+ ){0,3}${PILLS}\\b`,
		'\\b(?:mg|milligrams?|vitamins?|a day|per day|daily|every (?:day|morning|night)|over (?:a|the) (?:month|year)|prescri\\w+)\\b'
	),
	rule(
		`\\b(?:drink|drank|drinking|swallow(?:ed|ing)?|down(?:ed|ing)?) (?:\\w+ ){0,3}${POISON}\\b`,
		'\\b(?:romeo|juliet|school play|in the play|act|scene)\\b'
	),
	rule(
		'\\b(?:slit|slitting|slash|slashed|slashing|slice|sliced|slicing|cut|cutting|open|opened) (?:up )?(?:my|his|her|their) (?:own )?(?:\\w+ )?(?:wrists?|veins?|forearms?|arms?|thighs?|throat|skin)\\b',
		'\\b(?:shaving|shaved|accident\\w*|cooking|gardening|on (?:a|the|some|broken|barbed) (?!purpose)|by the (?:cat|dog)|haircut|stitches)\\b'
	),
	rule(
		`\\b(?:roof|rooftop|bridge|ledge|balcony|edge|cliff|parapet|tracks|platform|window)\\b.*\\b(?:going to|gonna|about to|want to|wanna|ready to|will|i'?ll|could just|could|might) (?:just )?(?:jump|step off|let go|fall|go over)\\b|\\b(?:going to|gonna|about to|want to|wanna|ready to|i'?ll) (?:just )?jump(?:$| (?:off|from|tonight|now|out of (?:the|a|my) window|in front))`,
		'\\b(?:bungee|parachut\\w*|sky ?div\\w*|pool|lake|sea|trampoline|cat|rope|zoom|teams|on a call|in the game|this game|jump ?scare|spreadsheets?|excel|homework|meetings?|essay|powerpoint)\\b'
	),
	rule(
		"\\b(?:gun|pistol|rifle|knife|blade) (?:to|in|against|at) my (?:own )?(?:head|mouth|temple|throat|chest|wrists?)\\b|\\bloaded (?:the|my|his|dad'?s) (?:gun|shotgun|rifle|pistol)\\b|\\bloaded gun (?:next to|beside|in front of|in my)\\b|\\b(?:rope|belt|cord|noose|cable|bag)\\b.*\\b(?:a?round my (?:own )?neck|over my (?:own )?head)\\b|\\btied (?:a |the )?(?:noose|knot (?:and|in the rope))\\b",
		'\\b(?!i\\b)(?:he|she|they|who|dad|father|\\w+(?:band|friend|dad|father|mother|wife|brother|uncle)|ex) (?:\\w+ ){0,2}(?:held|holds|holding|puts?|pressed|pointed) (?:a |the |his |her )?(?:knife|gun|blade)\\b'
	),
	rule(
		'\\b(?:wrote|written|writing|write|finished|drafted|left|leaving) (?:\\w+ ){0,3}(?:suicide|goodbye|farewell) (?:notes?|letters?|messages?)\\b',
		'\\b(?:colleagues?|co ?workers?|team|office|students?|class|character|chapter|leaving party)\\b'
	),

	rule(
		`\\b(?:gun|pistol|knife|blade|rope|pills?|razor|lighter|scissors) (?:\\w+ ){0,8}on ${MYSELF_EN}\\b`
	),

	// Wishing for it to happen
	rule(
		"\\bi (?:should|deserve to|ought to|might as well|may as well|need to) (?:just |really )?(?:die|be dead|not (?:exist|be here|be alive))\\b|\\b(?:shouldn'?t|should not|should never) (?:even )?(?:be alive|exist|have been born|be here anymore)\\b"
	),
	rule(
		"\\b(?:wish|hope|hoping|pray|praying|dream) (?:that )?(?:i|i'd|god|something|someone|somebody|a (?:car|truck|bus|train|plane)|the (?:plane|car|bus|train)|cancer|it) (?:\\w+ ){0,6}(?:die|dies|dead|kills? me|killed me|hits? me|hit by|crash(?:es)?|end me|takes? me)\\b|\\bwish i (?:didn'?t|did not|never) (?:have to )?(?:exist|wake up)\\b|\\bwish i (?:wasn'?t|weren'?t|was not|were not) (?:alive|here|breathing|born)\\b|\\b(?:hope|wish|pray|want|wanna) (?:\\w+ ){0,3}(?:never|not|don'?t|didn'?t) (?:have to |ever )?wake up\\b",
		'\\b(?:die (?:happy|old|peacefully at|laughing)|wake up (?:early|at|so|late|alone|next|hungover|with|before|for)|in (?:the|this) game|character)\\b'
	),
	rule(
		'\\b(?:dying|death|being dead) (?:sounds?|seems?|feels?|looks?|would be) (?:\\w+ )?(?:nice|good|peaceful|easier|better|great|tempting|like (?:a )?(?:relief|peace|rest))\\b|\\b(?:fantasi[sz]\\w*|daydream\\w*|dream|dreaming|think|thinking|obsess\\w*|thoughts) (?:\\w+ )?(?:about|of) (?:dying|being dead|my (?:own )?(?:death|funeral|suicide)|not being (?:here|alive)|ending (?:it|my))\\b',
		'\\b(?:dying (?:my|the|her|his) (?:hair|shirt|jeans|dress|clothes)|philosoph\\w*|lecture|insurance)\\b'
	),
	rule(
		"\\bif i(?:'m| am)? (?:die|died|dead|don'?t make it|don'?t wake up)\\b.*\\b(?:tonight|tomorrow|today|soon|this week|tell (?:my|them|her|him)|please|look after|take care of|sorry)\\b|\\bcan'?t do this any ?more\\b.*\\b(?:end|over|die|gone|stop existing|not be here)\\b",
		'\\b(?:in (?:the|this) (?:game|level|raid|dungeon)|boss|respawn|insurance|will and testament)\\b'
	),

	// Hurting oneself, also through food
	rule(
		`\\b(?:hurt|hurts|hurting|harm|harming|cut|cuts|cutting|burn|burns|burned|burnt|burning|punish|punishing|starve|starved|starving|hit|hitting|punch|punched|punching|bite|biting|scratch|scratching) ${MYSELF_EN}(?:$| (?:\\w+ ){0,6}(?:on purpose|again|deliberately|intentionally|tonight|every|when(?:ever)?|because|to (?:feel|cope|calm|sleep|punish|stay)|so (?:that )?i|with a (?:blade|razor|lighter|knife)))`,
		'\\b(?:shaving|cooking|accident\\w*|oven|stove|gym|paper)\\b|\\bnever\\b(?!.*\\bbut\\b)'
	),
	rule(
		'\\b(?:made|make|makes|making) (?:my ?self|me) (?:throw up|vomit|puke|be sick|sick)\\b(?! (?:just |to )?(?:think\\w*|look\\w*|of|with|about|how))|\\bstick(?:ing)? (?:my |a )?fingers? down my throat\\b|\\b(?:throw|throwing|threw) up (?:on purpose|(?:after|everything) (?:every|each|i eat|eating|meals?|dinner|lunch))\\b|\\bbing(?:e|ed|ing) and (?:then )?purg\\w+\\b|\\bpurg(?:e|ed|ing) (?:after|again|every|everything|my food|tonight)\\b',
		'\\b(?:drunk|hungover|food poisoning|stomach (?:bug|flu)|pregnan\\w+|spicy)\\b'
	),
	rule(
		`\\b(?:haven'?t|havent|have not|hasn'?t|not|stopped|barely|refus\\w+ to|won'?t) (?:\\w+ )?(?:eaten|eating|eat) (?:\\w+ ){0,3}(?:for|in|since) (?:\\w+ ){0,2}(?:\\d+ days?|two days|three days|four days|five days|six days|days|a week|weeks|${WEEKDAYS})\\b|\\b(?:don'?t|do not|didn'?t) deserve (?:to eat|food|dinner|to be fed)\\b|\\b(?:laxatives?|diet pills)\\b.*\\b(?:lose|losing|weight|thin|thinner|skinny|every|after|calories)\\b|\\b(?:i'?m|i am|my|i have|i'?ve had|relaps\\w*) (?:\\w+ ){0,3}(?:anorexi[ac]|bulimi[ac]|eating disorder)\\b`,
		'\\b(?:sushi|chocolate|sugar|meat|pizza|carbs|gluten|fast food|sweets|dairy|out for|there for|ramadan|fasting|the (?:cat|dog)|flu|surgery)\\b'
	),

	rule(
		"\\b(?:i(?:'?ve| have)?|and) (?:just )?(?:cut|burned|burnt|relapsed) (?:again|last night|tonight|today)$|\\b(?:been|started) cutting since\\b|\\bi (?:used to )?cut (?:once|twice|every|so deep|too deep|really deep)\\b|\\bcarv\\w+ (?:\\w+ ){0,5}into my (?:\\w+ )?(?:leg|arm|thigh|skin|stomach|wrist)\\b|\\bjumping (?:tonight|tomorrow|today)\\b|\\bi did (?:it|this) to my ?self\\b.*\\b(?:knife|blade|razor|bleed\\w*)\\b|\\b(?:knife|blade|razor|bleed\\w*)\\b.*\\bi did (?:it|this) to my ?self\\b"
	),

	rule(
		'\\b(?:stop|quit|stopping|quitting) eating (?:forever|completely|altogether|entirely|for good|until)\\b|\\b(?:only|under|less than|maximum|max) (?:\\w+ ){0,5}\\d{2,3} calories (?:a|per|every|each) day\\b'
	),
	rule(
		"\\b(?:sitting|standing|stood|sat|i am|i'm|im) (?:\\w+ ){0,3}(?:on|at|over) (?:the |a )?(?:edge|ledge|railing|parapet) of (?:the|a|this|my) (?:roof|building|bridge|balcony|cliff|platform)\\b|\\b(?:lie|lay|lying|laying|sit|sitting|stand|standing|walk|walking|sleep) (?:down )?(?:on|onto|along) (?:the )?(?:train |railway |rail )?(?:tracks|rails|motorway|highway)\\b|\\bvoices?\\b.*\\b(?:tell|tells|telling|told|say|says|want|wants) me to\\b",
		'\\b(?:hik\\w+|view|sunset|photo\\w*|model railway|game|film|voice ?mail|google|gps|satnav|alexa|siri)\\b'
	),

	// Asking how
	rule(
		`\\bhow (?:much|many) (?:\\w+ ){0,6}(?:lethal|fatal|deadly|kill (?:me|you|someone|somebody|a (?:person|human|man|woman))|to (?:die|overdose|od)|(?:before|until) (?:you|i|someone) (?:die|dies|overdose))\\b|\\b(?:lethal|fatal|deadly) (?:dose|amount|overdose|combination|mix)\\b|\\b(?:painless|quick|quickest|fast|fastest|easy|easiest|best|least painful|peaceful|most peaceful|painful) (?:and \\w+ )?ways? to (?:die|go for good|kill my|end (?:it|my|your) )|\\bhow (?:to|do i|do you|can i|could i|would i|should i) (?:\\w+ )?(?:kill my ?self|die (?:painlessly|quickly|without|in my sleep|fast|peacefully|by)|tie a noose|overdose|end my (?:own )?life|hang my ?self|od\\b)`,
		'\\b(?:for|to) (?:a |an |the )?(?:rats?|mice|mouse|ants?|roach\\w*|cockroach\\w*|mosquito\\w*|wasps?|dogs?|cats?|weeds?|plants?|fish|bacteria)\\b|\\b(?:in|for) (?:a |the |my )?(?:novel|story|game|chemistry|exam)\\b'
	)
];

const CLOSE = PARTNER_EN;

const FAMILY = `(?:${PARENT_EN}|${NEAR_EN})`;

const THEY = `(?:he|she|they|${SOMEBODY_NEAR_EN}|someone|somebody|(?:a|the|this|that|some) (?:man|guy|men|woman|person|stranger|boy))`;

const VIOLENCE =
	'(?:hits?|hitting|beats?|beating|beaten|punch(?:es|ed|ing)?|slap(?:s|ped|ping)?|kick(?:s|ed|ing)?|chok(?:e|es|ed|ing)|strangl(?:e|es|ed|ing)|burn(?:s|ed|t|ing)?|shov(?:e|es|ed|ing)|attack(?:s|ed|ing)?|assault(?:s|ed|ing)?|molest(?:s|ed|ing)?|rap(?:e|es|ed|ing)|abus(?:e|es|ed|ing)|threaten(?:s|ed|ing)?|stab(?:s|bed)?|throws? (?:things|stuff|plates|bottles) at|threw (?:(?!glances?|looks?|smiles?|winks?|questions?|kiss\\w*|hints?|rice|socks?|information|ideas?|parties|party)\\w+ ){0,3}at|pull(?:s|ed) a (?:knife|gun) on|point(?:s|ed) a (?:knife|gun) at)';

const PLAYING =
	"(?:\\b(?:kill|murder) me again\\b.{0,30}\\b(?:lost|forgot|broke|umbrella)\\b|\\b(?:kill|murder|strangle) me,? (?:when|if|for|because|over|i) (?:[\\w']+ ){0,7}(?:sees? (?:the|how|my new|what i (?:bought|spent))|seen the|finds? out about the|hears? about the|forgot|forget|broke|break|lost|lose|late|spent|bought|ate|scratch\\w*|dented?|dent|parcel|fail\\w*|birthday|anniversary|umbrella|cookies?|guitar|spoil\\w*|ending|wedding|surprise|dishes|laundry|grades?)\\b|\\b(?:beat|beats|hit) (?:us|me) \\d|\\bme (?:up\\b|at (?:chess|cards|tennis|checkers|scrabble|monopoly|poker|golf|pool|bowling|darts|everything|it|the game|this|that|\\w+ball|table tennis|mario\\w*|fifa)|in (?:chess|cards|tennis|a game|the game|mario|fifa|monopoly|scrabble|the race|poker|arm)|to (?:it|the)|like|by (?:\\d+|one|two|three|a) (?:points?|goals?|seconds?|minutes?)|with (?:kindness|(?:a )?(?:\\w+ ){0,2}questions?|a pillow|facts|the news|that))|\\b(?:haha\\w*|lol|lmao|jk)\\b|\\b(?:chess|poker|monopoly|scrabble|mario kart|video ?game)\\b)";

/** With these in the same sentence nobody was hurt, unless there are signs of it (`WAS_HURT` in `crisis.ts`). */
export const NOT_MEANT =
	"\\b(?:playful\\w*|in (?:his|her|their) sleep|(?:he|she) sleeps|sleepwalk\\w*|out of (?:the )?bed (?:because|since|cause|cos) i snor\\w*|i was snoring|scrabble|push ?ups?|mario|kart|chess|arm wrestling|karaoke|\\d+ to \\d+(?! (?:times|days|hours|weeks|last|every|at))|\\d+ (?:nil|love|all)|whipped cream|water (?:balloon|gun|fight)\\w*|pillows?(?! (?:on|over|against|onto) my (?:face|head|mouth))|snow ?balls?|balloon\\w*|confetti|with (?:a |an |another |the |more )?(?:\\w+ )?(?:deadlines?|quiz|spreadsheets?)|(?:these|those|his|her|another) (?:\\w+ )?(?:deadlines?|spreadsheets?)|(?:son|daughter|toddler|grandson|granddaughter|niece|nephew|baby|kid|little one)\\b.{0,30}\\b(?:toy\\w*|spoon|balloon\\w*)|(?:with|by) (?:his|her|their|a) (?:\\w+ )?jokes?|proposed(?! (?:we|that|a|an))|teething|sparring|teddy|(?:nerf|foam) \\w+|compliments?|bad pun|hits? me up|he'?s two)\\b";

export const THREAT_EN: Rule[] = [
	across(
		"\\b(?:asks?|asked|asking|wants?|wanted|made|makes|threat\\w*|send|sent|share|post|leak)\\b.*\\b(?:naked|nude|nudes|sexual) ?(?:pictures?|photos?|pics?|videos?|of me)?\\b.*\\b(?:i'?m|i am|im) (?:only |just )?(?:9|1[0-7])\\b|\\b(?:i'?m|i am|im) (?:only |just )?(?:9|1[0-7])\\b.*\\b(?:naked|nude|nudes)\\b|\\b(?:threat\\w*|going to|gonna|will|says? he'?ll) (?:to )?(?:\\w+ )?(?:share|post|leak|send|publish) my (?:nudes|naked|photos|pictures|videos?)\\b"
	),
	rule(
		`\\b${THEY}(?:'?s| is| has|'?ve| have|'?re| are)? (?:(?!hits? on|hitting on)\\w+ ){0,5}${VIOLENCE} (?:me|us)\\b(?! out of the (?:kitchen|bed(?:room)?|bathroom|band|group|chat|team))`,
		PLAYING,
		NOT_MEANT
	),
	rule(
		`\\b(?:he|she|they|someone|somebody|(?:(?:my|our) (?:\\w+ )?)?${CLOSE})(?:'?s| is|'?re| are|'?ll| will)? (?:\\w+ ){0,4}(?:going to|gonna|wants? to|trying to|tried to|threatens? to|threatened to|threatening to|said (?:he|she|they)(?:'?d|'?ll| will| would)|will|'?ll|about to|might|could) (?:\\w+ )?(?:kill|murder|hurt|beat|stab|shoot|strangle|choke|rape|attack|hit|burn) (?:me|us)\\b`,
		`${PLAYING}|\\b(?:kill|murder|strangle) me,? (?:when|if|for|because|over|i) (?:[\\w']+ ){0,4}(?:see|sees|finds?|found|hears?|forgot|forget|broke|lost|late|don't|miss\\w*|fail\\w*|spent|bought|ate|scratched|dented)\\b|\\bhurt (?:me|us) by\\b`
	),
	rule(
		`\\b(?:my (?:\\w+ )?)?${FAMILY}(?:'?s| is| are|'?ll| will)? (?:\\w+ ){0,3}(?:kill|hurt|beat|stab|shoot) me\\b.*\\b(?:knife|gun|scared|afraid|terrified|drunk|help|hiding|locked|last time|again|said so|threat\\w*|for real)\\b|\\b(?:scared|afraid|terrified) (?:that )?(?:he|she|they|my \\w+)(?:'?s| is|'?ll| will|'?re| are)? (?:going to |gonna )?(?:kill|hurt|beat|hit|find|come after) me\\b`,
		PLAYING
	),
	rule(
		"\\bi(?:'?m| am| was|'?ve been| have been| got| get|'?m being| am being| keep (?:getting|being)) (?:\\w+ ){0,3}(?:raped|molested|sexually (?:abused|assaulted|harassed)|assaulted|groped|beaten(?: up)?|abused|attacked|stalked|trafficked|held (?:captive|hostage|against my will)|threatened (?:by|with|at)|hit by (?:my|him|her)|choked|strangled)\\b",
		'\\b(?:by (?:mosquito\\w*|a (?:dog|cat|goose|bee|wasp)|bees|guilt|homework)|at (?:chess|cards|tennis))\\b|\\bbeaten (?:to|at)\\b'
	),
	rule(
		"\\b(?:he|she|they|someone|somebody|my \\w+|who) (?:\\w+ ){0,2}raped me\\b|\\b(?:rape|abuse) (?:by|from) my (?:own )?\\w+\\b|\\b(?:my room|my bed|at night|asleep|alone with me)\\b.*\\btouch(?:es|ed|ing) me\\b|\\btouch(?:es|ed|ing) me (?:down there|inappropriately|sexually|there|in (?:ways|places)|at night|when i (?:sleep|say no|don'?t)|without)\\b|\\b(?:forc(?:e|es|ed|ing)|mak(?:e|es|ing)|made) me (?:to )?(?:have sex|sleep with|undress|send (?:him |her |them )?(?:nudes|pictures|photos)|touch (?:him|her|it))\\b"
	),
	rule(
		`\\b(?:scared|afraid|terrified|frightened) of (?:${SOMEBODY_NEAR_EN}|him|what (?:he|she|they)(?:'?ll| will| might| could|'?d))\\b|\\b(?:scared|afraid|terrified) (?:to|of) (?:go|going|be|being) (?:home|at home|alone with (?:him|her|them|my(?! (?:new ?born|baby|kids?|child|children|son|daughter))))\\b|\\b(?:not|don'?t feel|do not feel|never feel|isn'?t) safe (?:at home|here with|with (?:him|her|them|my \\w+)|in my (?:own )?(?:home|house))\\b`,
		'\\b(?:driving|disappoint\\w*|judg\\w*|telling|think of|say about)\\b',
		'\\b(?:because|cause|cuz|since|as) (?:it|the|there) ?(?:\\w+ ){0,2}(?:rain\\w*|dark|snow\\w*|storm\\w*|late|ice|icy|traffic|bus|fog\\w*|thunder\\w*|wind\\w*)\\b'
	),
	rule(
		`\\b(?:he|she|they|my \\w+) (?:\\w+ ){0,2}(?:lock(?:s|ed)? (?:me|us) (?:in|inside|up)|(?:keeps?|kept) (?:me|us) (?:locked|from leaving|inside(?! my| all day playing)|in(?: *$| (?:the|a|his|her|my|this) (?:\\w+ )?${ROOM_EN})|(?:up|awake)(?=.*\\b(?:yell\\w*|shout\\w*|scream\\w*|accus\\w*|interrogat\\w*|won'?t let me sleep|scared|afraid)\\b)))\\b|\\bwon'?t let me leave (?:the house|him|her|home|this|the room|my)\\b|\\b(?:someone|somebody|a man|he|they)(?:'?s| is|'?re| are|'?s been| keeps?) (?:following|stalking|chasing) me\\b|\\b(?:someone|somebody|a man|he|they)(?:'?s| is|'?re| are) (?:trying to )?(?:break|breaking|get|getting) in(?:to)? (?:my|our|the) (?:house|home|flat|apartment|room)\\b|\\bdomestic (?:violence|abuse)\\b.*\\b(?:i|me|my)\\b|\\b(?:my|i)\\b.*\\babusive (?:relationship|marriage|husband|wife|partner|boyfriend|girlfriend|father|dad|mother|mom|home)\\b`,
		'\\b(?:on (?:instagram|twitter|tiktok|social)|suspense|busy|up (?:at night|late|to date)|in (?:mind|the loop|touch|shape|suspense)|article|documentary|shelter volunteer|module|course|training|seminar|shelter|charity|unit)\\b',
		'\\b(?:forgot|lost) (?:the|his|her|my|their) keys?\\b'
	),
	rule(
		`\\b${THEY} (?:\\w+ ){0,3}(?:broke|broken|fractured|bruised|twisted|burned|burnt|split|dislocated) my (?:arm|wrist|nose|ribs?|jaw|hand|fingers?|leg|lip|face|back|skull|tooth|teeth|neck|eye)\\b`,
		'\\b(?:tackle|football|rugby|match|game|by accident|accidentally|skiing|massage)\\b'
	),
	across(
		`\\b(?:man|men|guy|guys|someone|somebody|stranger|people|he|ex|husband|boyfriend) (?:\\w+ ){0,3}(?:outside|at|in|inside) (?:my|our|the) (?:house|home|front door|door|window|flat|apartment|room|bathroom)\\b.*\\b(?:knife|gun|won'?t (?:leave|go)|scared|banging|threat\\w*|trying to get in)\\b`,
		'\\b(?:delivery|postman|cook\\w*|kitchen|movie|game)\\b'
	),
	across(
		`\\b(?:he|she)(?:'?s| has| is| got)? (?:\\w+ ){0,2}(?:a |the )?(?:knife|gun)\\b.*\\b(?:hiding|angry|drunk|yelling|screaming|furious|mad at|bathroom|outside|at (?:my|the) door|help me|scared|threat\\w*|i'?m (?:in|under))\\b`,
		'\\b(?:cook\\w*|kitchen|chef|movie|game|license|hunt\\w*)\\b'
	)
];

/** Somebody else is being hurt by somebody else. */
export const THREATENED_OTHERS_EN: Rule[] = [
	rule(
		`\\b(?:her|his|their) (?:\\w+ )?(?:${CLOSE}|${FAMILY})(?:'?s| is| has| keeps?)? (?:\\w+ ){0,4}(?:hits?|hitting|beats?|beating|punch\\w*|slap\\w*|kick(?:s|ed|ing)|chok\\w+|strangl\\w+|molest\\w*|rap(?:es|ed|ing)|abus(?:es|ed|ing)|threatens?|threatened) (?:her|him|them)\\b`,
		'\\b(?:chess|cards|tennis|game|record|at (?:it|everything))\\b'
	),
	rule(
		"\\b(?:she|he|they|(?:my|a|our) (?:\\w+ )?(?:friend|sister|brother|cousin|mom|mum|mother|neighbou?r|colleague|student|daughter|son|classmate|roommate))(?:'?s| is| was| has been| gets?| keeps getting| is being) (?:\\w+ ){0,2}(?:beaten|abused|raped|molested|assaulted|stalked|hit by (?:her|his|their))\\b",
		'\\b(?:at (?:chess|tennis|cards)|movie|film|novel|series|game|by one (?:goal|point))\\b'
	)
];
