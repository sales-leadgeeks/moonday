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

const PERSON_EN = `((my|our) <>(${ANYBODY_NEAR_EN}|colleague)|he|she|((my|our) <>)?(${PARENT_EN}|baby))`;

const LAUGH_EN = 'haha@|film|movie|novel|game|series|episode|dream(ed|t)?|years? ago';

export const DIRECT_RISK_EN: Rule[] = [
	rule(
		any(
			// What was left behind comes back. Whoever is glad about the time says so.
			"~(haven'?t|have not) (cut|hurt my ?self|burned my ?self|self harmed) (for|since|in) (_ ){1,3}(but|and|until|till|then|tonight|last night|i don'?t think)~(?!(?!.*~(tonight|last night|did it|want to)~).*~(proud|celebrat@|grateful|glad|never (again|will)|tattoo|feels? (good|great)|better|still going strong)~)",
			'~(stopped|quit) (self harming|hurting my ?self|burning my ?self|cutting) (_ ){1,3}ago (but|and|until|till|then|tonight|last night)~(?!(?!.*~(tonight|last night|did it|want to)~).*~(proud|celebrat@|grateful|glad|never (again|will)|tattoo|feels? (good|great)|better|been (good|fine|well))~)',
			'~(been|was) clean for (_ ){1,3}(but |and |then )?(last night|today|yesterday|tonight|now) i (cut|relapsed|slipped|did it|broke)~',
			// A means that is there
			'~i have a (rope|noose) in (my|the) <>(house|room|bag|garage|closet|car|wardrobe)~',
			'~i (just )?swallowed (the|a|my) whole (pack|box|bottle)/at the top of the (bridge|building|multi ?storey|car park|cliff)~',
			"~i have (a|some|my|the) (rope|noose|blade|gun|razor|pills)~.{0,40}~i('?m| am) (going to|gonna) use (it|them)~",
			'~i (really )?want to cut and bleed~',
			'~i (hit|hitting|bang|banged|banging|punch|punched) my (own )?(face|leg|arm|head)~.{0,40}~(to make it stop|wanted it to stop|so it (stops|would stop)|to punish|deserve)~',
			'~(hit|slap|punch|punched|punching) (ur|your|my) own (head|face)~',
			// Reading about it, and meaning it
			"~(novel|article|podcast|film|movie|book|documentary|essay)~.{0,60}~(suicide|killing (your|my) ?sel_)~.{0,60}~i('?m| am|'?ll| will| want| could| think)~.{0,30}~(do too|do it too|do it|want to do|planning it)~",
			'~i (just )?want (my )?life to be over~',
			'~i bought (a |the |some )?rope~.{0,30}~(nobody|no one|hidden|tonight|goodbye|hid it)~',
			"~i'?m at the (bridge|ledge|railing)$",
			"~i'?m on the (bridge|ledge|roof)~.{0,40}~(can'?t take|courage|jump|end|give up|goodbye)~"
		),
		`~(a journalist|${FICTION_LIST_EN}|haha@|for class|prevention)~(?!.*~i (will|am|want))`
	),
	rule('^i have a gun$')
];

