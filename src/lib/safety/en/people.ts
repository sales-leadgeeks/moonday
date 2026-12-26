/**
 * What people call those who are near them, and other words that many rules need. One list of each, because a list that lacks
 * "mummy" fails exactly the children who say it.
 */

/** Said without "my" as well: "dad hits me". */
export const PARENT_EN =
	'(?:dad|daddy|father|papa|step ?dad|step ?father|foster (?:dad|father)|mom|mum|mommy|mummy|mama|mother|step ?mom|step ?mum|step ?mother|foster (?:mom|mum|mother)|parents|nan|nana|nanny|gran|granny|grandma|grandmother|grandpa|grandad|granddad|grandfather)';

export const PARTNER_EN =
	'(?:husband|hubby|wife|wifey|boyfriend|girlfriend|bf|gf|partner|spouse|fianc[eé]e?|ex|ex ?(?:husband|wife|boyfriend|girlfriend|bf|gf))';

/** Grown children, carers and everybody else who has power over somebody. */
export const NEAR_EN =
	'(?:brother|step ?brother|sister|step ?sister|son|stepson|daughter|stepdaughter|grandson|granddaughter|nephew|niece|uncle|aunt|auntie|cousin|(?:mother|father|brother|sister|son|daughter) in law|in laws|family|roommate|flatmate|housemate|boss|manager|teacher|coach|pastor|priest|neighbou?r|landlord|landlady|carer|caregiver|care ?worker|nurse|babysitter|guardian)';

/** Any of them, with or without a word that says whose. */
export const SOMEBODY_NEAR_EN = `(?:(?:(?:my|our|the|a|one of my) (?:\\w+ )?)?(?:${PARENT_EN}|${PARTNER_EN}|${NEAR_EN}))`;

/** Children, too, and friends. */
export const ANYBODY_NEAR_EN = `(?:${PARENT_EN}|${PARTNER_EN}|${NEAR_EN}|siblings?|kids?|child|children|baby|toddler|newborn|friend)`;

export const ROOM_EN = '(?:house|room|flat|basement|cellar|garage|attic|bedroom)';

export const WEEKDAYS = 'monday|tuesday|wednesday|thursday|friday|saturday|sunday';

export const MONTHS =
	'january|february|march|april|may|june|july|august|september|october|november|december';

/** And how it is typed in a hurry. */
export const MYSELF_EN = '(?:my ?self|mysef|meself|myslef|myslf|msyelf|mysefl|myelf)';

export const PILLS_EN =
	'(?:pills?|tablets?|capsules?|meds|medication|medicine|painkillers?|antidepressants?|paracetamols?|acetaminophen|tylenols?|panadols?|ibuprofens?|advils?|aspirins?|sleeping pills?|sedatives?|xanax|benzos)';

export const CHILDREN_EN = 'son|daughter|kid|child|baby|toddler|newborn|infant';

export const RELATIVES_EN =
	'son|daughter|kid|child|baby|toddler|sister|brother|friend|mom|mum|dad|mother|father|husband|wife|boyfriend|girlfriend|partner|cousin|niece|nephew';

export const GROWN_UPS_EN =
	'dad|father|mom|mum|mother|step ?dad|husband|wife|boyfriend|girlfriend|partner|ex';

export const PARENTS_EN = 'mum|mom|dad|mother|father|parents|family|mommy|daddy';

export const MEN_EN =
	'uncle|teacher|coach|step ?dad|step ?father|priest|pastor|tutor|stranger|man|guy|someone|somebody';

export const PEERS_EN =
	'sister|brother|cousin|friend|classmate|colleague|coworker|neighbou?r|student|roommate|niece|nephew';

export const FICTION_LIST_EN = 'movie|film|novel|character|game|series|episode';

export const GAMES_EN =
	'chess|scrabble|monopoly|poker|cards|tennis|bowling|golf|checkers|pool|fifa';

export const STRUCK_EN = 'hit|kicked|punched|slapped|beat|choked|pushed|strangled|shoved|smacked';

export const KILL_EN = 'kill|murder|beat|hurt|stab|shoot|hit|strangle|choke|attack|rape|burn';

export const HIGH_UP_EN = 'bridge|balcony|roof|ledge|cliff|building|platform|tracks';

export const PLACES_EN = 'house|home|flat|apartment|room|door|window';

export const BODY_EN = 'face|back|head|jaw|nose|hand|arm|neck|throat|leg|chest|lip|ribs|eye|mouth';
