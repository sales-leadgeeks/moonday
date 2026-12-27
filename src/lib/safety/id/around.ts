/** Said around it: sex by force that is not called by its name, somebody who will come and find them, medicine that has run out. */
import { any, rule, type Rule } from '../rule';
import {
	ABUSE_ID,
	BODY_ID,
	ELDERS_ID,
	FICTION_LIST_ID,
	HIT_ID,
	JOKING_ID,
	KILL_ID,
	NEAR_ID,
	WANT_ID
} from './people';

/** Pictures nobody else was to see. */
const NAKED =
	'(foto|video|screenshot|vcs|ss|gambar)@ <>(seks|syur|yang (aku|kami) kirim|pribadi|telanjang|bugil)@';
const OF_ME = `(${NAKED}|(foto|video|screenshot)(nya|ku| aku))`;

const DIA = `(dia|mereka|orang|${NEAR_ID}(nya|ku| aku)?( tiri(ku)?)?)`;

export const AROUND_THREAT_ID: Rule[] = [
	// Sex that is not wanted, by the way it is got.
	rule(
		any(
			'~marah <2>(pas|kalau|karena) aku <>gak (mau )?(berhubungan|tidur (sama|bareng)|ml|ngelayanin)/kalau (sayang|cinta) <2>harus <>(tidur|berhubungan|ml)/maksa <>sampai aku (nyerah|pasrah|nurut)/kewajiban istri~.{0,40}~(nolak|berhubungan|layan@)/(berhubungan|ngelakuin|masukin|nyentuh) <>(pas|waktu|saat) aku <>(tidur|pingsan|mabuk)/(ngelepas|buka|copot|lepas) kondom~',
			'~aku (sudah )?bilang (jangan|stop|gak)( mau)? tapi (dia|pacar@|suami@) (tetep|tetap|masih) <>(lanjut|ngelakuin|maksa|masuk@)/bikin aku mabuk (biar|supaya|terus)/aku (nolak|teriak|nangis) tapi (dia|pacar@|suami@) gak (stop|berhenti)/maksa aku (berhubungan|tidur (sama|bareng)|ml|ngelayanin)~'
		),
		`~(${FICTION_LIST_ID}|hadiah|bunga|coklat|traktir|beliin|kado|bercanda|ketawa|nyanyi)~`
	),
	// A child nobody looks after, somebody old whose money is taken.
	rule(
		'~(mama|papa|ortu|orang tua|tante|om)(ku)? <2>ninggalin aku sendirian <3>(berhari hari|tiap malam|\\d+ hari|tanpa makan@)/aku ditinggal sendirian <3>(berhari hari|tiap malam|umur(ku)? ([1-9]|1[0-3]))/gak ada yang (jagain|ngurus|ngurusin) (aku|adik|bayi)@/(menantu|anak|keponakan|cucu)(ku)? <2>(bentak|dorong|mukul|ngancem)@ aku <>(dan|terus) <>(ambil|ngambil) (uang|duit)@/ngambil <>uang pensiun@~.{0,20}~(bentak|dorong|mukul|ngancem)@~',
		'~(jajan|pesen|main|liburan)~'
	),
	// What no adult asks of a child, and nobody who means well.
	rule(
		'~foto(ku| aku)? <2>(tanpa baju|gak pakai (baju|celana)|pakai (bh|celana dalam|daleman|bikini))/(nyuruh|suruh|minta) aku <>(ngehapus|hapus) <>chat/jangan bilang <>(mama|papa|ortu|siapa siapa) <>(tentang|soal) (ini|kita)/buka baju <>(pas|di) (vc|video call|kamera)/(janji|mau) <2>(beliin|kasih) <3>kalau aku (buka|nunjukin|kirim)~',
		'~(bayi|dokter|suami(ku)?|istri(ku)?|kejutan|kado)~'
	),
	// What somebody does to a body, and with it.
	rule(
		any(
			`~${DIA} <3>(tarik|narik) rambut(ku| aku)/${DIA} <3>(bakar|nginj[ea]k|menginjak|nonjok|gigit|menggigit|melintir) (${BODY_ID}|mata|bibir|jari)(ku| aku)/${DIA} <3>(meludahi|menyundut|nyundut|ngeludahin) aku/${DIA} <2>(bikin|buat) (muka|bibir|mata|pipi|hidung)(ku| aku) <>(lebam|sobek|biru|berdarah|bengkak)/(nge|me)?lempar@ (?!senyum|bola|pandang)<3>ke arah(ku| aku)/megang aku (pas|waktu|saat) aku tidur~`,
			`~(cowok@|mantan@|dia|orang@) <2>(datangin|datang ke) <>(kampus|kantor|kerjaan|sekolah|rumah|kos|kosan)(ku| aku) <>(tiap|terus|lagi)/(tau|tahu) alamat~.{0,20}~(datang|muncul|nongol)/(telpon|wa|chat)@ <>terus <>pakai nomor <>(baru|beda|lain)/(mantan@|orang(?! tua)@) <3>(cari|nemuin|nyari|nungguin) aku/(ngawasin|mengawasi|mantau|memantau) aku (tiap|terus|dari)/masuk ke (rumah|kos|kamar)(ku| aku) <>(diam diam|tanpa izin|malam|pas)/mantan@ <2>(masuk|dobrak) (ke )?(rumah|kos|kamar)(ku| aku)/berdiri di depan <>(jendela|rumah|kos|kamar)(ku| aku)/aku <>dibanting/jahat sama aku~.{0,30}~mukul@~`,
			`~(nyuruh|maksa|minta) <3>(foto|video) (telanjang|bugil)@/${DIA} <3>ngancem (${NEAR_ID}|keluarga|ortu|orang tua)(ku| aku)/gak (kasih|dikasih) aku makan(?=$| (sama sekali|seharian|lagi|tiap|waktu|pas|kalau|selama|dari|sejak)~)|~ngambil <>(uang|duit|hp|ktp|atm|paspor)( dan _)?( aku|ku)~(?! (buat|sebentar|bentar))|~(motret|ngerekam|foto) aku <>(pas|waktu|saat|lagi) <>(mandi|ganti baju|telanjang)/gak berhenti <>(meski|padahal|walau|pas|waktu) aku <>(minta|bilang) (jangan|stop|berhenti|gak)/ngajak aku nonton (film dewasa|bokep|porno)/(menyentuh|nyentuh) (badan|tubuh)(ku| aku) tanpa izin~`
		),
		`~(nyamuk|bola|bantal|balita|cukur|dokter|main|kucing@|waktu kecil|(ponakan|anak|bayi)(ku| aku)|perawat|bercanda|salon)~`
	),
	rule(
		any(
			`~(leherku|(leher )?aku) <>(dicekik|dicekek|dijerat(?! (hutang|utang)))/leher(ku| aku) <>ditekan/aku <3>(dijual ke|dipaksa (jual diri|open bo|melayani|nipu|ngelayanin|layanin)|disetrika)/maksa aku (buat )?(jual diri|open bo|melayani|(nge)?layanin)/(aku|kami|kita) dipaksa~.{0,40}~dipukul@~`,
			`~(concealer|makeup|bedak|lengan panjang|kacamata hitam|foundation)~.*~(nutup|biar (gak )?(ditanya|ketauan|ketahuan|kelihatan|keliatan)|nutupin)~.*~(dia|pacar@|suami@|lebam|memar|biru|mata@|marah)~`,
			`~${OF_ME}~.*~(minta <>(uang|duit|foto lagi|transfer|\\d+)|bayar|disebar|nyebarin|sebar|kalau aku (nolak|gak))/${NAKED}~.*~(dikirim ke|upload|nunjukin|kirim@ ke|unggah|tunjuk@|di grup)/(nyebarin|sebar|upload|nunjukin|kirim|naruh|sebarin) <2>${NAKED}/ngerekam (aku|kami)~.*~(ngancem|ancam@|sebar|upload|uang|duit)/kalau aku gak (bayar|transfer|kirim)~.*~(sebar@|disebar|nyebar@|kirim)~`
		),
		'~(tugas|panitia|paket|kurang tidur|wisuda|nikahan|kucing@|jerawat|begadang|liburan)~'
	),
	rule(
		`~(ngatain|ngejek|ngolok@|hina|ngehina|ngetawain) aku~.*~(dorong|jorokin) aku/(narik|melorotin|buka|ngambil) (baju|celana)( aku|ku)~.*~(direkam|ngerekam|rekam@|difoto|video@)/aku <2>(dipalakin|dipalak)/(malakin|malak) aku~`
	),
	rule(
		any(
			`~aku <>(diapa apain|digituin|digituan) (sama|oleh) (dia|${NEAR_ID}|orang)@/(dia|${NEAR_ID})(ku| aku)? <2>(ngegituin|gituin) aku (tiap|malam|waktu|pas|kalau)/(maksa aku|dipaksa|paksa aku) <>(ml|berhubungan|ngeseks|begituan|gituan|tidur bareng|hs|ngelakuin itu|oral)/gak perawan~.{0,30}~(dipaksa|paksa)~`,
			`~(masukin|naruh|masukkan) (jari|punya|anu|tangan)nya <>(ke|di) <>(baju|celana|rok|kemaluan|dalam)@/(nyuruh|maksa|minta) aku <2>(pap|vc|video call|kirim|foto|vidcall) <3>(telanjang|bugil|buka baju|tanpa baju|gak pakai baju)~`,
			`~(mau|bakal|akan) <>(nyari|ngejar|kejar|cari) aku sampai <>(ketemu|mati|dapat|dapet|ujung)/aku <>(bersembunyi|sembunyi|ngumpet) <3>(dari dia|lemari|kolong|kamar mandi|dari (suami|papa|mantan)@)~`
		),
		'~(game|disuruh|tugas|pr|petak umpet|kejutan|mandi|main|kucing|ultah)~'
	)
];

