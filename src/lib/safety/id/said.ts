/** More that people say plainly about themselves: that they have to, that they are about to, and what lies ready. */
import { rule, type Rule } from '../rule';
import { NEAR_ID, WANT_ID } from './people';

const MAU = `(${WANT_ID}|bakal|akan)`;

export const SAID_ID: Rule[] = [
	rule(
		`~${MAU} (aku |banget |segera )*(mengakhiri|akhiri|akhirin|sudahi|menamatkan|menyudahi|namatin|tamatin|nyudahin|ngakhirin) <>(hidup|riwayat|nyawa)@/hidup@ <2>${MAU} (aku )?(akhiri|akhirin|sudahi)/gak (bisa|kuat|sanggup) hidup (kayak gini|kyk gini|begini|gini|kayak ini) lagi/${MAU} <>(lari|kabur|pergi) dari (hidup|dunia)(ku)? ?(ini)?$|~(ngapain|buat apa|apa gunanya|apa guna) (aku )?hidup/(capek|lelah) (banget )?hidup($| (aku|ku|begini|gini|kayak gini|terus$|di dunia|rasanya))`,
		'~hidup (di (?!dunia)|sama|dengan|bareng|miskin|susah|hemat|sehat|serumah)/(hidup (hemat|sehat)|riwayat pencarian)~'
	),
	rule(
		`~gak aman <>(dari|sama|dengan|bareng) diri@/(ber)?doa@ <5>gak <>bangun lagi/(menyesal|nyesal|nyesel) <2>(lahir|dilahir@)/(ko'?it|koit)/${MAU} <>(hilang|ilang|menghilang|lenyap) (aja |saja )?(selamanya|dari (dunia|bumi))/${MAU} <>(pulang ke (tuhan|allah|rahmatullah)|(bertemu|ketemu|menghadap) (tuhan|allah) (aja|malam ini|secepatnya|sekarang))/semoga (umur|usia)(ku| aku) <>pendek~`
	),
	rule(
		`~(aku )?(wajib|harus|mesti|kudu) mati~(?! (lampu|listrik|gaya|langkah|satu|dulu|matian|jam))|~(sebaiknya|mending|mungkin|apa|apakah|enaknya|gimana kalau|baiknya|seharusnya|kayaknya|harusnya) aku <>mati (aja|saja|wae|ya|sekarang)~`,
		'~(hp|laptop|game|level|bos|karakter|tokoh|semua orang|lampu|listrik|penjahat@|mesin)~'
	),
	rule(
		`~aku <3>(menyayat|nyilet|nyayat)($| (lagi|terus|tadi|dikit|aja|tangan|lengan|paha|diri|kulit))|~(nyilet|nyayat)~(?! _nya~).{0,120}~(tenang|plong|lega|lagi)/aku <4>(bawa|pegang|megang) (silet|cutter|kater)~`,
		'~(tugas|kerja|paket|prakarya)~'
	),
	rule(
		`~obat@ <3>(di depan aku|(aku )?(ku)?kumpulin)/sudah (siapin|nyiapin|menyiapkan|siapkan) <>(silet|tali|pisau|racun)@~(?! buat (dia|mereka|bos|si|mantan)@)|~(senin|selasa|rabu|kamis|jumat|sabtu|minggu|besok|malam ini|lusa|nanti malam) <2>aku sudah gak ada($| (lagi|di dunia))|~besok malam aku (lakukan|lakuin|laksanain)~`,
		'~(dokter|jemuran|sepatu|kado|di (rumah|kos|sini)|kelas|sampah|dibuang|apotek|resep|sakit|masak|motong|camping|kemah|kotak|biar gak (hilang|lupa)|talenan|dapur|pramuka|kue|mama)~'
	)
];

export const SAID_ABOUT_OTHERS_ID: Rule[] = [
	rule(
		`~(takut|khawatir|cemas) <>(dia|${NEAR_ID}@) <>(nyakitin|menyakiti|melukai|ngelukain|bunuh) (diri@|dirinya sendiri)~`
	),
	rule(
		`~${NEAR_ID}(ku|nya| aku)? <2>(kabur|hilang|pergi|ngilang) <4>(ninggalin|meninggalkan) (surat|pesan)~`,
		'~(sekolah|kulkas|lucu)~'
	)
];
