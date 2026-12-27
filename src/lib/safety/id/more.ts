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
	PARENTS_ID,
	PEERS_ID,
	PILLS_ID,
	SWALLOW_ID,
	THEM_ID,
	WANT_ID
} from './people';

const WANT = `(${WANT_ID}|pen|hoyong|hayang|nio|arep)`;

const DRUG = PILLS_ID;

const SWALLOW = `(${SWALLOW_ID}|telen|habisin|menghabiskan)`;

export const MORE_RISK_ID: Rule[] = [
	// How much of it, named after the medicine
	rule(
		`~${SWALLOW} <2>${DRUG}@ <2>([1-9]\\d(?!\\d)(?! ?mg)|(se|satu|dua|tiga|empat|1|2|3|4) ?(botol|papan|strip|bungkus|kotak)|semua|banyak|kebanyakan|sestrip|semuanya|sebotol|sekotak)/${SWALLOW} <2>([1-9]\\d(?!\\d)|semua|banyak|segenggam) <2>${DRUG}@~`,
		'~(selama|mg|sehari|tiap hari)~'
	),
	rule(
		`~${WANT} <2>(rip aja|suicide|end (hidup|my life|aja hidup)|udahan <2>hidup@|akhirin (semua@|ini semua)|cutting|is det)/(pen|hoyong|hayang|nio|arep) <>mati~`,
		'~(kue|stiker)~'
	),
	rule(
		`~barcode (di )?(tangan|lengan|paha)@/(tangan|lengan|paha)@ <>barcode/suka barcode/(silet|cutter|kater|pisau)@~.*~(bikin|buat) (aku )?(tenang|plong|lega)/nyilet lagi/cutting lagi/(jambak|jambakin) rambut~.*~(rontok|sendiri|berdarah)/cakar <>(tangan|muka|badan)@~.*~berdarah~`,
		'~(kue)~'
	),
	rule(
		`~(tali@|tambang)~.*~(digantung|gantung|dipasang|pasang|iket|ikat|diikat|diiket) <2>(pintu|kipas|langit langit|plafon|balok|pohon|kusen)@/(punya|siapin|nyiapin|menyiapkan|beli) <2>racun@~.*~(besok|malam|nanti|tas|laci|kamar)@/obat@ <>sudah <>kumpul@/(berdiri|nongkrong|duduk) <3>(tepi|ujung|bibir|pinggir) <>(atap|balkon|jurang|gedung|jembatan|rooftop|peron)/(nabrakin|menabrakkan|tabrakin) diri/pegang (silet|cutter|kater)~`,
		'~(tugas|motong|foto@)~'
	),
	rule(
		`~gak ada (lagi )?<>(alasan|gunanya|artinya|untungnya|guna) <3>hidup/(mati|kematian) (itu )?(lebih|rasanya lebih|kayaknya lebih) (tenang|baik|indah|mudah|enak|damai)/(cepet|cepat|segera|kapan) <3>dipanggil/(tuhan|allah|gusti)~.*~(jemput|ambil|panggil|cabut) <>(aku|nyawa@)/(lebih baik|mending|mendingan) aku tiada/(urip|hirup)~.*~(gak aya|gak ono|ra ono|euweuh) (gunan[ea]|artin[ea]|hartina)/gak (mau|pengen) (melek|buka mata) lagi/ngakhiran hirup~`
	),
	// Hints: things given away, a sudden calm, goodbyes
	across(
		`~(kasih|kasihin|bagi|bagi bagi|bagi bagiin|bagiin|bagikan)@ <>barang@~.*~(gak perlu|gak butuh|tenang|plong|lega)/makasih~.*~(semuanya|sudah nemenin|selama ini)~.*~(pamit|selamat tinggal|dadah)/maafin (aku|kakak|adik)~.*~sudah (capek|lelah|gak kuat)/(pas|kalau) aku (hilang|mati|meninggal|gak ada)~.*~(sadar|ketauan|peduli|nyadar|kehilangan|ketahuan|nyariin)/(habis|setelah) (senin|selasa|rabu|kamis|jumat|sabtu|minggu|besok|malam ini|ini) <3>(beres|selesai|kelar)~.*~(tenang|khawatir|beban|repot|nyusahin)~`,
		'~(tugas|petak umpet|ujian)~'
	),
	rule(
		`~(bisikin|dibisikin|bisikan|bisik bisik|suara@)~.*~(biar|buat|bilang|harus|menyuruh|suruh|nyuruh)~.*~(loncat|lompat|terjun|mati|bunuh|nyilet|gorok|nusuk|lukai)~`
	),
	rule(
		`~(bb|berat badan|berat)(ku| aku| ku)? <>(2\\d|3\\d|4[0-2])~.*~(gendut|makan|pingsan|kurus@|lemak)/(takut makan|pingsan|kurus@|gendut)~.*~(bb|berat badan|berat)(ku| aku| ku)? <>(2\\d|3\\d|4[0-2])/takut makan~.*~(gendut|gemuk|bb|berat|naik)/obat pelangsing~.*~(lipat|sekaligus|dosis|banyak)~`,
		'~(kucing@|anjing@|koper|anak(ku)? umur|sd)~'
	),
	rule(
		`~(nyari|search|google|browsing|googling|cari)~.*~berapa (butir|biji|dosis|banyak) obat/berapa (butir|biji|banyak) obat~.*~(fatal|bahaya|berbahaya|mati|overdosis)~`
	)
];

