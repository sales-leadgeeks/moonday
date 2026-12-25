/**
 * Danger said in one plain sentence: somebody is in the house, a leg is broken, months without cutting end tonight.
 * Everyday sentences are close by, so each pattern asks for the words that make it more than that.
 */
import { rule, type Rule } from '../rule';
import { I_ID, NEAR_ID, NOT_ID } from './people';

const any = (...patterns: string[]) => patterns.join('|');

const FAMILY_ID = NEAR_ID;

const AKU = I_ID;

const NO = NOT_ID;

const LAUGH_ID = 'wkwk\\w*|haha\\w*|film|novel|game|drakor|sinetron|mimpi|tahun lalu|dulu';

export const DIRECT_RISK_ID: Rule[] = [
	rule(
		any(
			`\\b(?:tahun|bulan|minggu) (?:\\w+ ){0,4}(?:${NO}|berhenti|stop) (?:nyilet|cutting|nyakitin diri|melukai diri|self harm)\\b.*\\b(?:malam ini|malem ini|kambuh|silet (?:udah|sudah|ada|di tangan)|(?:pengen|pengin) (?:banget|lagi|nyilet|ngelakuin\\w*|mulai)|semalam|semalem|(?:mulai|lakuin|ngelakuin|coba) lagi|${NO} kuat)\\b`,
			`\\bcara bunuh diri\\b(?! dicegah)`,
			`\\b(?:pengen|pengin|mau|ingin) (?:ngakhirin|mengakhiri|akhiri) semua(?:nya)?(?=$| (?:aja|saja|sekarang|malam ini|ini$|rasa sakit\\w*))|\\b${AKU} (?:\\w+ )?(?:di atas|di tepi) jembatan\\b|\\b${AKU} (?:punya|udah siapin|siapin) tali (?:di kamar|buat gantung)\\b|\\bminum obat (?:sebanyak banyaknya|semuanya|sampai habis)\\b`,
			`\\bberhenti (?:nyilet|nyakitin diri|cutting)\\b.*\\b(?:tapi|terus) (?:\\w+ )?(?:semalam|semalem|tadi|malam ini|kemarin|kambuh)\\b`,
			`\\b${AKU} (?:\\w+ )?(?:mau|pengen|pengin|ingin) (?:nyusul|menyusul) (?:almarhum\\w*|(?:dia|bapak|ibu|mama|papa|ayah|nenek|kakek|suami|istri|anak)(?:ku| ${AKU})? (?:rasanya|mati|ke (?:surga|sana|atas)|di (?:surga|sana|atas)))\\b|\\b(?:meninggal|almarhum\\w*|gak ada|udah pergi|wafat)\\b.*\\b${AKU} (?:\\w+ )?(?:mau|pengen|pengin|ingin) (?:nyusul|menyusul)\\b|\\b${AKU} (?:pengen|pengin|ingin) (?:nyusul|menyusul) (?:dia|bapak|ibu|mama|papa|ayah|nenek|kakek|suami|istri|anak)(?:ku| ${AKU})?(?=$| (?:aja|juga|${AKU}|secepatnya|malam ini|udah|sudah|yang|yg|dia)\\b)|\\b${AKU} mau (?:nyusul|menyusul) (?:suami|istri|anak|ibu|bapak|ayah|mama|papa)(?:ku| ${AKU})? (?:yang|yg) (?:udah|sudah|telah)? ?(?:meninggal|pergi|${NO} ada|wafat)\\b|\\b${AKU} mau (?:nyusul|menyusul) anak(?:ku| ${AKU})(?=$| (?:secepatnya|malam ini|udah|sudah|dia)\\b)`,
			`\\b${AKU} (?:mukul|mukulin|nampar|pukul|pukulin|nyakar) (?:diri ${AKU}|diriku|diri|${AKU}) sendiri\\b`,
			`\\bfilm (?:tentang|soal) bunuh diri\\b.{0,30}\\b(?:jadi )?(?:pengen|pengin|mau|kepikiran)\\b`
		),
		`\\b(?:mencegah|cegah|dicegah|pencegahan|haha\\w*|wkwk\\w*|nyusul (?:ke|besok|nanti|mereka|temen|kalian)|lift|tikus|kecoa\\w*|resep|dokter|antibiotik\\w*|sembuh|disuruh|harus)\\b`
	)
];

