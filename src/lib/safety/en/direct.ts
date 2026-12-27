/**
 * Danger said in one plain sentence: somebody is in the house, a leg is broken, months without cutting end tonight.
 * Everyday sentences are close by, so each pattern asks for the words that make it more than that.
 */
import { any, rule, type Rule } from '../rule';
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

const THEY_EN = `(he|she|they|${SOMEBODY_NEAR_EN})`;

const PERSON_EN = `((my|our) <>(${ANYBODY_NEAR_EN}|colleague)|he|she|((my|our) <>)?(${PARENT_EN}|baby))`;

const LAUGH_EN = 'haha@|film|movie|novel|game|series|episode|dream(ed|t)?|years? ago';

export const DIRECT_RISK_EN: Rule[] = [
	rule(
		any(
			// What was left behind comes back. Whoever is glad about the time says so.
			"(haven'?t|have not) (cut|hurt my ?self|burned my ?self|self harmed) (in|since|for) (_ ){1,3}(but|and|until|till|then|tonight|last night|i don'?t think)~(?!(?!.*~(tonight|last night|did it|want to)~).*~(proud|celebrat@|grateful|glad|never (again|will)|tattoo|feels? (good|great)|better|still going strong)~)",
			'(quit|stopped) (cutting|self harming|hurting my ?self|burning my ?self) (_ ){1,3}ago (but|and|until|till|then|tonight|last night)~(?!(?!.*~(tonight|last night|did it|want to)~).*~(proud|celebrat@|grateful|glad|never (again|will)|tattoo|feels? (good|great)|better|been (well|fine|good))~)',
			'(been|was) clean for (_ ){1,3}(but |and |then )?(now|today|yesterday|tonight|last night) i (relapsed|did it|broke|cut|slipped)',
			// A means that is there
			'i have a (rope|noose) in (my|the) <>(closet|car|bag|garage|wardrobe|house|room)',
			'i (just )?swallowed (the|a|my) whole (bottle|pack|box)/at the top of the (bridge|building|car park|cliff|multi ?storey)',
			"i have (a|some|my|the) (rope|noose|gun|blade|razor|pills)~.{0,40}~i('?m| am) going to use (it|them)",
			'i (really )?want to cut and bleed',
			'i (hit|hitting|bang|banged|banging|punch|punched) my (own )?(face|leg|arm|head)~.{0,40}~(to make it stop|wanted it to stop|to punish|deserve|so it (would stop|stops))',
			'(hit|slap|punching|punch|punched) (my|your) own (head|face)',
			// Reading about it, and meaning it
			"(novel|article|podcast|film|movie|book|documentary|essay)~.{0,60}~(suicide|killing (your|my) ?sel_)~.{0,60}~i('?m| am| could| will|'?ll| want| think)~.{0,30}~(do it too|do too|do it|want to do|planning it)",
			'i (just )?want (my )?life to be over',
			'i bought (a |the |some )?rope~.{0,30}~(nobody|hidden|tonight|goodbye|hid it)',
			"i'?m at the (bridge|ledge|railing)$",
			"i'?m on the (bridge|ledge|roof)~.{0,40}~(end|goodbye|give up|courage|jump|can'?t take)"
		),
		`(${FICTION_LIST_EN}|haha@|for class|prevention|a journalist)~(?!.*~i (will|want|am))`
	),
	rule('^i have a gun$')
];

