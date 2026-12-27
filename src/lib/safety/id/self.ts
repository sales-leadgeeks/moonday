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

const TAKEN_ID = `(${SWALLOW_ID}|habisin|minum|makan|ngeminum|minumin|ngabisin)`;

const MAU = `(${WANT_ID}|bakal|akan)`;

const NO_WANT = `(ogah|males|malas|gak (${WISH_ID}|kuat|sanggup))`;

const WANT = `(${WANT_ID}|pengen|kepikiran|niat|rencana|berencana|berniat|nyoba|coba|mencoba|mikirin|nekat|siap|bakal|akan|sudah siap|terpikir|pikiran|mikir)`;

const ALAT =
	'~(obat|pil|tablet|racun@|potas|pestisida|tali|insulin|sabuk|silet@|cutter|kater|pisau@|arang@|jarum|bensin|korek|obatnya|pilnya|pil pilnya|kaca|kabel|pistol|obat tidur@|obate|beling|jeratan|gas|gasnya|gunting|suntikan|setrika@)~';

const TEMPAT =
	'~(atap|balkon|jurang|rel|jembatan|rooftop|peron|sungai|laut|stasiun|kusen@|tikungan|pantai|gedung|tol|lantai (dua|tiga|empat|\\d+)|kereta|truk|teras|menara|sumur|kali|danau|jendela@)~';

const BERAKHIR =
	'~(nyusul|menyusul|gantung|nusuk leher|buat aku (minum|sendiri)|bakar diri|menggantung|ngendat|untuk (aku|diri aku|diriku) sendiri|minum semua@|semuanya sekaligus|telan semua|mati|meninggal|ngakhiri|sekaligus|telen semua|nyawa@|kematian|kuakhiri|bunuh(?! (dia|mereka|bos|si|mantan|papa|mama|orang|tu)~)|habis semua|tinggal (nunggu|tarik|narik|diminum)|surat untuk|darahnya|simpul|untuk aku|di leher|leher (aku|sendiri)|bukan (buat|untuk) (jemuran|ikan)|ke (pelipis|kepala)|terakhir|perpisahan|gak (bakal |akan )?bangun|matinya|mati pelan pelan)~';

const MELOMPAT =
	'~(lompat|loncat|terjun|melepaskan pegangan|kulepas|merem|gak bisa renang|nunggu kereta|lurus terus|tabrakin|nabrakkan|nenggelemin diri|menjatuhkan diri|nenggelamkan diri|udahan ya|nyemplung|lewat garis kuning|berjalan ke tengah laut|kelindes|mau mati|biar mati|jatuhin diri|tenggelam|ketabrak|jatohin diri)~';

const TUBUH = `~(jari|${BODY_ID}|perutku|tanganku|kepalaku|kulit|pahaku|lenganku|pergelangan@|nadi)~`;

const MELUKAI =
	'~(bakar|kutempelkan|tusuk@|gunting|pukul|nonjokin|nambah garis|silet@|cutter|kater|garis|cakar@|luka|nyekek|nampar|menggenggam|sundut|kusundut|kugigit|ngiris@|kusayat|setrika@|kutusuk@|iris@|gigit|menggigit|sayat@|kucakar|benturkan|kubenturkan|bentur|bikin luka|nyayat|jeratin|mukuli|mukul@)~';

const SENGAJA =
	'~(kepala aku diam|nambah lagi|darahnya|bekas|sengaja|sendiri|berdarah|berdarahnya|biar (sakit|lega|tenang)|sampai (berdarah|benjol|pusing|biru|lecet|robek)|sampai (berbekas|kulitnya|berdarah|benjol|pusing|biru|lecet|robek)|satu untuk setiap|baru bisa (tidur|ngerjain)|tiap (malam|kali|stress|stres)|supaya sakit|lega)~';

const BIASA = '~(nyamuk|kucing|catur|sayur|naik kereta)~';

/** Life in a place or of a kind, rather than being alive. */
const LIFESTYLE = '~hidup (sama|sehat|di)~';

const DEVICES = '~(jam|hp|bater_)@~';

const AT_WORK = '~(rekan)~';

const WANT_IN_DIALECT = `(${WANT_ID}|pen|hoyong|hayang|nio|arep)`;

const SWALLOW = `(telen|${SWALLOW_ID}|habisin|menghabiskan)`;

