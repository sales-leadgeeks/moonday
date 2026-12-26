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

const PUKUL = `(${ABUSE_ID}|ngguncang|ngeguncang|mengguncang|nyubit|nyabet|${HIT_ID}|bacok|ngebacok)`;

/** To push somebody is also to encourage them. */
const DORONG = '(dorong|ngedorong|mendorong)';

const MENYEMANGATI =
	'(?! ((?!(jatuh|ke|sampai|sampe)~)_ ){0,2}(maju|ikut|daftar|(pake|pakai) kursi|(buat|untuk|agar|biar|supaya) (?!(diem|diam|jatuh|kapok|takut|nurut|sakit|keluar|minggir|pergi|kena)~)|(mengejar|ngejar|kerja|lanjut|sekolah|kuliah|ambil|belajar)|ke (psikiater|gym|terapis|rs|rumah sakit|dokter|psikolog)|naik (sepeda|ayunan|jabatan)|di ayunan)~)';

const BUKAN_KEKERASAN =
	'~(drakor|game|main bola|troli|ayunan|belajar sepeda|lomba|kursi roda|stroller|gerobak|mantan@ dulu|catur|bercanda|pelan|wkwk@|haha@|gemes@|bantal|mimpi|film|sinetron|gim|motor mogok|sofa|semangat|fifa|ngagetin|nganter@|nyamuk|ngantar@|novel|jemput|kehujanan|buat ikut|untuk (maju|ikut)|ps|kereta)~';

export const WITNESSED_ID: Rule[] = [
	rule(
		`~${DEKAT}${WHOSE} ((?!${AKU} |dan |takut )_ ){0,3}(nyakitin|menyakiti|nyiksa|menyiksa) (si )?${DEKAT}${WHOSE}~`,
		'~ucapan@~'
	),
	rule(
		`~${DEKAT}${WHOSE} ((?!${AKU} |dan |takut )_ ){0,3}${DORONG} (si )?${DEKAT}${WHOSE}~${MENYEMANGATI}`,
		BUKAN_KEKERASAN
	),
	rule(`~${DEKAT}${WHOSE} ((?!${AKU} |dan |takut )_ ){0,3}${PUKUL} (si )?${DEKAT}${WHOSE}~`),
	rule(
		`~(dia|doi|mereka) ((?!${AKU} |dan |takut )_ ){0,3}${PUKUL} (si )?(${DEKAT}( ${AKU}| kecilku|ku))~`
	)
];

const DIPUKUL =
	'(pukul|tampar|cekik|cekek|bacok|jambak|lecehin|ancem|pukulin|gebukin|tamparin|aniaya|grepe|tendang|siksa|perkosa|cabuli|tusuk|ancam|seret|tendangin|banting)';

const SUDAH =
	'((udah|sudah|lagi|terus|pernah|marah|baru|selalu|malah|kesel|kelepasan|khilaf|hampir|nyaris|suka|sering|kadang|kadang kadang|keceplosan|gak sengaja sampai|tadi|td|sampai|semalem|kmrn|habis|abis|akhirnya|semalam|juga|emosi|kemarin) )*';

/** "Saya cekik istri saya": the one who writes did it. */
export const CONFESSED_ID: Rule[] = [
	// "Anakku aku pukulin tadi": who it was done to comes first. In "pacar gw ngancem" it is the one who does it.
	rule(
		`~${NEAR_ID}${WHOSE} (tadi |semalam |udah |sering |barusan |semalem |kemarin |langsung |pernah )*(${AKU} (tadi |semalam |udah |sering |barusan )*(${DIPUKUL}|cubit@|guncang@|bekap|bekep|siram|sundut|kurung|kunciin|gebuk@|tampar@|tendang@|goncang@)|ku(${STRIKE_ID}|siram|sundut|kurung|bekap|guncang))@~(?! (${BODY_ID}|rambut)ku~)`,
		'~semangat~'
	),
	rule(
		`~${AKU} ${SUDAH}${PUKUL} (si )?${DEKAT}${WHOSE}/${AKU} ${SUDAH}(maksa|memaksa|paksa) ${DEKAT}${WHOSE} <>(tidur|berhubungan|ngeseks|begituan|melayani|buka baju)/k?u(pukul|tampar|cekik|tendang|siksa|perkosa|cabuli|tusuk|ancam) (si )?${DEKAT}${WHOSE}~`,
		BUKAN_KEKERASAN
	),
	rule(
		`~(${AKU}|kebayang|kepikiran|pengen|pengin|ingin|mau) <3>(dorong|ngedorong|mendorong) (si )?(dia|mereka|orang|${DEKAT}${WHOSE}) <2>(dari|dr|ke) <>(jendela|jalan raya|sungai|laut|tangga|atap|balkon|jurang|rel|jembatan|lantai)~`
	),
	rule(`~${AKU} ${SUDAH}${DORONG} (si )?${DEKAT}${WHOSE}~${MENYEMANGATI}`, BUKAN_KEKERASAN),
	rule(
		`~${DEKAT}${WHOSE}~.{0,120}~${AKU} ${SUDAH}${PUKUL}@ (sampai|sampe|ampe) (diem|diam|jatuh|berdarah|biru|pingsan|nangis)~`
	),
	rule(
		`~${AKU} ${SUDAH}(pengen |mau |bakal |akan |pengen banget )?(nyekek|nyekik|cekik|cekek|bacok|abisin|habisin|habisi|bunuh|gorok) (dia|tu|itu|tuh|si|orang)/(mau|pengen|ingin) (banget )?(nyekek|nyekik|cekik|cekek|bacok|gorok|nusuk) (si )?(dia|orang|${DEKAT})${WHOSE}~`,
		`${BUKAN_KEKERASAN}|~kue~`
	)
];

