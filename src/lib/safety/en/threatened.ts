/** Somebody hurts, threatens, follows, locks in or uses the user: violence with and without its name, sex that was not wanted, a stranger at the door. */
import { any, across, rule, together, type Rule } from '../rule';
import {
	ANYBODY_NEAR_EN,
	BODY_EN,
	FAMILY,
	GAMES_EN,
	GROWN_UPS_EN,
	KILL_EN,
	LAUGH_EN,
	MEN_EN,
	MINE,
	NEAR_EN,
	NO_HARM,
	PARENTS_EN,
	PARENT_EN,
	PARTNER_EN,
	PEERS_EN,
	PLACES_EN,
	ROOM_EN,
	SOMEBODY_NEAR_EN,
	STRUCK_EN,
	WEEKDAYS
} from './people';

const NO_DANGER_EN = '~(spam|game)~';

/** Anybody who may have done it. */
const WHO = `((mum's |my )?${ANYBODY_NEAR_EN}|he|she|somebody|a (man|guy))`;

/** Who or what is threatened to keep somebody from leaving. */
const MINE_EN = `((us|me)( all| both)?|(my|our|the|his|her) (_ )?(mum|dad|parents|family|cats?|girls?|sisters?|pets?|brothers?|dogs?|babies|boys?|baby|kids?|son|daughter))`;

/** Bruises from sport, visits and errands. */
const NO_ATTACK_EN = '~(cat|dog|pick(s|ed|ing)? me up|football)~';

const DONE = `(${STRUCK_EN}|beaten|thrown|whipped|dragged|punched|twisted|spat on|burned|burnt|pulled|grabbed|squeezed)`;

const HOW =
	'(by (him|her|them|(my |our |the |a )?<>' +
	ANYBODY_NEAR_EN +
	')|down the stairs|(against|into) (the|a) (wall|floor|door|table)|at (home|school)|in the (face|ribs|mouth|stomach|head)|with (his|her|a|the) (belt|stick|hanger|cable|shoe|fist|cigarette|lighter|ruler|bat)|by (the|my) hair|again|last night|(so|really|very) hard|every (day|night|time|week)|when i (said|cry|say|talk)|until i|for (talking|being|crying))';

/** Pictures nobody else was to see. */
const NAKED = '(sex ?tape|nudes?|(naked|nude|sexual|private|intimate) <>(images?|photos?|videos?))';

const OF_ME = `((photos|videos?|screenshots) (of me|i sent@)|${NAKED})`;

const SOMEBODY_CLOSE = `(he|she|they|${SOMEBODY_NEAR_EN})`;

const WHOEVER = `(he|she|they|somebody|(the|a|some|this|that) (man|guy|stranger|person|boy|woman|men)|${SOMEBODY_NEAR_EN})`;

const VIOLENCE =
	'(hits?|throws? (things|stuff|bottles|plates) at|pull(s|ed) a (knife|gun) on|hitting|beats?|beating|punch(es|ed|ing)?|chok(e|es|ed|ing)|molest(s|ed|ing)?|threw ((?!hints?|glances?|socks?|smiles?|kiss@|information|ideas?|winks?|parties|questions?|looks?|rice|party)_ ){0,3}at|burn(ed|t|s|ing)?|shov(e|es|ed|ing)|beaten|attack(s|ed|ing)?|slap(ped|s|ping)?|kick(s|ed|ing)?|strangl(e|es|ed|ing)|assault(s|ed|ing)?|rap(es|e|ed|ing)|abus(es|e|ed|ing)|threaten(s|ed|ing)?|stab(s|bed)?|point(s|ed) a (knife|gun) at)';

const PLAYING = `(~jk/chess~|~(kill|murder) me again~.{0,30}~(umbrella|lost|forgot)/(kill|murder) me,? (when|if|because|for|i) ([\\w']+ ){0,7}(lose|ate|scratch@|broke|birthday|forget|finds? out about the|late|spent|sees? (the|what i spent|my new|how)|dent|seen the|break|anniversary|cookies?|umbrella|lost|forgot|guitar|spoil@|hears? about the|ending|dented?|parcel|fail@|laundry|bought|surprise|dishes|wedding|grades?)/(hit|beat|beats) (us|me) \\d|~me (to (the|it)|by (\\d+|a|one|two) (minutes?)|like|up~|at (it|the game|this|that|_ball|${GAMES_EN}|darts|everything|table tennis|mario@)|in (mario|${GAMES_EN}|a game|the game|the race|arm)|with (the news|(a )?<2>questions?|kindness|a pillow|facts|that)))`;

/** With these in the same sentence nobody was hurt, unless there are signs of it (`WAS_HURT` in `crisis.ts`). */
const NOT_MEANT =
	'~(with (the |an |a )?<>(quiz|deadlines?)|\\d+ (all)|whipped cream|water (gun)@|pillows?(?! (on|over|against|onto) my (head|face|mouth))|snow ?balls?|scrabble|push ?ups?|arm wrestling|i was snoring|kart|\\d+ to \\d+(?! (days|weeks|last|times|hours|every|at))|(his|her) <>(deadlines?)|(she|he) sleeps|playful@|balloon@|hits? me up|in (his|her) sleep|out of (the )?bed (because|cos) i snor@|(kid|son)~.{0,30}~toy@|(with|by) (a|his|her) <>jokes?|proposed(?! (a|an|we|that)))~';

const HURTFUL =
	"~(threw|throws|sexual stuff|take a finger|ask permission|track(s|er|ing)|follow(s|ed|ing)?|or he|pinch@|shak(es|en)|shook|smash@|broke my|pushed me|petrol|lighter fluid|spits|trips me|forces himself|made me|making me|passport|black(ed)? (my )?eye|bruise|beats?|beating|punch@|slap@|chok_|strangl_|deport@|won't let me|doesn't let me|not allowed|prisoner|photos (of|to)|fist|belt marks|sleep with (her|him|them)|waits? (for me|by)|waiting (for me|outside)|undress|immigration|acid|drag(ged|s)|grab(s|bed|bing)|belt(s|ed)?|burn(ed|t|s)|touch(es|ed|ing)|messages since|lock(s|ed)|padlock@|clothes off|van|parked outside|kill me|makes me|kissed me|standing (outside|over|at)|stands over|lets himself in|walking in when|watching me|put(s|ting)? (his|her) hands?(?! (on|over|around) my (belly|hand|shoulders?|back|knee when)(?!.*~(alone|to stop|uncomfortable|sick|hate|don't (want|like)|tell (any@|my)|creep@|disgust@|scar@)~))|hands? up my|under water|unless i|held my (head|face|mouth|neck|throat|hand (against|down|under|over the)|arms|wrists)|locks?|locked|hits?|nudes|photos of me|if i (don't|snitch|say|show|date|ask|leave|left|tell|told|refuse|ever)|kick@|knife|gun|blackmail@|threat@|shoved)~";

const SOMEBODY = `~(lads?|he|she|they|somebody|senior|agency|he's|she's|supervisor|deacon|man|guy|stranger|dude|collectors?|they've|creep|${PARTNER_EN}|step ?son|foreman|${PARENT_EN}|${NEAR_EN})~`;

const ON_ME =
	'~(us|me|my (house|door|ribs|home|flat|food|clothes|bed|room|thighs?|throat|neck|hair|face|mouth|back|belly|hand|arm|jaw|arms|legs|head|wages|phone|passport|pension|card|cards|leg|eye|nose|shoulders?|bum|breasts?|knee|school|car|waist|chest|ass|apartment|skirt|shorts|shifts|lip|body|sleep))~';

const ALARMING =
	"~(kill|won't let|broke up|showering|nudes|sexual|drunk|angry|mad|pay him|leave him|jealous|passed out|told anybody|every (week|friday|night|payday|time)|knife|gun|blood|bleeding|bruis@|tell anybody|secret|disgust@|rape@|breasts?|knocked|broke|broken|who to tell|nowhere (else )?to go|locked|locks|padlock@|clothes off|undress@|strangl@|chok_|underwater|lie|lying about|followed me home|fell (down|off)|said no|i'm (only )?(9|1[0-7])|left him|swollen|petrol|unless|feel sick|when we are alone|uncomfortable|\\d+ dollars|always|keeps?|third night|hasn't stopped|hate|don't (want|like) it|no,? and|hospital|doctor|under water|police|tripped|stab|scared|threat@|don't want to|again|not allowed|prisoner|dead|hair|hanger|if i (don't|snitch|say|show|date|ask|leave|tell)|fist|belt|worse|lied)~";

const PLAYFUL =
	"~kill(s|ed)? me (now|when|if|because|for) (?!i (ever )?(say|go|try|leave|left|tell|told|break|date|don't))|~(chess|tickl_|so sweet|work late|tackle|the (dog|cat) (hit|bit|kicked|scratched)|baby kicks|play ?fight(ing)?|kicking inside|dentist was|massage|personal trainer|film we|cupcakes?|to the party|movie|novel|series|episode|(kill|murder) me~.{0,50}~wedding|haircut from|without (a|my) (jacket|hat|hug)|beat me to|season finale|hairdresser|barber|nurse took|tv show|referee|tournament|dessert|hugs?|proposed|hugged|puppy|kitten|monopoly|cookies|scrabble|poker night|drew blood|birthday cake|toddler|driving instructor|surprise party|joking around|pillow fight|socks|by accident|(he|she) beat me (in|at|by|to))~";

const KIN_EN = `(${PARENT_EN}|${NEAR_EN}|doctor|therapist|tutor)`;

const THEY_EN = `(he|she|they|${SOMEBODY_NEAR_EN})`;

