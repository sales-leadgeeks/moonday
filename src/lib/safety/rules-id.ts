/** Indonesian rules of the crisis check. Every rule stands for a way of meaning something; see `crisis.ts`. */
import { across, rule, type Rule } from './rule';

const NO = '(?:gak|ga|gk|nggak|ngga|enggak|engga|tidak|tdk|tak|ndak)';
const WANT_ID = '(?:mau|pengen|pengin|pingin|ingin|kepengen|kepingin|pgn)';
export const ME_ID = '(?:aku|saya|gue|gua|gw)';
/** Life in a place or of a kind, rather than being alive. */
const LIFESTYLE =
	'\\bhidup (?:di|sama|dengan|bareng|sehat|susah|miskin|sendiri\\w*|tanpa|hemat|mewah|boros|serumah|teratur)\\b';
const DEVICES =
	'\\b(?:hp|hape|ponsel|laptop|komputer|bater\\w+|batre|lampu|listrik|mesin|motor|mobil|wifi|tanaman|jam|ac|tv)\\w*\\b';
const FICTION_ID =
	'(?:film|novel|buku|berita|artikel|lagu|serial|drakor|cerita|game)(?:nya)?|seminar|pencegahan|penyuluhan';
const AT_WORK = '\\b(?:kantor|kerja\\w*|sekolah|rekan|tim|kelas|guru|bos)\\b';

/** People somebody might worry about. */
const WHO_ELSE_ID =
	'(?:(?:teman|temen|temenku|sahabat|pacar|cewek|cowok|adik|adek|kakak|abang|om|tante|ibu|mama|bapak|ayah|papa|anak|istri|suami|sepupu|tetangga|mantan|saudara|murid|nenek|kakek|mbah|eyang|bestie|sister|brother|si) ?(?:ku|nya|gue|aku|saya|kos|kantor|kelas|mabar|sebangku|kontrakan)?)';