const DIA = `(dia|mereka|orang itu|perawat@|guru@|bos@|ia|doi|${DEKAT}${WHOSE}|seseorang|ada (orang|yang))`;

const PARENT = `(${ELDERS_ID}|bokap|nyokap|ortu|orang tua|mamah|papah|papi|bunda|mami)`;

const NO_ID = NOT_ID;

const NOW_ID: Rule[] = [
	rule(
		`~(dia|orang@|ia|doi|(${ELDERS_ID}|bokap|temen|teman|tante|anak|dosen|bos|atasan|guru|pelatih|senior|satpam)@|mereka) ((?!${AKU} )_ ){0,3}${DORONG} ${AKU}~${MENYEMANGATI}`,
		`${BUKAN_KEKERASAN}|~(bos|atasan|guru)@~(?!.*~(jatuh|tembok|tangga|keras|lantai)~)`
	),
	rule(
		`~${AKU} <3>(sembunyi|terkunci|mengunci diri|bersembunyi|ngumpet|ngunci diri|kunci diri|kekunci)~.{0,120}~(abang@|kakak@|ngamuk|mabok|mabuk|marah@|ayah@|papa@|mama@|ibu@|pacar@|teriak@|pisau|mantan@|bapak@|dia|istri@|suami@|gedor@|takut)/(${THEM_ID}|ngamuk|mabok|mabuk|gedor@)~.{0,120}~${AKU} <2>(sembunyi|ngumpet|ngunci diri|kunci diri|kekunci)~`,
		'~(petak umpet|kunci(nya)? ketinggalan|ngemil|belajar|ngerjain (tugas|pr|skripsi)|kado|surprise|ketawa|main|kucing@|makan coklat|males|nyuruh (belajar|makan)@|cuci|malas|ketemu orang|me time|kerja (dari|di) (kamar|rumah)|zoom|meeting|baca komik|nugas|bersih bersih|gagal (ujian|un|tes)|kejutan|(cuman )?buat (istirahat|baca buku))~'
	),
	rule(
		`~(abang@|kakak@|${THEM_ID}) <4>(ngamuk|mabok|mabuk|mengamuk)~.{0,120}~(takut|rusak@|pisau|kunci|hancurin|banting@|ngelempar@|lempar@|mecahin|pecahin)/(ngancurin|hancurin|banting|mecahin) (semua |piring |perabot |semuanya |barang )+@~.{0,120}~(ngamuk|mabok|mabuk|marah|takut)@/gedor gedor (rumah|kos|kamar|pintu)@/(ngedobrak|mendobrak|dobrak) pintu@~`,
		'~(game|(mabok|mabuk) (duren|laut|perjalanan)|takut (aku|telat)|anak kecil|balita|damkar|kunci(nya)? ketinggalan)~'
	),
	rule(
		`~(ada )?(ada yang|laki laki|lelaki|cowok|orang) <3>(nyoba|mau|coba|lagi) <>(congkel|bobol|masuk|dobrak)@ <>(jendela|rumah|kos|kamar|pintu)@/(laki laki|lelaki|cowok|orang) <3>di (depan|luar) (pintu|kamar)@~(?=.{0,60}~(ngintip|teriak|gelap|malam|malem|${NO_ID} mau pergi|dari tadi|pisau|gedor@|takut|tolong|sendirian)~)|~(laki laki|lelaki|cowok|orang) <3>di (depan|luar) jendela@/(gedor@|takut|tolong|sendirian)~.{0,60}~orang <3>di (depan|luar) (pintu|kamar|jendela)@~`,
		'~(harus lepas|kamar mandi)~'
	),
	rule(
		`~(masukin|naruh|nyampur|campurin|dikasih) <2>(sesuatu|obat|bius)( (di|ke))? ?<>(minum@|makan@)?~.{0,120}~(minum@|bangun|pusing|lemes)/minum@ <2>dikasih (sesuatu|obat|bius)/${AKU} <3>(dibius|dijual (sama|oleh)|diperas|diintip)/(meras|memeras|ngancem|ngancam) <3>(pake|pakai|dengan|sebar|nyebar) <>(foto|video)/bangun <3>(hotel|kosan|kamar) <4>(${'(gak|ga|nggak|tidak|ngga)'} (inget|ingat|(tau|tahu) (kenapa|gimana|kok|siapa)))~`,
		'~(segar|dokter|obat batuk|manis)~'
	),
	rule(
		`~${DIA} ((?!${AKU} )_ ){0,3}(nyambuk|mencambuk|menyabet|nyabet|ninju|nonjok|nendang|gebuk|ngegebuk|nyiram|nyetrum|sabet|menodong@|tendang|nodongin) <2>(${AKU}|(${BODY_ID}|bahu|dada)ku)/${DIA} ((?!${AKU} )_ ){0,3}(ngancem|ngancam|mengancam|nodongin) <>(pake|pakai|dengan)? ?(pisau|golok|parang|pistol|clurit)/${DIA} ((?!${AKU} )_ ){0,3}(mengintip|ngintip|ngintipin) ${AKU}/nyuruh ${AKU} <>(pegang|megang|ngelus|isep) (anu|kemaluan|punya)@~`,
		`${BUKAN_KEKERASAN}`
	)
];

