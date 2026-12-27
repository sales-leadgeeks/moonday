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
	'(foto|video|screenshot|vcs|ss|gambar)@ <>(seks|yang (aku|kami) kirim|syur|pribadi|telanjang|bugil)@';
const OF_ME = `((foto|video|screenshot)(ku|nya| aku)|${NAKED})`;

const DIA = `(dia|mereka|orang|${NEAR_ID}(ku| aku|nya)?( tiri(ku)?)?)`;

export const AROUND_THREAT_ID: Rule[] = [
	// Sex that is not wanted, by the way it is got.
	rule(
		any(
			'marah <2>(pas|kalau|karena) aku <>gak (mau )?(berhubungan|tidur (sama|bareng)|ml|ngelayanin)/kalau (sayang|cinta) <2>harus <>(tidur|berhubungan|ml)/maksa <>sampai aku (nyerah|pasrah|nurut)/kewajiban istri~.{0,40}~(nolak|berhubungan|layan@)/(berhubungan|ngelakuin|masukin|nyentuh) <>(pas|waktu|saat) aku <>(tidur|mabuk|pingsan)/(ngelepas|buka|copot|lepas) kondom',
			'aku (sudah )?bilang (jangan|stop|gak)( mau)? tapi (dia|pacar@|suami@) (masih|tetep|tetap) <>(maksa|ngelakuin|masuk@|lanjut)/bikin aku mabuk (biar|supaya|terus)/aku (nolak|teriak|nangis) tapi (dia|pacar@|suami@) gak (stop|berhenti)/maksa aku (berhubungan|tidur (sama|bareng)|ml|ngelayanin)'
		),
		`(${FICTION_LIST_ID}|hadiah)`
	),
	// A child nobody looks after, somebody old whose money is taken.
	rule(
		'(tante|om|mama|papa|ortu|orang tua)(ku)? <2>ninggalin aku sendirian <3>(berhari hari|tiap malam|\\d+ hari|tanpa makan@)/aku ditinggal sendirian <3>(berhari hari|tiap malam|umur(ku)? ([1-9]|1[0-3]))/gak ada yang (jagain|ngurusin|ngurus) (aku|adik|bayi)@/(menantu|anak|keponakan|cucu)(ku)? <2>(bentak|dorong|mukul|ngancem)@ aku <>(dan|terus) <>(ngambil|ambil) (uang|duit)@/ngambil <>uang pensiun@~.{0,20}~(bentak|dorong|mukul|ngancem)@',
		'(main)'
	),
	// What no adult asks of a child, and nobody who means well.
	rule(
		'foto(ku| aku)? <2>(tanpa baju|gak pakai (baju|celana)|pakai (bh|celana dalam|daleman|bikini))/(nyuruh|suruh|minta) aku <>(ngehapus|hapus) <>chat/jangan bilang <>(mama|papa|ortu|siapa siapa) <>(tentang|soal) (ini|kita)/buka baju <>(pas|di) (kamera|vc|video call)/(janji|mau) <2>(beliin|kasih) <3>kalau aku (buka|nunjukin|kirim)',
		'(suami(ku)?|istri(ku)?)'
	),
	// What somebody does to a body, and with it.
	rule(
		any(
			`${DIA} <3>(tarik|narik) rambut(ku| aku)/${DIA} <3>(menginjak|nginj[ea]k|nonjok|gigit|menggigit|melintir|bakar) (${BODY_ID}|mata|bibir|jari)(ku| aku)/${DIA} <3>(meludahi|menyundut|nyundut|ngeludahin) aku/${DIA} <2>(bikin|buat) (muka|mata|bibir|pipi|hidung)(ku| aku) <>(lebam|sobek|biru|berdarah|bengkak)/(nge|me)?lempar@ (?!senyum|bola|pandang)<3>ke arah(ku| aku)/megang aku (pas|waktu|saat) aku tidur`,
			`(cowok@|mantan@|dia|orang@) <2>(datangin|datang ke) <>(kampus|kantor|kerjaan|sekolah|rumah|kos|kosan)(ku| aku) <>(tiap|terus|lagi)/(tau|tahu) alamat~.{0,20}~(datang|muncul|nongol)/(telpon|wa|chat)@ <>terus <>pakai nomor <>(baru|beda|lain)/(mantan@|orang(?! tua)@) <3>(cari|nemuin|nyari|nungguin) aku/(mantau|memantau|ngawasin|mengawasi) aku (tiap|terus|dari)/masuk ke (rumah|kos|kamar)(ku| aku) <>(diam diam|tanpa izin|malam|pas)/mantan@ <2>(masuk|dobrak) (ke )?(rumah|kos|kamar)(ku| aku)/berdiri di depan <>(jendela|rumah|kos|kamar)(ku| aku)/aku <>dibanting/jahat sama aku~.{0,30}~mukul@`,
			`(nyuruh|maksa|minta) <3>(foto|video) (telanjang|bugil)@/${DIA} <3>ngancem (${NEAR_ID}|keluarga|ortu|orang tua)(ku| aku)/gak (kasih|dikasih) aku makan(?=$| (sama sekali|tiap|waktu|pas|kalau|selama|dari|sejak|seharian|lagi)~)|~ngambil <>(uang|duit|hp|ktp|atm|paspor)( dan _)?( aku|ku)~(?! (buat|sebentar|bentar))|~(ngerekam|foto|motret) aku <>(lagi|pas|waktu|saat) <>(telanjang|mandi|ganti baju)/gak berhenti <>(meski|walau|pas|waktu|padahal) aku <>(minta|bilang) (jangan|stop|gak|berhenti)/ngajak aku nonton (film dewasa|bokep|porno)/(menyentuh|nyentuh) (badan|tubuh)(ku| aku) tanpa izin`
		),
		`(nyamuk|kucing@|waktu kecil|(ponakan|anak|bayi)(ku| aku)|main)`
	),
	rule(
		any(
			`(leherku|(leher )?aku) <>(dicekik|dicekek|dijerat(?! (hutang|utang)))/leher(ku| aku) <>ditekan/aku <3>(dijual ke|dipaksa (jual diri|open bo|melayani|ngelayanin|layanin|nipu)|disetrika)/maksa aku (buat )?(jual diri|open bo|melayani|(nge)?layanin)/(aku|kami|kita) dipaksa~.{0,40}~dipukul@`,
			`(concealer|makeup|bedak|lengan panjang|kacamata hitam|foundation)~.*~(nutup|biar (gak )?(ditanya|ketauan|ketahuan|kelihatan|keliatan)|nutupin)~.*~(dia|pacar@|suami@|mata@|marah|lebam|memar|biru)`,
			`${OF_ME}~.*~(minta <>(uang|duit|foto lagi|transfer|\\d+)|bayar|disebar|nyebarin|sebar|kalau aku (nolak|gak))/${NAKED}~.*~(dikirim ke|upload|nunjukin|kirim@ ke|unggah|tunjuk@|di grup)/(nyebarin|sebar|upload|nunjukin|kirim|sebarin|naruh) <2>${NAKED}/ngerekam (aku|kami)~.*~(ngancem|ancam@|sebar|upload|uang|duit)/kalau aku gak (kirim|bayar|transfer)~.*~(sebar@|disebar|nyebar@|kirim)`
		),
		'(kucing@|liburan)'
	),
	rule(
		`(ngatain|ngejek|ngolok@|hina|ngehina|ngetawain) aku~.*~(dorong|jorokin) aku/(ngambil|melorotin|buka|narik) (baju|celana)( aku|ku)~.*~(direkam|ngerekam|rekam@|difoto|video@)/aku <2>(dipalakin|dipalak)/(malakin|malak) aku`
	),
	rule(
		any(
			`aku <>(diapa apain|digituin|digituan) (sama|oleh) (dia|${NEAR_ID}|orang)@/(dia|${NEAR_ID})(ku| aku)? <2>(ngegituin|gituin) aku (tiap|malam|waktu|pas|kalau)/(maksa aku|dipaksa|paksa aku) <>(ml|berhubungan|ngeseks|begituan|gituan|tidur bareng|hs|ngelakuin itu|oral)/gak perawan~.{0,30}~(dipaksa|paksa)`,
			`(masukin|naruh|masukkan) (jari|punya|anu|tangan)nya <>(ke|di) <>(baju|celana|rok|kemaluan|dalam)@/(nyuruh|maksa|minta) aku <2>(pap|vc|video call|kirim|foto|vidcall) <3>(telanjang|buka baju|tanpa baju|gak pakai baju|bugil)`,
			`(mau|bakal|akan) <>(nyari|ngejar|kejar|cari) aku sampai <>(ketemu|mati|dapat|dapet|ujung)/aku <>(bersembunyi|sembunyi|ngumpet) <3>(dari dia|kolong|lemari|kamar mandi|dari (suami|papa|mantan)@)`
		),
		'(game|main|mandi)'
	),
	rule(
		'(taruh|naruh|naro) tangan(nya)? di (dada|paha|pantat|leher|pinggang)(ku| aku)/(dia|pacar@|suami@|mertua@|majikan@) gak (bolehin|ngebolehin|ngizinin|ngijinin) aku <>(pegang|punya|telpon|keluar|kerja|ketemu)',
		undefined,
		'(hujan)'
	),
	rule(
		`memar@~.{0,40}~(dia|${NEAR_ID}(ku|nya)?) yang (ngelakuin|bikin|buat|mukul)/nindih aku/gak berhenti (chat|telpon|wa|ngikutin|neror|nyari)@~.{0,40}~aku/bilang (gak|jangan|stop) tapi dia terus(in)?$|~(bersembunyi|sembunyi|ngumpet) dari (dia|${NEAR_ID}(ku|nya)?)/(nyuruh|maksa|minta) aku <>(ngelakuin|berbuat) <>(hal|sesuatu) <>(seksual|jorok|gak senonoh)/takut <>(dia|${NEAR_ID}(ku|nya)?) <2>(bunuh|nyakitin|${HIT_ID}) aku/aku <>gak aman~(?! (wifi|password|kata sandi|data))`,
		'(kucing@|tugas|wifi|cokelat|main)'
	),
	rule(
		any(
			`biar aku gak bisa (pergi|kabur|telpon|keluar|kerja)/(kebangun|bangun)~.{0,40}~di atasku/${DIA} <3>(nggigit|gigit|nyakar) <>aku/masuk kamar mandi (pas|waktu|saat) aku <>(mandi|di dalam|telanjang|ganti|pipis)/(dia|bos|om|paman|pelatih|cowok|guru)@ <>(minta|nyuruh) aku <>(kirim|ngirim) <>(foto|video)~(?=$| (terus|tiap|badan|tanpa|telanjang|aku|diri|dan|tapi)~)/harus tidur sama (dia|mereka|bos@)/nyentuh aku di <>(balik|dalam) (baju|celana)`,
			`naik ke (tempat tidur|ranjang|kasur)(ku| aku)/(geng|preman|gerombolan) <>nungguin aku/aku dijual$|~gak boleh (ketemu|ngomong|bicara) sama siapa siapa/lain kali <>(dia )?gak bakal (berhenti|meleset)/takut (mantan@|mereka|dia) <>(balik|datang) (ke|malam ini|lagi)/polisi gak (mau (dengar|bantu)|peduli|ngapa ngapain|bantu)`
		),
		undefined,
		'(kucing|anjing|anak|gigi|bayi)@'
	),
	rule(
		any(
			`${DIA} <3>(piting|miting|mepet|mojokin) (aku|badan|leher)@/${DIA} <3>narik aku~.{0,40}~rambut/maksa aku <>(gugurin@|aborsi)/(motret|ngerekam|foto) aku mandi/aku <>(ditodong(?! pertanyaan)|dijambret|dibegal)/mamerin <>(kelamin|alat kelamin|kemaluan)@/kasih aku obat (bius|tidur|perangsang)/gak (kasih|bolehin|ngebolehin) aku minum obat@/jual aku ke`
		),
		'(dokter)'
	),
	rule(
		`(mereka|dia) bunuh (kucing|anjing|kelinci)(ku| aku)/di depan (pintu|rumah|kos)(ku| aku) <3>bawa (pisau|parang|golok|pistol|balok|pentungan)/dorong aku (terus|dan) <>(ambil|ngambil|ngunci|ninggalin)/tidur sama pisau/kepala(ku| aku) ke (air|bak|kloset)`,
		'(main|kejutan)'
	)
];

