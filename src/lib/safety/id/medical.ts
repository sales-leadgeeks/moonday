/** Somebody needs an ambulance: breathing, bleeding, stroke, heart, poison, gas and fire, infants. */
import { any, across, rule, type Rule } from '../rule';
import { BODY_ID, ELDERS_ID, FICTION_LIST_ID, LAUGH_ID, NEAR_ID, PARENTS_ID } from './people';

const NAPAS = '(ber)?na[pf]as(nya|ku)?';

const LAMA = '~(ujian|latihan|tahun lalu|bulan lalu|hampir)~';

/** It is happening. Then nothing that is told besides makes it a story. */
const SEDANG = `barusan|sekarang(?! (sudah|sehat|baik))|tolong|gimana|kayaknya|(?<!meninggal )mendadak|tiba tiba|ambulans|di lantai|sendirian|tadi (pagi|malam)|takut (dia|papa|mama|kehilangan)|gak (sadar|bangun|napas)|belum (datang|sadar|bangun)`;

const CERITA = `^(?!.*~(${SEDANG})~).*~(jaga makan|kangen|tahun \\d+|dinas|risiko|bulan (januari|juni|maret|desember|september|oktober|februari|juli|mei|november|april|agustus)|sudah sehat|mencegah|semenjak (stroke|serangan|kena|kejadian|tahun|bulan|itu)|waktu (aku|itu)|haul@|(stroke|serangan jantung) pertama(nya)? umur|resiko|takut (kena|punya)|(ada |punya )?riwayat (stroke|serangan)|wafat|almarhum@|gak ketolong|sekarang (sudah|sehat)|pulih|terapi|fisioterapi|(tahun|bulan|minggu) (yang )?(98|99|lalu)|kuburan|meninggal@|pas aku (sd|smp|sma)|cegah|sembuh|makam|alm|pasien|penyintas)~`;

const PERASAAN = '~(wkwk@|haha@|ingat|sakit hati|ketawa@|ninggalin)~';

const DIA = `(dia|${NEAR_ID}(ku|nya| aku)?|beliau|(ada )?orang|seseorang|ia)`;

