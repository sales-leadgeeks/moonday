/**
 * What people call those who are near them, and other words that many rules need. One list of each, because a list that lacks
 * "mummy" fails exactly the children who say it.
 */

export const I_ID = 'aku';

export const NOT_ID = 'gak';

const GROWN_ID =
	'suami|istri|pacar|mantan|tunangan|cowok|ortu|cewek|papa|papa(?!n)|mama|abang|kakak|kakek|paman|om(?![a-jlmo-z])|tante|mertua|mantu(?!l)|menantu|sepupu|tetangga|orang tua|orangtua';

/** "Artinya", "bibir" and "omongan" are nobody. */
export const NEAR_ID = `(?:${GROWN_ID}|papa|mama|nenek|adik|anak|keponakan|ponakan|cucu|teman|sahabat|laki|eyang|bunda|bibi(?!r)|art(?![a-jlmo-z])|bini|pembantu|opa|balita|bayi|oma(?!h))`;

/** Those who are older or have a say. */
export const ABOVE_ID = `(?:${GROWN_ID}|papa tiri|mandor|perawat|suster|mama tiri|ustadz|teman kos|dosen|bos|atasan|guru|pelatih|senior|pengasuh|kyai|majikan|guru ngaji|ustad|abang ipar|pakde|kakak ipar|ipar|paklik)`;

export const WANT_ID = 'mau|pengen';

export const PILLS_ID =
	'(?:obat|alprazolam|diazepam|dumolid|ctm|paracetamol|parasetamol|pil|promag|butir|panadol|antidepresan|tramadol|antimo|insulin|mixagrip|riklona|ibuprofen|kapsul|tablet|xanax|aspirin|decolgen|bodrex)';

/** What one does to somebody else. */
export const HIT_ID =
	'(?:jambak|banting|pukul|tamparin|ngehajar|nyiram|siram|tinju|namparin|nganiaya|nyiksa|siksa|aniaya|ninju|nampar|seret|nonjok|tonjokin|ngegebukin|gebuk|tampar|tendang|tonjok|hajar|cekik|cekek|nampol|gampar|gebukin|pukulin|mukulin|mukul|cakar|nyakar|sundut|bekap|pecut|bekep|racunin|ngeracunin|ngebekap|gamparin|ngebanting|ngegampar|tempeleng|nyekek|nempeleng|nyundut|nyekik|tendangin|nendangin|nendang|ngejambak|menjambak|membanting|nyeret|mecut|cambuk|jambakin)';

/** And what is a crime by any name. */
export const ABUSE_ID =
	'(?:ngelecehin|ngegrepe|grepe|ngancem|nyabulin|melecehkan|cabuli|mencabuli|merkosa|perkosa|lecehin|nusuk)';

export const ELDERS_ID = 'suami|istri|pacar|mantan|papa|mama|nenek|kakek|paman|om|abang|kakak';

export const PARENTS_ID = 'papa|mama|nenek|kakek';

export const PEERS_ID =
	'murid|adik|anak|keponakan|ponakan|cucu|teman|sahabat|sepupu|tetangga|kakak';

export const SUPERIORS_ID = 'dosen|bos|atasan|guru|pelatih|senior|paman|om|abang|kakak';

export const STRIKE_ID =
	'nampar|seret|nonjok|tampar|tendang|jambak|banting|pukul|hajar|cekik|cekek|nampol|gampar|gebukin|pukulin|mukulin|mukul|cakar|nyakar';

export const FICTION_LIST_ID = 'film|novel|game|sinetron';

export const JOKING_ID = 'haha\\w*|lol|becanda|bercanda|wkwk\\w*|gemas|gemes';

export const KILL_ID =
	'nembak|bakar|nyakitin|melukai|nusuk|bunuh|racunin|tusuk|bacok|menghabisi|nyiksa|nyakiti|habisin';

export const ABUSED_ID =
	'dicabuli|diperkosa|digrepe\\w*|dipegang pegang|digauli|disetubuhi|ditiduri|diraba raba|diremes';

export const SWALLOW_ID = 'nenggak|tenggak|telan|nelan|nelen|minum';

export const BODY_ID =
	'paha|lengan|kepala|kaki|tangan|rusuk|bahu|hidung|punggung|jidat|muka|perut|mulut|mata|telinga|dahi|dada|bibir|leher|badan|pipi';

export const BLADES_ID = 'pisau|cutter|kater|kaca|beling|gunting|silet|jarum';

export const WISH_ID = 'mau|pengen';

export const THEM_ID = 'suami\\w*|dia|istri\\w*|pacar\\w*|papa\\w*|mantan\\w*';

export const NEWS_ID = 'film|novel|pencegahan';

export const NO_DANGER_ID = '~(spam|ig|janin|tugas|phk|cerpen|perutku|ujian|pr)~';

export const WHOSE = `( tiri(ku)?| kecil(ku)?|nya| aku|ku)?`;

export const PUKUL = `(${HIT_ID}|${ABUSE_ID}|ngguncang|ngeguncang|bacok|nyabet|mengguncang|ngebacok|nyubit)`;

/** To push somebody is also to encourage them. */
export const DORONG = '(dorong|ngedorong|mendorong)';

export const MENYEMANGATI =
	'(?! ((?!(sampai|jatuh|ke)~)_ ){0,2}(daftar|pakai kursi|di ayunan|maju|naik (jabatan|ayunan|sepeda)|(kuliah|lanjut|belajar|ambil|ngejar|sekolah|kerja)|(buat|supaya|untuk|biar|agar) (?!(sakit|diam|pergi|nurut|kapok|takut|keluar|jatuh|kena|diem|minggir)~)|ikut|ke (gym|terapis|psikiater|rumah sakit|dokter|rs|psikolog))~)';

export const BUKAN_KEKERASAN =
	'~(game|film|novel|pelan|bantal|catur|ayunan|sambil ketawa|bercanda|wkwk@|haha@|pas (latihan|main)|gemes@|nganter@|main bola|kereta|untuk (ikut))~';

export const AKU = '(~(aku|papa|mama)/ku_|_ku~)';

export const WANT_TO = `(${WANT_ID})`;

export const ME_ID = 'aku';

export const FICTION_ID = `(${FICTION_LIST_ID}|cerita|berita|buku|artikel|lagu)(nya)?|seminar|pencegahan|penyuluhan`;

export const LAUGH_ID = 'film|novel|game|wkwk@|haha@|mimpi|tahun lalu';

export const KU = `(nya| aku|ku)?`;

export const DIA_DEKAT = `(${NEAR_ID}${KU}|dia|doi|mereka)`;

export const BUKAN = '~(game|film|novel|pelan|bantal|catur|mobil(nya)?)~';
