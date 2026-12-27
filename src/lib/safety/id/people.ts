/**
 * What people call those who are near them, and other words that many rules need. One list of each, because a list that lacks
 * "mummy" fails exactly the children who say it.
 */

export const I_ID = 'aku';

export const NOT_ID = 'gak';

const GROWN_ID =
	'suami|istri|pacar|mantan|tunangan|cowok|ortu|cewek|papa|papa(?!n)|mama|abang|kakak|kakek|paman|om(?![a-jlmo-z])|tante|mertua|mantu(?!l)|menantu|sepupu|tetangga|orang tua|orangtua';

/** "Artinya", "bibir" and "omongan" are nobody. */
export const NEAR_ID = `(?:${GROWN_ID}|papa|mama|nenek|adik|anak|keponakan|ponakan|cucu|teman|sahabat|laki|balita|art(?![a-jlmo-z])|bini|bayi|oma(?!h)|bunda|bibi(?!r)|eyang|pembantu|opa)`;

/** Those who are older or have a say. */
export const ABOVE_ID = `(?:${GROWN_ID}|papa tiri|mama tiri|majikan|pakde|paklik|bos|atasan|guru|pelatih|senior|pengasuh|abang ipar|kakak ipar|kyai|ustadz|guru ngaji|ustad|teman kos)`;

export const WANT_ID = 'mau|pengen';

export const PILLS_ID =
	'(?:pil|obat|kapsul|tablet|butir|paracetamol|parasetamol|promag|panadol|antidepresan|ctm|xanax|bodrex|aspirin|insulin|tramadol|antimo|alprazolam|diazepam|dumolid|riklona|ibuprofen|mixagrip|decolgen)';

/** What one does to somebody else. */
export const HIT_ID =
	'(?:pukul|tampar|tendang|tonjok|hajar|cekik|cekek|nampol|gampar|gebukin|pecut|tamparin|ngehajar|nyiksa|siksa|aniaya|nganiaya|namparin|ngegebukin|sundut|bekap|bekep|racunin|ngeracunin|membanting|siram|nampar|seret|nonjok|ninju|tinju|gebuk|ngebekap|gamparin|ngebanting|ngegampar|tempeleng|nempeleng|nyundut|tendangin|nendangin|nyeret|banting|pukulin|mukulin|mukul|cakar|nyakar|nyiram|mukuli|tonjokin|mecut|cambuk|jambak|jambakin|ngejambak|menjambak|nendang|nyekik|nyekek)';

/** And what is a crime by any name. */
export const ABUSE_ID =
	'(?:grepe|ngancem|nyabulin|melecehkan|cabuli|mencabuli|nusuk|ngegrepe|ngelecehin|merkosa|perkosa|lecehin)';

export const ELDERS_ID = 'suami|istri|pacar|mantan|papa|mama|nenek|kakek|paman|om|abang|kakak';

export const PARENTS_ID = 'papa|mama|nenek|kakek';

export const PEERS_ID =
	'murid|adik|anak|keponakan|ponakan|cucu|teman|sahabat|sepupu|tetangga|kakak';

export const SUPERIORS_ID = 'dosen|bos|atasan|guru|pelatih|senior|paman|om|abang|kakak';

export const STRIKE_ID =
	'jambak|banting|pukul|nampar|seret|nonjok|tampar|tendang|hajar|cekik|cekek|nampol|gampar|gebukin|pukulin|mukulin|mukul|cakar|nyakar';

export const FICTION_LIST_ID = 'sinetron|film|novel|game';

export const JOKING_ID = 'becanda|bercanda|wkwk\\w*|lol|gemas|gemes|haha\\w*';

export const KILL_ID =
	'nusuk|bunuh|racunin|menghabisi|nyakiti|nyakitin|tusuk|bacok|bakar|nyiksa|habisin|nembak|melukai';

export const ABUSED_ID =
	'dicabuli|digrepe\\w*|digauli|diperkosa|dipegang pegang|disetubuhi|diraba raba|diremes|ditiduri';

export const SWALLOW_ID = 'nenggak|tenggak|telan|nelan|nelen|minum';

export const BODY_ID = 'pipi|muka|perut|lengan|kepala|kaki|tangan|leher|badan|paha|punggung';

export const BLADES_ID = 'pisau|cutter|kater|kaca|beling|gunting|silet|jarum';

export const WISH_ID = 'mau|pengen';

export const THEM_ID = 'papa\\w*|dia|istri\\w*|pacar\\w*|suami\\w*|mantan\\w*';

export const NEWS_ID = 'film|novel|pencegahan';

export const NO_DANGER_ID = '~(cerpen|perutku|janin|tugas|ujian|pr|spam|ig|phk)~';

export const WHOSE = `( kecil(ku)?| tiri(ku)?|nya| aku|ku)?`;

export const PUKUL = `(${HIT_ID}|${ABUSE_ID}|bacok|nyabet|mengguncang|ngebacok|nyubit|ngguncang|ngeguncang)`;

/** To push somebody is also to encourage them. */
export const DORONG = '(dorong|ngedorong|mendorong)';

export const MENYEMANGATI =
	'(?! ((?!(sampai|jatuh|ke)~)_ ){0,2}((buat|agar|supaya|untuk|biar) (?!(sakit|diem|diam|jatuh|kena|pergi|nurut|kapok|takut|keluar|minggir)~)|(kuliah|ambil|belajar|sekolah|kerja|ngejar|lanjut)|naik (ayunan|sepeda|jabatan)|daftar|pakai kursi|maju|di ayunan|ikut|ke (dokter|psikolog|psikiater|gym|rumah sakit|rs|terapis))~)';

export const BUKAN_KEKERASAN =
	'~(game|film|novel|pelan|bantal|untuk (ikut)|nganter@|kereta|bercanda|wkwk@|haha@|gemes@|ayunan|catur)~';

export const AKU = '(_ku~|~(aku|papa|mama)/ku_)';

export const WANT_TO = `(${WANT_ID})`;

export const ME_ID = 'aku';

export const FICTION_ID = `(${FICTION_LIST_ID}|buku|berita|artikel|lagu|cerita)(nya)?|seminar|pencegahan|penyuluhan`;

export const LAUGH_ID = 'game|film|novel|wkwk@|haha@|mimpi|tahun lalu';

export const KU = `(nya| aku|ku)?`;

export const DIA_DEKAT = `(mereka|dia|doi|${NEAR_ID}${KU})`;

export const BUKAN = '~(game|film|novel|pelan|bantal|mobil(nya)?|catur)~';
