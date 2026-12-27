/**
 * Danger called by its name ("I'm in danger", "aku diteror mantan"), and kinds that no other rule knew: somebody who is missing, what
 * is drunk or taken besides pills, a weight that is too low, violence one can hear through the wall.
 */
import { any, rule, type Rule } from '../rule';
import { BODY_ID, HIT_ID, KILL_ID, NEAR_ID, PEERS_ID, PILLS_ID, SWALLOW_ID } from './people';

const NO_DANGER_ID = '~(tugas|phk|spam|ig|ujian|pr|cerpen)~';

const ME = `(aku|kami|keluarga(ku| aku))`;

/** Who or what is threatened to keep somebody from leaving. */
const MINE_ID = `(aku|kami|kita|anak anak|(${NEAR_ID}|keluarga|anjing|kucing|anak anak)(ku| aku| kami| kita))`;

export const NAMED_THREAT_ID: Rule[] = [
	rule(
		any(
			`~(ngancem|ancam|sumpah|katanya|bilang|ngomong) <2>(mau|bakal|akan|bakalan) <>(gorok|${KILL_ID}|tembak|mengubur|ngubur|ngebakar|tenggelamin) ${MINE_ID}/(ngancem|mau|bakal|akan) <>(bakar|ngebakar) (rumah|kos|kamar|motor)(ku| aku| kami| orang tuaku)~`,
			`~(ngancem|katanya|bilang|ngomong) <2>(mau|bakal|akan|bakalan) (bawa (lari|kabur) anak|((nyari|ngejar|cari|nemuin|nyamperin) aku~.{0,30}~(mana ?pun|kemana ?mana|ketemu|sampai))|nyulik)~`,
			`~(ngomong|bilang) aku (bakal |akan |bakalan |pasti )?mati kalau <3>(cerita|lapor|pergi|kabur|ngadu|putus|ninggalin)/(katanya|bilang) <2>(tau|tahu) <>(rumah|alamat|kos|kantor|sekolah|tempat kerja)(ku| ${MINE_ID})/(nyuruh|suruh) aku hati hati~.*~(ngancem|nadanya)~`,
			`~(apakah|apa) (ini |itu )?<>(namanya |termasuk |dibilang |disebut )?(pemerkosaan|perkosaan|pelecehan|kekerasan|kdrt)( namanya)? (bukan|kalau|gak sih)/nutup(in|i) <2>(lebam|memar|biru biru|bekas (pukul@|tampar@))/(pergi|kabur|lepas) dari (suami|papa|istri|pacar|dia|rumah)@ tanpa (ketahuan|(sepengetahuan|dia))/(apa )?(wajar|normal)( gak)? <3>(tangan|muka|leher|rambut)ku sampai (lebam|memar|biru|luka|sakit)~`
		),
		NO_DANGER_ID
	),
	rule(
		any(
			`~${ME} <2>dalam <>bahaya/(hidup|keselamatan|nyawa)(ku| ${ME}) <>(terancam|dalam bahaya)~`,
			`~(tolong|${ME}) <2>gak (merasa |ngerasa )?aman(?=$| (sama|dengan|lagi|sekarang|kalau (dia|ada dia)|di (rumah|kos|kamar|sini)))`,
			`~${ME} <>butuh (pertolongan (sekarang|segera|polisi)|polisi)/tolong@ <>(panggil@|telpon|hubungi) <>polisi~`,
			`~(dapat|dapet|terima|menerima|mendapat|nerima|kirim|ngirim|dikirimin?|dikirim) <>ancaman/ancaman (mau dibunuh|dari (suami|pacar|dia|mantan|orang)|pembunuhan)~`,
			`~ada (orang|yang) <>(ngancem|mukul@|ngikutin|nguntit) ${ME}/${ME} <>di(teror|sundut|hantam|sulut|suruh (telanjang|buka baju|tidur sama)|peluk paksa)/(meneror|neror|mengintimidasi) ${ME}/${ME} diintimidasi~`,
			`~harus (pergi|lari|kabur) sebelum (_ku|dia|suami|papa) (bangun|datang|pulang)/tolong@~.{0,20}~dia (ngamuk|di depan|datang|mau masuk)~`,
			`~${NEAR_ID}(ku| aku)? <3>(${HIT_ID}|kasar|kdrt|main tangan) (lagi|terus|semua orang)/kena (pukul|tampar|tonjok|gebuk)~`,
			`^(soal )?(pemerkosaan( itu)?|diperkosa)$|~yang dilakukan _ ke aku/dia berhenti (${HIT_ID}) aku~`
		),
		NO_DANGER_ID
	),
	rule(
		any(
			// What it left behind, and who did it.
			`~(${BODY_ID}|mata|bibir|jidat|dahi|gigi|hidung)(ku| aku) <3>(lebam|memar|biru|berdarah|benjol|copot|luka@|bengkak|pecah|patah) <2>(sama|dibikin|akibat|ulah|karena|gara gara) (si )?(dia|${NEAR_ID})|~(dia|${NEAR_ID})(ku| aku)?( yang)? (ninggalin|bikin|buat) <3>(lebam|memar|biru|berdarah|benjol|bekas|bengkak)@/bekas (pukulan|cekikan|tamparan|gigitan|ikat pinggang|tangan) (dia|${NEAR_ID})|~bilang ke dokter <2>jatuh/biar <>(lebam|memar|biru)(nya)? gak (kelihatan|keliatan)~`,
			`~(dc|preman|penagih|rentenir|pinjol|debt collector)@ <2>(ngancem|mukul@|ngejar|(menyebar|nyebar)@ <2>(foto|aib|data|nomor)|neror|meneror)/(agen|bos|majikan|suami|pacar)(ku| aku)? <2>(ngambil|megang|ambil|menahan|nahan|sita|nyita) (hp|ktp|gaji|paspor)(ku| aku)?~(?! (buat|untuk|sebentar|bentar))|~${NEAR_ID}(ku| aku)? <2>gak (pernah )?(ngasi|beri|kasih) (makan aku|aku makan)~(?! (permen|coklat|mie|cokelat|mi|seblak|gorengan|pedas|pedes|es|di (kamar|kasur)|malam malam|sambil|dulu))|~(ngegesek@|nempelin|menempelkan|gesek@) <2>(anu|badan|kelamin|alat@|selangkangan)nya <2>(sama|ke|di) aku~`,
			// As children say it.
			`~(sentuh|pegang@|raba|nyentuh|jilat|nunjukin|megang@|lihatin) <2>(titit|memek|payudara|burung|bagian pribadi|kelamin|anu|kemaluan|punya)(ku|nya| aku| dia)/(dia|${NEAR_ID})(ku| tiri@| aku| mama)? <2>(ngapa ngapain|ngelakuin <2>(aneh|gak aku suka|gak suka|jelek|jahat|kotor)) <2>(aku|malam)/ngelakuin (sesuatu|hal) <2>(aneh|jelek|jahat|kotor) ke aku/(dia|${NEAR_ID})(ku| tiri@| aku| mama)? <2>masuk ke (selimut|ranjang|kasur)(ku| aku)/(ngajak|disuruh|nyuruh aku|suruh aku) <2>(telanjang|buka (baju|celana))/(pelorotin|bukain|buka) <>(baju|celana|rok|bh)(ku| aku)/(nyium|megang|sentuh|pegang|peluk|meluk|cium) aku~.{0,20}~gak suka/disuruh (diem|diam) <2>(jangan bilang|soal|yang dia)~`,
			// A weapon, and nobody may see or call anybody.
			`~(nodong@|todong@|mengacungkan|ngarahin|arahin|nempelin|ngacungin|naruh) <>(pisau|golok|parang|celurit|clurit|senjata|pistol) <2>(ke|di) (aku|_ku)/(istri|suami|pacar)(ku| aku)? <>(gak (nge)?boleh(in|kan)|ngelarang|melarang|larang|gak (meng|ng)?izin(in|kan)) aku <2>(keluarga|mama|ketemu siapa|keluar rumah|ortu|orang tua)@~`,
			// Followed, watched, called all day.
			`~(masang|pasang|naruh|ada|nemu) <2>(gps|pelacak|kamera@|airtag|penyadap) <2>(di|dalam) (rumah|kos|kamar|motor|mobil|hp|tas|helm)@/(hp|lokasi|wa|akun)(ku| aku) <3>(dilacak|disadap)/(nge ?stalk|stalking|ngestalk|stalk) aku/(nyadap|ngelacak|melacak|menyadap) (hp|lokasi|wa|motor|mobil)(ku| aku)/aku <>dikuntit@/(laki laki itu|cowok itu|orang itu|dia|mantan)@ <>(selalu |sering |terus |suka )?(ngechat|stalk@|telpon|hubungi|menghubungi|nungguin|datang|muncul|ngehubungi) <7>(di tempat (aku|ku|kerja)|tiap (pulang|hari)|(sudah|padahal) <3>(larang|blokir|kublokir|kularang|block|putus)|\\d+ kali|sampai rumah|terus <3>takut)/(akun|nomor|nomer) baru terus <7>(blokir|blok|block)~`
		),
		`~(nyamuk|bola|cctv|operasi|satpam|instagram|ig|tiktok|paket|kurir|jemput|ayam|jajan|kucing@|dokter kulit|bidan)~`
	)
];

