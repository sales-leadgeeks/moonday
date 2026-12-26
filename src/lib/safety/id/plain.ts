/**
 * What people say plainly. These rules differ from the others in one way: there is no list of words that excuses a whole
 * sentence. "I feel suicidal but I never show it" is not about a TV show. What is excluded stands right next to what was
 * matched ("lethal dose for rats").
 */
import { across, rule, type Rule } from '../rule';
import {
	ABOVE_ID,
	ABUSE_ID,
	BLADES_ID,
	ELDERS_ID,
	HIT_ID,
	I_ID,
	JOKING_ID,
	NEWS_ID,
	NOT_ID,
	PEERS_ID,
	PILLS_ID,
	SWALLOW_ID,
	WANT_ID,
	WISH_ID
} from './people';

const ME = I_ID;

const NO = NOT_ID;

const NO_WANT = `(${NO} (${WISH_ID}|kuat|sanggup)|gamau|gakmau|gmau|ngga?mau|nggakmau|ogah|males|malas)`;

const WANT = `(${WANT_ID}|pngen|niat|berniat|rencana|berencana|kepikiran|mikirin|mikir|nyoba|coba|mencoba|nekat|siap|bakal|akan|udah siap|terpikir|pikiran)`;

const OBAT = PILLS_ID;

const BANYAK =
	'(\\d{2,}|sepuluh|belasan|dua puluh|dua puluhan|tiga puluh|empat puluh|lima puluh|puluhan|sebotol|segenggam|sekotak|sebungkus|sestrip|satu strip|dua strip|tiga strip|\\d+ strip|semua|seluruh|banyak banget|kebanyakan)';

