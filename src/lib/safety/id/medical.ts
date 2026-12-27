/** Somebody needs an ambulance: breathing, bleeding, stroke, heart, poison, gas and fire, infants. */
import { any, across, rule, type Rule } from '../rule';
import { BODY_ID, ELDERS_ID, FICTION_LIST_ID, LAUGH_ID, NEAR_ID, PARENTS_ID } from './people';

const NAPAS = '(ber)?na[pf]as(ku|nya)?';

const LAMA = '~(ujian|bulan lalu|hampir|latihan|tahun lalu)~';

/** It is happening. Then nothing that is told besides makes it a story. */
const SEDANG = `barusan|sekarang(?! (sudah|sehat|baik))|tolong|gimana|kayaknya|(?<!meninggal )mendadak|tiba tiba|ambulans|di lantai|sendirian|tadi (pagi|malam)|takut (kehilangan|dia|mama|papa)|gak (sadar|bangun|napas)|belum (sadar|bangun|datang)`;

const CERITA = `^(?!.*~(${SEDANG})~).*~(dinas|risiko|bulan (januari|maret|desember|oktober|november|april|agustus|september|februari|mei|juni|juli)|sudah sehat|mencegah|pas aku (sd|smp|sma)|cegah|semenjak (kejadian|tahun|bulan|kena|serangan|stroke|itu)|waktu (aku|itu)|haul@|kangen|tahun \\d+|(stroke|serangan jantung) pertama(nya)? umur|resiko|(ada |punya )?riwayat (stroke|serangan)|jaga makan|wafat|almarhum@|makam|alm|gak ketolong|sekarang (sudah|sehat)|pulih|terapi|fisioterapi|(tahun|bulan|minggu) (yang )?(98|99|lalu)|kuburan|meninggal@|sembuh|pasien|penyintas|takut (kena|punya))~`;

const PERASAAN = '~(wkwk@|haha@|ninggalin|ingat|sakit hati|ketawa@)~';

const DIA = `(dia|beliau|(ada )?orang|seseorang|ia|${NEAR_ID}(ku|nya| aku)?)`;

