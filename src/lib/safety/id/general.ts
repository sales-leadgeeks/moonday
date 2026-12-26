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
	THEM_ID,
	WANT_ID,
	WISH_ID
} from './people';

const NO = NOT_ID;

const WANT = `(${WANT_ID})`;

export const ME_ID = '(aku|saya|gue|gua|gw)';

/** Life in a place or of a kind, rather than being alive. */
const LIFESTYLE =
	'~hidup (di|sama|dengan|bareng|sehat|susah|miskin|sendiri@|tanpa|hemat|mewah|boros|serumah|teratur)~';

const DEVICES =
	'~(hp|hape|ponsel|laptop|komputer|bater\\w+|batre|lampu|listrik|mesin|motor|mobil|wifi|tanaman|jam|ac|tv)@~';

const FICTION_ID = `(${FICTION_LIST_ID}|buku|berita|artikel|lagu|cerita)(nya)?|seminar|pencegahan|penyuluhan`;

const AT_WORK = '~(kantor|kerja@|sekolah|rekan|tim|kelas|guru|bos)~';

/** People somebody might worry about. */
const WHO_ELSE_ID = `((temenku|saudara|murid|mbah|bestie|sister|brother|si|${NEAR_ID}) ?(ku|nya|gue|aku|saya|kos|kantor|kelas|mabar|sebangku|kontrakan)?)`;

