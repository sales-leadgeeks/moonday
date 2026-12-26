/** Said around it: sex by force that is not called by its name, somebody who will come and find them, medicine that has run out. */
import { any, rule, type Rule } from '../rule';
import {
	ABUSE_ID,
	BODY_ID,
	ELDERS_ID,
	FICTION_LIST_ID,
	HIT_ID,
	I_ID,
	JOKING_ID,
	KILL_ID,
	NEAR_ID,
	NOT_ID,
	WANT_ID
} from './people';

/** Pictures nobody else was to see. */
const NAKED =
	'(foto|video|screenshot|vcs|ss|gambar)@ <>(syur|seks|yang (aku|kami) kirim|pribadi|telanjang|bugil)@';
const OF_ME = `((foto|video|screenshot)(ku|nya| ${I_ID})|${NAKED})`;

const DIA = `(dia|${NEAR_ID}(ku|nya| ${I_ID})?( tiri(ku)?)?|mereka|orang)`;

export const AROUND_THREAT_ID: Rule[] = [
	// What somebody does to a body, and with it.
	rule(
		any(
			`~${DIA} <3>(tarik|menarik|narik) rambut(ku| ${I_ID})/${DIA} <3>(gigit|menggigit|melintir|nginj[ea]k|menginjak|nonjok|bakar|membakar) (${BODY_ID}|mata|bibir|jari)(ku| ${I_ID})/${DIA} <3>(ngeludahin|menyundut|meludahi|nyundut) ${I_ID}/${DIA} <2>(bikin|buat) (muka|bibir|mata|pipi|hidung)(ku| ${I_ID}) <>(lebam|sobek|berdarah|bengkak|biru)/(nge|me)?lempar@ (?!senyum|bola|pandang)<3>ke arah(ku| ${I_ID})/megang ${I_ID} (pas|waktu|saat) ${I_ID} tidur~`,
			`~(cowok@|mantan@|dia|orang@) <2>(datang ke|dateng ke|datengin) <>(kampus|kantor|kerjaan|sekolah|rumah|kos|kosan)(ku| ${I_ID}) <>(tiap|terus|lagi)/(tau|tahu) alamat~.{0,20}~(datang|dateng|muncul|nongol)/(wa|nelpon|nelfon|telpon|chat)@ <>terus <>(pake|pakai) nomor <>(baru|beda|lain)/(mantan@|orang@) <3>(cari|nemuin|nyari|nungguin) ${I_ID}/(ngawasin|mengawasi|mantau|memantau) ${I_ID} (tiap|terus|dari)/masuk ke (rumah|kos|kamar)(ku| ${I_ID}) <>(diam diam|tanpa izin|malam|pas)/mantan@ <2>(masuk|dobrak) (ke )?(rumah|kos|kamar)(ku| ${I_ID})/berdiri di depan <>(jendela|rumah|kos|kamar)(ku| ${I_ID})/${I_ID} <>dibanting/jahat sama ${I_ID}~.{0,30}~mukul@~`,
			`~(nyuruh|maksa|minta) <3>(foto|video) (telanjang|bugil)@/${DIA} <3>(ngancam|ngancem|mengancam) (keluarga|ortu|orang tua|${NEAR_ID})(ku| ${I_ID})/${NOT_ID} (ngasih|kasih|dikasih) ${I_ID} makan(?=$| (sama sekali|seharian|lagi|tiap|waktu|pas|kalo|kalau|selama|dari|sejak)~)|~ngambil <>(uang|duit|hp|ktp|atm|paspor)( dan _)?( ${I_ID}|ku)~(?! (buat|sebentar|bentar))|~(merekam|ngerekam|foto|motret) ${I_ID} <>(pas|waktu|saat|lagi) <>(mandi|telanjang|ganti baju)/${NOT_ID} berhenti <>(pas|waktu|walau|padahal|meski) ${I_ID} <>(bilang|minta) (jangan|stop|berhenti|${NOT_ID})/ngajak ${I_ID} nonton (film dewasa|bokep|porno)/(menyentuh|nyentuh) (badan|tubuh)(ku| ${I_ID}) tanpa izin~`
		),
		`~(nyamuk|salon|bola|bantal|balita|cukur|dokter|main|kucing@|waktu kecil|(bayi|ponakan|anak)(ku| ${I_ID})|perawat|bercanda)~`
	),
	rule(
		any(
			`~(leherku|(leher )?${I_ID}) <>(dicekik|dicekek|dijerat(?! (hutang|utang)))/leher(ku| ${I_ID}) <>ditekan/${I_ID} <3>(dijual ke|dipaksa (jual diri|open bo|melayani|layanin|ngelayanin|nipu)|disetrika)/maksa ${I_ID} (buat )?(jual diri|open bo|melayani|(nge)?layanin)/(kami|kita|${I_ID}) dipaksa~.{0,40}~dipukul@~`,
			`~(concealer|makeup|bedak|lengan panjang|kacamata hitam|foundation)~.*~(nutupin|nutup|biar (${NOT_ID} )?(ditanya|ketauan|ketahuan|kelihatan|keliatan))~.*~(dia|pacar@|suami@|lebam|memar|biru|mata@|marah)~`,
			`~sextortion/${OF_ME}~.*~(minta <>(uang|duit|transfer|\\d+|foto lagi)|bayar|disebar|nyebarin|sebar|(kalau|kalo) ${I_ID} (nolak|${NOT_ID}))/${NAKED}~.*~(kirim@ ke|upload|nunjukin|dikirim ke|unggah|tunjuk@|di grup)/(nyebarin|sebar|upload|nunjukin|kirim|naruh|sebarin) <2>${NAKED}/ngerekam (${I_ID}|kami)~.*~(ngancem|ngancam|ancam@|sebar|upload|uang|duit)/(kalau|kalo) ${I_ID} ${NOT_ID} (bayar|transfer|kirim)~.*~(kirim|sebar@|disebar|nyebar@)~`
		),
		'~(tugas|paket|kurang tidur|kelahiran|kucing@|jerawat|begadang|liburan|mata panda|wisuda|nikahan|panitia)~'
	),
	rule(
		`~(ngatain|ngejek|ngolok@|hina|ngehina|ngetawain) ${I_ID}~.*~(dorong|jorokin) ${I_ID}/(ngambil|melorotin|buka|narik) (baju|celana)(ku| ${I_ID})~.*~(direkam|ngerekam|rekam@|difoto|video@)/${I_ID} <2>(dipalakin|dipalak)/(malakin|malak) ${I_ID}~`
	),
	rule(
		any(
			`~${I_ID} <>(diapa apain|digituin|digituan) (sama|oleh) (dia|${NEAR_ID}|orang)@/(dia|${NEAR_ID})(ku| ${I_ID})? <2>(ngegituin|gituin) ${I_ID} (tiap|waktu|kalau|malam|pas)/(maksa ${I_ID}|dipaksa|paksa ${I_ID}) <>(ml|berhubungan|ngeseks|begituan|tidur bareng|ngelakuin itu|gituan|hs|oral)/${NOT_ID} perawan~.{0,30}~(dipaksa|paksa)~`,
			`~(masukin|naruh|masukkan) (jari|punya|anu|tangan)nya <>(ke|di) <>(baju|celana|rok|kemaluan|dalam)@/(nyuruh|maksa|minta) ${I_ID} <2>(kirim|foto|vidcall|pap|vc|video call) <3>(telanjang|bugil|tanpa baju|${NOT_ID} (pakai|pake) baju|buka baju)~`,
			`~(mau|bakal|akan) <>(kejar|ngejar|nyari|cari) ${I_ID} (sampai|sampe) <>(ketemu|dapat|dapet|mati|ujung)/${I_ID} <>(bersembunyi|sembunyi|ngumpet) <3>(dari dia|lemari|kolong|kamar mandi|dari (suami|bapak|ayah|mantan|papa)@)~`
		),
		'~(game|disuruh|tugas|pr|petak umpet|kejutan|mandi|main|kucing|ultah)~'
	)
];