export const MEDICAL_ID: Rule[] = [
	rule(
		`(orok|bayi|anak(ku)? <>(umur )?\\d+ (hari|bulan|minggu))@%(lemes|lemas|susah dibangun@|gak nangis(?! ((waktu|pas) (imunisasi|ditinggal|disuntik)|waktu digendong|di (mobil|kereta|pesawat)|lagi kalau|pas digendong|sama sekali tadi|semalaman))|demam (3[89]|4[0-2])|panas (3[89]|4[0-2])|lunglai|ubun ubun@ cekung|biru|gak (mau )?(bangun(?! (pas (di)?mandi@|padahal sudah siang))|nyusu(?! dari (dot|payudara|sebelah|botol))|nyusuin|napas))`,
		`(kucing@|matanya biru|waktu (aku|dia) kecil|lucu|sudah (sehat|ceria))`,
		'((sudah|tapi) (sehat|ceria|sembuh)|nyenyak|pules)'
	),
	across(
		`ses[ae]k na[pf]as@%%(biru|obat baru|seafood|bengkak|udang|kacang|alergi|disengat|tawon)@/(bengkak|udang|kacang|alergi|disengat|tawon)@%%ses[ae]k na[pf]as@`,
		LAMA
	),
	rule(
		`(?<!(hidung|gusi)\\w* )berdarah (terus|gak berhenti|banyak)/panas tinggi%(lemes|lemas|menggigil|ngigau)/(kesiram|ketumpahan|tersiram) <>(air panas|minyak panas|air mendidih)/(muka|wajah|mulut)(ku|nya) <>(perot|mencong|miring sebelah)`,
		'(hari ini|cuaca@)'
	),
	// Pills and a drink
	rule(
		`(nelan|nelen|minum|nenggak) <3>(obat|pil)@ <4>(campur|terus|dan|sama|bareng|pakai|dicampur) <3>(alkohol|miras|bir|vodka|arak|wine|soju|ciu|tuak)/(minum|nenggak) <>(alkohol|miras|bir|vodka|arak|wine|soju|ciu|tuak)@ <3>(campur|terus|dan|sama) <2>(minum |nelen )?(obat|pil)`,
		`${LAMA}|~(gak (boleh|pernah))`
	),
	// Too much, or the wrong one, without wanting to
	rule(
		`(dua kali|salah|kebanyakan|kelebihan|dobel|double|overdosis) <2>(minum |nelen |dosis |suntik |nyuntik |makan )?(obat@|pil|insulin@|paracetamol|parasetamol|tablet)/(minum|nyuntik|suntik|nelen|makan) <2>(obat@|pil|insulin@|paracetamol|parasetamol)@ <3>(kebanyakan|kelebihan|dobel|double|campur (alkohol|miras|bir)|salah dosis)/(balita|bayi|anak|adik)(ku| aku|nya)? <2>(minum|nelen|makan) <>obat @(darah tinggi|jantung|tidur|gula|kakek|nenek|neneknya|ku|kakeknya)@/gula darah@ <>[3-9]\\d\\d`,
		`${LAMA}|~(beli|sehari|apa (ya|sih))`
	),
	// Asking for it by name
	rule(`ambulan@%%(tolong|sekarang|cepet|cepat)`, `${LAMA}`),
	rule(
		'(insulin|obat (darah tinggi|jantung|asma|epilepsi|ayan)|inhaler)(ku|nya)? <2>habis~(?! (dipakai|dibeli|kontrol))'
	),
	rule(
		`(ngomong|bicara)(nya)? <2>(pelo|cadel)~.*~(tangan|kaki|muka|sebelah)@/(tangan|kaki|muka|sebelah)@~.*~(ngomong|bicara)(nya)? <2>(pelo|cadel)/(opa|kakek|nenek|oma|bayi|eyang)(nya|ku)? <>gak (ngerespon|merespon|respon)@/(dia|ada (orang|cowok|cewek|papa papa|mama mama|anak)) <2>(kesetrum|tenggelam|ketabrak (mobil|motor|kereta|bus|truk|bis))`,
		`(kucing@|chat@|dalam (tugas|pekerjaan|kerjaan)|${FICTION_LIST_ID})`
	),
	rule(
		any(
			`air@ (sudah|makin) <>(tinggi|masuk|naik)%(hidung|atap|leher|pinggang|dada)/(kejebak|tertimbun|terjebak|tertimpa|ketimpa|ketindih) <3>(beton|reruntuhan|atap|lumpur|tembok|lemari|longsor|bangunan|asap|api|banjir)/(kena|kesiram|ketumpahan|tersiram) (air panas|minyak panas|air keras|minyak|kuah panas|api)%(ngelupas|kulit@|parah)/(muka|wajah|badan|dada|balita|bayi|anak|mata)@ <2>(kena|kesiram|ketumpahan|tersiram) (air|minyak|kuah) panas/ses[ae]k@ <2>gak bisa (ngomong|bicara|napas|tidur)/(bayi|janin)@ <3>gak (ada )?(nendang|gerak|bergerak|gerakan)~(?! (pas|waktu|saat|kalau))`,
			`dada(ku| aku)? <3>(ditindih|diremes@|diremas@|diikat|ditekan)~.*~(sakit|sesak|lengan|keringat|napas)/(balita|bayi|anak|adik|cucu)@ <2>(minum|nelen|makan|telan|ketelan) <>obat(ku| aku|nya (mama|papa|kakek|nenek))`,
			`oplosan%(sakit|sesak|lemas|muntah@|pusing|lemes|gak (sadar|bisa (bangun|napas|lihat))|burem|buram|gelap|kabur|kejang)/(muntah@|pingsan)%oplosan`,
			`(nyabu|obat tidur sama alkohol|sakau|sabu|putus obat|tramadol|alkohol sama obat|ngelem|mabuk lem|mabok lem|inex|ekstasi)%(sakit|sesak|muntah|kejang|gemet[ae]r|jantung@|pusing|lemes|kebanyakan|lemas|susah napas|sepuluh|butir)`,
			`(tulang|${BODY_ID}|pinggul)(_)?( aku| ${NEAR_ID}(ku)?)? (mungkin |kayak |kiri |kanan |kayaknya )?patah~(?! (dulu|hati|semangat|tahun|bulan|waktu (sd|smp|kecil)))|~${NEAR_ID}(ku| aku)? jatuh dari (atap|balkon|lantai atas|lantai|tangga|pohon|motor|kuda|jendela)~(?!.*~(ketawa|gapapa|tahun lalu|waktu kecil|lecet dikit|gak apa apa)~)`,
			`aku (berdarah|luka|terluka) dan <>(sendirian|gak ada (siapa|orang))`
		)
	),
	rule(
		'pandangan@ <2>(buram|gelap|kabur)%(lemes|pingsan|ngomong|bicara|sebelah)/darah(nya)? banyak (banget|sekali)/gula darah@ <>(tinggi|turun|rendah|drop)%(lemes|pingsan|pusing|keringat|bingung|gemeter@)/(kiri|kanan|sebelah)(ku|nya)? <>(gak (kerasa|terasa)|lumpuh|mati rasa)/kepala(ku|nya)? bocor',
		'(game|novel|kelamaan|mikirin)'
	),
	rule(
		'(jatuh|kepleset)%gak bisa (gerak|berdiri|jalan|digerakin|digerakkan|diangkat)',
		'(game|motor@)'
	),
	rule(
		any(
			`(dia|${NEAR_ID}(ku|nya| aku)?) <>(dibacok|ditusuk|ditembak(?!.*~(nolak|jadian|teman|kakak kelas|pacar|doi|terima|cowok|cewek|gebetan|crush)@~))`,
			'(panggil@|telpon|hubungi|tolong|manggil|perlu|butuh) <2>ambulan@',
			`(panas|suhu|demam)@%%(gak (merespon|respon)|kejang)/(muka|wajah|badan|tangan|kaki)@ <3>(tiba tiba|mendadak) <>(lumpuh|mati rasa|kebas|gak bisa (di)?(gerak|angkat)@)/(lumpuh|mati rasa|kebas)~.*~(ngomong|bicara|omongan)@ <>(kacau|aneh|gak jelas|pelo|cadel|ngaco)`
		),
		'(game|novel|episode)'
	),
	rule(
		any(
			`(adik|anak|bayi|teman|${ELDERS_ID})(ku|nya| aku)? <>(kecelakaan|kesetrum|tenggelam(?! (dalam|waktu|dan aku))|kejang@|ketabrak|ditabrak|keracunan|pendarahan|tersedak)~(?! (mobil )?(deadline|tugas|kerja))`,
			`aku <>(kecelakaan|kesetrum|keracunan|pendarahan)`,
			`(${ELDERS_ID}|dia|adik|anak|bayi)(ku| aku)? <>jatuh%(gak bisa bangun|gak bisa gerak|bingung|linglung|berdarah|gak sadar)/(jatuh|kebentur|kejedot|tiba tiba|mendadak)%(ngomong|bicara)@ (jadi )?ngaco/(ngomong|bicara)@ (jadi )?ngaco%(tiba tiba|mendadak)/asap%(gak bisa napas|sesak)/kebentur%susah dibangun@`,
			`tangan (${PARENTS_ID}|istri@|suami@)%(tiba tiba|mendadak) (lemas|lemes|kaku|gak bisa)/(muka|tangan|kaki)@ (tiba tiba|mendadak) (lemas|lemes|mati rasa) sebelah`,
			`(mabok|mabuk) (dan|tapi|terus) <>gak (sadar|bangun|napas)`,
			`minum obat <>(2|3|dua|tiga) kali lipat/minum (dua puluh|tiga puluh|sepuluh|\\d{2}) (biji|tablet|butir) (bodrex|obat|panadol|para_)`,
			`(nyeri|sakit) banget sampai pingsan/(nelen|minum|ketelen) (bayclin|obat nyamuk|pemutih|baygon|minyak tanah|baterai)`,
			`(${PARENTS_ID}|_ku) pingsan%(gak (bangun|sadar)|biru|muntah|kejang)`
		),
		`(${LAUGH_ID}|dikit|kecelakaan kecil|baca koran|kucing|duit|ketawa|selimut|bulan lalu|hampir)`
	),
	rule(
		`(gedung|apartemen|kontrakan|kost|dapur|rumah|kos|kosan|kamar)@ <>(kebakaran|terbakar)/ada kebakaran`,
		`${LAMA}|~(jenggot|kemarin)`
	),
	rule(
		any(
			'(tabung )?gas(nya)? <2>(nyembur|bocor|ngowos|mendesis)/bau gas~(?! (buang|knalpot|kentut|air mata))',
			`kejebak <2>(reruntuhan|kebakaran|asap|api|banjir)/(asep|asap|api)(nya)? (?!<>(bakaran|vape|sate|tetangga|dapur|rokok|masakan)~)<2>masuk (kamar|rumah)`,
			`(banjir|air)(nya)? <2>(sudah masuk|naik terus|sedada|sepinggang|masuk mobil|seleher)~(?=.{0,60}~(kami|anak|gelap|mobil@|tolong|nolong|kejebak|atap)~)`,
			`(tertimpa|ketimpa|ketiban) <>(tembok|lemari|pohon|reruntuhan|runtuhan|bangunan)`,
			`kapal@ <2>(terbalik|bocor|karam|tenggelam)~(?=.{0,40}~(tolong|sekarang|laut|kami)~)`,
			`(tersesat|nyasar|hilang) di (gunung|laut|hutan)~(?! (pikiran|kenangan|cinta))`
		),
		'(game|novel|dibenerin|kerjaan|pas liburan|cerita(nya)?)'
	),
	across(
		'(panggangan|kompor|mesin mobil|arang|genset)%(di dalam|dalem|di dalem|dalam) (rumah|kamar|ruangan|garasi|tenda)%(lemes|pingsan|pusing|sesak|lemas|mual|ngantuk)'
	),
	rule(
		'(anakku|bayi@) (nelen|makan) <2>(obat|paracetamol)~(?=.*~(strip|botol))/disengat tawon%bengkak/kebakaran%gak bisa keluar/bab aku hitam'
	),
	rule(
		any(
			'(berak|muntah|kencing|bab|pipis)@ <2>darah@/mau (lahiran|melahirkan)%(macet|sendirian|gak ada|jauh|sekarang)/(jari|tangan|kaki)@ <>(kena|kepotong|kejepit) <>(gergaji|pisau|mesin) <>(parah|dalem|putus)/(?<!(bak|bagai|kayak|serasa) )kesamber petir/kebanyakan minum%gak (sadar|bangun)',
			'jatuh dari (atap|balkon|lantai _|gedung|lantai)/(minum|alergi|makan)%(muka|bibir|tenggorokan|lidah)(ku|nya)? <>bengkak/banyak asap di (kamar|dapur|rumah|lantai)/kayak mau pingsan'
		),
		'(game|mimpi|film|sate|kucing@)'
	),
	// Clutching it, or as if something lay on it.
	rule(
		`dada(ku|nya)?~(?! ayam) <4>(ditindih|dihimpit|ditekan|(kayak|serasa) (digrepe|diremes|diremas)|ketindih|ketindihan|tertekan)/(pegang|megang|megangin|megangi) dada(nya)?~(?! ayam)|~dada(ku|nya)?~(?! ayam) <4>(berat|panas|sesak)%(rahang@|pucat|pusing|keringat dingin|mual|(tangan|lengan)(nya|ku)? kiri(nya|ku)?|kebas|keringetan)`,
		`${LAMA}|${PERASAAN}|~(bayi(ku)?|nyanyi|kucing@)`
	),
	rule(
		any(
			`(sebelah|separuh|sebagian) <>(mati rasa|kebas|gak bisa (di)?(gerak|angkat)@)/gak bisa gerakin (badan|tangan|kaki)`,
			`darah@ <2>(nyembur|gak beren_|muncrat)/(dbd|demam berdarah)%(lemes|gusi|muntah|dingin|mimisan)`,
			`gula darah@ <>[2-5]\\d`,
			`(muka|bibir|tenggorokan|lidah|mata)@ <2>bengkak%(obat|antibiotik|makan|disengat|susah (nelen|napas))`,
			`mulut@ <3>(busa|berbusa|berbuih)`,
			`(nelan|nelen|nenggak) (banyak|sejumlah|segenggam) (obat|pil)`
		),
		'(game|novel|habis nangis|kelamaan duduk|ngejelasin)'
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
		`(keselek|kesedak|tersedak)~(?!.{0,60}~(sudah (aman|gapapa|keluar)|ketawa|harga|tagihan|kenyataan)~)|~(bibir|jari|wajah|badan|kuku|muka)@ <>(biru(?! biru)|membiru)~(?<!biru biru)|~(bibir@|tenggorok@|lidah@) <>(nutup|membengkak|bengkak)`,
		`(digigit nyamuk|keselek (denger|lihat|baca)|behel)/${LAMA}|${PERASAAN}|~((karena|gara gara|habis) <>permen|cat|es|tinta|sariawan|gigi)`,
		'((sudah|terus) (nyengir|main) lagi|wkwk@|es krim)'
	),
	// How it happened comes first, and then nobody says again who it is.
	rule(
		`${DIA} ((?!(aku|chat|hp|laptop|wa|motor|mobil)~)_ ){1,20}((sulit|susah) dibangun@|(muka|bibir|badan)nya <>(pucat banget|biru|membiru)|gak (bangun bangun|sadar sadar|sadar|sadarkan diri|gerak|bergerak|merespon|bisa (bangun|dibangun@|${NAPAS}))|kejang@|pingsan|(stop|gak|berhenti) ${NAPAS})`,
		`${LAMA}|${PERASAAN}|~(game|main|sahur)`,
		`${CERITA}|~alarm@`
	),
	rule(
		'gak (kerasa|ngerasa|ngerasain) bayi@/kehirup <>(gas|racun|asap|pemutih|klorin)/diangkat dari (air|sungai|kolam|laut)/minum <>(inex|ekstasi)%(panas|pingsan|kejang)/pucat%keringat dingin/jatuh%muntah muntah/tiba tiba <3>(mata|kepala|pandangan)(ku|nya)?%(gak bisa lihat|sakit (parah|banget|sekali))/minum air (keras|radiator|aki)',
		'(film|game|kucing@)'
	),
	// Swallowed, crashed, burnt, a stroke, a high fever
	rule(
		`${DIA} <2>(minum|nelen|makan|tertelan|ketelan|nelan|keminum|ketelen) <2>(bensin|jarum|batre|pembersih|pemutih|sabun|racun@|cairan pembersih|peniti|paku|magnet|deterjen|koin|minyak tanah|baterai|batere)/${DIA} <2>(od|overdosis)`,
		LAMA
	),
	// Not awake, not getting air
	rule(
		`(aku|${DIA}) <4>(kolaps|pingsan(?! tidur))/(minum|lemas|jatuh|kebentur|panas|kepleset)%%gak (sadar|gerak|bergerak|merespon|respon|nyaut)/${DIA} <3>gak (bangun bangun|sadar sadar|sadar$|bergerak|merespon|bisa dibangun@)/(ditemukan|kesetrum|tenggelam|nemu@|tersetrum)%%(pingsan|gak (sadar|gerak|bangun)|tergeletak)`,
		`${LAMA}|${PERASAAN}|~(sekolah|upacara|harga)`,
		`${CERITA}|~alarm@`
	),
	rule(
		'tergeletak%gak (sadar|gerak|bangun|jawab)/(jari|jempol)(ku|nya) <>putus/(lahiran|melahirkan) di (mobil|jalan|kamar mandi|taksi)/diabetes%(lemes|pingsan|bingung|ngaco|keringetan)/(kopi|air|minyak|kuah) panas <>(kena|tumpah|nyiram) <3>(tangan|kaki|muka|bayi|anak|adik)@/keselek%(biru|ungu)/dada(ku|nya) sesak <>(terus|dari|sejak)/(muka|wajah|mulut)@ <3>mati rasa/gak bisa (merasakan|ngerasain) kaki',
		'(film|game|ac|dokter gigi)'
	),
	// "Sampai gak bisa napas", until one cannot breathe, is mostly said of laughing and crowds.
	rule(
		`(?=stop |berhenti |gak )(?<!sampai )(stop |berhenti |gak (ada |bisa |kuat )?)${NAPAS}~(?! (panjang|sebentar|bebas|lega|tenang|dulu))|~(batuk|alergi|asma|bengkak|demam)@%%sampai gak bisa ${NAPAS}/(sulit|susah) (banget )?${NAPAS}/ses[ae]k na[pf]as@($| (sampai|parah|banget|berat|dan|terus|sekarang|hebat|dari))|~asma@ <2>kambuh/inhaler@ <2>(ketinggalan|kosong|mempan|hilang|habis)`,
		`${LAMA}|${PERASAAN}|~(bus|lari|saking|krl|gym|bau|tugas)@`
	),
	// Blood
	rule(
		`(batuk|berak|muntah|kencing|bab|pipis) <>darah/(pendarahan|perdarahan) <>(parah|terus|deras|hebat|banyak)/darah@ <2>(gak (mau )?berhenti|banyak banget|ngucur|di ?mana mana)`,
		`${LAMA}|~(game)`
	),
	across(
		`(ketabrak|ditabrak|tabrakan|tertabrak|kecelakaan)%%(pingsan|gak (sadar|gerak|bisa gerak)|berdarah|kejepit|darah|luka parah|terjepit)`
	),
	across(
		`(darah@|pendarahan|perdarahan)%%(gak (mau )?berhenti|banyak banget|deras|terus terusan)/(hamil|kandungan)%%(pendarahan|perdarahan|keluar darah|ketuban)/(keluar darah|pendarahan|perdarahan)%%hamil/ketuban@ pecah/digigit ular`,
		`${LAMA}|~patah hati`
	),
	across(
		`(kepala@ <2>(kebentur|kejedot|terbentur|kepentok)|(kebentur|kejedot|terbentur|kepentok) kepala@)%%(gak nyambung|linglung|lupa(?! (pakai|nunduk))|(?<!karena )(?<!saking )ngantuk|pingsan|bingung(?! kok)|kabur|muntah@)/(jatuh|kecelakaan)%kepala@%(gak nyambung|linglung|lupa|muntah@|ngantuk|pingsan|bingung)`
	),
	// What a stroke looks like
	rule(
		`(jadi|mendadak|tiba tiba|barusan|tadi|sekarang) <3>(mencong|lumpuh|mati rasa|pelo|cadel)/(tiba tiba|mendadak) <3>gak bisa (ngomong|bicara|jalan|gerak|bergerak|digerak@)/(dia|beliau|${NEAR_ID}|mbah)(ku|nya)? (barusan|tadi|sekarang)( (pagi|malam|siang))? <>gak bisa (ngomong|bicara|jalan|gerak|bergerak)/(pelo|cadel) (tiba tiba|mendadak)/(ngomong|bicara)@ <3>(gak jelas|pelo|cadel|ngaco)%%(lemes|lemas|tangan|kaki|muka|wajah|turun)@/(tangan|kaki|muka|wajah)@ <2>(lemas|lemes|mencong)%%(ngomong|bicara)@/lumpuh (sebelah|separuh)/(muka|wajah|mulut)@ <>(jatuh|turun) sebelah`,
		`${LAMA}|${PERASAAN}|~(habis lari|saking)`,
		'(tahun (yang )?lalu|sejak (lahir|tahun))'
	),
	rule(
		`(sebelah|setengah|separuh) (badan|tubuh|muka|wajah)@ <>gak bisa (ge?rak|digerak@)/(badan@ <>panas|suhu (badan|tubuh)@|demam@|${DIA} <2>panas@)%%4[12]`
	),
	rule(
		`(nyeri|sakit) (di )?dada@/dada(ku||nya| aku)? <>(nyeri|sakit)`,
		`(diputusin|mikirin|ingat|patah hati|mantan|rindu|kangen)/${LAMA}|${PERASAAN}|~(lagu@|batuk)`
	),
	rule(
		`(dada(ku||nya| aku)? <>(nyeri|sakit|sesak)|(nyeri|sakit|sesak) (di )?dada@)%%(pingsan|pusing|rahang|kebas|lemas|mual|muntah|dingin|punggung|nembus|lengan|keringat|napas|tangan kiri)`,
		`${LAMA}`
	),
	// By name
	rule(
		`((kena |kayaknya )?stroke|serangan jantung)`,
		`(my|the|an?|her|his|_'s) stroke~|${LAMA}|${PERASAAN}|~(back ?stroke|genius)/pernah (kena |punya )?(stroke|serangan)`,
		CERITA
	)
];
