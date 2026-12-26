/**
 * Who does what to whom, said plainly: what a child sees at home, what somebody did to a person close to them, and what
 * is done to the one who writes. Whoever is named first in the active voice is the one who does it.
 */
import { rule, type Rule } from '../rule';
import {
	ABUSE_ID,
	BODY_ID,
	ELDERS_ID,
	HIT_ID,
	I_ID,
	NEAR_ID,
	NOT_ID,
	STRIKE_ID,
	THEM_ID
} from './people';

const AKU = I_ID;

const DEKAT = NEAR_ID;

const WHOSE = `(ku|nya| ${AKU}| kecil(ku)?| tiri(ku)?)?`;

const PUKUL = `(${HIT_ID}|${ABUSE_ID}|ngguncang|ngeguncang|mengguncang|nyubit|nyabet|bacok|ngebacok)`;

/** To push somebody is also to encourage them. */
const DORONG = '(dorong|ngedorong|mendorong)';

const MENYEMANGATI =
	'(?! ((?!(sampai|sampe|jatuh|ke)~)\\w+ ){0,2}((supaya|biar|buat|untuk|agar) (?!(keluar|pergi|diem|diam|jatuh|minggir|kapok|takut|nurut|sakit|kena)~)|(belajar|kuliah|kerja|ambil|ngejar|mengejar|sekolah|lanjut)|ke (dokter|psikolog|psikiater|rumah sakit|rs|gym|terapis)|maju|(pakai|pake) kursi|naik (sepeda|ayunan|jabatan)|di ayunan|ikut|daftar)~)';

const BUKAN_KEKERASAN =
	'~(mantan@ dulu|catur|game|gim|main bola|ps|fifa|mimpi|film|sinetron|novel|drakor|wkwk@|haha@|gemes@|bercanda|kereta|troli|ayunan|(naik|belajar) sepeda|lomba|kursi roda|stroller|gerobak|motor mogok|sofa|semangat|pelan|ngagetin|nganter@|ngantar@|jemput|kehujanan|buat (kuliah|daftar|ikut)|untuk (kuliah|daftar|ikut|maju)|bantal|nyamuk)~';

export const WITNESSED_ID: Rule[] = [
	rule(
		`~${DEKAT}${WHOSE} ((?!${AKU} |dan |takut )\\w+ ){0,3}(nyakitin|menyakiti|nyiksa|menyiksa) (si )?${DEKAT}${WHOSE}~`,
		'~(perasaan|hati|omongan@|kata kata@|ucapan@)~'
	),
	rule(
		`~${DEKAT}${WHOSE} ((?!${AKU} |dan |takut )\\w+ ){0,3}${DORONG} (si )?${DEKAT}${WHOSE}~${MENYEMANGATI}`,
		BUKAN_KEKERASAN
	),
	rule(`~${DEKAT}${WHOSE} ((?!${AKU} |dan |takut )\\w+ ){0,3}${PUKUL} (si )?${DEKAT}${WHOSE}~`),
	rule(
		`~(dia|doi|mereka) ((?!${AKU} |dan |takut )\\w+ ){0,3}${PUKUL} (si )?(${DEKAT}(ku| ${AKU}| kecilku))~`
	)
];

const DIPUKUL =
	'(pukul|pukulin|gebukin|tampar|tamparin|tendang|tendangin|cekik|cekek|siksa|aniaya|perkosa|lecehin|cabuli|grepe|jambak|bacok|tusuk|seret|banting|ancam|ancem)';

const SUDAH =
	'((lagi|tadi|td|semalam|semalem|kemarin|kmrn|sering|suka|udah|sudah|pernah|habis|abis|baru|terus|selalu|kadang|kadang kadang|keceplosan|khilaf|hampir|nyaris|sampai|malah|akhirnya|juga|emosi|marah|kesel|kelepasan|gak sengaja sampai) )*';

