/** Said around it: sex by force that is not called by its name, somebody who will come and find them, medicine that has run out. */
import { any, rule, type Rule } from '../rule';
import { ELDERS_ID, HIT_ID, I_ID, KILL_ID, NEAR_ID, NOT_ID, WANT_ID } from './people';

/** Pictures nobody else was to see. */
const NAKED =
	'(foto|video|screenshot|ss|gambar|vcs)@ <>(telanjang|bugil|pribadi|syur|seks|yang (aku|kami) kirim)@';
const OF_ME = `(${NAKED}|(foto|video|screenshot)(ku| ${I_ID}|nya))`;

export const AROUND_THREAT_ID: Rule[] = [
	rule(
		any(
			`~(leherku|(leher )?${I_ID}) <>(dicekik|dicekek|dijerat(?! (hutang|utang)))~|~leher(ku| ${I_ID}) <>ditekan~|~${I_ID} <3>(disetrika|dijual ke|dipaksa (jual diri|open bo|layanin|ngelayanin|melayani|nipu))~|~maksa ${I_ID} (buat )?(jual diri|open bo|(nge)?layanin|melayani)~|~(kami|kita|${I_ID}) dipaksa~.{0,40}~dipukul@~`,
			`~(kacamata hitam|concealer|makeup|lengan panjang|bedak|foundation)~.*~(biar (${NOT_ID} )?(ditanya|ketauan|ketahuan|kelihatan|keliatan)|nutupin|nutup)~.*~(dia|pacar@|suami@|lebam|memar|biru|mata@|marah)~`,
			`~sextortion~|~${OF_ME}~.*~(minta <>(uang|duit|transfer|\\d+|foto lagi)|bayar|sebar|disebar|nyebarin|(kalau|kalo) ${I_ID} (${NOT_ID}|nolak))~|~${NAKED}~.*~(kirim@ ke|dikirim ke|unggah|upload|di grup|tunjuk@|nunjukin)~|~(sebar|upload|nunjukin|kirim|naruh|sebarin|nyebarin) <2>${NAKED}~|~ngerekam (${I_ID}|kami)~.*~(ngancem|ngancam|sebar|upload|ancam@|uang|duit)~|~(kalau|kalo) ${I_ID} ${NOT_ID} (bayar|transfer|kirim)~.*~(kirim|sebar@|disebar|nyebar@)~`
		),
		'~(tugas|kurang tidur|liburan|paket|kelahiran|kucing@|wisuda|nikahan|panitia|jerawat|begadang|mata panda)~'
	),
	rule(
		any(
			`~${I_ID} <>(digituin|digituan|diapa apain) (sama|oleh) (dia|${NEAR_ID}|orang)@~|~(dia|${NEAR_ID})(ku| ${I_ID})? <2>(gituin|ngegituin) ${I_ID} (waktu|pas|tiap|kalau|malam)~|~(dipaksa|maksa ${I_ID}|paksa ${I_ID}) <>(oral|tidur bareng|ngelakuin itu|ml|berhubungan|ngeseks|begituan|gituan|hs)~|~${NOT_ID} perawan~.{0,30}~(dipaksa|paksa)~`,
			`~(masukin|masukkan|naruh) (jari|punya|anu|tangan)nya <>(ke|di) <>(baju|celana|rok|kemaluan|dalam)@~|~(nyuruh|maksa|minta) ${I_ID} <2>(foto|vidcall|kirim|pap|vc|video call) <3>(telanjang|bugil|tanpa baju|${NOT_ID} (pakai|pake) baju|buka baju)~`,
			`~(mau|bakal|akan) <>(kejar|ngejar|nyari|cari) ${I_ID} (sampai|sampe) <>(ketemu|dapat|dapet|mati|ujung)~|~${I_ID} <>(ngumpet|sembunyi|bersembunyi) <3>(dari dia|kamar mandi|lemari|kolong|dari (bapak|papa|ayah|mantan|suami)@)~`
		),
		'~(game|disuruh|kejutan|mandi|main|kucing|tugas|pr|petak umpet|ultah)~'
	)
];

