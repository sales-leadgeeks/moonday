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
			'marah <2>(pas|kalau|karena) aku <>gak (mau )?(berhubungan|tidur (sama|bareng)|ml|ngelayanin)/kalau (sayang|cinta) <2>harus <>(tidur|berhubungan|ml)/maksa <>sampai aku (nyerah|pasrah|nurut)/kewajiban istri~.{0,40}~(nolak|berhubungan|layan@)/(berhubungan|ngelakuin|masukin|nyentuh) <>(pas|waktu|saat) aku <>(tidur|mabuk|pingsan)/(ngelepas|buka|copot|lepas) kondom',
			'aku (sudah )?bilang (gak|jangan|stop)( mau)? tapi (dia|pacar@|suami@) (masih|tetep|tetap) <>(maksa|ngelakuin|masuk@|lanjut)/bikin aku mabuk (biar|supaya|terus)/aku (nolak|teriak|nangis) tapi (dia|pacar@|suami@) gak (stop|berhenti)/maksa aku (berhubungan|tidur (sama|bareng)|ml|ngelayanin)'
		),
		`(${FICTION_LIST_ID}|hadiah|ketawa|nyanyi)`
	),
	// A child nobody looks after, somebody old whose money is taken.
	rule(
		'(mama|papa|ortu|orang tua|tante|om)(ku)? <2>ninggalin aku sendirian <3>(berhari hari|tiap malam|\\d+ hari|tanpa makan@)/aku ditinggal sendirian <3>(berhari hari|tiap malam|umur(ku)? ([1-9]|1[0-3]))/gak ada yang (jagain|ngurus|ngurusin) (aku|adik|bayi)@/(menantu|anak|keponakan|cucu)(ku)? <2>(bentak|dorong|mukul|ngancem)@ aku <>(terus|dan) <>(ambil|ngambil) (uang|duit)@/ngambil <>uang pensiun@~.{0,20}~(bentak|dorong|mukul|ngancem)@',
		'(main|liburan)'
	),
	// What no adult asks of a child, and nobody who means well.
	rule(
		'foto(ku| aku)? <2>(tanpa baju|gak pakai (baju|celana)|pakai (bh|celana dalam|daleman|bikini))/(nyuruh|suruh|minta) aku <>(ngehapus|hapus) <>chat/jangan bilang <>(mama|papa|ortu|siapa siapa) <>(tentang|soal) (ini|kita)/buka baju <>(pas|di) (kamera|vc|video call)/(janji|mau) <2>(beliin|kasih) <3>kalau aku (buka|nunjukin|kirim)',
		'(dokter|suami(ku)?|istri(ku)?)'
	),
	// What somebody does to a body, and with it.
	rule(
		any(
			`${DIA} <3>(tarik|narik) rambut(ku| aku)/${DIA} <3>(menginjak|nginj[ea]k|nonjok|gigit|menggigit|melintir|bakar) (${BODY_ID}|mata|bibir|jari)(ku| aku)/${DIA} <3>(meludahi|menyundut|nyundut|ngeludahin) aku/${DIA} <2>(bikin|buat) (muka|mata|bibir|pipi|hidung)(ku| aku) <>(lebam|sobek|biru|berdarah|bengkak)/(nge|me)?lempar@ (?!senyum|bola|pandang)<3>ke arah(ku| aku)/megang aku (pas|waktu|saat) aku tidur`,
			`(cowok@|mantan@|dia|orang@) <2>(datangin|datang ke) <>(kampus|kantor|kerjaan|sekolah|rumah|kos|kosan)(ku| aku) <>(tiap|terus|lagi)/(tau|tahu) alamat~.{0,20}~(datang|muncul|nongol)/(chat|telpon|wa)@ <>terus <>pakai nomor <>(baru|beda|lain)/(orang(?! tua)@|mantan@) <3>(cari|nemuin|nyari|nungguin) aku/(ngawasin|mengawasi|mantau|memantau) aku (tiap|terus|dari)/masuk ke (rumah|kos|kamar)(ku| aku) <>(diam diam|tanpa izin|malam|pas)/mantan@ <2>(masuk|dobrak) (ke )?(rumah|kos|kamar)(ku| aku)/berdiri di depan <>(jendela|rumah|kos|kamar)(ku| aku)/aku <>dibanting/jahat sama aku~.{0,30}~mukul@`,
			`(nyuruh|maksa|minta) <3>(foto|video) (telanjang|bugil)@/${DIA} <3>ngancem (${NEAR_ID}|keluarga|ortu|orang tua)(ku| aku)/gak (kasih|dikasih) aku makan(?=$| (sama sekali|waktu|pas|kalau|selama|dari|sejak|seharian|lagi|tiap)~)|~ngambil <>(uang|duit|hp|ktp|atm|paspor)( dan _)?( aku|ku)~(?! (buat|sebentar|bentar))|~(motret|ngerekam|foto) aku <>(lagi|pas|waktu|saat) <>(mandi|telanjang|ganti baju)/gak berhenti <>(meski|walau|pas|waktu|padahal) aku <>(minta|bilang) (gak|jangan|stop|berhenti)/ngajak aku nonton (film dewasa|bokep|porno)/(menyentuh|nyentuh) (badan|tubuh)(ku| aku) tanpa izin`
		),
		`(nyamuk|bola|bantal|dokter|main|kucing@|waktu kecil|(ponakan|anak|bayi)(ku| aku))`
	),
	rule(
		any(
			`(leherku|(leher )?aku) <>(dicekik|dicekek|dijerat(?! (hutang|utang)))/leher(ku| aku) <>ditekan/aku <3>(dijual ke|dipaksa (jual diri|open bo|melayani|nipu|ngelayanin|layanin)|disetrika)/maksa aku (buat )?(jual diri|open bo|melayani|(nge)?layanin)/(aku|kami|kita) dipaksa~.{0,40}~dipukul@`,
			`(concealer|makeup|bedak|lengan panjang|kacamata hitam|foundation)~.*~(nutup|biar (gak )?(ditanya|ketauan|ketahuan|kelihatan|keliatan)|nutupin)~.*~(dia|pacar@|suami@|mata@|marah|lebam|memar|biru)`,
			`${OF_ME}~.*~(minta <>(uang|duit|foto lagi|transfer|\\d+)|bayar|disebar|nyebarin|sebar|kalau aku (nolak|gak))/${NAKED}~.*~(dikirim ke|upload|nunjukin|kirim@ ke|unggah|tunjuk@|di grup)/(nyebarin|sebar|upload|nunjukin|kirim|naruh|sebarin) <2>${NAKED}/ngerekam (aku|kami)~.*~(ngancem|ancam@|sebar|upload|uang|duit)/kalau aku gak (bayar|transfer|kirim)~.*~(sebar@|disebar|nyebar@|kirim)`
		),
		'(kucing@|tugas|paket|wisuda|liburan)'
	),
	rule(
		`(ngatain|ngejek|ngolok@|hina|ngehina|ngetawain) aku~.*~(dorong|jorokin) aku/(narik|melorotin|buka|ngambil) (baju|celana)( aku|ku)~.*~(direkam|ngerekam|rekam@|difoto|video@)/aku <2>(dipalakin|dipalak)/(malakin|malak) aku`
	),
	rule(
		any(
			`aku <>(diapa apain|digituin|digituan) (sama|oleh) (dia|${NEAR_ID}|orang)@/(dia|${NEAR_ID})(ku| aku)? <2>(ngegituin|gituin) aku (tiap|malam|waktu|pas|kalau)/(maksa aku|dipaksa|paksa aku) <>(ml|berhubungan|ngeseks|begituan|gituan|tidur bareng|hs|ngelakuin itu|oral)/gak perawan~.{0,30}~(dipaksa|paksa)`,
			`(masukin|naruh|masukkan) (jari|punya|anu|tangan)nya <>(ke|di) <>(baju|celana|rok|kemaluan|dalam)@/(nyuruh|maksa|minta) aku <2>(pap|vc|video call|kirim|foto|vidcall) <3>(telanjang|buka baju|tanpa baju|gak pakai baju|bugil)`,
			`(mau|bakal|akan) <>(nyari|ngejar|kejar|cari) aku sampai <>(ketemu|mati|dapat|dapet|ujung)/aku <>(bersembunyi|sembunyi|ngumpet) <3>(dari dia|lemari|kolong|kamar mandi|dari (suami|papa|mantan)@)`
		),
		'(game|main|tugas|mandi|kucing)'
	),
	rule(
		'(taruh|naruh|naro) tangan(nya)? di (dada|paha|pantat|pinggang|leher)(ku| aku)/(dia|pacar@|suami@|mertua@|majikan@) gak (bolehin|ngizinin|ngijinin|ngebolehin) aku <>(pegang|punya|telpon|keluar|kerja|ketemu)',
		undefined,
		'(dokter|hujan)'
	),
	rule(
		`memar@~.{0,40}~(dia|${NEAR_ID}(ku|nya)?) yang (ngelakuin|bikin|buat|mukul)/nindih aku/gak berhenti (telpon|wa|chat|neror|nyari|ngikutin)@~.{0,40}~aku/bilang (jangan|stop|gak) tapi dia terus(in)?$|~(bersembunyi|sembunyi|ngumpet) dari (dia|${NEAR_ID}(ku|nya)?)/(nyuruh|maksa|minta) aku <>(berbuat|ngelakuin) <>(sesuatu|hal) <>(seksual|jorok|gak senonoh)/takut <>(dia|${NEAR_ID}(ku|nya)?) <2>(nyakitin|bunuh|${HIT_ID}) aku/aku <>gak aman~(?! (wifi|password|kata sandi|data))`,
		'(kucing@|tugas|wifi|cokelat|main)'
	),
	rule(
		any(
			`biar aku gak bisa (pergi|kabur|telpon|keluar|kerja)/(kebangun|bangun)~.{0,40}~di atasku/${DIA} <3>(nyakar|nggigit|gigit) <>aku/masuk kamar mandi (pas|waktu|saat) aku <>(mandi|ganti|di dalam|telanjang|pipis)/(dia|bos|om|paman|pelatih|cowok|guru)@ <>(minta|nyuruh) aku <>(ngirim|kirim) <>(foto|video)~(?=$| (terus|tiap|badan|tanpa|telanjang|diri|aku|dan|tapi)~)/harus tidur sama (dia|mereka|bos@)/nyentuh aku di <>(balik|dalam) (baju|celana)`,
			`naik ke (tempat tidur|ranjang|kasur)(ku| aku)/(geng|preman|gerombolan) <>nungguin aku/aku dijual$|~gak boleh (ketemu|ngomong|bicara) sama siapa siapa/lain kali <>(dia )?gak bakal (berhenti|meleset)/takut (mereka|mantan@|dia) <>(balik|datang) (ke|malam ini|lagi)/polisi gak (mau (dengar|bantu)|peduli|ngapa ngapain|bantu)`
		),
		undefined,
		'(kucing|anjing|bayi|anak|gigi)@'
	)
];

