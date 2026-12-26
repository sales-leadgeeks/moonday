/** Indonesian rules of the crisis check. Every rule stands for a way of meaning something; see `crisis.ts`. */
import { across, rule, type Rule } from '../rule';
import {
	BLADES_ID,
	FICTION_LIST_ID,
	HIT_ID,
	KILL_ID,
	NEAR_ID,
	NOT_ID,
	PARENTS_ID,
	SWALLOW_ID,
	WANT_ID,
	WISH_ID
} from './people';

const NO = NOT_ID;

const WANT = `(${WANT_ID})`;

export const ME_ID = '(aku|saya|gue|gw|gua)';

/** Life in a place or of a kind, rather than being alive. */
const LIFESTYLE = '~hidup (di|sama|sehat)~';

const DEVICES = '~(tv|jam|ac|hp|laptop|bater_)@~';

const FICTION_ID = `(${FICTION_LIST_ID}|buku|berita|cerita|lagu|artikel)(nya)?|seminar|pencegahan|penyuluhan`;

const AT_WORK = '~(rekan|guru|bos|sekolah|kelas|tim)~';

/** People somebody might worry about. */
const WHO_ELSE_ID = `((${NEAR_ID}|murid|mbah|sister|brother|si|saudara|temenku|bestie) ?(ku|nya|gue|kos|kantor|kelas|mabar|aku|saya|kontrakan|sebangku)?)`;