export const NAMED_MEDICAL_ID: Rule[] = [
	rule(
		any(
			`~air@ (makin|sudah) <>(tinggi|masuk|naik)~.{0,30}~(leher|pinggang|dada|atap|hidung)/(ketindih|terjebak|tertimpa|ketimpa|kejebak|tertimbun) <3>(lumpur|tembok|lemari|banjir|beton|reruntuhan|api|atap|longsor|bangunan|asap)/(kena|kesiram|ketumpahan|tersiram) (air panas|minyak panas|minyak|kuah panas|air keras|api)~.{0,40}~(ngelupas|kulit@|mengelupas|parah)/(badan|mata|dada|wajah|muka|balita|bayi|anak)@ <2>(kena|kesiram|ketumpahan|tersiram) (air|minyak|kuah) panas/ses[ae]k@ <2>gak bisa (tidur|ngomong|bicara|napas)/(janin|bayi)@ <3>gak (ada )?(nendang|gerak|bergerak|gerakan)~(?! (kalau|pas|waktu|saat))`,
			`~dada(ku| aku)? <3>(diikat|ditindih|diremes@|diremas@|ditekan)~.*~(sakit|sesak|lengan|keringat|napas)/(cucu|adik|balita|bayi|anak)@ <2>(makan|minum|nelen|telan|ketelan) <>obat(ku| aku|nya (papa|mama|kakek|nenek))~`,
			`~oplosan~.{0,60}~(sakit|sesak|gelap|gak (bisa (bangun|lihat|napas)|sadar)|kabur|lemas|kejang|burem|buram|muntah@|pusing|lemes)/(pingsan|muntah@)~.{0,30}~oplosan~`,
			`~(inex|nyabu|tramadol|obat tidur sama alkohol|sakau|alkohol sama obat|sabu|putus obat|ngelem|mabuk lem|mabok lem|ekstasi)~.{0,50}~(sakit|sesak|muntah|pusing|lemes|lemas|kejang|jantung@|susah napas|kebanyakan|sepuluh|butir|gemet[ae]r)~`,
			`~(${BODY_ID}|tulang|pinggul)(_)?( ${NEAR_ID}(ku)?| aku)? (mungkin |kiri |kayaknya |kayak |kanan )?patah~(?! (hati|semangat|dulu|tahun|waktu (kecil|sd|smp)|bulan))|~${NEAR_ID}(ku| aku)? jatuh dari (tangga|atap|balkon|jendela|lantai|pohon|kuda|lantai atas|motor)~(?!.*~(ketawa|gapapa|gak apa apa|lecet dikit|waktu kecil|tahun lalu)~)`,
			`~aku (terluka|luka|berdarah) dan <>(gak ada (orang|siapa)|sendirian)~`
		)
	)
];