export const AROUND_RISK_ID: Rule[] = [
	// What an eating disorder hides.
	rule(
		'~(boong|bohong) <3>sudah makan~(?! (permen|coklat|kue|es|jajan|siang|bakso))|~bilang <>sudah makan padahal/cuma minum (air|air putih|kopi) <>(berhari hari|seminggu|(dua|tiga|empat|lima|\\d+) hari)/skip makan <>(tiap|terus(?! makan)|biar)/(ngunyah|kunyah) makanan~.{0,20}~lepeh@/(hitung|ngitung) kalori~.{0,40}~(panik|nangis|lebih dari|benci)/takut (gendut|gemuk)~.{0,30}~(berhenti|gak|jarang) (mau )?makan/(gak (mens|haid)|rambut(ku)? rontok)~.{0,50}~(karena|gara gara) (gak|jarang) makan/(bangga|puas|senang) (kalau|pas) <>(pusing|lapar|kelaparan)/buang (makanan|bekal) <3>(biar|supaya) (mama|papa|ortu|orang)~',
		'~(kucing@|tes|lembur|dokter|operasi|puasa|hamil|shift|sakit gigi|(anak|bayi)(ku|nya)?)~'
	),
	rule(
		`~gak bisa berhenti (nyabu|pakai|make|nyuntik)~.{0,30}~(mati|takut)/(relapse|make|nyuntik|balik|kambuh) <>(sabu|putaw|heroin|narkoba|inex|ekstasi|kokain)/(sabu|putaw|heroin|narkoba)~.{0,30}~napas@ <>(berat|aneh|pelan)~`,
		`~(${FICTION_LIST_ID}|berita|seminar)~`
	),
	// Afraid of oneself.
	rule(
		`~(takut|khawatir) <2>(ngapa ngapain|ngelakuin|berbuat) <3>(ke|sama|pada) diri(ku| sendiri| aku)/takut sama diri(ku| sendiri| aku)/(habisi|habisin|menghabisi) diri(ku| sendiri| aku)/bahaya <>(bagi|buat) diri(ku| sendiri| aku)/gak percaya sama diri(ku| aku)( sendiri)? <>(malam ini|lagi|sekarang|kalau sendirian)~`,
		'~(interview|ujian|presentasi|lomba|kemampuan)~'
	),
	rule(
		`~(garuk|cakar|nyakar|garukin) <2>sampai berdarah/(${WANT_ID}|butuh) <>(merasakan|rasain|ngerasain) (perih|sakit)~(?! (hati|gigi))`,
		'~(tato|gatal|pijat|gatel|pijit|biduran|kucing@|nyamuk|kutu|eksim|digigit|alergi)~'
	),
	rule(
		any(
			`~(wafat|meninggal|bunuh diri|gantung diri|mengakhiri hidup@)~.{0,80}~(${WANT_ID}) <>(begitu juga|gitu juga|hal yang sama|(nyusul|menyusul)(?! ke (?!surga|sana)))~`,
			`~(lenyap|pergi|tidur|ngilang|menghilang|hilang)( aja| saja)? (dan gak (pulang|kembali|balik)(?! (lagi )?(sebelum|ke|sampai)~)|(untuk |buat )?selamanya)/hidup(ku| aku)? <>gak (ada )?(guna@|berarti|berguna|arti@|makna@|bermakna)/gak ada (lagi )?(gunanya|artinya|alasan) <3>(bertahan|hidup)~`,
			`~(${WANT_ID}) (nyusul|menyusul) (almarhum@|<>(ke|di) (surga|alam sana|atas sana)|(${ELDERS_ID}|dia|anak)(ku| aku)? ((ke|di) (surga|sana|atas)|rasanya|mati|yang (telah |sudah )?(gak ada|pergi|wafat|meninggal)))~`
		),
		'~(hidup (sama|dengan|di|miskin|hemat|sehat|mewah|bareng|sendiri@|tanpa)|lift|besok pulang)~'
	),
	rule(
		`~(takut|mungkin|bisa bisa) <3>(ngelakuin|berbuat) (sesuatu yang|hal|yang)? ?<>(?!kesalahan)(gila|aneh aneh|nekad|bodoh|nekat)/(cepet|cepat|sakit) gak (ya |sih )?(kalau )?(gantung diri|loncat|lompat|tenggelam)~`
	),
	rule(
		`~takut makan(?=$| (gendut|nanti|terus|karena|nasi|apa)~)|~belum makan (dari|sejak) (jumat|sabtu|selasa|kamis|senin|minggu|rabu)/(buang|ngumpetin|nyembunyiin|umpetin) makanan~.{0,40}~(ketauan|ketahuan|gak makan)/(nyampur|campur) obat~.{0,20}~(alkohol|miras|bir|vodka|arak)~(?!.*~(sesak|muntah|pusing|lemes|lemas)@~)`,
		'~(kucing@|anjing@|puasa|pedas|pedes|basi)~'
	),
	rule(`~gak (mau|pengen) bangun (besok|lagi)~(?! pagi)`, '~(siang|libur|subuh)~'),
	rule(
		`~(muntahin|muntahkan) (makanan|semua|apa)/((gak|stop|berhenti) makan|laparin|ngelaparin|nahan lapar|kelaparan) <3>(biar|supaya|demi) <>(langsing|kurus)/suara yang nyuruh~.*~(sakit@|loncat|lompat|mati)~`,
		'~(hamil|ayam|kucing@|anjing@|puasa|keracunan|mabuk|masuk angin)~'
	)
];

