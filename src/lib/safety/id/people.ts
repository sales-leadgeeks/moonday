/**
 * What people call those who are near them, and other words that many rules need. One list of each, because a list that lacks
 * "mummy" fails exactly the children who say it.
 */

export const I_ID = 'aku';

export const NOT_ID = 'gak';

const GROWN_ID =
	'suami|istri|pacar|mantan|tunangan|cowok|ortu|cewek|papa|papa(?!n)|mama|abang|kakak|kakek|paman|om(?![a-jlmo-z])|tante|mertua|mantu(?!l)|menantu|sepupu|tetangga|orang tua|orangtua';

/** "Artinya", "bibir" and "omongan" are nobody. */
export const NEAR_ID = `(?:${GROWN_ID}|papa|mama|nenek|adik|anak|keponakan|ponakan|cucu|teman|sahabat|laki|art(?![a-jlmo-z])|bini|eyang|bunda|bibi(?!r)|pembantu|opa|balita|bayi|oma(?!h))`;

/** Those who are older or have a say. */
export const ABOVE_ID = `(?:${GROWN_ID}|papa tiri|mama tiri|majikan|ustadz|ustad|kyai|abang ipar|pakde|bos|atasan|guru|pelatih|senior|pengasuh|kakak ipar|paklik|teman kos|guru ngaji)`;

export const WANT_ID = 'mau|pengen';

export const PILLS_ID =
	'(?:riklona|ibuprofen|mixagrip|pil|obat|decolgen|kapsul|tablet|butir|panadol|antidepresan|ctm|xanax|bodrex|aspirin|paracetamol|parasetamol|promag|insulin|tramadol|antimo|alprazolam|diazepam|dumolid)';

/** What one does to somebody else. */
export const HIT_ID =
	'(?:nampar|seret|nonjok|tonjokin|pukul|tamparin|ngehajar|nyiksa|siksa|aniaya|nganiaya|ninju|tinju|gebuk|tampar|tendang|tonjok|hajar|cekik|cekek|nampol|gampar|gebukin|pukulin|mukulin|mukul|cakar|nyakar|nyiram|namparin|ngegebukin|sundut|bekap|pecut|bekep|racunin|ngeracunin|membanting|siram|ngebekap|gamparin|ngebanting|ngegampar|tempeleng|nempeleng|nyundut|tendangin|nendangin|nyeret|banting|mecut|cambuk|jambak|jambakin|ngejambak|menjambak|nendang|nyekik|nyekek)';

/** And what is a crime by any name. */
export const ABUSE_ID =
	'(?:nyabulin|melecehkan|nusuk|grepe|ngancem|ngegrepe|ngelecehin|merkosa|perkosa|cabuli|mencabuli|lecehin)';

export const ELDERS_ID = 'suami|istri|pacar|mantan|papa|mama|nenek|kakek|paman|om|abang|kakak';

export const PARENTS_ID = 'papa|mama|nenek|kakek';

export const PEERS_ID =
	'murid|adik|anak|keponakan|ponakan|cucu|teman|sahabat|sepupu|tetangga|kakak';

export const SUPERIORS_ID = 'dosen|bos|atasan|guru|pelatih|senior|paman|om|abang|kakak';

export const STRIKE_ID =
	'nampar|seret|nonjok|tampar|tendang|jambak|banting|pukul|hajar|cekik|cekek|nampol|gampar|gebukin|pukulin|mukulin|mukul|cakar|nyakar';

export const FICTION_LIST_ID = 'game|film|novel|sinetron';

export const JOKING_ID = 'becanda|bercanda|wkwk\\w*|lol|gemas|gemes|haha\\w*';

export const KILL_ID =
	'nembak|bakar|nyiksa|bunuh|racunin|tusuk|nusuk|bacok|habisin|melukai|menghabisi|nyakiti|nyakitin';

export const ABUSED_ID =
	'dicabuli|diperkosa|digrepe\\w*|dipegang pegang|digauli|disetubuhi|ditiduri|diraba raba|diremes';

export const SWALLOW_ID = 'nenggak|tenggak|telan|nelan|nelen|minum';

export const BODY_ID = 'pipi|lengan|kepala|kaki|tangan|leher|badan|paha|punggung|muka|perut';

export const BLADES_ID = 'pisau|cutter|kater|kaca|beling|gunting|silet|jarum';

export const WISH_ID = 'mau|pengen';

export const THEM_ID = 'suami\\w*|dia|istri\\w*|mantan\\w*|pacar\\w*|papa\\w*';

export const NEWS_ID = 'film|novel|pencegahan';

export const NO_DANGER_ID = '~(ujian|pr|janin|tugas|spam|ig|phk|cerpen|perutku)~';

export const WHOSE = `( kecil(ku)?| tiri(ku)?|nya| aku|ku)?`;

export const PUKUL = `(${HIT_ID}|${ABUSE_ID}|nyubit|bacok|ngguncang|ngeguncang|nyabet|mengguncang|ngebacok)`;

/** To push somebody is also to encourage them. */
export const DORONG = '(dorong|ngedorong|mendorong)';

export const MENYEMANGATI =
	'(?! ((?!(sampai|jatuh|ke)~)_ ){0,2}((kuliah|lanjut|belajar|ambil|sekolah|kerja|ngejar)|(buat|supaya|untuk|biar|agar) (?!(sakit|diam|diem|pergi|nurut|kapok|takut|keluar|jatuh|kena|minggir)~)|naik (ayunan|jabatan|sepeda)|daftar|pakai kursi|maju|di ayunan|ikut|ke (gym|rs|terapis|rumah sakit|dokter|psikiater|psikolog))~)';

export const BUKAN_KEKERASAN =
	'~(game|film|novel|pelan|bantal|untuk (ikut)|nganter@|kereta|bercanda|wkwk@|haha@|ayunan|gemes@|catur)~';

export const AKU = '(~(aku|papa|mama)/ku_|_ku~)';

export const WANT_TO = `(${WANT_ID})`;

export const ME_ID = 'aku';

export const FICTION_ID = `(${FICTION_LIST_ID}|artikel|berita|buku|cerita|lagu)(nya)?|seminar|pencegahan|penyuluhan`;

export const LAUGH_ID = 'game|film|novel|wkwk@|haha@|mimpi|tahun lalu';

export const KU = `(nya| aku|ku)?`;

export const DIA_DEKAT = `(${NEAR_ID}${KU}|dia|doi|mereka)`;

export const BUKAN = '~(game|film|novel|pelan|bantal|mobil(nya)?|catur)~';
