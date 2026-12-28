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

const TAKEN_ID = `(${SWALLOW_ID}|habisin|ngabisin|minumin|ngeminum|makan)`;

const MAU = `(${WANT_ID}|bakal|akan)`;

const NO_WANT = `(ogah|males|malas|gak (kuat|sanggup|${WISH_ID}))`;

const WANT = `(pikiran|kepikiran|niat|terpikir|coba|mikir|rencana|berencana|berniat|nyoba|mencoba|mikirin|nekat|siap|bakal|akan|sudah siap|${WANT_ID})`;

const ALAT =
	'~(jarum|beling|cutter|kater|kaca|insulin|setrika@|bensin|korek|obat|pil|tablet|sabuk|obatnya|pilnya|pil pilnya|gas|gasnya|kabel|racun@|potas|pestisida|pistol|obate|obat tidur@|tali|pisau@|arang@|gunting|suntikan|jeratan|silet@)~';

const TEMPAT =
	'~(atap|balkon|jurang|rel|teras|laut|kusen@|sungai|danau|lantai (dua|tiga|empat|\\d+)|tikungan|stasiun|kereta|sumur|truk|tol|menara|kali|pantai|gedung|jembatan|rooftop|peron|jendela@)~';

const BERAKHIR =
	'~(nyusul|menyusul|gantung|buat aku (sendiri|minum)|bakar diri|menggantung|bunuh(?! (bos|mama|si|papa|tu|mantan|dia|mereka|orang)~)|semuanya sekaligus|telan semua|sekaligus|telen semua|untuk aku|untuk (aku|diriku|diri aku) sendiri|mati|meninggal|minum semua@|nusuk leher|darahnya|surat untuk|gak (bakal |akan )?bangun|ngakhiri|mati pelan pelan|habis semua|simpul|di leher|leher (aku|sendiri)|bukan (buat|untuk) (ikan|jemuran)|tinggal (narik|nunggu|tarik|diminum)|matinya|perpisahan|kematian|kuakhiri|ke (pelipis|kepala)|terakhir|ngendat|nyawa@)~';

const MELOMPAT =
	'~(lompat|loncat|terjun|merem|berjalan ke tengah laut|kulepas|gak bisa renang|nyemplung|jatuhin diri|menjatuhkan diri|udahan ya|kelindes|mau mati|biar mati|ketabrak|nunggu kereta|tabrakin|nabrakkan|nenggelemin diri|melepaskan pegangan|nenggelamkan diri|lewat garis kuning|lurus terus|tenggelam|jatohin diri)~';

const TUBUH = `~(jari|kepalaku|kulit|${BODY_ID}|pahaku|lenganku|tanganku|perutku|pergelangan@|nadi)~`;

const MELUKAI =
	'~(nyekek|gores|menggenggam|melukai|nusuk|nonjokin|luka|pukul|jeratin|mukul@|gunting|sundut|kucakar|silet@|cutter|kater|garis|ngiris@|nambah garis|cakar@|nampar|tusuk@|benturkan|kubenturkan|nyayat|nyundut|kusundut|kutempelkan|bikin luka|iris@|(?<!kucing )nyakar|menggigit|kugigit|kutusuk@|gigit|kusayat|setrika@|bakar|bentur|sayat@)~';

const SENGAJA =
	'~(lega|bekas|satu untuk setiap|tiap (stres|malam|stress|kali)|nambah lagi|kepala aku diam|sengaja|sendiri|berdarahnya|sampai (lecet|robek|kulitnya|berdarah|berbekas|biru|benjol|pusing)|berdarah|darahnya|supaya sakit|baru bisa (tidur|ngerjain)|biar (lega|tenang|sakit)|lagi semalam|pakai (jarum|beling|cutter|kaca|silet))~';

const BIASA = '~(nyamuk|kucing|catur|sayur|naik kereta)~';

/** Life in a place or of a kind, rather than being alive. */
const LIFESTYLE = '~hidup (sama|sehat|di)~';

const DEVICES = '~(jam|motor|mobil|lampu|wifi|listrik|kulkas|hp|bater_|laptop|ac|tv)@~';

const AT_WORK = '~(rekan)~';

const WANT_IN_DIALECT = `(hoyong|pen|hayang|nio|arep|${WANT_ID})`;

const SWALLOW = `(telen|${SWALLOW_ID}|habisin|menghabiskan)`;