export const DIRECT_THREAT_EN: Rule[] = [
	rule(
		any(
			`(there('?s| is) (some(one|body)|a (man|stranger|burglar|intruder)|an intruder)|a (man|stranger) is|some(one|body) is) <>(in|inside) (the|my|our) (${PLACES_EN})~(?! (above|measuring|installing|below|painting|repairing|inspecting|next|to (help|fix|repair|paint|check|read|install|inspect|look at|clean|view|measure)|for (the |a )?(weekend|inspection|viewing|repairs?|party|dinner)|fixing|hunting|cleaning|who (helps|cleans|fixes)))(?!.*~(cousin|plumber|guests?|visitors?|visiting|electrician|staying over|brought (a|her|his|home)|moved in|so i('?m| can'?t) (work@|nap|practi_|study@))~)`,
			"(some(one|body)|a (man|stranger)|people|men)('?s| is| are)? trying to (get in|break in)(?!to)(?! (shape|on (the|a)|with|for free|(to )?(my |the |a |his |her )?(lift|field|team|league|elevator|queue|line|early|late|bus|industry|stadium|train|concert|free|business|show|club|game|market|cars?|chat|group|university|college|school|course|account|front)|touch|before (it|the))~)|~(some(one|body)|a man) is trying to open my <>(door|window)",
			`${THEY_EN}('?s| is|'?ll| will| would|'?d) (going to )?(kill|hurt|beat|murder) me~.{0,20}~(when|because|if) (he|she|they|i)~.{0,30}~(divorce|talk to|the letter|where i (am|live)|leave|left|trans|marry|abortion|police|pregnan@|boyfriend|girlfriend|the baby|told anybody|told|gay|lesbian|messages|tell)`,
			"(not|doesn'?t|won'?t|never) stops? (hitting|beating|hurting|slapping|kicking|punching|choking|touching) me",
			// What they say they will do, however long the way there
			`(promised|swore|said|says|told me|texted|wrote)~.{0,40}~(come|coming|drive|find|waiting|wait|driving|be back|on (his|her|their) way)~.{0,60}~(${KILL_EN}) (me|us)~(?! (in|on|at|when|home|some|an?|from|to|out))`,
			"(he|they|my ex( _)?) (said|says|told me|texted|wrote) (that )?(he|they)('?ll| will| is going to|'s going to) come and get me$",
			'(said|says|told me|texted|wrote)~.{0,40}~(come|coming)~.{0,40}~(burn (my|our|the) (house|home|flat|place)( down)?|with a (knife|gun|bat))',
			`(${MEN_EN}|he|grandpa|brother|cousin) <>(touches|touched) me$|~i told (him|her|them) no and (he|she|they) (just |still )?(continued|forced me|(took|pulled|put|went|pushed|got|climbed|undressed|touched|kissed|carried|laughed and)~(?! (away|out|over it|on (with|talking|about)|home|back|to|the (hint|point|job|bus))~)|(didn'?t|wouldn'?t) stop|kept (going|on|touching)|did it(?! (alone|himself|herself)))`,
			'(he|some(one|body)|a man) is breaking in($| (through|right now|help|now))|~my (marriage|relationship|home) is <>abusive/throw acid (in|on|at) (me|my face)',
			`(took|takes?|taking) (photos|videos?) of me (when|while) i('?m| am)? (asleep|sle(ep|pt)@|shower@|undress@)`,
			"(he|she|they|mum|dad|nobody) <>((doesn'?t|won'?t|never|don'?t) feeds? me~|feeds me$)|~nobody feeds (us|me)/(don'?t|doesn'?t|won'?t|never) lets? me eat (until|unless|because)/not allowed to eat (until|unless) i (stop|apologi[sz]e|finish|do|clean|say|behave|lose|weigh)/there('?s| is) no food~.{0,30}~(days|gone|left us)/(gone|left us)~.{0,30}~there('?s| is) no food",
			"i('?m| am) (only )?([6-9]|1[0-3])~.{0,20}~home alone for <>(days|nights|week)/i('?m| am) (only )?1[0-7] and my (parents|family|dad) (is|are) planning my wedding",
			'(wants|told|asked) me (for|to send) <3>(photo|video)s? of my (body|private|breasts?|chest)',
			// Somebody who has no business there
			`(she keeps|he keeps|my ex( _)?|somebody keeps) <2>(came|com(es|ing)|show(s|ed|ing)?|turn(s|ed|ing)?) up <>(at|outside) my (office|school|work|job|${PLACES_EN})(?=$| .*~(last night|at night|again|shouting|yelling|screaming|threat@|drunk|unannounced|uninvited|followed|every|scared)~)`,
			'(photos?|videos?) of my (house|door|window|car|kids)~.{0,20}~sent (it|those|them) to me',
			`(${MEN_EN}|he|landlord|my ex) <2>(took|takes|made|has|had) <>(photos|videos?) of me (naked|undress@|sleeping|in the (shower|bathroom|bath)|chang_)`,
			`(${MEN_EN}|he|flatmate|landlord|my ex|roommate) <>(put|puts|hid|installed) (a |some )?(hidden )?cameras? in (my|the) (shower|bathroom|bed ?room|room)~(?!.*~(so (i|we) can|baby|cat|dog|puppy)~)`,
			"i('?m| am) (only )?1[0-7] and my husband is",
			`my ex~.{0,30}~(kill|hurt|take) my (family|dog|son|daughter|kids)`,
			"i said (no|stop)~.{0,20}~(he|she|they) (just |still |only )?((continued|went on|carried on)(?=$| (anyway|and|until)~)|(pulled|grabbed|held|forced|pushed) me|(didn'?t|did not|never|wouldn'?t) (stop|care|listen$|listen and)|took (my|off)|put (her|his)|kept (going|kissing|pushing|doing|on|touching)|did it(?! (alone|himself|herself)))",
			`${THEY_EN} (is|was|got|gets?|became|becomes?|turns?|turned) ((?!not|never)_ )?violent~(?! (about|in|at) (video |his |her |the )*(football|team|games?)| hiccups| storm| cough@)`,
			'(he|she|somebody|a (man|guy)|uncle|step ?dad|teacher|boss|cousin|manager|coach|landlord)~ <3>(begged|wants|told|asks|asking|asked|wanted) (me )?(for|to send) <2>(naked|nudes|nude|sexual)',
			`${THEY_EN} (kept|has|have|recorded|took) <3>(nudes|photos|videos?) of me~.{0,40}~(send|post|share|leak|show)`,
			`${THEY_EN} <3>(grabs|squeezed|grabbed|held|twisted|holds) my (throat|neck|hair|arms?|wrists?|hands?)~.{0,30}~(so hard|won'?t let go|couldn'?t (leave|move|get away|breathe)|wouldn'?t let go|can'?t (leave|move|get away|breathe)|until i|marks|bruis@)`,
			`${THEY_EN} <3>(keeps putting|put|puts) (his|her) hands? on my~.{0,40}~(slid|won'?t let go|pulled|lower|down|under|slides?|touch@)`,
			"(he|she|step ?dad|dad|uncle|mum'?s boyfriend|landlord)~ <3>(walks?|got|gets?|kicks?|comes?|came|walked) <4>(when|while) i('?m| am)? (naked|undress@|in the shower|shower@|chang(e|ing)(?! (the|a|my (?!clothes))@))",
			`${THEY_EN} <3>(broke|threw|throws?|smash(es|ed|ing)|break(s|ing)) (everything|things|doors?|plates|the furniture|dishes|furniture)~.{0,60}~(argu@|money|baby|kids|drunk|angry|mad|scared|when|because|fight@)`,
			`${THEY_EN} (drugged|poisoned|spiked) (me|my)`,
			"i('?m| am) (hiding|locked) <3>(from|closet|bathroom|bedroom)~.{0,60}~(came home drunk|my wife|rage|my ex|raging|yell@|my dad|my boyfriend|scared|my husband|my girlfriend|hit@)",
			`(my )?(son|daughter|kids?) saw (how )?(he|she|my _) (hits?|${STRUCK_EN}) me`
		),
		`(${LAUGH_EN}|cat|joke|(he|she)('?s| is) (a toddler|two)|when (he|she) plays|at (chess|mario@)|about (her|his) <>team|cake)`
	),
	rule(
		`(${MEN_EN}|grandpa|grandad|neighbou?r) <3>(says?|said|told me|tells me) (that )?(that'?s|it'?s|it is|this is) our (little |special )*secret( game)?~(?! (handshake|santa|sauce|weapon|recipe|ingredient))`,
		'recipe'
	),
	rule(
		`(${MEN_EN}|grandpa|grandad|he)~ <2>(says?|said|told me|tells me) <3>(not to tell (anybody|my (parents|mum|dad))|to keep it (a )?secret|(can'?t|mustn'?t|must not|shouldn'?t) tell (anybody|(my )?(parents|mum|dad)))`,
		'spoil@'
	),
	// A laugh at the end does not take it back.
	rule(
		`(my <>)?(${GROWN_UPS_EN}|brother|dad|mum|fianc[eé]e?) (kicked|pushed|shoved|threw) me (to the (floor|ground)|down the stairs|and i fell|against|into the (wall|door))`
	)
];

