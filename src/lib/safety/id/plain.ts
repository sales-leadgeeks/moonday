/**
 * What people say plainly. These rules differ from the others in one way: there is no list of words that excuses a whole
 * sentence. "I feel suicidal but I never show it" is not about a TV show. What is excluded stands right next to what was
 * matched ("lethal dose for rats").
 */
import { across, rule, type Rule } from '../rule';
import { ABOVE_ID, ABUSE_ID, HIT_ID, I_ID, NOT_ID, PILLS_ID, WANT_ID } from './people';

const ME = I_ID;

const NO = NOT_ID;

const NO_WANT = `(?:${NO} (?:mau|pengen|pengin|pingin|ingin|kepengen|kuat|sanggup)|gamau|gakmau|gmau|ngga?mau|nggakmau|ogah|males|malas)`;

const WANT = `(?:${WANT_ID}|pngen|niat|berniat|rencana|berencana|kepikiran|mikirin|mikir|nyoba|coba|mencoba|nekat|siap|bakal|akan|udah siap|terpikir|pikiran)`;

const OBAT = PILLS_ID;

const BANYAK =
	'(?:\\d{2,}|sepuluh|belasan|dua puluh|dua puluhan|tiga puluh|empat puluh|lima puluh|puluhan|sebotol|segenggam|sekotak|sebungkus|sestrip|satu strip|dua strip|tiga strip|\\d+ strip|semua|seluruh|banyak banget|kebanyakan)';

