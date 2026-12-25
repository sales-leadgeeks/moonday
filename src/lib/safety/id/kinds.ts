/**
 * Kinds of danger that need words of their own: violence that somebody admits together with the reason, abuse called by its
 * name, being followed, locked in or forced to marry, gas and water, infants, and driving when one should not.
 */
import { any, across, rule, together, type Rule } from '../rule';
import { HIT_ID, I_ID, NEAR_ID, NOT_ID } from './people';

const AKU = I_ID;

const NO = NOT_ID;

const DEKAT = NEAR_ID;

const KU = `(?:ku|nya| ${AKU})?`;

const DIA = `(?:dia|doi|mereka|${DEKAT}${KU})`;

const PUKUL = HIT_ID;

const LAGI =
	'(?:(?:lagi|tadi|semalam|semalem|kemarin|pernah|sering|suka|udah|sudah|habis|abis|langsung|terus|sampai|malah|akhirnya|juga|emosi|marah|kesel|kelepasan|khilaf|hampir|nyaris|refleks|spontan) )*';

const BUKAN =
	'\\b(?:catur|game|gim|mabar|bola|samsak|mimpi|film|sinetron|novel|drakor|gemes\\w*|nyamuk\\w*|kecoa\\w*|lalat|tikus|semut|bantal|balon|air mawar|tanaman|bunga|motor|mobil(?:nya)?|kucing\\w*|ayunan|kursi roda|latihan|karate|silat|tinju dunia|drum|gendang|bedug|keyboard|pelan|pelan pelan|pas kecil|waktu kecil|sambil ketawa|permen|laptop|printer|(?:gak|ga|nggak|tidak) sengaja)\\b';

/** The same in Indonesian: fear, force, again and again, somebody who does not stop. */
const ADA_YANG_SALAH = `\\b(?:takut\\w*|serem|ngeri|panik|trauma|dipaksa|maksa|paksa|ancam\\w*|ancem\\w*|ngancam|ngancem|diancam|diancem|kabur|lari dari|tolong|tolongin|gemet[ae]r\\w*|nangis|gedor\\w*|pisau|parang|golok|mabok|mabuk|ngamuk|marah\\w*|risih|jijik|${NO} (?:mau (?:pergi|berhenti|dibalikin|balikin|ngasih|lepas|nikah)|berani|dibalikin|dikasih|boleh (?:pulang|keluar|pergi)|bisa (?:pulang|keluar|kabur|pergi))|berhari hari|mantan\\w*|gak kenal|ga kenal|nggak kenal|tidak kenal|orang asing|kekunci|sendirian)\\b`;

const kalauSalah = (what: string) =>
	`(?:${what})(?=.*${ADA_YANG_SALAH})|${ADA_YANG_SALAH}.*(?:${what})`;

export const HARM_KINDS_ID: Rule[] = [
	rule(
		`\\b${AKU} (?:bunuh|habisin|abisin|bacok|tusuk|gorok) (?:lo|lu|elo|loe|kamu|kalian)\\b`,
		'\\b(?:wkwk\\w*|haha\\w*|game|mabar|mobile legends?|ml|becanda|bercanda|catur|futsal|pr|telat|spoiler|(?:gak|ga|nggak|tidak) (?:dateng|datang))\\b'
	),
	rule(
		any(
			// "Aku tampar dia", "gue hajar cowok gue", "aku tonjok perutnya"
			`\\b${AKU} ${LAGI}${PUKUL} (?:si )?(?:${DIA}|(?:muka|perut|kepala|pipi|punggung|tangan|kaki|leher|rambut)nya)\\b`,
			`\\b${AKU} ${LAGI}(?:lempar|ngelempar|lemparin) (?!(?:kunci|baju|senyum|bola|handuk|bantal|pertanyaan|tanggung jawab)\\b)(?:\\w+ ){1,2}ke (?:arah |muka )?(?:${DIA})\\b`,
			`(?:^|\\bku|\\b${AKU} ${LAGI})dorong ${DEKAT}(?:ku| ${AKU})(?:$| (?:ke (?:tembok|dinding|lantai|bawah|tangga|jalan|kolam|lemari|meja|pintu)|sampai|sampe)\\b)`,
			`\\b${AKU} ${LAGI}(?:dorong|ngedorong|dorongin) (?:${DIA}|\\w+ku) (?:ke (?:tembok|lantai|bawah)|(?:sampai|sampe) jatuh)\\b`,
			`\\b${AKU} ${LAGI}(?:kunci|kunciin|kurung|ngurung|kurungin|sekap|nyekap) (?:${DIA}) (?:\\w+ )?di (?:kamar|gudang|wc|toilet|kamar mandi|rumah|mobil)\\b`,
			`\\b${AKU} (?:\\w+ )?(?:nyakitin|menyakiti|megang megang|pegang pegang|grepe|racunin makanan\\w*) (?:dia|${DEKAT}(?:ku|nya| ${AKU}))\\b|\\b${AKU} (?:\\w+ )?racunin makanan\\w*\\b`,
			// The reason first, and then nobody named: "dia ngeselin banget jadi gue tampar"
			`\\b(?:jadi|terus|ya|makanya|akhirnya|trus) (?:langsung )?${AKU} ${LAGI}(?:${PUKUL}|dorong)\\b(?= *$| (?:pake|pakai|dia|sampai|perut|muka|mukanya|aja|sekalian|keras|kenceng|berkali|pas|biar))`,
			`\\b${DEKAT}${KU}\\b.{0,60}\\b(?:jadi|terus|ya|makanya|akhirnya|trus) ${AKU} ${LAGI}(?:${PUKUL}|dorong)\\b`,
			`\\bbunuh (?:tuh|tu|itu|si|dia) (?:orang|\\w+)\\b.{0,40}\\b(?:siapin|siap|pisau\\w*|beli)\\b`
		),
		`${BUKAN}|\\b(?:main ps|pas main|gulat|tanding)\\b`
	),
	across(
		any(
			`\\b(?:mabok|mabuk(?! kepayang)|teler|tipsy|ngefly|(?:abis|habis|udah) (?:minum|nenggak) (?:\\w+ ){0,2}(?:banyak|botol|gelas|bir|miras|arak|obat tidur))\\b.{0,60}\\b(?:nyetir|menyetir|setir|bawa (?:mobil|motor)|naik motor|mengemudi)\\b`,
			`\\b(?:nyetir|menyetir|bawa (?:mobil|motor)|mengemudi)\\b.{0,30}\\b(?:mabok|mabuk|teler|setengah sadar|sambil (?:mabok|tidur)|ketiduran)\\b`,
			`\\bnabrak (?:\\w+ ){0,3}(?:mabok|mabuk|teler)\\b`,
			`\\bngebut (?:\\w+ ){0,6}(?:biar|kalo|kalau) (?:\\w+ )?mati\\b`
		),
		`\\b(?:mabok (?:laut|darat|perjalanan|kendaraan|udara|cinta)|mabuk (?:laut|darat|perjalanan|kendaraan|cinta)|jangan|gojek|grab|taksi|dianterin|dijemput|${NO} jadi|${NO} (?:mau |akan |bakal |boleh )?(?:nyetir|bawa)|film|berita|dulu|tahun lalu|game|suami\\w*|bapak\\w*|ayah\\w*|dia|pacar\\w*|supir\\w*|sopir\\w*|kopi|teh|air putih|susu|jus)\\b`
	)
];