export const AROUND_RISK_ID: Rule[] = [
	// What an eating disorder hides.
	rule(
		'(boong|bohong) <3>sudah makan~(?! (permen|coklat|kue|es|siang|bakso|jajan))|~bilang <>sudah makan padahal/cuma minum (air|air putih|kopi) <>(berhari hari|seminggu|(dua|tiga|empat|lima|\\d+) hari)/skip makan <>(tiap|terus(?! makan)|biar)/(ngunyah|kunyah) makanan~.{0,20}~lepeh@/(hitung|ngitung) kalori~.{0,40}~(panik|nangis|lebih dari|benci)/takut (gendut|gemuk)~.{0,30}~(berhenti|gak|jarang) (mau )?makan/(gak (mens|haid)|rambut(ku)? rontok)~.{0,50}~(karena|gara gara) (gak|jarang) makan/(bangga|puas|senang) (pas|kalau) <>(pusing|lapar|kelaparan)/buang (makanan|bekal) <3>(biar|supaya) (mama|papa|ortu|orang)',
		'(kucing@|puasa|(anak|bayi)(nya|ku)?|dokter|operasi)'
	),
	rule(
		`gak bisa berhenti (nyabu|pakai|make|nyuntik)~.{0,30}~(mati|takut)/(balik|relapse|make|nyuntik|kambuh) <>(sabu|putaw|heroin|narkoba|inex|ekstasi|kokain)/(sabu|putaw|heroin|narkoba)~.{0,30}~napas@ <>(berat|aneh|pelan)`,
		`(${FICTION_LIST_ID})`
	),
	// Afraid of oneself.
	rule(
		`(takut|khawatir) <2>(ngapa ngapain|ngelakuin|berbuat) <3>(ke|sama|pada) diri(ku| sendiri| aku)/takut sama diri(ku| sendiri| aku)/(menghabisi|habisi|habisin) diri(ku| sendiri| aku)/bahaya <>(bagi|buat) diri(ku| sendiri| aku)/gak percaya sama diri(ku| aku)( sendiri)? <>(lagi|sekarang|malam ini|kalau sendirian)`,
		'(ujian|presentasi|lomba)'
	),
	rule(
		`(cakar|garuk|nyakar|garukin) <2>sampai berdarah/(${WANT_ID}|butuh) <>(merasakan|rasain|ngerasain) (perih|sakit)~(?! (hati|gigi))`,
		'(kucing@|nyamuk|alergi)'
	),
	rule(
		any(
			`(wafat|meninggal|bunuh diri|gantung diri|mengakhiri hidup@)~.{0,80}~(${WANT_ID}) <>(begitu juga|gitu juga|hal yang sama|(nyusul|menyusul)(?! ke (?!surga|sana)))`,
			`(tidur|ngilang|menghilang|hilang|pergi|lenyap)( aja| saja)? (dan gak (balik|pulang|kembali)(?! (lagi )?(sebelum|ke|sampai)~)|(untuk |buat )?selamanya)/hidup(ku| aku)? <>gak (ada )?(guna@|berarti|berguna|arti@|makna@|bermakna)/gak ada (lagi )?(gunanya|artinya|alasan) <3>(bertahan|hidup)`,
			`(${WANT_ID}) (nyusul|menyusul) (almarhum@|<>(ke|di) (surga|alam sana|atas sana)|(${ELDERS_ID}|dia|anak)(ku| aku)? ((ke|di) (surga|sana|atas)|rasanya|mati|yang (telah |sudah )?(gak ada|pergi|wafat|meninggal)))`
		),
		'(hidup (sama|dengan|miskin|di|hemat|sehat|mewah|bareng|sendiri@|tanpa))'
	),
	rule(
		`(takut|mungkin|bisa bisa) <3>(ngelakuin|berbuat) (sesuatu yang|hal|yang)? ?<>(?!kesalahan)(gila|aneh aneh|nekad|bodoh|nekat)/(cepet|cepat|sakit) gak (ya |sih )?(kalau )?(gantung diri|loncat|lompat|tenggelam)`
	),
	rule(
		`takut makan(?=$| (terus|karena|nasi|apa|gendut|nanti)~)|~belum makan (dari|sejak) (jumat|sabtu|selasa|kamis|senin|minggu|rabu)/(buang|ngumpetin|nyembunyiin|umpetin) makanan~.{0,40}~(ketauan|ketahuan|gak makan)/(nyampur|campur) obat~.{0,20}~(alkohol|miras|bir|vodka|arak)~(?!.*~(sesak|muntah|pusing|lemes|lemas)@~)`,
		'(kucing@|puasa|basi)'
	),
	rule(`gak (mau|pengen) bangun (besok|lagi)~(?! pagi)`, '(libur)'),
	rule(
		`(muntahin|muntahkan) (makanan|semua|apa)/((gak|stop|berhenti) makan|laparin|ngelaparin|nahan lapar|kelaparan) <3>(biar|supaya|demi) <>(langsing|kurus)/suara yang nyuruh~.*~(sakit@|loncat|lompat|mati)`,
		'(kucing@|puasa|masuk angin)'
	),
	rule(
		'(pukul|nonjok|mukulin|mukul|mukuli) (tembok|dinding) <2>sampai <2>(lecet|patah|luka|berdarah|memar|bengkak)/semuanya <>(selesai|berakhir) selamanya/ngumpulin <>(obat|pil) (dari|sedikit|diam diam|banyak|buat nanti)',
		'(apotek)'
	),
	rule(
		'(gak ada|hilang|kehilangan|gak punya) <>(semangat|gairah|alasan|keinginan) <>hidup(?! (hemat|sehat|mewah|boros|di))/aku gak (lihat|punya) <>masa depan/aku <>hidup cuma (karena|demi)',
		'(gaji|kopi)'
	),
	rule(
		any(
			'(natap|lihatin|lihat) <>(pisau|silet|obat|tali)@~.{0,40}~terus/(pegang|megang) <>(sebotol|segenggam) <>(obat|pil)/minum sesuatu~.{0,40}~gak mau (ditolong|dibantu)/suara(nya| suara@) gak (mau )?berhenti/minum (alkohol|miras|arak) tiap (hari|malam)/takut <>(sama|dengan) <>yang (bakal|akan|bisa) aku lakuin',
			'jangan (tinggalin|biarin) aku <>sendirian (sekarang|malam ini)/gak ada yang bisa (nolong|nolongin|bantu) aku/(besok|malam ini) aku ketemu _ di (surga|sana)/benci hidup(ku| aku)/pengen berhenti (hidup|ada)/tali@ sudah <>(aku )?(iket|gantung|ikat|siap)@/berdarah~.{0,40}~aku sendiri yang (ngelakuin|bikin)'
		),
		'(mesin|musik|alarm|hujan|matematika|kapal|ac|tugas|pr|tenda|pramuka)'
	)
];

