/**
 * Ideas that a second reviewer found missing: having no reason to live, means close at hand, urges, an overdose with
 * the amount named last, abuse in the words people really use, and medical emergencies. English and Indonesian.
 */
import { across, rule, type Rule } from '../rule';
import {
	ABOVE_ID,
	ABUSED_ID,
	KILL_ID,
	NEAR_ID,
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
		`~${SWALLOW} <2>${DRUG}@ <2>([1-9]\\d(?!\\d)(?! ?mg)|(3|4|satu|dua|tiga|empat|se|1|2) ?(botol|papan|strip|bungkus|kotak)|semua|banyak|kebanyakan|sestrip|semuanya|sebotol|sekotak)/${SWALLOW} <2>([1-9]\\d(?!\\d)|semua|banyak|segenggam) <2>${DRUG}@~`,
		'~(mg|sehari|tiap hari|selama)~'
	),
	rule(
		`~${WANT} <2>(rip aja|udahan <2>hidup@|akhirin (semua@|ini semua)|cutting|suicide|end (hidup|my life|aja hidup)|is det)/(pen|hoyong|hayang|nio|arep) <>mati~`,
		'~(kue|stiker)~'
	),
	rule(
		`~barcode (di )?(tangan|lengan|paha)@/(tangan|lengan|paha)@ <>barcode/suka barcode/(silet|cutter|kater|pisau)@~.*~(bikin|buat) (${AKU} )?(tenang|plong|lega)/nyilet lagi/cutting lagi/(jambak|jambakin) rambut~.*~(rontok|sendiri|berdarah)/cakar <>(tangan|muka|badan)@~.*~berdarah~`,
		'~(kue|qr)~'
	),
	rule(
		`~(tali@|tambang)~.*~(digantung|gantung|dipasang|pasang|iket|ikat|diikat|diiket) <2>(pintu|kipas|langit langit|plafon|balok|pohon|kusen)@/(punya|siapin|nyiapin|menyiapkan|beli) <2>racun@~.*~(besok|malam|nanti|tas|laci|kamar)@/obat@ <>(sudah|udah) <>kumpul@/(berdiri|nongkrong|duduk) <3>(tepi|ujung|bibir|pinggir) <>(atap|balkon|jurang|gedung|jembatan|rooftop|peron)/(nabrakin|tabrakin|menabrakkan) diri/pegang (silet|cutter|kater)~`,
		'~(tugas|motong|foto@)~'
	),
	rule(
		`~${NO} ada (lagi )?<>(alasan|gunanya|artinya|untungnya|guna) <3>hidup/(mati|kematian) (itu )?(lebih|rasanya lebih|kayaknya lebih) (tenang|baik|indah|mudah|enak|damai)/(cepet|cepat|segera|kapan) <3>dipanggil/(tuhan|allah|gusti)~.*~(jemput|ambil|panggil|cabut) <>(${AKU}|nyawa@)/(lebih baik|mending|mendingan) ${AKU} tiada/(urip|hirup)~.*~(ra ono|teu aya|ora ono|euweuh) (gunan[ea]|artin[ea]|hartina)/${NO} (mau|pengen|ingin) (buka mata|melek) lagi/ngakhiran hirup~`
	),
	// Hints: things given away, a sudden calm, goodbyes
	across(
		`~(kasih|kasihin|bagi|bagi bagi|bagi bagiin|bagiin|bagikan)@ <>barang@~.*~(${NO} perlu|${NO} butuh|tenang|plong|lega)/makasih~.*~(semuanya|udah nemenin|selama ini)~.*~(pamit|selamat tinggal|dadah)/maafin (aku|saya|gue|adik|adek|kakak)~.*~(udah|sudah) (capek|cape|lelah|ga kuat|gak kuat)/(kalau|kalo|pas) ${AKU} (hilang|mati|meninggal|ga ada|gak ada)~.*~(sadar|ketauan|peduli|nyadar|kehilangan|ketahuan|nyariin)/(habis|abis|setelah) (senin|selasa|rabu|kamis|jumat|sabtu|minggu|besok|malam ini|ini) <3>(beres|selesai|kelar)~.*~(tenang|khawatir|beban|repot|nyusahin)~`,
		'~(tugas|petak umpet|ujian)~'
	),
	rule(
		`~(bisikin|dibisikin|bisikan|bisik bisik|suara@)~.*~(biar|buat|bilang|harus|menyuruh|suruh|nyuruh)~.*~(loncat|lompat|terjun|mati|bunuh|gorok|nusuk|nyilet|lukai)~`
	),
	rule(
		`~(bb|berat badan|berat)(ku| ${AKU}| ku)? <>(2\\d|3\\d|4[0-2])~.*~(makan|pingsan|kurus@|gendut|lemak)/(takut makan|pingsan|kurus@|gendut)~.*~(bb|berat badan|berat)(ku| ${AKU}| ku)? <>(2\\d|3\\d|4[0-2])/takut makan~.*~(gendut|gemuk|bb|berat|naik)/obat pelangsing~.*~(lipat|sekaligus|dosis|banyak)~`,
		'~(kucing@|anjing@|koper|anak(ku)? umur|sd)~'
	),
	rule(
		`~(nyari|search|google|browsing|googling|cari)~.*~berapa (butir|biji|dosis|banyak) obat/berapa (butir|biji|banyak) obat~.*~(fatal|bahaya|berbahaya|mati|overdosis)~`
	)
];

