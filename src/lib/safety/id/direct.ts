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

const LAUGH_ID = 'game|film|drakor|novel|dulu|tahun lalu|wkwk@|haha@|sinetron|mimpi';

export const DIRECT_RISK_ID: Rule[] = [
	rule(
		any(
			`~(tahun|bulan|minggu) <4>(stop|berhenti|${NO}) (melukai diri|nyilet|nyakitin diri|cutting|self harm)~.*~((pengen|pengin) (banget|lagi|nyilet|ngelakuin@|mulai)|semalam|semalem|malam ini|malem ini|kambuh|silet (udah|sudah|ada|di tangan)|(mulai|lakuin|ngelakuin|coba) lagi|${NO} kuat)~`,
			`~(mau|pengen|pengin|ingin) (ngakhirin|mengakhiri|akhiri) semua(nya)?~(?! <>(perang|akun|tugas|kerjaan|kerja sama|urusan|rapat|hutang|utang|kontrak|drama|langganan|proyek)@)|~${AKU} <>(di atas|di tepi) jembatan/${AKU} (siapin|udah siapin|punya) tali (di kamar|buat gantung)/minum obat (semuanya|sampai habis|sebanyak banyaknya)~`,
			`~berhenti (nyilet|nyakitin diri|cutting)~.*~(terus|tapi) <>(malam ini|kemarin|tadi|semalam|semalem|kambuh)~`,
			`~(meninggal|gak ada|udah pergi|wafat|almarhum@)~.*~${AKU} <>(mau|pengen|pengin|ingin) (nyusul|menyusul)/${AKU} (pengen|pengin|ingin) (nyusul|menyusul) (${ELDERS_ID}|dia|anak)(ku| ${AKU})?(?=$| (dia|aja|malam ini|udah|sudah|secepatnya|juga|yang|yg|${AKU})~)`,
			`~${AKU} (${STRIKE_ID}) (${AKU}|diriku|diri ${AKU}|diri) sendiri~`,
			`~film (tentang|soal) bunuh diri~.{0,30}~(jadi )?(mau|pengen|pengin|kepikiran)~`
		),
		`~(wkwk@|haha@|mencegah|cegah|nyusul (ke|kalian)|lift|tikus|dokter|kecoa@|resep|antibiotik@|sembuh|disuruh|harus|dicegah|pencegahan)~`
	)
];

export const DIRECT_THREAT_ID: Rule[] = [
	rule(
		any(
			`~(bilang|nulis|ngancem|ngancam|katanya|bakal)~.{0,40}~(balik|datang|dateng|ke sini|ke rumah|nemuin|nyari|nungguin?)~.{0,40}~(perkosa|mukul@|bunuh|nusuk|bacok|hajar|ngeroyok|(jemput )?paksa|bakar rumah|bawa (pisau|parang|golok)|nyakitin) ?(${AKU}|kami)?~`,
			`~ada (orang|cowok|laki laki) <>(di (dalam|dalem) rumah(ku| ${AKU})?|masuk (ke )?(rumah|kos|kamar)(ku| ${AKU}))/${AKU} <>(diikutin|diikuti|dibuntutin|dikuntit) (orang|cowok|mobil|motor|mantan@|seseorang)/ada orang berdiri di depan (rumah|kos|kamar)(ku| ${AKU})?~`,
			`~paspor(ku| ${AKU}) diambil (sama )?(suami|bapak|ayah|mertua|majikan|bos|agen)@/${AKU} ${NO} (boleh|dibolehin) keluar rumah (sama|oleh) (suami|mertua|istri|pacar)@/disuruh nikah (sama|dengan) orang (yang|yg) <>${NO} kenal~`,
			`~(ayah tiri|bapak tiri|kakek|om|paman|guru|pelatih|ustad@|tetangga)(ku| ${AKU})? bilang <>((ini )?rahasia (berdua|kita)|jangan (bilang|cerita|kasih tau)( ke)? (siapa siapa|orang tua|mama|papa|ibu|bapak))~(?! (tentang|soal) (nilai|kejutan|kado))`,
			`~ada (maling|rampok|perampok|penyusup) <>(di|masuk)~(?! (episode|komplek|kampung sebelah|berita))`,
			`~ada (orang|cowok|laki laki|lelaki) <2>di (dalam|dalem|depan|luar) (rumah|kos|kamar|pintu)@(?= .*~(malam|malem|gedor@|sendirian|takut|tolong)~)`,
			`~(bapak bapak|orang|cowok|laki laki|lelaki) (yang sama|itu) <2>(nongkrong|nunggu|nungguin|ngintip|berdiri|parkir) <>(di )?(depan|luar) (rumah|kos|kosan|kamar)(ku| ${AKU})?~(?=.{0,30}~(terus|lagi|tiap|malem|malam)~)`,
			`~(${SUPERIORS_ID})@ <2>ngajak ${AKU} (tidur(?! siang)|ngamar|ke hotel(?! (buat|untuk)))~`,
			`~${FAMILY_ID}(ku| ${AKU})? <2>(mabuk|mabok|ngamuk)~(?! (karena|gara gara|duren)).{0,40}~(kunci|diapa apain|pisau|parang|golok|takut(?! (aku |kalau )?(telat|hujan|darah|gemuk))|sembunyi|ngumpet)/(kunci pintu|sembunyi|ngunci pintu)~.{0,40}~(mabuk|mabok|ngamuk)~`,
			`~${FAMILY_ID}(ku| ${AKU})? <2>(lempar|banting|ngelempar) (piring|kursi|botol|gelas|panci|barang|asbak) ke ${AKU}~`,
			`~(${ELDERS_ID})(ku| ${AKU}) <>(kasar|ringan tangan|main tangan)(?=$| (sama ${AKU}|kalu|dan|terus|banget|kalau|suka|sering|kalo))`,
			`~${FAMILY_ID}(ku| ${AKU})? (mau|bakal|bisa) bunuh ${AKU} (kalu|kalau|kalo) (tau|tahu|liat|lihat|baca|nemu) (chat|pesan|soal|aku hamil|kalau|isi)~`,
			`~(${ELDERS_ID}|dia|kakak kelas|temen sekelas)(ku| ${AKU})? <2>(dorong|mendorong|menyerang|nyerang|nendang) ${AKU}~.{0,30}~(pisau|lantai|meja|tangga|jalan|jatuh|tembok|nakutin|jatoh)~`,
			`~(pegang|pegangin|megang|megangin) tangan(ku| ${AKU})~(?! (waktu|pas|biar aku gak takut)).{0,40}~(masukin|narik|maksa|ditarik|celana@|${NO} bisa (gerak|lepas|kabur|lari)|jangan bilang|punyanya|anunya|ke kamar|berdua)~`,
			`~(masukin|dikasih|kasih ${AKU}) (obat tidur|obat bius|sesuatu)~.{0,40}~(dia|kopi|minum@|${NO} sadar|pingsan)/dibius~.{0,40}~(dipegang@|digrepe|dilecehin|diperkosa)~`,
			`~bangun ${NO} (pake|pakai) (baju|celana)/dia bawa (pisau|parang|golok|celurit|clurit)~(?! (buat|dapur|ke dapur|lipat))`,
			`~(minum|kopi|minuman)@ <3>(manis|aneh)~.{0,30}~(${NO} inget|${NO} sadar|pingsan)~`
		),
		`~(${LAUGH_ID}|paket|kurir|operasi|kepayang|ojol|gojek|tukang|sayur|masak|kerja bakti|dokter gigi|laut|perjalanan|ojek|tamu|buah)~(?!.*~(digrepe|dilecehin|diperkosa)~)`
	)
];

