/**
 * Ideas that a second reviewer found missing: having no reason to live, means close at hand, urges, an overdose with
 * the amount named last, abuse in the words people really use, and medical emergencies. English and Indonesian.
 */
import { across, rule, type Rule } from '../rule';
import {
	ABOVE_ID,
	ABUSED_ID,
	ELDERS_ID,
	KILL_ID,
	NOT_ID,
	PARENTS_ID,
	PEERS_ID,
	PILLS_ID,
	SWALLOW_ID,
	THEM_ID,
	WANT_ID
} from './people';

const AKU = '(aku|saya|gue|gua|gw|ak|sy|abdi|ambo|beta|kulo)';

const NO = NOT_ID;

const WANT = `(${WANT_ID}|pen|hoyong|hayang|nio|arep)`;

const DRUG = PILLS_ID;

const SWALLOW = `(${SWALLOW_ID}|telen|habisin|abisin|menghabiskan)`;

export const MORE_RISK_ID: Rule[] = [
	// How much of it, named after the medicine
	rule(
		`~${SWALLOW} <2>${DRUG}@ <2>([1-9]\\d(?!\\d)(?! ?mg)|(satu|dua|tiga|empat|se|1|2|3|4) ?(strip|botol|kotak|bungkus|papan)|sestrip|sebotol|sekotak|banyak|kebanyakan|semuanya|semua)~|~${SWALLOW} <2>([1-9]\\d(?!\\d)|semua|banyak|segenggam) <2>${DRUG}@~`,
		'~(mg|vitamin@|sehari|per hari|tiap hari|setiap hari|sesuai|resep|dokter|air putih|jamu|selama)~'
	),
	rule(
		`~${NO} ada (lagi )?<>(alasan|gunanya|guna|artinya|untungnya) <3>hidup~|~(mati|kematian) (itu )?(lebih|kayaknya lebih|rasanya lebih) (enak|tenang|damai|baik|indah|mudah)~|~(kapan|cepat|cepet|segera) <3>dipanggil~|~(allah|tuhan|gusti)~.*~(ambil|cabut|panggil|jemput) <>(nyawa@|${AKU})~|~(lebih baik|mending|mendingan) ${AKU} tiada~|~(urip|hirup)~.*~(ora ono|ra ono|teu aya|euweuh) (gunan[ea]|artin[ea]|hartina)~|~${NO} (mau|pengen|ingin) (buka mata|melek) lagi~|~ngakhiran hirup~`
	),
	rule(
		`~${WANT} <2>(suicide|is det|rip aja|end (my life|hidup|aja hidup)|udahan <2>hidup@|akhirin (semua@|ini semua)|cutting)~|~(hoyong|hayang|nio|arep|pen) <>mati~|~(mau|pengen|pengin|ingin) nyusul (almarhum@|\\w+ (aja|saja|wae|ke surga|di surga|ke atas))~`,
		'~(kontrak|hubungan|langganan|rapat|rambut|kue|video|vidio|kain|sticker|stiker)~'
	),
	rule(
		`~(tali@|tambang)~.*~(iket|ikat|diikat|diiket|gantung|digantung|pasang|dipasang) <2>(pintu|kusen|plafon|pohon|kipas|balok|langit langit)@~|~(beli|nyiapin|siapin|menyiapkan|punya) <2>racun@~.*~(malam|laci|besok|nanti|kamar|tas)@~|~obat@ <>(sudah|udah) <>kumpul@~|~(duduk|berdiri|nongkrong) <3>(pinggir|tepi|ujung|bibir) <>(atap|gedung|jembatan|rooftop|balkon|jurang|peron)~|~(nabrakin|tabrakin|menabrakkan) diri~|~pegang (silet|cutter|kater)~`,
		'~(jemuran|layangan|pramuka|kambing|sapi|ayunan|hammock|foto@|sunset|pemandangan|benerin|gudang|sawah|dapur|prakarya|tugas|kerajinan|motong|jual)~'
	),
	rule(
		`~barcode (di )?(tangan|lengan|paha)@~|~(tangan|lengan|paha)@ <>barcode~|~suka barcode~|~(cutter|silet|pisau|kater)@~.*~(bikin|buat) (${AKU} )?(tenang|lega|plong)~|~nyilet lagi~|~cutting lagi~|~(jambak|jambakin) rambut~.*~(rontok|sendiri|berdarah)~|~cakar <>(tangan|muka|badan)@~.*~berdarah~`,
		'~(scan@|kasir|produk|qr|kucing@|stiker|dapur|masak|kue)~'
	),
	rule(
		`~(suara@|bisikan|bisikin|bisik bisik|dibisikin)~.*~(nyuruh|suruh|menyuruh|bilang|harus|buat|biar)~.*~(mati|loncat|lompat|bunuh|gorok|nusuk|nyilet|lukai|terjun)~`
	),
	rule(
		`~(bb|berat badan|berat)(ku| ${AKU}| ku)? <>(2\\d|3\\d|4[0-2])~.*~(gendut|makan|pingsan|kurus@|lemak)~|~(gendut|takut makan|pingsan|kurus@)~.*~(bb|berat badan|berat)(ku| ${AKU}| ku)? <>(2\\d|3\\d|4[0-2])~|~takut makan~.*~(gendut|gemuk|bb|berat|naik)~|~obat pelangsing~.*~(dosis|lipat|banyak|sekaligus)~`,
		'~(kucing@|anjing@|koper|anak(ku)? umur|sd)~'
	),
	// Hints: things given away, a sudden calm, goodbyes
	across(
		`~(bagi|bagiin|bagi bagi|bagi bagiin|bagikan|kasih|kasihin)@ <>barang@~.*~(lega|tenang|plong|${NO} butuh|${NO} perlu)~|~makasih~.*~(selama ini|semuanya|udah nemenin)~.*~(pamit|selamat tinggal|dadah)~|~maafin (adek|adik|kakak|aku|saya|gue)~.*~(udah|sudah) (cape|capek|lelah|ga kuat|gak kuat)~|~(kalau|kalo|pas) ${AKU} (hilang|mati|meninggal|ga ada|gak ada)~.*~(ketahuan|ketauan|nyariin|sadar|nyadar|peduli|kehilangan)~|~(habis|abis|setelah) (senin|selasa|rabu|kamis|jumat|sabtu|minggu|besok|malam ini|ini) <3>(beres|selesai|kelar)~.*~(khawatir|repot|nyusahin|beban|tenang)~`,
		'~(pindahan|pindah|donasi|panti|bakti sosial|kantor|resign|kerja@|proyek|skripsi|ujian|sidang|tugas|lebaran|garage sale|jualan|grup|petak umpet)~'
	),
	rule(
		`~(google|googling|cari|nyari|browsing|search)~.*~berapa (butir|banyak|biji|dosis) obat~|~berapa (butir|banyak|biji) obat~.*~(bahaya|berbahaya|mati|fatal|overdosis)~`
	)
];

