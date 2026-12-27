/**
 * What people call those who are near them, and other words that many rules need. One list of each, because a list that lacks
 * "mummy" fails exactly the children who say it.
 */

export const I_ID = 'aku';

export const NOT_ID = 'gak';

const GROWN_ID =
	'suami|istri|pacar|mantan|tunangan|cowok|ortu|cewek|papa|papa(?!n)|mama|abang|kakak|kakek|paman|om(?![a-jlmo-z])|tante|mertua|mantu(?!l)|menantu|sepupu|tetangga|orang tua|orangtua';

/** "Artinya", "bibir" and "omongan" are nobody. */
export const NEAR_ID = `(?:${GROWN_ID}|papa|mama|nenek|adik|anak|keponakan|ponakan|cucu|teman|sahabat|laki|art(?![a-jlmo-z])|bini|bayi|balita|oma(?!h)|bunda|bibi(?!r)|eyang|pembantu|opa)`;

/** Those who are older or have a say. */
export const ABOVE_ID = `(?:${GROWN_ID}|papa tiri|mama tiri|majikan|pakde|paklik|bos|atasan|guru|pelatih|senior|pengasuh|abang ipar|kakak ipar|kyai|ustadz|guru ngaji|ustad|teman kos)`;

export const WANT_ID = 'mau|pengen';

export const PILLS_ID =
	'(?:pil|obat|kapsul|tablet|butir|paracetamol|parasetamol|promag|panadol|antidepresan|ctm|xanax|bodrex|aspirin|insulin|tramadol|antimo|alprazolam|diazepam|dumolid|riklona|ibuprofen|mixagrip|decolgen)';

/** What one does to somebody else. */
export const HIT_ID =
	'(?:pukul|tampar|tendang|tonjok|hajar|cekik|cekek|nampol|gampar|gebukin|pecut|tamparin|ngehajar|nyiksa|siksa|aniaya|nganiaya|namparin|ngegebukin|sundut|bekap|bekep|racunin|ngeracunin|membanting|siram|nampar|seret|nonjok|ninju|tinju|gebuk|ngebekap|gamparin|ngebanting|ngegampar|tempeleng|nempeleng|nyundut|menganiaya|tendangin|nendangin|nyeret|menyeret|banting|pukulin|mukulin|mukul|cakar|nyakar|nyiram|mukuli|tonjokin|mecut|cambuk|jambak|jambakin|ngejambak|menjambak|nendang|nyekik|nyekek)';

/** And what is a crime by any name. */
export const ABUSE_ID =
	'(?:grepe|ngancem|nyabulin|melecehkan|mencabuli|cabuli|nusuk|ngegrepe|ngelecehin|merkosa|perkosa|lecehin)';

export const ELDERS_ID = 'suami|istri|pacar|mantan|papa|mama|nenek|kakek|paman|om|abang|kakak';

export const PARENTS_ID = 'papa|mama|nenek|kakek';

export const PEERS_ID =
	'murid|adik|anak|keponakan|ponakan|cucu|teman|sahabat|sepupu|tetangga|kakak';

export const SUPERIORS_ID = 'dosen|bos|atasan|guru|pelatih|senior|paman|om|abang|kakak';

export const STRIKE_ID =
	'jambak|banting|pukul|hajar|cekik|cekek|nampol|gampar|gebukin|pukulin|mukulin|mukul|cakar|nyakar|nampar|seret|nonjok|tampar|tendang';

export const FICTION_LIST_ID = 'sinetron|drakor|serial|catur|film|novel|game';

export const JOKING_ID = 'becanda|bercanda|lol|gemas|gemes|haha\\w*|wkwk\\w*';

export const KILL_ID =
	'bunuh|racunin|menghabisi|nyakitin|menyakiti|nusuk|tusuk|bacok|bakar|nyiksa|habisin|nembak|menembak|melukai';

export const ABUSED_ID =
	'dicabuli|digrepe\\w*|disetubuhi|diraba raba|diremes|digauli|diperkosa|dipegang pegang|ditiduri';

export const SWALLOW_ID = 'nelen|minum|nenggak|tenggak|telan|menelan|nelan';

export const BODY_ID = 'pipi|muka|perut|lengan|kepala|kaki|tangan|leher|badan|paha|punggung';

export const BLADES_ID = 'pisau|cutter|kater|kaca|gunting|beling|silet|jarum';

export const WISH_ID = 'mau|pengen';

export const THEM_ID = 'papa\\w*|suami\\w*|dia|istri\\w*|pacar\\w*|mantan\\w*';

export const NEWS_ID = 'artikel|seminar|film|novel|berita|pencegahan';