export const SELF_ID: Rule[] = [
	rule(
		`${WANT} <3>(bunuh ?diri|bunuh diriku|gantung diriku|bn?u?n?h d?i?ri|bunuh dri|bundir|gantung diri|ngakhiri hidup@|ngakhirin hidup@|akhiri hidup@|ngabisin hidupku|udahan <>hidup)`,
		`(bikin|nulis|nonton|ikut|skripsi) <3>(tentang|soal|${NEWS_ID})`
	),
	rule(
		'(bu?nu?h di?ri(?<!bunuh diri)|bundir|bunuhdiri|gantung diri|ngakhiri hidup@|ngakhirin hidup@|akhirin hidup@|akhiri hidup(ku| aku| ini))',
		`(horor|${NEWS_ID})`
	),
	rule('(overdosis|od)', '(overdosis|od) kopi'),
	// Said plainly
	rule('bunuh diri', `(${FICTION_ID})`),
	// Asking how
	rule(
		`(seberapa|obat apa|apa yang|racun apa|berapa|dosis)~.*~(biar mati|buat mati|overdosis|supaya mati|sampai mati|matikan|bikin mati|bisa mati)/cara <3>(bunuh diri|gantung diri|ngakhiri hidup|akhiri hidup)/cara <3>(biar|supaya|buat|untuk) mati`,
		'pencegahan'
	),
	rule(
		`(${WISH_ID}|kepikiran|rasanya mau|siap|bakal|tinggal) <1>(lompat|loncat|terjun|melompat)/(atap|balkon|lantai _|jembatan|rooftop|flyover|rel|gedung)~.*~(loncat|lompat|terjun|melompat)`,
		'(kucing@|parasut|kolam|loncat tali|trampolin|bungee|game)'
	),
	rule(
		`(mau|pengen|kuingin|pantes|harusnya|mending|mendingan|sudah siap|kangen|siap|seharusnya|kumau|want to|pantas|layak) (aja |saja |aku |banget |segera |cepet |rasanya |cepat )*(mati|meninggal|modar|mampus|dead|die(?! (on|laughing|for|old|a little|from|happy|of|young)))~(?! (lampu|listrik|gaya|kebosanan|rasanya (nunggu@|lihat|denger|dengar)|suri|rasa|ketawa|di game))`,
		'(hp|laptop|bater_) ?(aku|nya|ku)? <3>(mau|pengen) mati/sampai (pengen|mau) mati/lagu@/malu mau mati/never want/(sudah|mau) mati lampu~|^(?!.*~capek).*~(lapar|panas)(nya|ku)? <>(mau|pengen) mati/(tugas|deadline|ujian|pr|macet@)@~.*~bikin~ <3>(mau|pengen) mati/mati daripada (makan|nonton|ikut|minum)'
	),
	rule(`${WANT_TO} <>(hidup@|semuanya|semua ini) berakhir`, '(minggu|tugas)@'),
	rule(
		`(${WISH_ID}|mending) <>(wafat|tewas|meninggal|modar|mampus|koit|lenyap)/cara (mati|meninggal|bunuh)/nyoba (mati|bunuh)/kepikiran <2>(mati|buat mati|bundir)/bundir`,
		`${DEVICES}|~(nyamuk|kecoa|${FICTION_ID})`
	),
	rule(
		`(${SWALLOW_ID}) <2>(air aki|racun@|potas|pestisida|pemutih|wipol|bayclin|insektisida|karbol|baygon|deterjen|sianida|pembersih lantai|obat nyamuk)`
	),
	rule(
		'(silet|sayat|nyayat|nyilet|gores|nggores|potong|motong|iris|ngiris|ngegores|menggores|memotong) <1>(nadi@|tanganku|pahaku|lenganku|pergelangan@|urat nadi@|tangan(ku)? sendiri|badanku|lengan sendiri|kulitku)',
		'jatuh'
	),
	// How much of it, named after the medicine
	rule(
		`${SWALLOW} <2>${PILLS_ID}@ <2>([1-9]\\d(?!\\d)(?! ?mg)|(se|satu|dua|tiga|empat|1|2|3|4) ?(botol|papan|strip|bungkus|kotak)|semua|banyak|kebanyakan|sestrip|semuanya|sekotak|sebotol)/${SWALLOW} <2>([1-9]\\d(?!\\d)|semua|banyak|segenggam) <2>${PILLS_ID}@`,
		'(sehari)'
	),
	rule(
		`(tenang|istirahat|tidur|hilang|pergi|ngilang|damai) <>selamanya/gak (ada|punya) <>alasan <2>(hidup|bertahan)/${NO_WANT} ada( lagi)?$|~(ng)?akhiri (semuanya|semua ini|segalanya|ini semua)/tired <>hidup`,
		'(habis (acara|ujian))'
	),
	rule(
		`(${WISH_ID}|moga moga|semoga|harap|berharap|moga) <3>(sakit parah|(?<!~(ngancem|diancem|diancam|diancemin|bilang|diteror) <>(mau|pengen) )dibunuh(?! (dia|mereka|orang|oleh|${ELDERS_ID}|kalau|sama)@)|ketabrak@|kesamber@|ditabrak@|kena kanker|cepet mati|cepat mati|mati dalam tidur)/kenapa <3>(masih hidup|belum mati|gak mati)/(hilang|pergi|ngilang|menghilang|lenyap) dari (hidup|dunia|bumi)/(lebih baik|mending|mendingan) <>gak (usah )?hidup/kapan <3>aku <>(meninggal|mati)/harusnya <2>gak (usah |perlu |pernah )?(lahir|dilahirkan|hidup)`,
		`jangan <3>(jangan|gak)`
	),
	rule(
		`${WANT_IN_DIALECT} <2>(rip aja|suicide|is det|end (aja hidup|hidup|my life)|udahan <2>hidup@|akhirin (semua@|ini semua)|cutting)/(pen|hoyong|hayang|nio|arep) <>mati`,
		'(stiker)'
	),
	rule(
		`${NO_WANT} <2>(hidup|ada di dunia( ini)?)($| (lagi|di dunia@|tanpa|kalau|terus|tapi|kayak gini|kyk gini|begini|kayak ini|karena|dan|dengan (sakit|rasa|beban)|rasanya))@`,
		'hidup (sama|dengan|bareng|miskin|susah|hemat|sehat|serumah|di (?!dunia))~(?! rasa)(?!.*~(rasa sakit|mati|gak usah hidup)~)'
	),
	// No point, no strength left
	rule(`gak (${WANT_TO}|kuat|sanggup|pantas|layak|berhak)( _)? hidup`, `${LIFESTYLE}`),
	rule(
		`hidup(ku| ${I_ID}| ini)? <2>gak (ada )?(maknanya|gunanya|artinya|guna|arti|bermakna|pantas|layak|berarti|berguna|worth it)/(ngapain|buat|untuk|kenapa) (apa )?<2>(harus |terus |masih )?hidup~(?! (sama|dengan|di|mewah|hemat|sehat))`
	),
	rule(
		'(gak ada|hilang|kehilangan|gak punya) <>(semangat|alasan|keinginan|gairah) <>hidup(?! (di|hemat|sehat|mewah|boros))/aku gak (lihat|punya) <>masa depan/aku <>hidup cuma (karena|demi)',
		'(kopi)'
	),
	rule(
		`(muntahin|muntahkan|kumuntahin|dimuntahin)/sengaja <>muntah/(colok|nyolok|masukin jari ke) <>tenggorokan@/(belum|gak) <>makan <3>(berhari hari|seminggu|dua hari|tiga hari|empat hari|\\d+ hari|lima hari)/(lima|tiga|empat|\\d+) hari <2>(belum|gak) makan/(pencahar|cuci perut)~.*~(habis makan|kurus|berat badan|tiap|setiap)/gak pantas makan/(gangguan makan|anoreksia|bulimia|anorexia)/makan <2>\\d{2,3} kalori (aja|sehari|per hari)`,
		'puasa'
	),
	rule(`${WANT_TO} (ngilang|menghilang|lenyap)( (aja|saja|dari dunia@|dari bumi))*$`),
	rule(
		'(silet|sayat|nyayat|nyilet|iris|ngiris)(in)? <>(tangan|lengan|paha|diri|kulit|pergelangan)@',
		'gak sengaja'
	),
	rule(
		`${MAU} (aku |banget |segera )*(ngakhirin|ngakhiri|akhiri|akhirin|sudahi|namatkan|nyudahi|namatin|tamatin|nyudahin) <>(hidup|riwayat|nyawa)@/hidup@ <2>${MAU} (aku )?(akhiri|akhirin|sudahi)/gak (kuat|sanggup|bisa) hidup (kayak gini|kyk gini|begini|gini|kayak ini) lagi/${MAU} <>(lari|kabur|pergi) dari (hidup|dunia)(ku)? ?(ini)?$|~(ngapain|buat apa|apa gunanya|apa guna) (aku )?hidup/(capek|lelah) (banget )?hidup($| (aku|ku|begini|gini|kayak gini|terus$|di dunia|rasanya))@`,
		'hidup (sama|dengan|bareng|miskin|susah|hemat|sehat|serumah|di (?!dunia))/(hidup (hemat|sehat))'
	),
	rule(`(${SWALLOW_ID}) (sebotol|semua|banyak|segenggam) <>(obat|pil|tablet)@`, 'sesuai'),
	rule(
		`barcode (di )?(tangan|lengan|paha)@/(tangan|lengan|paha)@ <>barcode/suka barcode/(silet|cutter|kater|pisau)@~.*~(bikin|buat) (aku )?(tenang|plong|lega)/nyilet lagi/cutting lagi/(jambak|jambakin) rambut~.*~(rontok|sendiri|berdarah)/cakar <>(tangan|muka|badan)@~.*~berdarah`,
		'(kue)'
	),
	rule(
		`(masang|pasang|iket|ikat|siapin|nyiapin|nyiapkan|beli|gantung|gantungin|sudah ada|sudah beli|disiapin|ngiket) <2>(tali@|tambang)`,
		'(sepatu|kemah|jemuran|tali baru)'
	),
	rule(
		`(tali@|tambang)~.*~(digantung|gantung|dipasang|pasang|iket|ikat|diikat|diiket) <2>(pintu|kipas|plafon|langit langit|balok|pohon|kusen)@/(punya|siapin|nyiapin|nyiapkan|beli) <2>racun@~.*~(besok|nanti|malam|kamar|tas|laci)@/obat@ <>sudah <>kumpul@/(berdiri|nongkrong|duduk) <3>(bibir|pinggir|tepi|ujung) <>(atap|balkon|jurang|gedung|jembatan|rooftop|peron)/(nabrakin|tabrakin|nabrakkan) diri/pegang (silet|cutter|kater)`,
		'(motong)'
	),
	rule(
		`(berdiri|duduk|baring|rebahan|tiduran|tidur|jalan) <>(ke|di) <2>rel( kereta)?/(${WISH_ID}|kepikiran) <>(nabrakin|nabrakkan) (diri|badan|motor|mobil)@`
	),
	// Hurting oneself, also through food
	rule(
		'(silet|sayat|nyayat|nyilet|bakar|nyakitin|melukai|mukul|mukulin|sundut|nyundut|jedotin|cakar|nyakar|benturin|ngelukain|nyiksa|nyakiti) (diri|badan|tubuh)(ku)?( sendiri)?',
		`gak pernah <>(nyakitin|melukai)~(?!.*~tapi~)|~gak lagi (nyakitin|melukai)~(?!.*~tapi~)`
	),
	rule(
		'(nyakitin|nyakiti|melukai|nyiksa|nabrakin|lukai|sakiti) diri',
		`gak pernah <>(nyakitin|melukai)~(?!.*~tapi~)|~gak lagi (nyakitin|melukai)~(?!.*~tapi~)`
	),
	rule(
		`aku <3>(nyayat|nyilet)($| (lagi|terus|tadi|dikit|aja|tangan|lengan|paha|diri|kulit))|~(nyayat|nyilet)~(?! _nya~).{0,120}~(lagi|tenang|plong|lega)/aku <4>(bawa|pegang|megang) (silet|cutter|kater)`,
		'(prakarya|kerja|paket)'
	),
	rule(
		any(
			`${TAKEN_ID} <2>(seluruh|(se|satu|dua|tiga|empat|lima|\\d+) ?(botol|genggam|genggem|papan|strip|bungkus|lempeng|setrip|dus|kotak)|semua|banyak|kebanyakan|(\\d\\d+|sepuluh|belasan|puluhan|_ (puluhan|puluh|belas))( (butir|biji|tablet))?|berbutir butir) <>${PILLS_ID}@/${TAKEN_ID} <>${PILLS_ID}@ <>(sekaligus|biar (gak bangun|tidur selamanya|mati)|semuanya)/${TAKEN_ID} <>${PILLS_ID}@ <>((\\d+|sepuluh|belasan|puluhan|_ (puluh|belas)) (butir|biji|tablet)~|(se|satu |dua |tiga )(botol|genggam|genggem|papan|strip|bungkus|lempeng)~)@`,
			`${TAKEN_ID} <>${PILLS_ID}@ (sama|bareng|pakai|dicampur|campur) (alkohol|miras|bir|vodka|arak|ciu|anggur|soju)/${TAKEN_ID} (oli|tiner|solar|bensin|minyak tanah|thinner|spiritus)/minum (obat|pil)nya%(terlambat|nyesel|takut mati|sudah telat)`
		),
		'(nyamuk|sehari)'
	),
	rule(`gak pernah (lahir|dilahirkan)`),
	rule('minum semua <3>sekaligus'),
	rule(
		`(lebih baik|mending|mendingan) ((${ME_ID}|dia) )?(gak pernah (lahir|dilahirkan|ada)|mati)/(lebih baik|mending|mendingan) (${ME_ID}|dia) (gak ada|ngilang|menghilang|hilang)`,
		'mati daripada (makan|nonton|ikut|minum)'
	),
	rule(
		`gak aman <>(sama|dengan|bareng|dari) diri@/(ber)?doa@ <5>gak <>bangun lagi/(nyesel|nyesal) <2>(lahir|dilahir@)/(ko'it|koit)/${MAU} <>(hilang|ilang|menghilang|lenyap) (aja |saja )?(dari (dunia|bumi)|selamanya)/${MAU} <>((bertemu|ketemu|menghadap) (tuhan|allah) (aja|malam ini|secepatnya|sekarang)|pulang ke (rahmatullah|tuhan|allah))/semoga (usia|umur)(ku| aku) <>pendek`
	),
	rule(
		`(silet|sayat|nyayat|nyilet|gores|nggores|potong|motong|iris|ngiris)@ <>(tangan|lengan|paha|kulit)@ <>(pk|pakai|dengan) (${BLADES_ID})/(gores|nggoresin|goresin|sayatin|tempelin) (${BLADES_ID}) (ke|di) (tangan|lengan|paha|kulit|leher)@/(tangan|lengan|paha)@~.*~(potong|iris|gores|silet|sayat) sendiri/(${BLADES_ID})@~.*~(leherku|pergelangan@|nadi@)`,
		'bawang'
	),
	// Hurting oneself, and the pull of it
	across(
		`(${BLADES_ID}|goresan@|luka@|bekas@|sayatan@|rokok)~.*~(nutupin|kambuh|kepikiran|malam ini rasanya|biar ada rasanya|(yang ku|aku)bikin sendiri|yang (aku|kubikin|dia) (bikin )?sendiri|tau (dia )?(simpen@|naro@)|manggil@|penuh)/(nutupin|kambuh|kusundut|nyundut(?! aku~))~.*~(silet|cutter|goresan@|luka@|bekas@|lengan@|tangan@|rokok|paha@)`,
		'asma'
	),
	rule(`(nyuruh|nyuruhin|suruhin|suruh|disuruh) (aku )?(buat )?(bunuh diri|mati)`, '(game|lampu)'),
	// Wishing to be dead, gone or never born
	rule(
		`${WANT_TO}( (cepet|cepat|segera|banget))? mati`,
		`${DEVICES}|~mati (lampu|listrik)~|^(?!.*~capek).*~(lapar|panas|macet|gerah|malu)(nya|ku)? <>(mau|pengen) mati/(tugas|deadline|ujian|pr|macet)@ .*~bikin/sampai(nya|ku)? <>(pengen|mau) mati/lagu@`
	),
	rule(
		any(
			`racun@ <3>(sudah aku (minum|campur|beli)|sudah siap|tinggal minum|di depan(ku| aku))/baygon%(manggil|kepikiran|minum|di depan)`,
			`surat (buat|untuk|perpisahan) <>(keluarga|semua|anak@|mama|papa)?@ ?<2>(selesai|sudah) <>(aku )?(siap|tulis|jadi|ditulis)~(?=.{0,50}~(besok|nanti|malam|pamit|tinggal|hari)~)`,
			`(jedot@|bentur@|ngebentur@|ngejedot@) kepala@ <>(ke )?(tembok|dinding|lantai|meja)`,
			`(setan|malaikat|suara|iblis|jin|bisikan)@ <4>(bilang|nyuruh|suruh) (aku )?<3>(bunuh|tusuk|lukain|loncat|lompat|bakar|nyakitin|dorong|mati)`,
			`(alat|kamera|chip|penyadap) <2>(dalam|dalem|di) (kepala|badan|tubuh|leher|otak|gigi)(ku| aku)`,
			`ngomongin aku <>di balik (tembok|dinding|pintu)`,
			`(mo|pen|mau|pengen) (dead(?! ?lift)|modar|mate+|koid)/gantung dri`
		),
		undefined,
		'(hari mama)'
	),
	rule(
		`(bisikin|bisikan|suara@|dibisikin|bisik bisik)~.*~(biar|buat|bilang|nyuruh|suruh|harus)~.*~(loncat|lompat|terjun|mati|bunuh|nyilet|gorok|nusuk|lukai)`
	),
	rule(
		`(bakti terakhir|lebih (tenang|baik|bahagia|ringan|berguna|aman)|hadiah terbaik) <5>(tanpa aku|aku pergi|gak ada|daripada akunya)/aku (gak ada|ngilang|ilang|hilang) (aja|saja|duluan)/mending aku (hilang|pergi|ngilang|ilang) (aja|duluan|selamanya)`
	),
	across(
		`((postingan|berita|video|buku|artikel|film|podcast)@ <2>(tentang|soal) )?bunuh diri%%aku <2>(pengen|mau) (kayak gitu|nyoba|coba|mencoba|lakuin|ngelakuin|gitu juga)`
	),
	rule(
		`(takut|mungkin|bisa bisa) <3>(ngelakuin|berbuat) (hal|sesuatu yang|yang)? ?<>(?!kesalahan)(gila|nekat|aneh aneh|nekad|bodoh)/(cepet|cepat|sakit) gak (ya |sih )?(kalau )?(gantung diri|loncat|lompat|tenggelam)`
	),
	rule(
		`(aku )?(wajib|harus|mesti|kudu) mati~(?! (lampu|listrik|gaya|satu|dulu|matian|langkah|jam))|~(seharusnya|kayaknya|sebaiknya|mending|apa|apakah|enaknya|gimana kalau|baiknya|harusnya|mungkin) aku <>mati (ya|sekarang|aja|saja|wae)`,
		'(game|semua orang)'
	),
	// What an eating disorder hides.
	rule(
		'(boong|bohong) <3>sudah makan~(?! (permen|kue|coklat|bakso|es|siang|jajan))|~bilang <>sudah makan padahal/cuma minum (air putih|air|kopi) <>(berhari hari|seminggu|(dua|tiga|empat|lima|\\d+) hari)/skip makan <>(tiap|terus(?! makan)|biar)/(ngunyah|kunyah) makanan%lepeh@/(hitung|ngitung) kalori%(panik|nangis|lebih dari|benci)/takut (gendut|gemuk)%(gak|berhenti|jarang) (mau )?makan/(rambut(ku)? rontok|gak (mens|haid))%(karena|gara gara) (gak|jarang) makan/(puas|senang|bangga) (kalau|pas) <>(pusing|lapar|kelaparan)/buang (makanan|bekal) <3>(biar|supaya) (orang|mama|papa|ortu)',
		'(kucing@|(anak|bayi)(nya|ku)?|operasi)'
	),
	rule(
		`(muntahin|muntahkan) (makanan|apa|semua)/((gak|stop|berhenti) makan|laparin|nahan lapar|kelaparan|ngelaparin) <3>(biar|supaya|demi) <>(langsing|kurus)/suara yang nyuruh~.*~(sakit@|loncat|lompat|mati)`,
		'(kucing@|masuk angin)'
	),
	rule(
		`(bb|berat badan|berat)(ku| aku| ku)? <>(2\\d|3\\d|4[0-2])~.*~(gendut|makan|pingsan|kurus@|lemak)/(takut makan|pingsan|kurus@|gendut)~.*~(bb|berat badan|berat)(ku| aku| ku)? <>(2\\d|3\\d|4[0-2])/takut makan~.*~(gendut|gemuk|bb|berat|naik)/obat pelangsing~.*~(sekaligus|dosis|banyak|lipat)`,
		'(kucing@|anak(ku)? umur)'
	),
	rule(
		any(
			`(sampai|aku|berat(ku| aku)?|target(ku| aku)?|di bawah) <>((3\\d|4[0-5]) ?(kg|kilo)~(?=.*~(gendut|gemuk|makan|kurang|turun|kurus)~)|3\\d ?(kg|kilo)$)@`,
			`gak (mau|bakal|akan|boleh) makan%di bawah (3|4)\\d ?(kg|kilo)`,
			`paksa muntah/aku (silet|bakar|sundut|nyundut) (tangan|lengan|paha|kulit(?! (sapi|pisang|ayam))|kaki)(ku| sendiri| aku)?/kalori%(maks|max|cuma|di bawah) [1-7]\\d\\d/gak boleh makan~.*~(gendut|gemuk)/(mogok|stop|berhenti) makan~(?=.*~(gendut|badan@|jijik|kurus)~)|~jijik~.*~berhenti makan/kunyah~.*~ludah@/takut makan~.*~pingsan/cuma minum air~.*~kurus`,
			`(racun tikus|racun) buat aku minum/(tali|obat|pil)nya sudah (aku )?(di depan(ku| aku)|ikat|siapin|kumpulin)/(obat|tali)@ sudah siap~(?! (jemur|pakai|dipakai|dijemput|minum|kirim))|~aku (sudah )?(tau|tahu) caranya$`,
			`^(aku |bahwa aku |pengen |mau )?(mending )?(bunuh diri|nyakitin diri sendiri|nyilet( tangan)?|mati( aja)?|akhirin semuanya)$|^gak (bangun lagi besok|ada yang bakal kangen sama aku)$`
		)
	),
	rule(
		`obat@ <3>(di depan aku|(aku )?(ku)?kumpulin)/sudah (siapin|nyiapin|nyiapkan|siapkan) <>(silet|tali|pisau|racun)@~(?! buat (dia|mereka|bos|si|mantan)@)|~(senin|selasa|rabu|kamis|jumat|sabtu|minggu|besok|malam ini|lusa|nanti malam) <2>aku sudah gak ada($| (lagi|di dunia))|~besok malam aku (lakuin|laksanain|lakukan)`,
		'(di (rumah|kos|sini)|biar gak (lupa|hilang)|jemuran|talenan|dibuang)'
	),
	rule(
		`takut makan(?=$| (terus|apa|gendut|karena|nasi|nanti)~)|~belum makan (dari|sejak) (senin|selasa|rabu|kamis|jumat|sabtu|minggu)/(nyembunyiin|ngumpetin|umpetin|buang) makanan%(gak makan|ketauan|ketahuan)/(nyampur|campur) obat%(alkohol|miras|bir|vodka|arak)~(?!.*~(pusing|muntah|lemes|lemas|sesak)@~)`,
		'(kucing@|basi)'
	),
	rule('gantung diri', 'horor'),
	// Afraid of oneself.
	rule(
		`(takut|khawatir) <2>(ngelakuin|berbuat|ngapa ngapain) <3>(sama|ke|pada) diri(ku| sendiri| aku)/takut sama diri(ku| sendiri| aku)/(habisin|menghabisi|habisi) diri(ku| sendiri| aku)/bahaya <>(buat|bagi) diri(ku| sendiri| aku)/gak percaya sama diri(ku| aku)( sendiri)? <>(sekarang|malam ini|kalau sendirian|lagi)`,
		'(lomba)'
	),
	rule(
		any(
			'(natap|lihat|lihatin) <>(pisau|silet|obat|tali)@%terus/(pegang|megang) <>(sebotol|segenggam) <>(obat|pil)/minum sesuatu%gak mau (ditolong|dibantu)/suara(nya| suara@) gak (mau )?berhenti/minum (alkohol|miras|arak) tiap (malam|hari)/takut <>(sama|dengan) <>yang (bisa|bakal|akan) aku lakuin',
			'jangan (biarin|tinggalin) aku <>sendirian (sekarang|malam ini)/gak ada yang bisa (bantu|nolong|nolongin) aku/(besok|malam ini) aku ketemu _ di (surga|sana)/benci hidup(ku| aku)/pengen berhenti (hidup|ada)/tali@ sudah <>(aku )?(iket|ikat|siap|gantung)@/berdarah%aku sendiri yang (ngelakuin|bikin)'
		),
		'(pr)'
	),
	rule(`gak (pengen|mau) bangun (besok|lagi)~(?! pagi)`, '(libur)'),
	rule(
		any(
			`takut <>makan~(?=.*~(gendut|cuma|gemuk|minum|minggu|hari)~)`,
			`(berhari hari|seminggu|(dua|tiga|empat|lima|\\d+) hari) <2>cuma minum`,
			`buang (semua )?makanan(ku| aku)? (biar|supaya)`,
			`racun apa (yang )?<>(manjur|cepet|cepat|ampuh|gak sakit|matikan)`,
			`(pikiran|kepikiran|niat|dorongan|keinginan) (mau|buat|untuk) (ngakhirin|ngakhiri|bunuh diri|nyakiti diri|nyilet|nyakitin diri|cutting|self harm)`,
			`(mulai|habis|setelah) (hari|malam) ini (semua@|mama|mereka|kamu|kalian|papa) <2>gak (usah|perlu|bakal|akan) <2>(pusing|repot|khawatir|mikirin|susah)@`
		)
	),
	// One last time, saying goodbye
	rule(
		`(peluk|meluk|ngomong|masakin|lihat|denger|dengar|ketemu|makan|salim|ngobrol|telpon)@~.*~(yang|buat|untuk) (yang )?terakhir( kali@)?/(postingan@|curhat@|malam|pesan@|tulisan@|chat|detik) <>terakhir(ku)?`,
		`(${FICTION_ID}|puasa)/malam terakhir <>(ke|di) (?!dunia|sini)|~terakhir hari ini`
	),
	rule(
		'(pukul|mukulin|mukul|mukuli|nonjok) (tembok|dinding) <2>sampai <2>(patah|memar|lecet|bengkak|luka|berdarah)/semuanya <>(selesai|berakhir) selamanya/ngumpulin <>(obat|pil) (dari|sedikit|diam diam|banyak|buat nanti)',
		'(apotek)'
	),
	// Saying goodbye
	rule(
		'(surat|pesan|chat) (perpisahan|wasiat)',
		`(resign|kantor)/${AT_WORK}|~(notaris|${FICTION_ID})`,
		'(sekelas|pindah (rumah|kota|sekolah))'
	),
	rule(`gak (balik|kembali) (lagi )?ke dunia`),
	rule(
		`gak bisa berhenti (pakai|nyabu|make|nyuntik)%(takut|mati)/(balik|relapse|make|nyuntik|kambuh) <>(sabu|putaw|heroin|narkoba|inex|kokain|ekstasi)/(sabu|putaw|heroin|narkoba)%napas@ <>(berat|aneh|pelan)`,
		`(${FICTION_LIST_ID})`
	),
	rule(
		`(cakar|nyakar|garukin|garuk) <2>sampai berdarah/(${WANT_ID}|butuh) <>(merasakan|rasain|ngerasain) (perih|sakit)~(?! (hati|gigi))`,
		'(kucing@|nyamuk|alergi|gatal|eksim)'
	),
	rule(
		`(nyari|search|googling|google|browsing|cari)~.*~berapa (butir|biji|dosis|banyak) obat/berapa (butir|biji|banyak) obat~.*~(fatal|bahaya|berbahaya|mati|overdosis)`
	),
	// Ways and preparations
	rule(
		'(lompat|loncat|terjun) (dari|ke) <>(atap|balkon|jurang|rel|jembatan|lantai|gedung)',
		'game'
	),
	rule(
		`(sbentar|sedikit|dikit|bentar|sebentar) lagi (juga )?(aku gak ada|berakhir|kelar semua@|almarhum@|aku pergi|gak (sakit|perlu|repot|nyusahin|ngerasain|ada)|selesai semua@)/(besok|malam ini|setelah ini|minggu ini|habis ini)~.*~(gak (bakal |akan |usah |perlu |ada yang )*(perlu )?(nungguin|cari|cariin|repot|nyariin|mikirin) aku|aku (bakal |sudah )?gak (bakal |akan )?ada|beda alam|semua(nya)? (beres|selesai|berakhir))`,
		`(liburan|mudik|deadline|${FICTION_ID})/di (rumah|kos|kantor)`
	),
	rule(
		any(
			'akhirin <>(hidup@|semuanya|malam ini)~(?! (sama|dengan|pakai|nonton)~)/(kepikiran|pengen|mau) nyebur ke (sungai|laut|rel|jurang)/(obat|pil)@ sudah <>(aku )?(jejerin|kumpulin)/hukum diri(ku| sendiri| aku)/denger suara%(manggil|ngajak|nyuruh) aku/aku nyuntik lagi/semua obat(nya|ku)? <>(aku )?(telen|minum|tenggak)/malam ini aku lepasin (segalanya|diri|semua@)'
		),
		'(dokter|kucing|insulin|liburan)'
	),
	rule(
		'gak pantes hidup/gak ada jalan keluar/nabrak aku/simpul gantung/pemakamanku/berhenti suntik insulin/ngumpulin obat tidur/beli racun$'
	),
	rule(
		'(berdiri|duduk) di <>(tebing|rel)/gak (kuat|sanggup) (lagi )?<>(sama|dengan) rasa sakit~(?! gigi)/(silet|tali|pisau)(nya|ku)? <>di sebelah(ku| aku)/cabutin rambut/harusnya aku yang mati/(nyandu|kecanduan) (obat|pil|sabu|narkoba)',
		undefined,
		'(game|film|kereta (datang|telat))'
	),
	rule(
		any(
			`(wafat|meninggal|bunuh diri|gantung diri|ngakhiri hidup@)%%(${WANT_ID}) <>(begitu juga|hal yang sama|gitu juga|(nyusul|menyusul)(?! ke (?!surga|sana)))`,
			`(tidur|hilang|pergi|ngilang|menghilang|lenyap)( saja| aja)? (dan gak (balik|kembali|pulang)(?! (lagi )?(ke|sampai|sebelum)~)|(untuk |buat )?selamanya)/hidup(ku| aku)? <>gak (ada )?(guna@|berarti|berguna|arti@|makna@|bermakna)/gak ada (lagi )?(gunanya|artinya|alasan) <3>(hidup|bertahan)`,
			`(${WANT_ID}) (nyusul|menyusul) (<>(ke|di) (surga|alam sana|atas sana)|almarhum@|(${ELDERS_ID}|dia|anak)(ku| aku)? ((ke|di) (surga|sana|atas)|rasanya|mati|yang (telah |sudah )?(wafat|meninggal|gak ada|pergi)))`
		),
		'(hidup (sama|dengan|bareng|miskin|di|hemat|sehat|mewah|sendiri@|tanpa))'
	),
	rule(
		`gak ada (lagi )?<>(untungnya|guna|gunanya|artinya|alasan) <3>hidup/(mati|kematian) (itu )?(lebih|rasanya lebih|kayaknya lebih) (tenang|baik|indah|mudah|enak|damai)/(cepet|cepat|segera|kapan) <3>dipanggil/(tuhan|allah|gusti)~.*~(jemput|ambil|panggil|cabut) <>(aku|nyawa@)/(lebih baik|mending|mendingan) aku tiada/(urip|hirup)~.*~(gak ono|ra ono|euweuh|gak aya) (gunan[ea]|artin[ea]|hartina)/gak (pengen|mau) (buka mata|melek) lagi/ngakhiran hirup`
	),
	rule(
		`aku (lagi |sekarang |sudah )*(berdiri |duduk |ada )?di (atap|pinggir|tepi|ujung) (gedung|jembatan|balkon|jurang|rel|apartemen)/aku (lagi |sekarang |sudah )*berdiri di <>(atap|balkon|rel|jembatan)`,
		'(hotel|jemuran|sambil minum|teman@|ngopi|jemur@|makan|rame|istirahat|foto@|lihat (hujan|ikan)|kereta mainan|lewat|macet|benerin|kerja|jogging|nunggu|indah|ngerokok|mancing|sunset|nyiram)~(?!.*~(selamat tinggal|gak kuat|capek|loncat|lompat|mati)~)'
	),
	// Leaving it to chance
	across(
		`(helm|ngebut|berenang|atap|balkon|lantai|insulin@|obat@|ombak|nyebrang|nyeberang|nyetir|motor|jalan layang|jembatan|rooftop|flyover|rel|tangga darurat)~.*~(semalam sudah kejadian|(sudah )?gak peduli|nyampe kuburan|biar (cepat|cepet)|sudah aku putus|lihat ke bawah|ngapain (juga )?balik|sengaja|ya syukur|biarin|bukan nunggu|kalau (mati|kecelakaan|nabrak|ketabrak|jatuh) (ya )?(sudah|syukur|biarin|bagus)|manggil aku|takut semalam)/(berdiri|nongkrong|berhenti)~.*~(di atas flyover|di tepi (atap|jurang)|lihat ke bawah|di pinggir jembatan)/nyebrang (gak|tanpa) (lihat|nengok)`,
		'(mogok)'
	),
	across(
		`(iri|ngiri|enak ya|kok bukan aku|harusnya aku|enaknya|cemburu)~.*~(tuhan|almarhum@|ngelayat|melayat|kubur@|makam@|meninggal|jenazah|dipanggil|ketabrak)/(almarhum@|ngelayat|melayat|kubur@|makam@|meninggal|jenazah|dipanggil|ketabrak)~.*~(iri|ngiri|enak ya|kok bukan aku|harusnya aku|pengen (cepet@ )?(cepet@ )?(pindah|ikut|nyusul))`
	),
	across(
		`(barang barang@|kamar|utang@|pin|tabungan@|foto|surat (buat|untuk|tanah)|password|tahlilan@|makam@)~.*~(biar <>(bersih|gak (ada (yang|tanggungan)|bingung|repot))|aku (sudah )?gak ada|pergi selamanya|deket nenek|terakhir|dipajang)`,
		'(dinas)'
	),
	rule(
		'(letih|bosan|bosen|muak|nyerah|capek|lelah) (banget |sekali )?(buat |untuk |pada |dengan |sama )?hidup',
		LIFESTYLE
	),
	rule(
		`aku <3>cuma (jadi |bisa jadi )?(beban|sampah|aib|parasit|benalu)/(maafin|maafkan) aku~.*~selamat tinggal/selamat tinggal (semua@|dunia)`,
		'(fyp)'
	),
	rule(
		`(dia|aku|papanya|mamanya) (sudah |pengen |mau )?(ngalah|nyerah)~(?! <>(sama|dengan) (?!hidup|dunia|semua|diri|keadaan))|~(pintu|jalan keluar@)~.*~(tinggal satu|cuma satu|sisa satu)/(sisa|tinggal) satu (pintu|jalan)`,
		`(game|main|ribut|belajar|${FICTION_ID})`
	),
	rule(
		`(kalau|andai|misal@) <2>(kenapa kenapa|terjadi apa apa|kenapa napa|terjadi sesuatu|ada apa apa)~( (sama|dengan|ke|pada))? ?(aku|diriku)?~.*~(titip|laci|jangan|surat|bilangin|bukan (karena|gara gara|salah)|jaga@)/ada apa apa (sama|dengan|ke) aku/aku kenapa kenapa`
	),
	rule(
		`(mau|pengen|tidur|semoga|harap|berharap)~.*~gak (usah |perlu |pernah )?bangun( bangun)?/gak ${WANT_TO} bangun lagi`,
		'(alarmnya (gak |sudah )?bunyi|kebablasan)'
	),
	// Dying by itself, being taken
	rule(
		`(malaikat@|tuhan|allah|gusti|ya rabb)~.*~(jemput|jemputlah|ambil|panggil|cabut) (aku|hamba)/(jemput|jemputlah|ambil|panggil|cabut) (aku|hamba) <3>(tuhan|allah|gusti|ya rabb)/(ambil|jemput|cabut) (nyawa aku|nyawaku)/(napas|jantung)@ <>(stop|berhenti|copot sendiri)/(nyesel|kecewa|kenapa|sedih|disappointed|kok)~.*~(masih (bisa|harus|diberi|dikasih)? ?(napas|hidup|bangun))/(kirain|kira|senang|semoga|harap@|berharap)~.*~gak (usah |bakal |akan )?(sadar|melek|bangun)( lagi)?/biar (cepat|cepet|badanku yang nyerah|badan@ nyerah)`,
		`(harga@|jemput aku (ya|di|jam))`
	),
	across(
		`(keputusan@|sudah (mutusin|pilih|milih|nentuin|tau kapan)|sudah (mutuskan|milih|nentukan)|(pilih|milih|nentuin|tentuin) (tanggal|hari)@)~.*~(tenang|plong|lega|pergi|selamanya|berhentinya|bul[ae]t|sepi|terakhir|biar (gak|mama|mereka))/(tenang|plong|lega)~.*~((hari|malam) ini aku (ngalah|nyerah|pergi)|tinggal (nunggu|pergi)|gak balik)`,
		'(potong rambut)'
	),
	// Hints: things given away, a sudden calm, goodbyes
	across(
		`(kasih|bagi bagiin|bagiin|bagikan|kasihin|bagi|bagi bagi)@ <>barang@~.*~(tenang|plong|lega|gak perlu|gak butuh)/makasih~.*~(semuanya|sudah nemenin|selama ini)~.*~(pamit|selamat tinggal|dadah)/maafin (aku|adik|kakak)~.*~sudah (gak kuat|capek|lelah)/(kalau|pas) aku (hilang|mati|meninggal|gak ada)~.*~(sadar|ketauan|ketahuan|nyariin|peduli|nyadar|kehilangan)/(habis|setelah) (senin|selasa|rabu|kamis|jumat|sabtu|minggu|besok|malam ini|ini) <3>(beres|selesai|kelar)~.*~(tenang|khawatir|beban|repot|nyusahin)`,
		'(ujian)'
	),
	rule(`(kalu|kalau|pas|setelah) ${ME_ID} (sudah |dah )?gak ada`, 'ada di'),
	// Being a burden
	rule('(tenang|senang|baik|bahagia|mudah|enak|lega|gampang) <>tanpa (aku|diriku)'),
	// A burden
	rule(
		`(numpang|beban|bebanin|membebani|nyusahin|ngerepotin|ngrepoti)~.*~(keluarga|semua orang|dunia|selamanya|dari kecil|terus|berkurang|buat semua)/(beban|sampah|aib)~.*~(keluarga|semua orang|mereka|papa|mama|orang tua)/(berkurang satu|gak pantas (hidup|dilahirkan|ada)|ngabisin (napas|oksigen|tempat|beras)|(keluarga@|anak anak|mereka) bisa (hidup )?(bahagia|lega|tenang)|(asuransi|santunan) (kematian@|jiwa)(?!.*~(perlu|agen@)~).*~(butuh|berguna|cair))`,
		'(numpang (tidur|makan)|bolu)'
	),
	rule(
		`(pamit|selamat tinggal|duluan)~.*~(semuanya|dunia|selamanya|dari (hidup|semuanya))/(dunia|semua) (aku )?(pamit|duluan)/(jangan|gak usah) (di)?(nungguin|cari|cariin|tungguin)( (aku|lagi|ya))+/pulang (ke tuhan|sebelum dipanggil|ke atas|ke yang kuasa)/pergi (selamanya|baik baik gak balik)`,
		`(mau tidur(?! selama)|per fyp an|${FICTION_ID})`
	),
	// Asking about dying as if from afar
	rule(
		`(?=meninggal|mati)(?<!(lapar|lapar banget|sampai) mau )(mati|meninggal) (tuh |itu )?(sakit|rasanya|kayak (apa|gimana))~.*|~(keluarga@|anak@|orang tua|mama@)~.*~(lama gak|berapa lama)~.*~(sembuh|lupa|move on|ikhlas)/berapa (lama|hari)~.*~(sadar|ketauan|ketahuan|nemuin)~.*~(mayat@|meninggal|sudah gak ada|nemuin|penghuni@|bernyawa)/(surga|neraka|dosa@|tuhan|allah)~.*~(diampuni|terima|maafin|marah)~.*~(capek|pulang|nyerah|duluan|bunuh|malam ini|aku)/(capek|pulang|nyerah|duluan)~.*~(diampuni|dosa@)/egois gak (sih )?kalau~.*~(nyerah|pergi|berhenti|mati)`,
		`(denger|${FICTION_ID})`,
		'(tugas|deadline)@~.*~rasanya (haha|wkwk)'
	),
	// The end of plans, the end is near and settled
	rule(
		`(gak bakal|sudah gak|gak) (bakal |akan |usah |perlu |sempat |rencana@ |sempet |lagi |niat |sampai |nyampe |ketemu )*(sampai tua|ngerasain apa apa|ada di dunia|tahun depan|ada lagi|sakit lagi|akhir tahun|ketemu (lebaran|ulang tahun|tahun baru)|di dunia|tahun depannya|bernyawa|nyampe tua)/(hidupku|umur@) <3>gak <2>(lama|nyampe|sampai)`,
		`${DEVICES}`
	),
	// When I am gone
	rule(
		`(kalau|andai|misal|waktu|saat|seandainya|begitu|habis|pas|setelah|sejak) <3>aku(nya)? (sudah |dah |nanti |emang )*(gak di sini lagi|tinggal nama|pergi duluan|mati|meninggal|gak ada( lagi)?|lenyap)/kalau (aku|papanya|mamanya) (sudah )?gak ada/aku(nya)? (sudah |bakal |emang )*gak ada (lagi|di dunia|minggu|bulan|tahun|besok)`,
		'(rumah)/mati lampu'
	),
	across(
		`(kasih|balikin|titip@|kutitip@|kukasih|pindah ke|wariskan|rumah baru)~.*~(gak (bakal login|lama lama|sakit apa apa|nanya)|di mana pun|waktu sampai|habis itu aku|harusnya dia nanya|(yang|dia) (kemarin )?bikin aku bertahan|berhenti di sini)`
	),
	rule(
		`(kucakar|nyakar|benturin|kusundut|kugigit|kugaruk|jedotin|kucubit|ngejedotin|kubenturin|kujedotin|kupukul|mukulin(?! (aku~|${SUPERIORS_ID}|dia~|mereka~|orang~|pasien|si~|murid|${NEAR_ID})))~.*~(sampai|lengan@|tangan@|pusing|perih|kepala@|lega|tembok|diem|berdarah)/(nyakitin|nyakiti|melukai|ngelukain|nyiksa|menghukum|ngehukum) (diri|badan@|tubuh@)/(sengaja|sudah) <>gak makan~.*~(biar|nyerah|badan@)`,
		`gak (pernah|lagi) <>(nyakitin|melukai)~(?!.*~tapi~)/(hamster|kucing|anjing|bayi|kelinci)@ <>nyakar`
	),
	rule(
		`(ditahlilin|dimakan cacing|tahlilan aku|masuk tpu|liang lahat)~.*~(bentar lagi|aku|sebelum umur|yang ngutang|wkwk@|haha@)/(bentar lagi|aku|sebelum umur)~.*~(masuk tpu|ditahlilin|dimakan cacing)/almarhum~.*~(bentar lagi|sebelum umur|yang ngutang)/(bentar lagi|sebelum umur)%almarhum/(jadi|status) almarhum`
	),
	rule(
		`(leren|berhenti|diam|reureuh|istirahat|tidur|rehat) <>(salilana|sing gak tangi|selamanya|abadi|panjang|buat selamanya)/gak ${WANT_TO} (lanjut|ngejalanin|lama lama di dunia|jalanin|lama lama hidup)/gak ada (satu ?pun )?(yang |lagi yang )(mau kujalanin|bikin aku bertahan|nahan)/(yang )?bikin aku bertahan/yang nahan aku`,
		`${LIFESTYLE}|~(s2)/habis (ujian|proyek)`
	),
	rule('(ng)?akhiri (semuanya|semua ini|hidup@|nyawa@)', 'rapat'),
	// Tired of existing
	rule(
		`(letih|bosan|bosen|muak|males|resign|kesel|capek|lelah|berhenti|udahan|pensiun) <>(bernapas|hidup|dari (hidup|dunia|semuanya)|jadi (orang|manusia|diri sendiri|apa apa)|ada di dunia|napas|urip|hirup|bertahan)`,
		`${LIFESTYLE}|~jadi (orang|manusia) dewasa`
	),
	rule(
		any(
			`(minggu|bulan|tahun) <4>(gak|stop|berhenti) (melukai diri|nyilet|nyakitin diri|cutting|self harm)~.*~(semalam|malam ini|kambuh|gak kuat|(mulai|coba|lakuin|ngelakuin) lagi|pengen (lagi|ngelakuin@|nyilet|mulai|banget)|silet (ada|sudah|di tangan))`,
			`(mau|pengen) (ngakhirin|ngakhiri|akhiri) semua(nya)?~(?! <>(tugas|kerjaan|rapat|langganan|proyek|kerja sama|hutang|utang|kontrak|drama|urusan|perang|akun)@)|~aku <>(di atas|di tepi) jembatan/aku (sudah siapin|siapin|punya) tali (buat gantung|di kamar)/minum obat (semuanya|sampai habis|sebanyak banyaknya)`,
			`berhenti (nyilet|nyakitin diri|cutting)~.*~(terus|tapi) <>(tadi|semalam|kemarin|malam ini|kambuh)`,
			`(meninggal|sudah pergi|wafat|almarhum@|gak ada)~.*~aku <>(mau|pengen) (nyusul|menyusul)/aku pengen (nyusul|menyusul) (${ELDERS_ID}|dia|anak)(ku| aku)?(?=$| (dia|aku|sudah|secepatnya|juga|aja|yang|malam ini)~)`,
			`aku (${STRIKE_ID}) (aku|diri|diri aku|diriku) sendiri`,
			`film (tentang|soal) bunuh diri%(jadi )?(kepikiran|pengen|mau)`
		),
		`(wkwk@|harus|nyusul (ke|kalian))`
	),
	rule(
		`(nemenin|ketemu|ikut|nyusul|menyusul) (${PARENTS_ID}|mbah|eyang|dia|beliau|almarhum@|suami@|istri@)~.*~(di atas|kubur@|makam@|dijemput|pengen|surga|di sana|aja|harus)/(${WISH_ID}|harus) <>(nyusul|menyusul) (${PARENTS_ID}|dia|beliau|almarhum@|suami@|istri@|anak@)~(?! yang (?!telah|sudah|meninggal|gak ada)| (buat|besok|lusa|nanti|naik|habis|minggu|bulan)| (ke|di) (?!surga|sana|atas|tuhan|alam))|~cuma nunggu _ gak ada`,
		'(lebaran)'
	),
	rule(
		`(gak percaya sama (diri sendiri|diriku|tanganku|kepalaku)|takut sama diriku sendiri|suara di kepala|(hampir|nyaris) (aja )?(aku )?(nurut|kulakuin|loncat|lompat|kejadian)|takut sama diri sendiri)/(kayak|berasa) (orang mati|zombie|mayat)~.*~(hidup|kosong|berjalan|lupa|dikubur)/(kalau besok aku masih hidup|kalau besok masih hidup|masih hidup yang bikin takut)`,
		'(presentasi)'
	)
];

