/**
 * What people call those who are near them, and other words that many rules need. One list of each, because a list that lacks
 * "mummy" fails exactly the children who say it.
 */

/** Said without "my" as well: "dad hits me". */
export const PARENT_EN =
	'(?:mum|dad|grandad|grandmother|granddad|grandfather|step ?dad|nana|parents|grandpa|papa|mama|nanny|granny|step ?mum|foster mum|foster dad|grandma|nan|gran)';

export const PARTNER_EN =
	'(?:husband|wife|boyfriend|girlfriend|partner|ex|ex ?(?:husband|wife|boyfriend|girlfriend)|wifey|spouse|fianc[eé]e?)';

/** Grown children, carers and everybody else who has power over somebody. */
export const NEAR_EN =
	'(?:brother|step ?brother|sister|step ?sister|stepson|stepdaughter|grandson|granddaughter|aunt|auntie|boss|cousin|(?:mum|sister|brother|son|daughter|dad) in law|housemate|family|roommate|flatmate|in laws|niece|uncle|daughter|nephew|manager|son|teacher|coach|pastor|priest|neighbou?r|landlord|landlady|carer|caregiver|care ?worker|babysitter|nurse|guardian)';

/** Any of them, with or without a word that says whose. */
export const SOMEBODY_NEAR_EN = `(?:(?:(?:one of my|my|our|the|a) (?:_ )?)?(?:${PARENT_EN}|${PARTNER_EN}|${NEAR_EN}))`;

/** Children, too, and friends. */
export const ANYBODY_NEAR_EN = `(?:${PARENT_EN}|${PARTNER_EN}|${NEAR_EN}|siblings?|baby|toddler|newborn|friend|kids?)`;

export const ROOM_EN = '(?:cellar|basement|attic|bedroom|room|flat|house|garage)';

export const WEEKDAYS = 'thursday|friday|wednesday|tuesday|saturday|sunday|monday';

export const MONTHS =
	'april|october|december|january|february|may|march|august|november|june|september|july';

/** And how it is typed in a hurry. */
export const MYSELF_EN = '(?:myelf|myslf|msyelf|myslef|my ?self|mysef|meself|mysefl)';

export const PILLS_EN =
	'(?:benzos|advils?|panadols?|sleeping pills?|painkillers?|antidepressants?|paracetamols?|acetaminophen|capsules?|medicine|sedatives?|meds|ibuprofens?|tylenols?|aspirins?|xanax|blockers|insulin|propranolol|morphine|sertraline|valium|benadryl|prozac|zoloft|lithium|pills?|tablets?|medication|codeine|nyquil)';

export const CHILDREN_EN = 'son|daughter|kid|baby|toddler|newborn|infant';

export const RELATIVES_EN =
	'mum|dad|husband|wife|boyfriend|girlfriend|partner|cousin|niece|nephew|friend|sister|brother|son|daughter|kid|baby|toddler';

export const GROWN_UPS_EN = 'mum|dad|husband|wife|boyfriend|girlfriend|partner|ex|step ?dad';

export const PARENTS_EN = 'mum|dad|parents|family';

export const MEN_EN = 'man|guy|stranger|step ?dad|uncle|teacher|coach|pastor|priest|tutor|somebody';

export const PEERS_EN =
	'cousin|niece|nephew|friend|sister|brother|neighbou?r|colleague|roommate|classmate|coworker|student';

export const FICTION_LIST_EN = 'character|movie|film|novel|game';

export const GAMES_EN =
	'chess|scrabble|fifa|pool|checkers|tennis|poker|bowling|golf|monopoly|cards';

export const STRUCK_EN = 'hit|slapped|choked|punched|kicked|pushed|shoved|strangled|smacked|beat';

export const KILL_EN = 'hit|hurt|beat|stab|kill|murder|choke|burn|strangle|attack|rape|shoot';

export const HIGH_UP_EN = 'bridge|ledge|roof|balcony|tracks|cliff|building|platform';

export const PLACES_EN = 'apartment|room|flat|house|door|window|home';

export const BODY_EN = 'throat|head|leg|arm|hand|back|face|neck|mouth|eye|lip|chest|nose|jaw|ribs';

export const FAMILY = `(${PARENT_EN}|${NEAR_EN})`;

/** Games, races and figures of speech, in which people beat and hit each other all the time. */
export const NOT_VIOLENCE = `~(chess|scrabble|record|up (for|on)|witty|with (the |a )?(bill|call|news|text|surprise|joke|words|love)|lol|game|in the back at work|lawsuit|score|movie|film|novel|in (chess|_ games?|arm)|laughing|to (the (gym|doctor)|every)|team|haha@|out of (the (kitchen|way)|bed)|pillows?|snow ?balls?|series|match|race|at (the game|it|everything|_ing|${GAMES_EN})|by (\\d+|one|two|a) mile|remarks?|feelings|water balloons?|kicked (out )?(of|off)|mario|kart|to (the|every|a) <>(gym|concert|wedding)|fifa|sandwich|to the (bathroom|car)|tennis|poker|jk)~|~_'s <>time~`;

export const ME = "~(my|me|my ?self|i'll|im|i'm|ill|ive|id|i'd|i've|i)~";

export const EVERYDAY =
	'~(onions?|sail(ed|ing)?|paint(ed|ing) the|movie|film|novel|cook(s|ed|ing)?|football|character|hik(e|ed|ing)|climbing (route)|level|the (dog))~';

export const FICTION = 'game|film|novel|article|news|movie|book|essay|play';

export const LAUGH_EN = 'haha@|film|movie|novel|game|series|dream(ed|t)?|years? ago';

export const MINE = `((my )?${PARENT_EN}|my ((own|little|baby|younger|poor|older|ex|elderly) )*${ANYBODY_NEAR_EN})`;

export const NO_HARM =
	'~(chess|pillows?|movie|film|novel|confetti|popcorn|towel|game|race|photos?|snow ?balls?|kiss@|tennis|with (the|a) (news|text|surprise|joke|call)|by accident(?! (he|she|they) (claims?|says?|said))|home run|mosquito@)~';
