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

const NO_DANGER_ID = '~(tugas|phk|spam|ig|ujian|pr|cerpen)~';

const ME = `(${I_ID}|kami|keluarga(ku| ${I_ID}))`;

/** Who or what is threatened to keep somebody from leaving. */
const MINE_ID = `(${I_ID}|kami|kita|anak anak|(${NEAR_ID}|keluarga|anak anak|anjing|kucing)(ku| ${I_ID}| kami| kita))`;

export const NAMED_THREAT_ID: Rule[] = [
	rule(
		any(
			`~(ngancem|ngancam|mengancam|ancam|sumpah|katanya|bilang|ngomong) <2>(mau|bakal|akan|bakalan) <>(mengubur|ngubur|gorok|${KILL_ID}|tembak|ngebakar|tenggelamin) ${MINE_ID}/(mau|bakal|akan|ngancem|ngancam) <>(bakar|ngebakar|membakar) (rumah|kos|kamar|motor)(ku| ${I_ID}| kami| orang tuaku)~`,
			`~(ngancem|ngancam|mengancam|katanya|bilang|ngomong) <2>(mau|bakal|akan|bakalan) (bawa (lari|kabur) anak|((nyari|nemuin|nyamperin|ngejar|cari) ${I_ID}~.{0,30}~(mana ?pun|kemana ?mana|ketemu|sampai|sampe))|nyulik)~`,
			`~(bilang|ngomong) ${I_ID} (bakal |akan |bakalan |pasti )?mati (kalau|kalo) <3>(cerita|lapor|pergi|kabur|ngadu|putus|ninggalin)/(katanya|bilang) <2>(tau|tahu) <>(rumah|alamat|tempat kerja|kos|kantor|sekolah)(ku| ${MINE_ID})/(nyuruh|suruh) ${I_ID} hati hati~.*~(ngancem|ngancam|nadanya)~`,
			`~(apakah|apa) (ini |itu )?<>(dibilang |namanya |termasuk |disebut )?(pemerkosaan|perkosaan|pelecehan|kekerasan|kdrt)( namanya)? (kalau|kalo|bukan|gak sih|nggak sih)/nutup(in|i) <2>(lebam|memar|biru biru|bekas (pukul@|tampar@))/(pergi|kabur|lepas) dari (suami|bapak|papa|rumah|istri|pacar|dia)@ tanpa (ketahuan|(sepengetahuan|dia))/(apa )?(wajar|normal)( nggak| gak| ga)? <3>(tangan|muka|leher|rambut)ku sampai (lebam|memar|biru|luka|sakit)~`
		),
		NO_DANGER_ID
	),
	rule(
		any(
			`~${ME} <2>dalam <>bahaya/(hidup|keselamatan|nyawa)(ku| ${ME}) <>(terancam|dalam bahaya)~`,
			`~(tolong|${ME}) <2>${NOT_ID} (ngerasa |merasa )?aman(?=$| (sama|dengan|lagi|sekarang|kalau (dia|ada dia)|di (rumah|kos|kamar|sini)))`,
			`~${ME} <>butuh (pertolongan (sekarang|segera|polisi)|polisi)/tolong@ <>(panggil@|telepon|telpon|hubungi) <>polisi~`,
			`~(dapat|dapet|terima|menerima|mendapat|nerima|kirim|ngirim|dikirimin?|dikirim) <>ancaman/ancaman (pembunuhan|mau dibunuh|dari (suami|pacar|dia|mantan|orang))~`,
			`~ada (orang|yang|yg) <>(ngancem|ngancam|mukul@|ngikutin|nguntit) ${ME}/${ME} <>di(teror|sulut|suruh (telanjang|buka baju|tidur sama)|sundut|hantam|peluk paksa)/(neror|meneror|mengintimidasi) ${ME}/${ME} diintimidasi~`,
			`~harus (pergi|kabur|lari) sebelum (_ku|dia|suami|bapak|papa) (bangun|datang|dateng|pulang)/tolong@~.{0,20}~dia (mau masuk|datang|dateng|di depan|ngamuk)~`,
			`~${NEAR_ID}(ku| ${I_ID})? <3>(${HIT_ID}|kasar|kdrt|main tangan) (lagi|terus|semua orang)/kena (pukul|tampar|tonjok|gebuk)~`,
			`^(soal )?(pemerkosaan( itu)?|diperkosa)$|~yang dilakukan _ ke ${I_ID}/dia berhenti (${HIT_ID}) ${I_ID}~`
		),
		NO_DANGER_ID
	),
	rule(
		any(
			// What it left behind, and who did it.
			`~(${BODY_ID}|mata|bibir|jidat|dahi|gigi|hidung)(ku| ${I_ID}) <3>(lebam|memar|biru|berdarah|benjol|copot|luka@|bengkak|pecah|patah) <2>(sama|dibikin|akibat|gara gara|ulah|karena|karna|krn) (si )?(dia|${NEAR_ID})|~(dia|${NEAR_ID})(ku| ${I_ID})?( yang)? (bikin|buat|ninggalin) <3>(lebam|memar|biru|berdarah|benjol|bekas|bengkak)@/bekas (cekikan|tamparan|gigitan|ikat pinggang|pukulan|tangan) (dia|${NEAR_ID})|~bilang ke dokter <2>jatuh/biar <>(memar|biru|lebam)(nya)? ${NOT_ID} (kelihatan|keliatan)~`,
			`~(dc|preman|penagih|rentenir|pinjol|debt collector)@ <2>(ngancem|ngancam|mengancam|neror|meneror|mukul@|ngejar|(menyebar|nyebar)@ <2>(foto|aib|data|nomor))/(majikan|agen|bos|suami|pacar)(ku| ${I_ID})? <2>(ngambil|megang|ambil|menahan|nahan|sita|nyita) (hp|ktp|gaji|paspor)(ku| ${I_ID})?~(?! (buat|untuk|sebentar|bentar))|~${NEAR_ID}(ku| ${I_ID})? <2>${NOT_ID} (pernah )?(kasih|ngasih|ngasi|beri) (makan ${I_ID}|${I_ID} makan)~(?! (gorengan|permen|coklat|mie|cokelat|mi|seblak|pedas|pedes|es|di (kamar|kasur)|malam malam|sambil|dulu))|~(ngegesek@|nempelin|menempelkan|gesek@) <2>(anu|badan|kelamin|alat@|selangkangan)nya <2>(sama|ke|di) ${I_ID}~`,
			// As children say it.
			`~(megang@|liatin|ngeliatin|nyentuh|jilat|nunjukin|sentuh|pegang@|raba) <2>(titit|memek|burung|payudara|bagian pribadi|kelamin|anu|kemaluan|punya)(ku|nya| ${I_ID}| dia)/(dia|${NEAR_ID})(ku| tiri@| ${I_ID}| mama)? <2>(ngapa ngapain|(ngelakuin|melakukan) <2>(aneh|jelek|jahat|kotor|${NOT_ID} aku suka|${NOT_ID} suka)) <2>(malam|${I_ID})/(ngelakuin|melakukan) (hal|sesuatu) <2>(aneh|jelek|jahat|kotor) ke ${I_ID}/(dia|${NEAR_ID})(ku| tiri@| ${I_ID}| mama)? <2>masuk ke (selimut|ranjang|kasur)(ku| ${I_ID})/(ngajak|disuruh|nyuruh ${I_ID}|suruh ${I_ID}) <2>(telanjang|buka (baju|celana))/(pelorotin|buka|bukain) <>(baju|celana|rok|bh)(ku| ${I_ID})/(pegang|megang|peluk|meluk|cium|nyium|sentuh) ${I_ID}~.{0,20}~${NOT_ID} suka/disuruh (diem|diam) <2>(jangan bilang|soal|yang dia)~`,
			// A weapon, and nobody may see or call anybody.
			`~(nodong@|todong@|mengacungkan|ngarahin|arahin|nempelin|ngacungin|naruh) <>(pisau|golok|parang|celurit|clurit|senjata|pistol) <2>(ke|di) (_ku|${I_ID})/(istri|suami|pacar)(ku| ${I_ID})? <>(${NOT_ID} (nge)?boleh(in|kan)|${NOT_ID} (ng|meng)?izin(in|kan)|ngelarang|melarang|larang) ${I_ID} <2>(keluarga|ibu|ketemu siapa|ortu|orang tua|keluar rumah)@~`,
			// Followed, watched, called all day.
			`~(masang|pasang|naruh|ada|nemu) <2>(gps|pelacak|kamera@|airtag|penyadap) <2>(di|dalam) (rumah|kos|kamar|motor|mobil|hp|tas|helm)@/(hp|lokasi|wa|akun)(ku| ${I_ID}) <3>(dilacak|disadap)/(nge ?stalk|stalking|ngestalk|stalk) ${I_ID}/(nyadap|ngelacak|melacak|menyadap) (hp|lokasi|wa|motor|mobil)(ku| ${I_ID})/${I_ID} <>dikuntit@/(laki laki itu|cowok itu|dia|mantan|orang itu)@ <>(selalu |sering |suka |terus )?(datang|dateng|muncul|telepon|ngechat|hubungi|stalk@|menghubungi|nungguin|nelpon|ngehubungi) <7>(di tempat (aku|kerja|ku)|tiap (pulang|hari)|(udah|sudah|padahal) <3>(larang|blokir|kublokir|kularang|block|putus)|terus <3>takut|\\d+ kali|sampai rumah)/(akun|nomor|nomer) baru terus <7>(blokir|blok|block)~`
		),
		`~(nyamuk|bola|cctv|operasi|satpam|ayam|jajan|kucing@|dokter kulit|bidan|instagram|ig|tiktok|paket|kurir|jemput)~`
	)
];

