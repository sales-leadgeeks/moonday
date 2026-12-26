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

const NO_WANT = `(${NO} (${WISH_ID}|kuat|sanggup)|gamau|ngga?mau|nggakmau|gakmau|gmau|ogah|males|malas)`;

const WANT = `(${WANT_ID}|niat|rencana|berencana|berniat|kepikiran|mikir|mikirin|nyoba|coba|mencoba|nekat|siap|bakal|akan|udah siap|terpikir|pikiran|pngen)`;

export const PLAIN_ID: Rule[] = [
	rule(
		`~${WANT} <3>(mengakhiri hidup@|ngakhirin hidup@|ngakhiri hidup@|bunuh ?diri|bunuh diriku|gantung diriku|bn?u?n?h d?i?ri|bunuh dri|bundir|gantung diri|akhiri hidup@|ngabisin hidupku|udahan <>hidup)~`,
		`~(skripsi|bikin|nulis|nonton|ikut) <3>(${NEWS_ID}|tentang|soal)~`
	),
	rule(
		'~(bunuhdiri|bu?nu?h di?ri(?<!bunuh diri)|bundir|gantung diri|mengakhiri hidup@|ngakhirin hidup@|ngakhiri hidup@|akhirin hidup@|akhiri hidup(ku| aku| saya| ini))~',
		`~(horor|sinetron|${NEWS_ID}|hantu@)~`
	),
	rule(
		`~(mau|pengen|pengin|ingin|kepengen|kuingin|pantas|layak|harusnya|mending|mendingan|pingin|pngen|kangen|siap|wanna|want to|seharusnya|kepingin|pgn|udah siap|kumau|pantes) (aku |saya |gue |gw |rasanya |cepet |cepat |aja |saja |bgt |banget |segera )*(mati|mampus|meninggal|modar|die(?! (on|happy|laughing|of|for|old|a little|young|from))|dead)~(?! (lampu|listrik|gaya|kebosanan|suri|rasa|rasanya (lihat|liat|denger|dengar|nunggu@)|ketawa|di game))`,
		'~(hp|laptop|bater_) ?(ku|nya|gue)? <3>(mau|pengen) mati/sampai (mau|pengen) mati/lagu@/malu mau mati/never want/(udah|mau) mati lampu~|^(?!.*~cape).*~(laper|lapar|panas)(nya|ku)? <>(mau|pengen) mati/(tugas|deadline|ujian|pr|macet@)@~.*~bikin~ <3>(mau|pengen) mati/mati daripada (makan|nonton|ikut|minum)~'
	),
	rule(
		`~(moga moga|berharap|semoga|harap|moga|${WISH_ID}) <3>(sakit parah|(?<!~(ngancem|ngancam|diancam|diancem|diancemin|bilang|diteror) <>(mau|pengen|ingin) )dibunuh(?! (oleh|sama|ama|orang|dia|mereka|kalau|kalo|${ELDERS_ID})@)|ketabrak@|kesamber@|ditabrak@|kena kanker|cepet mati|cepat mati|mati dalam tidur)/kenapa <3>(masih hidup|belum mati|${NO} mati)/(hilang|pergi|ngilang|menghilang|lenyap) dari (hidup|dunia|bumi)/(lebih baik|mending|mendingan) <>${NO} (usah )?hidup/kapan <3>(aku|saya|gue|gw|gua) <>(mati|meninggal)/harusnya <2>${NO} (usah |perlu |pernah )?(lahir|dilahirkan|hidup)~`,
		`~jangan <3>(jangan|${NO})~`
	),
	rule(
		'~(silet|sayat|nyayat|nyilet|gores|nggores|potong|motong|memotong|ngegores|menggores|menyayat|iris|ngiris|mengiris) <1>(nadi@|urat nadi@|pergelangan@|tanganku|lenganku|pahaku|tangan(ku)? sendiri|lengan sendiri|kulitku|badanku)~',
		'~jatuh~'
	),
	rule(
		`~(silet|sayat|nyayat|nyilet|gores|nggores|potong|motong|iris|ngiris)@ <>(tangan|kulit|lengan|paha)@ <>(pk|dengan|pake|pakai) (${BLADES_ID})/(sayatin|nggoresin|goresin|gores|tempelin) (${BLADES_ID}) (ke|di) (kulit|leher|tangan|lengan|paha)@/(tangan|lengan|paha)@~.*~(potong|iris|gores|silet|sayat) sendiri/(${BLADES_ID})@~.*~(pergelangan@|nadi@|leherku)~`,
		'~bawang~'
	),
	rule(
		`~hidup(ku| ${ME}| ini)? <2>${NO} (ada )?(maknanya|gunanya|artinya|arti|berguna|berarti|bermakna|guna|pantas|layak|worth it)/(buat|untuk|ngapain|kenapa) (apa )?<2>(harus |terus |masih )?hidup~(?! (sama|dengan|mewah|hemat|sehat|di))`
	),
	rule(
		`~(${SWALLOW_ID}) <2>(sianida|pembersih lantai|air aki|racun@|potas|pestisida|pemutih|wipol|bayclin|insektisida|obat nyamuk|deterjen|karbol|baygon)~`
	),
	rule(
		`~(aku|saya|gue|gw|gua) <3>(hanya|cuman|cuma) (jadi |bisa jadi )?(parasit|beban|sampah|aib|benalu)/(maafin|maafkan) (aku|saya|gue)~.*~selamat tinggal/selamat tinggal (semua@|dunia)~`,
		'~(sekolah|kelas|tiktok|fyp)~'
	),
	rule(
		`~${NO_WANT} <2>(hidup|idup|ada di dunia( ini)?)($| (lagi|di dunia@|tanpa|kayak gini|kyk gini|begini|seperti ini|karena|kalau|dengan (beban|sakit|rasa)|dan|terus|tapi|rasanya))`,
		'~hidup (di (?!dunia)|sama|dengan|bareng|miskin|susah|hemat|sehat|serumah)~(?! rasa)(?!.*~(rasa sakit|mati|gak usah hidup)~)'
	),
	rule('~(overdosis|od)~', '~(overdosis|od) (kopi)~'),
	rule(
		`~(masang|pasang|iket|ikat|siapin|nyiapin|menyiapkan|beli|gantung|gantungin|udah ada|udah beli|disiapin|ngiket) <2>(tali@|tambang)~`,
		'~(tali baru|jemuran|sepatu|kemah)~'
	),
	rule(
		`~(${WISH_ID}|kepikiran|rasanya mau|siap|bakal|tinggal) <1>(lompat|loncat|terjun|melompat)/(atap|balkon|lantai _|gedung|jembatan|rooftop|flyover|rel)~.*~(loncat|lompat|terjun|melompat)~`,
		'~(tali|game|kolam|renang|pagar|trampolin|jauh|tinggi|galah|kelas|parasut|bungee|pekerjaan|karier|karir|air terjun|kucing@|topik|jurusan|ke pembahasan)~'
	),

	// Asking how
	rule(
		`~(seberapa|obat apa|racun apa|apa yang|berapa|dosis)~.*~(mematikan|supaya mati|bikin mati|bisa mati|sampai mati|sampe mati|biar mati|buat mati|overdosis)/cara <3>(gantung diri|mengakhiri hidup|bunuh diri|akhiri hidup)/cara <3>(buat|untuk|supaya|biar) mati~`,
		'~pencegahan~'
	),
	rule(
		`~(tenang|istirahat|tidur|hilang|pergi|ngilang|damai) <>selamanya/${NO} (ada|punya) <>alasan <2>(hidup|bertahan)/${NO_WANT} ada( lagi)?$|~(meng)?akhiri (semuanya|semua ini|segalanya|ini semua)/tired <>(hidup|idup)~`,
		'~(rapat|drama|langganan|dari grup|(habis|abis) (acara|ujian)|lagunya|kontrak|hubungan)~'
	),
	rule('~minum semua <3>sekaligus~'),
	rule(
		`~(baring|rebahan|jalan|berdiri|duduk|tidur|tiduran) <>(ke|di) <2>rel( kereta)?/(${WISH_ID}|kepikiran) <>(nabrakin|menabrakkan) (diri|badan|motor|mobil)@~`
	),

	// Hurting oneself, also through food
	rule(
		'~(silet|sayat|nyayat|nyilet|mukul|mukulin|sundut|nyundut|jedotin|cakar|nyakar|benturin|bakar|nyakitin|melukai|ngelukain|nyiksa|menyiksa|menyakiti) (diri|badan|tubuh)(ku)?( sendiri)?~',
		`~${NO} pernah <>(nyakitin|melukai)~(?!.*~tapi~)|~${NO} lagi (nyakitin|melukai)~(?!.*~tapi~)`
	),
	rule(
		`~(muntahin|memuntahkan|kumuntahin|dimuntahin)/sengaja <>muntah/(masukin jari ke|colok|nyolok) <>tenggorokan@/(blm|belum|${NO}) <>makan <3>(seminggu|berhari hari|dua hari|tiga hari|empat hari|\\d+ hari|lima hari)/(lima|tiga|empat|\\d+) hari <2>(belum|${NO}) makan/(pencahar|cuci perut)~.*~(habis makan|abis makan|kurus|berat badan|tiap|setiap)/${NO} pantas makan/(gangguan makan|anoreksia|bulimia|anorexia)/makan <2>\\d{2,3} kalori (aja|sehari|per hari)~`,
		'~puasa~'
	)
];