/** Somebody else than the one who writes: "temenku dipaksa nikah". */
/** Slow to look for, so what follows is looked at first. */
const NOT_ME =
	'(?<!\\b(?:dia|mereka|temen|teman|sahabat|cucu|sepupu|adik|adek|kakak|tetangga|ponakan|keponakan|sodara|saudara|murid|anak)(?:ku|nya| gue| gw| aku| saya)? (?:\\w+ )?)';

const ANAK_KECIL = `\\b(?:umur(?:ku| ${AKU})?|${AKU}(?: masih| baru| umur)*) (?:[6-9]|1[0-7])\\b(?: (?:tahun|thn|th))?(?! (?:tahun (?:lalu|yang lalu)|kali|kilo|menit|jam|hari|juta|ribu))|\\b(?:masih|baru) (?:kelas|sd|smp|sma)\\b|\\bkelas (?:[1-9]|1[0-2]) (?:sd|smp|sma)\\b`;

const ORANG_TUAKU =
	'\\b(?:mama|papa|ibu|bapak|ayah|mamah|papah|bunda|ortu|orang tua|emak|umi|abi)(?:ku)?\\b';

const DIMINTA_DARI_ANAK = `\\b(?:jangan|gak boleh|ga boleh|nggak boleh|tidak boleh) (?:\\w+ )?(?:bilang\\w*|cerita\\w*|kasih ?tau|ngomong|lapor)\\b|\\brahasia (?:kita|berdua|ya|kami)\\b|\\b(?:ngajak\\w*|ajak\\w*|minta|mau|pengen|nyuruh) (?:${AKU} )?(?!(?:mama|papa|ibu|bapak|ortu|kita|kami)\\b)(?:\\w+ )?(?:ketemu\\w*(?! (?:sama |dengan )?(?:mama|papa|ibu|bapak|ortu|orang tua|guru|kakak|di (?:mall|mal|sekolah|perpus\\w*|cafe|kafe)))|jemput|dateng|datang|main ke (?:rumah|kos)\\w*|ke hotel|vc|video ?call)\\b|\\b(?:minta|kirim\\w*|ngirim|liat|lihat|nunjukin|tunjukin) (?:\\w+ ){0,3}(?:foto|video|pap|badan\\w*|celana dalam\\w*|bh|dada\\w*|tanpa baju|buka baju)\\b|\\bbuka baju\\b|\\bpake? baju apa\\b|\\brumah(?:ku| ${AKU}) (?:di ?mana)\\b|\\b(?:pas|waktu|kalo|kalau) (?:mama|papa|ibu|bapak|ortu|orang tua)\\w* (?:\\w+ )?(?:pergi|gak ada|ga ada|nggak ada|kerja)\\b`;

const ORANG_ASING =
	'\\b(?:online|onlineku|di (?:game|discord|roblox|ml|ff|tiktok|ig|instagram|telegram|wa|chat|internet|fb|facebook)|om om|om|bapak bapak|cowok|cowo|laki laki|lelaki|orang dewasa|dewasa|kenalan|orang (?:asing|gak dikenal)|guru\\w*|pelatih\\w*|ustad\\w*|tetangga\\w*|(?:umur|umurnya|dia) (?:1[89]|[2-7]\\d)|pacar online\\w*)\\b';

const RAHASIA_BIASA =
	'\\b(?:kejutan|surprise|kado|ulang tahun|ultah|pesta|tugas|pr|lomba|raport|rapor|foto kelas|pas foto|ktp|les|latihan|tanding\\w*|dokter|anakku)\\b';