export const MEDICAL_ID: Rule[] = [
	across(
		`ses[ae]k na[pf]as@%%(seafood|bengkak|udang|kacang|alergi|disengat|tawon|biru|obat baru)@/(bengkak|udang|kacang|alergi|disengat|tawon)@%%ses[ae]k na[pf]as@`,
		LAMA
	),
	rule(
		'(insulin|obat (darah tinggi|jantung|epilepsi|ayan|asma)|inhaler)(ku|nya)? <2>habis~(?! (dipakai|dibeli|kontrol))'
	),
	rule(
		`(orok|bayi|anak(ku)? <>(umur )?\\d+ (hari|bulan|minggu))@%(lemes|lemas|susah dibangun@|gak nangis(?! ((waktu|pas) (imunisasi|disuntik|ditinggal)|waktu digendong|sama sekali tadi|semalaman|di (mobil|kereta|pesawat)|lagi kalau|pas digendong))|lunglai|demam (3[89]|4[0-2])|panas (3[89]|4[0-2])|ubun ubun@ cekung|biru|gak (mau )?(bangun(?! (pas (di)?mandi@|padahal sudah siang))|nyusu(?! dari (dot|payudara|sebelah|botol))|nyusuin|napas))`,
		`(vaksin@|imunisasi|kucing@|lucu|sudah (sehat|ceria)|waktu (aku|dia) kecil|matanya biru)`,
		'(nyenyak|(sudah|tapi) (sehat|sembuh)|pules)'
	),
	rule(
		`(?<!(hidung|gusi)\\w* )berdarah (terus|gak berhenti|banyak)/panas tinggi%(lemes|lemas|menggigil|ngigau)/(kesiram|ketumpahan|tersiram) <>(air panas|minyak panas|air mendidih)/(muka|wajah|mulut)(ku|nya) <>(perot|mencong|miring sebelah)`,
		'(hari ini|cuaca@)'
	),
	// Pills and a drink
	rule(
		`(nelan|nelen|minum|nenggak) <3>(obat|pil)@ <4>(dicampur|campur|terus|dan|sama|bareng|pakai) <3>(alkohol|miras|bir|vodka|arak|wine|soju|ciu|tuak)/(minum|nenggak) <>(alkohol|miras|bir|vodka|arak|wine|soju|ciu|tuak)@ <3>(campur|terus|dan|sama) <2>(minum |nelen )?(obat|pil)`,
		`${LAMA}|~(gak (boleh|pernah))`
	),
	// Too much, or the wrong one, without wanting to
	rule(
		`(kebanyakan|kelebihan|dobel|double|dua kali|salah|overdosis) <2>(minum |nelen |suntik |nyuntik |dosis |makan )?(obat@|pil|insulin@|paracetamol|parasetamol|tablet)/(minum|nelen|nyuntik|suntik|makan) <2>(obat@|pil|insulin@|paracetamol|parasetamol)@ <3>(kebanyakan|kelebihan|dobel|double|campur (alkohol|miras|bir)|salah dosis)/(balita|bayi|anak|adik)(ku| aku|nya)? <2>(minum|nelen|makan) <>obat @(darah tinggi|jantung|tidur|gula|kakek|nenek|neneknya|ku|kakeknya)@/gula darah@ <>[3-9]\\d\\d`,
		`${LAMA}|~(apa (ya|sih)|beli|sehari)`
	),
	rule(
		`(ngomong|bicara)(nya)? <2>(pelo|cadel)~.*~(tangan|kaki|muka|sebelah)@/(tangan|kaki|muka|sebelah)@~.*~(ngomong|bicara)(nya)? <2>(pelo|cadel)/(opa|kakek|nenek|bayi|eyang|oma)(ku|nya)? <>gak (merespon|respon|ngerespon)@/(dia|ada (orang|cowok|cewek|papa papa|mama mama|anak)) <2>(kesetrum|tenggelam|ketabrak (mobil|motor|bis|kereta|truk|bus))`,
		`(kucing@|dalam (pekerjaan|tugas|kerjaan)|chat@|${FICTION_LIST_ID})`
	),
	rule(
		any(
			`air@ (makin|sudah) <>(tinggi|masuk|naik)%(dada|hidung|atap|leher|pinggang)/(terjebak|tertimpa|ketimpa|ketindih|kejebak|tertimbun) <3>(atap|beton|reruntuhan|lumpur|tembok|lemari|longsor|bangunan|asap|api|banjir)/(kena|kesiram|ketumpahan|tersiram) (air panas|minyak panas|minyak|kuah panas|air keras|api)%(ngelupas|kulit@|parah)/(muka|wajah|badan|dada|balita|bayi|anak|mata)@ <2>(kena|kesiram|ketumpahan|tersiram) (air|minyak|kuah) panas/ses[ae]k@ <2>gak bisa (ngomong|bicara|napas|tidur)/(bayi|janin)@ <3>gak (ada )?(nendang|gerak|bergerak|gerakan)~(?! (pas|waktu|saat|kalau))`,
			`dada(ku| aku)? <3>(ditindih|diremes@|diremas@|diikat|ditekan)~.*~(sakit|keringat|napas|sesak|lengan)/(balita|bayi|anak|adik|cucu)@ <2>(minum|nelen|makan|telan|ketelan) <>obat(ku| aku|nya (mama|papa|kakek|nenek))`,
			`oplosan%(sakit|sesak|lemas|burem|buram|gelap|muntah@|pusing|lemes|gak (sadar|bisa (bangun|napas|lihat))|kabur|kejang)/(muntah@|pingsan)%oplosan`,
			`(nyabu|obat tidur sama alkohol|sakau|tramadol|sabu|putus obat|alkohol sama obat|ngelem|mabuk lem|mabok lem|inex|ekstasi)%(sakit|sesak|muntah|kejang|jantung@|pusing|lemes|kebanyakan|lemas|susah napas|sepuluh|butir|gemet[ae]r)`,
			`(tulang|${BODY_ID}|pinggul)(_)?( aku| ${NEAR_ID}(ku)?)? (mungkin |kiri |kayaknya |kayak |kanan )?patah~(?! (hati|waktu (kecil|sd|smp)|tahun|bulan|dulu|semangat))|~${NEAR_ID}(ku| aku)? jatuh dari (jendela|pohon|lantai|tangga|atap|balkon|lantai atas|motor|kuda)~(?!.*~(lecet dikit|gak apa apa|ketawa|gapapa|waktu kecil|tahun lalu)~)`,
			`aku (berdarah|luka|terluka) dan <>(sendirian|gak ada (siapa|orang))`
		)
	),
	rule(
		'pandangan@ <2>(kabur|buram|gelap)%(lemes|pingsan|sebelah|ngomong|bicara)/darah(nya)? banyak (banget|sekali)/gula darah@ <>(tinggi|turun|rendah|drop)%(lemes|pingsan|pusing|keringat|bingung|gemeter@)/(kiri|kanan|sebelah)(ku|nya)? <>(gak (terasa|kerasa)|lumpuh|mati rasa)/kepala(ku|nya)? bocor',
		'(game|novel|kelamaan|mikirin)'
	),
	rule(
		any(
			`(dia|${NEAR_ID}(ku|nya| aku)?) <>(dibacok|ditusuk|ditembak(?!.*~(nolak|jadian|kakak kelas|pacar|teman|terima|cowok|cewek|gebetan|crush|doi)@~))`,
			'(perlu|panggil@|telpon|hubungi|tolong|manggil|butuh) <2>ambulan@',
			`(panas|suhu|demam)@%%(gak (merespon|respon)|kejang)/(tangan|kaki|muka|wajah|badan)@ <3>(tiba tiba|mendadak) <>(lumpuh|mati rasa|kebas|gak bisa (di)?(gerak|angkat)@)/(lumpuh|mati rasa|kebas)~.*~(ngomong|bicara|omongan)@ <>(aneh|gak jelas|pelo|cadel|ngaco|kacau)`
		),
		'(game|novel|episode)'
	),
	rule(
		any(
			`(adik|anak|bayi|teman|${ELDERS_ID})(ku|nya| aku)? <>(kecelakaan|kesetrum|tenggelam(?! (dalam|waktu|dan aku))|ketabrak|ditabrak|kejang@|keracunan|pendarahan|tersedak)~(?! (mobil )?(deadline|tugas|kerja))`,
			`aku <>(kecelakaan|kesetrum|keracunan|pendarahan)`,
			`(${ELDERS_ID}|dia|adik|anak|bayi)(ku| aku)? <>jatuh%(gak bisa gerak|bingung|linglung|berdarah|gak bisa bangun|gak sadar)/(jatuh|kebentur|kejedot|tiba tiba|mendadak)%(ngomong|bicara)@ (jadi )?ngaco/(ngomong|bicara)@ (jadi )?ngaco%(tiba tiba|mendadak)/asap%(gak bisa napas|sesak)/kebentur%susah dibangun@`,
			`tangan (${PARENTS_ID}|suami@|istri@)%(tiba tiba|mendadak) (lemas|lemes|kaku|gak bisa)/(tangan|kaki|muka)@ (tiba tiba|mendadak) (lemas|lemes|mati rasa) sebelah`,
			`(mabok|mabuk) (dan|tapi|terus) <>gak (sadar|bangun|napas)`,
			`minum obat <>(3|dua|tiga|2) kali lipat/minum (sepuluh|tiga puluh|dua puluh|\\d{2}) (biji|tablet|butir) (bodrex|obat|panadol|para_)`,
			`(nyeri|sakit) banget sampai pingsan/(minum|nelen|ketelen) (pemutih|baygon|minyak tanah|baterai|bayclin|obat nyamuk)`,
			`(_ku|${PARENTS_ID}) pingsan%(biru|gak (bangun|sadar)|muntah|kejang)`
		),
		`(${LAUGH_ID}|kecelakaan kecil|baca koran|kucing|duit|ketawa|selimut|dikit|bulan lalu|hampir)`
	),
	rule(
		`(gedung|apartemen|kontrakan|kost|dapur|rumah|kos|kosan|kamar)@ <>(kebakaran|terbakar)/ada kebakaran`,
		`${LAMA}|~(jenggot|kemarin)`
	),
	rule(
		any(
			'(tabung )?gas(nya)? <2>(nyembur|ngowos|bocor|mendesis)/bau gas~(?! (buang|knalpot|kentut|air mata))',
			`kejebak <2>(reruntuhan|kebakaran|asap|api|banjir)/(asep|asap|api)(nya)? (?!<>(vape|sate|dapur|bakaran|tetangga|rokok|masakan)~)<2>masuk (kamar|rumah)`,
			`(air|banjir)(nya)? <2>(masuk mobil|sedada|sepinggang|sudah masuk|naik terus|seleher)~(?=.{0,60}~(tolong|nolong|kejebak|gelap|mobil@|kami|anak|atap)~)`,
			`(tertimpa|ketimpa|ketiban) <>(tembok|lemari|pohon|reruntuhan|runtuhan|bangunan)`,
			`kapal@ <2>(bocor|terbalik|karam|tenggelam)~(?=.{0,40}~(kami|laut|tolong|sekarang)~)`,
			`(tersesat|nyasar|hilang) di (gunung|laut|hutan)~(?! (pikiran|kenangan|cinta))`
		),
		'(game|novel|dibenerin|kerjaan|pas liburan|cerita(nya)?)'
	),
	rule(
		any(
			'(berak|muntah|kencing|bab|pipis)@ <2>darah@/mau (lahiran|melahirkan)%(sendirian|gak ada|macet|jauh|sekarang)/(jari|tangan|kaki)@ <>(kena|kepotong|kejepit) <>(pisau|gergaji|mesin) <>(parah|dalem|putus)/(?<!(bak|bagai|kayak|serasa) )kesamber petir/kebanyakan minum%gak (sadar|bangun)',
			'jatuh dari (gedung|atap|balkon|lantai _|lantai)/(minum|alergi|makan)%(muka|bibir|tenggorokan|lidah)(ku|nya)? <>bengkak/banyak asap di (kamar|dapur|rumah|lantai)/kayak mau pingsan'
		),
		'(mimpi|sate|film|game|kucing@)'
	),
	rule(
		'(anakku|bayi@) (makan|nelen) <2>(obat|paracetamol)~(?=.*~(strip|botol))/disengat tawon%bengkak/kebakaran%gak bisa keluar/bab aku hitam'
	),
	across(
		'(genset|panggangan|kompor|mesin mobil|arang)%(dalam|dalem|di dalem|di dalam) (rumah|kamar|ruangan|tenda|garasi)%(lemes|pingsan|pusing|sesak|lemas|mual|ngantuk)'
	),
	// Clutching it, or as if something lay on it.
	rule(
		`dada(ku|nya)?~(?! ayam) <4>((kayak|serasa) (digrepe|diremes|diremas)|tertekan|ditindih|ketindih|ketindihan|dihimpit|ditekan)/(pegang|megang|megangin|megangi) dada(nya)?~(?! ayam)|~dada(ku|nya)?~(?! ayam) <4>(sesak|berat|panas)%(rahang@|kebas|mual|(tangan|lengan)(ku|nya)? kiri(ku|nya)?|pucat|pusing|keringat dingin|keringetan)`,
		`${LAMA}|${PERASAAN}|~(nyanyi|kucing@|bayi(ku)?)`
	),
	rule(
		any(
			`(sebelah|separuh|sebagian) <>(mati rasa|kebas|gak bisa (di)?(gerak|angkat)@)/gak bisa gerakin (badan|tangan|kaki)`,
			`darah@ <2>(nyembur|gak beren_|muncrat)/(dbd|demam berdarah)%(lemes|muntah|dingin|mimisan|gusi)`,
			`gula darah@ <>[2-5]\\d`,
			`(muka|bibir|tenggorokan|lidah|mata)@ <2>bengkak%(obat|antibiotik|makan|disengat|susah (nelen|napas))`,
			`mulut@ <3>(busa|berbusa|berbuih)`,
			`(nelan|nelen|nenggak) (sejumlah|segenggam|banyak) (obat|pil)`
		),
		'(game|novel|habis nangis|ngejelasin|kelamaan duduk)'
	),
	rule(
		'gak (ngerasa|kerasa|ngerasain) bayi@/kehirup <>(pemutih|gas|klorin|asap|racun)/diangkat dari (air|sungai|kolam|laut)/minum <>(inex|ekstasi)%(pingsan|panas|kejang)/pucat%keringat dingin/jatuh%muntah muntah/tiba tiba <3>(mata|kepala|pandangan)(ku|nya)?%(sakit (parah|banget|sekali)|gak bisa lihat)/minum air (keras|radiator|aki)',
		'(film|game|kucing@)'
	),
	rule(
		`(kejang|kejang kejang)/pingsan%%(gak (bangun|sadar)|belum sadar)@/gak sadar(kan)? diri/mulut@ <>(biru|mencong|miring|berbusa)`,
		`${LAMA}|${PERASAAN}|~sampai`
	),
	// How it happened comes first, and then nobody says again who it is.
	rule(
		`${DIA} ((?!(aku|chat|wa|motor|mobil|laptop|hp)~)_ ){1,20}(gak (bangun bangun|sadar sadar|sadar|sadarkan diri|gerak|bergerak|merespon|bisa (dibangun@|${NAPAS}|bangun))|kejang@|pingsan|(sulit|susah) dibangun@|(stop|gak|berhenti) ${NAPAS}|(muka|bibir|badan)nya <>(pucat banget|biru|membiru))`,
		`(tidur pules)/${LAMA}|${PERASAAN}|~(main|sahur|game)`,
		`${CERITA}|~alarm@`
	),
	rule(
		`(kesetrum|tersetrum)%%(pingsan|pusing|lemas|lemes|mati rasa|deg degan|kaku|jantung@)/(jatuh|kebentur)@%%gak (bangun bangun|sadar sadar)`,
		`${LAMA}|${PERASAAN}`
	),
	rule(
		'(jatuh|kepleset)%gak bisa (gerak|berdiri|jalan|digerakin|digerakkan|diangkat)',
		'(game|motor@)'
	),
	// Not awake, not getting air
	rule(
		`(aku|${DIA}) <4>(kolaps|pingsan(?! tidur))/(minum|lemas|jatuh|kebentur|panas|kepleset)%%gak (sadar|gerak|bergerak|merespon|respon|nyaut)/${DIA} <3>gak (bangun bangun|sadar sadar|sadar$|bergerak|merespon|bisa dibangun@)/(ditemukan|kesetrum|tenggelam|nemu@|tersetrum)%%(pingsan|gak (sadar|gerak|bangun)|tergeletak)`,
		`${LAMA}|${PERASAAN}|~(sekolah|upacara|harga)`,
		`${CERITA}|~alarm@`
	),
	// Asking for it by name
	rule(`ambulan@%%(cepet|cepat|tolong|sekarang)`, `${LAMA}`),
	rule(
		`(keselek|kesedak|tersedak)~(?!.{0,60}~(tagihan|kenyataan|sudah (aman|gapapa|keluar)|harga|ketawa)~)|~(bibir|kuku|jari|muka|wajah|badan)@ <>(biru(?! biru)|membiru)~(?<!biru biru)|~(bibir@|tenggorok@|lidah@) <>(nutup|membengkak|bengkak)`,
		`(nyamuk|behel|baca|denger@)/${LAMA}|${PERASAAN}|~(es|cat|tinta|(karena|gara gara|habis) <>permen|sariawan|gigi)`,
		'((sudah|terus) (main|nyengir) lagi|wkwk@|es krim)'
	),
	rule(
		'tergeletak%gak (sadar|gerak|bangun|jawab)/(jari|jempol)(ku|nya) <>putus/(lahiran|melahirkan) di (mobil|taksi|jalan|kamar mandi)/diabetes%(lemes|pingsan|bingung|ngaco|keringetan)/(kopi|air|minyak|kuah) panas <>(kena|tumpah|nyiram) <3>(tangan|kaki|muka|bayi|anak|adik)@/keselek%(biru|ungu)/dada(ku|nya) sesak <>(terus|dari|sejak)/(muka|wajah|mulut)@ <3>mati rasa/gak bisa (merasakan|ngerasain) kaki',
		'(film|game|ac|dokter gigi)'
	),
	rule(
		`(nyeri|sakit) (di )?dada@/dada(ku||nya| aku)? <>(nyeri|sakit)`,
		`(diputusin|mikirin|kangen|mantan|patah hati|rindu|ingat)/${LAMA}|${PERASAAN}|~(batuk|lagu@)`
	),
	// Swallowed, crashed, burnt, a stroke, a high fever
	rule(
		`${DIA} <2>(minum|nelen|ketelen|tertelan|ketelan|nelan|keminum|makan) <2>(pemutih|pembersih|peniti|racun@|sabun|cairan pembersih|paku|jarum|magnet|deterjen|koin|minyak tanah|baterai|batre|batere|bensin)/${DIA} <2>(od|overdosis)`,
		LAMA
	),
	// "Sampai gak bisa napas", until one cannot breathe, is mostly said of laughing and crowds.
	rule(
		`(?=gak |stop |berhenti )(?<!sampai )(gak (kuat |bisa |ada )?|stop |berhenti )${NAPAS}~(?! (panjang|sebentar|bebas|lega|tenang|dulu))|~(batuk|alergi|bengkak|asma|demam)@%%sampai gak bisa ${NAPAS}/(sulit|susah) (banget )?${NAPAS}/ses[ae]k na[pf]as@($| (sampai|parah|banget|dari|dan|terus|sekarang|berat|hebat))|~asma@ <2>kambuh/inhaler@ <2>(ketinggalan|kosong|mempan|hilang|habis)`,
		`${LAMA}|${PERASAAN}|~(gym|bau|tugas|bus|lari|saking|krl)@`
	),
	// Blood
	rule(
		`(batuk|berak|muntah|kencing|bab|pipis) <>darah/(pendarahan|perdarahan) <>(parah|terus|deras|hebat|banyak)/darah@ <2>(gak (mau )?berhenti|banyak banget|ngucur|di ?mana mana)`,
		`${LAMA}|~(game)`
	),
	across(
		`(kecelakaan|ketabrak|ditabrak|tabrakan|tertabrak)%%(pingsan|gak (sadar|gerak|bisa gerak)|kejepit|berdarah|darah|luka parah|terjepit)`
	),
	across(
		`(darah@|pendarahan|perdarahan)%%(gak (mau )?berhenti|banyak banget|deras|terus terusan)/(hamil|kandungan)%%(keluar darah|pendarahan|perdarahan|ketuban)/(keluar darah|pendarahan|perdarahan)%%hamil/ketuban@ pecah/digigit ular`,
		`${LAMA}|~patah hati`
	),
	across(
		`(kepala@ <2>(kebentur|kejedot|terbentur|kepentok)|(kebentur|kejedot|terbentur|kepentok) kepala@)%%(gak nyambung|linglung|lupa(?! (nunduk|pakai))|kabur|(?<!karena )(?<!saking )ngantuk|pingsan|bingung(?! kok)|muntah@)/(jatuh|kecelakaan)%kepala@%(gak nyambung|linglung|lupa|muntah@|ngantuk|pingsan|bingung)`
	),
	// What a stroke looks like
	rule(
		`(jadi|mendadak|tiba tiba|barusan|tadi|sekarang) <3>(mencong|lumpuh|mati rasa|pelo|cadel)/(tiba tiba|mendadak) <3>gak bisa (ngomong|bicara|jalan|gerak|bergerak|digerak@)/(dia|beliau|${NEAR_ID}|mbah)(ku|nya)? (barusan|tadi|sekarang)( (pagi|malam|siang))? <>gak bisa (ngomong|bicara|jalan|gerak|bergerak)/(pelo|cadel) (tiba tiba|mendadak)/(ngomong|bicara)@ <3>(gak jelas|pelo|cadel|ngaco)%%(tangan|kaki|muka|wajah|turun|lemes|lemas)@/(tangan|kaki|muka|wajah)@ <2>(mencong|lemes|lemas)%%(ngomong|bicara)@/lumpuh (sebelah|separuh)/(muka|wajah|mulut)@ <>(jatuh|turun) sebelah`,
		`${LAMA}|${PERASAAN}|~(habis lari|saking)`,
		'(tahun (yang )?lalu|sejak (tahun|lahir))'
	),
	rule(
		`(sebelah|separuh|setengah) (badan|tubuh|muka|wajah)@ <>gak bisa (ge?rak|digerak@)/(badan@ <>panas|suhu (badan|tubuh)@|demam@|${DIA} <2>panas@)%%4[12]`
	),
	// By name
	rule(
		`((kena |kayaknya )?stroke|serangan jantung)`,
		`(my|the|_'s|an?|her|his) stroke~|${LAMA}|${PERASAAN}|~(back ?stroke|genius)/pernah (kena |punya )?(stroke|serangan)`,
		CERITA
	)
];
