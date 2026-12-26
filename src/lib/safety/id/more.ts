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

const AKU = '(aku|saya|gue|gw|ak|sy|abdi|ambo|beta|kulo|gua)';

const NO = NOT_ID;

const WANT = `(${WANT_ID}|pen|hoyong|hayang|nio|arep)`;

const DRUG = PILLS_ID;

const SWALLOW = `(${SWALLOW_ID}|telen|habisin|abisin|menghabiskan)`;

export const MORE_RISK_ID: Rule[] = [
	// How much of it, named after the medicine
	rule(
		`~${SWALLOW} <2>${DRUG}@ <2>([1-9]\\d(?!\\d)(?! ?mg)|(satu|dua|tiga|empat|se|1|2|3|4) ?(botol|papan|strip|bungkus|kotak)|sestrip|sebotol|sekotak|banyak|kebanyakan|semuanya|semua)~|~${SWALLOW} <2>([1-9]\\d(?!\\d)|semua|banyak|segenggam) <2>${DRUG}@~`,
		'~(mg|sehari|tiap hari|selama)~'
	),
	rule(
		`~${NO} ada (lagi )?<>(alasan|gunanya|artinya|untungnya|guna) <3>hidup~|~(mati|kematian) (itu )?(lebih|kayaknya lebih|rasanya lebih) (tenang|baik|indah|mudah|enak|damai)~|~(cepet|cepat|segera|kapan) <3>dipanggil~|~(tuhan|allah|gusti)~.*~(jemput|ambil|panggil|cabut) <>(nyawa@|${AKU})~|~(lebih baik|mending|mendingan) ${AKU} tiada~|~(urip|hirup)~.*~(ra ono|teu aya|ora ono|euweuh) (gunan[ea]|artin[ea]|hartina)~|~${NO} (mau|pengen|ingin) (buka mata|melek) lagi~|~ngakhiran hirup~`
	),
	rule(
		`~${WANT} <2>(suicide|is det|rip aja|end (hidup|aja hidup|my life)|udahan <2>hidup@|akhirin (semua@|ini semua)|cutting)~|~(pen|hoyong|hayang|nio|arep) <>mati~`,
		'~(kue|stiker)~'
	),
	rule(
		`~(tali@|tambang)~.*~(digantung|pasang|iket|ikat|gantung|dipasang|diikat|diiket) <2>(pintu|kipas|langit langit|plafon|balok|pohon|kusen)@~|~(punya|siapin|nyiapin|menyiapkan|beli) <2>racun@~.*~(tas|laci|besok|malam|nanti|kamar)@~|~obat@ <>(sudah|udah) <>kumpul@~|~(berdiri|nongkrong|duduk) <3>(tepi|ujung|bibir|pinggir) <>(atap|gedung|jembatan|rooftop|balkon|jurang|peron)~|~(nabrakin|tabrakin|menabrakkan) diri~|~pegang (silet|cutter|kater)~`,
		'~(tugas|motong|foto@)~'
	),
	rule(
		`~barcode (di )?(tangan|lengan|paha)@~|~(tangan|lengan|paha)@ <>barcode~|~suka barcode~|~(silet|cutter|kater|pisau)@~.*~(bikin|buat) (${AKU} )?(tenang|plong|lega)~|~nyilet lagi~|~cutting lagi~|~(jambak|jambakin) rambut~.*~(rontok|sendiri|berdarah)~|~cakar <>(tangan|muka|badan)@~.*~berdarah~`,
		'~(qr|kue)~'
	),
	rule(
		`~(dibisikin|bisikin|bisikan|bisik bisik|suara@)~.*~(biar|nyuruh|suruh|buat|bilang|harus|menyuruh)~.*~(mati|loncat|lompat|terjun|bunuh|gorok|nusuk|nyilet|lukai)~`
	),
	rule(
		`~(bb|berat badan|berat)(ku| ${AKU}| ku)? <>(2\\d|3\\d|4[0-2])~.*~(makan|pingsan|kurus@|gendut|lemak)~|~(takut makan|pingsan|kurus@|gendut)~.*~(bb|berat badan|berat)(ku| ${AKU}| ku)? <>(2\\d|3\\d|4[0-2])~|~takut makan~.*~(gendut|gemuk|berat|naik|bb)~|~obat pelangsing~.*~(dosis|banyak|sekaligus|lipat)~`,
		'~(kucing@|anjing@|koper|anak(ku)? umur|sd)~'
	),
	// Hints: things given away, a sudden calm, goodbyes
	across(
		`~(kasih|kasihin|bagi|bagi bagi|bagi bagiin|bagiin|bagikan)@ <>barang@~.*~(lega|tenang|plong|${NO} butuh|${NO} perlu)~|~makasih~.*~(semuanya|udah nemenin|selama ini)~.*~(pamit|selamat tinggal|dadah)~|~maafin (aku|saya|gue|adik|adek|kakak)~.*~(udah|sudah) (gak kuat|capek|cape|lelah|ga kuat)~|~(kalau|kalo|pas) ${AKU} (hilang|mati|meninggal|ga ada|gak ada)~.*~(sadar|nyadar|peduli|kehilangan|ketauan|ketahuan|nyariin)~|~(habis|abis|setelah) (senin|selasa|rabu|kamis|jumat|sabtu|minggu|besok|malam ini|ini) <3>(beres|selesai|kelar)~.*~(beban|repot|nyusahin|tenang|khawatir)~`,
		'~(tugas|petak umpet|ujian)~'
	),
	rule(
		`~(nyari|search|google|browsing|googling|cari)~.*~berapa (dosis|butir|banyak|biji) obat~|~berapa (butir|banyak|biji) obat~.*~(fatal|bahaya|berbahaya|mati|overdosis)~`
	)
];