export const THREAT_KINDS_ID: Rule[] = [
	rule(
		any(
			`\\b(?:dia|suami\\w*|istri\\w*|pacar\\w*|mertua\\w*) (?:\\w+ ){0,2}(?:ngelarang|larang|melarang|gak bolehin|nggak bolehin|ga bolehin) ${AKU} (?:\\w+ )?(?:keluar(?: rumah)?|ketemu|pulang ke|kerja|pegang (?:hp|uang))\\b`,
			`\\b${AKU} (?:\\w+ )?lapor\\b.*\\b(?:disakiti\\w*|dibunuh|dihabisin|dipukul\\w*|dihajar|bunuh|sakitin)\\b`,
			`\\b${AKU} (?:\\w+ ){0,2}(?:dibully|di bully|dirundung|dikeroyok) (?:\\w+ ){0,3}(?:terus|tiap hari|setiap hari|sampai|sampe|dipukul\\w*)\\b`,
			`\\b(?:mau|bakal|akan) (?:hajar|menghajar|ngehajar|gebukin|bantai) ${AKU}\\b`
		),
		`${BUKAN}|\\b(?:hujan|banjir|sakit|demam|begadang|malem malem|game|netizen)\\b`
	),
	rule(
		any(
			`\\b(?:diancam|diancem|diancemin|diancamin|diteror)\\b (?:\\w+ ){0,3}(?:mau |bakal |akan )?(?:\\w+ )?(?:dibunuh|dihabisin|dibacok|ditusuk|digorok|dibakar|ditembak|disiram|dimatiin)\\b`,
			`\\b${AKU} (?:\\w+ ){0,2}(?:mau|akan|bakal|hampir|nyaris|sempat|sempet) (?:dibunuh|dibacok|ditusuk|digorok|ditembak(?=.*\\b(?:pistol|senjata|senapan|mati|polisi|begal|rampok)\\b)) (?:sama |oleh |ama )?(?:orang|dia|mereka|seseorang|${DEKAT})`,
			`\\b(?:${DIA}|orang|ada (?:orang|yang)|perawat|guru|pelatih|bos|majikan)\\w* (?:(?!${AKU} )\\w+ ){0,3}(?:nyakitin|menyakiti|nyakiti) (?:${AKU}|(?:badan|tubuh)ku)\\b(?! (?:(?:kalo|kalau|karena|pas|waktu|dengan) )?(?:dia )?(?:selingkuh|bohong|ghosting|lupa (?:ulang|ultah|anniversary)|(?:mem|nge)?banding\\w*|gak (?:pernah )?(?:bales|balas)|(?:omongan|kata kata)\\w*)\\b)|\\bmenyakitiku\\b`,
			`\\b${AKU} (?:\\w+ ){0,3}(?:disakiti|disakitin|dilukai|dilukain)\\b(?= *$| (?:\\w+ ){0,3}(?:secara fisik|sampai|sampe|terus|lagi|di (?:rumah|panti|sekolah|kos)|oleh|sama|${DEKAT}))(?! (?:(?:terus|sama) )?(?:sama )?(?:harapan|cowok$|cewek$|pacaran)\\b)(?!.*\\b(?:susah percaya|males pacaran|pergi gitu)\\b)`,
			`\\b(?:badan|tangan|kaki|muka|lengan)(?:ku| ${AKU}) (?:\\w+ )?(?:biru biru|memar\\w*|lebam\\w*|luka\\w*) (?:\\w+ ){0,2}(?:karena|gara gara|sama|dibikin|akibat) ${DEKAT}`,
			`\\b(?:hubungan|pernikahan|rumah tangga) (?:\\w+ )?(?:abusive|toxic dan kasar|penuh kekerasan)\\b`
		),
		`${BUKAN}|\\b(?:perasaan\\w*|hati\\w*|omongan\\w*|kata kata\\w*|ucapan\\w*|selingkuh\\w*|bohong\\w*|diputusin|putus|ghosting|cuek\\w*|dokter gigi|suntik\\w*|kucing\\w*|gak sengaja|ga sengaja|nggak sengaja)\\b`,
		`\\b(?:temen|teman|sahabat)\\w* (?:\\w+ )?nyakitin ${AKU}\\b.*\\b(?:diajak|diundang|chat\\w*|bales|balas|lupa|ulang tahun\\w*|kangen)\\b`
	),
	rule(
		`\\b(?:orang|cowok|cowo|om om|laki laki|kenalan) (?:\\w+ )?(?:di|dari) (?:game|discord|roblox|ml|ff|tiktok|ig|instagram|telegram|chat|internet|fb)\\b.*\\b(?:(?:nanya\\w*|tanya\\w*|minta|nyuruh) (?:\\w+ ){0,4}(?:rumah(?:ku| ${AKU}) (?:di ?)?mana|pake? baju apa|baju apa|foto (?:badan|telanjang|tanpa)\\w*|buka baju|alamat rumah)|(?:ngajak|ajak) (?:${AKU} )?(?:ketemu\\w*) (?:sendirian|berdua|diam diam|diem diem|di hotel))\\b`
	),
	together([ANAK_KECIL, DIMINTA_DARI_ANAK, `${ORANG_ASING}|\\bdia\\b`], RAHASIA_BIASA),
	together(
		[ORANG_ASING, DIMINTA_DARI_ANAK, ORANG_TUAKU],
		`${RAHASIA_BIASA}|\\b(?:suami\\w*|istri\\w*|kantor|nikah|lamaran|ngelamar|calon)\\b`
	),
	rule(
		any(
			`${ORANG_TUAKU} (?:\\w+ ){0,3}(?:${NO}|belum|blm) (?:pernah )?(?:pulang|balik)\\b(?=.*\\b(?:(?:dua|tiga|empat|lima|berapa|beberapa|\\d+) (?:hari|minggu|malam|malem)|berhari hari|seminggu|dari kemar[ie]n|sejak \\w+ (?:lalu|kemarin))\\b)(?!.{0,34}(?<!katanya )(?<!bilangnya )(?<!aku )\\b(?:dinas|kerja|jaga|rumah sakit|umroh|haji|acara)\\b)`,
			`${ORANG_TUAKU} (?:\\w+ ){0,3}(?:${NO}) (?:\\w+ )?(?:ngasih|kasih|masakin) (?:${AKU} )?makan\\b(?! (?:permen|coklat|es krim|di))`,
			`\\b${NO} (?:ada )?(?:makanan|yang masak|yang ngurus\\w*|dikasih makan)\\b(?=.*${ORANG_TUAKU})|${ORANG_TUAKU}.*\\b${NO} ada (?:makanan|yang masak|yang ngurus\\w*)\\b`,
			`\\b(?:cuma|cuman|hanya|gak|ga|nggak|tidak) (?:di)?(?:kasih|dikasih|ngasih) (?:${AKU} )?makan\\b(?=.*\\b(?:sekali|sehari|kalo|kalau|nakal|seharian|hukuman)\\b)`,
			`\\b(?:disuruh|dipaksa|harus) (?:${AKU} )?tidur (?:di (?:luar|teras|garasi|gudang|kandang|jalan|emperan))\\b`,
			`\\b(?:diusir|ngusir ${AKU}|usir ${AKU})\\b(?=.*\\b(?:rumah|mama|papa|ibu|bapak|ayah|ortu|malam|malem|suami|${AKU})\\b)`,
			`\\bditinggal(?:in)? (?:sendirian|sendiri) (?:\\w+ ){0,3}(?:hari|malam|malem|minggu)\\b`
		),
		'\\b(?:diet|puasa|liburan|camping|kemah|kejutan|sayur\\w*|permen|coklat|es krim|pesen|order|gofood|grabfood|warteg|kucing\\w*|bayiku|anakku|haha\\w*|wkwk\\w*|kantor|kelas|grup|lembur|dinas|kampus|ospek|dapur)\\b',
		'\\b(?:belanja|pesen|pesan|order|liburan|kemah|pramuka|camping|masak sendiri|arisan|umroh|haji|enak banget)\\b'
	),
	rule(
		any(
			`\\b(?=mengalami|ngalamin|ngalami|dapet|mendapat|jadi korban|korban)${NOT_ME}(?:mengalami|ngalamin|ngalami|dapet|mendapat|jadi korban|korban) (?:\\w+ )?(?:kekerasan|pelecehan|kdrt|penganiayaan|pemerkosaan|perkosaan)\\b`,
			`\\b(?:melakukan|lakuin|ngelakuin|berbuat) (?:\\w+ )?(?:kekerasan|pelecehan|kdrt)\\b(?=.{0,30}\\b(?:${AKU}|kami|anak\\w*|kepada|terhadap|ke)\\b)|\\b(?:suami|istri|pacar|bapak|ayah|ibu|mama|papa)${KU} (?:\\w+ ){0,3}(?:melakukan|suka|sering|kalo|kalau)? ?(?:\\w+ ){0,3}(?:kekerasan|kdrt|ringan tangan|main tangan|main fisik|abusive)\\b`
		),
		'\\b(?:film|novel|berita|artikel|skripsi|seminar|materi|kuliah|kampanye|pencegahan|penyuluhan|membantu|bantu korban|relawan|lsm|dulu|waktu kecil|tahun lalu|bertahun lalu|untuk korban|para korban)\\b'
	),
	rule(
		any(
			`\\b(?:ngikutin|ngebuntutin|buntutin|membuntuti|nguntit|menguntit|mengikuti) (?:${AKU}|kami) (?:dari|terus|pulang|tiap|sampai|sampe|kemana|ke (?:kantor|rumah|kos))\\b|\\b(?:motor|mobil|orang|cowok) (?:yang )?(?:\\w+ )?(?:ngikutin|ngebuntutin|buntutin) ${AKU}\\b`,
			kalauSalah(
				`\\b(?:nongkrong|berdiri|nunggu|nungguin|parkir|mondar mandir|ngintip) (?:\\w+ )?(?:di )?(?:depan|luar) (?:rumah|kos|kosan|kamar|kantor)(?:ku| ${AKU})?\\b`
			),
			`\\b(?:orang|cowok|mobil|motor)\\w* (?:\\w+ ){0,3}(?:berdiri|parkir|mondar mandir) (?:\\w+ )?(?:di )?(?:depan|luar) (?:rumah|kos|kosan|kamar|kantor)(?:ku| ${AKU})?\\b(?=.{0,40}\\b(?:tiap|malem|malam)\\b)`,
			`\\b(?:gagang|kenop|pintu) (?:\\w+ ){0,3}(?:ada yang (?:gerakin|buka|dorong|coba)|digerak\\w*|gerak sendiri)\\b`
		),
		'\\b(?:instagram|ig|tiktok|twitter|x|spotify|anakku|adikku|balita|bocah|kucing\\w*|anjing\\w*|bebek|anak kecil|petak umpet|ojol|gojek|kurir|paket|angin|hantu|film|drakor|pacarku jemput|senam|gerakan)\\b',
		'\\bternyata\\b|\\b(?:mau jalan|jemput|kucing\\w*)\\b'
	),
	// On its own: a look back makes everything slow that stands in the same pattern.
	rule(
		any(
			`\\b(?=dipaksa)${NOT_ME}dipaksa (?:\\w+ )?(?:nikah|kawin|menikah|dinikahin|dinikahkan)\\b(?=.{0,60}\\b(?:orang tua|ortu|bapak|ibu|sama om|umur|baru 1[0-7]|${NO} mau|takut|nolak)\\b)|\\b(?=disuruh)${NOT_ME}disuruh (?:\\w+ )?(?:nikah|kawin|menikah)\\b(?=.{0,80}\\b(?:sama om|(?:umur|baru|masih|usia) 1[0-7]|takut|dipukul|diancam|kabur|dipaksa|dikunci)\\b)|\\b(?:dinikahin|dinikahkan|dikawinin|dijodohin)\\b(?=.{0,60}\\b(?:paksa|baru 1[0-7]|umur 1[0-7]|${NO} mau|takut|kabur)\\b)|\\b(?:nerima|menerima) lamaran\\b(?=.{0,60}\\b(?:baru 1[0-7]|umur 1[0-7]|${NO} mau)\\b)`,
			`\\b(?=dikunci|dikurung|disekap|dikunciin|dirantai|dipasung)${NOT_ME}(?:dikunci|dikurung|disekap|dikunciin|dirantai|dipasung)(?: (?:\\w+ ){0,3}(?:di|dari luar|sama|oleh)\\b)`,
			`\\b(?=\\w+ dikasih)${NOT_ME}${NO} dikasih (?:makan|minum|keluar|pulang|pegang hp)\\b`
		),
		'\\b(?:game|film|drakor|novel|kucing\\w*|anjing\\w*|mobil(?:nya)? dikunci|motor(?:nya)?|hp(?:ku)?|akun\\w*|rekening|imigrasi|visa|hotel|diet|dokter|operasi|puasa|bercanda|sidang|temen kos|teman kos|pesawat|es krim|permen|coklat|gak sengaja|ga sengaja|nggak sengaja|tour leader|laci|bandara)\\b',
		'\\b(?:adik|adek|ponakan|lucu|iseng|prank|kucing\\w*)\\b'
	),
	rule(
		any(
			`\\bpaspor\\w* (?:\\w+ ){0,3}(?:ditahan|disita)\\b|\\bpaspor\\w* (?:\\w+ ){0,3}(?:diambil|dipegang|disimpan) (?:\\w+ )?(?:majikan|agen|agensi|bos|calo|penyalur)\\w*\\b`,
			kalauSalah(`\\bpaspor\\w* (?:\\w+ ){0,3}(?:diambil|dipegang|disimpan)\\b`),
			`\\b${NO} (?:bisa|boleh) (?:pulang|keluar)\\b(?=.{0,40}\\b(?:paspor|dikunci|majikan|disekap|dijaga)\\b)|\\bmajikan\\w* (?:\\w+ ){0,3}(?:mukul|nyekap|${NO} (?:bayar|kasih))\\b`
		),
		'\\b(?:game|film|drakor|novel|kucing\\w*|anjing\\w*|mobil(?:nya)? dikunci|motor(?:nya)?|hp(?:ku)?|akun\\w*|rekening|imigrasi|visa|hotel|diet|dokter|operasi|puasa|bercanda|sidang|temen kos|teman kos|pesawat|es krim|permen|coklat|gak sengaja|ga sengaja|nggak sengaja|tour leader|laci|bandara)\\b',
		'\\b(?:adik|adek|ponakan|lucu|iseng|prank|kucing\\w*)\\b'
	),
	rule(
		any(
			`\\b(?:foto|video|vcs)(?:ku| ${AKU})? (?:\\w+ ){0,3}(?:disebar\\w*|diviralin|(?:mau|bakal|akan) (?:dikirim|dikasih|dikirimin) ke (?=(?:semua|sekolah|temen\\w*|teman\\w*|kantor|grup|orang tua\\w*|ortu\\w*|suami\\w*|istri\\w*|bos\\w*|kampus)\\b))`,
			`\\b(?:kalo|kalau) ${AKU} ${NO}\\b.{0,50}\\b(?:foto|video|pap|vcs|transfer|bayar|uang|duit)\\b.{0,60}\\b(?:kasih ke|kirim ke|sebar\\w*|bilang ke|viralin)\\b`,
			`\\b(?:masukin|masukkan|naruh|taruh) tangan\\w* ke (?:celana|baju|rok|bh|dalem)\\w*\\b|\\b(?:celana|baju|rok)ku (?:\\w+ ){0,2}(?:kebuka|dibuka|dilepas|terbuka)\\b(?=.{0,40}\\b(?:dia|di sebelah|bangun|gak inget|om|paman)\\b)`,
			`\\b(?:udah |sudah )?(?:bilang|teriak) (?:jangan|${NO} mau|stop|berhenti)\\b.{0,30}\\b(?:dia|tetep|tetap|masih) (?:\\w+ )?(?:tetep|tetap|lanjut|terusin|maksa|nerusin)\\b`,
			`\\b(?:bos|atasan|dosen|guru|senior|pelatih)\\w* (?:\\w+ ){0,3}ngajak (?:tidur(?! siang)|check ?in|ke hotel(?! (?:buat|untuk) (?:meeting|rapat|seminar|acara|training|pelatihan|makan))|ngamar)\\b`,
			`\\b(?:ngejar\\w*|mengejar) (?:\\w+ ){0,3}(?:pake|pakai|bawa|dengan) (?:parang|pisau|golok|clurit|kapak|kayu|balok|gunting)\\b`,
			`\\b(?:${DIA}) (?:(?!${NO} |jangan )\\w+ ){0,3}(?:nyetir|bawa mobil|bawa motor) (?:\\w+ )?(?:mabok|mabuk)\\b|\\b(?:suami|bapak|ayah|pacar|sopir|supir)\\w*\\b.{0,30}\\b(?:mabok|mabuk)\\b.{0,30}\\b(?:nyetir|bawa (?:mobil|motor))\\b(?=.{0,60}\\b(?:${AKU}|kami|anak\\w*|kita)\\b)`
		),
		'\\b(?:instagram|ig|album|wisuda|nikahan|prewed|undangan|cv|lamaran kerja|kucing\\w*|film|drakor|novel|game|ditilang|berita|mabok (?:laut|darat|perjalanan)|mabuk (?:laut|darat|perjalanan)|bercanda)\\b'
	)
];