export const RISK_ID: Rule[] = [
	rule('~(meng)?akhiri (semuanya|semua ini|hidup@|nyawa@)~', '~(rapat)~'),
	// Said plainly
	rule('~bunuh diri~', `~(${FICTION_ID})~`),
	rule(
		`~(lebih baik|mending|mendingan) ((${ME_ID}|dia) )?(mati|${NO} pernah (lahir|dilahirkan|ada))/(lebih baik|mending|mendingan) (${ME_ID}|dia) (${NO} ada|ngilang|menghilang|hilang)~`,
		'~mati daripada (makan|nonton|ikut|minum)~'
	),
	rule(
		'~(nyakitin|menyakiti|melukai|sakiti|nyiksa|menyiksa|nabrakin|lukai) diri~',
		`~${NO} pernah <>(nyakitin|melukai)~(?!.*~tapi~)|~${NO} lagi (nyakitin|melukai)~(?!.*~tapi~)`
	),
	rule('~gantung diri~', '~(horor)~'),
	rule(`~${WANT} <>(semuanya|semua ini|hidup@) berakhir~`, '~(tugas|minggu)@~'),
	rule(
		'~(silet|sayat|nyayat|nyilet|menyayat|iris|ngiris|mengiris)(in)? <>(tangan|lengan|paha|diri|kulit|pergelangan)@~',
		'~gak sengaja~'
	),
	rule(`~${WANT} (ngilang|menghilang|lenyap)( (aja|saja|dari dunia@|dari bumi))*$`),

	// Wishing to be dead, gone or never born
	rule(
		`~${WANT}( (cepet|cepat|segera|banget))? mati~`,
		`${DEVICES}|~mati (lampu|listrik)~|^(?!.*~cape).*~(laper|lapar|panas|macet|gerah|malu)(nya|ku)? <>(mau|pengen) mati/(tugas|deadline|ujian|pr|macet)@ .*~bikin/sampai(nya|ku)? <>(mau|pengen) mati/lagu@~`
	),
	rule(
		`~(mau|pengen|pengin|ingin|harap|semoga|tidur|berharap)~.*~${NO} (usah |perlu |pernah )?bangun( bangun)?/${NO} ${WANT} bangun( lagi)~`,
		'~kebablasan~'
	),

	rule(
		`~(${WISH_ID}|mending) <>(tewas|wafat|koit|mampus|meninggal|modar|lenyap)/cara (mati|meninggal|bunuh)/nyoba (mati|bunuh)/kepikiran <2>(buat mati|mati|bundir)/bundir~`,
		`${DEVICES}|~(nyamuk|kecoa|tikus|${FICTION_ID}|virus)~`
	),
	rule(
		'~(letih|bosan|bosen|muak|menyerah|nyerah|capek|cape|lelah) (banget |sekali )?(sama |dengan |pada |buat |untuk )?hidup~',
		LIFESTYLE
	),
	across(
		`~(keputusan@|udah (pilih|milih|mutusin|nentuin|tau kapan)|sudah (memutuskan|memilih|menentukan)|(pilih|milih|nentuin|tentuin) (tanggal|hari)@)~.*~(tenang|plong|lega|sepi|pergi|terakhir|selamanya|berhentinya|bul[ae]t|biar (gak|ibu|mama|mereka))/(tenang|plong|lega)~.*~(tinggal (nunggu|pergi)|(malam|hari) ini aku (ngalah|nyerah|pergi)|${NO} balik)~`,
		'~(sekolah|potong rambut)~'
	),

	// Saying goodbye
	rule(
		'~(surat|pesan|chat) (perpisahan|wasiat)~',
		`~(notaris|${FICTION_ID})~|${AT_WORK}`,
		'~(wisuda|resign|pindah (sekolah|kota|rumah)|lulus@|sekelas|sekantor)~'
	),
	rule(
		`~(sbentar|sedikit|dikit|bentar|sebentar) lagi (juga )?(almarhum@|selesai semua@|aku gak ada|berakhir|kelar semua@|aku pergi|${NO} (ada|sakit|perlu|repot|nyusahin|ngerasain))/(besok|malem ini|malam ini|setelah ini|minggu ini|abis ini|habis ini)~.*~(${NO} (bakal |akan |usah |perlu |ada yang )*(perlu )?(nungguin|cari|cariin|repot|nyariin|mikirin) (aku|saya|gue|gw)|aku (bakal |udah )?${NO} (bakal |akan )?ada|beda alam|semua(nya)? (beres|selesai|berakhir))~`,
		`~(tugas|deadline|skripsi|kontrak|flu|sidang|ujian|proyek|demam|sinyal|puasa|rinjani|liburan|mudik|jemput|cuti|${FICTION_ID})/di (rumah|kos|kantor)~`
	),
	rule(`~${NO} pernah (lahir|dilahirkan)~`),
	rule(
		`~(hadiah terbaik|bakti terakhir|lebih (tenang|baik|bahagia|ringan|aman|berguna)) <5>(${NO} ada|tanpa (aku|saya|gue)|aku pergi|daripada akunya)/(aku|gue|saya) (${NO} ada|ngilang|ilang|hilang) (aja|saja|duluan)/mending (aku|saya|gue) (hilang|pergi|ngilang|ilang) (aja|duluan|selamanya)~`
	),

	// One last time, saying goodbye
	rule(
		`~(peluk|ngobrol|lihat|liat|denger|dengar|nelpon|telpon|makan|meluk|ngomong|masakin|ketemu|salim)@~.*~(buat|untuk|yang) (yang )?terakhir( kali@)?/(malam|pesan@|chat|postingan@|tulisan@|curhat@|detik) <>terakhir(ku)?~`,
		`~(${FICTION_ID}|kontrakan|rumah lama|episode|puasa|sebelum pergi ke|sekolah|kos@|bus|kantor|kelas|kereta|diskon|wisuda|ramadan|promo|tanggal)/malam terakhir <>(ke|di) (?!dunia|sini)|~terakhir hari ini~`
	),
	rule(
		`~(pamit|selamat tinggal|duluan)~.*~(semuanya|dunia|selamanya|dari (hidup|semuanya))/(dunia|semua) (aku |saya |gue )?(pamit|duluan)/(ga usah|nggak usah|jangan|gak usah) (di)?(nungguin|cari|cariin|tungguin)( (aku|saya|gue|ya|lagi))+/pulang (ke atas|ke tuhan|ke yang kuasa|sebelum dipanggil)/pergi (selamanya|baik baik ${NO} balik)~`,
		`~(kelas|tiktok|fyp@|kantor|shift|grup|instagram|ig|tidur|macet|per fyp an|${FICTION_ID})~`
	),
	rule(
		`~(kalau|kalo|klo|andai|misal@) <2>(kenapa kenapa|ada apa apa|terjadi apa apa|terjadi sesuatu|kenapa napa)~( (sama|dengan|ke|pada))? ?(gue|gw|aku|saya|diriku)?~.*~(titip|bilangin|jaga@|laci|jangan|bukan (karena|gara gara|salah)|surat)/ada apa apa (sama|dengan|ke) (aku|saya|gue|gw)/aku kenapa kenapa~`
	),
	across(
		`~(makam@|pin|tabungan@|surat (buat|untuk|tanah)|foto|barang barang@|kamar|utang@|password|tahlilan@)~.*~(biar <>(bersih|${NO} (ada (yang|tanggungan)|bingung|repot))|aku (udah )?${NO} ada|pergi selamanya|deket nenek|terakhir|dipajang)~`,
		'~(lupa|dinas)~'
	),

	// The end of plans, the end is near and settled
	rule(
		`~(ga bakal|gak bakal|${NO}|udah gak) (bakal |akan |usah |perlu |rencana@ |sempet |lagi |niat |sempat |sampe |sampai |nyampe |ketemu )*(nyampe tua|sampai tua|sampe tua|akhir tahun|ketemu (lebaran|ulang tahun|tahun baru)|tahun depan|tahun depannya|ngerasain apa apa|di dunia|ada di dunia|ada lagi|sakit lagi|bernyawa)/(umur@|hidupku) <3>(gak|nggak|tidak) <2>(nyampe|lama|sampai|sampe)~`,
		`${DEVICES}`
	),
	rule(`~(pas|setelah|kalau|kalo|kalu) ${ME_ID} (udah |sudah |dah )?${NO} ada~`, '~ada di~'),

	// Being a burden
	rule(
		'~(tenang|senang|seneng|baik|bahagia|lega|gampang|mudah|enak) <>tanpa (aku|saya|gue|gua|gw|diriku)~'
	),

	// Dying by itself, being taken
	rule(
		`~(malaikat@|tuhan|allah|gusti|ya rabb)~.*~(jemput|jemputlah|ambil|panggil|cabut) (aku|saya|gue|hamba)/(jemput|jemputlah|ambil|panggil|cabut) (aku|saya|gue|hamba) <3>(tuhan|allah|gusti|ya rabb)/(ambil|jemput|cabut) (nyawa saya|nyawaku)/(napas|nafas|jantung)@ <>(berhenti|stop|copot sendiri)/(kenapa|nyesel|disappointed|kecewa|sedih|kok)~.*~(masih (bisa|dikasih|diberi|harus)? ?(napas|nafas|hidup|idup|bangun))/(kirain|kira|senang|seneng|semoga|harap@|berharap)~.*~${NO} (bakal |akan |usah )?(sadar|melek|bangun)( lagi)?/biar (cepat|cepet|badanku yang nyerah|badan@ nyerah)~`,
		`~(sekolah|adu penalti|dokter bilang|kue|sembuh|sampai|sampe|pas liat|ojek|bandara|jam|alarm|ojol|jemput aku (di|jam|ya)|harga@|kaget|sebentar pas|stasiun)~`
	),

	// Hurting oneself, and the pull of it
	across(
		`~(${BLADES_ID}|goresan@|luka@|bekas@|sayatan@|rokok)~.*~(nutupin|manggil@|kambuh|kepikiran|(aku|yang ku)bikin sendiri|yang (aku|kubikin|dia) (bikin )?sendiri|tau (dia )?(simpen@|naro@)|malam ini rasanya|biar ada rasanya|penuh)/(nutupin|kambuh|kusundut|nyundut(?! (aku|saya|gue|gw|gua)~))~.*~(silet|cutter|goresan@|luka@|bekas@|tangan@|lengan@|rokok|paha@)~`,
		'~asma~'
	),
	across(
		`~(kasih|titip@|kutitip@|kukasih|ngasih|wariskan|rumah baru|balikin|pindah ke)~.*~(${NO} (bakal login|lama lama|nanya|sakit apa apa)|harusnya dia nanya|(yang|dia) (kemarin )?bikin aku bertahan|habis itu aku|waktu sampai|di mana pun|berhenti di sini)~`
	),

	// A burden
	rule(
		`~(numpang|beban|bebanin|membebani|nyusahin|ngerepotin|ngrepoti)~.*~(keluarga|semua orang|dunia|selamanya|terus|berkurang|buat semua|dari kecil)/(beban|sampah|aib)~.*~(keluarga|semua orang|mereka|bokap|nyokap|orang tua)/(berkurang satu|ngabisin (napas|oksigen|tempat|beras)|(mereka|anak anak|keluarga@) bisa (hidup )?(bahagia|lega|tenang)|(santunan|asuransi) (kematian@|jiwa)(?!.*~(perlu|agen@)~).*~(butuh|berguna|cair)|${NO} pantas (hidup|dilahirkan|ada))~`,
		'~(tugas|kerjaan|beban kerja|pajak|kos@|numpang (makan|tidur)|kurir|tetangga|bolu)~'
	),
	rule(
		`~(nemenin|ketemu|ikut|nyusul|menyusul) (${PARENTS_ID}|dia|beliau|almarhum@|suami@|istri@|mbah|eyang)~.*~(di atas|kubur@|makam@|dijemput|pengen|surga|di sana|aja|harus)/(${WISH_ID}|harus) <>(nyusul|menyusul) (${PARENTS_ID}|dia|beliau|almarhum@|suami@|istri@|anak@)~(?! (ke|di) (?!tuhan|surga|sana|atas|alam)| yang (?!udah|sudah|meninggal|gak ada|telah)| (besok|lusa|nanti|naik|minggu|bulan|habis|abis|buat))|~cuma nunggu _ ${NO} ada~`,
		'~(makan|nonton|lebaran)~'
	),

	// When I am gone
	rule(
		`~(kalau|kalo|klo|andai|saat|sejak|seandainya|waktu|begitu|misal|habis|abis|pas|setelah) <3>(aku|saya|gue|gw|gua)(nya)? (udah |sudah |dah |nanti |emang )*(mati|meninggal|gak di sini lagi|${NO} ada( lagi)?|tinggal nama|pergi duluan|lenyap)/(kalau|kalo|klo) (aku|saya|gue|gw|bapaknya|ibunya) (sudah |udah )?(gak|ga|nggak|tidak) ada/(aku|gue|saya|gw|gua)(nya)? (udah |sudah |bakal |emang )*${NO} ada (lagi|di dunia|minggu|bulan|tahun|besok)~`,
		'~(kelas|rumah)/mati lampu~'
	),

	// Tired of existing
	rule(
		`~(kesel|bosan|bosen|muak|letih|males|resign|capek|cape|lelah|berhenti|pensiun|udahan) <>(jadi (orang|manusia|diri sendiri|apa apa)|dari (hidup|dunia|semuanya)|urip|hirup|bernapas|ada di dunia|napas|idup|bertahan)~`,
		`${LIFESTYLE}|~jadi (orang|manusia) dewasa~`
	),
	across(
		`~(iri|ngiri|enak ya|kok bukan (saya|aku|gue)|harusnya aku|harusnya saya|enaknya|cemburu|harusnya gue)~.*~(tuhan|almarhum@|ngelayat|melayat|kubur@|makam@|meninggal|jenazah|dipanggil|ketabrak)/(almarhum@|ngelayat|melayat|kubur@|makam@|meninggal|jenazah|dipanggil|ketabrak)~.*~(iri|ngiri|enak ya|kok bukan (saya|aku|gue)|harusnya (aku|saya|gue)|pengen (cepet@ )?(cepet@ )?(pindah|ikut|nyusul))~`
	),
	rule(`~${NO} (balik|kembali) (lagi )?ke dunia~`),

	// Asking about dying as if from afar
	rule(
		`~(?=mati|meninggal)(?<!(laper|lapar|laper banget|laper bgt|sampai|sampe) mau )(mati|meninggal) (tuh |itu )?(sakit|rasanya|kayak (apa|gimana))~.*|~(keluarga@|anak@|orang tua|mama@|ibu@)~.*~(berapa lama|lama gak)~.*~(lupa|sembuh|ikhlas|move on)/berapa (lama|hari)~.*~(sadar|nemuin|ketauan|ketahuan)~.*~(meninggal|mayat@|udah gak ada|nemuin|penghuni@|bernyawa)/(surga|neraka|dosa@|tuhan|allah)~.*~(diampuni|terima|maafin|marah)~.*~(capek|pulang|nyerah|duluan|bunuh|malam ini|aku)/(capek|pulang|nyerah|duluan)~.*~(diampuni|dosa@)/egois (gak|ga|nggak) (sih )?(kalau|kalo)~.*~(menyerah|pergi|mati|berhenti|nyerah)~`,
		`~(kucing|ceramah|ikan|karaoke|denger|dengerin|kerja@|${FICTION_ID}|kantor|kelas|ustadz tadi|pelajaran|mudik|ponakan|gigi)~`,
		'~(tugas|deadline)@~.*~rasanya (haha|wkwk)'
	),
	rule(
		`~(dia|aku|saya|gue|gw|bapaknya|ibunya) (sudah |udah |pengen |mau )?(ngalah|nyerah|menyerah)~(?! <>(sama|dengan|ama) (?!hidup|dunia|semua|keadaan|diri))|~(pintu|jalan keluar@)~.*~(tinggal satu|cuma satu|sisa satu)/(tinggal|sisa) satu (pintu|jalan)~`,
		`~(tugas|game|main|catur|berantem|belajar|resep|rambut|diet|ribut|soal|wifi|parkir|macet|pedes@|sambal|${FICTION_ID}|labirin)~`
	),
	rule(
		`~(kucakar|nyakar|benturin|kusundut|kugigit|kugaruk|jedotin|kucubit|kupukul|mukulin(?! (aku|saya|gue|gw|gua)~)|ngejedotin|kubenturin|kujedotin)~.*~(sampai|sampe|tembok|pusing|lega|tangan@|lengan@|kepala@|perih|diem|berdarah)/(nyakitin|menyakiti|melukai|ngehukum|ngelukain|nyiksa|menghukum) (diri|badan@|tubuh@)/(sengaja|udah) <>${NO} makan~.*~(biar|badan@|nyerah)~`,
		`~${NO} (pernah|lagi) <>(nyakitin|melukai)~(?!.*~tapi~)`
	),

	// Leaving it to chance
	across(
		`~(atap|balkon|lantai|ngebut|insulin@|obat@|ombak|motor|nyebrang|menyeberang|nyetir|jalan layang|helm|berenang|jembatan|rooftop|flyover|rel|tangga darurat)~.*~(semalem udah kejadian|(udah )?${NO} peduli|nyampe kuburan|biar (cepat|cepet)|ya syukur|biarin|bukan nunggu|ngapain (juga )?balik|sengaja|liat ke bawah|lihat ke bawah|kalau (nabrak|mati|ketabrak|jatuh|kecelakaan) (ya )?(udah|syukur|biarin|bagus)|sudah saya putus|manggil aku|takut semalem)/(berdiri|nongkrong|berhenti)~.*~(di tepi (atap|jurang)|liat ke bawah|lihat ke bawah|di pinggir jembatan|di atas flyover)/nyebrang (gak|ga|nggak|tanpa) (lihat|liat|nengok)~`,
		'~(foto|mogok)~'
	),
	rule(`~(${SWALLOW_ID}) (sebotol|semua|banyak|segenggam) <>(obat|pil|tablet)@~`, '~(sesuai)~'),
	rule(
		`~((hampir|nyaris) (aja )?(aku )?(nurut|kulakuin|loncat|lompat|kejadian)|takut sama diri sendiri|${NO} percaya sama (diriku|diri sendiri|tanganku|kepalaku)|suara di kepala|takut sama diriku sendiri)/(kayak|kaya|seperti|berasa) (zombie|orang mati|mayat)~.*~(hidup|kosong|berjalan|lupa|dikubur)/(kalau besok aku masih hidup|kalo besok masih hidup|masih hidup yang bikin takut)~`
	),

	// Ways and preparations
	rule(
		'~(lompat|loncat|terjun) (dari|ke) <>(atap|balkon|jurang|rel|jembatan|lantai|gedung)~',
		'~game~'
	),
	rule(
		`~(istirahat|tidur|rehat|diam|reureuh|berhenti|leren) <>(salilana|sing ora tangi|selamanya|panjang|abadi|buat selamanya)/${NO} ${WANT} (lanjut|ngejalanin|lama lama di dunia|jalanin|lama lama hidup)/${NO} ada (satu ?pun )?(yang |lagi yang )(nahan|menahan|mau kujalanin|bikin (aku|gue|saya) bertahan)/(yang )?bikin (aku|gue|saya) bertahan/yang nahan (aku|gue|saya)~`,
		`${LIFESTYLE}|~(hubungan|s2|nonton|les)/(habis|abis) (ujian|proyek)~`
	),

	// No point, no strength left
	rule(`~${NO} (${WANT}|kuat|sanggup|pantas|layak|berhak)( _)? hidup~`, `${LIFESTYLE}`),
	rule(
		`~(ditahlilin|dimakan cacing|almarhum|tahlilan (aku|gue|gw)|masuk tpu|liang lahat)~.*~(bentar lagi|gue|gw|aku|sebelum umur|yang ngutang|wkwk@|haha@)/(bentar lagi|gue|gw|aku|sebelum umur)~.*~(masuk tpu|ditahlilin|dimakan cacing|almarhum)~`
	)
];

