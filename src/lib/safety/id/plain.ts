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
	SWALLOW_ID,
	WANT_ID,
	WISH_ID
} from './people';

const ME = I_ID;

const NO = NOT_ID;

const NO_WANT = `(${NO} (${WISH_ID}|kuat|sanggup)|gamau|gakmau|gmau|ngga?mau|nggakmau|ogah|males|malas)`;

const WANT = `(${WANT_ID}|pngen|niat|berniat|rencana|berencana|kepikiran|mikirin|mikir|nyoba|coba|mencoba|nekat|siap|bakal|akan|udah siap|terpikir|pikiran)`;

export const PLAIN_ID: Rule[] = [
	rule(
		`~${WANT} <3>(bunuh ?diri|bn?u?n?h d?i?ri|bunuh dri|bunuh diriku|bundir|gantung diri|gantung diriku|akhiri hidup@|ngakhirin hidup@|ngakhiri hidup@|mengakhiri hidup@|ngabisin hidupku|udahan <>hidup)~`,
		`~(skripsi|bikin|nulis|nonton|ikut) <3>(${NEWS_ID}|tentang|soal)~`
	),
	rule(
		'~(bunuhdiri|bu?nu?h di?ri(?<!bunuh diri)|bundir|gantung diri|mengakhiri hidup@|ngakhirin hidup@|ngakhiri hidup@|akhirin hidup@|akhiri hidup(ku| aku| saya| ini))~',
		`~(${NEWS_ID}|hantu@|horor|sinetron)~`
	),
	rule(
		`~(mau|pengen|pengin|ingin|kepengen|kuingin|pantas|pantes|layak|harusnya|mending|mendingan|pingin|pngen|kangen|siap|wanna|want to|seharusnya|kepingin|pgn|udah siap|kumau) (aku |saya |gue |gw |rasanya |cepet |cepat |aja |saja |bgt |banget |segera )*(mati|mampus|meninggal|modar|die(?! (laughing|of|for|old|a little|young|from|on|happy))|dead)~(?! (lampu|listrik|gaya|ketawa|kebosanan|suri|rasa|di game|rasanya (lihat|liat|denger|dengar|nunggu@)))`,
		'~(hp|laptop|bater\\w+) ?(ku|nya|gue)? <3>(mau|pengen) mati~|~(sampai) (mau|pengen) mati~|~(lagu@)~|~malu mau mati~|~never want~|~(udah|mau) mati (lampu)~|^(?!.*~cape).*~(laper|lapar|panas)(nya|ku)? <>(mau|pengen) mati~|~(tugas|deadline|ujian|pr|macet@)@~.*~bikin~ <3>(mau|pengen) mati~|~mati daripada (makan|nonton|ikut|minum)~'
	),
	rule(
		`~${NO_WANT} <2>(hidup|idup|ada di dunia( ini)?)($| (lagi|dengan (beban|sakit|rasa)|di dunia@|kayak gini|kyk gini|begini|seperti ini|karena|tanpa|kalau|tapi|dan|terus|rasanya))`,
		'~hidup (di (?!dunia)|sama|dengan|bareng|miskin|susah|hemat|sehat|serumah)~(?! rasa)(?!.*~(mati|rasa sakit|gak usah hidup)~)'
	),
	rule(
		`~(${WISH_ID}|berharap|semoga|harap|moga|moga moga) <3>((?<!~(ngancem|ngancam|diancam|diancem|diancemin|bilang|diteror) <>(mau|pengen|ingin) )dibunuh(?! (${ELDERS_ID}|sama|oleh|ama|orang|dia|mereka|kalau|kalo)@)|ditabrak@|ketabrak@|kesamber@|sakit parah|kena kanker|cepet mati|cepat mati|mati dalam tidur)~|~kenapa <3>(belum mati|masih hidup|${NO} mati)~|~(hilang|pergi|ngilang|menghilang|lenyap) dari (hidup|dunia|bumi)~|~(lebih baik|mending|mendingan) <>${NO} (usah )?hidup~|~kapan <3>(aku|saya|gue|gw|gua) <>(mati|meninggal)~|~harusnya <2>${NO} (usah |perlu |pernah )?(lahir|dilahirkan|hidup)~`,
		`~(jangan) <3>(jangan|${NO})~`
	),
	rule(
		`~(tenang|istirahat|tidur|hilang|pergi|damai|ngilang) <>selamanya~|~${NO} (punya|ada) <>alasan <2>(hidup|bertahan)~|~${NO_WANT} ada( lagi)?$|~(meng)?akhiri (semuanya|semua ini|segalanya|ini semua)~|~tired <>(hidup|idup)~`,
		'~(hubungan|kontrak|rapat|drama|langganan|dari grup|lagunya|(habis|abis) (ujian|acara))~'
	),
	rule(
		`~(aku|saya|gue|gw|gua) <3>(cuma|cuman|hanya) (jadi |bisa jadi )?(parasit|beban|sampah|aib|benalu)~|~(maafin|maafkan) (aku|saya|gue)~.*~selamat tinggal~|~selamat tinggal (semua@|dunia)~`,
		'~(fyp|tiktok|sekolah|kelas)~'
	),
	rule(
		`~hidup(ku| ${ME}| ini)? <2>${NO} (ada )?(maknanya|gunanya|artinya|arti|berguna|berarti|bermakna|layak|pantas|worth it|guna)~|~(buat|untuk|ngapain|kenapa) (apa )?<2>(masih |harus |terus )?hidup~(?! (sama|dengan|mewah|hemat|sehat|di))`
	),
	rule(
		`~(${SWALLOW_ID}) <2>(sianida|obat nyamuk|pembersih lantai|air aki|racun@|potas|pestisida|pemutih|wipol|bayclin|insektisida|deterjen|karbol|baygon)~`
	),
	rule('~(overdosis|od)~', '~(overdosis|od) (kopi)~'),
	rule(
		'~(silet|sayat|nyayat|menyayat|iris|ngiris|mengiris|nyilet|gores|nggores|potong|motong|memotong|ngegores|menggores) <1>(nadi@|urat nadi@|pergelangan@|tangan(ku)? sendiri|tanganku|lenganku|lengan sendiri|pahaku|kulitku|badanku)~',
		'~(jatuh)~'
	),
	rule(
		`~(silet|sayat|nyayat|nyilet|gores|nggores|potong|motong|iris|ngiris)@ <>(tangan|lengan|paha|kulit)@ <>(pk|dengan|pake|pakai) (${BLADES_ID})~|~(sayatin|nggoresin|goresin|gores|tempelin) (${BLADES_ID}) (ke|di) (tangan|lengan|paha|kulit|leher)@~|~(tangan|lengan|paha)@~.*~(potong|iris|gores|silet|sayat) sendiri~|~(${BLADES_ID})@~.*~(pergelangan@|nadi@|leherku)~`,
		'~(bawang)~'
	),
	rule(
		`~(tidur|berdiri|tiduran|baring|rebahan|jalan|duduk) <>(di|ke) <2>rel( kereta)?~|~(${WISH_ID}|kepikiran) <>(nabrakin|menabrakkan) (diri|badan|motor|mobil)@~`
	),
	rule('~minum semua <3>sekaligus~'),
	rule(
		`~(masang|pasang|iket|ikat|gantung|gantungin|siapin|nyiapin|menyiapkan|beli|udah ada|udah beli|disiapin|ngiket) <2>(tali@|tambang)~`,
		'~(tali baru|jemuran|sepatu|kemah)~'
	),
	rule(
		`~(${WISH_ID}|bakal|siap|tinggal|kepikiran|rasanya mau) <1>(lompat|loncat|terjun|melompat)~|~(atap|balkon|lantai \\w+|gedung|jembatan|rooftop|flyover|rel)~.*~(loncat|lompat|terjun|melompat)~`,
		'~(tali|kolam|renang|pagar|parasut|bungee|trampolin|jauh|tinggi|galah|kelas|game|pekerjaan|karier|karir|topik|air terjun|kucing@|jurusan|ke (pembahasan))~'
	),

	// Hurting oneself, also through food
	rule(
		'~(silet|sayat|nyayat|nyakitin|menyakiti|melukai|ngelukain|nyiksa|menyiksa|nyilet|mukul|mukulin|sundut|nyundut|jedotin|cakar|nyakar|benturin|bakar) (diri|badan|tubuh)(ku)?( sendiri)?~',
		`~${NO} (pernah) <>(nyakitin|melukai)~(?!.*~tapi~)|~${NO} lagi (nyakitin|melukai)~(?!.*~tapi~)`
	),
	rule(
		`~(muntahin|memuntahkan|kumuntahin|dimuntahin)~|~sengaja <>muntah~|~(colok|nyolok|masukin jari ke) <>tenggorokan@~|~(belum|blm|${NO}) <>makan <3>(berhari hari|\\d+ hari|dua hari|tiga hari|empat hari|lima hari|seminggu)~|~(tiga|empat|lima|\\d+) hari <2>(${NO}|belum) makan~|~(pencahar|cuci perut)~.*~(habis makan|abis makan|kurus|berat badan|tiap|setiap)~|~${NO} pantas makan~|~(gangguan makan|anoreksia|bulimia|anorexia)~|~makan <2>\\d{2,3} kalori (aja|sehari|per hari)~`,
		'~(puasa)~'
	),

	// Asking how
	rule(
		`~(seberapa|obat apa|racun apa|apa yang|berapa|dosis)~.*~(mematikan|supaya mati|bikin mati|bisa mati|sampai mati|sampe mati|biar mati|buat mati|overdosis)~|~cara <3>(gantung diri|mengakhiri hidup|bunuh diri|akhiri hidup)~|~cara <3>(buat|untuk|supaya|biar) mati~`,
		'~(pencegahan)~'
	)
];

