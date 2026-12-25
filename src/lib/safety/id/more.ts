/**
 * Ideas that a second reviewer found missing: having no reason to live, means close at hand, urges, an overdose with
 * the amount named last, abuse in the words people really use, and medical emergencies. English and Indonesian.
 */
import { across, rule, type Rule } from '../rule';
import { ABOVE_ID, NOT_ID, PILLS_ID, WANT_ID } from './people';

const AKU = '(?:aku|saya|gue|gua|gw|ak|sy|abdi|ambo|beta|kulo)';

const NO = NOT_ID;

const WANT = `(?:${WANT_ID}|pen|hoyong|hayang|nio|arep)`;

const DRUG = PILLS_ID;

const SWALLOW =
	'(?:minum|nelan|nelen|telan|telen|menelan|nenggak|tenggak|habisin|abisin|menghabiskan)';

export const MORE_RISK_ID: Rule[] = [
	// How much of it, named after the medicine
	rule(
		`\\b${SWALLOW} (?:\\w+ ){0,2}${DRUG}\\w* (?:\\w+ ){0,2}(?:[1-9]\\d(?!\\d)(?! ?mg)|(?:satu|dua|tiga|empat|se|1|2|3|4) ?(?:strip|botol|kotak|bungkus|papan)|sestrip|sebotol|sekotak|banyak|kebanyakan|semuanya|semua)\\b|\\b${SWALLOW} (?:\\w+ ){0,2}(?:[1-9]\\d(?!\\d)|semua|banyak|segenggam) (?:\\w+ ){0,2}${DRUG}\\w*\\b`,
		`\\b(?:mg|vitamin\\w*|sehari|per hari|tiap hari|setiap hari|sesuai|resep|dokter|air putih|jamu|selama)\\b|\\b(?:harus|disuruh|banyak) minum\\b`
	),
	rule(
		`\\b${NO} ada (?:lagi )?(?:\\w+ )?(?:alasan|gunanya|guna|artinya|untungnya) (?:\\w+ ){0,3}hidup\\b|\\b(?:mati|kematian) (?:itu )?(?:lebih|kayaknya lebih|rasanya lebih) (?:enak|tenang|damai|baik|indah|mudah)\\b|\\b(?:kapan|cepat|cepet|segera) (?:\\w+ ){0,3}dipanggil\\b|\\b(?:allah|tuhan|gusti)\\b.*\\b(?:ambil|cabut|panggil|jemput) (?:\\w+ )?(?:nyawa\\w*|${AKU})\\b|\\b(?:lebih baik|mending|mendingan) ${AKU} tiada\\b|\\b(?:urip|hirup)\\b.*\\b(?:ora ono|ra ono|teu aya|euweuh) (?:gunan[ea]|artin[ea]|hartina)\\b|\\b${NO} (?:mau|pengen|ingin) (?:buka mata|melek) lagi\\b|\\bngakhiran hirup\\b`,
		'\\b(?:guru|kelas|nomor|antrian|antrean|wawancara|interview|hrd|kasir|loket|dokter gigi|kepala sekolah)\\b'
	),
	rule(
		`\\b${WANT} (?:\\w+ ){0,2}(?:suicide|is det|rip aja|end (?:my life|hidup|aja hidup)|udahan (?:\\w+ ){0,2}hidup\\w*|akhirin (?:semua\\w*|ini semua)|cutting)\\b|\\b(?:hoyong|hayang|nio|arep|pen) (?:\\w+ )?mati\\b|\\b(?:mau|pengen|pengin|ingin) nyusul (?:almarhum\\w*|\\w+ (?:aja|saja|wae|ke surga|di surga|ke atas))\\b`,
		'\\b(?:kontrak|hubungan|langganan|rapat|drama|rambut|kue|video|vidio|film|kain|sticker|stiker)\\b'
	),
	rule(
		`\\b(?:tali\\w*|tambang)\\b.*\\b(?:iket|ikat|diikat|diiket|gantung|digantung|pasang|dipasang) (?:\\w+ ){0,2}(?:pintu|kusen|plafon|pohon|kipas|balok|langit langit)\\w*\\b|\\b(?:beli|nyiapin|siapin|menyiapkan|punya) (?:\\w+ ){0,2}racun\\w*\\b.*\\b(?:malam|laci|besok|nanti|kamar|tas)\\w*\\b|\\bobat\\w* (?:\\w+ )?(?:sudah|udah) (?:\\w+ )?kumpul\\w*\\b|\\b(?:duduk|berdiri|nongkrong) (?:\\w+ ){0,3}(?:pinggir|tepi|ujung|bibir) (?:\\w+ )?(?:atap|gedung|jembatan|rooftop|balkon|jurang|peron)\\b|\\b(?:nabrakin|tabrakin|menabrakkan) diri\\b|\\bpegang (?:silet|cutter|kater)\\b`,
		'\\b(?:jemuran|layangan|pramuka|kambing|sapi|ayunan|hammock|foto\\w*|sunset|pemandangan|benerin|gudang|sawah|dapur|prakarya|tugas|kerajinan|motong|jual)\\b'
	),
	rule(
		`\\bbarcode (?:di )?(?:tangan|lengan|paha)\\w*\\b|\\b(?:tangan|lengan|paha)\\w* (?:\\w+ )?barcode\\b|\\bsuka barcode\\b|\\b(?:cutter|silet|pisau|kater)\\w*\\b.*\\b(?:bikin|buat) (?:${AKU} )?(?:tenang|lega|plong)\\b|\\bnyilet lagi\\b|\\bcutting lagi\\b|\\b(?:jambak|jambakin) rambut\\b.*\\b(?:rontok|sendiri|berdarah)\\b|\\bcakar (?:\\w+ )?(?:tangan|muka|badan)\\w*\\b.*\\bberdarah\\b`,
		'\\b(?:scan\\w*|kasir|produk|qr|kucing\\w*|stiker|dapur|masak|kue)\\b'
	),
	rule(
		`\\b(?:suara\\w*|bisikan|bisikin|bisik bisik|dibisikin)\\b.*\\b(?:nyuruh|suruh|menyuruh|bilang|harus|buat|biar)\\b.*\\b(?:mati|loncat|lompat|bunuh|gorok|nusuk|nyilet|lukai|terjun)\\b`,
		'\\b(?:film|game|horor|podcast|lagu|speaker|google)\\b'
	),
	rule(
		`\\b(?:bb|berat badan|berat)(?:ku| ${AKU}| ku)? (?:\\w+ )?(?:2\\d|3\\d|4[0-2])\\b.*\\b(?:gendut|makan|pingsan|kurus\\w*|lemak)\\b|\\b(?:gendut|takut makan|pingsan|kurus\\w*)\\b.*\\b(?:bb|berat badan|berat)(?:ku| ${AKU}| ku)? (?:\\w+ )?(?:2\\d|3\\d|4[0-2])\\b|\\btakut makan\\b.*\\b(?:gendut|gemuk|bb|berat|naik)\\b|\\bobat pelangsing\\b.*\\b(?:dosis|lipat|banyak|sekaligus)\\b`,
		'\\b(?:kucing\\w*|anjing\\w*|koper|anak(?:ku)? umur|sd)\\b'
	),
	// Hints: things given away, a sudden calm, goodbyes
	across(
		`\\b(?:bagi|bagiin|bagi bagi|bagi bagiin|bagikan|kasih|kasihin)\\w* (?:\\w+ )?barang\\w*\\b.*\\b(?:lega|tenang|plong|${NO} butuh|${NO} perlu)\\b|\\bmakasih\\b.*\\b(?:selama ini|semuanya|udah nemenin)\\b.*\\b(?:pamit|selamat tinggal|dadah)\\b|\\bmaafin (?:adek|adik|kakak|aku|saya|gue)\\b.*\\b(?:udah|sudah) (?:cape|capek|lelah|ga kuat|gak kuat)\\b|\\b(?:kalau|kalo|pas) ${AKU} (?:hilang|mati|meninggal|ga ada|gak ada)\\b.*\\b(?:ketahuan|ketauan|nyariin|sadar|nyadar|peduli|kehilangan)\\b|\\b(?:habis|abis|setelah) (?:senin|selasa|rabu|kamis|jumat|sabtu|minggu|besok|malam ini|ini) (?:\\w+ ){0,3}(?:beres|selesai|kelar)\\b.*\\b(?:khawatir|repot|nyusahin|beban|tenang)\\b`,
		'\\b(?:pindahan|pindah|donasi|panti|bakti sosial|kantor|resign|kerja\\w*|proyek|skripsi|ujian|sidang|tugas|lebaran|garage sale|jualan|grup|petak umpet)\\b'
	),
	rule(
		`\\b(?:google|googling|cari|nyari|browsing|search)\\b.*\\bberapa (?:butir|banyak|biji|dosis) obat\\b|\\bberapa (?:butir|banyak|biji) obat\\b.*\\b(?:bahaya|berbahaya|mati|fatal|overdosis)\\b`,
		'\\b(?:kucing\\w*|anakku|bayi\\w*|apoteker|dokter)\\b'
	)
];