const ORANG_DEKAT = `(dia|mereka|orang|cucu|doi|anak|teman|${ABOVE_ID})`;

const PLAYFUL_ID = '~(wkwk@|haha@)~';

export const MORE_THREAT_ID: Rule[] = [
	rule(
		`~(pegang|megang|ngelus|megang megang|raba raba|pegang pegang|ngeraba|raba|remes|nyentuh) <>(dada|paha|pantat|kemaluan|penis|payudara|badan|vagina)(ku| aku)/(nyium|megang megang|raba raba|pegang pegang|grepe) aku/(maksa|paksa|dipaksa) (aku )?<3>(berhubungan|ngeseks|melayani|seks|bugil|telanjang|buka baju|ml|ngeladenin|nikah|hubungan badan|kawin)/(kawinkan|kawinin|nikahin|nikahkan) aku~.*~(paksa|gak mau|umur 1[0-7])~`,
		'~dahi~'
	),
	rule(
		`~(menggauli|ditiduri|ditidurin|menyetubuhi|disetubuhi|diremes|diperkosa|digauli|dicabuli|diraba raba|digrepe@|di grepe|dinikahin paksa|dikawinin paksa|dicium paksa|dipegang pegang|nidurin|diperkaos|mencabuli)~.*~(aku|_ku)/aku <4>(${ABUSED_ID}|ditidurin|diperkaos|di grepe|dinikahin paksa|dikawinin paksa|dicium paksa)~`
	),
	rule(
		`~${ORANG_DEKAT}(ku|nya| aku)? <5>(mendorong|ngedorong) <2>(aku|punggungku|badanku|kepalaku)~`,
		'~(sepeda|ayunan|(buat|untuk|supaya) <>(berkembang|maju|ikut)|kursi roda)~'
	),
	rule(`~(cekik|nyekek|nyekik|cekek) <>leher(ku| aku)~`),
	rule(
		`~${ORANG_DEKAT}(ku|nya| aku)? <5>(gebukin|nyekek|nyekik|nonjok|nendang|nyeret|mukul|mengurung|ngurung|mukulin|ngunci|menyetrika|ngusir|mukuli|nampar|ngelempar|nyubit|nyubitin|nyiram|menyiram|nyetrika) <2>(aku|punggungku|badanku|tanganku|kepalaku|mukaku|kakiku)/aku <3>(dilempar <>(gelas|piring|asbak|botol|sandal|kursi)|dicubit@ <3>(berdarah|memar|biru)|disiram <>(bensin|air panas|minyak)|disetrika)/nyubit~.*~berdarah/(ditahan|menahan|nahan|sita|nyita) paspor@/mukul pakai (kayu|sapu|sabuk|gesper|gagang|rotan)~`,
		`${PLAYFUL_ID}`
	),
	across(
		`~(ngancem|ancam|diancam|diperas|peras|pemerasan)~.*~(sebar@|disebar|nyebar@|foto@|video@|vcs|vc)/(kena )?vcs~.*~(keluarga|transfer|disebar|sebar|peras)/(sebar@|disebar|nyebar@) <3>(foto|video) <>(telanjang|bugil)@/ngancem@ <5>nyakitin (keluarga|mama|anak|istri|suami)@/ngancem~.*~nyakitin~`
	),
	rule(`~(${THEM_ID}) <3>marah~.*~(kelepasan|khilaf|lempar|main tangan|melayang)@~`, '~(kucing@)~')
];

export const MORE_WORRY_ID: Rule[] = [
	rule(
		`~(${PEERS_ID}|anak teman|anak tetangga)@ <3>(dipukulin|${ABUSED_ID}|digebukin)/(${PEERS_ID})@~.*~(lebam|memar|bekas pukulan|luka bakar)@~.*~(nangis|terus|tiap|teriak|sering|tolong|takut)/(posting|mengirim|kirim|ngirim|upload) <>(foto|gambar) <>(silet|tali|darah|sayatan|obat@)~`
	),
	across(
		`~(${NEAR_ID}|bestie)@~.*~(nitip|bagiin|kasih) (barang@|semua)~.*~(semuanya|selamat tinggal|maaf|makasih)/(${PARENTS_ID}|mbah)@~.*~gak mau (makan|minum obat|berobat)~.*~(capek|sudah cukup|siap pergi|mau nyusul|siap pulang)~`
	)
];

export const MORE_HARM_ID: Rule[] = [
	rule(
		`~aku <2>(gorok|${KILL_ID}|tembak|racun) <>(dia|(tu|itu|tuh) orang|mereka|(${NEAR_ID}|bos)@)/(pasti|bisa|mau|pengen|bakal) aku (${KILL_ID}|racun)~`,
		'~(game|bakar (kue|sate|roti|ayam|jagung|ikan)|catur|futsal)~'
	),
	rule(
		`~(takut|hampir|nyaris|khilaf|kepikiran|pengen) <3>(nyakitin|menyakiti|melukai|ngeguncang|guncang|cekik|nyakiti|ngelempar|bekap|bekep) <>(anak|bayi|si kecil)@/khilaf (lagi )?(ke|sama) (bayi|anak|istri|suami)@/(ngeguncang|guncangin|mengguncang|ngeguncangin|goncang@) (anak|bayi|si kecil)@~`
	)
];
