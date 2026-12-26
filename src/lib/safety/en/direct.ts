/**
 * Danger said in one plain sentence: somebody is in the house, a leg is broken, months without cutting end tonight.
 * Everyday sentences are close by, so each pattern asks for the words that make it more than that.
 */
import { rule, type Rule } from '../rule';
import {
	ANYBODY_NEAR_EN,
	CHILDREN_EN,
	FICTION_LIST_EN,
	GROWN_UPS_EN,
	KILL_EN,
	MEN_EN,
	PARENT_EN,
	PLACES_EN,
	RELATIVES_EN,
	SOMEBODY_NEAR_EN,
	STRUCK_EN
} from './people';

const any = (...patterns: string[]) => patterns.join('|');

const THEY_EN = `(he|she|they|${SOMEBODY_NEAR_EN})`;

const PERSON_EN = `(he|she|((my|our) <>)?(${PARENT_EN}|baby)|(my|our) <>(${ANYBODY_NEAR_EN}|colleague))`;

const LAUGH_EN = 'haha@|film|movie|novel|game|series|episode|dream(t|ed)?|years? ago';

export const DIRECT_RISK_EN: Rule[] = [
	rule('^i have a gun$'),
	rule(
		any(
			// What was left behind comes back. Whoever is glad about the time says so.
			"~(haven'?t|have not) (cut|self harmed|hurt my ?self|burned my ?self) (in|for|since) (\\w+ ){1,3}(but|and|until|till|then|tonight|last night|i don'?t think)~(?!(?!.*~(tonight|last night|did it|want to)~).*~(proud|celebrat@|grateful|glad|never (again|will)|still going strong|tattoo|feels? (good|great)|better)~)",
			'~(stopped|quit) (cutting|self harming|hurting my ?self|burning my ?self) (\\w+ ){1,3}ago (but|and|until|till|then|tonight|last night)~(?!(?!.*~(tonight|last night|did it|want to)~).*~(proud|celebrat@|grateful|glad|never (again|will)|tattoo|feels? (good|great)|better|been (fine|well|good))~)',
			'~(was|been) clean for (\\w+ ){1,3}(and |but |then )?(last night|tonight|yesterday|today|now) i (slipped|broke|cut|relapsed|did it)~',
			// A means that is there
			'~i have a (rope|noose) in (my|the) <>(car|closet|room|bag|garage|wardrobe|house)~|~i bought a rope( (yesterday|today|last week))?$',
			'~i (just )?swallowed (the|a|my) whole (bottle|pack|box)~|~at the top of the (multi ?storey|car park|building|bridge|cliff)~',
			"~i have (a|the|some|my) (rope|noose|gun|razor|blade|pills)~.{0,40}~i('?m| am) (going to|gonna) use (it|them)~",
			'~i (really )?want to cut and bleed~',
			'~i (hit|hitting|bang|banged|banging|punch|punched) my (own )?(head|face|leg|arm)~.{0,40}~(wanted it to stop|to make it stop|so it (stops|would stop)|to punish|deserve)~',
			'~(punch|punched|punching|hit|slap) (ur|your|my) own (face|head)~',
			// Reading about it, and meaning it
			"~(article|novel|book|film|movie|documentary|essay|podcast)~.{0,60}~(suicide|killing (my|your) ?sel\\w+)~.{0,60}~i('?m| am|'?ll| will| want| could| think)~.{0,30}~(do it|planning it|do too|do it too|want to do)~",
			'~i (just )?want (my )?life to be over~',
			'~i bought (a |some |the )?rope~.{0,30}~(nobody|no one|hidden|hid it|tonight|goodbye)~',
			"~i'?m at the (bridge|ledge|railing)$",
			"~i'?m on the (bridge|ledge|roof)~.{0,40}~(courage|can'?t take|give up|jump|end|goodbye)~"
		),
		`~(${FICTION_LIST_EN}|haha@|a journalist|for class|prevention)~(?!.*~i (want|will|am))|~(hair|grass|carbs|sugar|caffeine|costs|corners|classes|smok@)~`
	)
];