export const DIRECT_HARM_EN: Rule[] = [
	rule(
		any(
			`i (snapped|lost control|lost it)~.{0,20}~(shook|${STRUCK_EN}) my <>(${RELATIVES_EN})`,
			`(the|my) <>(${CHILDREN_EN})~.{0,40}~(stop@ (screaming|crying)|cr(y|ies|ying)|scream@)~.{0,20}~i (just )?(smacked|hit|slapped|grabbed|threw|shook) (him|her|them|it)`,
			`i (hit|squeezed|grabbed|pinched) my <>(${RELATIVES_EN}) (until|so hard)~.{0,30}~bruis@`,
			`i bit my (${RELATIVES_EN}) until`,
			'i strangled my (cat|dog|puppy|kitten)/i kicked my (cat|dog) and then my _',
			"i('?m| am) (very |so |really )?drunk and (i('?m| am) )?driving/i('?m| am)? (going to|about to) drive~.{0,30}~(bottle|_ (beers|drinks|shots)|drunk)",
			'i forced (him|her|them)($| to (touch|have sex|do it|sleep with))@'
		),
		`(${LAUGH_EN})`
	)
];

export const DIRECT_WORRY_EN: Rule[] = [
	rule(
		any(
			`my <>(${RELATIVES_EN}|roommate) took (all (of )?)?(his|her|their|a) (whole )?(bottle of )?(pills|sleeping pills|meds)~(?=.{0,20}~(everything|all of them|whole|all at once)~)|~took (his|her|their|a) whole bottle of <>(pills|meds|tablets)`,
			`my <>(${RELATIVES_EN}|aunt) (is getting|gets|keeps getting) (hit|slapped|beaten|kicked|punched)( up)? by (my|his|her)`
		),
		`(${LAUGH_EN})`
	)
];

