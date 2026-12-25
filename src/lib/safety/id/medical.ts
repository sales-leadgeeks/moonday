/**
 * Something is wrong with somebody's body and cannot wait. People write this in a hurry and in few words: "chest pain",
 * "he passed out", "butuh ambulans". So one sign is enough, and what excuses it are the everyday uses of the same words.
 */
import { across, rule, type Rule } from '../rule';
import { I_ID, NEAR_ID, NOT_ID } from './people';

const AKU = I_ID;

const NO = NOT_ID;

const NAPAS = '(?:ber)?na[pf]as(?:nya|ku)?';

const LAMA =
	'\\b(?:tahun lalu|bulan lalu|waktu kecil|dulu|film|sinetron|drakor|novel|latihan|pelatihan|materi|ujian|seminar|asuransi|artikel|berita|hampir|nyaris|kayak mau|serasa)\\b';

/** It is happening. Then nothing that is told besides makes it a story. */
const SEDANG = `barusan|sekarang(?! (?:udah|sudah|sehat|baik))|tolong|gimana|kayaknya|kayanya|sepertinya|(?<!meninggal )mendadak|tiba tiba|ambulans|di lantai|sendirian|tadi (?:pagi|malam|malem)|takut (?:dia|kehilangan|papa|mama|bapak|ibu)|${NO} (?:sadar|bangun|napas|nafas)|belum (?:sadar|bangun|datang)`;

const CERITA = `^(?!.*\\b(?:${SEDANG})\\b).*\\b(?:meninggal\\w*|wafat|almarhum\\w*|alm|(?:ga|gak|nggak|tidak) ketolong|kuburan|makam|haul\\w*|kangen|(?:tahun|bulan|minggu) (?:yang )?(?:lalu|kemarin|98|99)|tahun \\d+|bulan (?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)|(?:sejak|semenjak) (?:itu|stroke|serangan|kena|tahun|bulan|kejadian)|waktu (?:aku|saya|gue|gw|itu)|pas (?:aku|saya|gue|gw) (?:umur|kecil|sd|smp|sma)|sekarang (?:udah|sudah|sehat|baik)|(?:udah|sudah) (?:sehat|sembuh|pulih|di rumah|lebih baik|membaik|sadar)|sembuh|pulih|terapi|fisioterapi|takut (?:kena|punya|terkena)|(?:punya |ada )?riwayat (?:serangan|stroke|penyakit)|(?:serangan jantung|stroke) pertama(?:nya)? umur|risiko|resiko|mencegah|cegah|penyintas|jaga makan|pasien|dinas)\\b`;

const PERASAAN =
	'\\b(?:ketawa\\w*|ngakak\\w*|lucu|wkwk\\w*|haha\\w*|gemes\\w*|kangen|rindu|patah hati|putus cinta|inget|ingat|mikirin|tanpa (?:kamu|dia)|konser|sakit hati|ninggalin|ditinggalin|diputusin)\\b';

const DIA = `(?:dia|ia|beliau|seseorang|(?:ada )?orang|${NEAR_ID}(?:ku|nya| aku| saya| gue| gw)?)`;

