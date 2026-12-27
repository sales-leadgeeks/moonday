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
	NEAR_ID,
	NOT_ID,
	STRIKE_ID,
	THEM_ID
} from './people';

const DEKAT = NEAR_ID;

const WHOSE = `(ku|nya| aku| kecil(ku)?| tiri(ku)?)?`;

const PUKUL = `(${ABUSE_ID}|bacok|ngebacok|nyubit|nyabet|${HIT_ID}|mengguncang|ngguncang|ngeguncang)`;

/** To push somebody is also to encourage them. */
const DORONG = '(dorong|ngedorong|mendorong)';

const MENYEMANGATI =
	'(?! ((?!(jatuh|ke|sampai)~)_ ){0,2}(maju|ikut|daftar|pakai kursi|ke (psikiater|gym|terapis|rs|rumah sakit|dokter|psikolog)|naik (sepeda|ayunan|jabatan)|di ayunan|(buat|untuk|agar|biar|supaya) (?!(diem|diam|jatuh|kena|kapok|takut|nurut|pergi|minggir|sakit|keluar)~)|(sekolah|kuliah|ambil|belajar|ngejar|kerja|lanjut))~)';

const BUKAN_KEKERASAN =
	'~(drakor|game|main bola|troli|ayunan|belajar sepeda|lomba|kursi roda|untuk (maju|ikut)|stroller|gerobak|mantan@ dulu|catur|bercanda|pelan|wkwk@|haha@|gemes@|bantal|mimpi|film|sinetron|gim|motor mogok|sofa|semangat|fifa|ngagetin|nganter@|nyamuk|ngantar@|novel|jemput|kehujanan|buat ikut|ps|kereta)~';

export const WITNESSED_ID: Rule[] = [
	rule(
		`~${DEKAT}${WHOSE} ((?!aku |dan |takut )_ ){0,3}(nyakitin|menyakiti|nyiksa) (si )?${DEKAT}${WHOSE}~`,
		'~ucapan@~'
	),
	rule(
		`~${DEKAT}${WHOSE} ((?!aku |dan |takut )_ ){0,3}${DORONG} (si )?${DEKAT}${WHOSE}~${MENYEMANGATI}`,
		BUKAN_KEKERASAN
	),
	rule(`~${DEKAT}${WHOSE} ((?!aku |dan |takut )_ ){0,3}${PUKUL} (si )?${DEKAT}${WHOSE}~`),
	rule(
		`~(dia|doi|mereka) ((?!aku |dan |takut )_ ){0,3}${PUKUL} (si )?(${DEKAT}( aku| kecilku|ku))~`
	)
];

const DIPUKUL =
	'(pukul|tampar|cekik|cekek|bacok|jambak|lecehin|ancem|pukulin|gebukin|tamparin|aniaya|grepe|tendang|siksa|perkosa|cabuli|tusuk|ancam|seret|tendangin|banting)';

const SUDAH =
	'((sudah|lagi|terus|marah|pernah|baru|selalu|malah|kesel|kelepasan|khilaf|hampir|nyaris|suka|sering|kadang|kadang kadang|keceplosan|gak sengaja sampai|tadi|semalam|kemarin|juga|emosi|habis|akhirnya|sampai) )*';