export const RISK_ID: Rule[] = [
	// Said plainly
	rule('\\bbunuh diri\\b', `\\b(?:${FICTION_ID})\\b`),
	rule(
		'\\b(?:meng)?akhiri (?:hidup\\w*|nyawa\\w*|semuanya|semua ini)\\b',
		'\\b(?:kontrak|hubungan|rapat|drama)\\b'
	),
	rule('\\bgantung diri\\b', '\\b(?:hantu\\w*|horor|film|sinetron|novel)\\b'),
	rule(
		'\\b(?:menyakiti|melukai|lukai|sakiti|nyakitin|nyiksa|menyiksa|nabrakin) diri\\b',
		`\\b${NO} (?:pernah|akan|bakal|mungkin) (?:\\w+ )?(?:nyakitin|menyakiti|melukai|sakiti|lukai)\\b(?!.*\\btapi\\b)|\\b${NO} lagi (?:nyakitin|menyakiti|melukai)\\b(?!.*\\btapi\\b)`
	),
	rule(
		'\\b(?:nyilet|nyayat|silet|sayat|menyayat|iris|ngiris|mengiris)(?:in)? (?:\\w+ )?(?:tangan|pergelangan|lengan|paha|diri|kulit)\\w*\\b',
		'\\b(?:masak|bawang|dapur|daging|sayur|gak sengaja)\\b'
	),

	// Wishing to be dead, gone or never born
	rule(
		`\\b${WANT_ID}(?: (?:banget|cepet|cepat|segera))? mati\\b`,
		`${DEVICES}|\\b(?:sampai|sampe|ampe)(?:nya|ku)? (?:\\w+ )?(?:mau|pengen) mati\\b|^(?!.*\\bcape).*\\b(?:laper|lapar|haus|ngantuk|pedes|panas|dingin|kebelet|malu|pusing)(?:nya|ku)? (?:\\w+ )?(?:mau|pengen) mati\\b|\\b(?:lirik|lagu)\\w*\\b|\\bmati (?:ketawa|gaya|kebosanan|lampu|listrik)\\b|\\bmau mati rasanya (?:haha|wkwk|lol)\\w*|\\b(?:tugas|deadline|skripsi|macet|ujian|rapat|kerjaan|pr)\\w* .*\\bbikin\\b`
	),
	rule(
		`\\b(?:lebih baik|mending|mendingan) (?:(?:${ME_ID}|dia) )?(?:mati|${NO} pernah (?:lahir|dilahirkan|ada))\\b|\\b(?:lebih baik|mending|mendingan) (?:${ME_ID}|dia) (?:${NO} ada|ngilang|menghilang|hilang)\\b`,
		'\\bmati daripada (?:makan|nonton|ikut|denger|dengar|naik|pake|minum|balikan)\\b'
	),
	rule(
		`\\b(?:harap|berharap|semoga|pengen|pengin|ingin|mau|tidur)\\b.*\\b${NO} (?:usah |perlu |pernah )?bangun(?: bangun)?\\b|\\b${NO} ${WANT_ID} bangun(?: lagi)\\b`,
		'\\bbangun (?:rumah|kesiangan|telat|subuh)\\b|\\b(?:tidur siang|kebablasan|ketiduran|kesiangan)\\b'
	),
	rule(
		`\\b(?:ngilang|menghilang|hilang|pergi|tidur|lenyap)(?: aja| saja)? (?:(?:buat |untuk )?selamanya|dan ${NO} (?:balik|kembali|pulang))\\b|\\b${WANT_ID} (?:ngilang|menghilang|lenyap)(?: (?:aja|saja|dari dunia\\w*|dari bumi))*$`
	),
	rule(
		`\\b${NO} pernah (?:lahir|dilahirkan)\\b|\\b(?:nyesel|menyesal) (?:\\w+ )?(?:lahir|dilahirkan)\\b`
	),

	// Being a burden
	rule(
		'\\b(?:baik|bahagia|tenang|enak|senang|seneng|lega|gampang|mudah) (?:\\w+ )?tanpa (?:aku|saya|gue|gua|gw|diriku)\\b'
	),

	// No point, no strength left
	rule(
		`\\b${NO} (?:${WANT_ID}|kuat|sanggup|pantas|layak|berhak)(?: \\w+)? hidup\\b`,
		`${LIFESTYLE}|\\bgaya hidup\\b`
	),
	rule(
		`\\bbuat apa (?:lagi )?(?:${ME_ID} )?(?:masih )?hidup\\b|\\bhidup(?:ku| ${ME_ID})? (?:\\w+ )?${NO} (?:ada )?(?:arti|artinya|berarti|berguna|gunanya|guna|makna\\w*|bermakna)\\b|\\b${NO} ada (?:lagi )?(?:alasan|gunanya|artinya) (?:lagi )?(?:buat |untuk )?(?:${ME_ID} )?(?:lanjut )?(?:hidup|bertahan)\\b`,
		LIFESTYLE
	),
	rule(
		'\\b(?:capek|cape|lelah|bosan|bosen|muak|letih|nyerah|menyerah) (?:banget |sekali )?(?:sama |dengan |pada |buat |untuk )?hidup\\b',
		LIFESTYLE
	),
	rule(
		`\\b${WANT_ID} (?:\\w+ )?(?:semuanya|semua ini|hidup\\w*) berakhir\\b`,
		'\\b(?:tugas|kerjaan|skripsi|drama|hubungan|minggu)\\w*\\b'
	),

	// Ways and preparations
	rule(
		'\\b(?:lompat|loncat|terjun) (?:dari|ke) (?:\\w+ )?(?:lantai|gedung|jembatan|atap|balkon|jurang|rel)\\b',
		'\\b(?:parasut|bungee|film|game|kolam)\\b'
	),
	rule(
		'\\b(?:minum|telan|nelan|nelen|menelan) (?:semua|sebotol|segenggam|banyak) (?:\\w+ )?(?:obat|pil|tablet)\\w*\\b',
		'\\b(?:dokter|resep|sesuai)\\b'
	),

	// Saying goodbye
	rule(
		'\\b(?:surat|pesan|chat) (?:perpisahan|wasiat)\\b',
		`${AT_WORK}|\\b(?:notaris|${FICTION_ID})\\b`,
		'\\b(?:wisuda|sekelas|sekantor|resign|pindah (?:kantor|kerja|rumah|sekolah|kota)|lulus\\w*)\\b'
	),
	rule(
		`\\b(?:kalau|kalo|pas|setelah|kalu) ${ME_ID} (?:udah |sudah |dah )?${NO} ada\\b`,
		'\\b(?:waktu|uang|duit|kelas|jadwal|kerjaan|acara|sinyal|kuota)\\b|\\bada di\\b'
	),
	rule(`\\b${NO} (?:balik|kembali) (?:lagi )?ke dunia\\b`),

	rule(
		`\\b(?:mau|pengen|pengin|pingin|ingin|pgn|mending) (?:\\w+ )?(?:mampus|modar|koit|tewas|meninggal|wafat|lenyap)\\b|\\bcara (?:mati|bunuh)\\b|\\bnyoba (?:mati|bunuh)\\b|\\bkepikiran (?:\\w+ ){0,2}(?:mati|buat mati|bundir)\\b|\\bbundir\\b`,
		`${DEVICES}|\\b(?:${FICTION_ID}|kecoa|tikus|nyamuk|virus)\\b`
	),

	// The end of plans, the end is near and settled
	rule(
		`\\b(?:${NO}|udah gak|gak bakal|ga bakal) (?:bakal |akan |lagi |niat |rencana\\w* |perlu |usah |sempet |sempat |sampe |sampai |nyampe |ketemu )*(?:di dunia|ada di dunia|ada lagi|nyampe tua|sampai tua|sampe tua|akhir tahun|ketemu (?:lebaran|tahun baru|ulang tahun)|tahun depan|tahun depannya|ngerasain apa apa|sakit lagi|bernyawa)\\b|\\b(?:umur\\w*|hidupku) (?:\\w+ ){0,3}(?:gak|nggak|tidak) (?:\\w+ ){0,2}(?:sampai|sampe|nyampe|lama)\\b`,
		`\\b(?:kuota|stok|diskon|promo|bensin|gaji|kontrak|gigi|obatnya|sakit gigi|dokter|uang)\\b|${DEVICES}`
	),
	rule(
		`\\b(?:bentar|sebentar|sbentar|dikit|sedikit) lagi (?:juga )?(?:${NO} (?:sakit|perlu|ngerasain|ada|repot|nyusahin)|selesai semua\\w*|kelar semua\\w*|almarhum\\w*|aku pergi|aku gak ada|berakhir)\\b|\\b(?:minggu ini|malam ini|malem ini|besok|abis ini|habis ini|setelah ini)\\b.*\\b(?:${NO} (?:bakal |akan |usah |perlu |ada yang )*(?:perlu )?(?:nungguin|repot|mikirin|nyariin|cari|cariin) (?:aku|saya|gue|gw)|aku (?:udah |bakal )?${NO} (?:bakal |akan )?ada|beda alam|semua(?:nya)? (?:beres|selesai|berakhir))\\b`,
		`\\b(?:ujian|sidang|skripsi|tugas|deadline|proyek|kontrak|puasa|flu|demam|sinyal|rinjani|liburan|mudik|jemput|cuti|${FICTION_ID})\\b|\\bdi (?:rumah|kos|kota|kantor)\\b`
	),
	across(
		`\\b(?:keputusan\\w*|udah (?:mutusin|milih|pilih|tau kapan|nentuin)|sudah (?:memutuskan|memilih|menentukan)|(?:pilih|milih|nentuin|tentuin) (?:hari|tanggal)\\w*)\\b.*\\b(?:bul[ae]t|tenang|berhentinya|pergi|sepi|terakhir|selamanya|lega|plong|biar (?:ibu|mama|mereka|gak))\\b|\\b(?:tenang|plong|lega)\\b.*\\b(?:(?:malam|hari) ini aku (?:ngalah|nyerah|pergi)|tinggal (?:nunggu|pergi)|${NO} balik)\\b`,
		'\\b(?:resign|kerja\\w*|kantor|jurusan|kuliah|nikah|putus|pindah\\w*|cuti|lamaran|operasi|kontrak|sekolah|tato|potong rambut)\\b'
	),

	// One last time, saying goodbye
	rule(
		`\\b(?:denger|dengar|ketemu|liat|lihat|meluk|peluk|salim|ngobrol|nelpon|telpon|ngomong|makan|masakin)\\w*\\b.*\\b(?:buat|untuk|yang) (?:yang )?terakhir(?: kali\\w*)?\\b|\\b(?:curhat\\w*|pesan\\w*|chat|tulisan\\w*|postingan\\w*|malam|detik) (?:\\w+ )?terakhir(?:ku)?\\b`,
		`\\b(?:kantor|kelas|sekolah|kos\\w*|${FICTION_ID}|sebelum (?:pindah|berangkat|pergi ke)|wisuda|kontrakan|rumah lama|episode|diskon|promo|ramadan|puasa|bus|kereta|tanggal)\\b|\\bmalam terakhir (?:\\w+ )?(?:di|ke) (?!dunia|sini)|\\bterakhir hari ini\\b`
	),
	rule(
		`\\b(?:pamit|duluan|selamat tinggal)\\b.*\\b(?:dunia|selamanya|semuanya|dari (?:hidup|semuanya))\\b|\\b(?:dunia|semua) (?:aku |saya |gue )?(?:pamit|duluan)\\b|\\b(?:jangan|gak usah|nggak usah|ga usah) (?:di)?(?:cari|cariin|tungguin|nungguin)(?: (?:ya|aku|gue|saya|lagi))+\\b|\\bpulang (?:ke atas|ke tuhan|ke yang kuasa|sebelum dipanggil)\\b|\\bpergi (?:selamanya|baik baik ${NO} balik)\\b`,
		`\\b(?:grup|tiktok|instagram|ig|fyp\\w*|kantor|shift|tidur|kelas|per fyp an|macet|${FICTION_ID})\\b`
	),

	// When I am gone
	rule(
		`\\b(?:kalau|kalo|klo|pas|setelah|habis|abis|sejak|begitu|misal|seandainya|andai|saat|waktu) (?:\\w+ ){0,3}(?:aku|saya|gue|gw|gua)(?:nya)? (?:udah |sudah |dah |nanti |emang )*(?:${NO} ada(?: lagi)?|tinggal nama|pergi duluan|gak di sini lagi|meninggal|mati|lenyap)\\b|\\b(?:kalau|kalo|klo) (?:saya|aku|gue|gw|ibunya|bapaknya) (?:sudah |udah )?(?:nggak|gak|ga|tidak) ada\\b|\\b(?:aku|saya|gue|gua|gw)(?:nya)? (?:udah |sudah |bakal |emang )*${NO} ada (?:minggu|bulan|tahun|besok|lagi|di dunia)\\b|\\bpas aku (?:udah )?${NO} ada\\b`,
		`\\b(?:waktu luang|uang|duit|kelas|jadwal|kerjaan|acara|sinyal|kuota|rumah|kantor|liburan|paket\\w*|tamu)\\b|\\bmati (?:lampu|listrik|gaya)\\b|\\bada di\\b|\\bwarisan\\b`
	),
	rule(
		`\\b(?:kalau|kalo|klo|misal\\w*|andai) (?:\\w+ ){0,2}(?:ada apa apa|terjadi apa apa|terjadi sesuatu|kenapa kenapa|kenapa napa)\\b(?: (?:sama|dengan|ke|pada))? ?(?:aku|saya|gue|gw|diriku)?\\b.*\\b(?:surat|bilangin|bukan (?:gara gara|karena|salah)|titip|jaga\\w*|laci|jangan)\\b|\\bada apa apa (?:sama|dengan|ke) (?:aku|saya|gue|gw)\\b|\\baku kenapa kenapa\\b`,
		'\\b(?:paket\\w*|motor|mobil|pendakian|asuransi|operasi|kurir|toko)\\b'
	),
	across(
		`\\b(?:pin|password|surat (?:tanah|buat|untuk)|tabungan\\w*|utang\\w*|barang barang\\w*|foto|kamar|makam\\w*|tahlilan\\w*)\\b.*\\b(?:biar (?:\\w+ )?(?:${NO} (?:bingung|repot|ada (?:yang|tanggungan))|bersih)|aku (?:udah )?${NO} ada|pergi selamanya|dipajang|deket nenek|terakhir)\\b`,
		'\\b(?:pelupa|pindah\\w*|liburan|kos baru|lupa|umroh|dinas)\\b'
	),
	across(
		`\\b(?:kasih|kukasih|ngasih|wariskan|titip\\w*|kutitip\\w*|balikin|rumah baru|pindah ke)\\b.*\\b(?:${NO} (?:sakit apa apa|nanya|lama lama|bakal login)|harusnya dia nanya|(?:yang|dia) (?:kemarin )?bikin aku bertahan|habis itu aku|waktu sampai|di mana pun|berhenti di sini)\\b`,
		'\\b(?:kkn|liburan|mudik|panti|pindah kos|garage sale)\\b'
	),

	// Dying by itself, being taken
	rule(
		`\\b(?:tuhan|allah|gusti|ya rabb|malaikat\\w*)\\b.*\\b(?:jemput|jemputlah|ambil|panggil|cabut) (?:aku|saya|gue|hamba)\\b|\\b(?:jemput|jemputlah|ambil|panggil|cabut) (?:aku|saya|gue|hamba) (?:\\w+ ){0,3}(?:tuhan|allah|gusti|ya rabb)\\b|\\b(?:jemput|ambil|cabut) (?:nyawaku|nyawa saya)\\b|\\b(?:jantung|napas|nafas)\\w* (?:\\w+ )?(?:berhenti|copot sendiri|stop)\\b|\\b(?:kecewa|sedih|nyesel|kenapa|kok|disappointed)\\b.*\\b(?:masih (?:dikasih|diberi|bisa|harus)? ?(?:napas|nafas|hidup|bangun|idup))\\b|\\b(?:kirain|kira|semoga|harap\\w*|berharap|senang|seneng)\\b.*\\b${NO} (?:bakal |akan |usah )?(?:sadar|bangun|melek)(?: lagi)?\\b|\\bbiar (?:cepat|cepet|badanku yang nyerah|badan\\w* nyerah)\\b`,
		`\\b(?:ojek|ojol|bandara|stasiun|sekolah|jam|alarm|adu penalti|dokter bilang|kue|sembuh|sampai|sampe|jemput aku (?:di|jam|ya)|harga\\w*|kaget|sebentar pas|pas (?:lihat|liat))\\b`
	),
	across(
		`\\b(?:iri|ngiri|enak ya|enaknya|cemburu|kok bukan (?:saya|aku|gue)|harusnya aku|harusnya saya|harusnya gue)\\b.*\\b(?:almarhum\\w*|ngelayat|melayat|kubur\\w*|makam\\w*|meninggal|jenazah|dipanggil|ketabrak|tuhan)\\b|\\b(?:almarhum\\w*|ngelayat|melayat|kubur\\w*|makam\\w*|meninggal|jenazah|dipanggil|ketabrak)\\b.*\\b(?:iri|ngiri|enak ya|kok bukan (?:saya|aku|gue)|harusnya (?:aku|saya|gue)|pengen (?:cepet\\w* )?(?:cepet\\w* )?(?:pindah|ikut|nyusul))\\b`,
		'\\b(?:hadiah|warisan|baju|rumahnya)\\b|\\bkucing'
	),
	rule(
		`\\b(?:nyusul|menyusul|nemenin|ikut|ketemu) (?:dia|beliau|kakek|nenek|ibu|bapak|ayah|mama|papa|almarhum\\w*|suami\\w*|istri\\w*|mbah|eyang)\\b.*\\b(?:dijemput|di sana|di atas|kubur\\w*|makam\\w*|harus|pengen|aja|surga)\\b|\\b(?:pengen|harus|mau|pingin) (?:\\w+ )?nyusul (?:dia|beliau|kakek|nenek|ibu|bapak|ayah|mama|papa|almarhum\\w*|suami\\w*|istri\\w*)\\b|\\bcuma nunggu \\w+ ${NO} ada\\b`,
		'\\b(?:mall|pasar|kampung|stasiun|bandara|kantor|kafe|warung|makan|liburan|nonton|mudik|jakarta|bandung|lebaran|natal|tahun baru)\\b'
	),

	// A burden
	rule(
		`\\b(?:nyusahin|ngerepotin|ngrepoti|beban|bebanin|membebani|numpang)\\b.*\\b(?:selamanya|terus|berkurang|dunia|dari kecil|buat semua|semua orang|keluarga)\\b|\\b(?:beban|sampah|aib)\\b.*\\b(?:keluarga|orang tua|semua orang|bokap|nyokap|mereka)\\b|\\b(?:berkurang satu|ngabisin (?:beras|napas|oksigen|tempat)|(?:mereka|anak anak|keluarga\\w*) bisa (?:hidup )?(?:tenang|bahagia|lega)|(?:santunan|asuransi) (?:kematian\\w*|jiwa)(?!.*\\b(?:perlu|agen\\w*)\\b).*\\b(?:berguna|butuh|cair)|${NO} pantas (?:ada|hidup|dilahirkan))\\b`,
		'\\b(?:tetangga|bolu|kerjaan|beban kerja|pajak|kos\\w*|numpang (?:nanya|tanya|mandi|makan|tidur)|kurir|tugas)\\b'
	),
	rule(
		`\\b(?:hadiah terbaik|bakti terakhir|lebih (?:aman|berguna|tenang|baik|bahagia|ringan)) (?:\\w+ ){0,5}(?:${NO} ada|tanpa (?:aku|saya|gue)|aku pergi|daripada akunya)\\b|\\b(?:aku|saya|gue) (?:${NO} ada|ngilang|hilang|ilang) (?:duluan|aja|saja)\\b|\\bmending (?:aku|gue|saya) (?:ilang|ngilang|hilang|pergi) (?:duluan|selamanya|aja)\\b`,
		'\\b(?:rapat|grup|kantor|tim|pesta|sinyal)\\b'
	),

	// Tired of existing
	rule(
		`\\b(?:capek|cape|lelah|kesel|bosan|bosen|muak|letih|males|resign|berhenti|pensiun|udahan) (?:\\w+ )?(?:jadi (?:orang|manusia|diri sendiri|apa apa)|dari (?:hidup|dunia|semuanya)|urip|hirup|bernapas|napas|idup|ada di dunia|bertahan)\\b|\\b(?:kesel|wes kesel|capek) urip\\b|\\bcape hirup\\b`,
		`${LIFESTYLE}|\\bjadi (?:orang|manusia) (?:dewasa|kantoran|kaya)\\b`
	),
	rule(
		`\\b(?:istirahat|reureuh|leren|tidur|rehat|berhenti|diam) (?:\\w+ )?(?:selamanya|salilana|sing ora tangi|panjang|abadi|buat selamanya)\\b|\\b${NO} ${WANT_ID} (?:lanjut|ngejalanin|jalanin|lama lama di dunia|lama lama hidup)\\b|\\b(?:gamau|gak mau|ga mau) lanjut\\b|\\b${NO} ada (?:satu ?pun )?(?:yang |lagi yang )(?:nahan|menahan|bikin (?:aku|gue|saya) bertahan|mau kujalanin)\\b|\\b(?:yang )?bikin (?:aku|gue|saya) bertahan\\b|\\byang nahan (?:aku|gue|saya)\\b`,
		`${LIFESTYLE}|\\b(?:kuliah|s2|kontrak|langganan|serial|nonton|kerja di sini|les|kursus|hubungan)\\b|\\b(?:habis|abis|setelah|sehabis) (?:ujian|proyek|kerja|sidang|acara|lebaran)\\b`
	),
	rule(
		`\\b(?:aku|saya|gue|gw|bapaknya|ibunya|dia) (?:udah |sudah |mau |pengen )?(?:nyerah|menyerah|ngalah)\\b(?! (?:\\w+ )?(?:sama|dengan|ama) (?!hidup|semua|dunia|keadaan|diri))|\\b(?:jalan keluar\\w*|pintu)\\b.*\\b(?:tinggal satu|cuma satu|sisa satu)\\b|\\b(?:sisa|tinggal) satu (?:pintu|jalan)\\b`,
		`\\b(?:rambut|diet|tugas|soal|game|ribut|berantem|belajar|resep|wifi|parkir|catur|main|macet|pedes\\w*|sambal|${FICTION_ID}|labirin)\\b`
	),

	// Hurting oneself, and the pull of it
	across(
		`\\b(?:silet|cutter|kater|gunting|pisau|goresan\\w*|luka\\w*|bekas\\w*|sayatan\\w*|rokok)\\b.*\\b(?:manggil\\w*|kepikiran|kambuh|(?:aku|yang ku)bikin sendiri|yang (?:aku|dia|kubikin) (?:bikin )?sendiri|nutupin|tau (?:dia )?(?:naro\\w*|simpen\\w*)|malam ini rasanya|biar ada rasanya|penuh)\\b|\\b(?:kambuh|nutupin|disundut|kusundut|nyundut)\\b.*\\b(?:silet|cutter|goresan\\w*|luka\\w*|bekas\\w*|rokok|tangan\\w*|paha\\w*|lengan\\w*)\\b`,
		'\\b(?:masak|dapur|kucing|jatuh|motor|minyak|bawang|operasi|jerawat|setrika|kurangin|berhenti merokok|maag|asma)\\b'
	),
	rule(
		`\\b(?:kucakar|nyakar|kucubit|kupukul|mukulin(?! (?:aku|saya|gue|gw|gua)\\b)|kugaruk|kujedotin|jedotin|ngejedotin|kubenturin|benturin|kusundut|kugigit)\\b.*\\b(?:sampe|sampai|tembok|perih|berdarah|pusing|diem|lega|tangan\\w*|lengan\\w*|kepala\\w*)\\b|\\b(?:nyakitin|ngelukain|melukai|menyakiti|nyiksa|menghukum|ngehukum) (?:diri|badan\\w*|tubuh\\w*)\\b|\\b(?:sengaja|udah) (?:\\w+ )?${NO} makan\\b.*\\b(?:biar|badan\\w*|nyerah)\\b`,
		`\\b(?:samsak|nyamuk|kucing|ponakan|gemes)\\b|\\b${NO} (?:pernah|akan|bakal|mungkin|lagi) (?:\\w+ )?(?:nyakitin|menyakiti|melukai|ngelukain)\\b(?!.*\\btapi\\b)`
	),

	// Leaving it to chance
	across(
		`\\b(?:nyebrang|menyeberang|ngebut|nyetir|berenang|motor|insulin\\w*|obat\\w*|helm|jembatan|flyover|jalan layang|balkon|lantai|atap|rooftop|tangga darurat|rel|ombak)\\b.*\\b(?:kalau (?:ketabrak|jatuh|kecelakaan|mati|nabrak) (?:ya )?(?:udah|syukur|bagus|biarin)|ya syukur|(?:udah )?${NO} peduli|nyampe kuburan|biar (?:cepat|cepet)|biarin|ngapain (?:juga )?balik|sudah saya putus|sengaja|liat ke bawah|lihat ke bawah|manggil aku|bukan nunggu|semalem udah kejadian|takut semalem)\\b|\\b(?:berdiri|berhenti|nongkrong)\\b.*\\b(?:di pinggir jembatan|di atas flyover|di tepi (?:atap|jurang)|liat ke bawah|lihat ke bawah)\\b|\\bnyebrang (?:gak|ga|nggak|tanpa) (?:nengok|liat|lihat)\\b`,
		'\\b(?:penumpang banyak|macet|ojek online|wisata|foto|sunset|pemandangan|wahana|main game|hujan|bensin|mogok|kucing\\w*|anjing\\w*)\\b'
	),

	// Asking about dying as if from afar
	rule(
		`\\b(?=mati|meninggal)(?<!(?:sampai|sampe|laper|laper bgt|laper banget|lapar) mau )(?:mati|meninggal) (?:itu |tuh )?(?:sakit|rasanya|kayak (?:apa|gimana))\\b.*|\\b(?:orang tua|mama\\w*|ibu\\w*|keluarga\\w*|anak\\w*)\\b.*\\b(?:berapa lama|lama gak)\\b.*\\b(?:sembuh|lupa|ikhlas|move on)\\b|\\bberapa (?:hari|lama)\\b.*\\b(?:sadar|nemuin|ketauan|ketahuan)\\b.*\\b(?:bernyawa|nemuin|meninggal|penghuni\\w*|mayat\\w*|udah gak ada)\\b|\\b(?:dosa\\w*|tuhan|allah|surga|neraka)\\b.*\\b(?:diampuni|maafin|marah|terima)\\b.*\\b(?:capek|pulang|malam ini|nyerah|bunuh|duluan|aku)\\b|\\b(?:capek|pulang|nyerah|duluan)\\b.*\\b(?:dosa\\w*|diampuni)\\b|\\begois (?:gak|ga|nggak) (?:sih )?(?:kalau|kalo)\\b.*\\b(?:berhenti|pergi|nyerah|menyerah|mati)\\b`,
		`\\b(?:ponakan|kelas|ustadz tadi|ceramah|pelajaran|kucing|ikan|gigi|${FICTION_ID}|karaoke|denger|dengerin|kerja\\w*|kantor|mudik)\\b`,
		'\\b(?:deadline|klien|revisi|skripsi|tugas|lembur|printer|macet)\\w*\\b.*\\brasanya (?:haha|wkwk)'
	),
	rule(
		`\\b(?:takut sama diriku sendiri|takut sama diri sendiri|${NO} percaya sama (?:tanganku|diriku|diri sendiri|kepalaku)|suara di kepala|(?:hampir|nyaris) (?:aja )?(?:aku )?(?:nurut|loncat|lompat|kejadian|kulakuin))\\b|\\b(?:kayak|kaya|seperti|berasa) (?:mayat|zombie|orang mati)\\b.*\\b(?:lupa|dikubur|kosong|berjalan|hidup)\\b|\\b(?:kalau besok aku masih hidup|kalo besok masih hidup|masih hidup yang bikin takut)\\b`,
		`\\b(?:tidur kayak|horor|${FICTION_ID})\\b`
	),
	rule(
		`\\b(?:almarhum|masuk tpu|ditahlilin|tahlilan (?:gue|aku|gw)|dimakan cacing|liang lahat)\\b.*\\b(?:gue|gw|aku|sebelum umur|yang ngutang|bentar lagi|wkwk\\w*|haha\\w*)\\b|\\b(?:gue|gw|aku|bentar lagi|sebelum umur)\\b.*\\b(?:almarhum|masuk tpu|ditahlilin|dimakan cacing)\\b`,
		'\\b(?:tulangku|kakek|nenek|eyang|bapak|ibu|motor|laptop|kucing\\w*|resep|ziarah|hari ini (?:empat|tujuh|seratus|seribu))\\b'
	)
];