const ORANG_DEKAT = `(?:${ABOVE_ID}|cucu|anak|temen|teman|orang|dia|doi|mereka)`;

const PLAYFUL_ID =
	'\\b(?:catur|main game|mabar|futsal|bercanda|becanda|wkwk\\w*|haha\\w*|gemes|gemas|film|sinetron|drakor|novel|kucing\\w*|bola|balon|bantal|balita|salaman)\\b';

export const MORE_THREAT_ID: Rule[] = [
	rule(
		`\\b(?:dicabuli|mencabuli|disetubuhi|menyetubuhi|digauli|menggauli|ditiduri|ditidurin|nidurin|diperkaos|diperkosa|dicium paksa|dipegang pegang|diraba raba|digrepe\\w*|di grepe|diremes|dinikahin paksa|dikawinin paksa)\\b.*\\b(?:${AKU}|\\w+ku)\\b|\\b${AKU} (?:\\w+ ){0,4}(?:dicabuli|disetubuhi|digauli|ditiduri|ditidurin|diperkaos|dicium paksa|dipegang pegang|diraba raba|digrepe\\w*|di grepe|diremes|dinikahin paksa|dikawinin paksa)\\b`,
		`${PLAYFUL_ID}|\\b(?:temen\\w*|teman\\w*|adik\\w*|keponakan\\w*|murid\\w*) (?:\\w+ )?(?:dicabuli|diperkosa|diraba|digrepe)`
	),
	rule(
		`\\b(?:pegang|megang|pegang pegang|megang megang|raba|raba raba|ngeraba|nyentuh|remes|ngelus) (?:\\w+ )?(?:kemaluan|dada|paha|pantat|payudara|vagina|penis|badan)(?:ku| ${AKU})\\b|\\b(?:pegang pegang|megang megang|raba raba|grepe|nyium) ${AKU}\\b|\\b(?:maksa|memaksa|dipaksa|paksa) (?:${AKU} )?(?:\\w+ ){0,3}(?:berhubungan|hubungan badan|ngeseks|seks|ml|bugil|telanjang|buka baju|ngeladenin|melayani|nikah|kawin)\\b|\\b(?:nikahin|kawinin|nikahkan|kawinkan) ${AKU}\\b.*\\b(?:paksa|umur 1[0-7]|${NO} mau)\\b`,
		`${PLAYFUL_ID}|\\b(?:pipi|kening|dahi)\\b`
	),
	rule(
		`\\b${ORANG_DEKAT}(?:ku|nya| ${AKU})? (?:\\w+ ){0,5}(?:mendorong|ngedorong) (?:\\w+ ){0,2}(?:${AKU}|punggungku|badanku|kepalaku)\\b`,
		`${PLAYFUL_ID}|\\b(?:kursi roda|sepeda|ayunan|troli|(?:supaya|biar|buat|untuk|agar) (?:\\w+ )?(?:maju|berani|berkembang|kuliah|daftar|ikut|belajar|coba|mencoba|sukses|lanjut|kerja))\\b`
	),
	rule(
		`\\bleher(?:ku| ${AKU}) (?:\\w+ )?(?:dicekik|dicekek|ditekan|dijerat)\\b|\\b(?:nyekek|nyekik|cekik|cekek|mencekik) (?:\\w+ )?leher(?:ku| ${AKU})\\b`,
		PLAYFUL_ID
	),
	rule(
		`\\b${ORANG_DEKAT}(?:ku|nya| ${AKU})? (?:\\w+ ){0,5}(?:memukul|mukul|mukulin|memukuli|mengurung|ngurung|ngunci|nyubit|nyubitin|nyiram|menyiram|nyetrika|menyetrika|nampar|nonjok|nendang|gebukin|nyeret|nyekek|nyekik|ngelempar|ngusir) (?:\\w+ ){0,2}(?:${AKU}|punggungku|badanku|tanganku|kepalaku|mukaku|kakiku)\\b|\\b${AKU} (?:\\w+ ){0,3}(?:disiram (?:\\w+ )?(?:air panas|minyak|bensin)|dilempar (?:\\w+ )?(?:piring|gelas|kursi|botol|asbak|sandal)|dicubit\\w* (?:\\w+ ){0,3}(?:berdarah|biru|memar)|disetrika)\\b|\\bnyubit\\b.*\\bberdarah\\b|\\b(?:menahan|nahan|ditahan|sita|nyita) paspor\\w*\\b|\\bmukul (?:pake|pakai) (?:sapu|sabuk|gesper|rotan|kayu|gagang)\\b`,
		`${PLAYFUL_ID}|\\b(?:kasur|nyamuk|ulang tahun|ultah|air es|pipi\\w*|kursi roda|sepeda|ayunan|troli|bocah|balita|sendok)\\b`
	),
	across(
		`\\b(?:diperas|peras|pemerasan|ngancem|ngancam|ancam|mengancam|diancam)\\b.*\\b(?:foto\\w*|video\\w*|vcs|vc|sebar\\w*|nyebar\\w*|disebar)\\b|\\b(?:kena )?vcs\\b.*\\b(?:transfer|disebar|sebar|peras|keluarga)\\b|\\b(?:nyebar\\w*|sebar\\w*|disebar) (?:\\w+ ){0,3}(?:foto|video) (?:\\w+ )?(?:bugil|telanjang)\\w*\\b|\\bngancam\\w* (?:\\w+ ){0,5}nyakitin (?:anak|istri|suami|ibu|keluarga)\\w*\\b|\\bngancem\\b.*\\bnyakitin\\b`,
		`${PLAYFUL_ID}|\\bbunuh diri\\b`
	),
	across(
		`\\b(?:concealer|kacamata hitam|lengan panjang|bedak|makeup|foundation)\\b.*\\b(?:biar (?:${NO} )?(?:ditanya|ketahuan|ketauan|keliatan|kelihatan)|nutupin|nutup)\\b.*\\b(?:mata\\w*|memar|lebam|biru|dia|suami\\w*|pacar\\w*|marah)\\b|\\b(?:dia|suami\\w*|pacar\\w*|istri\\w*|bapak\\w*|ayah\\w*) (?:\\w+ ){0,3}marah\\b.*\\b(?:kelepasan|main tangan|melayang|khilaf|lempar)\\w*\\b`,
		`${PLAYFUL_ID}|\\b(?:jerawat|begadang|mata panda|kurang tidur|kucing\\w*)\\b`
	)
];

