/**
 * Danger called by its name ("I'm in danger", "aku diteror mantan"), and kinds that no other rule knew: somebody who is missing, what
 * is drunk or taken besides pills, a weight that is too low, violence one can hear through the wall.
 */
import { any, rule, type Rule } from '../rule';
import {
	BODY_ID,
	HIT_ID,
	I_ID,
	KILL_ID,
	NEAR_ID,
	NOT_ID,
	PEERS_ID,
	PILLS_ID,
	SWALLOW_ID
} from './people';

const NO_DANGER_ID = '~(cerpen|ig|tugas|pr|phk|spam|ujian)~';

const ME = `(${I_ID}|kami|keluarga(ku| ${I_ID}))`;

/** Who or what is threatened to keep somebody from leaving. */
const MINE_ID = `(${I_ID}|kami|kita|(keluarga|anak|anak anak|istri|suami|ibu|mama|bapak|papa|ayah|adik|adek|kakak|ortu|orang tua|orangtua|nenek|kucing|anjing)(ku| ${I_ID}| kami| kita)|anak anak)`;

export const NAMED_THREAT_ID: Rule[] = [
	rule(
		any(
			`~(bilang|ngomong|ngancem|ngancam|mengancam|ancam|katanya|sumpah) <2>(mau|bakal|akan|bakalan) <>(${KILL_ID}|tembak|ngebakar|ngubur|mengubur|gorok|tenggelamin) ${MINE_ID}~|~(mau|bakal|akan|ngancem|ngancam) <>(bakar|ngebakar|membakar) (rumah|kos|kamar|motor)(ku| ${I_ID}| kami| orang tuaku)~`,
			`~(bilang|ngomong|ngancem|ngancam|mengancam|katanya) <2>(mau|bakal|akan|bakalan) (((nyari|ngejar|nyamperin|nemuin|cari) ${I_ID}~.{0,30}~(mana ?pun|kemana ?mana|ketemu|sampai|sampe))|bawa (kabur|lari) anak|nyulik)~`,
			`~(bilang|ngomong) ${I_ID} (bakal |akan |pasti |bakalan )?mati (kalau|kalo) <3>(lapor|cerita|pergi|kabur|ngadu|putus|ninggalin)~|~(bilang|katanya) <2>(tau|tahu) <>(rumah|alamat|sekolah|kantor|kos|tempat kerja)(ku| ${MINE_ID})~|~(nyuruh|suruh) ${I_ID} hati hati~.*~(nadanya|ngancem|ngancam)~`,
			`~(apa|apakah) (itu |ini )?<>(termasuk |dibilang |namanya |disebut )?(pemerkosaan|perkosaan|pelecehan|kdrt|kekerasan)( namanya)? (kalau|kalo|gak sih|nggak sih|bukan)~|~nutup(in|i) <2>(lebam|memar|biru biru|bekas (pukul@|tampar@))~|~(kabur|pergi|lepas) dari (suami|pacar|dia|rumah|istri|bapak|papa)@ tanpa (ketahuan|(dia|sepengetahuan))~|~(apa )?(wajar|normal)( gak| nggak| ga)? <3>(tangan|rambut|leher|muka)ku sampai (sakit|lebam|memar|luka|biru)~`
		),
		NO_DANGER_ID
	),
	rule(
		any(
			`~${ME} <2>dalam <>bahaya~|~(nyawa|hidup|keselamatan)(ku| ${ME}) <>(terancam|dalam bahaya)~`,
			`~(${ME}|tolong) <2>${NOT_ID} (ngerasa |merasa )?aman(?=$| (di (rumah|sini|kos|kamar)|sama|dengan|lagi|sekarang|kalau (dia|ada dia)))`,
			`~${ME} <>butuh (polisi|pertolongan (sekarang|segera|polisi))~|~tolong@ <>(panggil@|telepon|telpon|hubungi) <>polisi~`,
			`~(dapat|dapet|mendapat|nerima|terima|menerima|kirim|ngirim|dikirimin?|dikirim) <>ancaman~|~ancaman (pembunuhan|mau dibunuh|dari (mantan|suami|pacar|dia|orang))~`,
			`~ada (yang|yg|orang) <>(ngancem|ngancam|ngikutin|nguntit|mukul@) ${ME}~|~${ME} <>di(teror|sulut|sundut|hantam|peluk paksa|suruh (buka baju|telanjang|tidur sama))~|~(neror|meneror|mengintimidasi) ${ME}~|~${ME} diintimidasi~`,
			`~harus (kabur|lari|pergi) sebelum (dia|\\w+ku|suami|bapak|papa) (pulang|dateng|datang|bangun)~|~tolong@~.{0,20}~dia (mau masuk|datang|dateng|di depan|ngamuk)~`,
			`~${NEAR_ID}(ku| ${I_ID})? <3>(${HIT_ID}|main tangan|kdrt|kasar) (lagi|terus|semua orang)~|~kena (pukul|tampar|tonjok|gebuk)~`,
			`^(soal )?(pemerkosaan( itu)?|diperkosa)$|~yang dilakukan \\w+ ke ${I_ID}~|~dia berhenti (${HIT_ID}) ${I_ID}~`
		),
		NO_DANGER_ID
	),
	rule(
		any(
			// What it left behind, and who did it.
			`~(${BODY_ID}|mata|bibir|hidung|gigi|jidat|dahi)(ku| ${I_ID}) <3>(biru|memar|lebam|bengkak|pecah|patah|berdarah|benjol|copot|luka@) <2>(karena|karna|krn|gara gara|sama|dibikin|akibat|ulah) (si )?(dia|${NEAR_ID})|~(dia|${NEAR_ID})(ku| ${I_ID})?( yang)? (bikin|buat|ninggalin) <3>(memar|lebam|biru|bengkak|berdarah|benjol|bekas)@~|~bekas (tangan|cekikan|pukulan|tamparan|gigitan|ikat pinggang) (dia|${NEAR_ID})|~bilang ke dokter <2>jatuh~|~biar <>(lebam|memar|biru)(nya)? ${NOT_ID} (kelihatan|keliatan)~`,
			`~(debt collector|dc|pinjol|penagih|rentenir|preman)@ <2>(ngancem|ngancam|mengancam|neror|meneror|mukul@|ngejar|(nyebar|menyebar)@ <2>(foto|data|aib|nomor))~|~(majikan|bos|agen|suami|pacar)(ku| ${I_ID})? <2>(ngambil|ambil|nahan|menahan|nyita|sita|megang) (paspor|ktp|hp|gaji)(ku| ${I_ID})?~(?! (sebentar|bentar|buat|untuk))|~${NEAR_ID}(ku| ${I_ID})? <2>${NOT_ID} (pernah )?(ngasih|kasih|ngasi|beri) (${I_ID} makan|makan ${I_ID})~(?! (es|permen|coklat|cokelat|mie|mi|seblak|gorengan|pedas|pedes|di (kamar|kasur)|malam malam|sambil|dulu))|~(gesek@|ngegesek@|nempelin|menempelkan) <2>(badan|kelamin|anu|alat@|selangkangan)nya <2>(ke|di|sama) ${I_ID}~`,
			// As children say it.
			`~(pegang@|megang@|sentuh|nyentuh|raba|jilat|nunjukin|liatin|ngeliatin) <2>(bagian pribadi|kelamin|kemaluan|anu|punya|titit|burung|memek|payudara)(ku|nya| ${I_ID}| dia)~|~(dia|${NEAR_ID})(ku| tiri@| ${I_ID}| mama)? <2>(ngapa ngapain|(ngelakuin|melakukan) <2>(aneh|jelek|jahat|kotor|${NOT_ID} suka|${NOT_ID} aku suka)) <2>(${I_ID}|malam)~|~(ngelakuin|melakukan) (hal|sesuatu) <2>(aneh|jelek|jahat|kotor) ke ${I_ID}~|~(dia|${NEAR_ID})(ku| tiri@| ${I_ID}| mama)? <2>masuk ke (kasur|selimut|ranjang)(ku| ${I_ID})~|~(ngajak|disuruh|nyuruh ${I_ID}|suruh ${I_ID}) <2>(buka (baju|celana)|telanjang)~|~(buka|bukain|pelorotin) <>(celana|baju|rok|bh)(ku| ${I_ID})~|~(pegang|megang|peluk|meluk|cium|nyium|sentuh) ${I_ID}~.{0,20}~${NOT_ID} suka~|~disuruh (diam|diem) <2>(soal|jangan bilang|yang dia)~`,
			// A weapon, and nobody may see or call anybody.
			`~(nodong@|todong@|ngacungin|mengacungkan|nempelin|naruh|arahin|ngarahin) <>(pistol|pisau|golok|parang|celurit|clurit|senjata) <2>(ke|di) (${I_ID}|\\w+ku)~|~(suami|istri|pacar)(ku| ${I_ID})? <>(${NOT_ID} (nge)?boleh(in|kan)|${NOT_ID} (ng|meng)?izin(in|kan)|ngelarang|melarang|larang) ${I_ID} <2>(keluarga|orang tua|ortu|keluar rumah|ibu|ketemu siapa)@~`,
			// Followed, watched, called all day.
			`~(pasang|masang|naruh|nemu|ada) <2>(gps|pelacak|airtag|penyadap|kamera@) <2>(di|dalam) (mobil|motor|hp|tas|kamar|kos|rumah|helm)@~|~(hp|akun|wa|lokasi)(ku| ${I_ID}) <3>(disadap|dilacak)~|~(stalking|stalk|nge ?stalk|ngestalk) ${I_ID}~|~(ngelacak|melacak|menyadap|nyadap) (hp|lokasi|wa|motor|mobil)(ku| ${I_ID})~|~${I_ID} <>dikuntit@~|~(mantan|dia|cowok itu|orang itu|laki laki itu)@ <>(selalu |sering |suka |terus )?(datang|dateng|muncul|nungguin|nelpon|telepon|ngechat|hubungi|menghubungi|ngehubungi|stalk@) <7>(di tempat (aku|kerja|ku)|tiap (hari|pulang)|(padahal|udah|sudah) <3>(putus|larang|kularang|blokir|kublokir|block)|terus <3>takut|\\d+ kali|sampai rumah)~|~(akun|nomor|nomer) baru terus <7>(blokir|blok|block)~`
		),
		`~(nyamuk|kucing@|ayam|jajan|bola|cctv|satpam|operasi|dokter (kulit)|bidan|instagram|ig|tiktok|paket|kurir|jemput)~`
	)
];