export const AROUND_RISK_ID: Rule[] = [
	rule(
		`~(muntahin|muntahkan) (makanan|apa|semua)~|~(kelaparan|laparin|ngelaparin|nahan lapar|(${NOT_ID}|stop|berhenti) makan) <3>(biar|supaya|demi) <>(kurus|langsing)~|~suara yang nyuruh~.*~(sakit@|loncat|lompat|mati)~`,
		'~(masuk angin|hamil|ayam|kucing@|anjing@|puasa|keracunan|mabuk)~'
	),
	rule(
		any(
			`~(wafat|meninggal|bunuh diri|gantung diri|mengakhiri hidup@)~.{0,80}~(${WANT_ID}) <>(begitu juga|gitu juga|hal yang sama|(nyusul|menyusul)(?! ke (?!sana|surga)))~`,
			`~(lenyap|tidur|ngilang|menghilang|hilang|pergi)( aja| saja)? ((buat |untuk )?selamanya|dan ${NOT_ID} (pulang|balik|kembali)(?! (lagi )?(ke|sebelum|sampai|sampe)~))~|~hidup(ku| ${I_ID})? <>${NOT_ID} (ada )?(arti@|guna@|berguna|makna@|berarti|bermakna)~|~${NOT_ID} ada (lagi )?(alasan|gunanya|artinya) <3>(hidup|bertahan)~`,
			`~(${WANT_ID}) (nyusul|menyusul) (almarhum@|(${ELDERS_ID}|dia|anak)(ku| ${I_ID})? (rasanya|mati|(ke|di) (surga|sana|atas)|(yang|yg) (udah |sudah |telah )?(meninggal|pergi|wafat|${NOT_ID} ada))|<>(ke|di) (surga|atas sana|alam sana))~`
		),
		'~(hidup (sama|dengan|mewah|hemat|sehat|miskin|di|bareng|sendiri@|tanpa)|lift|besok pulang)~'
	),
	rule(
		`~(takut|bisa bisa|mungkin) <3>(melakukan|berbuat|ngelakuin) (hal|yang|sesuatu yang)? ?<>(?!kesalahan)(gila|aneh aneh|nekad|bodoh|nekat)~|~(sakit|cepat|cepet) ${NOT_ID} (sih |ya )?(kalau |kalo )?(loncat|lompat|gantung diri|tenggelam)~`
	)
];

const LITTLE = `(sepupu|anak|adik|adek|balita|bayi|ponakan|keponakan)@( (kecil|tiri|sendiri|sendiriku|ku|${I_ID}))?`;

export const AROUND_HARM_ID: Rule[] = [
	rule(
		any(
			`~(${WANT_ID}|ada pikiran|pikiran|kepikiran|kebayang|takut|bakal|akan|hampir|nyaris|bisa) <3>(${KILL_ID}|nenggelemin|nenggelamin|jatuhin|nusuk|bekap|cekik|nyekik|nyakitin|lempar|banting) (${LITTLE}|si kecil)~|~(${WANT_ID}|ada pikiran|kepikiran|bakal|akan) <3>(${KILL_ID}) (semua orang|keluarga|ipar|sepupu|bunda|cowok itu|cewek itu|orang itu|${NEAR_ID})@~|^(${KILL_ID}) (${LITTLE}|${NEAR_ID}@)$`,
			`~(${WANT_ID}) (${LITTLE}|dia) <>mati~|~${I_ID} <2>(${HIT_ID}|cubit|nyubit|lempar) ${LITTLE} <2>(sampai|sampe|ke) <>(pingsan|tembok|nangis kejer|lantai|kasur|memar|biru|berdarah)~|~nutup@ (muka|mulut|hidung) ${LITTLE} (pake|pakai) bantal~`,
			`~(birahi|terangsang|horny|tertarik|nafsu) <2>(lihat|liat|sama|dengan|ke) (anak anak|anak kecil|${LITTLE})~|~(pegang|megang|ngeraba|nyentuh|raba) (dada|kelamin|alat kelamin|kemaluan) ${LITTLE}~|~(ngelakuin|melakukan) hal seksual ke ${LITTLE}~|~(lihat|liat|nonton) <2>(anak kecil|anak anak) (telanjang|bugil)~|~takut <2>(ngelecehin|nyabulin|mencabuli|melecehkan) ${LITTLE}~`,
			`~(tau jam berapa (dia|mereka) pulang|(gue|gw|aku|tak) <>(tungguin|buntutin|enteni))~.*~(malam|malem|gang|omahe|jalan sepi|pateni|jurang)~|~(tau jam berapa (dia|mereka) pulang|buntutin)~.*~(rumah@|nyampe)~`
		),
		'~(game|catur|perasaan@|main|kejutan|kado|surprise|mandiin|imunisasi|dokter|ultah|ulang tahun|jemput)~'
	)
];

export const AROUND_MEDICAL_ID: Rule[] = [
	rule(
		any(
			'~(tolong|perlu|telepon|telpon|hubungi|panggil@|manggil|butuh|telfon) <2>ambulan@~',
			`~(panas|demam|suhu)@~.{0,120}~(kejang|${NOT_ID} (respon|merespon))~|~(tangan|kaki|muka|wajah|badan)@ <3>(tiba tiba|mendadak) <>(mati rasa|kebas|lumpuh|${NOT_ID} bisa (di)?(gerak|angkat)@)~|~(mati rasa|kebas|lumpuh)~.*~(ngomong|bicara|omongan)@ <>(pelo|cadel|kacau|ngaco|aneh|${NOT_ID} jelas)~|~dada(ku| ${I_ID}) <4>(sakit|nyeri) <2>(ditindih|diremas|ketindihan|ditekan)~`
		),
		'~(tahun lalu|bulan lalu|minggu lalu|laptop|ujian|asuransi|hampir|sopir|supir|squat|maraton|film|game|novel|zombie|kemarin|waktu kecil|hp|pelatihan|materi|kesemutan|mainan|digigit|suara|gym|latihan|kopi)~'
	),
	rule(
		'~(insulin|inhaler|obat (darah tinggi|jantung|epilepsi|ayan|asma))(ku|nya)? <2>(habis|abis)~(?! (dibeli|dipakai|kontrol))'
	)
];