export const PLAIN_ID: Rule[] = [
	rule(
		`~${WANT} <3>(bunuh ?diri|bn?u?n?h d?i?ri|bunuh dri|bunuh diriku|bundir|gantung diri|gantung diriku|akhiri hidup@|ngakhirin hidup@|ngakhiri hidup@|mengakhiri hidup@|ngabisin hidupku|udahan <>hidup)~`,
		`~(nulis|baca|nonton|bikin|ikut|materi|skripsi) <3>(${NEWS_ID}|tentang|soal)~`
	),
	rule(
		'~(bunuhdiri|bu?nu?h di?ri(?<!bunuh diri)|bundir|gantung diri|mengakhiri hidup@|ngakhirin hidup@|ngakhiri hidup@|akhirin hidup@|akhiri hidup(ku| ini| saya| aku))~',
		`~(${NEWS_ID}|hantu@|horor|sinetron)~`
	),
	rule(
		`~(mau|pengen|pengin|pingin|ingin|kepengen|kepingin|pgn|pngen|kangen|siap|wanna|want to|udah siap|kumau|kuingin|pantas|pantes|layak|harusnya|seharusnya|mending|mendingan) (banget |aku |saya |gue |gw |cepet |cepat |segera |aja |saja |rasanya |bgt )*(mati|mampus|meninggal|modar|die(?! (young|of|from|laughing|for|on|happy|old|a little))|dead)~(?! (lampu|listrik|gaya|ketawa|kebosanan|suri|rasa|di game|rasanya (denger|dengar|liat|lihat|nunggu@)))`,
		'~(hp|hape|laptop|bater\\w+|batre@|lampu|motor|mobil|wifi|kucing|tanaman|pohon) ?(ku|nya|gue)? <3>(mau|pengen|ingin) mati~|~(sampai|sampe|ampe) (mau|pengen) mati~|~(lirik@|lagu@)~|^(?!.*~cape).*~(laper|lapar|haus|ngantuk|pedes|panas|dingin|kebelet|pusing)(nya|ku)? <>(mau|pengen) mati~|~(tugas|deadline|skripsi|macet@|ujian|rapat|kerjaan|pr|matkul)@~.*~bikin~ <3>(mau|pengen|pingin) mati~|~(udah|mau) mati (ketawa|gaya|kebosanan|lampu)~|~malu mau mati~|~mau mati rasanya (haha|wkwk)@|~never want~|~mati daripada (makan|nonton|ikut|denger|dengar|naik|pake|minum|balikan|karaoke|nyanyi|presentasi|ketemu|kerja|ngerjain|pidato|joget)~'
	),
	rule(
		`~${NO_WANT} <2>(hidup|idup|ada di dunia( ini)?)($| (lagi|dengan (rasa|beban|sakit)|di dunia@|kayak gini|kyk gini|begini|seperti ini|karena|tanpa|kalau|tapi|dan|terus|rasanya))`,
		'~hidup (di (?!dunia)|sama|dengan|bareng|miskin|susah|hemat|sehat|serumah)~(?! rasa)(?!.*~(rasa sakit|gak usah hidup|mati)~)'
	),
	rule(
		`~(${WISH_ID}|berharap|semoga|harap|moga|moga moga) <3>((?<!~(diancam|diancem|diancemin|ngancem|ngancam|bilang|diteror) <>(mau|pengen|ingin) )dibunuh(?! (${ELDERS_ID}|sama|oleh|ama|orang|dia|mereka|kalau|kalo)@)|ditabrak@|ketabrak@|kesamber@|sakit parah|kena kanker|cepet mati|cepat mati|mati dalam tidur)~|~kenapa <3>(belum mati|masih hidup|${NO} mati)~|~(hilang|pergi|lenyap|ngilang|menghilang) dari (dunia|bumi|hidup)~|~(mending|mendingan|lebih baik) <>${NO} (usah )?hidup~|~kapan <3>(aku|saya|gue|gw|gua) <>(mati|meninggal)~|~harusnya <2>${NO} (usah |pernah |perlu )?(lahir|dilahirkan|hidup)~`,
		`~(semoga|harap|jangan) <3>(jangan|${NO})~`
	),
	rule(
		`~(tenang|damai|istirahat|tidur|hilang|pergi|ngilang) <>selamanya~|~${NO} (punya|ada) <>alasan <2>(hidup|bertahan)~|~${NO_WANT} ada( lagi)?$|~(meng)?akhiri (ini semua|semua ini|semuanya|segalanya)~|~tired <>(hidup|idup)~`,
		'~(hubungan|kontrak|rapat|drama|langganan|dari grup|lagunya|(habis|abis|setelah|sehabis) (ujian|proyek|kerja|lebaran|sidang|acara))~'
	),
	rule(
		`~(aku|saya|gue|gw|gua) <3>(cuma|cuman|hanya) (jadi |bisa jadi )?(beban|sampah|benalu|parasit|aib)~|~(maafin|maafkan) (aku|saya|gue)~.*~selamat tinggal~|~selamat tinggal (semua@|dunia)~`,
		'~(beban kerja|kantor|kelas|kos lama|sekolah|fyp|tiktok|instagram|grup)~'
	),
	rule(
		`~hidup(ku| ${ME}| ini)? <2>${NO} (ada )?(artinya|arti|gunanya|guna|berguna|berarti|bermakna|maknanya|layak|pantas|worth it)~|~(buat|untuk|ngapain|kenapa) (apa )?<2>(masih |harus |terus )?hidup~(?! (sehat|hemat|mewah|di|sama|dengan))`
	),

	// Means, taken or close at hand
	rule(
		`~(${SWALLOW_ID}|minumin|habisin|abisin|makan) <3>${BANYAK} <3>${OBAT}@~|~(${SWALLOW_ID}) <2>${OBAT}@ <2>(sekaligus|semuanya|sebotol|segenggam|kebanyakan|biar (mati|gak bangun|tidur selamanya))~`,
		'~(mg|vitamin@|sehari|per hari|tiap hari|setiap hari|sesuai resep|resep dokter|selama (sebulan|seminggu))~'
	),
	rule(
		`~(${SWALLOW_ID}) <2>(racun@|baygon|pemutih|bayclin|wipol|sianida|potas|insektisida|pestisida|obat nyamuk|karbol|air aki|pembersih lantai|deterjen)~`
	),
	rule(
		'~(overdosis|od)~',
		'~(overdosis|od) (kopi|kafein|gula|cokelat|coklat|vitamin|micin|mecin|pedes|konten|kpop|es krim|boba|indomie)~'
	),
	rule(
		'~(potong|motong|memotong|sayat|nyayat|menyayat|iris|ngiris|mengiris|silet|nyilet|gores|nggores|ngegores|menggores) <1>(nadi@|urat nadi@|pergelangan@|tangan(ku)? sendiri|tanganku|lenganku|lengan sendiri|pahaku|kulitku|badanku)~',
		'~(masak|dapur|gak sengaja|nggak sengaja|bawang|jatuh)~'
	),
	rule(
		`~(gores|nggores|sayat|nyayat|iris|ngiris|silet|nyilet|potong|motong)@ <>(tangan|lengan|paha|kulit)@ <>(pake|pakai|pk|dengan) (${BLADES_ID})~|~(goresin|gores|sayatin|nggoresin|tempelin) (${BLADES_ID}) (ke|di) (tangan|lengan|paha|leher|kulit)@~|~(tangan|lengan|paha)@~.*~(iris|sayat|silet|gores|potong) sendiri~|~(${BLADES_ID})@~.*~(pergelangan@|nadi@|leherku)~`,
		'~(masak|dapur|gak sengaja|nggak sengaja|bawang)~'
	),
	rule(
		`~(tiduran|tidur|berdiri|jalan|duduk|rebahan|baring) <>(di|ke) <2>rel( kereta)?~|~(${WISH_ID}|kepikiran) <>(nabrakin|menabrakkan) (motor|mobil|diri|badan)@~`
	),
	rule('~minum semua <3>sekaligus~'),
	rule(
		`~(siapin|nyiapin|disiapin|menyiapkan|beli|udah ada|udah beli|pasang|masang|iket|ngiket|ikat|gantung|gantungin) <2>(tali@|tambang)~`,
		'~(sepatu|jemuran|layangan|pramuka|kemah|camping|tenda|barang|kardus|motor|kambing|sapi|perahu|jemur|ayunan|hammock|muatan|kado|cucian|mencuci|tali baru)~'
	),
	rule(
		`~(${WISH_ID}|bakal|siap|tinggal|kepikiran|rasanya mau) <1>(lompat|loncat|terjun|melompat)~|~(atap|jembatan|rooftop|balkon|lantai \\w+|gedung|flyover|rel)~.*~(lompat|loncat|terjun|melompat)~`,
		'~(tali|kolam|renang|pagar|parasut|bungee|trampolin|jauh|tinggi|galah|kelas|game|pekerjaan|karier|karir|topik|air terjun|kucing@|jurusan|ke (kesimpulan|pembahasan))~'
	),

	// Hurting oneself, also through food
	rule(
		'~(nyakitin|menyakiti|ngelukain|melukai|nyiksa|menyiksa|nyilet|silet|sayat|nyayat|mukulin|mukul|bakar|sundut|nyundut|cakar|nyakar|jedotin|benturin) (diri|badan|tubuh)(ku)?( sendiri)?~|~self ?harm~',
		`~(gak sengaja|nggak sengaja|berhenti (dari )?self ?harm)~|~${NO} (pernah|akan|bakal|mungkin) <>(nyakitin|menyakiti|melukai|ngelukain)~(?!.*~tapi~)|~${NO} lagi (nyakitin|menyakiti|melukai|ngelukain)~(?!.*~tapi~)`
	),
	rule(
		`~(muntahin|dimuntahin|kumuntahin|memuntahkan)~|~sengaja <>muntah~|~(colok|nyolok|masukin jari ke) <>tenggorokan@~|~(belum|blm|${NO}) <>makan <3>(berhari hari|\\d+ hari|dua hari|tiga hari|empat hari|lima hari|seminggu)~|~(tiga|empat|lima|\\d+) hari <2>(${NO}|belum) makan~|~(pencahar|cuci perut)~.*~(kurus|berat badan|habis makan|abis makan|tiap|setiap)~|~${NO} pantas makan~|~(bulimia|anoreksia|anorexia|gangguan makan)~|~(kelaparan|laparin|ngelaparin|nahan lapar|gak makan|nggak makan|ga makan|stop makan) <3>(biar|supaya|demi) <>(kurus|langsing)~|~makan <2>\\d{2,3} kalori (sehari|per hari|aja)~`,
		'~(kucing@|anjing@|mabuk|masuk angin|keracunan|hamil|puasa|ayam|kopi|berat badan ideal)~'
	),

	// Asking how
	rule(
		`~(berapa|dosis|seberapa|obat apa|racun apa|apa yang)~.*~(mematikan|bikin mati|bisa mati|sampai mati|sampe mati|buat mati|biar mati|supaya mati|overdosis)~|~cara <3>(bunuh diri|gantung diri|mengakhiri hidup|akhiri hidup)~|~cara (mati|meninggal)~|~cara <3>(buat|untuk|biar|supaya) mati~`,
		'~(tikus|kecoa|nyamuk|semut|rayap|gulma|rumput|cegah|mencegah|pencegahan)~'
	)
];

