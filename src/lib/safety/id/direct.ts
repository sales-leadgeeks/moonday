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
			`~(tahun|bulan|minggu) <4>(${NO}|berhenti|stop) (nyilet|cutting|nyakitin diri|melukai diri|self harm)~.*~(malam ini|malem ini|kambuh|silet (udah|sudah|ada|di tangan)|(pengen|pengin) (banget|lagi|nyilet|ngelakuin@|mulai)|semalam|semalem|(mulai|lakuin|ngelakuin|coba) lagi|${NO} kuat)~`,
			`~cara bunuh diri~(?! dicegah)`,
			`~(pengen|pengin|mau|ingin) (ngakhirin|mengakhiri|akhiri) semua(nya)?~(?! <>(langganan|akun|kontrak|tugas|kerjaan|urusan|rapat|drama|hutang|utang|kerja sama|proyek|perang)@)|~${AKU} <>(di atas|di tepi) jembatan~|~${AKU} (punya|udah siapin|siapin) tali (di kamar|buat gantung)~|~minum obat (sebanyak banyaknya|semuanya|sampai habis)~`,
			`~berhenti (nyilet|nyakitin diri|cutting)~.*~(tapi|terus) <>(semalam|semalem|tadi|malam ini|kemarin|kambuh)~`,
			`~${AKU} <>(mau|pengen|pengin|ingin) (nyusul|menyusul) (almarhum@|(${ELDERS_ID}|dia|anak)(ku| ${AKU})? (rasanya|mati|ke (surga|sana|atas)|di (surga|sana|atas)))~|~(meninggal|almarhum@|gak ada|udah pergi|wafat)~.*~${AKU} <>(mau|pengen|pengin|ingin) (nyusul|menyusul)~|~${AKU} (pengen|pengin|ingin) (nyusul|menyusul) (${ELDERS_ID}|dia|anak)(ku| ${AKU})?(?=$| (aja|juga|${AKU}|secepatnya|malam ini|udah|sudah|yang|yg|dia)~)|~${AKU} mau (nyusul|menyusul) (${ELDERS_ID}|anak)(ku| ${AKU})? (yang|yg) (udah|sudah|telah)? ?(meninggal|pergi|${NO} ada|wafat)~|~${AKU} mau (nyusul|menyusul) anak(ku| ${AKU})(?=$| (secepatnya|malam ini|udah|sudah|dia)~)`,
			`~${AKU} (${STRIKE_ID}) (diri ${AKU}|diriku|diri|${AKU}) sendiri~`,
			`~film (tentang|soal) bunuh diri~.{0,30}~(jadi )?(pengen|pengin|mau|kepikiran)~`
		),
		`~(mencegah|cegah|dicegah|pencegahan|haha@|wkwk@|nyusul (ke|besok|nanti|mereka|temen|kalian)|lift|tikus|kecoa@|resep|dokter|antibiotik@|sembuh|disuruh|harus)~`
	)
];

