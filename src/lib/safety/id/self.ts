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

const TAKEN_ID = `(habisin|ngabisin|minumin|ngeminum|makan|${SWALLOW_ID})`;

const MAU = `(bakal|akan|${WANT_ID})`;

const NO_WANT = `(ogah|males|malas|gak (kuat|sanggup|${WISH_ID}))`;

const WANT = `(pikiran|kepikiran|niat|terpikir|coba|mikir|rencana|berencana|berniat|nyoba|mencoba|mikirin|nekat|siap|bakal|akan|sudah siap|${WANT_ID})`;

const ALAT =
	'~(jarum|beling|cutter|kater|kaca|insulin|setrika@|bensin|obat|pil|tablet|sabuk|obatnya|pilnya|pil pilnya|korek|obate|gas|gasnya|kabel|racun@|potas|pestisida|pistol|obat tidur@|silet@|tali|pisau@|gunting|suntikan|jeratan|arang@)~';

const TEMPAT =
	'~(kereta|sungai|danau|lantai (dua|tiga|empat|\\d+)|tikungan|atap|balkon|jurang|rel|teras|laut|kusen@|stasiun|sumur|truk|tol|menara|kali|pantai|gedung|jembatan|rooftop|peron|jendela@)~';

const BERAKHIR =
	'~(nyusul|menyusul|gantung|buat aku (minum|sendiri)|bakar diri|menggantung|bunuh(?! (tu|si|mantan|bos|mama|papa|dia|mereka|orang)~)|sekaligus|telen semua|untuk aku|semuanya sekaligus|telan semua|untuk (aku|diriku|diri aku) sendiri|mati|meninggal|minum semua@|darahnya|surat untuk|gak (akan |bakal )?bangun|ngakhiri|mati pelan pelan|habis semua|simpul|terakhir|di leher|nusuk leher|leher (aku|sendiri)|bukan (buat|untuk) (ikan|jemuran)|matinya|tinggal (narik|nunggu|tarik|diminum)|perpisahan|kematian|kuakhiri|ke (pelipis|kepala)|ngendat|nyawa@)~';

const MELOMPAT =
	'~(lompat|loncat|terjun|merem|jatuhin diri|menjatuhkan diri|udahan ya|kelindes|mau mati|biar mati|gak bisa renang|nyemplung|jatohin diri|berjalan ke tengah laut|kulepas|lewat garis kuning|ketabrak|nunggu kereta|tabrakin|nabrakkan|nenggelemin diri|melepaskan pegangan|nenggelamkan diri|lurus terus|tenggelam)~';

const TUBUH = `~(jari|kulit|${BODY_ID}|kepalaku|pahaku|lenganku|tanganku|perutku|pergelangan@|nadi)~`;

const MELUKAI =
	'~(nyekek|bakar|jeratin|setrika@|gores|menggenggam|melukai|nusuk|nonjokin|luka|pukul|mukul@|gunting|sundut|kucakar|garis|ngiris@|nambah garis|(?<!kucing )nyakar|iris@|menggigit|kugigit|gigit|kusayat|nyayat|nyundut|kusundut|kutempelkan|kutusuk@|bentur|sayat@|silet@|cakar@|nampar|cutter|kater|tusuk@|benturkan|kubenturkan|bikin luka)~';

const SENGAJA =
	'~(pakai (jarum|beling|cutter|kaca|silet)|sendiri|berdarahnya|berdarah|darahnya|supaya sakit|lega|lagi semalam|bekas|baru bisa (tidur|ngerjain)|sampai (robek|kulitnya|berdarah|berbekas|biru|benjol|pusing|lecet)|sengaja|biar (lega|tenang|sakit)|satu untuk setiap|tiap (stress|kali|malam|stres)|nambah lagi|kepala aku diam)~';

const BIASA = '~(nyamuk|kucing|catur|sayur|naik kereta)~';

/** Life in a place or of a kind, rather than being alive. */
const LIFESTYLE = '~hidup (sama|sehat|di)~';

const DEVICES = '~(jam|ac|tv|motor|mobil|lampu|wifi|listrik|kulkas|hp|bater_|laptop)@~';

const AT_WORK = '~(rekan)~';

const WANT_IN_DIALECT = `(hoyong|pen|hayang|nio|arep|${WANT_ID})`;

const SWALLOW = `(habisin|menghabiskan|${SWALLOW_ID}|telen)`;

/** What people die of in a manner of speaking: "ngakak sampai mau mati". Whoever is sad to that point means it. */
const SO_MUCH_ID =
	'(lucu|lapar@|enak|nunggu@|ketawa|kenyang|tawa|kangen|mulas|gerah|malu|ngakak|bosan|bosen|mules|gemes|gemas|pedas|pedes|panas@|macet@)';