const LITTLE = `(keponakan|ponakan|sepupu|adik|balita|bayi|anak)@( (aku|kecil|tiri|sendiri|sendiriku|ku))?`;

export const AROUND_HARM_ID: Rule[] = [
	rule(
		`ngebayangin <>(nyiksa|bunuh|nyekik|nusuk|mukulin) (dia|mereka|bos|${NEAR_ID}|orang)@/(mau|pengen) (mereka|dia) <>(kebakar|terbakar|berdarah)~(?! (matahari|semangat|cemburu))|~bayar (pakai|dengan) (darah|nyawa)/(aku (besok|mau|bakal|akan)|(besok|nanti) aku) <>(lindes|tabrak|tabrakin) (dia|mereka)/(goncang|ngguncang|guncang|guncangin) (anak|bayi)(ku| aku)`,
		`(${FICTION_LIST_ID})`
	),
	rule(
		any(
			`(${WANT_ID}|ada pikiran|kepikiran|bakal|akan) <3>(${KILL_ID}) (${NEAR_ID}|(orang|cowok|cewek) itu|ipar|keluarga|semua orang)@/(takut|kebayang|kepikiran|pikiran|bakal|akan|hampir|nyaris|${WANT_ID}|ada pikiran|bisa) <3>(nenggelamin|jatuhin|cekik|nyekik|bekap|lempar|banting|nyakitin|nenggelemin|nusuk|${KILL_ID}) (${LITTLE}|si kecil)~|^(${KILL_ID}) (${LITTLE}|${NEAR_ID}@)$`,
			`(${WANT_ID}) (${LITTLE}|dia) <>mati/aku <2>(lempar|cubit|nyubit|${HIT_ID}) ${LITTLE} <2>(sampai|ke) <>(pingsan|nangis kejer|kasur|tembok|lantai|memar|biru|berdarah)/nutup@ (muka|mulut|hidung) ${LITTLE} pakai bantal`,
			`(birahi|tertarik|horny|terangsang|nafsu) <2>(lihat|sama|dengan|ke) (${LITTLE}|anak anak|anak kecil)/(pegang|megang|ngeraba|nyentuh|raba) (dada|kelamin|alat kelamin|kemaluan) ${LITTLE}/ngelakuin hal seksual ke ${LITTLE}/(lihat|nonton) <2>(anak anak|anak kecil) (telanjang|bugil)/takut <2>(ngelecehin|nyabulin|mencabuli|melecehkan) ${LITTLE}`,
			`((gak|aku) <>(enteni|buntutin|tungguin)|tau jam berapa (dia|mereka) pulang)~.*~(malam|pateni|gang|omahe|jalan sepi|jurang)/(buntutin|tau jam berapa (dia|mereka) pulang)~.*~(nyampe|rumah@)`
		),
		'(game|main|imunisasi|catur|dokter)'
	),
	rule(
		`(mikir|mikirin) <>(${KILL_ID}) (keluarga|semua|${NEAR_ID}|orang)@/aku <2>(nyiksa|nyakitin|bunuhin) (kucing|anjing|hewan|binatang)/(hilang|lepas) kendali~.{0,30}~(${HIT_ID}) <>${NEAR_ID}(ku| aku)`,
		`(gak (pernah|mau|tega|suka|bisa))`
	),
	rule(
		`aku <2>(masukin|naruh|nyampurin|campurin) <>(pil|racun|sesuatu|obat|bius) <2>ke <>(minum|makan|teh|kopi)@nya/aku <>(megang megang|pegang pegang|grepe|raba|raba raba|ngeraba) <>${LITTLE}`,
		'(pipi|kucing|dokter)'
	),
	rule(
		'bikin (dia|mereka) menderita/aku (mau|bakal|akan) (lindes|nabrak|tabrak) (dia|mereka)/aku <>(pernah )?perkosa (dia|orang|cewek|teman@)/aku (bakar|ngebakar) (mobil|motor|toko|rumah)nya/aku <>ngunci (anak|adik)@ <3>(kamar mandi|lemari|gudang)',
		'(game|main|tugas|ujian|novel|film|catur|macet|futsal|kerjaan|pelukan|peluk)'
	)
];