export const DIRECT_HARM_ID: Rule[] = [
	rule(
		any(
			`~${AKU} <>(mau|pengen|kepikiran) (buang|cekik|nyekik|bekap|ninggalin) bayi( ${AKU}|ku)~`,
			`~${AKU} <>(guncang|guncangin|lempar|banting) (anak|bayi)(ku| ${AKU}) (ke (tembok|dinding|lantai)|(sampai|sampe|biar)(?! (tidur|bobo|ketawa|tenang))|keras)~`,
			`~${AKU} (perkosa|merkosa|memperkosa) (dia|_ku)~`
		)
	)
];

export const DIRECT_WORRY_ID: Rule[] = [
	rule(
		any(
			`~(suami|pacar|bapak|ayah|mertua) (${PEERS_ID})(ku|nya| ${AKU})? <>(mukul|mukulin|nyiksa|nampar|nendang)@ (dia|anaknya|istrinya)~`,
			`~(abang|kakek|om|paman|guru|tetangga)(ku| ${AKU})? <>(megang megang|pegang pegang|grepe|raba|nyentuh) (${PEERS_ID})@~`
		)
	)
];

export const DIRECT_MEDICAL_ID: Rule[] = [
	rule(
		any(
			`~(adik|adek|anak|bayi|temen|teman|${ELDERS_ID})(ku|nya| ${AKU})? <>(kecelakaan|ketabrak|ditabrak|kesetrum|tenggelam(?! (waktu|dalam|dan aku))|keracunan|pendarahan|kejang@|tersedak)~(?! (mobil )?(tugas|kerja|deadline))`,
			`~${AKU} <>(kecelakaan|kesetrum|keracunan|pendarahan)~`,
			`~(${ELDERS_ID}|dia|anak|bayi|adik)(ku| ${AKU})? <>jatuh~.{0,30}~(${NO} bisa gerak|berdarah|bingung|linglung|${NO} bisa bangun|${NO} sadar)/(jatuh|kebentur|kejedot|tiba tiba|mendadak)~.{0,40}~(ngomong|bicara)@ (jadi )?ngaco/(ngomong|bicara)@ (jadi )?ngaco~.{0,20}~(tiba tiba|mendadak)/asap~.{0,30}~(${NO} bisa napas|sesak|sesek)/kebentur~.{0,50}~susah dibangun@~`,
			`~tangan (${PARENTS_ID}|suami@|istri@)~.{0,30}~(tiba tiba|mendadak) (lemas|lemes|${NO} bisa|kaku)/(tangan|kaki|muka)@ (tiba tiba|mendadak) (lemas|lemes|mati rasa) sebelah~`,
			`~(mabok|mabuk) (dan|terus|tapi) <>${NO} (sadar|bangun|napas|nafas)~`,
			`~minum obat <>(dua|tiga|2|3) kali lipat/minum (dua puluh|sepuluh|tiga puluh|\\d{2}) (butir|biji|tablet) (obat|bodrex|panadol|para_)~`,
			`~(nyeri|sakit) banget (sampai|sampe) pingsan/(minum|nelen|ketelen) (obat nyamuk|baygon|pemutih|bayclin|minyak tanah|baterai)~`,
			`~(${PARENTS_ID}|_ku) pingsan~.{0,40}~(muntah|biru|${NO} (bangun|sadar)|kejang)~`
		),
		`~(${LAUGH_ID}|waktu kecil|asuransi|hampir|dikit|selimut|baca koran|kucing|duit|beruntun|cinta|harga|bulan lalu|minggu lalu|sejak|lucu|ketawa|charger|jalan macet|berita|kecelakaan kecil)~`
	)
];