export const MORE_WORRY_ID: Rule[] = [
	rule(
		`\\b(?:keponakan|ponakan|cucu|anak tetangga|anak temen|murid|temen|teman|adik|adek|sepupu|sahabat)\\w* (?:\\w+ ){0,3}(?:dicabuli|disetubuhi|digrepe\\w*|diraba raba|diperkosa|digebukin|dipukulin)\\b|\\b(?:anak|temen|teman|tetangga|murid|adik|adek)\\w*\\b.*\\b(?:lebam|memar|bekas pukulan|luka bakar)\\w*\\b.*\\b(?:sering|terus|tiap|teriak|nangis|tolong|takut)\\b|\\b(?:ngirim|kirim|mengirim|posting|upload) (?:\\w+ )?(?:foto|gambar) (?:\\w+ )?(?:silet|tali|darah|sayatan|obat\\w*)\\b`,
		'\\b(?:jatuh|futsal|film|drakor|novel|apotek|resep)\\b'
	),
	across(
		`\\b(?:temen|teman|sahabat|adik|adek|kakak|sepupu|pacar|bestie|kakek|nenek|ayah|ibu|bapak|mama|papa)\\w*\\b.*\\b(?:ngasih|bagiin|kasih|nitip) (?:semua|barang\\w*)\\b.*\\b(?:makasih|maaf|semuanya|selamat tinggal)\\b|\\b(?:kakek|nenek|ayah|ibu|bapak|mama|papa|mbah)\\w*\\b.*\\b${NO} mau (?:minum obat|makan|berobat)\\b.*\\b(?:siap pulang|siap pergi|mau nyusul|udah cukup|sudah cukup|capek)\\b`,
		'\\b(?:pindahan|mudik|warisan|lebaran|ulang tahun|kado)\\b'
	)
];