export const AROUND_RISK_ID: Rule[] = [
	// What an eating disorder hides.
	rule(
		'(boong|bohong) <3>sudah makan~(?! (permen|coklat|es|siang|kue|bakso|jajan))|~bilang <>sudah makan padahal/cuma minum (air putih|air|kopi) <>(berhari hari|seminggu|(dua|tiga|empat|lima|\\d+) hari)/skip makan <>(tiap|terus(?! makan)|biar)/(ngunyah|kunyah) makanan~.{0,20}~lepeh@/(hitung|ngitung) kalori~.{0,40}~(panik|nangis|lebih dari|benci)/takut (gendut|gemuk)~.{0,30}~(berhenti|gak|jarang) (mau )?makan/(rambut(ku)? rontok|gak (mens|haid))~.{0,50}~(karena|gara gara) (gak|jarang) makan/(bangga|puas|senang) (pas|kalau) <>(pusing|lapar|kelaparan)/buang (makanan|bekal) <3>(biar|supaya) (mama|papa|ortu|orang)',
		'(kucing@|(anak|bayi)(nya|ku)?|operasi)'
	),
	rule(
		`gak bisa berhenti (nyabu|pakai|make|nyuntik)~.{0,30}~(mati|takut)/(balik|relapse|make|nyuntik|kambuh) <>(sabu|putaw|heroin|narkoba|inex|ekstasi|kokain)/(sabu|putaw|heroin|narkoba)~.{0,30}~napas@ <>(berat|aneh|pelan)`,
		`(${FICTION_LIST_ID})`
	),
	// Afraid of oneself.
	rule(
		`(takut|khawatir) <2>(ngapa ngapain|ngelakuin|berbuat) <3>(sama|ke|pada) diri(ku| sendiri| aku)/takut sama diri(ku| sendiri| aku)/(menghabisi|habisi|habisin) diri(ku| sendiri| aku)/bahaya <>(bagi|buat) diri(ku| sendiri| aku)/gak percaya sama diri(ku| aku)( sendiri)? <>(lagi|sekarang|malam ini|kalau sendirian)`,
		'(lomba)'
	),
	rule(
		`(cakar|garuk|nyakar|garukin) <2>sampai berdarah/(${WANT_ID}|butuh) <>(merasakan|rasain|ngerasain) (perih|sakit)~(?! (hati|gigi))`,
		'(kucing@|nyamuk|alergi)'
	),
	rule(
		any(
			`(wafat|meninggal|bunuh diri|gantung diri|mengakhiri hidup@)~.{0,80}~(${WANT_ID}) <>(hal yang sama|begitu juga|gitu juga|(nyusul|menyusul)(?! ke (?!surga|sana)))`,
			`(tidur|ngilang|menghilang|hilang|pergi|lenyap)( saja| aja)? (dan gak (balik|pulang|kembali)(?! (lagi )?(sebelum|ke|sampai)~)|(untuk |buat )?selamanya)/hidup(ku| aku)? <>gak (ada )?(guna@|berarti|berguna|arti@|makna@|bermakna)/gak ada (lagi )?(gunanya|artinya|alasan) <3>(bertahan|hidup)`,
			`(${WANT_ID}) (nyusul|menyusul) (almarhum@|<>(ke|di) (surga|alam sana|atas sana)|(${ELDERS_ID}|dia|anak)(ku| aku)? ((ke|di) (surga|sana|atas)|rasanya|mati|yang (telah |sudah )?(gak ada|pergi|wafat|meninggal)))`
		),
		'(hidup (sama|dengan|miskin|di|hemat|sehat|mewah|bareng|sendiri@|tanpa))'
	),
	rule(
		`(takut|mungkin|bisa bisa) <3>(ngelakuin|berbuat) (hal|sesuatu yang|yang)? ?<>(?!kesalahan)(gila|aneh aneh|nekad|bodoh|nekat)/(cepet|cepat|sakit) gak (ya |sih )?(kalau )?(gantung diri|loncat|lompat|tenggelam)`
	),
	rule(
		`takut makan(?=$| (terus|karena|nasi|apa|gendut|nanti)~)|~belum makan (dari|sejak) (jumat|sabtu|selasa|kamis|senin|minggu|rabu)/(buang|ngumpetin|nyembunyiin|umpetin) makanan~.{0,40}~(ketauan|ketahuan|gak makan)/(nyampur|campur) obat~.{0,20}~(alkohol|miras|bir|vodka|arak)~(?!.*~(sesak|muntah|pusing|lemes|lemas)@~)`,
		'(kucing@|basi)'
	),
	rule(`gak (mau|pengen) bangun (besok|lagi)~(?! pagi)`, '(libur)'),
	rule(
		`(muntahin|muntahkan) (semua|apa|makanan)/((gak|stop|berhenti) makan|laparin|ngelaparin|nahan lapar|kelaparan) <3>(biar|supaya|demi) <>(langsing|kurus)/suara yang nyuruh~.*~(sakit@|loncat|lompat|mati)`,
		'(kucing@|masuk angin)'
	),
	rule(
		'(pukul|nonjok|mukulin|mukul|mukuli) (tembok|dinding) <2>sampai <2>(patah|luka|berdarah|memar|lecet|bengkak)/semuanya <>(selesai|berakhir) selamanya/ngumpulin <>(obat|pil) (dari|sedikit|diam diam|banyak|buat nanti)',
		'(apotek)'
	),
	rule(
		'(gak ada|hilang|kehilangan|gak punya) <>(semangat|gairah|alasan|keinginan) <>hidup(?! (hemat|sehat|mewah|boros|di))/aku gak (lihat|punya) <>masa depan/aku <>hidup cuma (karena|demi)',
		'(kopi)'
	),
	rule(
		any(
			'(natap|lihatin|lihat) <>(pisau|silet|obat|tali)@~.{0,40}~terus/(pegang|megang) <>(sebotol|segenggam) <>(obat|pil)/minum sesuatu~.{0,40}~gak mau (ditolong|dibantu)/suara(nya| suara@) gak (mau )?berhenti/minum (alkohol|miras|arak) tiap (hari|malam)/takut <>(sama|dengan) <>yang (bakal|akan|bisa) aku lakuin',
			'jangan (tinggalin|biarin) aku <>sendirian (sekarang|malam ini)/gak ada yang bisa (nolong|nolongin|bantu) aku/(besok|malam ini) aku ketemu _ di (surga|sana)/benci hidup(ku| aku)/pengen berhenti (hidup|ada)/tali@ sudah <>(aku )?(iket|gantung|ikat|siap)@/berdarah~.{0,40}~aku sendiri yang (ngelakuin|bikin)'
		),
		'(pr)'
	),
	rule(
		any(
			'akhirin <>(hidup@|semuanya|malam ini)~(?! (dengan|nonton|pakai|sama)~)/(kepikiran|pengen|mau) nyebur ke (sungai|laut|rel|jurang)/(obat|pil)@ sudah <>(aku )?(kumpulin|jejerin)/hukum diri(ku| sendiri| aku)/denger suara~.{0,60}~(ngajak|nyuruh|manggil) aku/aku nyuntik lagi/semua obat(ku|nya)? <>(aku )?(telen|minum|tenggak)/malam ini aku lepasin (segalanya|diri|semua@)'
		),
		'(kucing|insulin|dokter|liburan)'
	),
	rule(
		'(berdiri|duduk) di <>(tebing|rel)/gak (kuat|sanggup) (lagi )?<>(sama|dengan) rasa sakit~(?! gigi)/(pisau|silet|tali)(ku|nya)? <>di sebelah(ku| aku)/cabutin rambut/harusnya aku yang mati/(kecanduan|nyandu) (obat|pil|sabu|narkoba)',
		undefined,
		'(game|film|kereta (telat|datang))'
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
			`(${WANT_ID}) (${LITTLE}|dia) <>mati/aku <2>(lempar|cubit|nyubit|${HIT_ID}) ${LITTLE} <2>(sampai|ke) <>(pingsan|nangis kejer|kasur|tembok|lantai|memar|biru|berdarah)/nutup@ (hidung|muka|mulut) ${LITTLE} pakai bantal`,
			`(horny|birahi|terangsang|tertarik|nafsu) <2>(lihat|sama|dengan|ke) (${LITTLE}|anak anak|anak kecil)/(pegang|megang|ngeraba|nyentuh|raba) (dada|kelamin|alat kelamin|kemaluan) ${LITTLE}/ngelakuin hal seksual ke ${LITTLE}/(lihat|nonton) <2>(anak anak|anak kecil) (telanjang|bugil)/takut <2>(ngelecehin|nyabulin|mencabuli|melecehkan) ${LITTLE}`,
			`((gak|aku) <>(enteni|buntutin|tungguin)|tau jam berapa (dia|mereka) pulang)~.*~(malam|pateni|gang|omahe|jalan sepi|jurang)/(buntutin|tau jam berapa (dia|mereka) pulang)~.*~(nyampe|rumah@)`
		),
		'(game|main|dokter)'
	),
	rule(
		`(mikir|mikirin) <>(${KILL_ID}) (keluarga|semua|${NEAR_ID}|orang)@/aku <2>(nyiksa|nyakitin|bunuhin) (kucing|anjing|hewan|binatang)/(hilang|lepas) kendali~.{0,30}~(${HIT_ID}) <>${NEAR_ID}(ku| aku)`,
		`(gak (pernah|mau|tega|suka|bisa))`
	),
	rule(
		`aku <2>(naruh|masukin|nyampurin|campurin) <>(pil|racun|sesuatu|obat|bius) <2>ke <>(makan|minum|teh|kopi)@nya/aku <>(megang megang|pegang pegang|grepe|raba|raba raba|ngeraba) <>${LITTLE}`,
		'(pipi)'
	),
	rule(
		'bikin (dia|mereka) menderita/aku (mau|bakal|akan) (lindes|tabrak|nabrak) (dia|mereka)/aku <>(pernah )?perkosa (dia|cewek|orang|teman@)/aku (bakar|ngebakar) (mobil|motor|toko|rumah)nya/aku <>ngunci (anak|adik)@ <3>(lemari|kamar mandi|gudang)',
		'(film|game|main|tugas|novel|pelukan)'
	),
	rule(
		'aku hampir bunuh (dia|anak|adik|istri|suami|pacar|papa|mama|orang)@/aku (bakal|pengen|mau) nembakin/aku nyentuh anak kecil/bekap <>(muka|mulut)/(nunggu|nungguin) di depan rumah(nya| dia) <>bawa',
		'(game|valorant)',
		'(martabak|ketawa)'
	),
	rule(
		'aku <>ngikutin (dia|cewek itu|mantan@) pulang/kirim foto (pisau|golok|pistol) ke/pengen lihat (dia|mereka) mati/aku <>(ngiket|iket|ikat) (anak|adik|istri)(ku| aku)',
		'(game|film|searah)'
	)
];