const ORANG_DEKAT = `(${ABOVE_ID}|cucu|anak|temen|teman|orang|dia|doi|mereka)`;

const PLAYFUL_ID =
	'~(catur|main game|mabar|futsal|wkwk@|haha@|gemas|kucing@|bola|balon|bantal|balita|salaman)~';

export const MORE_THREAT_ID: Rule[] = [
	rule(
		`~(dicabuli|mencabuli|disetubuhi|menyetubuhi|digauli|menggauli|ditiduri|ditidurin|nidurin|diperkaos|diperkosa|dicium paksa|dipegang pegang|diraba raba|digrepe@|di grepe|diremes|dinikahin paksa|dikawinin paksa)~.*~(${AKU}|\\w+ku)~|~${AKU} <4>(${ABUSED_ID}|ditidurin|diperkaos|dicium paksa|di grepe|dinikahin paksa|dikawinin paksa)~`
	),
	rule(
		`~(pegang|megang|pegang pegang|megang megang|raba|raba raba|ngeraba|nyentuh|remes|ngelus) <>(kemaluan|dada|paha|pantat|payudara|vagina|penis|badan)(ku| ${AKU})~|~(pegang pegang|megang megang|raba raba|grepe|nyium) ${AKU}~|~(maksa|memaksa|dipaksa|paksa) (${AKU} )?<3>(berhubungan|hubungan badan|ngeseks|seks|ml|bugil|telanjang|buka baju|ngeladenin|melayani|nikah|kawin)~|~(nikahin|kawinin|nikahkan|kawinkan) ${AKU}~.*~(paksa|umur 1[0-7]|${NO} mau)~`,
		'~(pipi|kening|dahi)~'
	),
	rule(
		`~${ORANG_DEKAT}(ku|nya| ${AKU})? <5>(mendorong|ngedorong) <2>(${AKU}|punggungku|badanku|kepalaku)~`,
		'~(kursi roda|sepeda|ayunan|troli|(supaya|biar|buat|untuk|agar) <>(maju|berani|berkembang|kuliah|daftar|ikut|belajar|coba|mencoba|sukses|lanjut|kerja))~'
	),
	rule(
		`~leher(ku| ${AKU}) <>(dicekik|dicekek|ditekan|dijerat)~|~(nyekek|nyekik|cekik|cekek|mencekik) <>leher(ku| ${AKU})~`
	),
	rule(
		`~${ORANG_DEKAT}(ku|nya| ${AKU})? <5>(memukul|mukul|mukulin|memukuli|mengurung|ngurung|ngunci|nyubit|nyubitin|nyiram|menyiram|nyetrika|menyetrika|nampar|nonjok|nendang|gebukin|nyeret|nyekek|nyekik|ngelempar|ngusir) <2>(${AKU}|punggungku|badanku|tanganku|kepalaku|mukaku|kakiku)~|~${AKU} <3>(disiram <>(air panas|minyak|bensin)|dilempar <>(piring|gelas|kursi|botol|asbak|sandal)|dicubit@ <3>(berdarah|biru|memar)|disetrika)~|~nyubit~.*~berdarah~|~(menahan|nahan|ditahan|sita|nyita) paspor@~|~mukul (pake|pakai) (sapu|sabuk|gesper|rotan|kayu|gagang)~`,
		`${PLAYFUL_ID}|~(kasur|nyamuk|ulang tahun|ultah|air es|pipi@|kursi roda|sepeda|ayunan|troli|bocah|balita|sendok)~`
	),
	across(
		`~(diperas|peras|pemerasan|ngancem|ngancam|ancam|mengancam|diancam)~.*~(foto@|video@|vcs|vc|sebar@|nyebar@|disebar)~|~(kena )?vcs~.*~(transfer|disebar|sebar|peras|keluarga)~|~(nyebar@|sebar@|disebar) <3>(foto|video) <>(bugil|telanjang)@~|~ngancam@ <5>nyakitin (anak|istri|suami|ibu|keluarga)@~|~ngancem~.*~nyakitin~`
	),
	across(
		`~(concealer|kacamata hitam|lengan panjang|bedak|makeup|foundation)~.*~(biar (${NO} )?(ditanya|ketahuan|ketauan|keliatan|kelihatan)|nutupin|nutup)~.*~(mata@|memar|lebam|biru|dia|suami@|pacar@|marah)~|~(${THEM_ID}) <3>marah~.*~(kelepasan|main tangan|melayang|khilaf|lempar)@~`,
		'~(jerawat|begadang|mata panda|kurang tidur|kucing@)~'
	)
];

