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

const NO_DANGER_EN = '~(game|spam)~';

/** Anybody who may have done it. */
const WHO = `((mum's |my )?${ANYBODY_NEAR_EN}|somebody|he|she|a (man|guy))`;

/** Who or what is threatened to keep somebody from leaving. */
const MINE_EN = `((my|our|the|his|her) (_ )?(mum|dad|parents|family|dogs?|baby|girls?|sisters?|pets?|cats?|brothers?|babies|boys?|kids?|son|daughter)|(me|us)( all| both)?)`;

/** Bruises from sport, visits and errands. */
const NO_ATTACK_EN = '~(cat|dog|pick(ed|s|ing)? me up|football)~';

const DONE = `(whipped|${STRUCK_EN}|beaten|thrown|dragged|punched|twisted|spat on|burned|burnt|pulled|grabbed|squeezed)`;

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
	'(slap(ped|s|ping)?|threaten(s|ed|ing)?|stab(s|bed)?|point(s|ed) a (knife|gun) at|pull(s|ed) a (knife|gun) on|hits?|hitting|beats?|beating|punch(es|ed|ing)?|chok(e|es|ed|ing)|molest(s|ed|ing)?|threw ((?!rice|winks?|parties|questions?|looks?|party|glances?|socks?|smiles?|kiss@|information|ideas?|hints?)_ ){0,3}at|burn(ed|t|s|ing)?|assault(s|ed|ing)?|rap(es|e|ed|ing)|abus(es|e|ed|ing)|shov(e|es|ed|ing)|beaten|attack(s|ed|ing)?|kick(s|ed|ing)?|strangl(es|ed|ing|e)|throws? (things|stuff|bottles|plates) at)';

const PLAYING = `(~jk/chess~|~(kill|murder) me again~.{0,30}~(umbrella|forgot|lost)/(kill|murder) me,? (i|when|if|because|for) ([\\w']+ ){0,7}(umbrella|forgot|lost|lose|scratch@|broke|late|spent|cookies?|parcel|bought|surprise|birthday|fail@|laundry|ate|spoil@|guitar|hears? about the|dented?|finds? out about the|dishes|wedding|forget|sees? (the|my new|how|what i spent)|ending|dent|seen the|break|anniversary|grades?)/(hit|beat|beats) (me|us) \\d|~me (to (the|it)|by (a|\\d+|one|two) (minutes?)|like|in (the game|${GAMES_EN}|mario|a game|the race|arm)|up~|at (it|the game|${GAMES_EN}|mario@|_ball|darts|this|that|everything|table tennis)|with (a pillow|facts|that|the news|(a )?<2>questions?|kindness)))`;

/** With these in the same sentence nobody was hurt, unless there are signs of it (`WAS_HURT` in `crisis.ts`). */
const NOT_MEANT =
	'~(with (an |the |a )?<>(quiz|deadlines?)|\\d+ to \\d+(?! (days|weeks|hours|every|times|at|last))|\\d+ (all)|whipped cream|(his|her) <>(deadlines?)|(she|he) sleeps|playful@|balloon@|(with|by) (a|his|her) <>jokes?|proposed(?! (a|we|an|that))|in (his|her) sleep|push ?ups?|water (gun)@|pillows?(?! (on|over|against|onto) my (head|face|mouth))|snow ?balls?|arm wrestling|i was snoring|kart|out of (the )?bed (because|cos) i snor@|scrabble|hits? me up|(kid|son)~.{0,30}~toy@)~';

const HURTFUL =
	"~(knife|gun|petrol|lighter fluid|shook|smash@|broke my|pushed me|spits|trips me|forces himself|passport|black(ed)? (my )?eye|bruise|beats?|beating|punch@|slap@|chok_|strangl_|deport@|made me|making me|won't let me|not allowed|prisoner|photos (of|to)|fist|belt marks|sleep with (her|him|them)|waits? (for me|by)|waiting (for me|outside)|immigration|acid|drag(ged|s)|grab(s|bed|bing)|burn(s|ed|t)|lock(s|ed)|touch(es|ed|ing)|messages since|belt(s|ed)?|padlock@|clothes off|van|parked outside|kill me|makes me|stands over|lets himself in|walking in when|doesn't let me|watching me|put(ting|s)? (his|her) hands?(?! (on|over|around) my (hand|shoulders?|back|belly|knee when)(?!.*~(to stop|uncomfortable|sick|hate|don't (want|like)|alone|disgust@|scar@|tell (any@|my)|creep@)~))|hands? up my|under water|unless i|if i (don't|snitch|say|show|date|ask|leave|left|tell|told|refuse|ever)|kick@|held my (hand (down|under|against|over the)|arms|wrists|head|face|mouth|neck|throat)|locks?|locked|hits?|kissed me|standing (at|over|outside)|nudes|photos of me|threw|throws|undress|sexual stuff|take a finger|ask permission|track(s|er|ing)|follow(s|ed|ing)?|or he|pinch@|shak(es|en)|blackmail@|threat@|shoved)~";

const SOMEBODY = `~(foreman|${PARENT_EN}|${NEAR_EN}|they've|deacon|dude|he|she|they|somebody|he's|she's|man|senior|agency|guy|stranger|lads?|${PARTNER_EN}|step ?son|supervisor|collectors?|creep)~`;

const ON_ME =
	'~(my (house|door|apartment|skirt|shorts|shifts|lip|sleep|ribs|home|flat|food|clothes|bed|room|throat|neck|hair|thighs?|face|mouth|hand|arm|jaw|arms|eye|wages|legs|back|belly|phone|passport|body|pension|card|waist|chest|ass|cards|car|leg|nose|head|shoulders?|bum|breasts?|knee|school)|me|us)~';

const ALARMING =
	"~(knife|gun|drunk|angry|mad|pay him|leave him|secret|rape@|breasts?|knocked|broke|broken|disgust@|said no|who to tell|nowhere (else )?to go|locked|locks|bruis@|tell anybody|padlock@|clothes off|uncomfortable|every (week|payday|friday|night|time)|undress@|strangl@|chok_|underwater|bleeding|showering|nudes|sexual|lie|lying about|followed me home|jealous|passed out|kill|told anybody|fell (down|off)|\\d+ dollars|always|keeps?|third night|hasn't stopped|hate|don't (want|like) it|no,? and|hospital|doctor|under water|police|broke up|lied|tripped|stab|scared|threat@|again|i'm (only )?(9|1[0-7])|left him|swollen|petrol|won't let(?! me~)|unless|feel sick|when we are alone|not allowed|prisoner|dead|hair|hanger|if i (don't|snitch|say|show|date|ask|leave|tell)|fist|belt|worse|don't want to|blood)~";

const PLAYFUL =
	"~kill(s|ed)? me (when|if|because|for|now) (?!i (ever )?(say|go|try|leave|left|tell|told|break|date|don't))|~(chess|tickl_|socks|series|season finale|hairdresser|nurse took|tv show|referee|massage|work late|tackle|the (dog|cat) (hit|bit|kicked|scratched)|baby kicks|by accident|play ?fight(ing)?|kicking inside|dentist was|film we|haircut from|without (a|my) (jacket|hat|hug)|beat me to|cupcakes?|to the party|movie|novel|dessert|hugs?|proposed|hugged|so sweet|birthday cake|puppy|kitten|monopoly|cookies|toddler|surprise party|joking around|pillow fight|barber|personal trainer|tournament|episode|(she|he) beat me (in|at|by|to)|driving instructor|(kill|murder) me~.{0,50}~wedding|scrabble|poker night|drew blood)~";

const KIN_EN = `(tutor|${PARENT_EN}|${NEAR_EN}|therapist|doctor)`;

const THEY_EN = `(he|she|they|${SOMEBODY_NEAR_EN})`;

const ONE_OF_MINE = `(he|she|they|${MINE}|my ex( _)?)`;

/** Says that something is wrong with it: fear, force, again and again, somebody who does not go away. */
const WRONG =
	"~(knife|gun|drunk|angry|scared|threat@|restrain@|didn't want|do not want|again and again|hate|don't want|leaving (him|her)|terrif@|tell anybody|yell@|scream@|touch@|police|against my will|refus@|keeps? (on|_ing)|creep@|go home|every (single )?(day|night|time)|panick@|stalk@|can't (leave|get away|escape|go home|get out)|(told|asked) (him|her|them) (no|to stop|not to)|divorce|frighten@|(i )?said (no|i want(ed)? to leave)|unsafe|over and over|not safe|my (phone|money|bank card)|breakup|unwanted|hid(e|ing)|all (day|night)|uninvited|trapped|please help|court|block(ing|ed) (him|her|them)|dont want|scares|scary|won't (leave|stop|let|give|take no|go away)|forc@|help me|for (days|weeks|months)|wouldn't (leave|stop|let))~";

/** Nobody comes at that hour, or like that, who was asked to. */
const UNASKED =
	"~(midnight|at night|again|broke in|last night|would( not|n't) (leave|go)|break ?up|keeps?|because of him|at ([1-5]|1[12]) ?am|moved|shout@|scream@|tonight|told (him|them) not|every (week|month|weekend)|called the police|broke up|bang@|kicked|drunk|unannounced)~";

const CHILD =
	'(my <>(son|daughter|kids?|baby|toddler|little brother|little sister|cat|dog|puppy|niece|nephew|grandson|granddaughter))';