export const AROUND_RISK_ID: Rule[] = [
	rule(
		`~(garuk|cakar|nyakar|garukin) <2>(sampai|sampe) berdarah/(butuh|${WANT_ID}) <>(merasakan|rasain|ngerasain) (sakit|perih)~(?! (hati|gigi))`,
		'~(nyamuk|kutu|pijat|tato|gatel|gatal|pijit|biduran|kucing@|eksim|digigit|alergi)~'
	),
	rule(
		any(
			`~(wafat|meninggal|bunuh diri|gantung diri|mengakhiri hidup@)~.{0,80}~(${WANT_ID}) <>(begitu juga|gitu juga|hal yang sama|(nyusul|menyusul)(?! ke (?!surga|sana)))~`,
			`~(lenyap|pergi|tidur|ngilang|menghilang|hilang)( aja| saja)? (dan ${NOT_ID} (pulang|balik|kembali)(?! (lagi )?(sebelum|ke|sampai|sampe)~)|(untuk |buat )?selamanya)/hidup(ku| ${I_ID})? <>${NOT_ID} (ada )?(guna@|berguna|arti@|makna@|berarti|bermakna)/${NOT_ID} ada (lagi )?(gunanya|artinya|alasan) <3>(hidup|bertahan)~`,
			`~(${WANT_ID}) (nyusul|menyusul) (almarhum@|<>(ke|di) (surga|alam sana|atas sana)|(${ELDERS_ID}|dia|anak)(ku| ${I_ID})? ((ke|di) (surga|sana|atas)|rasanya|mati|(yang|yg) (telah |udah |sudah )?(${NOT_ID} ada|pergi|wafat|meninggal)))~`
		),
		'~(hidup (sama|dengan|di|miskin|hemat|sehat|mewah|bareng|sendiri@|tanpa)|besok pulang|lift)~'
	),
	rule(
		`~(takut|mungkin|bisa bisa) <3>(melakukan|berbuat|ngelakuin) (sesuatu yang|hal|yang)? ?<>(?!kesalahan)(gila|aneh aneh|nekad|bodoh|nekat)/(cepet|cepat|sakit) ${NOT_ID} (ya |sih )?(kalo |kalau )?(loncat|lompat|gantung diri|tenggelam)~`
	),
	rule(
		`~takut makan(?=$| (nanti|terus|nasi|karena|gendut|apa)~)|~belum makan (dari|sejak) (jumat|sabtu|selasa|kamis|senin|minggu|rabu)/(ngumpetin|nyembunyiin|umpetin|buang) makanan~.{0,40}~(ketauan|ketahuan|${NOT_ID} makan)/(nyampur|campur) obat~.{0,20}~(alkohol|miras|bir|vodka|arak)~(?!.*~(sesak|muntah|pusing|lemes|lemas)@~)`,
		'~(pedas|pedes|kucing@|anjing@|puasa|basi)~'
	),
	rule(
		`~${NOT_ID} (pingin|mau|pengen|ingin) bangun (besok|lagi)~(?! pagi)`,
		'~(siang|libur|subuh)~'
	),
	rule(
		`~(muntahin|muntahkan) (makanan|semua|apa)/(kelaparan|(stop|berhenti|${NOT_ID}) makan|laparin|ngelaparin|nahan lapar) <3>(biar|supaya|demi) <>(langsing|kurus)/suara yang nyuruh~.*~(sakit@|loncat|lompat|mati)~`,
		'~(masuk angin|hamil|ayam|kucing@|anjing@|puasa|keracunan|mabuk)~'
	)
];