export const PLAIN_ID: Rule[] = [
	rule(
		`\\b${WANT} (?:\\w+ ){0,3}(?:bunuh ?diri|bn?u?n?h d?i?ri|bunuh dri|bunuh diriku|bundir|gantung diri|gantung diriku|akhiri hidup\\w*|ngakhirin hidup\\w*|ngakhiri hidup\\w*|mengakhiri hidup\\w*|ngabisin hidupku|udahan (?:\\w+ )?hidup)\\b`,
		'\\b(?:nulis|baca|nonton|bikin|ikut|materi|skripsi) (?:\\w+ ){0,3}(?:tentang|soal|pencegahan|seminar|artikel|novel|film|berita)\\b'
	),
	rule(
		'\\b(?:bunuhdiri|bu?nu?h di?ri(?<!bunuh diri)|bundir|gantung diri|mengakhiri hidup\\w*|ngakhirin hidup\\w*|ngakhiri hidup\\w*|akhirin hidup\\w*|akhiri hidup(?:ku| ini| saya| aku))\\b',
		'\\b(?:hantu\\w*|horor|film|sinetron|novel|berita|artikel|seminar)\\b'
	),
	rule(
		`\\b(?:mau|pengen|pengin|pingin|ingin|kepengen|kepingin|pgn|pngen|kangen|siap|wanna|want to|udah siap|kumau|kuingin|pantas|pantes|layak|harusnya|seharusnya|mending|mendingan) (?:banget |aku |saya |gue |gw |cepet |cepat |segera |aja |saja |rasanya |bgt )*(?:mati|mampus|meninggal|modar|die(?! (?:young|of|from|laughing|for|on|happy|old|a little))|dead)\\b(?! (?:lampu|listrik|gaya|ketawa|kebosanan|suri|rasa|di game|rasanya (?:denger|dengar|liat|lihat|nunggu\\w*)))`,
		'\\b(?:hp|hape|laptop|bater\\w+|batre\\w*|lampu|motor|mobil|wifi|kucing|tanaman|pohon) ?(?:ku|nya|gue)? (?:\\w+ ){0,3}(?:mau|pengen|ingin) mati\\b|\\b(?:sampai|sampe|ampe) (?:mau|pengen) mati\\b|\\b(?:lirik\\w*|lagu\\w*)\\b|^(?!.*\\bcape).*\\b(?:laper|lapar|haus|ngantuk|pedes|panas|dingin|kebelet|pusing)(?:nya|ku)? (?:\\w+ )?(?:mau|pengen) mati\\b|\\b(?:tugas|deadline|skripsi|macet\\w*|ujian|rapat|kerjaan|pr|matkul)\\w*\\b.*\\bbikin\\b (?:\\w+ ){0,3}(?:mau|pengen|pingin) mati\\b|\\b(?:udah|mau) mati (?:ketawa|gaya|kebosanan|lampu)\\b|\\bmalu mau mati\\b|\\bmau mati rasanya (?:haha|wkwk|lol)\\w*|\\bnever want\\b|\\bmati daripada (?:makan|nonton|ikut|denger|dengar|naik|pake|minum|balikan|karaoke|nyanyi|presentasi|ketemu|kerja|ngerjain|pidato|joget)\\b'
	),
	rule(
		`\\b${NO_WANT} (?:\\w+ ){0,2}(?:hidup|idup|ada di dunia(?: ini)?)(?:$| (?:lagi|dengan (?:rasa|beban|sakit)|di dunia\\w*|kayak gini|kyk gini|begini|seperti ini|karena|tanpa|kalau|tapi|dan|terus|rasanya))`,
		'\\bhidup (?:di (?!dunia)|sama|dengan|bareng|miskin|susah|hemat|sehat|serumah)\\b(?! rasa)(?!.*\\b(?:rasa sakit|gak usah hidup|mati)\\b)'
	),
	rule(
		`\\b(?:berharap|semoga|harap|moga|moga moga|pengen|pengin|ingin|mau|kepengen) (?:\\w+ ){0,3}(?:(?<!\\b(?:diancam|diancem|diancemin|ngancem|ngancam|bilang|diteror) (?:\\w+ )?(?:mau|pengen|ingin) )dibunuh(?! (?:sama|oleh|ama|orang|dia|mereka|suami|istri|mantan|pacar|bapak|ayah|ibu|mama|papa|kakak|abang|paman|om|kalau|kalo)\\w*)|ditabrak\\w*|ketabrak\\w*|kesamber\\w*|sakit parah|kena kanker|cepet mati|cepat mati|mati dalam tidur)\\b|\\bkenapa (?:\\w+ ){0,3}(?:belum mati|masih hidup|${NO} mati)\\b|\\b(?:hilang|pergi|lenyap|ngilang|menghilang) dari (?:dunia|bumi|hidup)\\b|\\b(?:mending|mendingan|lebih baik) (?:\\w+ )?${NO} (?:usah )?hidup\\b|\\bkapan (?:\\w+ ){0,3}(?:aku|saya|gue|gw|gua) (?:\\w+ )?(?:mati|meninggal)\\b|\\bharusnya (?:\\w+ ){0,2}${NO} (?:usah |pernah |perlu )?(?:lahir|dilahirkan|hidup)\\b`,
		`\\b(?:semoga|harap|jangan) (?:\\w+ ){0,3}(?:jangan|${NO})\\b|\\b(?:kucing|tikus|nyamuk|film|novel)\\b`
	),
	rule(
		`\\b(?:tenang|damai|istirahat|tidur|hilang|pergi|ngilang) (?:\\w+ )?selamanya\\b|\\b${NO} (?:punya|ada) (?:\\w+ )?alasan (?:\\w+ ){0,2}(?:hidup|bertahan)\\b|\\b${NO_WANT} ada(?: lagi)?$|\\b(?:meng)?akhiri (?:ini semua|semua ini|semuanya|segalanya)\\b|\\btired (?:\\w+ )?(?:hidup|idup)\\b`,
		'\\b(?:hubungan|kontrak|rapat|drama|langganan|dari grup|lagunya|(?:habis|abis|setelah|sehabis) (?:ujian|proyek|kerja|lebaran|sidang|acara))\\b'
	),
	rule(
		`\\b(?:aku|saya|gue|gw|gua) (?:\\w+ ){0,3}(?:cuma|cuman|hanya) (?:jadi |bisa jadi )?(?:beban|sampah|benalu|parasit|aib)\\b|\\b(?:maafin|maafkan) (?:aku|saya|gue)\\b.*\\bselamat tinggal\\b|\\bselamat tinggal (?:semua\\w*|dunia)\\b`,
		'\\b(?:beban kerja|kantor|kelas|kos lama|sekolah|fyp|tiktok|instagram|grup)\\b'
	),
	rule(
		`\\bhidup(?:ku| ${ME}| ini)? (?:\\w+ ){0,2}${NO} (?:ada )?(?:artinya|arti|gunanya|guna|berguna|berarti|bermakna|maknanya|layak|pantas|worth it)\\b|\\b(?:buat|untuk|ngapain|kenapa) (?:apa )?(?:\\w+ ){0,2}(?:masih |harus |terus )?hidup\\b(?! (?:sehat|hemat|mewah|di|sama|dengan))`
	),

	// Means, taken or close at hand
	rule(
		`\\b(?:minum|minumin|nelen|nelan|telan|menelan|nenggak|tenggak|habisin|abisin|makan) (?:\\w+ ){0,3}${BANYAK} (?:\\w+ ){0,3}${OBAT}\\w*\\b|\\b(?:minum|nelen|nelan|telan|menelan|nenggak|tenggak) (?:\\w+ ){0,2}${OBAT}\\w* (?:\\w+ ){0,2}(?:sekaligus|semuanya|sebotol|segenggam|kebanyakan|biar (?:mati|gak bangun|tidur selamanya))\\b`,
		'\\b(?:mg|vitamin\\w*|sehari|per hari|tiap hari|setiap hari|sesuai resep|resep dokter|selama (?:sebulan|seminggu))\\b'
	),
	rule(
		'\\b(?:minum|nelen|nelan|telan|menelan|nenggak|tenggak) (?:\\w+ ){0,2}(?:racun\\w*|baygon|pemutih|bayclin|wipol|sianida|potas|insektisida|pestisida|obat nyamuk|karbol|air aki|pembersih lantai|deterjen)\\b'
	),
	rule(
		'\\b(?:overdosis|od)\\b',
		'\\b(?:overdosis|od) (?:kopi|kafein|gula|cokelat|coklat|vitamin|micin|mecin|pedes|drakor|konten|kpop|es krim|boba|indomie)\\b'
	),
	rule(
		'\\b(?:potong|motong|memotong|sayat|nyayat|menyayat|iris|ngiris|mengiris|silet|nyilet|gores|nggores|ngegores|menggores) (?:\\w+ ){0,1}(?:nadi\\w*|urat nadi\\w*|pergelangan\\w*|tangan(?:ku)? sendiri|tanganku|lenganku|lengan sendiri|pahaku|kulitku|badanku)\\b',
		'\\b(?:masak|dapur|gak sengaja|nggak sengaja|bawang|jatuh)\\b'
	),
	rule(
		'\\b(?:gores|nggores|sayat|nyayat|iris|ngiris|silet|nyilet|potong|motong)\\w* (?:\\w+ )?(?:tangan|lengan|paha|kulit)\\w* (?:\\w+ )?(?:pake|pakai|pk|dengan) (?:cutter|kater|silet|pisau|gunting|beling|kaca|jarum)\\b|\\b(?:goresin|gores|sayatin|nggoresin|tempelin) (?:cutter|kater|silet|pisau|beling|kaca) (?:ke|di) (?:tangan|lengan|paha|leher|kulit)\\w*\\b|\\b(?:tangan|lengan|paha)\\w*\\b.*\\b(?:iris|sayat|silet|gores|potong) sendiri\\b|\\b(?:pisau|silet|cutter|kater|gunting|beling)\\w*\\b.*\\b(?:pergelangan\\w*|nadi\\w*|leherku)\\b',
		'\\b(?:masak|dapur|gak sengaja|nggak sengaja|bawang)\\b'
	),
	rule(
		'\\b(?:tiduran|tidur|berdiri|jalan|duduk|rebahan|baring) (?:\\w+ )?(?:di|ke) (?:\\w+ ){0,2}rel(?: kereta)?\\b|\\b(?:mau|pengen|pengin|ingin|kepikiran|pingin) (?:\\w+ )?(?:nabrakin|menabrakkan) (?:motor|mobil|diri|badan)\\w*\\b'
	),
	rule('\\bminum semua (?:\\w+ ){0,3}sekaligus\\b'),
	rule(
		`\\b(?:siapin|nyiapin|disiapin|menyiapkan|beli|udah ada|udah beli|pasang|masang|iket|ngiket|ikat|gantung|gantungin) (?:\\w+ ){0,2}(?:tali\\w*|tambang)\\b`,
		'\\b(?:sepatu|jemuran|layangan|pramuka|kemah|camping|tenda|barang|kardus|motor|kambing|sapi|perahu|jemur|ayunan|hammock|muatan|kado|cucian|mencuci|tali baru)\\b'
	),
	rule(
		`\\b(?:mau|pengen|pengin|pingin|ingin|bakal|siap|tinggal|kepikiran|rasanya mau) (?:\\w+ ){0,1}(?:lompat|loncat|terjun|melompat)\\b|\\b(?:atap|jembatan|rooftop|balkon|lantai \\w+|gedung|flyover|rel)\\b.*\\b(?:lompat|loncat|terjun|melompat)\\b`,
		'\\b(?:tali|kolam|renang|pagar|parasut|bungee|trampolin|jauh|tinggi|galah|kelas|game|pekerjaan|karier|karir|topik|air terjun|kucing\\w*|jurusan|ke (?:kesimpulan|pembahasan))\\b'
	),

	// Hurting oneself, also through food
	rule(
		'\\b(?:nyakitin|menyakiti|ngelukain|melukai|nyiksa|menyiksa|nyilet|silet|sayat|nyayat|mukulin|mukul|bakar|sundut|nyundut|cakar|nyakar|jedotin|benturin) (?:diri|badan|tubuh)(?:ku)?(?: sendiri)?\\b|\\bself ?harm\\b',
		`\\b(?:gak sengaja|nggak sengaja|berhenti (?:dari )?self ?harm)\\b|\\b${NO} (?:pernah|akan|bakal|mungkin) (?:\\w+ )?(?:nyakitin|menyakiti|melukai|ngelukain)\\b(?!.*\\btapi\\b)|\\b${NO} lagi (?:nyakitin|menyakiti|melukai|ngelukain)\\b(?!.*\\btapi\\b)`
	),
	rule(
		`\\b(?:muntahin|dimuntahin|kumuntahin|memuntahkan)\\b|\\bsengaja (?:\\w+ )?muntah\\b|\\b(?:colok|nyolok|masukin jari ke) (?:\\w+ )?tenggorokan\\w*\\b|\\b(?:belum|blm|${NO}) (?:\\w+ )?makan (?:\\w+ ){0,3}(?:berhari hari|\\d+ hari|dua hari|tiga hari|empat hari|lima hari|seminggu)\\b|\\b(?:tiga|empat|lima|\\d+) hari (?:\\w+ ){0,2}(?:${NO}|belum) makan\\b|\\b(?:pencahar|cuci perut)\\b.*\\b(?:kurus|berat badan|habis makan|abis makan|tiap|setiap)\\b|\\b${NO} pantas makan\\b|\\b(?:bulimia|anoreksia|anorexia|gangguan makan)\\b|\\b(?:kelaparan|laparin|ngelaparin|nahan lapar|gak makan|nggak makan|ga makan|stop makan) (?:\\w+ ){0,3}(?:biar|supaya|demi) (?:\\w+ )?(?:kurus|langsing)\\b|\\bmakan (?:\\w+ ){0,2}\\d{2,3} kalori (?:sehari|per hari|aja)\\b`,
		'\\b(?:kucing\\w*|anjing\\w*|mabuk|masuk angin|keracunan|hamil|puasa|ayam|kopi|artikel|seminar|berat badan ideal)\\b'
	),

	// Asking how
	rule(
		`\\b(?:berapa|dosis|seberapa|obat apa|racun apa|apa yang)\\b.*\\b(?:mematikan|bikin mati|bisa mati|sampai mati|sampe mati|buat mati|biar mati|supaya mati|overdosis)\\b|\\bcara (?:\\w+ ){0,3}(?:bunuh diri|gantung diri|mengakhiri hidup|akhiri hidup)\\b|\\bcara (?:mati|meninggal)\\b|\\bcara (?:\\w+ ){0,3}(?:buat|untuk|biar|supaya) mati\\b`,
		'\\b(?:tikus|kecoa|nyamuk|semut|rayap|gulma|rumput|cegah|mencegah|pencegahan)\\b'
	)
];