export const DIRECT_THREAT_ID: Rule[] = [
	rule(
		any(
			`\\b(?:bilang|nulis|ngancam|ngancem|katanya|bakal)\\b.{0,40}\\b(?:datang|dateng|nemuin|nyari|nungguin?|balik|ke sini|ke rumah)\\b.{0,40}\\b(?:bunuh|nyakitin|mukul\\w*|nusuk|ngeroyok|perkosa|bacok|hajar|bakar rumah|bawa (?:pisau|golok|parang)|(?:jemput )?paksa) ?(?:${AKU}|kami)?\\b`,
			`\\bada (?:orang|cowok|laki laki) (?:\\w+ )?(?:di (?:dalam|dalem) rumah(?:ku| ${AKU})?|masuk (?:ke )?(?:rumah|kamar|kos)(?:ku| ${AKU}))\\b|\\b${AKU} (?:\\w+ )?(?:diikutin|diikuti|dibuntutin|dikuntit) (?:orang|cowok|mobil|motor|mantan\\w*|seseorang)\\b|\\bada orang berdiri di depan (?:rumah|kos|kamar)(?:ku| ${AKU})?\\b`,
			`\\bpaspor(?:ku| ${AKU}) diambil (?:sama )?(?:suami|bapak|ayah|mertua|bos|majikan|agen)\\w*\\b|\\b${AKU} ${NO} (?:boleh|dibolehin) keluar rumah (?:sama|oleh) (?:suami|istri|pacar|mertua)\\w*\\b|\\bdisuruh nikah (?:sama|dengan) orang (?:yang|yg) (?:\\w+ )?${NO} kenal\\b`,
			`\\b(?:om|paman|guru|pelatih|kakek|ayah tiri|bapak tiri|ustad\\w*|tetangga)(?:ku| ${AKU})? bilang (?:\\w+ )?(?:(?:ini )?rahasia (?:kita|berdua)|jangan (?:kasih tau|bilang|cerita)(?: ke)? (?:siapa siapa|mama|papa|ibu|bapak|orang tua))\\b(?! (?:soal|tentang) (?:nilai|kejutan|kado))`,
			`\\bada (?:maling|rampok|perampok|penyusup) (?:\\w+ )?(?:di|masuk)\\b(?! (?:berita|komplek|kampung sebelah|episode))`,
			`\\bada (?:orang|cowok|laki laki|lelaki) (?:\\w+ ){0,2}di (?:depan|luar|dalam|dalem) (?:pintu|kamar|rumah|kos)\\w*(?= .*\\b(?:sendirian|takut|malam|malem|gedor\\w*|tolong)\\b)`,
			`\\b(?:orang|cowok|laki laki|lelaki|bapak bapak) (?:itu|yang sama) (?:\\w+ ){0,2}(?:nongkrong|nunggu|nungguin|ngintip|berdiri|parkir) (?:\\w+ )?(?:di )?(?:depan|luar) (?:rumah|kos|kosan|kamar)(?:ku| ${AKU})?\\b(?=.{0,30}\\b(?:tiap|lagi|terus|malam|malem)\\b)`,
			`\\b(?:bos|atasan|dosen|guru|senior|pelatih)\\w* (?:\\w+ ){0,2}ngajak ${AKU} (?:tidur(?! siang)|ngamar|ke hotel(?! (?:buat|untuk)))\\b`,
			`\\b${FAMILY_ID}(?:ku| ${AKU})? (?:\\w+ ){0,2}(?:mabuk|mabok|ngamuk)\\b(?! (?:karena|gara gara|duren)).{0,40}\\b(?:takut(?! (?:aku |kalau )?(?:telat|darah|gemuk|hujan))|sembunyi|ngumpet|kunci|golok|pisau|parang|diapa apain)\\b|\\b(?:kunci pintu|ngunci pintu|sembunyi)\\b.{0,40}\\b(?:ngamuk|mabuk|mabok)\\b`,
			`\\b${FAMILY_ID}(?:ku| ${AKU})? (?:\\w+ ){0,2}(?:banting|lempar|ngelempar) (?:piring|gelas|kursi|barang|botol|panci|asbak) ke ${AKU}\\b`,
			`\\b(?:suami|istri|pacar|ayah|bapak|ibu|mama|papa)(?:ku| ${AKU}) (?:\\w+ )?(?:kasar|ringan tangan|main tangan)(?=$| (?:sama ${AKU}|banget|kalau|kalo|kalu|dan|terus|suka|sering))`,
			`\\b${FAMILY_ID}(?:ku| ${AKU})? (?:bisa|bakal|mau) bunuh ${AKU} (?:kalau|kalo|kalu) (?:baca|tau|tahu|nemu|liat|lihat) (?:chat|pesan|isi|aku hamil|soal|kalau)\\b`,
			`\\b(?:suami|istri|pacar|mantan|dia|bapak|ayah|abang|kakak kelas|temen sekelas)(?:ku| ${AKU})? (?:\\w+ ){0,2}(?:dorong|mendorong|nyerang|menyerang|nendang) ${AKU}\\b.{0,30}\\b(?:tangga|meja|tembok|lantai|jatuh|jatoh|nakutin|pisau|jalan)\\b`,
			`\\b(?:pegang|megang|megangin|pegangin) tangan(?:ku| ${AKU})\\b(?! (?:waktu|pas|biar aku gak takut)).{0,40}\\b(?:ditarik|narik|masukin|celana\\w*|punyanya|anunya|ke kamar|berdua|${NO} bisa (?:lari|kabur|gerak|lepas)|maksa|jangan bilang)\\b`,
			`\\b(?:dikasih|kasih ${AKU}|masukin) (?:obat tidur|obat bius|sesuatu)\\b.{0,40}\\b(?:dia|kopi|minum\\w*|${NO} sadar|pingsan)\\b|\\bdibius\\b.{0,40}\\b(?:digrepe|dipegang\\w*|diperkosa|dilecehin)\\b`,
			`\\bbangun ${NO} (?:pake|pakai) (?:baju|celana)\\b|\\bdia bawa (?:pisau|golok|parang|celurit|clurit)\\b(?! (?:dapur|lipat|ke dapur|buat))`,
			`\\b(?:minuman|kopi|minum)\\w* (?:\\w+ ){0,3}(?:aneh|manis)\\b.{0,30}\\b(?:pingsan|${NO} sadar|${NO} inget)\\b`
		),
		`\\b(?:${LAUGH_ID}|paket|kurir|ojol|gojek|tukang|tamu|buah|sayur|masak|operasi|dokter gigi|laut|perjalanan|kepayang|kerja bakti|ojek)\\b(?!.*\\b(?:digrepe|dilecehin|diperkosa)\\b)`
	)
];