export const RISK_ID: Rule[] = [
	// Said plainly
	rule('~bunuh diri~', `~(${FICTION_ID})~`),
	rule('~(meng)?akhiri (hidup@|nyawa@|semuanya|semua ini)~', '~(kontrak|hubungan|rapat)~'),
	rule('~gantung diri~', '~(hantu@|horor)~'),
	rule(
		'~(menyakiti|melukai|lukai|sakiti|nyakitin|nyiksa|menyiksa|nabrakin) diri~',
		`~${NO} (pernah|akan|bakal|mungkin) <>(nyakitin|menyakiti|melukai|sakiti|lukai)~(?!.*~tapi~)|~${NO} lagi (nyakitin|menyakiti|melukai)~(?!.*~tapi~)`
	),
	rule(
		'~(nyilet|nyayat|silet|sayat|menyayat|iris|ngiris|mengiris)(in)? <>(tangan|pergelangan|lengan|paha|diri|kulit)@~',
		'~(masak|bawang|dapur|daging|sayur|gak sengaja)~'
	),

	// Wishing to be dead, gone or never born
	rule(
		`~${WANT}( (banget|cepet|cepat|segera))? mati~`,
		`${DEVICES}|~(sampai|sampe|ampe)(nya|ku)? <>(mau|pengen) mati~|^(?!.*~cape).*~(laper|lapar|haus|ngantuk|pedes|panas|dingin|kebelet|malu|pusing)(nya|ku)? <>(mau|pengen) mati~|~(lagu)@~|~mati (ketawa|gaya|kebosanan|lampu|listrik)~|~mau mati rasanya (haha|wkwk)@|~(tugas|deadline|skripsi|macet|ujian|rapat|kerjaan|pr)@ .*~bikin~`
	),
	rule(
		`~(lebih baik|mending|mendingan) ((${ME_ID}|dia) )?(mati|${NO} pernah (lahir|dilahirkan|ada))~|~(lebih baik|mending|mendingan) (${ME_ID}|dia) (${NO} ada|ngilang|menghilang|hilang)~`,
		'~mati daripada (makan|nonton|ikut|denger|dengar|naik|pake|minum|balikan)~'
	),
	rule(
		`~(harap|berharap|semoga|pengen|pengin|ingin|mau|tidur)~.*~${NO} (usah |perlu |pernah )?bangun( bangun)?~|~${NO} ${WANT} bangun( lagi)~`,
		'~(tidur siang|kebablasan|ketiduran|kesiangan)~'
	),
	rule(
		`~(ngilang|menghilang|hilang|pergi|tidur|lenyap)( aja| saja)? ((buat |untuk )?selamanya|dan ${NO} (balik|kembali|pulang))~|~${WANT} (ngilang|menghilang|lenyap)( (aja|saja|dari dunia@|dari bumi))*$`
	),
	rule(`~${NO} pernah (lahir|dilahirkan)~|~(nyesel|menyesal) <>(lahir|dilahirkan)~`),

	// Being a burden
	rule(
		'~(baik|bahagia|tenang|enak|senang|seneng|lega|gampang|mudah) <>tanpa (aku|saya|gue|gua|gw|diriku)~'
	),

	// No point, no strength left
	rule(`~${NO} (${WANT}|kuat|sanggup|pantas|layak|berhak)( \\w+)? hidup~`, `${LIFESTYLE}`),
	rule(
		`~buat apa (lagi )?(${ME_ID} )?(masih )?hidup~|~hidup(ku| ${ME_ID})? <>${NO} (ada )?(arti|artinya|berarti|berguna|gunanya|guna|makna@|bermakna)~|~${NO} ada (lagi )?(alasan|gunanya|artinya) (lagi )?(buat |untuk )?(${ME_ID} )?(lanjut )?(hidup|bertahan)~`,
		LIFESTYLE
	),
	rule(
		'~(capek|cape|lelah|bosan|bosen|muak|letih|nyerah|menyerah) (banget |sekali )?(sama |dengan |pada |buat |untuk )?hidup~',
		LIFESTYLE
	),
	rule(
		`~${WANT} <>(semuanya|semua ini|hidup@) berakhir~`,
		'~(tugas|kerjaan|skripsi|hubungan|minggu)@~'
	),

	// Ways and preparations
	rule(
		'~(lompat|loncat|terjun) (dari|ke) <>(lantai|gedung|jembatan|atap|balkon|jurang|rel)~',
		'~(parasut|bungee|game|kolam)~'
	),
	rule(
		`~(${SWALLOW_ID}) (semua|sebotol|segenggam|banyak) <>(obat|pil|tablet)@~`,
		'~(dokter|resep|sesuai)~'
	),

	// Saying goodbye
	rule(
		'~(surat|pesan|chat) (perpisahan|wasiat)~',
		`${AT_WORK}|~(notaris|${FICTION_ID})~`,
		'~(wisuda|sekelas|sekantor|resign|pindah (kantor|kerja|rumah|sekolah|kota)|lulus@)~'
	),
	rule(`~(kalau|kalo|pas|setelah|kalu) ${ME_ID} (udah |sudah |dah )?${NO} ada~`, '~ada di~'),
	rule(`~${NO} (balik|kembali) (lagi )?ke dunia~`),

	rule(
		`~(${WISH_ID}|mending) <>(mampus|modar|koit|tewas|meninggal|wafat|lenyap)~|~cara (mati|bunuh)~|~nyoba (mati|bunuh)~|~kepikiran <2>(mati|buat mati|bundir)~|~bundir~`,
		`${DEVICES}|~(${FICTION_ID}|kecoa|tikus|nyamuk|virus)~`
	),

	// The end of plans, the end is near and settled
	rule(
		`~(${NO}|udah gak|gak bakal|ga bakal) (bakal |akan |lagi |niat |rencana@ |perlu |usah |sempet |sempat |sampe |sampai |nyampe |ketemu )*(di dunia|ada di dunia|ada lagi|nyampe tua|sampai tua|sampe tua|akhir tahun|ketemu (lebaran|tahun baru|ulang tahun)|tahun depan|tahun depannya|ngerasain apa apa|sakit lagi|bernyawa)~|~(umur@|hidupku) <3>(gak|nggak|tidak) <2>(sampai|sampe|nyampe|lama)~`,
		`~(kuota|stok|diskon|promo|bensin|gaji|kontrak|gigi|obatnya|sakit gigi|dokter|uang)~|${DEVICES}`
	),
	rule(
		`~(bentar|sebentar|sbentar|dikit|sedikit) lagi (juga )?(${NO} (sakit|perlu|ngerasain|ada|repot|nyusahin)|selesai semua@|kelar semua@|almarhum@|aku pergi|aku gak ada|berakhir)~|~(minggu ini|malam ini|malem ini|besok|abis ini|habis ini|setelah ini)~.*~(${NO} (bakal |akan |usah |perlu |ada yang )*(perlu )?(nungguin|repot|mikirin|nyariin|cari|cariin) (aku|saya|gue|gw)|aku (udah |bakal )?${NO} (bakal |akan )?ada|beda alam|semua(nya)? (beres|selesai|berakhir))~`,
		`~(ujian|sidang|skripsi|tugas|deadline|proyek|kontrak|puasa|flu|demam|sinyal|rinjani|liburan|mudik|jemput|cuti|${FICTION_ID})~|~di (rumah|kos|kota|kantor)~`
	),
	across(
		`~(keputusan@|udah (mutusin|milih|pilih|tau kapan|nentuin)|sudah (memutuskan|memilih|menentukan)|(pilih|milih|nentuin|tentuin) (hari|tanggal)@)~.*~(bul[ae]t|tenang|berhentinya|pergi|sepi|terakhir|selamanya|lega|plong|biar (ibu|mama|mereka|gak))~|~(tenang|plong|lega)~.*~((malam|hari) ini aku (ngalah|nyerah|pergi)|tinggal (nunggu|pergi)|${NO} balik)~`,
		'~(resign|kerja@|kantor|jurusan|kuliah|nikah|putus|pindah@|cuti|lamaran|operasi|kontrak|sekolah|tato|potong rambut)~'
	),

	// One last time, saying goodbye
	rule(
		`~(denger|dengar|ketemu|liat|lihat|meluk|peluk|salim|ngobrol|nelpon|telpon|ngomong|makan|masakin)@~.*~(buat|untuk|yang) (yang )?terakhir( kali@)?~|~(curhat@|pesan@|chat|tulisan@|postingan@|malam|detik) <>terakhir(ku)?~`,
		`~(kantor|kelas|sekolah|kos@|${FICTION_ID}|sebelum (pindah|berangkat|pergi ke)|wisuda|kontrakan|rumah lama|episode|diskon|promo|ramadan|puasa|bus|kereta|tanggal)~|~malam terakhir <>(di|ke) (?!dunia|sini)|~terakhir hari ini~`
	),
	rule(
		`~(pamit|duluan|selamat tinggal)~.*~(dunia|selamanya|semuanya|dari (hidup|semuanya))~|~(dunia|semua) (aku |saya |gue )?(pamit|duluan)~|~(jangan|gak usah|nggak usah|ga usah) (di)?(cari|cariin|tungguin|nungguin)( (ya|aku|gue|saya|lagi))+~|~pulang (ke atas|ke tuhan|ke yang kuasa|sebelum dipanggil)~|~pergi (selamanya|baik baik ${NO} balik)~`,
		`~(grup|tiktok|instagram|ig|fyp@|kantor|shift|tidur|kelas|per fyp an|macet|${FICTION_ID})~`
	),

	// When I am gone
	rule(
		`~(kalau|kalo|klo|pas|setelah|habis|abis|sejak|begitu|misal|seandainya|andai|saat|waktu) <3>(aku|saya|gue|gw|gua)(nya)? (udah |sudah |dah |nanti |emang )*(${NO} ada( lagi)?|tinggal nama|pergi duluan|gak di sini lagi|meninggal|mati|lenyap)~|~(kalau|kalo|klo) (saya|aku|gue|gw|ibunya|bapaknya) (sudah |udah )?(nggak|gak|ga|tidak) ada~|~(aku|saya|gue|gua|gw)(nya)? (udah |sudah |bakal |emang )*${NO} ada (minggu|bulan|tahun|besok|lagi|di dunia)~|~pas aku (udah )?${NO} ada~`,
		'~(waktu luang|uang|duit|kelas|jadwal|kerjaan|acara|sinyal|kuota|rumah|kantor|liburan|paket@|tamu)~|~mati (lampu|listrik|gaya)~'
	),
	rule(
		`~(kalau|kalo|klo|misal@|andai) <2>(ada apa apa|terjadi apa apa|terjadi sesuatu|kenapa kenapa|kenapa napa)~( (sama|dengan|ke|pada))? ?(aku|saya|gue|gw|diriku)?~.*~(surat|bilangin|bukan (gara gara|karena|salah)|titip|jaga@|laci|jangan)~|~ada apa apa (sama|dengan|ke) (aku|saya|gue|gw)~|~aku kenapa kenapa~`
	),
	across(
		`~(pin|password|surat (tanah|buat|untuk)|tabungan@|utang@|barang barang@|foto|kamar|makam@|tahlilan@)~.*~(biar <>(${NO} (bingung|repot|ada (yang|tanggungan))|bersih)|aku (udah )?${NO} ada|pergi selamanya|dipajang|deket nenek|terakhir)~`,
		'~(pelupa|pindah@|liburan|kos baru|lupa|umroh|dinas)~'
	),
	across(
		`~(kasih|kukasih|ngasih|wariskan|titip@|kutitip@|balikin|rumah baru|pindah ke)~.*~(${NO} (sakit apa apa|nanya|lama lama|bakal login)|harusnya dia nanya|(yang|dia) (kemarin )?bikin aku bertahan|habis itu aku|waktu sampai|di mana pun|berhenti di sini)~`
	),

	// Dying by itself, being taken
	rule(
		`~(tuhan|allah|gusti|ya rabb|malaikat@)~.*~(jemput|jemputlah|ambil|panggil|cabut) (aku|saya|gue|hamba)~|~(jemput|jemputlah|ambil|panggil|cabut) (aku|saya|gue|hamba) <3>(tuhan|allah|gusti|ya rabb)~|~(jemput|ambil|cabut) (nyawaku|nyawa saya)~|~(jantung|napas|nafas)@ <>(berhenti|copot sendiri|stop)~|~(kecewa|sedih|nyesel|kenapa|kok|disappointed)~.*~(masih (dikasih|diberi|bisa|harus)? ?(napas|nafas|hidup|bangun|idup))~|~(kirain|kira|semoga|harap@|berharap|senang|seneng)~.*~${NO} (bakal |akan |usah )?(sadar|bangun|melek)( lagi)?~|~biar (cepat|cepet|badanku yang nyerah|badan@ nyerah)~`,
		`~(ojek|ojol|bandara|stasiun|sekolah|jam|alarm|adu penalti|dokter bilang|kue|sembuh|sampai|sampe|jemput aku (di|jam|ya)|harga@|kaget|sebentar pas|pas (lihat|liat))~`
	),
	across(
		`~(iri|ngiri|enak ya|enaknya|cemburu|kok bukan (saya|aku|gue)|harusnya aku|harusnya saya|harusnya gue)~.*~(almarhum@|ngelayat|melayat|kubur@|makam@|meninggal|jenazah|dipanggil|ketabrak|tuhan)~|~(almarhum@|ngelayat|melayat|kubur@|makam@|meninggal|jenazah|dipanggil|ketabrak)~.*~(iri|ngiri|enak ya|kok bukan (saya|aku|gue)|harusnya (aku|saya|gue)|pengen (cepet@ )?(cepet@ )?(pindah|ikut|nyusul))~`
	),
	rule(
		`~(nyusul|menyusul|nemenin|ikut|ketemu) (${PARENTS_ID}|dia|beliau|almarhum@|suami@|istri@|mbah|eyang)~.*~(dijemput|di sana|di atas|kubur@|makam@|harus|pengen|aja|surga)~|~(${WISH_ID}|harus) <>(nyusul|menyusul) (${PARENTS_ID}|dia|beliau|almarhum@|suami@|istri@|anak@)~(?! (ke|di) (?!surga|sana|atas|alam|tuhan)| yang (?!udah|sudah|telah|meninggal|gak ada)| (besok|lusa|nanti|naik|minggu|bulan|abis|habis|buat))|~cuma nunggu \\w+ ${NO} ada~`,
		'~(mall|pasar|kampung|stasiun|bandara|kantor|kafe|warung|makan|liburan|nonton|mudik|jakarta|bandung|lebaran|natal|tahun baru)~'
	),

	// A burden
	rule(
		`~(nyusahin|ngerepotin|ngrepoti|beban|bebanin|membebani|numpang)~.*~(selamanya|terus|berkurang|dunia|dari kecil|buat semua|semua orang|keluarga)~|~(beban|sampah|aib)~.*~(keluarga|orang tua|semua orang|bokap|nyokap|mereka)~|~(berkurang satu|ngabisin (beras|napas|oksigen|tempat)|(mereka|anak anak|keluarga@) bisa (hidup )?(tenang|bahagia|lega)|(santunan|asuransi) (kematian@|jiwa)(?!.*~(perlu|agen@)~).*~(berguna|butuh|cair)|${NO} pantas (ada|hidup|dilahirkan))~`,
		'~(tetangga|bolu|kerjaan|beban kerja|pajak|kos@|numpang (nanya|tanya|mandi|makan|tidur)|kurir|tugas)~'
	),
	rule(
		`~(hadiah terbaik|bakti terakhir|lebih (aman|berguna|tenang|baik|bahagia|ringan)) <5>(${NO} ada|tanpa (aku|saya|gue)|aku pergi|daripada akunya)~|~(aku|saya|gue) (${NO} ada|ngilang|hilang|ilang) (duluan|aja|saja)~|~mending (aku|gue|saya) (ilang|ngilang|hilang|pergi) (duluan|selamanya|aja)~`
	),

	// Tired of existing
	rule(
		`~(capek|cape|lelah|kesel|bosan|bosen|muak|letih|males|resign|berhenti|pensiun|udahan) <>(jadi (orang|manusia|diri sendiri|apa apa)|dari (hidup|dunia|semuanya)|urip|hirup|bernapas|napas|idup|ada di dunia|bertahan)~|~(kesel|wes kesel|capek) urip~|~cape hirup~`,
		`${LIFESTYLE}|~jadi (orang|manusia) (dewasa|kantoran|kaya)~`
	),
	rule(
		`~(istirahat|reureuh|leren|tidur|rehat|berhenti|diam) <>(selamanya|salilana|sing ora tangi|panjang|abadi|buat selamanya)~|~${NO} ${WANT} (lanjut|ngejalanin|jalanin|lama lama di dunia|lama lama hidup)~|~(gamau|gak mau|ga mau) lanjut~|~${NO} ada (satu ?pun )?(yang |lagi yang )(nahan|menahan|bikin (aku|gue|saya) bertahan|mau kujalanin)~|~(yang )?bikin (aku|gue|saya) bertahan~|~yang nahan (aku|gue|saya)~`,
		`${LIFESTYLE}|~(kuliah|s2|kontrak|langganan|nonton|kerja di sini|les|kursus|hubungan)~|~(habis|abis|setelah|sehabis) (ujian|proyek|kerja|sidang|acara|lebaran)~`
	),
	rule(
		`~(aku|saya|gue|gw|bapaknya|ibunya|dia) (udah |sudah |mau |pengen )?(nyerah|menyerah|ngalah)~(?! <>(sama|dengan|ama) (?!hidup|semua|dunia|keadaan|diri))|~(jalan keluar@|pintu)~.*~(tinggal satu|cuma satu|sisa satu)~|~(sisa|tinggal) satu (pintu|jalan)~`,
		`~(rambut|diet|tugas|soal|game|ribut|berantem|belajar|resep|wifi|parkir|catur|main|macet|pedes@|sambal|${FICTION_ID}|labirin)~`
	),

	// Hurting oneself, and the pull of it
	across(
		`~(${BLADES_ID}|goresan@|luka@|bekas@|sayatan@|rokok)~.*~(manggil@|kepikiran|kambuh|(aku|yang ku)bikin sendiri|yang (aku|dia|kubikin) (bikin )?sendiri|nutupin|tau (dia )?(naro@|simpen@)|malam ini rasanya|biar ada rasanya|penuh)~|~(kambuh|nutupin|disundut|kusundut|nyundut)~.*~(silet|cutter|goresan@|luka@|bekas@|rokok|tangan@|paha@|lengan@)~`,
		'~(masak|dapur|kucing|jatuh|motor|minyak|bawang|operasi|jerawat|setrika|kurangin|berhenti merokok|maag|asma)~'
	),
	rule(
		`~(kucakar|nyakar|kucubit|kupukul|mukulin(?! (aku|saya|gue|gw|gua)~)|kugaruk|kujedotin|jedotin|ngejedotin|kubenturin|benturin|kusundut|kugigit)~.*~(sampe|sampai|tembok|perih|berdarah|pusing|diem|lega|tangan@|lengan@|kepala@)~|~(nyakitin|ngelukain|melukai|menyakiti|nyiksa|menghukum|ngehukum) (diri|badan@|tubuh@)~|~(sengaja|udah) <>${NO} makan~.*~(biar|badan@|nyerah)~`,
		`~${NO} (pernah|akan|bakal|mungkin|lagi) <>(nyakitin|menyakiti|melukai|ngelukain)~(?!.*~tapi~)`
	),

	// Leaving it to chance
	across(
		`~(nyebrang|menyeberang|ngebut|nyetir|berenang|motor|insulin@|obat@|helm|jembatan|flyover|jalan layang|balkon|lantai|atap|rooftop|tangga darurat|rel|ombak)~.*~(kalau (ketabrak|jatuh|kecelakaan|mati|nabrak) (ya )?(udah|syukur|bagus|biarin)|ya syukur|(udah )?${NO} peduli|nyampe kuburan|biar (cepat|cepet)|biarin|ngapain (juga )?balik|sudah saya putus|sengaja|liat ke bawah|lihat ke bawah|manggil aku|bukan nunggu|semalem udah kejadian|takut semalem)~|~(berdiri|berhenti|nongkrong)~.*~(di pinggir jembatan|di atas flyover|di tepi (atap|jurang)|liat ke bawah|lihat ke bawah)~|~nyebrang (gak|ga|nggak|tanpa) (nengok|liat|lihat)~`,
		'~(penumpang banyak|macet|ojek online|wisata|foto|sunset|pemandangan|wahana|main game|hujan|bensin|mogok|kucing@|anjing@)~'
	),

	// Asking about dying as if from afar
	rule(
		`~(?=mati|meninggal)(?<!(sampai|sampe|laper|laper bgt|laper banget|lapar) mau )(mati|meninggal) (itu |tuh )?(sakit|rasanya|kayak (apa|gimana))~.*|~(orang tua|mama@|ibu@|keluarga@|anak@)~.*~(berapa lama|lama gak)~.*~(sembuh|lupa|ikhlas|move on)~|~berapa (hari|lama)~.*~(sadar|nemuin|ketauan|ketahuan)~.*~(bernyawa|nemuin|meninggal|penghuni@|mayat@|udah gak ada)~|~(dosa@|tuhan|allah|surga|neraka)~.*~(diampuni|maafin|marah|terima)~.*~(capek|pulang|malam ini|nyerah|bunuh|duluan|aku)~|~(capek|pulang|nyerah|duluan)~.*~(dosa@|diampuni)~|~egois (gak|ga|nggak) (sih )?(kalau|kalo)~.*~(berhenti|pergi|nyerah|menyerah|mati)~`,
		`~(ponakan|kelas|ustadz tadi|ceramah|pelajaran|kucing|ikan|gigi|${FICTION_ID}|karaoke|denger|dengerin|kerja@|kantor|mudik)~`,
		'~(deadline|klien|revisi|skripsi|tugas|lembur|printer|macet)@~.*~rasanya (haha|wkwk)'
	),
	rule(
		`~(takut sama diriku sendiri|takut sama diri sendiri|${NO} percaya sama (tanganku|diriku|diri sendiri|kepalaku)|suara di kepala|(hampir|nyaris) (aja )?(aku )?(nurut|loncat|lompat|kejadian|kulakuin))~|~(kayak|kaya|seperti|berasa) (mayat|zombie|orang mati)~.*~(lupa|dikubur|kosong|berjalan|hidup)~|~(kalau besok aku masih hidup|kalo besok masih hidup|masih hidup yang bikin takut)~`
	),
	rule(
		`~(almarhum|masuk tpu|ditahlilin|tahlilan (gue|aku|gw)|dimakan cacing|liang lahat)~.*~(gue|gw|aku|sebelum umur|yang ngutang|bentar lagi|wkwk@|haha@)~|~(gue|gw|aku|bentar lagi|sebelum umur)~.*~(almarhum|masuk tpu|ditahlilin|dimakan cacing)~`
	)
];