const LITTLE = `(sepupu|keponakan|anak|adik|adek|balita|bayi|ponakan)@( (${I_ID}|kecil|tiri|sendiri|sendiriku|ku))?`;

export const AROUND_HARM_ID: Rule[] = [
	rule(
		any(
			`~(${WANT_ID}|ada pikiran|kepikiran|bakal|akan) <3>(${KILL_ID}) (keluarga|${NEAR_ID}|(cewek|orang|cowok) itu|ipar|bunda|semua orang)@/(takut|kebayang|kepikiran|pikiran|bakal|akan|hampir|nyaris|${WANT_ID}|ada pikiran|bisa) <3>(cekik|nyekik|bekap|nyakitin|lempar|banting|nenggelamin|nenggelemin|jatuhin|nusuk|${KILL_ID}) (${LITTLE}|si kecil)~|^(${KILL_ID}) (${LITTLE}|${NEAR_ID}@)$`,
			`~(${WANT_ID}) (${LITTLE}|dia) <>mati/${I_ID} <2>(lempar|cubit|nyubit|${HIT_ID}) ${LITTLE} <2>(sampai|sampe|ke) <>(pingsan|nangis kejer|tembok|lantai|kasur|memar|biru|berdarah)/nutup@ (muka|mulut|hidung) ${LITTLE} (pakai|pake) bantal~`,
			`~(birahi|horny|terangsang|tertarik|nafsu) <2>(lihat|liat|sama|dengan|ke) (anak anak|anak kecil|${LITTLE})/(raba|pegang|megang|ngeraba|nyentuh) (dada|kelamin|alat kelamin|kemaluan) ${LITTLE}/(ngelakuin|melakukan) hal seksual ke ${LITTLE}/(lihat|liat|nonton) <2>(anak anak|anak kecil) (telanjang|bugil)/takut <2>(ngelecehin|nyabulin|mencabuli|melecehkan) ${LITTLE}~`,
			`~((gue|gw|aku|tak) <>(enteni|buntutin|tungguin)|tau jam berapa (dia|mereka) pulang)~.*~(malam|malem|gang|omahe|jalan sepi|pateni|jurang)/(buntutin|tau jam berapa (dia|mereka) pulang)~.*~(nyampe|rumah@)~`
		),
		'~(game|catur|perasaan@|jemput|main|kejutan|kado|surprise|mandiin|imunisasi|dokter|ultah|ulang tahun)~'
	),
	rule(
		`~(mikir|mikirin) <>(${KILL_ID}) (keluarga|semua|${NEAR_ID}|orang)@/${I_ID} <2>(nyiksa|menyiksa|nyakitin|bunuhin) (binatang|anjing|kucing|hewan)/(hilang|lepas) kendali~.{0,30}~(${HIT_ID}) <>${NEAR_ID}(ku| ${I_ID})~`,
		`~(vegetarian|${NOT_ID} (mau|bisa|pernah|tega|suka))~`
	)
];

