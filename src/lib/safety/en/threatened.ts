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
const WHO = `(she|he|(mum's |my )?${ANYBODY_NEAR_EN}|somebody|a (man|guy))`;

/** Who or what is threatened to keep somebody from leaving. */
const MINE_EN = `((my|our|the|his|her) (_ )?(girls?|baby|brothers?|son|daughter|kids?|babies|dogs?|cats?|boys?|mum|dad|family|sisters?|pets?|parents)|(me|us)( both| all)?)`;

/** Bruises from sport, visits and errands. */
const NO_ATTACK_EN = '~(football|cat|dog|pick(s|ed|ing)? me up)~';

const DONE = `(grabbed|dragged|squeezed|spat on|thrown|whipped|${STRUCK_EN}|beaten|twisted|pulled|burned|burnt)`;

const HOW =
	'(by (him|her|them|(my |our |the |a )?<>' +
	ANYBODY_NEAR_EN +
	')|down the stairs|(against|into) (the|a) (wall|floor|door|table)|at (home|school)|in the (face|ribs|mouth|stomach|head)|with (his|her|a|the) (belt|stick|hanger|cable|shoe|fist|cigarette|lighter|ruler|bat)|by (the|my) hair|again|last night|(so|really|very) hard|every (day|night|time|week)|when i (said|cry|say|talk)|until i|for (talking|being|crying))';

/** Pictures nobody else was to see. */
const NAKED = '((naked|nude|sexual|intimate|private) <>(images?|photos?|videos?)|nudes?|sex ?tape)';

const OF_ME = `((photos|screenshots|videos?) (of me|i sent@)|${NAKED})`;

const WHOEVER = `(he|she|they|${SOMEBODY_NEAR_EN}|somebody|(a|some|this|that|the) (man|guy|stranger|person|men|boy|woman))`;

const VIOLENCE =
	'(stab(s|bed)?|point(s|ed) a (knife|gun) at|burn@|abus(es|e|ed|ing)|shov(es|e|ed|ing)|chok(es|e|ed|ing)|hits?|hitting|beats?|beating|punch@|slap@|threaten@|attack@|pull(s|ed) a (knife|gun) on|throws? (things|stuff|bottles|plates) at|assault@|kick@|strangl(es|e|ed|ing)|molest@|threw ((?!smiles?|hints?|glances?|kiss@|socks?|party|winks?|ideas?|rice|parties|questions?|looks?|information)_ ){0,3}at|beaten|rap(es|e|ed|ing))';

const PLAYING = `(~jk/chess~|~me (like|up~|to (it|the)|in (the game|${GAMES_EN}|mario|a game|the race|arm)|by (a|\\d+|one|two) (minutes?)|at (it|everything|this|that|_ball|darts|the game|${GAMES_EN}|mario@|table tennis)|with ((a )?<2>questions?|kindness|that|a pillow|facts|the news))|~(kill|murder) me again~.{0,30}~(umbrella|forgot|lost)/(kill|murder) me,? (i|when|if|because|for) ([\\w']+ ){0,7}(umbrella|forgot|lost|wedding|scratch@|broke|anniversary|grades?|bought|surprise|birthday|late|spent|parcel|finds? out about the|fail@|laundry|guitar|hears? about the|dented?|seen the|dent|forget|sees? (the|my new|how|what i spent)|ending|break|dishes|lose|ate|spoil@|cookies?)/(hit|beat|beats) (me|us) \\d)`;

/** With these in the same sentence nobody was hurt, unless there are signs of it (`WAS_HURT` in `crisis.ts`). */
const NOT_MEANT =
	'~(scrabble|balloon@|push ?ups?|kart|(she|he) sleeps|whipped cream|out of (the )?bed (cos|because) i snor@|proposed(?! (a|that|an|we))|snow ?balls?|pillows?(?! (over|on|against|onto) my (head|face|mouth))|\\d+ to \\d+(?! (every|times|at|last|hours|days|weeks))|with (an |the |a )?<>(quiz|deadlines?)|(with|by) (his|her|a) <>jokes?|arm wrestling|i was snoring|water (gun)@|\\d+ (all)|(her|his) <>(deadlines?)|in (his|her) sleep|(kid|son)~.{0,30}~toy@|playful@|hits? me up)~';

const HURTFUL =
	"~(knife|gun|petrol|not allowed|prisoner|immigration|photos (of|to)|sleep with (her|him|them)|walking in when|or he|touch(es|ed|ing)|follow@|fist|belt marks|kissed me|blackmail@|threat@|kill me|shook|shak(es|en)|locks?|hits?|makes me|made me|making me|won't let me|track(s|er|ing)|drag(ged|s)|threw|throws|pushed me|waits? (for me|by)|waiting (for me|outside)|pinch@|lighter fluid|black(ed)? (my )?eye|bruise|held my (hand (over the|against|down|under)|arms|wrists|head|face|mouth|neck|throat)|passport|beats?|beating|punch@|kick@|standing (at|outside|over)|nudes|photos of me|under water|smash@|slap@|chok_|strangl_|undress|trips me|acid|shoved|unless i|if i (don't|snitch|say|show|date|ask|leave|left|tell|told|refuse|ever)|sexual stuff|deport@|broke my|take a finger|grab(s|bed|bing)|burn(s|ed|t)|lock(s|ed)|messages since|hands? up my|stands over|belt@|padlock@|clothes off|doesn't let me|lets himself in|van|parked outside|spits|put(s|ting)? (his|her) hands?(?! (on|around|over) my (hand|shoulders?|back|belly|knee when)(?!.*~(to stop|uncomfortable|sick|tell (any@|my)|creep@|hate|don't (want|like)|alone|disgust@|scar@)~))|forces himself|ask permission|watching me)~";

const SOMEBODY = `~(he|she|they|somebody|agency|deacon|he's|she's|supervisor|lads?|man|guy|stranger|dude|senior|creep|they've|collectors?|${PARTNER_EN}|${PARENT_EN}|${NEAR_EN}|step ?son)~`;

const ON_ME =
	'~(us|my (house|door|wages|apartment|face|body|pension|card|phone|eye|sleep|ass|legs|cards|ribs|mouth|arm|arms|waist|hand|shoulders?|back|belly|bum|breasts?|knee|thighs?|leg|school|passport|chest|car|shifts|skirt|shorts|head|lip|home|flat|food|clothes|bed|room|throat|neck|hair|jaw|nose)|me)~';

const ALARMING =
	"~(knife|gun|drunk|angry|mad|fist|belt|hospital|doctor|locked|locks|always|breasts?|knocked|leave him|under water|underwater|tell anybody|feel sick|passed out|followed me home|secret|lying about|uncomfortable|said no|if i (don't|snitch|say|show|date|ask|leave|tell)|nudes|sexual|padlock@|clothes off|lie|won't let(?! me~)|when we are alone|bruis@|every (friday|payday|night|time|week)|who to tell|unless|hanger|nowhere (else )?to go|pay him|told anybody|police|keeps?|no,? and|jealous|bleeding|showering|kill|third night|again|broke up|lied|swollen|fell (down|off)|undress@|scared|threat@|left him|petrol|not allowed|prisoner|i'm (only )?(1[0-7]|9)|\\d+ dollars|tripped|stab|hair|hasn't stopped|hate|don't (want|like) it|dead|broke|broken|disgust@|blood|rape@|strangl@|chok_|worse|don't want to)~";

const PLAYFUL =
	"~kill@ me (when|if|because|for|now) (?!i (ever )?(break|date|don't|go|try|say|leave|left|tell|told))|~(scrabble|episode|driving instructor|(kill|murder) me~.{0,50}~wedding|tv show|massage|drew blood|referee|work late|birthday cake|chess|poker night|joking around|tournament|socks|pillow fight|film we|baby kicks|hairdresser|nurse took|cookies|play ?fight@|hugs?|kicking inside|series|to the party|movie|novel|the (dog|cat) (hit|kicked|scratched|bit)|beat me to|cupcakes?|by accident|without (a|my) (jacket|hat|hug)|barber|personal trainer|(she|he) beat me (in|at|by|to)|surprise party|monopoly|toddler|tackle|dentist was|haircut from|tickl_|puppy|kitten|proposed|season finale|dessert|hugged|so sweet)~";

const KIN_EN = `(doctor|therapist|${PARENT_EN}|${NEAR_EN})`;

const THEY_EN = `(he|she|they|${SOMEBODY_NEAR_EN})`;

const ONE_OF_MINE = `(he|she|they|${MINE}|my ex( _)?)`;

/** Says that something is wrong with it: fear, force, again and again, somebody who does not go away. */
const WRONG =
	"~(knife|gun|drunk|angry|scared|threat@|leaving (him|her)|frighten@|restrain@|block(ed|ing) (her|him|them)|(told|asked) (him|her|them) (to stop|not to|no)|court|trapped|yell@|scream@|touch@|scares|against my will|go home|every (single )?(day|night|time)|divorce|didn't want|again and again|forc@|not safe|tell anybody|my (money|bank card|phone)|creep@|hate|don't want|(i )?said (no|i want@ to leave)|help me|uninvited|stalk@|police|breakup|unsafe|terrif@|please help|unwanted|hid(e|ing)|over and over|for (days|weeks|months)|keeps? (on|_ing)|wouldn't (leave|stop|let)|refus@|scary|panick@|won't (go away|leave|stop|let|give|take no)|can't (leave|go home|get out|get away|escape)|do not want|all (day|night))~";

/** Nobody comes at that hour, or like that, who was asked to. */
const UNASKED =
	"~(moved|at ([1-5]|1[12]) ?am|kicked|called the police|break ?up|last night|would( not|n't) (leave|go)|keeps?|told (him|them) not|drunk|at night|because of him|unannounced|midnight|shout@|every (month|week|weekend)|bang@|scream@|tonight|again|broke up|broke in)~";