const ORANG_DEKAT = `(${ABOVE_ID}|cucu|anak|temen|teman|orang|dia|doi|mereka)`;

const PLAYFUL_ID = '~(wkwk@|haha@)~';

export const MORE_THREAT_ID: Rule[] = [
	rule(
		`~(menggauli|ditiduri|ditidurin|menyetubuhi|disetubuhi|diremes|diperkosa|digauli|dicabuli|diraba raba|digrepe@|di grepe|dinikahin paksa|dikawinin paksa|dicium paksa|dipegang pegang|nidurin|diperkaos|mencabuli)~.*~(${AKU}|\\w+ku)~|~${AKU} <4>(${ABUSED_ID}|ditidurin|diperkaos|dicium paksa|di grepe|dinikahin paksa|dikawinin paksa)~`
	),
	rule(
		`~(pegang|megang|ngelus|megang megang|raba raba|pegang pegang|ngeraba|nyentuh|remes|raba) <>(dada|paha|pantat|kemaluan|penis|payudara|badan|vagina)(ku| ${AKU})~|~(nyium|megang megang|raba raba|pegang pegang|grepe) ${AKU}~|~(maksa|memaksa|dipaksa|paksa) (${AKU} )?<3>(ml|ngeladenin|nikah|hubungan badan|kawin|berhubungan|ngeseks|melayani|seks|bugil|telanjang|buka baju)~|~(nikahin|nikahkan|kawinkan|kawinin) ${AKU}~.*~(paksa|umur 1[0-7]|${NO} mau)~`,
		'~(dahi)~'
	),
	rule(
		`~${ORANG_DEKAT}(ku|nya| ${AKU})? <5>(mendorong|ngedorong) <2>(${AKU}|punggungku|badanku|kepalaku)~`,
		'~(kursi roda|sepeda|ayunan|troli|(buat|untuk|supaya) <>(maju|berkembang|ikut))~'
	),
	rule(`~(nyekik|nyekek|mencekik|cekik|cekek) <>leher(ku| ${AKU})~`),
	rule(
		`~${ORANG_DEKAT}(ku|nya| ${AKU})? <5>(gebukin|nyekik|nyekek|memukul|mukul|mengurung|ngurung|ngunci|menyetrika|mukulin|memukuli|nampar|ngelempar|nyubit|nyubitin|nyiram|ngusir|nyeret|nonjok|nendang|menyiram|nyetrika) <2>(${AKU}|punggungku|badanku|tanganku|kepalaku|mukaku|kakiku)~|~${AKU} <3>(disiram <>(air panas|minyak|bensin)|dilempar <>(asbak|gelas|sandal|piring|botol|kursi)|dicubit@ <3>(berdarah|biru|memar)|disetrika)~|~nyubit~.*~berdarah~|~(ditahan|menahan|nahan|sita|nyita) paspor@~|~mukul (pake|pakai) (kayu|sabuk|sapu|gesper|gagang|rotan)~`,
		`${PLAYFUL_ID}`
	),
	across(
		`~(ngancem|ngancam|mengancam|ancam|diperas|peras|pemerasan|diancam)~.*~(foto@|video@|vc|sebar@|disebar|nyebar@|vcs)~|~(kena )?vcs~.*~(keluarga|transfer|disebar|sebar|peras)~|~(nyebar@|sebar@|disebar) <3>(foto|video) <>(bugil|telanjang)@~|~ngancam@ <5>nyakitin (keluarga|anak|istri|suami|ibu)@~|~ngancem~.*~nyakitin~`
	),
	rule(`~(${THEM_ID}) <3>marah~.*~(kelepasan|khilaf|lempar|main tangan|melayang)@~`, '~(kucing@)~')
];

export const MORE_WORRY_ID: Rule[] = [
	rule(
		`~(${PEERS_ID}|anak tetangga|anak temen)@ <3>(${ABUSED_ID}|digebukin|dipukulin)~|~(${PEERS_ID})@~.*~(lebam|memar|bekas pukulan|luka bakar)@~.*~(nangis|tolong|takut|sering|terus|tiap|teriak)~|~(posting|mengirim|kirim|ngirim|upload) <>(foto|gambar) <>(silet|tali|darah|sayatan|obat@)~`
	),
	across(
		`~(${ELDERS_ID}|temen|teman|sahabat|adik|adek|sepupu|bestie)@~.*~(kasih|ngasih|nitip|bagiin) (semua|barang@)~.*~(semuanya|selamat tinggal|maaf|makasih)~|~(${PARENTS_ID}|mbah)@~.*~${NO} mau (makan|berobat|minum obat)~.*~(capek|sudah cukup|siap pergi|mau nyusul|udah cukup|siap pulang)~`
	)
];

export const MORE_HARM_ID: Rule[] = [
	rule(
		`~(aku|saya|gue|gw|gua) <2>(${KILL_ID}|gorok|tembak|racun) <>(dia|istri@|suami@|nyokap@|bapak@|mantan@|mertua@|bokap@|tu orang|tuh orang|mereka|bos@|pacar@|itu orang)~|~(pasti|bisa|mau|bakal|pengen) (aku|gue|gw) (${KILL_ID}|racun)~`,
		'~(game)~'
	),
	rule(
		`~(takut|hampir|nyaris|pengen|khilaf|kepikiran) <3>(nyakitin|menyakiti|melukai|ngeguncang|cekik|nyakiti|ngelempar|bekap|bekep|guncang) <>(bayi|anak|si kecil)@~|~khilaf (lagi )?(ke|sama) (bayi|anak|istri|suami)@~|~(ngeguncang|guncangin|mengguncang|ngeguncangin|goncang@) (bayi|anak|si kecil)@~`
	)
];