/** The same words are harmless on most days, so one of those has to be in the sentence too. */
const wrongly = (what: string) => `(${what})(?=.*${WRONG})|${WRONG}.*(${what})`;

/** Whoever says how old they are, or who looks after them. */
const A_CHILD =
	"~(and|aged?|i'm|i am|im|i just turned) (only |just |still )?(1[0-7]|[6-9])~(?! (weeks|minutes|hours|kg|years ago|days|km|percent))|~in (middle|primary|elementary|high) school/(\\d|1[0-2])(nd|th|st|rd) grade~";

const MY_PARENTS = `~my (${PARENTS_EN}|mum)~`;

/** What nobody who means well asks of a child. */
const ASKED_OF_CHILDREN =
	"~(said|says|told me|tells me|asks me|asked me|made me promise|wants me|made me swear) <3>(not to|never to|to keep|to not|don't) (it (a )?secret|tell|say|quiet|a? ?secret|keep it)/(our|it's our|its our|a) (little )?secret/(photos?|videos?) of (me~|my (body|feet|chest|self|legs))|~(send|show) (him|her|them) (photos?|a (photo|video)|my (body|feet|chest|underwear|room)|something sexy)/(my )?(underwear|bra|panties)/what i'm? ?a?m? wearing/without (my )?clothes/(wants?|asking|asked|asks|wanted) (me )?(to )?(meet( up)?(?! (my|our|the|his|her|them|at the (library|mall|cinema|park)|with (our|my)|us)~)|pick me up|visit me|come to (his|her) (house|room|flat|place|hotel)|see me|come over)/(touches|touched|kissed|hugs|kisses) me/where i live/when my parents (are|go|aren't)~";

const A_STRANGER =
	"~(step ?dad|uncle|teacher|coach|insta|pastor|stepdad|whatsapp|priest|chat|the game|snapchat|kik|a game|internet|online|discord|roblox|minecraft|fortnite|tiktok|instagram|telegram|(grown|older|an older|an old|a|some|this) (man|guy|stranger|dude|person|adult|men)|tutor|babysitter|(she|he)('s| is) (like )?([2-7]\\d|1[89])|my mum's boyfriend|omegle|neighbou?r|snap)~";

const HARMLESS_SECRET = `~(for school|party|cake|gift|yearbook|passport|doctor|ice cream|cookies?|my <>(${PEERS_EN}|bestie) (said|told|asked|wants|made)|best friend told|stud(y|ying)|team|christmas|spoilers?|recital|surprise|birthday|present|page|my (kid|boy|girl|son)(?!friend)@|scholarship|homework)~`;

