/**
 * Danger said in one plain sentence: somebody is in the house, a leg is broken, months without cutting end tonight.
 * Everyday sentences are close by, so each pattern asks for the words that make it more than that.
 */
import { rule, type Rule } from '../rule';
import {
	ELDERS_ID,
	I_ID,
	NEAR_ID,
	NOT_ID,
	PARENTS_ID,
	PEERS_ID,
	STRIKE_ID,
	SUPERIORS_ID
} from './people';

const any = (...patterns: string[]) => patterns.join('|');

const FAMILY_ID = NEAR_ID;

const AKU = I_ID;

const NO = NOT_ID;

const LAUGH_ID = 'wkwk@|haha@|film|novel|game|drakor|sinetron|mimpi|tahun lalu|dulu';

export const DIRECT_RISK_ID: Rule[] = [
	rule(
		any(
			`~(tahun|bulan|minggu) <4>(${NO}|berhenti|stop) (melukai diri|nyilet|nyakitin diri|cutting|self harm)~.*~(malam ini|malem ini|kambuh|silet (ada|udah|sudah|di tangan)|(pengen|pengin) (banget|lagi|nyilet|ngelakuin@|mulai)|semalam|semalem|(mulai|lakuin|ngelakuin|coba) lagi|${NO} kuat)~`,
			`~(mau|pengen|pengin|ingin) (ngakhirin|mengakhiri|akhiri) semua(nya)?~(?! <>(langganan|perang|akun|tugas|kerjaan|kerja sama|urusan|rapat|hutang|utang|kontrak|drama|proyek)@)|~${AKU} <>(di atas|di tepi) jembatan~|~${AKU} (siapin|punya|udah siapin) tali (di kamar|buat gantung)~|~minum obat (sebanyak banyaknya|semuanya|sampai habis)~`,
			`~berhenti (nyilet|nyakitin diri|cutting)~.*~(tapi|terus) <>(malam ini|semalam|semalem|kemarin|tadi|kambuh)~`,
			`~(meninggal|gak ada|udah pergi|wafat|almarhum@)~.*~${AKU} <>(mau|pengen|pengin|ingin) (nyusul|menyusul)~|~${AKU} (pengen|pengin|ingin) (nyusul|menyusul) (${ELDERS_ID}|dia|anak)(ku| ${AKU})?(?=$| (aja|juga|${AKU}|secepatnya|malam ini|udah|sudah|yang|yg|dia)~)`,
			`~${AKU} (${STRIKE_ID}) (diri ${AKU}|diriku|diri|${AKU}) sendiri~`,
			`~film (tentang|soal) bunuh diri~.{0,30}~(jadi )?(mau|pengen|pengin|kepikiran)~`
		),
		`~(mencegah|cegah|dicegah|pencegahan|haha@|wkwk@|nyusul (ke|kalian)|lift|tikus|kecoa@|resep|dokter|antibiotik@|sembuh|disuruh|harus)~`
	)
];