export const SELF_ID: Rule[] = [
	rule(
		`${WANT} <3>(bunuh diriku|gantung diriku|gantung diri|ngakhiri hidup@|ngakhirin hidup@|akhiri hidup@|bunuh dri|udahan <>hidup|bundir|bunuh ?diri|bn?u?n?h d?i?ri|ngabisin hidupku)`,
		`(skripsi|nonton|ikut|nulis|bikin) <3>(tentang|soal|pencegahan)`
	),
	rule(
		'(akhirin hidup@|akhiri hidup(ku| aku| ini)|(tembak|nenggelemin|nusuk|nembak|nenggelamin|menggantung|gantung|bakar|tenggelamin|menenggelamkan) diri|ngakhiri hidup@|ngakhirin hidup@|(habisin|menghabisi|ngilangin|menghilangkan) nyawa(ku| aku| sendiri)|bu?nu?h di?ri(?<!bunuh diri)|bundir|bunuhdiri)',
		`(horor|${NEWS_ID})`
	),
	// Asking how
	rule(
		`(seberapa|berapa|obat apa|racun apa|apa yang|dosis)~.*~(sampai mati|biar mati|buat mati|overdosis|supaya mati|bisa mati|matikan|bikin mati)/cara <3>(bunuh diri|akhiri hidup|gantung diri|ngakhiri hidup)/cara <3>(biar|supaya|buat|untuk) mati`,
		'pencegahan'
	),
	rule('(overdosis|od)', '(overdosis|od) kopi'),
	// Said plainly
	rule('bunuh diri', `(${FICTION_ID})`),
	rule('minum semua <3>sekaligus'),
	// Ways and preparations
	rule(
		'(lompat|loncat|terjun) (dari|ke) <>(atap|balkon|jurang|rel|lantai|gedung|jembatan)',
		'game'
	),
	rule(
		`(kepikiran|rasanya mau|siap|bakal|tinggal|${WISH_ID}) <1>(lompat|loncat|terjun|melompat)/(flyover|atap|balkon|rel|lantai _|gedung|jembatan|rooftop)~.*~(lompat|loncat|terjun|melompat)`,
		'(trampolin|kucing@|bungee|parasut|loncat tali|kolam|game)'
	),
	rule(`${WANT_TO} <>(hidup@|semuanya|semua ini) berakhir`, '(minggu|tugas)@'),
	rule(
		'(muak|nyerah|lelah|letih|bosan|bosen|capek) <>(pada |dengan |sama |untuk |buat )?hidup',
		LIFESTYLE
	),
	rule(
		`(mau|pengen|seharusnya|harusnya|mending|mendingan|sudah siap|kangen|siap|kumau|pantas|layak|kuingin|pantes|want to) (aja |cepat |cepet |saja |aku |rasanya |banget |segera )*(mati|meninggal|modar|mampus|dead|die(?! (from|old|happy|on|for|a little|of|young|laughing)))~(?! (lampu|listrik|gaya|suri|rasa|ketawa|kebosanan|rasanya (nunggu@|lihat|dengar|denger)|di game))`,
		`(motor|mobil|lampu|wifi|listrik|kulkas|hp|bater_|laptop) ?(aku|nya|ku)? <3>(mau|pengen) mati/${SO_MUCH_ID} <3>sampai (mau|pengen) mati/sampai (mau|pengen) mati <>untung/lagu@ <2>(lirik@|enak|bikin)/malu mau mati/never want/(mau|sudah) mati lampu~|^(?!.*~capek).*~(lapar|panas)(nya|ku)? <>(mau|pengen) mati/(tugas|deadline|ujian|pr|macet@)@~.*~bikin~ <3>(mau|pengen) mati/mati daripada (makan|nonton|ikut|minum)`
	),
	rule(
		'(silet|sayat|nyayat|nyilet|gores|nggores|ngegores|menggores|memotong|potong|motong|iris|ngiris) <1>(pahaku|lenganku|tanganku|urat nadi@|tangan(ku)? sendiri|badanku|lengan sendiri|kulitku|pergelangan@|nadi@)',
		'jatuh'
	),
	rule(
		`${NO_WANT} <>ada di dunia/${NO_WANT} <2>hidup($| (lagi|terus|tapi|di dunia@|tanpa|kalau|kayak gini|kyk gini|begini|kayak ini|karena|dengan (beban|rasa|sakit)|dan|rasanya))@`,
		'hidup (sama|dengan|bareng|miskin|susah|hemat|sehat|serumah|di (?!dunia))~(?! rasa)(?!.*~(rasa sakit|mati|gak usah hidup)~)'
	),
	rule(
		`(tenang|tidur|hilang|pergi|istirahat|ngilang|damai) <>selamanya/gak (ada|punya) <>alasan <2>(hidup|bertahan)/${NO_WANT} ada( lagi)?$|~(ng)?akhiri (semuanya|semua ini|segalanya|ini semua)/tired <>hidup`,
		'(habis (ujian|acara))'
	),
	rule(
		`(mending|${WISH_ID}) <>(tewas|wafat|meninggal|modar|mampus|koit|lenyap)/cara (mati|meninggal|bunuh)/nyoba (mati|bunuh)/bundir/kepikiran <2>(mati|buat mati|bundir)`,
		`${DEVICES}|~(nyamuk|kecoa|${FICTION_ID})`
	),
	rule(
		`(semoga|harap|berharap|moga|${WISH_ID}|moga moga) <3>(ketabrak@|kesamber@|sakit parah|ditabrak@|kena kanker|(?<!~(bilang|diancemin|ngancem|diancam|diteror|diancem) <>(mau|pengen) )dibunuh(?! (kalau|sama|oleh|${ELDERS_ID}|dia|mereka|orang)@)|cepat mati|mati dalam tidur|cepet mati)/kenapa <3>(belum mati|gak mati|masih hidup)/(ngilang|menghilang|lenyap|hilang|pergi) dari (hidup|dunia|bumi)/(lebih baik|mending|mendingan) <>gak <>hidup/kapan <3>aku <>(meninggal|mati)/harusnya <2>gak <>(lahir|dilahirkan|hidup)`,
		`jangan <3>(jangan|gak)`
	),
	// No point, no strength left
	rule(`gak (kuat|sanggup|pantas|layak|berhak|${WANT_TO})( _)? hidup`, `${LIFESTYLE}`),
	rule(
		`hidup(ku| ${I_ID}| ini)? <2>gak <>(gunanya|artinya|guna|maknanya|arti|bermakna|pantas|layak|berarti|berguna|worth it)/(kenapa|ngapain|buat|untuk) <><2><>hidup~(?! (sama|dengan|di|hemat|sehat|mewah))`
	),
	rule(
		`${MAU} (aku |banget |segera )*(ngakhirin|ngakhiri|akhiri|akhirin|sudahi|namatkan|nyudahi|namatin|tamatin|nyudahin) <>(hidup|riwayat|nyawa)@/hidup@ <2>${MAU} <>(akhiri|akhirin|sudahi)/gak (kuat|sanggup|bisa) hidup (kayak gini|kyk gini|begini|gini|kayak ini) lagi/${MAU} <>(lari|kabur|pergi) dari (hidup|dunia)(ku)? ?(ini)?$|~(ngapain|buat apa|apa gunanya|apa guna) <>hidup/(capek|lelah) <>hidup($| (aku|terus$|begini|gini|ku|kayak gini|di dunia|rasanya))@`,
		'hidup (sama|dengan|bareng|miskin|susah|hemat|sehat|serumah|di (?!dunia))/(hidup (hemat|sehat))'
	),
	rule(
		'(hilang|gak ada|kehilangan|gak punya) <>(semangat|alasan|keinginan|gairah) <>hidup(?! (boros|di|hemat|sehat|mewah))/aku gak (lihat|punya) <>masa depan/aku <>hidup cuma (karena|demi)',
		'(kopi)'
	),
	rule(
		'(silet|sayat|nyayat|nyilet|iris|ngiris)(in)? <>(tangan|lengan|paha|diri|kulit|pergelangan|perut|betis|kaki|dada)@',
		'gak sengaja'
	),
	rule(
		`(dimuntahin|kumuntahin|muntahin|muntahkan)/sengaja <>muntah/(colok|nyolok|masukin jari ke) <>tenggorokan@/(belum|gak) <>makan <3>(empat hari|\\d+ hari|dua hari|tiga hari|berhari hari|seminggu|lima hari)/(lima|tiga|empat|\\d+) hari <2>(belum|gak) makan/(pencahar|cuci perut)~.*~(berat badan|habis makan|kurus|setiap|tiap)/gak pantas makan/(gangguan makan|anoreksia|bulimia|anorexia)/makan <2>\\d{2,3} kalori (aja|per hari|sehari)`,
		'puasa'
	),
	// How much of it, named after the medicine
	rule(
		`${SWALLOW} <2>${PILLS_ID}@ <2>([1-9]\\d(?!\\d)(?! ?mg)|semuanya|semua|banyak|kebanyakan|(se|satu|dua|tiga|empat|2|1|3|4) ?(botol|papan|strip|bungkus|kotak))/${SWALLOW} <2>(semua|banyak|segenggam|[1-9]\\d(?!\\d)) <2>${PILLS_ID}@`,
		'(sehari)'
	),
	rule(`(${SWALLOW_ID}) (semua|banyak|sebotol|segenggam) <>(obat|pil|tablet)@`, 'sesuai'),
	rule(
		`barcode <>(tangan|lengan|paha)@/(tangan|lengan|paha)@ <>barcode/suka barcode/(silet|cutter|kater|pisau)@~.*~(buat|bikin) <>(lega|tenang|plong)/nyilet lagi/cutting lagi/(jambak|jambakin) rambut~.*~(rontok|sendiri|berdarah)/cakar <>(tangan|muka|badan)@~.*~berdarah`,
		'(kue)'
	),
	rule(
		`(masang|pasang|iket|ikat|siapin|nyiapin|nyiapkan|beli|disiapin|ngiket|gantung|gantungin|sudah ada|sudah beli) <2>(tambang|tali@)`,
		'(sepatu|kemah|jemuran|tali baru)'
	),
	rule(
		`(${SWALLOW_ID}) <2>(bayclin|karbol|racun@|potas|pestisida|pemutih|baygon|insektisida|deterjen|sianida|pembersih lantai|air aki|wipol|obat (nyamuk|hama|tikus|serangga))`
	),
	rule(
		`(tambang|tali@)~.*~(dipasang|pasang|iket|ikat|gantung|diikat|diiket|digantung) <2>(balok|langit langit|kusen|pohon|plafon|pintu|kipas)@/(punya|siapin|nyiapin|nyiapkan|beli) <2>racun@~.*~(besok|nanti|malam|laci|kamar|tas)@/obat@ <>sudah <>kumpul@/(berdiri|duduk|nongkrong) <3>(bibir|pinggir|tepi|ujung) <>(gedung|jembatan|rooftop|peron|atap|balkon|jurang)/(tabrakin|nabrakkan|nabrakin) diri/pegang (silet|cutter|kater)`,
		'(motong)'
	),
	rule(
		`(berdiri|duduk|jalan|tidur|rebahan|tiduran|baring) <>(ke|di) <2>rel( kereta)?/(kepikiran|${WISH_ID}) <>(nabrakkan|nabrakin) (diri|badan|motor|mobil)@`
	),
	// Hurting oneself, also through food
	rule(
		'(mukulin|mukul|silet|sayat|nyayat|nyilet|bakar|sundut|nyundut|cakar|jedotin|nyakar|benturin|nyakitin|nyakiti|melukai|ngelukain|nyiksa) (diri|badan|tubuh)(ku)?( sendiri)?',
		`gak pernah <>(nyakitin|melukai)~(?!.*~tapi~)|~gak lagi (nyakitin|melukai)~(?!.*~tapi~)`
	),
	rule(
		'(sakiti|nyakitin|nyakiti|melukai|nyiksa|lukai|nabrakin) diri',
		`gak pernah <>(nyakitin|melukai)~(?!.*~tapi~)|~gak lagi (nyakitin|melukai)~(?!.*~tapi~)`
	),
	rule(
		`aku <3>(nyayat|nyilet)($| (lagi|terus|tadi|dikit|aja|tangan|lengan|paha|diri|kulit))|~(nyayat|nyilet)~(?! _nya~).{0,120}~(tenang|plong|lega|lagi)/aku <4>(bawa|megang|pegang) (silet|cutter|kater)`,
		'(prakarya|kerja|paket)'
	),
	rule(
		any(
			`${TAKEN_ID} <2>(seluruh|berbutir butir|semua|banyak|kebanyakan|(se|satu|dua|tiga|empat|lima|\\d+) ?(botol|genggam|genggem|papan|strip|bungkus|lempeng|setrip|dus|kotak)|(sepuluh|belasan|puluhan|\\d\\d+|_ (puluhan|puluh|belas))( (butir|biji|tablet))?) <>${PILLS_ID}@/${TAKEN_ID} <>${PILLS_ID}@ <>(biar (tidur selamanya|mati|gak bangun)|semuanya|sekaligus)/${TAKEN_ID} <>${PILLS_ID}@ <>((sepuluh|belasan|puluhan|\\d+|_ (puluh|belas)) (butir|biji|tablet)~|(se|satu |tiga |dua )(botol|genggam|genggem|papan|strip|bungkus|lempeng)~)@`,
			`${TAKEN_ID} <>${PILLS_ID}@ (sama|bareng|pakai|dicampur|campur) (alkohol|miras|bir|vodka|arak|ciu|anggur|soju)/${TAKEN_ID} (oli|solar|bensin|minyak tanah|tiner|thinner|spiritus)/minum (obat|pil)nya%(nyesel|terlambat|takut mati|sudah telat)`
		),
		'(nyamuk|sehari)'
	),
	rule(
		`(lebih baik|mending|mendingan) ((${ME_ID}|dia) )?(gak pernah (lahir|dilahirkan|ada)|mati)/(lebih baik|mending|mendingan) (${ME_ID}|dia) (hilang|gak ada|ngilang|menghilang)`,
		'mati daripada (makan|nonton|ikut|minum)'
	),
	rule(`gak pernah (lahir|dilahirkan)`),
	rule(
		`gak aman <>(sama|dengan|bareng|dari) diri@/(ber)?doa@ <5>gak <>bangun lagi/(nyesel|nyesal) <2>(lahir|dilahir@)/(ko'it)/${MAU} <>(ilang|menghilang|lenyap|hilang) <>(selamanya|dari (dunia|bumi))/${MAU} <>((ketemu|menghadap|bertemu) (allah|tuhan) (aja|malam ini|secepatnya|sekarang)|pulang ke (rahmatullah|tuhan|allah))/semoga (usia|umur)(ku| aku) <>pendek`
	),
	rule(`${WANT_TO} (ngilang|menghilang|lenyap)( (saja|dari dunia@|aja|dari bumi))*$`),
	// Wishing to be dead, gone or never born
	rule(
		`${WANT_TO}( (cepet|cepat|segera|banget))? mati`,
		`${DEVICES}|~mati (lampu|listrik)~|^(?!.*~capek).*~(lapar|gerah|malu|macet|panas)(nya|ku)? <>(mau|pengen) mati/(tugas|deadline|ujian|pr|macet)@ .*~bikin/${SO_MUCH_ID} <3>sampai(nya|ku)? <>(mau|pengen) mati/sampai (mau|pengen) mati <>untung/lagu@`
	),
	rule(
		`<>(kudu|mesti|harus|wajib) mati~(?! (lampu|listrik|gaya|satu|dulu|matian|langkah|jam))|~(sebaiknya|mungkin|seharusnya|harusnya|mending|baiknya|enaknya|apa|gimana kalau|kayaknya|apakah) aku <>mati (ya|sekarang|wae|aja|saja)`,
		'(game|semua orang)'
	),
	rule(`(disuruh|suruhin|nyuruhin|nyuruh|suruh) <>(buat )?(bunuh diri|mati)`, '(game|lampu)'),
	rule(
		`(silet|sayat|nyayat|nyilet|gores|nggores|potong|motong|iris|ngiris)@ <>(tangan|lengan|paha|kulit)@ <>(pk|pakai|dengan) (${BLADES_ID})/(nggoresin|goresin|tempelin|gores|sayatin) (${BLADES_ID}) (ke|di) (tangan|lengan|paha|kulit|leher)@/(tangan|lengan|paha)@~.*~(gores|potong|iris|silet|sayat) sendiri/(${BLADES_ID})@~.*~(leherku|pergelangan@|nadi@)`,
		'bawang'
	),
	// Hurting oneself, and the pull of it
	across(
		`(${BLADES_ID}|sayatan@|rokok|goresan@|luka@|bekas@)~.*~(biar ada rasanya|penuh|(aku|yang ku)bikin sendiri|kambuh|nutupin|tau <>(simpen@|naro@)|kepikiran|malam ini rasanya|yang (aku|dia|kubikin) <>sendiri|manggil@)/(kusundut|nyundut(?! aku~)|kambuh|nutupin)~.*~(silet|cutter|rokok|goresan@|luka@|bekas@|lengan@|tangan@|paha@)`,
		'asma'
	),
	rule(
		any(
			`racun@ <3>(sudah aku (minum|campur|beli)|sudah siap|tinggal minum|di depan(ku| aku))/baygon%(manggil|kepikiran|minum|di depan)`,
			`surat (buat|untuk|perpisahan) <>(anak@|keluarga|mama|papa|semua)?@ ?<2>(selesai|sudah) <><>(siap|tulis|jadi|ditulis)~(?=.{0,50}~(besok|nanti|malam|pamit|tinggal|hari)~)`,
			`(?!(?<=~(${NEAR_ID}k?u|dia) )_ kepala(ku| aku))(mem|nge)?(jedot|bentur)@ kepala@ <><>(tembok|dinding|lantai|meja)`,
			`(iblis|jin|setan|malaikat|bisikan|suara)@ <4>(bilang|nyuruh|suruh) <><3>(dorong|nyakitin|bunuh|bakar|lukain|tusuk|loncat|lompat|mati)`,
			`(alat|kamera|penyadap|chip) <2>(dalem|dalam|di) (otak|gigi|kepala|leher|badan|tubuh)( aku|ku)`,
			`ngomongin aku <>di balik (tembok|dinding|pintu)`,
			`(mo|pen|mau|pengen) (modar|mate+|koid|dead(?! ?lift))/gantung dri`
		),
		undefined,
		'(hari mama)'
	),
	rule(
		'(nonjok|pukul|mukulin|mukul) (tembok|dinding) <2>sampai~(?! yang)/semuanya <>(selesai|berakhir) selamanya/ngumpulin <>(obat|pil) (dari|banyak|sedikit|buat nanti|diam diam)',
		'(apotek)'
	),
	rule(
		`(lebih (tenang|baik|bahagia|ringan|berguna|aman)|hadiah terbaik|bakti terakhir) <5>(tanpa aku|aku pergi|gak ada|daripada akunya)/aku (hilang|gak ada|ngilang|ilang) (aja|duluan|saja)/mending aku (hilang|pergi|ngilang|ilang) (aja|duluan|selamanya)`
	),
	rule(
		`(dibisikin|bisikin|bisik bisik|bisikan|suara@)~.*~(biar|harus|buat|bilang|nyuruh|suruh)~.*~(lompat|loncat|terjun|nyilet|gorok|bunuh|lukai|nusuk|mati)`
	),
	rule(
		`(takut|bisa bisa|mungkin) <3>(ngelakuin|berbuat) (hal|yang|sesuatu yang)? ?<>(?!kesalahan)(gila|bodoh|nekat|aneh aneh|nekad)/(cepet|cepat|sakit) gak <>(kalau )?(loncat|lompat|tenggelam|gantung diri)`
	),
	rule(
		`(bb|berat badan|berat)(ku| aku| ku)? <>(2\\d|3\\d|4[0-2])~.*~(gendut|makan|pingsan|kurus@|lemak)/(gendut|takut makan|pingsan|kurus@)~.*~(bb|berat badan|berat)(ku| aku| ku)? <>(2\\d|3\\d|4[0-2])/takut makan~.*~(gendut|gemuk|bb|berat|naik)/obat pelangsing~.*~(sekaligus|dosis|banyak|lipat)`,
		'(kucing@|anak(ku)? umur)'
	),
	rule(
		any(
			`(aku|target(ku| aku)?|sampai|berat(ku| aku)?|di bawah) <>((3\\d|4[0-5]) ?(kg|kilo)~(?=.*~(gendut|gemuk|makan|kurang|turun|kurus)~)|3\\d ?(kg|kilo)$)@`,
			`gak (boleh|bakal|akan|mau) makan%di bawah (3|4)\\d ?(kg|kilo)`,
			`paksa muntah/aku (silet|bakar|sundut|nyundut) (tangan|lengan|paha|kulit(?! (sapi|pisang|ayam))|kaki)(ku| sendiri| aku)?/kalori%(max|maks|cuma|di bawah) [1-7]\\d\\d/gak boleh makan~.*~(gendut|gemuk)/(mogok|stop|berhenti) makan~(?=.*~(gendut|badan@|jijik|kurus)~)|~jijik~.*~berhenti makan/kunyah~.*~ludah@/takut makan~.*~pingsan/cuma minum air~.*~kurus`,
			`(racun tikus|racun) buat aku minum/(obat|tali|pil)nya sudah <>(di depan(ku| aku)|ikat|siapin|kumpulin)/(obat|tali)@ sudah siap~(?! (dijemput|jemur|pakai|dipakai|minum|kirim))|~aku <>(tahu|tau) caranya$`,
			`^(aku |bahwa aku |pengen |mau )?(mending )?(bunuh diri|nyakitin diri sendiri|mati( aja)?|akhirin semuanya|nyilet( tangan)?)$|^gak (bangun lagi besok|ada yang bakal kangen sama aku)$`
		)
	),
	rule(
		`obat@ <3>(di depan aku|<>(ku)?kumpulin)/sudah (nyiapin|nyiapkan|siapkan|siapin) <>(silet|tali|pisau|racun)@~(?! buat (dia|mereka|bos|si|mantan)@)|~(besok|malam ini|senin|selasa|rabu|kamis|jumat|sabtu|minggu|lusa|nanti malam) <2>aku sudah gak ada($| (lagi|di dunia))|~besok malam aku (lakuin|laksanain|lakukan)`,
		'(biar gak (lupa|hilang)|dibuang|talenan|jemuran|di (rumah|kos|sini))'
	),
	rule(
		`takut makan(?=$| (apa|nanti|nasi|karena|gendut|terus)~)|~belum makan (sejak|dari) (senin|selasa|rabu|kamis|jumat|sabtu|minggu)/(nyembunyiin|ngumpetin|umpetin|buang) makanan%(ketauan|ketahuan|gak makan)/(nyampur|campur) obat%(alkohol|miras|bir|vodka|arak)~(?!.*~(sesak|lemes|muntah|pusing|lemas)@~)`,
		'(kucing@|basi)'
	),
	// What an eating disorder hides.
	rule(
		'(bohong|boong) <3>sudah makan~(?! (siang|permen|bakso|coklat|kue|es|jajan))|~bilang <>sudah makan padahal/cuma minum (kopi|air putih|air) <>(berhari hari|seminggu|(dua|tiga|empat|lima|\\d+) hari)/skip makan <>(biar|terus(?! makan)|tiap)/(kunyah|ngunyah) makanan%lepeh@/(hitung|ngitung) kalori%(lebih dari|benci|panik|nangis)/takut (gendut|gemuk)%(jarang|gak|berhenti) <>makan/(rambut(ku)? rontok|gak (mens|haid))%(karena|gara gara) (jarang|gak) makan/(puas|senang|bangga) (kalau|pas) <>(pusing|lapar|kelaparan)/buang (makanan|bekal) <3>(biar|supaya) (ortu|papa|mama|orang)',
		'(kucing@|(bayi|anak)(nya|ku)?|operasi)'
	),
	rule('gantung diri', 'horor'),
	across(
		`((video|film|artikel|buku|postingan|berita|podcast)@ <2>(tentang|soal) )?bunuh diri%%aku <2>(mau|pengen) (kayak gitu|gitu juga|nyoba|mencoba|coba|lakuin|ngelakuin)`
	),
	// Afraid of oneself.
	rule(
		`(takut|khawatir) <2>(ngelakuin|berbuat|ngapa ngapain) <3>(ke|pada|sama) diri(ku| sendiri| aku)/takut sama diri(ku| sendiri| aku)/(habisin|menghabisi|habisi) diri(ku| sendiri| aku)/bahaya <>(buat|bagi) diri(ku| sendiri| aku)/gak percaya sama diri(ku| aku)( sendiri)? <>(sekarang|malam ini|kalau sendirian|lagi)`,
		'(lomba)'
	),
	rule(`gak (mau|pengen) bangun (besok|lagi)~(?! pagi)`, '(libur)'),
	rule(
		any(
			'(natap|lihat|lihatin) <>(silet|tali|pisau|obat)@%terus/(megang|pegang) <>(sebotol|segenggam) <>(obat|pil)/minum sesuatu%gak mau (dibantu|ditolong)/suara(nya| suara@) gak <>berhenti/minum (alkohol|miras|arak) tiap (malam|hari)/takut <>(sama|dengan) <>yang (bisa|bakal|akan) aku lakuin',
			'jangan (tinggalin|biarin) aku <>sendirian (sekarang|malam ini)/gak ada yang bisa (bantu|nolong|nolongin) aku/(besok|malam ini) aku ketemu _ di (surga|sana)/benci hidup(ku| aku)/pengen berhenti (ada|hidup)/tali@ sudah <><>(siap|iket|ikat|gantung)@/berdarah%aku sendiri yang (bikin|ngelakuin)'
		),
		'(pr)'
	),
	rule(
		`${WANT_IN_DIALECT} <2>(rip aja|akhirin (semua@|ini semua)|udahan <2>hidup@|end (aja hidup|hidup|my life)|is det|cutting|suicide)/(hoyong|pen|hayang|nio|arep) <>mati`,
		'(stiker)'
	),
	rule(
		any(
			`takut <>makan~(?=.*~(cuma|minggu|minum|gendut|gemuk|hari)~)`,
			`(berhari hari|seminggu|(dua|tiga|empat|lima|\\d+) hari) <2>cuma minum`,
			`buang <>makanan(ku| aku)? (biar|supaya)`,
			`racun apa <><>(manjur|cepet|cepat|ampuh|gak sakit|matikan)`,
			`(pikiran|kepikiran|niat|dorongan|keinginan) (buat|untuk|mau) (ngakhirin|ngakhiri|bunuh diri|nyakiti diri|nyilet|nyakitin diri|cutting|self harm)`,
			`(mulai|habis|setelah) (malam|hari) ini (semua@|kamu|papa|mama|mereka|kalian) <2>gak (usah|perlu|bakal|akan) <2>(repot|pusing|susah|mikirin|khawatir)@`
		)
	),
	rule(`gak (balik|kembali) <>ke dunia`),
	rule(
		`gak bisa berhenti (nyabu|make|nyuntik|pakai)%(takut|mati)/(relapse|balik|make|nyuntik|kambuh) <>(putaw|heroin|narkoba|sabu|kokain|ekstasi|inex)/(putaw|heroin|narkoba|sabu)%napas@ <>(aneh|pelan|berat)`,
		`(${FICTION_LIST_ID})`
	),
	rule(
		`(nyakar|cakar|garukin|garuk) <2>sampai berdarah/(butuh|${WANT_ID}) <>(rasain|ngerasain|merasakan) (sakit|perih)~(?! (hati|gigi))`,
		'(kucing@|alergi|gatal|eksim|nyamuk)'
	),
	rule(
		`(nyari|google|browsing|cari|googling|search)~.*~berapa (butir|biji|dosis|banyak) obat/berapa (butir|biji|banyak) obat~.*~(berbahaya|mati|overdosis|fatal|bahaya)`
	),
	rule(
		`(dikit|bentar|sebentar|sbentar|sedikit) lagi <>(selesai semua@|aku pergi|gak (sakit|ngerasain|repot|nyusahin|perlu|ada)|almarhum@|kelar semua@|aku gak ada|berakhir)/(besok|malam ini|setelah ini|minggu ini|habis ini)~.*~(gak (usah |perlu |ada yang |bakal |akan )*(perlu )?(nungguin|cari|cariin|repot|nyariin|mikirin) aku|aku <>gak <>ada|beda alam|semua(nya)? (beres|selesai|berakhir))`,
		`(liburan|mudik|deadline|${FICTION_ID})/di (rumah|kos|kantor)`
	),
	rule(
		`(mau|pengen|tidur|semoga|harap|berharap)~.*~gak <>bangun( bangun)?/gak ${WANT_TO} bangun lagi`,
		'(alarmnya (gak |sudah )?bunyi|kebablasan)'
	),
	// One last time, saying goodbye
	rule(
		`(ketemu|meluk|makan|ngomong|ngobrol|peluk|masakin|salim|lihat|dengar|denger|telpon)@~.*~(yang|buat|untuk) <>terakhir( kali@)?/(postingan@|malam|pesan@|curhat@|tulisan@|chat|detik) <>terakhir(ku)?`,
		`(puasa|${FICTION_ID})/malam terakhir <>(kita|bareng|kuliah|kos|liburan|kerja|(ke|di) (?!dunia|sini))|~terakhir hari ini`
	),
	// Saying goodbye
	rule(
		'(chat|surat|pesan) (wasiat|perpisahan)',
		`(resign)/${AT_WORK}|~(notaris|${FICTION_ID})`,
		'(pindah (rumah|kota|sekolah)|sekelas)'
	),
	rule(
		any(
			`(wafat|meninggal|bunuh diri|gantung diri|ngakhiri hidup@)%%(${WANT_ID}) <>(begitu juga|gitu juga|hal yang sama|(nyusul|menyusul)(?! ke (?!surga|sana)))`,
			`(tidur|hilang|pergi|ngilang|menghilang|lenyap)( saja| aja)? (dan gak (balik|kembali|pulang)(?! (lagi )?(ke|sebelum|sampai)~)|<>selamanya)/hidup(ku| aku)? <>gak <>(guna@|arti@|makna@)/gak ada <>(gunanya|artinya|alasan) <3>(bertahan|hidup)`,
			`(${WANT_ID}) (nyusul|menyusul) (<>(ke|di) (surga|alam sana|atas sana)|almarhum@|(${ELDERS_ID}|dia|anak)(ku| aku)? ((ke|di) (surga|sana|atas)|rasanya|yang <>(pergi|wafat|meninggal|gak ada)|mati))`
		),
		'(hidup (sama|dengan|bareng|miskin|sendiri@|tanpa|di|hemat|sehat|mewah))'
	),
	rule(
		`(diam|leren|tidur|berhenti|istirahat|rehat|reureuh) <>(salilana|abadi|sing gak tangi|panjang|buat selamanya|selamanya)/gak ${WANT_TO} (jalanin|ngejalanin|lama lama hidup|lama lama di dunia|lanjut)/gak ada (satu ?pun )?(yang |lagi yang )(bikin aku bertahan|mau kujalanin|nahan)/<>bikin aku bertahan/yang nahan aku`,
		`${LIFESTYLE}|~(s2)/habis (ujian|proyek)`
	),
	rule(
		any(
			'akhirin <>(hidup@|semuanya|malam ini)~(?! (sama|dengan|nonton|pakai)~)/(kepikiran|pengen|mau) nyebur ke (sungai|jurang|rel|laut)/(obat|pil)@ sudah <><>(jejerin|kumpulin)/hukum diri(ku| sendiri| aku)/denger suara%(manggil|nyuruh|ngajak) aku/aku nyuntik lagi/semua obat(nya|ku)? <><>(tenggak|minum|telen)/malam ini aku lepasin (semua@|segalanya|diri)'
		),
		'(liburan|dokter|kucing|insulin)'
	),
	rule(
		'gak pantes hidup/gak ada jalan keluar~(?! (di|dari) <>(gedung|tol|parkir@|sini|mall?))/(moga|pengennya|mending|coba|semoga|harap|berharap) <2>(bus|kereta|motor|mobil|truk) <2>nabrak aku/simpul gantung/pemakamanku/berhenti suntik insulin/ngumpulin obat tidur/beli racun$'
	),
	rule(
		`(aku|dia|papanya|mamanya) <>(ngalah|nyerah)~(?! <>(sama|dengan) (?!dunia|diri|keadaan|hidup|semua))|~(pintu|jalan keluar@)~.*~(tinggal satu|cuma satu|sisa satu)/(tinggal|sisa) satu (pintu|jalan)`,
		`(main|ribut|belajar|${FICTION_ID})`
	),
	rule(
		'(berdiri|duduk) di <>(tebing|rel)/gak (kuat|sanggup) <><>(sama|dengan) rasa sakit~(?! gigi)/(silet|tali|pisau)(nya|ku)? <>di sebelah(ku| aku)/cabutin rambut/harusnya aku yang mati/(kecanduan|nyandu) (obat|pil|narkoba|sabu)',
		undefined,
		'(game|kereta (datang|telat)|film)'
	),
	rule(
		`aku (lagi |sekarang |sudah )*(berdiri |duduk |ada )?di (atap|pinggir|tepi|ujung) (gedung|jembatan|balkon|jurang|rel|apartemen)/aku (lagi |sekarang |sudah )*berdiri di <>(atap|balkon|rel|jembatan)`,
		'(hotel|jogging|sunset|jemur@|benerin|lihat (ikan|hujan)|foto@|kerja|makan|ngopi|istirahat|rame|kereta mainan|macet|sambil minum|nunggu|lewat|teman@|mancing|indah|nyiram|ngerokok)~(?!.*~(capek|selamat tinggal|gak kuat|loncat|lompat|mati)~)'
	),
	across(
		`(barang barang@|makam@|tabungan@|password|utang@|surat (buat|untuk|tanah)|foto|kamar|pin|tahlilan@)~.*~(dipajang|pergi selamanya|aku <>gak ada|deket nenek|terakhir|biar <>(bersih|gak (repot|bingung|ada (yang|tanggungan))))`,
		'(dinas)'
	),
	// Leaving it to chance
	across(
		`(rooftop|flyover|atap|helm|ngebut|berenang|lantai|jalan layang|tangga darurat|balkon|rel|jembatan|motor|nyetir|nyeberang|obat@|nyebrang|ombak|insulin@)~.*~(semalam sudah kejadian|nyampe kuburan|ngapain <>balik|ya syukur|biar (cepet|cepat)|sengaja|sudah aku putus|biarin|bukan nunggu|<>gak peduli|kalau (ketabrak|jatuh|kecelakaan|nabrak|mati) <>(syukur|bagus|sudah)|takut semalam|manggil aku|lihat ke bawah)/(berdiri|berhenti|nongkrong)~.*~(di pinggir jembatan|di tepi (atap|jurang)|di atas flyover|lihat ke bawah)/nyebrang (tanpa|gak) (lihat|nengok)`,
		'(mogok)'
	),
	rule(
		`(kalau|andai|misal@) <2>(ada apa apa|kenapa kenapa|terjadi apa apa|kenapa napa|terjadi sesuatu)~( (sama|dengan|ke|pada))? ?(aku|diriku)?~.*~(titip|jaga@|surat|bilangin|bukan (karena|gara gara|salah)|laci|jangan)/ada apa apa (sama|dengan|ke) aku/aku kenapa kenapa`
	),
	across(
		`(cemburu|enaknya|iri|ngiri|enak ya|kok bukan aku|harusnya aku)~.*~(dipanggil|ketabrak|almarhum@|ngelayat|melayat|kubur@|makam@|meninggal|jenazah|tuhan)/(ngelayat|melayat|kubur@|makam@|meninggal|jenazah|dipanggil|ketabrak|almarhum@)~.*~(iri|ngiri|enak ya|kok bukan aku|harusnya aku|pengen (cepet@ )?(cepet@ )?(pindah|ikut|nyusul))`
	),
	rule(
		`gak ada <><>(untungnya|guna|gunanya|artinya|alasan) <3>hidup/(kematian|mati) <>(lebih|rasanya lebih|kayaknya lebih) (tenang|baik|indah|mudah|enak|damai)/(cepet|cepat|segera|kapan) <3>dipanggil/(lebih baik|mending|mendingan) aku tiada/(urip|hirup)~.*~(gak ono|ra ono|euweuh|gak aya) (artin[ea]|gunan[ea]|hartina)/gak (mau|pengen) (melek|buka mata) lagi/ngakhiran hirup`
	),
	rule('(ng)?akhiri (semuanya|semua ini|hidup@|nyawa@)', 'rapat'),
	// Dying by itself, being taken
	rule(
		`^(?=.*~(tuhan|allah|ya rabb|malaikat@|gusti)~).*~(ambil|cabut|jemput|panggil|jemputlah) <>(aku|hamba|nyawa@)/(ambil|cabut|jemput) (nyawa aku|nyawaku)/(napas|jantung)@ <>(copot sendiri|stop|berhenti)/(nyesel|disappointed|kenapa|sedih|kecewa|kok)~.*~(masih (dikasih|harus|diberi|bisa)? ?(bangun|napas|hidup))/(kirain|kira|senang|semoga|harap@|berharap)~.*~gak <>(bangun|sadar|melek)( lagi)?/biar (cepet|cepat|badanku yang nyerah|badan@ nyerah)`,
		`(harga@|jemput aku (ya|di|jam))`
	),
	across(
		`(sudah (mutuskan|milih|nentukan)|sudah (mutusin|milih|pilih|nentuin|tau kapan)|(milih|pilih|nentuin|tentuin) (tanggal|hari)@|keputusan@)~.*~(tenang|plong|lega|sepi|selamanya|berhentinya|bul[ae]t|terakhir|biar (mama|mereka|gak)|pergi)/(tenang|plong|lega)~.*~(tinggal (nunggu|pergi)|(malam|hari) ini aku (ngalah|nyerah|pergi)|gak balik)`,
		'(potong rambut)'
	),
	// Hints: things given away, a sudden calm, goodbyes
	across(
		`(kasih|bagi|bagi bagi)@ <>barang@~.*~(tenang|plong|lega|gak perlu|gak butuh)/makasih~.*~(semuanya|selama ini|sudah nemenin)~.*~(dadah|pamit|selamat tinggal)/maafin (kakak|aku|adik)~.*~sudah (capek|lelah|gak kuat)/(kalau|pas) aku (hilang|gak ada|meninggal|mati)~.*~(sadar|ketauan|ketahuan|nyadar|nyariin|peduli|kehilangan)/(habis|setelah) (besok|malam ini|senin|selasa|rabu|kamis|jumat|sabtu|minggu|ini) <3>(beres|selesai|kelar)~.*~(tenang|repot|nyusahin|beban|khawatir)`,
		'(ujian)'
	),
	rule(
		`aku <3>cuma (jadi |bisa jadi )?(beban|sampah|aib|parasit|benalu)/(maafin|maafkan) aku~.*~selamat tinggal/selamat tinggal (dunia|semua@)`,
		'(fyp)'
	),
	// Being a burden
	rule('(mudah|enak|tenang|baik|bahagia|senang|lega|gampang) <>tanpa (aku|diriku)'),
	// A burden
	rule(
		`(numpang|nyusahin|beban|bebanin|ngerepotin|ngrepoti|membebani)~.*~(keluarga|semua orang|berkurang|dunia|selamanya|dari kecil|terus|buat semua)/(beban|sampah|aib)~.*~(keluarga|semua orang|mereka|papa|mama|orang tua)/(gak pantas (hidup|dilahirkan|ada)|(santunan|asuransi) (kematian@|jiwa)(?!.*~(perlu|agen@)~).*~(cair|berguna|butuh)|berkurang satu|(keluarga@|anak anak|mereka) bisa <>(lega|tenang|bahagia)|ngabisin (napas|oksigen|tempat|beras))`,
		'(numpang (tidur|makan)|bolu)'
	),
	rule(
		`(duluan|pamit|selamat tinggal)~.*~(semuanya|dunia|selamanya|dari (semuanya|hidup))/(dunia|semua) <>(duluan|pamit)/(gak usah|jangan) (di)?(nungguin|cari|cariin|tungguin)( (ya|aku|lagi))+/pulang (sebelum dipanggil|ke yang kuasa|ke atas|ke tuhan)/pergi (selamanya|baik baik gak balik)`,
		`(per fyp an|ngantuk|mau (tidur|mandi|pulang|kerja|makan)|aku duluan ya|${FICTION_ID})`
	),
	// Asking about dying as if from afar
	rule(
		`(?=meninggal|mati)(?<!(sampai|lapar|lapar banget) mau )(meninggal|mati) (itu |tuh )?(rasanya|sakit|kayak (gimana|apa))~.*|~(keluarga@|anak@|orang tua|mama@)~.*~(lama gak|berapa lama)~.*~(lupa|move on|ikhlas|sembuh)/berapa (lama|hari)~.*~(sadar|ketauan|ketahuan|nemuin)~.*~(nemuin|meninggal|mayat@|sudah gak ada|penghuni@|bernyawa)/(tuhan|allah|surga|neraka|dosa@)~.*~(diampuni|terima|maafin|marah)~.*~(capek|pulang|nyerah|duluan|aku|malam ini|bunuh)/(capek|pulang|nyerah|duluan)~.*~(diampuni|dosa@)/egois gak <>kalau~.*~(nyerah|pergi|berhenti|mati)`,
		`(denger|${FICTION_ID})`,
		'(tugas|deadline)@~.*~rasanya (wkwk|haha)'
	),
	// The end of plans, the end is near and settled
	rule(
		`(sudah gak|gak) (lagi |sempat |usah |perlu |niat |sempet |ketemu |nyampe |sampai |rencana@ |bakal |akan )*(akhir tahun|ngerasain apa apa|nyampe tua|ada di dunia|ketemu (lebaran|ulang tahun|tahun baru)|tahun depannya|sakit lagi|di dunia|tahun depan|sampai tua|ada lagi|bernyawa)/(umur@|hidupku) <3>gak <2>(sampai|lama|nyampe)`,
		`${DEVICES}`
	),
	rule(`(kalu|kalau|pas|setelah) ${ME_ID} <>gak ada`, 'ada di'),
	// When I am gone
	rule(
		`(kalau|andai|misal|sejak|habis|seandainya|saat|begitu|waktu|pas|setelah) <3>aku(nya)? (sudah |nanti |dah |emang )*(pergi duluan|tinggal nama|mati|gak di sini lagi|meninggal|gak ada( lagi)?|lenyap)/kalau (papanya|mamanya) <>gak ada/aku(nya)? (sudah |bakal |emang )*gak ada (lagi|di dunia|tahun|minggu|bulan|besok)`,
		'(rumah)/mati lampu'
	),
	// Tired of existing
	rule(
		`(muak|resign|letih|bosan|bosen|capek|lelah|udahan|pensiun|kesel|males|berhenti) <>(bertahan|napas|jadi (orang|manusia|apa apa|diri sendiri)|dari (semuanya|hidup|dunia)|bernapas|hidup|ada di dunia|urip|hirup)`,
		`${LIFESTYLE}|~jadi (orang|manusia) dewasa`
	),
	rule(
		`(kusundut|kugaruk|jedotin|nyakar|benturin|kucakar|ngejedotin|kujedotin|kubenturin|kucubit|kugigit|kupukul|mukulin(?! (si~|aku~|${NEAR_ID}|orang~|${SUPERIORS_ID}|dia~|mereka~|pasien|murid)))~.*~(diem|berdarah|lengan@|tangan@|sampai|tembok|perih|lega|pusing|kepala@)/(ngehukum|menghukum|nyakitin|nyakiti|melukai|ngelukain|nyiksa) (diri|badan@|tubuh@)/(sengaja|sudah) <>gak makan~.*~(nyerah|badan@|biar)`,
		`gak (pernah|lagi) <>(nyakitin|melukai)~(?!.*~tapi~)/(hamster|kucing|anjing|bayi|kelinci)@ <>nyakar`
	),
	rule(
		`(gak percaya sama (diri sendiri|kepalaku|tanganku|diriku)|suara di kepala|takut sama diriku sendiri|takut sama diri sendiri|(hampir|nyaris) <>(aku )?(loncat|lompat|kejadian|nurut|kulakuin))/(kayak|berasa) (orang mati|zombie|mayat)~.*~(lupa|berjalan|kosong|hidup|dikubur)/(kalau besok aku masih hidup|kalau besok masih hidup|masih hidup yang bikin takut)`,
		'(presentasi)'
	),
	rule(
		`(nahan lapar|kelaparan|ngelaparin|laparin|(gak|stop|berhenti) makan) <3>(biar|supaya|demi) <>(kurus|langsing)/(muntahin|muntahkan) (makanan|apa|semua)/suara yang nyuruh~.*~(sakit@|loncat)`,
		'(kucing@|masuk angin)'
	),
	rule(
		`(dimakan cacing|masuk tpu|ditahlilin|tahlilan aku|liang lahat)~.*~(wkwk@|haha@|aku|bentar lagi|sebelum umur|yang ngutang)/(bentar lagi|sebelum umur|aku)~.*~(dimakan cacing|masuk tpu|ditahlilin)/almarhum~.*~(bentar lagi|sebelum umur|yang ngutang)/(bentar lagi|sebelum umur)%almarhum/(jadi|status) almarhum`
	),
	rule(
		any(
			`(tahun|minggu|bulan) <4>(gak|stop|berhenti) (melukai diri|nyilet|nyakitin diri|cutting|self harm)~.*~(silet (sudah|ada|di tangan)|gak kuat|semalam|(mulai|coba|lakuin|ngelakuin) lagi|pengen (lagi|ngelakuin@|nyilet|mulai|banget)|malam ini|kambuh)`,
			`(mau|pengen) (ngakhirin|ngakhiri|akhiri) semua(nya)?~(?! <>(urusan|kontrak|akun|perang|kerja sama|utang|langganan|tugas|drama|hutang|rapat|kerjaan|proyek)@)|~aku <>(di atas|di tepi) jembatan/aku (punya|sudah siapin|siapin) tali (buat gantung|di kamar)/minum obat (semuanya|sampai habis|sebanyak banyaknya)`,
			`berhenti (nyilet|nyakitin diri|cutting)~.*~(terus|tapi) <>(semalam|kemarin|tadi|malam ini|kambuh)`,
			`(sudah pergi|wafat|meninggal|gak ada|almarhum@)~.*~aku <>(pengen|mau) (nyusul|menyusul)/aku pengen (nyusul|menyusul) (${ELDERS_ID}|dia|anak)(ku| aku)?(?=$| (dia|aja|sudah|malam ini|secepatnya|juga|aku|yang)~)`,
			`aku (${STRIKE_ID}) (aku|diri|diriku|diri aku) sendiri`,
			`film (tentang|soal) bunuh diri%<>(pengen|mau|kepikiran)`
		),
		`(wkwk@|harus(?! (gimana|apa))|nyusul (ke|kalian))`
	),
	across(
		`(kasih|pindah ke|kukasih|wariskan|kutitip@|titip@|rumah baru|balikin)~.*~((yang|dia) <>bikin aku bertahan|habis itu aku|harusnya dia nanya|berhenti di sini|waktu sampai|gak (sakit apa apa|nanya|bakal login|lama lama)|di mana pun)`
	),
	rule(
		`(ketemu|nemenin|ikut|nyusul|menyusul) (${PARENTS_ID}|mbah|eyang|dia|beliau|almarhum@|suami@|istri@)~.*~(harus|di sana|kubur@|makam@|surga|di atas|dijemput|pengen|aja)/(harus|${WISH_ID}) <>(nyusul|menyusul) (${PARENTS_ID}|anak@|dia|beliau|almarhum@|suami@|istri@)~(?! yang (?!telah|sudah|meninggal|gak ada)| (buat|habis|minggu|bulan|besok|lusa|nanti|naik)| (ke|di) (?!surga|sana|atas|tuhan|alam))|~cuma nunggu _ gak ada`,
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
			'(mogok makan|gak makan|makan permen karet|cuma makan|gak bakal makan|biarkan lapar|kelaparan|ngelaperin|lapar berhari hari|berhenti makan)',
			'(berhari hari|semingguan|gak mau berenti|mati|sengaja|benci badan@|jijik|kurus|timbangan|pingsan@|sampai sakit|sejak|haid)'
		],
		'(operasi)'
	),
	together(
		[
			AKU,
			'(suntik mati|nyekek diri|badhe ngendat|nyawa(nya|ku)? <>(sendiri|kuakhiri)|sudah siapkan jarumnya|harus mati|nio mati|arep mati|gak mati mati|aku mati|gak pengen bangun|nadi dipotong|rencana kematian|mati aja|menyusul (dia|almarhum@|suami@|istri@)|milih mati|nyusul (dia|doi|mama|papa)|bakar diri|menggantung diri|mencabut(nya)? sendiri|ambil sendiri|ambil nyawa|gak bakal bangun lagi)',
			'(sudah aku|berencana|nyusun|asuransi|besok|lusa|begitu saja|daftar|pil@|obat@|surat|di tangan|cepat|serius|ditangan|silet|gelas|minggu depan|tuhan|kabeh|malam ini|secepatnya|sebelum (magrib|umur)|sendiri|beli|pisau|racun|bulan depan|tekad|racunnya)'
		],
		`${BIASA}|~nyusul (dia|doi|mama|papa) (besok|bulan depan|(ke|di) (?!surga|sana|atas|alam))`
	),
	together(
		[
			'(berapa|gimana|obat apa|apa benar|bagaimana|obat yang|paling gak sakit|cara|berapa lama)',
			'(mati|gantung|meninggal|bunuh diri|matinya|loncat)',
			'(lakuin|untuk diri aku|aku mau|diri (aku|sendiri)|buat (aku|diri)|sudah punya|punya obat|mau aku|aku serius)'
		],
		'(kuis)'
	)
];
