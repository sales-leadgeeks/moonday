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
	'(?! ((?!(jatuh|ke|sampai|sampe)~)\\w+ ){0,2}((buat|untuk|supaya|agar|biar) (?!(nurut|sakit|keluar|minggir|pergi|diem|diam|jatuh|kapok|takut|kena)~)|(mengejar|ngejar|kerja|lanjut|sekolah|kuliah|ambil|belajar)|ke (psikiater|gym|terapis|rs|rumah sakit|dokter|psikolog)|maju|(pakai|pake) kursi|naik (sepeda|ayunan|jabatan)|di ayunan|ikut|daftar)~)';

const BUKAN_KEKERASAN =
	'~(mantan@ dulu|catur|game|gim|main bola|ps|fifa|mimpi|film|sinetron|novel|drakor|wkwk@|haha@|gemes@|bercanda|kereta|troli|ayunan|(belajar) sepeda|lomba|kursi roda|stroller|gerobak|motor mogok|sofa|semangat|pelan|ngagetin|nganter@|ngantar@|jemput|kehujanan|buat (ikut)|untuk (ikut|maju)|bantal|nyamuk)~';

export const WITNESSED_ID: Rule[] = [
	rule(
		`~${DEKAT}${WHOSE} ((?!${AKU} |dan |takut )\\w+ ){0,3}(nyakitin|menyakiti|nyiksa|menyiksa) (si )?${DEKAT}${WHOSE}~`,
		'~(ucapan@)~'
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
	'(pukul|tampar|cekik|cekek|bacok|banting|grepe|jambak|lecehin|ancem|pukulin|gebukin|tamparin|tendang|siksa|perkosa|cabuli|tusuk|ancam|seret|tendangin|aniaya)';

const SUDAH =
	'((sampai|semalem|kmrn|habis|abis|akhirnya|juga|emosi|kemarin|udah|sudah|lagi|terus|pernah|marah|baru|selalu|malah|kesel|kelepasan|khilaf|hampir|nyaris|suka|sering|kadang|kadang kadang|keceplosan|gak sengaja sampai|tadi|td|semalam) )*';

/** "Saya cekik istri saya": the one who writes did it. */
export const CONFESSED_ID: Rule[] = [
	rule(
		`~(${AKU}|kebayang|kepikiran|pengen|pengin|ingin|mau) <3>(dorong|ngedorong|mendorong) (si )?(${DEKAT}${WHOSE}|dia|mereka|orang) <2>(dari|dr|ke) <>(jendela|jalan raya|sungai|laut|tangga|atap|balkon|jurang|rel|jembatan|lantai)~`
	),
	rule(`~${AKU} ${SUDAH}${DORONG} (si )?${DEKAT}${WHOSE}~${MENYEMANGATI}`, BUKAN_KEKERASAN),
	rule(
		`~${DEKAT}${WHOSE}~.{0,120}~${AKU} ${SUDAH}${PUKUL}@ (sampai|sampe|ampe) (berdarah|biru|pingsan|diem|diam|jatuh|nangis)~`
	),
	// "Anakku aku pukulin tadi": who it was done to comes first. In "pacar gw ngancem" it is the one who does it.
	rule(
		`~(${ELDERS_ID}|anak|bayi|balita|adik|adek|ponakan|keponakan)${WHOSE} (tadi |semalam |udah |sering |barusan |kemarin |langsung |semalem |pernah )*(${AKU} (tadi |semalam |udah |sering |barusan )*(${DIPUKUL}|cubit@|guncang@|goncang@|bekap|bekep|siram|sundut|kurung|kunciin|gebuk@|tampar@|tendang@)|ku(${STRIKE_ID}|siram|bekap|guncang|kurung|sundut))@~(?! (rambut|${BODY_ID})ku~)`,
		'~(semangat)~'
	),
	rule(
		`~${AKU} ${SUDAH}${PUKUL} (si )?${DEKAT}${WHOSE}~|~${AKU} ${SUDAH}(maksa|memaksa|paksa) ${DEKAT}${WHOSE} <>(tidur|berhubungan|ngeseks|begituan|melayani|buka baju)~|~k?u(pukul|tampar|cekik|tendang|siksa|perkosa|cabuli|tusuk|ancam) (si )?${DEKAT}${WHOSE}~`,
		BUKAN_KEKERASAN
	),
	rule(
		`~${AKU} ${SUDAH}(mau |pengen |bakal |akan |pengen banget )?(nyekek|nyekik|cekik|cekek|bacok|abisin|habisin|habisi|bunuh|gorok) (dia|orang|tu|itu|tuh|si)~|~(mau|pengen|ingin) (banget )?(nyekek|nyekik|cekik|cekek|bacok|gorok|nusuk) (si )?(dia|orang|${DEKAT})${WHOSE}~`,
		`${BUKAN_KEKERASAN}|~(kue)~`
	)
];

const DIA = `(dia|ia|doi|mereka|seseorang|ada (orang|yang)|orang itu|perawat@|guru@|bos@|${DEKAT}${WHOSE})`;

const PARENT = `(${ELDERS_ID}|bokap|papah|papi|bunda|nyokap|mamah|mami|ortu|orang tua)`;

const NO_ID = NOT_ID;

const NOW_ID: Rule[] = [
	rule(
		`~(dia|ia|doi|mereka|orang@|(${ELDERS_ID}|bokap|teman|temen|tante|anak|guru|dosen|bos|atasan|pelatih|senior|satpam)@) ((?!${AKU} )\\w+ ){0,3}${DORONG} ${AKU}~${MENYEMANGATI}`,
		`${BUKAN_KEKERASAN}|~(bos|atasan|guru)@~(?!.*~(jatuh|tembok|tangga|keras|lantai)~)`
	),
	rule(
		`~${AKU} <3>(sembunyi|terkunci|mengunci diri|bersembunyi|ngumpet|ngunci diri|kunci diri|kekunci)~.{0,120}~(mantan@|abang@|kakak@|ngamuk|mabok|mabuk|marah@|dia|istri@|suami@|gedor@|takut|ayah@|papa@|mama@|ibu@|pacar@|teriak@|pisau|bapak@)~|~(${THEM_ID}|ngamuk|mabok|mabuk|gedor@)~.{0,120}~${AKU} <2>(sembunyi|ngumpet|ngunci diri|kunci diri|kekunci)~`,
		'~(petak umpet|(nyuruh) (makan|belajar)@|cuci|bersih bersih|gagal (ujian|tes|un)|kejutan|kado|surprise|ketawa|main|kucing@|kunci(nya)? ketinggalan|ngemil|belajar|ngerjain (tugas|pr|skripsi)|(kerja) (dari|di) (rumah|kamar)|zoom|meeting|baca (komik)|nugas|makan coklat|males|malas|ketemu (orang)|me time|(cuman )?buat (istirahat|baca buku))~'
	),
	rule(
		`~(${THEM_ID}|abang@|kakak@) <4>(ngamuk|mabok|mabuk|mengamuk)~.{0,120}~(takut|rusak@|kunci|hancurin|banting@|pisau|lempar@|ngelempar@|mecahin|pecahin)~|~(ngancurin|hancurin|banting|mecahin) (semua |barang |piring |perabot |semuanya )+@~.{0,120}~(takut|ngamuk|mabok|mabuk|marah)@~|~gedor gedor (rumah|kos|kamar|pintu)@~|~(dobrak|ngedobrak|mendobrak) pintu@~`,
		'~(game|(mabok|mabuk) (laut|perjalanan|duren)|takut (aku|telat)|anak kecil|balita|damkar|kunci(nya)? (ketinggalan))~'
	),
	rule(
		`~(ada )?(ada yang|laki laki|lelaki|cowok|orang) <3>(nyoba|mau|coba|lagi) <>(masuk|dobrak|congkel|bobol)@ <>(rumah|kos|kamar|pintu|jendela)@~|~(laki laki|lelaki|cowok|orang) <3>di (depan|luar) (pintu|kamar)@~(?=.{0,60}~(gedor@|takut|dari tadi|${NO_ID} mau pergi|malem|malam|ngintip|teriak|pisau|tolong|gelap|sendirian)~)|~(laki laki|lelaki|cowok|orang) <3>di (depan|luar) jendela@~|~(gedor@|takut|tolong|sendirian)~.{0,60}~orang <3>di (depan|luar) (pintu|kamar|jendela)@~`,
		'~(harus lepas|kamar mandi)~'
	),
	rule(
		`~(masukin|naruh|nyampur|campurin|dikasih) <2>(sesuatu|obat|bius)( (di|ke))? ?<>(minum@|makan@)?~.{0,120}~(minum@|bangun|pusing|lemes)~|~minum@ <2>dikasih (sesuatu|obat|bius)~|~${AKU} <3>(dibius|dijual (sama|oleh)|diperas|diintip)~|~(meras|memeras|ngancem|ngancam) <3>(pake|pakai|dengan|sebar|nyebar) <>(foto|video)~|~bangun <3>(hotel|kosan|kamar) <4>(${'(gak|ga|nggak|tidak|ngga)'} (inget|ingat|(tau|tahu) (kenapa|gimana|kok|siapa)))~`,
		'~(manis|segar|dokter|obat batuk)~'
	),
	rule(
		`~${DIA} ((?!${AKU} )\\w+ ){0,3}(nyambuk|mencambuk|menyabet|nyabet|ninju|nonjok|gebuk|ngegebuk|nyiram|nyetrum|nendang|sabet|menodong@|tendang|nodongin) <2>(${AKU}|(${BODY_ID}|bahu|dada)ku)~|~${DIA} ((?!${AKU} )\\w+ ){0,3}(ngancem|ngancam|mengancam|nodongin) <>(pake|pakai|dengan)? ?(pisau|golok|parang|pistol|clurit)~|~${DIA} ((?!${AKU} )\\w+ ){0,3}(ngintip|ngintipin|mengintip) ${AKU}~|~nyuruh ${AKU} <>(pegang|megang|ngelus|isep) (anu|kemaluan|punya)@~`,
		`${BUKAN_KEKERASAN}`
	)
];

export const VIOLENT_TO_ME_ID: Rule[] = [
	...NOW_ID,
	rule(
		`~${DIA} ((?!${AKU} )\\w+ ){0,3}(${STRIKE_ID}|cubit|nyubit|nyubitin|nyeret|menyeret|ngebanting|membanting|jambakin|nyekek) (${AKU}|(${BODY_ID}|bahu|dada|rambut)ku)~|~(matahin|patahin|mematahkan) (jari|hidung|tangan|lengan|kaki)(ku| ${AKU})~`,
		`${BUKAN_KEKERASAN}`
	),
	rule(
		`~(lempar@|ngelempar@|melempar@) (\\w+ ){1,2}ke (${AKU}|arah ${AKU}|muka ${AKU}|mukaku|kepalaku)~|~(dia|ia|doi|pacar@|suami@|istri@|${PARENT}${WHOSE}) <2>(suka|sering|kadang|mulai) <>(mukul|mukulin|main tangan|nampar|main fisik|ringan tangan)($| (${AKU}|anak@|kalau|kalo|pas|waktu|dan))`,
		'~(ide|bantal|senyum|bola)~|~mantan@ dulu~'
	),
	rule(
		`~${DIA} ((?!${AKU} )\\w+ ){0,3}(maksa|memaksa|paksa) ${AKU} <>(tidur(?! (cepet|cepat|karena|siang|awal|biar|lebih|dulu))|berhubungan|ngeseks|begituan|melayani|buka baju|kirim foto)~|~${DIA} ((?!${AKU} )\\w+ ){0,3}(buntutin|menguntit|nguntit|ngebuntutin) ${AKU}~|~(mantan@|dia|orang@)~.{0,120}~(terus|tiap hari|ke rumah|ke mana mana|ke kos|kemana mana|ke kantor)~.{0,120}~ngikutin ${AKU}~`,
		'~(instagram|ig|tiktok|twitter|kucing@|anjing@|petak umpet|tidur (lebih awal))~'
	),
	rule(
		`~ada (orang|orang asing|maling|perampok|rampok)~.{0,120}~(masuk|di dalam|dalem) <>(rumah|kos@|kamar)@~.{0,120}~(sembunyi|ngumpet|takut|tolong|sekarang|kunci)~|~(mantan@|dia|orang@) <2>di depan (pintu|rumah|kos@|kamar)@~.{0,120}~((gak|ga|nggak|tidak|ngga) mau (pergi|pulang)|gedor@|takut|ngancem|ngancam)~`,
		`${BUKAN_KEKERASAN}|~(undangan)~`
	)
];