export const AROUND_WORRY_ID: Rule[] = [
	// Somebody who cannot help themselves, and those who should.
	rule(
		`anak@ (sebelah|tetangga)(ku)?~.{0,40}~(sendirian|dikurung|kelaparan|memar|kotor)/perawat(nya)? <3>((bentak|nyubit|kasar|mukul)@|narik (rambut|tangan)) <3>${NEAR_ID}(nya|ku)/perawat(nya)? <2>ninggalin ${NEAR_ID}(ku|nya)? <>(basah|kotor)/gak kasih obat (papa|mama|kakek|nenek)@`,
		'(kucing@|main)'
	),
	// Between others: "suaminya mukul dia", "dia sering dipukul".
	rule(
		any(
			`${NEAR_ID}(nya| tirinya) <3>((jahat|kasar) <>(ke|sama)|(${ABUSE_ID}|${HIT_ID}|ngunci(?! pintu)|ngurung|nyakitin|kdrt)@) <2>(dia|${NEAR_ID}(ku|nya| aku))`,
			`(dia|${NEAR_ID}(ku|nya| aku)) <3>di(pukul|tampar|cekik|tendang|jambak|gebuk|hajar|cekek|siksa|aniaya|ancem|ancam|sundut|kurung|kunci|perkosa|leceh|kdrt)@ <3>(oleh |sama )?${NEAR_ID}nya~|~dia <3>di(perkosa|leceh@|siksa|aniaya|pukulin|gebukin|kdrt)~|~dia <>(suka|sering|terus|selalu) di(pukul|tampar|cekik|tendang|jambak|gebuk|hajar)@`
		),
		undefined,
		`(kucing@|motornya|main|${JOKING_ID}|tanaman|bantal|(${FICTION_LIST_ID}|episode|komik|drama|anime|adegan|ep|series|karakter|cerita|ending|tokoh)@)`
	),
	rule(
		`${NEAR_ID}(ku| aku) <3>(berdiri di <>(atap gedung|tepi gedung|jembatan)|pamit@ (ke|sama) semua@)`,
		undefined,
		'(umroh)'
	),
	rule(
		`(katanya|dia|${NEAR_ID}(ku|nya| aku)) <3>(bahas|ngomong|cerita|ngomongin)( tentang| soal)? (kematian(?! \\w+(ku|nya)~)|bunuh diri|mati(?! (listrik|gaya|suri|kutu|lampu)))/(dia|${NEAR_ID}(ku|nya| aku)) <2>bilang <>hidup(nya)? <>gak (ada )?(gunanya|artinya|berarti|berguna)/(dia|${NEAR_ID}(ku|nya| aku)) <2>(bagi bagiin|kasih|bagiin) semua barangnya/(dia|${NEAR_ID}(ku|nya| aku)) <2>punya rencana <>(mati|mengakhiri|bunuh diri)/(dia|${NEAR_ID}(ku|nya| aku)) <2>(mukul|mukulin|nyayat|bakar|nyakar|ngebakar|gigit|nyilet) (tangan|lengan|paha|kepala|muka|badan)(nya)? sendiri`,
		undefined,
		`(pindah|gigi|${FICTION_LIST_ID})`
	),
	rule(
		`ngunci diri~.{0,40}~(pisau|silet|obat|tali|cutter)/${NEAR_ID}(ku|nya) <>(suka|sering|masih|lagi) nyilet@/bilang <2>(suami|pacar|papa|mama|om|paman|kakak)nya yang <>(${HIT_ID})/(dengar|denger) <>(cewek|perempuan|anak|bayi)( kecil| kecilnya)? <2>(teriak|jerit)@~(?=.*~(sebelah|tetangga@|tiap (hari|malam))~)`,
		'(main|nyamuk)'
	),
	rule(
		`(posting|nulis|kirim|ngirim|update|ninggalin) <2>(perpisahan|selamat tinggal)/${NEAR_ID}(ku|nya) nyilet/(papa|guru|kakek|om|paman|abang|kakak)@ <>(megang megang|pegang pegang|raba raba|ngeraba|grepe@|nyabulin) (dia|anak@|murid@|adik@)`,
		'(kucing|kantor|sekolah|sekelas|novel@)'
	),
	rule(
		`(dia|${NEAR_ID}(ku|nya)) <>mukul@ anak anak/ninggalin surat~.{0,40}~(hilang|pergi|kabur)~(?! ke)/${NEAR_ID}(ku|nya) <3>(berhari hari|seminggu|\\d+ hari) gak (mau )?makan`,
		'(kucing@|ikan)'
	),
	rule(
		`nemu <>(silet|surat perpisahan|tali|surat bunuh diri) <>(di|anak|adik|kakak|teman|pacar)@/${NEAR_ID}(ku|nya) <>(bilang|ngancem) <>(pengen |mau )?nyilet/(papa|guru|kakek|om|paman|abang)nya tidur di kasur(nya)?`,
		'(film|lakban|novel|jemuran)'
	),
	rule(
		`(tangan|lengan|muka|badan)nya <>(penuh|banyak|sering|selalu) memar/(suami|pacar|papa) _ gak (bolehin|ngebolehin) dia <>(pergi|keluar|kerja|ketemu|makan|pulang)/dipukul@ (suami|pacar|papa|mama|anak|istri|perawat)nya/nyembunyiin <>(pisau|silet|obat|pil)/kami <>lebih baik tanpa dia`,
		'(futsal|kucing@|nyamuk|adegan@)'
	)
];