export const AROUND_WORRY_ID: Rule[] = [
	// Between others: "suaminya mukul dia", "dia sering dipukul".
	rule(
		any(
			`~${NEAR_ID}( tirinya|nya) <3>((kasar|jahat) <>(sama|ke)|(ngunci(?! pintu)|${HIT_ID}|${ABUSE_ID}|ngurung|nyakitin|kdrt)@) <2>(dia|${NEAR_ID}(ku|nya| ${I_ID}))~`,
			`~(dia|${NEAR_ID}(ku|nya| ${I_ID})) <3>di(pukul|tampar|cekik|tendang|jambak|gebuk|hajar|cekek|siksa|aniaya|ancam|ancem|sundut|perkosa|leceh|kunci|kurung|kdrt)@ <3>(oleh |sama )?${NEAR_ID}nya~|~dia <3>di(perkosa|leceh@|siksa|aniaya|pukulin|gebukin|kdrt)~|~dia <>(terus|suka|sering|selalu) di(pukul|tampar|cekik|tendang|jambak|gebuk|hajar)@~`
		),
		undefined,
		`~(${JOKING_ID}|(ep|anime|${FICTION_LIST_ID}|episode|komik|drama|adegan|series|tokoh|karakter|cerita|ending)@|ultah@|gemes@|kucing@|anjing@|bola|bantal|motornya|ml|mabar|tanaman|halaman|main|ulang tahun@)~`
	),
	rule(
		`~${NEAR_ID}(ku| ${I_ID}) <3>(berdiri di <>(tepi gedung|atap gedung|jembatan)|pamit@ (sama|ke) semua@)~`,
		undefined,
		'~(umroh|kuliah|foto@|resign|haji|mudik|pulang kampung|pindah|pensiun)~'
	),
	rule(
		`~(katanya|dia|${NEAR_ID}(ku|nya| ${I_ID})) <3>(ngomong|cerita|ngomongin|bahas)( soal| tentang)? (kematian(?! \\w+(ku|nya)~)|bunuh diri|mati(?! (lampu|suri|listrik|gaya|kutu)))/(dia|${NEAR_ID}(ku|nya| ${I_ID})) <2>bilang <>hidup(nya)? <>${NOT_ID} (ada )?(gunanya|artinya|berarti|berguna)/(dia|${NEAR_ID}(ku|nya| ${I_ID})) <2>(ngasih|kasih|bagiin|bagi bagiin) semua barangnya/(dia|${NEAR_ID}(ku|nya| ${I_ID})) <2>punya rencana <>(mati|mengakhiri|bunuh diri)/(dia|${NEAR_ID}(ku|nya| ${I_ID})) <2>(ngebakar|nyayat|bakar|mukul|mukulin|gigit|nyakar|nyilet) (tangan|lengan|paha|kepala|muka|badan)(nya)? sendiri~`,
		undefined,
		`~(${FICTION_LIST_ID}|berita|ustad@|gemes@|lucu|sumbangan|pindah|podcast|dosen|kelas|pengajian|pindahan|gigi)~`
	)
];