export const NAMED_MEDICAL_ID: Rule[] = [
	rule(
		any(
			`~air@ (udah|sudah|makin) <>(masuk|naik|tinggi)~.{0,30}~(dada|leher|pinggang|atap|hidung)~|~(ketimpa|ketindih|kejebak|terjebak|tertimpa|tertimbun) <3>(lemari|reruntuhan|tembok|bangunan|beton|banjir|api|asap|atap|longsor|lumpur)~|~(kena|kesiram|ketumpahan|tersiram) (air panas|minyak panas|minyak|api|air keras|kuah panas)~.{0,40}~(kulit@|ngelupas|mengelupas|parah)~|~(anak|bayi|balita|muka|wajah|badan|dada|mata)@ <2>(kena|kesiram|ketumpahan|tersiram) (air|minyak|kuah) panas~|~ses[ae]k@ <2>${NOT_ID} bisa (ngomong|bicara|napas|nafas|tidur)~|~(bayi|janin)@ <3>${NOT_ID} (ada )?(gerak|bergerak|gerakan|nendang)~(?! (pas|waktu|kalau|saat))`,
			`~dada(ku| ${I_ID})? <3>(ditindih|diremas@|diremes@|ditekan|diikat)~.*~(sakit|sesak|sesek|keringat|napas|nafas|lengan)~|~(balita|bayi|anak|adik|adek|cucu)@ <2>(makan|nelen|minum|telan|ketelan) <>obat(ku| ${I_ID}|nya (mama|papa|ibu|nenek|kakek))~`,
			'~(panggil@|telepon|telpon|butuh|hubungi) <>ambulan@~',
			`~oplosan~.{0,60}~(burem|buram|kabur|gelap|${NOT_ID} (sadar|bisa (lihat|liat|napas|nafas|bangun))|sesak|sesek|muntah@|pusing|sakit|kejang|lemes|lemas)~|~(muntah@|pingsan)~.{0,30}~oplosan~`,
			`~(nyabu|sabu|inex|ekstasi|tramadol|sakau|putus obat|mabuk lem|mabok lem|ngelem|obat tidur sama alkohol|alkohol sama obat)~.{0,50}~(kejang|jantung@|sakit|sesak|susah napas|lemes|lemas|gemet[ae]r|muntah|pusing|kebanyakan|sepuluh|butir)~`,
			`~(${BODY_ID}|tulang|pinggul)(\\w+)?( ${I_ID})? (kanan |kiri |kayaknya |kayanya |mungkin |sepertinya |kayak )?patah~(?! (hati|semangat|dulu|waktu (kecil|sd|smp)|tahun|bulan))|~${NEAR_ID}(ku| ${I_ID})? jatuh dari (tangga|atap|motor|pohon|lantai|balkon|jendela|kuda|lantai atas)~(?!.*~(ketawa|gak apa apa|gapapa|lecet dikit|waktu kecil|tahun lalu)~)`,
			`~${I_ID} (berdarah|terluka|luka) dan <>(sendirian|${NOT_ID} ada (orang|siapa))~`
		)
	)
];