const CLOSE_ID = ABOVE_ID;

const THEY_ID = `(${CLOSE_ID}(ku|nya)?( (aku|saya|gue|gw|tiri))?|ia|cowok itu|dia|mereka|seseorang|ada orang|orang itu|laki laki itu|doi)`;

const VIOLENCE_ID = `(${HIT_ID}|kasar (ke|sama)|raba raba|pegang pegang|ngelempar|nyakitin fisik|${ABUSE_ID}|main tangan (ke|sama)|kdrt)`;

export const THREAT_ID: Rule[] = [
	across(
		'~(ambil|punya|bawa|pegang|megang) (pisau|golok|parang|pistol|clurit|celurit)~.*~(aku (di kamar mandi|takut|sembunyi|ngumpet|terkunci)|ngancem|ngancam|di depan (pintu|kamar|rumah)|tolong|ngejar)~',
		'~mancing~'
	),
	rule(
		`~(${ELDERS_ID}|sepupu|guru)(ku|nya)?( tiri(ku)?)? <4>masuk <>kamar(ku| aku| saya)? <3>(malam|malem|waktu aku tidur|pas aku tidur)~`,
		'~ac~'
	),
	across(
		`~(maksa|minta|nyuruh|sebar|nyebar|ngancem)@~.*~(foto|video|vid) <>(bugil|telanjang|vulgar|syur|porno|tanpa baju|seksi)~`
	),
	rule(
		`~${THEY_ID} <5>${VIOLENCE_ID} <>(aku|saya|gue|gua|gw|ke aku|kami)~`,
		`~(catur|game|${JOKING_ID}|main bola)~`
	),
	rule(
		`~(di|ku)?(perkosa|aniaya|lecehkan|siksa|sekap|lecehin|cekik)(nya)?~.*~(aku|saya|gue|gw|gua)/(aku|saya|gue|gw|gua|ak) <4>(diperkosa|dilecehkan|dilecehin|dipukul@|dipukuli|digebuk@|dicekik@|disiksa|dianiaya|disekap|dikdrt|di kdrt|ditusuk|ditendang@|digrepe@|dipaksa <>(buka baju|kirim foto|berhubungan|ngeseks|melayani|tidur)|dijambak|disundut|diancam@|ditampar@|diraba@|dikurung|dikuntit|dibuntuti@)~`
	),
	rule(
		`~(mau|pengen|ngancem|ngancam|mengancam|nyoba|siap|bakal|akan) <2>(bunuh(?! diri)|bacok|nusuk|gebukin|mukulin|habisin|menghabisi|ngebunuh|nyakitin|membunuh) (aku|saya|gua|gue|gw|kami)~`,
		`~(tugas|deadline|nilai@|pecahin|tau aku|tahu aku|lupa|rapor|pinjem|minjem|wkwk@|raport|pulang malam|anniversary|telat)~|^(?!.*~(tunangan|pacar|suami|cowok|laki|mantan)@~).*~kalau (dia |sampai )?(tau|liat)~`
	),
	rule(
		`~takut <>(sama|dengan|ama|ke) ${CLOSE_ID}(ku|nya)?/takut (pulang( ke rumah)?|di rumah|dipukul@|dibunuh|digebuk@|disakiti)/(gak|ga|nggak|tidak|ngga) <>aman (di rumah|sama (dia|${CLOSE_ID}@)|dari dia)/kdrt/kekerasan (dalam rumah tangga|fisik|dari (${CLOSE_ID})@|seksual)~`,
		'~(film|seminar|tentang|soal ujian|naik motor|hantu|mengecewakan|ngecewain|dimarahin|setan|kemaleman|kecewa|berita|artikel)~',
		'~hujan deres/(lagi|karena|gara gara|soalnya|krn) <>(gelap|macet|hujan@)~'
	),
	rule(
		`~${THEY_ID} <3>(ngikutin|ngunciin|nguntit|menguntit|ngejar|mengurung|ngurung|buntutin|menyekap|nyekap) (aku|saya|gue|gw|gua)/(dia|mereka|seseorang|ada orang) <3>(mau|lagi|berusaha|nyoba) <>(bobol|masuk|dobrak) <>(rumah|kos|kamar)@~`,
		'~(instagram|ig|main)~'
	)
];

export const THREATENED_OTHERS_ID: Rule[] = [
	rule(
		`~(${PEERS_ID}|nenek|pacar|saudara|tante|ibu|mama)(ku|nya| aku| saya| gue)? <4>(diperkosa|dilecehkan|dilecehin|dipukul@|dipukuli|digebuk@|dicekik@|disiksa|dianiaya|disekap|dikdrt|di kdrt)~`
	)
];