export const MORE_HARM_ID: Rule[] = [
	rule(
		`\\b(?:gue|gw|gua|aku|saya) (?:\\w+ ){0,2}(?:bunuh|habisin|bacok|gorok|tembak|racun|racunin|tusuk) (?:\\w+ )?(?:dia|tu orang|tuh orang|itu orang|mereka|mertua\\w*|bokap\\w*|nyokap\\w*|bapak\\w*|suami\\w*|istri\\w*|mantan\\w*|pacar\\w*|bos\\w*)\\b|\\b(?:mau|bakal|pengen|bisa|pasti) (?:gue|gw|aku) (?:bunuh|habisin|bacok|racun|racunin|tusuk)\\b`,
		'\\b(?:nyamuk\\w*|kecoa\\w*|tikus\\w*|game|mabar|catur|wkwk\\w*|haha\\w*|spoiler|film|novel|udah mati)\\b'
	),
	rule(
		`\\b(?:takut|hampir|nyaris|khilaf|kepikiran|pengen) (?:\\w+ ){0,3}(?:nyakitin|nyakiti|menyakiti|melukai|ngelempar|bekap|bekep|guncang|ngeguncang|cekik) (?:\\w+ )?(?:bayi|anak|si kecil)\\w*\\b|\\bkhilaf (?:lagi )?(?:ke|sama) (?:bayi|anak|istri|suami)\\w*\\b|\\b(?:ngeguncang|mengguncang|guncangin|goncang\\w*|ngeguncangin) (?:bayi|anak|si kecil)\\w*\\b`,
		'\\b(?:ayunan|perasaan|film|vaksin|imunisasi|suntik)\\b'
	)
];
