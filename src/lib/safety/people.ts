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

export const I_ID = '(?:aku|saya|gue|gua|gw|ak|sy)';
export const NOT_ID =
	'(?:gak|ga|gk|g|nggak|ngga|nggk|enggak|engga|tidak|tdk|tak|ndak|kagak|ora|teu)';

const GROWN_ID =
	'suami|istri|pacar|mantan|tunangan|cowok|cewek|ayah|bapak|bokap|papa|papah|ibu|nyokap|mama|mamah|abang|kakak|kakek|paman|om|tante|sepupu|mertua|menantu|mantu|tetangga|ortu|orang tua|orangtua';
export const NEAR_ID = `(?:${GROWN_ID}|papi|bunda|mami|bini|anak|bayi|balita|adik|adek|nenek|opa|oma|eyang|bibi|keponakan|ponakan|cucu|teman|temen|sahabat|laki|pembantu|art)`;
/** Those who are older or have a say. */
export const ABOVE_ID = `(?:${GROWN_ID}|pakde|paklik|bapak tiri|ayah tiri|ibu tiri|majikan|bos|atasan|guru|guru ngaji|pelatih|ustad|ustadz|kyai|teman kos|senior|pengasuh|abang ipar|kakak ipar)`;
export const WANT_ID = 'mau|pengen|pengin|pingin|ingin|kepengen|kepingin|pgn';

export const WEEKDAYS = 'monday|tuesday|wednesday|thursday|friday|saturday|sunday';
export const MONTHS =
	'january|february|march|april|may|june|july|august|september|october|november|december';

/** And how it is typed in a hurry. */
export const MYSELF_EN = '(?:my ?self|mysef|meself|myslef|myslf|msyelf|mysefl|myelf)';
export const PILLS_EN =
	'(?:pills?|tablets?|capsules?|meds|medication|medicine|painkillers?|antidepressants?|paracetamols?|acetaminophen|tylenols?|panadols?|ibuprofens?|advils?|aspirins?|sleeping pills?|sedatives?|xanax|benzos)';
export const PILLS_ID =
	'(?:pil|obat|tablet|butir|kapsul|paracetamol|parasetamol|panadol|bodrex|aspirin|antidepresan|ctm|xanax|antimo|promag)';
/** What one does to somebody else. */
export const HIT_ID =
	'(?:mukulin|mukul|pukul|pukulin|memukul|memukuli|gebuk|gebukin|ngegebukin|nampar|tampar|tamparin|namparin|menampar|nampol|gampar|gamparin|ngegampar|tempeleng|nempeleng|tonjok|tonjokin|nonjok|ninju|tinju|nendang|tendang|tendangin|nendangin|menendang|nyekik|nyekek|cekik|cekek|mencekik|cakar|nyakar|hajar|ngehajar|nyiksa|menyiksa|siksa|nganiaya|aniaya|menganiaya|pecut|mecut|cambuk|jambak|jambakin|ngejambak|menjambak|nyundut|sundut|bekap|bekep|ngebekap|racunin|ngeracunin|siram|nyiram|seret|nyeret|menyeret|banting|ngebanting|membanting)';
/** And what is a crime by any name. */
export const ABUSE_ID =
	'(?:merkosa|memperkosa|perkosa|melecehkan|ngelecehin|lecehin|cabuli|nyabulin|mencabuli|grepe|ngegrepe|ngancem|ngancam|mengancam|nusuk|menusuk)';
