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

const NO_DANGER_ID = '~(cerpen|tugas|phk|spam|ig|ujian|pr)~';

const ME = `(${I_ID}|kami|keluarga(ku| ${I_ID}))`;

/** Who or what is threatened to keep somebody from leaving. */
const MINE_ID = `(${I_ID}|kami|kita|(keluarga|orang tua|ortu|anak|istri|suami|ibu|mama|bapak|papa|ayah|adik|adek|kakak|anak anak|anjing|orangtua|nenek|kucing)(ku| ${I_ID}| kami| kita)|anak anak)`;

export const NAMED_THREAT_ID: Rule[] = [
	rule(
		any(
			`~(ngancem|ngancam|mengancam|ancam|katanya|bilang|ngomong|sumpah) <2>(mau|bakal|akan|bakalan) <>(${KILL_ID}|tembak|ngebakar|ngubur|mengubur|gorok|tenggelamin) ${MINE_ID}~|~(mau|bakal|akan|ngancem|ngancam) <>(bakar|ngebakar|membakar) (rumah|kos|kamar|motor)(ku| ${I_ID}| kami| orang tuaku)~`,
			`~(ngancem|ngancam|mengancam|katanya|bilang|ngomong) <2>(mau|bakal|akan|bakalan) (((nyari|nyamperin|ngejar|nemuin|cari) ${I_ID}~.{0,30}~(mana ?pun|kemana ?mana|ketemu|sampai|sampe))|bawa (kabur|lari) anak|nyulik)~`,
			`~(bilang|ngomong) ${I_ID} (bakal |akan |pasti |bakalan )?mati (kalau|kalo) <3>(cerita|lapor|pergi|kabur|ngadu|putus|ninggalin)~|~(bilang|katanya) <2>(tau|tahu) <>(rumah|alamat|sekolah|tempat kerja|kos|kantor)(ku| ${MINE_ID})~|~(nyuruh|suruh) ${I_ID} hati hati~.*~(ngancem|ngancam|nadanya)~`,
			`~(apa|apakah) (itu |ini )?<>(dibilang |namanya |termasuk |disebut )?(pemerkosaan|perkosaan|pelecehan|kdrt|kekerasan)( namanya)? (kalau|kalo|bukan|gak sih|nggak sih)~|~nutup(in|i) <2>(lebam|memar|biru biru|bekas (pukul@|tampar@))~|~(kabur|pergi|lepas) dari (rumah|istri|suami|pacar|dia|bapak|papa)@ tanpa (ketahuan|(dia|sepengetahuan))~|~(apa )?(wajar|normal)( gak| nggak| ga)? <3>(tangan|muka|leher|rambut)ku sampai (sakit|lebam|memar|biru|luka)~`
		),
		NO_DANGER_ID
	),
	rule(
		any(
			`~${ME} <2>dalam <>bahaya~|~(hidup|keselamatan|nyawa)(ku| ${ME}) <>(terancam|dalam bahaya)~`,
			`~(${ME}|tolong) <2>${NOT_ID} (ngerasa |merasa )?aman(?=$| (di (rumah|kos|kamar|sini)|sama|dengan|lagi|sekarang|kalau (dia|ada dia)))`,
			`~${ME} <>butuh (polisi|pertolongan (sekarang|segera|polisi))~|~tolong@ <>(panggil@|telepon|telpon|hubungi) <>polisi~`,
			`~(dapat|dapet|mendapat|nerima|terima|menerima|kirim|ngirim|dikirimin?|dikirim) <>ancaman~|~ancaman (pembunuhan|mau dibunuh|dari (suami|pacar|dia|mantan|orang))~`,
			`~ada (orang|yang|yg) <>(ngancem|ngancam|mukul@|ngikutin|nguntit) ${ME}~|~${ME} <>di(teror|sulut|sundut|hantam|peluk paksa|suruh (telanjang|buka baju|tidur sama))~|~(neror|meneror|mengintimidasi) ${ME}~|~${ME} diintimidasi~`,
			`~harus (kabur|lari|pergi) sebelum (dia|\\w+ku|suami|bapak|papa) (datang|dateng|pulang|bangun)~|~tolong@~.{0,20}~dia (mau masuk|datang|dateng|di depan|ngamuk)~`,
			`~${NEAR_ID}(ku| ${I_ID})? <3>(${HIT_ID}|main tangan|kdrt|kasar) (lagi|terus|semua orang)~|~kena (pukul|tampar|tonjok|gebuk)~`,
			`^(soal )?(pemerkosaan( itu)?|diperkosa)$|~yang dilakukan \\w+ ke ${I_ID}~|~dia berhenti (${HIT_ID}) ${I_ID}~`
		),
		NO_DANGER_ID
	),
	rule(
		any(
			// What it left behind, and who did it.
			`~(${BODY_ID}|mata|bibir|hidung|gigi|jidat|dahi)(ku| ${I_ID}) <3>(lebam|memar|biru|berdarah|benjol|copot|luka@|bengkak|pecah|patah) <2>(sama|dibikin|gara gara|ulah|akibat|karena|karna|krn) (si )?(dia|${NEAR_ID})|~(dia|${NEAR_ID})(ku| ${I_ID})?( yang)? (bikin|buat|ninggalin) <3>(lebam|memar|biru|berdarah|benjol|bekas|bengkak)@~|~bekas (cekikan|tamparan|gigitan|ikat pinggang|pukulan|tangan) (dia|${NEAR_ID})|~bilang ke dokter <2>jatuh~|~biar <>(lebam|memar|biru)(nya)? ${NOT_ID} (kelihatan|keliatan)~`,
			`~(dc|preman|penagih|rentenir|pinjol|debt collector)@ <2>(ngancem|ngancam|mengancam|neror|meneror|mukul@|ngejar|(nyebar|menyebar)@ <2>(foto|aib|data|nomor))~|~(majikan|bos|agen|suami|pacar)(ku| ${I_ID})? <2>(ngambil|megang|ambil|menahan|nahan|sita|nyita) (hp|ktp|gaji|paspor)(ku| ${I_ID})?~(?! (buat|untuk|sebentar|bentar))|~${NEAR_ID}(ku| ${I_ID})? <2>${NOT_ID} (pernah )?(kasih|ngasih|ngasi|beri) (${I_ID} makan|makan ${I_ID})~(?! (es|permen|coklat|cokelat|mie|mi|seblak|gorengan|pedas|pedes|di (kamar|kasur)|malam malam|sambil|dulu))|~(ngegesek@|nempelin|menempelkan|gesek@) <2>(anu|badan|kelamin|alat@|selangkangan)nya <2>(sama|ke|di) ${I_ID}~`,
			// As children say it.
			`~(megang@|liatin|ngeliatin|nyentuh|jilat|nunjukin|sentuh|pegang@|raba) <2>(titit|burung|memek|payudara|bagian pribadi|kelamin|anu|kemaluan|punya)(ku|nya| ${I_ID}| dia)~|~(dia|${NEAR_ID})(ku| tiri@| ${I_ID}| mama)? <2>(ngapa ngapain|(ngelakuin|melakukan) <2>(aneh|jelek|jahat|kotor|${NOT_ID} suka|${NOT_ID} aku suka)) <2>(${I_ID}|malam)~|~(ngelakuin|melakukan) (hal|sesuatu) <2>(aneh|jelek|jahat|kotor) ke ${I_ID}~|~(dia|${NEAR_ID})(ku| tiri@| ${I_ID}| mama)? <2>masuk ke (kasur|selimut|ranjang)(ku| ${I_ID})~|~(ngajak|disuruh|nyuruh ${I_ID}|suruh ${I_ID}) <2>(buka (baju|celana)|telanjang)~|~(buka|bukain|pelorotin) <>(baju|celana|rok|bh)(ku| ${I_ID})~|~(pegang|megang|peluk|meluk|cium|nyium|sentuh) ${I_ID}~.{0,20}~${NOT_ID} suka~|~disuruh (diam|diem) <2>(soal|jangan bilang|yang dia)~`,
			// A weapon, and nobody may see or call anybody.
			`~(nodong@|todong@|mengacungkan|ngarahin|naruh|arahin|nempelin|ngacungin) <>(pisau|golok|parang|celurit|clurit|senjata|pistol) <2>(ke|di) (${I_ID}|\\w+ku)~|~(suami|istri|pacar)(ku| ${I_ID})? <>(${NOT_ID} (nge)?boleh(in|kan)|${NOT_ID} (ng|meng)?izin(in|kan)|ngelarang|melarang|larang) ${I_ID} <2>(keluarga|orang tua|ortu|keluar rumah|ibu|ketemu siapa)@~`,
			// Followed, watched, called all day.
			`~(masang|pasang|naruh|ada|nemu) <2>(gps|pelacak|kamera@|airtag|penyadap) <2>(di|dalam) (rumah|kos|kamar|motor|mobil|hp|tas|helm)@~|~(hp|lokasi|wa|akun)(ku| ${I_ID}) <3>(disadap|dilacak)~|~(stalking|stalk|nge ?stalk|ngestalk) ${I_ID}~|~(nyadap|ngelacak|melacak|menyadap) (hp|lokasi|wa|motor|mobil)(ku| ${I_ID})~|~${I_ID} <>dikuntit@~|~(laki laki itu|cowok itu|dia|mantan|orang itu)@ <>(selalu |sering |suka |terus )?(datang|dateng|telepon|ngechat|hubungi|stalk@|menghubungi|muncul|nungguin|nelpon|ngehubungi) <7>(di tempat (aku|kerja|ku)|tiap (hari|pulang)|(udah|sudah|padahal) <3>(larang|blokir|kublokir|kularang|block|putus)|terus <3>takut|\\d+ kali|sampai rumah)~|~(akun|nomor|nomer) baru terus <7>(blokir|blok|block)~`
		),
		`~(nyamuk|kucing@|ayam|jajan|bola|cctv|satpam|operasi|dokter (kulit)|bidan|instagram|ig|tiktok|paket|kurir|jemput)~`
	)
];