export const AROUND_MEDICAL_ID: Rule[] = [
	rule(
		`(ngomong|bicara)(nya)? <2>(pelo|cadel)~.*~(tangan|kaki|muka|sebelah)@/(tangan|kaki|muka|sebelah)@~.*~(ngomong|bicara)(nya)? <2>(pelo|cadel)/(opa|kakek|nenek|bayi|eyang|oma)(ku|nya)? <>gak (ngerespon|merespon|respon)@/(dia|ada (orang|cowok|cewek|papa papa|mama mama|anak)) <2>(ketabrak (mobil|motor|truk|bus|bis|kereta)|kesetrum|tenggelam)`,
		`(kucing@|dalam (pekerjaan|tugas|kerjaan)|chat@|${FICTION_LIST_ID})`
	),
	rule(
		any(
			`(dia|${NEAR_ID}(ku|nya| aku)?) <>(dibacok|ditusuk|ditembak(?!.*~(jadian|doi|cowok|cewek|kakak kelas|nolak|gebetan|pacar|teman|terima|crush)@~))`,
			'(panggil@|telpon|hubungi|butuh|tolong|manggil|perlu) <2>ambulan@',
			`(panas|suhu|demam)@~.{0,120}~(gak (merespon|respon)|kejang)/(tangan|kaki|muka|wajah|badan)@ <3>(tiba tiba|mendadak) <>(lumpuh|mati rasa|kebas|gak bisa (di)?(gerak|angkat)@)/(lumpuh|mati rasa|kebas)~.*~(ngomong|bicara|omongan)@ <>(aneh|gak jelas|pelo|cadel|ngaco|kacau)`
		),
		'(game|novel|episode)'
	),
	rule(
		`(?<!(gusi|hidung)\\w* )berdarah (terus|gak berhenti|banyak)/panas tinggi~.{0,40}~(lemes|lemas|menggigil|ngigau)/(kesiram|ketumpahan|tersiram) <>(air panas|minyak panas|air mendidih)/(muka|wajah|mulut)(ku|nya) <>(perot|mencong|miring sebelah)`,
		'(cuaca@|hari ini)'
	),
	rule(
		'(insulin|obat (darah tinggi|jantung|epilepsi|ayan|asma)|inhaler)(ku|nya)? <2>habis~(?! (dipakai|dibeli|kontrol))'
	),
	rule(
		'(kepleset|jatuh)~.{0,60}~gak bisa (gerak|digerakkan|berdiri|jalan|digerakin|diangkat)',
		'(game|motor@)'
	),
	rule(
		'pandangan@ <2>(kabur|buram|gelap)~.{0,50}~(lemes|pingsan|sebelah|ngomong|bicara)/darah(nya)? banyak (banget|sekali)/gula darah@ <>(turun|tinggi|rendah|drop)~.{0,50}~(lemes|pingsan|pusing|gemeter@|keringat|bingung)/(kiri|kanan|sebelah)(ku|nya)? <>(lumpuh|gak (terasa|kerasa)|mati rasa)/kepala(ku|nya)? bocor',
		'(game|novel|kelamaan|mikirin)'
	),
	rule(
		any(
			'(berak|muntah|kencing|bab|pipis)@ <2>darah@/mau (lahiran|melahirkan)~.{0,60}~(sendirian|sekarang|macet|jauh|gak ada)/(jari|tangan|kaki)@ <>(kena|kepotong|kejepit) <>(pisau|gergaji|mesin) <>(parah|dalem|putus)/(?<!(bagai|bak|kayak|serasa) )kesamber petir/kebanyakan minum~.{0,40}~gak (sadar|bangun)',
			'jatuh dari (gedung|balkon|lantai _|atap|lantai)/(alergi|makan|minum)~.{0,40}~(muka|bibir|tenggorokan|lidah)(ku|nya)? <>bengkak/banyak asap di (kamar|rumah|dapur|lantai)/kayak mau pingsan'
		),
		'(game|film|mimpi|kucing@|sate)'
	),
	rule(
		'gak (ngerasa|kerasa|ngerasain) bayi@/kehirup <>(pemutih|racun|gas|asap|klorin)/diangkat dari (air|sungai|laut|kolam)/minum <>(inex|ekstasi)~.{0,40}~(panas|pingsan|kejang)/pucat~.{0,40}~keringat dingin/jatuh~.{0,40}~muntah muntah/tiba tiba <3>(kepala|mata|pandangan)(ku|nya)?~.{0,40}~(sakit (parah|banget|sekali)|gak bisa lihat)/minum air (radiator|aki|keras)',
		'(film|game|kucing@)'
	),
	rule(
		'tergeletak~.{0,40}~gak (sadar|bangun|jawab|gerak)/(jari|jempol)(ku|nya) <>putus/(lahiran|melahirkan) di (mobil|taksi|jalan|kamar mandi)/diabetes~.{0,60}~(ngaco|keringetan|lemes|pingsan|bingung)/(air|kopi|minyak|kuah) panas <>(kena|tumpah|nyiram) <3>(tangan|kaki|muka|bayi|anak|adik)@/keselek~.{0,40}~(ungu|biru)/dada(ku|nya) sesak <>(terus|dari|sejak)/(muka|wajah|mulut)@ <3>mati rasa/gak bisa (merasakan|ngerasain) kaki',
		'(film|game|ac|dokter gigi)'
	)
];