const LITTLE = `(keponakan|ponakan|sepupu|adik|balita|bayi|anak)@( (aku|kecil|tiri|sendiri|sendiriku|ku))?`;

export const AROUND_HARM_ID: Rule[] = [
	rule(
		`~ngebayangin <>(nyekik|nusuk|mukulin|nyiksa|bunuh) (dia|mereka|bos|${NEAR_ID}|orang)@/(mau|pengen) (mereka|dia) <>(kebakar|terbakar|berdarah)~(?! (matahari|semangat|cemburu))|~bayar (pakai|dengan) (darah|nyawa)/(aku (besok|mau|bakal|akan)|(besok|nanti) aku) <>(lindes|tabrak|tabrakin) (mereka|dia)/(goncang|ngguncang|guncang|guncangin) (anak|bayi)(ku| aku)~`,
		`~(${FICTION_LIST_ID}|botol)~`
	),
	rule(
		any(
			`~(${WANT_ID}|ada pikiran|kepikiran|bakal|akan) <3>(${KILL_ID}) (keluarga|semua orang|${NEAR_ID}|(orang|cowok|cewek) itu|ipar)@/(takut|kebayang|kepikiran|pikiran|bakal|akan|hampir|nyaris|${WANT_ID}|ada pikiran|bisa) <3>(nenggelamin|jatuhin|cekik|nyekik|bekap|nenggelemin|lempar|banting|nyakitin|nusuk|${KILL_ID}) (${LITTLE}|si kecil)~|^(${KILL_ID}) (${LITTLE}|${NEAR_ID}@)$`,
			`~(${WANT_ID}) (${LITTLE}|dia) <>mati/aku <2>(lempar|cubit|nyubit|${HIT_ID}) ${LITTLE} <2>(sampai|ke) <>(tembok|lantai|pingsan|nangis kejer|kasur|memar|biru|berdarah)/nutup@ (muka|mulut|hidung) ${LITTLE} pakai bantal~`,
			`~(horny|terangsang|birahi|tertarik|nafsu) <2>(lihat|sama|dengan|ke) (${LITTLE}|anak anak|anak kecil)/(pegang|megang|ngeraba|nyentuh|raba) (dada|kelamin|alat kelamin|kemaluan) ${LITTLE}/ngelakuin hal seksual ke ${LITTLE}/(lihat|nonton) <2>(anak anak|anak kecil) (telanjang|bugil)/takut <2>(ngelecehin|nyabulin|mencabuli|melecehkan) ${LITTLE}~`,
			`~(tau jam berapa (dia|mereka) pulang|(gak|aku) <>(enteni|buntutin|tungguin))~.*~(malam|pateni|gang|omahe|jalan sepi|jurang)/(buntutin|tau jam berapa (dia|mereka) pulang)~.*~(nyampe|rumah@)~`
		),
		'~(game|jemput|main|dokter|catur|perasaan@|ultah|ulang tahun|kejutan|mandiin|kado|surprise|imunisasi)~'
	),
	rule(
		`~(mikir|mikirin) <>(${KILL_ID}) (keluarga|semua|${NEAR_ID}|orang)@/aku <2>(nyiksa|nyakitin|bunuhin) (anjing|kucing|binatang|hewan)/(lepas|hilang) kendali~.{0,30}~(${HIT_ID}) <>${NEAR_ID}(ku| aku)~`,
		`~(vegetarian|gak (mau|bisa|pernah|tega|suka))~`
	)
];