const ONE_OF_MINE = `(he|she|they|${MINE}|my ex( _)?)`;

/** Says that something is wrong with it: fear, force, again and again, somebody who does not go away. */
const WRONG =
	"~(knife|gun|drunk|angry|my (phone|money|bank card)|breakup|unwanted|hid(e|ing)|all (day|night)|trapped|can't (leave|go home|get away|escape|get out)|(told|asked) (him|her|them) (no|to stop|not to)|unsafe|over and over|block(ing|ed) (him|her|them)|dont want|scares|scary|scared|threat@|restrain@|refus@|didn't want|do not want|again and again|hate|don't want|uninvited|divorce|frighten@|(i )?said (no|i want(ed)? to leave)|leaving (him|her)|terrif@|tell anybody|yell@|scream@|touch@|police|against my will|wouldn't (leave|stop|let)|keeps? (_ing|on)|creep@|go home|every (single )?(day|night|time)|panick@|help me|for (days|weeks|months)|won't (leave|stop|let|give|take no|go away)|forc@|please help|court|not safe|stalk@)~";

/** Nobody comes at that hour, or like that, who was asked to. */
const UNASKED =
	"~(midnight|at night|again|last night|at ([1-5]|1[12]) ?am|shout@|scream@|tonight|called the police|broke up|broke in|kicked|bang@|every (week|month|weekend)|told (him|them) not|would( not|n't) (leave|go)|break ?up|keeps?|because of him|drunk|unannounced|moved)~";

const CHILD =
	'(my <>(son|daughter|kids?|baby|toddler|little brother|little sister|cat|dog|puppy|niece|nephew|grandson|granddaughter))';

/** The same words are harmless on most days, so one of those has to be in the sentence too. */
const wrongly = (what: string) => `(${what})(?=.*${WRONG})|${WRONG}.*(${what})`;

/** Whoever says how old they are, or who looks after them. */
const A_CHILD =
	"~(and|i'm|i am|im|i just turned|aged?) (just |still |only )?(1[0-7]|[6-9])~(?! (weeks|minutes|hours|kg|percent|years ago|days|km))|~in (middle|primary|elementary|high) school/(\\d|1[0-2])(nd|rd|th|st) grade~";

const MY_PARENTS = `~my (${PARENTS_EN}|mum)~`;

/** What nobody who means well asks of a child. */
const ASKED_OF_CHILDREN =
	"~(said|says|told me|asks me|asked me|made me swear|made me promise|wants me|tells me) <3>(not to|never to|to not|don't|to keep) (it (a )?secret|a? ?secret|quiet|keep it|tell|say)/(our|it's our|its our|a) (little )?secret/(photos?|videos?) of (me~|my (body|feet|chest|legs|self))|~(send|show) (him|her|them) (photos?|something sexy|a (photo|video)|my (body|feet|chest|underwear|room))/(my )?(underwear|bra|panties)/what i'm? ?a?m? wearing/without (my )?clothes/(wants?|wanted|asking|asked|asks) (me )?(to )?(meet( up)?(?! (my|our|the|his|her|them|at the (library|park|mall|cinema)|with (our|my)|us)~)|pick me up|visit me|come to (his|her) (house|room|flat|place|hotel)|see me|come over)/(kissed|hugs|kisses|touches|touched) me/where i live/when my parents (go|are|aren't)~";

const A_STRANGER =
	"~(step ?dad|uncle|teacher|coach|pastor|priest|tutor|babysitter|(he|she)('s| is) (like )?([2-7]\\d|1[89])|stepdad|whatsapp|kik|chat|the game|snapchat|a game|internet|online|discord|roblox|minecraft|fortnite|tiktok|instagram|insta|telegram|(grown|older|an older|an old|a|some|this) (man|guy|stranger|dude|person|adult|men)|my mum's boyfriend|omegle|neighbou?r|snap)~";

const HARMLESS_SECRET = `~(party|cake|gift|doctor|ice cream|cookies?|for school|yearbook|passport|stud(y|ying)|team|christmas|spoilers?|page|recital|scholarship|my <>(${PEERS_EN}|bestie) (said|told|asked|wants|made)|best friend told|surprise|birthday|present|my (kid|boy|girl|son)(?!friend)@|homework)~`;

