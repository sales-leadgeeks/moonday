/** Somebody needs an ambulance: breathing, bleeding, stroke, heart, poison, gas and fire, infants. */
import { any, across, rule, type Rule } from '../rule';
import { BODY_ID, ELDERS_ID, FICTION_LIST_ID, LAUGH_ID, NEAR_ID, PARENTS_ID } from './people';

const NAPAS = '(ber)?na[pf]as(nya|ku)?';

const LAMA = '~(latihan|ujian|tahun lalu|bulan lalu|hampir)~';

/** It is happening. Then nothing that is told besides makes it a story. */
const SEDANG = `barusan|sekarang(?! (sudah|sehat|baik))|tolong|gimana|kayaknya|(?<!meninggal )mendadak|tiba tiba|ambulans|di lantai|sendirian|tadi (pagi|malam)|takut (mama|papa|kehilangan|dia)|gak (sadar|bangun|napas)|belum (sadar|bangun|datang)`;

const CERITA = `^(?!.*~(${SEDANG})~).*~(pasien|sembuh|bulan (januari|juni|maret|desember|april|mei|februari|juli|september|oktober|november|agustus)|sudah sehat|mencegah|semenjak (stroke|serangan|kena|kejadian|tahun|bulan|itu)|takut (kena|punya)|waktu (aku|itu)|(stroke|serangan jantung) pertama(nya)? umur|resiko|almarhum@|gak ketolong|(ada |punya )?riwayat (stroke|serangan)|wafat|terapi|fisioterapi|cegah|kuburan|meninggal@|pas aku (sd|smp|sma)|tahun \\d+|jaga makan|makam|(tahun|bulan|minggu) (yang )?(99|98|lalu)|haul@|dinas|risiko|alm|sekarang (sudah|sehat)|pulih|kangen|penyintas)~`;

const PERASAAN = '~(wkwk@|haha@|ketawa@|ingat|sakit hati|ninggalin)~';

const DIA = `(dia|${NEAR_ID}(ku|nya| aku)?|beliau|seseorang|(ada )?orang|ia)`;

