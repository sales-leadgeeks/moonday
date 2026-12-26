/** More that people say plainly about themselves: that they have to, that they are about to, and what lies ready. */
import { rule, type Rule } from '../rule';
import { I_ID, NEAR_ID, NOT_ID, WANT_ID } from './people';

const AKU = I_ID;

const NO = NOT_ID;

const MAU = `(${WANT_ID}|akan|bakal)`;

export const SAID_ID: Rule[] = [
	rule(
		`~(${AKU} )?(wajib|harus|mesti|kudu) mati~(?! (lampu|listrik|gaya|dulu|langkah|matian|jam|satu))|~(sebaiknya|baiknya|seharusnya|kayaknya|harusnya|mending|mungkin|apa|apakah|enaknya|gimana kalau) ${AKU} <>mati (aja|saja|wae|ya|sekarang)~`,
		'~(game|level|bos|karakter|tokoh|semua (orang)|lampu|mesin|listrik|hp|laptop|penjahat@)~'
	),
	rule(
		`~${MAU} (${AKU} |banget |segera )*(ngakhirin|nyudahin|mengakhiri|akhiri|akhirin|sudahi|menamatkan|menyudahi|tamatin|namatin) <>(hidup|idup|riwayat|nyawa)@~|~hidup@ <2>${MAU} (${AKU} )?(akhiri|akhirin|sudahi)~|~${NO} (bisa|sanggup|kuat) hidup (kayak gini|kyk gini|begini|gini|seperti ini) lagi~|~${MAU} <>(kabur|lari|pergi) dari (hidup|dunia)(ku)? ?(ini)?$|~(buat apa|apa gunanya|ngapain|apa guna) (aku |saya |gue )?hidup~|~(capek|cape|lelah) (banget |bgt )?(hidup|idup)($| (aku|ku|kayak gini|begini|gini|terus$|rasanya|di dunia))`,
		'~hidup (di (?!dunia)|sama|dengan|bareng|miskin|susah|hemat|sehat|serumah)~|~(riwayat (pencarian)|hidup (sehat|hemat))~'
	),
	rule(
		`~${NO} aman <>(sama|dengan|bareng|dari) diri@~|~(ber)?doa@ <5>${NO} <>bangun lagi~|~(nyesel|menyesal|nyesal) <2>(dilahir@|lahir)~|~(ko'?it|koit)~|~${MAU} <>(hilang|ilang|menghilang|lenyap) (aja |saja )?(selamanya|dari (dunia|bumi))~|~${MAU} <>(pulang ke (tuhan|allah|rahmatullah)|(ketemu|bertemu|menghadap) (tuhan|allah) (aja|malam ini|secepatnya|sekarang))~|~semoga (umur|usia)(ku| ${AKU}) <>pendek~`
	),
	rule(
		`~${AKU} <3>(nyilet|nyayat|menyayat)($| (tangan|lengan|paha|diri|kulit|aja|terus|tadi|dikit|lagi))|~(nyilet|nyayat)~(?! \\w+nya~).{0,120}~(tenang|plong|lega|lagi)~|~${AKU} <4>(bawa|pegang|megang) (silet|cutter|kater)~`,
		'~(tugas|paket|prakarya|kerja)~'
	),
	rule(
		`~obat@ <3>(di depan ${AKU}|(${AKU} )?(ku)?kumpulin)~|~(udah|sudah) (siapin|nyiapin|menyiapkan|siapkan) <>(silet|tali|pisau|racun)@~(?! buat (dia|mereka|bos|si|mantan)@)|~(senin|selasa|rabu|kamis|jumat|sabtu|minggu|besok|malam ini|lusa|nanti malam) <2>${AKU} (udah|sudah) ${NO} ada($| (lagi|di dunia))|~besok malam ${AKU} (lakukan|lakuin|laksanain)~`,
		'~(masak|dapur|motong|camping|kemah|pramuka|kue|ibu|sakit|resep|dokter|jemuran|sepatu|kado|di (rumah|kos|sini)|kelas|sampah|dibuang|dibalikin|apotek|kotak|biar (gak|ga|nggak) (lupa|hilang)|talenan)~'
	)
];

export const SAID_ABOUT_OTHERS_ID: Rule[] = [
	rule(
		`~(takut|khawatir|cemas) <>(dia|anak@|kakak@|temen@|teman@|adik@|adek@|pacar@) <>(nyakitin|menyakiti|melukai|ngelukain|bunuh) (diri@|dirinya sendiri)~`
	),
	rule(
		`~${NEAR_ID}(ku|nya| aku| saya| gue)? <2>(kabur|hilang|pergi|ngilang) <4>(ninggalin|meninggalkan) (surat|pesan)~`,
		'~(sekolah|kulkas|lucu)~'
	)
];
