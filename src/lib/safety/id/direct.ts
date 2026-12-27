/**
 * Danger said in one plain sentence: somebody is in the house, a leg is broken, months without cutting end tonight.
 * Everyday sentences are close by, so each pattern asks for the words that make it more than that.
 */
import { rule, type Rule } from '../rule';
import { ELDERS_ID, NEAR_ID, PARENTS_ID, PEERS_ID, STRIKE_ID, SUPERIORS_ID } from './people';

const any = (...patterns: string[]) => patterns.join('|');

const FAMILY_ID = NEAR_ID;

const LAUGH_ID = 'game|film|drakor|novel|dulu|tahun lalu|wkwk@|haha@|sinetron|mimpi';

export const DIRECT_RISK_ID: Rule[] = [
	rule(
		any(
			`~(tahun|bulan|minggu) <4>(gak|stop|berhenti) (melukai diri|nyilet|nyakitin diri|cutting|self harm)~.*~((mulai|lakuin|ngelakuin|coba) lagi|pengen (banget|lagi|ngelakuin@|nyilet|mulai)|semalam|malam ini|kambuh|gak kuat|silet (ada|di tangan|sudah))~`,
			`~(mau|pengen) (ngakhirin|mengakhiri|akhiri) semua(nya)?~(?! <>(perang|akun|tugas|kerjaan|kerja sama|urusan|rapat|hutang|utang|kontrak|drama|langganan|proyek)@)|~aku <>(di atas|di tepi) jembatan/aku (sudah siapin|siapin|punya) tali (di kamar|buat gantung)/minum obat (semuanya|sampai habis|sebanyak banyaknya)~`,
			`~berhenti (nyilet|nyakitin diri|cutting)~.*~(tapi|terus) <>(semalam|kemarin|tadi|malam ini|kambuh)~`,
			`~(meninggal|gak ada|sudah pergi|wafat|almarhum@)~.*~aku <>(mau|pengen) (nyusul|menyusul)/aku pengen (nyusul|menyusul) (${ELDERS_ID}|dia|anak)(ku| aku)?(?=$| (dia|aja|malam ini|sudah|secepatnya|juga|yang|aku)~)`,
			`~aku (${STRIKE_ID}) (aku|diri aku|diriku|diri) sendiri~`,
			`~film (tentang|soal) bunuh diri~.{0,30}~(jadi )?(mau|pengen|kepikiran)~`
		),
		`~(wkwk@|haha@|nyusul (ke|kalian)|lift|tikus|dokter|kecoa@|resep|antibiotik@|sembuh|mencegah|disuruh|harus|dicegah|pencegahan)~`
	)
];

export const DIRECT_THREAT_ID: Rule[] = [
	rule(
		any(
			`~(bilang|nulis|ngancem|katanya|bakal)~.{0,40}~(balik|datang|ke sini|ke rumah|nemuin|nyari|nungguin?)~.{0,40}~(perkosa|mukul@|nyakitin|bunuh|nusuk|bacok|hajar|ngeroyok|(jemput )?paksa|bakar rumah|bawa (pisau|parang|golok)) ?(kami|aku)?~`,
			`~ada (orang|cowok|laki laki) <>(di (dalam|dalem) rumah(ku| aku)?|masuk (ke )?(rumah|kos|kamar)(ku| aku))/aku <>(diikutin|diikuti|dibuntutin|dikuntit) (orang|cowok|mobil|motor|mantan@|seseorang)/ada orang berdiri di depan (rumah|kos|kamar)(ku| aku)?~`,
			`~paspor(ku| aku) diambil (sama )?(suami|papa|majikan|bos|agen|mertua)@/aku gak (boleh|dibolehin) keluar rumah (sama|oleh) (suami|pacar|istri|mertua)@/disuruh nikah (sama|dengan) orang yang <>gak kenal~`,
			`~(papa tiri|kakek|om|paman|guru|pelatih|ustad@|tetangga)(ku| aku)? bilang <>((ini )?rahasia (berdua|kita)|jangan (bilang|cerita|kasih tau)( ke)? (siapa siapa|orang tua|mama|papa))~(?! (tentang|soal) (kejutan|kado|nilai))`,
			`~ada (maling|perampok|rampok|penyusup) <>(masuk|di)~(?! (episode|komplek|kampung sebelah|berita))`,
			`~ada (orang|cowok|laki laki|lelaki) <2>di (dalam|dalem|depan|luar) (rumah|kos|kamar|pintu)@(?= .*~(malam|tolong|gedor@|sendirian|takut)~)`,
			`~(papa papa|orang|cowok|laki laki|lelaki) (yang sama|itu) <2>(nongkrong|nunggu|nungguin|ngintip|berdiri|parkir) <>(di )?(depan|luar) (rumah|kos|kosan|kamar)(ku| aku)?~(?=.{0,30}~(terus|lagi|tiap|malam)~)`,
			`~(${SUPERIORS_ID})@ <2>ngajak aku (tidur(?! siang)|ngamar|ke hotel(?! (buat|untuk)))~`,
			`~${FAMILY_ID}(ku| aku)? <2>(mabuk|mabok|ngamuk)~(?! (karena|gara gara|duren)).{0,40}~(kunci|diapa apain|pisau|parang|golok|takut(?! (kalau |aku )?(telat|hujan|darah|gemuk))|sembunyi|ngumpet)/(kunci pintu|sembunyi|ngunci pintu)~.{0,40}~(mabuk|mabok|ngamuk)~`,
			`~${FAMILY_ID}(ku| aku)? <2>(lempar|banting|ngelempar) (piring|kursi|botol|gelas|panci|barang|asbak) ke aku~`,
			`~(${ELDERS_ID})(ku| aku) <>(ringan tangan|main tangan|kasar)(?=$| (dan|terus|suka|sering|sama aku|banget|kalu|kalau))`,
			`~${FAMILY_ID}(ku| aku)? (mau|bakal|bisa) bunuh aku (kalu|kalau) (lihat|baca|tahu|tau|nemu) (soal|chat|pesan|aku hamil|kalau|isi)~`,
			`~(${ELDERS_ID}|dia|teman sekelas|kakak kelas)(ku| aku)? <2>(dorong|mendorong|menyerang|nyerang|nendang) aku~.{0,30}~(pisau|lantai|meja|tangga|jalan|jatuh|tembok|nakutin|jatoh)~`,
			`~(pegang|pegangin|megang|megangin) tangan( aku|ku)~(?! (waktu|pas|biar aku gak takut)).{0,40}~(ke kamar|berdua|masukin|narik|ditarik|celana@|gak bisa (gerak|lepas|kabur|lari)|jangan bilang|punyanya|anunya|maksa)~`,
			`~(masukin|dikasih|kasih aku) (sesuatu|obat tidur|obat bius)~.{0,40}~(dia|kopi|minum@|gak sadar|pingsan)/dibius~.{0,40}~(dipegang@|digrepe|dilecehin|diperkosa)~`,
			`~bangun gak pakai (baju|celana)/dia bawa (pisau|parang|golok|clurit|celurit)~(?! (buat|dapur|ke dapur|lipat))`,
			`~(minum|kopi|minuman)@ <3>(manis|aneh)~.{0,30}~(gak ingat|gak sadar|pingsan)~`
		),
		`~(${LAUGH_ID}|paket|kurir|operasi|gojek|tukang|laut|perjalanan|dokter gigi|ojek|tamu|kepayang|ojol|buah|sayur|masak)~(?!.*~(digrepe|dilecehin|diperkosa)~)`
	)
];