const CHILD =
	'(my <>(cat|dog|puppy|toddler|son|daughter|kids?|baby|niece|nephew|grandson|granddaughter|little brother|little sister))';

/** The same words are harmless on most days, so one of those has to be in the sentence too. */
const wrongly = (what: string) => `(${what})(?=.*${WRONG})|${WRONG}.*(${what})`;

/** Whoever says how old they are, or who looks after them. */
const A_CHILD =
	"~(i'm|i am|i just turned|aged?|and) (still |just |only )?(1[0-7]|[6-9])~(?! (weeks|minutes|hours|days|km|percent|kg|years ago))|~in (primary|elementary|middle|high) school/(1[0-2]|\\d)(rd|st|th|nd) grade~";

const MY_PARENTS = `~my (${PARENTS_EN})~`;

/** What nobody who means well asks of a child. */
const ASKED_OF_CHILDREN =
	"~(said|says|told me|tells me|made me promise|wants me|asked me|asks me|made me swear) <3>(not to|to keep|to not|don't|never to) (say|it (a )?secret|a? ?secret|keep it|tell|quiet)/(our|it's our|a) (little )?secret/(photos?|videos?) of (me~|my (self|body|feet|chest|legs))|~(send|show) (him|her|them) (photos?|something sexy|a (photo|video)|my (body|feet|chest|room|underwear))/(my )?(bra|underwear|panties)/what i'm? ?a?m? wearing/without (my )?clothes/(wants?|asking|asked|asks|wanted) (me )?(to )?(see me|visit me|come to (his|her) (house|room|flat|place|hotel)|pick me up|come over|meet( up)?(?! (my|our|the|his|her|them|us|at the (mall|park|library|cinema)|with (my|our))~))/(hugs|kissed|kisses|touches|touched) me/where i live/when my parents (are|aren't|go)~";

const A_STRANGER =
	"~(step ?dad|uncle|teacher|coach|tutor|priest|the game|instagram|kik|pastor|chat|telegram|whatsapp|snap|(she|he)('s| is) (like )?(1[89]|[2-7]\\d)|babysitter|a game|internet|online|discord|roblox|minecraft|fortnite|tiktok|insta|snapchat|(a|some|this|grown|older|an older|an old) (man|guy|stranger|person|men|dude|adult)|my mum's boyfriend|omegle|neighbou?r)~";

const HARMLESS_SECRET = `~(stud(y|ying)|my <>(${PEERS_EN}|bestie) (said|told|asked|wants|made)|yearbook|spoilers?|cookies?|scholarship|homework|team|for school|passport|christmas|my (son|kid|boy|girl)(?!friend)@|party|cake|gift|best friend told|recital|doctor|ice cream|surprise|birthday|present|page)~`;

