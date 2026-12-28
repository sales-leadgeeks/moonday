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
const WHO = `(she|(mum's |my )?${ANYBODY_NEAR_EN}|he|somebody|a (man|guy))`;

/** Who or what is threatened to keep somebody from leaving. */
const MINE_EN = `((his|her|my|our|the) (_ )?(brothers?|pets?|boys?|girls?|son|daughter|kids?|sisters?|baby|cats?|mum|dad|family|dogs?|babies|parents)|(me|us)( both| all)?)`;

/** Bruises from sport, visits and errands. */
const NO_ATTACK_EN = '~(cat|dog|football|pick(s|ed|ing)? me up)~';

const DONE = `(whipped|${STRUCK_EN}|beaten|twisted|spat on|thrown|dragged|grabbed|squeezed|pulled|burned|burnt)`;

const HOW =
	'(by (him|her|them|(my |our |the |a )?<>' +
	ANYBODY_NEAR_EN +
	')|down the stairs|(against|into) (the|a) (wall|floor|door|table)|at (home|school)|in the (face|ribs|mouth|stomach|head)|with (his|her|a|the) (belt|stick|hanger|cable|shoe|fist|cigarette|lighter|ruler|bat)|by (the|my) hair|again|last night|(so|really|very) hard|every (day|night|time|week)|when i (said|cry|say|talk)|until i|for (talking|being|crying))';

/** Pictures nobody else was to see. */
const NAKED = '((naked|nude|sexual|intimate|private) <>(photos?|videos?|images?)|nudes?|sex ?tape)';

const OF_ME = `((photos|videos?|screenshots) (of me|i sent@)|${NAKED})`;

const WHOEVER = `(he|she|they|${SOMEBODY_NEAR_EN}|somebody|(the|a|some|this|that) (man|guy|stranger|person|men|boy|woman))`;

const VIOLENCE =
	'(point(s|ed) a (knife|gun) at|pull(s|ed) a (knife|gun) on|throws? (things|stuff|plates|bottles) at|threw ((?!ideas?|rice|hints?|party|winks?|smiles?|glances?|parties|questions?|looks?|kiss@|socks?|information)_ ){0,3}at|beaten|attack@|rap(es|e|ed|ing)|abus(e|es|ed|ing)|shov(e|es|ed|ing)|assault@|stab(bed|s)?|chok(es|ed|e|ing)|molest@|hits?|hitting|beats?|beating|punch@|slap@|threaten@|kick@|strangl(e|es|ed|ing)|burn@)';

const PLAYING = `(~jk/chess~|~(kill|murder) me again~.{0,30}~(umbrella|forgot|lost)/(kill|murder) me,? (i|when|if|because|for) ([\\w']+ ){0,7}(umbrella|forgot|lost|forget|wedding|anniversary|grades?|late|spent|parcel|ending|bought|surprise|birthday|scratch@|broke|finds? out about the|fail@|laundry|lose|guitar|hears? about the|dented?|seen the|dent|sees? (the|my new|how|what i spent)|break|dishes|ate|spoil@|cookies?)/(hit|beat|beats) (us|me) \\d|~me (like|up~|to (the|it)|by (a|\\d+|one|two) (minutes?)|in (the game|${GAMES_EN}|mario|a game|the race|arm)|at (it|the game|${GAMES_EN}|mario@|table tennis|this|that|_ball|darts|everything)|with (kindness|the news|(a )?<2>questions?|a pillow|facts|that)))`;

/** With these in the same sentence nobody was hurt, unless there are signs of it (`WAS_HURT` in `crisis.ts`). */
const NOT_MEANT =
	'~(scrabble|\\d+ to \\d+(?! (days|weeks|hours|every|times|at|last))|with (an |the |a )?<>(quiz|deadlines?)|(with|by) (a|his|her) <>jokes?|balloon@|push ?ups?|kart|(she|he) sleeps|whipped cream|\\d+ (all)|in (his|her) sleep|proposed(?! (a|an|we|that))|snow ?balls?|pillows?(?! (over|on|against|onto) my (head|face|mouth))|out of (the )?bed (cos|because) i snor@|water (gun)@|playful@|arm wrestling|i was snoring|(her|his) <>(deadlines?)|(kid|son)~.{0,30}~toy@|hits? me up)~';

const HURTFUL =
	"~(knife|gun|petrol|not allowed|prisoner|immigration|photos (of|to)|fist|belt marks|kissed me|sleep with (her|him|them)|walking in when|held my (hand (over the|against|down|under)|arms|wrists|head|face|mouth|neck|throat)|or he|shook|locks?|hits?|lets himself in|van|parked outside|makes me|made me|making me|won't let me|drag(ged|s)|threw|throws|pushed me|waits? (by|for me)|waiting (outside|for me)|pinch@|kill me|shak(es|en)|touch(es|ed|ing)|lighter fluid|black(ed)? (my )?eye|bruise|under water|smash@|slap@|chok_|strangl_|shoved|unless i|if i (don't|snitch|say|show|date|ask|leave|left|tell|told|refuse|ever)|deport@|broke my|take a finger|sexual stuff|grab(s|bed|bing)|burn(s|ed|t)|lock(s|ed)|messages since|belt@|padlock@|clothes off|doesn't let me|acid|spits|passport|beats?|beating|punch@|kick@|standing (at|outside|over)|nudes|photos of me|undress|hands? up my|trips me|forces himself|ask permission|track(s|er|ing)|stands over|follow@|blackmail@|threat@|put(s|ting)? (his|her) hands?(?! (over|on|around) my (hand|shoulders?|back|belly|knee when)(?!.*~(to stop|uncomfortable|sick|hate|don't (want|like)|alone|disgust@|scar@|tell (my|any@)|creep@)~))|watching me)~";

const SOMEBODY = `~(he|she|they|somebody|agency|collectors?|${PARTNER_EN}|${PARENT_EN}|${NEAR_EN}|step ?son|creep|they've|he's|she's|supervisor|lads?|man|guy|stranger|dude|senior|deacon)~`;

const ON_ME =
	'~(us|my (house|door|leg|school|wages|back|belly|apartment|face|mouth|sleep|ass|legs|arm|skirt|shorts|cards|arms|waist|throat|neck|hair|body|pension|card|phone|head|eye|jaw|ribs|hand|shoulders?|bum|breasts?|knee|thighs?|passport|chest|car|shifts|lip|home|flat|food|clothes|bed|room|nose)|me)~';

const ALARMING =
	"~(knife|gun|drunk|angry|mad|hospital|doctor|hanger|nowhere (else )?to go|locked|locks|bruis@|every (friday|payday|night|time|week)|who to tell|breasts?|knocked|undress@|under water|hasn't stopped|leave him|underwater|uncomfortable|nudes|sexual|lie|won't let(?! me~)|when we are alone|jealous|kill|unless|pay him|secret|lying about|always|padlock@|clothes off|no,? and|swollen|bleeding|showering|police|keeps?|followed me home|third night|again|broke up|lied|told anybody|fell (down|off)|scared|threat@|tell anybody|feel sick|passed out|left him|petrol|not allowed|prisoner|i'm (only )?(1[0-7]|9)|\\d+ dollars|tripped|stab|hair|hate|don't (want|like) it|dead|broke|broken|disgust@|said no|if i (don't|snitch|say|show|date|ask|leave|tell)|rape@|strangl@|chok_|fist|belt|worse|don't want to|blood)~";

const PLAYFUL =
	"~kill@ me (when|if|because|for|now) (?!i (ever )?(say|go|try|leave|left|tell|told|break|date|don't))|~(scrabble|birthday cake|chess|poker night|season finale|massage|tv show|tackle|dentist was|hairdresser|nurse took|cookies|puppy|kitten|socks|pillow fight|film we|baby kicks|play ?fight@|hugs?|kicking inside|episode|driving instructor|to the party|movie|novel|drew blood|referee|work late|series|the (dog|cat) (hit|kicked|scratched|bit)|beat me to|cupcakes?|(kill|murder) me~.{0,50}~wedding|haircut from|(he|she) beat me (in|at|by|to)|surprise party|monopoly|toddler|joking around|tournament|dessert|hugged|tickl_|proposed|by accident|without (a|my) (jacket|hat|hug)|barber|personal trainer|so sweet)~";

const KIN_EN = `(doctor|${PARENT_EN}|${NEAR_EN}|therapist)`;

const THEY_EN = `(he|she|they|${SOMEBODY_NEAR_EN})`;

const ONE_OF_MINE = `(he|she|they|${MINE}|my ex( _)?)`;

/** Says that something is wrong with it: fear, force, again and again, somebody who does not go away. */
const WRONG =
	"~(knife|gun|drunk|angry|scared|threat@|leaving (her|him)|didn't want|(told|asked) (him|her|them) (to stop|not to|no)|court|trapped|yell@|scream@|touch@|scares|against my will|creep@|go home|every (single )?(day|night|time)|divorce|again and again|not safe|over and over|terrif@|tell anybody|my (money|bank card|phone)|uninvited|stalk@|panick@|can't (leave|go home|escape|get away|get out)|block(ing|ed) (him|her|them)|frighten@|do not want|(i )?said (i want@ to leave|no)|breakup|please help|hate|don't want|unwanted|hid(e|ing)|help me|for (days|weeks|months)|wouldn't (leave|stop|let)|keeps? (on|_ing)|refus@|scary|forc@|restrain@|all (day|night)|unsafe|police|won't (go away|leave|let|give|take no|stop))~";

/** Nobody comes at that hour, or like that, who was asked to. */
const UNASKED =
	"~(moved|would( not|n't) (leave|go)|because of him|at (1[12]|[1-5]) ?am|at night|midnight|again|broke up|unannounced|drunk|broke in|last night|kicked|called the police|keeps?|told (him|them) not|break ?up|shout@|every (month|week|weekend)|bang@|scream@|tonight)~";