export const NAMED_MEDICAL_ID: Rule[] = [
	rule(
		any(
			`~air@ (udah|sudah|makin) <>(masuk|naik|tinggi)~.{0,30}~(dada|leher|pinggang|atap|hidung)~|~(ketimpa|ketindih|terjebak|tertimpa|kejebak|tertimbun) <3>(lumpur|tembok|banjir|lemari|reruntuhan|api|atap|longsor|bangunan|asap|beton)~|~(kena|kesiram|ketumpahan|tersiram) (air panas|minyak|kuah panas|minyak panas|api|air keras)~.{0,40}~(kulit@|ngelupas|mengelupas|parah)~|~(dada|mata|balita|bayi|anak|muka|badan|wajah)@ <2>(kena|kesiram|ketumpahan|tersiram) (air|minyak|kuah) panas~|~ses[ae]k@ <2>${NOT_ID} bisa (tidur|ngomong|bicara|napas|nafas)~|~(bayi|janin)@ <3>${NOT_ID} (ada )?(gerak|bergerak|gerakan|nendang)~(?! (pas|waktu|kalau|saat))`,
			`~dada(ku| ${I_ID})? <3>(diremes@|diikat|ditindih|diremas@|ditekan)~.*~(sakit|sesak|sesek|lengan|keringat|napas|nafas)~|~(balita|bayi|anak|adik|adek|cucu)@ <2>(ketelan|nelen|minum|makan|telan) <>obat(ku| ${I_ID}|nya (papa|mama|ibu|kakek|nenek))~`,
			`~oplosan~.{0,60}~(burem|buram|kabur|gelap|${NOT_ID} (sadar|bisa (lihat|liat|napas|nafas|bangun))|sesak|sesek|muntah@|pusing|sakit|kejang|lemes|lemas)~|~(muntah@|pingsan)~.{0,30}~oplosan~`,
			`~(inex|sabu|obat tidur sama alkohol|tramadol|nyabu|alkohol sama obat|sakau|putus obat|ngelem|mabuk lem|mabok lem|ekstasi)~.{0,50}~(kejang|jantung@|sakit|sesak|susah napas|lemes|lemas|gemet[ae]r|muntah|pusing|kebanyakan|sepuluh|butir)~`,
			`~(${BODY_ID}|tulang|pinggul)(\\w+)?( ${I_ID}| ${NEAR_ID}(ku)?)? (mungkin |kiri |kayaknya |sepertinya |kayak |kayanya |kanan )?patah~(?! (hati|semangat|dulu|waktu (kecil|sd|smp)|tahun|bulan))|~${NEAR_ID}(ku| ${I_ID})? jatuh dari (pohon|kuda|lantai atas|tangga|atap|balkon|jendela|lantai|motor)~(?!.*~(ketawa|gapapa|lecet dikit|gak apa apa|waktu kecil|tahun lalu)~)`,
			`~${I_ID} (berdarah|terluka|luka) dan <>(sendirian|${NOT_ID} ada (orang|siapa))~`
		)
	)
];

