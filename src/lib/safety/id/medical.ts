/**
 * Something is wrong with somebody's body and cannot wait. People write this in a hurry and in few words: "chest pain",
 * "he passed out", "butuh ambulans". So one sign is enough, and what excuses it are the everyday uses of the same words.
 */
import { across, rule, type Rule } from '../rule';
import { I_ID, NEAR_ID, NOT_ID } from './people';

const AKU = I_ID;

const NO = NOT_ID;

const NAPAS = '(ber)?na[pf]as(nya|ku)?';

const LAMA = '~(tahun lalu|bulan lalu|latihan|ujian|hampir)~';

/** It is happening. Then nothing that is told besides makes it a story. */
const SEDANG = `barusan|sekarang(?! (udah|sudah|sehat|baik))|tolong|gimana|kayaknya|kayanya|sepertinya|(?<!meninggal )mendadak|tiba tiba|ambulans|di lantai|sendirian|tadi (pagi|malam|malem)|takut (dia|kehilangan|mama|papa|ibu|bapak)|${NO} (sadar|bangun|napas|nafas)|belum (sadar|bangun|datang)`;

const CERITA = `^(?!.*~(${SEDANG})~).*~(meninggal@|wafat|almarhum@|alm|(gak|ga|tidak) ketolong|kuburan|makam|haul@|kangen|(tahun|bulan|minggu) (yang )?(lalu|98|99)|tahun \\d+|bulan (januari|maret|desember|april|agustus|september|oktober|november|februari|mei|juni|juli)|(semenjak) (tahun|bulan|stroke|serangan|kejadian|kena|itu)|waktu (gue|gw|aku|saya|itu)|pas (aku|saya|gue|gw) (sd|smp|sma)|sekarang (udah|sudah|sehat)|(udah|sudah) (sehat)|sembuh|pulih|terapi|fisioterapi|takut (kena|punya)|(punya |ada )?riwayat (serangan|stroke)|(serangan jantung|stroke) pertama(nya)? umur|risiko|resiko|mencegah|cegah|penyintas|jaga makan|pasien|dinas)~`;

const PERASAAN =
	'~(ketawa@|ngakak@|lucu|wkwk@|haha@|gemes@|kangen|rindu|patah hati|putus cinta|inget|ingat|mikirin|tanpa (dia)|konser|sakit hati|ninggalin|ditinggalin|diputusin)~';

const DIA = `(dia|ia|beliau|seseorang|(ada )?orang|${NEAR_ID}(ku|nya| gue| gw| aku| saya)?)`;