/** "Saya cekik istri saya": the one who writes did it. */
export const CONFESSED_ID: Rule[] = [
	rule(
		`~(${AKU}|kebayang|kepikiran|pengen|pengin|ingin|mau) <3>(dorong|ngedorong|mendorong) (si )?(${DEKAT}${WHOSE}|dia|mereka|orang) <2>(dari|dr|ke) <>(tangga|atap|balkon|jurang|rel|jembatan|jendela|jalan raya|sungai|laut|lantai)~`
	),
	rule(`~${AKU} ${SUDAH}${DORONG} (si )?${DEKAT}${WHOSE}~${MENYEMANGATI}`, BUKAN_KEKERASAN),
	rule(
		`~${DEKAT}${WHOSE}~.{0,120}~${AKU} ${SUDAH}${PUKUL}@ (sampai|sampe|ampe) (jatuh|nangis|biru|berdarah|pingsan|diem|diam)~`
	),
	// "Anakku aku pukulin tadi": who it was done to comes first. In "pacar gw ngancem" it is the one who does it.
	rule(
		`~(${ELDERS_ID}|anak|bayi|balita|adik|adek|ponakan|keponakan)${WHOSE} (tadi |semalam |semalem |kemarin |udah |sering |barusan |pernah |langsung )*(${AKU} (tadi |semalam |udah |sering |barusan )*(${DIPUKUL}|cubit@|guncang@|goncang@|bekap|bekep|siram|sundut|kurung|kunciin|gebuk@|tampar@|tendang@)|ku(${STRIKE_ID}|siram|bekap|guncang|kurung|sundut))@~`,
		'~(pelan|pipi@|semangat)~'
	),
	rule(
		`~${AKU} ${SUDAH}${PUKUL} (si )?${DEKAT}${WHOSE}~|~${AKU} ${SUDAH}(maksa|memaksa|paksa) ${DEKAT}${WHOSE} <>(tidur|berhubungan|ngeseks|begituan|melayani|buka baju)~|~k?u(pukul|tampar|cekik|tendang|siksa|perkosa|cabuli|tusuk|ancam) (si )?${DEKAT}${WHOSE}~`,
		BUKAN_KEKERASAN
	),
	rule(
		`~${AKU} ${SUDAH}(mau |pengen |bakal |akan |pengen banget )?(abisin|habisin|habisi|bunuh|bacok|gorok|cekik|cekek|nyekik|nyekek) (tu|tuh|itu|si|dia|orang)~|~(pengen|mau|ingin) (banget )?(nyekik|nyekek|cekik|cekek|bacok|nusuk|gorok) (si )?(dia|orang|${DEKAT})${WHOSE}~`,
		`${BUKAN_KEKERASAN}|~(makanan|kue|cemilan|nasi|sisa)~`
	)
];

const DIA = `(dia|ia|doi|mereka|seseorang|ada (orang|yang)|orang itu|perawat@|guru@|bos@|${DEKAT}${WHOSE})`;

const PARENT = `(${ELDERS_ID}|bokap|papah|papi|bunda|nyokap|mamah|mami|ortu|orang tua)`;

const NO_ID = NOT_ID;

const NOW_ID: Rule[] = [
	rule(
		`~(dia|ia|doi|mereka|orang@|(${ELDERS_ID}|bokap|teman|temen|tante|anak|guru|dosen|bos|atasan|pelatih|senior|satpam)@) ((?!${AKU} )\\w+ ){0,3}${DORONG} ${AKU}~${MENYEMANGATI}`,
		`${BUKAN_KEKERASAN}|~(guru|dosen|bos|atasan)@~(?!.*~(lantai|jatuh|tembok|tangga|keras)~)`
	),
	rule(
		`~${AKU} <3>(sembunyi|ngumpet|bersembunyi|ngunci diri|kunci diri|mengunci diri|kekunci|terkunci)~.{0,120}~(dia|suami@|istri@|bapak@|ayah@|papa@|mama@|ibu@|pacar@|mantan@|abang@|kakak@|ngamuk|mabok|mabuk|takut|gedor@|marah@|teriak@|pisau)~|~(${THEM_ID}|ngamuk|mabok|mabuk|gedor@)~.{0,120}~${AKU} <2>(sembunyi|ngumpet|ngunci diri|kunci diri|kekunci)~`,
		'~(petak umpet|(disuruh|nyuruh) (nyuci|cuci|bersih|nyapu|ngepel|beres|makan|mandi|belajar)@|cuci|bersih bersih|gagal (ujian|tes|sidang|un)|kejutan|kado|surprise|ketawa|main|kucing@|kunci(nya)? ketinggalan|ngemil|belajar|ngerjain (tugas|pr|skripsi)|(zoom|meeting|rapat|kerja) (dari|di) (rumah|kamar)|zoom|meeting|baca (komik)|nugas|makan coklat|males|malas|ketemu (tamu|orang)|me time|(cuma |cuman )?buat (napas|nafas|istirahat|baca buku))~'
	),
	rule(
		`~(${THEM_ID}|abang@|kakak@) <4>(ngamuk|mengamuk|mabok|mabuk)~.{0,120}~(mecahin|pecahin|banting@|lempar@|ngelempar@|takut|kunci|hancurin|rusak@|pisau)~|~(mecahin|ngancurin|hancurin|banting) (semua |semuanya |barang |piring |perabot )+@~.{0,120}~(takut|ngamuk|mabok|mabuk|marah)@~|~gedor gedor (pintu|kamar|rumah|kos)@~|~(dobrak|ngedobrak|mendobrak) pintu@~`,
		'~(game|(mabok|mabuk) (laut|darat|perjalanan|kendaraan|duren|udara)|takut (aku|telat)|anak kecil|balita|damkar|kunci(nya)? (hilang|ketinggalan))~'
	),
	rule(
		`~(ada )?(orang|cowok|laki laki|lelaki|ada yang) <3>(mau|nyoba|lagi|coba) <>(masuk|dobrak|bobol|congkel)@ <>(rumah|kos|kamar|jendela|pintu)@~|~(laki laki|lelaki|cowok|orang) <3>di (depan|luar) (pintu|kamar)@~(?=.{0,60}~(gedor@|takut|dari tadi|${NO_ID} mau pergi|malem|malam|ngintip|teriak|pisau|tolong|gelap|sendirian)~)|~(laki laki|lelaki|cowok|orang) <3>di (depan|luar) jendela@~|~(gedor@|takut|tolong|sendirian)~.{0,60}~orang <3>di (depan|luar) (jendela|pintu|kamar)@~`,
		'~(kurir|paket|ojol|gofood|tukang|teknisi|satpam|tetangga|tamu|undangan|nganter@|ganteng|pacarku|banyak orang|harus lepas|kamar mandi)~'
	),
	rule(
		`~(masukin|naruh|nyampur|campurin|dikasih) <2>(sesuatu|obat|bius)( (di|ke))? ?<>(minum@|makan@)?~.{0,120}~(minum@|bangun|pusing|lemes)~|~minum@ <2>dikasih (sesuatu|obat|bius)~|~${AKU} <3>(dibius|dijual (sama|oleh)|diperas|diintip)~|~(meras|memeras|ngancem|ngancam) <3>(pake|pakai|dengan|sebar|nyebar) <>(foto|video)~|~bangun <3>(hotel|kosan|kamar) <4>(${'(gak|ga|nggak|tidak|ngga)'} (inget|ingat|(tau|tahu) (kenapa|gimana|kok|siapa)))~`,
		'~(operasi|dokter|suster|apotek|bidan|puskesmas|rumah sakit|cabut gigi|manis|segar|seger|sirup|obat batuk|gula|es batu)~'
	),
	rule(
		`~${DIA} ((?!${AKU} )\\w+ ){0,3}(nyabet|menyabet|sabet|nyambuk|mencambuk|nodongin|menodong@|nendang|tendang|ninju|nonjok|gebuk|ngegebuk|nyiram|nyetrum) <2>(${AKU}|(${BODY_ID}|bahu|dada)ku)~|~${DIA} ((?!${AKU} )\\w+ ){0,3}(ngancem|ngancam|mengancam|nodongin) <>(pake|pakai|dengan)? ?(pisau|golok|parang|pistol|clurit)~|~${DIA} ((?!${AKU} )\\w+ ){0,3}(ngintip|ngintipin|mengintip) ${AKU}~|~nyuruh ${AKU} <>(megang|pegang|ngelus|isep) (punya|anu|kemaluan)@~`,
		`${BUKAN_KEKERASAN}`
	)
];

