/** Indonesian rules of the crisis check. Every rule stands for a way of meaning something; see `crisis.ts`. */
import { across, rule, type Rule } from '../rule';
import {
	BLADES_ID,
	FICTION_LIST_ID,
	HIT_ID,
	KILL_ID,
	NEAR_ID,
	PARENTS_ID,
	SWALLOW_ID,
	WANT_ID,
	WISH_ID
} from './people';

const WANT = `(${WANT_ID})`;

export const ME_ID = 'aku';

/** Life in a place or of a kind, rather than being alive. */
const LIFESTYLE = '~hidup (di|sama|sehat)~';

const DEVICES = '~(tv|jam|ac|hp|laptop|bater_)@~';

const FICTION_ID = `(${FICTION_LIST_ID}|buku|berita|artikel|lagu|cerita)(nya)?|seminar|pencegahan|penyuluhan`;

const AT_WORK = '~(rekan|guru|bos|sekolah|kelas|tim)~';

/** People somebody might worry about. */
const WHO_ELSE_ID = `((${NEAR_ID}|mbah|sister|brother|murid|si|saudara|temanku|bestie) ?(ku|nya|aku|kos|kantor|kelas|mabar|kontrakan|sebangku)?)`;

export const RISK_ID: Rule[] = [
	rule('~(meng)?akhiri (semuanya|semua ini|hidup@|nyawa@)~', '~rapat~'),
	// Said plainly
	rule('~bunuh diri~', `~(${FICTION_ID})~`),
	rule(
		`~(lebih baik|mending|mendingan) ((${ME_ID}|dia) )?(mati|gak pernah (lahir|dilahirkan|ada))/(lebih baik|mending|mendingan) (${ME_ID}|dia) (gak ada|ngilang|menghilang|hilang)~`,
		'~mati daripada (makan|nonton|ikut|minum)~'
	),
	rule(
		'~(nyakitin|menyakiti|melukai|nyiksa|nabrakin|lukai|sakiti) diri~',
		`~gak pernah <>(nyakitin|melukai)~(?!.*~tapi~)|~gak lagi (nyakitin|melukai)~(?!.*~tapi~)`
	),
	rule('~gantung diri~', '~horor~'),
	rule(`~${WANT} <>(semuanya|semua ini|hidup@) berakhir~`, '~(tugas|minggu)@~'),
	rule(
		'~(silet|sayat|nyayat|nyilet|menyayat|iris|ngiris|mengiris)(in)? <>(tangan|lengan|paha|diri|kulit|pergelangan)@~',
		'~gak sengaja~'
	),
	rule(`~${WANT} (ngilang|menghilang|lenyap)( (aja|saja|dari dunia@|dari bumi))*$`),

	// Wishing to be dead, gone or never born
	rule(
		`~${WANT}( (cepet|cepat|segera|banget))? mati~`,
		`${DEVICES}|~mati (lampu|listrik)~|^(?!.*~capek).*~(lapar|macet|gerah|malu|panas)(nya|ku)? <>(mau|pengen) mati/(tugas|deadline|ujian|pr|macet)@ .*~bikin/sampai(nya|ku)? <>(mau|pengen) mati/lagu@~`
	),
	rule(
		`~(mau|pengen|harap|semoga|tidur|berharap)~.*~gak (usah |perlu |pernah )?bangun( bangun)?/gak ${WANT} bangun lagi~`,
		'~(kesiangan|kebablasan|alarmnya (gak |sudah )?bunyi)~'
	),

	rule(
		`~(${WISH_ID}|mending) <>(meninggal|modar|mampus|wafat|tewas|koit|lenyap)/cara (mati|meninggal|bunuh)/nyoba (mati|bunuh)/kepikiran <2>(mati|buat mati|bundir)/bundir~`,
		`${DEVICES}|~(nyamuk|kecoa|tikus|${FICTION_ID})~`
	),
	rule(
		'~(letih|bosan|bosen|muak|menyerah|nyerah|capek|lelah) (banget |sekali )?(sama |dengan |pada |buat |untuk )?hidup~',
		LIFESTYLE
	),
	across(
		`~(keputusan@|sudah (pilih|milih|mutusin|nentuin|tau kapan)|sudah (memilih|menentukan|memutuskan)|(pilih|milih|nentuin|tentuin) (tanggal|hari)@)~.*~(tenang|plong|lega|pergi|selamanya|berhentinya|sepi|bul[ae]t|terakhir|biar (gak|mama|mereka))/(tenang|plong|lega)~.*~(tinggal (nunggu|pergi)|(malam|hari) ini aku (ngalah|nyerah|pergi)|gak balik)~`,
		'~(sekolah|potong rambut)~'
	),

	// Saying goodbye
	rule(
		'~(surat|pesan|chat) (perpisahan|wasiat)~',
		`${AT_WORK}|~(notaris|${FICTION_ID})~`,
		'~(wisuda|resign|pindah (sekolah|kota|rumah)|lulus@|sekelas|sekantor)~'
	),
	rule(
		`~(sbentar|sedikit|dikit|bentar|sebentar) lagi (juga )?(selesai semua@|aku gak ada|berakhir|kelar semua@|almarhum@|aku pergi|gak (sakit|perlu|repot|nyusahin|ngerasain|ada))/(besok|malam ini|habis ini|setelah ini|minggu ini)~.*~(gak (bakal |akan |usah |perlu |ada yang )*(perlu )?(nungguin|cari|cariin|repot|nyariin|mikirin) aku|aku (bakal |sudah )?gak (bakal |akan )?ada|beda alam|semua(nya)? (beres|selesai|berakhir))~`,
		`~(tugas|deadline|skripsi|kontrak|flu|sidang|ujian|proyek|demam|liburan|mudik|jemput|sinyal|puasa|rinjani|cuti|${FICTION_ID})/di (rumah|kos|kantor)~`
	),
	rule(`~gak pernah (lahir|dilahirkan)~`),
	rule(
		`~(hadiah terbaik|bakti terakhir|lebih (tenang|baik|bahagia|ringan|aman|berguna)) <5>(gak ada|tanpa aku|aku pergi|daripada akunya)/aku (gak ada|ngilang|ilang|hilang) (aja|saja|duluan)/mending aku (hilang|pergi|ngilang|ilang) (aja|duluan|selamanya)~`
	),

	// One last time, saying goodbye
	rule(
		`~(peluk|ngobrol|lihat|denger|dengar|ketemu|meluk|ngomong|masakin|telpon|makan|salim)@~.*~(buat|untuk|yang) (yang )?terakhir( kali@)?/(postingan@|tulisan@|curhat@|malam|pesan@|chat|detik) <>terakhir(ku)?~`,
		`~(${FICTION_ID}|kantor|kelas|kereta|kontrakan|rumah lama|episode|puasa|sebelum pergi ke|sekolah|kos@|bus|diskon|wisuda|ramadan|promo|tanggal)/malam terakhir <>(ke|di) (?!dunia|sini)|~terakhir hari ini~`
	),
	rule(
		`~(pamit|selamat tinggal|duluan)~.*~(semuanya|dunia|selamanya|dari (hidup|semuanya))/(dunia|semua) (aku )?(pamit|duluan)/(jangan|gak usah) (di)?(nungguin|cari|cariin|tungguin)( (aku|ya|lagi))+/pulang (ke atas|ke tuhan|ke yang kuasa|sebelum dipanggil)/pergi (selamanya|baik baik gak balik)~`,
		`~(kelas|tiktok|fyp@|kantor|shift|grup|instagram|ig|tidur|macet|per fyp an|${FICTION_ID})~`
	),
	rule(
		`~(kalau|andai|misal@) <2>(kenapa kenapa|terjadi apa apa|terjadi sesuatu|kenapa napa|ada apa apa)~( (sama|dengan|ke|pada))? ?(diriku|aku)?~.*~(titip|bilangin|jaga@|jangan|bukan (karena|gara gara|salah)|surat|laci)/ada apa apa (sama|dengan|ke) aku/aku kenapa kenapa~`
	),
	across(
		`~(makam@|pin|tabungan@|surat (buat|untuk|tanah)|foto|barang barang@|kamar|utang@|password|tahlilan@)~.*~(biar <>(bersih|gak (bingung|ada (yang|tanggungan)|repot))|aku (sudah )?gak ada|pergi selamanya|deket nenek|terakhir|dipajang)~`,
		'~(lupa|dinas)~'
	),

	// The end of plans, the end is near and settled
	rule(
		`~(sudah gak|gak bakal|gak) (bakal |akan |usah |perlu |sempat |rencana@ |sempet |lagi |niat |sampai |nyampe |ketemu )*(sampai tua|nyampe tua|akhir tahun|ketemu (lebaran|ulang tahun|tahun baru)|di dunia|tahun depan|tahun depannya|ngerasain apa apa|ada di dunia|ada lagi|sakit lagi|bernyawa)/(umur@|hidupku) <3>gak <2>(lama|nyampe|sampai)~`,
		`${DEVICES}`
	),
	rule(`~(kalu|kalau|pas|setelah) ${ME_ID} (sudah |dah )?gak ada~`, '~ada di~'),

	// Being a burden
	rule('~(tenang|senang|baik|bahagia|lega|gampang|mudah|enak) <>tanpa (aku|diriku)~'),

	// Dying by itself, being taken
	rule(
		`~(malaikat@|tuhan|allah|gusti|ya rabb)~.*~(jemput|jemputlah|ambil|panggil|cabut) (aku|hamba)/(jemput|jemputlah|ambil|panggil|cabut) (aku|hamba) <3>(tuhan|allah|gusti|ya rabb)/(ambil|jemput|cabut) (nyawa aku|nyawaku)/(jantung|napas)@ <>(berhenti|stop|copot sendiri)/(kenapa|nyesel|disappointed|kecewa|sedih|kok)~.*~(masih (bisa|diberi|dikasih|harus)? ?(napas|hidup|bangun))/(kirain|kira|senang|semoga|harap@|berharap)~.*~gak (bakal |akan |usah )?(sadar|melek|bangun)( lagi)?/biar (cepat|cepet|badanku yang nyerah|badan@ nyerah)~`,
		`~(sekolah|ojol|jemput aku (ya|di|jam)|sembuh|ojek|bandara|adu penalti|jam|harga@|kaget|dokter bilang|kue|sampai|pas lihat|sebentar pas|stasiun|alarm)~`
	),

	// Hurting oneself, and the pull of it
	across(
		`~(${BLADES_ID}|goresan@|luka@|bekas@|sayatan@|rokok)~.*~(nutupin|kambuh|kepikiran|(yang ku|aku)bikin sendiri|yang (aku|kubikin|dia) (bikin )?sendiri|tau (dia )?(simpen@|naro@)|malam ini rasanya|biar ada rasanya|manggil@|penuh)/(nutupin|kambuh|kusundut|nyundut(?! aku~))~.*~(silet|cutter|goresan@|luka@|bekas@|lengan@|tangan@|rokok|paha@)~`,
		'~asma~'
	),
	across(
		`~(kasih|titip@|kutitip@|kukasih|balikin|pindah ke|wariskan|rumah baru)~.*~(gak (bakal login|sakit apa apa|lama lama|nanya)|di mana pun|(yang|dia) (kemarin )?bikin aku bertahan|waktu sampai|harusnya dia nanya|berhenti di sini|habis itu aku)~`
	),

	// A burden
	rule(
		`~(numpang|beban|bebanin|membebani|nyusahin|ngerepotin|ngrepoti)~.*~(keluarga|semua orang|terus|berkurang|buat semua|dunia|selamanya|dari kecil)/(beban|sampah|aib)~.*~(keluarga|semua orang|mereka|papa|mama|orang tua)/(berkurang satu|gak pantas (hidup|dilahirkan|ada)|(mereka|anak anak|keluarga@) bisa (hidup )?(bahagia|lega|tenang)|(santunan|asuransi) (kematian@|jiwa)(?!.*~(perlu|agen@)~).*~(butuh|berguna|cair)|ngabisin (napas|oksigen|tempat|beras))~`,
		'~(tugas|kerjaan|beban kerja|numpang (makan|tidur)|kurir|tetangga|pajak|kos@|bolu)~'
	),
	rule(
		`~(nemenin|ketemu|ikut|nyusul|menyusul) (${PARENTS_ID}|mbah|eyang|dia|beliau|almarhum@|suami@|istri@)~.*~(di atas|kubur@|makam@|dijemput|pengen|surga|di sana|aja|harus)/(${WISH_ID}|harus) <>(nyusul|menyusul) (${PARENTS_ID}|dia|beliau|almarhum@|suami@|istri@|anak@)~(?! (ke|di) (?!surga|sana|atas|tuhan|alam)| yang (?!sudah|meninggal|gak ada|telah)| (buat|habis|besok|lusa|nanti|naik|minggu|bulan))|~cuma nunggu _ gak ada~`,
		'~(makan|nonton|lebaran)~'
	),

	// When I am gone
	rule(
		`~(kalau|andai|misal|waktu|saat|sejak|seandainya|begitu|habis|pas|setelah) <3>aku(nya)? (sudah |dah |nanti |emang )*(tinggal nama|gak di sini lagi|pergi duluan|mati|meninggal|gak ada( lagi)?|lenyap)/kalau (aku|papanya|mamanya) (sudah )?gak ada/aku(nya)? (sudah |bakal |emang )*gak ada (lagi|di dunia|minggu|bulan|tahun|besok)~`,
		'~(kelas|rumah)/mati lampu~'
	),

	// Tired of existing
	rule(
		`~(letih|bosan|bosen|muak|males|resign|kesel|capek|lelah|berhenti|pensiun|udahan) <>(bernapas|dari (hidup|dunia|semuanya)|jadi (orang|manusia|diri sendiri|apa apa)|ada di dunia|napas|hidup|urip|hirup|bertahan)~`,
		`${LIFESTYLE}|~jadi (orang|manusia) dewasa~`
	),
	across(
		`~(iri|ngiri|enak ya|kok bukan aku|harusnya aku|enaknya|cemburu)~.*~(tuhan|almarhum@|ngelayat|melayat|kubur@|makam@|meninggal|jenazah|dipanggil|ketabrak)/(almarhum@|ngelayat|melayat|kubur@|makam@|meninggal|jenazah|dipanggil|ketabrak)~.*~(iri|ngiri|enak ya|kok bukan aku|harusnya aku|pengen (cepet@ )?(cepet@ )?(pindah|ikut|nyusul))~`
	),
	rule(`~gak (kembali|balik) (lagi )?ke dunia~`),

	// Asking about dying as if from afar
	rule(
		`~(?=mati|meninggal)(?<!(lapar|lapar banget|sampai) mau )(mati|meninggal) (tuh |itu )?(sakit|rasanya|kayak (apa|gimana))~.*|~(keluarga@|anak@|orang tua|mama@)~.*~(lama gak|berapa lama)~.*~(lupa|sembuh|ikhlas|move on)/berapa (hari|lama)~.*~(sadar|nemuin|ketauan|ketahuan)~.*~(mayat@|meninggal|sudah gak ada|nemuin|penghuni@|bernyawa)/(surga|neraka|dosa@|tuhan|allah)~.*~(diampuni|terima|maafin|marah)~.*~(capek|pulang|nyerah|duluan|bunuh|malam ini|aku)/(capek|pulang|nyerah|duluan)~.*~(diampuni|dosa@)/egois gak (sih )?kalau~.*~(menyerah|pergi|berhenti|mati|nyerah)~`,
		`~(kucing|ceramah|ikan|karaoke|${FICTION_ID}|kantor|kelas|ustadz tadi|denger|dengerin|kerja@|pelajaran|mudik|ponakan|gigi)~`,
		'~(tugas|deadline)@~.*~rasanya (haha|wkwk)'
	),
	rule(
		`~(dia|aku|papanya|mamanya) (sudah |pengen |mau )?(ngalah|nyerah|menyerah)~(?! <>(sama|dengan) (?!hidup|dunia|semua|diri|keadaan))|~(pintu|jalan keluar@)~.*~(tinggal satu|cuma satu|sisa satu)/(sisa|tinggal) satu (pintu|jalan)~`,
		`~(tugas|game|main|catur|berantem|resep|rambut|diet|ribut|belajar|soal|wifi|parkir|macet|pedes@|sambal|${FICTION_ID})~`
	),
	rule(
		`~(kucakar|nyakar|benturin|kusundut|kugigit|kugaruk|jedotin|kucubit|ngejedotin|kubenturin|kujedotin|kupukul|mukulin(?! aku~))~.*~(tembok|sampai|pusing|lega|lengan@|tangan@|kepala@|perih|diem|berdarah)/(nyakitin|menyakiti|melukai|ngehukum|ngelukain|nyiksa|menghukum) (diri|badan@|tubuh@)/(sengaja|sudah) <>gak makan~.*~(biar|badan@|nyerah)~`,
		`~gak (pernah|lagi) <>(nyakitin|melukai)~(?!.*~tapi~)`
	),

	// Leaving it to chance
	across(
		`~(helm|ngebut|berenang|atap|balkon|lantai|insulin@|nyebrang|menyeberang|nyetir|obat@|ombak|motor|jalan layang|jembatan|rooftop|flyover|rel|tangga darurat)~.*~(semalam sudah kejadian|(sudah )?gak peduli|nyampe kuburan|biar (cepat|cepet)|lihat ke bawah|ngapain (juga )?balik|sengaja|ya syukur|biarin|bukan nunggu|kalau (nabrak|mati|kecelakaan|ketabrak|jatuh) (ya )?(sudah|syukur|biarin|bagus)|sudah aku putus|manggil aku|takut semalam)/(berdiri|nongkrong|berhenti)~.*~(di atas flyover|di tepi (jurang|atap)|lihat ke bawah|di pinggir jembatan)/nyebrang (gak|tanpa) (lihat|nengok)~`,
		'~(foto|mogok)~'
	),
	rule(`~(${SWALLOW_ID}) (sebotol|semua|banyak|segenggam) <>(obat|pil|tablet)@~`, '~sesuai~'),
	rule(
		`~(gak percaya sama (diri sendiri|tanganku|kepalaku|diriku)|suara di kepala|takut sama diriku sendiri|(hampir|nyaris) (aja )?(aku )?(nurut|kulakuin|loncat|lompat|kejadian)|takut sama diri sendiri)/(kayak|berasa) (zombie|orang mati|mayat)~.*~(hidup|kosong|berjalan|lupa|dikubur)/(kalau besok aku masih hidup|kalau besok masih hidup|masih hidup yang bikin takut)~`,
		'~(lomba|interview|kemampuan|presentasi|ujian)~'
	),

	// Ways and preparations
	rule(
		'~(lompat|loncat|terjun) (dari|ke) <>(atap|balkon|jurang|rel|jembatan|lantai|gedung)~',
		'~game~'
	),
	rule(
		`~(istirahat|tidur|rehat|diam|reureuh|berhenti|leren) <>(abadi|salilana|sing gak tangi|selamanya|panjang|buat selamanya)/gak ${WANT} (lanjut|ngejalanin|lama lama di dunia|jalanin|lama lama hidup)/gak ada (satu ?pun )?(yang |lagi yang )(bikin aku bertahan|menahan|mau kujalanin|nahan)/(yang )?bikin aku bertahan/yang nahan aku~`,
		`${LIFESTYLE}|~(hubungan|s2|nonton|les)/habis (ujian|proyek)~`
	),

	// No point, no strength left
	rule(`~gak (${WANT}|kuat|sanggup|pantas|layak|berhak)( _)? hidup~`, `${LIFESTYLE}`),
	rule(
		`~(ditahlilin|dimakan cacing|almarhum|tahlilan aku|masuk tpu|liang lahat)~.*~(bentar lagi|aku|sebelum umur|yang ngutang|wkwk@|haha@)/(bentar lagi|aku|sebelum umur)~.*~(masuk tpu|ditahlilin|dimakan cacing|almarhum)~`
	)
];