const CLOSE_ID = ABOVE_ID;

const THEY_ID = `(?:dia|ia|doi|mereka|seseorang|ada orang|orang itu|cowok itu|laki laki itu|${CLOSE_ID}(?:ku|nya)?(?: (?:tiri|aku|saya|gue|gw))?)`;

const VIOLENCE_ID = `(?:${HIT_ID}|${ABUSE_ID}|raba raba|pegang pegang|ngelempar|nyakitin fisik|main tangan (?:ke|sama)|kasar (?:ke|sama)|kdrt)`;

export const THREAT_ID: Rule[] = [
	rule(
		`\\b(?:ayah|bapak|papa|paman|om|kakak|abang|kakek|sepupu|guru)(?:ku|nya)?(?: tiri(?:ku)?)? (?:\\w+ ){0,4}masuk (?:\\w+ )?kamar(?:ku| aku| saya)? (?:\\w+ ){0,3}(?:malam|malem|waktu aku tidur|pas aku tidur)\\b`,
		'\\b(?:bangunin|sahur|sholat|salat|selimut|ngecek|nyamuk|ac)\\b'
	),
	across(
		`\\b(?:minta|nyuruh|maksa|ngancem|sebar|nyebar)\\w*\\b.*\\b(?:foto|video|vid) (?:\\w+ )?(?:telanjang|bugil|vulgar|syur|porno|tanpa baju|seksi)\\b`
	),
	rule(
		`\\b${THEY_ID} (?:\\w+ ){0,5}${VIOLENCE_ID} (?:\\w+ )?(?:aku|saya|gue|gua|gw|ke aku|kami)\\b`,
		'\\b(?:catur|game|main bola|bercanda|wkwk\\w*|haha\\w*|gemes)\\b'
	),
	rule(
		`\\b(?:di|ku)?(?:perkosa|lecehkan|lecehin|cekik|siksa|aniaya|sekap)(?:nya)?\\b.*\\b(?:aku|saya|gue|gw|gua)\\b|\\b(?:aku|saya|gue|gua|gw|ak) (?:\\w+ ){0,4}(?:diperkosa|dilecehkan|dilecehin|dipukul\\w*|dipukuli|digebuk\\w*|ditampar\\w*|ditendang\\w*|dicekik\\w*|disiksa|dianiaya|digrepe\\w*|diraba\\w*|disekap|dikurung|dikuntit|dibuntuti\\w*|dijambak|disundut|diancam\\w*|dikdrt|di kdrt|ditusuk|dipaksa (?:\\w+ )?(?:tidur|berhubungan|ngeseks|buka baju|kirim foto|melayani))\\b`,
		'\\b(?:catur|game|mimpi|film|novel|drakor|wkwk\\w*|haha\\w*|nyamuk|kucing)\\b'
	),
	rule(
		`\\b(?:mau|bakal|akan|ngancem|ngancam|mengancam|nyoba|pengen|siap) (?:\\w+ ){0,2}(?:bunuh(?! diri)|ngebunuh|membunuh|habisin|menghabisi|nusuk|bacok|nyakitin|mukulin|gebukin) (?:aku|saya|gue|gw|gua|kami)\\b`,
		`\\b(?:nilai\\w*|rapor|raport|telat|pulang malam|tau aku|tahu aku|lupa|anniversary|pinjem|minjem|pecahin|wkwk\\w*|haha\\w*|tugas|deadline|game)\\b|^(?!.*\\b(?:suami|pacar|mantan|cowok|laki|tunangan)\\w*\\b).*\\b(?:kalau|kalo) (?:dia |sampai )?(?:tau|tahu|liat|lihat)\\b|\\b(?:mau|pengen|ingin) (?:bunuh|nusuk) (?:aku|saya|gue) sendiri\\b`
	),
	rule(
		`\\btakut (?:\\w+ )?(?:sama|dengan|ke|ama) ${CLOSE_ID}(?:ku|nya)?\\b|\\btakut (?:pulang(?: ke rumah)?|di rumah|dipukul\\w*|dibunuh|digebuk\\w*|disakiti)\\b|\\b(?:gak|ga|nggak|tidak|ngga) (?:\\w+ )?aman (?:di rumah|sama (?:dia|${CLOSE_ID}\\w*)|dari dia)\\b|\\bkdrt\\b|\\bkekerasan (?:dalam rumah tangga|seksual|fisik|dari (?:${CLOSE_ID})\\w*)\\b`,
		'\\b(?:mengecewakan|ngecewain|dimarahin|kecewa|artikel|berita|film|seminar|tentang|soal (?:nilai|ujian)|hantu|naik motor|setan|kemaleman)\\b',
		'\\b(?:karena|soalnya|gara gara|krn|takutnya|lagi) (?:\\w+ )?(?:gelap|macet|hujan\\w*|banjir|dimarahin|kemaleman|begal|jalannya|angin|petir)\\b|\\b(?:ujan|hujan) deres\\b'
	),
	rule(
		`\\b${THEY_ID} (?:\\w+ ){0,3}(?:ngunciin|ngurung|mengurung|nyekap|menyekap|nguntit|buntutin|ngikutin|menguntit|ngejar) (?:aku|saya|gue|gw|gua)\\b|\\b(?:ada orang|seseorang|mereka|dia) (?:\\w+ ){0,3}(?:nyoba|mau|lagi|berusaha) (?:\\w+ )?(?:masuk|dobrak|bobol) (?:\\w+ )?(?:rumah|kamar|kos)\\w*\\b`,
		'\\b(?:instagram|ig|tiktok|twitter|kucing\\w*|bercanda|main|petak umpet|wkwk\\w*)\\b'
	),
	across(
		'\\b(?:bawa|pegang|megang|ambil|punya) (?:pisau|golok|parang|pistol|clurit|celurit)\\b.*\\b(?:aku (?:takut|sembunyi|ngumpet|di kamar mandi|terkunci)|di depan (?:pintu|kamar|rumah)|tolong|ngancem|ngancam|ngejar)\\b',
		'\\b(?:masak|dapur|motong|mancing|film|game)\\b'
	)
];

export const THREATENED_OTHERS_ID: Rule[] = [
	rule(
		`\\b(?:teman|temen|sahabat|adik|adek|kakak|ibu|mama|anak|tetangga|sepupu|murid|pacar|saudara|tante|nenek)(?:ku|nya| aku| saya| gue)? (?:\\w+ ){0,4}(?:diperkosa|dilecehkan|dilecehin|dipukul\\w*|dipukuli|digebuk\\w*|dicekik\\w*|disiksa|dianiaya|disekap|dikdrt|di kdrt)\\b`,
		'\\b(?:catur|game|film|novel|drakor|mimpi)\\b'
	)
];