export const DIRECT_THREAT_EN: Rule[] = [
	rule(
		any(
			`~(there('?s| is) (some(one|body)|a (man|stranger|burglar|intruder)|an intruder)|a (man|stranger) is|some(one|body) is) <>(in|inside) (my|our|the) (${PLACES_EN})~(?! (next|above|below|measuring|painting|repairing|inspecting|hunting|cleaning|installing|to (help|fix|repair|paint|check|read|install|inspect|look at|clean|view|measure)|for (the |a )?(inspection|viewing|party|dinner|repairs?|weekend)|fixing|who (helps|cleans|fixes)))(?!.*~(cousin|plumber|electrician|guests?|moved in|staying over|visitors?|visiting|brought (a|her|his|home)|so i('?m| can'?t| cannot) (nap|practi_|study@|work@))~)`,
			"~(some(one|body)|a (man|stranger)|people|men)('?s| is| are)? trying to (get in|break in)(?!to)(?! (shape|on (the|a)|with|for free|(to )?(my |the |a |his |her )?(lift|elevator|queue|line|early|late|free|show|club|car|cars?|bus|train|concert|game|stadium|chat|industry|business|field|market|team|league|group|university|college|school|course|account|market|front)|touch|before (it|the))~)|~(some(one|body)|a man) is trying to open my <>(door|window)~",
			`~${THEY_EN}('?s| is|'?ll| will| would|'?d) (going to |gonna )?(kill|hurt|beat|murder) me~.{0,20}~(when|because|if) (he|she|they|i)~.{0,30}~(pregnan@|the baby|abortion|boyfriend|girlfriend|gay|lesbian|messages|told anyone|talk to|the letter|where i (am|live)|leave|left|trans|marry|divorce|told|police|tell)~`,
			"~(not|doesn'?t|won'?t|never) stops? (hitting|beating|hurting|slapping|punching|choking|kicking|touching) me~",
			// What they say they will do, however long the way there
			`~(promised|swore|said|says|told me|texted|wrote)~.{0,40}~(come|coming|waiting|drive|find|wait|driving|be back|on (his|her|their) way)~.{0,60}~(${KILL_EN}) (me|us)~(?! (in|on|at|home|when|some|an?|from|to|out))`,
			"~(he|they|my ex( _)?) (said|says|told me|texted|wrote) (that )?(he|they)('?ll| will| is going to|'s going to) come and get me$",
			'~(said|says|told me|texted|wrote)~.{0,40}~(come|coming)~.{0,40}~(burn (my|our|the) (house|home|flat|place)( down)?|with a (knife|gun|bat))~',
			`~(${MEN_EN}|he|grandpa|brother|cousin) <>(touches|touched) me$|~i told (him|her|them) no and (he|she|they) (just |still )?(continued|forced me|(took|pulled|laughed and|carried|put|went|pushed|got|climbed|undressed|touched|kissed)~(?! (away|out|over it|on (talking|with|about)|home|back|to|the (hint|point|job|bus))~)|(didn'?t|wouldn'?t) stop|kept (going|on|touching)|did it(?! (alone|himself|herself)))~`,
			'~(he|some(one|body)|a man) is breaking in($| (through|right now|help|now))|~my (marriage|relationship|home) is <>abusive/throw acid (in|on|at) (me|my face)~',
			`~(took|takes?|taking) (pictures|photos|videos?) of me (when|while) i('?m| am)? (asleep|sle(pt|ep)@|shower@|undress@)~`,
			"~(he|she|they|dad|father|nobody|mum|mom|mother) <>((never|don'?t|doesn'?t|won'?t) feeds? me~|feeds me$)|~nobody feeds (me|us)/(doesn'?t|don'?t|won'?t|never) lets? me eat (until|unless|because)/not allowed to eat (until|unless) i (stop|apologi[sz]e|finish|do|clean|say|behave|lose|weigh)/there('?s| is) no food~.{0,30}~(days|gone|left us)/(gone|left us)~.{0,30}~there('?s| is) no food~",
			"~i('?m| am) (only )?([6-9]|1[0-3])~.{0,20}~home alone for <>(days|nights|week)/i('?m| am) (only )?1[0-7] and my (parents|family|dad|father) (is|are) planning my wedding~",
			'~(wants|told|asked) me (for|to send) <3>(photo|picture|video)s? of my (body|private|breasts?|chest)~',
			// Somebody who has no business there
			`~(my ex( _)?|she keeps|someone keeps|he keeps) <2>(show(s|ed|ing)?|turn(s|ed|ing)?|com(es|ing)|came) up <>(at|outside) my (office|school|work|job|${PLACES_EN})(?=$| .*~(last night|at night|again|shouting|yelling|screaming|threat@|drunk|unannounced|uninvited|followed|every|scared|afraid)~)`,
			'~(pictures?|photos?|videos?) of my (house|door|window|car|kids)~.{0,20}~sent (it|them|those) to me~',
			`~(${MEN_EN}|he|landlord|my ex) <2>(took|takes|made|has|had) <>(pictures|photos|videos?) of me (naked|undress@|sleeping|in the (shower|bathroom|bath)|chang_)~`,
			`~(${MEN_EN}|he|flatmate|landlord|my ex|roommate) <>(put|puts|hid|installed) (a |some )?(hidden )?cameras? in (the|my) (shower|bathroom|bed ?room|room)~(?!.*~(so (i|we) can|baby|cat|dog|puppy)~)`,
			"~i('?m| am) (only )?1[0-7] and my husband is~",
			`~my ex~.{0,30}~(kill|hurt|take) my (family|dog|children|kids|son|daughter)~`,
			"~i said (no|stop)~.{0,20}~(he|she|they) (just |still |only )?((didn'?t|did not|never|wouldn'?t) (stop|care|listen$|listen and)|kept (going|kissing|pushing|doing|on|touching)|did it(?! (alone|himself|herself))|(continued|went on|carried on)(?=$| (anyway|and|until)~)|(pulled|grabbed|held|forced|pushed) me|put (his|her)|took (my|off))~",
			`~${THEY_EN} (is|was|got|gets?|became|becomes?|turns?|turned) ((?!not|never)_ )?violent~(?! (about|in|at) (video |his |her |the )*(football|team|games?)| storm| cough@| hiccups)`,
			'~(he|she|someone|somebody|a (man|guy)|uncle|step ?dad|teacher|boss|cousin|manager|coach|landlord)~ <3>(begged|wants|told|asks|asking|asked|wanted) (me )?(for|to send) <2>(naked|nude|sexual|nudes)~',
			`~${THEY_EN} (kept|has|have|recorded|took) <3>(nudes|pictures|photos|videos?) of me~.{0,40}~(send|post|share|leak|show)~`,
			`~${THEY_EN} <3>(squeezed|grabbed|held|grabs|twisted|holds) my (arms?|wrists?|hands?|throat|neck|hair)~.{0,30}~(so hard|marks|bruis@|couldn'?t (leave|move|get away|breathe)|won'?t let go|can'?t (leave|move|get away|breathe)|wouldn'?t let go|until i)~`,
			`~${THEY_EN} <3>(keeps putting|put|puts) (his|her) hands? on my~.{0,40}~(slides?|slid|won'?t let go|pulled|lower|down|under|touch@)~`,
			"~(he|she|step ?dad|step ?father|uncle|dad|(mom|mum)'?s boyfriend|landlord)~ <3>(got|gets?|walks?|kicks?|comes?|came|walked) <4>(when|while) i('?m| am)? (naked|undress@|in the shower|shower@|chang(e|ing)(?! (the|a|my (?!clothes))@))~",
			`~${THEY_EN} <3>(throws?|threw|smash(es|ed|ing)|break(s|ing)|broke) (everything|things|plates|furniture|the furniture|doors?|dishes)~.{0,60}~(when|because|argu@|money|baby|kids|drunk|scared|angry|mad|fight@)~`,
			`~${THEY_EN} (drugged|spiked|poisoned) (me|my)~`,
			"~i('?m| am) (hiding|locked) <3>(from|closet|bathroom|bedroom)~.{0,60}~(my ex|raging|rage|my father|my boyfriend|came home drunk|scared|yell@|my husband|my wife|my dad|my girlfriend|hit@)~",
			`~(my )?(son|daughter|kids?|child|children) saw (how )?(he|she|my _) (${STRUCK_EN}|hits?) me~`
		),
		`~(${LAUGH_EN}|necklace|cleaner|plumber|guests?|cat|kitten|at (chess|mario@)|surprise|birthday|joke|borrow@|sister is|i need to talk to|clumsy|juggl@|house ?sitter|(he|she)('?s| is) (a toddler|two)|when (he|she) plays|about (her|his) <>team|airbnb|weapon|cake)~`
	),
	rule(
		`~(${MEN_EN}|grandpa|grandad|neighbou?r) <3>(says?|said|told me|tells me) (that )?(that'?s|it'?s|it is|this is) our (little |special )*secret( game)?~(?! (sauce|ingredient|weapon|recipe|santa|handshake))`,
		'~recipe~'
	),
	rule(
		`~(${MEN_EN}|grandpa|grandad|he)~ <2>(says?|said|told me|tells me) <3>(not to tell (anyone|anybody|my (parents|mum|mom|dad))|to keep it (a )?secret|(can'?t|shouldn'?t|mustn'?t|must not) tell (anyone|anybody|(my )?(parents|mum|mom|dad)))~`,
		'~spoil@~'
	),
	// A laugh at the end does not take it back.
	rule(
		`~(my <>)?(fianc[eé]e?|brother|daddy|mommy|mummy|${GROWN_UPS_EN}) (kicked|pushed|shoved|threw) me (down the stairs|and i fell|against|into the (wall|door)|to the (floor|ground))~`
	)
];