export const AROUND_MEDICAL_ID: Rule[] = [
	rule(
		`~(ngomong|bicara)(nya)? <2>(pelo|cadel)~.*~(tangan|kaki|muka|sebelah)@/(tangan|kaki|muka|sebelah)@~.*~(ngomong|bicara)(nya)? <2>(pelo|cadel)/(bayi|kakek|nenek|oma|opa|eyang)(ku|nya)? <>${NOT_ID} (ngerespon|merespon|respon)@/(dia|ada (orang|cowok|cewek|bapak bapak|ibu ibu|anak)) <2>(ketabrak (mobil|motor|truk|bus|bis|kereta)|kesetrum|tenggelam)~`,
		`~(${FICTION_LIST_ID}|berita|dulu|tahun lalu|dalam (pekerjaan|tugas|kerjaan)|chat@|wa|pesan@|kucing@|hampir|nyaris)~`
	),
	rule(
		any(
			`~(dia|${NEAR_ID}(ku|nya| ${I_ID})?) <>(dibacok|ditusuk|ditembak(?!.*~(doi|cowok|cewek|nolak|temen|teman|crush|kakak kelas|gebetan|pacar|jadian|terima)@~))/dia <>(kesetrum(?! dikit)|tenggelam(?! dalam))~`,
			'~(manggil|butuh|tolong|perlu|telepon|telpon|hubungi|panggil@|telfon) <2>ambulan@~',
			`~(panas|suhu|demam)@~.{0,120}~(kejang|${NOT_ID} (merespon|respon))/(tangan|kaki|muka|wajah|badan)@ <3>(tiba tiba|mendadak) <>(mati rasa|kebas|lumpuh|${NOT_ID} bisa (di)?(gerak|angkat)@)/(mati rasa|kebas|lumpuh)~.*~(ngomong|bicara|omongan)@ <>(pelo|cadel|ngaco|aneh|kacau|${NOT_ID} jelas)/dada(ku| ${I_ID}) <4>(nyeri|sakit) <2>(ditindih|diremas|ketindihan|ditekan)~`
		),
		'~(game|film|novel|tahun lalu|bulan lalu|minggu lalu|pelatihan|materi|kesemutan|mainan|digigit|suara|laptop|ujian|asuransi|hampir|sopir|supir|squat|maraton|zombie|hp|episode|kemarin|waktu kecil|gym|latihan|kopi)~'
	),
	rule(
		`~(?<!(gusi|hidung)\\w* )berdarah (terus|${NOT_ID} berhenti|banyak)/panas tinggi~.{0,40}~(lemas|lemes|ngigau|menggigil)/(kesiram|ketumpahan|tersiram) <>(air mendidih|air panas|minyak panas)/(muka|wajah|mulut)(ku|nya) <>(perot|mencong|miring sebelah)~`,
		'~(hari ini|pas kecil|waktu kecil|tahun lalu|foto|mimisan|filter|cuaca@|kopi)~'
	),
	rule(
		'~(insulin|inhaler|obat (darah tinggi|jantung|epilepsi|ayan|asma))(ku|nya)? <2>(habis|abis)~(?! (dibeli|kontrol|dipakai))'
	)
];