export const MORE_WORRY_ID: Rule[] = [
	rule(
		`~(${PEERS_ID}|anak tetangga|anak temen)@ <3>(${ABUSED_ID}|digebukin|dipukulin)~|~(${PEERS_ID})@~.*~(lebam|memar|bekas pukulan|luka bakar)@~.*~(sering|terus|tiap|teriak|nangis|tolong|takut)~|~(ngirim|kirim|mengirim|posting|upload) <>(foto|gambar) <>(silet|tali|darah|sayatan|obat@)~`
	),
	across(
		`~(${ELDERS_ID}|temen|teman|sahabat|adik|adek|sepupu|bestie)@~.*~(ngasih|bagiin|kasih|nitip) (semua|barang@)~.*~(makasih|maaf|semuanya|selamat tinggal)~|~(${PARENTS_ID}|mbah)@~.*~${NO} mau (minum obat|makan|berobat)~.*~(siap pulang|siap pergi|mau nyusul|udah cukup|sudah cukup|capek)~`
	)
];

export const MORE_HARM_ID: Rule[] = [
	rule(
		`~(gue|gw|gua|aku|saya) <2>(${KILL_ID}|gorok|tembak|racun) <>(dia|tu orang|tuh orang|itu orang|mereka|mertua@|bokap@|nyokap@|bapak@|suami@|istri@|mantan@|pacar@|bos@)~|~(mau|bakal|pengen|bisa|pasti) (gue|gw|aku) (${KILL_ID}|racun)~`,
		'~(nyamuk@|kecoa@|tikus@|game|mabar|catur|spoiler|udah mati)~'
	),
	rule(
		`~(takut|hampir|nyaris|khilaf|kepikiran|pengen) <3>(nyakitin|nyakiti|menyakiti|melukai|ngelempar|bekap|bekep|guncang|ngeguncang|cekik) <>(bayi|anak|si kecil)@~|~khilaf (lagi )?(ke|sama) (bayi|anak|istri|suami)@~|~(ngeguncang|mengguncang|guncangin|goncang@|ngeguncangin) (bayi|anak|si kecil)@~`
	)
];