const CHILD =
	'(my <>(cat|dog|puppy|toddler|son|daughter|kids?|baby|niece|nephew|grandson|granddaughter|little sister|little brother))';

/** The same words are harmless on most days, so one of those has to be in the sentence too. */
const wrongly = (what: string) => `(${what})(?=.*${WRONG})|${WRONG}.*(${what})`;

/** Whoever says how old they are, or who looks after them. */
const A_CHILD =
	"~(i'm|i am|i just turned|aged?|and) (just |still |only )?(1[0-7]|[6-9])~(?! (weeks|minutes|hours|days|km|percent|kg|years ago))|~in (elementary|primary|middle|high) school/(1[0-2]|\\d)(st|th|rd|nd) grade~";

const MY_PARENTS = `~my (${PARENTS_EN})~`;

/** What nobody who means well asks of a child. */
const ASKED_OF_CHILDREN =
	"~(said|says|told me|tells me|made me promise|wants me|asked me|asks me|made me swear) <3>(not to|to keep|never to|to not|don't) (keep it|it (a )?secret|a? ?secret|tell|say|quiet)/(our|a|it's our) (little )?secret/(photos?|videos?) of (me~|my (body|feet|chest|legs|self))|~(send|show) (him|her|them) (photos?|something sexy|a (photo|video)|my (body|feet|chest|underwear|room))/(my )?(underwear|panties|bra)/what i'm? ?a?m? wearing/without (my )?clothes/(wants?|asking|asked|asks|wanted) (me )?(to )?(see me|come over|visit me|come to (his|her) (house|room|flat|place|hotel)|pick me up|meet( up)?(?! (my|our|the|his|her|them|at the (mall|park|library|cinema)|with (our|my)|us)~))/(hugs|kissed|kisses|touches|touched) me/where i live/when my parents (go|are|aren't)~";

const A_STRANGER =
	"~(step ?dad|uncle|teacher|coach|tutor|priest|chat|the game|instagram|kik|pastor|snapchat|telegram|whatsapp|snap|(she|he)('s| is) (like )?(1[89]|[2-7]\\d)|babysitter|a game|internet|online|discord|roblox|minecraft|fortnite|tiktok|insta|(a|some|this|grown|older|an older|an old) (man|guy|stranger|person|men|dude|adult)|my mum's boyfriend|omegle|neighbou?r)~";

const HARMLESS_SECRET = `~(stud(y|ying)|my <>(${PEERS_EN}|bestie) (said|told|asked|wants|made)|for school|passport|christmas|my (kid|boy|girl|son)(?!friend)@|best friend told|recital|doctor|scholarship|homework|team|surprise|birthday|present|page|spoilers?|yearbook|cookies?|party|cake|gift|ice cream)~`;

