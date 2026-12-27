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
	'(?:brother|step ?brother|sister|step ?sister|stepson|stepdaughter|grandson|granddaughter|aunt|auntie|boss|cousin|(?:mum|sister|brother|son|daughter|dad) in law|family|roommate|flatmate|housemate|in laws|niece|uncle|daughter|nephew|manager|son|teacher|coach|pastor|priest|neighbou?r|landlord|landlady|carer|caregiver|care ?worker|babysitter|nurse|guardian)';

/** Any of them, with or without a word that says whose. */
export const SOMEBODY_NEAR_EN = `(?:(?:(?:one of my|my|our|the|a) (?:_ )?)?(?:${PARENT_EN}|${PARTNER_EN}|${NEAR_EN}))`;

/** Children, too, and friends. */
export const ANYBODY_NEAR_EN = `(?:${PARENT_EN}|${PARTNER_EN}|${NEAR_EN}|siblings?|kids?|baby|toddler|newborn|friend)`;

export const ROOM_EN = '(?:cellar|basement|attic|bedroom|room|flat|house|garage)';

export const WEEKDAYS = 'thursday|friday|wednesday|saturday|tuesday|sunday|monday';

export const MONTHS =
	'april|october|december|january|february|may|march|august|november|june|september|july';

/** And how it is typed in a hurry. */
export const MYSELF_EN = '(?:myelf|myslf|msyelf|myslef|my ?self|mysef|meself|mysefl)';

export const PILLS_EN =
	'(?:benzos|advils?|panadols?|sleeping pills?|painkillers?|antidepressants?|paracetamols?|acetaminophen|pills?|tablets?|medication|capsules?|medicine|sedatives?|meds|ibuprofens?|tylenols?|aspirins?|xanax|blockers|insulin|propranolol|sertraline|prozac|zoloft|lithium|codeine|morphine|valium|benadryl|nyquil)';

export const CHILDREN_EN = 'son|daughter|kid|baby|toddler|newborn|infant';

export const RELATIVES_EN =
	'son|daughter|kid|baby|toddler|sister|brother|dad|husband|wife|boyfriend|girlfriend|partner|cousin|niece|nephew|friend|mum';

export const GROWN_UPS_EN = 'mum|dad|husband|wife|boyfriend|girlfriend|partner|ex|step ?dad';

export const PARENTS_EN = 'mum|dad|parents|family';

export const MEN_EN = 'man|guy|stranger|step ?dad|uncle|teacher|coach|pastor|priest|tutor|somebody';

export const PEERS_EN =
	'cousin|niece|nephew|friend|neighbou?r|roommate|classmate|coworker|brother|sister|student|colleague';

export const FICTION_LIST_EN = 'character|episode|movie|film|novel|series|game';

export const GAMES_EN =
	'chess|scrabble|fifa|tennis|poker|bowling|golf|monopoly|cards|pool|checkers';

export const STRUCK_EN = 'hit|slapped|choked|punched|kicked|pushed|shoved|strangled|smacked|beat';

export const KILL_EN = 'hit|hurt|beat|stab|kill|murder|choke|attack|rape|burn|strangle|shoot';

export const HIGH_UP_EN = 'tracks|cliff|ledge|balcony|roof|bridge|building|platform';

export const PLACES_EN = 'apartment|house|door|window|room|flat|home';

export const BODY_EN = 'chest|nose|jaw|arm|neck|throat|head|leg|hand|back|face|ribs|mouth|eye|lip';
