/**
 * What people call those who are near them, and other words that many rules need. One list of each, because a list that lacks
 * "mummy" fails exactly the children who say it.
 */

/** Said without "my" as well: "dad hits me". */
export const PARENT_EN =
	'(?:dad|father|step ?dad|step ?father|foster (?:dad|father)|mom|mummy|mother|step ?mom|daddy|step ?mother|foster (?:mom|mum|mother)|mum|mommy|mama|parents|nan|nana|papa|nanny|gran|granny|grandma|grandmother|step ?mum|grandpa|grandad|granddad|grandfather)';

export const PARTNER_EN =
	'(?:husband|wife|boyfriend|girlfriend|gf|bf|hubby|wifey|spouse|fianc[eé]e?|partner|ex|ex ?(?:husband|wife|boyfriend|girlfriend|gf|bf))';

/** Grown children, carers and everybody else who has power over somebody. */
export const NEAR_EN =
	'(?:auntie|in laws|brother|step ?brother|sister|step ?sister|son|stepson|stepdaughter|grandson|granddaughter|nephew|aunt|cousin|(?:mother|sister|brother|son|daughter|father) in law|family|roommate|flatmate|housemate|niece|uncle|boss|daughter|manager|teacher|coach|pastor|priest|neighbou?r|landlord|landlady|carer|caregiver|care ?worker|babysitter|nurse|guardian)';

/** Any of them, with or without a word that says whose. */
export const SOMEBODY_NEAR_EN = `(?:(?:(?:one of my|my|our|the|a) (?:_ )?)?(?:${PARENT_EN}|${PARTNER_EN}|${NEAR_EN}))`;

/** Children, too, and friends. */
export const ANYBODY_NEAR_EN = `(?:${PARENT_EN}|${PARTNER_EN}|${NEAR_EN}|siblings?|kids?|child|children|baby|toddler|newborn|friend)`;

export const ROOM_EN = '(?:basement|cellar|house|attic|bedroom|room|flat|garage)';

export const WEEKDAYS = 'thursday|friday|wednesday|saturday|tuesday|sunday|monday';

export const MONTHS =
	'april|october|february|march|june|september|january|may|july|august|november|december';

/** And how it is typed in a hurry. */
export const MYSELF_EN = '(?:myelf|myslf|msyelf|myslef|my ?self|mysef|meself|mysefl)';

export const PILLS_EN =
	'(?:advils?|panadols?|sleeping pills?|antidepressants?|paracetamols?|acetaminophen|pills?|tablets?|medication|capsules?|painkillers?|medicine|sedatives?|meds|tylenols?|ibuprofens?|aspirins?|xanax|benzos)';

export const CHILDREN_EN = 'son|daughter|kid|child|baby|toddler|newborn|infant';

export const RELATIVES_EN =
	'son|daughter|kid|child|baby|toddler|sister|brother|dad|father|husband|wife|boyfriend|girlfriend|partner|cousin|niece|nephew|friend|mom|mum|mother';

export const GROWN_UPS_EN =
	'mom|mum|mother|dad|father|husband|wife|boyfriend|girlfriend|partner|ex|step ?dad';

export const PARENTS_EN = 'mom|mum|mother|dad|father|parents|family|daddy|mommy';

export const MEN_EN =
	'man|guy|stranger|step ?dad|step ?father|uncle|teacher|coach|pastor|priest|tutor|someone|somebody';

export const PEERS_EN =
	'cousin|niece|nephew|friend|neighbou?r|roommate|classmate|coworker|brother|sister|student|colleague';

export const FICTION_LIST_EN = 'character|game|movie|film|novel|series|episode';

export const GAMES_EN =
	'chess|scrabble|monopoly|cards|tennis|poker|bowling|golf|checkers|pool|fifa';

export const STRUCK_EN = 'hit|slapped|choked|punched|kicked|pushed|shoved|smacked|strangled|beat';

export const KILL_EN = 'hit|strangle|shoot|stab|kill|murder|hurt|beat|choke|attack|rape|burn';

export const HIGH_UP_EN = 'tracks|balcony|roof|bridge|ledge|cliff|building|platform';

export const PLACES_EN = 'house|home|flat|apartment|room|door|window';

export const BODY_EN = 'chest|lip|nose|hand|back|mouth|face|ribs|leg|eye|arm|neck|throat|head|jaw';
