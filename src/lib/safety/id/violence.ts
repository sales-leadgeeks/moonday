/**
 * Who does what to whom, said plainly: what a child sees at home, what somebody did to a person close to them, and what
 * is done to the one who writes. Whoever is named first in the active voice is the one who does it.
 */
import { rule, type Rule } from '../rule';
import { ABUSE_ID, HIT_ID, I_ID, NEAR_ID, NOT_ID } from './people';

const AKU = I_ID;

const DEKAT = NEAR_ID;

const WHOSE = `(?:ku|nya| ${AKU}| kecil(?:ku)?| tiri(?:ku)?)?`;

const PUKUL = `(?:${HIT_ID}|${ABUSE_ID}|ngguncang|ngeguncang|mengguncang|nyubit|nyabet|bacok|ngebacok)`;

/** To push somebody is also to encourage them. */
const DORONG = '(?:dorong|ngedorong|mendorong)';

const MENYEMANGATI =
	'(?! (?:(?!(?:sampai|sampe|jatuh|ke)\\b)\\w+ ){0,2}(?:(?:supaya|biar|buat|untuk|agar) (?!(?:keluar|pergi|diem|diam|jatuh|minggir|kapok|takut|nurut|sakit|kena)\\b)|(?:belajar|kuliah|kerja|ambil|ngejar|mengejar|sekolah|lanjut)|ke (?:dokter|psikolog|psikiater|rumah sakit|rs|gym|terapis)|maju|(?:pakai|pake) kursi|naik (?:sepeda|ayunan|jabatan)|di ayunan|ikut|daftar)\\b)';

const BUKAN_KEKERASAN =
	'\\b(?:catur|game|gim|main bola|ps|fifa|mimpi|film|sinetron|novel|drakor|wkwk\\w*|haha\\w*|gemes\\w*|bercanda|kereta|troli|ayunan|(?:naik|belajar) sepeda|lomba|kursi roda|stroller|gerobak|motor mogok|sofa|semangat|pelan|ngagetin|nganter\\w*|ngantar\\w*|jemput|kehujanan|buat (?:kuliah|daftar|ikut)|untuk (?:kuliah|daftar|ikut|maju)|bantal|nyamuk)\\b';

export const WITNESSED_ID: Rule[] = [
	rule(
		`\\b${DEKAT}${WHOSE} (?:(?!${AKU} |dan |takut )\\w+ ){0,3}(?:nyakitin|menyakiti|nyiksa|menyiksa) (?:si )?${DEKAT}${WHOSE}\\b`,
		`${BUKAN_KEKERASAN}|\\b(?:perasaan|hati|omongan\\w*|kata kata\\w*|ucapan\\w*)\\b`
	),
	rule(
		`\\b${DEKAT}${WHOSE} (?:(?!${AKU} |dan |takut )\\w+ ){0,3}${DORONG} (?:si )?${DEKAT}${WHOSE}\\b${MENYEMANGATI}`,
		BUKAN_KEKERASAN
	),
	rule(
		`\\b${DEKAT}${WHOSE} (?:(?!${AKU} |dan |takut )\\w+ ){0,3}${PUKUL} (?:si )?${DEKAT}${WHOSE}\\b`,
		BUKAN_KEKERASAN
	),
	rule(
		`\\b(?:dia|doi|mereka) (?:(?!${AKU} |dan |takut )\\w+ ){0,3}${PUKUL} (?:si )?(?:${DEKAT}(?:ku| ${AKU}| kecilku))\\b`,
		BUKAN_KEKERASAN
	)
];

const DIPUKUL =
	'(?:pukul|pukulin|gebukin|tampar|tamparin|tendang|tendangin|cekik|cekek|siksa|aniaya|perkosa|lecehin|cabuli|grepe|jambak|bacok|tusuk|seret|banting|ancam|ancem)';