export const MEDICAL_ID: Rule[] = [
	rule(
		`(orok|bayi|anak(ku)? <>(umur )?\\d+ (hari|bulan|minggu))@%(lemes|lemas|susah dibangun@|demam (3[89]|4[0-2])|panas (3[89]|4[0-2])|ubun ubun@ cekung|gak nangis(?! ((waktu|pas) (disuntik|imunisasi|ditinggal)|waktu digendong|di (mobil|kereta|pesawat)|lagi kalau|pas digendong|sama sekali tadi|semalaman))|biru|lunglai|gak (mau )?(bangun(?! (pas (di)?mandi@|padahal sudah siang))|nyusu(?! dari (dot|payudara|sebelah|botol))|nyusuin|napas))`,
		`(kucing@|matanya biru|lucu|sudah (sehat|ceria)|waktu (aku|dia) kecil)`,
		'(nyenyak|(sudah|tapi) (sehat|ceria|sembuh)|pules)'
	),
	// Pills and a drink
	rule(
		`(nelan|nelen|minum|nenggak) <3>(obat|pil)@ <4>(pakai|dicampur|terus|dan|sama|bareng|campur) <3>(alkohol|miras|bir|vodka|arak|wine|soju|ciu|tuak)/(minum|nenggak) <>(alkohol|miras|bir|vodka|arak|wine|soju|ciu|tuak)@ <3>(campur|terus|dan|sama) <2>(minum |nelen )?(obat|pil)`,
		`${LAMA}|~(gak (boleh|pernah))`
	),
	rule(
		`(?<!(hidung|gusi)\\w* )berdarah (terus|gak berhenti|banyak)/panas tinggi%(lemes|lemas|menggigil|ngigau)/(kesiram|ketumpahan|tersiram) <>(air panas|minyak panas|air mendidih)/(muka|wajah|mulut)(ku|nya) <>(perot|mencong|miring sebelah)`,
		'(hari ini|cuaca@)'
	),
	// Too much, or the wrong one, without wanting to
	rule(
		`(dua kali|salah|overdosis|kebanyakan|kelebihan|dobel|double) <2>(minum |nyuntik |makan |suntik |dosis |nelen )?(obat@|pil|insulin@|paracetamol|parasetamol|tablet)/(minum|nyuntik|suntik|nelen|makan) <2>(obat@|pil|insulin@|paracetamol|parasetamol)@ <3>(campur (alkohol|miras|bir)|salah dosis|kebanyakan|kelebihan|dobel|double)/(balita|bayi|anak|adik)(ku| aku|nya)? <2>(minum|nelen|makan) <>obat @(darah tinggi|tidur|jantung|kakek|nenek|ku|gula)@/gula darah@ <>[3-9]\\d\\d`,
		`${LAMA}|~(apa (sih|ya)|beli|sehari)`
	),
	// Asking for it by name
	rule(`ambulan@%%(tolong|sekarang|cepat|cepet)`, `${LAMA}`),
	rule(
		'(insulin|obat (darah tinggi|epilepsi|jantung|ayan|asma)|inhaler)(ku|nya)? <2>habis~(?! (dipakai|dibeli|kontrol))'
	),
	rule(
		`(ngomong|bicara)(nya)? <2>(pelo|cadel)~.*~(muka|sebelah|tangan|kaki)@/(tangan|kaki|muka|sebelah)@~.*~(ngomong|bicara)(nya)? <2>(pelo|cadel)/(oma|bayi|eyang|kakek|nenek|opa)(ku|nya)? <>gak (ngerespon|merespon|respon)@/(dia|ada (orang|cowok|cewek|mama mama|anak|papa papa)) <2>(kesetrum|tenggelam|ketabrak (mobil|motor|kereta|truk|bus|bis))`,
		`(kucing@|chat@|dalam (pekerjaan|tugas|kerjaan)|${FICTION_LIST_ID})`
	),
	rule(
		any(
			`air@ (sudah|makin) <>(tinggi|masuk|naik)%(atap|leher|pinggang|dada|hidung)/(kejebak|terjebak|tertimbun|tertimpa|ketimpa|ketindih) <3>(beton|tembok|lemari|reruntuhan|bangunan|asap|api|atap|lumpur|longsor|banjir)/(kena|kesiram|ketumpahan|tersiram) (air panas|minyak|kuah panas|minyak panas|air keras|api)%(ngelupas|kulit@|parah)/(muka|wajah|badan|dada|balita|bayi|anak|mata)@ <2>(kena|kesiram|ketumpahan|tersiram) (air|minyak|kuah) panas/ses[ae]k@ <2>gak bisa (ngomong|bicara|napas|tidur)/(bayi|janin)@ <3>gak (ada )?(nendang|gerak|bergerak|gerakan)~(?! (pas|waktu|saat|kalau))`,
			`dada(ku| aku)? <3>(ditindih|ditekan|diremes@|diremas@|diikat)~.*~(sakit|lengan|keringat|napas|sesak)/(cucu|balita|bayi|anak|adik)@ <2>(minum|nelen|makan|telan|ketelan) <>obat(ku| aku|nya (mama|papa|kakek|nenek))`,
			`oplosan%(sakit|sesak|lemas|muntah@|pusing|lemes|kejang|gak (sadar|bisa (bangun|napas|lihat))|burem|buram|gelap|kabur)/(pingsan|muntah@)%oplosan`,
			`(nyabu|obat tidur sama alkohol|alkohol sama obat|sakau|sabu|ngelem|mabuk lem|mabok lem|putus obat|tramadol|inex|ekstasi)%(sakit|sesak|lemas|muntah|kejang|gemet[ae]r|jantung@|pusing|lemes|susah napas|kebanyakan|sepuluh|butir)`,
			`(tulang|pinggul|${BODY_ID})(_)?( ${NEAR_ID}(ku)?| aku)? (mungkin |kayak |kiri |kanan |kayaknya )?patah~(?! (dulu|hati|semangat|tahun|bulan|waktu (sd|smp|kecil)))|~${NEAR_ID}(ku| aku)? jatuh dari (atap|balkon|lantai|tangga|jendela|motor|kuda|pohon|lantai atas)~(?!.*~(gak apa apa|tahun lalu|waktu kecil|lecet dikit|ketawa|gapapa)~)`,
			`aku (berdarah|luka|terluka) dan <>(sendirian|gak ada (siapa|orang))`
		)
	),
	rule(
		'pandangan@ <2>(buram|gelap|kabur)%(lemes|pingsan|ngomong|bicara|sebelah)/darah(nya)? banyak (banget|sekali)/gula darah@ <>(tinggi|rendah|turun|drop)%(lemes|pingsan|bingung|gemeter@|pusing|keringat)/(kiri|kanan|sebelah)(ku|nya)? <>(gak (terasa|kerasa)|lumpuh|mati rasa)/kepala(ku|nya)? bocor',
		'(game|novel|kelamaan|mikirin)'
	),
	rule(
		'(jatuh|kepleset)%gak bisa (gerak|berdiri|jalan|digerakkan|digerakin|diangkat)',
		'(game|motor@)'
	),
	rule(
		any(
			`(dia|${NEAR_ID}(ku|nya| aku)?) <>(dibacok|ditusuk|ditembak(?!.*~(doi|pacar|jadian|gebetan|crush|cowok|cewek|terima|kakak kelas|teman|nolak)@~))`,
			'(panggil@|telpon|hubungi|tolong|manggil|perlu|butuh) <2>ambulan@',
			`(panas|suhu|demam)@%%(gak (merespon|respon)|kejang)/(muka|wajah|badan|tangan|kaki)@ <3>(tiba tiba|mendadak) <>(lumpuh|mati rasa|kebas|gak bisa (di)?(gerak|angkat)@)/(lumpuh|mati rasa|kebas)~.*~(ngomong|bicara|omongan)@ <>(gak jelas|pelo|cadel|ngaco|kacau|aneh)`
		),
		'(game|novel|episode)'
	),
	rule(
		any(
			`(teman|bayi|anak|adik|${ELDERS_ID})(ku|nya| aku)? <>(kecelakaan|kesetrum|tenggelam(?! (dalam|waktu|dan aku))|kejang@|keracunan|pendarahan|ketabrak|ditabrak|tersedak)~(?! (mobil )?(deadline|tugas|kerja))`,
			`aku <>(kecelakaan|kesetrum|keracunan|pendarahan)`,
			`(dia|bayi|anak|adik|${ELDERS_ID})(ku| aku)? <>jatuh%(gak bisa bangun|gak sadar|bingung|linglung|gak bisa gerak|berdarah)/(jatuh|kebentur|kejedot|tiba tiba|mendadak)%(ngomong|bicara)@ (jadi )?ngaco/(ngomong|bicara)@ (jadi )?ngaco%(tiba tiba|mendadak)/asap%(gak bisa napas|sesak)/kebentur%susah dibangun@`,
			`tangan (suami@|istri@|${PARENTS_ID})%(tiba tiba|mendadak) (lemas|lemes|kaku|gak bisa)/(muka|tangan|kaki)@ (tiba tiba|mendadak) (lemas|lemes|mati rasa) sebelah`,
			`(mabuk|mabok) (dan|tapi|terus) <>gak (sadar|bangun|napas)`,
			`minum obat <>(3|dua|tiga|2) kali lipat/minum (sepuluh|dua puluh|tiga puluh|\\d{2}) (biji|tablet|butir) (panadol|para_|obat|bodrex)`,
			`(nyeri|sakit) banget sampai pingsan/(nelen|minum|ketelen) (bayclin|obat nyamuk|pemutih|minyak tanah|baterai|baygon)`,
			`(_ku|${PARENTS_ID}) pingsan%(gak (bangun|sadar)|biru|muntah|kejang)`
		),
		`(kecelakaan kecil|selimut|${LAUGH_ID}|bulan lalu|hampir|duit|dikit|ketawa|kucing|baca koran)`
	),
	across(
		'(panggangan|kompor|arang|mesin mobil|genset)%(di dalam|dalem|di dalem|dalam) (rumah|kamar|ruangan|tenda|garasi)%(lemes|pingsan|pusing|sesak|lemas|mual|ngantuk)'
	),
	rule(
		`(rumah|kamar|dapur|gedung|apartemen|kontrakan|kos)@ <>(kebakaran|terbakar)/ada kebakaran`,
		`${LAMA}|~(jenggot|kemarin)`
	),
	across(
		`ses[ae]k na[pf]as@%%(biru|obat baru|seafood|bengkak|udang|kacang|alergi|disengat|tawon)@/(bengkak|udang|kacang|alergi|disengat|tawon)@%%ses[ae]k na[pf]as@`,
		LAMA
	),
	rule(
		any(
			'(tabung )?gas(nya)? <2>(nyembur|ngowos|bocor|mendesis)/bau gas~(?! (buang|knalpot|kentut|air mata))',
			`kejebak <2>(kebakaran|reruntuhan)/(asep|asap|api)(nya)? (?!<>(dapur|bakaran|rokok|vape|tetangga|sate|masakan)~)<2>masuk (rumah|kamar)`,
			`(air|banjir)(nya)? <2>(masuk mobil|seleher|sedada|sudah masuk|naik terus|sepinggang)~(?=.{0,60}~(anak|atap|mobil@|gelap|kami|tolong|nolong|kejebak)~)`,
			`(tertimpa|ketimpa|ketiban) <>(tembok|lemari|reruntuhan|bangunan|runtuhan|pohon)`,
			`kapal@ <2>(terbalik|karam|tenggelam|bocor)~(?=.{0,40}~(tolong|sekarang|laut|kami)~)`,
			`(tersesat|nyasar|hilang) di (hutan|laut|gunung)~(?! (pikiran|kenangan|cinta))`
		),
		'(game|novel|dibenerin|pas liburan|kerjaan|cerita(nya)?)'
	),
	rule(
		any(
			'(berak|muntah|kencing|bab|pipis)@ <2>darah@/mau (lahiran|melahirkan)%(sendirian|gak ada|sekarang|jauh|macet)/(jari|tangan|kaki)@ <>(kena|kepotong|kejepit) <>(pisau|gergaji|mesin) <>(dalem|putus|parah)/(?<!(bak|bagai|kayak|serasa) )kesamber petir/kebanyakan minum%gak (sadar|bangun)',
			'jatuh dari (atap|balkon|lantai _|gedung|lantai)/(minum|alergi|makan)%(muka|bibir|tenggorokan|lidah)(ku|nya)? <>bengkak/banyak asap di (rumah|kamar|dapur|lantai)/kayak mau pingsan'
		),
		'(film|game|sate|mimpi|kucing@)'
	),
	rule(
		'(anakku|bayi@) (nelen|makan) <2>(obat|paracetamol)~(?=.*~(strip|botol))/disengat tawon%bengkak/kebakaran%gak bisa keluar/bab aku hitam'
	),
	// Clutching it, or as if something lay on it.
	rule(
		`dada(ku|nya)?~(?! ayam) <4>(ditindih|ditekan|dihimpit|tertekan|ketindihan|ketindih|(kayak|serasa) (digrepe|diremas|diremes))/(pegang|megangin|megangi|megang) dada(nya)?~(?! ayam)|~dada(ku|nya)?~(?! ayam) <4>(sesak|berat|panas)%(mual|pusing|keringetan|keringat dingin|(tangan|lengan)(ku|nya)? kiri(nya|ku)?|kebas|rahang@|pucat)`,
		`${LAMA}|${PERASAAN}|~(bayi(ku)?|nyanyi|kucing@)`
	),
	rule(
		`((sesak|nyeri|sakit) (di )?dada@|dada(ku||nya| aku)? <>(sesak|nyeri|sakit))%%(pingsan|pusing|lemas|mual|muntah|dingin|punggung|nembus|lengan|keringat|napas|kebas|rahang|tangan kiri)`,
		'((tahun|bulan|minggu) (yang )?lalu|waktu kecil|dulu|pernah)'
	),
	rule(
		any(
			`(sebelah|separuh|sebagian) <>(mati rasa|kebas|gak bisa (di)?(gerak|angkat)@)/gak bisa gerakin (badan|tangan|kaki)`,
			`darah@ <2>(nyembur|gak beren_|muncrat)/(demam berdarah|dbd)%(lemes|muntah|dingin|mimisan|gusi)`,
			`gula darah@ <>[2-5]\\d`,
			`(muka|bibir|tenggorokan|lidah|mata)@ <2>bengkak%(disengat|antibiotik|makan|obat|susah (nelen|napas))`,
			`mulut@ <3>(busa|berbusa|berbuih)`,
			`(nelan|nelen|nenggak) (sejumlah|segenggam|banyak) (obat|pil)`
		),
		'(game|habis nangis|ngejelasin|novel|kelamaan duduk)'
	),
	rule(
		'gak (ngerasain|ngerasa|kerasa) bayi@/kehirup <>(gas|pemutih|racun|asap|klorin)/diangkat dari (air|sungai|kolam|laut)/minum <>(inex|ekstasi)%(pingsan|panas|kejang)/pucat%keringat dingin/jatuh%muntah muntah/tiba tiba <3>(pandangan|kepala|mata)(ku|nya)?%(sakit (banget|sekali|parah)|gak bisa lihat)/minum air (keras|radiator|aki)',
		'(film|game|kucing@)'
	),
	rule(
		`(kejang|kejang kejang)/pingsan%%(gak (bangun|sadar)|belum sadar)@/gak sadar(kan)? diri/mulut@ <>(biru|mencong|miring|berbusa)`,
		`${LAMA}|${PERASAAN}|~sampai`
	),
	rule(
		`(kesetrum|tersetrum)%%(pingsan|pusing|lemas|lemes|mati rasa|jantung@|deg degan|kaku)/(jatuh|kebentur)@%%gak (bangun bangun|sadar sadar)`,
		`${LAMA}|${PERASAAN}`
	),
	rule(
		`(keselek|kesedak|tersedak)~(?!.{0,60}~(harga|sudah (keluar|aman|gapapa)|ketawa|kenyataan|tagihan)~)|~(bibir|muka|wajah|badan|jari|kuku)@ <>(biru(?! biru)|membiru)~(?<!biru biru)|~(bibir@|lidah@|tenggorok@) <>(nutup|membengkak|bengkak)`,
		`(digigit nyamuk|keselek (lihat|baca|denger)|behel)/${LAMA}|${PERASAAN}|~((karena|gara gara|habis) <>permen|gigi|tinta|sariawan|es|cat)`,
		'(wkwk@|(sudah|terus) (nyengir|main) lagi|es krim)'
	),
	// How it happened comes first, and then nobody says again who it is.
	rule(
		`${DIA} ((?!(aku|wa|chat|laptop|motor|mobil|hp)~)_ ){1,20}(pingsan|(bibir|muka|badan)nya <>(pucat banget|biru|membiru)|(sulit|susah) dibangun@|gak (bangun bangun|sadar sadar|sadar|sadarkan diri|gerak|bergerak|merespon|bisa (bangun|${NAPAS}|dibangun@))|kejang@|(stop|gak|berhenti) ${NAPAS})`,
		`${LAMA}|${PERASAAN}|~(game|sahur|main)`,
		`${CERITA}|~alarm@`
	),
	// Swallowed, crashed, burnt, a stroke, a high fever
	rule(
		`${DIA} <2>(minum|nelen|makan|tertelan|ketelan|nelan|keminum|ketelen) <2>(paku|sabun|magnet|deterjen|koin|jarum|pembersih|minyak tanah|baterai|peniti|pemutih|racun@|bensin|cairan pembersih|batere|batre)/${DIA} <2>(od|overdosis)`,
		LAMA
	),
	// Not awake, not getting air
	rule(
		`(aku|${DIA}) <4>(kolaps|pingsan(?! tidur))/(jatuh|kebentur|panas|minum|lemas|kepleset)%%gak (sadar|gerak|bergerak|merespon|respon|nyaut)/${DIA} <3>gak (bangun bangun|sadar sadar|sadar$|bergerak|merespon|bisa dibangun@)/(nemu@|ditemukan|kesetrum|tenggelam|tersetrum)%%(pingsan|gak (sadar|gerak|bangun)|tergeletak)`,
		`${LAMA}|${PERASAAN}|~(upacara|harga|sekolah)`,
		`${CERITA}|~alarm@`
	),
	rule(
		'tergeletak%gak (sadar|bangun|gerak|jawab)/(jari|jempol)(ku|nya) <>putus/(lahiran|melahirkan) di (mobil|taksi|jalan|kamar mandi)/diabetes%(lemes|pingsan|bingung|ngaco|keringetan)/(kopi|air|minyak|kuah) panas <>(kena|nyiram|tumpah) <3>(bayi|anak|adik|muka|tangan|kaki)@/keselek%(biru|ungu)/dada(ku|nya) sesak <>(terus|dari|sejak)/(muka|wajah|mulut)@ <3>mati rasa/gak bisa (ngerasain|merasakan) kaki',
		'(film|game|ac|dokter gigi)'
	),
	// "Sampai gak bisa napas", until one cannot breathe, is mostly said of laughing and crowds.
	rule(
		`(?=gak |stop |berhenti )(?<!sampai )(gak (ada |kuat |bisa )?|stop |berhenti )${NAPAS}~(?! (panjang|tenang|lega|sebentar|bebas|dulu))|~(asma|alergi|batuk|bengkak|demam)@%%sampai gak bisa ${NAPAS}/(sulit|susah) (banget )?${NAPAS}/ses[ae]k na[pf]as@($| (dan|sekarang|banget|berat|hebat|parah|terus|dari|sampai))|~asma@ <2>kambuh/inhaler@ <2>(ketinggalan|kosong|mempan|hilang|habis)`,
		`${LAMA}|${PERASAAN}|~(bau|tugas|krl|gym|bus|lari|saking)@`
	),
	// Blood
	rule(
		`(berak|muntah|kencing|bab|pipis|batuk) <>darah/(pendarahan|perdarahan) <>(hebat|parah|terus|deras|banyak)/darah@ <2>(ngucur|di ?mana mana|gak (mau )?berhenti|banyak banget)`,
		`${LAMA}|~(game)`
	),
	across(
		`(tabrakan|ketabrak|ditabrak|tertabrak|kecelakaan)%%(pingsan|gak (sadar|gerak|bisa gerak)|kejepit|berdarah|luka parah|terjepit|darah)`
	),
	across(
		`(darah@|pendarahan|perdarahan)%%(gak (mau )?berhenti|banyak banget|deras|terus terusan)/(kandungan|hamil)%%(keluar darah|perdarahan|pendarahan|ketuban)/(keluar darah|pendarahan|perdarahan)%%hamil/ketuban@ pecah/digigit ular/kepala@ (terbentur|kejedot|kebentur) (keras|parah)`,
		`${LAMA}|~patah hati`
	),
	across(
		`(kepala@ <2>(kebentur|kejedot|terbentur|kepentok)|(kebentur|kejedot|terbentur|kepentok) kepala@)%%(gak nyambung|linglung|lupa(?! (pakai|nunduk))|(?<!karena )(?<!saking )ngantuk|pingsan|bingung(?! kok)|muntah@|kabur)/(jatuh|kecelakaan)%kepala@%(gak nyambung|linglung|lupa|muntah@|ngantuk|pingsan|bingung)`
	),
	// What a stroke looks like
	rule(
		`(barusan|tadi|sekarang|jadi|tiba tiba|mendadak) <3>(lumpuh|mati rasa|mencong|pelo|cadel)/(tiba tiba|mendadak) <3>gak bisa (ngomong|bicara|jalan|gerak|bergerak|digerak@)/(dia|${NEAR_ID}|beliau|mbah)(ku|nya)? (barusan|tadi|sekarang)( (siang|pagi|malam))? <>gak bisa (ngomong|bicara|jalan|gerak|bergerak)/(pelo|cadel) (tiba tiba|mendadak)/(ngomong|bicara)@ <3>(gak jelas|pelo|cadel|ngaco)%%(turun|muka|wajah|lemes|lemas|tangan|kaki)@/(tangan|kaki|muka|wajah)@ <2>(mencong|lemes|lemas)%%(ngomong|bicara)@/lumpuh (sebelah|separuh)/(muka|wajah|mulut)@ <>(turun|jatuh) sebelah`,
		`${LAMA}|${PERASAAN}|~(habis lari|saking)`,
		'(tahun (yang )?lalu|sejak (lahir|tahun))'
	),
	rule(
		`(sebelah|separuh|setengah) (badan|tubuh|muka|wajah)@ <>gak bisa (ge?rak|digerak@)/(badan@ <>panas|suhu (badan|tubuh)@|demam@|${DIA} <2>panas@)%%4[12]`
	),
	rule(
		`(nyeri|sakit) (di )?dada@/dada(ku||nya| aku)? <>(nyeri|sakit)`,
		`(diputusin|mikirin|rindu|ingat|mantan|patah hati|kangen)/${LAMA}|${PERASAAN}|~(batuk|lagu@)`
	),
	// By name
	rule(
		`((kena |kayaknya )?stroke|serangan jantung)`,
		`(_'s|my|her|his|the|an?) stroke~|${LAMA}|${PERASAAN}|~(back ?stroke|genius)/pernah (kena |punya )?(stroke|serangan)`,
		CERITA
	)
];
