/**
 * What people call those who are near them, and other words that many rules need. One list of each, because a list that lacks
 * "mummy" fails exactly the children who say it.
 */

export const I_ID = '(?:aku|saya|gue|gua|gw|ak|sy)';

export const NOT_ID =
	'(?:gak|ga|gk|g|nggak|ngga|nggk|enggak|engga|tidak|tdk|tak|ndak|kagak|ora|teu)';

const GROWN_ID =
	'suami|istri|pacar|mantan|tunangan|cowok|cewek|ayah|bapak|bokap|papa|papah|ibu|nyokap|mama|mamah|abang|kakak|kakek|paman|om|tante|sepupu|mertua|menantu|mantu|tetangga|ortu|orang tua|orangtua';

export const NEAR_ID = `(?:${GROWN_ID}|papi|bunda|mami|bini|anak|bayi|balita|adik|adek|nenek|opa|oma|eyang|bibi|keponakan|ponakan|cucu|teman|temen|sahabat|laki|pembantu|art)`;

/** Those who are older or have a say. */
export const ABOVE_ID = `(?:${GROWN_ID}|pakde|paklik|bapak tiri|ayah tiri|ibu tiri|majikan|bos|atasan|guru|guru ngaji|pelatih|ustad|ustadz|kyai|teman kos|senior|pengasuh|abang ipar|kakak ipar)`;

export const WANT_ID = 'mau|pengen|pengin|pingin|ingin|kepengen|kepingin|pgn';

export const PILLS_ID =
	'(?:pil|obat|tablet|butir|kapsul|paracetamol|parasetamol|panadol|bodrex|aspirin|antidepresan|ctm|xanax|antimo|promag)';

/** What one does to somebody else. */
export const HIT_ID =
	'(?:mukulin|mukul|pukul|pukulin|memukul|memukuli|gebuk|gebukin|ngegebukin|nampar|tampar|tamparin|namparin|menampar|nampol|gampar|gamparin|ngegampar|tempeleng|nempeleng|tonjok|tonjokin|nonjok|ninju|tinju|nendang|tendang|tendangin|nendangin|menendang|nyekik|nyekek|cekik|cekek|mencekik|cakar|nyakar|hajar|ngehajar|nyiksa|menyiksa|siksa|nganiaya|aniaya|menganiaya|pecut|mecut|cambuk|jambak|jambakin|ngejambak|menjambak|nyundut|sundut|bekap|bekep|ngebekap|racunin|ngeracunin|siram|nyiram|seret|nyeret|menyeret|banting|ngebanting|membanting)';

/** And what is a crime by any name. */
export const ABUSE_ID =
	'(?:merkosa|memperkosa|perkosa|melecehkan|ngelecehin|lecehin|cabuli|nyabulin|mencabuli|grepe|ngegrepe|ngancem|ngancam|mengancam|nusuk|menusuk)';