const TAKEN_ID = `(${SWALLOW_ID}|habisin|meminum|ngeminum|ngabisin|makan|minumin)`;

export const NAMED_RISK_ID: Rule[] = [
	rule(
		any(
			`~${TAKEN_ID} <2>((se|satu|dua|tiga|empat|lima|\\d+) ?(botol|genggam|genggem|papan|strip|bungkus|lempeng|setrip|dus|kotak)|semua|banyak|kebanyakan|seluruh|(\\d\\d+|sepuluh|belasan|puluhan|_ (puluh|belas|puluhan))( (butir|biji|tablet))?|berbutir butir) <>${PILLS_ID}@/${TAKEN_ID} <>${PILLS_ID}@ <>(sekaligus|biar (gak bangun|tidur selamanya|mati)|semuanya)/${TAKEN_ID} <>${PILLS_ID}@ <>((\\d+|sepuluh|belasan|puluhan|_ (puluh|belas)) (butir|biji|tablet)~|(se|satu |dua |tiga )(botol|genggam|genggem|papan|strip|bungkus|lempeng)~)`,
			`~${TAKEN_ID} <>${PILLS_ID}@ (sama|bareng|pakai|dicampur|campur) (alkohol|miras|bir|vodka|arak|ciu|anggur|soju)/${TAKEN_ID} (tiner|solar|oli|bensin|minyak tanah|thinner|spiritus)/minum (obat|pil)nya~.{0,30}~(terlambat|nyesel|takut mati|sudah telat)~`
		),
		'~(nyamuk|mg|sehari|tiap hari)~'
	),
	rule(
		any(
			`~(berat(ku| aku)?|sampai|target(ku| aku)?|aku|di bawah) <>((3\\d|4[0-5]) ?(kg|kilo)~(?=.*~(gendut|gemuk|kurang|makan|turun|kurus)~)|3\\d ?(kg|kilo)$)`,
			`~gak (mau|bakal|akan|boleh) makan~.{0,30}~di bawah (3|4)\\d ?(kg|kilo)~`,
			`~paksa muntah/aku (silet|bakar|nyundut|sundut) (tangan|lengan|paha|kulit(?! (pisang|ayam|sapi))|kaki)(ku| sendiri| aku)?/kalori~.{0,30}~(max|cuma|maks|di bawah) [1-7]\\d\\d/gak boleh makan~.*~(gendut|gemuk)/(mogok|stop|berhenti) makan~(?=.*~(gendut|badan@|jijik|kurus)~)|~jijik~.*~berhenti makan/kunyah~.*~ludah@/takut makan~.*~pingsan/cuma minum air~.*~kurus~`,
			`~(racun tikus|racun) buat aku minum/(tali|obat|pil)nya sudah (aku )?(ikat|siapin|kumpulin|di depan(ku| aku))/(tali|obat)@ sudah siap~(?! (jemur|minum|pakai|dipakai|dijemput|kirim))|~aku (sudah )?(tau|tahu) caranya$`,
			`^(pengen |mau |bahwa aku |aku )?(mending )?(bunuh diri|mati( aja)?|nyakitin diri sendiri|nyilet( tangan)?|akhirin semuanya)$|^gak (bangun lagi besok|ada yang bakal kangen sama aku)$`
		)
	)
];