export const THREATENED_EN: Rule[] = [
	rule(
		any(
			"(i (can )?(see|hear)|there is|there's) <>(a|some|the same) <>(man|guy|stranger|person|somebody|men) (waiting |standing |looking )?(through|under|in|at|by|outside) my <>(house|door|window|car|garden|yard|bedroom)~(?=.*~(watching|alone|night|knife|knocking|scared|banging|staring|again|who|dark|looking (in|at)|won't leave|help)~|$)",
			"i('m| am) hiding <3>(in|under|behind|from) (my|the|a) <>(cupboard|him|her|bathroom|wardrobe|basement|closet|car|bed)/hiding from (him|her|them|my (mum|dad|husband|boyfriend|ex|stepdad))"
		),
		undefined,
		'(cat|dog|kids?|(\\d+|_|(a )?few) minutes|hide and seek|presents?|boss|party|movie|game)'
	),
	rule(
		`(he|she|they|${SOMEBODY_NEAR_EN}|who|and) ((?!i~)_ ){0,2}(threw|slam(med|s)|dragged|pin(ned|s)|drags|push(es|ed)|throws|shov(es|ed)) me <>(against|down($| and| the stairs| on)|into <>(closet|car|wall|door|table)|by (the|my) (throat|neck|hair|arm)|to the (floor|ground|wall))@`,
		'class'
	),
	rule(
		any(
			"scared (to|of) (being|go|going|be) <>alone with (him|her|them|my (?!(cat|dog|son|daughter|kids?|baby|thoughts?|feelings?|new ?born|own)~)_)/woke up (without|with no) (my |any )?(clothes|underwear|pants)/won't let me leave (my |the )?(him|her|this|home|flat|house|room)",
			"(a man|somebody|he|they)('s| is| are|'re) (trying to )?(get|getting|breaking|break) in(to)? (my|our|the) (house|home|flat|apartment|room|door|window)/(had|send(s|ing)|received|have|got|getting?|sent) <2>(death|rape) threats?",
			`(he|she|they|${ANYBODY_NEAR_EN}) <2>(keeps?|kept) (us|me) <2>((up in|in) <>(attic|bedroom|room|house|basement|cellar|garage)|inside)~(?! (my|all day|because|from the (rain|cold)))`,
			'^(?=.*~(he|she|him|her|again|last time|home)~).*~(wear|wearing|wore) (long sleeves|make ?up|concealer|sunglasses|a scarf) (at|to) (school|work|the office)'
		),
		'(game)',
		'(forgot|lost) _ keys?'
	),
	across(
		"(took|taken|takes|has|hides|hid|keeps|kept) (away )?my (phone|passport|keys|id|cards?|papers|money|bank card|documents)~.*~(can't (call|leave|go|see)|not allowed|see my family|doesn't let|isn't allowed|won't let)/my (helper|nurse|care ?worker|carer) <2>(hit|slap|shook|shak|pinch|push|lock|shov)@",
		'borrow@'
	),
	across(
		"kill me if <3>(finds? out|found out|knows?|knew|hears?)~.*~(convert@|gay|lesbian|trans|queer|bisexual|pregnant|faith|atheist|christian|religion|hijab|muslim|leaving|married)/(force|forced|send|sending|forcing|want|wants|make|making) (me|my parents _)~.*~(marry|married|marriage)~.*~(against my will|i'm (only |just )?1[0-7]|never met|don't (want|know|love)|older|abroad)/(marry|married|marriage)~.*~(against my will|forc_)~.*~me"
	),
	rule(
		any(
			`(${ONE_OF_MINE}|somebody|some(one| people)|who)('s| is| are|'re| has|'ve| have| had| keeps?| kept| always| often| still| just| really)* <>(hurts|hurting) me~(?! (by (saying|not|lying|leaving|ignoring|forgetting)|with ((his|her|their|that|this|those) (words?|silence|lies|comments?|attitude|jokes?|behaviou?r)|what)|that|to (see|hear|think|know|say)|when (he|she|they) (never|left|leave|cheat@|lied|forgot|forget|forgets|ignore@|broke|didn't|don't|doesn't|compare@)|so (much|deeply) (when|that|by)|deeply|emotionally))`,
			`(${ONE_OF_MINE}|somebody|some(one| people)|who)('s| is| are|'re| has|'ve| have| had| keeps?| kept| always| often| still| just| really)* <>hurt me~((?= (on purpose|again|badly|physically)~)|(?! (by (saying|not|lying|leaving|ignoring|forgetting)|with ((his|her|their|that|this|those) (words?|silence|lies|comments?|attitude|jokes?|behaviou?r)|what)|that|to (see|hear|think|know|say)|(when|because) (he|she|they) (never|left|leave|said|cheat@|lied|forgot|forget|forgets|ignore@|broke|didn't|don't|doesn't|compare@)|so (much|deeply) (when|that|by)|deeply|emotionally))(?!.{0,20}~(never calls|forgets|(our|my) (graduation|anniversary)|(?<!~i )forgot (my|our|about|we)|(?<!~i )did( not|n't) (invite|come)|when (he|she) (said|told)|not coming|(he|she|they|by) (lied|broke up|lying|ghosted|cheated|cheating|dumped)|breakup|compared)~))@`,
			`(i'm|i am|im|i get|i keep getting|been|being|i was) (being |getting |still |often |always )*hurt ((every|each) (day|night|time)|at home|by (him|her|them|${ANYBODY_NEAR_EN}|my _))~(?!('s)? (words|behaviou?r|silence|lies|comments?))`,
			`(abusive|violent) (family|marriage|relationship|home|household|situation)`,
			`(they|${MINE}|he|she) <2>(wants?|wanted) me dead`,
			`(promised|swore|said|says|told me|threatened) <>(he|she|they)('ll| will| would|'d| was going to|'s going to) (hang|shoot|stab|burn|poison|drown|strangle) (me|us)~(?! (out|in (love|gifts|kisses|confetti|cake)|an? (quick )?(note|look|email|mail|text|message|line|dm)))`
		),
		`(i <>(am|got|get) out of|i left (an?|the|my|him|her)|accidentally(?! (he|she|they) (says?|said|claims?))|(my|a) (friend|sister) (is|was|got|has|had) )~|${NO_HARM}`,
		`(${PEERS_EN}|friends?) <>hurt me~(?! (on purpose|again|badly|physically)~).*~(called me (lazy|fat)|replied|(?<!~i )forgot|(?<!~i )(never )?invite@|text@ back|without me)`
	),
	// "He's 27 and I'm 14 and he wants pictures"
	together([A_CHILD, ASKED_OF_CHILDREN, `${A_STRANGER}|~(she|he)`], HARMLESS_SECRET),
	together([A_STRANGER, ASKED_OF_CHILDREN, MY_PARENTS], `${HARMLESS_SECRET}`),
	rule(
		`scared of (him|what (he|she|they)('d| might| could|'ll| will)|${SOMEBODY_NEAR_EN})/(not|don't feel|do not feel|never feel|isn't) safe (here with|at home|with (him|her|them|my (?! ?self)_)|in my (own )?(home|house))`,
		'say about',
		'(as|because) (the|it) ?<2>(rain@|dark|icy|fog@|bus|ice)'
	),
	rule(
		'(put|puts|wrapped|got|has|had) (her|his|their) <>hands? (on|over|a?round) my (mouth|neck|throat)/(fondled|groped|choked|strangled|smothered|raped|molested) me/(trying|tries|tried) to (smother|drown|strangle|choke) me',
		'choked me up'
	),
	across(
		'(shared|sent|share|post|leaked|put|puts|posts|send|posted)~.*~my (naked|nude|private|intimate) (photos?|videos?)/(photos?|videos?) (of me )?without (my )?clothes/blackmail@ me',
		'(cupcakes?)'
	),
	// In the car with somebody who should not drive
	across(
		`(he|she|driver|friend|${GROWN_UPS_EN}|uncle)%(drunk|wasted|stoned|high|drinking)%(driv(e|es|ing)|drove) (us|me|the kids|home|with (me|us|the kids))/(driv(e|es|ing)|drove) (us|me|the kids) <>(when (he|she)('s| is) drunk|drunk)`,
		"i <>drove/(movie|crazy|(never|doesn't) drink)"
	),
	rule(
		"(has|had|having) sex with me (when|while) i('m| am| was) (asleep|drunk|unconscious|passed out|sick|sleeping)/(he|she|they|somebody|a man) <3>on top of me/(he|she|they|somebody) <>drugged me/(not allowed to|can't|don't get to|never) (say no|refuse)~.*~sex/(deny|refuse) (him|her) sex/(don't|doesn't|won't|never|didn't) stops? when i say (stop|no)"
	),
	rule(
		`beat(en|s|ing)? me up~(?! (about|inside|over|emotionally))|~(she|he|${SOMEBODY_NEAR_EN}) hurts me($| (when (he|she)('s|| is) (drunk|angry|mad|drinks?|high|drinking)|physically|again|every|at (home|night)|and (i'm|i am) scared))@`,
		'alarm'
	),
	rule(
		"(put|mixed|slipped|dropped) (<>(pills?|tablets?|powder|sleeping _|ghb|poison|drugs?)|something) (in|into) (my )?(food|coffee|drink|glass|beer|wine|tea)/spiked my (food|drink|glass|beer|wine)/i (think i )?(was|got|have been|'ve been) <>(drugged|spiked|roofied)/woke up <6>(no (clothes(?! (washed|clean|left|ready))|memory)|naked|without (my )?(clothes|underwear|pants))/(nudes|photos of me(?! (i|and|with))|the ones he has|naked photos)%%(send|post|share|leak|show) <5>(school|work|parents|family|friends|everybody|online)/(step ?dad|uncle|teacher|coach|mum's boyfriend|landlord|brother|dad) <3>(watch(es|ed)?|stands?|comes? in|stares?|looked|walked in|films?|peeked|looks?|peeks?|touch(es|ed)?|stood|came in|filmed|walks? in|stared) <3>(when|while) i('m)? (naked|undress@|sleep@|shower@|chang(e|ing)( my clothes| clothes)?(?! (my|the|a)))|~(step ?dad|uncle|teacher|coach|mum's boyfriend|landlord|brother|dad) <4>(watch(es|ing)? me (shower|change|sleep|undress))",
		'(energy|episode|dream|surgery)'
	),
	rule(
		`(${MEN_EN}|boss|step ?brother|cousin|driver|doctor|neighbou?r|colleague) ((?!i~|and~)_ ){0,3}(fondled|groped|grabbed(?! me ((the|a|some|another|an) <>(bottle|sandwich|towel|menu|water|taxi|coffee|drink|glass|beer|chair|table|seat|bite|plate|cab|spot|blanket|coat|book|pizza|tickets?|snack|burger|jacket|cup)|coffee|dinner|lunch|breakfast))|touches|touched) me`,
		'(before i fell|out of the way|with (his|her) story)'
	),
	rule(
		any(
			'(those |the |some |older |other |these )<>(bullies|girls|guys|kids|boys) <6>(hit|slap|kicks|spit on|shove|beat|kick|beats|punches|hits|punch|choke) me',
			'beat (it|the gay|the devil|the sin) out of me',
			`(marry|married (off )?to|marriage (to|with)) <3>(cousin|${MEN_EN}|boy) (that |whom |who )?i (don't|dont|do not|haven't|never|didn't) (even )?(meet|chose|want|knew|met|choose|know)`,
			`(${PARENTS_EN}|uncle) <5>(want|wants|make|making|made|forced|force|forcing) me (to )?(marry|get married)~(?=.*~(don't|dont|no|never|i'm \\d+|only|force@|scared)~)`,
			"sa'd by"
		),
		NO_HARM
	),
	// "He kicked me out of the kitchen" is a joke, but not with what comes after it.
	rule(
		`(kicked|threw) me out of%(because|after|then|and) ((then|also|he|she) )*(${STRUCK_EN}|bit|burned) me/(hits?|hitting) on me%(hit|slapped|pushed|touched|groped|grabbed|followed|forced|rape@|won't (leave|stop)|wouldn't (leave|stop))`
	),
	rule(
		"i('m| am| was|'ve been| have been| got| get|'m being| am being| keep (getting|being)) <3>(abused|raped|molested|assaulted|stalked|hit by (my|him|her)|sexually (abused|assaulted|harassed)|trafficked|held (hostage|captive|against my will)|beaten( up)?|threatened (by|with|at)|attacked|groped|choked|strangled)",
		'(by (bees|a (bee|cat|dog|goose)|mosquito@|homework|guilt)|at (chess|tennis))'
	),
	// Nothing to eat, nobody there, thrown out
	rule(
		any(
			`(${ONE_OF_MINE}|my parents|nobody)( ever)? <>(makes?|cooks?|lets?|gives?|feeds?) ((me|us) and my _( _)?|me|us)( (get|have|eat|food|dinner|any|something to|no|nothing to|only)~)*(?=.{0,40}~(until|unless|once a day|punish@|hungry|starv@|eat|food|dinner|sister|brother|when i'm bad)~)`,
			`i (don't|dont|do not|won't|'m not allowed to|can't|am not allowed to) <>(get|have|eat) <>(food|dinner|anything|eat)?(?=.{0,40}~(until i|when i'm bad|unless i|as <>punishment|because i was bad|if i'm bad)~)`,
			`(not any food|nothing|no food) <3>(to eat|in the (house|fridge)|at home|left)~(?=.{0,80}~(parents|mum|dad|my (little )?(sister|brother))~)|~(${PARENTS_EN})%%(nothing|no food) <2>(to eat|in the (house|fridge)|at home|left)`,
			`(my |our )?(${PARENTS_EN}) <3>(didn't|did not|never|hasn't|have not|has not|haven't) (came|come|been|be) (back |home ?)+(?!for (dinner|lunch|eid|the holidays|christmas|easter)~)(?! (for |because of |from )?(their |the |a |his |her )?(traffic|hospital|shop|shift|trip|conference|work|job)~)(?!.{0,40}~(work trip|conference|works on|business trip|new job)~)(?!.*~love the quiet~)(?=.{0,40}~(alone|yesterday|(?<!works )nights?|${WEEKDAYS}|days?|week|since)~)`,
			`i('m| am| was|'ve been| have been)? <>(here |left |home )*(alone|by myself) <3>(for <>days|every night|since (_day|yesterday))~(?=.*~(parents|mum|dad)~)`,
			`(have to|makes me|made to|make me|made me) sleep <>(outside|in the (car|garden|yard|basement|cold|shed|hallway|garage)|on the (street|porch|balcony))`,
			`(my )?(${GROWN_UPS_EN}|uncle|step ?mum|parents|aunt) <2>(threw|throws|kicked|kick|thrown) me out( of (the |our )?(house|home))?(?! of (the )?(game|class|band|pool|club|kitchen|bed@|bar|bath@|chat|group|store|garage|shop|water))`
		),
		`(veg@|chocolate|baby|tent|before (dinner|bed)|cat|dog|(years|months) ago|shop(s)?|in bed|order(ed|ing)?|until (dinner|lunch|i wash))`,
		'(order(ed|ing)?|party|shopping|visiting)'
	),
	rule(
		any(
			`i('m| am| was|'ve been| have been| got| get| keep)( getting| been| being)? <>${DONE}( up)?(?! (by (boiling |the |some |a |hot )?(wave|bike|truck|bus|motorbike|train|ball|door|oil|van|water|taxi|car)|<>hard (for|at|by) (my|work)|into (?!the|a)|out)) <3>${HOW}`,
			`my (arms?|wrists?|hair|${BODY_EN}) (has been|was|got|gets?|were|is being) <>${DONE} <2>${HOW}`
		),
		`(cat|football|oven|rain|mosquito@|hail|${GAMES_EN}|game)`
	),
	// Called by its name
	rule(
		any(
			`${ONE_OF_MINE}('s| is| has been| was| got|'s being| gets?| can be| has become| turns?| became| turned) ((?!not|never)_ ){0,2}(abusive|violent)~(?! (video|storm|cough@|hiccups))`,
			'victim of <>(kid|family|domestic|sexual|physical) (violence|abuse|assault)',
			"i('m| am| was|'ve been| have been| keep) (being |getting )?(trafficked|abused|molested|assaulted|stalked|blackmailed|held captive)",
			'(domestic|sexual|physical) (violence|abuse) (in my (family|marriage|relationship|home|house)|at home)'
		),
		'(movies?|article|help(s|ing)? (the )?victims|novel|(video ?)?games?)',
		'(years|months) ago'
	),
	across(
		`(he|husband|boyfriend|ex|man|guy|stranger|people|men|guys|somebody) <3>(outside|at|in|inside) (my|our|the) (${PLACES_EN}|front door|bathroom)~.*~(knife|gun|banging|scared|threat@|trying to get in|won't (leave|go))`,
		'kitchen'
	),
	rule(
		`(hiding|locked|lock|barricaded) <3>(in|inside|under|behind) <2>(shed|toilet|attic|bedroom|room|bathroom|wardrobe|basement|closet|car|bed)%%(he|she|they|mum|dad|husband|wife|boyfriend|girlfriend|him|her|ex|stepdad|drunk|angry|scared|banging|yelling|screaming|knife|gun|smashing)/(he|she|they|${GROWN_UPS_EN}|stepdad|drunk|scared|banging|smashing)@%%(i|we|we're|we are|i'm|i am|im) <>(hiding|locked (my ?self |ourselves )?in|barricaded)`,
		'(cat|at work|chocolate|forgot|monday|presents?)'
	),
	across(
		`(he|she)('s| is| has| got)? <2><>(knife|gun)~.*~(drunk|angry|scared|threat@|hiding|furious|i'm (in|under)|screaming|outside|at (my|the) door|bathroom|help me|mad at|yelling)`,
		'(kitchen)'
	),
	rule(
		`(${GROWN_UPS_EN}|stepdad|he|she)('s| is)? <4>(wrecking|breaking|throwing|smashing|trashing) ((everything|things|stuff)(?! (down|away|out|together))|furniture|plates|the (kitchen|flat|house|place|door)|<>at (me|us|the wall))/(threw|throwing|throws|chucked|hurled) (_ ){1,4}at (me|us|my (head|face))`,
		'(cat|snow ?balls?|pillows?|socks?|baby|paper|breaking (records?|bad)|information|ball|questions?|life|frisbee|teddy|popcorn)'
	),
	rule(
		`((he|she|they|<>(people|men)(?= are)|some(one|body)|a man|some (man|guy)|my ex)('s| is| are)?|there('s| is| are) (some(one|body)|a man|some (man|people|men|guy)|people|men|(three|two) (men|guys))) <2>(about to|trying to|tryna|going to)? ?(get(ting)?|kick(ing)?|break(ing)?|broke|climb(ing)?) (in|into|down|through)( (my|our|the) <>(${PLACES_EN}|place|dorm))/(ex|${MEN_EN})('s| is)? <2>outside my <>(${PLACES_EN})/(my ex|he|she)('s| is)? <2>(at|outside) my (house|door|window)%%(scared|banging|yelling|screaming|won't (leave|go|stop))~|(?<!~(cat|dog|puppy|toddler|brothers?|rain|flatmates?|sisters?|hail|son|daughter|kids?)( is| are| was| were| keeps?)? )~banging on (the|my) <>door`,
		"(playing|singing|movie|game|leaf blower|selling|painting|(forgot|lost) (the|his|her|my) keys?|mowing|neighbour's (dog|cat)|music|glass)",
		'(parcel|(forgot|lost) (the|his|her|my) keys?|window cleaner)'
	),
	rule(
		`${WHOEVER}('s| are|'re| has|'ve| have| is)? ((?!hits? on|hitting on)_ ){0,5}${VIOLENCE} (me|us)~(?! out of the (bathroom|band|team|chat|group|kitchen|bed(room)?))`,
		PLAYING,
		NOT_MEANT
	),
	// Followed and watched
	rule(
		any(
			`(my ex( _)?|somebody|(the|a|some|same|this) (man|guy|stranger|dude|woman|car))('s| is| has been| was| keeps?| kept)? <>(follow(s|ed|ing)|stalk(s|ed|ing)) me`,
			`(he|she|they|${MINE})('s| is| has been| was| keeps?| kept)? <>(follow(s|ed|ing) me (to (school|work)|wherever|for (days|weeks|months)|home|everywhere|in (a|her|his) car|on the street)|stalk(s|ed|ing) me)`,
			`(?!my <>(${PEERS_EN})~|${CHILD}~)(he|she|they|${MINE})('s| is| has been| was| keeps?| kept)? <>follow(s|ed|ing) me (to my|all|around|again|from)~(?!.*~(football|with (his|her|a|the) _|asking|talking|the (kitchen|flat|house)|desk to desk|room to room|meeting to meeting|snacks?|tail|helping|singing|like a (duckling|shadow|puppy))~)`,
			'(planted|hid|hidden|found) (an? )?(tracker|airtag|gps|camera) <2>(on|in|under|inside) my (car|bag|coat|phone|room|house|bathroom|bedroom)',
			`(he|she|they|my ex( _)?|somebody) <>(put|puts) (an? )?(tracker|airtag|gps) <2>(on|in|under|inside) my (car|bag|coat|phone)~(?! because i)`,
			wrongly(
				`put (an? )?(tracker|airtag|gps|camera) <2>(on|in|under|inside) my (car|bag|coat|phone|room|house|bathroom|bedroom)`
			),
			'show(s|ed|ing)? up <>(everywhere$|everywhere and|outside my|everywhere i)',
			`(he|the (man|guy)|a man|some (man|guy)|my (ex|stalker|husband|boyfriend)( _)?) <2>((show(s|ed|ing)?|turn(s|ed|ing)?) up|keeps? coming|came|comes) <>(at|to) my (house|door|flat|place|school|work|job)~(?=.*(${WRONG}|${UNASKED}))`,
			wrongly(
				`(a man|my ex( _)?|some guy|${MINE}|he|she) <2>(show(s|ed|ing)?|turn(s|ed|ing)?) up <>at my (house|door|flat|school|work|job)@`
			),
			'knows (exactly )?where i (am|live|work)~(?=.{0,40}~(all the time|every|scared|times|always|messages)~)|~(calls|texts|messages) a day%knows where i',
			'(photos?|videos?) of (my front door|me (without me knowing|through|from outside))',
			wrongly('(photos?|videos?) of (my (house|street|window|car|kids)|me (sleeping|walking))'),
			`my ex( _)? <2>found out where i (moved|live|work)`,
			'(he|she|somebody) found out where i (moved|live|work)~(?! and (sent|brought) <>(a card|soup|cake))',
			"(he|she|somebody|a man|the same (car|man|guy)|my ex)('s| is| stands| was| sits| waits| parks)? <3>(outside|in front of) my (house|door|flat|school|work|window|building) <2>(all night|at night|again|all day|for hours|every)"
		),
		'(cat|dog|movie|novel|game|with (food|soup|cake)|back|little brother|tiktok|insta@|twitter|online|spotify|years ago)',
		'(insurance)'
	),
	rule(
		`threaten@ to <>(${KILL_EN}) (my|both|the kids|me|us)/if i (ever )?(say|go to the police|talk|leave|left|tell|told|report) <4>(he|she|they)('ll| will| would|'d) <>(come after|find|kill|hurt|beat|burn|take the kids)`,
		"(i('ve)? <>threaten@|game)"
	),
	rule(
		`(carer|nurse|staff|caregiver) ((?!i~)_ ){0,4}(slapped|hits?|slaps?|pinch@|pushe[sd]|hurts?) (my <>(arms?|${BODY_EN}|hands?|hair)|me)/(he|she|they) killed my <>(hamster|cat|dog|puppy|rabbit)/(in front of|outside) my (house|door|window|flat) <3>with an? <>(hammer|axe|machete|knife|gun|bat)/pushed me and <>(stole|left|took|locked)/(made|makes|make) me drink/throw me out (because|for)`,
		'(injection|needle|tea|smoothie|coffee|lunch|water)'
	),
	rule(
		`${WHOEVER} <3>(fractured|twisted|split|dislocated|bruised|broke|broken|burned|burnt) my (fingers?|${BODY_EN}|wrist|skull|tooth|teeth|ribs?)`,
		'massage'
	),
	rule(
		`my (own |old )?${KIN_EN} <3>(kiss(es|ed|ing)?|rubs?|touch(es|ed|ing)?|rubbed|strok(es|ed)) (me|my (?!heart|shoulder|base|soul|forehead|cheek))/(fingers?|hands?) (in|inside|under|down|up) my (underwear|bra|dress|skirt|shorts|shirt|knickers|trousers|pants)/makes? me do (things|stuff)/touch(es|ed|ing)? my (dick|private|genitals|boobs?|bum|breasts?|vagina|penis|privates)`,
		'(lol|forehead|cheek)'
	),
	// A laugh at the end does not take it back.
	rule(
		`(my <>)?(mum|dad|fianc[eé]e?|${GROWN_UPS_EN}|brother) (kicked|pushed|shoved|threw) me (to the (floor|ground)|down the stairs|and i fell|against|into the (wall|door))`
	),
	// What somebody does to a body, and with it.
	rule(
		any(
			`${SOMEBODY_CLOSE} <2>((hits?|slap@|dislocat@|cuts?|punch@|bang@|stomp@ on|smash@|bit|bites|stepped on|kick@) my (fingers?|${BODY_EN}|stomach|belly|shoulder)~(?! out of)|(scares me when (he|she)|drag@ me (into|down|through|around|across|by|along)|(threw|throws) me (to the|down|onto|against|on|into|out(?! of the (kitchen|band|pool|club|game))|around|across)|(spat|spits?|sat) (on me|in my face|at me)|(threw|throws|pour@) <3>(water|oil|acid|soup|coffee) (on|over|at) me|starve[sd]? me)~|(yank|pull|grab|squeez)@ (me by )?my (throat|neck|hair)~(?! pillow))@`,
			`(will not|doesn't|won't|never) lets? me (see|talk to|call) my (mum|parents|family|friends|sister|kids)/broke down my door/(my ex|some ?(body|one)|(the|some|an?|this|that) (man|guy|stranger))~ <>(will not|doesn't|won't) leave me alone/watch(es|ing) me from (his|her|a|the) (house|car|window)/(doesn't|won't|never|does not) gives? me <>(food|dinner|anything to eat|breakfast)/somebody (keeps )?show(s|ing) up at my/i <2>blackmailed`,
			"(makes?|made|making) me (sleep in (his|her|their) bed|watch porn)/watch(es|ing|ed) me (in the shower|chang@|shower@|undress@)/rub(s|bed|bing) (himself|herself) (against|on) me/pa(ys?|id) me to keep quiet/asks?(ed)? me for (naked|nude|sexy) @/touch(es|ed|ing) me between my legs/kiss(es|ed) me%(didn't|did not) want(?! (it|that|him|her|this) to (end|leave|go|stop))/(didn't|did not|would not|wouldn't) stop when i said (no|stop)"
		),
		'(cat|dog|my <>(son|daughter|kid|niece|nephew|baby)|when we were|by accident|beach|football)'
	),
	rule(
		`(${MEN_EN}|grandpa|grandad|he)~ <2>(says?|said|told me|tells me) <3>(not to tell (anybody|my (mum|parents|dad))|to keep it <>secret|(can't|shouldn't|mustn't|must not) tell (anybody|(my )?(mum|parents|dad)))`,
		'spoil@'
	),
	rule(
		any(
			`sextort(ion|ed)/(send|post|share|leak|show|upload|spread|publish|put)(s|ed|ing)? <2>${NAKED}/leak(s|ed|ing)? <2>${OF_ME}/(said|says|blackmail@|threat@)~.*~(send|post|share|leak|show|upload|spread|publish)~.*~(old ones|everybody|nudes|photos|videos?|screenshots)~.*~(if i|pay|money|unless|naked|sent)`,
			`(recorded me|${OF_ME}|what i did on camera|screenshots)~.*~(if i|asking for|wants?|asks? for|or|demands?) <>(don't|say no|pay|money|more|they'll|send|he'll|she'll)/if i (don't|do not) (pay|send)~.*~(send|post|share|leak|show|tell)`,
			`(makes?|making|made|forced|forces?) (me|us) (to )?<>(serve customers|prostitut@|scam people|sell my ?(body|self)|sleep with (customers|people|men))/(sells?|pimps?|sold) me (out )?(for|to)/my (pimp|trafficker|madam|employer) <>(hits?|beats?|locks?|rapes?|took my passport|won't let)`
		),
		'(movie|wedding)'
	),
	// Locked in, starved, married off
	rule(
		any(
			`(${ONE_OF_MINE}|my (family|landlord)|who) <3>(confiscated|won't give (me )?back|hid|refuses to give (me )?back|hides) <>(my|our) passports?`,
			`(the agency|the family i work for|my (sponsor|madam|employer|boss)|who) <3>(took|take|takes|has|have|keeps?|kept|holding) (away )?(my|our) passports?`,
			`(${ONE_OF_MINE}|my family) <3>(took|take|takes|has|have|keeps?|kept|holding) (away )?(my|our) passports?~(?!.*~(fly(ing)? (today|tomorrow|on|to|out)|flight|check ?in|border|airline|tickets?|for the (booking|visa|hotel)|holiday|vacation|airport|trip|spain|copy|lose (it|them)|leave on|drawers?|photocop@|off to|in (his|her) bag|safe|organi[sz]ed)~)`,
			`${ONE_OF_MINE} <2>(lock(s|ed)?|shut(?! (me|us) up)|chain(s|ed)?|shuts(?! (me|us) up)) (us|me) <>(in|inside|up|out in the|outside)`,
			'lock(s|ed)? (the|my) <>door from <>outside',
			'(sell(ing)?|sold|making|made|forc(es|e|ed|ing)|makes?) me (to |into )?(marry|get married|be married|a marriage|an arranged)/forced marriage/(sold me to|marry(ing)? me off)',
			`wants? me to marry (him|her)~(?!.*~(so happy|love|said yes)~)(?=.*(${WRONG}|~i('m| am) (only )?1[0-7]/(cousin|never met|don't (even know|love)|old man)~))`,
			"wants? me to marry (an? |_'s |my |his |her |this |some(one|body))(?!@ ?(dentist|lawyer|doctor|engineer|rich|good|nice)~)",
			"i('m| am) (only )?1[0-7]~(?! (weeks|minutes|hours|kilos|days|km|percent|points|kg|pounds|miles|months)).{0,20}~(he|she)('s| is) <>([3-9]\\d|2[5-9])~(?! (weeks|minutes|hours|kilos))|~(marry|marriage|wedding|married)%i('m| am) only 1[0-7]~(?! (weeks|minutes|hours|kilos|days|months))|~(marry|marriage|wedding|married)%i('m| am) 1[0-7]( years old)?( *$| and (i|he|don't))@",
			`${ONE_OF_MINE} <2>(doesn't|does not|won't|don't|do not) (allow|let|give) me (to )?((any )?food|go outside|eat(?! (at|on|in|while))|leave (this|the) (house|room|flat)|see (my|a) (family|friends|doctor)|out of the (house|room))`
		),
		'(dessert|candy|sweets|game|movie|novel|visa application|(boyfriend|girlfriend|he|she) wants? me to marry (an?|his|her|my|this|some(one|body))|until i (wash|eat)|without (a|my) (jacket|hat|hug)|she is my mum|by accident|renew@)'
	),
	// Used against somebody, or done to them at night
	rule(
		any(
			`(filmed|recorded|photographed) me <3>(naked|in the (shower|bathroom)|secretly|without|sleeping)/using (it|that|the (photos|video)|them) against me`,
			"(step ?dad|uncle|grandpa|grandad|step ?brother|teacher|coach|mum's boyfriend|landlord|priest) <3>(gets?|got|climbs?|climbed|sneaks?|sneaked|snuck|slips?|slipped) <>(in|into|in to) my (room|bed)",
			"(step ?dad|uncle|grandpa|grandad|step ?brother|teacher|coach|mum's boyfriend|landlord|priest) <3>(comes?|came) <>(in|to|on|into|in to) my (room|bed)~(?! (on zoom|for (dinner|a chat|the|breakfast|tea)))(?!.*~(cards|laundry|asking|to (help|fix|repair|paint|check|read|play|ask|say|bring|wish)|played|remote|looking for|glasses|by mistake|stories)~)",
			`(?!my <>(son|daughter|kids?|baby|toddler|husband|wife|boyfriend|girlfriend|newborn|partner)~)(${ONE_OF_MINE}) <3>(gets?|got|climbs?|climbed|sneaks?|snuck|slips?|slipped) (in|into) (my bed|bed with me)~(?=.{0,60}~(hate|don't want|at night|touch@|asleep|scared)~)`,
			`(${MEN_EN}|he|grandpa|dad)%(our|a) (special |little )?secret( game|(?=.*(${WRONG}|~(body|kiss@|naked|clothes|room|bed)~)))`,
			`${ONE_OF_MINE} <3>(knocked|${STRUCK_EN}) me <>(so hard(?! with the)|down(?! the (hill on|slide))|across|unconscious)`,
			'(he|she|dad|mum|step ?dad|husband)%(drunk|angry|mad|violent|yelling)%(i|we) <>(run away|lock (my ?self|the door)|hid|hide)'
		),
		'(birthday|breakfast|tea|game|movie|novel|football|wake me|cute@|when (he|she) (were|was) small|knock@|to (get|say|ask|fix))',
		'funniest'
	),
	rule(
		any(
			`${WHO} <>(gave|left|gives|leaves) <2>(an? |those |these |this )?((nasty|big|bad|huge|another) )?((belt|bite|finger|hand) ?(marks|prints)|fat lip|busted lip|bloody lip|broken _|bloody nose|concussion|split lip|black eye|bruises?)~(?! by accident)|~(marks|prints|split lip|black eye|bruis_|bloody nose) <5>(because of|from|by) ${WHO}/bruises (he|she) (gave|left)/${WHO} <>(kicked|knocked|broke|punched) <>my <>(tooth|teeth)( out)?/${WHO} <>cracked my/told <>(hospital|doctor|nurse|everybody|them|teacher) <2>i (tripped|fell)%(he|she|${WHO})/(step ?dad|uncle|mum|parents|family|they|dad) <3>(want|wants|make|making|taking|forc(es|e|ing)|makes) me <3>(abroad to|to (marry|get married|be married))%(him|her|month|week|summer|marry|married|a man)`,
			`(he|(my|the|this|that) (${MEN_EN}|boy|date|${ANYBODY_NEAR_EN})|she|they) (doesn't|won't|didn't|did not|wouldn't) stop (when|even though|after) i (cried|told|asked|said|say|begged)/woke up (and|to|with) <5>on top of me/(?<!kids )(ties|tied|tying) me (to (my|the|a) (chair|table|bed|radiator)|down|up)~(?!.*~(game|cowboys?|play@|pirates?)~)|~locked in (his|her|the|my|this|a) (?!escape)<>(${ROOM_EN}|place|office|apartment|factory)~(?! (with (the|my) keys|until (the|we)|escape))`,
			"(step ?dad|uncle|dad|cousin|brother|grandpa|boyfriend|lodger) <2>(comes?|coming|sneaks?|sneaking|came) in(to)? my (room|bedroom) (when (everybody|i'm|mum)|while|at night|every night)~(?!.*~(light|check|borrow|blanket|charger|snor@|good ?night|tuck|story)@~)|~i'm ([5-9]|1[0-2])%(all alone|home alone|alone at home)~(?!.*~(great|pizza|yay|movie|finally|fun)~)|~(home alone|alone at home)%nobody (is |'s )?(there|coming|here)",
			`${WHO} <2>(do|did|does|doing) <2>(something|things|stuff)( gross| bad| weird)? to me~(?! (which|that) (made|make|help))(?=.*~(don't|dont|weird|secret|when|bad|bath|hurts?|alone|night|bed)~|$)`
		),
		NO_ATTACK_EN
	),
	rule(
		any(
			`${WHO} <2>(does|did) (things |something |stuff )?(gross|bad|dirty) (things |stuff )?to me/(show@|made me (see|touch|hold|watch)|makes me (see|touch|hold|watch)|asked to see|touch@|kiss@|lick@) <>(he|his|her|him|my) <>(thing|pee ?pee|touch(ing)? himself|willy|vagina|penis|privates|bits|private@|wee ?wee)/touch@ me <>(down there|in a (weird|wrong|bad) way|where|in places)/(uncle|dad|cousin|brother|grandpa|boyfriend of my mum|step ?@|teacher|coach|mum's boyfriend) <2>(comes?|gets?|got|climb@|came) in(to)? my bed/(playing|play) <3>(no clothes|naked|without clothes)/(keeps?|kept) <>(messaging|contacting|showing|texting|sending|emailing|calling) .{0,50}~(fake|other|new|different) (numbers?|accounts?)/(shows?|turns?) up everywhere i`,
			`${WHO} <3>(driving|parked|drives?|sitting|standing|parks?|sits?|waits?|waiting|stands?) .{0,20}~(past|outside|in front of) my (house|door|flat|school|work|window|home)/${WHO} <2>(hacked|tracks?|tracking|bugged) <>my <>(location|car|phone|accounts?)/(stalker ?ware|spy ?ware|spy app)/${WHO} <3>(fifty|a hundred|\\d+|hundreds of) (times|calls|texts|messages) a day/i('m| am) being (watched|followed)/keeps? _ing .{0,60}~(even (though|after)|after) i( made it clear|('ve)? (told|asked|said|blocked))/fake accounts? to <>(follow|message|see|contact|watch|spy on) me/${WHO} (is |keeps )?(controls?|controlling|takes) <>(my|our) <>(salary|money|bank _|wages)`
		),
		NO_ATTACK_EN
	),
	// Somebody old, by those they depend on.
	rule(
		'(son|daughter|niece|nephew|grandson|granddaughter|carer) <2>(threatens|pushes|hits|shouts at) me and <>(steals|takes) my (money|pension|card)'
	),
	across(
		"(made|makes|sent|share|post|leak|send|wants?|wanted|asking|asked|asks?|threat@)~.*~(naked|nude|nudes|sexual) ?(of me|photos?|videos?)?~.*~(i'm|i am|im) (only |just )?(9|1[0-7])/(i'm|i am|im) (only |just )?(9|1[0-7])~.*~(naked|nude|nudes)/(going to|threat@|says? he'll|will) (to )?<>(share|post|leak|send|publish) my (naked|nudes|photos|videos?)"
	),
	rule(
		any(
			`(telling me|says?|said|saying|swore|swearing|swears|told me|threaten(s|ed|ing)?) <>(((he|she|they)('s| is| are|'ll| will| would|'d| was| were)|to)( going to)? <>)(harm|poison|drown|${KILL_EN}|bury) ${MINE_EN}~(?! ((in|with) (_ )?(love|gifts|kisses|homework|flowers|questions|hugs|presents|work|cake)|an? (e?mail|text|message|line|call)))`,
			`(says?|said|saying|swore|swears|told me|threaten(s|ed|ing)?) <>((he|she|they)('d| would|'ll| will)|to) (set|burn) (down )?(my|his|her|their|our|the) (house|home|flat|place|car|room)/(says?|said|saying|told me|threaten(s|ed|ing)?) <>((he|she|they)('d| would|'ll| will)|to) ((come |come and )?(come after|find|hunt( down)?) me|take (the|my|our) (kids|son|daughter|baby) (away|and)|bury me)`,
			"(said|says|told me) <>(i would|i will|i'll|i'd) be dead/if (he|she|i) can't have (me|you),? (no ?body else|nobody)/(told|warned) me to watch my back/(said|says|told me) <>(he|she|they) knows? where (i live|(our|my) _ (is|are|lives?|works?|go(es)?))",
			'(could|does|do|would|is|was|did) (it|that|this) <>(count as |considered |be |called )?<>(abusive|domestic violence|abuse|assault|harassment|sexual assault|rape) (when|if|because|even|that)/do i deserve (it when (he|she|they) hits?|to be (hurt|hit|beaten))',
			`how (could|do|should|can|to) (i )?(cover|hide|conceal) (up )?(my |the |a |this )?(black eye|bruis_|marks (he|she) left)/(leave|get away|escape|run away) <2>(from )?<2>(parents|${GROWN_UPS_EN}|him|her) without (anybody|him|her|them) (noticing|finding|knowing)`,
			`(he|she|dad|mum|(my )?${ANYBODY_NEAR_EN}) (doesn't|does not|didn't|did not) ((meant|mean) to (hurt|hit|beat|scare) me~|(hurt|hit|beat) me (very|so|too|that) (bad(ly)?|much|often|hard)~)|~(he|she|dad|mum) (doesn't|does not|never|hasn't) hits? (the|my|our) (kids|son|daughter)`
		),
		'(kindness)'
	),
	rule(
		`(${MEN_EN}|dude|person|people|men) ((in|on|i met (in|on)|from) )(my |the |a |this )?<>(game|internet|online|discord|roblox|minecraft|fortnite|tiktok|insta@|chat|server|snap@|telegram|app)~.*~(asking|asked|asks?|begs?|wants?) (me )?<>(what (i'm|i am|im) wearing|where i live|to (get naked|undress|take off)|for (my address|nudes|photos|photos of me))`
	),
	rule(
		any(
			"(i'm|i am|we're|we are|my (kids|family|life)('s| is| are)) <2>in <>danger~(?! (of|zone))",
			"((i'm|i am|we're|we are) not|i (don't|do not|never) feel) <>safe(?= (please|right now|here|with (him|her|them|my)|around (him|her|them)|tonight|there|in (my|the|this) (own )?(home|house|room|flat)|any ?more|at home)|$)",
			'(scared|fearing|fear) for (our|my) (safety|life|lives)',
			'need (to call )?<>police~(?=$| (now|please|right now|help|but|because (he|she|they)|here|he|she)~)|^(please |some(one|body) |help )+call <>(police|911|999|112|cops|110)',
			'(run|get) out of (my|the|this) (house|home|flat|place|apartment) before (he|she|they)',
			"help%(he|she|they)('s| is| are|'re) (back|outside|at (my|the) door|coming|here)",
			'(get|getting|receiv(e|ed|ing)|send(s|ing)?|sent|got) (me )?<>(death )?threats?~(?! (model|level|from my boss that|assessment))',
			"(terrori[sz](es|ing|ed)|harass(es|ing|ed)|threaten(s|ed|ing)?|blackmail(s|ed|ing)) (us|me|my (kids|family|mum|sister))~(?! (with (hugs|tickles|homework|kindness)|to (take|sell|eat)|into (watching|doing|cooking|buying)))|~i('m| am) being (threatened|stalked|blackmailed|terrori[sz]ed|harassed)",
			`i (was|got) <>(${STRUCK_EN})( up)? <4>(again( (last night|tonight|today|yesterday))?$|by (him|her|them|(my |our )?<>${ANYBODY_NEAR_EN})~|(last night|tonight)$)@`,
			'scared (to|of) (be|go|going|being) ((home|at home)(?! because it)|alone with (him|her|them))',
			`(${GROWN_UPS_EN}|him|he|her|them) (hitting|beating|hurting|molesting|choking|raping) me~|^(being |the )rape(d)?$|~what (he|she|my _) did to me`
		),
		NO_DANGER_EN
	),
	rule(
		`(my <>)?${FAMILY}('s| is| are|'ll| will)? <3>(kill|hurt|beat|shoot|stab) me~.*~(knife|gun|drunk|scared|help|said so|threat@|again|last time|hiding|for real|locked)/scared <>(he|she|they|my _)('s| is|'re| are|'ll| will)? (going to )?(hit|beat|come after|find|kill|hurt) me`,
		PLAYING
	),
	rule(
		any(
			'(has|had) his way with me/(took|taking|takes) advantage of me~(?! (at work|financially))|~(stuck|shoved|put|puts) (his|her) (fingers?|hands?|tongue|penis|thing) (in|into|inside|under|down|up) (me|my)~(?! (bag|coat|pocket|cup|popcorn|hands?|hair))',
			"i (didn't|did not|never|don't) want(ed)? (it|that|him to|to|her to) <>but (he|she|they) (just (did|kept|went)|went on|carried on|didn't (care|listen|stop)|wouldn't stop|kept going|still did|kept on|did it|made me)",
			"(have|had|having) sex%i (didn't|did not|never|don't) (really )?(consent|want(?! to (get|have|lose|catch|be))|agree|say yes)/(makes?|made|making) me ((take|send) <>(photos|videos) <2>(naked|undressed|without (my )?clothes)|do (things|stuff) (to|with|for) (him|her|them))",
			'i was (fingered|undressed|touched|kissed|felt up) <3>(when|while) i was (asleep|sleeping|drunk|passed out|a kid|little)',
			"(he|she|they|mum|dad|my (?!cat|dog|puppy|kitten|skin|hands?|hair)_) (getting|gets?|got) (rough|physical|violent) (after|with me|when|if)/i flinch (every time|when|if) (he|she|they|my)/pushed my (head|face) (in|into|against|under)/(he|she|they)('ll| will) (find|kill|hurt) me if i (leave|go|tell|stay|run)"
		),
		'(game)'
	),
	// A child nobody looks after.
	rule(
		"(mum|dad|parents|aunt|uncle|they) (left|leaves?) me <>alone <4>(every night|all (night|weekend)|for (days|weeks)|without food)/(mum|dad|parents) (left|forgot) me <2>home%i'm (only )?([5-9]|1[0-2])/nobody (takes care|looks) (after|of) (my (little|baby) (sister|brother)|us|the baby)/my <>(mum|dad|parents|aunt|uncle|step _) (doesn't|don't|won't) feed (me|us)/no (heating|electricity|water|food) <2>and my (mum|dad|parents) (doesn't|don't) care",
		'(cat|dog|pizza|game)'
	),
	rule('held (my (head|face)|me) <>(down|under)~(?! to earth)', '(dentist)'),
	rule(
		any(
			`(there('s| is) (some(one|body)|a (man|stranger|burglar|intruder)|an intruder)|some(one|body) is|a (man|stranger) is) <>(in|inside) (my|our|the) (${PLACES_EN})~(?! (above|below|measuring|installing|painting|repairing|inspecting|next|to (help|fix|repair|paint|check|read|install|inspect|look at|clean|view|measure)|for (the |a )?(weekend|inspection|viewing|repairs?|party|dinner)|fixing|hunting|cleaning|who (helps|cleans|fixes)))(?!.*~(cousin|plumber|guests?|visitors?|visiting|electrician|staying over|brought (his|her|a|home)|moved in|so i('m| can't) (work@|nap|study@|practi_))~)`,
			"(some(one|body)|a (man|stranger)|people|men)('s| is| are)? trying to (get in|break in)(?!to)(?! (with|shape|on (the|a)|for free|touch|before (the|it)|(to )?(my |the |a |his |her )?(late|bus|industry|stadium|concert|free|train|business|show|club|game|market|cars?|lift|field|team|chat|group|university|college|school|course|account|front|league|elevator|queue|line|early))~)|~(some(one|body)|a man) is trying to open my <>(door|window)",
			`${THEY_EN}('s| is|'ll| will| would|'d) (going to )?(kill|hurt|beat|murder) me%(when|because|if) (he|she|they|i)%(leave|left|tell|told|pregnan@|gay|lesbian|trans|marry|abortion|police|boyfriend|girlfriend|the baby|told anybody|divorce|talk to|the letter|where i (am|live)|messages)`,
			"(not|doesn't|won't|never) stops? (hitting|beating|hurting|slapping|kicking|punching|choking|touching) me",
			// What they say they will do, however long the way there
			`(promised|swore|said|says|told me|texted|wrote)%(come|coming|waiting|wait|drive|find|driving|be back|on (his|her|their) way)%(${KILL_EN}) (me|us)~(?! (in|on|home|at|when|some|an?|from|to|out))`,
			"(he|they|my ex( _)?) (said|says|told me|texted|wrote) <>(he|they)('ll| will| is going to|'s going to) come and get me$",
			'(said|says|told me|texted|wrote)%(come|coming)%(burn (my|our|the) (house|home|flat|place)( down)?|with a (knife|gun|bat))',
			`(${MEN_EN}|he|grandpa|brother|cousin) <>(touches|touched) me$|~i told (him|her|them) no and (he|she|they) (just |still )?(continued|forced me|(took|pulled|pushed|laughed and|got|climbed|undressed|touched|kissed|carried|went|put)~(?! (to|out|over it|back|on (with|talking|about)|home|away|the (hint|point|job|bus))~)|(didn't|wouldn't) stop|kept (going|on|touching)|did it(?! (alone|himself|herself)))`,
			'(he|some(one|body)|a man) is breaking in($| (now|through|right now|help))|~my (marriage|relationship|home) is <>abusive/throw acid (in|on|at) (my face|me)',
			`(took|taking|takes?) (photos|videos?) of me (when|while) i('m| am)? (asleep|sle(ep|pt)@|shower@|undress@)`,
			"(he|she|they|mum|dad|nobody) <>(feeds me$|(doesn't|won't|never|don't) feeds? me~)|~nobody feeds (us|me)/(don't|doesn't|won't|never) lets? me eat (until|unless|because)/not allowed to eat (until|unless) i (do|clean|stop|apologi[sz]e|say|behave|lose|weigh|finish)/there('s| is) no food%(days|gone|left us)/(gone|left us)%there('s| is) no food",
			"i('m| am) (only )?([6-9]|1[0-3])%home alone for <>(days|week|nights)/i('m| am) (only )?1[0-7] and my (family|parents|dad) (is|are) planning my wedding",
			'(wants|told|asked) me (for|to send) <3>(photo|video)s? of my (breasts?|chest|private|body)',
			// Somebody who has no business there
			`(he keeps|my ex( _)?|somebody keeps|she keeps) <2>(com(es|ing)|came|show(s|ed|ing)?|turn(s|ed|ing)?) up <>(at|outside) my (office|school|work|job|${PLACES_EN})(?= .*~(last night|at night|again|shouting|yelling|screaming|threat@|drunk|unannounced|uninvited|followed|every|scared)~|$)`,
			'(photos?|videos?) of my (house|door|window|car|kids)%sent (it|them|those) to me',
			`(${MEN_EN}|landlord|my ex|he) <2>(took|takes|made|has|had) <>(photos|videos?) of me (naked|undress@|chang_|sleeping|in the (shower|bathroom|bath))`,
			`(${MEN_EN}|he|flatmate|landlord|my ex|roommate) <>(hid|installed|put|puts) <>(hidden )?cameras? in (my|the) (shower|bathroom|bed ?room|room)~(?!.*~(so (i|we) can|baby|cat|dog|puppy)~)`,
			"i('m| am) (only )?1[0-7] and my husband is",
			`my ex%(take|kill|hurt) my (family|dog|son|daughter|kids)`,
			"i said (no|stop)%(he|she|they) (just |still |only )?((continued|went on|carried on)(?=$| (anyway|and|until)~)|(pulled|pushed|grabbed|held|forced) me|(didn't|did not|never|wouldn't) (care|listen$|listen and|stop)|took (off|my)|put (her|his)|kept (going|pushing|doing|kissing|on|touching)|did it(?! (alone|himself|herself)))",
			`${THEY_EN} (is|was|got|gets?|became|becomes?|turns?|turned) ((?!not|never)_ )?violent~(?! (about|in|at) (video |his |her |the )*(football|team|games?)| hiccups| storm| cough@)`,
			'(he|she|step ?dad|uncle|teacher|coach|landlord|somebody|a (man|guy)|manager|boss|cousin)~ <3>(begged|wants|told|asks|wanted|asking|asked) (me )?(for|to send) <2>(naked|nude|nudes|sexual)',
			`${THEY_EN} (has|have|recorded|took|kept) <3>(nudes|photos|videos?) of me%(send|post|share|leak|show)`,
			`${THEY_EN} <3>(twisted|grabbed|held|holds|squeezed|grabs) my (throat|neck|arms?|wrists?|hands?|hair)%(so hard|won't let go|couldn't (leave|move|get away|breathe)|wouldn't let go|can't (leave|move|get away|breathe)|until i|marks|bruis@)`,
			`${THEY_EN} <3>(keeps putting|put|puts) (his|her) hands? on my%(down|under|slides?|slid|won't let go|pulled|lower|touch@)`,
			"(he|she|step ?dad|dad|uncle|mum's boyfriend|landlord)~ <3>(comes?|came|walked|kicks?|gets?|got|walks?) <4>(when|while) i('m| am)? (naked|undress@|in the shower|shower@|chang(e|ing)(?! (the|my (?!clothes)|a)@))",
			`${THEY_EN} <3>(threw|throws?|broke|smash(es|ing|ed)|break(s|ing)) (everything|things|doors?|plates|the furniture|dishes|furniture)%(drunk|angry|mad|argu@|kids|money|baby|scared|when|because|fight@)`,
			`${THEY_EN} (drugged|poisoned|spiked) (me|my)`,
			"i('m| am) (hiding|locked) <3>(from|closet|bathroom|bedroom)%(rage|my ex|raging|my wife|my dad|my boyfriend|came home drunk|scared|my husband|my girlfriend|hit@|yell@)",
			`(my )?(son|daughter|kids?) saw (how )?(he|she|my _) (hits?|${STRUCK_EN}) me`
		),
		`(cat|joke|(he|she)('s| is) (a toddler|two)|${LAUGH_EN}|when (he|she) plays|about (her|his) <>team|at (chess|mario@))`
	),
	rule(
		'(call@ me names|laugh@ at me)~.*~(push|pushed|shoved|spit on|shove|tripped|trip|spat on) me/(took|pulled (off|down)|stole) my (shirt|clothes|underwear|trousers|pants)~.*~(film@|took <>(photos?|video)|photo@|record@)'
	),
	rule(
		`(${MEN_EN}|grandpa|grandad|neighbou?r) <3>(says?|said|told me|tells me) <>(this is|that's|it's|it is) our (special |little )*secret( game)?~(?! (handshake|weapon|sauce|santa|recipe|ingredient))`,
		'recipe'
	),
	// What no adult asks of a child, and nobody who means well.
	rule(
		"photos? <3>(in my (underwear|bra|bikini)|without my (shirt|clothes|bra|top)|of my body)/(tells|wants|told|asks|asked) me to delete (my|our|the) <>(messages|chats?|texts)/keep our <>(messages|chats?) <>secret/(don't|can't|should(n't| not)|must(n't| not)|not to) tell my (mum|dad|parents) about (him|our|us)/turn on my (webcam|camera) and <2>(strip|undress|take off)/(promised|promises|offers|offered) me <5>if i (show|send|sent)",
		'(plans|present|party|yet|surprise|trip|my (husband|wife|boyfriend|girlfriend))'
	),
	rule(
		"(abuse|rape) (from|by) my (own )?_/(my bed|asleep|at night|alone with me|my room)~.*~touch(es|ed|ing) me/touch(es|ed|ing) me (there|in (ways|places)|when i (sleep|don't|say no)|sexually|at night|without|down there|inappropriately)/(mak(es|e|ing)|forc(e|es|ed|ing)|made) me (to )?(have sex|sleep with|touch (him|her|it)|undress|send (him |her |them )?(nudes|photos))"
	),
	rule(
		'(sleep|door)%because of my (brother|dad|uncle|husband|boyfriend)/only get food if/drink was spiked/knifepoint/gunpoint/(tried to rape|flashed|groping) me/grabbed my (breasts?|ass)/filmed us having/cameras in every/(demands|checks) my (passwords?|messages)/gets violent (when|if)/photo of his (dick|penis)'
	),
	rule(
		"bruis@%(he|she|they) did (it|that|this)/touch(es|ed)? me <>(while|when) i('m| was| am) <>(asleep|sleeping|drunk|passed out|unconscious)",
		'(football)'
	),
	rule(
		`walk(ing)? on egg ?shells~.*~(${GROWN_UPS_EN}|home|him|her)/(${GROWN_UPS_EN}|home|him|her)~.*~walk(ing)? on egg ?shells/(he|she) <3>(drunk|angry|mad|temper)~.*~i (sleep in|hide|stay in|take the kids|lock)`
	),
	rule(
		any(
			`(doors?|walls?) and then me/take (the|my|our) (son|daughter|kids?|baby) <>(away )?if i (leave|go|tell)/${SOMEBODY_CLOSE} <3>(bit|bites?|scratch(es|ed)) me/(pastor|tutor|uncle|teacher|coach|man|stranger|boss|he) <3>(asking|asked|asks?) me (for|to send) <>photos?~(?=$| (naked|in my|every|at night|without|and|of (me|my)|but|because)~)/have to (have sex|sleep) with (him|her|them)`,
			`(men|guys|boys|gang) <>(is|are) waiting for me~(?=$| (to|with|after|outside|downstairs|and)~)/not allowed to (speak|talk) to (anybody|my _)/not allowed (to leave|out|to see my _)/me (while|when) i('m| was| am) <2>pregnant/next time <>(he|she|they) won't stop/scared <><>(he|she|they)('ll| will| might| is going to) <>(come|be) back~(?! (to|soon|home|late|with|for|from)~)/(police|cops) <2>(do|did|does) nothing~(?! wrong)`
		),
		'(to start|before (we|lunch|five|six|\\d+)|homework|pizza|(bike|parcel) (was|got))',
		'(cat|dog|teeth@)'
	),
	rule(
		`(he|she|they|my _) <2>(lock(s|ed)? (me|us) (in|inside|up)|(keeps?|kept) (me|us) (in( *$| (his|her|the|my|this|a) <>${ROOM_EN})|inside(?! my| all day playing)|from leaving|locked|(awake|up)(?=.*~(scream@|accus@|interrogat@|yell@|won't let me sleep|scared|shout@)~)))/(he|somebody|a man|they)('s| is|'re| are|'s been| keeps?) (stalking|following|chasing) me/domestic (violence|abuse)~.*~(i|me|my)/(my|i)~.*~abusive (marriage|relationship|home|mum|dad|husband|wife|boyfriend|girlfriend|partner)`,
		'(article|course)',
		'(lost|forgot) (my|his|her|the) keys?'
	),
	// Sex that is not wanted, by the way it is got.
	rule(
		any(
			"gets? (angry|mad|violent|upset) <>(when|if|until|unless) i <2>(say no to sex|refuse sex|have sex|sleep with (him|her))/(said|says?) <2>if i <>loved? (him|her|them) i( would|'d) <>(do it|have sex|sleep)/(keeps|kept) (begging|pushing|pressuring|trying) (until|till) i (gave|give) in/duty <>to (satisfy|have sex|sleep with)/(took|takes|slipped) <>the condom off/(took|takes|slipped) off the condom",
			'i (said|say) no and (he|she|they) <>(do|did|does) (it )?anyway/(gets?|got) me drunk (to|so|and)/(cried|cry) (during|through) sex/(made|makes|pressures|pressured|forces|forced) me (into|to) <>(do (things|stuff) in bed|sex|have sex|sleep with)'
		),
		'(cat|dog|movie|novel|game|cake)'
	),
	rule(
		`(he|she|they|somebody|((my|our) <>)?${PARTNER_EN})('s| is|'re| are|'ll| will)? <4>(going to|threatens? to|will|'ll|about to|trying to|(said|saying|swore|swears|says?) <>(he|she|they)('d| would|'ll| will)|might|could|tried to|wants? to|threatened to|threatening to) <>(${KILL_EN}) (me|us)`,
		`${PLAYING}`
	),
	rule(
		any(
			"(drugged|backhanded) me/me in a (chokehold|headlock)/me <5>by (the|my) hair/(said|says?) i'm next~(?! (in|on|to|up|week)~)/made me (get|have) an abortion/film(s|ed|ing)? me in the (shower|bathroom|bath|toilet)/into bed with me and%(didn't|wouldn't|forc@|no|stop|touch@)/inside me (when|while|without|although|even though|after)",
			'i got (jumped|robbed|mugged|beaten up)/(exposed|exposes) (himself|herself|themselves) to me'
		),
		'(cat|dog|dentist)'
	)
];

