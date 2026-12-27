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
	PEERS_ID,
	SWALLOW_ID,
	WANT_ID,
	WISH_ID
} from './people';

const ME = I_ID;

const NO_WANT = `(males|gak (${WISH_ID}|kuat|sanggup)|ogah|malas)`;

const WANT = `(${WANT_ID}|niat|rencana|berencana|berniat|nyoba|mikir|coba|mencoba|mikirin|nekat|siap|bakal|akan|sudah siap|terpikir|pikiran|pengen|kepikiran)`;

export const PLAIN_ID: Rule[] = [
	rule(
		`~${WANT} <3>(ngakhiri hidup@|bunuh ?diri|bunuh diriku|gantung diriku|bn?u?n?h d?i?ri|bunuh dri|bundir|gantung diri|mengakhiri hidup@|ngakhirin hidup@|akhiri hidup@|ngabisin hidupku|udahan <>hidup)~`,
		`~(skripsi|bikin|nulis|nonton|ikut) <3>(${NEWS_ID}|tentang|soal)~`
	),
	rule(
		'~(bu?nu?h di?ri(?<!bunuh diri)|bundir|gantung diri|mengakhiri hidup@|ngakhirin hidup@|bunuhdiri|ngakhiri hidup@|akhirin hidup@|akhiri hidup(ku| aku| ini))~',
		`~(horor|sinetron|${NEWS_ID}|hantu@)~`
	),
	rule(
		`~(mau|pengen|kuingin|sudah siap|kumau|pantes|harusnya|mending|mendingan|kangen|siap|seharusnya|want to|pantas|layak) (aja |saja |aku |banget |segera |cepet |rasanya |cepat )*(mati|meninggal|modar|mampus|die(?! (on|happy|laughing|of|for|old|a little|young|from))|dead)~(?! (lampu|listrik|gaya|kebosanan|suri|rasa|rasanya (lihat|denger|dengar|nunggu@)|ketawa|di game))`,
		'~(hp|laptop|bater_) ?(ku|nya|aku)? <3>(mau|pengen) mati/sampai (mau|pengen) mati/lagu@/malu mau mati/never want/(mau|sudah) mati lampu~|^(?!.*~capek).*~(lapar|panas)(nya|ku)? <>(mau|pengen) mati/(tugas|deadline|ujian|pr|macet@)@~.*~bikin~ <3>(mau|pengen) mati/mati daripada (makan|nonton|ikut|minum)~'
	),
	rule(
		`~(moga moga|berharap|semoga|harap|moga|${WISH_ID}) <3>(sakit parah|(?<!~(ngancem|diancem|diancam|diancemin|bilang|diteror) <>(mau|pengen) )dibunuh(?! (sama|orang|dia|mereka|kalau|oleh|${ELDERS_ID})@)|ketabrak@|kesamber@|ditabrak@|kena kanker|cepet mati|cepat mati|mati dalam tidur)/kenapa <3>(masih hidup|belum mati|gak mati)/(hilang|pergi|ngilang|menghilang|lenyap) dari (hidup|dunia|bumi)/(lebih baik|mending|mendingan) <>gak (usah )?hidup/kapan <3>aku <>(mati|meninggal)/harusnya <2>gak (usah |perlu |pernah )?(lahir|dilahirkan|hidup)~`,
		`~jangan <3>(jangan|gak)~`
	),
	rule(
		'~(silet|sayat|nyayat|nyilet|gores|nggores|potong|motong|memotong|ngegores|menggores|menyayat|iris|ngiris|mengiris) <1>(nadi@|pergelangan@|tanganku|urat nadi@|pahaku|lengan sendiri|kulitku|lenganku|tangan(ku)? sendiri|badanku)~',
		'~jatuh~'
	),
	rule(
		`~(silet|sayat|nyayat|nyilet|gores|nggores|potong|motong|iris|ngiris)@ <>(tangan|kulit|lengan|paha)@ <>(pk|dengan|pakai) (${BLADES_ID})/(nggoresin|goresin|sayatin|gores|tempelin) (${BLADES_ID}) (ke|di) (kulit|leher|tangan|lengan|paha)@/(tangan|lengan|paha)@~.*~(potong|iris|gores|silet|sayat) sendiri/(${BLADES_ID})@~.*~(pergelangan@|nadi@|leherku)~`,
		'~bawang~'
	),
	rule(
		`~hidup(ku| ${ME}| ini)? <2>gak (ada )?(maknanya|gunanya|artinya|arti|berguna|berarti|bermakna|guna|pantas|layak|worth it)/(ngapain|buat|untuk|kenapa) (apa )?<2>(harus |terus |masih )?hidup~(?! (sama|dengan|mewah|hemat|sehat|di))`
	),
	rule(
		`~(${SWALLOW_ID}) <2>(deterjen|sianida|pembersih lantai|air aki|racun@|potas|pestisida|pemutih|wipol|bayclin|insektisida|obat nyamuk|karbol|baygon)~`
	),
	rule(
		`~aku <3>cuma (bisa jadi |jadi )?(beban|sampah|aib|parasit|benalu)/(maafin|maafkan) aku~.*~selamat tinggal/selamat tinggal (semua@|dunia)~`,
		'~(sekolah|kelas|tiktok|fyp)~'
	),
	rule(
		`~${NO_WANT} <2>(hidup|ada di dunia( ini)?)($| (lagi|di dunia@|tanpa|terus|tapi|kayak gini|kyk gini|begini|kayak ini|karena|kalau|dan|dengan (beban|sakit|rasa)|rasanya))`,
		'~hidup (di (?!dunia)|sama|dengan|bareng|miskin|susah|hemat|sehat|serumah)~(?! rasa)(?!.*~(rasa sakit|mati|gak usah hidup)~)'
	),
	rule('~(overdosis|od)~', '~(overdosis|od) kopi~'),
	rule(
		`~(masang|pasang|iket|ikat|siapin|nyiapin|menyiapkan|beli|gantung|gantungin|sudah ada|sudah beli|disiapin|ngiket) <2>(tali@|tambang)~`,
		'~(tali baru|jemuran|sepatu|kemah)~'
	),
	rule(
		`~(${WISH_ID}|kepikiran|rasanya mau|siap|bakal|tinggal) <1>(lompat|loncat|terjun|melompat)/(atap|balkon|lantai _|gedung|jembatan|rooftop|flyover|rel)~.*~(loncat|lompat|terjun|melompat)~`,
		'~(tali|kelas|bungee|pekerjaan|game|renang|pagar|kolam|trampolin|jauh|tinggi|karier|karir|kucing@|jurusan)~'
	),

	// Asking how
	rule(
		`~(seberapa|obat apa|racun apa|apa yang|berapa|dosis)~.*~(sampai mati|mematikan|supaya mati|bikin mati|bisa mati|biar mati|buat mati|overdosis)/cara <3>(gantung diri|mengakhiri hidup|bunuh diri|akhiri hidup)/cara <3>(buat|untuk|supaya|biar) mati~`,
		'~pencegahan~'
	),
	rule(
		`~(tenang|istirahat|tidur|hilang|pergi|ngilang|damai) <>selamanya/gak (ada|punya) <>alasan <2>(hidup|bertahan)/${NO_WANT} ada( lagi)?$|~(meng)?akhiri (semuanya|semua ini|segalanya|ini semua)/tired <>hidup~`,
		'~(drama|langganan|dari grup|habis (ujian|acara)|rapat|lagunya|kontrak|hubungan)~'
	),
	rule('~minum semua <3>sekaligus~'),
	rule(
		`~(baring|rebahan|jalan|berdiri|duduk|tidur|tiduran) <>(ke|di) <2>rel( kereta)?/(${WISH_ID}|kepikiran) <>(nabrakin|menabrakkan) (diri|badan|motor|mobil)@~`
	),

	// Hurting oneself, also through food
	rule(
		'~(silet|sayat|nyayat|nyilet|mukul|mukulin|sundut|nyundut|jedotin|cakar|nyakar|benturin|bakar|nyakitin|melukai|ngelukain|nyiksa|menyakiti) (diri|badan|tubuh)(ku)?( sendiri)?~',
		`~gak pernah <>(nyakitin|melukai)~(?!.*~tapi~)|~gak lagi (nyakitin|melukai)~(?!.*~tapi~)`
	),
	rule(
		`~(muntahin|memuntahkan|kumuntahin|dimuntahin)/sengaja <>muntah/(masukin jari ke|colok|nyolok) <>tenggorokan@/(belum|gak) <>makan <3>(seminggu|berhari hari|dua hari|tiga hari|empat hari|\\d+ hari|lima hari)/(lima|tiga|empat|\\d+) hari <2>(belum|gak) makan/(pencahar|cuci perut)~.*~(habis makan|kurus|berat badan|tiap|setiap)/gak pantas makan/(gangguan makan|anoreksia|bulimia|anorexia)/makan <2>\\d{2,3} kalori (aja|sehari|per hari)~`,
		'~puasa~'
	)
];