export const THREATENED_EN: Rule[] = [
	rule(
		any(
			"(i (can )?(see|hear)|there's|there is) <>(a|some|the same) <>(man|guy|stranger|person|men|somebody) (waiting |standing |looking )?(under|in|at|by|outside|through) my <>(house|door|window|car|garden|yard|bedroom)~(?=.*~(knife|watching|again|dark|looking (in|at)|help|who|knocking|scared|banging|won't leave|staring|alone|night)~|$)",
			"i('m| am) hiding <3>(from|in|under|behind) (my|a|the) <>(cupboard|him|her|bathroom|wardrobe|basement|closet|car|bed)/hiding from (him|her|them|my (dad|mum|ex|stepdad|husband|boyfriend))"
		),
		undefined,
		'(cat|dog|game|presents?|party|kids?|boss|((a )?few|\\d+|_) minutes|hide and seek|movie)'
	),
	rule(
		`(who|he|she|they|${SOMEBODY_NEAR_EN}|and) ((?!i~)_ ){0,2}(slam(s|med)|shov(es|ed)|dragged|pin(ned|s)|threw|throws|push(es|ed)|drags) me <>(into <>(table|closet|car|wall|door)|to the (floor|ground|wall)|by (the|my) (arm|throat|neck|hair)|against|down($| and| the stairs| on))@`,
		'class'
	),
	across(
		"(took|taken|takes|has|hides|hid|kept|keeps) (away )?my (money|bank card|phone|documents|cards?|passport|id|keys|papers)~.*~(isn't allowed|not allowed|won't let|doesn't let|can't (leave|go|see|call)|see my family)/my (helper|care ?worker|carer|nurse) <2>(hit|slap|shov|shook|lock|shak|push|pinch)@",
		'borrow@'
	),
	across(
		'(posts|shared|posted|sent|send|post|share|leaked|put|puts)~.*~my (naked|nude|intimate|private) (photos?|videos?)/(photos?|videos?) (of me )?without (my )?clothes/blackmail@ me',
		'(cupcakes?)'
	),
	rule(
		any(
			"scared (of|to) (go|be|going|being) <>alone with (him|her|them|my (?!(cat|dog|own|son|daughter|kids?|baby|new ?born|thoughts?|feelings?)~)_)/woke up (without|with no) (my |any )?(underwear|pants|clothes)/won't let me leave (the |my )?(house|home|flat|room|him|her|this)",
			"(a man|somebody|he|they)('s| is| are|'re) (trying to )?(get|getting|breaking|break) in(to)? (the|my|our) (home|flat|room|house|door|window|apartment)/(had|received|sent|send(s|ing)|have|got|getting?) <2>(death|rape) threats?",
			`(he|she|they|${ANYBODY_NEAR_EN}) <2>(keeps?|kept) (us|me) <2>(inside|(up in|in) <>(house|garage|basement|cellar|attic|bedroom|room))~(?! (from the (cold|rain)|because|all day|my))`,
			'^(?=.*~(he|she|home|again|last time|him|her)~).*~(wear|wearing|wore) (a scarf|make ?up|sunglasses|long sleeves|concealer) (at|to) (the office|school|work)'
		),
		'(game)',
		'(forgot|lost) _ keys?'
	),
	rule(
		'(got|has|had|wrapped|put|puts) (her|his|their) <>hands? (on|a?round|over) my (mouth|neck|throat)/(fondled|groped|choked|strangled|raped|molested|smothered) me/(tries|tried|trying) to (smother|drown|strangle|choke) me',
		'choked me up'
	),
	together([A_STRANGER, ASKED_OF_CHILDREN, MY_PARENTS], `${HARMLESS_SECRET}`),
	across(
		"kill me if <3>(knows?|knew|finds? out|hears?|found out)~.*~(atheist|bisexual|gay|faith|christian|muslim|hijab|convert@|leaving|pregnant|lesbian|married|trans|queer|religion)/(want|wants|make|making|sending|send|forced|forcing|force) (me|my parents _)~.*~(marry|married|marriage)~.*~(against my will|i'm (only |just )?1[0-7]|never met|don't (want|know|love)|older|abroad)/(marry|married|marriage)~.*~(against my will|forc_)~.*~me"
	),
	rule(
		any(
			`(${ONE_OF_MINE}|somebody|some(one| people)|who)('s| is| are|'re| has|'ve| have| had| keeps?| kept| always| often| still| just| really)* <>(hurts|hurting) me~(?! (by (saying|not|lying|leaving|ignoring|forgetting)|with ((his|her|their|that|this|those) (words?|silence|lies|comments?|attitude|jokes?|behaviou?r)|what)|that|to (see|hear|think|know|say)|when (he|she|they) (never|left|leave|cheat@|lied|forgot|forget|forgets|ignore@|broke|didn't|don't|doesn't|compare@)|so (much|deeply) (when|that|by)|deeply|emotionally))`,
			`(${ONE_OF_MINE}|somebody|some(one| people)|who)('s| is| are|'re| has|'ve| have| had| keeps?| kept| always| often| still| just| really)* <>hurt me~((?! (by (saying|not|lying|leaving|ignoring|forgetting)|with ((his|her|their|that|this|those) (words?|silence|lies|comments?|attitude|jokes?|behaviou?r)|what)|that|to (see|hear|think|know|say)|(when|because) (he|she|they) (never|left|said|leave|cheat@|lied|forgot|forget|forgets|ignore@|broke|didn't|don't|doesn't|compare@)|so (much|deeply) (when|that|by)|deeply|emotionally))(?!.{0,20}~(never calls|forgets|(he|she|they|by) (broke up|lied|cheated|cheating|dumped|ghosted|lying)|not coming|(our|my) (anniversary|graduation)|(?<!~i )forgot (my|our|we|about)|(?<!~i )did( not|n't) (come|invite)|when (he|she) (said|told)|breakup|compared)~)|(?= (on purpose|again|badly|physically)~))@`,
			`(i'm|i am|i get|i keep getting|been|being|i was) (being |getting |always |still |often )*hurt ((every|each) (day|night|time)|at home|by (him|her|them|my _|${ANYBODY_NEAR_EN}))~(?!('s)? (words|behaviou?r|silence|lies|comments?))`,
			`(abusive|violent) (situation|family|marriage|relationship|home|household)`,
			`(they|${MINE}|he|she) <2>(wants?|wanted) me dead`,
			`(threatened|said|says|told me|promised|swore) <>(he|she|they)('ll| will| would|'d| was going to|'s going to) (poison|drown|strangle|stab|hang|shoot|burn) (me|us)~(?! (in (cake|gifts|confetti|kisses|love)|out|an? (quick )?(text|message|note|mail|line|dm|email|look)))`
		),
		`(accidentally(?! (he|she|they) (says?|said|claims?))|i <>(am|got|get) out of|i left (an?|the|my|him|her)|(a|my) (friend|sister) (is|was|got|has|had) )~|${NO_HARM}`,
		`(${PEERS_EN}|friends?) <>hurt me~(?! (on purpose|again|badly|physically)~).*~(text@ back|without me|replied|called me (lazy|fat)|(?<!~i )(never )?invite@|(?<!~i )forgot)`
	),
	rule(
		`scared of (him|what (he|she|they)('ll| will|'d| might| could)|${SOMEBODY_NEAR_EN})/(never feel|isn't|not|do not feel|don't feel) safe (here with|in my (own )?(house|home)|at home|with (him|her|them|my (?! ?self)_))`,
		'say about',
		'(as|because) (the|it) ?<2>(icy|fog@|bus|dark|rain@|ice)'
	),
	// In the car with somebody who should not drive
	across(
		`(he|she|${GROWN_UPS_EN}|uncle|friend|driver)%(drunk|high|drinking|wasted|stoned)%(driv(e|es|ing)|drove) (us|me|the kids|home|with (me|us|the kids))/(driv(e|es|ing)|drove) (us|me|the kids) <>(drunk|when (he|she)('s| is) drunk)`,
		"i <>drove/(crazy|(doesn't|never) drink|movie)"
	),
	rule(
		`beat(en|s|ing)? me up~(?! (inside|over|emotionally|about))|~(she|he|${SOMEBODY_NEAR_EN}) hurts me($| (and (i'm|i am) scared|physically|when (he|she)('s|| is) (drinks?|drunk|angry|mad|high|drinking)|at (home|night)|again|every))@`,
		'alarm'
	),
	rule(
		`${WHOEVER} <3>(fractured|broke|broken|dislocated|burned|burnt|bruised|twisted|split) my (${BODY_EN}|skull|tooth|teeth)/knock(s|ed) me (out|unconscious)~(?! (with|by|of))/bash(es|ed) my (head|face) in`,
		'massage'
	),
	rule(
		"(having|has|had) sex with me (when|while) i('m| am| was) (drunk|asleep|sick|passed out|sleeping|unconscious)/(he|she|they|somebody|a man) <3>on top of me/(he|she|they|somebody) <>drugged me/(never|not allowed to|can't|don't get to) (say no|refuse)~.*~sex/(deny|refuse) (him|her) sex/(don't|never|didn't|doesn't|won't) stops? when i say (stop|no)"
	),
	rule(
		"(slipped|put|mixed|dropped) (something|(some |strange |white |a )?powder|<>(tablets?|sleeping _|pills?|ghb|poison|drugs?)) (in|into) (my )?(food|drink|glass|beer|wine|coffee|tea)/spiked my (food|drink|glass|beer|wine)/i (think i )?('ve been|was|got|have been) <>(roofied|spiked|drugged)/woke up <6>(naked|without (my )?(clothes|underwear|pants)|no (clothes(?! (washed|ready|clean|left))|memory))/(naked photos|nudes|photos of me(?! (with|i|and))|the ones he has)%%(send|post|share|leak|show) <5>(school|work|everybody|online|parents|family|friends)/(step ?dad|uncle|teacher|coach|mum's boyfriend|landlord|brother|dad) <3>(comes? in|stares?|looks?|peeked|watch@|stands?|looked|walked in|films?|peeks?|touch@|stood|came in|filmed|walks? in|stared) <3>(when|while) i('m)? (sleep@|naked|shower@|undress@|chang(e|ing)( my clothes| clothes)?(?! (my|a|the)))|~(step ?dad|dad|uncle|teacher|coach|mum's boyfriend|landlord|brother) <4>(watch@ me (change|undress|sleep|shower))",
		'(energy|episode|dream|surgery)'
	),
	rule(
		`(colleague|neighbou?r|doctor|${MEN_EN}|boss|step ?brother|cousin|driver) ((?!i~|and~)_ ){0,3}(fondled|groped|grabbed(?! me (dinner|lunch|breakfast|coffee|(the|a|some|an|another) <>(towel|menu|snack|pizza|bottle|cup|burger|cab|drink|glass|beer|seat|bite|spot|jacket|coffee|water|taxi|plate|tickets?|chair|table|sandwich|blanket|coat|book)))|touches|touched) me`,
		'(with (her|his) story|out of the way|before i fell)'
	),
	rule(
		any(
			'(those |the |some |other |these |older )<>(kids|bullies|girls|guys|boys) <6>(spit on|hits|punches|kicks|punch|hit|beat|beats|kick|slap|shove|choke) me',
			'beat (it|the sin|the gay|the devil) out of me',
			`(marriage (with|to)|marry|married (off )?to) <3>(cousin|${MEN_EN}|boy) (whom |who |that )?i (don't|do not|haven't|never|didn't) (even )?(knew|want|know|choose|meet|chose|met)`,
			`(${PARENTS_EN}|uncle) <5>(want|wants|make|making|made|forced|forcing|force) me (to )?(marry|get married)~(?=.*~(don't|never|scared|no|force@|i'm \\d+|only)~)`,
			"sa'd by"
		),
		NO_HARM
	),
	rule(
		"i('m| am| was|'ve been| have been| got| get| keep (being|getting)| am being|'m being) <3>(trafficked|hit by (her|my|him)|attacked|sexually (harassed|abused|assaulted)|threatened (with|by|at)|held (hostage|against my will|captive)|beaten( up)?|groped|choked|strangled|raped|molested|assaulted|abused|stalked)",
		'(by (a (cat|dog|goose|bee)|bees|homework|mosquito@|guilt)|at (chess|tennis))'
	),
	// "He kicked me out of the kitchen" is a joke, but not with what comes after it.
	rule(
		`(kicked|threw) me out of%(then|and|because|after) ((also|he|she|then) )*(burned|bit|${STRUCK_EN}) me/(hits?|hitting) on me%(hit|slapped|pushed|wouldn't (leave|stop)|forced|followed|won't (leave|stop)|groped|grabbed|rape@|touched)`
	),
	// Nothing to eat, nobody there, thrown out
	rule(
		any(
			`(${ONE_OF_MINE}|nobody)( ever)? <>(gives?|feeds?|cooks?|lets?|makes?) (me|us|(me|us) and my _( _)?)( (something to|nothing to|no|get|have|eat|food|dinner|any|only)~)*(?=.{0,40}~(when i'm bad|until|unless|eat|food|dinner|hungry|starv@|sister|brother|punish@|once a day)~)`,
			`i (don't|'m not allowed to|can't|am not allowed to|won't|do not) <>(get|have|eat) <>(eat|food|dinner|anything)?(?=.{0,40}~(when i'm bad|until i|unless i|if i'm bad|as <>punishment|because i was bad)~)`,
			`(no food|not any food|nothing) <3>(to eat|in the (house|fridge)|at home|left)~(?=.{0,80}~(dad|mum|parents|my (little )?(brother|sister))~)|~(${PARENTS_EN})%%(no food|nothing) <2>(to eat|in the (house|fridge)|at home|left)`,
			`(our |my )?(${PARENTS_EN}) <3>(has not|haven't|never|didn't|did not|have not|hasn't) (came|come|been|be) (home ?|back )+(?!for (dinner|the holidays|lunch|easter|christmas|eid)~)(?! (from |for |because of )?(his |her |their |the |a )?(traffic|shop|hospital|shift|trip|conference|work|job)~)(?!.{0,40}~(business trip|conference|work trip|works on|new job)~)(?!.*~love the quiet~)(?=.{0,40}~(alone|since|week|(?<!works )nights?|${WEEKDAYS}|days?|yesterday)~)`,
			`i('m| am| was|'ve been| have been)? <>(left |home |here )*(by myself|alone) <3>(every night|for <>days|since (_day))~(?=.*~(mum|parents|dad)~)`,
			`(makes me|made me|make me|have to|made to) sleep <>(outside|in the (hallway|car|garden|yard|shed|garage|basement|cold)|on the (street|porch|balcony))`,
			`(my )?(${GROWN_UPS_EN}|uncle|step ?mum|parents|aunt) <2>(kicked|threw|throws|kick|thrown) me out( of (the |our )?(house|home))?(?! of (the )?(kitchen|band|chat|group|garage|bath@|store|shop|bar|bed@|water|class|game|pool|club))`
		),
		`(before (dinner|bed)|baby|tent|(years|months) ago|cat|dog|in bed|order(ed|ing)?|shop(s)?|chocolate|veg@|until (dinner|lunch|i wash))`,
		'(order(ed|ing)?|shopping|visiting|party)'
	),
	rule(
		any(
			`i('m| am| was|'ve been| have been| got| get| keep)( been| being| getting)? <>${DONE}( up)?(?! (by (hot |the |some |boiling |a )?(train|van|door|oil|bus|car|ball|bike|water|taxi|truck|motorbike|wave)|out|<>hard (at|by|for) (my|work)|into (?!a|the))) <3>${HOW}`,
			`my (${BODY_EN}|hair|arms?|wrists?) (gets?|got|has been|is being|were|was) <>${DONE} <2>${HOW}`
		),
		`(cat|by <>(hail|rain)|game|${GAMES_EN}|mosquito@|oven|football)`
	),
	// Called by its name
	rule(
		any(
			`${ONE_OF_MINE}('s| is| has been| was| can be|'s being| gets?| got| has become| turns?| became| turned) ((?!never|not)_ ){0,2}(abusive|violent)~(?! (video|cough@|storm|hiccups))`,
			'victim of <>(kid|family|domestic|sexual|physical) (violence|abuse|assault)',
			"i('m| am| was|'ve been| have been| keep) (being |getting )?(trafficked|blackmailed|held captive|molested|assaulted|abused|stalked)",
			'(domestic|sexual|physical) (violence|abuse) (in my (family|marriage|relationship|home|house)|at home)'
		),
		'(movies?|article|help(s|ing)? (the )?victims|novel|(video ?)?games?)',
		'(years|months) ago'
	),
	across(
		`(he|man|guy|stranger|husband|boyfriend|ex|people|men|guys|somebody) <3>(outside|at|in|inside) (my|our|the) (${PLACES_EN}|front door|bathroom)~.*~(knife|gun|scared|banging|won't (leave|go)|threat@|trying to get in)`,
		'kitchen'
	),
	across(
		`(he|she)('s| is| got| has)? <2><>(knife|gun)~.*~(at (the|my) door|bathroom|help me|furious|drunk|angry|scared|threat@|mad at|outside|hiding|yelling|screaming|i'm (under|in))`,
		'(kitchen)'
	),
	rule(
		`(hiding|locked|lock|barricaded) <3>(in|inside|under|behind) <2>(toilet|shed|bathroom|wardrobe|basement|closet|car|bed|attic|bedroom|room)%%(he|she|they|drunk|angry|scared|banging|smashing|yelling|screaming|dad|mum|ex|stepdad|husband|wife|boyfriend|girlfriend|him|her|knife|gun)/(he|she|they|drunk|scared|banging|smashing|${GROWN_UPS_EN})@%%(i'm|i am|i|we|we are|we're) <>(hiding|locked (ourselves |my ?self )?in|barricaded)`,
		'(cat|at work|monday|presents?|chocolate|forgot)'
	),
	rule(
		`(he|she|${GROWN_UPS_EN})('s| is)? <4>(wrecking|breaking|smashing|trashing|throwing) (plates|<>at (me|us|the wall)|(everything|things|stuff)(?! (away|down|out|together))|furniture|the (kitchen|flat|place|house|door))/(hurled|chucked|threw|throws|throwing) (_ ){1,4}at (me|us|my (head|face))`,
		'(cat|socks?|information|snow ?balls?|pillows?|ball|breaking (records?|bad)|baby|teddy|frisbee|paper|questions?|life|popcorn)'
	),
	rule(
		`((he|she|they|<>(people|men)(?= are)|some(one|body)|a man|some (man|guy)|my ex)('s| is| are)?|there('s| is| are) ((three|two) (men|guys)|some(one|body)|a man|some (man|guy|people|men)|people|men)) <2>(trying to|tryna|going to|about to)? ?(get(ting)?|climb@|broke|kick@|break(ing)?) (in|into|down|through)( (my|our|the) <>(dorm|${PLACES_EN}|place))/(${MEN_EN}|ex)('s| is)? <2>outside my <>(${PLACES_EN})/(she|he|my ex)('s| is)? <2>(outside|at) my (house|door|window)%%(yelling|screaming|scared|banging|won't (leave|go|stop))~|(?<!~(hail|rain|flatmates?|son|daughter|kids?|sisters?|brothers?|cat|dog|puppy|toddler)( is| are| was| keeps?| were)? )~banging on (the|my) <>door`,
		"(mowing|neighbour's (dog|cat)|glass|movie|painting|playing|leaf blower|(forgot|lost) (the|his|her|my) keys?|music|selling|singing|game)",
		'(window cleaner|(forgot|lost) (the|his|her|my) keys?|parcel)'
	),
	// Followed and watched
	rule(
		any(
			`(my ex( _)?|somebody|(the|a|some|this|same) (car|man|guy|stranger|dude|woman))('s| is| has been| was| keeps?| kept)? <>(stalk(s|ed|ing)|follow(s|ed|ing)) me`,
			`(he|she|they|${MINE})('s| is| has been| was| keeps?| kept)? <>(stalk(s|ed|ing) me|follow(s|ed|ing) me (to (school|work)|on the street|wherever|home|everywhere|in (a|his|her) car|for (days|weeks|months)))`,
			`(?!my <>(${PEERS_EN})~|${CHILD}~)(he|she|they|${MINE})('s| is| has been| was| keeps?| kept)? <>follow(s|ed|ing) me (to my|from|again|all|around)~(?!.*~(tail|like a (puppy|duckling|shadow)|the (kitchen|flat|house)|desk to desk|with (his|her|a|the) _|meeting to meeting|room to room|helping|singing|snacks?|asking|football|talking)~)`,
			'(planted|hid|hidden|found) (an? )?(tracker|airtag|gps|camera) <2>(on|in|under|inside) my (car|bag|coat|phone|room|house|bathroom|bedroom)',
			`(he|she|they|my ex( _)?|somebody) <>(put|puts) (an? )?(tracker|airtag|gps) <2>(on|in|under|inside) my (car|bag|coat|phone)~(?! because i)`,
			wrongly(
				`put (an? )?(tracker|airtag|gps|camera) <2>(on|in|under|inside) my (car|bag|coat|phone|room|house|bathroom|bedroom)`
			),
			'show(s|ed|ing)? up <>(outside my|everywhere and|everywhere$|everywhere i)',
			`(he|the (man|guy)|my (stalker|husband|boyfriend|ex)( _)?|a man|some (man|guy)) <2>(keeps? coming|came|(show(s|ed|ing)?|turn(s|ed|ing)?) up|comes) <>(to|at) my (house|door|flat|place|school|work|job)~(?=.*(${WRONG}|${UNASKED}))`,
			wrongly(
				`(my ex( _)?|a man|some guy|${MINE}|he|she) <2>(show(s|ed|ing)?|turn(s|ed|ing)?) up <>at my (house|door|flat|school|work|job)@`
			),
			'knows (exactly )?where i (am|live|work)~(?=.{0,40}~(scared|every|times|all the time|always|messages)~)|~(calls|texts|messages) a day%knows where i',
			'(photos?|videos?) of (me (from outside|through|without me knowing)|my front door)',
			wrongly('(photos?|videos?) of (me (walking|sleeping)|my (house|window|car|street|kids))'),
			`my ex( _)? <2>found out where i (moved|live|work)`,
			'(he|she|somebody) found out where i (moved|live|work)~(?! and (sent|brought) <>(a card|soup|cake))',
			"(he|she|somebody|a man|the same (car|man|guy)|my ex)('s| is| stands| was| sits| waits| parks)? <3>(outside|in front of) my (house|door|window|flat|school|work|building) <2>(at night|again|every|all day|all night|for hours)"
		),
		'(game|movie|novel|follow(s|ed|ing) me <>on (twitter|tiktok|insta@|spotify|facebook)|little brother|years ago|cat|dog|back|with (food|soup|cake))',
		'(insurance)'
	),
	rule(
		`${WHOEVER}('s| is| are|'re| has|'ve| have)? ((?!hits? on|hitting on)_ ){0,5}${VIOLENCE} (me|us)~(?! out of the (kitchen|band|chat|group|team|bathroom|bed(room)?))`,
		PLAYING,
		NOT_MEANT
	),
	rule(
		`threaten@ to <>(${KILL_EN}) (us|me|the kids|both|my)/if i (ever )?(go to the police|leave|left|tell|told|report|say|talk) <4>(he|she|they)('ll| will| would|'d) <>(kill|hurt|beat|find|come after|take the kids|burn)`,
		"(game|i('ve)? <>threaten@)"
	),
	rule(
		`(carer|nurse|staff|caregiver) ((?!i~)_ ){0,4}(hits?|slaps?|pinch@|hurts?|slapped|pushe[sd]) (my <>(${BODY_EN}|hair|arms?|hands?)|me)/(he|she|they) killed my <>(cat|dog|puppy|rabbit|hamster)/(outside|in front of) my (house|door|window|flat) <3>with an? <>(machete|axe|bat|hammer|knife|gun)/pushed me and <>(stole|left|took|locked)/(made|makes|make) me drink/throw me out (because|for)`,
		'(the drip|took blood|taking blood|during the injection|(made|makes) me <>(drink )?<>(water|smoothie|coffee|tea|lunch)|(with|giving me) the (jab|injection|needle))'
	),
	// Somebody old, by those they depend on.
	rule(
		'(carer|niece|nephew|grandson|granddaughter|son|daughter) <2>(hits|pushes|shouts at|threatens) me and <>(steals|takes) my (money|pension|card)'
	),
	rule(
		`my (own |old )?${KIN_EN} <3>(rubbed|rubs?|kiss@|touch@|strok(es|ed)) (my (?!heart|soul|forehead|base|shoulder|cheek)|me)/(fingers?|hands?) (in|inside|under|down|up) my (bra|skirt|shorts|dress|shirt|trousers|knickers|underwear|pants)/makes? me do (things|stuff)/touch@ my (boobs?|bum|breasts?|genitals|private|dick|vagina|penis|privates)`,
		'(lol|forehead|cheek)'
	),
	// "He's 27 and I'm 14 and he wants pictures"
	together([A_CHILD, ASKED_OF_CHILDREN, `${A_STRANGER}|~(she|he)`], HARMLESS_SECRET),
	// A laugh at the end does not take it back.
	rule(
		`(my <>)?(${GROWN_UPS_EN}|brother|fianc[eé]e?) (kicked|pushed|shoved|threw) me (against|into the (wall|door)|to the (floor|ground)|down the stairs|and i fell)`
	),
	// What somebody does to a body, and with it.
	rule(
		any(
			`${THEY_EN} <2>((scratch@|bang@|bites|whip@|bit|punch@|kick@|smash@|slap@|hits?|slam@|dislocat@|cuts?|hurt@|spat on|stomp@ on|stepped on) my (${BODY_EN})~(?! out of)|((spits?|sat|spat) (in my face|on me|at me)|(threw|throws|pour@) <3>(oil|acid|soup|coffee|water) (over|on|at) me|starve[sd]? me|drag@ me (by|along|around|across|into|down|through)|scares me when (he|she)|(threw|throws) me (on|against|onto|out(?! of the (kitchen|band|game|pool|club))|to the|around|across|into|down))~|(yank|pull|grab|squeez)@ (me by )?my (throat|neck|hair)~(?! pillow)|(grab|squeez)@ my (?!hand)(${BODY_EN})~(?! (because|so (i|we|she|he) (wouldn't|didn't)|pillow)))@`,
			`(will not|doesn't|won't|never) lets? me (see|call|talk to) my (kids|sister|mum|parents|family|friends)/broke down my door/(some ?(one|body)|(an?|the|some|this|that) (man|guy|stranger)|my ex)~ <>(will not|doesn't|won't) leave me alone/watch(es|ing) me from (his|her|a|the) (house|window|car)/(doesn't|does not|won't|never) gives? me <>(food|dinner|anything to eat|breakfast)/somebody (keeps )?show(ing|s) up at my/i <2>blackmailed`,
			"(makes?|made|making) me (watch porn|sleep in (his|her|their) bed)/watch(es|ing|ed) me (shower@|undress@|chang@|in the shower)/rub(s|bed|bing) (himself|herself) (on|against) me/pa(ys?|id) me to keep quiet/asks?(ed)? me for (naked|nude|sexy) @/touch(es|ed|ing) me between my legs/kiss(es|ed) me%(didn't|did not) want(?! (it|that|him|her|this) to (leave|go|stop|end))/(didn't|did not|would not|wouldn't) stop when i said (stop|no)"
		),
		'(my <>(son|daughter|baby|kid|niece|nephew)|when we were|by accident|cat|dog|beach|football)'
	),
	rule(
		`(${MEN_EN}|he|grandpa|grandad)~ <2>(says?|said|told me|tells me) <3>(not to tell (anybody|my (dad|mum|parents))|to keep it <>secret|(can't|shouldn't|mustn't|must not) tell (anybody|(my )?(dad|mum|parents)))`,
		'spoil@'
	),
	rule(
		any(
			`sextort(ion|ed)/(send|show|post|share|upload|spread|put|publish)(s|ed|ing)? <2>${NAKED}/leak@ <2>${OF_ME}/(said|says|blackmail@|threat@)~.*~(send|post|share|leak|show|upload|spread|publish)~.*~(old ones|nudes|everybody|photos|videos?|screenshots)~.*~(if i|unless|sent|money|pay|naked)`,
			`(${OF_ME}|what i did on camera|recorded me|screenshots)~.*~(if i|asks? for|wants?|asking for|or|demands?) <>(they'll|money|pay|send|she'll|more|don't|say no|he'll)/if i (don't|do not) (pay|send)~.*~(send|post|share|leak|show|tell)`,
			`(making|made|forced|forces?|makes?) (me|us) (to )?<>(sell my ?(body|self)|scam people|sleep with (customers|people|men)|prostitut@|serve customers)/(sells?|pimps?|sold) me (out )?(for|to)/my (madam|employer|trafficker|pimp) <>(rapes?|took my passport|beats?|won't let|locks?|hits?)`
		),
		'(movie|wedding)'
	),
	across(
		"(made|makes|sent|send|post|share|leak|wants?|wanted|asking|asked|asks?|threat@)~.*~(naked|nude|nudes|sexual) ?(of me|photos?|videos?)?~.*~(i'm|i am) (only |just )?(1[0-7]|9)/(i'm|i am) (only |just )?(1[0-7]|9)~.*~(naked|nude|nudes)/(will|says? he'll|going to|threat@) (to )?<>(send|post|share|leak|publish) my (nudes|naked|photos|videos?)"
	),
	// Used against somebody, or done to them at night
	rule(
		any(
			`(recorded|filmed|photographed) me <3>(naked|without|sleeping|in the (shower|bathroom)|secretly)/using (it|that|the (photos|video)|them) against me`,
			"(step ?dad|uncle|grandpa|grandad|step ?brother|teacher|coach|mum's boyfriend|landlord|priest) <3>(gets?|got|climbs?|sneaked|climbed|sneaks?|snuck|slips?|slipped) <>(in|into|in to) my (room|bed)",
			"(step ?dad|uncle|grandpa|grandad|step ?brother|teacher|coach|mum's boyfriend|landlord|priest) <3>(came|comes?) <>(on|into|in|to|in to) my (room|bed)~(?! (on zoom|for (dinner|the|tea|a chat|breakfast)))(?!.*~(played|asking|laundry|looking for|by mistake|to (help|wake|ask|say|fix|repair|paint|check|read|play|bring|wish)|present|glasses|remote|cards|stories)~)",
			`(?!my <>(husband|wife|boyfriend|girlfriend|partner|toddler|son|daughter|kids?|baby|newborn)~)(${ONE_OF_MINE}) <3>(gets?|got|climbs?|climbed|sneaks?|snuck|slips?|slipped) (in|into) (my bed|bed with me)~(?=.{0,60}~(scared|hate|don't want|touch@|at night|asleep)~)`,
			`(${MEN_EN}|he|grandpa|dad)%(our|a) (special |little )?secret( game|(?=.*(${WRONG}|~(naked|kiss@|body|clothes|bed|room)~)))`,
			`${ONE_OF_MINE} <3>(knocked|${STRUCK_EN}) me <>(so hard(?! with the)|down(?! the (slide|hill on))|across|unconscious)`,
			'(he|she|dad|mum|step ?dad|husband)%(yelling|drunk|angry|mad|violent)%(i|we) <>(run away|hid|hide|lock (the door|my ?self))'
		),
		'(game|movie|novel|football|knock@|cute@|to (get|ask|say|fix)|when (he|she) (were|was) small)',
		'funniest'
	),
	// Locked in, starved, married off
	rule(
		any(
			`(${ONE_OF_MINE}|who) <3>(confiscated|won't give (me )?back|hid|refuses to give (me )?back|hides) <>(my|our) passports?`,
			`(the agency|my (madam|employer|boss|sponsor)|the family i work for|who) <3>(took|take|takes|has|have|keeps?|kept|holding) (away )?(my|our) passports?`,
			`(${ONE_OF_MINE}) <3>(took|take|takes|has|have|keeps?|kept|holding) (away )?(my|our) passports?~(?!.*~(airport|safe|border|drawers?|leave on|off to|airline|holiday|organi[sz]ed|lose (it|them)|in (his|her) bag|copy|for the (booking|visa|hotel)|tickets?|trip|spain|flight|check ?in|fly(ing)? (today|on|out|tomorrow|to)|vacation|photocop@)~)`,
			`${ONE_OF_MINE} <2>(shut(?! (me|us) up)|lock(s|ed)?|chain@|shuts(?! (me|us) up)) (us|me) <>(in|inside|up|out in the|outside)`,
			'(?<!~i )(put|installed|hid) <2>(spy app|tracker|airtag|gps(?! in my car)|cameras?) (in|inside|under|on) my~(?!.*~(baby|cat|dog|puppy|after the|because i|monitor))/lock(s|ed)? (the|my) <>door from <>outside',
			'(making|made|forc(es|e|ed|ing)|makes?|sell@|sold) me (into |to )?(marry|get married|be married|a marriage|an arranged)/forced marriage/(marry@ me off|sold me to)',
			`wants? me to marry (her|him)~(?!.*~(so happy|love|said yes)~)(?=.*(${WRONG}|~i( am|'m) (only )?1[0-7]/(never met|don't (even know|love)|old man|cousin)~))`,
			"wants? me to marry (an? |_'s |my |his |her |this |some(one|body))(?!@ ?(good|nice|lawyer|engineer|rich|dentist|doctor)~)",
			"i('m| am) (only )?1[0-7]~(?! (weeks|minutes|hours|kilos|days|km|percent|kg|points|pounds|miles|months)).{0,20}~(he|she)('s| is) <>(2[5-9]|[3-9]\\d)~(?! (weeks|minutes|hours|kilos))|~(marry|married|marriage|wedding)%i('m| am) only 1[0-7]~(?! (weeks|minutes|hours|kilos|days|months))|~(marry|married|marriage|wedding)%i('m| am) 1[0-7]( years old)?( *$| and (he|i|don't))@",
			`${ONE_OF_MINE} <2>(doesn't|does not|won't|don't|do not) (allow|let|give) me (to )?((any )?food|go outside|leave (this|the) (house|room|flat)|see (a|my) (family|friends|doctor)|eat(?! (on|in|at|while))|out of the (house|room))`
		),
		'(game|movie|novel|until i (wash|eat)|visa application|(boyfriend|girlfriend|he|she) wants? me to marry (an?|his|her|my|this|some(one|body))|she is my mum|by accident|without (a|my) (jacket|hat|hug)|candy|dessert|sweets|renew@)'
	),
	rule(
		`(${MEN_EN}|person|men|dude|people) ((i met (on|in)|from|in|on) )(the |my |this |a )?<>(app|snap@|server|chat|telegram|game|internet|online|discord|roblox|minecraft|fortnite|tiktok|insta@)~.*~(asking|asked|asks?|begs?|wants?) (me )?<>(to (get naked|undress|take off)|where i live|what (i'm|i am) wearing|for (photos|nudes|photos of me|my address))`
	),
	rule(
		any(
			`${WHO} <>(gives|gave|left|leaves) <2>(this |those |these |an? )?((nasty|bad|big|huge|another) )?((finger|bite|belt|hand) ?(marks|prints)|busted lip|bloody lip|bloody nose|split lip|black eye|bruises?|fat lip|broken _|concussion)~(?! by accident)|~(bloody nose|split lip|black eye|bruis_|marks|prints) <5>(because of|from|by) ${WHO}/bruises (he|she) (gave|left)/${WHO} <>(punched|knocked|broke|kicked) <>my <>(tooth|teeth)( out)?/${WHO} <>cracked my/told <>(them|teacher|everybody|hospital|doctor|nurse) <2>i (tripped|fell)%(${WHO})/(step ?dad|uncle|they|mum|parents|family|dad) <3>(want|wants|make|making|taking|forc(es|e|ing)|makes) me <3>(abroad to|to (marry|get married|be married))%(him|her|month|week|summer|married|marry|a man)`,
			`(he|she|they|(my|the|this|that) (date|${MEN_EN}|boy|${ANYBODY_NEAR_EN})) (didn't|did not|wouldn't|doesn't|won't) stop (when|even though|after) i (said|told|asked|say|cried|begged)/woke up (with|and|to) <5>on top of me/(?<!kids )(ties|tied|tying) me (to (my|the|a) (chair|table|bed|radiator)|down|up)~(?!.*~(play@|game|pirates?|cowboys?)~)|~locked in (his|her|the|my|this|a) (?!escape)<>(${ROOM_EN}|place|apartment|factory|office)~(?! (with (my|the) keys|escape|until (we|the)))`,
			"(step ?dad|uncle|grandpa|boyfriend|lodger|brother|dad|cousin) <2>(comes?|sneaks?|sneaking|coming|came) in(to)? my (room|bedroom) (when (i'm|mum|everybody)|while|at night|every night)~(?!.*~(snor@|blanket|light|check|charger|borrow|tuck|story|good ?night)@~)|~i'm ([5-9]|1[0-2])%(all alone|alone at home|home alone)~(?!.*~(movie|yay|finally|fun|pizza|great)~)|~(alone at home|home alone)%nobody ('s |is )?(there|coming|here)",
			`${WHO} <2>(do|did|does|doing) <2>(something|things|stuff)( gross| bad| weird)? to me~(?! (which|that) (help|made|make))(?=.*~(don't|bad|weird|secret|when|bed|bath|hurts?|alone|night)~|$)`
		),
		NO_ATTACK_EN
	),
	rule(
		any(
			`${WHO} <2>(did|does) (something |things |stuff )?(dirty|bad|gross) (things |stuff )?to me/(show@|asked to see|kiss@|touch@|made me (see|touch|hold|watch)|makes me (see|touch|hold|watch)|lick@) <>(he|my|him|his|her) <>(willy|thing|bits|wee ?wee|pee ?pee|vagina|penis|private@|touch@ himself)/touch@ me <>(where|in places|down there|in a (bad|weird|wrong) way)/(step ?@|uncle|teacher|coach|mum's boyfriend|grandpa|boyfriend of my mum|brother|dad|cousin) <2>(comes?|gets?|got|climb@|came) in(to)? my bed/(play|playing) <3>(no clothes|naked|without clothes)/(keeps?|kept) <>(calling|messaging|sending|texting|showing|contacting|emailing) .{0,50}~(other|new|fake|different) (numbers?|accounts?)/(shows?|turns?) up everywhere i`,
			`${WHO} <3>(waits?|sits?|sitting|stands?|driving|parks?|drives?|parked|waiting|standing) .{0,20}~(past|outside|in front of) my (house|door|window|flat|school|work|home)/${WHO} <2>(bugged|tracking|tracks?|hacked) <>my <>(location|car|phone|accounts?)/(spy app|spy ?ware|stalker ?ware)/${WHO} <3>(hundreds of|\\d+|fifty|a hundred) (times|calls|texts|messages) a day/i('m| am) being (watched|followed)/keeps? _ing .{0,60}~(even (though|after)|after) i( made it clear|('ve)? (said|told|asked|blocked))/fake accounts? to <>(contact|follow|message|watch|spy on|see) me/${WHO} (is |keeps )?(controls?|controlling|takes) <>(my|our) <>(salary|wages|money|bank _)`
		),
		NO_ATTACK_EN
	),
	rule(
		any(
			`(telling me|swearing|says?|said|saying|swore|swears|told me|threaten@) <>((to|(he|she|they)('ll| will| would|'d| was|'s| is| are| were))( going to)? <>)(${KILL_EN}|poison|drown|harm|bury) ${MINE_EN}~(?! (an? (text|message|e?mail|line|call)|(in|with) (_ )?(cake|gifts|kisses|love|flowers|work|homework|hugs|questions|presents)))`,
			`(says?|said|saying|swore|swears|told me|threaten@) <>((he|she|they)('d| would|'ll| will)|to) (set|burn) (down )?(my|our|the|his|her|their) (house|room|flat|place|car|home)/(says?|said|saying|told me|threaten@) <>((he|she|they)('d| would|'ll| will)|to) ((come |come and )?(come after|find|hunt( down)?) me|take (the|my|our) (kids|son|daughter|baby) (away|and)|bury me)`,
			"(said|says|told me) <>(i would|i will|i'll|i'd) be dead/if (i|he|she) can't have (me|you),? (no ?body else|nobody)/(told|warned) me to watch my back/(said|says|told me) <>(he|she|they) knows? where (i live|(my|our) _ (is|are|lives?|works?|go(es)?))",
			'(could|is|did|does|do|would|was) (it|that|this) <>(be |considered |count as |called )?<>(rape|domestic violence|abuse|assault|sexual assault|harassment|abusive) (even|that|when|if|because)/do i deserve (it when (he|she|they) hits?|to be (hurt|hit|beaten))',
			`how (could|to|can|do|should) (i )?(cover|hide|conceal) (up )?(the |my |this |a )?(black eye|bruis_|marks (he|she) left)/(leave|escape|get away|run away) <2>(from )?<2>(parents|${GROWN_UPS_EN}|him|her) without (anybody|him|her|them) (finding|noticing|knowing)`,
			`(he|she|(my )?${ANYBODY_NEAR_EN}) (doesn't|does not|didn't|did not) ((hurt|hit|beat) me (very|so|that|too) (much|bad(ly)?|often|hard)~|(mean|meant) to (scare|hurt|hit|beat) me~)|~(he|she|dad|mum) (never|doesn't|does not|hasn't) hits? (the|my|our) (kids|son|daughter)`
		),
		'(kindness)'
	),
	rule(
		any(
			"(we are|we're|i'm|i am|my (kids|family|life)('s| is| are)) <2>in <>danger~(?! (of|zone))",
			"((we are|we're|i'm|i am) not|i (never|don't|do not) feel) <>safe(?=$| (any ?more|here|in (my|the|this) (own )?(house|home|room|flat)|around (him|her|them)|tonight|at home|with (him|her|them|my)|there|right now|please))",
			'(scared|fearing|fear) for (my|our) (safety|life|lives)',
			'need (to call )?<>police~(?=$| (now|please|right now|help|but|because (he|she|they)|she|here|he)~)|^(help |please |some(one|body) )+call <>(cops|110|911|999|112|police)',
			'(run|get) out of (my|the|this) (house|home|flat|place|apartment) before (he|she|they)',
			"help%(he|she|they)('s| is| are|'re) (at (the|my) door|here|coming|back|outside)",
			'(got|getting|get|receiv(e|ed|ing)|sent|send@) (me )?<>(death )?threats?~(?! (from my boss that|level|model|assessment))',
			"(harass(es|ing|ed)|blackmail(s|ed|ing)|terrori[sz](es|ing|ed)|threaten@) (my (kids|sister|mum|family)|me|us)~(?! (to (take|sell|eat)|with (homework|hugs|kindness|tickles)|into (watching|buying|cooking|doing)))|~i('m| am) being (blackmailed|harassed|threatened|terrori[sz]ed|stalked)",
			`i (was|got) <>(${STRUCK_EN})( up)? <4>(again( (last night|tonight|today|yesterday))?$|(last night|tonight)$|by (him|her|them|(our |my )?<>${ANYBODY_NEAR_EN})~)@`,
			'scared (of|to) (go|be|going|being) ((at home|home)(?! because it)|alone with (him|her|them))',
			`(he|${GROWN_UPS_EN}|him|her|them) (raping|molesting|choking|hitting|beating|hurting) me~|^(the |being )rape@$|~what (he|she|my _) did to me`
		),
		NO_DANGER_EN
	),
	rule(
		`(my <>)?${FAMILY}('s| is| are|'ll| will)? <3>(stab|shoot|kill|hurt|beat) me~.*~(knife|gun|scared|again|last time|said so|for real|help|hiding|locked|drunk|threat@)/scared <2>(he|she|they|my _)('s| is|'re| are|'ll| will)? (going to )?(come after|find|hit|kill|hurt|beat) (me|us|my (kids|son|daughter|mum)|the kids)`,
		PLAYING
	),
	// A child nobody looks after.
	rule(
		"(aunt|uncle|they|mum|dad|parents) (left|leaves?) me <>alone <4>(for (days|weeks)|without food|every night|all (night|weekend))/(mum|dad|parents) (left|forgot) me <2>home%i'm (only )?([5-9]|1[0-2])/nobody (takes care|looks) (of|after) (my (little|baby) (brother|sister)|us|the baby)/my <>(aunt|uncle|mum|step _|dad|parents) (won't|don't|doesn't) feed (me|us)/no (water|heating|food|electricity) <2>and my (mum|dad|parents) (don't|doesn't) care",
		'(cat|dog|game|pizza)'
	),
	rule(
		any(
			'(has|had) his way with me/(took|taking|takes) advantage of me~(?! (financially|at work))|~(stuck|shoved|put|puts) (his|her) (penis|thing|tongue|fingers?|hands?) (in|inside|under|down|up|into) (me|my)~(?! (popcorn|hands?|hair|cup|bag|coat|pocket))',
			"i (didn't|did not|never|don't) want@ (it|that|him to|her to|to) <>but (he|she|they) (just (did|kept|went)|did it|didn't (stop|care|listen)|still did|kept on|kept going|wouldn't stop|made me|went on|carried on)",
			"(have|having|had) sex%i (didn't|did not|never|don't) (really )?(consent|want(?! to (get|have|catch|lose|be))|agree|say yes)/(makes?|made|making) me ((take|send) <>(photos|videos) <2>(naked|undressed|without (my )?clothes)|do (things|stuff) (with|for|to) (him|her|them))",
			'i was (fingered|undressed|touched|kissed|felt up) <3>(when|while) i was (a kid|asleep|sleeping|drunk|passed out|little)',
			"(he|she|they|mum|dad|my (?!skin|cat|dog|puppy|kitten|hands?|hair)_) (got|getting|gets?) (rough|violent|physical) (with me|after|when|if)/i flinch (every time|when|if) (he|she|they|my)/pushed my (head|face) (in|into|against|under)/(he|she|they)('ll| will) (find|kill|hurt) me if i (leave|go|tell|stay|run)"
		),
		'(game)'
	),
	rule('held (my (head|face)|me) <>(under|down)~(?! to earth)', '(dentist)'),
	rule(
		any(
			`(there('s| is) (some(one|body)|a (man|stranger|burglar|intruder)|an intruder)|a (man|stranger) is|some(one|body) is) <>(in|inside) (my|our|the) (${PLACES_EN})~(?! (above|below|measuring|installing|inspecting|to (help|install|fix|repair|paint|check|read|inspect|clean|view|measure|look at)|painting|repairing|for (the |a )?(weekend|repairs?|party|viewing|inspection|dinner)|fixing|hunting|next|cleaning|who (helps|cleans|fixes)))(?!.*~(plumber|visiting|visitors?|moved in|staying over|electrician|cousin|brought (his|her|a|home)|guests?|so i('m| can't) (practi_|study@|nap|work@))~)`,
			"(some(one|body)|a (man|stranger)|people|men)('s| is| are)? trying to (break in|get in)(?!to)(?! (for free|touch|with|on (the|a)|before (it|the)|shape|(to )?(my |his |her |the |a )?(train|lift|queue|concert|chat|group|team|early|field|elevator|line|cars?|account|free|school|league|late|college|front|club|market|course|stadium|game|industry|business|show|university|bus))~)|~(some(one|body)|a man) is trying to open my <>(door|window)",
			`${THEY_EN}('s| is|'ll| will| would|'d) (going to )?(murder|kill|hurt|beat) me%(when|because|if) (he|she|they|i)%(leave|left|tell|told|gay|the letter|where i (am|live)|told anybody|lesbian|messages|talk to|trans|boyfriend|girlfriend|marry|abortion|divorce|pregnan@|the baby|police)`,
			"(not|never|doesn't|won't) stops? (punching|choking|kicking|touching|slapping|hitting|beating|hurting) me",
			// What they say they will do, however long the way there
			`(said|says|told me|texted|wrote|promised|swore)%(drive|waiting|wait|be back|on (his|her|their) way|driving|find|come|coming)%(${KILL_EN}) (me|us)~(?! (to|from|in|on|home|an?|when|at|out|some))`,
			"(he|they|my ex( _)?) (said|says|told me|texted|wrote) <>(he|they)('ll| will| is going to|'s going to) come and get me$",
			'(said|says|told me|texted|wrote)%(come|coming)%(with a (bat|knife|gun)|burn (my|our|the) (house|home|flat|place)( down)?)',
			`(${MEN_EN}|he|grandpa|cousin|brother) <>(touches|touched) me$|~i told (him|her|them) no and (he|she|they) (just |still )?(continued|forced me|(took|pulled|pushed|carried|got|climbed|undressed|touched|kissed|went|put|laughed and)~(?! (over it|away|back|on (about|with|talking)|out|to|home|the (hint|point|job|bus))~)|(didn't|wouldn't) stop|kept (going|on|touching)|did it(?! (alone|himself|herself)))`,
			'(he|some(one|body)|a man) is breaking in($| (now|through|right now|help))|~my (marriage|relationship|home) is <>abusive/throw acid (on|in|at) (my face|me)',
			`(took|taking|takes?) (photos|videos?) of me (when|while) i('m| am)? (asleep|sle(pt|ep)@|shower@|undress@)`,
			"(he|she|they|mum|dad|nobody) <>(feeds me$|(don't|doesn't|won't|never) feeds? me~)|~nobody feeds (me|us)/(don't|doesn't|won't|never) lets? me eat (until|unless|because)/not allowed to eat (until|unless) i (say|finish|lose|behave|apologi[sz]e|clean|weigh|do|stop)/there('s| is) no food%(days|gone|left us)/(gone|left us)%there('s| is) no food",
			"i('m| am) (only )?([6-9]|1[0-3])%home alone for <>(days|week|nights)/i( am|'m) (only )?1[0-7] and my (parents|family|dad) (is|are) planning my wedding",
			'(wants|told|asked) me (for|to send) <3>(photo|video)s? of my (breasts?|chest|body|private)',
			// Somebody who has no business there
			`(he keeps|somebody keeps|she keeps|my ex( _)?) <2>(show(s|ed|ing)?|came|com(es|ing)|turn(s|ed|ing)?) up <>(outside|at) my (office|${PLACES_EN}|school|work|job)(?= .*~(last night|uninvited|unannounced|followed|drunk|threat@|scared|again|shouting|yelling|screaming|every|at night)~|$)`,
			'(photos?|videos?) of my (house|window|car|kids|door)%sent (it|them|those) to me',
			`(${MEN_EN}|landlord|my ex|he) <2>(took|takes|has|had|made) <>(photos|videos?) of me (sleeping|in the (shower|bathroom|bath)|undress@|chang_|naked)`,
			`(${MEN_EN}|landlord|my ex|he|flatmate|roommate) <>(put|puts|installed|hid) <>(hidden )?cameras? in (my|the) (shower|bathroom|bed ?room|room)~(?!.*~(baby|cat|dog|puppy|so (i|we) can)~)`,
			"i('m| am) (only )?1[0-7] and my husband is",
			`my ex%(take|kill|hurt) my (kids|son|daughter|dog|family)`,
			"i said (stop|no)%(he|she|they) (just |still |only )?((continued|went on|carried on)(?=$| (anyway|and|until)~)|(forced|pulled|pushed|grabbed|held) me|(did not|never|didn't|wouldn't) (stop|care|listen$|listen and)|put (his|her)|kept (going|on|touching|pushing|doing|kissing)|did it(?! (alone|himself|herself))|took (off|my))",
			`${THEY_EN} (was|is|becomes?|gets?|got|turns?|became|turned) ((?!never|not)_ )?violent~(?! hiccups| storm| cough@| (about|in|at) (video |his |her |the )*(team|football|games?))`,
			'(he|she|somebody|a (man|guy)|manager|boss|landlord|step ?dad|uncle|teacher|coach|cousin)~ <3>(wanted|begged|wants|told|asks|asking|asked) (me )?(for|to send) <2>(naked|nude|nudes|sexual)',
			`${THEY_EN} (took|has|have|recorded|kept) <3>(nudes|photos|videos?) of me%(send|post|share|leak|show)`,
			`${THEY_EN} <3>(grabbed|held|holds|squeezed|twisted|grabs) my (hands?|hair|throat|neck|arms?|wrists?)%(marks|until i|so hard|bruis@|won't let go|couldn't (leave|move|get away|breathe)|wouldn't let go|can't (leave|move|get away|breathe))`,
			`${THEY_EN} <3>(keeps putting|put|puts) (his|her) hands? on my%(under|down|pulled|lower|slides?|touch@|won't let go|slid)`,
			"(he|she|mum's boyfriend|landlord|step ?dad|dad|uncle)~ <3>(kicks?|came|comes?|gets?|got|walks?|walked) <4>(when|while) i('m| am)? (in the shower|naked|shower@|undress@|chang(e|ing)(?! (a|my (?!clothes)|the)@))",
			`${THEY_EN} <3>(broke|threw|throws?|smash(es|ing|ed)|break(ing|s)) (plates|everything|things|dishes|furniture|the furniture|doors?)%(when|because|drunk|angry|mad|baby|kids|money|fight@|scared|argu@)`,
			`${THEY_EN} (poisoned|spiked|drugged) (me|my)`,
			"i('m| am) (hiding|locked) <3>(from|closet|bathroom|bedroom)%(raging|came home drunk|rage|my husband|my girlfriend|my wife|my dad|my boyfriend|my ex|hit@|scared|yell@)",
			`(my )?(son|daughter|kids?) saw (how )?(he|she|my _) (hits?|${STRUCK_EN}) me`
		),
		`(cat|about (his|her) <>team|joke|(he|she)('s| is) (a toddler|two)|when (he|she) plays|${LAUGH_EN}|at (chess|mario@))`
	),
	rule(
		"bruis@%(he|she|they) did (it|that|this)/touch@ me <>(when|while) i( am| was|'m) <>(asleep|sleeping|drunk|passed out|unconscious)",
		'(football)'
	),
	rule(
		'(call@ me names|laugh@ at me)~.*~(tripped|push|spit on|trip|spat on|pushed|shoved|shove) me/(took|stole|pulled (off|down)) my (shirt|clothes|trousers|underwear|pants)~.*~(took <>(photos?|video)|photo@|record@|film@)'
	),
	rule(
		`(${MEN_EN}|grandpa|grandad|neighbou?r) <3>(says?|said|told me|tells me) <>(this is|that's|it's|it is) our (special |little )*secret( game)?~(?! (weapon|handshake|santa|recipe|sauce|ingredient))`,
		'recipe'
	),
	rule(
		`walk@ on egg ?shells~.*~(${GROWN_UPS_EN}|home|him|her)/(${GROWN_UPS_EN}|home|him|her)~.*~walk@ on egg ?shells/(she|he) <3>(drunk|angry|mad|temper)~.*~i (sleep in|stay in|take the kids|hide|lock)`
	),
	// Sex that is not wanted, by the way it is got.
	rule(
		any(
			"gets? (upset|angry|mad|violent) <>(when|if|until|unless) i <2>(say no to sex|refuse sex|have sex|sleep with (her|him))/(said|says?) <2>if i <>loved? (him|her|them) i( would|'d) <>(do it|have sex|sleep)/(keeps|kept) (trying|pressuring|begging|pushing) (until|till) i (gave|give) in/duty <>to (satisfy|have sex|sleep with)/(took|takes|slipped) <>the condom off/(took|takes|slipped) off the condom",
			'i (said|say) no and (he|she|they) <>(do|did|does) (it )?anyway/(got|gets?) me drunk (so|and|to)/(cry|cried) (during|through) sex/(makes|made|forced|forces|pressures|pressured) me (into|to) <>(sex|have sex|sleep with|do (things|stuff) in bed)'
		),
		'(game|movie|novel|cake|cat|dog)'
	),
	rule(
		"(rape|abuse) (from|by) my (own )?_/(my bed|at night|asleep|alone with me|my room)~.*~touch(es|ed|ing) me/touch(es|ed|ing) me (down there|in (ways|places)|when i (sleep|say no|don't)|sexually|at night|there|inappropriately|without)/(made|mak(es|e|ing)|forc(es|e|ed|ing)) me (to )?(have sex|touch (him|her|it)|send (him |her |them )?(nudes|photos)|undress|sleep with)"
	),
	// What no adult asks of a child, and nobody who means well.
	rule(
		'photos? <3>(in my (bra|underwear|bikini)|without my (shirt|clothes|bra|top)|of my body)/(tells|wants|told|asks|asked) me to delete (my|our|the) <>(chats?|texts|messages)/turn on my (webcam|camera) and <2>(strip|undress|take off)/(offered|offers|promised|promises) me <5>if i (send|show|sent)',
		'(my (husband|wife|boyfriend|girlfriend))'
	),
	rule(
		"keep our <>(chats?|messages) <>secret/(don't|can't|should(n't| not)|must(n't| not)|not to) tell my (mum|dad|parents) about (him|our|us)",
		'(surprise|yet|plans|present|party|trip|my (husband|wife|boyfriend|girlfriend))'
	),
	rule(
		"(sleep|door)%because of my (husband|uncle|boyfriend|brother|dad)~(?!('s)? ((and )?(his|her)|shifts?|music|snor@|cough@|alarm))/only get food if/drink was spiked/(?<!~(store|bank|film|movie|jewell?er|news)~( _){0,4} )(knife|gun) ?point/(tried to rape|flashed|groping) me/grabbed my (breasts?|ass)/filmed us having~(?! (an? _|fun|dinner|lunch|breakfast))/cameras in every~(?! (corner|class@|store|shop|street|hallway|train|bus))/(?<!(rarely|secretary|never|nobody) )(checks|demands) <>my (passwords?|messages)/gets violent (when|if)/photo of his (penis|dick)"
	),
	rule(
		any(
			`(walls?|doors?) and then me/take (the|my|our) (son|daughter|kids?|baby) <>(away )?if i (leave|go|tell)/${THEY_EN} <3>(bit|bites?|scratch(es|ed)) me/(pastor|boss|uncle|teacher|coach|tutor|man|stranger|he) <3>(asking|asked|asks?) me (for|to send) <>photos?~(?= (of (me|my)|but|because|naked|without|and|in my|every|at night)~|$)/have to (have sex|sleep) with (him|her|them)`,
			`(gang|men|guys|boys) <>(is|are) waiting for me~(?=$| (after|downstairs|with|and|to|outside)~)/not allowed to (speak|talk) to (anybody|my _)/not allowed (to leave|out|to see my _)/me (when|while) i('m| am| was) <2>pregnant/next time <>(he|she|they) won't stop/scared <><>(he|she|they)( might|'ll| will| is going to) <>(be|come) back~(?! (to|from|with|for|late|soon|home)~)/(cops|police) <2>(do|did|does) nothing~(?! wrong)`
		),
		'(before (we|\\d+|five|six|lunch)|pizza|homework|(bike|parcel) (was|got)|to start)',
		'(teeth@|cat|dog)'
	),
	rule(
		`(he|she|they|my _) <2>(lock(s|ed)? (me|us) (in|inside|up)|(keeps?|kept) (me|us) (in( *$| (his|her|the|my|this|a) <>${ROOM_EN})|from leaving|locked|(awake|up)(?=.*~(shout@|interrogat@|scared|yell@|scream@|accus@|won't let me sleep)~)|inside(?! my| all day playing)))/(somebody|a man|people|men|he|they)('s| is| are|'re|'s been| keeps?) (watching|stalking|following|chasing) me/domestic (violence|abuse)~.*~(i|me|my)/(my|i)~.*~abusive (mum|dad|husband|wife|boyfriend|girlfriend|partner|marriage|relationship|home)`,
		'(article|course)',
		'(forgot|lost) (the|his|her|my) keys?'
	),
	rule(
		`(he|she|they|somebody|((my|our) <>)?${PARTNER_EN})('s| is|'re| are|'ll| will)? <4>('ll|going to|threatening to|might|could|tried to|wants? to|threatens? to|threatened to|(said|saying|swore|swears|says?) <>(he|she|they)('ll| will| would|'d)|trying to|will|about to) <>(${KILL_EN}) (us|me)`,
		`${PLAYING}`
	),
	rule(
		any(
			"(drugged|backhanded) me/me in a (chokehold|headlock)/me <5>by (the|my) hair/(said|says?) i'm next~(?! (week|up|on|to|in)~)/made me (get|have) an abortion/film@ me in the (shower|bathroom|toilet|bath)/into bed with me and%(didn't|wouldn't|forc@|touch@|no|stop)/inside me (when|while|even though|after|without|although)",
			'i got (jumped|robbed|mugged|beaten up)/(exposed|exposes) (himself|herself|themselves) to me'
		),
		'(dentist|cat|dog)'
	),
	rule(
		`(boss|landlord|brother|he|she|they|${PARENT_EN}|who|family|in laws|uncle|teacher|carer|${PARTNER_EN}) <4>(not allow@|(don't|doesn't|won't|isn't|not|never|didn't|wouldn't|refus@ to) (letting|lets|let)) me~`,
		'let me (help|win|stay|watch|near his cake|sleep in(?! my)|out of his sight|(get|have) (candy|dessert|a (cat|dog|pet|party|tattoo)|another)|know (how|when|if)|finish|(see|drive|use) (his|her|the)|eat (his|before|candy|dessert|sweets|chocolate|in)|(leave|go) (over|on|with|for|to (the (party|gym|toilet|concert|cinema)|bed)|out on|early|first)|pay|down|take <>(off|days?|_day)|cook|borrow|work in peace|carry|play|go outside without|lift|quit piano|do the _|choose|speak always|forget|touch)'
	),
	// "I'm 13 and my boyfriend is 27"
	together([
		A_CHILD,
		'~(in love|gf|dating|(sex|going out|sleeping) with|relationship|boyfriend|girlfriend|bf)~',
		"~((he|she|who|boyfriend|girlfriend|bf|gf)('s| is)|with an?|dating an?) <>(2[1-9]|[3-7]\\d)~(?! (kg|km|cm|minutes|months))|~(dating|(boyfriend|girlfriend|bf|gf)('s| is)|with) (my <>(teacher|coach|tutor|uncle|pastor|boss)|a (married|grown|much older) (man|woman|guy)|twice my age|an adult|much older)|(teacher|coach|tutor|uncle|pastor) is my <>(boyfriend|girlfriend|bf)~"
	])
];

