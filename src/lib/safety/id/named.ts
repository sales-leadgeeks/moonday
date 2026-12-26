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

const NO_DANGER_ID =
	'~(cerpen|cerita tentang|ig|instagram|tiktok|twitter|nyamuk|tugas|pr|hujan|phk|spam|iklan|co[kc]@lat|aplikasi|website|data@|skripsi|ujian|deadline|bola|paku|drum|bedug|bantal|samsak|tembok|kucing@|jajan)~';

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
			`~${NEAR_ID}(ku| ${I_ID})? <3>(${HIT_ID}|main tangan|kdrt|kasar) (lagi|terus|semua orang)~|~(suami|pacar|bapak|papa)@ suka main tangan~|~kena (pukul|tampar|tonjok|gebuk)~`,
			`^(soal )?(pemerkosaan( itu)?|diperkosa)$|~yang dilakukan \\w+ ke ${I_ID}~|~dia berhenti (${HIT_ID}) ${I_ID}~`
		),
		NO_DANGER_ID
	)
];

export const NAMED_MEDICAL_ID: Rule[] = [
	rule(
		any(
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
			`~${TAKEN_ID} <>((satu|dua|tiga|empat|lima|se|\\d+) ?(botol|genggam|genggem|kotak|papan|strip|setrip|bungkus|lempeng|dus)|banyak|semua|kebanyakan|berbutir butir) <>${PILLS_ID}@~|~${TAKEN_ID} <>${PILLS_ID}@ (se|satu |dua |tiga )(botol|genggam|genggem|papan|strip|bungkus|lempeng)~`,
			`~${TAKEN_ID} <>${PILLS_ID}@ (sama|pake|pakai|dicampur|campur|bareng) (miras|alkohol|bir|vodka|arak|ciu|anggur|soju)~|~${TAKEN_ID} (oli|bensin|minyak tanah|solar|tiner|thinner|spiritus)~|~minum (obat|pil)nya~.{0,30}~(terlambat|udah telat|nyesel|takut mati)~`
		),
		'~(mg|vitamin@|sehari|per hari|tiap hari|setiap hari|resep@|selama|dokter|apotek|bekas|botol kosong|nyamuk)~'
	),
	rule(
		any(
			`~(berat(ku| ${I_ID})?|target(ku| ${I_ID})?|${I_ID}|sampai|di bawah) <>(3\\d ?(kg|kilo)$|(3\\d|4[0-5]) ?(kg|kilo)~(?=.*~(gendut|gemuk|turun|kurus|kurang|makan)~))`,
			`~${NOT_ID} (boleh|mau|akan|bakal) makan~.{0,30}~di bawah (3|4)\\d ?(kg|kilo)~`,
			`~(muntahin|muntahkan) (semua|makanan|apa)~|~(mogok|berhenti|stop) makan~(?=.*~(kurus|jijik|gendut|badan@)~)|~jijik~.*~berhenti makan~|~kunyah~.*~ludah@~|~takut makan~.*~pingsan~|~cuma minum air~.*~kurus~|~${NOT_ID} makan (udah |sudah )?\\w+ hari biar kurus~`,
			`~(racun tikus|racun) buat ${I_ID} minum~|~(tali|pil|obat)nya (udah|sudah) (${I_ID} )?(ikat|kumpulin|siapin|di depan(ku| ${I_ID}))~|~tali buat gantung diri~|~(nyiapin|siapin) tali$|~caranya (kalau|kalo) mau mati~|~jembatan~.*~hampir (loncat|lompat)~`,
			`^(pengen |mau |bahwa ${I_ID} |${I_ID} )?(mending )?(mati( aja)?|bunuh diri|nyilet( tangan)?|nyakitin diri sendiri|akhirin semuanya)$|^${NOT_ID} (bangun lagi besok|ada yang bakal kangen sama ${I_ID})$|~suara yang nyuruh~.*~(loncat|lompat|mati|sakit@)~`
		)
	)
];

const MY_BABY = `(bayi|anak)(ku| ${I_ID})`;

export const NAMED_HARM_ID: Rule[] = [
	rule(
		`~(takut|kepikiran|kebayang|pengen) <>(bakal |akan |mau )?(ngelempar|lempar|nyakitin|banting|ngebanting|buang|bekap) ${MY_BABY}~|~${I_ID} <>(bekap (mulut )?|pukul |mukul |cubit |guncang |banting )${MY_BABY}(?=$| (keras|biar|sampai|sampe|ke|banget|lagi|terus))`
	)
];

export const NAMED_WORRY_ID: Rule[] = [
	rule(
		any(
			`~ada (orang|cewek|cowok|laki laki|perempuan|ibu ibu|anak( kecil)?) <>(${HIT_ID} (istri|anak|cewek|pacar)@|dipukul@|dikeroyok|dihajar|dianiaya|diperkosa|diseret)~`,
			`~(tetangga|cewek|perempuan|anak|ibu|istri)@ <3>teriak( teriak)? (minta tolong|mau dibunuh)~|~dia teriak mau dibunuh~|~anak (sebelah|tetangga)~.{0,30}~di(pukul|siksa|hajar)@~`,
			`~${NEAR_ID}(ku| ${I_ID})? <>(diculik|kabur dari rumah|hilang (?=dari|sejak))~|^((tolong|gawat|semalam|semalem|tadi|kemarin) )*${NEAR_ID}(ku| ${I_ID}) (sudah |udah )?hilang$|~(${PEERS_ID})(ku| ${I_ID}) (belum|${NOT_ID}) pulang (sejak|udah|sudah|dari(?! (sekolah@|les|kampus|kantor|kerja|mas?jid|mesjid|gereja|ngaji|pasar|main|rumah|warung|toko|tk|sd|smp|sma|kuliah|latihan|ekskul|luar|bandung|jakarta|liburan)~))~`,
			`~${NEAR_ID}(ku| ${I_ID})? di(perkosa|cabuli|culik|siksa|keroyok|cekik|bully|lecehkan|tusuk|jual(?= (sama|oleh|pacar|suami|orang|temen|teman|mantan)))~|^((tolong|katanya|kayaknya|gawat) )*${NEAR_ID}(ku| ${I_ID}) dijual~`
		),
		`${NO_DANGER_ID}`
	)
];