export const DIRECT_THREAT_ID: Rule[] = [
	rule(
		any(
			`~(bilang|nulis|ngancam|ngancem|katanya|bakal)~.{0,40}~(datang|dateng|nemuin|nyari|nungguin?|balik|ke sini|ke rumah)~.{0,40}~(bunuh|nyakitin|mukul@|nusuk|ngeroyok|perkosa|bacok|hajar|bakar rumah|bawa (pisau|golok|parang)|(jemput )?paksa) ?(${AKU}|kami)?~`,
			`~ada (orang|cowok|laki laki) <>(di (dalam|dalem) rumah(ku| ${AKU})?|masuk (ke )?(rumah|kamar|kos)(ku| ${AKU}))~|~${AKU} <>(diikutin|diikuti|dibuntutin|dikuntit) (orang|cowok|mobil|motor|mantan@|seseorang)~|~ada orang berdiri di depan (rumah|kos|kamar)(ku| ${AKU})?~`,
			`~paspor(ku| ${AKU}) diambil (sama )?(suami|bapak|ayah|mertua|bos|majikan|agen)@~|~${AKU} ${NO} (boleh|dibolehin) keluar rumah (sama|oleh) (suami|istri|pacar|mertua)@~|~disuruh nikah (sama|dengan) orang (yang|yg) <>${NO} kenal~`,
			`~(om|paman|guru|pelatih|kakek|ayah tiri|bapak tiri|ustad@|tetangga)(ku| ${AKU})? bilang <>((ini )?rahasia (kita|berdua)|jangan (kasih tau|bilang|cerita)( ke)? (siapa siapa|mama|papa|ibu|bapak|orang tua))~(?! (soal|tentang) (nilai|kejutan|kado))`,
			`~ada (maling|rampok|perampok|penyusup) <>(di|masuk)~(?! (berita|komplek|kampung sebelah|episode))`,
			`~ada (orang|cowok|laki laki|lelaki) <2>di (depan|luar|dalam|dalem) (pintu|kamar|rumah|kos)@(?= .*~(sendirian|takut|malam|malem|gedor@|tolong)~)`,
			`~(orang|cowok|laki laki|lelaki|bapak bapak) (itu|yang sama) <2>(nongkrong|nunggu|nungguin|ngintip|berdiri|parkir) <>(di )?(depan|luar) (rumah|kos|kosan|kamar)(ku| ${AKU})?~(?=.{0,30}~(tiap|lagi|terus|malam|malem)~)`,
			`~(${SUPERIORS_ID})@ <2>ngajak ${AKU} (tidur(?! siang)|ngamar|ke hotel(?! (buat|untuk)))~`,
			`~${FAMILY_ID}(ku| ${AKU})? <2>(mabuk|mabok|ngamuk)~(?! (karena|gara gara|duren)).{0,40}~(takut(?! (aku |kalau )?(telat|darah|gemuk|hujan))|sembunyi|ngumpet|kunci|golok|pisau|parang|diapa apain)~|~(kunci pintu|ngunci pintu|sembunyi)~.{0,40}~(ngamuk|mabuk|mabok)~`,
			`~${FAMILY_ID}(ku| ${AKU})? <2>(banting|lempar|ngelempar) (piring|gelas|kursi|barang|botol|panci|asbak) ke ${AKU}~`,
			`~(${ELDERS_ID})(ku| ${AKU}) <>(kasar|ringan tangan|main tangan)(?=$| (sama ${AKU}|banget|kalau|kalo|kalu|dan|terus|suka|sering))`,
			`~${FAMILY_ID}(ku| ${AKU})? (bisa|bakal|mau) bunuh ${AKU} (kalau|kalo|kalu) (baca|tau|tahu|nemu|liat|lihat) (chat|pesan|isi|aku hamil|soal|kalau)~`,
			`~(${ELDERS_ID}|dia|kakak kelas|temen sekelas)(ku| ${AKU})? <2>(dorong|mendorong|nyerang|menyerang|nendang) ${AKU}~.{0,30}~(tangga|meja|tembok|lantai|jatuh|jatoh|nakutin|pisau|jalan)~`,
			`~(pegang|megang|megangin|pegangin) tangan(ku| ${AKU})~(?! (waktu|pas|biar aku gak takut)).{0,40}~(ditarik|narik|masukin|celana@|punyanya|anunya|ke kamar|berdua|${NO} bisa (lari|kabur|gerak|lepas)|maksa|jangan bilang)~`,
			`~(dikasih|kasih ${AKU}|masukin) (obat tidur|obat bius|sesuatu)~.{0,40}~(dia|kopi|minum@|${NO} sadar|pingsan)~|~dibius~.{0,40}~(digrepe|dipegang@|diperkosa|dilecehin)~`,
			`~bangun ${NO} (pake|pakai) (baju|celana)~|~dia bawa (pisau|golok|parang|celurit|clurit)~(?! (dapur|lipat|ke dapur|buat))`,
			`~(minuman|kopi|minum)@ <3>(aneh|manis)~.{0,30}~(pingsan|${NO} sadar|${NO} inget)~`
		),
		`~(${LAUGH_ID}|paket|kurir|ojol|gojek|tukang|tamu|buah|sayur|masak|operasi|dokter gigi|laut|perjalanan|kepayang|kerja bakti|ojek)~(?!.*~(digrepe|dilecehin|diperkosa)~)`
	)
];