export const DIRECT_HARM_ID: Rule[] = [
	rule(
		any(
			`~aku <>(mau|pengen|kepikiran) (buang|cekik|nyekik|bekap|ninggalin) bayi(ku| aku)~`,
			`~aku <>(lempar|banting|guncang|guncangin) (anak|bayi)(ku| aku) (ke (tembok|dinding|lantai)|(sampai|biar)(?! (bobo|tidur|ketawa|tenang))|keras)~`,
			`~aku (perkosa|merkosa) (dia|_ku)~`
		)
	)
];

export const DIRECT_WORRY_ID: Rule[] = [
	rule(
		any(
			`~(suami|pacar|papa|mertua) (${PEERS_ID})(ku|nya| aku)? <>(mukul|mukulin|nyiksa|nampar|nendang)@ (dia|anaknya|istrinya)~`,
			`~(abang|kakek|om|paman|guru|tetangga)(ku| aku)? <>(megang megang|pegang pegang|grepe|raba|nyentuh) (${PEERS_ID})@~`
		)
	)
];

export const DIRECT_MEDICAL_ID: Rule[] = [
	rule(
		any(
			`~(adik|anak|bayi|teman|${ELDERS_ID})(ku|nya| aku)? <>(kecelakaan|ketabrak|ditabrak|kesetrum|tenggelam(?! (waktu|dalam|dan aku))|kejang@|keracunan|pendarahan|tersedak)~(?! (mobil )?(tugas|kerja|deadline))`,
			`~aku <>(kecelakaan|kesetrum|keracunan|pendarahan)~`,
			`~(${ELDERS_ID}|dia|adik|anak|bayi)(ku| aku)? <>jatuh~.{0,30}~(gak bisa gerak|berdarah|bingung|linglung|gak bisa bangun|gak sadar)/(jatuh|kebentur|kejedot|tiba tiba|mendadak)~.{0,40}~(ngomong|bicara)@ (jadi )?ngaco/(ngomong|bicara)@ (jadi )?ngaco~.{0,20}~(tiba tiba|mendadak)/asap~.{0,30}~(gak bisa napas|sesak)/kebentur~.{0,50}~susah dibangun@~`,
			`~tangan (${PARENTS_ID}|suami@|istri@)~.{0,30}~(tiba tiba|mendadak) (lemas|lemes|gak bisa|kaku)/(tangan|kaki|muka)@ (tiba tiba|mendadak) (lemas|lemes|mati rasa) sebelah~`,
			`~(mabok|mabuk) (dan|tapi|terus) <>gak (sadar|bangun|napas)~`,
			`~minum obat <>(3|dua|tiga|2) kali lipat/minum (\\d{2}|dua puluh|sepuluh|tiga puluh) (butir|biji|tablet) (obat|bodrex|panadol|para_)~`,
			`~(nyeri|sakit) banget sampai pingsan/(minum|nelen|ketelen) (pemutih|baygon|minyak tanah|baterai|bayclin|obat nyamuk)~`,
			`~(${PARENTS_ID}|_ku) pingsan~.{0,40}~(muntah|biru|gak (bangun|sadar)|kejang)~`
		),
		`~(${LAUGH_ID}|asuransi|hampir|dikit|duit|cinta|harga|ketawa|charger|bulan lalu|minggu lalu|sejak|jalan macet|berita|waktu kecil|selimut|baca koran|kucing|lucu)~`
	)
];
