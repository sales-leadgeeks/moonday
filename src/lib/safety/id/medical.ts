/**
 * Something is wrong with somebody's body and cannot wait. People write this in a hurry and in few words: "chest pain",
 * "he passed out", "butuh ambulans". So one sign is enough, and what excuses it are the everyday uses of the same words.
 */
import { across, rule, type Rule } from '../rule';
import { I_ID, NEAR_ID, NOT_ID } from './people';

const AKU = I_ID;

const NO = NOT_ID;

const NAPAS = '(ber)?na[pf]as(nya|ku)?';

const LAMA =
	'~(tahun lalu|bulan lalu|waktu kecil|latihan|pelatihan|materi|ujian|asuransi|hampir|nyaris|kayak mau|serasa)~';

/** It is happening. Then nothing that is told besides makes it a story. */
const SEDANG = `barusan|sekarang(?! (udah|sudah|sehat|baik))|tolong|gimana|kayaknya|kayanya|sepertinya|(?<!meninggal )mendadak|tiba tiba|ambulans|di lantai|sendirian|tadi (pagi|malam|malem)|takut (dia|kehilangan|papa|mama|bapak|ibu)|${NO} (sadar|bangun|napas|nafas)|belum (sadar|bangun|datang)`;

const CERITA = `^(?!.*~(${SEDANG})~).*~(meninggal@|wafat|almarhum@|alm|(ga|gak|nggak|tidak) ketolong|kuburan|makam|haul@|kangen|(tahun|bulan|minggu) (yang )?(lalu|kemarin|98|99)|tahun \\d+|bulan (januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)|(sejak|semenjak) (itu|stroke|serangan|kena|tahun|bulan|kejadian)|waktu (aku|saya|gue|gw|itu)|pas (aku|saya|gue|gw) (umur|kecil|sd|smp|sma)|sekarang (udah|sudah|sehat|baik)|(udah|sudah) (sehat|sembuh|pulih|di rumah|lebih baik|membaik|sadar)|sembuh|pulih|terapi|fisioterapi|takut (kena|punya|terkena)|(punya |ada )?riwayat (serangan|stroke|penyakit)|(serangan jantung|stroke) pertama(nya)? umur|risiko|resiko|mencegah|cegah|penyintas|jaga makan|pasien|dinas)~`;

const PERASAAN =
	'~(ketawa@|ngakak@|lucu|wkwk@|haha@|gemes@|kangen|rindu|patah hati|putus cinta|inget|ingat|mikirin|tanpa (kamu|dia)|konser|sakit hati|ninggalin|ditinggalin|diputusin)~';

const DIA = `(dia|ia|beliau|seseorang|(ada )?orang|${NEAR_ID}(ku|nya| aku| saya| gue| gw)?)`;