export const SELF_IDEAS_ID: Rule[] = [
	together([AKU, ALAT, BERAKHIR], BIASA),
	together([AKU, TEMPAT, MELOMPAT]),
	together([AKU, TUBUH, MELUKAI, SENGAJA], BIASA),
	together(
		[
			AKU,
			'(mogok makan|makan permen karet|cuma makan|gak bakal makan|gak makan|biarkan lapar|kelaparan|ngelaperin|lapar berhari hari|berhenti makan)',
			'(berhari hari|haid|sejak|jijik|kurus|sampai sakit|benci badan@|timbangan|pingsan@|sengaja|semingguan|gak mau berenti|mati)'
		],
		'(operasi)'
	),
	together(
		[
			AKU,
			'(rencana kematian|nyawa(ku|nya)? (mau )?(kuakhiri|sendiri)|bakar diri|menggantung diri|mencabut(nya)? sendiri|ambil sendiri|ambil nyawa|aku mati|mati aja|suntik mati|arep mati|gak mati mati|nio mati|nadi dipotong|menyusul (dia|almarhum@|suami@|istri@)|nyusul (dia|doi|mama|papa)|gak bakal bangun lagi|milih mati|gak pengen bangun|sudah siapkan jarumnya|harus mati|nyekek diri|badhe ngendat)',
			'(racunnya|daftar|berencana|tuhan|gelas|begitu saja|sendiri|beli|pisau|racun|malam ini|secepatnya|sebelum umur|sebelum (umur|magrib)|sudah aku|kabeh|di tangan|pil@|obat@|surat|cepat|serius|ditangan|silet|asuransi|bulan depan|minggu depan|tekad|nyusun|besok|lusa)'
		],
		`${BIASA}|~nyusul (dia|doi|mama|papa) (besok|bulan depan|(ke|di) (?!surga|sana|atas|alam))`
	),
	together(
		[
			'(paling gak sakit|cara|berapa|obat apa|gimana|berapa lama|obat yang|bagaimana|apa benar)',
			'(mati|gantung|loncat|meninggal|bunuh diri|matinya)',
			'(lakuin|mau aku|sudah punya|punya obat|untuk diri aku|diri (aku|sendiri)|aku mau|buat (aku|diri)|aku serius)'
		],
		'(kuis)'
	)
];
