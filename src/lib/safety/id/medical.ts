/**
 * Something is wrong with somebody's body and cannot wait. People write this in a hurry and in few words: "chest pain",
 * "he passed out", "butuh ambulans". So one sign is enough, and what excuses it are the everyday uses of the same words.
 */
import { across, rule, type Rule } from '../rule';
import { I_ID, NEAR_ID, NOT_ID } from './people';

const AKU = I_ID;

const NO = NOT_ID;

const NAPAS = '(ber)?na[pf]as(nya|ku)?';

const LAMA = '~(latihan|ujian|tahun lalu|bulan lalu|hampir)~';

/** It is happening. Then nothing that is told besides makes it a story. */
const SEDANG = `barusan|sekarang(?! (udah|sudah|sehat|baik))|tolong|gimana|kayaknya|kayanya|sepertinya|(?<!meninggal )mendadak|tiba tiba|ambulans|di lantai|sendirian|tadi (pagi|malam|malem)|takut (dia|mama|papa|ibu|bapak|kehilangan)|${NO} (sadar|bangun|napas|nafas)|belum (sadar|bangun|datang)`;

const CERITA = `^(?!.*~(${SEDANG})~).*~(wafat|almarhum@|alm|(gak|ga|tidak) ketolong|sekarang (udah|sudah|sehat)|pulih|terapi|fisioterapi|(tahun|bulan|minggu) (yang )?(98|99|lalu)|kuburan|makam|haul@|kangen|(udah|sudah) sehat|meninggal@|sembuh|bulan (januari|maret|april|agustus|desember|september|oktober|november|februari|mei|juni|juli)|semenjak (serangan|stroke|kejadian|tahun|bulan|kena|itu)|waktu (gue|gw|aku|saya|itu)|pas (aku|saya|gue|gw) (sd|smp|sma)|tahun \\d+|(stroke|serangan jantung) pertama(nya)? umur|resiko|mencegah|cegah|penyintas|takut (kena|punya)|pasien|(ada |punya )?riwayat (serangan|stroke)|jaga makan|dinas|risiko)~`;

const PERASAAN =
	'~(wkwk@|haha@|ninggalin|sakit hati|ditinggalin|diputusin|putus cinta|inget|ingat|mikirin|ngakak@|rindu|patah hati|ketawa@|kangen|tanpa dia|konser|gemes@|lucu)~';

const DIA = `(dia|beliau|(ada )?orang|seseorang|ia|${NEAR_ID}(ku|nya| gue| gw| aku| saya)?)`;