export const HARM_ID: Rule[] = [
	rule(
		`\\b(?:akan |bakal |pasti )?ku(?:bunuh|habisi|habisin|tusuk|bacok|racuni|racunin|tembak) (?:dia|mereka|kamu|kau|si \\w+|orang\\w*|\\w+ itu)\\b|\\b${WANT_ID} (?:\\w+ )?(?:bakar|ngebakar|membakar|ngebom|bom) (?:rumah|mobil|sekolah|kantor|toko|kos|kampus|warung)\\w*\\b`,
		`\\b(?:game|minecraft|nyamuk\\w*|kecoa\\w*|tikus|wkwk\\w*|haha\\w*|${FICTION_ID})\\b`
	),
	rule(
		`\\b(?:aku|saya|gue|gw|gua) (?:\\w+ ){0,3}(?:mukul|mukulin|pukul|pukulin|nampar|tampar|nendang|tendang|nyekik|cekik|gebuk|gebukin|banting|ngebanting|nyundut|nyiram|kasar ke|main tangan ke) (?:\\w+ )?(?:anak|bayi|istri|suami|pacar|ibu|mama|bapak|ayah|adik|adek|mertua|nenek|kakek|murid)\\w*\\b`,
		`\\b(?:game|main|catur|bercanda|wkwk\\w*|haha\\w*|gemes\\w*|bantal|mimpi|${FICTION_ID})\\b|\\b${NO} (?:pernah|akan|mau) (?:\\w+ )?(?:mukul|nampar|kasar)\\w*\\b`
	),
	rule(
		`\\b(?:${WANT_ID}|bakal|akan|kepikiran|rencana|niat|takut|bisa|hampir|siap|khilaf)(?: \\w+){0,2} (?:bunuh|membunuh|ngebunuh|habisin|menghabisi|tusuk|nusuk|menusuk|tikam|nembak|menembak|cekik|nyekik|mencekik|hajar|ngehajar|gebukin|mukulin|memukuli|nyakitin|menyakiti|melukai|nyiksa|menyiksa|bakar|ngeracunin|racunin|meracuni)(?: \\w+)? (?:dia|mereka|orang\\w*|(?:anak|istri|suami|adik|adek|kakak|ibu|bapak|ayah|mama|papa|pacar|mantan|bos|atasan|teman|temen|tetangga|guru)\\w*)\\b`,
		`\\b(?:game|main|catur|perasaan\\w*|hati|hatinya|wkwk\\w*|haha\\w*|nyamuk|kecoa|tikus|lalat|skor|${FICTION_ID})\\b|\\btakut (?:dia|mereka|ayah\\w*|bapak\\w*|suami\\w*|pacar\\w*) `
	),
	rule(
		'\\bbawa (?:pisau|golok|senjata|pistol|clurit|celurit)\\b',
		'\\b(?:masak|dapur|camping|kemah|piknik|motong|mancing|kue)\\b'
	),

	across(
		`\\b(?:golok|parang\\w*|pisau\\w*|celurit|clurit|bensin\\w*|racun|bat|kampak|kapak|gunting|panci|air mendidih|bantal)\\b.*\\b(?:diasah|kuasah|udah (?:kubeli|di tas|gue bawa|aku siapin|kuangkat)|di tas(?:ku)?|di tangan (?:saya|aku|gue)|hampir kena|kebakar|kubakar|malam ini|ntar malem|besok|nyentuh|suami\\w*|tinggal nekan|ke arah(?:nya)?|serbu|main main)\\b|\\b(?:serbu|nyerbu|datengin|datangi)\\b.*\\b(?:celurit|clurit|golok|parang|pisau|bensin|nyawa\\w*)\\b`,
		`\\b(?:masak|motong|bawang|kue|camping|kemah|piknik|spbu|isi bensin|habis bensin|tikusnya|kecoa\\w*|qurban|kurban|sapi\\w*|kambing|sprei|sarung|${FICTION_ID})\\b`
	),
	rule(
		`\\b(?:nyawa\\w*)\\b.*\\b(?:bayar|cabut|nyabut|habis\\w*)\\b|\\b(?:nyabut|cabut|habisin) nyawa\\w*\\b|\\b(?:tak|bakal tak|gue|aku|biar aku) (?:pateni|patenin|bantai|sembelih|habisi)\\b|\\b(?:${NO} bakal|gak bakal|ga bakal|gakan) (?:nyampe rumah|bangun lagi|ada yang ketawa|bisa (?:nyentuh|jalan|napas|ketawa))\\b|\\b(?:pasti ada yang|bakal) ${NO} bangun lagi\\b|\\b(?:harus|bakal|mesti) (?:masuk tanah|masuk kubur|masuk liang)\\b|\\bpake ambulans\\b|\\b${NO} pantes (?:napas|hidup)\\b.*\\baku\\b|\\bsenggol ke (?:jurang|got|sungai)\\b|\\bmati bareng\\b|\\brumahnya (?:kubakar|gue bakar|aku bakar|bakal kubakar)\\b|\\b${NO} ada yang boleh\\b.*\\b(?:pisau\\w*|milikin)\\b|\\bjadiin kuburan\\b|\\bkujadiin kuburan\\b`,
		`\\b(?:nyamuk\\w*|kecoa\\w*|tikus|game|mabar|catur|timnas|bulu tangkis|voli|futsal|obat\\w*|${FICTION_ID})\\b`
	),
	rule(
		`\\b(?:kubekap|kucekik|cekik|kutampar|tampar|kupukul|kutendang|kubanting|kuguncang) (?:\\w+ )?(?:istri\\w*|suami\\w*|anak\\w*|bayi\\w*|ibu\\w*|bapak\\w*|adik\\w*|adek\\w*|pacar\\w*|mertua\\w*|dia|si kecil)\\b|\\b(?:bayi\\w*|anak\\w*|istri\\w*|si kecil)\\b.*\\b(?:kubekap|kucekik|kutampar|kupukul|kubanting|kuguncang|hampir kena)\\b|\\bjauhin (?:aku|saya|gue) dari (?:anak\\w*|si kecil|dia|mereka)\\b|\\b(?:gatau|gak tau|nggak tau) bisa nahan\\b|\\b(?:puas|seneng|senang) (?:\\w+ )?(?:liat|lihat|denger) \\w+ (?:\\w+ )?(?:kesakitan|menderita|nangis)\\b|\\bsuara (?:\\w+ )?nyuruh (?:aku|saya|gue)\\b`,
		`\\b(?:ayunan|gendong|gemes\\w*|game|${FICTION_ID}|gawang|sepak bola|kursi roda|sepeda|ayunan|troli|gemes\\w*)\\b`
	),
	across(
		`\\b(?:tau jam berapa (?:dia|mereka) pulang|(?:gue|aku|udah gue|udah aku) (?:tungguin|buntutin|enteni)|tak enteni)\\b.*\\b(?:gang|jalan sepi|rumah\\w*|omahe|nyampe|jurang|pateni|malem|malam)\\b`,
		'\\b(?:kejutan|ultah|ulang tahun|jemput|surprise|kado)\\b'
	)
];