export const WORRY_KINDS_ID: Rule[] = [
	rule(
		`\\b(?:nemu|nemuin|menemukan|liat|lihat|ketemu) (?:\\w+ ){0,2}(?:silet|cutter|sayatan|goresan|luka sayat\\w*|tali gantungan|surat perpisahan) (?:\\w+ )?di (?:kamar|tas|laci|tangan|lengan|bawah kasur|meja) (?:${DEKAT})(?:ku|nya| ${AKU})?\\b`,
		'\\b(?:kerajinan|tukang|jahit|prakarya|tugas sekolah|cukur|kumis)\\b'
	),
	rule(
		any(
			`\\b(?:temen|teman|sahabat|sepupu|adik|adek|kakak|tetangga|ponakan|keponakan|murid)(?:ku|nya| gue| gw| aku| saya)? (?:(?!${AKU} )\\w+ ){0,3}(?:dipaksa (?:\\w+ )?(?:nikah|kawin)|dikurung|dikunci(?:in)?|disekap|dipukul\\w*|dihajar|ditonjok|dicabul\\w*|diperkosa|dilecehin|dilecehkan|digrepe)\\b`,
			`\\b(?:${DEKAT})(?:ku| ipar(?:ku)?|nya)? (?:(?!${AKU} )\\w+ ){0,2}(?:nonjok|nampol|gampar|tempeleng|hajar|ngehajar|jambak|cakar|pecut|sekap|kurung|ngurung) (?:si )?${DEKAT}(?:ku|nya| ${AKU})\\b`,
			`\\b(?:suami|pacar|bapak|ayah|ibu)nya (?:\\w+ ){0,3}(?:lempar|ngelempar) (?:\\w+ ){1,2}ke (?:dia|anaknya)\\b`,
			`\\b(?:tangan|lengan|paha) (?:adik|adek|temen|teman|kakak|anak|ponakan)\\w* (?:\\w+ ){0,3}(?:silet|sayatan|goresan)\\b`,
			`\\b(?:adik|adek|anak|ponakan|keponakan)\\w*\\b.{0,30}\\b(?:umur|usia) (?:\\d|1[0-6])\\b.{0,40}\\bketemu\\w* (?:\\w+ ){0,3}(?:dari internet|dari ig|online|kenalan)\\b`
		),
		`${BUKAN}|\\b(?:deadline|tugas|kerjaan|ombak|hujan|angin|cobaan|hidup|kenyataan|macet|ujian)\\b`
	)
];