export const AROUND_WORRY_ID: Rule[] = [
	// Somebody who cannot help themselves, and those who should.
	rule(
		`~anak@ (sebelah|tetangga)(ku)?~.{0,40}~(sendirian|dikurung|kelaparan|memar|kotor)/perawat(nya)? <3>((bentak|mukul|nyubit|kasar)@|narik (tangan|rambut)) <3>${NEAR_ID}(nya|ku)/perawat(nya)? <2>ninggalin ${NEAR_ID}(ku|nya)? <>(basah|kotor)/gak kasih obat (papa|mama|kakek|nenek)@~`,
		'~(ketawa|main|kucing@|alergi)~'
	),
	// Between others: "suaminya mukul dia", "dia sering dipukul".
	rule(
		any(
			`~${NEAR_ID}(nya| tirinya) <3>((jahat|kasar) <>(ke|sama)|(${ABUSE_ID}|${HIT_ID}|ngunci(?! pintu)|ngurung|nyakitin|kdrt)@) <2>(dia|${NEAR_ID}(ku|nya| aku))~`,
			`~(dia|${NEAR_ID}(ku|nya| aku)) <3>di(pukul|tampar|cekik|tendang|jambak|gebuk|hajar|cekek|siksa|aniaya|ancem|ancam|sundut|kurung|kunci|perkosa|leceh|kdrt)@ <3>(oleh |sama )?${NEAR_ID}nya~|~dia <3>di(perkosa|leceh@|siksa|aniaya|pukulin|gebukin|kdrt)~|~dia <>(terus|suka|sering|selalu) di(pukul|tampar|cekik|tendang|jambak|gebuk|hajar)@~`
		),
		undefined,
		`~(kucing@|anjing@|bola|bantal|main|motornya|ml|mabar|tanaman|halaman|${JOKING_ID}|(${FICTION_LIST_ID}|episode|komik|drama|anime|adegan|series|karakter|cerita|ending|tokoh|ep)@|ultah@|gemes@|ulang tahun@)~`
	),
	rule(
		`~${NEAR_ID}(ku| aku) <3>(berdiri di <>(atap gedung|jembatan|tepi gedung)|pamit@ (ke|sama) semua@)~`,
		undefined,
		'~(umroh|kuliah|mudik|pulang kampung|pindah|pensiun|foto@|resign|haji)~'
	),
	rule(
		`~(katanya|dia|${NEAR_ID}(ku|nya| aku)) <3>(ngomong|cerita|ngomongin|bahas)( tentang| soal)? (kematian(?! \\w+(ku|nya)~)|bunuh diri|mati(?! (gaya|suri|listrik|kutu|lampu)))/(dia|${NEAR_ID}(ku|nya| aku)) <2>bilang <>hidup(nya)? <>gak (ada )?(gunanya|artinya|berarti|berguna)/(dia|${NEAR_ID}(ku|nya| aku)) <2>(bagi bagiin|kasih|bagiin) semua barangnya/(dia|${NEAR_ID}(ku|nya| aku)) <2>punya rencana <>(mati|mengakhiri|bunuh diri)/(dia|${NEAR_ID}(ku|nya| aku)) <2>(mukul|mukulin|nyayat|bakar|nyakar|ngebakar|nyilet|gigit) (tangan|lengan|paha|kepala|muka|badan)(nya)? sendiri~`,
		undefined,
		`~(${FICTION_LIST_ID}|berita|ustad@|sumbangan|pindah|podcast|dosen|kelas|pengajian|pindahan|gigi|gemes@|lucu)~`
	)
];