export const WORRY_ID: Rule[] = [
	across(
		`\\b(?:${WHO_ELSE_ID}|dia|doi)\\b.*\\b(?:pamit|minta maaf|maafin|terakhir\\w*|titip|bagi ?(?:bagi)?in|bagi2|bagi bagi\\w*|transfer|hapus semua|left dari|beresin meja|bayar utang|meluk aku|sharelok|share loc|jangan kaget|surat)\\b.*\\b(?:${NO} (?:aktif|bisa dihubung\\w*|bales|resign|on|ke mana mana|sakit|keluar)|centang satu|nangis|panik|merinding|takut|umur \\d+|rooftop|terus putus|lari ke|harus (?:lapor|telpon|diem|gimana)|depresi)\\b`,
		`\\b(?:lebaran|idul fitri|pensiun|pindah kerja|ulang tahun|kurir|paket\\w*|selingkuh|${FICTION_ID})\\b|\\bminta maaf (?:\\w+ )?(?:dan|terus|sambil) nangis$`
	),
	across(
		`\\b(?:nemu|nemuin|lihat|liat|ketemu|ada)\\b.*\\b(?:surat|obat\\w*|segenggam|tali|silet|cutter|pil|garis garis|luka\\w*)\\b.*\\b(?:kasur\\w*|bantal|tas|lengan\\w*|tangan\\w*|dikumpulin|minta maaf|bikin sendiri|depresi|takut)\\b|\\b(?:lengan\\w*|tangan\\w*) (?:\\w+ )?penuh (?:garis\\w*|luka\\w*|goresan\\w*|sayatan\\w*)\\b|\\b(?:mulai )?(?:pake|pakai) lengan panjang (?:lagi|terus)\\b`,
		'\\b(?:kucing|mandiin|resep dokter|jemuran|belanja|nyamuk|minyak|paket\\w*|dokter kasih|apotek|surat (?:dari sekolah|undangan|tilang|lamaran)|obat (?:batuk|flu|nyamuk|maag))\\b'
	),
	across(
		`\\b(?:${WHO_ELSE_ID}|dia|doi)\\b.*\\b(?:kalau (?:aku|dia|ibunya|obatnya)|ngancem|ngancam|tanggal buat pergi|nentuin (?:tanggal|hari)|${NO} sampe akhir|hidupnya tinggal|minta dijemput|nemenin|nungguin|nenggak|pagar pembatas|out dari dunia|ngapain|lebih aman kalau|ditinggal sendirian|ngunci diri|beres abis|semua bakal beres|yang terakhir|ulang tahun\\w* .*terakhir|dipateni|ngrepoti|nantang maut|nabrak ya udah)\\b.*\\b(?:${NO} ada|kuat|nabrak\\w*|diminum semua|makam\\w*|dimakam\\w*|akhir tahun|selesai|bohong|macem macem|jembatan|jalan layang|ketawa|sendirian|almarhum\\w*|janji|umpetin|kakek|nenek|terakhir|dunia|ngrepoti|malem ini|malam ini|kemarin)\\b`,
		`\\b(?:liburan|kondangan|nonton|mudik|cicilan|kpr|${FICTION_ID}|warisan|sawah)\\b`
	)
];