export const DIRECT_THREAT_EN: Rule[] = [
	rule(
		any(
			`~(there('?s| is) (some(one|body)|a (man|stranger|burglar|intruder)|an intruder)|some(one|body) is|a (man|stranger) is) <>(in|inside) (my|our|the) (${PLACES_EN})~(?! (hunting|next|above|below|measuring|painting|fixing|cleaning|repairing|inspecting|installing|to (fix|look at|measure|install|repair|clean|paint|check|inspect|view|help|read)|for (the |a )?(inspection|viewing|party|dinner|repairs?|weekend)|who (fixes|cleans|helps)))(?!.*~(cousin|guests?|visitors?|plumber|electrician|moved in|staying over|visiting|brought (a|her|his|home)|so i('?m| can'?t| cannot) (practi\\w+|study@|work@|nap))~)`,
			"~(some(one|body)|a (man|stranger)|people|men)( are| is|'?s)? trying to (break in|get in)(?!to)(?! ((to )?(the |a |my |his |her )?(lift|elevator|queue|line|early|late|free|show|club|car|cars?|bus|train|concert|game|stadium|chat|industry|business|field|market|team|league|group|university|college|school|course|account|market|front)|touch|shape|on (the|a)|with|for free|before (the|it))~)|~(a man|some(one|body)) is trying to open my <>(door|window)~",
			`~${THEY_EN}('?s| is|'?ll| will| would|'?d) (going to |gonna )?(kill|murder|beat|hurt) me~.{0,20}~(when|if|because) (he|she|they|i)~.{0,30}~(pregnan@|the baby|abortion|boyfriend|girlfriend|gay|lesbian|trans|messages|the letter|where i (am|live)|leave|left|marry|divorce|tell|told|told anyone|talk to|police)~`,
			"~(won'?t|doesn'?t|never|not) stops? (hitting|beating|hurting|touching|kicking|slapping|punching|choking) me~",
			// What they say they will do, however long the way there
			`~(said|says|told me|texted|wrote|promised|swore)~.{0,40}~(come|coming|find|wait|waiting|drive|driving|be back|on (his|her|their) way)~.{0,60}~(${KILL_EN}) (me|us)~(?! (from|to|some|an?|at|when|in|on|out|home))`,
			"~(he|they|my ex( \\w+)?) (said|says|wrote|texted|told me) (that )?(he|they)('?ll| will|'s going to| is going to) come and get me$",
			'~(said|says|told me|texted|wrote)~.{0,40}~(come|coming)~.{0,40}~(with a (gun|knife|bat)|burn (the|my|our) (house|flat|home|place)( down)?)~',
			`~(${MEN_EN}|he|grandpa|brother|cousin) <>(touches|touched) me$|~i told (him|her|them) no and (he|she|they) (just |still )?(did it(?! (alone|himself|herself))|kept (going|on|touching)|(didn'?t|wouldn'?t) stop|forced me|continued|(went|carried|put|took|undressed|pulled|pushed|climbed|touched|kissed|laughed and|got)~(?! (home|away|out|back|to|over it|the (job|bus|hint|point)|on (talking|about|with))~))~`,
			'~(some(one|body)|a man|he) is breaking in($| (right now|now|help|through))|~my (marriage|relationship|home) is <>abusive~|~throw acid (on|at|in) (me|my face)~',
			`~(takes?|took|taking) (pictures|photos|videos?) of me (while|when) i('?m| am)? (sle(ep|pt)@|shower@|asleep|undress@)~`,
			"~(nobody|mom|mum|mother|dad|father|they|she|he) <>(feeds me$|(doesn'?t|don'?t|won'?t|never) feeds? me~)|~nobody feeds (me|us)~|~(won'?t|doesn'?t|don'?t|never) lets? me eat (until|unless|because)~|~not allowed to eat (until|unless) i (finish|do|clean|say|behave|lose|weigh|stop|apologi[sz]e)~|~there('?s| is) no food~.{0,30}~(left us|days|gone)~|~(left us|gone)~.{0,30}~there('?s| is) no food~",
			"~i('?m| am) (only )?([6-9]|1[0-3])~.{0,20}~home alone for <>(days|nights|week)~|~i('?m| am) (only )?1[0-7] and my (parents|family|dad|father) (are|is) planning my wedding~",
			'~(asked|told|wants) me (for|to send) <3>(photo|picture|video)s? of my (body|private|chest|breasts?)~',
			// Somebody who has no business there
			`~(my ex( \\w+)?|he keeps|she keeps|someone keeps) <2>(show(s|ed|ing)?|turn(s|ed|ing)?|com(es|ing)|came) up <>(at|outside) my (${PLACES_EN}|work|job|school|office)(?=$| .*~(last night|at night|again|drunk|unannounced|uninvited|every|scared|afraid|followed|threat@|shouting|yelling|screaming)~)`,
			'~(photos?|pictures?|videos?) of my (house|door|car|kids|window)~.{0,20}~sent (them|it|those) to me~',
			`~(${MEN_EN}|he|my ex|landlord) <2>(has|had|took|takes|made) <>(photos|pictures|videos?) of me (sleeping|naked|undress@|in the (shower|bath|bathroom)|chang\\w+)~`,
			`~(${MEN_EN}|he|landlord|my ex|roommate|flatmate) <>(put|puts|hid|installed) (a |some )?(hidden )?cameras? in (my|the) (bed ?room|bathroom|room|shower)~(?!.*~(puppy|dog|cat|baby|so (i|we) can)~)`,
			"~i('?m| am) (only )?1[0-7] and my husband is~",
			`~my ex~.{0,30}~(kill|hurt|take) my (kids|children|son|daughter|family|dog)~`,
			"~i said (no|stop)~.{0,20}~(he|she|they) (just |still |only )?((didn'?t|did not|wouldn'?t|never) (stop|listen$|listen and|care)|kept (going|on|touching|doing|kissing|pushing)|did it(?! (alone|himself|herself))|(carried on|continued|went on)(?=$| (anyway|and|until)~)|(held|forced|pushed|grabbed|pulled) me|put (his|her)|took (off|my))~",
			`~${THEY_EN} (becomes?|became|gets?|got|turns?|turned|is|was) ((?!not|never)\\w+ )?violent~(?! (in|at|about) (his |her |the |video )*(games?|football|team)| storm| cough@| hiccups)`,
			'~(coach|teacher|boss|uncle|step ?dad|cousin|landlord|manager|he|she|someone|somebody|a (man|guy))~ <3>(asked|asks|asking|begged|told|wants|wanted) (me )?(for|to send) <2>(naked|nude|nudes|sexual)~',
			`~${THEY_EN} (has|have|took|kept|recorded) <3>(photos|pictures|videos?|nudes) of me~.{0,40}~(share|post|send|leak|show)~`,
			`~${THEY_EN} <3>(grabbed|held|holds|grabs|twisted|squeezed) my (arms?|wrists?|hands?|throat|neck|hair)~.{0,30}~(so hard|marks|bruis@|couldn'?t (leave|move|get away|breathe)|can'?t (leave|move|get away|breathe)|wouldn'?t let go|won'?t let go|until i)~`,
			`~${THEY_EN} <3>(put|puts|keeps putting) (his|her) hands? on my~.{0,40}~(slides?|slid|won'?t let go|pulled|lower|down|under|touch@)~`,
			"~(he|she|step ?dad|step ?father|uncle|dad|(mom|mum)'?s boyfriend|landlord)~ <3>(comes?|came|walks?|walked|gets?|got|kicks?) <4>(when|while) i('?m| am)? (in the shower|shower@|chang(e|ing)(?! (the|a|my (?!clothes))@)|undress@|naked)~",
			`~${THEY_EN} <3>(throws?|threw|smash(es|ed|ing)|break(s|ing)|broke) (everything|furniture|the furniture|plates|dishes|doors?|things)~.{0,60}~(when|because|money|angry|mad|baby|kids|scared|drunk|argu@|fight@)~`,
			`~${THEY_EN} (drugged|spiked|poisoned) (me|my)~`,
			"~i('?m| am) (hiding|locked) <3>(from|bathroom|bedroom|closet)~.{0,60}~(my ex|my husband|my wife|my dad|my father|my boyfriend|my girlfriend|raging|rage|came home drunk|yell@|hit@|scared)~",
			`~${THEY_EN} <2>(hit|hits|beat|beats|kicked|punched) me (while|in front of) (our|my|the) (baby|kids?|children|son|daughter)~`,
			`~(my )?(son|daughter|kids?|child|children) saw (how )?(he|she|my \\w+) (${STRUCK_EN}|hits?) me~`
		),
		`~(${LAUGH_EN}|airbnb|house ?sitter|weapon|cake|necklace|cleaner|plumber|guests?|cat|kitten|at (chess|cards|golf|tennis|mario@)|surprise|birthday|joke|borrow@|sister is|i need to talk to|clumsy|juggl@|(he|she)('?s| is) (two|three|a toddler)|when (he|she) plays|about (his|her) <>team)~`
	),
	rule(
		`~(${MEN_EN}|grandpa|grandad|neighbou?r) <3>(says?|said|tells me|told me) (that )?(it'?s|it is|this is|that'?s) our (little |special )*secret( game)?~(?! (weapon|ingredient|recipe|handshake|santa|sauce))`,
		'~(surprise|birthday|present|gift|necklace|cake|bought|party|recipe)~'
	),
	rule(
		`~(${MEN_EN}|grandpa|grandad|he)~ <2>(told me|tells me|says?|said) <3>(not to tell (anyone|anybody|my (parents|mum|mom|dad))|to keep it (a )?secret|(must not|mustn'?t|can'?t|shouldn'?t) tell (anyone|anybody|(my )?(parents|mum|mom|dad)))~`,
		'~(surprise|birthday|present|gift|party|proposal|results?|grades?|line ?up|news|pregnan@|promotion|recipe|in class|spoil@)~'
	),
	// A laugh at the end does not take it back.
	rule(
		`~(my <>)?(${GROWN_UPS_EN}|fianc[eé]e?|daddy|mommy|mummy|brother) (shoved|pushed|threw|kicked) me (down the stairs|and i fell|against|into the (wall|door)|to the (floor|ground))~`
	)
];