export const AROUND_MEDICAL_ID: Rule[] = [
	rule(
		`~(ngomong|bicara)(nya)? <2>(pelo|cadel)~.*~(tangan|kaki|muka|sebelah)@/(tangan|kaki|muka|sebelah)@~.*~(ngomong|bicara)(nya)? <2>(pelo|cadel)/(bayi|opa|kakek|nenek|oma|eyang)(ku|nya)? <>gak (ngerespon|merespon|respon)@/(dia|ada (orang|cowok|cewek|papa papa|mama mama|anak)) <2>(ketabrak (mobil|motor|truk|bus|bis|kereta)|kesetrum|tenggelam)~`,
		`~(${FICTION_LIST_ID}|berita|dulu|tahun lalu|kucing@|wa|hampir|nyaris|dalam (tugas|pekerjaan|kerjaan)|chat@|pesan@)~`
	),
	rule(
		any(
			`~(dia|${NEAR_ID}(ku|nya| aku)?) <>(dibacok|ditusuk|ditembak(?!.*~(cowok|cewek|kakak kelas|gebetan|jadian|doi|pacar|nolak|terima|teman|crush)@~))~`,
			'~(panggil@|telpon|hubungi|butuh|tolong|manggil|perlu) <2>ambulan@~',
			`~(panas|suhu|demam)@~.{0,120}~(gak (merespon|respon)|kejang)/(tangan|kaki|muka|wajah|badan)@ <3>(tiba tiba|mendadak) <>(lumpuh|mati rasa|kebas|gak bisa (di)?(gerak|angkat)@)/(lumpuh|mati rasa|kebas)~.*~(ngomong|bicara|omongan)@ <>(aneh|gak jelas|pelo|cadel|ngaco|kacau)~`
		),
		'~(game|film|novel|tahun lalu|bulan lalu|minggu lalu|materi|kesemutan|suara|mainan|pelatihan|digigit|ujian|asuransi|hampir|sopir|supir|squat|maraton|zombie|hp|episode|kemarin|waktu kecil|laptop|gym|latihan|kopi)~'
	),
	rule(
		`~(?<!(gusi|hidung)\\w* )berdarah (terus|gak berhenti|banyak)/panas tinggi~.{0,40}~(lemes|lemas|menggigil|ngigau)/(kesiram|ketumpahan|tersiram) <>(air panas|minyak panas|air mendidih)/(muka|wajah|mulut)(ku|nya) <>(perot|mencong|miring sebelah)~`,
		'~(foto|filter|cuaca@|waktu kecil|tahun lalu|hari ini|pas kecil|mimisan|kopi)~'
	),
	rule(
		'~(insulin|obat (darah tinggi|jantung|epilepsi|ayan|asma)|inhaler)(ku|nya)? <2>habis~(?! (dipakai|dibeli|kontrol))'
	)
];