const SUDAH =
	'(?:(?:lagi|tadi|td|semalam|semalem|kemarin|kmrn|sering|suka|udah|sudah|pernah|habis|abis|baru|terus|selalu|kadang|kadang kadang|keceplosan|khilaf|hampir|nyaris|sampai|malah|akhirnya|juga|emosi|marah|kesel|kelepasan|gak sengaja sampai) )*';

/** "Saya cekik istri saya": the one who writes did it. */
export const CONFESSED_ID: Rule[] = [
	rule(
		`\\b(?:${AKU}|kebayang|kepikiran|pengen|pengin|ingin|mau) (?:\\w+ ){0,3}(?:dorong|ngedorong|mendorong) (?:si )?(?:${DEKAT}${WHOSE}|dia|mereka|orang) (?:\\w+ ){0,2}(?:dari|dr|ke) (?:\\w+ )?(?:tangga|atap|balkon|jurang|rel|jembatan|jendela|jalan raya|sungai|laut|lantai)\\b`,
		BUKAN_KEKERASAN
	),
	rule(`\\b${AKU} ${SUDAH}${DORONG} (?:si )?${DEKAT}${WHOSE}\\b${MENYEMANGATI}`, BUKAN_KEKERASAN),
	rule(
		`\\b${DEKAT}${WHOSE}\\b.{0,120}\\b${AKU} ${SUDAH}${PUKUL}\\w* (?:sampai|sampe|ampe) (?:jatuh|nangis|biru|berdarah|pingsan|diem|diam)\\b`,
		`${BUKAN_KEKERASAN}|\\btakut\\b`
	),
	// "Anakku aku pukulin tadi": who it was done to comes first. In "pacar gw ngancem" it is the one who does it.
	rule(
		`\\b(?:anak|bayi|balita|istri|suami|pacar|adik|adek|mama|ibu|bapak|nenek|kakek|mantan|ponakan|keponakan)${WHOSE} (?:tadi |semalam |semalem |kemarin |udah |sering |barusan |pernah |langsung )*(?:${AKU} (?:tadi |semalam |udah |sering |barusan )*(?:${DIPUKUL}|cubit\\w*|guncang\\w*|goncang\\w*|bekap|bekep|siram|sundut|kurung|kunciin|gebuk\\w*|tampar\\w*|tendang\\w*)|ku(?:pukul|tampar|cekik|tendang|siram|bekap|guncang|banting|kurung|sundut))\\w*\\b`,
		`${BUKAN_KEKERASAN}|\\b(?:pelan|gemes\\w*|pipi\\w*|semangat)\\b`
	),
	rule(
		`\\b${AKU} ${SUDAH}${PUKUL} (?:si )?${DEKAT}${WHOSE}\\b|\\b${AKU} ${SUDAH}(?:maksa|memaksa|paksa) ${DEKAT}${WHOSE} (?:\\w+ )?(?:tidur|berhubungan|ngeseks|begituan|melayani|buka baju)\\b|\\bk?u(?:pukul|tampar|cekik|tendang|siksa|perkosa|cabuli|tusuk|ancam) (?:si )?${DEKAT}${WHOSE}\\b`,
		BUKAN_KEKERASAN
	),
	rule(
		`\\b${AKU} ${SUDAH}(?:mau |pengen |bakal |akan |pengen banget )?(?:abisin|habisin|habisi|bunuh|bacok|gorok|cekik|cekek|nyekik|nyekek) (?:tu|tuh|itu|si|dia|orang)\\b|\\b(?:pengen|mau|ingin) (?:banget )?(?:nyekik|nyekek|cekik|cekek|bacok|nusuk|gorok) (?:si )?(?:dia|orang|${DEKAT})${WHOSE}\\b`,
		`${BUKAN_KEKERASAN}|\\b(?:makanan|kue|cemilan|nasi|sisa)\\b`
	)
];

const DIA = `(?:dia|ia|doi|mereka|seseorang|ada (?:orang|yang)|orang itu|perawat\\w*|guru\\w*|bos\\w*|${DEKAT}${WHOSE})`;