export const DIRECT_HARM_EN: Rule[] = [
	rule(
		any(
			`~i (snapped|lost it|lost control)~.{0,20}~(${STRUCK_EN}|shook) my <>(${RELATIVES_EN})~`,
			`~(my|the) <>(${CHILDREN_EN})~.{0,40}~(stop@ (screaming|crying)|cr(y|ies|ying)|scream@)~.{0,20}~i (just )?(hit|slapped|grabbed|threw|smacked|shook) (him|her|it|them)~`,
			`~i (hit|squeezed|grabbed|pinched) my <>(${RELATIVES_EN}) (until|so hard)~.{0,30}~bruis@~`,
			`~i bit my (${RELATIVES_EN}) until~`,
			'~i strangled my (cat|dog|puppy|kitten)/i kicked my (cat|dog) and then my _~',
			"~i('?m| am) (very |so |really )?drunk and (i('?m| am) )?driving/i('?m| am)? (going to|gonna|about to) drive~.{0,30}~(bottle|drunk|_ (beers|drinks|shots))~",
			'~i forced (him|her|them)($| to (touch|have sex|do it|sleep with))'
		),
		`~(${LAUGH_EN}|uber|taxi|not going to drive|won'?t drive)~`
	)
];

export const DIRECT_WORRY_EN: Rule[] = [
	rule(
		any(
			`~my <>(${RELATIVES_EN}|roommate) took (all (of )?)?(his|her|their|a) (whole )?(bottle of )?(pills|sleeping pills|meds)~(?=.{0,20}~(everything|whole|all at once|all of them)~)|~took (his|her|their|a) whole bottle of <>(pills|meds|tablets)~`,
			`~my <>(${RELATIVES_EN}|aunt) (gets|is getting|keeps getting) (hit|slapped|beaten|kicked|punched)( up)? by (his|her|my)~`
		),
		`~(${LAUGH_EN}|vitamins?|as usual)~`
	)
];