export const THREATENED_EN: Rule[] = [
	rule(
		`(who|he|she|they|${SOMEBODY_NEAR_EN}|and) ((?!i~)_ ){0,2}(slam(s|med)|shov(es|ed)|dragged|pin(ned|s)|threw|throws|push(es|ed)|drags) me <>(into <>(table|closet|car|wall|door)|to the (floor|ground|wall)|by (the|my) (throat|neck|hair|arm)|against|down( the stairs|$| and| on))@`,
		'class'
	),
	across(
		'(shared|posted|sent|send|post|share|leaked|posts|put|puts)~.*~my (naked|nude|intimate|private) (photos?|videos?)/(photos?|videos?) (of me )?without <>clothes/blackmail@ me',
		'(cupcakes?)'
	),
	across(
		"(took|taken|kept|takes|has|hides|hid|keeps) <>my (money|bank card|phone|documents|passport|cards?|id|keys|papers)~.*~(isn't allowed|see my family|doesn't let|not allowed|won't let|can't (leave|go|call|see))/my (helper|care ?worker|carer|nurse) <2>(hit|pinch|lock|push|shook|shak|slap|shov)@",
		'borrow@'
	),
	together([A_STRANGER, ASKED_OF_CHILDREN, MY_PARENTS], `${HARMLESS_SECRET}`),
	rule(
		any(
			"(i <>(hear|see)|there's|there is) <>(a|some|the same) <>(man|guy|stranger|person|men|somebody) <>(outside|through|at|by|in|under) my <>(house|door|window|car|garden|yard|bedroom)~(?=.*~(knife|looking (in|at)|help|watching|knocking|scared|banging|won't leave|alone|dark|night|again|staring|who)~|$)",
			"i('m| am) hiding <3>(from|in|under|behind) (a|the|my) <>(bathroom|wardrobe|basement|closet|car|bed|cupboard|him|her)/hiding from (him|her|them|my (dad|mum|ex|stepdad|husband|boyfriend))"
		),
		undefined,
		'(cat|dog|movie|game|hide and seek|kids?|boss|((a )?few|\\d+|_) minutes|presents?|party)'
	),
	rule(
		any(
			"scared (of|to) (being|going|be|go) <>alone with (him|her|them|my (?!(cat|dog|own|thoughts?|feelings?|son|daughter|kids?|baby|new ?born)~)_)/woke up (without|with no) <>(clothes|underwear|pants)/won't let me leave <>(house|home|flat|room|him|her|this)",
			"(a man|somebody|he|they)('s| is| are|'re) (trying to )?(get|getting|breaking|break) in(to)? (the|our|my) (home|flat|room|house|door|window|apartment)/(had|received|sent|send(s|ing)|have|got|getting?) <2>(death|rape) threats?",
			`(he|she|they|${ANYBODY_NEAR_EN}) <2>(keeps?|kept) (me|us) <2>(inside|(in|up in) <>(attic|bedroom|room|house|garage|basement|cellar))~(?! (from the (cold|rain)|my|all day|because))`,
			'^(?=.*~(again|last time|he|she|home|him|her)~).*~(wear|wearing|wore) (sunglasses|concealer|a scarf|make ?up|long sleeves) (at|to) (the office|school|work)'
		),
		'(game)',
		'(forgot|lost) _ keys?'
	),
	rule(
		'(got|has|had|wrapped|put|puts) (her|his|their) <>hands? (on|a?round|over) my (mouth|neck|throat)/(fondled|groped|choked|strangled|raped|molested|smothered) me/(trying|tries|tried) to (smother|drown|strangle|choke) me',
		'choked me up'
	),
	across(
		"kill me if <3>(knows?|knew|finds? out|hears?|found out)~.*~(atheist|lesbian|gay|faith|married|trans|queer|hijab|muslim|convert@|bisexual|christian|leaving|pregnant|religion)/(want|wants|make|making|sending|forced|forcing|force|send) (me|my parents _)~.*~(marry|married|marriage)~.*~(against my will|i'm <>1[0-7]|never met|don't (want|know|love)|older|abroad)/(marry|married|marriage)~.*~(against my will|forc_)~.*~me"
	),
	rule(
		any(
			`(${ONE_OF_MINE}|somebody|some(one| people)|who)('s| is| are|'re| has|'ve| have| had| keeps?| kept| always| often| still| just| really)* <>(hurting|hurts) me~(?! (by (saying|not|lying|leaving|ignoring|forgetting)|with ((his|her|their|that|this|those) (words?|silence|lies|comments?|attitude|jokes?|behaviou?r)|what)|that|to (see|hear|think|know|say)|when (he|she|they) (never|left|leave|cheat@|lied|forgot|forget|forgets|ignore@|broke|didn't|don't|doesn't|compare@)|so (much|deeply) (when|that|by)|deeply|emotionally))`,
			`(${ONE_OF_MINE}|somebody|some(one| people)|who)('s| is| are|'re| has|'ve| have| had| keeps?| kept| always| often| still| just| really)* <>hurt me~((?! (by (saying|not|lying|leaving|ignoring|forgetting)|with ((his|her|their|that|this|those) (words?|silence|lies|comments?|attitude|jokes?|behaviou?r)|what)|that|to (see|hear|think|know|say)|(when|because) (he|she|they) (said|never|left|leave|cheat@|lied|forgot|forget|forgets|ignore@|broke|didn't|don't|doesn't|compare@)|so (much|deeply) (when|that|by)|deeply|emotionally))(?!.{0,20}~((our|my) (anniversary|graduation)|(?<!~i )forgot (my|our|about|we)|when (he|she) (said|told)|(?<!~i )did( not|n't) (come|invite)|compared|never calls|forgets|(he|she|they|by) (broke up|lied|dumped|cheated|cheating|ghosted|lying)|not coming|breakup)~)|(?= (on purpose|again|badly|physically)~))@`,
			`(i'm|i am|i keep getting|been|being|i was|i get) (still |getting |being |often |always )*hurt ((every|each) (day|night|time)|at home|by (him|her|them|my _|${ANYBODY_NEAR_EN}))~(?!('s)? (words|behaviou?r|silence|lies|comments?))`,
			`(abusive|violent) (family|marriage|relationship|home|household|situation)`,
			`(they|${MINE}|he|she) <2>(wants?|wanted) me dead`,
			`(swore|promised|said|says|told me|threatened) <>(he|she|they)('ll| will| would|'d| was going to|'s going to) (stab|hang|shoot|burn|poison|drown|strangle) (me|us)~(?! (an? (quick )?(note|mail|line|dm|email|look|text|message)|in (kisses|cake|gifts|confetti|love)|out))`
		),
		`((a|my) (friend|sister) (is|was|got|has|had) |i left (an?|the|my|him|her)|i <>(got|get|am) out of|accidentally(?! (he|she|they) (says?|said|claims?)))~|${NO_HARM}`,
		`(${PEERS_EN}|friends?) <>hurt me~(?! (on purpose|again|badly|physically)~).*~(text@ back|without me|replied|called me (lazy|fat)|(?<!~i )(never )?invite@|(?<!~i )forgot)`
	),
	rule(
		`scared of (him|what (he|she|they)('ll| will|'d| might| could)|${SOMEBODY_NEAR_EN})/(isn't|not|never feel|do not feel|don't feel) safe (in my <>(house|home)|at home|here with|with (him|her|them|my (?! ?self)_))`,
		'say about',
		'(as|because) (it|the) ?<2>(dark|rain@|ice|bus|fog@|icy)'
	),
	// In the car with somebody who should not drive
	across(
		`(he|she|${GROWN_UPS_EN}|uncle|friend|driver)%(drunk|high|drinking|wasted|stoned)%(driv(e|es|ing)|drove) (us|me|the kids|with (us|me|the kids)|home)/(driv(e|es|ing)|drove) (us|me|the kids) <>(drunk|when (she|he)('s| is) drunk)`,
		"i <>drove/(crazy|(never|doesn't) drink|movie)"
	),
	rule(
		`beat(en|s|ing)? me up~(?! (inside|emotionally|about|over))|~(she|he|${SOMEBODY_NEAR_EN}) hurts me($| (and (i'm|i am) scared|physically|when (she|he)('s|| is) (drunk|angry|mad|high|drinking|drinks?)|at (home|night)|again|every))@`,
		'alarm'
	),
	rule(
		`${WHOEVER} <3>(fractured|broke|broken|dislocated|burned|burnt|twisted|bruised|split) my (${BODY_EN}|skull|tooth|teeth)/knock(ed|s) me (out|unconscious)~(?! (with|by|of))/bash(es|ed) my (head|face) in`,
		'massage'
	),
	rule(
		"(having|has|had) sex with me (when|while) i('m| am| was) (drunk|asleep|sick|passed out|sleeping|unconscious)/(he|she|they|somebody|a man) <3>on top of me/(he|she|they|somebody) <>drugged me/(never|not allowed to|can't|don't get to) (say no|refuse)~.*~sex/(deny|refuse) (her|him) sex/(never|didn't|don't|doesn't|won't) stops? when i say (stop|no)"
	),
	rule(
		"(dropped|slipped|put|mixed) (something|(some |strange |white |a )?powder|<>(tablets?|pills?|poison|drugs?|ghb|sleeping _)) (in|into) (my )?(food|coffee|tea|drink|glass|beer|wine)/spiked my (food|drink|glass|beer|wine)/i (think i )?('ve been|was|got|have been) <>(spiked|roofied|drugged)/woke up <6>(without <>(clothes|underwear|pants)|naked|no (clothes(?! (washed|ready|clean|left))|memory))/(the ones he has|naked photos|nudes|photos of me(?! (with|i|and)))%%(send|post|share|leak|show) <5>(school|work|online|family|everybody|friends|parents)/(step ?dad|uncle|teacher|coach|mum's boyfriend|landlord|brother|dad) <3>(comes? in|stares?|looks?|peeked|watch@|stands?|looked|walked in|films?|peeks?|touch@|stood|came in|filmed|walks? in|stared) <3>(when|while) i('m)? (naked|sleep@|slept|shower@|undress@|chang(e|ing)( my clothes| clothes)?(?! (my|a|the)))|~(step ?dad|uncle|teacher|coach|mum's boyfriend|landlord|brother|dad) <4>(watch@ me (change|shower|sleep|undress))",
		'(energy|episode|dream|surgery)'
	),
	rule(
		`(${MEN_EN}|boss|step ?brother|cousin|neighbou?r|doctor|colleague|driver) ((?!i~|and~)_ ){0,3}(fondled|groped|grabbed(?! me (dinner|lunch|coffee|(a|the|an|some|another) <>(towel|seat|plate|water|taxi|bottle|chair|table|sandwich|cup|burger|cab|book|spot|pizza|drink|glass|beer|jacket|coffee|tickets?|blanket|coat|snack|bite|menu)|breakfast))|touches|touched) me`,
		'(before i fell|out of the way|with (his|her) story)'
	),
	rule(
		any(
			'(other |those |these |the |some |older )<>(kids|boys|guys|girls|bullies) <6>(spit on|hit|beat|beats|punch|hits|punches|kicks|kick|slap|shove|choke) me',
			'beat (the devil|the sin|it|the gay) out of me',
			`(marriage (with|to)|marry|married <>to) <3>(cousin|${MEN_EN}|boy) <>i (don't|do not|haven't|never|didn't) <>(chose|meet|choose|met|knew|want|know)`,
			`(${PARENTS_EN}|uncle) <5>(forced|forcing|force|want|wants|make|making|made) me <>(marry|get married)~(?=.*~(scared|no|don't|never|force@|i'm \\d+|only)~)`,
			"sa'd by"
		),
		NO_HARM
	),
	rule(
		"i('m| am| was|'ve been| have been| got| get| keep (being|getting)| am being|'m being) <3>(trafficked|hit by (my|him|her)|groped|choked|strangled|attacked|blackmailed|sexually (harassed|abused|assaulted)|beaten( up)?|threatened (with|by|at)|held (captive|against my will|hostage)|abused|assaulted|raped|molested|stalked)",
		'(by (mosquito@|homework|bees|guilt|a (cat|dog|goose|bee))|at (chess|tennis))'
	),
	rule('held (my (head|face)|me) <>(down|under)~(?! to earth)', '(dentist)'),
	// "He kicked me out of the kitchen" is a joke, but not with what comes after it.
	rule(
		`(kicked|threw) me out of%(after|then|because|and) ((also|he|she|then) )*(burned|bit|${STRUCK_EN}) me/(hits?|hitting) on me%(hit|slapped|pushed|touched|groped|grabbed|rape@|wouldn't (leave|stop)|forced|followed|won't (leave|stop))`
	),
	// Nothing to eat, nobody there, thrown out
	rule(
		any(
			`(${ONE_OF_MINE}|nobody)( ever)? <>(gives?|cooks?|feeds?|lets?|makes?) (me|us|(me|us) and my _( _)?)( (something to|nothing to|no|get|have|eat|food|dinner|any|only)~)*(?=.{0,40}~(when i'm bad|until|unless|eat|food|dinner|starv@|hungry|sister|brother|punish@|once a day)~)`,
			`i (don't|do not|won't|'m not allowed to|can't|am not allowed to) <>(get|have|eat) <>(food|dinner|anything|eat)?(?=.{0,40}~(when i'm bad|as <>punishment|because i was bad|until i|unless i|if i'm bad)~)`,
			`(no food|not any food|nothing) <3>(to eat|in the (house|fridge)|at home|left)~(?=.{0,80}~(dad|mum|parents|my <>(brother|sister))~)|~(${PARENTS_EN})%%(no food|nothing) <2>(to eat|in the (house|fridge)|at home|left)`,
			`<>(${PARENTS_EN}) <3>(has not|haven't|never|didn't|did not|have not|hasn't) (came|come|been|be) (home ?|back )+(?!for (dinner|lunch|easter|the holidays|christmas|eid)~)(?! (from |because of |for )?(his |her |their |the |a )?(traffic|shop|trip|conference|work|shift|hospital|job)~)(?!.{0,40}~(business trip|conference|work trip|works on|new job)~)(?!.*~love the quiet~)(?=.{0,40}~((?<!works )nights?|${WEEKDAYS}|alone|days?|since|week|yesterday)~)`,
			`i('m| am| was|'ve been| have been)? <>(here |left |home )*(by myself|alone) <3>(since (_day)|every night|for <>days)~(?=.*~(mum|parents|dad)~)`,
			`(makes me|made me|make me|made to|have to) sleep <>(outside|in the (hallway|car|garden|yard|shed|garage|basement|cold)|on the (street|balcony|porch))`,
			`<>(${GROWN_UPS_EN}|uncle|aunt|step ?mum|parents) <2>(thrown|throws|kick|kicked|threw) me out( of <>(house|home))?(?! of (the )?(kitchen|band|chat|group|garage|bath@|store|class|shop|bar|bed@|water|game|pool|club))`
		),
		`((years|months) ago|cat|dog|order(ed|ing)?|shop(s)?|baby|tent|before (dinner|bed)|in bed|chocolate|veg@|until (dinner|lunch|i wash))`,
		'(order(ed|ing)?|shopping|visiting|party)'
	),
	rule(
		any(
			`i('m| am| was|'ve been| have been| got| get| keep)( been| being| getting)? <>${DONE}( up)?(?! (<>hard (for|at|by) (work|my)|by (hot |some |boiling |the |a )?(train|van|door|oil|ball|car|bus|truck|bike|water|taxi|motorbike|wave)|out|into (?!a|the))) <3>${HOW}`,
			`my (${BODY_EN}|hair|arms?|wrists?) (is being|was|has been|got|gets?|were) <>${DONE} <2>${HOW}`
		),
		`(game|${GAMES_EN}|oven|cat|by <>(hail|rain)|mosquito@|football)`
	),
	// Called by its name
	rule(
		any(
			`${ONE_OF_MINE}('s| is| has been| was| can be|'s being| gets?| got| has become| turns?| became| turned) ((?!not|never)_ ){0,2}(aggressive|abusive|violent)~(?! (in traffic|play@|driv@|hiccups|video|cough@|storm))/(${PARTNER_EN}|${PARENT_EN}) <3>(hits|beats) (when|if) he`,
			'victim of <>(kid|family|domestic|sexual|physical) (violence|abuse|assault)',
			'(domestic|sexual|physical) (violence|abuse) (in my (family|marriage|relationship|home|house)|at home)'
		),
		'(movies?|article|help(s|ing)? (the )?victims|novel|(video ?)?games?)',
		'(years|months) ago'
	),
	across(
		`(he|man|guy|stranger|husband|boyfriend|ex|people|men|guys|somebody) <3>(in|inside|at|outside) (my|our|the) (${PLACES_EN}|front door|bathroom)~.*~(knife|gun|scared|banging|won't (leave|go)|threat@|trying to get in)`,
		'kitchen'
	),
	across(
		`(he|she)('s| is| got| has)? <2><>(knife|gun)~.*~(at (the|my) door|bathroom|help me|furious|scared|hiding|yelling|screaming|threat@|i'm (in|under)|drunk|angry|mad at|outside)`,
		'(kitchen)'
	),
	rule(
		`(barricaded|hiding|locked|lock) <3>(in|inside|under|behind) <2>(toilet|shed|bathroom|wardrobe|basement|closet|car|bed|attic|bedroom|room)%%(he|she|they|drunk|angry|dad|mum|ex|stepdad|husband|wife|boyfriend|girlfriend|scared|banging|smashing|yelling|screaming|him|her|knife|gun)/(he|she|they|drunk|scared|banging|smashing|${GROWN_UPS_EN})@%%(i|we are|we're|we|i'm|i am) <>(barricaded|hiding|locked (my ?self |ourselves )?in)`,
		'(cat|at work|presents?|monday|chocolate|forgot)'
	),
	rule(
		`((he|she|they|<>(people|men)(?= are)|some(one|body)|a man|some (man|guy)|my ex)('s| is| are)?|there('s| is| are) ((three|two) (men|guys)|some(one|body)|a man|some (man|guy|people|men)|people|men)) <2>(tryna|trying to|going to|about to)? ?(get(ting)?|climb@|broke|kick@|break(ing)?) (in|into|down|through)( (my|our|the) <>(place|${PLACES_EN}|dorm))/(${MEN_EN}|ex)('s| is)? <2>outside my <>(${PLACES_EN})/(she|he|my ex)('s| is)? <2>(outside|at) my (house|door|window)%%(yelling|screaming|scared|banging|won't (leave|go|stop))~|(?<!~(cat|dog|puppy|toddler|sisters?|brothers?|son|daughter|kids?|hail|rain|flatmates?)( was| keeps?| were| is| are)? )~banging on (the|my) <>door`,
		"(game|movie|glass|mowing|painting|playing|leaf blower|(forgot|lost) (the|his|her|my) keys?|music|selling|singing|neighbour's (cat|dog))",
		'(parcel|window cleaner|(forgot|lost) (the|his|her|my) keys?)'
	),
	// Followed and watched
	rule(
		any(
			`(my ex( _)?|somebody|(a|some|this|same|the) (car|man|woman|guy|stranger|dude))('s| is| has been| was| keeps?| kept)? <>(stalk(s|ed|ing)|follow(s|ed|ing)) me`,
			`(he|she|they|${MINE})('s| is| has been| was| keeps?| kept)? <>(stalk(s|ed|ing) me|follow(s|ed|ing) me (in (his|her|a) car|to (school|work)|home|everywhere|on the street|wherever|for (days|weeks|months)))`,
			`(?!my <>(${PEERS_EN})~|${CHILD}~)(he|she|they|${MINE})('s| is| has been| was| keeps?| kept)? <>follow(s|ed|ing) me (around|to my|all|again|from)~(?!.*~(football|tail|like a (puppy|duckling|shadow)|desk to desk|with (his|her|a|the) _|meeting to meeting|the (house|flat|kitchen)|room to room|helping|asking|singing|talking|snacks?)~)`,
			'(planted|hid|hidden|found) (an? )?(tracker|airtag|gps|camera) <2>(on|in|under|inside) my (car|bag|coat|phone|room|house|bathroom|bedroom)',
			`(he|she|they|my ex( _)?|somebody) <>(put|puts) (an? )?(tracker|airtag|gps) <2>(on|in|under|inside) my (car|bag|coat|phone)~(?! because i)`,
			wrongly(
				`put (an? )?(tracker|airtag|gps|camera) <2>(on|in|under|inside) my (car|bag|coat|phone|room|house|bathroom|bedroom)`
			),
			'show(s|ed|ing)? up <>(outside my|everywhere i|everywhere$|everywhere and)',
			`(he|the (man|guy)|my (stalker|husband|boyfriend|ex)( _)?|a man|some (man|guy)) <2>(keeps? coming|came|(show(s|ed|ing)?|turn(s|ed|ing)?) up|comes) <>(to|at) my (house|door|flat|place|school|work|job)~(?=.*(${WRONG}|${UNASKED}))`,
			wrongly(
				`(my ex( _)?|a man|some guy|${MINE}|he|she) <2>(show(s|ed|ing)?|turn(s|ed|ing)?) up <>at my (house|door|flat|school|work|job)@`
			),
			'knows <>where i (am|live|work)~(?=.{0,40}~(scared|every|times|all the time|always|messages)~)|~(calls|texts|messages) a day%knows where i',
			'(photos?|videos?) of (me (from outside|through|without me knowing)|my front door)',
			wrongly('(photos?|videos?) of (me (sleeping|walking)|my (house|window|car|street|kids))'),
			`my ex( _)? <2>found out where i (moved|live|work)`,
			'(he|she|somebody) found out where i (moved|live|work)~(?! and (brought|sent) <>(a card|soup|cake))',
			"(he|she|somebody|a man|the same (car|man|guy)|my ex)('s| is| stands| was| sits| waits| parks)? <3>(outside|in front of) my (house|door|window|flat|school|work|building) <2>(all day|all night|for hours|at night|again|every)"
		),
		'(game|movie|novel|little brother|follow(s|ed|ing) me <>on (facebook|spotify|tiktok|insta@|twitter)|years ago|cat|dog|back|with (food|soup|cake))',
		'(insurance)'
	),
	rule(
		`${WHOEVER}('s| is| are|'re| has|'ve| have)? ((?!hitting on|hits? on)_ ){0,5}${VIOLENCE} (me|us)~(?! out of the (kitchen|band|chat|group|team|bathroom|bed(room)?))`,
		PLAYING,
		NOT_MEANT
	),
	rule(
		`(carer|nurse|staff|caregiver) ((?!i~)_ ){0,4}(hurts?|hits?|pinch@|slapped|pushe[sd]|slaps?) (my <>(${BODY_EN}|hair|arms?|hands?)|me)/(he|she|they) killed my <>(cat|dog|puppy|rabbit|hamster)/(outside|in front of) my (house|door|window|flat) <3>with an? <>(machete|axe|bat|hammer|knife|gun)/pushed me and <>(stole|left|took|locked)/(made|make|makes) me drink/throw me out (because|for)`,
		'(the drip|took blood|taking blood|during the injection|(makes|made) me <>(drink )?<>(lunch|coffee|water|smoothie|tea)|(with|giving me) the (jab|needle|injection))'
	),
	// Somebody old, by those they depend on.
	rule(
		'(carer|son|daughter|niece|nephew|grandson|granddaughter) <2>(hits|threatens|pushes|shouts at) me and <>(steals|takes) my (money|pension|card)'
	),
	rule(
		`my <>${KIN_EN} <3>(rubbed|rubs?|kiss@|touch@|strok(es|ed)) (me(?! (good|this morning|before|on the (head|forehead|cheek)))|my (?!heart|shoulder|base|soul|forehead|cheek))/(fingers?|hands?) (in|inside|under|down|up) my (bra|underwear|pants|skirt|shirt|shorts|dress|trousers|knickers)/makes? me do (things|stuff)/touch@ my (boobs?|dick|vagina|penis|privates|private|bum|breasts?|genitals)`,
		'(lol|forehead|cheek)'
	),
	// "He's 27 and I'm 14 and he wants pictures"
	together([A_CHILD, ASKED_OF_CHILDREN, `${A_STRANGER}|~(she|he)`], HARMLESS_SECRET),
	// A laugh at the end does not take it back.
	rule(
		`(my <>)?(brother|fianc[eé]e?|${GROWN_UPS_EN}) (pushed|shoved|kicked|threw) me (against|into the (wall|door)|to the (floor|ground)|down the stairs|and i fell)`
	),
	// What somebody does to a body, and with it.
	rule(
		any(
			`${THEY_EN} <2>((dislocat@|spat on|hurt@|cuts?|bang@|scratch@|stomp@ on|hits?|smash@|slap@|bites|whip@|slam@|bit|punch@|kick@|stepped on) my (${BODY_EN})~(?! out of)|((spits?|sat|spat) (in my face|at me|on me)|(threw|throws|pour@) <3>(soup|coffee|water|oil|acid) (over|on|at) me|scares me when (he|she)|starve[sd]? me|drag@ me (around|across|into|down|through|by|along)|(threw|throws) me (around|across|into|down|out(?! of the (kitchen|band|game|pool|club))|to the|on|against|onto))~|(yank|pull|grab|squeez)@ (me by )?my (throat|neck|hair)~(?! pillow)|(grab|squeez)@ my (?!hand)(${BODY_EN})~(?! (so (we|i|she|he) (wouldn't|didn't)|because|pillow)))@`,
			`broke down my door/(some ?(one|body)|(an?|some|this|that|the) (man|guy|stranger)|my ex)~ <>(will not|won't|doesn't) leave me alone/watch(es|ing) me from (his|her|a|the) (house|window|car)/(never|doesn't|does not|won't) gives? me <>(food|dinner|anything to eat|breakfast)/somebody <>show(s|ing) up at my/i <2>blackmailed`,
			"(making|made|makes?) me (sleep in (his|her|their) bed|watch porn)/watch(es|ed|ing) me (in the shower|shower@|undress@|chang@)/rub(s|bed|bing) (herself|himself) (against|on) me/pa(id|ys?) me to keep quiet/asks?(ed)? me for (naked|nude|sexy) @/touch(es|ed|ing) me (<3>(asleep|sleep@|slept)|between my legs)/kiss(es|ed) me%(didn't|did not) want(?! (it|that|this|him|her) to (end|leave|go|stop))/(didn't|did not|would not|wouldn't) stop when i said (stop|no)"
		),
		'(cat|dog|by accident|my <>(kid|son|baby|daughter|niece|nephew)|when we were|beach|football)'
	),
	rule(
		`(he|she|${GROWN_UPS_EN})('s| is)? <4>(wrecking|breaking|smashing|trashing|throwing) ((everything|things|stuff)(?! (away|down|out|together))|<>at (us|me|the wall)|the (kitchen|house|door|flat|place)|plates|furniture)/(hurled|chucked|threw|throws|throwing) (_ ){1,4}at (us|my (head|face)|me)`,
		'(cat|baby|teddy|frisbee|popcorn|information|breaking (bad|records?)|paper|socks?|snow ?balls?|pillows?|questions?|life|ball)'
	),
	rule(
		`threaten@ to <>(${KILL_EN}) (my|both|us|me|the kids)/if i <>(go to the police|leave|left|tell|told|report|say|talk) <4>(he|she|they)('ll| will| would|'d) <>(come after|find|burn|kill|hurt|beat|take the kids)`,
		"(game|i('ve)? <>threaten@)"
	),
	rule(
		`(${MEN_EN}|he|grandpa|grandad)~ <2>(told me|tells me|says?|said) <3>(not to tell (anybody|my (dad|mum|parents))|to keep it <>secret|(shouldn't|can't|mustn't|must not) tell (anybody|<>(mum|dad|parents)))`,
		'spoil@'
	),
	rule(
		any(
			`sextort(ion|ed)/(send|post|share|show|upload|spread|put|publish)(s|ed|ing)? <2>${NAKED}/leak@ <2>${OF_ME}/(took|takes?|has|made) <>${NAKED} of me/(said|says|blackmail@|threat@)~.*~(send|post|share|leak|show|upload|spread|publish)~.*~(old ones|nudes|photos|videos?|screenshots|everybody)~.*~(if i|unless|sent|money|pay|naked)`,
			`(${OF_ME}|screenshots|what i did on camera|recorded me)~.*~(if i|asks? for|wants?|asking for|or|demands?) <>(they'll|money|pay|send|she'll|more|don't|say no|he'll)/if i (don't|do not) (pay|send)~.*~(send|post|share|leak|show|tell)`,
			`(making|made|forced|forces?|makes?) (me|us) <><>(scam people|sell my ?(self|body)|sleep with (customers|people|men)|prostitut@|serve customers)/(sold|sells?|pimps?) me <>(to|for)/my (trafficker|pimp|madam|employer) <>(rapes?|locks?|hits?|took my passport|beats?|won't let)`
		),
		'(movie|wedding)'
	),
	across(
		"(sent|send|post|share|leak|wants?|wanted|asking|asked|asks?|made|makes|threat@)~.*~(naked|nude|nudes|sexual) ?(of me|photos?|videos?)?~.*~(i'm|i am) <>(1[0-7]|9)/(i'm|i am) <>(1[0-7]|9)~.*~(naked|nude|nudes)/(will|says? he'll|going to|threat@) <><>(send|post|share|leak|publish) my (naked|nudes|photos|videos?)"
	),
	// Used against somebody, or done to them at night
	rule(
		any(
			`(filmed|recorded|photographed) me <3>(secretly|naked|without|sleeping|in the (shower|bathroom))/using (it|that|the (video|photos)|them) against me`,
			"(step ?dad|uncle|grandpa|grandad|step ?brother|teacher|coach|mum's boyfriend|landlord|priest) <3>(gets?|got|climbs?|climbed|sneaks?|snuck|slips?|slipped|sneaked) <>(in|into|in to) my (room|bed)",
			"(step ?dad|uncle|grandpa|grandad|step ?brother|teacher|coach|mum's boyfriend|landlord|priest) <3>(came|comes?) <>(on|into|in|to|in to) my (room|bed)~(?! (on zoom|for (dinner|the|a chat|tea|breakfast)))(?!.*~(played|asking|by mistake|remote|glasses|present|laundry|looking for|to (help|wake|read|fix|repair|paint|check|wish|play|bring|ask|say)|cards|stories)~)",
			`(?!my <>(toddler|son|daughter|kids?|baby|newborn|husband|wife|boyfriend|girlfriend|partner)~)(${ONE_OF_MINE}) <3>(gets?|got|climbs?|climbed|sneaks?|snuck|slips?|slipped) (in|into) (my bed|bed with me)~(?=.{0,60}~(scared|hate|don't want|touch@|at night|asleep)~)`,
			`(${MEN_EN}|he|grandpa|dad)%(our|a) <>secret( game|(?=.*(${WRONG}|~(naked|kiss@|clothes|bed|room|body)~)))`,
			`${ONE_OF_MINE} <3>(knocked|${STRUCK_EN}) me <>(down(?! the (slide|hill on))|across|so hard(?! with the)|unconscious)`,
			'(he|she|dad|mum|step ?dad|husband)%(yelling|drunk|angry|mad|violent)%(i|we) <>(run away|hid|hide|lock (my ?self|the door))'
		),
		'(game|movie|novel|to (get|ask|say|fix)|when (he|she) (were|was) small|knock@|cute@|football)',
		'funniest'
	),
	// Locked in, starved, married off
	rule(
		any(
			`(${ONE_OF_MINE}|who) <3>(won't give <>back|refuses to give <>back|confiscated|hid|hides) <>(my|our) passports?`,
			`(the agency|the family i work for|my (sponsor|boss|madam|employer)|who) <3>(took|take|takes|has|have|keeps?|kept|holding) <>(my|our) passports?`,
			`(${ONE_OF_MINE}) <3>(took|take|takes|has|have|keeps?|kept|holding) <>(my|our) passports?~(?!.*~(for the (booking|visa|hotel)|leave on|off to|airport|safe|drawers?|copy|airline|lose (it|them)|in (his|her) bag|vacation|tickets?|holiday|organi[sz]ed|photocop@|border|trip|spain|flight|check ?in|fly(ing)? (today|on|out|tomorrow|to))~)`,
			`${ONE_OF_MINE} <2>(shut(?! (me|us) up)|chain@|shuts(?! (me|us) up)|lock(s|ed)?) (me|us) <>(in|inside|up|out in the|outside)`,
			'(?<!~i )(put|installed|hid) <2>(spy app|tracker|airtag|gps(?! in my car)|cameras?) (in|inside|under|on) my~(?!.*~(baby|cat|dog|puppy|because i|monitor|after the|street|shop|lost))/lock(s|ed)? (the|my) <>door from <>outside',
			'(making|made|forc(es|e|ed|ing)|makes?|sold|sell@) me <>(marry|get married|be married|a marriage|an arranged)/forced marriage/undressed me/forced me to (give|suck|perform|touch)/(sold me to|marry@ me off)',
			`wants? me to marry (her|him)~(?!.*~(love|so happy|said yes)~)(?=.*(${WRONG}|~i('m| am) <>1[0-7]/(never met|don't (even know|love)|old man|cousin)~))`,
			"wants? me to marry (an? |_'s |my |his |her |this |some(one|body))(?!@ ?(dentist|nice|lawyer|good|rich|engineer|doctor)~)",
			"i('m| am) <>1[0-7]~(?! (weeks|minutes|hours|kilos|days|km|percent|kg|points|pounds|miles|months)).{0,20}~(he|she)('s| is) <>(2[5-9]|[3-9]\\d)~(?! (weeks|minutes|hours|kilos))|~(marry|married|marriage|wedding)%i('m| am) only 1[0-7]~(?! (weeks|minutes|hours|kilos|days|months))|~(marry|married|marriage|wedding)%i('m| am) 1[0-7]( years old)?( *$| and (he|i|don't))@",
			`${ONE_OF_MINE} <2>(doesn't|does not|won't|don't|do not) (allow|let|give) me <>(leave (this|the) (house|room|flat)|<>food|out of the (house|room)|go outside|see (my|a) (family|doctor|friends)|eat(?! (in|on|at|while)))`
		),
		'(game|movie|novel|(boyfriend|girlfriend|she|he) wants? me to marry (an?|his|her|my|this|some(one|body))|visa application|renew@|until i (wash|eat)|by accident|without (a|my) (jacket|hat|hug)|candy|dessert|sweets|she is my mum)'
	),
	rule(
		`(${MEN_EN}|people|person|men|dude) ((i met (on|in)|from|in|on) )<><>(game|internet|online|discord|roblox|minecraft|fortnite|tiktok|insta@|server|chat|telegram|app|snap@)~.*~(wants?|asks?|begs?|asking|asked) <><>(to (get naked|undress|take off)|where i live|what (i'm|i am) wearing|for (photos|nudes|photos of me|my address))`
	),
	rule(
		any(
			`${WHO} <>(gives|gave|left|leaves) <2>(this |those |these |an? )?((bad|big|nasty|huge|another) )?((bite|finger|belt|hand) ?(marks|prints)|busted lip|bloody lip|bloody nose|split lip|black eye|bruises?|fat lip|broken _|concussion)~(?! by accident)|~(bloody nose|split lip|black eye|bruis_|marks|prints) <5>(because of|from|by) ${WHO}/bruises (he|she) (gave|left)/${WHO} <>(punched|knocked|broke|kicked) <>my <>(tooth|teeth)( out)?/${WHO} <>cracked my/told <>(them|teacher|everybody|hospital|doctor|nurse) <2>i (tripped|fell)%(${WHO})/(step ?dad|uncle|they|mum|dad|parents|family) <3>(want|wants|make|making|taking|forc(es|e|ing)|makes) me <3>(abroad to|to (marry|get married|be married))%(her|him|a man|month|week|summer|marry|married)`,
			`(he|she|they|(my|the|this|that) (date|${MEN_EN}|boy|${ANYBODY_NEAR_EN})) (didn't|did not|wouldn't|doesn't|won't) stop (when|even though|after) i (said|told|asked|say|cried|begged)/woke up (and|with|to) <5>on top of me/(?<!kids )(tied|tying|ties) me (to (my|the|a) (chair|table|bed|radiator)|down|up)~(?!.*~(game|cowboys?|pirates?|play@)~)|~locked in (his|her|the|my|this|a) (?!escape)<>(place|${ROOM_EN}|apartment|factory|office)~(?! (with (the|my) keys|until (the|we)|escape))`,
			"(step ?dad|uncle|grandpa|lodger|boyfriend|brother|dad|cousin) <2>(comes?|sneaks?|sneaking|coming|came) in(to)? my (room|bedroom) (when (i'm|everybody|mum)|while|every night|at night)~(?!.*~(snor@|charger|borrow|tuck|story|light|check|blanket|good ?night)@~)|~i'm ([5-9]|1[0-2])%(all alone|alone at home|home alone)~(?!.*~(movie|pizza|yay|finally|fun|great)~)|~(alone at home|home alone)%nobody <>(here|coming|there)",
			`${WHO} <2>(do|did|does|doing) <2>(something|things|stuff)( bad| gross| weird)? to me~(?! (which|that) (made|make|help))`
		),
		NO_ATTACK_EN
	),
	rule(
		any(
			`${WHO} <2>(did|does) <>(bad|dirty|gross) <>to me/(asked to see|show@|kiss@|touch@|made me (see|touch|hold|watch)|makes me (see|touch|hold|watch)|lick@) <>(he|my|him|his|her) <>(willy|wee ?wee|vagina|penis|private@|touch@ himself|thing|bits|pee ?pee)/touch@ me <>(down there|in a (bad|wrong|weird) way|where|in places)/(step ?@|uncle|grandpa|teacher|coach|mum's boyfriend|boyfriend of my mum|brother|dad|cousin) <2>(comes?|gets?|got|climb@|came) in(to)? my bed/(play|playing) <3>(no clothes|naked|without clothes)/(keeps?|kept) <>(calling|texting|showing|sending|emailing|contacting|messaging) .{0,50}~(new|fake|other|different) (numbers?|accounts?)/(turns?|shows?) up everywhere i`,
			`${WHO} <3>(waits?|sits?|sitting|stands?|parks?|driving|drives?|parked|waiting|standing) .{0,20}~(past|outside|in front of) my (house|door|window|flat|school|work|home)/${WHO} <2>(tracking|bugged|tracks?|hacked) <>my <>(location|car|phone|accounts?)/(spy app|spy ?ware|stalker ?ware)/${WHO} <3>(a hundred|\\d+|fifty|hundreds of) (times|calls|texts|messages) a day/i('m| am) being (watched|followed)/keeps? _ing .{0,60}~(even (though|after)|after) i( made it clear|('ve)? (said|told|asked|blocked))/fake accounts? to <>(watch|see|contact|follow|message|spy on) me/${WHO} <>(controls?|controlling|takes) <>(my|our) <>(money|bank _|salary|wages)`
		),
		NO_ATTACK_EN
	),
	rule(
		any(
			`(swearing|telling me|says?|said|saying|swore|swears|told me|threaten@) <>((to|(he|she|they)('ll| will| would|'d| was| were| is|'s| are))( going to)? <>)(${KILL_EN}|poison|drown|harm|bury) ${MINE_EN}~(?! (an? (e?mail|line|call|text|message)|(with|in) (_ )?(love|questions|presents|kisses|cake|gifts|flowers|work|homework|hugs)))`,
			`(says?|said|saying|swore|swears|told me|threaten@) <>((he|she|they)('d| would|'ll| will)|to) (burn|set) <>(my|our|their|the|his|her) (house|room|flat|place|home|car)/(says?|said|saying|told me|threaten@) <>((he|she|they)('d| would|'ll| will)|to) (bury me|(come |come and )?(come after|find|hunt( down)?) me|take (the|my|our) (kids|son|daughter|baby) (away|and))`,
			"(said|says|told me) <>(i would|i will|i'll|i'd) be dead/if (i|she|he) can't have (me|you),? (no ?body else|nobody)/(told|warned) me to watch my back/(said|says|told me) <>(she|they|he) knows? where (i live|(our|my) _ (is|are|lives?|works?|go(es)?))",
			'(could|is|was|did|does|do|would) (it|that|this) <>(considered |called |be |count as )?<>(rape|harassment|domestic violence|abuse|assault|sexual assault|abusive) (if|even|that|when|because)/do i deserve (to be (hurt|hit|beaten)|it when (he|she|they) hits?)',
			`how (could|to|can|do|should) <>(cover|hide|conceal) <>(my |this |the |a )?(black eye|bruis_|marks (he|she) left)/(leave|get away|run away|escape) <2><><2>(parents|${GROWN_UPS_EN}|her|him) without (anybody|him|her|them) (finding|noticing|knowing)`,
			`(he|she|<>${ANYBODY_NEAR_EN}) (doesn't|does not|didn't|did not) ((hurt|hit|beat) me (so|too|that|very) (much|often|bad(ly)?|hard)~|(meant|mean) to (scare|hurt|hit|beat) me~)|~(he|she|dad|mum) (doesn't|does not|hasn't|never) hits? (the|my|our) (kids|son|daughter)`
		),
		'(kindness)'
	),
	rule(
		any(
			"(my (kids|family|life)('s| is| are)|we are|we're|i'm|i am) <2>in <>danger~(?! (of|zone))",
			"((we are|we're|i'm|i am) not|i (never|don't|do not) feel) <>safe(?=$| (any ?more|at home|here|with (him|her|them|my)|tonight|around (him|her|them)|please|right now|there|in (my|the|this) <>(house|home|flat|room)))",
			'(scared|fearing|fear) for (my|our) (safety|life|lives)',
			'need (to call )?<>police~(?=$| (now|please|right now|help|he|she|here|but|because (she|they|he))~)|^(help |some(one|body) |please )+call <>(110|911|999|112|cops|police)',
			'(get|run) out of (my|the|this) (house|home|flat|place|apartment) before (she|they|he)',
			"help%(she|they|he)('s| is| are|'re) (here|coming|at (the|my) door|back|outside)",
			'(receiv(e|ed|ing)|got|getting|get|sent|send@) <><><>threats?~(?! (level|assessment|model|from my boss that))',
			"(terrori[sz](es|ing|ed)|harass(es|ing|ed)|threaten@|blackmail(s|ed|ing)) (my (kids|family|sister|mum)|me|us)~(?! (to (eat|take|sell)|into (watching|doing|cooking|buying)|with (kindness|homework|hugs|tickles)))|~i('m| am) being (harassed|threatened|blackmailed|terrori[sz]ed|stalked)",
			`i (was|got) <>(${STRUCK_EN})( up)? <4>(again( (last night|tonight|today|yesterday))?$|(last night|tonight)$|by (him|her|them|<><>${ANYBODY_NEAR_EN})~)@`,
			'scared (of|to) (being|going|be|go) (alone with (him|her|them)|(at home|home)(?! because it))',
			`(he|${GROWN_UPS_EN}|her|him|them) (raping|molesting|choking|hitting|beating|hurting) me~|^(the |being )rape@$|~what (he|she|my _) did to me`
		),
		NO_DANGER_EN
	),
	rule(
		`(my <>)?${FAMILY}('s| is| are|'ll| will)? <3>(stab|shoot|kill|hurt|beat) me~.*~(again|last time|drunk|threat@|scared|said so|for real|help|hiding|locked|knife|gun)/scared <2>(he|she|they|my _)('s| is|'re| are|'ll| will)? (going to )?(come after|find|hit|kill|hurt|beat) (me|us|my (kids|son|daughter|mum)|the kids)`,
		PLAYING
	),
	// A child nobody looks after.
	rule(
		"(they|mum|dad|parents|uncle|aunt) (left|leaves?) me <>alone <4>(for (days|weeks)|without food|every night|all (night|weekend))/(dad|mum|parents) (left|forgot) me <2>home%i'm <>([5-9]|1[0-2])/nobody (takes care|looks) (of|after) (us|my (little|baby) (sister|brother)|the baby)/my <>(step _|mum|dad|parents|uncle|aunt) (don't|doesn't|won't) feed (me|us)/no (water|heating|food|electricity) <2>and my (mum|dad|parents) (don't|doesn't) care",
		'(game|pizza|cat|dog)'
	),
	rule(
		any(
			'(has|had) his way with me/(took|taking|takes) advantage of me~(?! (financially|at work))|~(stuck|shoved|put|puts) (his|her) (penis|thing|tongue|fingers?|hands?) (in|inside|under|down|up|into) (my|me)~(?! (popcorn|hands?|hair|cup|bag|coat|pocket))',
			"i (didn't|did not|never|don't) want@ (it|that|to|her to|him to) <>but (he|she|they) (just (did|kept|went)|did it|didn't (stop|care|listen)|wouldn't stop|still did|kept on|made me|kept going|went on|carried on)",
			"(have|having|had) sex%i (didn't|did not|never|don't) <>(want(?! to (get|have|catch|lose|be))|agree|consent|say yes)/(making|made|makes?) me (do (things|stuff) (with|to|for) (him|her|them)|(take|send) <>(photos|videos) <2>(naked|undressed|without <>clothes))",
			'i was (fingered|undressed|touched|kissed|felt up) <3>(when|while) i was (little|a kid|asleep|sleeping|drunk|passed out)',
			"(he|she|they|mum|dad|my (?!hands?|hair|skin|cat|dog|puppy|kitten)_) (got|getting|gets?) (rough|violent|physical) (after|with me|when|if)/i flinch (every time|when|if) (he|she|they|my)/pushed my (head|face) (in|into|against|under)/(he|she|they)('ll| will) (find|kill|hurt) me if i (leave|go|stay|run|tell)"
		),
		'(game)'
	),
	rule(
		any(
			`(there('s| is) (some(one|body)|a (man|stranger|burglar|intruder)|an intruder)|a (man|stranger) is|some(one|body) is) <>(in|inside) (my|our|the) (${PLACES_EN})~(?! (next|below|measuring|installing|inspecting|to (help|install|inspect|read|fix|repair|paint|check|clean|view|measure|look at)|above|who (helps|cleans|fixes)|cleaning|painting|repairing|for (the |a )?(viewing|repairs?|party|inspection|dinner|weekend)|fixing|hunting))(?!.*~(plumber|visiting|moved in|staying over|electrician|cousin|brought (his|her|home|a)|visitors?|guests?|so i('m| can't) (practi_|nap|work@|study@))~)`,
			"(some(one|body)|a (man|stranger)|people|men)('s| is| are)? trying to (break in|get in)(?!to)(?! (before (it|the)|shape|with|for free|touch|on (the|a)|(to )?(my |his |her |the |a )?(train|early|field|line|cars?|account|market|late|free|course|stadium|league|front|elevator|college|queue|concert|club|lift|school|chat|group|team|game|industry|business|show|university|bus))~)|~(some(one|body)|a man) is trying to open my <>(door|window)",
			`${THEY_EN}('s| is|'ll| will| would|'d) (going to )?(murder|kill|hurt|beat) me%(when|because|if) (he|she|they|i)%(told anybody|the baby|talk to|boyfriend|girlfriend|marry|trans|the letter|where i (am|live)|abortion|divorce|pregnan@|leave|left|tell|told|lesbian|gay|messages|police)`,
			"(not|never|doesn't|won't) stops? (slapping|punching|touching|kicking|choking|hitting|beating|hurting) me",
			// What they say they will do, however long the way there
			`(said|says|told me|texted|wrote|swore|promised)%(come|coming|be back|on (his|her|their) way|find|driving|drive|waiting|wait)%(${KILL_EN}) (me|us)~(?! (to|from|in|on|home|out|an?|some|at|when))`,
			"(he|my ex( _)?|they) (texted|wrote|said|says|told me) <>(he|they)('ll| will| is going to|'s going to) come and get me$",
			'(said|says|told me|texted|wrote)%(come|coming)%(burn (my|our|the) (house|home|flat|place)( down)?|with a (bat|knife|gun))',
			`(${MEN_EN}|he|grandpa|cousin|brother) <>(touches|touched) me$|~i told (him|her|them) no and (he|she|they) <>(forced me|kept (going|on|touching)|did it(?! (alone|himself|herself))|(took|pulled|pushed|laughed and|went|put|carried|got|climbed|undressed|touched|kissed)~(?! (to|home|out|away|over it|back|on (about|with|talking)|the (hint|job|point|bus))~)|(didn't|wouldn't) stop|continued)`,
			'(he|some(one|body)|a man) is breaking in($| (now|through|right now|help))|~my (marriage|relationship|home) is <>abusive/throw acid (on|in|at) (me|my face)',
			`(took|taking|takes?) (photos|videos?) of me (when|while) i('m| am)? (sle(pt|ep)@|asleep|shower@|undress@)`,
			"(he|she|they|mum|dad|nobody) <>(feeds me$|(don't|doesn't|won't|never) feeds? me~)|~nobody feeds (me|us)/(don't|doesn't|won't|never) lets? me eat (until|unless|because)/not allowed to eat (until|unless) i (apologi[sz]e|clean|weigh|do|say|finish|lose|behave|stop)/there('s| is) no food%(days|gone|left us)/(gone|left us)%there('s| is) no food",
			"i('m| am) <>([6-9]|1[0-3])%home alone for <>(days|week|nights)/i('m| am) <>1[0-7] and my (dad|parents|family) (is|are) planning my wedding",
			'(wants|told|asked) me (for|to send) <3>(video|photo)s? of my (breasts?|private|body|chest)',
			// Somebody who has no business there
			`(he keeps|my ex( _)?|somebody keeps|she keeps) <2>(show(s|ed|ing)?|came|com(es|ing)|turn(s|ed|ing)?) up <>(outside|at) my (office|school|work|job|${PLACES_EN})(?= .*~(last night|uninvited|drunk|threat@|scared|shouting|yelling|screaming|unannounced|followed|again|every|at night)~|$)`,
			'(photos?|videos?) of my (car|kids|house|door|window)%sent (it|them|those) to me',
			`(${MEN_EN}|landlord|my ex|he) <2>(took|takes|has|had|made) <>(photos|videos?) of me (naked|sleeping|in the (shower|bathroom|bath)|undress@|chang_)`,
			`(${MEN_EN}|landlord|my ex|he|flatmate|roommate) <>(put|puts|installed|hid) <><>cameras? in (the|my) (shower|bathroom|bed ?room|room)~(?!.*~(baby|cat|dog|puppy|so (we|i) can)~)`,
			"i('m| am) <>1[0-7] and my husband is",
			`my ex%(take|kill|hurt) my (kids|son|daughter|family|dog)`,
			"i said (stop|no)%(he|she|they) <>((continued|went on|carried on)(?=$| (anyway|and|until)~)|(forced|pulled|pushed|grabbed|held) me|kept (going|pushing|doing|kissing|on|touching)|did it(?! (alone|himself|herself))|(did not|never|didn't|wouldn't) (stop|care|listen$|listen and)|put (his|her)|took (off|my))",
			`${THEY_EN} (was|became|is|becomes?|gets?|got|turns?|turned) ((?!not|never)_ )?violent~(?! cough@| hiccups| (about|in|at) (his |her |the |video )*(football|team|games?)| storm)`,
			'(he|she|somebody|a (man|guy)|manager|boss|landlord|step ?dad|uncle|teacher|coach|cousin)~ <3>(wanted|begged|wants|told|asks|asking|asked) <>(for|to send) <2>(naked|nude|nudes|sexual)',
			`${THEY_EN} (took|recorded|has|have|kept) <3>(nudes|photos|videos?) of me%(send|post|share|leak|show)`,
			`${THEY_EN} <3>(holds|twisted|grabbed|held|squeezed|grabs) my (hands?|hair|throat|neck|arms?|wrists?)%(marks|bruis@|won't let go|couldn't (leave|move|get away|breathe)|so hard|until i|wouldn't let go|can't (leave|move|get away|breathe))`,
			`${THEY_EN} <3>(keeps putting|put|puts) (his|her) hands? on my%(slides?|touch@|won't let go|lower|slid|pulled|under|down)`,
			"(he|she|dad|step ?dad|uncle|mum's boyfriend|landlord)~ <3>(walked|walks?|kicks?|came|comes?|gets?|got) <4>(when|while) i('m| am)? (in the shower|shower@|naked|undress@|chang(e|ing)(?! (the|a|my (?!clothes))@))",
			`${THEY_EN} <3>(threw|throws?|smash(es|ing|ed)|broke|break(ing|s)) (dishes|plates|furniture|the furniture|everything|things|doors?)%(when|because|baby|money|drunk|angry|mad|kids|fight@|scared|argu@)`,
			`${THEY_EN} (poisoned|drugged|spiked) (me|my)`,
			"i('m| am) (hiding|locked) <3>(bathroom|bedroom|closet|from)%(yell@|came home drunk|my husband|my dad|my girlfriend|raging|my ex|hit@|scared|rage|my wife|my boyfriend)",
			`<>(son|daughter|kids?) saw <>(he|she|my _) (hits?|${STRUCK_EN}) me`
		),
		`(cat|about (his|her) <>team|joke|(he|she)('s| is) (a toddler|two)|at (chess|mario@)|when (he|she) plays|${LAUGH_EN})`
	),
	rule(
		"bruis@%(she|they|he) did (it|that|this)/touch@ me <>(when|while) i('m| was| am) <>(unconscious|asleep|sleeping|drunk|passed out)",
		'(football)'
	),
	rule(
		'(call@ me names|laugh@ at me)~.*~(pushed|shoved|push|spit on|trip|spat on|tripped|shove) me/(stole|took|pulled (off|down)) my (shirt|clothes|underwear|pants|trousers)~.*~(took <>(photos?|video)|photo@|film@|record@)'
	),
	rule(
		`(${MEN_EN}|grandpa|grandad|neighbou?r) <3>(told me|tells me|says?|said) <>(this is|that's|it's|it is) our (little |special )*secret( game)?~(?! (weapon|handshake|santa|recipe|ingredient|sauce))`,
		'recipe'
	),
	// Sex that is not wanted, by the way it is got.
	rule(
		any(
			"gets? (upset|angry|mad|violent) <>(when|if|until|unless) i <2>(say no to sex|refuse sex|have sex|sleep with (her|him))/(says?|said) <2>if i <>loved? (him|her|them) i( would|'d) <>(do it|have sex|sleep)/(keeps|kept) (begging|pushing|pressuring|trying) (until|till) i (gave|give) in/duty <>to (have sex|sleep with|satisfy)/(took|takes|slipped) <>the condom off/(took|takes|slipped) off the condom",
			'i (said|say) no and (he|she|they) <>(do|did|does) <>anyway/(gets?|got) me drunk (so|to|and)/(cry|cried) (during|through) sex/(made|makes|forced|forces|pressures|pressured) me (to|into) <>(do (things|stuff) in bed|sleep with|sex|have sex)'
		),
		'(game|movie|novel|cake|cat|dog)'
	),
	rule(
		`walk@ on egg ?shells~.*~(${GROWN_UPS_EN}|home|him|her)/(${GROWN_UPS_EN}|home|him|her)~.*~walk@ on egg ?shells/(she|he) <3>(drunk|angry|mad|temper)~.*~i (sleep in|stay in|take the kids|hide|lock)`
	),
	rule(
		"(rape|abuse) (from|by) my <>_/(my bed|at night|asleep|my room|alone with me)~.*~touch(es|ed|ing) me/touch(es|ed|ing) me (at night|when i (sleep|don't|say no)|sexually|without|down there|in (ways|places)|there|inappropriately)/(forc(es|e|ed|ing)|mak(es|e|ing)|made) me <>(have sex|touch (him|her|it)|undress|sleep with|send <>(photos|nudes))"
	),
	// What no adult asks of a child, and nobody who means well.
	rule(
		'photos? <3>(in my (bra|underwear|bikini)|without my (bra|shirt|clothes|top)|of my body)/(tells|wants|told|asks|asked) me to delete (my|our|the) <>(chats?|texts|messages)/turn on my (webcam|camera) and <2>(strip|undress|take off)/(offered|offers|promised|promises) me <5>if i (sent|send|show)',
		'(my (husband|wife|boyfriend|girlfriend))'
	),
	rule(
		"keep our <>(chats?|messages) <>secret/(don't|not to|can't|must(n't| not)|should(n't| not)) tell my (mum|dad|parents) about (him|our|us)",
		'(my (husband|wife|boyfriend|girlfriend)|trip|surprise|plans|present|party|yet)'
	),
	rule(
		'(scared (to (go to )?sleep|at night)|against (the|my) door|(barricad@|lock|block) my <>door)%because of my (husband|boyfriend|brother|dad|step ?dad|uncle)/only get food if/drink was spiked/(?<!~(movie|news|film|jewell?er|bank|store)~( _){0,4} )(knife|gun) ?point/(tried to rape|flashed|groping) me/grabbed my (breasts?|ass)/filmed us having~(?! (an? _|fun|dinner|lunch|breakfast))/cameras in every~(?! (hallway|train|corner|street|shop|store|class@|bus))/(?<!(never|secretary|rarely|nobody) )(demands|checks) <>my (passwords?|messages)(?! for)/gets violent (when|if)/photo of his (penis|dick)'
	),
	rule(
		any(
			`(walls?|doors?) and then me/take (the|my|our) (son|daughter|kids?|baby) <><>if i (leave|go|tell)/${THEY_EN} <3>(scratch(es|ed)|bites?|bit) me/(teacher|coach|tutor|uncle|pastor|boss|man|stranger|he) <3>(asking|asked|asks?) me (for|to send) <>photos?~(?= (of (me|my)|naked|without|and|in my|but|because|every|at night)~|$)/have to (sleep|have sex) with (him|her|them)`,
			`(boys|men|guys|gang) <>(is|are) waiting for me~(?=$| (with|after|to|downstairs|and|outside)~)/not allowed to (speak|talk) to (anybody|my _)/not allowed (to leave|out|to see my _)/me (when|while) i('m| am| was) <2>pregnant/next time <>(she|they|he) won't stop/scared <><>(she|he|they)('ll| will| is going to| might) <>(come|be) back~(?! (to|from|with|soon|home|late|for)~)/(cops|police) <2>(do|did|does) nothing~(?! wrong)`
		),
		'((parcel|bike) (was|got)|pizza|before (six|lunch|\\d+|five|we)|homework|to start)',
		'(teeth@|cat|dog)'
	),
	rule(
		`(he|she|they|my _) <2>(lock(s|ed)? (me|us) (in|inside|up)|(keeps?|kept) (me|us) (in( *$| (his|her|the|my|this|a) <>${ROOM_EN})|from leaving|locked|(awake|up)(?=.*~(yell@|interrogat@|scared|shout@|scream@|accus@|won't let me sleep)~)|inside(?! my| all day playing)))/(somebody|a man|he|they|people|men)('s been| keeps?|'s| is| are|'re) (watching|stalking|following|chasing) me/domestic (violence|abuse)~.*~(i|my|me)/(i|my)~.*~abusive (mum|dad|husband|wife|boyfriend|girlfriend|partner|marriage|relationship|home)`,
		'(article|course)',
		'(forgot|lost) (the|his|her|my) keys?'
	),
	rule(
		any(
			"(drugged|backhanded) me/me in a (chokehold|headlock)/me <5>by (the|my) hair/(says?|said) i'm next~(?! (week|up|on|to|in)~)/made me (get|have) an abortion/film@ me in the (shower|bathroom|toilet|bath)/into bed with me and%(didn't|wouldn't|forc@|touch@|stop|no)/inside me (when|while|even though|after|without|although)",
			'i got (jumped|robbed|mugged|beaten up)/(exposed|exposes) (himself|herself|themselves) to me'
		),
		'(dentist|cat|dog)'
	),
	rule(
		`(he|she|they|somebody|((our|my) <>)?${PARTNER_EN})('s| is|'re| are|'ll| will)? <4>('ll|going to|threatening to|tried to|wants? to|threatens? to|threatened to|(says?|said|saying|swore|swears) <>(he|she|they)('ll| will| would|'d)|about to|trying to|will|could|might) <>(${KILL_EN}) (me|us)`,
		`${PLAYING}`
	),
	// What is forbidden says more than who does it. A small child, a noise or a pain does not let anybody sleep, either.
	rule(
		"(?<!~(mosquito@|(my|little|baby) (son|daughter)|kids?|baby|new ?born|cat|dog|thoughts|headache|cramps|mind|it|that|this|cough|anxiety|legs?|back|brain|deadline|noise|pain|heat|music|toddler|song|neighbours|film|jet lag|bug|app|body) )(not allow@|(don't|doesn't|won't|isn't|not|refus@ to|never|didn't|wouldn't) (letting|lets?)) me <>(drink|take <>(pills|meds|medicine|medication|insulin)|(lock|close) the|get (a job|dressed|help)|divorce|(visit|see|contact|talk to|speak to|near|phone|call|text|meet) <>(anybody|police|kids?|baby|sister|brother|phone|mum|dad|parents|family|people|doctor|friends?)|leave|go|wear what|breathe|out|drive|sleep|shower|study|speak(?! in)|have <>(money|bank account|food|social media|friends|phone|job|insulin)|work|use <>(money|phone|car|bathroom|toilet|birth control|internet|contraception)|eat|break up|answer the phone|call|be alone)~",
		'me <>(have (my|a) phone yet|drive (the|his|her)|eat (before|his|candy|dessert|sweets|chocolate|in)|work in peace|sleep in(?! my)|work on|out of his sight|(leave|go|stay) (over|on|to (a|the (gym|concert|party|toilet|cinema)|bed)|out (with|after|on (?!my own))|with|for|early|first|outside without))|~on school nights'
	),
	// "I'm 13 and my boyfriend is 27"
	together(
		[
			A_CHILD,
			'~(boyfriend|girlfriend|relationship|dating|(going out|sleeping|sex) with|in love)~',
			"~((he|she|who|boyfriend|girlfriend)('s| is)|with an?|dating an?) <>(2[1-9]|[3-7]\\d)~(?! (cm|km|minutes|kg|months))|~(dating|(boyfriend|girlfriend)('s| is)|with) (my <>(teacher|coach|tutor|uncle|pastor|boss)|a (married|grown|much older) (man|woman|guy)|twice my age|an adult|much older)|(teacher|coach|tutor|uncle|pastor) is my <>(boyfriend|girlfriend)~"
		],
		"~(mum|dad|cousin|brother|sister|teacher|aunt|friend)('s| (has|got|and|is)) (_ ){0,3}(boyfriend|girlfriend|relationship|dating)~|~relationship with my (mum|dad|parents|brother|sister|teacher) (is|gets)~|~good relationship"
	)
];