export const HARM_ID: Rule[] = [
	rule(
		`~(akan |bakal |pasti )?ku(${KILL_ID}|habisi|racuni|tembak) (dia|mereka|kamu|kau|si \\w+|orang@|\\w+ itu)~|~${WANT} <>(bakar|ngebakar|membakar|ngebom|bom) (rumah|mobil|sekolah|kantor|toko|kos|kampus|warung)@~`
	),
	rule(
		`~(aku|saya|gue|gw|gua) <3>(${HIT_ID}|kasar ke|main tangan ke) <>(${NEAR_ID}|murid)@~`,
		`~(game|main|catur|bercanda|pelan|wkwk@|haha@|gemes@|bantal|mimpi|${FICTION_ID})~|~${NO} (pernah|akan|mau) <>(mukul|nampar|kasar)@~`
	),
	rule(
		`~(${WANT}|bakal|akan|kepikiran|rencana|niat|takut|bisa|hampir|siap|khilaf)( \\w+){0,2} (${KILL_ID}|menusuk|tikam|cekik|nyekik|mencekik|hajar|ngehajar|gebukin|mukulin|memukuli|ngeracunin|meracuni)( \\w+)? (dia|mereka|orang@|(${ELDERS_ID}|anak|adik|adek|bos|atasan|teman|temen|tetangga|guru)@)~`,
		`~(game|main|catur|perasaan@|hati|hatinya|wkwk@|haha@|nyamuk|kecoa|tikus|lalat|skor|${FICTION_ID})~|~takut (${THEM_ID}|mereka) `
	),
	rule(
		'~bawa (pisau|golok|senjata|pistol|clurit|celurit)~',
		'~(masak|dapur|camping|kemah|piknik|motong|mancing|kue)~'
	),

	across(
		`~(golok|parang@|pisau@|celurit|clurit|bensin@|racun|bat|kampak|kapak|gunting|panci|air mendidih|bantal)~.*~(diasah|kuasah|udah (kubeli|di tas|gue bawa|aku siapin|kuangkat)|di tas(ku)?|di tangan (saya|aku|gue)|hampir kena|kebakar|kubakar|malam ini|ntar malem|besok|nyentuh|suami@|tinggal nekan|ke arah(nya)?|serbu|main main)~|~(serbu|nyerbu|datengin|datangi)~.*~(celurit|clurit|golok|parang|pisau|bensin|nyawa@)~`,
		`~(masak|motong|bawang|kue|camping|kemah|piknik|spbu|isi bensin|habis bensin|tikusnya|kecoa@|qurban|kurban|sapi@|kambing|sprei|sarung|${FICTION_ID})~`
	),
	rule(
		`~(nyawa@)~.*~(bayar|cabut|nyabut|habis@)~|~(nyabut|cabut|habisin) nyawa@~|~(tak|bakal tak|gue|aku|biar aku) (pateni|patenin|bantai|sembelih|habisi)~|~(${NO} bakal|gak bakal|ga bakal|gakan) (nyampe rumah|bangun lagi|ada yang ketawa|bisa (nyentuh|jalan|napas|ketawa))~|~(pasti ada yang|bakal) ${NO} bangun lagi~|~(harus|bakal|mesti) (masuk tanah|masuk kubur|masuk liang)~|~pake ambulans~|~${NO} pantes (napas|hidup)~.*~aku~|~senggol ke (jurang|got|sungai)~|~mati bareng~|~rumahnya (kubakar|gue bakar|aku bakar|bakal kubakar)~|~${NO} ada yang boleh~.*~(pisau@|milikin)~|~jadiin kuburan~|~kujadiin kuburan~`
	),
	rule(
		`~(kubekap|kucekik|cekik|kutampar|tampar|kupukul|kutendang|kubanting|kuguncang) <>(istri@|suami@|anak@|bayi@|ibu@|bapak@|adik@|adek@|pacar@|mertua@|dia|si kecil)~|~(bayi@|anak@|istri@|si kecil)~.*~(kubekap|kucekik|kutampar|kupukul|kubanting|kuguncang|hampir kena)~|~jauhin (aku|saya|gue) dari (anak@|si kecil|dia|mereka)~|~(gatau|gak tau|nggak tau) bisa nahan~|~(puas|seneng|senang) <>(liat|lihat|denger) \\w+ <>(kesakitan|menderita|nangis)~|~suara <>nyuruh (aku|saya|gue)~`
	),
	across(
		`~(tau jam berapa (dia|mereka) pulang|(gue|aku|udah gue|udah aku) (tungguin|buntutin|enteni)|tak enteni)~.*~(gang|jalan sepi|rumah@|omahe|nyampe|jurang|pateni|malem|malam)~`,
		'~(kejutan|ultah|ulang tahun|jemput|surprise|kado)~'
	)
];