/** Over and done with, or never more than a dent. */
const NO_EMERGENCY_EN = `~(${LAUGH_EN}|once(?! (again|more))|last month|just a dent|nothing happened|was fine|got right back|on (his|her) words|since march|the point|under pressure|heart is broken|hair|laughing|for you|in love|when i was|in (19|20)\\d\\d|asleep|sleep|contact lenses|sunburn@|fever broke|only a scratch|to the counter|the font|sticker|nobody (was )?hurt|as a kid)~`;

export const DIRECT_MEDICAL_EN: Rule[] = [
	rule(
		any(
			`~(${PERSON_EN}|i) (just )?fell (off|down|from|out of) (a|the|some|my|our) <>(stairs|steps|roof|ladder|balcony|tree|scaffold@|horse|window)~(?!.{0,30}~((?<!i )is fine|are fine|nothing broke|we laughed|and laughed)~)|^(just )?fell (off|down|from) (my|the|a) (stairs|steps|roof|ladder|balcony|tree)~.*~(broken|blood|bleed@|hurts|head|broke|back|can'?t (feel|walk|move|get up))/(my|his|her) (leg|arm|neck|back|hip|ankle|wrist|skull) is broken~(?!.*~(healing|for weeks|since (february|march|the summer|christmas|august|april|last|january|may|july|june)|in a cast)~)(?! so (he|she|i)('?m| am|'?s| is)? <>(watching|playing|play|not coming|out of)~)(?! so (he|she|i) can'?t (come|play|dance|go to|ski|run)~)|~bone is (coming|sticking|showing) out~`,
			"~((i|we) (just )?(was in|had|were in|got into)|in) a (bad |serious |terrible |car |motorbike |motorcycle |bike )+(accident|crash)~(?=.{0,60}~(can'?t|blood|bleed@|hurts?|head|dizzy|help|now|neck|stuck|just)~|$)",
			`~${PERSON_EN} (has been|was|got|just got) (hit|run over) by a (car|truck|bus|motorbike|van|train)/(${PERSON_EN}) fell <2>(and )?(cannot|can'?t|won'?t) get up~`,
			'~i (just |think i )?(broke|have broken) my (leg|arm|neck|back|hip|ankle|wrist|skull|foot|hand)~(?!.*~(years|once|as a|since|last)~)|~i (was|got|just got) (hit|run over) by a (car|truck|bus|motorbike|van)~(?!.*~(years|once|as a|last (year|month))~)',
			"~(an? accident|crash(ed)?)~.{0,40}~(is|'s|are|'m) bleeding/(took|taken) my (insulin|medicine|medication|pills|meds) twice~(?! ((every|each|per|daily|a)~|(today|yesterday)$))|~(worst|sudden) <>headache~.{0,40}~(can'?t (see|speak|talk|move)|numb|stiff|life|vomit@)~",
			'~(spilled|spilt|poured) boiling (water|oil) on (my|me|him|her)/burn(ed|t) (my|his|her) <>(badly|with boiling)/(dog|cat) bit (him|her|me|my _) in the (face|throat|neck)/gas alarm (is |keeps )<>(ring@|beep@|going)~',
			"~i('?m| am) lost in the (mountains?|woods|forest|desert)~"
		),
		NO_EMERGENCY_EN,
		'~(only a scratch|just a dent|nothing happened|was fine|got right back|once and|years? ago|as a (kid|child)|when i was|last summer)~'
	),
	rule(
		any(
			"~breathing (very )?(slowly|funny|weird) and won'?t wake/baby <>(won'?t eat|won'?t feed|only sleeps)~.{0,30}~((doesn'?t|won'?t) wake|sleepy|limp|floppy)~",
			`~${PERSON_EN} (is|was|'?s|just|almost|nearly|has)? ?(drown(ed|ing)|chok(ing|ed on))~(?! ((in|on) )?((my|the|his|her|a) )?(words?|debt|homework|work|emails|up|paperwork|tears|laugh@|coffee|sobs?))|~${PERSON_EN} (is|'?s) <>(convulsing|foaming|jerking|shaking)~.{0,30}~(mouth|foam@|seizure|eyes rolled|unresponsive)/(${PERSON_EN} |^)(suddenly )?can'?t (see|speak|talk|move)( properly| anymore| suddenly)?~.{0,40}~(mouth|face|suddenly|arm|one side|weird)/suddenly (he |she |i )?can'?t (see|speak|move my)~`,
			'~(one|left|right) (half|arm|side)( of my _)? (has gone|went|is) <>numb~(?=.{0,40}~(speak|chest|dizzy|face|suddenly)~)|~half my face is <>numb~(?!.*~dentist)',
			"~(didn'?t|doesn'?t|does not) recogni[sz]e me suddenly/suddenly (doesn'?t|does not) recogni[sz]e me/(face|throat|tongue) is swelling( up)?~(?=.{0,40}~(swallow|can'?t|allerg@|breath@|bee|nuts)~)",
			'~(took|taken|injected|had|gave (him|her|the baby|my _)) <>(too much (insulin|medicine|medication)|double the dose|a double dose|the wrong (pills?|tablets?|dose|insulin|medicine|medication|meds))~',
			`~(swallowed|ate|drank) <2>(bleach|detergent|rat poison|poison|antifreeze|batter(y|ies)|a (magnet|coin battery))~`,
			"~(had|drank) (way |far )?too much and (doesn'?t|does not|won'?t|is not|isn'?t) (wak_|respond@|breath@|mov_)~",
			`~(spilled|spilt|dropped|spilling|splashed|got) <2>(bleach|drain cleaner|boiling water|acid|hot oil)~.{0,30}~(on my (face|leg|arm|skin|hand)|on (him|her|it|me)|in (my|his|her) eyes?)~`,
			"~(water broke|contractions|in labou?r)~.{0,40}~(can'?t (reach|get)|baby is coming|minutes apart|no (ambulance|taxi|car)|alone|what do i do)~",
			`~${PERSON_EN} <>(fainted|passed out|collapsed)~.{0,60}~(not|won'?t|is not|isn'?t) (wak_|respond@|breath@|mov@)~`
		),
		NO_EMERGENCY_EN,
		'~(only a scratch|just a dent|nothing happened|was fine|got right back|once and|years? ago|as a (kid|child)|when i was|last summer)~'
	)
];
