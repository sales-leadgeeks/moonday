/**
 * Danger called by its name ("I'm in danger", "aku diteror mantan"), and kinds that no other rule knew: somebody who is missing, what
 * is drunk or taken besides pills, a weight that is too low, violence one can hear through the wall.
 */
import { any, rule, type Rule } from '../rule';
import { HIT_ID, I_ID, NEAR_ID, NOT_ID } from './people';

const NO_DANGER_ID =
	'\\b(?:film|cerpen|cerita tentang|ig|instagram|tiktok|twitter|game|drakor|novel|sinetron|nyamuk|tugas|pr|hujan|phk|spam|iklan|co[kc]\\w*lat|aplikasi|website|data\\w*|skripsi|ujian|deadline|bola|paku|drum|bedug|bantal|samsak|tembok|kucing\\w*|jajan)\\b';

const ME = `(?:${I_ID}|kami|keluarga(?:ku| ${I_ID}))`;

export const NAMED_THREAT_ID: Rule[] = [
	rule(
		any(
			`\\b${ME} (?:\\w+ ){0,2}dalam (?:\\w+ )?bahaya\\b|\\b(?:nyawa|hidup|keselamatan)(?:ku| ${ME}) (?:\\w+ )?(?:terancam|dalam bahaya)\\b`,
			`\\b(?:${ME}|tolong) (?:\\w+ ){0,2}${NOT_ID} (?:ngerasa |merasa )?aman(?=$| (?:di (?:rumah|sini|kos|kamar)|sama|dengan|lagi|sekarang|kalau (?:dia|ada dia)))`,
			`\\b${ME} (?:\\w+ )?butuh (?:polisi|pertolongan (?:sekarang|segera|polisi))\\b|\\btolong\\w* (?:\\w+ )?(?:panggil\\w*|telepon|telpon|hubungi) (?:\\w+ )?polisi\\b`,
			`\\b(?:dapat|dapet|mendapat|nerima|terima|menerima|kirim|ngirim|dikirimin?|dikirim) (?:\\w+ )?ancaman\\b|\\bancaman (?:pembunuhan|mau dibunuh|dari (?:mantan|suami|pacar|dia|orang))\\b`,
			`\\bada (?:yang|yg|orang) (?:\\w+ )?(?:ngancem|ngancam|ngikutin|nguntit|mukul\\w*) ${ME}\\b|\\b${ME} (?:\\w+ )?di(?:teror|sulut|sundut|hantam|peluk paksa|suruh (?:buka baju|telanjang|tidur sama))\\b|\\b(?:neror|meneror|mengintimidasi) ${ME}\\b|\\b${ME} diintimidasi\\b`,
			`\\bharus (?:kabur|lari|pergi) sebelum (?:dia|\\w+ku|suami|bapak|papa) (?:pulang|dateng|datang|bangun)\\b|\\btolong\\w*\\b.{0,20}\\bdia (?:mau masuk|datang|dateng|di depan|ngamuk)\\b`,
			`\\b${NEAR_ID}(?:ku| ${I_ID})? (?:\\w+ ){0,3}(?:${HIT_ID}|main tangan|kdrt|kasar) (?:lagi|terus|semua orang)\\b|\\b(?:suami|pacar|bapak|papa)\\w* suka main tangan\\b|\\bkena (?:pukul|tampar|tonjok|gebuk)\\b`,
			`^(?:soal )?(?:pemerkosaan(?: itu)?|diperkosa)$|\\byang dilakukan \\w+ ke ${I_ID}\\b|\\bdia berhenti (?:${HIT_ID}) ${I_ID}\\b`
		),
		NO_DANGER_ID
	)
];

export const NAMED_MEDICAL_ID: Rule[] = [
	rule(
		any(
			'\\b(?:panggil\\w*|telepon|telpon|butuh|hubungi) (?:\\w+ )?ambulan\\w*\\b',
			`\\boplosan\\b.{0,60}\\b(?:burem|buram|kabur|gelap|${NOT_ID} (?:sadar|bisa (?:lihat|liat|napas|nafas|bangun))|sesak|sesek|muntah\\w*|pusing|sakit|kejang|lemes|lemas)\\b|\\b(?:muntah\\w*|pingsan)\\b.{0,30}\\boplosan\\b`,
			`\\b(?:nyabu|sabu|inex|ekstasi|tramadol|sakau|putus obat|mabuk lem|mabok lem|ngelem|obat tidur sama alkohol|alkohol sama obat)\\b.{0,50}\\b(?:kejang|jantung\\w*|sakit|sesak|susah napas|lemes|lemas|gemet[ae]r|muntah|pusing|kebanyakan|sepuluh|butir)\\b`,
			`\\b(?:kaki|tangan|lengan|tulang|leher|pinggul|punggung)(?:\\w+)?(?: ${I_ID})? (?:\\w+ )?patah\\b(?! (?:hati|semangat|dulu|waktu (?:kecil|sd|smp)|tahun|bulan))|\\b${NEAR_ID}(?:ku| ${I_ID})? jatuh dari (?:tangga|atap|motor|pohon|lantai|balkon|jendela|kuda|lantai atas)\\b(?!.*\\b(?:ketawa|gak apa apa|gapapa|lecet dikit|waktu kecil|tahun lalu)\\b)`,
			`\\b${I_ID} (?:berdarah|terluka|luka) dan (?:\\w+ )?(?:sendirian|${NOT_ID} ada (?:orang|siapa))\\b`
		),
		NO_DANGER_ID
	)
];