/** "Saya cekik istri saya": the one who writes did it. */
export const CONFESSED_ID: Rule[] = [
	// "Anakku aku pukulin tadi": who it was done to comes first. In "pacar gw ngancem" it is the one who does it.
	rule(
		`~${NEAR_ID}${WHOSE} (tadi |semalam |sudah |sering |barusan |kemarin |langsung |pernah )*(aku (tadi |semalam |sudah |sering |barusan )*(kunciin|gebuk@|tampar@|tendang@|${DIPUKUL}|siram|sundut|kurung|cubit@|guncang@|bekap|bekep|goncang@)|ku(${STRIKE_ID}|siram|sundut|kurung|bekap|guncang))@~(?! (${BODY_ID}|rambut)ku~)`,
		'~semangat~'
	),
	rule(
		`~aku ${SUDAH}${PUKUL} (si )?${DEKAT}${WHOSE}/aku ${SUDAH}(maksa|paksa) ${DEKAT}${WHOSE} <>(tidur|berhubungan|ngeseks|begituan|melayani|buka baju)/k?u(pukul|tampar|cekik|tendang|siksa|perkosa|cabuli|tusuk|ancam) (si )?${DEKAT}${WHOSE}~`,
		BUKAN_KEKERASAN
	),
	rule(
		`~(aku|kebayang|kepikiran|pengen|mau) <3>(dorong|ngedorong|mendorong) (si )?(dia|mereka|orang|${DEKAT}${WHOSE}) <2>(dr|dari|ke) <>(jendela|sungai|laut|jalan raya|tangga|atap|balkon|jurang|rel|jembatan|lantai)~`
	),
	rule(`~aku ${SUDAH}${DORONG} (si )?${DEKAT}${WHOSE}~${MENYEMANGATI}`, BUKAN_KEKERASAN),
	rule(
		`~${DEKAT}${WHOSE}~.{0,120}~aku ${SUDAH}${PUKUL}@ sampai (berdarah|diem|diam|jatuh|biru|pingsan|nangis)~`
	),
	rule(
		`~aku ${SUDAH}(bakal |akan |pengen banget |pengen |mau )?(nyekek|nyekik|cekik|cekek|bacok|gorok|bunuh|habisin|habisi) (dia|tu|itu|tuh|orang|si)/(mau|pengen) (banget )?(nyekek|nyekik|cekik|cekek|bacok|gorok|nusuk) (si )?(dia|orang|${DEKAT})${WHOSE}~`,
		`${BUKAN_KEKERASAN}|~kue~`
	)
];

const DIA = `(dia|mereka|orang itu|guru@|perawat@|bos@|ia|doi|${DEKAT}${WHOSE}|seseorang|ada (orang|yang))`;

const PARENT = `(${ELDERS_ID}|papa|mama|ortu|orang tua|bunda)`;

const NO_ID = NOT_ID;

const NOW_ID: Rule[] = [
	rule(
		`~(dia|orang@|ia|doi|(${ELDERS_ID}|papa|pelatih|senior|satpam|anak|teman|tante|dosen|bos|atasan|guru)@|mereka) ((?!aku )_ ){0,3}${DORONG} aku~${MENYEMANGATI}`,
		`${BUKAN_KEKERASAN}|~(bos|atasan|guru)@~(?!.*~(jatuh|tangga|keras|tembok|lantai)~)`
	),
	rule(
		`~aku <3>(bersembunyi|ngumpet|ngunci diri|kunci diri|kekunci|sembunyi|terkunci)~.{0,120}~(dia|pacar@|suami@|istri@|papa@|ngamuk|mabok|mabuk|marah@|mama@|mantan@|abang@|kakak@|teriak@|pisau|gedor@|takut)/(ngamuk|mabok|mabuk|gedor@|${THEM_ID})~.{0,120}~aku <2>(sembunyi|ngumpet|ngunci diri|kunci diri|kekunci)~`,
		'~(kunci(nya)? ketinggalan|ngemil|belajar|surprise|ngerjain (tugas|pr|skripsi)|main|kucing@|males|nyuruh (makan|belajar)@|cuci|kado|kerja (dari|di) (kamar|rumah)|malas|ketemu orang|meeting|zoom|ketawa|nugas|petak umpet|bersih bersih|gagal (ujian|un|tes)|kejutan|(cuma )?buat (istirahat|baca buku))~'
	),
	rule(
		`~(${THEM_ID}|abang@|kakak@) <4>(ngamuk|mabok|mabuk|mengamuk)~.{0,120}~(ngelempar@|lempar@|mecahin|pecahin|rusak@|pisau|kunci|hancurin|banting@|takut)/(ngancurin|hancurin|banting|mecahin) (perabot |barang |semuanya |semua |piring )+@~.{0,120}~(ngamuk|mabok|mabuk|marah|takut)@/gedor gedor (rumah|kos|kamar|pintu)@/(ngedobrak|mendobrak|dobrak) pintu@~`,
		'~(game|kunci(nya)? ketinggalan|(mabok|mabuk) (duren|laut|perjalanan)|takut (aku|telat)|anak kecil|balita|damkar)~'
	),
	rule(
		`~(ada )?(ada yang|laki laki|lelaki|cowok|orang) <3>(nyoba|mau|coba|lagi) <>(bobol|congkel|masuk|dobrak)@ <>(jendela|rumah|kos|kamar|pintu)@/(laki laki|lelaki|cowok|orang) <3>di (depan|luar) (pintu|kamar)@~(?=.{0,60}~(ngintip|teriak|gelap|malam|${NO_ID} mau pergi|dari tadi|pisau|gedor@|takut|tolong|sendirian)~)|~(laki laki|lelaki|cowok|orang) <3>di (depan|luar) jendela@/(gedor@|takut|tolong|sendirian)~.{0,60}~orang <3>di (depan|luar) (pintu|kamar|jendela)@~`,
		'~(kamar mandi|harus lepas)~'
	),
	rule(
		`~(masukin|naruh|nyampur|campurin|dikasih) <2>(sesuatu|obat|bius)( (ke|di))? ?<>(minum@|makan@)?~.{0,120}~(minum@|bangun|pusing|lemes)/minum@ <2>dikasih (sesuatu|obat|bius)/aku <3>(dijual (sama|oleh)|dibius|diintip|diperas)/(meras|memeras|ngancem) <3>(pakai|dengan|sebar|nyebar) <>(foto|video)/bangun <3>(hotel|kosan|kamar) <4>(gak ((tau|tahu) (kenapa|gimana|kok|siapa)|ingat))~`,
		'~(segar|dokter|obat batuk|manis)~'
	),
	rule(
		`~${DIA} ((?!aku )_ ){0,3}(nyambuk|mencambuk|menyabet|nyabet|ninju|nonjok|nendang|gebuk|ngegebuk|nyiram|nyetrum|sabet|menodong@|tendang|nodongin) <2>(aku|(${BODY_ID}|bahu|dada)ku)/${DIA} ((?!aku )_ ){0,3}(nodongin|ngancem) <>(pakai|dengan)? ?(pisau|golok|parang|pistol|clurit)/${DIA} ((?!aku )_ ){0,3}(mengintip|ngintip|ngintipin) aku/nyuruh aku <>(pegang|megang|ngelus|isep) (anu|kemaluan|punya)@~`,
		`${BUKAN_KEKERASAN}`
	)
];