const CLOSE_ID = ABOVE_ID;

const THEY_ID = `(${CLOSE_ID}(ku|nya)?( (aku|tiri))?|ia|cowok itu|dia|mereka|seseorang|ada orang|orang itu|laki laki itu|doi)`;

const VIOLENCE_ID = `(${HIT_ID}|kasar (ke|sama)|raba raba|pegang pegang|ngelempar|nyakitin fisik|${ABUSE_ID}|main tangan (ke|sama)|kdrt)`;

export const THREAT_ID: Rule[] = [
	across(
		'~(ambil|punya|bawa|pegang|megang) (pisau|golok|parang|pistol|clurit|celurit)~.*~(di depan (pintu|kamar|rumah)|tolong|ngejar|ngancem|aku (takut|sembunyi|ngumpet|terkunci|di kamar mandi))~',
		'~mancing~'
	),
	rule(
		`~(sepupu|guru|${ELDERS_ID})(ku|nya)?( tiri(ku)?)? <4>masuk <>kamar(ku| aku)? <3>(malam|waktu aku tidur|pas aku tidur)~`,
		'~ac~'
	),
	across(
		`~(maksa|minta|nyuruh|sebar|nyebar|ngancem)@~.*~(foto|video|vid) <>(bugil|telanjang|vulgar|syur|porno|tanpa baju|seksi)~`
	),
	rule(
		`~${THEY_ID} <5>${VIOLENCE_ID} <>(ke aku|aku|kami)~`,
		`~(catur|game|${JOKING_ID}|main bola)~`
	),
	rule(
		`~(di|ku)?(perkosa|aniaya|lecehkan|siksa|sekap|lecehin|cekik)(nya)?~.*~aku/aku <4>(diperkosa|dilecehkan|dilecehin|dipukul@|dipukuli|digebuk@|dicekik@|disiksa|dianiaya|disekap|dikdrt|di kdrt|disundut|diancam@|ditampar@|ditusuk|dijambak|diraba@|dikurung|dikuntit|dibuntuti@|ditendang@|digrepe@|dipaksa <>(buka baju|kirim foto|berhubungan|ngeseks|melayani|tidur))~`
	),
	rule(
		`~(mau|pengen|ngancem|akan|nyoba|siap|bakal) <2>(nyakitin|bunuh(?! diri)|bacok|nusuk|gebukin|mukulin|habisin|menghabisi|bunuh) (aku|kami)~`,
		`~(tugas|deadline|nilai@|tau aku|tahu aku|lupa|rapor|wkwk@|pulang malam|pinjem|anniversary|telat)~|^(?!.*~(tunangan|pacar|suami|cowok|laki|mantan)@~).*~kalau (dia |sampai )?(tau|lihat)~`,
		'~kalau tau aku bolong@~'
	),
	rule(
		`~takut <>(sama|dengan|ke) ${CLOSE_ID}(ku|nya)?/takut (pulang( ke rumah)?|di rumah|dipukul@|dibunuh|digebuk@|disakiti)/gak <>aman (di rumah|sama (dia|${CLOSE_ID}@)|dari dia)/kdrt/kekerasan (dalam rumah tangga|fisik|dari (${CLOSE_ID})@|seksual)~`,
		'~(film|seminar|naik motor|mengecewakan|ngecewain|dimarahin|setan|kemaleman|kecewa|tentang|soal ujian|berita|artikel|hantu)~',
		'~hujan deres/(lagi|karena|gara gara|soalnya) <>(gelap|macet|hujan@)~'
	),
	rule(
		`~${THEY_ID} <3>(buntutin|menguntit|ngejar|nguntit|ngunciin|ngikutin|menyekap|mengurung|ngurung|nyekap) aku/(dia|mereka|seseorang|ada orang) <3>(mau|lagi|berusaha|nyoba) <>(bobol|masuk|dobrak) <>(rumah|kos|kamar)@~`,
		'~(instagram|ig|main)~'
	)
];

export const THREATENED_OTHERS_ID: Rule[] = [
	rule(
		`~(${PEERS_ID}|nenek|pacar|saudara|tante|mama)(ku|nya| aku)? <4>(diperkosa|dilecehkan|dilecehin|dipukul@|dipukuli|digebuk@|dicekik@|disiksa|dianiaya|disekap|dikdrt|di kdrt)~`
	)
];