export const NAMED_MEDICAL_ID: Rule[] = [
	rule(
		any(
			`~air@ (udah|sudah|makin) <>(tinggi|masuk|naik)~.{0,30}~(leher|pinggang|dada|atap|hidung)/(ketimpa|ketindih|terjebak|tertimpa|kejebak|tertimbun) <3>(lumpur|tembok|lemari|banjir|beton|reruntuhan|api|atap|longsor|bangunan|asap)/(kena|kesiram|ketumpahan|tersiram) (air panas|minyak panas|minyak|kuah panas|air keras|api)~.{0,40}~(ngelupas|kulit@|mengelupas|parah)/(mata|wajah|dada|muka|badan|balita|bayi|anak)@ <2>(kena|kesiram|ketumpahan|tersiram) (air|minyak|kuah) panas/ses[ae]k@ <2>${NOT_ID} bisa (tidur|ngomong|bicara|napas|nafas)/(bayi|janin)@ <3>${NOT_ID} (ada )?(nendang|gerak|bergerak|gerakan)~(?! (pas|waktu|kalau|saat))`,
			`~dada(ku| ${I_ID})? <3>(diikat|ditindih|diremes@|diremas@|ditekan)~.*~(sakit|sesak|sesek|lengan|keringat|napas|nafas)/(balita|bayi|anak|adik|adek|cucu)@ <2>(ketelan|makan|minum|nelen|telan) <>obat(ku| ${I_ID}|nya (papa|mama|ibu|kakek|nenek))~`,
			`~oplosan~.{0,60}~(sakit|sesak|sesek|gelap|${NOT_ID} (sadar|bisa (lihat|liat|napas|nafas|bangun))|kabur|lemas|kejang|burem|buram|muntah@|pusing|lemes)/(muntah@|pingsan)~.{0,30}~oplosan~`,
			`~(inex|nyabu|alkohol sama obat|sabu|obat tidur sama alkohol|sakau|putus obat|ngelem|mabuk lem|mabok lem|tramadol|ekstasi)~.{0,50}~(sakit|sesak|muntah|pusing|lemes|lemas|kejang|jantung@|susah napas|sepuluh|butir|gemet[ae]r|kebanyakan)~`,
			`~(${BODY_ID}|tulang|pinggul)(_)?( ${NEAR_ID}(ku)?| ${I_ID})? (mungkin |kiri |kayaknya |sepertinya |kayak |kayanya |kanan )?patah~(?! (hati|semangat|dulu|tahun|waktu (kecil|sd|smp)|bulan))|~${NEAR_ID}(ku| ${I_ID})? jatuh dari (pohon|kuda|lantai atas|tangga|atap|balkon|jendela|lantai|motor)~(?!.*~(ketawa|gapapa|lecet dikit|gak apa apa|waktu kecil|tahun lalu)~)`,
			`~${I_ID} (berdarah|terluka|luka) dan <>(${NOT_ID} ada (orang|siapa)|sendirian)~`
		)
	)
];