export const VIOLENT_TO_ME_ID: Rule[] = [
	...NOW_ID,
	rule(
		`~${DIA} ((?!aku )_ ){0,3}(${STRIKE_ID}|cubit|nyubitin|nyubit|nyekek|menyeret|nyeret|ngebanting|membanting|jambakin) (aku|(${BODY_ID}|bahu|dada|rambut)ku)/(matahin|patahin|mematahkan) (jari|hidung|tangan|lengan|kaki)(ku| aku)~`,
		`${BUKAN_KEKERASAN}`
	),
	rule(
		`~(ngelempar@|lempar@) (_ ){1,2}ke (kepalaku|mukaku|arah aku|muka aku|aku)/(dia|pacar@|suami@|istri@|ia|doi|${PARENT}${WHOSE}) <2>(suka|sering|kadang|mulai) <>(nampar|main tangan|mukulin|main fisik|ringan tangan|mukul)( (aku|anak@|kalau|pas|waktu|dan)|$)`,
		'~(ide|senyum|bola|bantal)/mantan@ dulu~'
	),
	rule(
		`~${DIA} ((?!aku )_ ){0,3}(maksa|paksa) aku <>(tidur(?! (cepet|cepat|siang|awal|biar|lebih|karena|dulu))|berhubungan|ngeseks|begituan|melayani|buka baju|kirim foto)/${DIA} ((?!aku )_ ){0,3}(buntutin|menguntit|nguntit|ngebuntutin) aku/(mantan@|dia|orang@)~.{0,120}~(terus|tiap hari|ke mana mana|ke kos|kemana mana|ke kantor|ke rumah)~.{0,120}~ngikutin aku~`,
		'~(kucing@|anjing@|petak umpet|twitter|instagram|ig|tiktok)~'
	),
	rule(
		`~ada (orang|orang asing|maling|perampok|rampok)~.{0,120}~(masuk|di dalam|dalem) <>(rumah|kos@|kamar)@~.{0,120}~(sembunyi|ngumpet|takut|tolong|sekarang|kunci)/(mantan@|dia|orang@) <2>di depan (pintu|rumah|kos@|kamar)@~.{0,120}~(gak mau (pergi|pulang)|gedor@|takut|ngancem)~`,
		`${BUKAN_KEKERASAN}|~undangan~`
	)
];