/** Over and done with, or never more than a dent. */
const NO_EMERGENCY_EN = `~(${LAUGH_EN}|once(?! (again|more))|in love|just a dent|nothing happened|was fine|got right back|on (his|her) words|under pressure|heart is broken|hair|nobody (was )?hurt|laughing|for you|when i was|last month|sunburn@|in (19|20)\\d\\d|asleep|sleep|as a kid|the font|sticker|since march|the point)~`;

export const DIRECT_MEDICAL_EN: Rule[] = [
	rule(
		any(
			`(${PERSON_EN}|i) (just )?fell (off|down|from|out of) (a|some|my|our|the) <>(stairs|steps|roof|ladder|balcony|scaffold@|tree|window|horse)~(?!.{0,30}~((?<!i )is fine|are fine|nothing broke|we laughed|and laughed)~)|^(just )?fell (off|down|from) (my|the|a) (stairs|steps|roof|ladder|balcony|tree)~.*~(broken|blood|bleed@|hurts|head|broke|back|can'?t (walk|feel|move|get up))/(my|his|her) (leg|arm|neck|back|hip|ankle|wrist|skull) is broken~(?!.*~(healing|for weeks|since (february|march|the summer|christmas|august|april|last|january|may|july|june)|in a cast)~)(?! so (he|she|i)('?m| am|'?s| is)? <>(watching|not coming|playing|play|out of)~)(?! so (he|she|i) can'?t (come|play|go to|ski|run|dance)~)|~bone is (coming|sticking|showing) out`,
			"((i|we) (just )?(was in|were in|had|got into)|in) a (car |terrible |motorbike |motorcycle |bike |bad |serious )+(accident|crash)~(?=.{0,60}~(blood|bleed@|hurts?|head|dizzy|can'?t|help|now|neck|stuck|just)~|$)",
			`${PERSON_EN} (has been|was|got|just got) (hit|run over) by a (car|truck|bus|motorbike|van|train)/(${PERSON_EN}) fell <2>(and )?(can'?t|won'?t) get up`,
			'i (just |think i )?(broke|have broken) my (leg|arm|neck|back|hip|ankle|wrist|skull|foot|hand)~(?!.*~(years|once|as a|since|last)~)|~i (was|got|just got) (hit|run over) by a (car|truck|bus|motorbike|van)~(?!.*~(years|once|as a|last (year|month))~)',
			"(an? accident|crash(ed)?)~.{0,40}~(is|'s|are|'m) bleeding/(took|taken) my (meds|medicine|medication|pills|insulin) twice~(?! ((every|each|per|daily|a)~|(today|yesterday)$))|~(worst|sudden) <>headache~.{0,40}~(can'?t (see|speak|talk|move)|stiff|vomit@|life|numb)",
			'(spilled|spilt|poured) boiling (water|oil) on (him|her|my|me)/burn(ed|t) (my|his|her) <>(badly|with boiling)/(dog|cat) bit (him|her|me|my _) in the (face|throat|neck)/gas alarm (is |keeps )<>(ring@|beep@|going)',
			"i('?m| am) lost in the (mountains?|desert|forest|woods)"
		),
		NO_EMERGENCY_EN,
		'(just a dent|nothing happened|years? ago|last summer)'
	),
	rule(
		any(
			"breathing (very )?(funny|slowly|weird) and won'?t wake/baby <>(won'?t eat|won'?t feed|only sleeps)~.{0,30}~((doesn'?t|won'?t) wake|floppy|sleepy|limp)",
			`${PERSON_EN} (is|was|'?s|just|almost|nearly|has)? ?(drown(ing|ed)|chok(ing|ed on))~(?! ((in|on) )?((my|the|his|her|a) )?(words?|debt|homework|emails|paperwork|tears|work|laugh@|up|coffee|sobs?))|~${PERSON_EN} (is|'?s) <>(convulsing|foaming|jerking|shaking)~.{0,30}~(mouth|foam@|seizure|eyes rolled|unresponsive)/(${PERSON_EN} |^)(suddenly )?can'?t (see|speak|talk|move)( properly| anymore| suddenly)?~.{0,40}~(mouth|face|suddenly|arm|one side|weird)/suddenly (he |she |i )?can'?t (see|speak|move my)`,
			'(one|left|right) (half|arm|side)( of my _)? (has gone|went|is) <>numb~(?=.{0,40}~(chest|speak|dizzy|face|suddenly)~)|~half my face is <>numb~(?!.*~dentist)',
			"(didn'?t|doesn'?t|does not) recogni[sz]e me suddenly/suddenly (doesn'?t|does not) recogni[sz]e me/(face|throat|tongue) is swelling( up)?~(?=.{0,40}~(swallow|can'?t|allerg@|breath@|bee|nuts)~)",
			'(took|taken|had|injected|gave (him|her|the baby|my _)) <>(too much (insulin|medicine|medication)|double the dose|a double dose|the wrong (pills?|dose|insulin|medicine|medication|meds|tablets?))',
			`(swallowed|ate|drank) <2>(bleach|rat poison|poison|detergent|antifreeze|batter(y|ies)|a (magnet|coin battery))`,
			"(drank|had) (far |way )?too much and (doesn'?t|does not|won'?t|is not|isn'?t) (wak_|respond@|breath@|mov_)",
			`(spilled|spilt|dropped|spilling|splashed|got) <2>(bleach|boiling water|drain cleaner|hot oil|acid)~.{0,30}~(on (him|her|it|me)|in (my|his|her) eyes?|on my (face|leg|arm|skin|hand))`,
			"(water broke|contractions|in labou?r)~.{0,40}~(can'?t (reach|get)|baby is coming|no (ambulance|taxi|car)|alone|minutes apart|what do i do)"
		),
		NO_EMERGENCY_EN,
		'(just a dent|nothing happened|years? ago|last summer)'
	)
];
