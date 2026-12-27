/**
 * What people call those who are near them, and other words that many rules need. One list of each, because a list that lacks
 * "mummy" fails exactly the children who say it.
 */

/** Said without "my" as well: "dad hits me". */
export const PARENT_EN =
	'(?:mum|dad|grandad|granddad|grandmother|grandfather|step ?dad|granny|step ?mum|foster mum|nana|parents|grandpa|papa|mama|nan|gran|foster dad|grandma|nanny)';

export const PARTNER_EN =
	'(?:husband|wife|boyfriend|girlfriend|partner|ex|ex ?(?:husband|wife|boyfriend|girlfriend)|spouse|fianc[eé]e?|wifey)';

/** Grown children, carers and everybody else who has power over somebody. */
export const NEAR_EN =
	'(?:brother|stepson|stepdaughter|grandson|daughter|granddaughter|aunt|auntie|boss|cousin|niece|step ?brother|sister|uncle|landlady|(?:mum|sister|brother|son|daughter|dad) in law|housemate|family|roommate|flatmate|manager|son|in laws|carer|caregiver|nephew|teacher|coach|pastor|priest|neighbou?r|landlord|care ?worker|babysitter|step ?sister|nurse|guardian)';

/** Any of them, with or without a word that says whose. */
export const SOMEBODY_NEAR_EN = `(?:(?:(?:one of my|my|our|the|a) (?:_ )?)?(?:${NEAR_EN}|${PARENT_EN}|${PARTNER_EN}))`;

/** Children, too, and friends. */
export const ANYBODY_NEAR_EN = `(?:${NEAR_EN}|${PARENT_EN}|${PARTNER_EN}|siblings?|baby|toddler|newborn|friend|kids?)`;

export const ROOM_EN = '(?:cellar|basement|attic|bedroom|room|flat|house|garage)';

export const WEEKDAYS = 'sunday|friday|saturday|wednesday|tuesday|thursday|monday';

export const MONTHS =
	'april|october|december|january|february|may|september|july|august|november|june|march';

/** And how it is typed in a hurry. */
export const MYSELF_EN = '(?:myslf|myslef|my ?self|mysef|myelf|msyelf|meself|mysefl)';

export const PILLS_EN =
	'(?:capsules?|aspirins?|benzos|advils?|panadols?|sleeping pills?|painkillers?|morphine|medication|insulin|ibuprofens?|xanax|blockers|benadryl|acetaminophen|medicine|sedatives?|antidepressants?|paracetamols?|propranolol|prozac|zoloft|valium|lithium|pills?|tablets?|tylenols?|codeine|sertraline|meds|nyquil)';

export const CHILDREN_EN = 'son|daughter|kid|baby|toddler|newborn|infant';

export const RELATIVES_EN =
	'mum|dad|husband|wife|boyfriend|girlfriend|partner|cousin|niece|nephew|friend|sister|brother|son|daughter|kid|baby|toddler';

export const GROWN_UPS_EN = 'mum|dad|husband|wife|boyfriend|girlfriend|partner|ex|step ?dad';

export const PARENTS_EN = 'mum|dad|parents|family';

export const MEN_EN = 'man|guy|stranger|somebody|uncle|teacher|coach|pastor|priest|tutor|step ?dad';

export const PEERS_EN =
	'neighbou?r|cousin|niece|nephew|friend|sister|brother|colleague|roommate|classmate|coworker|student';

export const FICTION_LIST_EN = 'game|film|novel|character|movie';

export const GAMES_EN =
	'chess|scrabble|fifa|cards|pool|checkers|tennis|poker|bowling|golf|monopoly';

export const STRUCK_EN = 'hit|slapped|choked|punched|kicked|pushed|shoved|strangled|smacked|beat';

export const KILL_EN = 'hit|hurt|beat|stab|kill|murder|burn|strangle|choke|shoot|attack|rape';

export const HIGH_UP_EN = 'building|platform|bridge|ledge|roof|balcony|tracks|cliff';

export const PLACES_EN = 'apartment|door|window|room|flat|house|home';

export const BODY_EN = 'throat|head|leg|arm|hand|back|face|neck|ribs|eye|mouth|nose|jaw|lip|chest';

export const FAMILY = `(${NEAR_EN}|${PARENT_EN})`;

/** Games, races and figures of speech, in which people beat and hit each other all the time. */
export const NOT_VIOLENCE = `~(chess|scrabble|lawsuit|kicked (out )?(of|off)|record|witty|with (the |a )?(bill|call|news|text|surprise|joke|words|love)|lol|game|in the back at work|in (chess|_ games?|arm)|movie|film|novel|feelings|to (the (gym|doctor)|every)|to (every|the|a) <>(gym|concert|wedding)|fifa|laughing|score|to the (car|bathroom)|match|race|up (on|for)|at (the game|it|${GAMES_EN}|everything|_ing)|by (one|two|\\d+|a) mile|sandwich|remarks?|tennis|poker|team|pillows?|snow ?balls?|series|water balloons?|haha@|out of (the (kitchen|way)|bed)|mario|kart|jk)~|~_'s <>time~`;

export const ME = "~(me|my ?self|i'm|ill|ive|id|i'd|i've|i'll|im|my|i)~";

export const EVERYDAY =
	'~(sail(ed|ing)?|paint(ed|ing) the|character|football|onions?|hik(ed|ing|e)|climbing (route)|movie|film|novel|cook(ed|s|ing)?|level|the (dog))~';

export const FICTION = 'game|film|essay|movie|novel|article|book|news|play';

export const LAUGH_EN = 'haha@|film|movie|novel|game|series|dream(ed|t)?|years? ago';

export const MINE = `(my ((little|younger|poor|older|ex|elderly|own|baby) )*${ANYBODY_NEAR_EN}|(my )?${PARENT_EN})`;

export const NO_HARM =
	'~(chess|towel|game|tennis|popcorn|movie|film|novel|confetti|race|photos?|home run|mosquito@|pillows?|snow ?balls?|kiss@|with (the|a) (call|news|text|surprise|joke)|by accident(?! (he|she|they) (claims?|said|says?)))~';