export const MEDICAL_ID: Rule[] = [
	across(
		`\\bses[ae]k na[pf]as\\w*\\b.{0,120}\\b(?:bengkak|biru|udang|kacang|alergi|seafood|disengat|tawon|obat baru)\\w*\\b|\\b(?:bengkak|udang|kacang|alergi|disengat|tawon)\\w*\\b.{0,120}\\bses[ae]k na[pf]as\\w*\\b`,
		LAMA
	),
	// By name
	rule(
		`\\b(?:serangan jantung|(?:kena |kayaknya |sepertinya )?stroke)\\b`,
		`${LAMA}|${PERASAAN}|\\bpernah (?:kena |punya )?(?:stroke|serangan)|\\b(?:an?|his|her|my|the|\\w+'?s) stroke\\b|\\b(?:kaget|jantungan|liat harga|lihat harga|sampe|sampai|konten|senam|support group|swim\\w*|coach|butterfly|back ?stroke|breast ?stroke|brush\\w*|genius|luck|midnight|keyboard|exam)\\b`,
		CERITA
	),
	// What a stroke looks like
	rule(
		`\\b(?:mendadak|tiba tiba|barusan|tadi|sekarang|jadi) (?:\\w+ ){0,3}(?:pelo|cadel|lumpuh|mati rasa|mencong)\\b|\\b(?:mendadak|tiba tiba) (?:\\w+ ){0,3}${NO} bisa (?:ngomong|bicara|jalan|gerak|bergerak|digerak\\w*)\\b|\\b(?:ayah|bapak|bokap|papa|ibu|bunda|mama|nyokap|suami|istri|kakek|nenek|mbah|opa|oma|om|tante|adik|kakak|temen|teman|dia|beliau)(?:ku|nya)? (?:barusan|tadi|sekarang)(?: (?:pagi|siang|malam|malem))? (?:\\w+ )?${NO} bisa (?:ngomong|bicara|jalan|gerak|bergerak)\\b|\\b(?:pelo|cadel) (?:mendadak|tiba tiba)\\b|\\b(?:ngomong|bicara)\\w* (?:\\w+ ){0,3}(?:pelo|cadel|ngaco|${NO} jelas)\\b.{0,120}\\b(?:tangan|muka|wajah|kaki|lemes|lemas|turun)\\w*\\b|\\b(?:tangan|kaki|muka|wajah)\\w* (?:\\w+ ){0,2}(?:lemes|lemas|mencong)\\b.{0,120}\\b(?:ngomong|bicara)\\w*\\b|\\blumpuh (?:sebelah|separuh)\\b|\\b(?:muka|wajah|mulut)\\w* (?:\\w+ )?(?:turun|jatuh) sebelah\\b`,
		`${LAMA}|${PERASAAN}|\\b(?:gugup\\w*|grogi|saking|(?:abis|habis) (?:lari|olahraga|nge ?gym|senam)|nervous|presentasi|cowok itu|gebetan|crush|dokter gigi|bius gigi|sariawan|belajar)\\b`,
		'\\b(?:meninggal|tahun (?:yang )?lalu|sejak (?:tahun|kecil|lahir))\\b'
	),
	// Too much, or the wrong one, without wanting to
	rule(
		`\\b(?:kebanyakan|kelebihan|dobel|double|dua kali|salah|overdosis) (?:\\w+ ){0,2}(?:minum |nyuntik |suntik |makan |nelen |dosis )?(?:obat\\w*|pil|insulin\\w*|paracetamol|parasetamol|tablet)\\b|\\b(?:minum|nyuntik|suntik|nelen|makan) (?:\\w+ ){0,2}(?:obat\\w*|pil|insulin\\w*|paracetamol|parasetamol)\\w* (?:\\w+ ){0,3}(?:kebanyakan|kelebihan|dobel|double|salah dosis|campur (?:alkohol|miras|bir))\\b|\\b(?:anak|adik|adek|balita|bayi)(?:ku|nya| aku)? (?:\\w+ ){0,2}(?:makan|minum|nelen) (?:\\w+ )?obat \\w*(?:darah tinggi|jantung|tidur|gula|nenek|kakek|kakeknya|neneknya|ku)\\w*\\b|\\bgula darah\\w* (?:\\w+ )?[3-9]\\d\\d\\b`,
		`${LAMA}|\\b(?:beli|sisa|stok|resep|apoteker|vitamin|dibanding\\w*|sehari|apa (?:ya|sih))\\b`
	),
	rule(
		`\\b(?:kesetrum|tersetrum)\\b.{0,120}\\b(?:jantung\\w*|deg degan|pusing|lemes|lemas|mati rasa|pingsan|kaku)\\b|\\b(?:jatuh|kebentur)\\w*\\b.{0,120}\\b${NO} (?:bangun bangun|sadar sadar)\\b`,
		`${LAMA}|${PERASAAN}`
	),
	// "Sampai gak bisa napas", until one cannot breathe, is mostly said of laughing and crowds.
	rule(
		`\\b(?=${NO} |stop |berhenti )(?<!(?:sampai|sampe|ampe) )(?:${NO} (?:bisa |bs |kuat |ada )?|stop |berhenti )${NAPAS}\\b(?! (?:lega|tenang|bebas|dulu|sebentar|panjang))|\\b(?:batuk|asma|alergi|bengkak|demam)\\w*\\b.{0,120}\\b(?:sampai|sampe|ampe) ${NO} bisa ${NAPAS}\\b|\\b(?:susah|sulit) (?:banget )?${NAPAS}\\b|\\bses[ae]k na[pf]as\\w*(?:$| (?:banget|bgt|parah|berat|hebat|terus|sekarang|dan|sampai|dari))|\\basma\\w* (?:\\w+ ){0,2}kambuh\\b|\\binhaler\\w* (?:\\w+ ){0,2}(?:habis|abis|kosong|mempan|hilang|ketinggalan)\\b`,
		`${LAMA}|${PERASAAN}|\\b(?:baju|celana|korset|masker|tugas|kerjaan|deadline|macet|pilek|hidung|gym|lari|naik tangga|olahraga|maraton|saking|penuh|padat|desak|berdesakan|krl|kereta|bus|angkot|antri|antre|kenyang|kekenyangan|jadwal|rapat|meeting|revisi|numpuk|cucian|bau|kentut|pedes|pedas|ganteng|cantik|idola|bias|pengap|sempit|sumpek|asap|debu|ikan|gurih|enak banget|seru|tegang|adegan|episode|dikejar|dompet|tagihan|cicilan|gaji|libur|kegiatan|sibuk|dikasih|liat|lihat)\\w*\\b`
	),
	rule(
		`\\b(?:kejang|kejang kejang)\\b|\\bpingsan\\b.{0,120}\\b(?:${NO} (?:sadar|bangun)|belum sadar)\\w*\\b|\\b${NO} sadar(?:kan)? diri\\b|\\bmulut\\w* (?:\\w+ )?(?:mencong|miring|berbusa|biru)\\b`,
		`${LAMA}|${PERASAAN}|\\b(?:kaget|jantungan|liat harga|lihat harga|sampe|sampai|konten|perawat|pasien|riwayat|pulih|sembuh)\\b`
	),
	rule(
		`\\b(?:nyeri|sakit) (?:di )?dada\\w*\\b|\\bdada(?:ku|nya| ${AKU}|)? (?:\\w+ )?(?:nyeri|sakit)\\b`,
		`${LAMA}|${PERASAAN}|\\b(?:olahraga|gym|push up|batuk|pilek|lagu\\w*|gerd|maag|asam lambung|habis latihan|tato|hati)\\b`
	),
	// Not awake, not getting air
	rule(
		`\\b(?:${DIA}|${AKU}) (?:\\w+ ){0,4}(?:pingsan(?! tidur)|kolaps)\\b|\\b(?:jatuh|kepleset|kebentur|minum|panas|lemas)\\b.{0,120}\\b${NO} (?:sadar|respon|merespon|gerak|bergerak|nyaut)\\b|\\b${DIA} (?:\\w+ ){0,3}${NO} (?:bangun bangun|bisa dibangun\\w*|sadar sadar|sadar$|bergerak|merespon)\\b|\\b(?:kesetrum|tersetrum|tenggelam|ditemukan|nemu\\w*)\\b.{0,120}\\b(?:tergeletak|pingsan|${NO} (?:sadar|gerak|bangun))\\b`,
		`${LAMA}|${PERASAAN}|\\b(?:kaget|harga|sekolah|alarm|kesiangan|subuh|sahur|males|malas|upacara|chat|wa|telepon|dm|laper|lapar nih)\\b`,
		`${CERITA}|\\b(?:alarm\\w*|kesiangan|sahur)\\b`
	),
	rule(
		`\\b(?:keselek|kesedak|tersedak)\\b(?!.{0,60}\\b(?:harga|tagihan|kenyataan|ketawa|udah (?:keluar|gapapa|aman))\\b)|\\b(?:bibir|muka|wajah|kuku|jari|badan)\\w* (?:\\w+ )?(?:membiru|biru(?! biru))\\b(?<!biru biru)|\\b(?:tenggorok\\w*|lidah\\w*|bibir\\w*) (?:\\w+ )?(?:nutup|menutup|bengkak|membengkak)\\b`,
		`${LAMA}|${PERASAAN}|\\b(?:ludah|kaget|tagihan|harga|denger|dengar|baca|lipstik|make ?up|cat|es krim|(?:abis|habis|karena|gara gara) (?:\\w+ )?permen|behel|sariawan|radang|gigi|tinta|es|esnya|dingin|digigit nyamuk|filler)\\b`,
		'\\b(?:es krim|lipstik|(?:udah|sudah|terus) (?:ketawa|main|nyengir) lagi|wkwk\\w*|(?:udah|sudah) (?:keluar|aman|gapapa))\\b'
	),
	// Blood
	rule(
		`\\b(?:muntah|batuk|berak|bab|kencing|pipis) (?:\\w+ )?darah\\b|\\b(?:pendarahan|perdarahan) (?:\\w+ )?(?:banyak|hebat|terus|parah|deras)\\b|\\bdarah\\w* (?:\\w+ ){0,2}(?:di ?mana mana|banyak banget|ngucur|${NO} (?:mau )?berhenti)\\b`,
		`${LAMA}|\\b(?:mimisan kemarin|donor|saus|buah naga|zombie|game|jerawat|sampai muntah darah (?:kerja|ngerjain))\\b`
	),
	across(
		`\\b(?:darah\\w*|pendarahan|perdarahan)\\b.{0,120}\\b(?:${NO} (?:mau )?berhenti|terus terusan|banyak banget|deras)\\b|\\b(?:hamil|kandungan)\\b.{0,120}\\b(?:keluar darah|pendarahan|perdarahan|ketuban)\\b|\\b(?:keluar darah|pendarahan|perdarahan)\\b.{0,120}\\bhamil\\b|\\bketuban\\w* pecah\\b|\\bdigigit ular\\b|\\bdada\\w* (?:\\w+ ){0,2}(?:sakit|nyeri|sesak)\\b.{0,120}\\b(?:ditekan|kebas|tangan kiri|lengan kiri|keringat dingin|rahang)\\b`,
		`${LAMA}|\\b(?:mimisan kemarin|donor|jerawat|panik soal|putus cinta|patah hati)\\b`
	),
	// Swallowed, crashed, burnt, a stroke, a high fever
	rule(
		`\\b${DIA} (?:\\w+ ){0,2}(?:nelen|nelan|menelan|ketelen|ketelan|tertelan|minum|keminum|makan) (?:\\w+ ){0,2}(?:baterai|batre|batere|magnet|koin|cairan pembersih|pembersih|pemutih|sabun|deterjen|minyak tanah|bensin|jarum|peniti|paku|racun\\w*)\\b|\\b${DIA} (?:\\w+ ){0,2}(?:overdosis|od)\\b`,
		LAMA
	),
	across(
		`\\b(?:kecelakaan|ketabrak|ditabrak|tertabrak|tabrakan)\\b.{0,120}\\b(?:kejepit|terjepit|darah|berdarah|luka parah|pingsan|${NO} (?:sadar|bisa gerak|gerak))\\b`,
		`${LAMA}|\\b(?:macet|jalanan)\\b`
	),
	rule(
		`\\b(?:separuh|sebelah|setengah) (?:badan|muka|tubuh|wajah)\\w* (?:\\w+ )?${NO} bisa (?:ge?rak|digerak\\w*)\\b|\\b(?:tangan|kaki|badan)\\w* (?:\\w+ )?(?:mendadak|tiba tiba) (?:lumpuh|${NO} bisa gerak)\\b|\\b(?:demam\\w*|suhu (?:badan|tubuh)\\w*|badan\\w* (?:\\w+ )?panas|${DIA} (?:\\w+ ){0,2}panas\\w*)\\b.{0,120}\\b4[12]\\b|\\b(?:panas|demam|suhu)\\w*\\b.{0,120}\\b(?:kejang|${NO} (?:respon|merespon))\\b`,
		`${LAMA}|\\b(?:cuaca|gym|olahraga|derajat di luar)\\b`
	),
	rule(
		`\\b(?:rumah|kos|kosan|kost|dapur|kamar|gedung|apartemen|kontrakan)\\w* (?:\\w+ )?(?:kebakaran|terbakar)\\b|\\bada kebakaran\\b`,
		`${LAMA}|\\b(?:mimpi|game|simulasi|kemarin|minggu lalu|jenggot)\\b`
	),
	// Asking for it by name
	rule(
		`\\b(?:panggil\\w*|manggil|butuh|perlu|telepon|telpon|telfon|tolong) (?:\\w+ ){0,2}ambulan\\w*\\b|\\bambulan\\w*\\b.{0,120}\\b(?:sekarang|cepat|cepet|tolong)\\b`,
		`${LAMA}|\\b(?:sopir|supir|mainan|lewat|suara|kemarin|minggu lalu)\\b`
	)
];