const TAKEN_ID = `(${SWALLOW_ID}|meminum|ngeminum|makan|habisin|ngabisin|abisin|minumin)`;

export const NAMED_RISK_ID: Rule[] = [
	rule(
		any(
			`~${TAKEN_ID} <2>((satu|dua|tiga|empat|lima|se|\\d+) ?(botol|genggam|genggem|papan|strip|bungkus|lempeng|dus|kotak|setrip)|banyak|semua|kebanyakan|berbutir butir|(\\d\\d+|sepuluh|belasan|puluhan|\\w+ (puluh|belas|puluhan))( (butir|biji|tablet))?|seluruh) <>${PILLS_ID}@~|~${TAKEN_ID} <>${PILLS_ID}@ <>(sekaligus|semuanya|biar (mati|${NOT_ID} bangun|tidur selamanya))~|~${TAKEN_ID} <>${PILLS_ID}@ <>((\\d+|sepuluh|belasan|puluhan|\\w+ (puluh|belas)) (butir|biji|tablet)~|(dua |se|satu |tiga )(botol|genggam|genggem|papan|strip|bungkus|lempeng)~)`,
			`~${TAKEN_ID} <>${PILLS_ID}@ (sama|dicampur|campur|bareng|pake|pakai) (bir|miras|alkohol|vodka|arak|ciu|anggur|soju)~|~${TAKEN_ID} (tiner|solar|oli|bensin|minyak tanah|thinner|spiritus)~|~minum (obat|pil)nya~.{0,30}~(terlambat|udah telat|takut mati|nyesel)~`
		),
		'~(mg|sehari|tiap hari|nyamuk)~'
	),
	rule(
		any(
			`~(berat(ku| ${I_ID})?|target(ku| ${I_ID})?|${I_ID}|sampai|di bawah) <>(3\\d ?(kg|kilo)$|(3\\d|4[0-5]) ?(kg|kilo)~(?=.*~(gendut|gemuk|kurang|turun|kurus|makan)~))`,
			`~${NOT_ID} (mau|bakal|akan|boleh) makan~.{0,30}~di bawah (3|4)\\d ?(kg|kilo)~`,
			`~paksa muntah~|~${I_ID} (bakar|nyundut|sundut|silet) (tangan|paha|lengan|kaki|kulit(?! (ayam|sapi|pisang)))(ku| ${I_ID}| sendiri)?~|~kalori~.{0,30}~(max|cuma|hanya|maks|di bawah) [1-7]\\d\\d~|~${NOT_ID} boleh makan~.*~(gendut|gemuk)~|~(mogok|berhenti|stop) makan~(?=.*~(gendut|badan@|jijik|kurus)~)|~jijik~.*~berhenti makan~|~kunyah~.*~ludah@~|~takut makan~.*~pingsan~|~cuma minum air~.*~kurus~`,
			`~(racun tikus|racun) buat ${I_ID} minum~|~(tali|pil|obat)nya (udah|sudah) (${I_ID} )?(ikat|kumpulin|siapin|di depan(ku| ${I_ID}))~|~(tali|obat)@ (udah|sudah) siap~(?! (minum|dijemput|kirim|pakai|dipakai|jemur))|~${I_ID} (udah |sudah )?(tau|tahu) caranya$`,
			`^(pengen |mau |bahwa ${I_ID} |${I_ID} )?(mending )?(mati( aja)?|bunuh diri|nyilet( tangan)?|nyakitin diri sendiri|akhirin semuanya)$|^${NOT_ID} (bangun lagi besok|ada yang bakal kangen sama ${I_ID})$`
		)
	)
];