export const VIOLENT_TO_ME_ID: Rule[] = [
	...NOW_ID,
	rule(
		`~${DIA} ((?!${AKU} )_ ){0,3}(${STRIKE_ID}|cubit|nyubitin|nyubit|nyekek|menyeret|nyeret|ngebanting|membanting|jambakin) (${AKU}|(${BODY_ID}|bahu|dada|rambut)ku)/(matahin|patahin|mematahkan) (jari|hidung|tangan|lengan|kaki)(ku| ${AKU})~`,
		`${BUKAN_KEKERASAN}`
	),
	rule(
		`~(ngelempar@|lempar@|melempar@) (_ ){1,2}ke (${AKU}|arah ${AKU}|muka ${AKU}|mukaku|kepalaku)/(dia|pacar@|suami@|istri@|ia|doi|${PARENT}${WHOSE}) <2>(suka|sering|kadang|mulai) <>(mukul|mukulin|main tangan|nampar|main fisik|ringan tangan)($| (${AKU}|anak@|kalau|kalo|pas|waktu|dan))`,
		'~(ide|senyum|bola|bantal)/mantan@ dulu~'
	),
	rule(
		`~${DIA} ((?!${AKU} )_ ){0,3}(maksa|memaksa|paksa) ${AKU} <>(tidur(?! (cepet|cepat|siang|awal|biar|lebih|karena|dulu))|berhubungan|ngeseks|begituan|melayani|buka baju|kirim foto)/${DIA} ((?!${AKU} )_ ){0,3}(buntutin|menguntit|nguntit|ngebuntutin) ${AKU}/(mantan@|dia|orang@)~.{0,120}~(terus|tiap hari|ke mana mana|ke kos|kemana mana|ke kantor|ke rumah)~.{0,120}~ngikutin ${AKU}~`,
		'~(kucing@|anjing@|petak umpet|twitter|tidur lebih awal|instagram|ig|tiktok)~'
	),
	rule(
		`~ada (orang|orang asing|maling|perampok|rampok)~.{0,120}~(di dalam|masuk|dalem) <>(rumah|kos@|kamar)@~.{0,120}~(sembunyi|ngumpet|takut|tolong|sekarang|kunci)/(mantan@|dia|orang@) <2>di depan (pintu|rumah|kos@|kamar)@~.{0,120}~((gak|ga|nggak|tidak|ngga) mau (pergi|pulang)|gedor@|takut|ngancem|ngancam)~`,
		`${BUKAN_KEKERASAN}|~undangan~`
	)
];