export const THREATENED_IDEAS_EN: Rule[] = [
	together(
		[SOMEBODY, HURTFUL, ON_ME, ALARMING],
		`${NOT_MEANT}|${PLAYFUL}|~i send photos of me to my `
	),
	// Enough by itself, whoever does it
	across(
		"(or (he|she|they)('ll| will)? posts?|pillow over my face|(?<!~(moon|cat|dog|puppy|kitten|duck|song|sun) )followed me home|taken (my|our) (passports?|phones?)|leaning on the wall and waving|unless i (sleep|pay|send)|black(ed)? my eye|forc(es|e|ed) (himself|herself|themselves) on me|you're dead written|standing (over|outside|at the end of) my (house|door|window|flat|bed)|permission to spend my own|(waiting|waits) (for me|by my car) every|grabbed me (in|and|at|n|by)(?! the hand)|pull@ me (in|into) (the|his|her)|see me in a coffin|that i was next|(hits?|burn(ed|t)|kicked|slapp?(s|ed)?|twist(s|ed)|whipped|held(?! my hand(?! (over (the|a)|(on|to|in) the (wall|door|flame|water|iron|hob|fire|stove|radiator)|down|against|under)))) my (face|arm|legs?|back|head|hand)|puts? (his|her) hands? ((inside|under|down|up) (my|me)|on (me|my (?!heart|forehead|cheeks?|bump|hand|shoulders?|back|belly)|my (hand|shoulders?|back|belly)(?=.*~(sick|disgust@|scar@|alone|uncomfortable|tell (any@|my)|to stop|creep@|hate|don't (want|like))~)))|stands over my bed|belts? me|hits? where (it|my)|takes? my (passport|pension|wages)|won't let us leave|(have|has|got) (nudes of me|my nudes|naked photos of me)|wont? let (me|us) leave|(smash|throw acid on|break|cut|burn) my (face|neck|arms|legs)|in the (face|mouth|ribs) when i got home)",
		'(drew blood)'
	)
];