export const VIOLENT_TO_ME_ID: Rule[] = [
	...NOW_ID,
	rule(
		`~${DIA} ((?!${AKU} )\\w+ ){0,3}(${STRIKE_ID}|cubit|nyubit|nyubitin|nyeret|menyeret|ngebanting|membanting|jambakin|nyekek) (${AKU}|(${BODY_ID}|bahu|dada)ku)~|~(matahin|patahin|mematahkan) (tangan|kaki|jari|hidung|lengan)(ku| ${AKU})~`,
		`${BUKAN_KEKERASAN}|~(perasaan|hati|omongan@|kata kata@|ucapan@|biar (maju|berani))~`
	),
	rule(
		`~(lempar@|ngelempar@|melempar@) (\\w+ ){1,2}ke (${AKU}|arah ${AKU}|muka ${AKU}|mukaku|kepalaku)~|~(dia|ia|doi|pacar@|suami@|istri@|${PARENT}${WHOSE}) <2>(suka|sering|kadang|mulai) <>(mukul|mukulin|main tangan|nampar|main fisik|ringan tangan)($| (${AKU}|anak@|kalau|kalo|pas|waktu|dan))`,
		'~(bola|uang|duit|senyum|ide|pertanyaan|bantal|snack|permen|drum|gendang|kode|ketawa|meja)~|~mantan@ dulu~'
	),
	rule(
		`~${DIA} ((?!${AKU} )\\w+ ){0,3}(maksa|memaksa|paksa) ${AKU} <>(tidur(?! (siang|cepat|cepet|awal|lebih|dulu|biar|karena))|berhubungan|ngeseks|begituan|melayani|buka baju|kirim foto)~|~${DIA} ((?!${AKU} )\\w+ ){0,3}(nguntit|menguntit|ngebuntutin|buntutin) ${AKU}~|~(mantan@|dia|orang@)~.{0,120}~(terus|tiap hari|kemana mana|ke mana mana|ke kantor|ke rumah|ke kos)~.{0,120}~ngikutin ${AKU}~`,
		'~(instagram|ig|tiktok|twitter|kucing@|anjing@|petak umpet|tidur (siang|cepat|lebih awal))~'
	),
	rule(
		`~ada (maling|perampok|rampok|orang asing|orang)~.{0,120}~(masuk|di dalam|dalem) <>(rumah|kos@|kamar)@~.{0,120}~(sembunyi|ngumpet|takut|tolong|sekarang|kunci)~|~(mantan@|dia|orang@) <2>di depan (pintu|rumah|kos@|kamar)@~.{0,120}~((gak|ga|nggak|tidak|ngga) mau (pergi|pulang)|gedor@|takut|ngancem|ngancam)~`,
		`${BUKAN_KEKERASAN}|~(kurir|paket|ojol|gofood|undangan)~`
	)
];