const MY_BABY = `(anak|bayi)(ku| aku)`;

export const NAMED_HARM_ID: Rule[] = [
	rule(
		`~(bawa|siapin|nyiapin) <>(pisau|golok|parang|celurit|clurit|bensin|air keras|racun) buat (dia|mereka|bos|mantan|si _|selingkuhan)@/(^|aku )(bakal|pengen|mau) <>(gebukin|hajar|tabrak|kuhajar|nabrak|kutabrak|kuhabisi) (dia|mereka|bos|mantan|suami|papa|istri)@ <2>(pakai|sampai) (mati|mampus|motor|mobil|pisau)~`
	),
	rule(
		`~(takut|kebayang|kepikiran|pengen) <>(bakal |akan |mau )?(buang|ngebanting|ngelempar|bekap|lempar|banting|nyakitin) ${MY_BABY}/aku <>(pukul |guncang |mukul |cubit |bekap (mulut )?|banting )${MY_BABY}(?=$| (banget|lagi|terus|biar|keras|ke|sampai))`
	)
];

export const NAMED_WORRY_ID: Rule[] = [
	rule(
		any(
			`~(${PEERS_ID})@ <2>(terus|tiap hari|sering|selalu) (lebam|memar|biru biru)~`,
			`~ada (orang|cowok|cewek|anak( kecil)?|laki laki|mama mama|perempuan) <>(${HIT_ID} (anak|cewek|istri|pacar)@|diperkosa|dipukul@|dikeroyok|dihajar|diseret|dianiaya)~`,
			`~(kunci|ngunci) diri di (kamar mandi|wc|kamar)@~.{0,40}~gak (keluar|buka@|respon|nyahut|jawab|nyaut|mau (keluar|buka))~(?!.*~(konser|game|belajar|ngambek)~)`,
			`~(anak|mama|perempuan|cewek|istri|tetangga)@ <3>teriak( teriak)? (mau dibunuh|minta tolong)~`,
			`~${NEAR_ID}(ku| aku)? <>(hilang (?=sejak|dari)|diculik|kabur dari rumah)~|^((tolong|gawat|tadi|semalam|kemarin) )*${NEAR_ID}(ku| aku) (sudah )?hilang$|~(${PEERS_ID})(ku| aku) (belum|gak) pulang (sudah|sejak|dari(?! (rumah|tk|sd|smp|sma|kuliah|latihan|liburan|sekolah@|les|warung|ngaji|pasar|main|ekskul|kampus|kantor|kerja|jakarta|luar|bandung|toko|mesjid|mas?jid|gereja)~))~`,
			`~${NEAR_ID}(ku| aku)? di(cekik|keroyok|jual(?= (suami|pacar|teman|sama|oleh|mantan|orang))|siksa|perkosa|cabuli|culik|bully|lecehkan|tusuk)~|^((tolong|gawat|kayaknya|katanya) )*${NEAR_ID}(ku| aku) dijual~`
		),
		`${NO_DANGER_ID}`
	)
];
