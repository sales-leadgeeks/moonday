/**
 * Something is wrong with somebody's body and cannot wait. People write this in a hurry and in few words: "chest pain",
 * "he passed out", "butuh ambulans". So one sign is enough, and what excuses it are the everyday uses of the same words.
 */
import { across, rule, type Rule } from '../rule';
import { NEAR_ID } from './people';

const NAPAS = '(ber)?na[pf]as(nya|ku)?';

const LAMA = '~(latihan|ujian|tahun lalu|bulan lalu|hampir)~';

/** It is happening. Then nothing that is told besides makes it a story. */
const SEDANG = `barusan|sekarang(?! (sudah|sehat|baik))|tolong|gimana|kayaknya|(?<!meninggal )mendadak|tiba tiba|ambulans|di lantai|sendirian|tadi (pagi|malam)|takut (kehilangan|dia|mama|papa)|gak (sadar|bangun|napas)|belum (sadar|bangun|datang)`;

const CERITA = `^(?!.*~(${SEDANG})~).*~(wafat|almarhum@|makam|alm|gak ketolong|sekarang (sudah|sehat)|pulih|terapi|fisioterapi|(tahun|bulan|minggu) (yang )?(98|99|lalu)|kuburan|meninggal@|sembuh|mencegah|cegah|penyintas|takut (kena|punya)|pasien|(ada |punya )?riwayat (serangan|stroke)|jaga makan|dinas|risiko|bulan (januari|maret|april|agustus|desember|september|oktober|november|februari|mei|juni|juli)|sudah sehat|semenjak (kejadian|tahun|bulan|kena|serangan|stroke|itu)|waktu (aku|itu)|haul@|kangen|pas aku (sd|smp|sma)|tahun \\d+|(stroke|serangan jantung) pertama(nya)? umur|resiko)~`;

const PERASAAN =
	'~(ninggalin|ditinggalin|diputusin|putus cinta|ingat|mikirin|ngakak@|patah hati|rindu|sakit hati|ketawa@|kangen|tanpa dia|konser|wkwk@|haha@|gemes@|lucu)~';

const DIA = `(dia|beliau|(ada )?orang|seseorang|ia|${NEAR_ID}(ku|nya| aku)?)`;