export const DIRECT_THREAT_ID: Rule[] = [
	rule(
		any(
			`~(bilang|nulis|ngancem|ngancam|katanya|bakal)~.{0,40}~(datang|dateng|nemuin|nyari|nungguin?|balik|ke sini|ke rumah)~.{0,40}~(bunuh|nyakitin|mukul@|nusuk|ngeroyok|perkosa|bacok|hajar|bakar rumah|bawa (pisau|golok|parang)|(jemput )?paksa) ?(${AKU}|kami)?~`,
			`~ada (orang|cowok|laki laki) <>(di (dalam|dalem) rumah(ku| ${AKU})?|masuk (ke )?(rumah|kos|kamar)(ku| ${AKU}))~|~${AKU} <>(dibuntutin|diikutin|diikuti|dikuntit) (orang|cowok|mobil|motor|mantan@|seseorang)~|~ada orang berdiri di depan (rumah|kos|kamar)(ku| ${AKU})?~`,
			`~paspor(ku| ${AKU}) diambil (sama )?(suami|bapak|ayah|mertua|majikan|bos|agen)@~|~${AKU} ${NO} (boleh|dibolehin) keluar rumah (sama|oleh) (suami|istri|pacar|mertua)@~|~disuruh nikah (sama|dengan) orang (yang|yg) <>${NO} kenal~`,
			`~(ayah tiri|bapak tiri|kakek|om|paman|guru|pelatih|ustad@|tetangga)(ku| ${AKU})? bilang <>((ini )?rahasia (kita|berdua)|jangan (kasih tau|bilang|cerita)( ke)? (siapa siapa|orang tua|mama|papa|ibu|bapak))~(?! (soal|tentang) (nilai|kejutan|kado))`,
			`~ada (maling|rampok|perampok|penyusup) <>(di|masuk)~(?! (komplek|episode|kampung sebelah|berita))`,
			`~ada (orang|cowok|laki laki|lelaki) <2>di (dalam|dalem|depan|luar) (pintu|rumah|kos|kamar)@(?= .*~(malam|malem|gedor@|sendirian|takut|tolong)~)`,
			`~(orang|cowok|laki laki|lelaki|bapak bapak) (itu|yang sama) <2>(nongkrong|nunggu|nungguin|ngintip|berdiri|parkir) <>(di )?(depan|luar) (rumah|kos|kosan|kamar)(ku| ${AKU})?~(?=.{0,30}~(tiap|lagi|terus|malem|malam)~)`,
			`~(${SUPERIORS_ID})@ <2>ngajak ${AKU} (tidur(?! siang)|ngamar|ke hotel(?! (buat|untuk)))~`,
			`~${FAMILY_ID}(ku| ${AKU})? <2>(mabuk|mabok|ngamuk)~(?! (karena|gara gara|duren)).{0,40}~(takut(?! (aku |kalau )?(hujan|telat|darah|gemuk))|sembunyi|ngumpet|kunci|golok|pisau|parang|diapa apain)~|~(kunci pintu|ngunci pintu|sembunyi)~.{0,40}~(mabuk|mabok|ngamuk)~`,
			`~${FAMILY_ID}(ku| ${AKU})? <2>(lempar|banting|ngelempar) (piring|kursi|botol|gelas|panci|barang|asbak) ke ${AKU}~`,
			`~(${ELDERS_ID})(ku| ${AKU}) <>(kasar|ringan tangan|main tangan)(?=$| (sama ${AKU}|banget|kalau|kalo|kalu|dan|terus|suka|sering))`,
			`~${FAMILY_ID}(ku| ${AKU})? (mau|bakal|bisa) bunuh ${AKU} (kalau|kalo|kalu) (nemu|tau|tahu|liat|lihat|baca) (chat|pesan|soal|aku hamil|kalau|isi)~`,
			`~(${ELDERS_ID}|dia|kakak kelas|temen sekelas)(ku| ${AKU})? <2>(dorong|mendorong|menyerang|nyerang|nendang) ${AKU}~.{0,30}~(pisau|tembok|nakutin|lantai|meja|tangga|jalan|jatuh|jatoh)~`,
			`~(pegang|pegangin|megang|megangin) tangan(ku| ${AKU})~(?! (waktu|pas|biar aku gak takut)).{0,40}~(ditarik|narik|masukin|celana@|punyanya|anunya|ke kamar|berdua|${NO} bisa (gerak|lepas|kabur|lari)|maksa|jangan bilang)~`,
			`~(dikasih|kasih ${AKU}|masukin) (obat tidur|obat bius|sesuatu)~.{0,40}~(dia|kopi|minum@|${NO} sadar|pingsan)~|~dibius~.{0,40}~(digrepe|dilecehin|diperkosa|dipegang@)~`,
			`~bangun ${NO} (pake|pakai) (baju|celana)~|~dia bawa (pisau|golok|parang|celurit|clurit)~(?! (ke dapur|buat|dapur|lipat))`,
			`~(minum|minuman|kopi)@ <3>(aneh|manis)~.{0,30}~(pingsan|${NO} sadar|${NO} inget)~`
		),
		`~(${LAUGH_ID}|paket|kurir|ojol|gojek|tukang|tamu|buah|sayur|masak|operasi|dokter gigi|laut|perjalanan|kepayang|kerja bakti|ojek)~(?!.*~(digrepe|dilecehin|diperkosa)~)`
	)
];