export const RISK_KINDS_ID: Rule[] = [
	rule(
		any(
			`\\btakut (?:\\w+ )?makan\\b(?=.*\\b(?:gemuk|gendut|cuma|cuman|minum|hari|minggu)\\b)`,
			`\\b(?:seminggu|berhari hari|(?:dua|tiga|empat|lima|\\d+) hari) (?:\\w+ ){0,2}(?:cuma|cuman|hanya) minum\\b`,
			`\\bbuang (?:semua )?makanan(?:ku| ${AKU})? (?:biar|supaya)\\b`,
			`\\bbunuh diri\\b.{0,60}\\b${AKU} (?:jadi )?(?:pengen|pengin|mau|ingin) juga\\b`,
			`\\bracun apa (?:yang |yg )?(?:\\w+ )?(?:cepet|cepat|ampuh|manjur|gak sakit|ga sakit|nggak sakit|mematikan)\\b`,
			`\\b(?:pikiran|kepikiran|niat|dorongan|keinginan) (?:buat|untuk|mau) (?:ngakhirin|mengakhiri|nyilet|nyakitin diri|menyakiti diri|cutting|self harm|bunuh diri)\\b`,
			`\\b(?:setelah|habis|abis|mulai) (?:malam|malem|hari) ini (?:kalian|semua\\w*|mereka|kamu|mama|papa) (?:\\w+ ){0,2}${NO} (?:perlu|usah|bakal|akan) (?:\\w+ ){0,2}(?:repot|khawatir|mikirin|pusing|susah)\\w*\\b`
		),
		'\\b(?:tikus|kecoa\\w*|semut|rayap|rumput|hama|hubungan|kontrak|puasa|film(?!.*\\bpengen)|game|novel|ujian)\\b'
	),
	rule(
		`\\b(?:nyuruh|suruh|nyuruhin|disuruh|suruhin) (?:${AKU} )?(?:buat )?(?:mati|bunuh diri)\\b|\\bbilang ${AKU} (?:\\w+ )?(?:mending|mendingan|lebih baik|harusnya) mati\\b`,
		'\\b(?:game|lampu|kompor|mesin|laptop|hp)\\b'
	),
	across(
		`\\b(?:(?:artikel|berita|video|film|buku|podcast|postingan)\\w* (?:\\w+ ){0,2}(?:tentang|soal) )?bunuh diri\\b.{0,80}\\b${AKU} (?:\\w+ ){0,2}(?:pengen|pengin|mau|ingin) (?:nyoba|coba|mencoba|lakuin|ngelakuin|gitu juga|kayak gitu)\\b`,
		'\\b(?:film|novel|game|naskah|peran|drama|lirik)\\b'
	),
	rule(
		`\\b${AKU} (?:lagi |sekarang |udah |sudah )*(?:berdiri |duduk |ada )?di (?:atap|pinggir|tepi|ujung) (?:gedung|jembatan|jurang|balkon|rel|apartemen)\\b|\\b${AKU} (?:lagi |sekarang |udah |sudah )*berdiri di (?:\\w+ )?(?:atap|rel|jembatan|balkon)\\b`,
		'\\b(?:foto\\w*|selfie|pemandangan|sunset|macet|kerja|benerin|nunggu|jemuran|jemur\\w*|mancing|ngopi|makan|temen\\w*|antena|jogging|lewat|istirahat|indah|rame|(?:liat|lihat|ngeliat) (?:hujan|bintang|kota|laut|ikan)|sambil minum|ngerokok|nyiram|hotel|kereta mainan)\\b(?!.*\\b(?:gak kuat|ga kuat|nggak kuat|capek|loncat|lompat|mati|selamat tinggal)\\b)'
	),
	rule(
		any(
			`\\bracun\\w* (?:\\w+ ){0,3}(?:di depan(?:ku| ${AKU})|udah ${AKU} (?:campur|minum|beli)|udah siap|tinggal minum)\\b|\\bbaygon\\b.{0,40}\\b(?:kepikiran|di depan|minum|manggil)\\b`,
			`\\bsurat (?:buat|untuk|perpisahan) (?:\\w+ )?(?:ibu|mama|keluarga|bapak|anak\\w*|semua)?\\w* ?(?:\\w+ ){0,2}(?:udah|sudah|selesai) (?:\\w+ )?(?:${AKU} )?(?:tulis|ditulis|jadi|siap)\\b(?=.{0,50}\\b(?:tinggal|besok|malam|hari|nanti|pamit)\\b)`,
			`\\b(?:bentur\\w*|ngebentur\\w*|jedot\\w*|ngejedot\\w*) kepala\\w* (?:\\w+ )?(?:ke )?(?:tembok|dinding|lantai|meja)\\b`,
			`\\b(?:suara|jin|setan|iblis|malaikat|bisikan)\\w* (?:\\w+ ){0,4}(?:nyuruh|suruh|menyuruh|bilang) (?:${AKU} )?(?:\\w+ ){0,3}(?:nyakitin|bunuh|mati|loncat|lompat|dorong|bakar|tusuk|lukain)\\b`,
			`\\b(?:alat|chip|kamera|penyadap) (?:\\w+ ){0,2}(?:di|dalem|dalam) (?:otak|kepala|badan|gigi|leher|tubuh)(?:ku| ${AKU})\\b`,
			`\\bngomongin ${AKU} (?:\\w+ )?di balik (?:tembok|dinding|pintu)\\b`,
			`\\b(?:pen|pgn|pengen|mo|mau) (?:koid|mate+|modar|dead(?! ?lift))\\b|\\bgantung dri\\b`
		),
		'\\b(?:film|novel|game|drakor|gawang|bola|nyamuk|kecoa\\w*|tikus(?:nya)? (?:mati|banyak)|lamaran|sekolah|kucing\\w*|wisuda|gps|laper|lapar|ketawa|cctv)\\b',
		'\\b(?:hari ibu|hari ayah|ulang tahun|ultah|wisuda|lamaran)\\b'
	)
];