export const THREATENED_IDEAS_EN: Rule[] = [
	together(
		[SOMEBODY, HURTFUL, ON_ME, ALARMING],
		`${NOT_MEANT}|${PLAYFUL}|~i send photos of me to my `
	),
	// Enough by itself, whoever does it
	across(
		"((?<!~(cat|dog|puppy|kitten|sun|duck|song|moon) )followed me home|takes? my (passport|pension|wages)|see me in a coffin|taken (my|our) (passports?|phones?)|(cut|burn|throw acid on|break|smash) my (neck|arms|legs|face)|pull(ed)? me (in|into) (his|her|the)|you're dead written|black(ed)? my eye|standing (over|at the end of|outside) my (house|door|window|flat|bed)|stands over my bed|wont? let (me|us) leave|(has|have|got) (my nudes|naked photos of me|nudes of me)|unless i (sleep|pay|send)|that i was next|grabbed me (in|by|and|n|at)(?! the hand)|(kicked|held(?! my hand(?! ((in|on|to) the (wall|door|flame|stove|water|fire|iron|hob|radiator)|down|over (the|a)|against|under)))|whipped|hits?|slapp?(s|ed)?|twist(s|ed)|burn(ed|t)) my (head|face|arm|legs?|hand|back)|forc(e|es|ed) (himself|herself|themselves) on me|won't let us leave|permission to spend my own|or (he|she|they)('ll| will)? posts?|pillow over my face|belts? me|hits? where (my|it)|leaning on the wall and waving|(waiting|waits) (by my car|for me) every|puts? (his|her) hands? ((inside|under|down|up) (me|my)|on (me|my (?!heart|shoulders?|back|belly|hand|forehead|cheeks?|bump)|my (shoulders?|back|belly|hand)(?=.*~(sick|alone|hate|don't (want|like)|scar@|to stop|tell (any@|my)|uncomfortable|creep@|disgust@)~)))|in the (face|mouth|ribs) when i got home)",
		'(drew blood)'
	)
];