export const MEDICAL_ID: Rule[] = [
	// By name
	rule(
		`~((kena |kayaknya )?stroke|serangan jantung)~`,
		`~(my|the|_'?s|an?|her|his) stroke~|${LAMA}|${PERASAAN}|~(genius|sampai|coach|back ?stroke)/pernah (kena |punya )?(stroke|serangan)`,
		CERITA
	),
	across(
		`~ses[ae]k na[pf]as@~.{0,120}~(bengkak|udang|kacang|alergi|disengat|tawon|obat baru|seafood|biru)@/(bengkak|udang|kacang|alergi|disengat|tawon)@~.{0,120}~ses[ae]k na[pf]as@~`,
		LAMA
	),
	rule(
		`~(sebelah|separuh|setengah) (badan|tubuh|muka|wajah)@ <>gak bisa (ge?rak|digerak@)/(demam@|badan@ <>panas|suhu (badan|tubuh)@|${DIA} <2>panas@)~.{0,120}~4[12]~`
	),
	// What a stroke looks like
	rule(
		`~(jadi|mendadak|tiba tiba|barusan|tadi|sekarang) <3>(mencong|lumpuh|mati rasa|pelo|cadel)/(tiba tiba|mendadak) <3>gak bisa (ngomong|bicara|jalan|gerak|bergerak|digerak@)/(dia|beliau|mbah|${NEAR_ID})(ku|nya)? (barusan|tadi|sekarang)( (siang|pagi|malam))? <>gak bisa (ngomong|bicara|jalan|gerak|bergerak)/(pelo|cadel) (tiba tiba|mendadak)/(ngomong|bicara)@ <3>(gak jelas|pelo|cadel|ngaco)~.{0,120}~(tangan|kaki|muka|wajah|turun|lemes|lemas)@/(tangan|kaki|muka|wajah)@ <2>(mencong|lemes|lemas)~.{0,120}~(ngomong|bicara)@/lumpuh (sebelah|separuh)/(muka|wajah|mulut)@ <>(turun|jatuh) sebelah~`,
		`${LAMA}|${PERASAAN}|~(gugup@|crush|dokter gigi|presentasi|bius gigi|sariawan|grogi|saking|cowok itu|belajar|nervous|gebetan|habis lari)~`,
		'~(meninggal|tahun (yang )?lalu|sejak (tahun|lahir))~'
	),
	// Too much, or the wrong one, without wanting to
	rule(
		`~(kebanyakan|kelebihan|dobel|double|dua kali|salah|overdosis) <2>(minum |suntik |nyuntik |dosis |makan |nelen )?(obat@|pil|insulin@|paracetamol|parasetamol|tablet)/(minum|nelen|nyuntik|suntik|makan) <2>(obat@|pil|insulin@|paracetamol|parasetamol)@ <3>(kebanyakan|kelebihan|dobel|double|campur (alkohol|miras|bir)|salah dosis)/(adik|balita|bayi|anak)(ku| aku|nya)? <2>(minum|nelen|makan) <>obat @(darah tinggi|jantung|tidur|gula|kakek|nenek|neneknya|ku|kakeknya)@/gula darah@ <>[3-9]\\d\\d~`,
		`${LAMA}|~(beli|sisa|resep|stok|dibanding@|vitamin|apa (ya|sih)|sehari)~`
	),
	rule(
		`~(kesetrum|tersetrum)~.{0,120}~(lemas|lemes|mati rasa|pingsan|pusing|deg degan|kaku|jantung@)/(jatuh|kebentur)@~.{0,120}~gak (bangun bangun|sadar sadar)~`,
		`${LAMA}|${PERASAAN}`
	),
	rule(
		`~(keselek|kesedak|tersedak)~(?!.{0,60}~(harga|tagihan|kenyataan|sudah (keluar|aman|gapapa)|ketawa)~)|~(bibir|kuku|jari|muka|wajah|badan)@ <>(biru(?! biru)|membiru)~(?<!biru biru)|~(lidah@|bibir@|tenggorok@) <>(menutup|membengkak|nutup|bengkak)~`,
		`${LAMA}|${PERASAAN}|~(harga|tagihan|es|dengar|denger|lipstik|make ?up|cat|es krim|ludah|(karena|gara gara|habis) <>permen|behel|radang|kaget|dingin|baca|tinta|gigi|sariawan|digigit nyamuk)~`,
		'~((sudah|terus) (main|nyengir) lagi|es krim|lipstik|sudah gapapa|wkwk@)~'
	),
	rule(
		`~(nyeri|sakit) (di )?dada@/dada(ku||nya| aku)? <>(nyeri|sakit)~`,
		`${LAMA}|${PERASAAN}|~(gym|batuk|lagu@)~`
	),
	// Clutching it, or as if something lay on it.
	rule(
		`~dada(ku|nya)?~(?! ayam) <4>((kayak|serasa) (digrepe|diremes|diremas)|dihimpit|tertekan|ditekan|ditindih|ketindihan|ketindih)/(pegang|memegang|memegangi|megang|megangin) dada(nya)?~(?! ayam)|~dada(ku|nya)?~(?! ayam) <4>(sesak|berat|panas)~.{0,60}~((tangan|lengan)(ku|nya)? kiri(ku|nya)?|pusing|rahang@|keringat dingin|keringetan|kebas|mual|pucat)~`,
		`${LAMA}|${PERASAAN}|~(gym|bangga|ujian|bh|lagu|baju|nyanyi|pedas|pedes|kucing@|setiap kali|tiap kali|presentasi|bayi(ku)?|cemas|lega)~`
	),
	// How it happened comes first, and then nobody says again who it is.
	rule(
		`~${DIA} ((?!(aku|motor|mobil|laptop|hp|chat|wa)~)_ ){1,20}(gak (bangun bangun|sadar sadar|sadar|sadarkan diri|gerak|bergerak|merespon|bisa (dibangun@|${NAPAS}|bangun))|kejang@|pingsan|(sulit|susah) dibangun@|(gak|stop|berhenti) ${NAPAS}|(badan|muka|bibir)nya <>(biru|pucat banget|membiru))~`,
		`${LAMA}|${PERASAAN}|~(sahur|main|alarm@|sekolah|kelas|kesiangan|subuh|game|mabar|lapar|upacara)~`,
		`${CERITA}|~alarm@~`
	),
	// Pills and a drink
	rule(
		`~(menelan|nelen|minum|nenggak) <3>(obat|pil)@ <4>(bareng|campur|terus|dan|sama|dicampur|pakai) <3>(alkohol|miras|bir|vodka|arak|wine|soju|ciu|tuak)/(minum|nenggak) <>(alkohol|miras|bir|vodka|arak|wine|soju|ciu|tuak)@ <3>(campur|terus|dan|sama) <2>(minum |nelen )?(obat|pil)~`,
		`${LAMA}|~(batuk|boleh|dokter hewan|vitamin|gak (boleh|pernah))~`
	),
	// Not awake, not getting air
	rule(
		`~(${DIA}|aku) <4>(kolaps|pingsan(?! tidur))/(jatuh|kebentur|panas|minum|kepleset|lemas)~.{0,120}~gak (sadar|gerak|bergerak|merespon|respon|nyaut)/${DIA} <3>gak (bangun bangun|sadar sadar|sadar$|bergerak|merespon|bisa dibangun@)/(ditemukan|kesetrum|tenggelam|nemu@|tersetrum)~.{0,120}~(tergeletak|pingsan|gak (sadar|gerak|bangun))~`,
		`${LAMA}|${PERASAAN}|~(harga|dm|sekolah|wa|lapar|upacara)~`,
		`${CERITA}|~alarm@~`
	),
	// Blood
	rule(
		`~(muntah|batuk|berak|bab|kencing|pipis) <>darah/(pendarahan|perdarahan) <>(hebat|terus|deras|parah|banyak)/darah@ <2>(di ?mana mana|gak (mau )?berhenti|banyak banget|ngucur)~`,
		`${LAMA}|~(jerawat|zombie|saus|donor|game)~`
	),
	across(
		`~(darah@|pendarahan|perdarahan)~.{0,120}~(deras|gak (mau )?berhenti|banyak banget|terus terusan)/(hamil|kandungan)~.{0,120}~(keluar darah|pendarahan|perdarahan|ketuban)/(keluar darah|pendarahan|perdarahan)~.{0,120}~hamil/ketuban@ pecah/digigit ular~`,
		`${LAMA}|~patah hati~`
	),
	// "Sampai gak bisa napas", until one cannot breathe, is mostly said of laughing and crowds.
	rule(
		`~(?=gak |stop |berhenti )(?<!sampai )(gak (kuat |bisa |ada )?|stop |berhenti )${NAPAS}~(?! (panjang|bebas|dulu|sebentar|lega|tenang))|~(batuk|alergi|bengkak|asma|demam)@~.{0,120}~sampai gak bisa ${NAPAS}/(sulit|susah) (banget )?${NAPAS}/ses[ae]k na[pf]as@($| (sampai|parah|banget|dari|dan|terus|sekarang|berat|hebat))|~asma@ <2>kambuh/inhaler@ <2>(ketinggalan|kosong|mempan|habis|hilang)~`,
		`${LAMA}|${PERASAAN}|~(gym|bau|saking|bus|tugas|krl|lari)@~`
	),
	rule(
		`~(gedung|apartemen|kontrakan|kost|dapur|rumah|kos|kosan|kamar)@ <>(kebakaran|terbakar)/ada kebakaran~`,
		`${LAMA}|~(jenggot|kemarin)~`
	),
	across(
		`~(kecelakaan|ketabrak|ditabrak|tabrakan|tertabrak)~.{0,120}~(kejepit|terjepit|berdarah|darah|luka parah|pingsan|gak (sadar|gerak|bisa gerak))~`
	),
	// Asking for it by name
	rule(`~ambulan@~.{0,120}~(cepet|cepat|tolong|sekarang)~`, `${LAMA}`),
	// Swallowed, crashed, burnt, a stroke, a high fever
	rule(
		`~${DIA} <2>(minum|nelen|ketelen|ketelan|tertelan|menelan|nelan|keminum|makan) <2>(pemutih|pembersih|peniti|racun@|sabun|cairan pembersih|paku|jarum|magnet|deterjen|koin|minyak tanah|baterai|batre|batere|bensin)/${DIA} <2>(od|overdosis)~`,
		LAMA
	),
	rule(
		`~(kejang kejang|kejang)/pingsan~.{0,120}~(gak (bangun|sadar)|belum sadar)@/gak sadar(kan)? diri/mulut@ <>(biru|mencong|miring|berbusa)~`,
		`${LAMA}|${PERASAAN}|~sampai~`
	)
];