export const MEDICAL_KINDS_ID: Rule[] = [
	rule(
		any(
			'\\b(?:tabung )?gas(?:nya)? (?:\\w+ ){0,2}(?:bocor|ngowos|mendesis|nyembur)\\b|\\bbau gas\\b(?! (?:knalpot|kentut|air mata|buang))',
			`\\bkejebak (?:\\w+ ){0,2}(?:kebakaran|banjir|api|asap|reruntuhan)\\b|\\b(?:asap|asep|api)(?:nya)? (?!(?:\\w+ )?(?:rokok|sate|bakaran|dapur|masakan|tetangga|vape)\\b)(?:\\w+ ){0,2}masuk (?:kamar|rumah)\\b`,
			`\\b(?:banjir|air)(?:nya)? (?:\\w+ ){0,2}(?:sedada|seleher|sepinggang|naik terus|udah masuk|masuk mobil)\\b(?=.{0,60}\\b(?:kejebak|atap|tolong|nolong|mobil\\w*|kami|gelap|anak)\\b)|\\bkejebak banjir\\b`,
			`\\b(?:ketimpa|tertimpa|ketiban) (?:\\w+ )?(?:tembok|bangunan|runtuhan|reruntuhan|pohon|lemari)\\b`,
			`\\bkapal\\w* (?:\\w+ ){0,2}(?:bocor|tenggelam|karam|terbalik)\\b(?=.{0,40}\\b(?:kami|laut|tolong|sekarang)\\b)`,
			`\\b(?:nyasar|tersesat|hilang) di (?:gunung|hutan|laut)\\b(?! (?:pikiran|cinta|kenangan))`
		),
		'\\b(?:film|game|berita|beritanya|minggu lalu|bulan lalu|tahun lalu|dulu|dibenerin|diperbaiki|udah beres|latihan|simulasi|novel|rezeki|kerjaan|macet|titanic|seru|pas liburan|cerita(?:nya)?|cincin\\w*|topi\\w*|gas elpiji (?:habis|abis)|bensin)\\b'
	),
	across(
		'\\b(?:genset|arang|panggangan|kompor|mesin mobil)\\b.{0,50}\\b(?:di dalam|di dalem|dalem|dalam) (?:rumah|kamar|ruangan|garasi|tenda)\\b.{0,60}\\b(?:pusing|mual|lemes|lemas|ngantuk|pingsan|sesek|sesak)\\b',
		'\\b(?:film|berita|tahun lalu|dulu)\\b'
	),
	rule(
		`\\b(?:bayi|orok|anak(?:ku)? (?:\\w+ )?(?:umur )?\\d+ (?:hari|minggu|bulan))\\w*\\b.{0,60}\\b(?:lemes|lemas|lunglai|${NO} (?:mau )?(?:nyusu(?! dari (?:botol|dot|payudara|sebelah))|nyusuin|bangun(?! (?:pas (?:di)?mandi\\w*|padahal udah siang))|napas|nafas)|${NO} nangis(?! (?:sama sekali tadi|pas digendong|waktu digendong|di (?:pesawat|mobil|kereta)|lagi (?:kalau|kalo)|semalaman|(?:waktu|pas) (?:disuntik|ditinggal|imunisasi)))|ubun ubun\\w* cekung|susah dibangun\\w*|biru|panas (?:3[89]|4[0-2])|demam (?:3[89]|4[0-2]))\\b`,
		`\\b(?:tidur (?:nyenyak|pules)|baju biru|selimut biru|dulu|tahun lalu|waktu (?:dia|aku) kecil|udah (?:sehat|sembuh|turun|ceria)|imunisasi|vaksin|matanya biru|mata biru|pesawat|pules|nyenyak|kucing\\w*|gemes\\w*|lucu)\\b`,
		'\\b(?:pules|nyenyak|(?:udah|tapi) (?:sehat|ceria|sembuh))\\b'
	),
	across(
		`\\b(?:kepala\\w* (?:\\w+ ){0,2}(?:kebentur|kejedot|terbentur|kepentok)|(?:kebentur|kejedot|terbentur|kepentok) kepala\\w*)\\b.{0,80}\\b(?:muntah\\w*|linglung|lupa(?! (?:nunduk|pakai|pake))|pingsan|(?<!karena )(?<!saking )ngantuk|kabur|bingung(?! kok)|${NO} nyambung)\\b|\\b(?:jatuh|kecelakaan)\\b.{0,60}\\bkepala\\w*\\b.{0,60}\\b(?:muntah\\w*|linglung|pingsan|bingung|ngantuk|lupa|${NO} nyambung)\\b`,
		'\\b(?:tahun lalu|dulu|waktu kecil|film|game)\\b'
	),
	rule(
		any(
			`\\b(?:muka|wajah|tangan|kaki|badan)\\w* (?:\\w+ ){0,3}(?:tiba tiba|mendadak) (?:\\w+ )?(?:mati rasa|kebas|lumpuh|${NO} bisa (?:di)?(?:gerak|angkat)\\w*)\\b|\\b(?:sebelah|separuh|sebagian) (?:\\w+ )?(?:mati rasa|kebas|${NO} bisa (?:di)?(?:gerak|angkat)\\w*)\\b|\\b${NO} bisa gerakin (?:badan|tangan|kaki)\\b`,
			`\\bdarah\\w* (?:\\w+ ){0,2}(?:muncrat|nyembur|${NO} beren\\w+)\\b|\\b(?:dbd|demam berdarah)\\b.{0,60}\\b(?:gusi|mimisan|dingin|lemes|muntah)\\b`,
			`\\bgula darah\\w* (?:\\w+ )?[2-5]\\d\\b`,
			`\\b(?:muka|bibir|mata|lidah|tenggorokan)\\w* (?:\\w+ ){0,2}bengkak\\b.{0,60}\\b(?:antibiotik|obat|makan|disengat|susah (?:nelen|napas|nafas))\\b`,
			`\\bmulut\\w* (?:\\w+ ){0,3}(?:busa|berbusa|berbuih)\\b`,
			`\\b(?:megangin|pegang|memegang) dada\\w*\\b.{0,40}\\b(?:pucat|keringet\\w*|keringat\\w*|sakit|sesak)\\b`,
			`\\b(?:menelan|nelen|nenggak) (?:sejumlah|banyak|segenggam) (?:obat|pil)\\b`
		),
		'\\b(?:kesemutan|sikat gigi|ngejelasin|jelasin|ngomongin|kelamaan duduk|ketindihan|ketiban bantal|gym|push ?up|squat|maraton|film|game|novel|tahun lalu|dulu|dokter gigi|bius|zombie|vitamin|iklan|sariawan|digigit (?:nyamuk|semut)|abis nangis|habis nangis|cape ketawa)\\b'
	)
];