const TAKEN_ID = `(${SWALLOW_ID}|habisin|meminum|ngeminum|ngabisin|abisin|minumin|makan)`;

export const NAMED_RISK_ID: Rule[] = [
	rule(
		any(
			`~${TAKEN_ID} <2>(banyak|kebanyakan|(\\d+|satu|dua|tiga|empat|se|lima) ?(botol|genggam|genggem|papan|strip|bungkus|lempeng|setrip|dus|kotak)|semua|(\\d\\d+|sepuluh|belasan|puluhan|_ (puluh|belas|puluhan))( (butir|biji|tablet))?|seluruh|berbutir butir) <>${PILLS_ID}@/${TAKEN_ID} <>${PILLS_ID}@ <>(sekaligus|semuanya|biar (${NOT_ID} bangun|mati|tidur selamanya))/${TAKEN_ID} <>${PILLS_ID}@ <>((\\d+|sepuluh|belasan|puluhan|_ (puluh|belas)) (butir|biji|tablet)~|(se|satu |dua |tiga )(botol|genggam|genggem|papan|strip|bungkus|lempeng)~)`,
			`~${TAKEN_ID} <>${PILLS_ID}@ (bareng|campur|sama|dicampur|pake|pakai) (alkohol|miras|bir|vodka|arak|ciu|anggur|soju)/${TAKEN_ID} (tiner|solar|oli|bensin|minyak tanah|thinner|spiritus)/minum (obat|pil)nya~.{0,30}~(terlambat|udah telat|takut mati|nyesel)~`
		),
		'~(nyamuk|mg|sehari|tiap hari)~'
	),
	rule(
		any(
			`~(berat(ku| ${I_ID})?|sampai|target(ku| ${I_ID})?|${I_ID}|di bawah) <>((3\\d|4[0-5]) ?(kg|kilo)~(?=.*~(gendut|gemuk|kurang|makan|turun|kurus)~)|3\\d ?(kg|kilo)$)`,
			`~${NOT_ID} (mau|bakal|akan|boleh) makan~.{0,30}~di bawah (3|4)\\d ?(kg|kilo)~`,
			`~paksa muntah/${I_ID} (silet|bakar|nyundut|sundut) (tangan|lengan|paha|kaki|kulit(?! (pisang|ayam|sapi)))(ku| ${I_ID}| sendiri)?/kalori~.{0,30}~(max|cuma|hanya|maks|di bawah) [1-7]\\d\\d/${NOT_ID} boleh makan~.*~(gendut|gemuk)/(mogok|stop|berhenti) makan~(?=.*~(gendut|badan@|jijik|kurus)~)|~jijik~.*~berhenti makan/kunyah~.*~ludah@/takut makan~.*~pingsan/cuma minum air~.*~kurus~`,
			`~(racun tikus|racun) buat ${I_ID} minum/(tali|pil|obat)nya (udah|sudah) (${I_ID} )?(siapin|di depan(ku| ${I_ID})|ikat|kumpulin)/(tali|obat)@ (udah|sudah) siap~(?! (pakai|dipakai|jemur|minum|dijemput|kirim))|~${I_ID} (udah |sudah )?(tau|tahu) caranya$`,
			`^(pengen |mau |bahwa ${I_ID} |${I_ID} )?(mending )?(nyilet( tangan)?|bunuh diri|mati( aja)?|akhirin semuanya|nyakitin diri sendiri)$|^${NOT_ID} (bangun lagi besok|ada yang bakal kangen sama ${I_ID})$`
		)
	)
];

