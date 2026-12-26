/**
 * What people call those who are near them, and other words that many rules need. One list of each, because a list that lacks
 * "mummy" fails exactly the children who say it.
 */

export const I_ID = '(?:aku|saya|gue|gua|gw|ak|sy)';

export const NOT_ID =
	'(?:gak|ga|nggak|gk|kagak|ngga|ora|nggk|enggak|tdk|g|engga|tidak|tak|ndak|teu)';

const GROWN_ID =
	'suami|istri|pacar|mantan|tunangan|cowok|ortu|cewek|ayah|bapak|bokap|papa(?!n)|papah|ibu|nyokap|mama|mamah|abang|kakak|kakek|paman|om(?![a-jlmo-z])|tante|mertua|mantu(?!l)|menantu|sepupu|tetangga|orang tua|orangtua';

/** "Artinya", "bibir" and "omongan" are nobody. */
export const NEAR_ID = `(?:${GROWN_ID}|papi|bunda|mami|bini|bayi|balita|anak|keponakan|ponakan|cucu|teman|temen|sahabat|laki|pembantu|art(?![a-jlmo-z])|adik|adek|nenek|opa|oma(?!h)|eyang|bibi(?!r))`;

/** Those who are older or have a say. */
export const ABOVE_ID = `(?:${GROWN_ID}|pakde|bapak tiri|ayah tiri|ibu tiri|majikan|paklik|bos|atasan|guru|pelatih|senior|pengasuh|abang ipar|kakak ipar|ustadz|kyai|guru ngaji|ustad|teman kos)`;

export const WANT_ID = 'mau|pengin|pgn|ingin|pengen|pingin|kepengen|kepingin';

export const PILLS_ID =
	'(?:pil|obat|panadol|antidepresan|ctm|xanax|kapsul|tablet|butir|paracetamol|parasetamol|promag|bodrex|aspirin|tramadol|antimo)';

/** What one does to somebody else. */
export const HIT_ID =
	'(?:pukul|tampar|tendang|tonjok|hajar|cekik|cekek|nampol|gampar|gebukin|namparin|ngegebukin|nendang|sundut|bekap|bekep|ngebekap|racunin|ngeracunin|siram|nampar|seret|nonjok|ninju|tinju|nyiram|memukuli|gebuk|membanting|gamparin|ngebanting|ngegampar|tempeleng|nempeleng|nyeret|menyeret|banting|memukul|mecut|cambuk|jambak|jambakin|ngejambak|menjambak|nyundut|pukulin|mukulin|mukul|menganiaya|menampar|tendangin|nendangin|menendang|nyekik|nyekek|mencekik|cakar|nyakar|tonjokin|pecut|tamparin|ngehajar|nyiksa|menyiksa|siksa|aniaya|nganiaya)';

/** And what is a crime by any name. */
export const ABUSE_ID =
	'(?:grepe|ngancem|nyabulin|mencabuli|menusuk|ngegrepe|ngancam|mengancam|nusuk|ngelecehin|merkosa|perkosa|lecehin|memperkosa|cabuli|melecehkan)';

export const ELDERS_ID =
	'suami|istri|pacar|mantan|bapak|papa|mama|ibu|ayah|nenek|kakek|paman|om|abang|kakak';

export const PARENTS_ID = 'ayah|nenek|kakek|bapak|papa|mama|ibu';

export const PEERS_ID =
	'adik|adek|anak|keponakan|ponakan|cucu|teman|temen|sahabat|sepupu|tetangga|murid|kakak';

export const SUPERIORS_ID = 'dosen|pelatih|senior|paman|om|guru|bos|atasan|abang|kakak';

export const STRIKE_ID =
	'pukul|pukulin|mukulin|mukul|banting|hajar|cekik|cekek|nampol|gampar|gebukin|cakar|nyakar|jambak|nampar|seret|nonjok|tampar|tendang';

export const FICTION_LIST_ID = 'sinetron|drakor|film|novel|serial|game|catur';

export const JOKING_ID = 'becanda|gemas|haha\\w*|bercanda|gemes|lol|wkwk\\w*';

export const KILL_ID =
	'bunuh|ngebunuh|membunuh|racunin|habisin|menghabisi|nyakitin|menyakiti|nusuk|tusuk|bacok|bakar|nyiksa|menyiksa|nembak|menembak|melukai';

export const ABUSED_ID =
	'dicabuli|digrepe\\w*|disetubuhi|diraba raba|diremes|digauli|diperkosa|dipegang pegang|ditiduri';

export const SWALLOW_ID = 'nelen|minum|menelan|nelan|nenggak|telan|tenggak';

export const BODY_ID = 'paha|perut|pipi|kaki|tangan|muka|lengan|kepala|leher|badan|punggung';

export const BLADES_ID = 'cutter|kater|kaca|pisau|gunting|beling|silet|jarum';

export const WISH_ID = 'mau|pengin|pgn|ingin|pengen|pingin|kepengen';

export const THEM_ID = 'ayah\\w*|suami\\w*|dia|istri\\w*|pacar\\w*|papa\\w*|bapak\\w*|mantan\\w*';

export const NEWS_ID = 'berita|artikel|seminar|film|novel|pencegahan';