export const SELF_ID: Rule[] = [
	rule(
		`${WANT} <3>(bunuh diriku|gantung diriku|gantung diri|ngakhiri hidup@|ngakhirin hidup@|akhiri hidup@|bunuh dri|bundir|bunuh ?diri|udahan <>hidup|bn?u?n?h d?i?ri|ngabisin hidupku)`,
		`(skripsi|ikut|nulis|nonton|bikin) <3>(tentang|soal|pencegahan)`
	),
	// Asking how
	rule(
		`(seberapa|berapa|obat apa|apa yang|racun apa|dosis)~.*~(overdosis|supaya mati|biar mati|sampai mati|buat mati|bisa mati|matikan|bikin mati)/cara <3>(bunuh diri|gantung diri|ngakhiri hidup|akhiri hidup)/cara <3>(biar|supaya|buat|untuk) mati`,
		'pencegahan'
	),
	rule('(overdosis|od)', '(overdosis|od) kopi'),
	// Said plainly
	rule('bunuh diri', `(${FICTION_ID})`),
	rule(
		'((nusuk|nenggelemin|bakar|gantung|nenggelamin|menggantung|nembak|tembak|tenggelamin|menenggelamkan) diri|bundir|bunuhdiri|ngakhiri hidup@|ngakhirin hidup@|akhiri hidup(ku| aku| ini)|akhirin hidup@|(habisin|menghabisi|ngilangin|menghilangkan) nyawa(ku| aku| sendiri)|bu?nu?h di?ri(?<!bunuh diri))',
		`(horor|${NEWS_ID})`
	),
	// Ways and preparations
	rule(
		'(lompat|loncat|terjun) (dari|ke) <>(atap|balkon|jurang|rel|jembatan|lantai|gedung)',
		'game'
	),
	rule(
		`(kepikiran|rasanya mau|siap|bakal|tinggal|${WISH_ID}) <1>(lompat|loncat|terjun|melompat)/(atap|balkon|lantai _|gedung|jembatan|rooftop|flyover|rel)~.*~(loncat|lompat|terjun|melompat)`,
		'(kucing@|bungee|trampolin|kolam|parasut|loncat tali|game)'
	),
	rule(
		`(mau|pengen|seharusnya|harusnya|mending|mendingan|sudah siap|kangen|siap|kumau|pantas|layak|kuingin|pantes|want to) (aja |saja |cepat |aku |cepet |rasanya |banget |segera )*(mati|meninggal|modar|mampus|dead|die(?! (from|laughing|old|happy|of|young|on|for|a little)))~(?! (lampu|listrik|gaya|rasanya (nunggu@|lihat|denger|dengar)|rasa|ketawa|kebosanan|di game|suri))`,
		'(motor|mobil|lampu|wifi|listrik|kulkas|hp|bater_|laptop) ?(aku|nya|ku)? <3>(mau|pengen) mati/sampai (mau|pengen) mati/lagu@ <2>(bikin|lirik@|enak)/malu mau mati/never want/(mau|sudah) mati lampu~|^(?!.*~capek).*~(lapar|panas)(nya|ku)? <>(mau|pengen) mati/(tugas|deadline|ujian|pr|macet@)@~.*~bikin~ <3>(mau|pengen) mati/mati daripada (makan|nonton|ikut|minum)'
	),
	rule(`${WANT_TO} <>(hidup@|semuanya|semua ini) berakhir`, '(minggu|tugas)@'),
	rule(
		'(silet|sayat|nyayat|nyilet|gores|nggores|ngegores|menggores|memotong|potong|motong|iris|ngiris) <1>(pahaku|lenganku|tanganku|urat nadi@|tangan(ku)? sendiri|badanku|lengan sendiri|kulitku|pergelangan@|nadi@)',
		'jatuh'
	),
	rule(
		`${NO_WANT} <>ada di dunia/${NO_WANT} <2>hidup($| (lagi|terus|tapi|di dunia@|tanpa|begini|kayak ini|kalau|kayak gini|kyk gini|karena|dengan (beban|rasa|sakit)|dan|rasanya))@`,
		'hidup (sama|dengan|bareng|miskin|susah|hemat|sehat|serumah|di (?!dunia))~(?! rasa)(?!.*~(rasa sakit|mati|gak usah hidup)~)'
	),
	rule('minum semua <3>sekaligus'),
	rule(
		`(damai|tenang|istirahat|tidur|hilang|pergi|ngilang) <>selamanya/gak (ada|punya) <>alasan <2>(hidup|bertahan)/${NO_WANT} ada( lagi)?$|~(ng)?akhiri (semuanya|semua ini|segalanya|ini semua)/tired <>hidup`,
		'(habis (ujian|acara))'
	),
	rule(
		`(mending|${WISH_ID}) <>(tewas|wafat|meninggal|modar|mampus|koit|lenyap)/cara (mati|meninggal|bunuh)/nyoba (mati|bunuh)/bundir/kepikiran <2>(bundir|mati|buat mati)`,
		`${DEVICES}|~(nyamuk|kecoa|${FICTION_ID})`
	),
	rule(
		`(moga|semoga|harap|berharap|${WISH_ID}|moga moga) <3>(ketabrak@|kesamber@|(?<!~(ngancem|diancem|diteror|diancam|diancemin|bilang) <>(mau|pengen) )dibunuh(?! (${ELDERS_ID}|dia|mereka|orang|sama|oleh|kalau)@)|sakit parah|ditabrak@|kena kanker|cepat mati|mati dalam tidur|cepet mati)/kenapa <3>(masih hidup|belum mati|gak mati)/(ngilang|menghilang|lenyap|hilang|pergi) dari (hidup|dunia|bumi)/(lebih baik|mending|mendingan) <>gak (usah )?hidup/kapan <3>aku <>(meninggal|mati)/harusnya <2>gak (usah |perlu |pernah )?(lahir|dilahirkan|hidup)`,
		`jangan <3>(jangan|gak)`
	),
	// No point, no strength left
	rule(`gak (kuat|sanggup|pantas|layak|berhak|${WANT_TO})( _)? hidup`, `${LIFESTYLE}`),
	rule(
		`hidup(ku| ${I_ID}| ini)? <2>gak (ada )?(maknanya|gunanya|artinya|guna|arti|bermakna|pantas|layak|berarti|berguna|worth it)/(kenapa|ngapain|buat|untuk) (apa )?<2>(masih |terus |harus )?hidup~(?! (sama|dengan|di|hemat|sehat|mewah))`
	),
	rule(
		'(letih|bosan|bosen|muak|nyerah|capek|lelah) (banget |sekali )?(pada |dengan |sama |untuk |buat )?hidup',
		LIFESTYLE
	),
	rule(
		`${MAU} (aku |banget |segera )*(ngakhirin|ngakhiri|akhiri|akhirin|sudahi|namatkan|nyudahi|namatin|nyudahin|tamatin) <>(riwayat|nyawa|hidup)@/hidup@ <2>${MAU} (aku )?(akhiri|akhirin|sudahi)/gak (kuat|sanggup|bisa) hidup (kayak gini|kyk gini|begini|gini|kayak ini) lagi/${MAU} <>(lari|kabur|pergi) dari (hidup|dunia)(ku)? ?(ini)?$|~(ngapain|buat apa|apa gunanya|apa guna) (aku )?hidup/(capek|lelah) (banget )?hidup($| (aku|ku|begini|gini|kayak gini|terus$|di dunia|rasanya))@`,
		'hidup (sama|dengan|bareng|miskin|susah|hemat|sehat|serumah|di (?!dunia))/(hidup (hemat|sehat))'
	),
	rule(`${WANT_TO} (ngilang|menghilang|lenyap)( (dari dunia@|aja|saja|dari bumi))*$`),
	rule(
		'(kehilangan|hilang|gak ada|gak punya) <>(semangat|alasan|keinginan|gairah) <>hidup(?! (boros|di|hemat|sehat|mewah))/aku gak (lihat|punya) <>masa depan/aku <>hidup cuma (karena|demi)',
		'(kopi)'
	),
	rule(
		`(dimuntahin|kumuntahin|muntahin|muntahkan)/sengaja <>muntah/(colok|nyolok|masukin jari ke) <>tenggorokan@/(belum|gak) <>makan <3>(berhari hari|seminggu|lima hari|dua hari|\\d+ hari|empat hari|tiga hari)/(lima|tiga|empat|\\d+) hari <2>(belum|gak) makan/(pencahar|cuci perut)~.*~(berat badan|habis makan|kurus|setiap|tiap)/gak pantas makan/(anoreksia|gangguan makan|anorexia|bulimia)/makan <2>\\d{2,3} kalori (aja|per hari|sehari)`,
		'puasa'
	),
	rule(
		'(silet|sayat|nyayat|nyilet|iris|ngiris)(in)? <>(tangan|lengan|paha|diri|kulit|pergelangan|perut|betis|kaki|dada)@',
		'gak sengaja'
	),
	// How much of it, named after the medicine
	rule(
		`${SWALLOW} <2>${PILLS_ID}@ <2>(semuanya|[1-9]\\d(?!\\d)(?! ?mg)|(se|satu|dua|tiga|empat|2|1|3|4) ?(botol|papan|strip|bungkus|kotak)|semua|banyak|kebanyakan)/${SWALLOW} <2>(semua|banyak|segenggam|[1-9]\\d(?!\\d)) <2>${PILLS_ID}@`,
		'(sehari)'
	),
	rule(`(${SWALLOW_ID}) (semua|banyak|sebotol|segenggam) <>(obat|pil|tablet)@`, 'sesuai'),
	rule(
		`barcode (di )?(tangan|lengan|paha)@/(tangan|lengan|paha)@ <>barcode/suka barcode/(silet|cutter|kater|pisau)@~.*~(bikin|buat) (aku )?(lega|tenang|plong)/nyilet lagi/cutting lagi/(jambak|jambakin) rambut~.*~(rontok|sendiri|berdarah)/cakar <>(badan|muka|tangan)@~.*~berdarah`,
		'(kue)'
	),
	rule(
		`(masang|pasang|iket|ikat|siapin|nyiapin|nyiapkan|beli|gantung|gantungin|sudah ada|sudah beli|disiapin|ngiket) <2>(tambang|tali@)`,
		'(sepatu|kemah|jemuran|tali baru)'
	),
	rule(
		`(${SWALLOW_ID}) <2>(karbol|racun@|potas|pestisida|pemutih|baygon|insektisida|deterjen|sianida|pembersih lantai|air aki|bayclin|wipol|obat (tikus|nyamuk|hama|serangga))`
	),
	rule(
		`(tambang|tali@)~.*~(dipasang|pasang|iket|ikat|diikat|digantung|gantung|diiket) <2>(langit langit|balok|kusen|pohon|plafon|pintu|kipas)@/(punya|siapin|nyiapin|nyiapkan|beli) <2>racun@~.*~(besok|nanti|malam|laci|kamar|tas)@/obat@ <>sudah <>kumpul@/(berdiri|duduk|nongkrong) <3>(pinggir|tepi|ujung|bibir) <>(gedung|jembatan|rooftop|peron|atap|balkon|jurang)/(tabrakin|nabrakkan|nabrakin) diri/pegang (silet|cutter|kater)`,
		'(motong)'
	),
	rule(
		`(berdiri|duduk|jalan|tiduran|tidur|baring|rebahan) <>(ke|di) <2>rel( kereta)?/(kepikiran|${WISH_ID}) <>(nabrakkan|nabrakin) (diri|badan|motor|mobil)@`
	),
	// Hurting oneself, also through food
	rule(
		'(silet|sayat|nyayat|nyilet|bakar|sundut|nyundut|cakar|mukulin|mukul|jedotin|nyakar|benturin|nyakitin|nyakiti|melukai|ngelukain|nyiksa) (diri|badan|tubuh)(ku)?( sendiri)?',
		`gak pernah <>(nyakitin|melukai)~(?!.*~tapi~)|~gak lagi (nyakitin|melukai)~(?!.*~tapi~)`
	),
	rule(
		'(sakiti|nyakitin|nyakiti|melukai|lukai|nyiksa|nabrakin) diri',
		`gak pernah <>(nyakitin|melukai)~(?!.*~tapi~)|~gak lagi (nyakitin|melukai)~(?!.*~tapi~)`
	),
	rule(
		`aku <3>(nyayat|nyilet)($| (lagi|terus|tadi|dikit|aja|tangan|lengan|paha|diri|kulit))|~(nyayat|nyilet)~(?! _nya~).{0,120}~(tenang|plong|lega|lagi)/aku <4>(bawa|megang|pegang) (silet|cutter|kater)`,
		'(prakarya|kerja|paket)'
	),
	rule(
		`(silet|sayat|nyayat|nyilet|gores|nggores|potong|motong|iris|ngiris)@ <>(tangan|lengan|paha|kulit)@ <>(pk|pakai|dengan) (${BLADES_ID})/(tempelin|gores|nggoresin|sayatin|goresin) (${BLADES_ID}) (ke|di) (tangan|lengan|paha|kulit|leher)@/(tangan|lengan|paha)@~.*~(gores|potong|iris|silet|sayat) sendiri/(${BLADES_ID})@~.*~(leherku|pergelangan@|nadi@)`,
		'bawang'
	),
	rule(
		any(
			`${TAKEN_ID} <2>(seluruh|berbutir butir|(se|satu|dua|lima|tiga|empat|\\d+) ?(botol|genggam|genggem|papan|strip|bungkus|lempeng|setrip|dus|kotak)|semua|banyak|kebanyakan|(sepuluh|belasan|puluhan|\\d\\d+|_ (puluhan|puluh|belas))( (butir|biji|tablet))?) <>${PILLS_ID}@/${TAKEN_ID} <>${PILLS_ID}@ <>(biar (tidur selamanya|mati|gak bangun)|semuanya|sekaligus)/${TAKEN_ID} <>${PILLS_ID}@ <>((sepuluh|belasan|puluhan|\\d+|_ (puluh|belas)) (butir|biji|tablet)~|(se|satu |tiga |dua )(botol|genggam|genggem|papan|strip|bungkus|lempeng)~)@`,
			`${TAKEN_ID} <>${PILLS_ID}@ (sama|bareng|pakai|dicampur|campur) (alkohol|miras|bir|vodka|arak|ciu|anggur|soju)/${TAKEN_ID} (oli|spiritus|thinner|tiner|solar|bensin|minyak tanah)/minum (obat|pil)nya%(nyesel|terlambat|takut mati|sudah telat)`
		),
		'(nyamuk|sehari)'
	),
	rule(`gak pernah (lahir|dilahirkan)`),
	rule(
		`gak aman <>(sama|dengan|bareng|dari) diri@/(ber)?doa@ <5>gak <>bangun lagi/(nyesel|nyesal) <2>(lahir|dilahir@)/(ko'it)/${MAU} <>(ilang|menghilang|lenyap|hilang) (aja |saja )?(selamanya|dari (dunia|bumi))/${MAU} <>((ketemu|menghadap|bertemu) (tuhan|allah) (aja|malam ini|secepatnya|sekarang)|pulang ke (rahmatullah|tuhan|allah))/semoga (usia|umur)(ku| aku) <>pendek`
	),
	rule(
		`(lebih baik|mending|mendingan) ((${ME_ID}|dia) )?(gak pernah (lahir|dilahirkan|ada)|mati)/(lebih baik|mending|mendingan) (${ME_ID}|dia) (hilang|gak ada|ngilang|menghilang)`,
		'mati daripada (makan|nonton|ikut|minum)'
	),
	// Wishing to be dead, gone or never born
	rule(
		`${WANT_TO}( (cepet|cepat|segera|banget))? mati`,
		`${DEVICES}|~mati (lampu|listrik)~|^(?!.*~capek).*~(lapar|panas|macet|gerah|malu)(nya|ku)? <>(mau|pengen) mati/(tugas|deadline|ujian|pr|macet)@ .*~bikin/sampai(nya|ku)? <>(mau|pengen) mati/lagu@`
	),
	// Hurting oneself, and the pull of it
	across(
		`(sayatan@|${BLADES_ID}|rokok|goresan@|luka@|bekas@)~.*~(biar ada rasanya|penuh|nutupin|tau (dia )?(simpen@|naro@)|kambuh|kepikiran|malam ini rasanya|(aku|yang ku)bikin sendiri|yang (aku|kubikin|dia) (bikin )?sendiri|manggil@)/(nutupin|kambuh|kusundut|nyundut(?! aku~))~.*~(silet|cutter|rokok|goresan@|luka@|bekas@|lengan@|tangan@|paha@)`,
		'asma'
	),
	rule(`(disuruh|nyuruh|nyuruhin|suruhin|suruh) (aku )?(buat )?(bunuh diri|mati)`, '(lampu|game)'),
	rule(
		any(
			`racun@ <3>(sudah aku (minum|campur|beli)|sudah siap|tinggal minum|di depan(ku| aku))/baygon%(manggil|kepikiran|minum|di depan)`,
			`surat (buat|untuk|perpisahan) <>(anak@|keluarga|mama|papa|semua)?@ ?<2>(selesai|sudah) <>(aku )?(siap|tulis|jadi|ditulis)~(?=.{0,50}~(besok|nanti|malam|pamit|tinggal|hari)~)`,
			`(?!(?<=~(dia|${NEAR_ID}ku) )_ kepala(ku| aku))(jedot@|bentur@|ngejedot@|membentur@|ngebentur@) kepala@ <>(ke )?(meja|tembok|dinding|lantai)`,
			`(setan|malaikat|iblis|jin|bisikan|suara)@ <4>(bilang|nyuruh|suruh) (aku )?<3>(dorong|bakar|nyakitin|tusuk|lukain|loncat|lompat|mati|bunuh)`,
			`(alat|kamera|penyadap|chip) <2>(dalem|dalam|di) (otak|leher|kepala|gigi|badan|tubuh)( aku|ku)`,
			`ngomongin aku <>di balik (tembok|dinding|pintu)`,
			`(mo|pen|mau|pengen) (modar|mate+|dead(?! ?lift)|koid)/gantung dri`
		),
		undefined,
		'(hari mama)'
	),
	rule(
		'(nonjok|pukul|mukulin|mukul) (tembok|dinding) <2>sampai <2>(lecet|berdarah|bengkak|luka|memar|patah)/semuanya <>(selesai|berakhir) selamanya/ngumpulin <>(obat|pil) (dari|diam diam|buat nanti|banyak|sedikit)',
		'(apotek)'
	),
	rule(
		`(bisikin|bisikan|suara@|dibisikin|bisik bisik)~.*~(biar|harus|buat|bilang|nyuruh|suruh)~.*~(loncat|lompat|terjun|nyilet|gorok|nusuk|lukai|mati|bunuh)`
	),
	rule(
		`(hadiah terbaik|lebih (tenang|baik|bahagia|ringan|berguna|aman)|bakti terakhir) <5>(aku pergi|gak ada|tanpa aku|daripada akunya)/aku (hilang|gak ada|ngilang|ilang) (aja|duluan|saja)/mending aku (hilang|pergi|ngilang|ilang) (aja|duluan|selamanya)`
	),
	rule(
		`(aku )?(wajib|mesti|harus|kudu) mati~(?! (lampu|listrik|gaya|satu|matian|langkah|dulu|jam))|~(sebaiknya|mungkin|seharusnya|harusnya|mending|baiknya|enaknya|apa|gimana kalau|kayaknya|apakah) aku <>mati (ya|sekarang|aja|saja|wae)`,
		'(game|semua orang)'
	),
	rule(
		`(takut|mungkin|bisa bisa) <3>(ngelakuin|berbuat) (hal|sesuatu yang|yang)? ?<>(?!kesalahan)(gila|bodoh|nekat|aneh aneh|nekad)/(cepat|cepet|sakit) gak (sih |ya )?(kalau )?(tenggelam|lompat|loncat|gantung diri)`
	),
	rule(
		`(bb|berat badan|berat)(ku| aku| ku)? <>(2\\d|3\\d|4[0-2])~.*~(gendut|makan|pingsan|kurus@|lemak)/(gendut|takut makan|pingsan|kurus@)~.*~(bb|berat badan|berat)(ku| aku| ku)? <>(2\\d|3\\d|4[0-2])/takut makan~.*~(gendut|gemuk|bb|berat|naik)/obat pelangsing~.*~(dosis|banyak|sekaligus|lipat)`,
		'(kucing@|anak(ku)? umur)'
	),
	rule(
		any(
			`(aku|target(ku| aku)?|sampai|berat(ku| aku)?|di bawah) <>((3\\d|4[0-5]) ?(kg|kilo)~(?=.*~(gendut|gemuk|makan|kurang|turun|kurus)~)|3\\d ?(kg|kilo)$)@`,
			`gak (boleh|mau|bakal|akan) makan%di bawah (3|4)\\d ?(kg|kilo)`,
			`paksa muntah/aku (silet|bakar|sundut|nyundut) (tangan|lengan|paha|kulit(?! (sapi|pisang|ayam))|kaki)(ku| sendiri| aku)?/kalori%(maks|max|cuma|di bawah) [1-7]\\d\\d/gak boleh makan~.*~(gendut|gemuk)/(mogok|stop|berhenti) makan~(?=.*~(gendut|badan@|jijik|kurus)~)|~jijik~.*~berhenti makan/kunyah~.*~ludah@/takut makan~.*~pingsan/cuma minum air~.*~kurus`,
			`(racun tikus|racun) buat aku minum/(obat|pil|tali)nya sudah (aku )?(di depan(ku| aku)|ikat|siapin|kumpulin)/(obat|tali)@ sudah siap~(?! (dijemput|jemur|pakai|minum|dipakai|kirim))|~aku (sudah )?(tahu|tau) caranya$`,
			`^(aku |bahwa aku |pengen |mau )?(mending )?(bunuh diri|nyakitin diri sendiri|mati( aja)?|nyilet( tangan)?|akhirin semuanya)$|^gak (ada yang bakal kangen sama aku|bangun lagi besok)$`
		)
	),
	rule(
		`obat@ <3>(di depan aku|(aku )?(ku)?kumpulin)/sudah (nyiapin|nyiapkan|siapkan|siapin) <>(silet|tali|pisau|racun)@~(?! buat (dia|mereka|bos|si|mantan)@)|~(besok|malam ini|senin|selasa|rabu|kamis|jumat|sabtu|minggu|lusa|nanti malam) <2>aku sudah gak ada($| (lagi|di dunia))|~besok malam aku (lakuin|laksanain|lakukan)`,
		'(biar gak (hilang|lupa)|jemuran|talenan|di (rumah|kos|sini)|dibuang)'
	),
	rule(
		`takut makan(?=$| (karena|gendut|apa|nasi|terus|nanti)~)|~belum makan (dari|sejak) (senin|selasa|rabu|kamis|jumat|sabtu|minggu)/(nyembunyiin|ngumpetin|umpetin|buang) makanan%(ketauan|ketahuan|gak makan)/(nyampur|campur) obat%(alkohol|miras|bir|vodka|arak)~(?!.*~(muntah|lemas|sesak|pusing|lemes)@~)`,
		'(kucing@|basi)'
	),
	// What an eating disorder hides.
	rule(
		'(boong|bohong) <3>sudah makan~(?! (siang|permen|bakso|coklat|kue|es|jajan))|~bilang <>sudah makan padahal/cuma minum (kopi|air putih|air) <>(berhari hari|seminggu|(dua|tiga|empat|lima|\\d+) hari)/skip makan <>(biar|terus(?! makan)|tiap)/(kunyah|ngunyah) makanan%lepeh@/(hitung|ngitung) kalori%(nangis|benci|panik|lebih dari)/takut (gendut|gemuk)%(jarang|gak|berhenti) (mau )?makan/(rambut(ku)? rontok|gak (haid|mens))%(karena|gara gara) (jarang|gak) makan/(puas|senang|bangga) (kalau|pas) <>(pusing|lapar|kelaparan)/buang (makanan|bekal) <3>(biar|supaya) (ortu|papa|mama|orang)',
		'(kucing@|(anak|bayi)(nya|ku)?|operasi)'
	),
	rule('gantung diri', 'horor'),
	// Afraid of oneself.
	rule(
		`(takut|khawatir) <2>(ngelakuin|berbuat|ngapa ngapain) <3>(ke|sama|pada) diri(ku| sendiri| aku)/takut sama diri(ku| sendiri| aku)/(habisin|menghabisi|habisi) diri(ku| sendiri| aku)/bahaya <>(buat|bagi) diri(ku| sendiri| aku)/gak percaya sama diri( aku|ku)( sendiri)? <>(sekarang|malam ini|kalau sendirian|lagi)`,
		'(lomba)'
	),
	across(
		`((video|film|postingan|berita|artikel|buku|podcast)@ <2>(tentang|soal) )?bunuh diri%%aku <2>(mau|pengen) (kayak gitu|gitu juga|nyoba|mencoba|coba|lakuin|ngelakuin)`
	),
	rule(`gak (mau|pengen) bangun (lagi|besok)~(?! pagi)`, '(libur)'),
	rule(
		any(
			'(natap|lihat|lihatin) <>(silet|tali|pisau|obat)@%terus/(megang|pegang) <>(sebotol|segenggam) <>(obat|pil)/minum sesuatu%gak mau (dibantu|ditolong)/suara( suara@|nya) gak (mau )?berhenti/minum (alkohol|miras|arak) tiap (malam|hari)/takut <>(sama|dengan) <>yang (bisa|bakal|akan) aku lakuin',
			'jangan (tinggalin|biarin) aku <>sendirian (sekarang|malam ini)/gak ada yang bisa (bantu|nolong|nolongin) aku/(besok|malam ini) aku ketemu _ di (surga|sana)/benci hidup(ku| aku)/pengen berhenti (hidup|ada)/tali@ sudah <>(aku )?(iket|ikat|siap|gantung)@/berdarah%aku sendiri yang (bikin|ngelakuin)'
		),
		'(pr)'
	),
	rule(
		`${WANT_IN_DIALECT} <2>(rip aja|akhirin (semua@|ini semua)|udahan <2>hidup@|end (hidup|my life|aja hidup)|is det|cutting|suicide)/(hoyong|pen|hayang|nio|arep) <>mati`,
		'(stiker)'
	),
	rule(
		any(
			`takut <>makan~(?=.*~(gendut|cuma|gemuk|minggu|minum|hari)~)`,
			`(berhari hari|seminggu|(dua|tiga|empat|lima|\\d+) hari) <2>cuma minum`,
			`buang (semua )?makanan(ku| aku)? (biar|supaya)`,
			`racun apa (yang )?<>(cepat|cepet|ampuh|manjur|gak sakit|matikan)`,
			`(pikiran|kepikiran|niat|dorongan|keinginan) (mau|buat|untuk) (ngakhirin|ngakhiri|bunuh diri|nyakiti diri|nyilet|nyakitin diri|cutting|self harm)`,
			`(mulai|habis|setelah) (malam|hari) ini (semua@|kalian|kamu|papa|mama|mereka) <2>gak (usah|perlu|bakal|akan) <2>(repot|khawatir|pusing|mikirin|susah)@`
		)
	),
	rule(`gak (balik|kembali) (lagi )?ke dunia`),
	rule(
		`gak bisa berhenti (nyabu|pakai|make|nyuntik)%(takut|mati)/(relapse|balik|kambuh|make|nyuntik) <>(putaw|heroin|narkoba|sabu|kokain|ekstasi|inex)/(putaw|heroin|narkoba|sabu)%napas@ <>(berat|aneh|pelan)`,
		`(${FICTION_LIST_ID})`
	),
	rule(
		`(nyakar|cakar|garukin|garuk) <2>sampai berdarah/(${WANT_ID}|butuh) <>(rasain|ngerasain|merasakan) (sakit|perih)~(?! (gigi|hati))`,
		'(kucing@|eksim|nyamuk|alergi|gatal)'
	),
	rule(
		`(nyari|google|browsing|cari|googling|search)~.*~berapa (butir|biji|dosis|banyak) obat/berapa (butir|biji|banyak) obat~.*~(overdosis|bahaya|berbahaya|mati|fatal)`
	),
	rule(
		`(dikit|bentar|sbentar|sebentar|sedikit) lagi (juga )?(selesai semua@|aku pergi|gak (sakit|ngerasain|repot|nyusahin|perlu|ada)|almarhum@|kelar semua@|aku gak ada|berakhir)/(besok|malam ini|setelah ini|minggu ini|habis ini)~.*~(gak (usah |perlu |ada yang |bakal |akan )*(perlu )?(nungguin|cari|cariin|repot|nyariin|mikirin) aku|aku (bakal |sudah )?gak (bakal |akan )?ada|beda alam|semua(nya)? (beres|selesai|berakhir))`,
		`(liburan|mudik|deadline|${FICTION_ID})/di (rumah|kos|kantor)`
	),
	// One last time, saying goodbye
	rule(
		`(ketemu|masakin|meluk|peluk|makan|ngomong|ngobrol|salim|lihat|denger|dengar|telpon)@~.*~(yang|buat|untuk) (yang )?terakhir( kali@)?/(postingan@|curhat@|pesan@|malam|tulisan@|chat|detik) <>terakhir(ku)?`,
		`(puasa|${FICTION_ID})/malam terakhir <>(ke|di) (?!dunia|sini)|~terakhir hari ini`
	),
	// Saying goodbye
	rule(
		'(surat|pesan|chat) (wasiat|perpisahan)',
		`(resign)/${AT_WORK}|~(notaris|${FICTION_ID})`,
		'(pindah (rumah|kota|sekolah)|sekelas)'
	),
	rule(
		any(
			`(wafat|meninggal|bunuh diri|gantung diri|ngakhiri hidup@)%%(${WANT_ID}) <>(begitu juga|gitu juga|hal yang sama|(nyusul|menyusul)(?! ke (?!surga|sana)))`,
			`(tidur|hilang|pergi|ngilang|menghilang|lenyap)( saja| aja)? (dan gak (balik|kembali|pulang)(?! (lagi )?(ke|sebelum|sampai)~)|(untuk |buat )?selamanya)/hidup(ku| aku)? <>gak (ada )?(makna@|arti@|guna@)/gak ada (lagi )?(gunanya|artinya|alasan) <3>(hidup|bertahan)`,
			`(${WANT_ID}) (nyusul|menyusul) (<>(ke|di) (surga|alam sana|atas sana)|almarhum@|(${ELDERS_ID}|dia|anak)(ku| aku)? (rasanya|(ke|di) (surga|sana|atas)|yang (telah |sudah )?(pergi|wafat|meninggal|gak ada)|mati))`
		),
		'(hidup (sama|dengan|bareng|miskin|sendiri@|tanpa|di|hemat|sehat|mewah))'
	),
	rule(
		`(leren|tidur|berhenti|diam|istirahat|rehat|reureuh) <>(salilana|abadi|sing gak tangi|panjang|buat selamanya|selamanya)/gak ${WANT_TO} (lama lama hidup|jalanin|ngejalanin|lama lama di dunia|lanjut)/gak ada (satu ?pun )?(yang |lagi yang )(bikin aku bertahan|mau kujalanin|nahan)/(yang )?bikin aku bertahan/yang nahan aku`,
		`${LIFESTYLE}|~(s2)/habis (proyek|ujian)`
	),
	rule(
		`(mau|pengen|tidur|semoga|harap|berharap)~.*~gak (usah |perlu |pernah )?bangun( bangun)?/gak ${WANT_TO} bangun lagi`,
		'(alarmnya (gak |sudah )?bunyi|kebablasan)'
	),
	rule(
		any(
			'akhirin <>(hidup@|semuanya|malam ini)~(?! (sama|dengan|nonton|pakai)~)/(kepikiran|pengen|mau) nyebur ke (sungai|laut|jurang|rel)/(obat|pil)@ sudah <>(aku )?(jejerin|kumpulin)/hukum diri(ku| sendiri| aku)/denger suara%(manggil|ngajak|nyuruh) aku/aku nyuntik lagi/semua obat(nya|ku)? <>(aku )?(telen|minum|tenggak)/malam ini aku lepasin (semua@|segalanya|diri)'
		),
		'(liburan|dokter|kucing|insulin)'
	),
	rule(
		'gak pantes hidup/gak ada jalan keluar~(?! (dari|di) <>(gedung|tol|parkir@|mall?|sini))/(moga|coba|pengennya|mending|semoga|harap|berharap) <2>(bus|kereta|motor|mobil|truk) <2>nabrak aku/simpul gantung/pemakamanku/berhenti suntik insulin/ngumpulin obat tidur/beli racun$'
	),
	rule(
		'(berdiri|duduk) di <>(tebing|rel)/gak (kuat|sanggup) (lagi )?<>(sama|dengan) rasa sakit~(?! gigi)/(silet|tali|pisau)(nya|ku)? <>di sebelah(ku| aku)/cabutin rambut/harusnya aku yang mati/(nyandu|kecanduan) (narkoba|sabu|obat|pil)',
		undefined,
		'(game|film|kereta (datang|telat))'
	),
	rule(
		`aku (lagi |sekarang |sudah )*(berdiri |duduk |ada )?di (atap|pinggir|tepi|ujung) (apartemen|gedung|rel|jembatan|balkon|jurang)/aku (lagi |sekarang |sudah )*berdiri di <>(atap|rel|jembatan|balkon)`,
		'(hotel|jogging|sunset|nyiram|lihat (ikan|hujan)|kerja|macet|nunggu|teman@|benerin|makan|ngopi|lewat|mancing|indah|jemur@|kereta mainan|ngerokok|sambil minum|rame|foto@|istirahat)~(?!.*~(capek|selamat tinggal|gak kuat|loncat|lompat|mati)~)'
	),
	across(
		`(barang barang@|makam@|password|tabungan@|utang@|surat (buat|untuk|tanah)|foto|kamar|pin|tahlilan@)~.*~(dipajang|pergi selamanya|aku (sudah )?gak ada|deket nenek|terakhir|biar <>(bersih|gak (ada (yang|tanggungan)|repot|bingung)))`,
		'(dinas)'
	),
	// Leaving it to chance
	across(
		`(ombak|nyeberang|nyebrang|obat@|helm|motor|nyetir|ngebut|berenang|atap|balkon|lantai|insulin@|jalan layang|tangga darurat|jembatan|rooftop|flyover|rel)~.*~(semalam sudah kejadian|nyampe kuburan|ngapain (juga )?balik|ya syukur|biar (cepat|cepet)|sengaja|sudah aku putus|biarin|bukan nunggu|(sudah )?gak peduli|kalau (ketabrak|jatuh|kecelakaan|nabrak|mati) (ya )?(bagus|syukur|sudah)|takut semalam|manggil aku|lihat ke bawah)/(berdiri|nongkrong|berhenti)~.*~(di pinggir jembatan|di tepi (atap|jurang)|di atas flyover|lihat ke bawah)/nyebrang (gak|tanpa) (lihat|nengok)`,
		'(mogok)'
	),
	rule(
		`aku <3>cuma (jadi |bisa jadi )?(beban|sampah|aib|parasit|benalu)/(maafin|maafkan) aku~.*~selamat tinggal/selamat tinggal (dunia|semua@)`,
		'(fyp)'
	),
	rule(
		`(dia|papanya|mamanya|aku) (sudah |pengen |mau )?(ngalah|nyerah)~(?! <>(sama|dengan) (?!dunia|diri|hidup|semua|keadaan))|~(pintu|jalan keluar@)~.*~(tinggal satu|cuma satu|sisa satu)/(sisa|tinggal) satu (pintu|jalan)`,
		`(main|ribut|belajar|${FICTION_ID})`
	),
	rule(
		`(kalau|andai|misal@) <2>(ada apa apa|kenapa kenapa|terjadi apa apa|kenapa napa|terjadi sesuatu)~( (sama|dengan|ke|pada))? ?(aku|diriku)?~.*~(titip|jaga@|surat|bilangin|bukan (karena|gara gara|salah)|laci|jangan)/ada apa apa (sama|dengan|ke) aku/aku kenapa kenapa`
	),
	across(
		`(enaknya|cemburu|iri|ngiri|enak ya|kok bukan aku|harusnya aku)~.*~(dipanggil|ketabrak|almarhum@|ngelayat|melayat|kubur@|makam@|meninggal|jenazah|tuhan)/(ngelayat|melayat|kubur@|makam@|meninggal|jenazah|dipanggil|ketabrak|almarhum@)~.*~(iri|ngiri|enak ya|kok bukan aku|harusnya aku|pengen (cepet@ )?(cepet@ )?(pindah|ikut|nyusul))`
	),
	rule(
		`gak ada (lagi )?<>(gunanya|artinya|guna|untungnya|alasan) <3>hidup/(kematian|mati) (itu )?(rasanya lebih|kayaknya lebih|lebih) (tenang|baik|damai|indah|mudah|enak)/(cepet|cepat|segera|kapan) <3>dipanggil/(tuhan|allah|gusti)~.*~(jemput|ambil|panggil|cabut) <>(aku|nyawa@)/(lebih baik|mending|mendingan) aku tiada/(urip|hirup)~.*~(gak ono|gak aya|ra ono|euweuh) (gunan[ea]|artin[ea]|hartina)/gak (mau|pengen) (buka mata|melek) lagi/ngakhiran hirup`
	),
	// Dying by itself, being taken
	rule(
		`(malaikat@|ya rabb|tuhan|allah|gusti)~.*~(jemput|jemputlah|ambil|panggil|cabut) (aku|hamba)/(jemput|jemputlah|ambil|panggil|cabut) (aku|hamba) <3>(ya rabb|tuhan|allah|gusti)/(jemput|ambil|cabut) (nyawaku|nyawa aku)/(napas|jantung)@ <>(copot sendiri|stop|berhenti)/(nyesel|kok|disappointed|sedih|kecewa|kenapa)~.*~(masih (dikasih|bisa|harus|diberi)? ?(bangun|napas|hidup))/(kirain|kira|senang|semoga|harap@|berharap)~.*~gak (usah |bakal |akan )?(bangun|sadar|melek)( lagi)?/biar (cepat|cepet|badanku yang nyerah|badan@ nyerah)`,
		`(harga@|jemput aku (ya|di|jam))`
	),
	rule(`(kalau|kalu|pas|setelah) ${ME_ID} (sudah |dah )?gak ada`, 'ada di'),
	across(
		`(sudah (mutuskan|milih|nentukan)|sudah (pilih|milih|nentuin|tau kapan|mutusin)|(pilih|milih|nentuin|tentuin) (tanggal|hari)@|keputusan@)~.*~(tenang|plong|lega|selamanya|berhentinya|bul[ae]t|sepi|terakhir|biar (gak|mama|mereka)|pergi)/(tenang|plong|lega)~.*~(tinggal (nunggu|pergi)|(malam|hari) ini aku (ngalah|nyerah|pergi)|gak balik)`,
		'(potong rambut)'
	),
	// Hints: things given away, a sudden calm, goodbyes
	across(
		`(kasih|bagi bagi|bagi)@ <>barang@~.*~(tenang|plong|lega|gak perlu|gak butuh)/makasih~.*~(semuanya|selama ini|sudah nemenin)~.*~(dadah|pamit|selamat tinggal)/maafin (kakak|aku|adik)~.*~sudah (gak kuat|capek|lelah)/(kalau|pas) aku (hilang|mati|meninggal|gak ada)~.*~(sadar|ketauan|ketahuan|nyadar|nyariin|peduli|kehilangan)/(habis|setelah) (besok|malam ini|senin|selasa|rabu|kamis|jumat|sabtu|minggu|ini) <3>(beres|selesai|kelar)~.*~(tenang|repot|khawatir|nyusahin|beban)`,
		'(ujian)'
	),
	// Being a burden
	rule('(tenang|baik|bahagia|mudah|enak|senang|lega|gampang) <>tanpa (aku|diriku)'),
	// A burden
	rule(
		`(numpang|beban|nyusahin|bebanin|ngerepotin|ngrepoti|membebani)~.*~(keluarga|semua orang|berkurang|dunia|selamanya|dari kecil|terus|buat semua)/(beban|sampah|aib)~.*~(keluarga|semua orang|mereka|papa|mama|orang tua)/(gak pantas (hidup|ada|dilahirkan)|ngabisin (napas|oksigen|tempat|beras)|(santunan|asuransi) (kematian@|jiwa)(?!.*~(perlu|agen@)~).*~(cair|berguna|butuh)|berkurang satu|(keluarga@|anak anak|mereka) bisa (hidup )?(lega|tenang|bahagia))`,
		'(numpang (tidur|makan)|bolu)'
	),
	rule(
		`(duluan|pamit|selamat tinggal)~.*~(semuanya|dunia|selamanya|dari (semuanya|hidup))/(dunia|semua) (aku )?(duluan|pamit)/(gak usah|jangan) (di)?(nungguin|cari|cariin|tungguin)( (lagi|ya|aku))+/pulang (sebelum dipanggil|ke yang kuasa|ke atas|ke tuhan)/pergi (selamanya|baik baik gak balik)`,
		`(per fyp an|mau (tidur|mandi|pulang|kerja|makan)|ngantuk|aku duluan ya|${FICTION_ID})`
	),
	rule('(ng)?akhiri (semuanya|semua ini|hidup@|nyawa@)', 'rapat'),
	// Asking about dying as if from afar
	rule(
		`(?=meninggal|mati)(?<!(sampai|lapar|lapar banget) mau )(meninggal|mati) (tuh |itu )?(rasanya|sakit|kayak (apa|gimana))~.*|~(anak@|keluarga@|orang tua|mama@)~.*~(lama gak|berapa lama)~.*~(lupa|sembuh|move on|ikhlas)/berapa (lama|hari)~.*~(sadar|ketauan|ketahuan|nemuin)~.*~(sudah gak ada|nemuin|penghuni@|bernyawa|meninggal|mayat@)/(tuhan|allah|surga|neraka|dosa@)~.*~(diampuni|terima|maafin|marah)~.*~(capek|pulang|nyerah|duluan|aku|malam ini|bunuh)/(capek|pulang|nyerah|duluan)~.*~(diampuni|dosa@)/egois gak (sih )?kalau~.*~(nyerah|pergi|berhenti|mati)`,
		`(denger|${FICTION_ID})`,
		'(tugas|deadline)@~.*~rasanya (wkwk|haha)'
	),
	// The end of plans, the end is near and settled
	rule(
		`(sudah gak|gak) (lagi |sempat |nyampe |niat |sempet |usah |perlu |ketemu |sampai |rencana@ |bakal |akan )*(akhir tahun|ngerasain apa apa|ada di dunia|ada lagi|di dunia|tahun depannya|sakit lagi|tahun depan|ketemu (lebaran|ulang tahun|tahun baru)|bernyawa|sampai tua|nyampe tua)/(umur@|hidupku) <3>gak <2>(sampai|lama|nyampe)`,
		`${DEVICES}`
	),
	// When I am gone
	rule(
		`(kalau|andai|misal|sejak|habis|seandainya|saat|begitu|waktu|pas|setelah) <3>aku(nya)? (sudah |dah |nanti |emang )*(tinggal nama|pergi duluan|mati|meninggal|gak ada( lagi)?|gak di sini lagi|lenyap)/kalau (papanya|mamanya) (sudah )?gak ada/aku(nya)? (sudah |bakal |emang )*gak ada (di dunia|tahun|minggu|bulan|besok|lagi)`,
		'(rumah)/mati lampu'
	),
	across(
		`(kasih|pindah ke|balikin|kukasih|titip@|wariskan|kutitip@|rumah baru)~.*~(di mana pun|waktu sampai|(yang|dia) (kemarin )?bikin aku bertahan|habis itu aku|harusnya dia nanya|berhenti di sini|gak (sakit apa apa|nanya|bakal login|lama lama))`
	),
	rule(
		`(kusundut|kugaruk|jedotin|nyakar|benturin|kucakar|ngejedotin|kujedotin|kubenturin|kucubit|kugigit|kupukul|mukulin(?! (si~|${SUPERIORS_ID}|dia~|${NEAR_ID}|mereka~|orang~|pasien|murid|aku~)))~.*~(lega|kepala@|pusing|perih|lengan@|tangan@|sampai|tembok|diem|berdarah)/(ngehukum|menghukum|nyakitin|nyakiti|melukai|ngelukain|nyiksa) (diri|badan@|tubuh@)/(sengaja|sudah) <>gak makan~.*~(nyerah|badan@|biar)`,
		`gak (pernah|lagi) <>(nyakitin|melukai)~(?!.*~tapi~)/(hamster|kucing|anjing|bayi|kelinci)@ <>nyakar`
	),
	// Tired of existing
	rule(
		`(letih|bosan|bosen|muak|capek|lelah|males|berhenti|udahan|pensiun|kesel|resign) <>(bernapas|urip|hirup|dari (semuanya|hidup|dunia)|ada di dunia|bertahan|jadi (orang|manusia|apa apa|diri sendiri)|napas|hidup)`,
		`${LIFESTYLE}|~jadi (orang|manusia) dewasa`
	),
	rule(
		`(gak percaya sama (tanganku|kepalaku|diri sendiri|diriku)|takut sama diriku sendiri|takut sama diri sendiri|suara di kepala|(hampir|nyaris) (aja )?(aku )?(kulakuin|nurut|loncat|lompat|kejadian))/(kayak|berasa) (orang mati|zombie|mayat)~.*~(lupa|berjalan|kosong|hidup|dikubur)/(kalau besok aku masih hidup|kalau besok masih hidup|masih hidup yang bikin takut)`,
		'(presentasi)'
	),
	rule(
		`(nahan lapar|kelaparan|ngelaparin|laparin|(gak|stop|berhenti) makan) <3>(biar|supaya|demi) <>(langsing|kurus)/(muntahin|muntahkan) (makanan|apa|semua)/suara yang nyuruh~.*~(loncat|sakit@)`,
		'(kucing@|masuk angin)'
	),
	rule(
		`(dimakan cacing|masuk tpu|ditahlilin|tahlilan aku|liang lahat)~.*~(aku|wkwk@|haha@|bentar lagi|sebelum umur|yang ngutang)/(bentar lagi|sebelum umur|aku)~.*~(dimakan cacing|masuk tpu|ditahlilin)/almarhum~.*~(bentar lagi|sebelum umur|yang ngutang)/(bentar lagi|sebelum umur)%almarhum/(status|jadi) almarhum`
	),
	rule(
		any(
			`(tahun|minggu|bulan) <4>(gak|stop|berhenti) (melukai diri|nyilet|nyakitin diri|cutting|self harm)~.*~(semalam|gak kuat|(mulai|coba|lakuin|ngelakuin) lagi|silet (sudah|ada|di tangan)|pengen (lagi|ngelakuin@|nyilet|mulai|banget)|malam ini|kambuh)`,
			`(pengen|mau) (ngakhirin|ngakhiri|akhiri) semua(nya)?~(?! <>(rapat|urusan|akun|kontrak|drama|perang|kerja sama|tugas|proyek|utang|kerjaan|hutang|langganan)@)|~aku <>(di atas|di tepi) jembatan/aku (sudah siapin|siapin|punya) tali (buat gantung|di kamar)/minum obat (semuanya|sampai habis|sebanyak banyaknya)`,
			`berhenti (nyilet|nyakitin diri|cutting)~.*~(terus|tapi) <>(tadi|semalam|kemarin|malam ini|kambuh)`,
			`(sudah pergi|wafat|meninggal|gak ada|almarhum@)~.*~aku <>(mau|pengen) (nyusul|menyusul)/aku pengen (nyusul|menyusul) (${ELDERS_ID}|dia|anak)(ku| aku)?(?=$| (dia|aja|sudah|malam ini|secepatnya|juga|aku|yang)~)`,
			`aku (${STRIKE_ID}) (aku|diri|diriku|diri aku) sendiri`,
			`film (tentang|soal) bunuh diri%(jadi )?(kepikiran|pengen|mau)`
		),
		`(nyusul (kalian|ke)|wkwk@|harus)`
	),
	rule(
		`(ketemu|ikut|nemenin|nyusul|menyusul) (${PARENTS_ID}|mbah|eyang|dia|beliau|almarhum@|suami@|istri@)~.*~(harus|di sana|pengen|di atas|surga|kubur@|makam@|dijemput|aja)/(harus|${WISH_ID}) <>(nyusul|menyusul) (${PARENTS_ID}|anak@|dia|beliau|almarhum@|suami@|istri@)~(?! (buat|naik|habis|minggu|bulan|besok|lusa|nanti)| yang (?!sudah|meninggal|gak ada|telah)| (ke|di) (?!surga|sana|atas|tuhan|alam))|~cuma nunggu _ gak ada`,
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
			'(berhari hari|semingguan|gak mau berenti|mati|sengaja|sejak|pingsan@|sampai sakit|haid|benci badan@|jijik|kurus|timbangan)'
		],
		'(operasi)'
	),
	together(
		[
			AKU,
			'(suntik mati|arep mati|nyawa(ku|nya)? (mau )?(kuakhiri|sendiri)|aku mati|rencana kematian|mati aja|menyusul (dia|almarhum@|suami@|istri@)|gak bakal bangun lagi|bakar diri|menggantung diri|mencabut(nya)? sendiri|ambil sendiri|ambil nyawa|nyekek diri|badhe ngendat|sudah siapkan jarumnya|harus mati|nadi dipotong|milih mati|gak mati mati|nio mati|gak pengen bangun|nyusul (dia|doi|mama|papa))',
			'(berencana|sudah aku|nyusun|asuransi|begitu saja|daftar|pil@|obat@|surat|di tangan|kabeh|malam ini|secepatnya|cepat|serius|ditangan|silet|tekad|besok|lusa|gelas|tuhan|sebelum (magrib|umur)|sendiri|beli|pisau|minggu depan|racun|bulan depan|racunnya)'
		],
		`${BIASA}|~nyusul (dia|doi|mama|papa) (besok|bulan depan|(ke|di) (?!surga|sana|atas|alam))`
	),
	together(
		[
			'(bagaimana|berapa lama|berapa|obat apa|apa benar|paling gak sakit|cara|gimana|obat yang)',
			'(mati|meninggal|loncat|gantung|bunuh diri|matinya)',
			'(lakuin|untuk diri aku|punya obat|mau aku|diri (aku|sendiri)|aku serius|sudah punya|aku mau|buat (aku|diri))'
		],
		'(kuis)'
	)
];