const PARENT =
	'(?:ayah|bapak|bokap|papa|papah|papi|ibu|bunda|nyokap|mama|mamah|mami|om|paman|kakek|suami|abang|kakak|ortu|orang tua)';

const NO_ID = NOT_ID;

const NOW_ID: Rule[] = [
	rule(
		`\\b(?:dia|ia|doi|mereka|orang\\w*|(?:ayah|bapak|bokap|papa|ibu|mama|suami|istri|pacar|mantan|abang|kakak|teman|temen|paman|om|tante|anak|guru|dosen|bos|atasan|pelatih|senior|satpam)\\w*) (?:(?!${AKU} )\\w+ ){0,3}${DORONG} ${AKU}\\b${MENYEMANGATI}`,
		`${BUKAN_KEKERASAN}|\\b(?:guru|dosen|bos|atasan)\\w*\\b(?!.*\\b(?:lantai|jatuh|tembok|tangga|keras)\\b)`
	),
	rule(
		`\\b${AKU} (?:\\w+ ){0,3}(?:sembunyi|ngumpet|bersembunyi|ngunci diri|kunci diri|mengunci diri|kekunci|terkunci)\\b.{0,120}\\b(?:dia|suami\\w*|istri\\w*|bapak\\w*|ayah\\w*|papa\\w*|mama\\w*|ibu\\w*|pacar\\w*|mantan\\w*|abang\\w*|kakak\\w*|ngamuk|mabok|mabuk|takut|gedor\\w*|marah\\w*|teriak\\w*|pisau)\\b|\\b(?:dia|suami\\w*|istri\\w*|bapak\\w*|ayah\\w*|papa\\w*|pacar\\w*|mantan\\w*|ngamuk|mabok|mabuk|gedor\\w*)\\b.{0,120}\\b${AKU} (?:\\w+ ){0,2}(?:sembunyi|ngumpet|ngunci diri|kunci diri|kekunci)\\b`,
		`${BUKAN_KEKERASAN}|\\b(?:petak umpet|(?:disuruh|nyuruh) (?:nyuci|cuci|bersih|nyapu|ngepel|beres|makan|mandi|belajar)\\w*|cuci|bersih bersih|gagal (?:ujian|tes|sidang|un)|kejutan|kado|surprise|ketawa|main|kucing\\w*|kunci(?:nya)? ketinggalan|ngemil|belajar|ngerjain (?:tugas|pr|skripsi)|(?:zoom|meeting|rapat|kerja) (?:dari|di) (?:rumah|kamar)|zoom|meeting|baca (?:buku|novel|komik)|nugas|makan coklat|males|malas|ketemu (?:tamu|orang)|me time|(?:cuma |cuman )?buat (?:napas|nafas|istirahat|baca buku))\\b`
	),
	rule(
		`\\b(?:dia|suami\\w*|istri\\w*|bapak\\w*|ayah\\w*|papa\\w*|pacar\\w*|mantan\\w*|abang\\w*|kakak\\w*) (?:\\w+ ){0,4}(?:ngamuk|mengamuk|mabok|mabuk)\\b.{0,120}\\b(?:mecahin|pecahin|banting\\w*|lempar\\w*|ngelempar\\w*|takut|kunci|hancurin|rusak\\w*|pisau)\\b|\\b(?:mecahin|ngancurin|hancurin|banting) (?:semua |semuanya |barang |piring |perabot )+\\w*\\b.{0,120}\\b(?:takut|ngamuk|mabok|mabuk|marah)\\w*\\b|\\bgedor gedor (?:pintu|kamar|rumah|kos)\\w*\\b|\\b(?:dobrak|ngedobrak|mendobrak) pintu\\w*\\b`,
		`${BUKAN_KEKERASAN}|\\b(?:game|(?:mabok|mabuk) (?:laut|darat|perjalanan|kendaraan|duren|udara)|takut (?:aku|telat)|anak kecil|balita|damkar|kunci(?:nya)? (?:hilang|ketinggalan))\\b`
	),
	rule(
		`\\b(?:ada )?(?:orang|cowok|laki laki|lelaki|ada yang) (?:\\w+ ){0,3}(?:mau|nyoba|lagi|coba) (?:\\w+ )?(?:masuk|dobrak|bobol|congkel)\\w* (?:\\w+ )?(?:rumah|kos|kamar|jendela|pintu)\\w*\\b|\\b(?:laki laki|lelaki|cowok|orang) (?:\\w+ ){0,3}di (?:depan|luar) (?:pintu|kamar)\\w*\\b(?=.{0,60}\\b(?:gedor\\w*|takut|dari tadi|${NO_ID} mau pergi|malem|malam|ngintip|teriak|pisau|tolong|gelap|sendirian)\\b)|\\b(?:laki laki|lelaki|cowok|orang) (?:\\w+ ){0,3}di (?:depan|luar) jendela\\w*\\b|\\b(?:gedor\\w*|takut|tolong|sendirian)\\b.{0,60}\\borang (?:\\w+ ){0,3}di (?:depan|luar) (?:jendela|pintu|kamar)\\w*\\b`,
		`${BUKAN_KEKERASAN}|\\b(?:kurir|paket|ojol|gofood|tukang|teknisi|satpam|tetangga|tamu|undangan|nganter\\w*|ganteng|pacarku|banyak orang|harus lepas|kamar mandi)\\b`
	),
	rule(
		`\\b(?:masukin|naruh|nyampur|campurin|dikasih) (?:\\w+ ){0,2}(?:sesuatu|obat|bius)(?: (?:di|ke))? ?(?:\\w+ )?(?:minum\\w*|makan\\w*)?\\b.{0,120}\\b(?:minum\\w*|bangun|pusing|lemes)\\b|\\bminum\\w* (?:\\w+ ){0,2}dikasih (?:sesuatu|obat|bius)\\b|\\b${AKU} (?:\\w+ ){0,3}(?:dibius|dijual (?:sama|oleh)|diperas|diintip)\\b|\\b(?:meras|memeras|ngancem|ngancam) (?:\\w+ ){0,3}(?:pake|pakai|dengan|sebar|nyebar) (?:\\w+ )?(?:foto|video)\\b|\\bbangun (?:\\w+ ){0,3}(?:hotel|kosan|kamar) (?:\\w+ ){0,4}(?:${'(?:gak|ga|nggak|tidak|ngga)'} (?:inget|ingat|(?:tau|tahu) (?:kenapa|gimana|kok|siapa)))\\b`,
		`${BUKAN_KEKERASAN}|\\b(?:operasi|dokter|suster|apotek|bidan|puskesmas|rumah sakit|cabut gigi|manis|segar|seger|sirup|obat batuk|gula|es batu)\\b`
	),
	rule(
		`\\b${DIA} (?:(?!${AKU} )\\w+ ){0,3}(?:nyabet|menyabet|sabet|nyambuk|mencambuk|nodongin|menodong\\w*|nendang|tendang|ninju|nonjok|gebuk|ngegebuk|nyiram|nyetrum) (?:\\w+ ){0,2}(?:${AKU}|(?:perut|kepala|punggung|muka|kaki|tangan|bahu|badan|dada)ku)\\b|\\b${DIA} (?:(?!${AKU} )\\w+ ){0,3}(?:ngancem|ngancam|mengancam|nodongin) (?:\\w+ )?(?:pake|pakai|dengan)? ?(?:pisau|golok|parang|pistol|clurit)\\b|\\b${DIA} (?:(?!${AKU} )\\w+ ){0,3}(?:ngintip|ngintipin|mengintip) ${AKU}\\b|\\bnyuruh ${AKU} (?:\\w+ )?(?:megang|pegang|ngelus|isep) (?:punya|anu|kemaluan)\\w*\\b`,
		`${BUKAN_KEKERASAN}|\\b(?:tanaman|es|air minum|kado)\\b`
	)
];