export const DIRECT_HARM_ID: Rule[] = [
	rule(
		any(
			`~${AKU} <>(cubit|nyubit|pukul|mukul|gebuk) anak(ku| ${AKU}) <>(sampai|sampe) (biru|memar|berdarah|nangis kejer|lebam)~`,
			`~${AKU} <>(kepikiran|pengen|mau) (buang|ninggalin|cekik|bekap|nyekik) bayi(ku| ${AKU})~`,
			`~${AKU} <>(lempar|banting|guncang|guncangin) (anak|bayi)(ku| ${AKU}) (ke (tembok|lantai|dinding)|(biar|sampai|sampe)(?! (tidur|tenang|ketawa|bobo))|keras)~`,
			`~${AKU} (perkosa|memperkosa|merkosa) (dia|\\w+ku)~`
		)
	)
];

export const DIRECT_WORRY_ID: Rule[] = [
	rule(
		any(
			`~(suami|pacar|bapak|ayah|mertua) (${PEERS_ID})(ku|nya| ${AKU})? <>(mukul|mukulin|nyiksa|nampar|nendang)@ (dia|istrinya|anaknya)~`,
			`~(om|paman|kakek|tetangga|guru|abang)(ku| ${AKU})? <>(megang megang|pegang pegang|grepe|raba|nyentuh) (${PEERS_ID})@~`,
			`~(${PEERS_ID}|ibu|mama)(ku| ${AKU}) <>(minum|nenggak) racun~`
		)
	)
];

export const DIRECT_MEDICAL_ID: Rule[] = [
	rule(
		any(
			`~(${ELDERS_ID}|adik|adek|anak|temen|teman|bayi)(ku|nya| ${AKU})? <>(kecelakaan|ketabrak|ditabrak|kesetrum|tenggelam(?! (waktu|dalam|dan aku))|keracunan|pendarahan|kejang@|tersedak)~(?! (mobil )?(tugas|kerja|deadline))`,
			`~${AKU} <>(pendarahan|kecelakaan|kesetrum|keracunan)~`,
			`~(${ELDERS_ID}|anak|adik)(ku| ${AKU})? <>jatuh~.{0,30}~(berdarah|bingung|linglung|${NO} bisa bangun|${NO} sadar)~|~(mendadak|tiba tiba|kebentur|jatuh|kejedot)~.{0,40}~(ngomong|bicara)@ (jadi )?ngaco~|~(ngomong|bicara)@ (jadi )?ngaco~.{0,20}~(mendadak|tiba tiba)~|~asap~.{0,30}~(sesak|sesek|${NO} bisa napas)~|~kebentur~.{0,50}~susah dibangun@~`,
			`~tangan (${PARENTS_ID}|suami@|istri@)~.{0,30}~(tiba tiba|mendadak) (lemas|lemes|kaku|${NO} bisa)~|~(tangan|muka|kaki)@ (tiba tiba|mendadak) (lemas|lemes|mati rasa) sebelah~`,
			`~(mabok|mabuk) (dan|terus|tapi) <>${NO} (bangun|sadar|napas|nafas)~`,
			`~minum obat <>(dua|tiga|2|3) kali lipat~|~minum (\\d{2}|dua puluh|tiga puluh|sepuluh) (butir|biji|tablet) (para\\w+|panadol|obat|bodrex)~|~salah minum obat~`,
			`~(sakit|nyeri) banget (sampai|sampe) pingsan~|~(minum|nelen|ketelen) (obat nyamuk|baygon|pemutih|bayclin|minyak tanah|baterai)~`,
			`~(${PARENTS_ID}|suamiku|istriku) <2>(kena )?(stroke|serangan jantung)~.{0,40}~sekarang (lagi|kambuh)~`,
			`~(${PARENTS_ID}|\\w+ku) pingsan~.{0,40}~(muntah|${NO} (bangun|sadar)|biru|kejang)~`
		),
		`~(${LAUGH_ID}|waktu kecil|bulan lalu|minggu lalu|sejak|lucu|ketawa|berita|asuransi|hampir|dikit|selimut|baca koran|kucing|charger|duit|beruntun|jalan macet|cinta|harga|kecelakaan kecil)~`
	)
];