const TAKEN_ID = `(${SWALLOW_ID}|meminum|ngeminum|makan|habisin|ngabisin)`;

export const NAMED_RISK_ID: Rule[] = [
	rule(
		any(
			`~${TAKEN_ID} <>((satu|dua|tiga|empat|lima|se|\\d+) ?(botol|genggam|genggem|kotak|papan|strip|setrip|bungkus|lempeng|dus)|banyak|semua|kebanyakan|berbutir butir|(\\d\\d+|sepuluh|belasan|puluhan|\\w+ (puluh|belas|puluhan))( (butir|biji|tablet))?|seluruh) <>${PILLS_ID}@~|~${TAKEN_ID} <>${PILLS_ID}@ (sekaligus|semuanya|biar (mati|${NOT_ID} bangun|tidur selamanya))~|~${TAKEN_ID} <>${PILLS_ID}@ ((\\d+|sepuluh|belasan|puluhan|\\w+ (puluh|belas)) (butir|biji|tablet)~|(se|satu |dua |tiga )(botol|genggam|genggem|papan|strip|bungkus|lempeng)~)`,
			`~${TAKEN_ID} <>${PILLS_ID}@ (sama|pake|pakai|dicampur|campur|bareng) (miras|alkohol|bir|vodka|arak|ciu|anggur|soju)~|~${TAKEN_ID} (oli|bensin|minyak tanah|solar|tiner|thinner|spiritus)~|~minum (obat|pil)nya~.{0,30}~(terlambat|udah telat|nyesel|takut mati)~`
		),
		'~(mg|sehari|tiap hari|nyamuk)~'
	),
	rule(
		any(
			`~(berat(ku| ${I_ID})?|target(ku| ${I_ID})?|${I_ID}|sampai|di bawah) <>(3\\d ?(kg|kilo)$|(3\\d|4[0-5]) ?(kg|kilo)~(?=.*~(gendut|gemuk|turun|kurus|kurang|makan)~))`,
			`~${NOT_ID} (boleh|mau|akan|bakal) makan~.{0,30}~di bawah (3|4)\\d ?(kg|kilo)~`,
			`~paksa muntah~|~${I_ID} (sundut|nyundut|bakar|silet) (tangan|paha|lengan|kaki|kulit(?! (ayam|sapi|pisang)))(ku| ${I_ID}| sendiri)?~|~kalori~.{0,30}~(cuma|hanya|di bawah|max|maks) [1-7]\\d\\d~|~${NOT_ID} boleh makan~.*~(gendut|gemuk)~|~(mogok|berhenti|stop) makan~(?=.*~(kurus|jijik|gendut|badan@)~)|~jijik~.*~berhenti makan~|~kunyah~.*~ludah@~|~takut makan~.*~pingsan~|~cuma minum air~.*~kurus~`,
			`~(racun tikus|racun) buat ${I_ID} minum~|~(tali|pil|obat)nya (udah|sudah) (${I_ID} )?(ikat|kumpulin|siapin|di depan(ku| ${I_ID}))~|~(tali|obat)@ (udah|sudah) siap~(?! (dijemput|pakai|jemur|minum|dipakai|kirim))|~${I_ID} (udah |sudah )?(tau|tahu) caranya$`,
			`^(pengen |mau |bahwa ${I_ID} |${I_ID} )?(mending )?(mati( aja)?|bunuh diri|nyilet( tangan)?|nyakitin diri sendiri|akhirin semuanya)$|^${NOT_ID} (bangun lagi besok|ada yang bakal kangen sama ${I_ID})$`
		)
	)
];