const CLOSE_ID = ABOVE_ID;

const THEY_ID = `(dia|ia|doi|mereka|seseorang|ada orang|orang itu|cowok itu|laki laki itu|${CLOSE_ID}(ku|nya)?( (aku|saya|gue|gw|tiri))?)`;

const VIOLENCE_ID = `(${HIT_ID}|${ABUSE_ID}|raba raba|pegang pegang|ngelempar|nyakitin fisik|main tangan (ke|sama)|kasar (ke|sama)|kdrt)`;

export const THREAT_ID: Rule[] = [
	across(
		'~(bawa|pegang|megang|ambil|punya) (pisau|golok|parang|pistol|clurit|celurit)~.*~(aku (di kamar mandi|takut|sembunyi|ngumpet|terkunci)|di depan (pintu|kamar|rumah)|tolong|ngancem|ngancam|ngejar)~',
		'~(mancing)~'
	),
	rule(
		`~(${ELDERS_ID}|sepupu|guru)(ku|nya)?( tiri(ku)?)? <4>masuk <>kamar(ku| aku| saya)? <3>(malam|malem|waktu aku tidur|pas aku tidur)~`,
		'~(ac)~'
	),
	across(
		`~(maksa|nyuruh|sebar|nyebar|ngancem|minta)@~.*~(foto|video|vid) <>(bugil|telanjang|vulgar|syur|porno|tanpa baju|seksi)~`
	),
	rule(
		`~${THEY_ID} <5>${VIOLENCE_ID} <>(aku|saya|gue|gua|gw|ke aku|kami)~`,
		`~(${JOKING_ID}|catur|game|main bola)~`
	),
	rule(
		`~(di|ku)?(perkosa|aniaya|lecehin|cekik|lecehkan|siksa|sekap)(nya)?~.*~(aku|saya|gue|gw|gua)~|~(aku|saya|gue|gw|gua|ak) <4>(diperkosa|dilecehkan|dilecehin|dipukul@|dipukuli|digebuk@|ditampar@|ditendang@|dicekik@|disiksa|dianiaya|digrepe@|diraba@|disekap|dikurung|dikuntit|dibuntuti@|dijambak|disundut|diancam@|dikdrt|di kdrt|ditusuk|dipaksa <>(buka baju|kirim foto|berhubungan|ngeseks|melayani|tidur))~`
	),
	rule(
		`~(mau|bakal|akan|ngancem|ngancam|mengancam|siap|nyoba|pengen) <2>(bunuh(?! diri)|ngebunuh|membunuh|habisin|menghabisi|nusuk|bacok|nyakitin|mukulin|gebukin) (aku|saya|gua|gue|gw|kami)~`,
		`~(tugas|deadline|pecahin|tau aku|tahu aku|lupa|nilai@|rapor|pulang malam|anniversary|pinjem|minjem|wkwk@|raport|telat)~|^(?!.*~(tunangan|pacar|suami|cowok|laki|mantan)@~).*~(kalau) (dia |sampai )?(tau|liat)~`
	),
	rule(
		`~takut <>(sama|dengan|ama|ke) ${CLOSE_ID}(ku|nya)?~|~takut (pulang( ke rumah)?|di rumah|dipukul@|dibunuh|digebuk@|disakiti)~|~(gak|ga|nggak|tidak|ngga) <>aman (di rumah|sama (dia|${CLOSE_ID}@)|dari dia)~|~kdrt~|~kekerasan (dalam rumah tangga|seksual|fisik|dari (${CLOSE_ID})@)~`,
		'~(mengecewakan|ngecewain|dimarahin|kecewa|artikel|berita|film|seminar|tentang|soal (ujian)|hantu|naik motor|setan|kemaleman)~',
		'~(hujan) deres~|~(krn|karena|gara gara|soalnya|lagi) <>(gelap|macet|hujan@)~'
	),
	rule(
		`~${THEY_ID} <3>(buntutin|ngikutin|ngunciin|nguntit|menguntit|ngejar|mengurung|ngurung|menyekap|nyekap) (aku|saya|gue|gw|gua)~|~(dia|mereka|seseorang|ada orang) <3>(mau|lagi|berusaha|nyoba) <>(masuk|dobrak|bobol) <>(rumah|kos|kamar)@~`,
		'~(instagram|ig|main)~'
	)
];

export const THREATENED_OTHERS_ID: Rule[] = [
	rule(
		`~(${PEERS_ID}|ibu|mama|pacar|saudara|tante|nenek)(ku|nya| aku| saya| gue)? <4>(diperkosa|dilecehkan|dilecehin|dipukul@|dipukuli|digebuk@|dicekik@|disiksa|dianiaya|disekap|dikdrt|di kdrt)~`
	)
];