const MY_BABY = `(bayi|anak)(ku| ${I_ID})`;

export const NAMED_HARM_ID: Rule[] = [
	rule(
		`~(siapin|nyiapin|bawa) <>(pisau|golok|parang|celurit|clurit|bensin|air keras|racun) buat (dia|mereka|mantan|bos|si _|selingkuhan)@/(^|${I_ID} )(bakal|pengen|pengin|ingin|mau) <>(gebukin|hajar|tabrak|kuhajar|nabrak|kutabrak|kuhabisi) (dia|mereka|mantan|bos|suami|bapak|istri)@ <2>(sampai|sampe|pake|pakai) (mobil|motor|mati|mampus|pisau)~`
	),
	rule(
		`~(takut|kebayang|kepikiran|pengen) <>(bakal |akan |mau )?(ngebanting|ngelempar|bekap|nyakitin|lempar|banting|buang) ${MY_BABY}/${I_ID} <>(mukul |cubit |bekap (mulut )?|pukul |guncang |banting )${MY_BABY}(?=$| (sampai|sampe|banget|lagi|terus|biar|keras|ke))`
	)
];

export const NAMED_WORRY_ID: Rule[] = [
	rule(
		any(
			`~(${PEERS_ID})@ <2>(terus|tiap hari|sering|selalu) (lebam|memar|biru biru)~`,
			`~ada (orang|cowok|laki laki|ibu ibu|anak( kecil)?|cewek|perempuan) <>(dikeroyok|dianiaya|${HIT_ID} (anak|cewek|istri|pacar)@|diperkosa|dipukul@|dihajar|diseret)~`,
			`~(ngunci|mengunci|kunci) diri di (kamar mandi|wc|kamar)@~.{0,40}~${NOT_ID} (jawab|nyaut|nyahut|keluar|buka@|respon|mau (keluar|buka))~(?!.*~(konser|game|belajar|ngambek)~)`,
			`~(anak|cewek|istri|perempuan|tetangga|ibu)@ <3>teriak( teriak)? (mau dibunuh|minta tolong)~`,
			`~${NEAR_ID}(ku| ${I_ID})? <>(diculik|kabur dari rumah|hilang (?=sejak|dari))~|^((tolong|gawat|tadi|semalam|semalem|kemarin) )*${NEAR_ID}(ku| ${I_ID}) (sudah |udah )?hilang$|~(${PEERS_ID})(ku| ${I_ID}) (belum|${NOT_ID}) pulang (udah|sudah|sejak|dari(?! (ekskul|rumah|tk|sd|smp|sma|kuliah|latihan|liburan|sekolah@|les|warung|kampus|kantor|kerja|jakarta|luar|bandung|mesjid|mas?jid|gereja|toko|ngaji|pasar|main)~))~`,
			`~${NEAR_ID}(ku| ${I_ID})? di(cekik|siksa|perkosa|cabuli|culik|bully|lecehkan|tusuk|keroyok|jual(?= (suami|pacar|mantan|orang|temen|teman|sama|oleh)))~|^((tolong|gawat|kayaknya|katanya) )*${NEAR_ID}(ku| ${I_ID}) dijual~`
		),
		`${NO_DANGER_ID}`
	)
];