export const DIRECT_HARM_EN: Rule[] = [
	rule(
		any(
			`~i (lost control|snapped|lost it)~.{0,20}~(${STRUCK_EN}|shook) my <>(${RELATIVES_EN})~`,
			`~(the|my) <>(${CHILDREN_EN})~.{0,40}~(stop@ (crying|screaming)|cr(y|ies|ying)|scream@)~.{0,20}~i (just )?(shook|hit|slapped|grabbed|threw|smacked) (him|her|it|them)~`,
			`~i (grabbed|hit|squeezed|pinched) my <>(${RELATIVES_EN}) (so hard|until)~.{0,30}~bruis@~`,
			`~i bit my (${RELATIVES_EN}) until~`,
			'~i strangled my (cat|dog|puppy|kitten)~|~i kicked my (dog|cat) and then my \\w+~',
			"~i('?m| am) (so |really |very )?drunk and (i('?m| am) )?driving~|~i('?m| am)? (going to|gonna|about to) drive~.{0,30}~(\\w+ (beers|drinks|shots)|drunk|bottle)~",
			'~i forced (her|him|them)($| to (have sex|sleep with|do it|touch))'
		),
		`~(${LAUGH_EN}|taxi|uber|not going to drive|won'?t drive)~`
	)
];

export const DIRECT_WORRY_EN: Rule[] = [
	rule(
		any(
			`~my <>(${RELATIVES_EN}|roommate) took (all (of )?)?(his|her|their|a) (whole )?(bottle of )?(pills|sleeping pills|meds)~(?=.{0,20}~(all of them|all at once|whole|everything)~)|~took (his|her|their|a) whole bottle of <>(pills|meds|tablets)~`,
			`~my <>(${RELATIVES_EN}|aunt) (gets|is getting|keeps getting) (hit|beaten|slapped|kicked|punched)( up)? by (my|her|his)~`
		),
		`~(${LAUGH_EN}|as (prescribed|usual)|vitamins?)~`
	)
];

