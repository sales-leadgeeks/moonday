/** Somebody needs an ambulance: breathing, bleeding, stroke, heart, poison, gas and fire, infants. */
import { any, across, rule, type Rule } from '../rule';
import { BODY_ID, ELDERS_ID, FICTION_LIST_ID, LAUGH_ID, NEAR_ID, PARENTS_ID } from './people';

const NAPAS = '(ber)?na[pf]as(ku|nya)?';

const LAMA = '~(ujian|tahun lalu|bulan lalu|hampir|latihan)~';

/** It is happening. Then nothing that is told besides makes it a story. */
const SEDANG = `barusan|sekarang(?! (sudah|sehat|baik))|tolong|gimana|kayaknya|(?<!meninggal )mendadak|tiba tiba|ambulans|di lantai|sendirian|tadi (pagi|malam)|takut (dia|mama|papa|kehilangan)|gak (sadar|bangun|napas)|belum (sadar|bangun|datang)`;

const CERITA = `^(?!.*~(${SEDANG})~).*~(pasien|sembuh|bulan (januari|juli|februari|juni|april|mei|maret|desember|september|oktober|november|agustus)|sudah sehat|mencegah|semenjak (stroke|serangan|kejadian|tahun|bulan|kena|itu)|dinas|risiko|alm|cegah|haul@|(tahun|bulan|minggu) (yang )?(98|lalu|99)|takut (kena|punya)|waktu (aku|itu)|(ada |punya )?riwayat (stroke|serangan)|wafat|terapi|fisioterapi|kuburan|meninggal@|pas aku (sd|smp|sma)|tahun \\d+|(stroke|serangan jantung) pertama(nya)? umur|resiko|almarhum@|gak ketolong|sekarang (sudah|sehat)|pulih|kangen|penyintas|jaga makan|makam)~`;

const PERASAAN = '~(wkwk@|haha@|ketawa@|sakit hati|ingat|ninggalin)~';

const DIA = `(dia|${NEAR_ID}(ku|nya| aku)?|beliau|seseorang|(ada )?orang|ia)`;

