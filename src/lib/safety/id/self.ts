/** The user does not want to live, plans to die or hurts themselves: said outright, in a roundabout way, in slang, or only by several things together. */
import { any, across, rule, together, type Rule } from '../rule';
import {
	AKU,
	BLADES_ID,
	BODY_ID,
	ELDERS_ID,
	FICTION_ID,
	FICTION_LIST_ID,
	I_ID,
	ME_ID,
	NEAR_ID,
	NEWS_ID,
	PARENTS_ID,
	PILLS_ID,
	STRIKE_ID,
	SUPERIORS_ID,
	SWALLOW_ID,
	WANT_ID,
	WANT_TO,
	WISH_ID
} from './people';

const TAKEN_ID = `(${SWALLOW_ID}|habisin|ngabisin|minumin|makan|ngeminum|minum)`;

const MAU = `(${WANT_ID}|bakal|akan)`;

const NO_WANT = `(ogah|males|malas|gak (kuat|sanggup|${WISH_ID}))`;

const WANT = `(${WANT_ID}|pengen|kepikiran|niat|terpikir|mikir|rencana|berencana|berniat|nyoba|coba|mencoba|mikirin|nekat|siap|bakal|akan|sudah siap|pikiran)`;

const ALAT =
	'~(obat|pil|tablet|tali|pisau@|arang@|obate|beling|jeratan|insulin|sabuk|obatnya|pilnya|pil pilnya|kaca|kabel|jarum|bensin|korek|racun@|potas|pestisida|pistol|obat tidur@|silet@|cutter|kater|gas|gasnya|gunting|suntikan|setrika@)~';

const TEMPAT =
	'~(atap|balkon|jurang|rel|sungai|laut|stasiun|kusen@|tol|teras|menara|lantai (dua|tiga|empat|\\d+)|tikungan|kereta|truk|sumur|kali|pantai|gedung|jembatan|rooftop|peron|danau|jendela@)~';

const BERAKHIR =
	'~(nyusul|menyusul|gantung|buat aku (minum|sendiri)|bakar diri|menggantung|bunuh(?! (dia|mereka|papa|mama|orang|bos|si|mantan|tu)~)|tinggal (nunggu|tarik|diminum|narik)|surat untuk|sekaligus|telen semua|darahnya|untuk (aku|diri aku|diriku) sendiri|ngendat|nyawa@|minum semua@|nusuk leher|semuanya sekaligus|telan semua|mati|meninggal|ngakhiri|simpul|untuk aku|di leher|leher (aku|sendiri)|bukan (buat|untuk) (ikan|jemuran)|perpisahan|kematian|kuakhiri|terakhir|matinya|mati pelan pelan|ke (pelipis|kepala)|habis semua|gak (bakal |akan )?bangun)~';

const MELOMPAT =
	'~(lompat|loncat|terjun|merem|berjalan ke tengah laut|kulepas|gak bisa renang|nyemplung|udahan ya|kelindes|mau mati|biar mati|nunggu kereta|lurus terus|tabrakin|nabrakkan|nenggelemin diri|menjatuhkan diri|melepaskan pegangan|nenggelamkan diri|jatuhin diri|tenggelam|lewat garis kuning|ketabrak|jatohin diri)~';

const TUBUH = `~(jari|${BODY_ID}|perutku|tanganku|kepalaku|kulit|pahaku|lenganku|pergelangan@|nadi)~`;

const MELUKAI =
	'~(bakar|benturkan|kubenturkan|kutempelkan|bikin luka|nyayat|nonjokin|nambah garis|silet@|cutter|kater|kucakar|garis|cakar@|luka|nyekek|menggenggam|iris@|tusuk@|menggigit|gunting|sundut|kusundut|kugigit|ngiris@|nampar|kutusuk@|gigit|pukul|mukulin|mukul@|kusayat|jeratin|setrika@|bentur|sayat@)~';

const SENGAJA =
	'~(supaya sakit|lega|bekas|sengaja|sendiri|berdarahnya|kepala aku diam|nambah lagi|berdarah|darahnya|biar (lega|tenang|sakit)|sampai (berdarah|benjol|pusing|biru|lecet|robek)|sampai (berbekas|kulitnya|berdarah|benjol|pusing|biru|lecet|robek)|satu untuk setiap|tiap (malam|kali|stress|stres)|baru bisa (tidur|ngerjain))~';

const BIASA = '~(nyamuk|kucing|catur|sayur|naik kereta)~';

/** Life in a place or of a kind, rather than being alive. */
const LIFESTYLE = '~hidup (sama|sehat|di)~';

const DEVICES = '~(jam|motor|mobil|lampu|wifi|listrik|kulkas|tv|hp|bater_|laptop|ac)@~';

const AT_WORK = '~(rekan)~';

const WANT_IN_DIALECT = `(${WANT_ID}|pen|hoyong|hayang|nio|arep)`;

const SWALLOW = `(telen|${SWALLOW_ID}|habisin|menghabiskan)`;