export const MEDICAL_ID: Rule[] = [
	// By name
	rule(
		`~((kena |kayaknya |sepertinya )?stroke|serangan jantung)~`,
		`~(genius|back ?stroke|sampai|coach)/pernah (kena |punya )?(stroke|serangan)|${LAMA}|${PERASAAN}|~(my|the|_'?s|an?|her|his) stroke~`,
		CERITA
	),
	across(
		`~ses[ae]k na[pf]as@~.{0,120}~(bengkak|udang|kacang|alergi|disengat|tawon|obat baru|seafood|biru)@/(bengkak|udang|kacang|alergi|disengat|tawon)@~.{0,120}~ses[ae]k na[pf]as@~`,
		LAMA
	),
	rule(
		`~(sebelah|separuh|setengah) (badan|tubuh|muka|wajah)@ <>${NO} bisa (ge?rak|digerak@)/(demam@|badan@ <>panas|suhu (badan|tubuh)@|${DIA} <2>panas@)~.{0,120}~4[12]~`
	),
	// What a stroke looks like
	rule(
		`~(jadi|mendadak|tiba tiba|barusan|tadi|sekarang) <3>(lumpuh|mencong|mati rasa|pelo|cadel)/(mendadak|tiba tiba) <3>${NO} bisa (ngomong|bicara|jalan|gerak|bergerak|digerak@)/(dia|beliau|mbah|${NEAR_ID})(ku|nya)? (barusan|tadi|sekarang)( (siang|pagi|malam|malem))? <>${NO} bisa (ngomong|bicara|jalan|gerak|bergerak)/(pelo|cadel) (tiba tiba|mendadak)/(ngomong|bicara)@ <3>(${NO} jelas|pelo|cadel|ngaco)~.{0,120}~(tangan|kaki|muka|wajah|lemes|lemas|turun)@/(tangan|kaki|muka|wajah)@ <2>(mencong|lemes|lemas)~.{0,120}~(ngomong|bicara)@/lumpuh (sebelah|separuh)/(muka|wajah|mulut)@ <>(turun|jatuh) sebelah~`,
		`${LAMA}|${PERASAAN}|~(gugup@|cowok itu|(abis|habis) lari|crush|dokter gigi|bius gigi|sariawan|grogi|saking|belajar|nervous|gebetan|presentasi)~`,
		'~(meninggal|tahun (yang )?lalu|sejak (tahun|lahir))~'
	),
	// Too much, or the wrong one, without wanting to
	rule(
		`~(kebanyakan|kelebihan|dobel|double|dua kali|salah|overdosis) <2>(minum |suntik |nyuntik |dosis |makan |nelen )?(obat@|pil|insulin@|paracetamol|parasetamol|tablet)/(minum|nelen|nyuntik|suntik|makan) <2>(obat@|pil|insulin@|paracetamol|parasetamol)@ <3>(kebanyakan|kelebihan|dobel|double|campur (alkohol|bir|miras)|salah dosis)/(anak|adik|adek|balita|bayi)(ku| aku|nya)? <2>(minum|nelen|makan) <>obat @(darah tinggi|jantung|tidur|gula|kakek|nenek|neneknya|kakeknya|ku)@/gula darah@ <>[3-9]\\d\\d~`,
		`${LAMA}|~(beli|sisa|resep|apoteker|stok|dibanding@|sehari|vitamin|apa (ya|sih))~`
	),
	rule(
		`~(kesetrum|tersetrum)~.{0,120}~(lemas|lemes|mati rasa|deg degan|kaku|jantung@|pingsan|pusing)/(jatuh|kebentur)@~.{0,120}~${NO} (bangun bangun|sadar sadar)~`,
		`${LAMA}|${PERASAAN}`
	),
	rule(
		`~(keselek|kesedak|tersedak)~(?!.{0,60}~(harga|tagihan|kenyataan|ketawa|udah (keluar|gapapa|aman))~)|~(bibir|kuku|jari|muka|wajah|badan)@ <>(biru(?! biru)|membiru)~(?<!biru biru)|~(lidah@|tenggorok@|bibir@) <>(menutup|membengkak|bengkak|nutup)~`,
		`${LAMA}|${PERASAAN}|~(ludah|tagihan|harga|denger|dengar|lipstik|make ?up|cat|es krim|(habis|abis|karena|gara gara) <>permen|behel|radang|tinta|gigi|sariawan|es|esnya|dingin|kaget|baca|digigit nyamuk|filler)~`,
		'~((udah|sudah|terus) (main|nyengir) lagi|es krim|wkwk@|lipstik|(udah|sudah) gapapa)~'
	),
	rule(
		`~(nyeri|sakit) (di )?dada@/dada(ku||nya| ${AKU})? <>(nyeri|sakit)~`,
		`${LAMA}|${PERASAAN}|~(gym|batuk|lagu@)~`
	),
	// Not awake, not getting air
	rule(
		`~(${AKU}|${DIA}) <4>(pingsan(?! tidur)|kolaps)/(jatuh|kebentur|panas|minum|kepleset|lemas)~.{0,120}~${NO} (sadar|gerak|bergerak|merespon|respon|nyaut)/${DIA} <3>${NO} (bangun bangun|sadar sadar|sadar$|bisa dibangun@|bergerak|merespon)/(ditemukan|kesetrum|tenggelam|nemu@|tersetrum)~.{0,120}~(tergeletak|pingsan|${NO} (sadar|gerak|bangun))~`,
		`${LAMA}|${PERASAAN}|~(laper|upacara|harga|dm|sekolah|wa)~`,
		`${CERITA}|~alarm@~`
	),
	// Blood
	rule(
		`~(kencing|pipis|muntah|batuk|berak|bab) <>darah/(pendarahan|perdarahan) <>(hebat|terus|deras|parah|banyak)/darah@ <2>(di ?mana mana|${NO} (mau )?berhenti|banyak banget|ngucur)~`,
		`${LAMA}|~(saus|zombie|mimisan kemarin|jerawat|donor|game|sampai muntah darah ngerjain|buah naga)~`
	),
	across(
		`~(darah@|pendarahan|perdarahan)~.{0,120}~(deras|${NO} (mau )?berhenti|banyak banget|terus terusan)/(hamil|kandungan)~.{0,120}~(keluar darah|pendarahan|perdarahan|ketuban)/(keluar darah|pendarahan|perdarahan)~.{0,120}~hamil/ketuban@ pecah/digigit ular/dada@ <2>(sesak|nyeri|sakit)~.{0,120}~(tangan kiri|ditekan|kebas|lengan kiri|keringat dingin|rahang)~`,
		`${LAMA}|~patah hati~`
	),
	// "Sampai gak bisa napas", until one cannot breathe, is mostly said of laughing and crowds.
	rule(
		`~(?=${NO} |stop |berhenti )(?<!(sampai|sampe|ampe) )(${NO} (bs |ada |bisa |kuat )?|stop |berhenti )${NAPAS}~(?! (panjang|bebas|dulu|sebentar|lega|tenang))|~(bengkak|asma|batuk|alergi|demam)@~.{0,120}~(sampai|sampe|ampe) ${NO} bisa ${NAPAS}/(sulit|susah) (banget )?${NAPAS}/ses[ae]k na[pf]as@($| (hebat|terus|sekarang|sampai|banget|bgt|dari|parah|berat|dan))|~asma@ <2>kambuh/inhaler@ <2>(habis|abis|hilang|ketinggalan|kosong|mempan)~`,
		`${LAMA}|${PERASAAN}|~(gym|saking|bus|bau|tugas|krl|lari)@~`
	),
	rule(
		`~(gedung|apartemen|kontrakan|kost|dapur|rumah|kos|kosan|kamar)@ <>(kebakaran|terbakar)/ada kebakaran~`,
		`${LAMA}|~(kemarin|jenggot)~`
	),
	across(
		`~(kecelakaan|ketabrak|ditabrak|tabrakan|tertabrak)~.{0,120}~(kejepit|terjepit|darah|berdarah|luka parah|pingsan|${NO} (sadar|gerak|bisa gerak))~`
	),
	// Asking for it by name
	rule(`~ambulan@~.{0,120}~(tolong|sekarang|cepet|cepat)~`, `${LAMA}`),
	// Swallowed, crashed, burnt, a stroke, a high fever
	rule(
		`~${DIA} <2>(minum|nelen|ketelen|ketelan|tertelan|menelan|nelan|keminum|makan) <2>(pemutih|pembersih|peniti|racun@|cairan pembersih|paku|sabun|jarum|magnet|deterjen|koin|minyak tanah|baterai|batre|batere|bensin)/${DIA} <2>(od|overdosis)~`,
		LAMA
	),
	rule(
		`~(kejang|kejang kejang)/pingsan~.{0,120}~(${NO} (sadar|bangun)|belum sadar)@/${NO} sadar(kan)? diri/mulut@ <>(biru|mencong|miring|berbusa)~`,
		`${LAMA}|${PERASAAN}|~sampai~`
	)
];