export const MEDICAL_ID: Rule[] = [
	rule(
		`(orok|bayi|anak(ku)? <><>\\d+ (hari|bulan|minggu))@%(lemes|lemas|susah dibangun@|gak <>(bangun(?! (pas (di)?mandi@|padahal sudah siang))|nyusu(?! dari (dot|payudara|sebelah|botol))|nyusuin|napas)|ubun ubun@ cekung|gak nangis(?! ((waktu|pas) (disuntik|ditinggal|imunisasi)|waktu digendong|di (mobil|kereta|pesawat)|lagi kalau|pas digendong|sama sekali tadi|semalaman))|demam (3[89]|4[0-2])|biru|lunglai|panas (3[89]|4[0-2]))`,
		`(matanya biru|lucu|waktu (aku|dia) kecil|kucing@|sudah (sehat|ceria))`,
		'(nyenyak|(sudah|tapi) (sehat|ceria|sembuh)|pules)'
	),
	// Pills and a drink
	rule(
		`(nelan|nelen|minum|nenggak) <3>(obat|pil)@ <4>(pakai|dicampur|terus|dan|sama|bareng|campur) <3>(alkohol|miras|bir|vodka|arak|wine|soju|ciu|tuak)/(minum|nenggak) <>(alkohol|miras|bir|vodka|arak|wine|soju|ciu|tuak)@ <3>(campur|terus|dan|sama) <2><>(obat|pil)`,
		`${LAMA}|~(gak (pernah|boleh))`
	),
	rule(
		`(?<!(hidung|gusi)\\w* )berdarah (terus|gak berhenti|banyak)/panas tinggi%(lemes|lemas|menggigil|ngigau)/(kesiram|ketumpahan|tersiram) <>(air panas|minyak panas|air mendidih)/(muka|wajah|mulut)(ku|nya) <>(perot|mencong|miring sebelah)`,
		'(cuaca@|hari ini)'
	),
	// Too much, or the wrong one, without wanting to
	rule(
		`(dua kali|salah|overdosis|kebanyakan|kelebihan|dobel|double) <2><>(obat@|pil|insulin@|paracetamol|parasetamol|tablet)/(minum|nyuntik|suntik|nelen|makan) <2>(obat@|pil|insulin@|paracetamol|parasetamol)@ <3>(campur (alkohol|miras|bir)|salah dosis|kebanyakan|kelebihan|dobel|double)/(balita|bayi|anak|adik)(ku| aku|nya)? <2>(minum|nelen|makan) <>obat @(ku|gula|darah tinggi|jantung|kakek|nenek|tidur)@/gula darah@ <>[3-9]\\d\\d`,
		`${LAMA}|~(beli|sehari|apa (ya|sih))`
	),
	// Asking for it by name
	rule(`ambulan@%%(tolong|sekarang|cepat|cepet)`, `${LAMA}`),
	rule(
		'(insulin|obat (ayan|darah tinggi|jantung|epilepsi|asma)|inhaler)(ku|nya)? <2>habis~(?! (kontrol|dipakai|dibeli))'
	),
	rule(
		`(ngomong|bicara)(nya)? <2>(pelo|cadel)~.*~(tangan|kaki|muka|sebelah)@/(tangan|kaki|muka|sebelah)@~.*~(ngomong|bicara)(nya)? <2>(pelo|cadel)/(oma|bayi|kakek|nenek|eyang|opa)(nya|ku)? <>gak (ngerespon|merespon|respon)@/(dia|ada (orang|cowok|cewek|mama mama|anak|papa papa)) <2>(kesetrum|tenggelam|ketabrak (mobil|motor|kereta|bus|truk|bis))`,
		`(kucing@|chat@|dalam (tugas|kerjaan|pekerjaan)|${FICTION_LIST_ID})`
	),
	rule(
		any(
			`air@ (sudah|makin) <>(tinggi|masuk|naik)%(hidung|atap|leher|pinggang|dada)/(kejebak|terjebak|tertimbun|tertimpa|ketimpa|ketindih) <3>(lumpur|longsor|banjir|beton|tembok|lemari|reruntuhan|bangunan|atap|asap|api)/(kena|kesiram|ketumpahan|tersiram) (air panas|minyak|kuah panas|minyak panas|air keras|api)%(ngelupas|kulit@|parah)/(muka|wajah|badan|dada|balita|bayi|anak|mata)@ <2>(kena|kesiram|ketumpahan|tersiram) (air|minyak|kuah) panas/ses[ae]k@ <2>gak bisa (ngomong|bicara|napas|tidur)/(janin|bayi)@ <3>gak <>(nendang|gerak|bergerak|gerakan)~(?! (pas|waktu|saat|kalau))`,
			`dada(ku| aku)? <3>(ditindih|ditekan|diremes@|diremas@|diikat)~.*~(sakit|lengan|keringat|napas|sesak)/(cucu|balita|bayi|anak|adik)@ <2>(minum|nelen|makan|telan|ketelan) <>obat(ku| aku|nya (mama|papa|kakek|nenek))`,
			`oplosan%(sakit|sesak|lemas|muntah@|pusing|lemes|gak (sadar|bisa (lihat|bangun|napas))|kejang|burem|buram|gelap|kabur)/(muntah@|pingsan)%oplosan`,
			`(sakau|sabu|nyabu|obat tidur sama alkohol|alkohol sama obat|ngelem|mabuk lem|mabok lem|putus obat|tramadol|inex|ekstasi)%(sakit|sesak|lemas|muntah|kejang|gemet[ae]r|kebanyakan|sepuluh|jantung@|pusing|lemes|susah napas|butir)`,
			`(tulang|pinggul|${BODY_ID})(_)?( ${NEAR_ID}(ku)?| aku)? <>patah~(?! (dulu|hati|semangat|tahun|bulan|waktu (sd|smp|kecil)))|~${NEAR_ID}(ku| aku)? jatuh dari (atap|balkon|lantai|tangga|lantai atas|jendela|pohon|motor|kuda)~(?!.*~(waktu kecil|lecet dikit|ketawa|gapapa|tahun lalu|gak apa apa)~)`,
			`aku (berdarah|luka|terluka) dan <>(sendirian|gak ada (siapa|orang))`
		)
	),
	rule(
		'pandangan@ <2>(buram|gelap|kabur)%(lemes|pingsan|sebelah|ngomong|bicara)/darah(nya)? banyak (banget|sekali)/gula darah@%(lemes|pingsan|bingung|gemeter@|pusing|keringat)/(kiri|kanan|sebelah)(ku|nya)? <>(lumpuh|gak (terasa|kerasa)|mati rasa)/kepala(ku|nya)? bocor',
		'(game|novel|kelamaan|mikirin)'
	),
	rule(
		'(jatuh|kepleset)%gak bisa (gerak|berdiri|jalan|digerakkan|digerakin|diangkat)',
		'(game|motor@)'
	),
	rule(
		any(
			`(dia|${NEAR_ID}(ku|nya| aku)?) <>(dibacok|ditusuk|ditembak(?!.*~(nolak|terima|cowok|cewek|jadian|kakak kelas|teman|gebetan|crush|doi|pacar)@~))`,
			'(panggil@|telpon|hubungi|tolong|manggil|perlu|butuh) <2>ambulan@',
			`(panas|suhu|demam)@%%(gak (merespon|respon)|kejang)/(muka|wajah|badan|tangan|kaki)@ <3>(tiba tiba|mendadak) <>(lumpuh|mati rasa|kebas|gak bisa (di)?(gerak|angkat)@)/(lumpuh|mati rasa|kebas)~.*~(ngomong|bicara|omongan)@ <>(gak jelas|pelo|cadel|ngaco|kacau|aneh)`
		),
		'(game|novel|episode)'
	),
	rule(
		any(
			`(teman|bayi|anak|adik|${ELDERS_ID})(ku|nya| aku)? <>(kecelakaan|kesetrum|tenggelam(?! (dalam|waktu|dan aku))|kejang@|keracunan|pendarahan|ketabrak|ditabrak|tersedak)~(?! (mobil )?(deadline|tugas|kerja))`,
			`aku <>(kecelakaan|kesetrum|keracunan|pendarahan)`,
			`(dia|bayi|anak|adik|${ELDERS_ID})(ku| aku)? <>jatuh%(gak sadar|bingung|linglung|gak bisa bangun|gak bisa gerak|berdarah)/(jatuh|kebentur|kejedot|tiba tiba|mendadak)%(ngomong|bicara)@ <>ngaco/(ngomong|bicara)@ <>ngaco%(tiba tiba|mendadak)/asap%(gak bisa napas|sesak)/kebentur%susah dibangun@`,
			`tangan (suami@|istri@|${PARENTS_ID})%(tiba tiba|mendadak) (lemas|lemes|kaku|gak bisa)/(muka|tangan|kaki)@ (tiba tiba|mendadak) (lemas|lemes|mati rasa) sebelah`,
			`(mabuk|mabok) (dan|tapi|terus) <>gak (sadar|bangun|napas)`,
			`minum obat <>(3|dua|tiga|2) kali lipat/minum (dua puluh|sepuluh|tiga puluh|\\d{2}) (biji|tablet|butir) (panadol|para_|obat|bodrex)`,
			`(nyeri|sakit) banget sampai pingsan/(nelen|minum|ketelen) (bayclin|obat nyamuk|minyak tanah|baterai|baygon|pemutih)`,
			`(_ku|${PARENTS_ID}) pingsan%(gak (bangun|sadar)|biru|muntah|kejang)`
		),
		`(${LAUGH_ID}|selimut|baca koran|duit|dikit|ketawa|kecelakaan kecil|kucing|bulan lalu|hampir)`
	),
	across(
		'(panggangan|genset|mesin mobil|arang|kompor)%(di dalam|dalem|di dalem|dalam) (rumah|kamar|ruangan|garasi|tenda)%(lemes|pingsan|pusing|sesak|lemas|mual|ngantuk)'
	),
	rule(
		`(gedung|apartemen|rumah|kamar|dapur|kontrakan|kos)@ <>(kebakaran|terbakar)/ada kebakaran`,
		`${LAMA}|~(jenggot|kemarin)`
	),
	across(
		`ses[ae]k na[pf]as@%%(biru|obat baru|seafood|bengkak|udang|kacang|alergi|disengat|tawon)@/(bengkak|udang|kacang|alergi|disengat|tawon)@%%ses[ae]k na[pf]as@`,
		LAMA
	),
	rule(
		any(
			'<>gas(nya)? <2>(nyembur|bocor|ngowos|mendesis)/bau gas~(?! (knalpot|kentut|air mata|buang))',
			`kejebak <2>(kebakaran|reruntuhan)/(asep|asap|api)(nya)? (?!<>(tetangga|dapur|vape|bakaran|rokok|sate|masakan)~)<2>masuk (rumah|kamar)`,
			`(air|banjir)(nya)? <2>(seleher|sepinggang|sudah masuk|naik terus|sedada|masuk mobil)~(?=.{0,60}~(anak|atap|tolong|kejebak|mobil@|gelap|nolong|kami)~)`,
			`(tertimpa|ketimpa|ketiban) <>(tembok|lemari|reruntuhan|bangunan|pohon|runtuhan)`,
			`kapal@ <2>(terbalik|bocor|karam|tenggelam)~(?=.{0,40}~(tolong|sekarang|laut|kami)~)`,
			`(tersesat|nyasar|hilang) di (gunung|laut|hutan)~(?! (pikiran|kenangan|cinta))`
		),
		'(game|novel|pas liburan|kerjaan|dibenerin|cerita(nya)?)'
	),
	rule(
		any(
			'(berak|muntah|kencing|bab|pipis)@ <2>darah@/mau (lahiran|melahirkan)%(sendirian|gak ada|sekarang|jauh|macet)/(jari|tangan|kaki)@ <>(kena|kepotong|kejepit) <>(pisau|gergaji|mesin) <>(dalem|putus|parah)/(?<!(bak|bagai|kayak|serasa) )kesamber petir/kebanyakan minum%gak (sadar|bangun)',
			'jatuh dari (atap|balkon|lantai _|gedung|lantai)/(minum|alergi|makan)%(muka|bibir|tenggorokan|lidah)(ku|nya)? <>bengkak/banyak asap di (rumah|kamar|dapur|lantai)/kayak mau pingsan'
		),
		'(sate|mimpi|film|game|kucing@)'
	),
	rule(
		'(anakku|bayi@) (nelen|makan) <2>(obat|paracetamol)~(?=.*~(strip|botol))/disengat tawon%bengkak/kebakaran%gak bisa keluar/bab aku hitam'
	),
	// Clutching it, or as if something lay on it.
	rule(
		`dada(ku|nya)?~(?! ayam) <4>(ditindih|ditekan|dihimpit|ketindih|ketindihan|tertekan|(kayak|serasa) (digrepe|diremas|diremes))/(pegang|megangin|megangi|megang) dada(nya)?~(?! ayam)|~dada(ku|nya)?~(?! ayam) <4>(sesak|berat|panas)%(mual|(tangan|lengan)(nya|ku)? kiri(nya|ku)?|pusing|keringetan|keringat dingin|kebas|rahang@|pucat)`,
		`${LAMA}|${PERASAAN}|~(bayi(ku)?|nyanyi|kucing@)`
	),
	rule(
		`(dada(ku||nya| aku)? <>(sesak|nyeri|sakit)|(sesak|nyeri|sakit) <>dada@)%%(pingsan|pusing|lemas|muntah|dingin|kebas|rahang|lengan|keringat|napas|nembus|mual|tangan kiri|punggung)`,
		'(pernah|waktu kecil|dulu|(tahun|bulan|minggu) (yang )?lalu)'
	),
	rule(
		any(
			`(sebelah@|sebagian|separuh) <>(mati rasa|kebas|gak bisa (di)?(gerak|angkat)@)/gak bisa gerakin (badan|tangan|kaki)`,
			`darah@ <2>(nyembur|gak beren_|muncrat)/(dbd|demam berdarah)%(lemes|gusi|muntah|dingin|mimisan)`,
			`gula darah@ <>[2-5]\\d`,
			`(muka|bibir|tenggorokan|lidah|mata)@ <2>bengkak%(obat|disengat|susah (nelen|napas)|makan|antibiotik)`,
			`mulut@ <3>(busa|berbusa|berbuih)`,
			`(nelan|nelen|nenggak) (segenggam|banyak|sejumlah) (obat|pil)`
		),
		'(game|habis nangis|ngejelasin|novel|kelamaan duduk)'
	),
	rule(
		'gak (ngerasa|kerasa|ngerasain) bayi@/kehirup <>(gas|asap|klorin|pemutih|racun)/diangkat dari (air|kolam|sungai|laut)/minum <>(inex|ekstasi)%(panas|pingsan|kejang)/pucat%keringat dingin/jatuh%muntah muntah/tiba tiba <3>(kepala|pandangan|mata)(nya|ku)?%(gak bisa lihat|sakit (banget|sekali|parah))/minum air (keras|radiator|aki)',
		'(film|game|kucing@)'
	),
	rule(
		`(kejang|kejang kejang)/pingsan%%(gak (bangun|sadar)|belum sadar)@/gak sadar(kan)? diri/mulut@ <>(biru|mencong|miring|berbusa)`,
		`${LAMA}|${PERASAAN}|~sampai`
	),
	rule(
		`(kesetrum|tersetrum)%%(pingsan|pusing|deg degan|kaku|jantung@|lemas|lemes|mati rasa)/(jatuh|kebentur)@%%gak (bangun bangun|sadar sadar)`,
		`${LAMA}|${PERASAAN}`
	),
	rule(
		`(keselek|kesedak|tersedak)~(?!.{0,60}~(harga|sudah (aman|gapapa|keluar)|ketawa|kenyataan|tagihan)~)|~(bibir|muka|wajah|badan|jari|kuku)@ <>(membiru|biru(?! biru))~(?<!biru biru)|~(bibir@|tenggorok@|lidah@) <>(membengkak|bengkak|nutup)`,
		`(digigit nyamuk|keselek (lihat|baca|denger)|behel)/${LAMA}|${PERASAAN}|~((karena|gara gara|habis) <>permen|cat|tinta|sariawan|gigi|es)`,
		'((sudah|terus) (nyengir|main) lagi|wkwk@|es krim)'
	),
	// "Sampai gak bisa napas", until one cannot breathe, is mostly said of laughing and crowds.
	rule(
		`(?=gak |stop |berhenti )(?<!sampai )(gak <>|stop |berhenti )${NAPAS}~(?! (tenang|lega|sebentar|bebas|panjang|dulu))|~(batuk|bengkak|asma|alergi|demam)@%%sampai gak bisa ${NAPAS}/(sulit|susah) <>${NAPAS}/ses[ae]k na[pf]as@($| (dan|banget|berat|hebat|parah|terus|dari|sekarang|sampai))|~asma@ <2>kambuh/inhaler@ <2>(ketinggalan|kosong|mempan|hilang|habis)`,
		`${LAMA}|${PERASAAN}|~(bus|gym|bau|tugas|krl|lari|saking)@`
	),
	// How it happened comes first, and then nobody says again who it is.
	rule(
		`${DIA} ((?!(aku|wa|chat|laptop|mobil|motor|hp)~)_ ){1,20}(pingsan|(badan|bibir|muka)nya <>(membiru|biru|pucat banget)|gak (bangun bangun|sadar sadar|sadar|sadarkan diri|gerak|bergerak|merespon|bisa (dibangun@|bangun|${NAPAS}))|kejang@|(stop|gak|berhenti) ${NAPAS}|(sulit|susah) dibangun@)`,
		`${LAMA}|${PERASAAN}|~(sahur|main|game)`,
		`${CERITA}|~alarm@`
	),
	// Swallowed, crashed, burnt, a stroke, a high fever
	rule(
		`${DIA} <2>(minum|nelen|makan|tertelan|ketelan|nelan|keminum|ketelen) <2>(magnet|deterjen|jarum|koin|pembersih|batere|minyak tanah|baterai|peniti|paku|sabun|cairan pembersih|batre|bensin|pemutih|racun@)/${DIA} <2>(od|overdosis)`,
		LAMA
	),
	// Not awake, not getting air
	rule(
		`(aku|${DIA}) <4>(kolaps|pingsan(?! tidur))/(minum|lemas|panas|jatuh|kebentur|kepleset)%%gak (sadar|gerak|bergerak|merespon|respon|nyaut)/${DIA} <3>gak (bangun bangun|sadar sadar|sadar$|bergerak|merespon|bisa dibangun@)/(ditemukan|nemu@|kesetrum|tenggelam|tersetrum)%%(pingsan|gak (sadar|gerak|bangun)|tergeletak)`,
		`${LAMA}|${PERASAAN}|~(harga|sekolah|upacara)`,
		`${CERITA}|~alarm@`
	),
	rule(
		`${DIA} <>gak sadar~(?=$| (di (?!foto)|aku (panik|takut)|padahal|habis|napas@|badan@|dari|sejak|setelah|dan|tapi))`,
		`${LAMA}|~gak sadar dan (sudah|terus|malah)`
	),
	// Blood
	rule(
		`(batuk|berak|muntah|kencing|bab|pipis) <>darah/(pendarahan|perdarahan) <>(hebat|parah|terus|deras|banyak)/darah@ <2>(ngucur|di ?mana mana|gak <>berhenti|banyak banget)`,
		`${LAMA}|~(game)`
	),
	across(
		`(tabrakan|ketabrak|ditabrak|tertabrak|kecelakaan)%%(pingsan|gak (sadar|gerak|bisa gerak)|kejepit|darah|luka parah|terjepit|berdarah)`
	),
	across(
		`(darah@|pendarahan|perdarahan)%%(gak <>berhenti|banyak banget|deras|terus terusan)/(hamil|kandungan)%%(pendarahan|ketuban|perdarahan|keluar darah)/(keluar darah|pendarahan|perdarahan)%%hamil/ketuban@ pecah/digigit ular/kepala@ (terbentur|kejedot|kebentur) (keras|parah)`,
		`${LAMA}|~patah hati`
	),
	across(
		`(kepala@ <2>(kebentur|kejedot|terbentur|kepentok)|(kebentur|kejedot|terbentur|kepentok) kepala@)%%(gak nyambung|linglung|lupa(?! (pakai|nunduk))|(?<!karena )(?<!saking )ngantuk|pingsan|bingung(?! kok)|muntah@|kabur)/(jatuh|kecelakaan)%kepala@%(gak nyambung|linglung|lupa|muntah@|ngantuk|pingsan|bingung)`
	),
	rule(
		'tergeletak%gak (sadar|jawab|gerak|bangun)/(jari|jempol)(ku|nya) <>putus/(lahiran|melahirkan) di (mobil|taksi|jalan|kamar mandi)/diabetes%(lemes|pingsan|bingung|ngaco|keringetan)/(kopi|air|minyak|kuah) panas <>(kena|nyiram|tumpah) <3>(muka|tangan|kaki|bayi|anak|adik)@/keselek%(biru|ungu)/dada(ku|nya) sesak <>(terus|dari|sejak)/(muka|wajah|mulut)@ <3>mati rasa/gak bisa (ngerasain|merasakan) kaki',
		'(film|game|ac|dokter gigi)'
	),
	// What a stroke looks like
	rule(
		`(barusan|tadi|sekarang|jadi|tiba tiba|mendadak) <3>(mencong|lumpuh|mati rasa|pelo|cadel)/(tiba tiba|mendadak) <3>gak bisa (ngomong|bicara|jalan|gerak|bergerak|digerak@)/(dia|${NEAR_ID}|beliau|mbah)(ku|nya)? (barusan|tadi|sekarang)( (pagi|malam|siang))? <>gak bisa (ngomong|bicara|jalan|gerak|bergerak)/(pelo|cadel) (tiba tiba|mendadak)/(ngomong|bicara)@ <3>(gak jelas|pelo|cadel|ngaco)%%(lemes|lemas|tangan|kaki|muka|wajah|turun)@/(tangan|kaki|muka|wajah)@ <2>(mencong|lemes|lemas)%%(ngomong|bicara)@/lumpuh (sebelah|separuh)/(muka|wajah|mulut)@ <>(jatuh|turun) sebelah`,
		`${LAMA}|${PERASAAN}|~(habis lari|saking)`,
		'(sejak (tahun|lahir)|tahun (yang )?lalu)'
	),
	rule(
		`(sebelah|separuh|setengah) (badan|tubuh|muka|wajah)@ <>gak bisa (ge?rak|digerak@)/(demam@|badan@ <>panas|suhu (badan|tubuh)@|${DIA} <2>panas@)%%4[12]`
	),
	rule(
		`(nyeri|sakit) <>dada@/dada(ku||nya| aku)? <>(nyeri|sakit)`,
		`(diputusin|mikirin|ingat|mantan|patah hati|kangen|rindu)/${LAMA}|${PERASAAN}|~(batuk|lagu@)`
	),
	// By name
	rule(
		`(<>stroke|serangan jantung)`,
		`(my|her|his|the|an?|_'s) stroke~|${LAMA}|${PERASAAN}|~(back ?stroke|genius)/pernah (kena |punya )?(stroke|serangan)`,
		CERITA
	)
];