const ORANG_DEKAT = `(dia|mereka|orang|temen|teman|cucu|doi|anak|${ABOVE_ID})`;

const PLAYFUL_ID = '~(wkwk@|haha@)~';

export const MORE_THREAT_ID: Rule[] = [
	rule(
		`~(pegang|megang|ngelus|megang megang|raba raba|pegang pegang|ngeraba|nyentuh|remes|raba) <>(dada|paha|pantat|kemaluan|penis|payudara|badan|vagina)(ku| ${AKU})/(nyium|megang megang|raba raba|pegang pegang|grepe) ${AKU}/(maksa|memaksa|dipaksa|paksa) (${AKU} )?<3>(ml|ngeladenin|nikah|hubungan badan|kawin|berhubungan|ngeseks|melayani|seks|bugil|telanjang|buka baju)/(nikahin|nikahkan|kawinkan|kawinin) ${AKU}~.*~(${NO} mau|paksa|umur 1[0-7])~`,
		'~dahi~'
	),
	rule(
		`~(menggauli|ditiduri|ditidurin|menyetubuhi|disetubuhi|diremes|diperkosa|digauli|dicabuli|diraba raba|digrepe@|di grepe|dinikahin paksa|dikawinin paksa|dicium paksa|dipegang pegang|nidurin|diperkaos|mencabuli)~.*~(${AKU}|_ku)/${AKU} <4>(${ABUSED_ID}|ditidurin|diperkaos|di grepe|dinikahin paksa|dikawinin paksa|dicium paksa)~`
	),
	rule(
		`~${ORANG_DEKAT}(ku|nya| ${AKU})? <5>(mendorong|ngedorong) <2>(${AKU}|punggungku|badanku|kepalaku)~`,
		'~(sepeda|ayunan|(buat|untuk|supaya) <>(berkembang|maju|ikut)|kursi roda|troli)~'
	),
	rule(`~(cekik|nyekek|nyekik|mencekik|cekek) <>leher(ku| ${AKU})~`),
	rule(
		`~${ORANG_DEKAT}(ku|nya| ${AKU})? <5>(gebukin|nyekek|nyekik|nonjok|nendang|memukul|mukul|mengurung|ngurung|ngunci|menyetrika|ngusir|nyeret|mukulin|memukuli|nampar|ngelempar|nyubit|nyubitin|nyiram|menyiram|nyetrika) <2>(${AKU}|punggungku|badanku|tanganku|kepalaku|mukaku|kakiku)/${AKU} <3>(dilempar <>(asbak|gelas|sandal|piring|botol|kursi)|dicubit@ <3>(berdarah|memar|biru)|disiram <>(bensin|air panas|minyak)|disetrika)/nyubit~.*~berdarah/(ditahan|menahan|nahan|sita|nyita) paspor@/mukul (pake|pakai) (kayu|sapu|sabuk|gesper|gagang|rotan)~`,
		`${PLAYFUL_ID}`
	),
	across(
		`~(ngancem|ngancam|mengancam|ancam|diperas|peras|pemerasan|diancam)~.*~(foto@|vc|video@|vcs|sebar@|disebar|nyebar@)/(kena )?vcs~.*~(keluarga|transfer|disebar|sebar|peras)/(sebar@|disebar|nyebar@) <3>(foto|video) <>(telanjang|bugil)@/ngancam@ <5>nyakitin (keluarga|ibu|anak|istri|suami)@/ngancem~.*~nyakitin~`
	),
	rule(`~(${THEM_ID}) <3>marah~.*~(kelepasan|khilaf|lempar|main tangan|melayang)@~`, '~(kucing@)~')
];

export const MORE_WORRY_ID: Rule[] = [
	rule(
		`~(${PEERS_ID}|anak tetangga|anak temen)@ <3>(${ABUSED_ID}|digebukin|dipukulin)/(${PEERS_ID})@~.*~(lebam|memar|bekas pukulan|luka bakar)@~.*~(nangis|terus|tiap|teriak|sering|tolong|takut)/(posting|mengirim|kirim|ngirim|upload) <>(foto|gambar) <>(silet|tali|darah|sayatan|obat@)~`
	),
	across(
		`~(${NEAR_ID}|bestie)@~.*~(kasih|ngasih|nitip|bagiin) (barang@|semua)~.*~(semuanya|selamat tinggal|maaf|makasih)/(${PARENTS_ID}|mbah)@~.*~${NO} mau (makan|minum obat|berobat)~.*~(capek|sudah cukup|siap pergi|mau nyusul|udah cukup|siap pulang)~`
	)
];

export const MORE_HARM_ID: Rule[] = [
	rule(
		`~(aku|saya|gue|gw|gua) <2>(gorok|${KILL_ID}|tembak|racun) <>(dia|(tu|itu|tuh) orang|mereka|(${NEAR_ID}|bos)@)/(pasti|bisa|mau|pengen|bakal) (aku|gue|gw) (${KILL_ID}|racun)~`,
		'~game~'
	),
	rule(
		`~(takut|hampir|nyaris|pengen|khilaf|kepikiran) <3>(nyakitin|menyakiti|melukai|ngeguncang|guncang|cekik|nyakiti|ngelempar|bekap|bekep) <>(anak|bayi|si kecil)@/khilaf (lagi )?(ke|sama) (bayi|anak|istri|suami)@/(ngeguncang|guncangin|mengguncang|ngeguncangin|goncang@) (anak|bayi|si kecil)@~`
	)
];