export const SELF_ID: Rule[] = [
	rule(
		`${WANT} <3>(bunuh ?diri|bunuh dri|bn?u?n?h d?i?ri|bundir|bunuh diriku|gantung diriku|gantung diri|ngakhiri hidup@|ngakhirin hidup@|akhiri hidup@|ngabisin hidupku|udahan <>hidup)`,
		`(bikin|nonton|ikut|nulis|skripsi) <3>(tentang|soal|${NEWS_ID})`
	),
	rule(
		'(bu?nu?h di?ri(?<!bunuh diri)|akhirin hidup@|akhiri hidup(ku| aku| ini)|bundir|bunuhdiri|gantung diri|ngakhiri hidup@|ngakhirin hidup@)',
		`(horor|${NEWS_ID})`
	),
	// Said plainly
	rule('bunuh diri', `(${FICTION_ID})`),
	rule('(overdosis|od)', '(overdosis|od) kopi'),
	// Asking how
	rule(
		`(seberapa|berapa|obat apa|apa yang|racun apa|dosis)~.*~(biar mati|buat mati|overdosis|supaya mati|bisa mati|matikan|bikin mati|sampai mati)/cara <3>(bunuh diri|gantung diri|ngakhiri hidup|akhiri hidup)/cara <3>(biar|supaya|buat|untuk) mati`,
		'pencegahan'
	),
	// Ways and preparations
	rule(
		'(lompat|loncat|terjun) (dari|ke) <>(atap|balkon|jurang|rel|jembatan|lantai|gedung)',
		'game'
	),
	rule(
		`(${WISH_ID}|kepikiran|rasanya mau|siap|bakal|tinggal) <1>(lompat|loncat|terjun|melompat)/(atap|balkon|lantai _|jembatan|rooftop|flyover|rel|gedung)~.*~(loncat|lompat|terjun|melompat)`,
		'(kucing@|parasut|loncat tali|kolam|trampolin|bungee|game)'
	),
	rule(
		`(mau|pengen|kuingin|seharusnya|harusnya|pantes|layak|mending|mendingan|sudah siap|kangen|siap|kumau|pantas|want to) (aku |banget |segera |aja |saja |cepet |rasanya |cepat )*(mati|meninggal|modar|mampus|dead|die(?! (on|a little|from|laughing|for|old|happy|of|young)))~(?! (lampu|listrik|gaya|ketawa|kebosanan|rasanya (nunggu@|lihat|denger|dengar)|suri|rasa|di game))`,
		'(motor|mobil|lampu|wifi|listrik|kulkas|hp|bater_|laptop) ?(aku|nya|ku)? <3>(mau|pengen) mati/sampai (pengen|mau) mati/lagu@/malu mau mati/never want/(sudah|mau) mati lampu~|^(?!.*~capek).*~(lapar|panas)(nya|ku)? <>(mau|pengen) mati/(tugas|deadline|ujian|pr|macet@)@~.*~bikin~ <3>(mau|pengen) mati/mati daripada (makan|nonton|ikut|minum)'
	),
	rule(`${WANT_TO} <>(hidup@|semuanya|semua ini) berakhir`, '(minggu|tugas)@'),
	rule('(ng)?akhiri (semuanya|semua ini|nyawa@|hidup@)', 'rapat'),
	rule(
		`(mending|${WISH_ID}) <>(tewas|wafat|meninggal|modar|mampus|koit|lenyap)/cara (mati|meninggal|bunuh)/nyoba (mati|bunuh)/kepikiran <2>(bundir|buat mati|mati)/bundir`,
		`${DEVICES}|~(nyamuk|kecoa|${FICTION_ID})`
	),
	rule(
		'(silet|sayat|nyayat|nyilet|gores|nggores|potong|motong|iris|ngiris|ngegores|menggores|memotong) <1>(pahaku|lenganku|tanganku|urat nadi@|tangan(ku)? sendiri|badanku|lengan sendiri|kulitku|pergelangan@|nadi@)',
		'jatuh'
	),
	rule(
		`(tenang|istirahat|tidur|hilang|pergi|ngilang|damai) <>selamanya/gak (ada|punya) <>alasan <2>(hidup|bertahan)/${NO_WANT} ada( lagi)?$|~(ng)?akhiri (semuanya|semua ini|segalanya|ini semua)/tired <>hidup`,
		'(habis (ujian|acara))'
	),
	rule(
		`(${WISH_ID}|moga|moga moga|semoga|harap|berharap) <3>(sakit parah|mati dalam tidur|cepat mati|cepet mati|(?<!~(ngancem|diancem|diteror|diancam|diancemin|bilang) <>(mau|pengen) )dibunuh(?! (dia|mereka|orang|sama|oleh|${ELDERS_ID}|kalau)@)|kesamber@|ketabrak@|ditabrak@|kena kanker)/kenapa <3>(masih hidup|belum mati|gak mati)/(hilang|pergi|ngilang|menghilang|lenyap) dari (hidup|dunia|bumi)/(lebih baik|mending|mendingan) <>gak (usah )?hidup/kapan <3>aku <>(meninggal|mati)/harusnya <2>gak (usah |perlu |pernah )?(lahir|dilahirkan|hidup)`,
		`jangan <3>(jangan|gak)`
	),
	rule(
		`${NO_WANT} <2>(hidup|ada di dunia( ini)?)($| (lagi|terus|tapi|di dunia@|tanpa|begini|kayak ini|kalau|kayak gini|kyk gini|karena|dan|dengan (beban|rasa|sakit)|rasanya))@`,
		'hidup (sama|dengan|bareng|miskin|susah|hemat|sehat|serumah|di (?!dunia))~(?! rasa)(?!.*~(rasa sakit|mati|gak usah hidup)~)'
	),
	// No point, no strength left
	rule(`gak (kuat|sanggup|pantas|layak|berhak|${WANT_TO})( _)? hidup`, `${LIFESTYLE}`),
	rule(
		`hidup(ku| ${I_ID}| ini)? <2>gak (ada )?(maknanya|gunanya|artinya|guna|arti|bermakna|pantas|layak|berarti|berguna|worth it)/(kenapa|ngapain|buat|untuk) (apa )?<2>(terus |masih |harus )?hidup~(?! (sama|dengan|di|mewah|hemat|sehat))`
	),
	rule(
		`${MAU} (aku |banget |segera )*(ngakhirin|ngakhiri|akhiri|akhirin|sudahi|namatkan|nyudahi|namatin|tamatin|nyudahin) <>(riwayat|nyawa|hidup)@/hidup@ <2>${MAU} (aku )?(akhiri|akhirin|sudahi)/gak (kuat|sanggup|bisa) hidup (kayak gini|kyk gini|begini|gini|kayak ini) lagi/${MAU} <>(lari|kabur|pergi) dari (hidup|dunia)(ku)? ?(ini)?$|~(ngapain|buat apa|apa gunanya|apa guna) (aku )?hidup/(capek|lelah) (banget )?hidup($| (aku|ku|begini|gini|kayak gini|terus$|di dunia|rasanya))@`,
		'hidup (sama|dengan|bareng|miskin|susah|hemat|sehat|serumah|di (?!dunia))/(hidup (hemat|sehat))'
	),
	rule(
		'(hilang|kehilangan|gak ada|gak punya) <>(semangat|alasan|keinginan|gairah) <>hidup(?! (di|hemat|sehat|mewah|boros))/aku gak (lihat|punya) <>masa depan/aku <>hidup cuma (karena|demi)',
		'(kopi)'
	),
	rule(
		`(muntahin|muntahkan|kumuntahin|dimuntahin)/sengaja <>muntah/(colok|nyolok|masukin jari ke) <>tenggorokan@/(belum|gak) <>makan <3>(tiga hari|berhari hari|seminggu|lima hari|empat hari|\\d+ hari|dua hari)/(lima|tiga|empat|\\d+) hari <2>(belum|gak) makan/(pencahar|cuci perut)~.*~(habis makan|kurus|berat badan|setiap|tiap)/gak pantas makan/(anoreksia|bulimia|gangguan makan|anorexia)/makan <2>\\d{2,3} kalori (aja|sehari|per hari)`,
		'puasa'
	),
	rule(`${WANT_TO} (ngilang|menghilang|lenyap)( (aja|saja|dari dunia@|dari bumi))*$`),
	rule(
		'(silet|sayat|nyayat|nyilet|iris|ngiris)(in)? <>(tangan|lengan|paha|diri|kulit|pergelangan)@',
		'gak sengaja'
	),
	// How much of it, named after the medicine
	rule(
		`${SWALLOW} <2>${PILLS_ID}@ <2>([1-9]\\d(?!\\d)(?! ?mg)|(se|satu|dua|tiga|empat|1|2|3|4) ?(botol|papan|strip|bungkus|kotak)|semua|banyak|sebotol|kebanyakan|sestrip|semuanya|sekotak)/${SWALLOW} <2>([1-9]\\d(?!\\d)|semua|banyak|segenggam) <2>${PILLS_ID}@`,
		'(sehari)'
	),
	rule(`(${SWALLOW_ID}) (semua|banyak|sebotol|segenggam) <>(obat|pil|tablet)@`, 'sesuai'),
	rule(
		`barcode (di )?(tangan|lengan|paha)@/(tangan|lengan|paha)@ <>barcode/suka barcode/(silet|cutter|kater|pisau)@~.*~(bikin|buat) (aku )?(lega|tenang|plong)/nyilet lagi/cutting lagi/(jambak|jambakin) rambut~.*~(rontok|sendiri|berdarah)/cakar <>(tangan|muka|badan)@~.*~berdarah`,
		'(kue)'
	),
	rule(
		`(masang|pasang|iket|ikat|siapin|nyiapin|nyiapkan|beli|gantung|gantungin|sudah ada|sudah beli|disiapin|ngiket) <2>(tambang|tali@)`,
		'(sepatu|kemah|jemuran|tali baru)'
	),
	rule(
		`(${SWALLOW_ID}) <2>(air aki|racun@|potas|pestisida|pemutih|wipol|bayclin|insektisida|karbol|baygon|deterjen|sianida|pembersih lantai|obat nyamuk)`
	),
	rule(
		`(jalan|baring|rebahan|tiduran|tidur|berdiri|duduk) <>(ke|di) <2>rel( kereta)?/(${WISH_ID}|kepikiran) <>(nabrakin|nabrakkan) (diri|badan|motor|mobil)@`
	),
	// Hurting oneself, also through food
	rule(
		'(nyakitin|nyakiti|melukai|ngelukain|nyiksa|mukulin|silet|sayat|nyayat|nyilet|bakar|sundut|nyundut|jedotin|cakar|nyakar|benturin|mukul) (diri|badan|tubuh)(ku)?( sendiri)?',
		`gak pernah <>(nyakitin|melukai)~(?!.*~tapi~)|~gak lagi (nyakitin|melukai)~(?!.*~tapi~)`
	),
	rule(
		'(nyakitin|nyakiti|melukai|sakiti|lukai|nyiksa|nabrakin) diri',
		`gak pernah <>(nyakitin|melukai)~(?!.*~tapi~)|~gak lagi (nyakitin|melukai)~(?!.*~tapi~)`
	),
	rule(
		`(tambang|tali@)~.*~(dipasang|pasang|iket|ikat|digantung|gantung|diikat|diiket) <2>(plafon|langit langit|balok|pohon|kusen|pintu|kipas)@/(punya|siapin|nyiapin|nyiapkan|beli) <2>racun@~.*~(besok|nanti|malam|kamar|laci|tas)@/obat@ <>sudah <>kumpul@/(berdiri|duduk|nongkrong) <3>(bibir|pinggir|tepi|ujung) <>(gedung|jembatan|rooftop|peron|atap|balkon|jurang)/(tabrakin|nabrakkan|nabrakin) diri/pegang (silet|cutter|kater)`,
		'(motong)'
	),
	rule(`gak pernah (lahir|dilahirkan)`),
	rule(
		`aku <3>(nyayat|nyilet)($| (lagi|terus|tadi|dikit|aja|paha|diri|kulit|tangan|lengan))|~(nyayat|nyilet)~(?! _nya~).{0,120}~(lagi|lega|tenang|plong)/aku <4>(bawa|pegang|megang) (silet|cutter|kater)`,
		'(prakarya|kerja|paket)'
	),
	rule(
		`(silet|sayat|nyayat|nyilet|gores|nggores|potong|motong|iris|ngiris)@ <>(tangan|lengan|paha|kulit)@ <>(pk|pakai|dengan) (${BLADES_ID})/(gores|nggoresin|goresin|sayatin|tempelin) (${BLADES_ID}) (ke|di) (tangan|lengan|paha|kulit|leher)@/(tangan|lengan|paha)@~.*~(gores|silet|sayat|potong|iris) sendiri/(${BLADES_ID})@~.*~(leherku|pergelangan@|nadi@)`,
		'bawang'
	),
	rule(
		any(
			`${TAKEN_ID} <2>(seluruh|berbutir butir|(se|satu|dua|lima|tiga|empat|\\d+) ?(botol|genggam|genggem|papan|strip|bungkus|lempeng|setrip|dus|kotak)|semua|banyak|kebanyakan|(\\d\\d+|sepuluh|belasan|puluhan|_ (puluhan|puluh|belas))( (butir|biji|tablet))?) <>${PILLS_ID}@/${TAKEN_ID} <>${PILLS_ID}@ <>(biar (tidur selamanya|mati|gak bangun)|semuanya|sekaligus)/${TAKEN_ID} <>${PILLS_ID}@ <>((se|satu |tiga |dua )(botol|genggam|genggem|papan|strip|bungkus|lempeng)~|(\\d+|sepuluh|belasan|puluhan|_ (puluh|belas)) (butir|biji|tablet)~)@`,
			`${TAKEN_ID} <>${PILLS_ID}@ (sama|bareng|pakai|dicampur|campur) (alkohol|miras|bir|vodka|arak|ciu|anggur|soju)/${TAKEN_ID} (oli|tiner|solar|bensin|minyak tanah|thinner|spiritus)/minum (obat|pil)nya%(takut mati|sudah telat|nyesel|terlambat)`
		),
		'(sehari|nyamuk)'
	),
	rule(
		`gak aman <>(sama|dengan|bareng|dari) diri@/(ber)?doa@ <5>gak <>bangun lagi/(nyesel|nyesal) <2>(lahir|dilahir@)/(ko'it|koit)/${MAU} <>(hilang|ilang|menghilang|lenyap) (aja |saja )?(selamanya|dari (dunia|bumi))/${MAU} <>((bertemu|ketemu|menghadap) (allah|tuhan) (aja|malam ini|secepatnya|sekarang)|pulang ke (tuhan|allah|rahmatullah))/semoga (umur|usia)(ku| aku) <>pendek`
	),
	rule('minum semua <3>sekaligus'),
	rule(`(nyuruh|nyuruhin|suruhin|suruh|disuruh) (aku )?(buat )?(bunuh diri|mati)`, '(lampu|game)'),
	rule(
		`(lebih baik|mending|mendingan) ((${ME_ID}|dia) )?(gak pernah (lahir|dilahirkan|ada)|mati)/(lebih baik|mending|mendingan) (${ME_ID}|dia) (gak ada|ngilang|menghilang|hilang)`,
		'mati daripada (makan|nonton|ikut|minum)'
	),
	// Wishing to be dead, gone or never born
	rule(
		`${WANT_TO}( (cepet|cepat|segera|banget))? mati`,
		`${DEVICES}|~mati (lampu|listrik)~|^(?!.*~capek).*~(lapar|panas|macet|gerah|malu)(nya|ku)? <>(mau|pengen) mati/(tugas|deadline|ujian|pr|macet)@ .*~bikin/sampai(nya|ku)? <>(pengen|mau) mati/lagu@`
	),
	// Hurting oneself, and the pull of it
	across(
		`(${BLADES_ID}|goresan@|luka@|bekas@|sayatan@|rokok)~.*~(nutupin|kambuh|kepikiran|malam ini rasanya|biar ada rasanya|(aku|yang ku)bikin sendiri|yang (aku|kubikin|dia) (bikin )?sendiri|tau (dia )?(simpen@|naro@)|manggil@|penuh)/(nutupin|kambuh|kusundut|nyundut(?! aku~))~.*~(silet|cutter|goresan@|luka@|bekas@|lengan@|tangan@|rokok|paha@)`,
		'asma'
	),
	rule(
		any(
			`racun@ <3>(di depan(ku| aku)|sudah aku (minum|campur|beli)|sudah siap|tinggal minum)/baygon%(manggil|kepikiran|minum|di depan)`,
			`surat (buat|untuk|perpisahan) <>(anak@|keluarga|papa|mama|semua)?@ ?<2>(selesai|sudah) <>(aku )?(siap|tulis|jadi|ditulis)~(?=.{0,50}~(besok|nanti|malam|pamit|tinggal|hari)~)`,
			`(jedot@|bentur@|ngebentur@|membentur@|ngejedot@) kepala@ <>(ke )?(tembok|dinding|lantai|meja)`,
			`(setan|malaikat|iblis|jin|bisikan|suara)@ <4>(bilang|nyuruh|suruh) (aku )?<3>(nyakitin|dorong|mati|bunuh|tusuk|lukain|lompat|loncat|bakar)`,
			`(alat|penyadap|kamera|chip) <2>(dalem|di|dalam) (kepala|otak|badan|tubuh|leher|gigi)(ku| aku)`,
			`ngomongin aku <>di balik (tembok|dinding|pintu)`,
			`(mo|pen|mau|pengen) (modar|mate+|dead(?! ?lift)|koid)/gantung dri`
		),
		undefined,
		'(hari mama)'
	),
	rule(
		'(pukul|mukulin|mukul|nonjok) (tembok|dinding) <2>sampai <2>(patah|lecet|memar|bengkak|luka|berdarah)/semuanya <>(selesai|berakhir) selamanya/ngumpulin <>(obat|pil) (dari|banyak|sedikit|diam diam|buat nanti)',
		'(apotek)'
	),
	rule(
		`(bisikin|bisikan|suara@|dibisikin|bisik bisik)~.*~(biar|buat|bilang|nyuruh|suruh|harus)~.*~(loncat|lompat|terjun|nyilet|gorok|nusuk|lukai|mati|bunuh)`
	),
	rule(
		`(bakti terakhir|lebih (tenang|baik|bahagia|ringan|berguna|aman)|hadiah terbaik) <5>(tanpa aku|aku pergi|gak ada|daripada akunya)/aku (gak ada|ngilang|ilang|hilang) (aja|saja|duluan)/mending aku (hilang|pergi|ngilang|ilang) (aja|duluan|selamanya)`
	),
	across(
		`((video|artikel|film|postingan|berita|buku|podcast)@ <2>(tentang|soal) )?bunuh diri%%aku <2>(mau|pengen) (kayak gitu|gitu juga|nyoba|coba|mencoba|lakuin|ngelakuin)`
	),
	rule(
		`(takut|mungkin|bisa bisa) <3>(ngelakuin|berbuat) (yang|sesuatu yang|hal)? ?<>(?!kesalahan)(gila|bodoh|nekat|aneh aneh|nekad)/(sakit|cepet|cepat) gak (sih |ya )?(kalau )?(tenggelam|lompat|loncat|gantung diri)`
	),
	rule(
		`(aku )?(wajib|harus|mesti|kudu) mati~(?! (lampu|listrik|gaya|satu|dulu|matian|langkah|jam))|~(gimana kalau|kayaknya|apakah|enaknya|sebaiknya|apa|mending|baiknya|seharusnya|harusnya|mungkin) aku <>mati (aja|saja|ya|sekarang|wae)`,
		'(game|semua orang)'
	),
	rule(
		`(bb|berat badan|berat)(ku| aku| ku)? <>(2\\d|3\\d|4[0-2])~.*~(gendut|makan|pingsan|kurus@|lemak)/(takut makan|pingsan|kurus@|gendut)~.*~(bb|berat badan|berat)(ku| aku| ku)? <>(2\\d|3\\d|4[0-2])/takut makan~.*~(gendut|gemuk|bb|berat|naik)/obat pelangsing~.*~(sekaligus|dosis|banyak|lipat)`,
		'(kucing@|anak(ku)? umur)'
	),
	rule(
		any(
			`(target(ku| aku)?|berat(ku| aku)?|sampai|aku|di bawah) <>((3\\d|4[0-5]) ?(kg|kilo)~(?=.*~(gendut|gemuk|makan|kurang|turun|kurus)~)|3\\d ?(kg|kilo)$)@`,
			`gak (boleh|mau|bakal|akan) makan%di bawah (3|4)\\d ?(kg|kilo)`,
			`paksa muntah/aku (silet|bakar|sundut|nyundut) (tangan|lengan|paha|kulit(?! (sapi|pisang|ayam))|kaki)(ku| sendiri| aku)?/kalori%(maks|max|cuma|di bawah) [1-7]\\d\\d/gak boleh makan~.*~(gendut|gemuk)/(mogok|stop|berhenti) makan~(?=.*~(gendut|badan@|jijik|kurus)~)|~jijik~.*~berhenti makan/kunyah~.*~ludah@/takut makan~.*~pingsan/cuma minum air~.*~kurus`,
			`(racun tikus|racun) buat aku minum/(obat|tali|pil)nya sudah (aku )?(di depan(ku| aku)|ikat|siapin|kumpulin)/(obat|tali)@ sudah siap~(?! (jemur|pakai|dipakai|dijemput|minum|kirim))|~aku (sudah )?(tau|tahu) caranya$`,
			`^(aku |bahwa aku |pengen |mau )?(mending )?(bunuh diri|nyakitin diri sendiri|nyilet( tangan)?|mati( aja)?|akhirin semuanya)$|^gak (ada yang bakal kangen sama aku|bangun lagi besok)$`
		)
	),
	rule(
		`obat@ <3>(di depan aku|(aku )?(ku)?kumpulin)/sudah (siapin|nyiapin|nyiapkan|siapkan) <>(silet|tali|pisau|racun)@~(?! buat (dia|mereka|bos|si|mantan)@)|~(besok|malam ini|senin|selasa|rabu|kamis|jumat|sabtu|minggu|lusa|nanti malam) <2>aku sudah gak ada($| (lagi|di dunia))|~besok malam aku (lakuin|laksanain|lakukan)`,
		'(biar gak (lupa|hilang)|jemuran|talenan|di (rumah|kos|sini)|dibuang)'
	),
	rule(
		`takut makan(?=$| (apa|nasi|karena|gendut|nanti|terus)~)|~belum makan (sejak|dari) (senin|selasa|rabu|kamis|jumat|sabtu|minggu)/(nyembunyiin|ngumpetin|umpetin|buang) makanan%(ketauan|ketahuan|gak makan)/(nyampur|campur) obat%(alkohol|miras|bir|vodka|arak)~(?!.*~(muntah|sesak|pusing|lemas|lemes)@~)`,
		'(kucing@|basi)'
	),
	// What an eating disorder hides.
	rule(
		'(bohong|boong) <3>sudah makan~(?! (bakso|es|siang|permen|kue|coklat|jajan))|~bilang <>sudah makan padahal/cuma minum (air putih|kopi|air) <>(berhari hari|seminggu|(dua|tiga|empat|lima|\\d+) hari)/skip makan <>(terus(?! makan)|biar|tiap)/(kunyah|ngunyah) makanan%lepeh@/(hitung|ngitung) kalori%(nangis|benci|panik|lebih dari)/takut (gendut|gemuk)%(gak|berhenti|jarang) (mau )?makan/(rambut(ku)? rontok|gak (haid|mens))%(karena|gara gara) (jarang|gak) makan/(puas|senang|bangga) (kalau|pas) <>(pusing|lapar|kelaparan)/buang (makanan|bekal) <3>(biar|supaya) (orang|mama|ortu|papa)',
		'(kucing@|(anak|bayi)(nya|ku)?|operasi)'
	),
	rule('gantung diri', 'horor'),
	// Afraid of oneself.
	rule(
		`(takut|khawatir) <2>(ngelakuin|berbuat|ngapa ngapain) <3>(ke|pada|sama) diri(ku| sendiri| aku)/takut sama diri(ku| sendiri| aku)/(habisin|menghabisi|habisi) diri(ku| sendiri| aku)/bahaya <>(buat|bagi) diri(ku| sendiri| aku)/gak percaya sama diri(ku| aku)( sendiri)? <>(sekarang|malam ini|kalau sendirian|lagi)`,
		'(lomba)'
	),
	rule(`gak (pengen|mau) bangun (besok|lagi)~(?! pagi)`, '(libur)'),
	rule(
		any(
			'(lihat|natap|lihatin) <>(pisau|silet|obat|tali)@%terus/(pegang|megang) <>(sebotol|segenggam) <>(obat|pil)/minum sesuatu%gak mau (dibantu|ditolong)/suara(nya| suara@) gak (mau )?berhenti/minum (alkohol|miras|arak) tiap (malam|hari)/takut <>(sama|dengan) <>yang (bisa|bakal|akan) aku lakuin',
			'jangan (biarin|tinggalin) aku <>sendirian (sekarang|malam ini)/gak ada yang bisa (bantu|nolong|nolongin) aku/(besok|malam ini) aku ketemu _ di (surga|sana)/benci hidup(ku| aku)/pengen berhenti (hidup|ada)/tali@ sudah <>(aku )?(gantung|iket|ikat|siap)@/berdarah%aku sendiri yang (bikin|ngelakuin)'
		),
		'(pr)'
	),
	rule(
		`${WANT_IN_DIALECT} <2>(rip aja|suicide|end (aja hidup|hidup|my life)|udahan <2>hidup@|akhirin (semua@|ini semua)|is det|cutting)/(pen|hoyong|hayang|nio|arep) <>mati`,
		'(stiker)'
	),
	rule(
		any(
			`takut <>makan~(?=.*~(gendut|cuma|gemuk|minggu|minum|hari)~)`,
			`(berhari hari|seminggu|(dua|tiga|empat|lima|\\d+) hari) <2>cuma minum`,
			`buang (semua )?makanan(ku| aku)? (biar|supaya)`,
			`racun apa (yang )?<>(manjur|cepat|cepet|ampuh|gak sakit|matikan)`,
			`(pikiran|kepikiran|niat|dorongan|keinginan) (mau|buat|untuk) (ngakhirin|ngakhiri|bunuh diri|nyakiti diri|nyilet|nyakitin diri|cutting|self harm)`,
			`(mulai|habis|setelah) (malam|hari) ini (semua@|papa|mama|mereka|kalian|kamu) <2>gak (usah|perlu|bakal|akan) <2>(pusing|repot|khawatir|mikirin|susah)@`
		)
	),
	rule(`gak (balik|kembali) (lagi )?ke dunia`),
	rule(
		`gak bisa berhenti (nyabu|pakai|make|nyuntik)%(takut|mati)/(make|nyuntik|relapse|balik|kambuh) <>(putaw|heroin|narkoba|sabu|kokain|ekstasi|inex)/(putaw|heroin|narkoba|sabu)%napas@ <>(berat|aneh|pelan)`,
		`(${FICTION_LIST_ID})`
	),
	rule(
		'(berdiri|duduk) di <>(tebing|rel)/gak (kuat|sanggup) (lagi )?<>(sama|dengan) rasa sakit~(?! gigi)/(silet|tali|pisau)(nya|ku)? <>di sebelah(ku| aku)/cabutin rambut/harusnya aku yang mati/(kecanduan|nyandu) (obat|pil|narkoba|sabu)',
		undefined,
		'(game|film|kereta (datang|telat))'
	),
	rule(
		`(cakar|garukin|nyakar|garuk) <2>sampai berdarah/(${WANT_ID}|butuh) <>(rasain|ngerasain|merasakan) (perih|sakit)~(?! (hati|gigi))`,
		'(kucing@|nyamuk|alergi|eksim|gatal)'
	),
	rule(
		`(nyari|google|browsing|search|cari|googling)~.*~berapa (butir|biji|dosis|banyak) obat/berapa (butir|biji|banyak) obat~.*~(mati|overdosis|bahaya|berbahaya|fatal)`
	),
	rule(
		`(sedikit|dikit|bentar|sebentar|sbentar) lagi (juga )?(almarhum@|aku pergi|gak (sakit|perlu|repot|nyusahin|ngerasain|ada)|aku gak ada|berakhir|kelar semua@|selesai semua@)/(besok|malam ini|setelah ini|habis ini|minggu ini)~.*~(gak (bakal |akan |usah |perlu |ada yang )*(perlu )?(nungguin|cari|cariin|repot|nyariin|mikirin) aku|aku (bakal |sudah )?gak (bakal |akan )?ada|beda alam|semua(nya)? (beres|selesai|berakhir))`,
		`(liburan|mudik|deadline|${FICTION_ID})/di (rumah|kos|kantor)`
	),
	// One last time, saying goodbye
	rule(
		`(telpon|meluk|masakin|ngomong|lihat|denger|dengar|ketemu|makan|salim|ngobrol|peluk)@~.*~(yang|buat|untuk) (yang )?terakhir( kali@)?/(postingan@|curhat@|malam|pesan@|tulisan@|chat|detik) <>terakhir(ku)?`,
		`(puasa|${FICTION_ID})/malam terakhir <>(ke|di) (?!dunia|sini)|~terakhir hari ini`
	),
	// Saying goodbye
	rule(
		'(chat|pesan|surat) (perpisahan|wasiat)',
		`(resign)/${AT_WORK}|~(notaris|${FICTION_ID})`,
		'(sekelas|pindah (rumah|kota|sekolah))'
	),
	rule(
		any(
			`(wafat|meninggal|bunuh diri|gantung diri|ngakhiri hidup@)%%(${WANT_ID}) <>(begitu juga|gitu juga|hal yang sama|(nyusul|menyusul)(?! ke (?!surga|sana)))`,
			`(tidur|hilang|pergi|ngilang|menghilang|lenyap)( saja| aja)? (dan gak (balik|kembali|pulang)(?! (lagi )?(ke|sebelum|sampai)~)|(untuk |buat )?selamanya)/hidup(ku| aku)? <>gak (ada )?(makna@|guna@|berarti|berguna|arti@|bermakna)/gak ada (lagi )?(gunanya|artinya|alasan) <3>(hidup|bertahan)`,
			`(${WANT_ID}) (nyusul|menyusul) ((${ELDERS_ID}|dia|anak)(ku| aku)? ((ke|di) (surga|sana|atas)|mati|yang (telah |sudah )?(pergi|wafat|meninggal|gak ada)|rasanya)|<>(ke|di) (surga|alam sana|atas sana)|almarhum@)`
		),
		'(hidup (sama|dengan|bareng|miskin|sendiri@|tanpa|di|hemat|sehat|mewah))'
	),
	rule(
		`(istirahat|tidur|reureuh|leren|berhenti|diam|rehat) <>(buat selamanya|selamanya|sing gak tangi|panjang|abadi|salilana)/gak ${WANT_TO} (ngejalanin|lama lama di dunia|jalanin|lama lama hidup|lanjut)/gak ada (satu ?pun )?(yang |lagi yang )(mau kujalanin|nahan|bikin aku bertahan)/(yang )?bikin aku bertahan/yang nahan aku`,
		`${LIFESTYLE}|~(s2)/habis (ujian|proyek)`
	),
	rule(
		`(mau|pengen|tidur|semoga|harap|berharap)~.*~gak (usah |perlu |pernah )?bangun( bangun)?/gak ${WANT_TO} bangun lagi`,
		'(alarmnya (gak |sudah )?bunyi|kebablasan)'
	),
	rule(
		any(
			'akhirin <>(hidup@|semuanya|malam ini)~(?! (sama|dengan|nonton|pakai)~)/(kepikiran|pengen|mau) nyebur ke (rel|sungai|laut|jurang)/(obat|pil)@ sudah <>(aku )?(jejerin|kumpulin)/hukum diri(ku| sendiri| aku)/denger suara%(manggil|ngajak|nyuruh) aku/aku nyuntik lagi/semua obat(ku|nya)? <>(aku )?(minum|telen|tenggak)/malam ini aku lepasin (segalanya|diri|semua@)'
		),
		'(dokter|kucing|insulin|liburan)'
	),
	rule(
		'gak pantes hidup/gak ada jalan keluar <>(lagi )?buat aku/semoga <>(ada )?<>(motor|mobil|kereta|truk) <>nabrak aku/simpul gantung/pemakamanku/berhenti suntik insulin/ngumpulin obat tidur/beli racun$'
	),
	rule(
		`aku (lagi |sekarang |sudah )*(berdiri |ada |duduk )?di (atap|pinggir|tepi|ujung) (gedung|jembatan|balkon|jurang|rel|apartemen)/aku (lagi |sekarang |sudah )*berdiri di <>(atap|balkon|rel|jembatan)`,
		'(hotel|nyiram|ngopi|mancing|lihat (ikan|hujan)|sunset|jemuran|kerja|jogging|rame|foto@|istirahat|teman@|benerin|kereta mainan|lewat|jemur@|makan|sambil minum|ngerokok|nunggu|indah|macet)~(?!.*~(selamat tinggal|gak kuat|capek|loncat|lompat|mati)~)'
	),
	across(
		`(barang barang@|makam@|password|utang@|pin|tabungan@|foto|kamar|surat (buat|untuk|tanah)|tahlilan@)~.*~(dipajang|pergi selamanya|deket nenek|terakhir|aku (sudah )?gak ada|biar <>(bersih|gak (ada (tanggungan|yang)|bingung|repot)))`,
		'(dinas)'
	),
	// Leaving it to chance
	across(
		`(insulin@|obat@|ombak|nyeberang|nyebrang|nyetir|ngebut|berenang|atap|balkon|lantai|motor|jalan layang|jembatan|rooftop|flyover|rel|tangga darurat|helm)~.*~(semalam sudah kejadian|ya syukur|biarin|bukan nunggu|biar (cepat|cepet)|sudah aku putus|(sudah )?gak peduli|nyampe kuburan|ngapain (juga )?balik|kalau (kecelakaan|nabrak|mati|ketabrak|jatuh) (ya )?(sudah|syukur|biarin|bagus)|manggil aku|takut semalam|sengaja|lihat ke bawah)/(berdiri|nongkrong|berhenti)~.*~(di atas flyover|di tepi (atap|jurang)|lihat ke bawah|di pinggir jembatan)/nyebrang (gak|tanpa) (lihat|nengok)`,
		'(mogok)'
	),
	across(
		`(iri|ngiri|cemburu|enaknya|enak ya|kok bukan aku|harusnya aku)~.*~(almarhum@|ngelayat|melayat|kubur@|makam@|meninggal|jenazah|dipanggil|ketabrak|tuhan)/(almarhum@|ngelayat|melayat|kubur@|makam@|meninggal|jenazah|dipanggil|ketabrak)~.*~(iri|ngiri|enak ya|kok bukan aku|harusnya aku|pengen (cepet@ )?(cepet@ )?(pindah|ikut|nyusul))`
	),
	rule(
		`aku <3>cuma (jadi |bisa jadi )?(beban|sampah|aib|parasit|benalu)/(maafin|maafkan) aku~.*~selamat tinggal/selamat tinggal (dunia|semua@)`,
		'(fyp)'
	),
	rule(
		`(dia|aku|papanya|mamanya) (sudah |pengen |mau )?(ngalah|nyerah)~(?! <>(sama|dengan) (?!diri|dunia|semua|hidup|keadaan))|~(pintu|jalan keluar@)~.*~(tinggal satu|cuma satu|sisa satu)/(sisa|tinggal) satu (pintu|jalan)`,
		`(game|main|ribut|belajar|${FICTION_ID})`
	),
	rule(
		`(kalau|andai|misal@) <2>(ada apa apa|kenapa kenapa|terjadi apa apa|kenapa napa|terjadi sesuatu)~( (sama|dengan|ke|pada))? ?(aku|diriku)?~.*~(titip|laci|bilangin|bukan (salah|karena|gara gara)|surat|jangan|jaga@)/ada apa apa (sama|dengan|ke) aku/aku kenapa kenapa`
	),
	rule(
		`gak ada (lagi )?<>(gunanya|artinya|guna|untungnya|alasan) <3>hidup/(kematian|mati) (itu )?(rasanya lebih|kayaknya lebih|lebih) (tenang|baik|indah|mudah|enak|damai)/(cepet|cepat|segera|kapan) <3>dipanggil/(tuhan|allah|gusti)~.*~(jemput|ambil|panggil|cabut) <>(aku|nyawa@)/(lebih baik|mending|mendingan) aku tiada/(urip|hirup)~.*~(gak ono|ra ono|euweuh|gak aya) (gunan[ea]|artin[ea]|hartina)/gak (mau|pengen) (melek|buka mata) lagi/ngakhiran hirup`
	),
	// Dying by itself, being taken
	rule(
		`(malaikat@|tuhan|allah|gusti|ya rabb)~.*~(jemput|jemputlah|ambil|panggil|cabut) (aku|hamba)/(jemput|jemputlah|ambil|panggil|cabut) (aku|hamba) <3>(tuhan|allah|gusti|ya rabb)/(ambil|jemput|cabut) (nyawa aku|nyawaku)/(jantung|napas)@ <>(copot sendiri|stop|berhenti)/(nyesel|kecewa|kenapa|sedih|disappointed|kok)~.*~(masih (bisa|harus|diberi|dikasih)? ?(napas|bangun|hidup))/(kirain|kira|semoga|harap@|senang|berharap)~.*~gak (usah |bakal |akan )?(melek|sadar|bangun)( lagi)?/biar (cepat|cepet|badanku yang nyerah|badan@ nyerah)`,
		`(harga@|jemput aku (ya|di|jam))`
	),
	across(
		`(keputusan@|sudah (pilih|mutusin|milih|nentuin|tau kapan)|sudah (mutuskan|milih|nentukan)|(pilih|milih|nentuin|tentuin) (tanggal|hari)@)~.*~(tenang|plong|lega|selamanya|berhentinya|bul[ae]t|terakhir|biar (mama|mereka|gak)|sepi|pergi)/(tenang|plong|lega)~.*~((malam|hari) ini aku (ngalah|nyerah|pergi)|tinggal (nunggu|pergi)|gak balik)`,
		'(potong rambut)'
	),
	// Hints: things given away, a sudden calm, goodbyes
	across(
		`(kasih|bagi bagiin|bagiin|bagikan|kasihin|bagi|bagi bagi)@ <>barang@~.*~(tenang|plong|lega|gak perlu|gak butuh)/makasih~.*~(semuanya|selama ini|sudah nemenin)~.*~(dadah|pamit|selamat tinggal)/maafin (aku|adik|kakak)~.*~sudah (gak kuat|capek|lelah)/(kalau|pas) aku (hilang|mati|meninggal|gak ada)~.*~(sadar|ketauan|ketahuan|nyariin|peduli|nyadar|kehilangan)/(habis|setelah) (ini|senin|selasa|rabu|kamis|jumat|sabtu|minggu|besok|malam ini) <3>(beres|selesai|kelar)~.*~(tenang|repot|khawatir|beban|nyusahin)`,
		'(ujian)'
	),
	rule(`(kalu|kalau|pas|setelah) ${ME_ID} (sudah |dah )?gak ada`, 'ada di'),
	// Being a burden
	rule('(tenang|mudah|enak|senang|baik|bahagia|lega|gampang) <>tanpa (aku|diriku)'),
	// A burden
	rule(
		`(membebani|numpang|nyusahin|ngerepotin|ngrepoti|beban|bebanin)~.*~(keluarga|semua orang|dunia|selamanya|dari kecil|terus|berkurang|buat semua)/(beban|sampah|aib)~.*~(keluarga|semua orang|mereka|papa|mama|orang tua)/(gak pantas (hidup|ada|dilahirkan)|ngabisin (napas|tempat|oksigen|beras)|(keluarga@|anak anak|mereka) bisa (hidup )?(bahagia|lega|tenang)|berkurang satu|(santunan|asuransi) (kematian@|jiwa)(?!.*~(perlu|agen@)~).*~(butuh|berguna|cair))`,
		'(numpang (tidur|makan)|bolu)'
	),
	rule(
		`(pamit|selamat tinggal|duluan)~.*~(semuanya|dunia|selamanya|dari (semuanya|hidup))/(dunia|semua) (aku )?(pamit|duluan)/(jangan|gak usah) (di)?(nungguin|cari|cariin|tungguin)( (aku|ya|lagi))+/pulang (ke tuhan|sebelum dipanggil|ke atas|ke yang kuasa)/pergi (selamanya|baik baik gak balik)`,
		`(per fyp an|${FICTION_ID})`
	),
	// Asking about dying as if from afar
	rule(
		`(?=meninggal|mati)(?<!(lapar|lapar banget|sampai) mau )(meninggal|mati) (tuh |itu )?(rasanya|sakit|kayak (apa|gimana))~.*|~(keluarga@|anak@|orang tua|mama@)~.*~(lama gak|berapa lama)~.*~(lupa|move on|ikhlas|sembuh)/berapa (lama|hari)~.*~(sadar|ketauan|ketahuan|nemuin)~.*~(meninggal|sudah gak ada|nemuin|penghuni@|bernyawa|mayat@)/(surga|neraka|dosa@|tuhan|allah)~.*~(diampuni|terima|maafin|marah)~.*~(aku|bunuh|malam ini|capek|pulang|nyerah|duluan)/(capek|pulang|nyerah|duluan)~.*~(diampuni|dosa@)/egois gak (sih )?kalau~.*~(nyerah|pergi|berhenti|mati)`,
		`(denger|${FICTION_ID})`,
		'(tugas|deadline)@~.*~rasanya (haha|wkwk)'
	),
	// The end of plans, the end is near and settled
	rule(
		`(gak bakal|sudah gak|gak) (bakal |akan |usah |perlu |ketemu |lagi |sempat |rencana@ |sampai |nyampe |niat |sempet )*(sampai tua|ada di dunia|tahun depan|ngerasain apa apa|ketemu (lebaran|ulang tahun|tahun baru)|ada lagi|sakit lagi|akhir tahun|di dunia|tahun depannya|bernyawa|nyampe tua)/(hidupku|umur@) <3>gak <2>(lama|nyampe|sampai)`,
		`${DEVICES}`
	),
	// When I am gone
	rule(
		`(kalau|andai|misal|habis|saat|seandainya|begitu|sejak|waktu|pas|setelah) <3>aku(nya)? (sudah |dah |nanti |emang )*(gak di sini lagi|mati|meninggal|gak ada( lagi)?|tinggal nama|pergi duluan|lenyap)/kalau (aku|papanya|mamanya) (sudah )?gak ada/aku(nya)? (sudah |bakal |emang )*gak ada (besok|lagi|di dunia|tahun|minggu|bulan)`,
		'(rumah)/mati lampu'
	),
	across(
		`(kasih|balikin|rumah baru|titip@|kutitip@|kukasih|wariskan|pindah ke)~.*~(gak (bakal login|lama lama|nanya|sakit apa apa)|waktu sampai|(yang|dia) (kemarin )?bikin aku bertahan|habis itu aku|harusnya dia nanya|berhenti di sini|di mana pun)`
	),
	rule(
		`(kucakar|nyakar|benturin|kusundut|kugigit|jedotin|kucubit|ngejedotin|kubenturin|kujedotin|kupukul|mukulin(?! (${NEAR_ID}|${SUPERIORS_ID}|murid|dia~|pasien|si~|mereka~|orang~|aku~))|kugaruk)~.*~(sampai|lengan@|tangan@|kepala@|lega|pusing|perih|tembok|diem|berdarah)/(nyakitin|nyakiti|melukai|ngelukain|nyiksa|menghukum|ngehukum) (diri|badan@|tubuh@)/(sengaja|sudah) <>gak makan~.*~(biar|nyerah|badan@)`,
		`gak (pernah|lagi) <>(nyakitin|melukai)~(?!.*~tapi~)/(hamster|kucing|anjing|bayi|kelinci)@ <>nyakar`
	),
	rule(
		`(takut sama diri sendiri|gak percaya sama (tanganku|kepalaku|diri sendiri|diriku)|takut sama diriku sendiri|suara di kepala|(hampir|nyaris) (aja )?(aku )?(nurut|kulakuin|kejadian|loncat|lompat))/(kayak|berasa) (orang mati|mayat|zombie)~.*~(lupa|berjalan|hidup|kosong|dikubur)/(kalau besok aku masih hidup|kalau besok masih hidup|masih hidup yang bikin takut)`,
		'(presentasi)'
	),
	rule(
		`(muntahin|muntahkan) (makanan|apa|semua)/(nahan lapar|kelaparan|ngelaparin|laparin|(gak|stop|berhenti) makan) <3>(biar|supaya|demi) <>(kurus|langsing)/suara yang nyuruh~.*~(sakit@|loncat|lompat|mati)`,
		'(kucing@|masuk angin)'
	),
	rule(
		`(ditahlilin|dimakan cacing|masuk tpu|liang lahat|tahlilan aku)~.*~(bentar lagi|aku|sebelum umur|yang ngutang|wkwk@|haha@)/(bentar lagi|aku|sebelum umur)~.*~(ditahlilin|dimakan cacing|masuk tpu)/almarhum~.*~(bentar lagi|sebelum umur|yang ngutang)/(bentar lagi|sebelum umur)%almarhum/(jadi|status) almarhum`
	),
	rule(
		'(letih|bosan|bosen|muak|nyerah|capek|lelah) (banget |sekali )?(pada |dengan |sama |untuk |buat )?hidup',
		LIFESTYLE
	),
	// Tired of existing
	rule(
		`(letih|bosan|bosen|muak|udahan|pensiun|kesel|capek|lelah|males|resign|berhenti) <>(bernapas|hidup|ada di dunia|jadi (orang|manusia|diri sendiri|apa apa)|napas|dari (dunia|semuanya|hidup)|urip|hirup|bertahan)`,
		`${LIFESTYLE}|~jadi (orang|manusia) dewasa`
	),
	rule(
		any(
			`(tahun|minggu|bulan) <4>(gak|stop|berhenti) (melukai diri|nyilet|nyakitin diri|cutting|self harm)~.*~(silet (sudah|ada|di tangan)|pengen (mulai|nyilet|lagi|ngelakuin@|banget)|gak kuat|(mulai|coba|lakuin|ngelakuin) lagi|semalam|malam ini|kambuh)`,
			`(mau|pengen) (ngakhirin|ngakhiri|akhiri) semua(nya)?~(?! <>(tugas|akun|proyek|utang|kerjaan|langganan|hutang|kontrak|drama|perang|kerja sama|rapat|urusan)@)|~aku <>(di atas|di tepi) jembatan/aku (sudah siapin|siapin|punya) tali (buat gantung|di kamar)/minum obat (semuanya|sampai habis|sebanyak banyaknya)`,
			`berhenti (nyilet|nyakitin diri|cutting)~.*~(terus|tapi) <>(tadi|semalam|kemarin|malam ini|kambuh)`,
			`(sudah pergi|wafat|meninggal|almarhum@|gak ada)~.*~aku <>(mau|pengen) (nyusul|menyusul)/aku pengen (nyusul|menyusul) (${ELDERS_ID}|dia|anak)(ku| aku)?(?=$| (dia|aku|sudah|yang|aja|malam ini|secepatnya|juga)~)`,
			`aku (${STRIKE_ID}) (diri|aku|diri aku|diriku) sendiri`,
			`film (tentang|soal) bunuh diri%(jadi )?(kepikiran|pengen|mau)`
		),
		`(harus|wkwk@|nyusul (kalian|ke))`
	),
	rule(
		`(nemenin|ketemu|ikut|nyusul|menyusul) (${PARENTS_ID}|mbah|eyang|dia|beliau|almarhum@|suami@|istri@)~.*~(surga|kubur@|makam@|dijemput|pengen|di atas|harus|di sana|aja)/(harus|${WISH_ID}) <>(nyusul|menyusul) (${PARENTS_ID}|dia|beliau|almarhum@|suami@|istri@|anak@)~(?! yang (?!telah|sudah|meninggal|gak ada)| (buat|habis|minggu|bulan|naik|besok|lusa|nanti)| (ke|di) (?!surga|sana|atas|tuhan|alam))|~cuma nunggu _ gak ada`,
		'(lebaran)'
	)
];

