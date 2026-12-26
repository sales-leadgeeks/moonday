/** More that people say plainly about themselves: that they have to, that they are about to, and what lies ready. */
import { rule, type Rule } from '../rule';
import { I_ID, NEAR_ID, NOT_ID, WANT_ID } from './people';

const AKU = I_ID;

const NO = NOT_ID;

const MAU = `(${WANT_ID}|bakal|akan)`;

export const SAID_ID: Rule[] = [
	rule(
		`~${MAU} (${AKU} |banget |segera )*(ngakhirin|mengakhiri|akhiri|akhirin|sudahi|menamatkan|menyudahi|namatin|tamatin|nyudahin) <>(hidup|idup|riwayat|nyawa)@/hidup@ <2>${MAU} (${AKU} )?(akhiri|akhirin|sudahi)/${NO} (bisa|kuat|sanggup) hidup (kayak gini|kyk gini|begini|gini|seperti ini) lagi/${MAU} <>(lari|kabur|pergi) dari (hidup|dunia)(ku)? ?(ini)?$|~(buat apa|apa gunanya|ngapain|apa guna) (aku |saya |gue )?hidup/(capek|cape|lelah) (banget |bgt )?(hidup|idup)($| (aku|ku|kayak gini|begini|gini|terus$|di dunia|rasanya))`,
		'~hidup (di (?!dunia)|sama|dengan|bareng|miskin|susah|hemat|sehat|serumah)/(hidup (hemat|sehat)|riwayat pencarian)~'
	),
	rule(
		`~${NO} aman <>(sama|dengan|bareng|dari) diri@/(ber)?doa@ <5>${NO} <>bangun lagi/(menyesal|nyesal|nyesel) <2>(lahir|dilahir@)/(ko'?it|koit)/${MAU} <>(hilang|ilang|menghilang|lenyap) (aja |saja )?(selamanya|dari (dunia|bumi))/${MAU} <>(pulang ke (tuhan|allah|rahmatullah)|(bertemu|ketemu|menghadap) (tuhan|allah) (aja|malam ini|secepatnya|sekarang))/semoga (umur|usia)(ku| ${AKU}) <>pendek~`
	),
	rule(
		`~(${AKU} )?(wajib|harus|mesti|kudu) mati~(?! (lampu|listrik|gaya|langkah|satu|dulu|matian|jam))|~(sebaiknya|baiknya|seharusnya|kayaknya|harusnya|mending|mungkin|apa|apakah|enaknya|gimana kalau) ${AKU} <>mati (aja|saja|wae|ya|sekarang)~`,
		'~(game|level|bos|karakter|tokoh|mesin|semua orang|lampu|listrik|hp|laptop|penjahat@)~'
	),
	rule(
		`~${AKU} <3>(menyayat|nyilet|nyayat)($| (aja|tangan|lengan|paha|diri|kulit|terus|tadi|dikit|lagi))|~(nyilet|nyayat)~(?! _nya~).{0,120}~(tenang|plong|lega|lagi)/${AKU} <4>(bawa|pegang|megang) (silet|cutter|kater)~`,
		'~(tugas|kerja|paket|prakarya)~'
	),
	rule(
		`~obat@ <3>(di depan ${AKU}|(${AKU} )?(ku)?kumpulin)/(udah|sudah) (siapin|nyiapin|menyiapkan|siapkan) <>(silet|tali|pisau|racun)@~(?! buat (dia|mereka|bos|si|mantan)@)|~(senin|selasa|rabu|kamis|jumat|sabtu|minggu|besok|malam ini|lusa|nanti malam) <2>${AKU} (udah|sudah) ${NO} ada($| (lagi|di dunia))|~besok malam ${AKU} (lakukan|lakuin|laksanain)~`,
		'~(sakit|resep|dokter|jemuran|sepatu|kado|di (rumah|kos|sini)|kelas|sampah|dapur|dibuang|dibalikin|apotek|masak|motong|camping|kemah|kotak|biar (gak|ga|nggak) (hilang|lupa)|talenan|pramuka|kue|ibu)~'
	)
];

export const SAID_ABOUT_OTHERS_ID: Rule[] = [
	rule(
		`~(takut|khawatir|cemas) <>(dia|${NEAR_ID}@) <>(nyakitin|menyakiti|melukai|ngelukain|bunuh) (diri@|dirinya sendiri)~`
	),
	rule(
		`~${NEAR_ID}(ku|nya| aku| saya| gue)? <2>(kabur|hilang|pergi|ngilang) <4>(ninggalin|meninggalkan) (surat|pesan)~`,
		'~(sekolah|kulkas|lucu)~'
	)
];