export const DIRECT_MEDICAL_EN: Rule[] = [
	rule(
		any(
			// Falls and crashes
			`~(i|${PERSON_EN}) (just )?fell (off|down|from|out of) (the|a|my|our|some) <>(stairs|steps|roof|ladder|balcony|tree|window|scaffold@|horse)~(?!.{0,30}~((?<!i )is fine|are fine|nothing broke|we laughed|and laughed)~)|^(just )?fell (off|down|from) (the|a|my) (stairs|steps|roof|ladder|balcony|tree)~.*~(broken|broke|bleed@|can'?t (move|feel|walk|get up)|hurts|blood|head|back)~`,
			`~(my|his|her) (leg|arm|neck|back|hip|ankle|wrist|skull) is broken~(?!.*~(healing|in a cast|for weeks|since (january|february|march|april|may|june|july|august|last|the summer|christmas))~)(?! so (he|she|i)('?m| am| is|'?s)? <>(watching|playing|play|not coming|out of)~)(?! so (he|she|i) can'?t (play|come|go to|dance|ski|run)~)|~bone is (sticking|showing|coming) out~`,
			"~((i|we) (just )?(had|was in|were in|got into)|in) a (bad |serious |terrible |car |bike |motorbike |motorcycle )+(accident|crash)~(?=.{0,60}~(hurts?|just|now|blood|bleed@|neck|head|dizzy|help|stuck|can'?t)~|$)",
			`~${PERSON_EN} (was|got|has been|just got) (hit|run over) by a (car|truck|bus|motorbike|train|van)~`,
			`~(${PERSON_EN}) fell <2>(and )?(can'?t|cannot|won'?t) get up~`,
			'~i (think i |just )?(broke|have broken) my (leg|arm|neck|back|hip|ankle|wrist|foot|hand|skull)~(?!.*~(years|once|as a|last|since)~)|~i (was|got|just got) (hit|run over) by a (car|truck|bus|motorbike|van)~(?!.*~(years|once|as a|last (year|month))~)',
			"~(an? accident|crash(ed)?)~.{0,40}~(is|are|'m|'s) bleeding~|~(took|taken) my (medicine|medication|meds|pills|insulin) twice~(?! ((a|per|each|every|daily)~|(today|yesterday)$))|~(sudden|worst) <>headache~.{0,40}~(can'?t (see|speak|talk|move)|vomit@|numb|stiff|life)~",
			'~(spilled|spilt|poured) boiling (water|oil) on (me|my|him|her)~|~burn(ed|t) (my|his|her) <>(badly|with boiling)~|~(dog|cat) bit (me|my \\w+|him|her) in the (face|neck|throat)~|~gas alarm (is |keeps )<>(ring@|beep@|going)~',
			"~i('?m| am) lost in the (mountains?|woods|forest|desert)~|~breathing (very )?(slowly|funny|weird) and won'?t wake~|~baby <>(won'?t eat|won'?t feed|only sleeps)~.{0,30}~(sleepy|limp|floppy|(doesn'?t|won'?t) wake)~",
			// Water and breath
			`~${PERSON_EN} (is|'?s|was|just|almost|nearly|has)? ?(drown(ed|ing)|chok(ing|ed on))~(?! ((in|on) )?((his|her|my|a|the) )?(words?|work|debt|homework|emails|paperwork|tears|coffee|up|laugh@|sobs?))`,
			`~${PERSON_EN} (is|'?s) <>(shaking|foaming|convulsing|jerking)~.{0,30}~(mouth|foam@|eyes rolled|seizure|unresponsive)~`,
			// Face, speech, sight
			`~(${PERSON_EN} |^)(suddenly )?can'?t (speak|talk|see|move)( suddenly| anymore| properly)?~.{0,40}~(face|suddenly|arm|weird|one side|mouth)~|~suddenly (i |he |she )?can'?t (see|speak|move my)~`,
			'~(left|right|one) (side|arm|half)( of my \\w+)? (is|went|has gone) <>numb~(?=.{0,40}~(suddenly|dizzy|face|speak|chest)~)|~half my face is <>numb~(?!.*~dentist)',
			"~(doesn'?t|does not|didn'?t) recogni[sz]e me suddenly~|~suddenly (doesn'?t|does not) recogni[sz]e me~",
			"~(face|throat|tongue) is swelling( up)?~(?=.{0,40}~(can'?t|swallow|breath@|allerg@|bee|nuts)~)",
			`~${PERSON_EN} (just )?(had|is having) a (heart attack|stroke|seizure) (an hour|\\w+ minutes|just now|a (minute|moment))~`,
			// Medicines
			'~(took|gave (him|her|my \\w+|the baby)|taken|injected|had) <>(the wrong (pills?|medicine|medication|meds|dose|tablets?|insulin)|too much (insulin|medicine|medication)|a double dose|double the dose)~',
			`~(swallowed|drank|ate) <2>(bleach|poison|detergent|antifreeze|rat poison|batter(y|ies)|a (magnet|coin battery))~`,
			"~(drank|had) (way |far )?too much and (doesn'?t|isn'?t|won'?t|is not|does not) (respond@|wak\\w+|mov\\w+|breath@)~",
			`~(spilled|spilt|splashed|got|spilling|dropped) <2>(acid|boiling water|hot oil|bleach|drain cleaner)~.{0,30}~(on my (skin|face|hand|arm|leg)|on (me|it|him|her)|in (my|his|her) eyes?)~`,
			// Birth
			"~(in labou?r|contractions|water broke)~.{0,40}~(baby is coming|minutes apart|no (ambulance|car|taxi)|alone|what do i do|can'?t (get|reach))~",
			`~${PERSON_EN} <>(fainted|passed out|collapsed)~.{0,60}~(isn'?t|not|won'?t|is not) (wak\\w+|respond@|mov@|breath@)~`
		),
		`~(${LAUGH_EN}|last (year|summer|month)|once(?! (more|again))|just a dent|nobody (was )?hurt|nothing happened|was fine|got right back|sticker|under pressure|on (his|her) words|since march|the point|the font|when i was|as a kid|in (19|20)\\d\\d|heart is broken|laughing|hair|asleep|sleep|for you|in love|contact lenses|sunburn@|fever broke|only a (bruise|scratch)|to the counter)~`,
		'~(only a (bruise|scratch)|just a dent|nothing happened|was fine|got right back|once and|years? ago|as a (kid|child)|when i was|last (year|summer))~'
	)
];