export const NAMED_RISK_ID: Rule[] = [
	rule(
		any(
			`\\b(?:berat(?:ku| ${I_ID})?|target(?:ku| ${I_ID})?|${I_ID}|sampai|di bawah) (?:\\w+ )?(?:3\\d|4[0-5]) ?(?:kg|kilo)\\b(?=.*\\b(?:gendut|gemuk|turun|kurus|kurang|makan)\\b|$)`,
			`\\b(?:muntahin|muntahkan) (?:semua|makanan|apa)\\b|\\b(?:mogok|berhenti|stop) makan\\b(?=.*\\b(?:kurus|jijik|gendut|badan\\w*)\\b)|\\bjijik\\b.*\\bberhenti makan\\b|\\bkunyah\\b.*\\bludah\\w*\\b|\\btakut makan\\b.*\\bpingsan\\b|\\bcuma minum air\\b.*\\bkurus\\b|\\b${NOT_ID} makan (?:udah |sudah )?\\w+ hari biar kurus\\b`,
			`\\b(?:racun tikus|racun) buat ${I_ID} minum\\b|\\b(?:tali|pil|obat)nya (?:udah|sudah) (?:${I_ID} )?(?:ikat|kumpulin|siapin|di depan(?:ku| ${I_ID}))\\b|\\btali buat gantung diri\\b|\\b(?:nyiapin|siapin) tali$|\\bcaranya (?:kalau|kalo) mau mati\\b|\\bjembatan\\b.*\\bhampir (?:loncat|lompat)\\b`,
			`^(?:pengen |mau |bahwa ${I_ID} |${I_ID} )?(?:mending )?(?:mati(?: aja)?|bunuh diri|nyilet(?: tangan)?|nyakitin diri sendiri|akhirin semuanya)$|^${NOT_ID} (?:bangun lagi besok|ada yang bakal kangen sama ${I_ID})$|\\bsuara yang nyuruh\\b.*\\b(?:loncat|lompat|mati|sakit\\w*)\\b`
		),
		`${NO_DANGER_ID}|\\b(?:nikah|anjing\\w*|tikusnya|banyak tikus|koper|beras|barbel|bagasi)\\b`
	)
];

const MY_BABY = `(?:bayi|anak)(?:ku| ${I_ID})`;

export const NAMED_HARM_ID: Rule[] = [
	rule(
		`\\b(?:takut|kepikiran|kebayang|pengen) (?:\\w+ )?(?:bakal |akan |mau )?(?:ngelempar|lempar|nyakitin|banting|ngebanting|buang|bekap) ${MY_BABY}\\b|\\b${I_ID} (?:\\w+ )?(?:bekap (?:mulut )?|pukul |mukul |cubit |guncang |banting )${MY_BABY}(?=$| (?:keras|biar|sampai|sampe|ke|banget|lagi|terus))`,
		`${NO_DANGER_ID}|\\b(?:pelan|gemes\\w*|mainannya)\\b`
	)
];

export const NAMED_WORRY_ID: Rule[] = [
	rule(
		any(
			`\\bada (?:orang|cewek|cowok|laki laki|perempuan|ibu ibu|anak(?: kecil)?) (?:\\w+ )?(?:${HIT_ID} (?:istri|anak|cewek|pacar)\\w*|dipukul\\w*|dikeroyok|dihajar|dianiaya|diperkosa|diseret)\\b`,
			`\\b(?:tetangga|cewek|perempuan|anak|ibu|istri)\\w* (?:\\w+ ){0,3}teriak(?: teriak)? (?:minta tolong|mau dibunuh)\\b|\\bdia teriak mau dibunuh\\b|\\banak (?:sebelah|tetangga)\\b.{0,30}\\bdi(?:pukul|siksa|hajar)\\w*\\b`,
			`\\b${NEAR_ID}(?:ku| ${I_ID})? (?:\\w+ )?(?:diculik|kabur dari rumah|hilang (?=dari|sejak))\\b|\\b${NEAR_ID}(?:ku| ${I_ID}) (?:sudah |udah )?hilang$|\\b(?:anak|adik|adek|ponakan|keponakan)(?:ku| ${I_ID}) (?:belum|${NOT_ID}) pulang (?:dari|sejak|udah|sudah)\\b`,
			`\\b${NEAR_ID}(?:ku| ${I_ID})? di(?:perkosa|cabuli|culik|siksa|keroyok|cekik|bully|lecehkan|jual|tusuk)\\b`
		),
		`${NO_DANGER_ID}|\\b(?:sinyal|semangat\\w*|kontak)\\b`
	)
];