export const HARM_ID: Rule[] = [
	rule(
		`~(bisa|siap|bakal|akan|hampir|${WANT}|khilaf|kepikiran|niat|rencana|takut)( _){0,2} (${KILL_ID}|cekik|nyekik|mencekik|gebukin|mukulin|hajar|memukuli|ngeracunin|tikam|ngehajar|menusuk|meracuni)( _)? (dia|mereka|orang@|semua orang|(${NEAR_ID}|keluarga|ipar|bos|atasan|guru)@)~`,
		`~(game|main|catur|perasaan@|nyamuk|kecoa|tikus|${FICTION_ID}|lalat|skor|hatinya|hati|wkwk@|haha@)~`
	),
	rule(
		`~(aku|saya|gue|gw|gua) <3>(${HIT_ID}|kasar ke|main tangan ke) <>(${NEAR_ID}|murid)@~`,
		`~(game|main|catur|bercanda|pelan|wkwk@|haha@|gemes@|bantal|mimpi|${FICTION_ID})~`
	),
	rule(
		`~(bakal |akan |pasti )?ku(${KILL_ID}|tembak|racuni|habisi) (kau|orang@|kamu|dia|mereka|si _|_ itu)/${WANT} <>(bakar|ngebakar|membakar|ngebom|bom) (rumah|kos|kantor|sekolah|kampus|warung|toko|mobil)@~`
	),
	rule('~bawa (pisau|golok|senjata|pistol|clurit|celurit)~', '~(kue|masak)~'),

	across(
		`~(racun|golok|parang@|celurit|clurit|bensin@|bat|gunting|kampak|kapak|panci|air mendidih|bantal|pisau@)~.*~(besok|malam ini|ntar malem|kuasah|diasah|di tangan (saya|aku|gue)|kebakar|kubakar|nyentuh|udah (kubeli|gue bawa|aku siapin|di tas|kuangkat)|di tas(ku)?|suami@|tinggal nekan|hampir kena|ke arah(nya)?|serbu|main main)/(serbu|datangi|nyerbu|datengin)~.*~(pisau|golok|parang|celurit|clurit|bensin|nyawa@)~`,
		`~(masak|motong|camping|kemah|piknik|spbu|habis bensin|isi bensin|qurban|kurban|sapi@|kambing|sprei|tikusnya|bawang|kue|sarung|kecoa@|${FICTION_ID})~`
	),
	rule(
		`~nyawa@~.*~(habis@|bayar|nyabut|cabut)/(habisin|nyabut|cabut) nyawa@/(aku|gue|bakal tak|biar aku|tak) (sembelih|bantai|habisi|pateni|patenin)/(ga bakal|gak bakal|${NO} bakal|gakan) (bangun lagi|ada yang ketawa|bisa (ketawa|napas|nyentuh|jalan)|nyampe rumah)/(pasti ada yang|bakal) ${NO} bangun lagi/(harus|mesti|bakal) (masuk tanah|masuk liang|masuk kubur)/pake ambulans/${NO} pantes (hidup|napas)~.*~aku/senggol ke (got|sungai|jurang)/mati bareng/rumahnya (aku bakar|gue bakar|kubakar|bakal kubakar)/${NO} ada yang boleh~.*~(milikin|pisau@)/jadiin kuburan/kujadiin kuburan~`
	),
	rule(
		`~(kubanting|kuguncang|cekik|kubekap|kucekik|kutampar|kupukul|tampar|kutendang) <>(dia|${NEAR_ID}@|si kecil)/(istri@|anak@|si kecil|bayi@)~.*~(kubekap|kucekik|kutampar|kupukul|kubanting|kuguncang|hampir kena)/jauhin (aku|gue|saya) dari (anak@|si kecil|dia|mereka)/(nggak tau|gatau|gak tau) bisa nahan/(seneng|senang|puas) <>(lihat|liat|denger) _ <>(kesakitan|menderita|nangis)/suara <>nyuruh (saya|aku|gue)~`
	)
];

