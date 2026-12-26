/** More that people say plainly about themselves: that they have to, that they are about to, and what lies ready. */
import { rule, type Rule } from '../rule';
import { I_ID, NEAR_ID, NOT_ID, PEERS_ID, WANT_ID } from './people';

const AKU = I_ID;

const NO = NOT_ID;

const MAU = `(${WANT_ID}|akan|bakal)`;

export const SAID_ID: Rule[] = [
	rule(
		`~(${AKU} )?(harus|mesti|kudu|wajib) mati~(?! (matian|jam|lampu|listrik|gaya|dulu|langkah|satu))|~(mungkin|apa|apakah|gimana kalau|mending|kayaknya|sebaiknya|baiknya|enaknya|harusnya|seharusnya) ${AKU} <>mati (aja|saja|ya|wae|sekarang)~`,
		'~(game|level|bos|karakter|tokoh|semua (orang|makhluk)|lampu|mesin|listrik|hp|laptop|penjahat@)~'
	),
	rule(
		`~${MAU} (${AKU} |banget |segera )*(akhiri|akhirin|ngakhirin|mengakhiri|nyudahin|sudahi|menyudahi|tamatin|menamatkan|namatin) <>(hidup|idup|riwayat|nyawa)@~|~hidup@ <2>${MAU} (${AKU} )?(akhiri|akhirin|sudahi)~|~${NO} (bisa|sanggup|kuat) hidup (kayak gini|kyk gini|seperti ini|begini|gini) lagi~|~${MAU} <>(kabur|lari|pergi) dari (hidup|dunia)(ku)? ?(ini)?$|~(buat apa|apa gunanya|apa guna|ngapain) (aku |saya |gue )?hidup~|~(capek|cape|lelah) (banget |bgt )?(hidup|idup)($| (aku|ku|kayak gini|begini|gini|terus$|rasanya|di dunia))`,
		'~hidup (di (?!dunia)|sama|dengan|bareng|miskin|susah|hemat|sehat|serumah)~|~(riwayat (chat|browser|pencarian)|hidup (sehat|hemat))~'
	),
	rule(
		`~${NO} aman <>(sama|dengan|dari|bareng) diri@~|~(ber)?doa@ <5>${NO} <>bangun lagi~|~(nyesel|menyesal|nyesal) <2>(dilahir@|lahir)~|~(ko'?it|koit)~|~${MAU} <>(ilang|hilang|menghilang|lenyap) (aja |saja )?(selamanya|dari (dunia|bumi))~|~${MAU} <>(pulang ke (rahmatullah|tuhan|allah)|(ketemu|bertemu|menghadap) (tuhan|allah) (sekarang|malam ini|secepatnya|aja))~|~semoga (umur|usia)(ku| ${AKU}) <>pendek~`
	),
	rule(
		`~${AKU} <3>(nyilet|nyayat|menyayat)($| (lagi|tangan|diri|paha|lengan|kulit|aja|terus|dikit|tadi))|~(nyilet|nyayat)~(?! \\w+nya~).{0,120}~(lega|tenang|plong|lagi)~|~${AKU} <4>(bawa|pegang|megang) (silet|cutter|kater)~`,
		'~(daging|ikan|dapur|mangga|masak|kertas|kain|bawang|roti|kardus|prakarya|tugas|kaca|kerajinan|paket|kerja|kantor|gudang)~'
	),
	rule(
		`~obat@ <3>(di depan ${AKU}|(${AKU} )?(ku)?kumpulin)~|~(udah|sudah) (siapin|nyiapin|menyiapkan|siapkan) <>(pisau|silet|tali|racun)@~|~(senin|selasa|rabu|kamis|jumat|sabtu|minggu|besok|lusa|nanti malam|malam ini) <2>${AKU} (udah|sudah) ${NO} ada($| (lagi|di dunia))|~besok malam ${AKU} (lakukan|lakuin|laksanain)~`,
		'~(masak|dapur|motong|camping|kemah|pramuka|kue|ibu|sakit|resep|dokter|jemuran|sepatu|kado|di (kantor|rumah|jakarta|bandung|kos|sini)|kelas|sampah|dibuang|dibalikin|apotek|kotak|biar (gak|ga|nggak) (lupa|hilang)|talenan)~'
	)
];

export const SAID_ABOUT_OTHERS_ID: Rule[] = [
	rule(
		`~(takut|khawatir|cemas) <>(dia|temen@|teman@|adik@|adek@|anak@|kakak@|pacar@) <>(nyakitin|menyakiti|melukai|ngelukain|bunuh) (diri@|dirinya sendiri)~|~(${PEERS_ID}|mantan|pacar|suami|istri|dia)(ku|nya| aku| gue)? <2>(ngancem|ngancam|mengancam|bilang) <2>bunuh diri~`
	),
	rule(
		`~${NEAR_ID}(ku|nya| aku| gue| saya)? <2>(pergi|kabur|hilang|ngilang) <4>(ninggalin|meninggalkan) (surat|pesan)~`,
		'~(sekolah|kemah|kulkas|lucu|kerja|belanja|liburan|kampus|pasar)~'
	)
];