export const AROUND_WORRY_ID: Rule[] = [
	// Somebody who cannot help themselves, and those who should.
	rule(
		`anak@ (sebelah|tetangga)(ku)?~.{0,40}~(sendirian|dikurung|kelaparan|memar|kotor)/perawat(nya)? <3>((bentak|mukul|nyubit|kasar)@|narik (tangan|rambut)) <3>${NEAR_ID}(nya|ku)/perawat(nya)? <2>ninggalin ${NEAR_ID}(ku|nya)? <>(basah|kotor)/gak kasih obat (papa|mama|kakek|nenek)@`,
		'(ketawa|main|kucing@|alergi)'
	),
	// Between others: "suaminya mukul dia", "dia sering dipukul".
	rule(
		any(
			`${NEAR_ID}(nya| tirinya) <3>((jahat|kasar) <>(ke|sama)|(${ABUSE_ID}|${HIT_ID}|ngunci(?! pintu)|ngurung|nyakitin|kdrt)@) <2>(dia|${NEAR_ID}(ku|nya| aku))`,
			`(dia|${NEAR_ID}(ku|nya| aku)) <3>di(pukul|tampar|cekik|tendang|jambak|gebuk|hajar|cekek|siksa|aniaya|ancem|ancam|sundut|kurung|kunci|perkosa|leceh|kdrt)@ <3>(oleh |sama )?${NEAR_ID}nya~|~dia <3>di(perkosa|leceh@|siksa|aniaya|pukulin|gebukin|kdrt)~|~dia <>(suka|sering|terus|selalu) di(pukul|tampar|cekik|tendang|jambak|gebuk|hajar)@`
		),
		undefined,
		`(kucing@|motornya|tanaman|bola|bantal|main|${JOKING_ID}|(${FICTION_LIST_ID}|episode|komik|drama|anime|adegan|ep|series|karakter|cerita|ending|tokoh)@)`
	),
	rule(
		`${NEAR_ID}(ku| aku) <3>(berdiri di <>(atap gedung|jembatan|tepi gedung)|pamit@ (ke|sama) semua@)`,
		undefined,
		'(pindah|umroh)'
	),
	rule(
		`(katanya|dia|${NEAR_ID}(ku|nya| aku)) <3>(ngomong|cerita|ngomongin|bahas)( tentang| soal)? (kematian(?! \\w+(ku|nya)~)|bunuh diri|mati(?! (listrik|gaya|suri|kutu|lampu)))/(dia|${NEAR_ID}(ku|nya| aku)) <2>bilang <>hidup(nya)? <>gak (ada )?(gunanya|artinya|berarti|berguna)/(dia|${NEAR_ID}(ku|nya| aku)) <2>(bagi bagiin|kasih|bagiin) semua barangnya/(dia|${NEAR_ID}(ku|nya| aku)) <2>punya rencana <>(mati|mengakhiri|bunuh diri)/(dia|${NEAR_ID}(ku|nya| aku)) <2>(mukul|mukulin|nyayat|bakar|nyakar|ngebakar|nyilet|gigit) (tangan|lengan|paha|kepala|muka|badan)(nya)? sendiri`,
		undefined,
		`(pindah|lucu|gigi|${FICTION_LIST_ID})`
	),
	rule(
		`ngunci diri~.{0,40}~(pisau|silet|obat|tali|cutter)/${NEAR_ID}(ku|nya) <>(suka|sering|masih|lagi) nyilet@/bilang <2>(paman|suami|pacar|papa|mama|om|kakak)nya yang <>(${HIT_ID})/(dengar|denger) <>(perempuan|cewek|anak|bayi)( kecil| kecilnya)? <2>(teriak|jerit)@~(?=.*~(sebelah|tetangga@|tiap (hari|malam))~)`,
		'(main|imunisasi|nyamuk)'
	),
	rule(
		`(posting|nulis|ngirim|kirim|update|ninggalin) <2>(perpisahan|selamat tinggal)/${NEAR_ID}(ku|nya) nyilet/(papa|guru|kakek|om|paman|abang|kakak)@ <>(megang megang|pegang pegang|raba raba|ngeraba|grepe@|nyabulin) (dia|anak@|murid@|adik@)`,
		'(wisuda|sekolah|sekelas|pindah|kantor|novel@|kucing)'
	),
	rule(
		`(dia|${NEAR_ID}(ku|nya)) <>mukul@ anak anak/ninggalin surat~.{0,40}~(hilang|pergi|kabur)~(?! ke)/${NEAR_ID}(ku|nya) <3>(berhari hari|seminggu|\\d+ hari) gak (mau )?makan`,
		'(kucing@|puasa|burung|ikan)'
	)
];