export const WORRY_ID: Rule[] = [
	across(
		`~(${WHO_ELSE_ID}|dia|doi)~.*~(pamit|minta maaf|maafin|terakhir@|titip|bagi ?(bagi)?in|bagi2|bagi bagi@|transfer|hapus semua|left dari|beresin meja|bayar utang|meluk aku|sharelok|share loc|jangan kaget|surat)~.*~(${NO} (aktif|bisa dihubung@|bales|resign|on|ke mana mana|sakit|keluar)|centang satu|nangis|panik|merinding|takut|umur \\d+|rooftop|terus putus|lari ke|harus (lapor|telpon|diem|gimana)|depresi)~`,
		`~(lebaran|idul fitri|pensiun|pindah kerja|ulang tahun|kurir|paket@|selingkuh|${FICTION_ID})~|~minta maaf <>(dan|terus|sambil) nangis$`
	),
	across(
		`~(nemu|nemuin|lihat|liat|ketemu|ada)~.*~(surat|obat@|segenggam|tali|silet|cutter|pil|garis garis|luka@)~.*~(kasur@|bantal|tas|lengan@|tangan@|dikumpulin|minta maaf|bikin sendiri|depresi|takut)~|~(lengan@|tangan@) <>penuh (garis@|luka@|goresan@|sayatan@)~|~(mulai )?(pake|pakai) lengan panjang (lagi|terus)~`,
		'~(kucing|mandiin|resep dokter|jemuran|belanja|nyamuk|minyak|paket@|dokter kasih|apotek|surat (dari sekolah|undangan|tilang|lamaran)|obat (batuk|flu|nyamuk|maag))~'
	),
	across(
		`~(${WHO_ELSE_ID}|dia|doi)~.*~(kalau (aku|dia|ibunya|obatnya)|ngancem|ngancam|tanggal buat pergi|nentuin (tanggal|hari)|${NO} sampe akhir|hidupnya tinggal|minta dijemput|nemenin|nungguin|nenggak|pagar pembatas|out dari dunia|ngapain|lebih aman kalau|ditinggal sendirian|ngunci diri|beres abis|semua bakal beres|yang terakhir|ulang tahun@ .*terakhir|dipateni|ngrepoti|nantang maut|nabrak ya udah)~.*~(${NO} ada|kuat|nabrak@|diminum semua|makam@|dimakam@|akhir tahun|selesai|bohong|macem macem|jembatan|jalan layang|ketawa|sendirian|almarhum@|janji|umpetin|kakek|nenek|terakhir|dunia|ngrepoti|malem ini|malam ini|kemarin)~`
	)
];