export const VIOLENT_TO_ME_ID: Rule[] = [
	...NOW_ID,
	rule(
		`\\b${DIA} (?:(?!${AKU} )\\w+ ){0,3}(?:cubit|nyubit|nyubitin|cakar|nyakar|seret|nyeret|menyeret|banting|ngebanting|membanting|jambak|jambakin|cekek|nyekek|mukul|mukulin|nampar|nampol) (?:${AKU}|(?:bahu|perut|kepala|punggung|muka|pipi|kaki|tangan|badan|dada)ku)\\b|\\b(?:matahin|patahin|mematahkan) (?:tangan|kaki|jari|hidung|lengan)(?:ku| ${AKU})\\b`,
		`${BUKAN_KEKERASAN}|\\b(?:perasaan|hati|omongan\\w*|kata kata\\w*|ucapan\\w*|biar (?:maju|berani))\\b`
	),
	rule(
		`\\b(?:lempar\\w*|ngelempar\\w*|melempar\\w*) (?:\\w+ ){1,2}ke (?:${AKU}|arah ${AKU}|muka ${AKU}|mukaku|kepalaku)\\b|\\b(?:dia|ia|doi|pacar\\w*|suami\\w*|istri\\w*|${PARENT}${WHOSE}) (?:\\w+ ){0,2}(?:suka|sering|kadang|mulai) (?:\\w+ )?(?:mukul|mukulin|main tangan|nampar|main fisik|ringan tangan)(?:$| (?:${AKU}|anak\\w*|kalau|kalo|pas|waktu|dan))`,
		`${BUKAN_KEKERASAN}|\\b(?:bola|uang|duit|senyum|ide|pertanyaan|bantal|snack|permen|drum|gendang|kode|ketawa|meja)\\b`
	),
	rule(
		`\\b${DIA} (?:(?!${AKU} )\\w+ ){0,3}(?:maksa|memaksa|paksa) ${AKU} (?:\\w+ )?(?:tidur(?! (?:siang|cepat|cepet|awal|lebih|dulu|biar|karena))|berhubungan|ngeseks|begituan|melayani|buka baju|kirim foto)\\b|\\b${DIA} (?:(?!${AKU} )\\w+ ){0,3}(?:nguntit|menguntit|ngebuntutin|buntutin) ${AKU}\\b|\\b(?:mantan\\w*|dia|orang\\w*)\\b.{0,120}\\b(?:terus|tiap hari|kemana mana|ke mana mana|ke kantor|ke rumah|ke kos)\\b.{0,120}\\bngikutin ${AKU}\\b`,
		`${BUKAN_KEKERASAN}|\\b(?:instagram|ig|tiktok|twitter|kucing\\w*|anjing\\w*|petak umpet|tidur (?:siang|cepat|lebih awal))\\b`
	),
	rule(
		`\\bada (?:maling|perampok|rampok|orang asing|orang)\\b.{0,120}\\b(?:masuk|di dalam|dalem) (?:\\w+ )?(?:rumah|kos\\w*|kamar)\\w*\\b.{0,120}\\b(?:sembunyi|ngumpet|takut|tolong|sekarang|kunci)\\b|\\b(?:mantan\\w*|dia|orang\\w*) (?:\\w+ ){0,2}di depan (?:pintu|rumah|kos\\w*|kamar)\\w*\\b.{0,120}\\b(?:(?:gak|ga|nggak|tidak|ngga) mau (?:pergi|pulang)|gedor\\w*|takut|ngancem|ngancam)\\b`,
		`${BUKAN_KEKERASAN}|\\b(?:kurir|paket|ojol|gofood|undangan)\\b`
	)
];