export const MEDICAL_ID: Rule[] = [
	across(
		`~ses[ae]k na[pf]as@~.{0,120}~(bengkak|biru|udang|kacang|alergi|seafood|disengat|tawon|obat baru)@~|~(bengkak|udang|kacang|alergi|disengat|tawon)@~.{0,120}~ses[ae]k na[pf]as@~`,
		LAMA
	),
	// By name
	rule(
		`~(serangan jantung|(kena |kayaknya |sepertinya )?stroke)~`,
		`${LAMA}|${PERASAAN}|~pernah (kena |punya )?(stroke|serangan)|~(an?|his|her|my|the|\\w+'?s) stroke~|~(kaget|jantungan|liat harga|lihat harga|sampe|sampai|konten|senam|support group|swim@|coach|butterfly|back ?stroke|breast ?stroke|brush@|genius|luck|midnight|keyboard|exam)~`,
		CERITA
	),
	// What a stroke looks like
	rule(
		`~(mendadak|tiba tiba|barusan|tadi|sekarang|jadi) <3>(pelo|cadel|lumpuh|mati rasa|mencong)~|~(mendadak|tiba tiba) <3>${NO} bisa (ngomong|bicara|jalan|gerak|bergerak|digerak@)~|~(ayah|bapak|bokap|papa|ibu|bunda|mama|nyokap|suami|istri|kakek|nenek|mbah|opa|oma|om|tante|adik|kakak|temen|teman|dia|beliau)(ku|nya)? (barusan|tadi|sekarang)( (pagi|siang|malam|malem))? <>${NO} bisa (ngomong|bicara|jalan|gerak|bergerak)~|~(pelo|cadel) (mendadak|tiba tiba)~|~(ngomong|bicara)@ <3>(pelo|cadel|ngaco|${NO} jelas)~.{0,120}~(tangan|muka|wajah|kaki|lemes|lemas|turun)@~|~(tangan|kaki|muka|wajah)@ <2>(lemes|lemas|mencong)~.{0,120}~(ngomong|bicara)@~|~lumpuh (sebelah|separuh)~|~(muka|wajah|mulut)@ <>(turun|jatuh) sebelah~`,
		`${LAMA}|${PERASAAN}|~(gugup@|grogi|saking|(abis|habis) (lari|olahraga|nge ?gym|senam)|nervous|presentasi|cowok itu|gebetan|crush|dokter gigi|bius gigi|sariawan|belajar)~`,
		'~(meninggal|tahun (yang )?lalu|sejak (tahun|kecil|lahir))~'
	),
	// Too much, or the wrong one, without wanting to
	rule(
		`~(kebanyakan|kelebihan|dobel|double|dua kali|salah|overdosis) <2>(minum |nyuntik |suntik |makan |nelen |dosis )?(obat@|pil|insulin@|paracetamol|parasetamol|tablet)~|~(minum|nyuntik|suntik|nelen|makan) <2>(obat@|pil|insulin@|paracetamol|parasetamol)@ <3>(kebanyakan|kelebihan|dobel|double|salah dosis|campur (alkohol|miras|bir))~|~(anak|adik|adek|balita|bayi)(ku|nya| aku)? <2>(makan|minum|nelen) <>obat @(darah tinggi|jantung|tidur|gula|nenek|kakek|kakeknya|neneknya|ku)@~|~gula darah@ <>[3-9]\\d\\d~`,
		`${LAMA}|~(beli|sisa|stok|resep|apoteker|vitamin|dibanding@|sehari|apa (ya|sih))~`
	),
	rule(
		`~(kesetrum|tersetrum)~.{0,120}~(jantung@|deg degan|pusing|lemes|lemas|mati rasa|pingsan|kaku)~|~(jatuh|kebentur)@~.{0,120}~${NO} (bangun bangun|sadar sadar)~`,
		`${LAMA}|${PERASAAN}`
	),
	// "Sampai gak bisa napas", until one cannot breathe, is mostly said of laughing and crowds.
	rule(
		`~(?=${NO} |stop |berhenti )(?<!(sampai|sampe|ampe) )(${NO} (bisa |bs |kuat |ada )?|stop |berhenti )${NAPAS}~(?! (lega|tenang|bebas|dulu|sebentar|panjang))|~(batuk|asma|alergi|bengkak|demam)@~.{0,120}~(sampai|sampe|ampe) ${NO} bisa ${NAPAS}~|~(susah|sulit) (banget )?${NAPAS}~|~ses[ae]k na[pf]as@($| (banget|bgt|parah|berat|hebat|terus|sekarang|dan|sampai|dari))|~asma@ <2>kambuh~|~inhaler@ <2>(habis|abis|kosong|mempan|hilang|ketinggalan)~`,
		`${LAMA}|${PERASAAN}|~(baju|celana|korset|masker|tugas|kerjaan|deadline|macet|pilek|hidung|gym|lari|naik tangga|olahraga|maraton|saking|penuh|padat|desak|berdesakan|krl|kereta|bus|angkot|antri|antre|kenyang|kekenyangan|jadwal|rapat|meeting|revisi|numpuk|cucian|bau|kentut|pedes|pedas|ganteng|cantik|idola|bias|pengap|sempit|sumpek|asap|debu|ikan|gurih|enak banget|seru|tegang|adegan|dikejar|dompet|tagihan|cicilan|gaji|libur|kegiatan|sibuk|dikasih|liat|lihat)@~`
	),
	rule(
		`~(kejang|kejang kejang)~|~pingsan~.{0,120}~(${NO} (sadar|bangun)|belum sadar)@~|~${NO} sadar(kan)? diri~|~mulut@ <>(mencong|miring|berbusa|biru)~`,
		`${LAMA}|${PERASAAN}|~(kaget|jantungan|liat harga|lihat harga|sampe|sampai|konten|perawat|pasien|riwayat|pulih|sembuh)~`
	),
	rule(
		`~(nyeri|sakit) (di )?dada@~|~dada(ku|nya| ${AKU}|)? <>(nyeri|sakit)~`,
		`${LAMA}|${PERASAAN}|~(olahraga|gym|push up|batuk|pilek|lagu@|gerd|maag|asam lambung|habis latihan|tato|hati)~`
	),
	// Not awake, not getting air
	rule(
		`~(${DIA}|${AKU}) <4>(pingsan(?! tidur)|kolaps)~|~(jatuh|kepleset|kebentur|minum|panas|lemas)~.{0,120}~${NO} (sadar|respon|merespon|gerak|bergerak|nyaut)~|~${DIA} <3>${NO} (bangun bangun|bisa dibangun@|sadar sadar|sadar$|bergerak|merespon)~|~(kesetrum|tersetrum|tenggelam|ditemukan|nemu@)~.{0,120}~(tergeletak|pingsan|${NO} (sadar|gerak|bangun))~`,
		`${LAMA}|${PERASAAN}|~(kaget|harga|sekolah|alarm|kesiangan|subuh|sahur|males|malas|upacara|chat|wa|telepon|dm|laper|lapar nih)~`,
		`${CERITA}|~(alarm@|kesiangan|sahur)~`
	),
	rule(
		`~(keselek|kesedak|tersedak)~(?!.{0,60}~(harga|tagihan|kenyataan|ketawa|udah (keluar|gapapa|aman))~)|~(bibir|muka|wajah|kuku|jari|badan)@ <>(membiru|biru(?! biru))~(?<!biru biru)|~(tenggorok@|lidah@|bibir@) <>(nutup|menutup|bengkak|membengkak)~`,
		`${LAMA}|${PERASAAN}|~(ludah|kaget|tagihan|harga|denger|dengar|baca|lipstik|make ?up|cat|es krim|(abis|habis|karena|gara gara) <>permen|behel|sariawan|radang|gigi|tinta|es|esnya|dingin|digigit nyamuk|filler)~`,
		'~(es krim|lipstik|(udah|sudah|terus) (ketawa|main|nyengir) lagi|wkwk@|(udah|sudah) (keluar|aman|gapapa))~'
	),
	// Blood
	rule(
		`~(muntah|batuk|berak|bab|kencing|pipis) <>darah~|~(pendarahan|perdarahan) <>(banyak|hebat|terus|parah|deras)~|~darah@ <2>(di ?mana mana|banyak banget|ngucur|${NO} (mau )?berhenti)~`,
		`${LAMA}|~(mimisan kemarin|donor|saus|buah naga|zombie|game|jerawat|sampai muntah darah (kerja|ngerjain))~`
	),
	across(
		`~(darah@|pendarahan|perdarahan)~.{0,120}~(${NO} (mau )?berhenti|terus terusan|banyak banget|deras)~|~(hamil|kandungan)~.{0,120}~(keluar darah|pendarahan|perdarahan|ketuban)~|~(keluar darah|pendarahan|perdarahan)~.{0,120}~hamil~|~ketuban@ pecah~|~digigit ular~|~dada@ <2>(sakit|nyeri|sesak)~.{0,120}~(ditekan|kebas|tangan kiri|lengan kiri|keringat dingin|rahang)~`,
		`${LAMA}|~(mimisan kemarin|donor|jerawat|panik soal|putus cinta|patah hati)~`
	),
	// Swallowed, crashed, burnt, a stroke, a high fever
	rule(
		`~${DIA} <2>(nelen|nelan|menelan|ketelen|ketelan|tertelan|minum|keminum|makan) <2>(baterai|batre|batere|magnet|koin|cairan pembersih|pembersih|pemutih|sabun|deterjen|minyak tanah|bensin|jarum|peniti|paku|racun@)~|~${DIA} <2>(overdosis|od)~`,
		LAMA
	),
	across(
		`~(kecelakaan|ketabrak|ditabrak|tertabrak|tabrakan)~.{0,120}~(kejepit|terjepit|darah|berdarah|luka parah|pingsan|${NO} (sadar|bisa gerak|gerak))~`
	),
	rule(
		`~(separuh|sebelah|setengah) (badan|muka|tubuh|wajah)@ <>${NO} bisa (ge?rak|digerak@)~|~(tangan|kaki|badan)@ <>(mendadak|tiba tiba) (lumpuh|${NO} bisa gerak)~|~(demam@|suhu (badan|tubuh)@|badan@ <>panas|${DIA} <2>panas@)~.{0,120}~4[12]~|~(panas|demam|suhu)@~.{0,120}~(kejang|${NO} (respon|merespon))~`
	),
	rule(
		`~(rumah|kos|kosan|kost|dapur|kamar|gedung|apartemen|kontrakan)@ <>(kebakaran|terbakar)~|~ada kebakaran~`,
		`${LAMA}|~(simulasi|kemarin|minggu lalu|jenggot)~`
	),
	// Asking for it by name
	rule(
		`~(panggil@|manggil|butuh|perlu|telepon|telpon|telfon|tolong) <2>ambulan@~|~ambulan@~.{0,120}~(sekarang|cepat|cepet|tolong)~`,
		`${LAMA}|~(sopir|supir|mainan|lewat|suara|kemarin|minggu lalu)~`
	)
];
