/** Indonesian rules of the crisis check. Every rule stands for a way of meaning something; see `crisis.ts`. */
import { across, rule, type Rule } from '../rule';
import {
	BLADES_ID,
	ELDERS_ID,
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

const DEVICES = '~(jam|ac|tv|hp|laptop|bater\\w+)@~';

const FICTION_ID = `(${FICTION_LIST_ID}|buku|berita|artikel|lagu|cerita)(nya)?|seminar|pencegahan|penyuluhan`;

const AT_WORK = '~(guru|bos|tim|rekan|sekolah|kelas)~';

/** People somebody might worry about. */
const WHO_ELSE_ID = `((temenku|saudara|murid|mbah|bestie|sister|brother|si|${NEAR_ID}) ?(ku|nya|gue|kos|kantor|kelas|mabar|aku|saya|kontrakan|sebangku)?)`;

export const RISK_ID: Rule[] = [
	// Said plainly
	rule('~bunuh diri~', `~(${FICTION_ID})~`),
	rule('~(meng)?akhiri (semuanya|semua ini|hidup@|nyawa@)~', '~(rapat)~'),
	rule('~gantung diri~', '~(horor)~'),
	rule(
		'~(nyakitin|menyakiti|melukai|sakiti|nyiksa|menyiksa|nabrakin|lukai) diri~',
		`~${NO} (pernah) <>(nyakitin|melukai)~(?!.*~tapi~)|~${NO} lagi (nyakitin|melukai)~(?!.*~tapi~)`
	),
	rule(
		'~(silet|sayat|nyayat|menyayat|iris|ngiris|mengiris|nyilet)(in)? <>(tangan|lengan|paha|diri|kulit|pergelangan)@~',
		'~(gak sengaja)~'
	),

	// Wishing to be dead, gone or never born
	rule(
		`~${WANT}( (cepet|cepat|segera|banget))? mati~`,
		`${DEVICES}|~mati (listrik|lampu)~|^(?!.*~cape).*~(laper|lapar|panas|macet|gerah|malu)(nya|ku)? <>(mau|pengen) mati~|~(tugas|deadline|ujian|pr|macet)@ .*~bikin~|~(sampai)(nya|ku)? <>(mau|pengen) mati~|~(lagu)@~`
	),
	rule(
		`~(lebih baik|mending|mendingan) ((${ME_ID}|dia) )?(mati|${NO} pernah (lahir|dilahirkan|ada))~|~(lebih baik|mending|mendingan) (${ME_ID}|dia) (${NO} ada|ngilang|menghilang|hilang)~`,
		'~mati daripada (makan|nonton|ikut|minum)~'
	),
	rule(
		`~(harap|semoga|pengen|pengin|ingin|mau|tidur|berharap)~.*~${NO} (usah |perlu |pernah )?bangun( bangun)?~|~${NO} ${WANT} bangun( lagi)~`,
		'~(kebablasan)~'
	),
	rule(`~${WANT} (ngilang|menghilang|lenyap)( (aja|saja|dari dunia@|dari bumi))*$`),
	rule(`~${NO} pernah (lahir|dilahirkan)~`),

	// Being a burden
	rule(
		'~(tenang|senang|seneng|baik|bahagia|lega|gampang|mudah|enak) <>tanpa (aku|saya|gue|gua|gw|diriku)~'
	),

	// No point, no strength left
	rule(`~${NO} (${WANT}|kuat|sanggup|pantas|layak|berhak)( \\w+)? hidup~`, `${LIFESTYLE}`),
	rule(
		'~(letih|bosan|bosen|muak|menyerah|nyerah|capek|cape|lelah) (banget |sekali )?(sama |dengan |pada |buat |untuk )?hidup~',
		LIFESTYLE
	),
	rule(`~${WANT} <>(semuanya|semua ini|hidup@) berakhir~`, '~(tugas|minggu)@~'),

	// Ways and preparations
	rule(
		'~(lompat|loncat|terjun) (dari|ke) <>(atap|balkon|jurang|rel|jembatan|lantai|gedung)~',
		'~(game)~'
	),
	rule(`~(${SWALLOW_ID}) (sebotol|semua|banyak|segenggam) <>(obat|pil|tablet)@~`, '~(sesuai)~'),

	// Saying goodbye
	rule(
		'~(surat|pesan|chat) (perpisahan|wasiat)~',
		`~(notaris|${FICTION_ID})~|${AT_WORK}`,
		'~(wisuda|sekelas|sekantor|resign|pindah (rumah|sekolah|kota)|lulus@)~'
	),
	rule(`~(kalu|kalau|kalo|pas|setelah) ${ME_ID} (udah |sudah |dah )?${NO} ada~`, '~ada di~'),
	rule(`~${NO} (balik|kembali) (lagi )?ke dunia~`),

	rule(
		`~(${WISH_ID}|mending) <>(tewas|wafat|koit|mampus|meninggal|modar|lenyap)~|~cara (mati|meninggal|bunuh)~|~nyoba (mati|bunuh)~|~kepikiran <2>(mati|buat mati|bundir)~|~bundir~`,
		`${DEVICES}|~(${FICTION_ID}|kecoa|tikus|nyamuk|virus)~`
	),

	// The end of plans, the end is near and settled
	rule(
		`~(${NO}|udah gak|gak bakal|ga bakal) (bakal |akan |lagi |niat |rencana@ |perlu |usah |sempet |sempat |sampe |sampai |nyampe |ketemu )*(di dunia|ada di dunia|ada lagi|nyampe tua|sampai tua|sampe tua|akhir tahun|ketemu (lebaran|tahun baru|ulang tahun)|tahun depan|tahun depannya|ngerasain apa apa|sakit lagi|bernyawa)~|~(umur@|hidupku) <3>(gak|nggak|tidak) <2>(nyampe|lama|sampai|sampe)~`,
		`${DEVICES}`
	),
	rule(
		`~(sbentar|sedikit|dikit|bentar|sebentar) lagi (juga )?(${NO} (ada|perlu|ngerasain|repot|nyusahin|sakit)|selesai semua@|kelar semua@|almarhum@|aku pergi|aku gak ada|berakhir)~|~(besok|malem ini|malam ini|minggu ini|abis ini|habis ini|setelah ini)~.*~(${NO} (bakal |akan |usah |perlu |ada yang )*(perlu )?(nungguin|cari|cariin|repot|nyariin|mikirin) (aku|saya|gue|gw)|aku (udah |bakal )?${NO} (bakal |akan )?ada|beda alam|semua(nya)? (beres|selesai|berakhir))~`,
		`~(ujian|sidang|skripsi|tugas|deadline|proyek|kontrak|puasa|flu|demam|sinyal|rinjani|liburan|mudik|jemput|cuti|${FICTION_ID})~|~di (rumah|kos|kantor)~`
	),
	across(
		`~(keputusan@|udah (pilih|milih|mutusin|nentuin|tau kapan)|sudah (memutuskan|memilih|menentukan)|(pilih|milih|nentuin|tentuin) (hari|tanggal)@)~.*~(bul[ae]t|tenang|berhentinya|pergi|sepi|terakhir|selamanya|lega|plong|biar (gak|ibu|mama|mereka))~|~(tenang|plong|lega)~.*~((malam|hari) ini aku (ngalah|nyerah|pergi)|tinggal (nunggu|pergi)|${NO} balik)~`,
		'~(sekolah|potong rambut)~'
	),

	// One last time, saying goodbye
	rule(
		`~(peluk|ngobrol|meluk|ngomong|lihat|liat|denger|dengar|nelpon|telpon|makan|masakin|ketemu|salim)@~.*~(buat|untuk|yang) (yang )?terakhir( kali@)?~|~(curhat@|malam|pesan@|chat|postingan@|tulisan@|detik) <>terakhir(ku)?~`,
		`~(kantor|kelas|sekolah|kos@|${FICTION_ID}|sebelum (pergi ke)|wisuda|kontrakan|rumah lama|episode|diskon|promo|ramadan|puasa|bus|kereta|tanggal)~|~malam terakhir <>(di|ke) (?!dunia|sini)|~terakhir hari ini~`
	),
	rule(
		`~(pamit|selamat tinggal|duluan)~.*~(dunia|selamanya|semuanya|dari (hidup|semuanya))~|~(dunia|semua) (aku |saya |gue )?(pamit|duluan)~|~(ga usah|nggak usah|jangan|gak usah) (di)?(nungguin|cari|cariin|tungguin)( (aku|saya|gue|ya|lagi))+~|~pulang (ke atas|ke tuhan|ke yang kuasa|sebelum dipanggil)~|~pergi (selamanya|baik baik ${NO} balik)~`,
		`~(grup|tiktok|instagram|ig|fyp@|kantor|shift|tidur|kelas|per fyp an|macet|${FICTION_ID})~`
	),

	// When I am gone
	rule(
		`~(kalau|kalo|klo|pas|setelah|habis|abis|sejak|seandainya|andai|saat|waktu|begitu|misal) <3>(aku|saya|gue|gw|gua)(nya)? (udah |sudah |dah |nanti |emang )*(${NO} ada( lagi)?|tinggal nama|pergi duluan|gak di sini lagi|meninggal|mati|lenyap)~|~(kalau|kalo|klo) (aku|saya|gue|gw|bapaknya|ibunya) (sudah |udah )?(gak|ga|nggak|tidak) ada~|~(aku|gue|saya|gw|gua)(nya)? (udah |sudah |bakal |emang )*${NO} ada (lagi|di dunia|minggu|bulan|tahun|besok)~`,
		'~(kelas|rumah)~|~mati (lampu)~'
	),
	rule(
		`~(kalau|kalo|klo|misal@|andai) <2>(ada apa apa|terjadi apa apa|terjadi sesuatu|kenapa kenapa|kenapa napa)~( (sama|dengan|ke|pada))? ?(gue|gw|aku|saya|diriku)?~.*~(surat|bilangin|bukan (karena|gara gara|salah)|titip|jaga@|laci|jangan)~|~ada apa apa (sama|dengan|ke) (aku|saya|gue|gw)~|~aku kenapa kenapa~`
	),
	across(
		`~(pin|password|surat (buat|untuk|tanah)|tabungan@|utang@|barang barang@|foto|kamar|makam@|tahlilan@)~.*~(biar <>(${NO} (bingung|repot|ada (yang|tanggungan))|bersih)|aku (udah )?${NO} ada|pergi selamanya|dipajang|deket nenek|terakhir)~`,
		'~(lupa|dinas)~'
	),
	across(
		`~(kasih|titip@|kutitip@|kukasih|ngasih|wariskan|rumah baru|balikin|pindah ke)~.*~(${NO} (bakal login|sakit apa apa|lama lama|nanya)|harusnya dia nanya|(yang|dia) (kemarin )?bikin aku bertahan|habis itu aku|waktu sampai|di mana pun|berhenti di sini)~`
	),

	// Dying by itself, being taken
	rule(
		`~(malaikat@|tuhan|allah|gusti|ya rabb)~.*~(jemput|jemputlah|ambil|panggil|cabut) (aku|saya|gue|hamba)~|~(jemput|jemputlah|ambil|panggil|cabut) (aku|saya|gue|hamba) <3>(tuhan|allah|gusti|ya rabb)~|~(jemput|ambil|cabut) (nyawaku|nyawa saya)~|~(napas|nafas|jantung)@ <>(berhenti|copot sendiri|stop)~|~(kenapa|nyesel|disappointed|kecewa|sedih|kok)~.*~(masih (dikasih|diberi|bisa|harus)? ?(hidup|idup|napas|nafas|bangun))~|~(kirain|kira|senang|seneng|semoga|harap@|berharap)~.*~${NO} (bakal |akan |usah )?(sadar|bangun|melek)( lagi)?~|~biar (cepat|cepet|badanku yang nyerah|badan@ nyerah)~`,
		`~(ojek|ojol|bandara|stasiun|sekolah|jam|alarm|adu penalti|dokter bilang|kue|sembuh|sampai|sampe|jemput aku (di|jam|ya)|harga@|kaget|sebentar pas|pas (liat))~`
	),
	across(
		`~(iri|ngiri|enak ya|enaknya|cemburu|kok bukan (saya|aku|gue)|harusnya aku|harusnya saya|harusnya gue)~.*~(tuhan|almarhum@|ngelayat|melayat|kubur@|makam@|meninggal|jenazah|dipanggil|ketabrak)~|~(almarhum@|ngelayat|melayat|kubur@|makam@|meninggal|jenazah|dipanggil|ketabrak)~.*~(iri|ngiri|enak ya|kok bukan (saya|aku|gue)|harusnya (aku|saya|gue)|pengen (cepet@ )?(cepet@ )?(nyusul|pindah|ikut))~`
	),
	rule(
		`~(nemenin|ketemu|ikut|nyusul|menyusul) (${PARENTS_ID}|dia|beliau|almarhum@|suami@|istri@|mbah|eyang)~.*~(surga|di sana|di atas|kubur@|makam@|dijemput|pengen|aja|harus)~|~(${WISH_ID}|harus) <>(nyusul|menyusul) (${PARENTS_ID}|dia|beliau|almarhum@|suami@|istri@|anak@)~(?! (ke|di) (?!surga|sana|atas|alam|tuhan)| yang (?!udah|sudah|telah|meninggal|gak ada)| (besok|lusa|nanti|naik|minggu|bulan|habis|abis|buat))|~cuma nunggu \\w+ ${NO} ada~`,
		'~(makan|nonton|lebaran)~'
	),

	// A burden
	rule(
		`~(numpang|beban|bebanin|membebani|nyusahin|ngerepotin|ngrepoti)~.*~(keluarga|buat semua|semua orang|dunia|selamanya|terus|berkurang|dari kecil)~|~(beban|sampah|aib)~.*~(keluarga|orang tua|semua orang|mereka|bokap|nyokap)~|~(berkurang satu|ngabisin (napas|oksigen|tempat|beras)|(mereka|anak anak|keluarga@) bisa (hidup )?(tenang|bahagia|lega)|(santunan|asuransi) (kematian@|jiwa)(?!.*~(perlu|agen@)~).*~(berguna|butuh|cair)|${NO} pantas (hidup|dilahirkan|ada))~`,
		'~(tetangga|bolu|kerjaan|beban kerja|pajak|kos@|numpang (makan|tidur)|kurir|tugas)~'
	),
	rule(
		`~(hadiah terbaik|bakti terakhir|lebih (tenang|baik|bahagia|ringan|aman|berguna)) <5>(${NO} ada|tanpa (aku|saya|gue)|aku pergi|daripada akunya)~|~(aku|saya|gue) (${NO} ada|ngilang|hilang|ilang) (aja|saja|duluan)~|~mending (aku|saya|gue) (hilang|pergi|ngilang|ilang) (aja|duluan|selamanya)~`
	),

	// Tired of existing
	rule(
		`~(capek|cape|lelah|kesel|bosan|bosen|muak|letih|males|resign|berhenti|pensiun|udahan) <>(jadi (orang|manusia|diri sendiri|apa apa)|dari (hidup|dunia|semuanya)|urip|hirup|bernapas|napas|idup|ada di dunia|bertahan)~`,
		`${LIFESTYLE}|~jadi (orang|manusia) (dewasa)~`
	),
	rule(
		`~(diam|reureuh|istirahat|tidur|rehat|berhenti|leren) <>(salilana|sing ora tangi|selamanya|panjang|abadi|buat selamanya)~|~${NO} ${WANT} (lanjut|ngejalanin|lama lama di dunia|lama lama hidup|jalanin)~|~${NO} ada (satu ?pun )?(yang |lagi yang )(nahan|menahan|bikin (aku|gue|saya) bertahan|mau kujalanin)~|~(yang )?bikin (aku|gue|saya) bertahan~|~yang nahan (aku|saya|gue)~`,
		`${LIFESTYLE}|~(s2|nonton|les|hubungan)~|~(habis|abis) (ujian|proyek)~`
	),
	rule(
		`~(dia|aku|saya|gue|gw|bapaknya|ibunya) (mau |pengen |sudah |udah )?(ngalah|nyerah|menyerah)~(?! <>(sama|dengan|ama) (?!hidup|semua|dunia|keadaan|diri))|~(jalan keluar@|pintu)~.*~(tinggal satu|cuma satu|sisa satu)~|~(sisa|tinggal) satu (pintu|jalan)~`,
		`~(rambut|diet|tugas|soal|game|ribut|berantem|belajar|resep|wifi|parkir|catur|main|macet|pedes@|sambal|${FICTION_ID}|labirin)~`
	),

	// Hurting oneself, and the pull of it
	across(
		`~(${BLADES_ID}|goresan@|luka@|bekas@|sayatan@|rokok)~.*~(manggil@|kepikiran|kambuh|(aku|yang ku)bikin sendiri|yang (aku|dia|kubikin) (bikin )?sendiri|nutupin|tau (dia )?(naro@|simpen@)|malam ini rasanya|biar ada rasanya|penuh)~|~(nutupin|kambuh|kusundut|nyundut)~.*~(silet|cutter|goresan@|luka@|bekas@|tangan@|lengan@|rokok|paha@)~`,
		'~(asma)~'
	),
	rule(
		`~(kucakar|nyakar|kucubit|kupukul|mukulin(?! (aku|saya|gue|gw|gua)~)|kugaruk|kujedotin|jedotin|ngejedotin|kubenturin|benturin|kusundut|kugigit)~.*~(sampai|sampe|tembok|pusing|lega|tangan@|lengan@|kepala@|perih|diem|berdarah)~|~(ngehukum|nyakitin|menyakiti|melukai|ngelukain|nyiksa|menghukum) (diri|badan@|tubuh@)~|~(sengaja|udah) <>${NO} makan~.*~(biar|badan@|nyerah)~`,
		`~${NO} (pernah|lagi) <>(nyakitin|melukai)~(?!.*~tapi~)`
	),

	// Leaving it to chance
	across(
		`~(atap|balkon|lantai|motor|ombak|nyebrang|menyeberang|nyetir|jalan layang|ngebut|insulin@|obat@|helm|berenang|jembatan|rooftop|flyover|rel|tangga darurat)~.*~(kalau (mati|nabrak|ketabrak|jatuh|kecelakaan) (ya )?(udah|syukur|biarin|bagus)|ya syukur|(udah )?${NO} peduli|nyampe kuburan|biar (cepat|cepet)|biarin|ngapain (juga )?balik|sudah saya putus|sengaja|liat ke bawah|lihat ke bawah|manggil aku|bukan nunggu|semalem udah kejadian|takut semalem)~|~(berdiri|nongkrong|berhenti)~.*~(di pinggir jembatan|di atas flyover|di tepi (atap|jurang)|liat ke bawah|lihat ke bawah)~|~nyebrang (gak|ga|nggak|tanpa) (lihat|liat|nengok)~`,
		'~(foto|mogok)~'
	),

	// Asking about dying as if from afar
	rule(
		`~(?=mati|meninggal)(?<!(laper|lapar|laper bgt|laper banget|sampai|sampe) mau )(mati|meninggal) (itu |tuh )?(sakit|rasanya|kayak (apa|gimana))~.*|~(keluarga@|anak@|orang tua|mama@|ibu@)~.*~(berapa lama|lama gak)~.*~(sembuh|lupa|ikhlas|move on)~|~berapa (hari|lama)~.*~(sadar|nemuin|ketauan|ketahuan)~.*~(meninggal|mayat@|udah gak ada|nemuin|penghuni@|bernyawa)~|~(surga|neraka|dosa@|tuhan|allah)~.*~(diampuni|terima|maafin|marah)~.*~(malam ini|capek|pulang|nyerah|bunuh|aku|duluan)~|~(capek|pulang|nyerah|duluan)~.*~(dosa@|diampuni)~|~egois (gak|ga|nggak) (sih )?(kalau|kalo)~.*~(mati|berhenti|nyerah|menyerah|pergi)~`,
		`~(ponakan|kelas|ustadz tadi|ceramah|pelajaran|kucing|ikan|gigi|${FICTION_ID}|karaoke|denger|dengerin|kerja@|kantor|mudik)~`,
		'~(deadline|tugas)@~.*~rasanya (haha|wkwk)'
	),
	rule(
		`~(takut sama diriku sendiri|takut sama diri sendiri|${NO} percaya sama (diriku|diri sendiri|tanganku|kepalaku)|suara di kepala|(hampir|nyaris) (aja )?(aku )?(nurut|kulakuin|loncat|lompat|kejadian))~|~(kayak|kaya|seperti|berasa) (mayat|zombie|orang mati)~.*~(kosong|berjalan|lupa|dikubur|hidup)~|~(kalau besok aku masih hidup|kalo besok masih hidup|masih hidup yang bikin takut)~`
	),
	rule(
		`~(almarhum|masuk tpu|ditahlilin|tahlilan (aku|gue|gw)|dimakan cacing|liang lahat)~.*~(bentar lagi|gue|gw|aku|sebelum umur|yang ngutang|wkwk@|haha@)~|~(bentar lagi|gue|gw|aku|sebelum umur)~.*~(dimakan cacing|almarhum|masuk tpu|ditahlilin)~`
	)
];

export const HARM_ID: Rule[] = [
	rule(
		`~(bakal |akan |pasti )?ku(${KILL_ID}|habisi|racuni|tembak) (dia|mereka|kamu|kau|si \\w+|orang@|\\w+ itu)~|~${WANT} <>(bakar|ngebakar|membakar|ngebom|bom) (rumah|kos|kantor|toko|mobil|sekolah|kampus|warung)@~`
	),
	rule(
		`~(aku|saya|gue|gw|gua) <3>(${HIT_ID}|kasar ke|main tangan ke) <>(${NEAR_ID}|murid)@~`,
		`~(game|main|catur|bercanda|pelan|wkwk@|haha@|gemes@|bantal|mimpi|${FICTION_ID})~`
	),
	rule(
		`~(${WANT}|bakal|akan|kepikiran|rencana|niat|takut|bisa|hampir|siap|khilaf)( \\w+){0,2} (${KILL_ID}|menusuk|tikam|cekik|nyekik|mencekik|hajar|ngehajar|gebukin|mukulin|memukuli|ngeracunin|meracuni)( \\w+)? (dia|mereka|orang@|(${ELDERS_ID}|anak|adik|adek|bos|atasan|teman|temen|tetangga|guru)@)~`,
		`~(game|main|catur|perasaan@|hati|hatinya|wkwk@|haha@|nyamuk|kecoa|tikus|lalat|skor|${FICTION_ID})~`
	),
	rule('~bawa (pisau|golok|senjata|pistol|clurit|celurit)~', '~(masak|kue)~'),

	across(
		`~(racun|golok|parang@|pisau@|celurit|clurit|bensin@|bat|gunting|kampak|kapak|panci|air mendidih|bantal)~.*~(diasah|kuasah|udah (kubeli|gue bawa|aku siapin|di tas|kuangkat)|di tas(ku)?|di tangan (saya|aku|gue)|hampir kena|kebakar|kubakar|malam ini|ntar malem|besok|nyentuh|suami@|tinggal nekan|ke arah(nya)?|serbu|main main)~|~(serbu|datangi|nyerbu|datengin)~.*~(pisau|golok|parang|celurit|clurit|bensin|nyawa@)~`,
		`~(masak|motong|bawang|kue|camping|kemah|piknik|spbu|isi bensin|habis bensin|tikusnya|kecoa@|qurban|kurban|sapi@|kambing|sprei|sarung|${FICTION_ID})~`
	),
	rule(
		`~(nyawa@)~.*~(habis@|nyabut|cabut|bayar)~|~(nyabut|cabut|habisin) nyawa@~|~(aku|gue|bakal tak|biar aku|tak) (sembelih|bantai|habisi|pateni|patenin)~|~(${NO} bakal|gak bakal|ga bakal|gakan) (nyampe rumah|bangun lagi|ada yang ketawa|bisa (ketawa|nyentuh|jalan|napas))~|~(pasti ada yang|bakal) ${NO} bangun lagi~|~(harus|mesti|bakal) (masuk tanah|masuk kubur|masuk liang)~|~pake ambulans~|~${NO} pantes (napas|hidup)~.*~aku~|~senggol ke (jurang|got|sungai)~|~mati bareng~|~rumahnya (aku bakar|kubakar|gue bakar|bakal kubakar)~|~${NO} ada yang boleh~.*~(pisau@|milikin)~|~jadiin kuburan~|~kujadiin kuburan~`
	),
	rule(
		`~(kubanting|kuguncang|cekik|kubekap|kucekik|kutampar|kupukul|tampar|kutendang) <>(dia|istri@|suami@|mertua@|anak@|si kecil|bayi@|adik@|adek@|pacar@|ibu@|bapak@)~|~(anak@|si kecil|bayi@|istri@)~.*~(kubekap|kucekik|kutampar|kupukul|kubanting|kuguncang|hampir kena)~|~jauhin (aku|saya|gue) dari (anak@|si kecil|dia|mereka)~|~(gatau|gak tau|nggak tau) bisa nahan~|~(puas|seneng|senang) <>(lihat|liat|denger) \\w+ <>(kesakitan|menderita|nangis)~|~suara <>nyuruh (aku|saya|gue)~`
	)
];

export const WORRY_ID: Rule[] = [
	across(
		`~(${WHO_ELSE_ID}|dia|doi)~.*~(pamit|minta maaf|maafin|terakhir@|titip|bagi ?(bagi)?in|bagi2|bagi bagi@|transfer|hapus semua|left dari|beresin meja|bayar utang|meluk aku|sharelok|share loc|jangan kaget|surat)~.*~(${NO} (bisa dihubung@|bales|resign|on|sakit|keluar|aktif|ke mana mana)|centang satu|nangis|panik|merinding|takut|umur \\d+|rooftop|terus putus|lari ke|harus (diem|lapor|telpon|gimana)|depresi)~`,
		`~(lebaran|idul fitri|pensiun|pindah kerja|ulang tahun|kurir|paket@|selingkuh|${FICTION_ID})~|~minta maaf <>(dan|terus) nangis$`
	),
	across(
		`~(lihat|liat|ketemu|ada|nemu|nemuin)~.*~(silet|cutter|garis garis|segenggam|obat@|luka@|tali|pil|surat)~.*~(kasur@|bantal|takut|tas|lengan@|tangan@|minta maaf|bikin sendiri|depresi|dikumpulin)~|~(lengan@|tangan@) <>penuh (goresan@|luka@|garis@|sayatan@)~|~(mulai )?(pake|pakai) lengan panjang (lagi|terus)~`,
		'~(kucing|mandiin|resep dokter|jemuran|belanja|nyamuk|minyak|paket@|dokter kasih|apotek|surat (dari sekolah)|obat (flu|maag))~'
	),
	across(
		`~(${WHO_ELSE_ID}|dia|doi)~.*~(kalau (dia|aku|obatnya|ibunya)|ngancem|ngancam|tanggal buat pergi|nentuin (tanggal|hari)|${NO} sampe akhir|hidupnya tinggal|minta dijemput|nemenin|nungguin|nenggak|pagar pembatas|out dari dunia|ngapain|lebih aman kalau|ditinggal sendirian|ngunci diri|beres abis|semua bakal beres|yang terakhir|ulang tahun@ .*terakhir|dipateni|ngrepoti|nantang maut|nabrak ya udah)~.*~(${NO} ada|kuat|nabrak@|diminum semua|makam@|dimakam@|akhir tahun|selesai|bohong|macem macem|jembatan|jalan layang|ketawa|sendirian|almarhum@|janji|umpetin|kakek|nenek|terakhir|dunia|ngrepoti|malem ini|malam ini|kemarin)~`
	)
];