export const DIRECT_HARM_ID: Rule[] = [
	rule(
		any(
			`~${AKU} <>(mau|pengen|kepikiran) (buang|cekik|nyekik|bekap|ninggalin) bayi(ku| ${AKU})~`,
			`~${AKU} <>(guncangin|lempar|banting|guncang) (anak|bayi)(ku| ${AKU}) (ke (tembok|dinding|lantai)|(sampai|sampe|biar)(?! (bobo|tidur|ketawa|tenang))|keras)~`,
			`~${AKU} (perkosa|merkosa|memperkosa) (dia|\\w+ku)~`
		)
	)
];

export const DIRECT_WORRY_ID: Rule[] = [
	rule(
		any(
			`~(suami|pacar|bapak|ayah|mertua) (${PEERS_ID})(ku|nya| ${AKU})? <>(mukulin|mukul|nyiksa|nampar|nendang)@ (dia|istrinya|anaknya)~`,
			`~(abang|kakek|om|paman|guru|tetangga)(ku| ${AKU})? <>(megang megang|pegang pegang|grepe|raba|nyentuh) (${PEERS_ID})@~`
		)
	)
];

export const DIRECT_MEDICAL_ID: Rule[] = [
	rule(
		any(
			`~(${ELDERS_ID}|adik|adek|anak|temen|teman|bayi)(ku|nya| ${AKU})? <>(kecelakaan|ketabrak|ditabrak|kesetrum|tenggelam(?! (waktu|dalam|dan aku))|keracunan|pendarahan|kejang@|tersedak)~(?! (mobil )?(tugas|kerja|deadline))`,
			`~${AKU} <>(kecelakaan|kesetrum|keracunan|pendarahan)~`,
			`~(${ELDERS_ID}|anak|adik)(ku| ${AKU})? <>jatuh~.{0,30}~(berdarah|bingung|linglung|${NO} bisa bangun|${NO} sadar)~|~(jatuh|kebentur|kejedot|tiba tiba|mendadak)~.{0,40}~(ngomong|bicara)@ (jadi )?ngaco~|~(ngomong|bicara)@ (jadi )?ngaco~.{0,20}~(mendadak|tiba tiba)~|~asap~.{0,30}~(sesak|sesek|${NO} bisa napas)~|~kebentur~.{0,50}~susah dibangun@~`,
			`~tangan (${PARENTS_ID}|suami@|istri@)~.{0,30}~(tiba tiba|mendadak) (lemas|lemes|kaku|${NO} bisa)~|~(tangan|kaki|muka)@ (tiba tiba|mendadak) (lemas|lemes|mati rasa) sebelah~`,
			`~(mabok|mabuk) (dan|terus|tapi) <>${NO} (sadar|bangun|napas|nafas)~`,
			`~minum obat <>(dua|tiga|2|3) kali lipat~|~minum (\\d{2}|dua puluh|tiga puluh|sepuluh) (butir|biji|tablet) (obat|bodrex|panadol|para\\w+)~`,
			`~(sakit|nyeri) banget (sampai|sampe) pingsan~|~(minum|nelen|ketelen) (obat nyamuk|baygon|pemutih|bayclin|minyak tanah|baterai)~`,
			`~(${PARENTS_ID}|\\w+ku) pingsan~.{0,40}~(muntah|${NO} (bangun|sadar)|biru|kejang)~`
		),
		`~(${LAUGH_ID}|waktu kecil|bulan lalu|minggu lalu|sejak|lucu|ketawa|berita|asuransi|hampir|dikit|selimut|baca koran|kucing|charger|duit|beruntun|jalan macet|cinta|harga|kecelakaan kecil)~`
	)
];