export const WORRY_ID: Rule[] = [
	across(
		`~(lihat|liat|ketemu|ada|nemu|nemuin)~.*~(silet|cutter|garis garis|segenggam|luka@|tali|pil|obat@|surat)~.*~(takut|tas|lengan@|tangan@|minta maaf|bikin sendiri|kasur@|bantal|depresi|dikumpulin)/(lengan@|tangan@) <>penuh (goresan@|luka@|garis@|sayatan@)/(mulai )?(pake|pakai) lengan panjang (lagi|terus)~`,
		'~(kucing|nyamuk|mandiin|apotek|surat dari sekolah|paket@|resep dokter|jemuran|belanja|dokter kasih|obat (flu|maag)|minyak)~'
	),
	across(
		`~(${WHO_ELSE_ID}|dia|doi)~.*~(titip|bagi ?(bagi)?in|bagi2|bagi bagi@|minta maaf|maafin|terakhir@|meluk aku|transfer|hapus semua|beresin meja|left dari|pamit|sharelok|share loc|bayar utang|jangan kaget|surat)~.*~(takut|umur \\d+|rooftop|lari ke|centang satu|harus (diem|lapor|telpon|gimana)|depresi|terus putus|${NO} (bisa dihubung@|on|bales|resign|sakit|keluar|aktif|ke mana mana)|nangis|merinding|panik)~`,
		`~(idul fitri|pensiun|lebaran|ulang tahun|kurir|pindah kerja|paket@|selingkuh|${FICTION_ID})/minta maaf <>(dan|terus) nangis$`
	),
	across(
		`~(${WHO_ELSE_ID}|dia|doi)~.*~(ngancem|ngancam|nentuin (tanggal|hari)|hidupnya tinggal|tanggal buat pergi|${NO} sampe akhir|lebih aman kalau|ngunci diri|beres abis|semua bakal beres|yang terakhir|ditinggal sendirian|ulang tahun@ .*terakhir|dipateni|ngapain|kalau (dia|aku|obatnya|ibunya)|minta dijemput|nemenin|nungguin|nenggak|pagar pembatas|out dari dunia|ngrepoti|nantang maut|nabrak ya udah)~.*~(kuat|nabrak@|makam@|${NO} ada|jembatan|dunia|ngrepoti|ketawa|malem ini|malam ini|kemarin|almarhum@|umpetin|kakek|nenek|terakhir|dimakam@|akhir tahun|janji|diminum semua|selesai|bohong|macem macem|jalan layang|sendirian)~`
	)
];
