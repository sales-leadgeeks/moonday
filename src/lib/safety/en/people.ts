/**
 * What people call those who are near them, and other words that many rules need. One list of each, because a list that lacks
 * "mummy" fails exactly the children who say it.
 */

/** Said without "my" as well: "dad hits me". */
export const PARENT_EN =
	'(?:mum|dad|grandad|granddad|granny|foster dad|grandfather|step ?mum|papa|mama|nanny|foster mum|parents|grandma|nana|nan|gran|grandmother|step ?dad|grandpa)';

export const PARTNER_EN =
	'(?:husband|wife|boyfriend|girlfriend|partner|spouse|fianc[eé]e?|ex ?(?:husband|wife|boyfriend|girlfriend)|wifey|ex)';

/** Grown children, carers and everybody else who has power over somebody. */
export const NEAR_EN =
	'(?:step ?brother|sister|brother|son|daughter|carer|auntie|guardian|granddaughter|nurse|stepson|stepdaughter|care ?worker|babysitter|(?:mum|dad|sister|brother|son|daughter) in law|housemate|family|roommate|flatmate|foreman|grandson|in laws|trainer|landlady|niece|nephew|caregiver|boss|cousin|aunt|neighbou?r|landlord|uncle|teacher|coach|pastor|priest|tutor|employer|step ?sister|manager)';

/** Any of them, with or without a word that says whose. */
export const SOMEBODY_NEAR_EN = `(?:(?:(?:one of my|my|our|the|a) (?:_ )?)?(?:${NEAR_EN}|${PARENT_EN}|${PARTNER_EN}))`;

/** Children, too, and friends. */
export const ANYBODY_NEAR_EN = `(?:${NEAR_EN}|${PARENT_EN}|${PARTNER_EN}|baby|toddler|newborn|friend|kids?|siblings?)`;

export const ROOM_EN = '(?:cellar|basement|attic|room|flat|house|bedroom|garage)';

export const WEEKDAYS = 'sunday|friday|thursday|saturday|tuesday|wednesday|monday';

export const MONTHS =
	'april|october|august|november|june|december|january|may|february|march|september|july';

/** And how it is typed in a hurry. */
export const MYSELF_EN = '(?:msyelf|myelf|myslf|my ?self|mysef|myslef|meself|mysefl)';

export const PILLS_EN =
	'(?:capsules?|panadols?|painkillers?|morphine|medication|insulin|medicine|tylenols?|blockers|pills?|tablets?|sleeping pills?|antidepressants?|sedatives?|sertraline|meds|codeine|ibuprofens?|advils?|acetaminophen|valium|paracetamols?|benadryl|benzos|nyquil|propranolol|prozac|xanax|aspirins?|lithium|zoloft)';

export const CHILDREN_EN = 'son|daughter|kid|baby|toddler|newborn|infant';

export const RELATIVES_EN =
	'mum|dad|husband|wife|boyfriend|girlfriend|partner|cousin|niece|nephew|friend|sister|brother|son|daughter|kid|baby|toddler';

export const GROWN_UPS_EN = 'mum|dad|husband|wife|boyfriend|girlfriend|partner|ex|step ?dad';

export const PARENTS_EN = 'mum|dad|parents|family';

export const MEN_EN = 'man|guy|stranger|uncle|teacher|coach|pastor|priest|tutor|somebody|step ?dad';

export const PEERS_EN =
	'neighbou?r|cousin|niece|nephew|friend|sister|brother|roommate|classmate|colleague|coworker|student';

export const FICTION_LIST_EN = 'game|film|novel|character|movie';

export const GAMES_EN =
	'cards|chess|checkers|pool|bowling|golf|tennis|poker|scrabble|fifa|monopoly';

export const STRUCK_EN = 'hit|slapped|choked|punched|kicked|pushed|strangled|shoved|smacked|beat';

export const KILL_EN = 'hit|hurt|beat|strangle|attack|choke|shoot|stab|kill|murder|burn|rape';

export const HIGH_UP_EN = 'building|platform|bridge|ledge|roof|balcony|tracks|cliff';

export const PLACES_EN = 'apartment|door|window|room|flat|house|home';

export const BODY_EN =
	'lip|ribs?|stomach|belly|mouth|shoulder|eye|fingers?|chest|wrist|nose|jaw|head|leg|arm|hand|back|face|neck|throat';

export const FAMILY = `(${NEAR_EN}|${PARENT_EN})`;

/** Games, races and figures of speech, in which people beat and hit each other all the time. */
export const NOT_VIOLENCE = `~(chess|in the back at work|scrabble|fifa|race|tennis|poker|sandwich|series|in (chess|_ games?|arm)|witty|out of (the (kitchen|way)|bed)|movie|film|novel|lawsuit|haha@|pillows?|snow ?balls?|kicked (out )?(of|off)|to (the (gym|doctor)|every)|to (a|the|every) <>(gym|concert|wedding)|lol|game|feelings|at (the game|it|${GAMES_EN}|_ing)|laughing|kart|by (one|two|\\d+|a) mile|team|record|water balloons?|remarks?|match|score|mario|up (on|for)|with (the |a )?(bill|call|news|text|surprise|joke|words|love)|to the (car|bathroom)|jk)~|~_'s <>time~`;

export const ME = "~(my ?self|i|i'm|i'd|me|i've|i'll|my)~";

export const EVERYDAY =
	'~(football|movie|film|novel|level|character|paint(ed|ing) the|sail(ed|ing)?|onions?|hik(ed|ing|e)|climbing (route)|cook(ed|s|ing)?|the (dog))~';

export const FICTION = 'game|film|novel|article|essay|play|news|book|movie';

export const LAUGH_EN = 'haha@|dream@|film|novel|game|series|years? ago|movie';

export const MINE = `(my ((little|younger|own|baby|poor|older|elderly|ex) )*${ANYBODY_NEAR_EN}|(my )?${PARENT_EN})`;

export const NO_HARM =
	'~(chess|photos?|confetti|movie|film|novel|race|tennis|popcorn|with (the|a) (call|news|text|surprise|joke)|towel|game|mosquito@|pillows?|snow ?balls?|kiss@|home run|by accident(?! (he|she|they) (claims?|said|says?)))~';