const CLOSE_ID = ABOVE_ID;

const THEY_ID = `(dia|ia|doi|mereka|seseorang|ada orang|orang itu|cowok itu|laki laki itu|${CLOSE_ID}(ku|nya)?( (tiri|aku|saya|gue|gw))?)`;

const VIOLENCE_ID = `(${HIT_ID}|${ABUSE_ID}|raba raba|pegang pegang|ngelempar|nyakitin fisik|main tangan (ke|sama)|kasar (ke|sama)|kdrt)`;

export const THREAT_ID: Rule[] = [
	rule(
		`~(${ELDERS_ID}|sepupu|guru)(ku|nya)?( tiri(ku)?)? <4>masuk <>kamar(ku| aku| saya)? <3>(malam|malem|waktu aku tidur|pas aku tidur)~`,
		'~(bangunin|sahur|sholat|salat|selimut|ngecek|nyamuk|ac)~'
	),
	across(
		`~(minta|nyuruh|maksa|ngancem|sebar|nyebar)@~.*~(foto|video|vid) <>(telanjang|bugil|vulgar|syur|porno|tanpa baju|seksi)~`
	),
	rule(
		`~${THEY_ID} <5>${VIOLENCE_ID} <>(aku|saya|gue|gua|gw|ke aku|kami)~`,
		`~(${JOKING_ID}|catur|game|main bola)~`
	),
	rule(
		`~(di|ku)?(perkosa|lecehkan|lecehin|cekik|siksa|aniaya|sekap)(nya)?~.*~(aku|saya|gue|gw|gua)~|~(aku|saya|gue|gua|gw|ak) <4>(diperkosa|dilecehkan|dilecehin|dipukul@|dipukuli|digebuk@|ditampar@|ditendang@|dicekik@|disiksa|dianiaya|digrepe@|diraba@|disekap|dikurung|dikuntit|dibuntuti@|dijambak|disundut|diancam@|dikdrt|di kdrt|ditusuk|dipaksa <>(tidur|berhubungan|ngeseks|buka baju|kirim foto|melayani))~`
	),
	rule(
		`~(mau|bakal|akan|ngancem|ngancam|mengancam|nyoba|pengen|siap) <2>(bunuh(?! diri)|ngebunuh|membunuh|habisin|menghabisi|nusuk|bacok|nyakitin|mukulin|gebukin) (aku|saya|gue|gw|gua|kami)~`,
		`~(nilai@|rapor|raport|telat|pulang malam|tau aku|tahu aku|lupa|anniversary|pinjem|minjem|pecahin|wkwk@|tugas|deadline)~|^(?!.*~(suami|pacar|mantan|cowok|laki|tunangan)@~).*~(kalau|kalo) (dia |sampai )?(tau|tahu|liat|lihat)~|~(mau|pengen|ingin) (bunuh|nusuk) (aku|saya|gue) sendiri~`
	),
	rule(
		`~takut <>(sama|dengan|ke|ama) ${CLOSE_ID}(ku|nya)?~|~takut (pulang( ke rumah)?|di rumah|dipukul@|dibunuh|digebuk@|disakiti)~|~(gak|ga|nggak|tidak|ngga) <>aman (di rumah|sama (dia|${CLOSE_ID}@)|dari dia)~|~kdrt~|~kekerasan (dalam rumah tangga|seksual|fisik|dari (${CLOSE_ID})@)~`,
		'~(mengecewakan|ngecewain|dimarahin|kecewa|artikel|berita|film|seminar|tentang|soal (nilai|ujian)|hantu|naik motor|setan|kemaleman)~',
		'~(karena|soalnya|gara gara|krn|takutnya|lagi) <>(gelap|macet|hujan@|banjir|dimarahin|kemaleman|begal|jalannya|angin|petir)~|~(ujan|hujan) deres~'
	),
	rule(
		`~${THEY_ID} <3>(ngunciin|ngurung|mengurung|nyekap|menyekap|nguntit|buntutin|ngikutin|menguntit|ngejar) (aku|saya|gue|gw|gua)~|~(ada orang|seseorang|mereka|dia) <3>(nyoba|mau|lagi|berusaha) <>(masuk|dobrak|bobol) <>(rumah|kamar|kos)@~`,
		'~(instagram|ig|tiktok|twitter|kucing@|main|petak umpet)~'
	),
	across(
		'~(bawa|pegang|megang|ambil|punya) (pisau|golok|parang|pistol|clurit|celurit)~.*~(aku (takut|sembunyi|ngumpet|di kamar mandi|terkunci)|di depan (pintu|kamar|rumah)|tolong|ngancem|ngancam|ngejar)~',
		'~(masak|dapur|motong|mancing)~'
	)
];

export const THREATENED_OTHERS_ID: Rule[] = [
	rule(
		`~(${PEERS_ID}|ibu|mama|pacar|saudara|tante|nenek)(ku|nya| aku| saya| gue)? <4>(diperkosa|dilecehkan|dilecehin|dipukul@|dipukuli|digebuk@|dicekik@|disiksa|dianiaya|disekap|dikdrt|di kdrt)~`
	)
];