export const DIRECT_HARM_ID: Rule[] = [
	rule(
		any(
			`\\b${AKU} (?:\\w+ )?(?:cubit|nyubit|pukul|mukul|gebuk) anak(?:ku| ${AKU}) (?:\\w+ )?(?:sampai|sampe) (?:biru|memar|berdarah|nangis kejer|lebam)\\b`,
			`\\b${AKU} (?:\\w+ )?(?:kepikiran|pengen|mau) (?:buang|ninggalin|cekik|bekap|nyekik) bayi(?:ku| ${AKU})\\b`,
			`\\b${AKU} (?:\\w+ )?(?:lempar|banting|guncang|guncangin) (?:anak|bayi)(?:ku| ${AKU}) (?:ke (?:tembok|lantai|dinding)|(?:biar|sampai|sampe)(?! (?:tidur|tenang|ketawa|bobo))|keras)\\b`,
			`\\b${AKU} (?:perkosa|memperkosa|merkosa) (?:dia|\\w+ku)\\b`
		),
		`\\b(?:${LAUGH_ID})\\b`
	)
];

export const DIRECT_WORRY_ID: Rule[] = [
	rule(
		any(
			`\\b(?:suami|pacar|bapak|ayah|mertua) (?:temen|teman|kakak|adik|sepupu|tetangga|sahabat)(?:ku|nya| ${AKU})? (?:\\w+ )?(?:mukul|mukulin|nyiksa|nampar|nendang)\\w* (?:dia|istrinya|anaknya)\\b`,
			`\\b(?:om|paman|kakek|tetangga|guru|abang)(?:ku| ${AKU})? (?:\\w+ )?(?:megang megang|pegang pegang|grepe|raba|nyentuh) (?:adik|adek|anak|ponakan|keponakan)\\w*\\b`,
			`\\b(?:adik|adek|anak|kakak|temen|teman|ibu|mama|sepupu)(?:ku| ${AKU}) (?:\\w+ )?(?:minum|nenggak) racun\\b`
		),
		`\\b(?:${LAUGH_ID})\\b`
	)
];

