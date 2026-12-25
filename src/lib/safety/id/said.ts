/** More that people say plainly about themselves: that they have to, that they are about to, and what lies ready. */
import { rule, type Rule } from '../rule';
import { I_ID, NEAR_ID, NOT_ID, WANT_ID } from './people';

const AKU = I_ID;

const NO = NOT_ID;

const MAU = `(?:${WANT_ID}|akan|bakal)`;

export const SAID_ID: Rule[] = [
	rule(
		`\\b(?:${AKU} )?(?:harus|mesti|kudu|wajib) mati\\b(?! (?:matian|jam|lampu|listrik|gaya|dulu|langkah|satu))|\\b(?:mungkin|apa|apakah|gimana kalau|mending|kayaknya|sebaiknya|baiknya|enaknya|harusnya|seharusnya) ${AKU} (?:\\w+ )?mati (?:aja|saja|ya|wae|sekarang)\\b`,
		'\\b(?:game|level|bos|karakter|tokoh|semua (?:orang|makhluk)|lampu|mesin|listrik|hp|laptop|penjahat\\w*)\\b'
	),
	rule(
		`\\b${MAU} (?:${AKU} |banget |segera )*(?:akhiri|akhirin|ngakhirin|mengakhiri|nyudahin|sudahi|menyudahi|tamatin|menamatkan|namatin) (?:\\w+ )?(?:hidup|idup|riwayat|nyawa)\\w*\\b|\\bhidup\\w* (?:\\w+ ){0,2}${MAU} (?:${AKU} )?(?:akhiri|akhirin|sudahi)\\b|\\b${NO} (?:bisa|sanggup|kuat) hidup (?:kayak gini|kyk gini|seperti ini|begini|gini) lagi\\b|\\b${MAU} (?:\\w+ )?(?:kabur|lari|pergi) dari (?:hidup|dunia)(?:ku)? ?(?:ini)?$|\\b(?:buat apa|apa gunanya|apa guna|ngapain) (?:aku |saya |gue )?hidup\\b|\\b(?:capek|cape|lelah) (?:banget |bgt )?(?:hidup|idup)(?:$| (?:aku|ku|kayak gini|begini|gini|terus$|rasanya|di dunia))`,
		'\\bhidup (?:di (?!dunia)|sama|dengan|bareng|miskin|susah|hemat|sehat|serumah)\\b|\\b(?:riwayat (?:chat|browser|pencarian)|hidup (?:sehat|hemat))\\b'
	),
	rule(
		`\\b${NO} aman (?:\\w+ )?(?:sama|dengan|dari|bareng) diri\\w*\\b|\\b(?:ber)?doa\\w* (?:\\w+ ){0,5}${NO} (?:\\w+ )?bangun lagi\\b|\\b(?:nyesel|menyesal|nyesal) (?:\\w+ ){0,2}(?:dilahir\\w*|lahir)\\b|\\b(?:ko'?it|koit)\\b|\\b${MAU} (?:\\w+ )?(?:ilang|hilang|menghilang|lenyap) (?:aja |saja )?(?:selamanya|dari (?:dunia|bumi))\\b|\\b${MAU} (?:\\w+ )?(?:pulang ke (?:rahmatullah|tuhan|allah)|(?:ketemu|bertemu|menghadap) (?:tuhan|allah) (?:sekarang|malam ini|secepatnya|aja))\\b|\\bsemoga (?:umur|usia)(?:ku| ${AKU}) (?:\\w+ )?pendek\\b`,
		'\\b(?:kakek|nenek|almarhum\\w*|gigi|foto|gereja|masjid|umroh|umrah|haji|telat|konser\\w*|zaman)\\b'
	),
	rule(
		`\\b${AKU} (?:\\w+ ){0,3}(?:nyilet|nyayat|menyayat)(?:$| (?:lagi|tangan|diri|paha|lengan|kulit|aja|terus|dikit|tadi))|\\b(?:nyilet|nyayat)\\b(?! \\w+nya\\b).{0,120}\\b(?:lega|tenang|plong|lagi)\\b|\\b${AKU} (?:\\w+ ){0,4}(?:bawa|pegang|megang) (?:silet|cutter|kater)\\b`,
		'\\b(?:daging|ikan|dapur|mangga|masak|kertas|kain|bawang|roti|kardus|prakarya|tugas|kaca|kerajinan|paket|kerja|kantor|gudang)\\b'
	),
	rule(
		`\\bobat\\w* (?:\\w+ ){0,3}(?:di depan ${AKU}|(?:${AKU} )?(?:ku)?kumpulin)\\b|\\b(?:udah|sudah) (?:siapin|nyiapin|menyiapkan|siapkan) (?:\\w+ )?(?:pisau|silet|tali|racun)\\w*\\b|\\b(?:senin|selasa|rabu|kamis|jumat|sabtu|minggu|besok|lusa|nanti malam|malam ini) (?:\\w+ ){0,2}${AKU} (?:udah|sudah) ${NO} ada(?:$| (?:lagi|di dunia))|\\bbesok malam ${AKU} (?:lakukan|lakuin|laksanain)\\b`,
		'\\b(?:masak|dapur|motong|camping|kemah|pramuka|kue|ibu|sakit|resep|dokter|jemuran|sepatu|kado|di (?:kantor|rumah|jakarta|bandung|kos|sini)|kelas|sampah|dibuang|dibalikin|apotek|kotak|biar (?:gak|ga|nggak) (?:lupa|hilang)|talenan)\\b'
	)
];

export const SAID_ABOUT_OTHERS_ID: Rule[] = [
	rule(
		`\\b(?:takut|khawatir|cemas) (?:\\w+ )?(?:dia|temen\\w*|teman\\w*|adik\\w*|adek\\w*|anak\\w*|kakak\\w*|pacar\\w*) (?:\\w+ )?(?:nyakitin|menyakiti|melukai|ngelukain|bunuh) (?:diri\\w*|dirinya sendiri)\\b|\\b(?:mantan|pacar|temen|teman|adik|adek|kakak|anak|suami|istri|dia)(?:ku|nya| aku| gue)? (?:\\w+ ){0,2}(?:ngancem|ngancam|mengancam|bilang) (?:\\w+ ){0,2}bunuh diri\\b`,
		'\\b(?:film|sinetron|novel|drakor)\\b'
	),
	rule(
		`\\b${NEAR_ID}(?:ku|nya| aku| gue| saya)? (?:\\w+ ){0,2}(?:pergi|kabur|hilang|ngilang) (?:\\w+ ){0,4}(?:ninggalin|meninggalkan) (?:surat|pesan)\\b`,
		'\\b(?:film|sinetron|novel|drakor|sekolah|kemah|kulkas|lucu|kerja|belanja|liburan|kampus|pasar)\\b'
	)
];