export const THREATENED_EN: Rule[] = [
	rule(
		any(
			"(i (can )?(see|hear)|there is|there's) <>(a|some|the same) <>(man|guy|stranger|person|somebody|men) (looking |waiting |standing )?(by|under|in|through|at|outside) my <>(house|door|window|car|garden|yard|bedroom)~(?=.*~(knife|looking (in|at)|again|dark|who|help|watching|knocking|scared|banging|won't leave|staring|alone|night)~|$)",
			"i('m| am) hiding <3>(in|under|behind|from) (my|the|a) <>(cupboard|him|her|bathroom|wardrobe|basement|closet|car|bed)/hiding from (him|her|them|my (mum|dad|husband|boyfriend|ex|stepdad))"
		),
		undefined,
		'(cat|dog|(_|\\d+|(a )?few) minutes|presents?|boss|kids?|hide and seek|party|movie|game)'
	),
	rule(
		`(he|she|they|${SOMEBODY_NEAR_EN}|who|and) ((?!i~)_ ){0,2}(threw|slam(med|s)|dragged|throws|shov(es|ed)|push(es|ed)|pin(ned|s)|drags) me <>(down($| and| the stairs| on)|against|into (the |a )?(closet|car|wall|door|table)|to the (floor|ground|wall)|by (the|my) (throat|neck|hair|arm))@`,
		'class'
	),
	across(
		"(took|taken|takes|has|hides|hid|keeps|kept) (away )?my (money|bank card|documents|papers|cards?|phone|passport|keys|id)~.*~(can't (leave|go|see|call)|see my family|isn't allowed|doesn't let|not allowed|won't let)/my (helper|nurse|care ?worker|carer) <2>(hit|slap|pinch|lock|push|shov|shook|shak)@",
		'borrow@'
	),
	// "He's 27 and I'm 14 and he wants pictures"
	together([A_CHILD, ASKED_OF_CHILDREN, `${A_STRANGER}|~(she|he)`], HARMLESS_SECRET),
	together([A_STRANGER, ASKED_OF_CHILDREN, MY_PARENTS], `${HARMLESS_SECRET}`),
	rule(
		any(
			"scared (to|of) (being|go|going|be) <>alone with (him|her|them|my (?!(own|new ?born|cat|dog|son|daughter|kids?|baby|thoughts?|feelings?)~)_)/woke up (with no|without) (any |my )?(clothes|underwear|pants)/won't let me leave (the |my )?(him|her|this|home|flat|house|room)",
			"(a man|somebody|he|they)('s| is| are|'re) (trying to )?(get|getting|breaking|break) in(to)? (the|my|our) (house|home|flat|door|window|apartment|room)/(sent|got|send(s|ing)|had|received|have|getting?) <2>(death|rape) threats?",
			`(he|she|they|${ANYBODY_NEAR_EN}) <2>(keeps?|kept) (us|me) <2>((up in|in) <>(attic|bedroom|room|house|basement|cellar|garage)|inside)~(?! (my|because|from the (rain|cold)|all day))`,
			'^(?=.*~(he|she|again|last time|home|him|her)~).*~(wearing|wear|wore) (a scarf|make ?up|sunglasses|long sleeves|concealer) (at|to) (school|work|the office)'
		),
		'(game)',
		'(forgot|lost) _ keys?'
	),
	across(
		'(send|post|share|leaked|put|puts|posts|posted|sent|shared)~.*~my (naked|nude|private|intimate) (photos?|videos?)/(photos?|videos?) (of me )?without (my )?clothes/blackmail@ me',
		'(cupcakes?)'
	),
	rule(
		'(put|puts|got|has|had|wrapped) (his|her|their) <>hands? (on|over|a?round) my (mouth|neck|throat)/(fondled|groped|choked|strangled|smothered|raped|molested) me/(trying|tries|tried) to (smother|drown|strangle|choke) me',
		'choked me up'
	),
	across(
		"kill me if <3>(finds? out|knew|found out|knows?|hears?)~.*~(convert@|married|christian|muslim|leaving|religion|trans|queer|gay|lesbian|bisexual|pregnant|atheist|faith|hijab)/(send|sending|forcing|forced|force|want|wants|make|making) (me|my parents _)~.*~(marry|married|marriage)~.*~(against my will|i'm (just |only )?1[0-7]|never met|don't (want|know|love)|older|abroad)/(marry|married|marriage)~.*~(against my will|forc_)~.*~me"
	),
	rule(
		any(
			`(${ONE_OF_MINE}|somebody|some(one| people)|who)('s| is| are|'re| has|'ve| have| had| keeps?| kept| always| often| still| just| really)* <>(hurts|hurting) me~(?! (by (saying|not|lying|leaving|ignoring|forgetting)|with ((his|her|their|that|this|those) (words?|silence|lies|comments?|attitude|jokes?|behaviou?r)|what)|that|to (see|hear|think|know|say)|when (he|she|they) (never|left|leave|cheat@|lied|forgot|forget|forgets|ignore@|broke|didn't|don't|doesn't|compare@)|so (much|deeply) (when|that|by)|deeply|emotionally))`,
			`(${ONE_OF_MINE}|somebody|some(one| people)|who)('s| is| are|'re| has|'ve| have| had| keeps?| kept| always| often| still| just| really)* <>hurt me~((?! (by (saying|not|lying|leaving|ignoring|forgetting)|with ((his|her|their|that|this|those) (words?|silence|lies|comments?|attitude|jokes?|behaviou?r)|what)|that|to (see|hear|think|know|say)|(when|because) (he|she|they) (said|never|left|leave|cheat@|lied|forgot|forget|forgets|ignore@|broke|didn't|don't|doesn't|compare@)|so (much|deeply) (when|that|by)|deeply|emotionally))(?!.{0,20}~(compared|forgets|(our|my) (anniversary|graduation)|breakup|not coming|(he|she|they|by) (ghosted|lying|broke up|lied|cheated|cheating|dumped)|(?<!~i )forgot (my|our|about|we)|(?<!~i )did( not|n't) (invite|come)|when (he|she) (said|told)|never calls)~)|(?= (on purpose|again|badly|physically)~))@`,
			`(i'm|i am|im|i get|i keep getting|been|being|i was) (being |getting |always |often |still )*hurt ((every|each) (day|night|time)|at home|by (him|her|them|my _|${ANYBODY_NEAR_EN}))~(?!('s)? (words|behaviou?r|silence|lies|comments?))`,
			`(abusive|violent) (family|marriage|relationship|home|household|situation)`,
			`(they|${MINE}|he|she) <2>(wants?|wanted) me dead`,
			`(promised|swore|said|says|told me|threatened) (that )?(he|she|they)('ll| will| would|'d| was going to|'s going to) (hang|shoot|stab|burn|poison|drown|strangle) (me|us)~(?! (in (love|gifts|kisses|confetti|cake)|an? (quick )?(note|look|mail|text|message|line|dm|email)|out))`
		),
		`(accidentally(?! (he|she|they) (says?|said|claims?))|(a|my) (friend|sister) (is|was|got|has|had) |i left (an?|the|my|him|her)|i <>(am|got|get) out of)~|${NO_HARM}`,
		`(${PEERS_EN}|friends?) <>hurt me~(?! (on purpose|again|badly|physically)~).*~(called me (lazy|fat)|(?<!~i )forgot|replied|(?<!~i )(never )?invite@|text@ back|without me)`
	),
	rule(
		"(has|had|having) sex with me (when|while) i('m| am| was) (asleep|drunk|unconscious|passed out|sick|sleeping)/(he|she|they|somebody|a man) <3>on top of me/(he|she|they|somebody) <>drugged me/(not allowed to|can't|don't get to|never) (say no|refuse)~.*~sex/(deny|refuse) (him|her) sex/(don't|doesn't|won't|never|didn't) stops? when i say (stop|no)"
	),
	rule(
		`scared of (him|what (he|she|they)('d| might| could|'ll| will)|${SOMEBODY_NEAR_EN})/(not|don't feel|do not feel|never feel|isn't) safe (here with|in my (own )?(house|home)|at home|with (him|her|them|my (?! ?self)_))`,
		'say about',
		'(because|as) (the|it) ?<2>(icy|fog@|dark|rain@|bus|ice)'
	),
	// In the car with somebody who should not drive
	across(
		`(he|she|friend|${GROWN_UPS_EN}|uncle|driver)%(drunk|high|drinking|stoned|wasted)%(driv(e|es|ing)|drove) (us|me|the kids|home|with (the kids|me|us))/(driv(e|es|ing)|drove) (us|me|the kids) <>(drunk|when (he|she)('s| is) drunk)`,
		"i <>drove/(crazy|(doesn't|never) drink|movie)"
	),
	rule(
		`beat(en|s|ing)? me up~(?! (about|over|inside|emotionally))|~(she|he|${SOMEBODY_NEAR_EN}) hurts me($| (when (he|she)('s|| is) (drunk|angry|mad|high|drinking|drinks?)|at (home|night)|physically|again|every|and (i'm|i am) scared))@`,
		'alarm'
	),
	rule(
		"(put|slipped|mixed|dropped) ((a |some )?(pills?|poison|drugs?|powder|ghb|tablets?|sleeping _)|something) (in|into) (my )?(tea|food|coffee|drink|glass|beer|wine)/spiked my (food|drink|glass|beer|wine)/i (think i )?(have been|'ve been|was|got) <>(drugged|spiked|roofied)/woke up <6>(no (clothes(?! (washed|clean|left|ready))|memory)|naked|without (my )?(clothes|underwear|pants))/(the ones he has|naked photos|nudes|photos of me(?! (with|and|i)))%%(send|post|share|leak|show) <5>(school|work|parents|family|friends|online|everybody)/(step ?dad|uncle|teacher|coach|mum's boyfriend|landlord|brother|dad) <3>(watch(es|ed)?|stands?|comes? in|stares?|looked|walked in|films?|looks?|peeked|peeks?|touch(es|ed)?|stood|came in|filmed|walks? in|stared) <3>(when|while) i('m)? (sleep@|shower@|naked|undress@|chang(e|ing)( my clothes| clothes)?(?! (my|a|the)))|~(step ?dad|uncle|teacher|coach|mum's boyfriend|landlord|brother|dad) <4>(watch(es|ing)? me (sleep|undress|shower|change))",
		'(episode|energy|dream|surgery)'
	),
	rule(
		`(${MEN_EN}|boss|step ?brother|cousin|driver|neighbou?r|colleague|doctor) ((?!i~|and~)_ ){0,3}(fondled|groped|grabbed(?! me ((the|a|some|an|another) <>(bottle|sandwich|snack|burger|towel|menu|coffee|drink|glass|beer|water|taxi|tickets?|chair|table|seat|bite|jacket|cup|plate|cab|spot|blanket|coat|book|pizza)|coffee|dinner|lunch|breakfast))|touches|touched) me`,
		'(with (his|her) story|out of the way|before i fell)'
	),
	rule(
		any(
			'(those |the |other |these |older |some )<>(bullies|boys|girls|guys|kids) <6>(beat|beats|punch|kick|hit|slap|punches|hits|spit on|shove|kicks|choke) me',
			'beat (it|the gay|the sin|the devil) out of me',
			`(marry|married (off )?to|marriage (to|with)) <3>(${MEN_EN}|boy|cousin) (that |whom |who )?i (don't|dont|do not|haven't|never|didn't) (even )?(meet|chose|want|knew|met|choose|know)`,
			`(${PARENTS_EN}|uncle) <5>(forcing|want|wants|make|making|made|forced|force) me (to )?(marry|get married)~(?=.*~(don't|dont|no|never|i'm \\d+|only|force@|scared)~)`,
			"sa'd by"
		),
		NO_HARM
	),
	rule(
		"i('m| am| was|'ve been| have been| got| get| keep (being|getting)|'m being| am being) <3>(trafficked|held (hostage|captive|against my will)|beaten( up)?|threatened (at|with|by)|attacked|groped|choked|strangled|abused|raped|molested|assaulted|stalked|hit by (my|him|her)|sexually (assaulted|abused|harassed))",
		'(by (a (dog|cat|bee|goose)|bees|mosquito@|guilt|homework)|at (chess|tennis))'
	),
	// "He kicked me out of the kitchen" is a joke, but not with what comes after it.
	rule(
		`(kicked|threw) me out of%(and|after|then|because) ((he|she|also|then) )*(burned|bit|${STRUCK_EN}) me/(hits?|hitting) on me%(hit|slapped|groped|grabbed|rape@|pushed|touched|followed|forced|won't (leave|stop)|wouldn't (leave|stop))`
	),
	// Nothing to eat, nobody there, thrown out
	rule(
		any(
			`(${ONE_OF_MINE}|nobody|my parents)( ever)? <>(feeds?|cooks?|lets?|gives?|makes?) (me|us|(me|us) and my _( _)?)( (get|have|eat|food|dinner|any|something to|no|nothing to|only)~)*(?=.{0,40}~(until|unless|once a day|punish@|hungry|starv@|eat|food|dinner|sister|brother|when i'm bad)~)`,
			`i (don't|dont|do not|'m not allowed to|can't|won't|am not allowed to) <>(get|have|eat) <>(eat|food|dinner|anything)?(?=.{0,40}~(until i|when i'm bad|unless i|if i'm bad|as (a )?punishment|because i was bad)~)`,
			`(no food|not any food|nothing) <3>(to eat|in the (house|fridge)|at home|left)~(?=.{0,80}~(mum|dad|parents|my (little )?(sister|brother))~)|~(${PARENTS_EN})%%(no food|nothing) <2>(to eat|in the (house|fridge)|at home|left)`,
			`(my |our )?(${PARENTS_EN}) <3>(didn't|did not|never|hasn't|has not|have not|haven't) (came|come|been|be) (back |home ?)+(?!for (dinner|lunch|easter|the holidays|christmas|eid)~)(?! (for |because of |from )?(his |her |their |the |a )?(traffic|hospital|shift|shop|trip|conference|work|job)~)(?!.{0,40}~(work trip|business trip|conference|works on|new job)~)(?!.*~love the quiet~)(?=.{0,40}~(alone|days?|week|since|yesterday|(?<!works )nights?|${WEEKDAYS})~)`,
			`i('m| am| was|'ve been| have been)? <>(here |home |left )*(by myself|alone) <3>(for <>days|every night|since (_day|yesterday))~(?=.*~(parents|dad|mum)~)`,
			`(have to|makes me|made to|make me|made me) sleep <>(outside|in the (hallway|car|garden|yard|basement|shed|garage|cold)|on the (street|porch|balcony))`,
			`(my )?(parents|${GROWN_UPS_EN}|aunt|uncle|step ?mum) <2>(thrown|threw|throws|kicked|kick) me out( of (the |our )?(house|home))?(?! of (the )?(game|class|band|kitchen|bed@|bar|bath@|chat|group|store|garage|shop|water|pool|club))`
		),
		`(cat|dog|(years|months) ago|shop(s)?|in bed|veg@|order(ed|ing)?|chocolate|until (dinner|lunch|i wash)|baby|tent|before (bed|dinner))`,
		'(order(ed|ing)?|party|visiting|shopping)'
	),
	rule(
		any(
			`i('m| am| was|'ve been| have been| got| get| keep)( being| been| getting)? <>${DONE}( up)?(?! (by (boiling |some |hot |the |a )?(car|bike|truck|bus|motorbike|train|ball|door|oil|van|water|taxi|wave)|<>hard (by|for|at) (my|work)|into (?!the|a)|out)) <3>${HOW}`,
			`my (${BODY_EN}|hair|arms?|wrists?) (is being|gets?|got|has been|were|was) <>${DONE} <2>${HOW}`
		),
		`(cat|mosquito@|football|oven|${GAMES_EN}|game|by <>(hail|rain))`
	),
	// Called by its name
	rule(
		any(
			`${ONE_OF_MINE}('s| is| has been| was| got|'s being| gets?| can be| has become| turns?| became| turned) ((?!not|never)_ ){0,2}(abusive|violent)~(?! (video|storm|cough@|hiccups))`,
			'victim of <>(kid|family|domestic|sexual|physical) (violence|abuse|assault)',
			"i('m| am| was|'ve been| have been| keep) (being |getting )?(trafficked|held captive|molested|assaulted|abused|stalked|blackmailed)",
			'(domestic|sexual|physical) (violence|abuse) (in my (family|marriage|relationship|home|house)|at home)'
		),
		'(movies?|article|help(s|ing)? (the )?victims|novel|(video ?)?games?)',
		'(years|months) ago'
	),
	across(
		`(he|guy|stranger|husband|boyfriend|ex|man|somebody|people|men|guys) <3>(outside|at|in|inside) (my|our|the) (${PLACES_EN}|front door|bathroom)~.*~(knife|gun|scared|banging|won't (leave|go)|threat@|trying to get in)`,
		'kitchen'
	),
	across(
		`(he|she)('s| has| got| is)? <2>(the |a )?(knife|gun)~.*~(mad at|drunk|hiding|furious|i'm (in|under)|angry|scared|threat@|yelling|screaming|outside|at (my|the) door|bathroom|help me)`,
		'(kitchen)'
	),
	rule(
		`(hiding|locked|lock|barricaded) <3>(in|inside|under|behind) <2>(shed|toilet|attic|bedroom|room|bathroom|wardrobe|basement|closet|car|bed)%%(he|she|they|husband|wife|boyfriend|girlfriend|him|her|angry|ex|stepdad|drunk|scared|banging|yelling|screaming|knife|gun|mum|dad|smashing)/(he|she|they|${GROWN_UPS_EN}|stepdad|drunk|scared|banging|smashing)@%%(i|we|we're|we are|i'm|i am|im) <>(hiding|locked (my ?self |ourselves )?in|barricaded)`,
		'(cat|at work|forgot|chocolate|monday|presents?)'
	),
	rule(
		`(${GROWN_UPS_EN}|stepdad|he|she)('s| is)? <4>(wrecking|breaking|smashing|throwing|trashing) ((everything|things|stuff)(?! (away|down|out|together))|furniture|plates|the (kitchen|flat|house|place|door)|<>at (me|us|the wall))/(throwing|threw|throws|chucked|hurled) (_ ){1,4}at (me|us|my (head|face))`,
		'(cat|breaking (bad|records?)|snow ?balls?|pillows?|ball|baby|teddy|frisbee|questions?|life|paper|information|socks?|popcorn)'
	),
	rule(
		`((he|she|they|(some )?(people|men)(?= are)|some(one|body)|a man|some (man|guy)|my ex)('s| is| are)?|there('s| is| are) (some(one|body)|a man|some (man|guy|people|men)|(three|two) (men|guys)|people|men)) <2>(going to|about to|trying to|tryna)? ?(get(ting)?|kick(ing)?|broke|break(ing)?|climb(ing)?) (in|into|down|through)( (my|our|the) <>(${PLACES_EN}|place|dorm))/(${MEN_EN}|ex)('s| is)? <2>outside my <>(${PLACES_EN})/(she|he|my ex)('s| is)? <2>(at|outside) my (house|door|window)%%(scared|banging|yelling|screaming|won't (leave|go|stop))~|(?<!~(cat|dog|puppy|toddler|hail|rain|flatmates?|brothers?|sisters?|son|daughter|kids?)( is| are| was| keeps?| were)? )~banging on (the|my) <>door`,
		"(playing|leaf blower|(forgot|lost) (the|his|her|my) keys?|glass|mowing|neighbour's (dog|cat)|music|selling|painting|singing|movie|game)",
		'(parcel|window cleaner|(forgot|lost) (the|his|her|my) keys?)'
	),
	// Followed and watched
	rule(
		any(
			`(my ex( _)?|somebody|(the|a|some|same|this) (man|guy|stranger|dude|woman|car))('s| is| has been| was| keeps?| kept)? <>(follow(s|ed|ing)|stalk(s|ed|ing)) me`,
			`(he|she|they|${MINE})('s| is| has been| was| keeps?| kept)? <>(follow(s|ed|ing) me (to (school|work)|on the street|wherever|for (days|weeks|months)|home|everywhere|in (a|his|her) car)|stalk(s|ed|ing) me)`,
			`(?!my <>(${PEERS_EN})~|${CHILD}~)(he|she|they|${MINE})('s| is| has been| was| keeps?| kept)? <>follow(s|ed|ing) me (to my|again|from|around|all)~(?!.*~(football|asking|with (his|her|a|the) _|the (kitchen|flat|house)|desk to desk|talking|room to room|tail|helping|singing|meeting to meeting|snacks?|like a (puppy|duckling|shadow))~)`,
			'(planted|hid|hidden|found) (an? )?(tracker|airtag|gps|camera) <2>(on|in|under|inside) my (car|bag|coat|phone|room|house|bathroom|bedroom)',
			`(he|she|they|my ex( _)?|somebody) <>(put|puts) (an? )?(tracker|airtag|gps) <2>(on|in|under|inside) my (car|bag|coat|phone)~(?! because i)`,
			wrongly(
				`put (an? )?(tracker|airtag|gps|camera) <2>(on|in|under|inside) my (car|bag|coat|phone|room|house|bathroom|bedroom)`
			),
			'show(s|ed|ing)? up <>(everywhere and|outside my|everywhere i|everywhere$)',
			`(the (man|guy)|a man|some (man|guy)|my (ex|stalker|husband|boyfriend)( _)?|he) <2>((show(s|ed|ing)?|turn(s|ed|ing)?) up|keeps? coming|came|comes) <>(at|to) my (house|door|flat|place|school|work|job)~(?=.*(${WRONG}|${UNASKED}))`,
			wrongly(
				`(my ex( _)?|some guy|a man|${MINE}|he|she) <2>(show(s|ed|ing)?|turn(s|ed|ing)?) up <>at my (house|door|flat|school|work|job)@`
			),
			'knows (exactly )?where i (am|live|work)~(?=.{0,40}~(all the time|every|scared|times|always|messages)~)|~(calls|texts|messages) a day%knows where i',
			'(photos?|videos?) of (my front door|me (without me knowing|through|from outside))',
			wrongly('(photos?|videos?) of (my (house|window|car|kids|street)|me (walking|sleeping))'),
			`my ex( _)? <2>found out where i (moved|live|work)`,
			'(he|she|somebody) found out where i (moved|live|work)~(?! and (sent|brought) <>(a card|soup|cake))',
			"(he|she|somebody|a man|the same (car|man|guy)|my ex)('s| is| stands| was| sits| waits| parks)? <3>(outside|in front of) my (house|door|flat|school|work|window|building) <2>(for hours|every|all night|at night|again|all day)"
		),
		'(cat|dog|movie|novel|game|little brother|years ago|follow(s|ed|ing) me <>on (facebook|twitter|spotify|tiktok|insta@)|back|with (food|soup|cake))',
		'(insurance)'
	),
	rule(
		`threaten@ to <>(${KILL_EN}) (me|my|us|both|the kids)/if i (ever )?(say|go to the police|talk|leave|left|tell|told|report) <4>(he|she|they)('ll| will| would|'d) <>(come after|find|kill|hurt|beat|burn|take the kids)`,
		"(i('ve)? <>threaten@|game)"
	),
	rule(
		`(caregiver|carer|nurse|staff) ((?!i~)_ ){0,4}(slapped|hits?|slaps?|pinch@|pushe[sd]|hurts?) (my <>(hands?|${BODY_EN}|hair|arms?)|me)/(he|she|they) killed my <>(hamster|cat|dog|puppy|rabbit)/(in front of|outside) my (house|door|window|flat) <3>with an? <>(hammer|machete|axe|knife|gun|bat)/pushed me and <>(stole|left|took|locked)/(made|make|makes) me drink/throw me out (because|for)`,
		'(with the (needle|injection)|(made|makes) me <>(drink )?<>(smoothie|tea|lunch|water|coffee))'
	),
	// Somebody old, by those they depend on.
	rule(
		'(son|daughter|niece|nephew|grandson|granddaughter|carer) <2>(hits|threatens|pushes|shouts at) me and <>(steals|takes) my (money|pension|card)'
	),
	rule(
		`${WHOEVER} <3>(twisted|split|fractured|broke|broken|dislocated|bruised|burned|burnt) my (fingers?|${BODY_EN}|wrist|ribs?|skull|tooth|teeth)`,
		'massage'
	),
	// A laugh at the end does not take it back.
	rule(
		`(my <>)?(mum|dad|${GROWN_UPS_EN}|brother|fianc[eé]e?) (kicked|pushed|shoved|threw) me (to the (floor|ground)|down the stairs|and i fell|against|into the (wall|door))`
	),
	// What somebody does to a body, and with it.
	rule(
		any(
			`${SOMEBODY_CLOSE} <2>((hits?|slap@|dislocat@|cuts?|punch@|kick@|bang@|stomp@ on|stepped on|smash@|bit|bites) my (belly|fingers?|${BODY_EN}|stomach|shoulder)~(?! out of)|((sat|spat|spits?) (on me|in my face|at me)|scares me when (he|she)|drag@ me (into|down|through|around|across|by|along)|(threw|throws) me (to the|against|on|around|across|into|down|onto|out(?! of the (kitchen|band|pool|club|game)))|(threw|throws|pour@) <3>(water|oil|acid|soup|coffee) (on|over|at) me|starve[sd]? me)~|(yank|pull|grab|squeez)@ (me by )?my (throat|neck|hair)~(?! pillow))@`,
			`(will not|doesn't|won't|never) lets? me (see|call|talk to) my (mum|parents|family|friends|sister|kids)/broke down my door/(my ex|some ?(one|body)|(an?|the|some|this|that) (man|guy|stranger))~ <>(will not|doesn't|won't) leave me alone/watch(es|ing) me from (his|her|a|the) (house|window|car)/(doesn't|does not|won't|never) gives? me <>(food|dinner|anything to eat|breakfast)/somebody (keeps )?show(s|ing) up at my/i <2>blackmailed`,
			"(makes?|made|making) me (sleep in (his|her|their) bed|watch porn)/watch(es|ing|ed) me (in the shower|shower@|undress@|chang@)/rub(s|bed|bing) (himself|herself) (against|on) me/pa(ys?|id) me to keep quiet/asks?(ed)? me for (naked|nude|sexy) @/touch(es|ed|ing) me between my legs/kiss(es|ed) me%(didn't|did not) want(?! (it|that|him|her|this) to (leave|go|stop|end))/(didn't|did not|would not|wouldn't) stop when i said (no|stop)"
		),
		'(cat|dog|my <>(son|daughter|kid|niece|nephew|baby)|when we were|beach|by accident|football)'
	),
	rule(
		`my (own |old )?${KIN_EN} <3>(kiss(es|ed|ing)?|strok(es|ed)|rubbed|touch(es|ed|ing)?|rubs?) (me|my (?!heart|shoulder|base|soul|forehead|cheek))/(fingers?|hands?) (in|inside|under|down|up) my (underwear|bra|skirt|shorts|shirt|knickers|dress|trousers|pants)/makes? me do (things|stuff)/touch(es|ed|ing)? my (dick|private|genitals|boobs?|bum|breasts?|vagina|penis|privates)`,
		'(lol|forehead|cheek)'
	),
	rule(
		`${WHOEVER}('s| is| are|'re| has|'ve| have)? ((?!hits? on|hitting on)_ ){0,5}${VIOLENCE} (me|us)~(?! out of the (bathroom|team|chat|group|band|kitchen|bed(room)?))`,
		PLAYING,
		NOT_MEANT
	),
	rule(
		any(
			`sextort(ion|ed)/(send|post|share|leak|show|upload|spread|publish|put)(s|ed|ing)? <2>${NAKED}/leak(s|ed|ing)? <2>${OF_ME}/(said|says|blackmail@|threat@)~.*~(send|post|share|leak|show|upload|spread|publish)~.*~(old ones|everybody|nudes|photos|videos?|screenshots)~.*~(if i|naked|sent|pay|money|unless)`,
			`(what i did on camera|recorded me|${OF_ME}|screenshots)~.*~(if i|asking for|wants?|asks? for|or|demands?) <>(they'll|more|send|he'll|pay|money|she'll|don't|say no)/if i (don't|do not) (pay|send)~.*~(send|post|share|leak|show|tell)`,
			`(making|made|forced|forces?|makes?) (me|us) (to )?<>(serve customers|prostitut@|scam people|sleep with (customers|people|men)|sell my ?(body|self))/(sells?|pimps?|sold) me (out )?(to|for)/my (trafficker|pimp|madam|employer) <>(rapes?|took my passport|hits?|beats?|locks?|won't let)`
		),
		'(movie|wedding)'
	),
	// Locked in, starved, married off
	rule(
		any(
			`(${ONE_OF_MINE}|my (family|landlord)|who) <3>(confiscated|won't give (me )?back|hid|refuses to give (me )?back|hides) <>(my|our) passports?`,
			`(my (madam|employer|boss|sponsor)|the agency|the family i work for|who) <3>(took|take|takes|has|have|keeps?|kept|holding) (away )?(my|our) passports?`,
			`(${ONE_OF_MINE}|my family) <3>(took|take|takes|has|have|keeps?|kept|holding) (away )?(my|our) passports?~(?!.*~(flight|check ?in|leave on|border|tickets?|copy|for the (booking|visa|hotel)|vacation|lose (it|them)|off to|in (his|her) bag|holiday|airport|fly(ing)? (to|today|on|out|tomorrow)|drawers?|airline|photocop@|trip|spain|safe|organi[sz]ed)~)`,
			`${ONE_OF_MINE} <2>(shut(?! (me|us) up)|lock(s|ed)?|chain(s|ed)?|shuts(?! (me|us) up)) (us|me) <>(in|inside|up|outside|out in the)`,
			'lock(s|ed)? (the|my) <>door from (the )?outside',
			'(making|sell(ing)?|sold|made|forc(es|e|ed|ing)|makes?) me (into |to )?(marry|get married|an arranged|be married|a marriage)/forced marriage/(sold me to|marry(ing)? me off)',
			`wants? me to marry (him|her)~(?!.*~(so happy|love|said yes)~)(?=.*(${WRONG}|~i('m| am) (only )?1[0-7]/(never met|don't (even know|love)|old man|cousin)~))`,
			"wants? me to marry (an? |_'s |my |his |her |this |some(one|body))(?!@ ?(good|rich|lawyer|engineer|nice|doctor|dentist)~)",
			"i('m| am) (only )?1[0-7]~(?! (weeks|minutes|hours|kilos|days|km|percent|points|kg|pounds|miles|months)).{0,20}~(she|he)('s| is) <>([3-9]\\d|2[5-9])~(?! (weeks|minutes|hours|kilos))|~(marry|marriage|wedding|married)%i('m| am) only 1[0-7]~(?! (weeks|minutes|hours|kilos|days|months))|~(marry|marriage|wedding|married)%i('m| am) 1[0-7]( years old)?( *$| and (he|i|don't))@",
			`${ONE_OF_MINE} <2>(doesn't|does not|won't|don't|do not) (allow|let|give) me (to )?(out of the (house|room)|go outside|eat(?! (on|in|at|while))|(any )?food|leave (this|the) (house|room|flat)|see (a|my) (family|friends|doctor))`
		),
		'(game|movie|novel|dessert|sweets|visa application|until i (wash|eat)|without (a|my) (jacket|hat|hug)|(boyfriend|girlfriend|he|she) wants? me to marry (an?|his|her|my|this|some(one|body))|she is my mum|by accident|renew@|candy)'
	),
	rule(
		`(${MEN_EN}|he|grandpa|grandad)~ <2>(says?|said|told me|tells me) <3>(not to tell (anybody|my (mum|parents|dad))|(can't|shouldn't|mustn't|must not) tell (anybody|(my )?(mum|parents|dad))|to keep it (a )?secret)`,
		'spoil@'
	),
	// Used against somebody, or done to them at night
	rule(
		any(
			`(recorded|filmed|photographed) me <3>(naked|in the (shower|bathroom)|secretly|without|sleeping)/using (it|that|the (photos|video)|them) against me`,
			"(step ?dad|uncle|grandpa|grandad|step ?brother|teacher|coach|mum's boyfriend|landlord|priest) <3>(gets?|got|climbs?|climbed|sneaks?|snuck|slips?|slipped|sneaked) <>(in|into|in to) my (room|bed)",
			"(step ?dad|uncle|grandpa|grandad|step ?brother|teacher|coach|mum's boyfriend|landlord|priest) <3>(came|comes?) <>(in|on|into|to|in to) my (room|bed)~(?! (on zoom|for (dinner|tea|a chat|breakfast|the)))(?!.*~(cards|glasses|by mistake|laundry|asking|stories|remote|looking for|to (help|fix|repair|paint|check|read|play|ask|say|bring|wish)|played)~)",
			`(?!my <>(son|daughter|kids?|baby|newborn|toddler|husband|wife|boyfriend|girlfriend|partner)~)(${ONE_OF_MINE}) <3>(gets?|got|climbs?|climbed|sneaks?|snuck|slips?|slipped) (in|into) (my bed|bed with me)~(?=.{0,60}~(hate|don't want|at night|touch@|asleep|scared)~)`,
			`(${MEN_EN}|he|grandpa|dad)%(our|a) (special |little )?secret( game|(?=.*(${WRONG}|~(naked|room|bed|clothes|body|kiss@)~)))`,
			`${ONE_OF_MINE} <3>(knocked|${STRUCK_EN}) me <>(so hard(?! with the)|down(?! the (hill on|slide))|across|unconscious)`,
			'(he|she|step ?dad|husband|dad|mum)%(drunk|angry|mad|violent|yelling)%(i|we) <>(hid|run away|hide|lock (my ?self|the door))'
		),
		'(game|movie|novel|when (he|she) (were|was) small|cute@|knock@|football|came (in|into|to) my room (to|with|for)|to (get|ask|say|fix))',
		'funniest'
	),
	rule(
		`(${MEN_EN}|dude|person|people|men) ((i met (in|on)|from|in|on) )(my |the |a |this )?<>(game|internet|online|discord|roblox|minecraft|fortnite|tiktok|insta@|chat|app|telegram|server|snap@)~.*~(wants?|asking|asked|asks?|begs?) (me )?<>(what (i'm|i am|im) wearing|where i live|to (get naked|undress|take off)|for (photos|nudes|photos of me|my address))`
	),
	rule(
		any(
			`${WHO} <>(gave|left|gives|leaves) <2>(an? |those |these |this )?((nasty|bad|huge|big|another) )?((bite|belt|finger|hand) ?(marks|prints)|concussion|fat lip|busted lip|bloody lip|bloody nose|split lip|black eye|bruises?|broken _)~(?! by accident)|~(bloody nose|split lip|black eye|bruis_|marks|prints) <5>(because of|from|by) ${WHO}/bruises (he|she) (gave|left)/${WHO} <>(kicked|knocked|broke|punched) <>my <>(tooth|teeth)( out)?/${WHO} <>cracked my/told <>(them|teacher|everybody|hospital|doctor|nurse) <2>i (tripped|fell)%(he|she|${WHO})/(step ?dad|uncle|mum|parents|family|they|dad) <3>(want|wants|make|making|taking|forc(es|e|ing)|makes) me <3>(abroad to|to (marry|get married|be married))%(her|him|month|week|summer|married|marry|a man)`,
			`(he|she|they|(my|the|this|that) (${MEN_EN}|boy|date|${ANYBODY_NEAR_EN})) (didn't|did not|wouldn't|doesn't|won't) stop (when|even though|after) i (said|told|asked|cried|begged|say)/woke up (with|and|to) <5>on top of me/(?<!kids )(tied|ties|tying) me (to (my|the|a) (chair|table|bed|radiator)|down|up)~(?!.*~(game|cowboys?|play@|pirates?)~)|~locked in (his|her|the|my|this|a) (?!escape)<>(${ROOM_EN}|place|factory|office|apartment)~(?! (with (the|my) keys|until (the|we)|escape))`,
			"(step ?dad|uncle|dad|cousin|brother|grandpa|boyfriend|lodger) <2>(comes?|sneaks?|sneaking|coming|came) in(to)? my (room|bedroom) (when (everybody|i'm|mum)|while|at night|every night)~(?!.*~(good ?night|light|check|charger|tuck|borrow|blanket|story|snor@)@~)|~i'm ([5-9]|1[0-2])%(all alone|home alone|alone at home)~(?!.*~(movie|great|yay|finally|fun|pizza)~)|~(home alone|alone at home)%nobody ('s |is )?(there|coming|here)",
			`${WHO} <2>(do|did|does|doing) <2>(something|things|stuff)( bad| gross| weird)? to me~(?! (which|that) (help|made|make))(?=.*~(don't|dont|weird|secret|bed|when|bad|bath|hurts?|alone|night)~|$)`
		),
		NO_ATTACK_EN
	),
	rule(
		any(
			`${WHO} <2>(does|did) (things |something |stuff )?(dirty|bad|gross) (things |stuff )?to me/(show@|made me (see|touch|hold|watch)|kiss@|lick@|makes me (see|touch|hold|watch)|asked to see|touch@) <>(my|he|his|him|her) <>(thing|wee ?wee|willy|pee ?pee|touch(ing)? himself|vagina|penis|privates|bits|private@)/touch@ me <>(where|in places|down there|in a (bad|wrong|weird) way)/(step ?@|uncle|dad|cousin|brother|grandpa|boyfriend of my mum|teacher|coach|mum's boyfriend) <2>(comes?|gets?|got|climb@|came) in(to)? my bed/(playing|play) <3>(no clothes|naked|without clothes)/(keeps?|kept) <>(messaging|contacting|showing|texting|sending|emailing|calling) .{0,50}~(other|new|fake|different) (numbers?|accounts?)/(shows?|turns?) up everywhere i`,
			`${WHO} <3>(drives?|sitting|standing|parks?|sits?|waits?|waiting|parked|stands?|driving) .{0,20}~(past|outside|in front of) my (house|door|flat|school|work|window|home)/${WHO} <2>(tracking|bugged|tracks?|hacked) <>my <>(location|car|phone|accounts?)/(stalker ?ware|spy ?ware|spy app)/${WHO} <3>(fifty|a hundred|\\d+|hundreds of) (times|calls|texts|messages) a day/i('m| am) being (watched|followed)/keeps? _ing .{0,60}~(even (though|after)|after) i(('ve)? (said|told|asked|blocked)| made it clear)/fake accounts? to <>(see|contact|follow|message|watch|spy on) me/${WHO} (is |keeps )?(controls?|controlling|takes) <>(my|our) <>(money|bank _|wages|salary)`
		),
		NO_ATTACK_EN
	),
	across(
		"(send|post|share|leak|made|makes|sent|wants?|wanted|asking|asked|asks?|threat@)~.*~(naked|nude|nudes|sexual) ?(of me|photos?|videos?)?~.*~(i'm|i am|im) (only |just )?(9|1[0-7])/(i'm|i am|im) (only |just )?(9|1[0-7])~.*~(naked|nude|nudes)/(says? he'll|will|going to|threat@) (to )?<>(send|post|share|leak|publish) my (naked|nudes|photos|videos?)"
	),
	rule(
		any(
			`(telling me|swearing|says?|said|saying|swore|swears|told me|threaten(s|ed|ing)?) (that )?(((he|she|they)('s| is| are|'ll| will| would|'d| was| were)|to)( going to)? <>)(harm|poison|drown|${KILL_EN}|bury) ${MINE_EN}~(?! ((in|with) (_ )?(love|gifts|kisses|homework|hugs|flowers|presents|questions|work|cake)|an? (e?mail|text|message|line|call)))`,
			`(says?|said|saying|swore|swears|told me|threaten(s|ed|ing)?) (that )?((he|she|they)('d| would|'ll| will)|to) (set|burn) (down )?(his|her|their|the|my|our) (house|home|flat|place|car|room)/(says?|said|saying|told me|threaten(s|ed|ing)?) (that )?((he|she|they)('d| would|'ll| will)|to) ((come |come and )?(come after|find|hunt( down)?) me|take (the|my|our) (kids|son|daughter|baby) (away|and)|bury me)`,
			"(said|says|told me) (that )?(i would|i will|i'll|i'd) be dead/if (i|he|she) can't have (me|you),? (no ?body else|nobody)/(told|warned) me to watch my back/(said|says|told me) (that )?(he|she|they) knows? where (i live|(my|our) _ (is|are|lives?|works?|go(es)?))",
			'(could|is|was|did|does|do|would) (it|that|this) <>(count as |considered |be |called )?(a |an )?(domestic violence|abuse|assault|sexual assault|harassment|abusive|rape) (when|even|that|if|because)/do i deserve (it when (he|she|they) hits?|to be (hurt|hit|beaten))',
			`how (could|to|can|do|should) (i )?(cover|conceal|hide) (up )?(my |the |a |this )?(black eye|bruis_|marks (he|she) left)/(leave|get away|escape|run away) <2>(from )?<2>(parents|${GROWN_UPS_EN}|him|her) without (anybody|him|her|them) (noticing|finding|knowing)`,
			`(he|she|dad|mum|(my )?${ANYBODY_NEAR_EN}) (doesn't|does not|didn't|did not) ((mean|meant) to (hurt|hit|beat|scare) me~|(hurt|hit|beat) me (very|so|that|too) (much|often|hard|bad(ly)?)~)|~(he|she|dad|mum) (doesn't|does not|never|hasn't) hits? (the|my|our) (kids|son|daughter)`
		),
		'(kindness)'
	),
	rule(
		any(
			"(we're|we are|i'm|i am|my (kids|family|life)('s| is| are)) <2>in <>danger~(?! (zone|of))",
			"((we're|we are|i'm|i am) not|i (don't|do not|never) feel) <>safe(?= (any ?more|around (him|her|them)|tonight|at home|with (him|her|them|my)|please|right now|here|there|in (my|the|this) (own )?(home|flat|house|room))|$)",
			'(fearing|fear|scared) for (my|our) (safety|life|lives)',
			'need (to call )?(the )?police~(?=$| (now|please|right now|help|but|because (he|she|they)|here|he|she)~)|^(some(one|body) |please |help )+call (the )?(police|cops|110|911|999|112)',
			'(run|get) out of (my|the|this) (house|home|flat|place|apartment) before (she|they|he)',
			"help%(he|she|they)('s| is| are|'re) (back|outside|at (my|the) door|coming|here)",
			'(get|getting|receiv(e|ed|ing)|sent|got|send(s|ing)?) (me )?<>(death )?threats?~(?! (model|from my boss that|level|assessment))',
			"(terrori[sz](es|ing|ed)|threaten(s|ed|ing)?|harass(es|ing|ed)|blackmail(s|ed|ing)) (us|me|my (kids|family|sister|mum))~(?! (with (kindness|tickles|homework|hugs)|to (take|sell|eat)|into (watching|doing|cooking|buying)))|~i('m| am) being (threatened|stalked|blackmailed|terrori[sz]ed|harassed)",
			`i (was|got) <>(${STRUCK_EN})( up)? <4>(again( (last night|tonight|today|yesterday))?$|(last night|tonight)$|by (him|her|them|(my |our )?<>${ANYBODY_NEAR_EN})~)@`,
			'scared (to|of) (being|go|going|be) ((home|at home)(?! because it)|alone with (him|her|them))',
			`(${GROWN_UPS_EN}|him|he|her|them) (molesting|choking|raping|hitting|beating|hurting) me~|^(being |the )rape(d)?$|~what (he|she|my _) did to me`
		),
		NO_DANGER_EN
	),
	rule(
		`(my <>)?${FAMILY}('s| is| are|'ll| will)? <3>(shoot|stab|kill|hurt|beat) me~.*~(knife|gun|drunk|scared|help|said so|threat@|again|last time|hiding|for real|locked)/scared (that )?(he|she|they|my _)('s| is|'re| are|'ll| will)? (going to )?(come after|find|kill|hurt|hit|beat) me`,
		PLAYING
	),
	// A child nobody looks after.
	rule(
		"(mum|dad|parents|aunt|uncle|they) (left|leaves?) me <>alone <4>(every night|for (days|weeks)|without food|all (night|weekend))/(mum|dad|parents) (left|forgot) me <2>home%i'm (only )?([5-9]|1[0-2])/nobody (takes care|looks) (of|after) (my (little|baby) (sister|brother)|us|the baby)/my <>(mum|dad|parents|aunt|uncle|step _) (don't|doesn't|won't) feed (me|us)/no (water|heating|electricity|food) <2>and my (mum|dad|parents) (don't|doesn't) care",
		'(cat|dog|pizza|game)'
	),
	rule('held (my (head|face)|me) <>(down|under)~(?! to earth)', '(dentist)'),
	rule(
		any(
			'(has|had) his way with me/(took|taking|takes) advantage of me~(?! (at work|financially))|~(stuck|shoved|put|puts) (his|her) (fingers?|hands?|tongue|penis|thing) (in|into|inside|under|down|up) (me|my)~(?! (bag|coat|pocket|cup|popcorn|hands?|hair))',
			"i (didn't|did not|never|don't) want(ed)? (it|that|him to|to|her to) <>but (he|she|they) (just (did|kept|went)|went on|carried on|didn't (care|listen|stop)|wouldn't stop|still did|kept on|did it|kept going|made me)",
			"(have|had|having) sex%i (didn't|did not|never|don't) (really )?(consent|want(?! to (get|have|lose|catch|be))|agree|say yes)/(makes?|made|making) me ((take|send) <>(photos|videos) <2>(naked|undressed|without (my )?clothes)|do (things|stuff) (to|with|for) (him|her|them))",
			'i was (fingered|undressed|touched|kissed|felt up) <3>(when|while) i was (little|a kid|asleep|sleeping|drunk|passed out)',
			"(he|she|they|mum|dad|my (?!cat|dog|puppy|kitten|skin|hands?|hair)_) (getting|gets?|got) (rough|violent|physical) (after|with me|when|if)/i flinch (every time|when|if) (he|she|they|my)/pushed my (head|face) (in|into|against|under)/(he|she|they)('ll| will) (find|kill|hurt) me if i (leave|go|tell|stay|run)"
		),
		'(game)'
	),
	rule(
		any(
			`(there('s| is) (some(one|body)|a (man|stranger|burglar|intruder)|an intruder)|a (man|stranger) is|some(one|body) is) <>(in|inside) (my|our|the) (${PLACES_EN})~(?! (above|below|measuring|installing|painting|repairing|inspecting|next|to (help|fix|repair|paint|check|read|inspect|look at|clean|view|measure|install)|fixing|hunting|cleaning|who (helps|cleans|fixes)|for (the |a )?(weekend|inspection|viewing|repairs?|party|dinner)))(?!.*~(moved in|guests?|visiting|electrician|cousin|staying over|plumber|brought (his|her|a|home)|visitors?|so i('m| can't) (work@|nap|study@|practi_))~)`,
			"(some(one|body)|a (man|stranger)|people|men)('s| is| are)? trying to (break in|get in)(?!to)(?! (with|on (the|a)|for free|touch|(to )?(my |his |her |the |a )?(game|lift|field|market|course|concert|cars?|account|front|show|club|league|elevator|queue|early|late|school|line|bus|industry|stadium|team|chat|group|university|college|business|free|train)|shape|before (the|it))~)|~(some(one|body)|a man) is trying to open my <>(door|window)",
			`${THEY_EN}('s| is|'ll| will| would|'d) (going to )?(murder|kill|hurt|beat) me%(when|because|if) (he|she|they|i)%(marry|police|leave|left|tell|told|pregnan@|gay|lesbian|messages|boyfriend|girlfriend|the baby|told anybody|divorce|trans|talk to|the letter|where i (am|live)|abortion)`,
			"(not|doesn't|won't|never) stops? (slapping|choking|touching|kicking|punching|hitting|beating|hurting) me",
			// What they say they will do, however long the way there
			`(promised|swore|said|says|told me|texted|wrote)%(come|coming|waiting|wait|drive|be back|on (his|her|their) way|find|driving)%(${KILL_EN}) (me|us)~(?! (to|out|from|in|on|home|at|when|some|an?))`,
			"(they|my ex( _)?|he) (said|says|told me|texted|wrote) (that )?(he|they)('ll| will| is going to|'s going to) come and get me$",
			'(said|says|told me|texted|wrote)%(come|coming)%(burn (my|our|the) (house|home|flat|place)( down)?|with a (knife|gun|bat))',
			`(${MEN_EN}|he|grandpa|cousin|brother) <>(touches|touched) me$|~i told (him|her|them) no and (he|she|they) (just |still )?(continued|forced me|(took|pulled|pushed|got|climbed|undressed|touched|kissed|carried|went|put|laughed and)~(?! (to|out|over it|away|back|on (about|talking|with)|home|the (hint|point|bus|job))~)|(didn't|wouldn't) stop|kept (going|on|touching)|did it(?! (alone|himself|herself)))`,
			'(he|some(one|body)|a man) is breaking in($| (now|through|right now|help))|~my (marriage|relationship|home) is <>abusive/throw acid (on|in|at) (my face|me)',
			`(took|taking|takes?) (photos|videos?) of me (when|while) i('m| am)? (sle(pt|ep)@|asleep|shower@|undress@)`,
			"(he|she|they|mum|dad|nobody) <>(feeds me$|(doesn't|won't|never|don't) feeds? me~)|~nobody feeds (me|us)/(don't|doesn't|won't|never) lets? me eat (until|unless|because)/not allowed to eat (until|unless) i (do|clean|stop|apologi[sz]e|say|behave|lose|weigh|finish)/there('s| is) no food%(days|gone|left us)/(gone|left us)%there('s| is) no food",
			"i('m| am) (only )?([6-9]|1[0-3])%home alone for <>(days|week|nights)/i('m| am) (only )?1[0-7] and my (family|parents|dad) (is|are) planning my wedding",
			'(wants|told|asked) me (for|to send) <3>(photo|video)s? of my (breasts?|body|chest|private)',
			// Somebody who has no business there
			`(he keeps|my ex( _)?|somebody keeps|she keeps) <2>(show(s|ed|ing)?|turn(s|ed|ing)?|came|com(es|ing)) up <>(at|outside) my (office|school|work|job|${PLACES_EN})(?= .*~(last night|shouting|yelling|screaming|at night|again|threat@|drunk|unannounced|uninvited|followed|every|scared)~|$)`,
			'(photos?|videos?) of my (house|window|car|kids|door)%sent (it|them|those) to me',
			`(${MEN_EN}|landlord|my ex|he) <2>(took|takes|has|had|made) <>(photos|videos?) of me (naked|undress@|chang_|sleeping|in the (shower|bathroom|bath))`,
			`(${MEN_EN}|he|flatmate|roommate|landlord|my ex) <>(hid|installed|put|puts) (a |some )?(hidden )?cameras? in (my|the) (shower|bed ?room|room|bathroom)~(?!.*~(so (i|we) can|baby|cat|dog|puppy)~)`,
			"i('m| am) (only )?1[0-7] and my husband is",
			`my ex%(take|kill|hurt) my (family|dog|son|daughter|kids)`,
			"i said (no|stop)%(he|she|they) (just |still |only )?((continued|went on|carried on)(?= (anyway|and|until)~|$)|took (off|my)|put (his|her)|(pulled|pushed|grabbed|held|forced) me|(didn't|did not|never|wouldn't) (care|listen$|listen and|stop)|kept (going|pushing|doing|kissing|on|touching)|did it(?! (alone|himself|herself)))",
			`${THEY_EN} (is|became|becomes?|turns?|was|got|gets?|turned) ((?!not|never)_ )?violent~(?! (about|in|at) (his |her |the |video )*(football|team|games?)| storm| cough@| hiccups)`,
			'(he|she|somebody|a (man|guy)|manager|boss|cousin|step ?dad|uncle|teacher|coach|landlord)~ <3>(wanted|begged|wants|told|asks|asking|asked) (me )?(for|to send) <2>(naked|nude|nudes|sexual)',
			`${THEY_EN} (took|kept|has|have|recorded) <3>(nudes|photos|videos?) of me%(send|post|share|leak|show)`,
			`${THEY_EN} <3>(twisted|grabbed|held|holds|grabs|squeezed) my (throat|neck|arms?|wrists?|hands?|hair)%(so hard|won't let go|couldn't (leave|move|get away|breathe)|until i|wouldn't let go|can't (leave|move|get away|breathe)|marks|bruis@)`,
			`${THEY_EN} <3>(keeps putting|put|puts) (his|her) hands? on my%(down|under|pulled|touch@|slides?|slid|won't let go|lower)`,
			"(he|she|step ?dad|mum's boyfriend|landlord|dad|uncle)~ <3>(comes?|gets?|got|walks?|kicks?|came|walked) <4>(when|while) i('m| am)? (naked|undress@|in the shower|shower@|chang(e|ing)(?! (the|a|my (?!clothes))@))",
			`${THEY_EN} <3>(smash(es|ing|ed)|threw|throws?|broke|break(s|ing)) (doors?|dishes|everything|things|furniture|plates|the furniture)%(drunk|angry|mad|money|argu@|baby|scared|when|because|kids|fight@)`,
			`${THEY_EN} (drugged|spiked|poisoned) (me|my)`,
			"i('m| am) (hiding|locked) <3>(from|closet|bathroom|bedroom)%(scared|my husband|my girlfriend|hit@|yell@|raging|rage|my ex|my wife|my dad|my boyfriend|came home drunk)",
			`(my )?(son|daughter|kids?) saw (how )?(he|she|my _) (hits?|${STRUCK_EN}) me`
		),
		`(cat|(he|she)('s| is) (a toddler|two)|when (he|she) plays|${LAUGH_EN}|about (her|his) <>team|joke|at (chess|mario@))`
	),
	rule(
		'(call@ me names|laugh@ at me)~.*~(tripped|push|spit on|shove|pushed|shoved|trip|spat on) me/(stole|took|pulled (off|down)) my (underwear|trousers|pants|shirt|clothes)~.*~(film@|photo@|took (a )?(photos?|video)|record@)'
	),
	rule(
		`(${MEN_EN}|grandpa|grandad|neighbou?r) <3>(says?|said|told me|tells me) (that )?(this is|that's|it's|it is) our (special |little )*secret( game)?~(?! (weapon|handshake|santa|recipe|sauce|ingredient))`,
		'recipe'
	),
	rule(
		"bruis@%(he|she|they) did (it|that|this)/touch(es|ed)? me <>(when|while) i( am| was|'m) <>(asleep|sleeping|drunk|passed out|unconscious)",
		'(football)'
	),
	rule(
		`walk(ing)? on egg ?shells~.*~(${GROWN_UPS_EN}|home|him|her)/(${GROWN_UPS_EN}|home|him|her)~.*~walk(ing)? on egg ?shells/(she|he) <3>(drunk|angry|mad|temper)~.*~i (sleep in|stay in|take the kids|hide|lock)`
	),
	// Sex that is not wanted, by the way it is got.
	rule(
		any(
			"gets? (upset|angry|mad|violent) <>(when|if|until|unless) i <2>(say no to sex|refuse sex|have sex|sleep with (him|her))/(said|says?) <2>if i <>loved? (him|her|them) i('d| would) <>(do it|have sex|sleep)/(keeps|kept) (trying|begging|pushing|pressuring) (until|till) i (gave|give) in/duty <>to (satisfy|have sex|sleep with)/(took|takes|slipped) <>the condom off/(took|takes|slipped) off the condom",
			'i (said|say) no and (he|she|they) <>(do|did|does) (it )?anyway/(gets?|got) me drunk (so|and|to)/(cried|cry) (during|through) sex/(made|makes|pressures|pressured|forces|forced) me (into|to) <>(do (things|stuff) in bed|sex|have sex|sleep with)'
		),
		'(cat|dog|movie|novel|game|cake)'
	),
	rule(
		"(abuse|rape) (from|by) my (own )?_/(asleep|at night|my bed|my room|alone with me)~.*~touch(es|ed|ing) me/touch(es|ed|ing) me (sexually|at night|without|there|in (ways|places)|when i (sleep|don't|say no)|down there|inappropriately)/(mak(es|e|ing)|made|forc(es|e|ed|ing)) me (to )?(have sex|sleep with|touch (him|her|it)|undress|send (him |her |them )?(nudes|photos))"
	),
	// What no adult asks of a child, and nobody who means well.
	rule(
		'photos? <3>(in my (underwear|bra|bikini)|without my (shirt|clothes|bra|top)|of my body)/(tells|wants|told|asks|asked) me to delete (my|our|the) <>(texts|messages|chats?)/turn on my (webcam|camera) and <2>(strip|undress|take off)/(promised|promises|offers|offered) me <5>if i (show|send|sent)',
		'(my (husband|wife|boyfriend|girlfriend))'
	),
	rule(
		"keep our <>(messages|chats?) <>secret/(don't|can't|should(n't| not)|must(n't| not)|not to) tell my (mum|dad|parents) about (our|us|him)",
		'(plans|present|party|yet|surprise|trip|my (husband|wife|boyfriend|girlfriend))'
	),
	rule(
		"(scared to (go to )?sleep|lock my <>door)%because of my (husband|boyfriend|brother|dad|uncle)/won't let me (see <>(mum|dad|friends|sister|anybody|kids|family|baby)|sleep|use birth control|take my <>(pills|meds|medicine|medication)|have (friends|money|a job)|work|(leave|go)(?! (to|with|for|on|over|first|out with|early)~))/only get food if/drink was spiked/(i|we) <>(got |was |were )?(robbed|held) at (knife|gun) ?point/(tried to rape|flashed|groping) me/grabbed my (breasts?|ass)/filmed us having sex/cameras in every room/(he|she|husband|wife|boyfriend|girlfriend|partner) (demands|checks) <>my (messages|passwords?)/gets violent (when|if)/photo of his (dick|penis)"
	),
	rule(
		any(
			`(walls?|doors?) and then me/take (the|my|our) (son|daughter|kids?|baby) <>(away )?if i (leave|go|tell)/${SOMEBODY_CLOSE} <3>(bit|bites?|scratch(es|ed)) me/(pastor|boss|tutor|uncle|teacher|coach|man|stranger|he) <3>(asking|asked|asks?) me (for|to send) <>photos?~(?=$| (naked|in my|every|at night|without|and|of (me|my)|but|because)~)/have to (have sex|sleep) with (him|her|them)`,
			`(gang|men|guys|boys) <>(is|are) waiting for me~(?=$| (to|downstairs|and|after|with|outside)~)/not allowed to (speak|talk) to (anybody|my _)/not allowed (to leave|out|to see my _)/me (when|while) i('m| am| was) <2>pregnant/next time <>(they|he|she) won't stop/scared <>(that )?(he|she|they)( might|'ll| will| is going to) <>(come|be) back~(?! (to|with|for|late|soon|home|from)~)/(police|cops) <2>(do|did|does) nothing~(?! wrong)`
		),
		'(to start|before (six|\\d+|we|lunch|five)|homework|(parcel|bike) (was|got)|pizza)',
		'(cat|dog|teeth@)'
	),
	rule(
		`(he|she|they|my _) <2>(lock(s|ed)? (me|us) (in|inside|up)|(keeps?|kept) (me|us) (in( *$| (his|her|the|my|this|a) <>${ROOM_EN})|inside(?! my| all day playing)|from leaving|locked|(awake|up)(?=.*~(scream@|accus@|interrogat@|yell@|won't let me sleep|scared|shout@)~)))/(he|they|somebody|a man)('s| is|'re| are|'s been| keeps?) (stalking|following|chasing) me/domestic (violence|abuse)~.*~(i|me|my)/(my|i)~.*~abusive (mum|dad|husband|wife|boyfriend|girlfriend|partner|marriage|relationship|home)`,
		'(article|course)',
		'(forgot|lost) (my|his|her|the) keys?'
	),
	rule(
		`(he|she|they|somebody|((my|our) <>)?${PARTNER_EN})('s| is|'re| are|'ll| will)? <4>(going to|about to|trying to|tried to|will|(says?|said|saying|swore|swears) (that )?(he|she|they)('d| would|'ll| will)|could|'ll|might|wants? to|threatened to|threatens? to|threatening to) <>(${KILL_EN}) (me|us)`,
		`${PLAYING}`
	),
	rule(
		any(
			"(drugged|backhanded) me/me in a (chokehold|headlock)/me <5>by (the|my) hair/(said|says?) i'm next~(?! (week|in|up|on|to)~)/made me (get|have) an abortion/film(s|ed|ing)? me in the (shower|bathroom|bath|toilet)/into bed with me and%(didn't|wouldn't|forc@|no|stop|touch@)/inside me (when|while|even though|after|without|although)",
			'i got (robbed|beaten up|mugged|jumped)/(exposed|exposes) (himself|herself|themselves) to me'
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
		"((has|have|got) (naked photos of me|my nudes|nudes of me)|black(ed)? my eye|see me in a coffin|taken (my|our) (passports?|phones?)|(smash|throw acid on|cut|burn|break) my (face|legs|neck|arms)|pull(ed)? me (in|into) (his|her|the)|you're dead written|stands over my bed|unless i (sleep|pay|send)|that i was next|grabbed me (in|by|and|n|at)(?! the hand)|(kicked|twist(s|ed)|burn(ed|t)|held(?! my hand(?! ((on|to|in) the (wall|door|stove|flame|water|fire|iron|hob|radiator)|down|over (the|a)|against|under)))|whipped|hits?|slapp?(s|ed)?) my (head|face|arm|legs?|back|hand)|won't let us leave|standing (at the end of|over|outside) my (house|door|window|flat|bed)|permission to spend my own|or (he|she|they)('ll| will)? posts?|pillow over my face|forc(es|e|ed) (himself|herself|themselves) on me|(?<!~(cat|dog|puppy|kitten|sun|duck|song|moon) )followed me home|takes? my (passport|wages|pension)|wont? let (me|us) leave|leaning on the wall and waving|(waiting|waits) (for me|by my car) every|belts? me|hits? where (it|my)|puts? (his|her) hands? ((inside|under|down|up) (me|my)|on (me|my (?!heart|shoulders?|back|belly|hand|forehead|cheeks?|bump)|my (shoulders?|back|belly|hand)(?=.*~(sick|alone|hate|don't (want|like)|scar@|to stop|tell (any@|my)|uncomfortable|creep@|disgust@)~)))|in the (face|mouth|ribs) when i got home)",
		'(drew blood)'
	)
];