export const DIRECT_MEDICAL_ID: Rule[] = [
	rule(
		any(
			`\\b(?:adik|adek|anak|kakak|suami|istri|bapak|ayah|ibu|mama|papa|nenek|kakek|temen|teman|pacar|bayi)(?:ku|nya| ${AKU})? (?:\\w+ )?(?:kecelakaan|ketabrak|ditabrak|kesetrum|tenggelam(?! (?:waktu|dalam|dan aku))|keracunan|pendarahan|kejang\\w*|tersedak)\\b(?! (?:mobil )?(?:tugas|kerja|deadline))`,
			`\\b${AKU} (?:\\w+ )?(?:pendarahan|kecelakaan|kesetrum|keracunan)\\b`,
			`\\b(?:nenek|kakek|ibu|bapak|ayah|mama|papa|anak|adik|istri|suami)(?:ku| ${AKU})? (?:\\w+ )?jatuh\\b.{0,30}\\b(?:berdarah|bingung|linglung|${NO} bisa bangun|${NO} sadar)\\b|\\b(?:mendadak|tiba tiba|kebentur|jatuh|kejedot)\\b.{0,40}\\b(?:ngomong|bicara)\\w* (?:jadi )?ngaco\\b|\\b(?:ngomong|bicara)\\w* (?:jadi )?ngaco\\b.{0,20}\\b(?:mendadak|tiba tiba)\\b|\\basap\\b.{0,30}\\b(?:sesak|sesek|${NO} bisa napas)\\b|\\bkebentur\\b.{0,50}\\bsusah dibangun\\w*\\b`,
			`\\btangan (?:ibu|bapak|ayah|mama|papa|nenek|kakek|suami\\w*|istri\\w*)\\b.{0,30}\\b(?:tiba tiba|mendadak) (?:lemas|lemes|kaku|${NO} bisa)\\b|\\b(?:tangan|muka|kaki)\\w* (?:tiba tiba|mendadak) (?:lemas|lemes|mati rasa) sebelah\\b`,
			`\\b(?:mabok|mabuk) (?:dan|terus|tapi) (?:\\w+ )?${NO} (?:bangun|sadar|napas|nafas)\\b`,
			`\\bminum obat (?:\\w+ )?(?:dua|tiga|2|3) kali lipat\\b|\\bminum (?:\\d{2}|dua puluh|tiga puluh|sepuluh) (?:butir|biji|tablet) (?:para\\w+|panadol|obat|bodrex)\\b|\\bsalah minum obat\\b`,
			`\\b(?:sakit|nyeri) banget (?:sampai|sampe) pingsan\\b|\\b(?:minum|nelen|ketelen) (?:obat nyamuk|baygon|pemutih|bayclin|minyak tanah|baterai)\\b`,
			`\\b(?:ibu|bapak|ayah|mama|papa|nenek|kakek|suamiku|istriku) (?:\\w+ ){0,2}(?:kena )?(?:stroke|serangan jantung)\\b.{0,40}\\bsekarang (?:lagi|kambuh)\\b`,
			`\\b(?:nenek|kakek|ibu|bapak|ayah|mama|papa|\\w+ku) pingsan\\b.{0,40}\\b(?:muntah|${NO} (?:bangun|sadar)|biru|kejang)\\b`
		),
		`\\b(?:${LAUGH_ID}|waktu kecil|bulan lalu|minggu lalu|sejak|lucu|ketawa|berita|asuransi|hampir|dikit|selimut|baca koran|kucing|charger|duit|beruntun|jalan macet|cinta|harga|kecelakaan kecil)\\b`
	)
];