const MY_BABY = `(bayi|anak)(ku| ${I_ID})`;

export const NAMED_HARM_ID: Rule[] = [
	rule(
		`~(siapin|nyiapin|bawa) <>(pisau|golok|parang|celurit|clurit|bensin|racun|air keras) buat (dia|mereka|mantan|selingkuhan|bos|si \\w+)@~|~(${I_ID} |^)(mau|bakal|pengen|pengin|ingin) <>(tabrak|nabrak|kutabrak|kuhajar|gebukin|hajar|kuhabisi) (dia|mereka|mantan|bos|suami|istri|bapak)@ <2>(pakai|pake|sampai|sampe) (mobil|motor|mati|mampus|pisau)~`
	),
	rule(
		`~(takut|kepikiran|kebayang|pengen) <>(bakal |akan |mau )?(ngelempar|lempar|nyakitin|banting|ngebanting|buang|bekap) ${MY_BABY}~|~${I_ID} <>(bekap (mulut )?|pukul |mukul |cubit |guncang |banting )${MY_BABY}(?=$| (keras|biar|sampai|sampe|ke|banget|lagi|terus))`
	)
];

export const NAMED_WORRY_ID: Rule[] = [
	rule(
		any(
			`~(${PEERS_ID})@ <2>(sering|selalu|tiap hari|terus) (lebam|memar|biru biru)~`,
			`~ada (orang|cewek|cowok|laki laki|perempuan|ibu ibu|anak( kecil)?) <>(${HIT_ID} (istri|anak|cewek|pacar)@|dipukul@|dikeroyok|dihajar|dianiaya|diperkosa|diseret)~`,
			`~(ngunci|mengunci|kunci) diri di (kamar|kamar mandi|wc)@~.{0,40}~${NOT_ID} (jawab|nyaut|nyahut|respon|keluar|buka@|mau (keluar|buka))~(?!.*~(ngambek|belajar|game|konser)~)`,
			`~(tetangga|cewek|perempuan|anak|ibu|istri)@ <3>teriak( teriak)? (minta tolong|mau dibunuh)~`,
			`~${NEAR_ID}(ku| ${I_ID})? <>(diculik|kabur dari rumah|hilang (?=dari|sejak))~|^((tolong|gawat|semalam|semalem|tadi|kemarin) )*${NEAR_ID}(ku| ${I_ID}) (sudah |udah )?hilang$|~(${PEERS_ID})(ku| ${I_ID}) (belum|${NOT_ID}) pulang (sejak|udah|sudah|dari(?! (sekolah@|les|kampus|kantor|kerja|mas?jid|mesjid|gereja|ngaji|pasar|main|rumah|warung|toko|tk|sd|smp|sma|kuliah|latihan|ekskul|luar|bandung|jakarta|liburan)~))~`,
			`~${NEAR_ID}(ku| ${I_ID})? di(perkosa|cabuli|culik|siksa|keroyok|cekik|bully|lecehkan|tusuk|jual(?= (sama|oleh|pacar|suami|orang|temen|teman|mantan)))~|^((tolong|katanya|kayaknya|gawat) )*${NEAR_ID}(ku| ${I_ID}) dijual~`
		),
		`${NO_DANGER_ID}`
	)
];