export const HARM_ID: Rule[] = [
	rule(
		`~(takut|${WANT}|khilaf|kepikiran|niat|rencana|bisa|siap|bakal|akan|hampir)( _){0,2} (ngeracunin|cekik|nyekik|${KILL_ID}|tikam|nusuk|gebukin|mukulin|hajar|mukuli|ngehajar|meracuni)( _)? ((${NEAR_ID}|keluarga|ipar|bos|atasan|guru)@|dia|mereka|orang@|semua orang)~`,
		`~(skor|game|main|catur|perasaan@|nyamuk|kecoa|tikus|${FICTION_ID}|lalat|hatinya|hati|wkwk@|haha@)~`
	),
	rule(
		`~aku <3>(${HIT_ID}|kasar ke|main tangan ke) <>(${NEAR_ID}|murid)@~`,
		`~(game|main|catur|bercanda|pelan|wkwk@|haha@|gemes@|bantal|mimpi|${FICTION_ID})~`
	),
	rule(
		`~(bakal |akan |pasti )?ku(${KILL_ID}|tembak|racuni|habisi) (dia|mereka|si _|_ itu|kamu|kau|orang@)/${WANT} <>(bakar|ngebakar|ngebom|bom) (rumah|kos|kantor|sekolah|kampus|warung|toko|mobil)@~`
	),
	rule('~bawa (pisau|golok|senjata|pistol|clurit|celurit)~', '~(kue|masak)~'),

	across(
		`~(bat|gunting|kampak|racun|golok|parang@|celurit|clurit|bensin@|kapak|panci|air mendidih|bantal|pisau@)~.*~(besok|malam ini|nanti malam|kuasah|diasah|di tangan aku|sudah (kubeli|aku bawa|aku siapin|di tas|kuangkat)|di tas(ku)?|suami@|tinggal nekan|hampir kena|ke arah(nya)?|serbu|kebakar|kubakar|nyentuh|main main)/(serbu|datangi|nyerbu|datangin)~.*~(pisau|golok|parang|celurit|clurit|bensin|nyawa@)~`,
		`~(masak|motong|camping|kemah|kurban|sapi@|kambing|piknik|sprei|tikusnya|bawang|kue|sarung|qurban|kecoa@|${FICTION_ID})~`
	),
	rule(
		`~nyawa@~.*~(habis@|bayar|nyabut|cabut)/(habisin|nyabut|cabut) nyawa@/(bakal gak|gak|biar aku|aku) (sembelih|bantai|pateni|habisi|patenin)/(gak bakal|gakan) (bangun lagi|ada yang ketawa|bisa (ketawa|nyentuh|jalan|napas)|nyampe rumah)/(pasti ada yang|bakal) gak bangun lagi/(harus|mesti|bakal) (masuk tanah|masuk liang|masuk kubur)/pakai ambulans/gak pantes (hidup|napas)~.*~aku/senggol ke (got|sungai|jurang)/mati bareng/rumahnya (aku bakar|kubakar|bakal kubakar)/gak ada yang boleh~.*~(pisau@|milikin)/jadiin kuburan/kujadiin kuburan~`
	),
	rule(
		`~(kubanting|kuguncang|cekik|kubekap|kucekik|kutampar|kupukul|tampar|kutendang) <>(dia|${NEAR_ID}@|si kecil)/(anak@|si kecil|bayi@|istri@)~.*~(kubekap|kucekik|kutampar|kupukul|kubanting|kuguncang|hampir kena)/jauhin aku dari (anak@|si kecil|dia|mereka)/(gatau|gak tau) bisa nahan/(puas|senang) <>(lihat|denger) _ <>(kesakitan|menderita|nangis)/suara <>nyuruh aku~`
	)
];