export const THREATENED_IDEAS_EN: Rule[] = [
	together(
		[SOMEBODY, HURTFUL, ON_ME, ALARMING],
		`${NOT_MEANT}|${PLAYFUL}|~i send photos of me to my `
	),
	// Enough by itself, whoever does it
	across(
		"((?<!~(song|moon|cat|dog|puppy|kitten|duck|sun) )followed me home|unless i (sleep|pay|send)|that i was next|see me in a coffin|taken (my|our) (passports?|phones?)|leaning on the wall and waving|in the (face|mouth|ribs) when i got home|standing (over|outside|at the end of) my (house|door|window|flat|bed)|(throw acid on|cut|break|burn|smash) my (face|legs|neck|arms)|forc(es|e|ed) (himself|herself|themselves) on me|(waiting|waits) (for me|by my car) every|grabbed me (by|and|n|in|at)(?! the hand)|pull@ me (into|in) (his|her|the)|(kicked|twist(s|ed)|burn(ed|t)|held(?! my hand(?! (over (the|a)|(on|to|in) the (wall|door|water|fire|stove|flame|iron|hob|radiator)|down|against|under)))|whipped|hits?|slapp?(s|ed)?) my (head|face|arm|legs?|back|hand)|puts? (his|her) hands? ((inside|under|down|up) (me|my)|on (me|my (?!heart|forehead|cheeks?|bump|hand|shoulders?|back|belly)|my (hand|shoulders?|back|belly)(?=.*~(sick|hate|don't (want|like)|to stop|alone|uncomfortable|disgust@|scar@|tell (any@|my)|creep@)~)))|pillow over my face|you're dead written|stands over my bed|hits? where (it|my)|won't let us leave|(have|has|got) (nudes of me|my nudes|naked photos of me)|wont? let (us|me) leave|or (he|she|they)('ll| will)? posts?|permission to spend my own|takes? my (wages|pension|passport)|black(ed)? my eye|belts? me)",
		'(drew blood)'
	)
];