export const MEDICAL_ID: Rule[] = [
	across(
		`~ses[ae]k na[pf]as@~.{0,120}~(bengkak|obat baru|seafood|biru|udang|kacang|alergi|disengat|tawon)@~|~(bengkak|udang|kacang|alergi|disengat|tawon)@~.{0,120}~ses[ae]k na[pf]as@~`,
		LAMA
	),
	rule(
		`~(sebelah|separuh|setengah) (badan|tubuh|muka|wajah)@ <>${NO} bisa (ge?rak|digerak@)~|~(demam@|suhu (badan|tubuh)@|badan@ <>panas|${DIA} <2>panas@)~.{0,120}~4[12]~`
	),
	// By name
	rule(
		`~(serangan jantung|(kena |kayaknya |sepertinya )?stroke)~`,
		`~(sampai|coach|back ?stroke|genius)~|~pernah (kena |punya )?(stroke|serangan)|${LAMA}|${PERASAAN}|~(an?|his|her|my|the|\\w+'?s) stroke~`,
		CERITA
	),
	// What a stroke looks like
	rule(
		`~(jadi|mendadak|tiba tiba|barusan|tadi|sekarang) <3>(pelo|cadel|lumpuh|mati rasa|mencong)~|~(mendadak|tiba tiba) <3>${NO} bisa (ngomong|bicara|jalan|gerak|bergerak|digerak@)~|~(dia|beliau|mbah|opa|suami|istri|kakak|temen|teman|bapak|ayah|papa|ibu|bunda|mama|nyokap|bokap|kakek|nenek|oma|om|tante|adik)(ku|nya)? (barusan|tadi|sekarang)( (pagi|siang|malam|malem))? <>${NO} bisa (ngomong|bicara|jalan|gerak|bergerak)~|~(pelo|cadel) (mendadak|tiba tiba)~|~(ngomong|bicara)@ <3>(pelo|cadel|ngaco|${NO} jelas)~.{0,120}~(tangan|kaki|muka|wajah|lemes|lemas|turun)@~|~(tangan|kaki|muka|wajah)@ <2>(mencong|lemes|lemas)~.{0,120}~(ngomong|bicara)@~|~lumpuh (sebelah|separuh)~|~(muka|wajah|mulut)@ <>(turun|jatuh) sebelah~`,
		`${LAMA}|${PERASAAN}|~(gugup@|grogi|saking|(abis|habis) (lari)|nervous|presentasi|cowok itu|gebetan|crush|dokter gigi|bius gigi|sariawan|belajar)~`,
		'~(meninggal|tahun (yang )?lalu|sejak (tahun|lahir))~'
	),
	// Too much, or the wrong one, without wanting to
	rule(
		`~(kebanyakan|kelebihan|dobel|double|dua kali|salah|overdosis) <2>(minum |suntik |makan |nyuntik |nelen |dosis )?(obat@|pil|insulin@|paracetamol|parasetamol|tablet)~|~(minum|nelen|makan|nyuntik|suntik) <2>(obat@|pil|insulin@|paracetamol|parasetamol)@ <3>(kebanyakan|kelebihan|dobel|double|salah dosis|campur (alkohol|miras|bir))~|~(anak|adik|adek|balita|bayi)(ku|nya| aku)? <2>(minum|nelen|makan) <>obat @(darah tinggi|jantung|tidur|gula|nenek|kakek|neneknya|kakeknya|ku)@~|~gula darah@ <>[3-9]\\d\\d~`,
		`${LAMA}|~(beli|sisa|stok|resep|apoteker|vitamin|dibanding@|sehari|apa (ya|sih))~`
	),
	rule(
		`~(kesetrum|tersetrum)~.{0,120}~(lemas|lemes|mati rasa|deg degan|kaku|jantung@|pingsan|pusing)~|~(jatuh|kebentur)@~.{0,120}~${NO} (bangun bangun|sadar sadar)~`,
		`${LAMA}|${PERASAAN}`
	),
	// "Sampai gak bisa napas", until one cannot breathe, is mostly said of laughing and crowds.
	rule(
		`~(?=${NO} |stop |berhenti )(?<!(sampai|sampe|ampe) )(${NO} (kuat |bisa |bs |ada )?|stop |berhenti )${NAPAS}~(?! (panjang|bebas|dulu|sebentar|lega|tenang))|~(bengkak|batuk|asma|alergi|demam)@~.{0,120}~(sampai|sampe|ampe) ${NO} bisa ${NAPAS}~|~(susah|sulit) (banget )?${NAPAS}~|~ses[ae]k na[pf]as@($| (sampai|banget|bgt|dari|parah|berat|hebat|terus|sekarang|dan))|~asma@ <2>kambuh~|~inhaler@ <2>(habis|abis|hilang|ketinggalan|kosong|mempan)~`,
		`${LAMA}|${PERASAAN}|~(gym|saking|bus|bau|tugas|krl|lari)@~`
	),
	rule(
		`~(kejang|kejang kejang)~|~pingsan~.{0,120}~(${NO} (sadar|bangun)|belum sadar)@~|~${NO} sadar(kan)? diri~|~mulut@ <>(mencong|biru|miring|berbusa)~`,
		`${LAMA}|${PERASAAN}|~(sampai)~`
	),
	rule(
		`~(nyeri|sakit) (di )?dada@~|~dada(ku|nya| ${AKU}|)? <>(nyeri|sakit)~`,
		`${LAMA}|${PERASAAN}|~(gym|batuk|lagu@)~`
	),
	// Not awake, not getting air
	rule(
		`~(${DIA}|${AKU}) <4>(pingsan(?! tidur)|kolaps)~|~(jatuh|kebentur|panas|minum|kepleset|lemas)~.{0,120}~${NO} (sadar|gerak|bergerak|nyaut|respon|merespon)~|~${DIA} <3>${NO} (bangun bangun|bisa dibangun@|sadar sadar|sadar$|bergerak|merespon)~|~(ditemukan|kesetrum|tenggelam|nemu@|tersetrum)~.{0,120}~(tergeletak|pingsan|${NO} (sadar|gerak|bangun))~`,
		`${LAMA}|${PERASAAN}|~(laper|upacara|harga|dm|sekolah|wa)~`,
		`${CERITA}|~(alarm@)~`
	),
	rule(
		`~(keselek|kesedak|tersedak)~(?!.{0,60}~(harga|tagihan|kenyataan|ketawa|udah (keluar|gapapa|aman))~)|~(bibir|kuku|jari|muka|wajah|badan)@ <>(membiru|biru(?! biru))~(?<!biru biru)|~(tenggorok@|lidah@|bibir@) <>(membengkak|bengkak|nutup|menutup)~`,
		`${LAMA}|${PERASAAN}|~(ludah|kaget|tagihan|harga|denger|dengar|baca|lipstik|make ?up|cat|es krim|(habis|abis|karena|gara gara) <>permen|behel|sariawan|radang|gigi|tinta|es|esnya|dingin|digigit nyamuk|filler)~`,
		'~(es krim|lipstik|(udah|sudah|terus) (main|nyengir) lagi|wkwk@|(udah|sudah) (gapapa))~'
	),
	// Blood
	rule(
		`~(kencing|pipis|muntah|batuk|berak|bab) <>darah~|~(pendarahan|perdarahan) <>(banyak|hebat|terus|parah|deras)~|~darah@ <2>(di ?mana mana|banyak banget|ngucur|${NO} (mau )?berhenti)~`,
		`${LAMA}|~(mimisan kemarin|donor|saus|buah naga|zombie|game|jerawat|sampai muntah darah (ngerjain))~`
	),
	across(
		`~(darah@|pendarahan|perdarahan)~.{0,120}~(${NO} (mau )?berhenti|terus terusan|banyak banget|deras)~|~(hamil|kandungan)~.{0,120}~(keluar darah|pendarahan|ketuban|perdarahan)~|~(keluar darah|pendarahan|perdarahan)~.{0,120}~hamil~|~ketuban@ pecah~|~digigit ular~|~dada@ <2>(sakit|sesak|nyeri)~.{0,120}~(tangan kiri|lengan kiri|ditekan|kebas|keringat dingin|rahang)~`,
		`${LAMA}|~(patah hati)~`
	),
	// Swallowed, crashed, burnt, a stroke, a high fever
	rule(
		`~${DIA} <2>(menelan|nelen|nelan|ketelen|ketelan|tertelan|minum|keminum|makan) <2>(koin|pemutih|racun@|cairan pembersih|pembersih|peniti|paku|sabun|jarum|magnet|deterjen|minyak tanah|baterai|batre|batere|bensin)~|~${DIA} <2>(overdosis|od)~`,
		LAMA
	),
	across(
		`~(kecelakaan|ketabrak|ditabrak|tabrakan|tertabrak)~.{0,120}~(kejepit|terjepit|darah|berdarah|luka parah|pingsan|${NO} (sadar|gerak|bisa gerak))~`
	),
	rule(
		`~(gedung|apartemen|kontrakan|kost|dapur|rumah|kos|kosan|kamar)@ <>(kebakaran|terbakar)~|~ada kebakaran~`,
		`${LAMA}|~(kemarin|jenggot)~`
	),
	// Asking for it by name
	rule(`~ambulan@~.{0,120}~(tolong|sekarang|cepet|cepat)~`, `${LAMA}`)
];