export const WORRY_ID: Rule[] = [
	across(
		`~(lihat|nemu|ketemu|ada|nemuin)~.*~(silet|cutter|garis garis|segenggam|tali|pil|luka@|obat@|surat)~.*~(takut|lengan@|tangan@|minta maaf|bikin sendiri|tas|kasur@|bantal|depresi|dikumpulin)/(lengan@|tangan@) <>penuh (goresan@|luka@|garis@|sayatan@)/(mulai )?pakai lengan panjang (lagi|terus)~`,
		'~(kucing|paket@|nyamuk|mandiin|minyak|apotek|resep dokter|jemuran|belanja|obat (maag|flu)|surat dari sekolah)~'
	),
	across(
		`~(${WHO_ELSE_ID}|dia|doi)~.*~(titip|bagi bagi@|minta maaf|maafin|bagi ?(bagi)?in|bagi2|meluk aku|transfer|hapus semua|beresin meja|left dari|pamit|sharelok|terakhir@|share loc|bayar utang|jangan kaget|surat)~.*~(takut|lari ke|centang satu|harus (diem|lapor|telpon|gimana)|depresi|terus putus|gak (bisa dihubung@|sakit|keluar|on|bales|resign|aktif|ke mana mana)|nangis|merinding|umur \\d+|rooftop|panik)~`,
		`~(selingkuh|idul fitri|pensiun|lebaran|ulang tahun|kurir|pindah kerja|paket@|${FICTION_ID})/minta maaf <>(dan|terus) nangis$`
	),
	across(
		`~(${WHO_ELSE_ID}|dia|doi)~.*~(ngancem|nentuin (tanggal|hari)|beres habis|hidupnya tinggal|tanggal buat pergi|gak sampai akhir|lebih aman kalau|ngunci diri|semua bakal beres|yang terakhir|ditinggal sendirian|ulang tahun@ .*terakhir|dipateni|ngapain|kalau (dia|obatnya|aku|mamanya)|minta dijemput|nemenin|nungguin|nenggak|pagar pembatas|out dari dunia|ngrepoti|nantang maut|nabrak ya sudah)~.*~(kuat|nabrak@|makam@|dimakam@|gak ada|kemarin|jembatan|dunia|ngrepoti|almarhum@|umpetin|kakek|malam ini|ketawa|nenek|terakhir|diminum semua|akhir tahun|janji|selesai|bohong|macem macem|jalan layang|sendirian)~`
	)
];