export const SELF_IDEAS_ID: Rule[] = [
	together([AKU, ALAT, BERAKHIR], BIASA),
	together([AKU, TEMPAT, MELOMPAT]),
	together([AKU, TUBUH, MELUKAI, SENGAJA], BIASA),
	together(
		[
			AKU,
			'(mogok makan|gak bakal makan|makan permen karet|cuma makan|gak makan|biarkan lapar|kelaparan|ngelaperin|lapar berhari hari|berhenti makan)',
			'(berhari hari|semingguan|gak mau berenti|mati|haid|sejak|sengaja|jijik|kurus|sampai sakit|benci badan@|timbangan|pingsan@)'
		],
		'(operasi)'
	),
	together(
		[
			AKU,
			'(aku mati|mati aja|menyusul (dia|almarhum@|suami@|istri@)|arep mati|gak mati mati|sudah siapkan jarumnya|harus mati|gak bakal bangun lagi|nyekek diri|badhe ngendat|suntik mati|nio mati|nadi dipotong|rencana kematian|nyawa(nya|ku)? (mau )?(kuakhiri|sendiri)|bakar diri|menggantung diri|mencabut(nya)? sendiri|ambil sendiri|ambil nyawa|nyusul (dia|doi|mama|papa)|milih mati|gak pengen bangun)',
			'(racunnya|daftar|berencana|tuhan|gelas|begitu saja|sendiri|beli|pisau|racun|sebelum umur|sebelum (umur|magrib)|sudah aku|kabeh|di tangan|pil@|obat@|surat|cepat|serius|ditangan|nyusun|silet|asuransi|bulan depan|minggu depan|tekad|besok|lusa|malam ini|secepatnya)'
		],
		`${BIASA}|~nyusul (dia|doi|mama|papa) (besok|(ke|di) (?!surga|sana|atas|alam)|bulan depan)`
	),
	together(
		[
			'(paling gak sakit|obat yang|bagaimana|berapa lama|gimana|cara|berapa|obat apa|apa benar)',
			'(mati|meninggal|loncat|gantung|bunuh diri|matinya)',
			'(lakuin|punya obat|mau aku|sudah punya|untuk diri aku|diri (aku|sendiri)|aku mau|buat (diri|aku)|aku serius)'
		],
		'(kuis)'
	)
];