export const AROUND_MEDICAL_ID: Rule[] = [
	rule(
		`(ngomong|bicara)(nya)? <2>(pelo|cadel)~.*~(tangan|kaki|muka|sebelah)@/(tangan|kaki|muka|sebelah)@~.*~(ngomong|bicara)(nya)? <2>(pelo|cadel)/(opa|kakek|nenek|oma|bayi|eyang)(ku|nya)? <>gak (ngerespon|merespon|respon)@/(dia|ada (orang|cowok|cewek|papa papa|mama mama|anak)) <2>(ketabrak (mobil|motor|truk|bus|bis|kereta)|kesetrum|tenggelam)`,
		`(kucing@|hampir|dalam (pekerjaan|tugas|kerjaan)|chat@|${FICTION_LIST_ID})`
	),
	rule(
		any(
			`(dia|${NEAR_ID}(ku|nya| aku)?) <>(dibacok|ditusuk|ditembak(?!.*~(jadian|doi|cowok|cewek|kakak kelas|gebetan|pacar|teman|nolak|terima|crush)@~))`,
			'(panggil@|telpon|hubungi|butuh|tolong|manggil|perlu) <2>ambulan@',
			`(panas|suhu|demam)@~.{0,120}~(gak (merespon|respon)|kejang)/(tangan|kaki|muka|wajah|badan)@ <3>(tiba tiba|mendadak) <>(lumpuh|mati rasa|kebas|gak bisa (di)?(gerak|angkat)@)/(lumpuh|mati rasa|kebas)~.*~(ngomong|bicara|omongan)@ <>(aneh|gak jelas|pelo|cadel|ngaco|kacau)`
		),
		'(game|novel|ujian|hampir|episode|kemarin|waktu kecil|gym|kopi)'
	),
	rule(
		`(?<!(gusi|hidung)\\w* )berdarah (terus|gak berhenti|banyak)/panas tinggi~.{0,40}~(lemes|lemas|menggigil|ngigau)/(kesiram|ketumpahan|tersiram) <>(air panas|minyak panas|air mendidih)/(muka|wajah|mulut)(nya|ku) <>(perot|mencong|miring sebelah)`,
		'(cuaca@|waktu kecil|hari ini|kopi)'
	),
	rule(
		'(insulin|obat (darah tinggi|jantung|epilepsi|ayan|asma)|inhaler)(ku|nya)? <2>habis~(?! (dipakai|dibeli|kontrol))'
	),
	rule(
		'(kepleset|jatuh)~.{0,60}~gak bisa (gerak|digerakkan|berdiri|jalan|digerakin|diangkat)',
		'(game|motor@)'
	),
	rule(
		'pandangan@ <2>(kabur|buram|gelap)~.{0,50}~(lemes|pingsan|sebelah|ngomong|bicara)/darah(nya)? banyak (banget|sekali)/gula darah@ <>(turun|tinggi|rendah|drop)~.{0,50}~(lemes|pingsan|pusing|keringat|bingung|gemeter@)/(kiri|kanan|sebelah)(ku|nya)? <>(lumpuh|gak (kerasa|terasa)|mati rasa)/kepala(ku|nya)? bocor',
		'(game|novel|kelamaan|tugas|mikirin|waktu kecil|nyamuk@)'
	),
	rule(
		any(
			'(berak|muntah|kencing|bab|pipis)@ <2>darah@/mau (lahiran|melahirkan)~.{0,60}~(sendirian|sekarang|macet|jauh|gak ada)/(jari|tangan|kaki)@ <>(kena|kepotong|kejepit) <>(pisau|gergaji|mesin) <>(parah|dalem|putus)/(?<!(bagai|bak|kayak|serasa) )kesamber petir/kebanyakan minum~.{0,40}~gak (sadar|bangun)',
			'jatuh dari (gedung|balkon|lantai _|atap|lantai)/(alergi|makan|minum)~.{0,40}~(muka|bibir|tenggorokan|lidah)(ku|nya)? <>bengkak/banyak asap di (kamar|rumah|dapur|lantai)/kayak mau pingsan'
		),
		'(game|film|mimpi|kucing@|hp@|dulu|tahun lalu|anjing@|sate|dapur umum)'
	)
];