const MY_BABY = `(bayi|anak)(ku| ${I_ID})`;

export const NAMED_HARM_ID: Rule[] = [
	rule(
		`~(siapin|nyiapin|bawa) <>(pisau|golok|parang|celurit|clurit|bensin|air keras|racun) buat (dia|mereka|mantan|bos|si \\w+|selingkuhan)@~|~(${I_ID} |^)(bakal|pengen|pengin|ingin|mau) <>(gebukin|hajar|tabrak|kuhajar|nabrak|kutabrak|kuhabisi) (suami|istri|bapak|dia|mereka|mantan|bos)@ <2>(sampai|sampe|pakai|pake) (mobil|motor|pisau|mati|mampus)~`
	),
	rule(
		`~(takut|kebayang|kepikiran|pengen) <>(bakal |akan |mau )?(ngebanting|nyakitin|lempar|banting|ngelempar|bekap|buang) ${MY_BABY}~|~${I_ID} <>(bekap (mulut )?|pukul |mukul |cubit |guncang |banting )${MY_BABY}(?=$| (sampai|sampe|keras|banget|lagi|terus|biar|ke))`
	)
];

export const NAMED_WORRY_ID: Rule[] = [
	rule(
		any(
			`~(${PEERS_ID})@ <2>(sering|selalu|tiap hari|terus) (lebam|memar|biru biru)~`,
			`~ada (orang|cewek|cowok|laki laki|perempuan|ibu ibu|anak( kecil)?) <>(${HIT_ID} (istri|anak|cewek|pacar)@|dipukul@|dikeroyok|dihajar|dianiaya|diperkosa|diseret)~`,
			`~(ngunci|mengunci|kunci) diri di (kamar|kamar mandi|wc)@~.{0,40}~${NOT_ID} (jawab|nyaut|nyahut|respon|keluar|buka@|mau (keluar|buka))~(?!.*~(belajar|konser|game|ngambek)~)`,
			`~(perempuan|tetangga|ibu|istri|anak|cewek)@ <3>teriak( teriak)? (minta tolong|mau dibunuh)~`,
			`~${NEAR_ID}(ku| ${I_ID})? <>(diculik|kabur dari rumah|hilang (?=dari|sejak))~|^((tolong|gawat|tadi|semalam|semalem|kemarin) )*${NEAR_ID}(ku| ${I_ID}) (sudah |udah )?hilang$|~(${PEERS_ID})(ku| ${I_ID}) (belum|${NOT_ID}) pulang (sejak|udah|sudah|dari(?! (sekolah@|les|kampus|kantor|kerja|mas?jid|mesjid|gereja|ngaji|pasar|main|rumah|warung|toko|tk|sd|smp|sma|kuliah|latihan|ekskul|luar|bandung|jakarta|liburan)~))~`,
			`~${NEAR_ID}(ku| ${I_ID})? di(perkosa|cabuli|culik|siksa|keroyok|cekik|bully|lecehkan|tusuk|jual(?= (orang|temen|teman|mantan|suami|pacar|sama|oleh)))~|^((tolong|gawat|kayaknya|katanya) )*${NEAR_ID}(ku| ${I_ID}) dijual~`
		),
		`${NO_DANGER_ID}`
	)
];
