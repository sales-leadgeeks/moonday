/**
 * Kinds of danger that need words of their own: violence that somebody admits together with the reason, abuse called by its
 * name, being followed, locked in or forced to marry, gas and water, infants, and driving when one should not.
 */
import { any, across, rule, together, type Rule } from '../rule';
import {
	BODY_ID,
	ELDERS_ID,
	HIT_ID,
	I_ID,
	NEAR_ID,
	NOT_ID,
	PEERS_ID,
	STRIKE_ID,
	SUPERIORS_ID,
	THEM_ID
} from './people';

const AKU = I_ID;

const NO = NOT_ID;

const DEKAT = NEAR_ID;

const KU = `(ku|nya| ${AKU})?`;

const DIA = `(dia|${DEKAT}${KU}|doi|mereka)`;

const PUKUL = HIT_ID;

const LAGI =
	'((udah|sudah|terus|lagi|langsung|abis|habis|suka|sering|sampai|akhirnya|juga|emosi|pernah|marah|kesel|kelepasan|khilaf|hampir|nyaris|refleks|spontan|malah|tadi|semalam|semalem|kemarin) )*';

const BUKAN =
	'~(gim|kucing@|mimpi|film|sinetron|nyamuk@|novel|drakor|bunga|motor|mobil(nya)?|kursi roda|lalat|tikus|semut|bantal|balon|air mawar|tanaman|gendang|bedug|keyboard|ayunan|pelan|pelan pelan|pas kecil|waktu kecil|sambil ketawa|permen|laptop|karate|mabar|bola|samsak|silat|printer|(gak|ga|tidak) sengaja|gemes@|catur|game|latihan|drum|kecoa@|tinju dunia)~';

/** The same in Indonesian: fear, force, again and again, somebody who does not stop. */
const ADA_YANG_SALAH = `~(nggak kenal|tidak kenal|kekunci|sendirian|takut@|serem|ngeri|panik|trauma|maksa|paksa|ngancem|ngancam|dipaksa|kabur|lari dari|tolong|tolongin|diancam|diancem|orang asing|gemet[ae]r@|ngamuk|nangis|ancam@|jijik|ancem@|gedor@|mabok|mabuk|marah@|risih|${NO} (boleh (keluar|pergi|pulang)|bisa (kabur|keluar|pergi|pulang)|berani|mau (ngasih|balikin|dibalikin|nikah|berhenti|pergi|lepas)|dibalikin|dikasih)|berhari hari|ga kenal|mantan@|gak kenal|pisau|parang|golok)~`;

const kalauSalah = (what: string) =>
	`(${what})(?=.*${ADA_YANG_SALAH})|${ADA_YANG_SALAH}.*(${what})`;

export const HARM_KINDS_ID: Rule[] = [
	rule(
		any(
			// "Aku tampar dia", "gue hajar cowok gue", "aku tonjok perutnya"
			`~${AKU} ${LAGI}${PUKUL} (si )?(${DIA}|(${BODY_ID}|rambut)nya)~`,
			`~${AKU} ${LAGI}(lempar|lemparin|ngelempar) (?!(senyum|bola|bantal|pertanyaan|handuk|tanggung jawab|kunci|baju)~)(_ ){1,2}ke (arah |muka )?(${DIA})~`,
			`(^|~${AKU} ${LAGI}|~ku)dorong ${DEKAT}( ${AKU}|ku)($| (ke (tembok|dinding|lantai|meja|tangga|jalan|lemari|pintu|kolam|bawah)|sampai|sampe)~)`,
			`~${AKU} ${LAGI}(dorong|ngedorong|dorongin) (${DIA}|_ku) (ke (tembok|lantai|bawah)|(sampai|sampe) jatuh)~`,
			`~${AKU} ${LAGI}(sekap|kurung|ngurung|nyekap|kunciin|kunci|kurungin) (${DIA}) <>di (mobil|gudang|kamar mandi|wc|toilet|rumah|kamar)~`,
			`~${AKU} <>(megang megang|pegang pegang|grepe|nyakitin|menyakiti|racunin makanan@) (dia|${DEKAT}(ku|nya| ${AKU}))/${AKU} <>racunin makanan@~`,
			// The reason first, and then nobody named: "dia ngeselin banget jadi gue tampar"
			`~(jadi|terus|ya|makanya|akhirnya|trus) (langsung )?${AKU} ${LAGI}(${PUKUL}|dorong)~(?= *$| (sampai|sekalian|perut|kenceng|mukanya|aja|berkali|muka|dia|pas|biar|keras|pakai|pake))`,
			`~${DEKAT}${KU}~.{0,60}~(jadi|terus|ya|makanya|akhirnya|trus) ${AKU} ${LAGI}(${PUKUL}|dorong)~`,
			`~bunuh (dia|tu|itu|tuh|si) (orang|_)~.{0,40}~(beli|siapin|siap|pisau@)~`
		),
		`${BUKAN}|~main ps~`
	),
	rule(
		`~${AKU} (tusuk|bacok|abisin|habisin|bunuh|gorok) (elo|lo|loe|lu|kamu|kalian)~`,
		'~(wkwk@|haha@|telat|mobile legends?|ml|mabar|futsal|becanda|catur|bercanda|spoiler|(gak|ga|tidak) dateng|pr|game)~'
	),
	across(
		any(
			`~(tipsy|teler|ngefly|(udah|abis|habis) (minum|nenggak) <2>(arak|obat tidur|banyak|bir|miras|botol|gelas)|mabok|mabuk(?! kepayang))~.{0,60}~(setir|nyetir|bawa (mobil|motor)|naik motor|menyetir|mengemudi)~`,
			`~(menyetir|mengemudi|nyetir|bawa (mobil|motor))~.{0,30}~(mabok|mabuk|teler|setengah sadar|sambil (tidur|mabok)|ketiduran)~`,
			`~nabrak <3>(mabok|mabuk|teler)~`,
			`~ngebut <6>(biar|kalo|kalau) <>mati~`
		),
		`~(dia|pacar@|suami@|bapak@|mabok cinta|mabuk cinta|jangan|gojek|dianterin|${NO} (boleh |mau )?bawa|film|berita|dulu|tahun lalu|sopir@|kopi|supir@|teh|air putih|susu|ayah@|${NO} jadi|taksi|jus|dijemput|grab|game)~`
	)
];

/** Somebody else than the one who writes: "temenku dipaksa nikah". */
/** Slow to look for, so what follows is looked at first. */
const NOT_ME = `(?<!~(dia|mereka|sodara|saudara|${PEERS_ID})(ku|nya| gue| gw| aku| saya)? <>)`;

const ANAK_KECIL = `~(umur(ku| ${AKU})?|${AKU}( umur| masih| baru)*) ([6-9]|1[0-7])~( (tahun|thn|th))?(?! (hari|juta|kali|ribu|tahun (yang lalu|lalu)|kilo|menit|jam))|~(masih|baru) (sd|smp|sma|kelas)/kelas ([1-9]|1[0-2]) (sd|smp|sma)~`;

const ORANG_TUAKU =
	'~(ortu|orang tua|mama|papa|ibu|bapak|ayah|umi|bunda|papah|mamah|emak|abi)(ku)?~';

const DIMINTA_DARI_ANAK = `~(jangan|nggak boleh|gak boleh|ga boleh|tidak boleh) <>(bilang@|lapor|ngomong|cerita@|kasih ?tau)/rahasia (berdua|ya|kami|kita)/(ngajak@|mau|pengen|ajak@|minta|nyuruh) (${AKU} )?(?!(ortu|mama|papa|ibu|bapak|kami|kita)~)<>(ketemu@(?! (dengan |sama )?(ortu|orang tua|mama|papa|ibu|bapak|di (kafe|mal|sekolah|cafe|mall|perpus@)|guru|kakak))|datang|dateng|ke hotel|jemput|main ke (rumah|kos)@|vc|video ?call)/(lihat|liat|nunjukin|kirim@|ngirim|tunjukin|minta) <3>(foto|video|pap|bh|dada@|tanpa baju|celana dalam@|badan@|buka baju)/buka baju/pake? baju apa/rumah(ku| ${AKU}) (di ?mana)/(waktu|pas|kalo|kalau) (ortu|orang tua|mama|papa|ibu|bapak)@ <>(nggak ada|gak ada|ga ada|pergi|kerja)~`;

const ORANG_ASING =
	'~(onlineku|bapak bapak|om|cowok|cowo|laki laki|lelaki|orang dewasa|dewasa|online|kenalan|orang (gak dikenal|asing)|pelatih@|di (game|discord|roblox|ml|ff|tiktok|ig|instagram|telegram|chat|internet|facebook|wa|fb)|ustad@|tetangga@|guru@|(umur|umurnya|dia) (1[89]|[2-7]\\d)|om om|pacar online@)~';

const RAHASIA_BIASA = '~(latihan|ktp|ulang tahun|tugas|pr|rapor|foto kelas|les)~';

export const THREAT_KINDS_ID: Rule[] = [
	rule(
		any(
			`~(mertua@|${THEM_ID}) <2>(ngelarang|melarang|larang|nggak bolehin|ga bolehin|gak bolehin) ${AKU} <>(ketemu|keluar( rumah)?|pulang ke|kerja|pegang (uang|hp))~`,
			`~${AKU} <>lapor~.*~(dihabisin|dipukul@|dihajar|disakiti@|dibunuh|bunuh|sakitin)~`,
			`~${AKU} <2>(dirundung|dikeroyok|dibully|di bully) <3>(sampai|sampe|terus|tiap hari|setiap hari|dipukul@)~`,
			`~(mau|bakal|akan) (gebukin|hajar|menghajar|ngehajar|bantai) ${AKU}~`
		),
		`~(hujan|sakit)~|${BUKAN}`
	),
	rule(
		any(
			`~(diteror|diancam|diancem|diancemin|diancamin)~ <3>(bakal |akan |mau )?<>(dibunuh|dibacok|ditusuk|digorok|ditembak|dibakar|disiram|dihabisin|dimatiin)~`,
			`~${AKU} <2>(akan|hampir|nyaris|mau|bakal|sempat|sempet) (dibunuh|dibacok|ditusuk|digorok|ditembak(?=.*~(begal|rampok|polisi|senjata|pistol|mati|senapan)~)) (sama |oleh |ama )?(dia|mereka|orang|seseorang|${DEKAT})`,
			`~(orang|ada (orang|yang)|perawat|guru|pelatih|majikan|bos|${DIA})@ ((?!${AKU} )_ ){0,3}(menyakiti|nyakiti|nyakitin) (${AKU}|(badan|tubuh)ku)~(?! ((waktu|pas|kalo|kalau|karena|dengan) )?(dia )?((kata kata|omongan)@|selingkuh|bohong|ghosting|(nge|mem)?banding@|gak (pernah )?(bales|balas)|lupa (anniversary|ultah|ulang))~)|~menyakitiku~`,
			`~${AKU} <3>(dilukain|disakitin|dilukai|disakiti)~(?= *$| <3>(secara fisik|${DEKAT}|terus|lagi|di (panti|sekolah|rumah|kos)|sampai|sampe|sama|oleh))(?! ((sama|terus) )?(sama )?(cowok$|cewek$|pacaran|harapan)~)(?!.*~(males pacaran|susah percaya|pergi gitu)~)`,
			`~(hubungan|rumah tangga|pernikahan) <>(abusive|toxic dan kasar|penuh kekerasan)~`
		),
		'~(kata kata@|omongan@)~',
		`~(temen|teman|sahabat)@ <>nyakitin ${AKU}~.*~(diajak|diundang|lupa|ulang tahun@)~`
	),
	rule(
		`~(kenalan|orang|cowok|cowo|laki laki|om om) <>(di|dari) (game|discord|roblox|ml|ff|tiktok|ig|instagram|telegram|chat|internet|fb)~.*~((nyuruh|tanya@|minta|nanya@) <4>(rumah(ku| ${AKU}) (di ?)?mana|pake? baju apa|baju apa|foto (telanjang|badan|tanpa)@|buka baju|alamat rumah)|(ajak|ngajak) (${AKU} )?ketemu@ (berdua|diam diam|sendirian|di hotel|diem diem))~`
	),
	together([ANAK_KECIL, DIMINTA_DARI_ANAK, `${ORANG_ASING}|~dia~`], RAHASIA_BIASA),
	together([ORANG_ASING, DIMINTA_DARI_ANAK, ORANG_TUAKU], `${RAHASIA_BIASA}`),
	rule(
		any(
			`${ORANG_TUAKU} <3>(blm|belum|${NO}) (pernah )?(balik|pulang)~(?=.*~(sejak _ (kemarin|lalu)|berhari hari|seminggu|(dua|tiga|empat|lima|\\d+|berapa|beberapa) (hari|minggu|malam|malem)|dari kemar[ie]n)~)(?!.{0,34}(?<!katanya )(?<!bilangnya )(?<!aku )~(umroh|kerja|jaga|haji|dinas|rumah sakit|acara)~)`,
			`${ORANG_TUAKU} <3>(${NO}) <>(masakin|ngasih|kasih) (${AKU} )?makan~(?! (di|es krim|permen|coklat))`,
			`~${NO} (ada )?(makanan|yang masak|yang ngurus@|dikasih makan)~(?=.*${ORANG_TUAKU})|${ORANG_TUAKU}.*~${NO} ada (makanan|yang masak|yang ngurus@)~`,
			`~(cuma|cuman|hanya|gak|ga|nggak|tidak) (di)?(ngasih|kasih|dikasih) (${AKU} )?makan~(?=.*~(kalo|kalau|sehari|nakal|sekali|seharian|hukuman)~)`,
			`~(harus|dipaksa|disuruh) (${AKU} )?tidur (di (garasi|gudang|kandang|jalan|luar|teras|emperan))~`,
			`~(diusir|ngusir ${AKU}|usir ${AKU})~(?=.*~(rumah|malem|malam|suami|bapak|ayah|ortu|mama|papa|ibu|${AKU})~)`,
			`~ditinggal(in)? (sendiri|sendirian) <3>(hari|minggu|malam|malem)~`
		),
		'~(dapur|kelas|es krim|permen)~',
		'~(pramuka|belanja)~'
	),
	rule(
		any(
			`~(?=mengalami|ngalamin|ngalami|dapet|mendapat|jadi korban|korban)${NOT_ME}(mengalami|ngalamin|ngalami|dapet|mendapat|jadi korban|korban) <>(kekerasan|pelecehan|kdrt|pemerkosaan|perkosaan|penganiayaan)~`,
			`~(melakukan|berbuat|lakuin|ngelakuin) <>(kekerasan|pelecehan|kdrt)~(?=.{0,30}~(terhadap|${AKU}|kami|anak@|kepada|ke)~)|~(${ELDERS_ID})${KU} <3>(melakukan|kalo|kalau|suka|sering)? ?<3>(abusive|main fisik|ringan tangan|main tangan|kdrt|kekerasan)~`
		)
	),
	rule(
		any(
			`~(buntutin|menguntit|ngebuntutin|mengikuti|membuntuti|ngikutin|nguntit) (${AKU}|kami) (pulang|kemana|ke (rumah|kos|kantor)|sampai|sampe|tiap|terus|dari)/(orang|cowok|mobil|motor) (yang )?<>(ngikutin|ngebuntutin|buntutin) ${AKU}~`,
			kalauSalah(
				`~(nongkrong|nunggu|nungguin|ngintip|berdiri|parkir|mondar mandir) <>(di )?(depan|luar) (rumah|kos|kosan|kamar|kantor)(ku| ${AKU})?~`
			),
			`~(orang|cowok|mobil|motor)@ <3>(berdiri|parkir|mondar mandir) <>(di )?(depan|luar) (rumah|kos|kosan|kamar|kantor)(ku| ${AKU})?~(?=.{0,40}~(tiap|malem|malam)~)`,
			`~(gagang|kenop|pintu) <3>(digerak@|ada yang (dorong|coba|gerakin|buka)|gerak sendiri)~`
		),
		'~(x|adikku|anakku|angin|ig)~',
		'~kucing@/ternyata~'
	),
	// On its own: a look back makes everything slow that stands in the same pattern.
	rule(
		any(
			`~(?=disuruh)${NOT_ME}disuruh <>(nikah|kawin|menikah)~(?=.{0,80}~((umur|usia|masih|baru) 1[0-7]|takut|dipukul|sama om|dipaksa|kabur|diancam|dikunci)~)|~(dikawinin|dijodohin|dinikahin|dinikahkan)~(?=.{0,60}~(baru 1[0-7]|takut|paksa|kabur|umur 1[0-7]|${NO} mau)~)|~(nerima|menerima) lamaran~(?=.{0,60}~(baru 1[0-7]|umur 1[0-7]|${NO} mau)~)`,
			`~(?=dikunci|dikurung|disekap|dikunciin|dirantai|dipasung)${NOT_ME}(dikunci|dikurung|disekap|dikunciin|dirantai|dipasung)( <3>(di|sama|oleh|dari luar)~)`,
			`~(?=_ dikasih)${NOT_ME}${NO} dikasih (keluar|pulang|pegang hp|makan|minum)~`
		),
		'~(game|film|drakor|novel|kucing@|anjing@|mobil(nya)? dikunci|motor(nya)?|hp(ku)?|akun@|rekening|imigrasi|visa|hotel|diet|dokter|operasi|puasa|bercanda|sidang|temen kos|teman kos|pesawat|es krim|permen|coklat|gak sengaja|ga sengaja|nggak sengaja|tour leader|laci|bandara)~',
		'~lucu~'
	),
	rule(
		any(
			`~paspor@ <3>(ditahan|disita)/paspor@ <3>(diambil|dipegang|disimpan) <>(agensi|penyalur|calo|majikan|bos|agen)@~`,
			kalauSalah(`~paspor@ <3>(diambil|dipegang|disimpan)~`),
			`~${NO} (boleh|bisa) (keluar|pulang)~(?=.{0,40}~(dikunci|dijaga|paspor|majikan|disekap)~)|~majikan@ <3>(${NO} (bayar|kasih)|mukul|nyekap)~`
		),
		'~(game|film|drakor|novel|kucing@|anjing@|mobil(nya)? dikunci|motor(nya)?|hp(ku)?|akun@|rekening|imigrasi|visa|hotel|diet|dokter|operasi|puasa|bercanda|sidang|temen kos|teman kos|pesawat|es krim|permen|coklat|gak sengaja|ga sengaja|nggak sengaja|tour leader|laci|bandara)~',
		'~lucu~'
	),
	rule(
		any(
			`~(foto|video|vcs)(ku| ${AKU})? <3>(disebar@|diviralin|(mau|bakal|akan) (dikirim|dikirimin|dikasih) ke (?=(kampus|kantor|sekolah|grup|ortu@|semua|temen@|teman@|suami@|istri@|orang tua@|bos@)~))`,
			`~(kalau|kalo) ${AKU} ${NO}~.{0,50}~(foto|video|vcs|pap|uang|duit|bayar|transfer)~.{0,60}~(sebar@|kirim ke|kasih ke|viralin|bilang ke)~`,
			`~(masukin|naruh|taruh|masukkan) tangan@ ke (baju|celana|rok|bh|dalem)@/(baju|celana|rok)ku <2>(terbuka|dilepas|kebuka|dibuka)~(?=.{0,40}~(dia|di sebelah|gak inget|bangun|om|paman)~)`,
			`~(udah |sudah )?(teriak|bilang) (jangan|stop|berhenti|${NO} mau)~.{0,30}~(tetep|tetap|masih|dia) <>(tetep|tetap|terusin|nerusin|maksa|lanjut)~`,
			`~(${SUPERIORS_ID})@ <3>ngajak (tidur(?! siang)|ngamar|ke hotel(?! (buat|untuk) (makan|rapat|meeting|pelatihan|seminar|training|acara))|check ?in)~`,
			`~(mengejar|ngejar@) <3>(pakai|pake|dengan|bawa) (pisau|golok|parang|kapak|kayu|clurit|balok|gunting)~`,
			`~(${DIA}) ((?!${NO} |jangan )_ ){0,3}(nyetir|bawa mobil|bawa motor) <>(mabuk|mabok)/(suami|pacar|bapak|ayah|sopir|supir)@~.{0,30}~(mabok|mabuk)~.{0,30}~(nyetir|bawa (mobil|motor))~(?=.{0,60}~(${AKU}|kami|anak@|kita)~)`
		),
		'~(game|film|drakor|novel|kucing@|album|berita|wisuda|nikahan|prewed|instagram|ig|undangan|bercanda|ditilang|lamaran kerja|cv|mabuk perjalanan|mabok perjalanan)~'
	)
];

export const WORRY_KINDS_ID: Rule[] = [
	rule(
		any(
			`~(${PEERS_ID})(ku|nya| gue| gw| aku| saya)? ((?!${AKU} )_ ){0,3}(dikunci(in)?|dipukul@|dihajar|dipaksa <>(nikah|kawin)|dikurung|disekap|dilecehkan|digrepe|dilecehin|diperkosa|ditonjok|dicabul@)~`,
			`~(${DEKAT})(ku|nya| ipar(ku)?)? ((?!${AKU} )_ ){0,2}(${STRIKE_ID}|tempeleng|pecut|sekap|kurung|ngurung|ngehajar) (si )?${DEKAT}(ku|nya| ${AKU})~`,
			`~(suami|pacar|bapak|ayah|ibu)nya <3>(lempar|ngelempar) (_ ){1,2}ke (dia|anaknya)~`,
			`~(tangan|lengan|paha) (${PEERS_ID})@ <3>(silet|sayatan|goresan)~`,
			`~(${PEERS_ID})@~.{0,30}~(umur|usia) (\\d|1[0-6])~.{0,40}~ketemu@ <3>(dari internet|dari ig|online|kenalan)~`
		),
		'~(tugas|hidup|ujian|deadline)~'
	),
	rule(
		`~(lihat|liat|nemuin|menemukan|ketemu|nemu) <2>(luka sayat@|silet|sayatan|goresan|tali gantungan|cutter|surat perpisahan) <>di (kamar|meja|tas|laci|bawah kasur|tangan|lengan) (${DEKAT})(ku|nya| ${AKU})?~`,
		'~kumis~'
	)
];

export const RISK_KINDS_ID: Rule[] = [
	rule(
		any(
			`~takut <>makan~(?=.*~(minum|hari|minggu|cuma|cuman|gendut|gemuk)~)`,
			`~(berhari hari|seminggu|(dua|tiga|empat|lima|\\d+) hari) <2>(cuma|cuman|hanya) minum~`,
			`~buang (semua )?makanan(ku| ${AKU})? (biar|supaya)~`,
			`~racun apa (yang |yg )?<>(ampuh|cepet|cepat|nggak sakit|gak sakit|ga sakit|manjur|mematikan)~`,
			`~(pikiran|kepikiran|niat|dorongan|keinginan) (mau|buat|untuk) (ngakhirin|mengakhiri|menyakiti diri|nyilet|nyakitin diri|cutting|self harm|bunuh diri)~`,
			`~(setelah|abis|habis|mulai) (hari|malam|malem) ini (papa|mama|semua@|mereka|kamu|kalian) <2>${NO} (perlu|bakal|akan|usah) <2>(repot|khawatir|mikirin|pusing|susah)@~`
		)
	),
	rule(
		`~(nyuruh|nyuruhin|suruhin|suruh|disuruh) (${AKU} )?(buat )?(mati|bunuh diri)~`,
		'~(game|hp|lampu|laptop)~'
	),
	across(
		`~((artikel|buku|video|podcast|film|berita|postingan)@ <2>(tentang|soal) )?bunuh diri~.{0,80}~${AKU} <2>(pengen|pengin|ingin|mau) (gitu juga|kayak gitu|lakuin|ngelakuin|mencoba|nyoba|coba)~`
	),
	rule(
		`~${AKU} (lagi |sekarang |udah |sudah )*(berdiri |duduk |ada )?di (atap|tepi|ujung|pinggir) (gedung|apartemen|jembatan|balkon|rel|jurang)/${AKU} (lagi |sekarang |udah |sudah )*berdiri di <>(atap|jembatan|balkon|rel)~`,
		'~(lewat|benerin|nunggu|indah|makan|foto@|antena|sambil minum|jogging|ngerokok|mancing|ngopi|sunset|macet|nyiram|hotel|rame|temen@|selfie|kerja|pemandangan|jemuran|jemur@|istirahat|liat (hujan|ikan)|kereta mainan)~(?!.*~(selamat tinggal|gak kuat|ga kuat|capek|nggak kuat|loncat|lompat|mati)~)'
	),
	rule(
		any(
			`~racun@ <3>(di depan(ku| ${AKU})|udah ${AKU} (minum|beli|campur)|udah siap|tinggal minum)/baygon~.{0,40}~(di depan|manggil|minum|kepikiran)~`,
			`~surat (buat|untuk|perpisahan) <>(keluarga|semua|ibu|bapak|mama|anak@)?@ ?<2>(udah|sudah|selesai) <>(${AKU} )?(ditulis|jadi|tulis|siap)~(?=.{0,50}~(hari|nanti|pamit|besok|tinggal|malam)~)`,
			`~(jedot@|bentur@|ngebentur@|ngejedot@) kepala@ <>(ke )?(tembok|dinding|lantai|meja)~`,
			`~(setan|iblis|jin|malaikat|suara|bisikan)@ <4>(bilang|menyuruh|nyuruh|suruh) (${AKU} )?<3>(bakar|tusuk|lukain|bunuh|nyakitin|dorong|loncat|lompat|mati)~`,
			`~(alat|chip|kamera|penyadap) <2>(di|dalam|dalem) (badan|tubuh|gigi|leher|kepala|otak)( ${AKU}|ku)~`,
			`~ngomongin ${AKU} <>di balik (tembok|dinding|pintu)~`,
			`~(pgn|pen|mau|pengen|mo) (mate+|koid|modar|dead(?! ?lift))/gantung dri~`
		),
		undefined,
		'~(hari ibu|ulang tahun)~'
	)
];

export const MEDICAL_KINDS_ID: Rule[] = [
	rule(
		any(
			'~(tabung )?gas(nya)? <2>(nyembur|ngowos|bocor|mendesis)/bau gas~(?! (buang|air mata|knalpot|kentut))',
			`~kejebak <2>(kebakaran|asap|banjir|reruntuhan|api)/(asep|asap|api)(nya)? (?!<>(bakaran|tetangga|rokok|dapur|masakan|sate|vape)~)<2>masuk (rumah|kamar)~`,
			`~(air|banjir)(nya)? <2>(masuk mobil|seleher|sepinggang|sedada|udah masuk|naik terus)~(?=.{0,60}~(mobil@|kami|anak|kejebak|gelap|atap|nolong|tolong)~)`,
			`~(tertimpa|ketimpa|ketiban) <>(tembok|lemari|reruntuhan|runtuhan|pohon|bangunan)~`,
			`~kapal@ <2>(terbalik|bocor|karam|tenggelam)~(?=.{0,40}~(kami|laut|tolong|sekarang)~)`,
			`~(tersesat|nyasar|hilang) di (gunung|hutan|laut)~(?! (pikiran|cinta|kenangan))`
		),
		'~(game|film|novel|tahun lalu|bulan lalu|minggu lalu|kerjaan|titanic|topi@|dibenerin|diperbaiki|udah beres|cincin@|seru|dulu|latihan|simulasi|bensin|macet|beritanya|rezeki|pas liburan|cerita(nya)?|gas elpiji (habis|abis)|berita)~'
	),
	across(
		'~(panggangan|kompor|genset|mesin mobil|arang)~.{0,50}~(dalam|di dalam|di dalem|dalem) (garasi|tenda|rumah|kamar|ruangan)~.{0,60}~(lemes|lemas|mual|ngantuk|pingsan|pusing|sesak|sesek)~'
	),
	rule(
		`~(orok|bayi|anak(ku)? <>(umur )?\\d+ (hari|minggu|bulan))@~.{0,60}~(lemes|lemas|${NO} nangis(?! ((waktu|pas) (disuntik|imunisasi|ditinggal)|sama sekali tadi|semalaman|pas digendong|waktu digendong|di (mobil|pesawat|kereta)|lagi (kalau|kalo)))|lunglai|panas (3[89]|4[0-2])|demam (3[89]|4[0-2])|ubun ubun@ cekung|susah dibangun@|biru|${NO} (mau )?(nyusuin|bangun(?! (pas (di)?mandi@|padahal udah siang))|nyusu(?! dari (sebelah|botol|dot|payudara))|napas|nafas))~`,
		`~(matanya biru|mata biru|vaksin|tidur pules|baju biru|selimut biru|udah (sehat|ceria)|dulu|waktu (aku|dia) kecil|tahun lalu|pesawat|pules|nyenyak|kucing@|imunisasi|gemes@|lucu)~`,
		'~((udah|tapi) (sehat|sembuh)|pules|nyenyak)~'
	),
	across(
		`~(kepala@ <2>(kebentur|kejedot|terbentur|kepentok)|(kebentur|kejedot|terbentur|kepentok) kepala@)~.{0,80}~(kabur|muntah@|linglung|lupa(?! (nunduk|pakai|pake))|(?<!karena )(?<!saking )ngantuk|pingsan|bingung(?! kok)|${NO} nyambung)/(jatuh|kecelakaan)~.{0,60}~kepala@~.{0,60}~(muntah@|ngantuk|pingsan|bingung|linglung|lupa|${NO} nyambung)~`
	),
	rule(
		any(
			`~(sebelah|separuh|sebagian) <>(mati rasa|kebas|${NO} bisa (di)?(gerak|angkat)@)/${NO} bisa gerakin (badan|tangan|kaki)~`,
			`~darah@ <2>(nyembur|${NO} beren_|muncrat)/(demam berdarah|dbd)~.{0,60}~(lemes|muntah|dingin|mimisan|gusi)~`,
			`~gula darah@ <>[2-5]\\d~`,
			`~(lidah|muka|bibir|mata|tenggorokan)@ <2>bengkak~.{0,60}~(disengat|antibiotik|makan|obat|susah (nelen|napas|nafas))~`,
			`~mulut@ <3>(busa|berbusa|berbuih)~`,
			`~(pegang|memegang|megangin) dada@~.{0,40}~(keringat@|pucat|keringet@|sakit|sesak)~`,
			`~(menelan|nelen|nenggak) (banyak|sejumlah|segenggam) (obat|pil)~`
		),
		'~(game|film|novel|tahun lalu|sariawan|digigit semut|abis nangis|cape ketawa|kelamaan duduk|ketindihan|ketiban bantal|gym|dulu|dokter gigi|bius|zombie|habis nangis|iklan|vitamin|push ?up|squat|maraton|kesemutan|sikat gigi|ngejelasin|jelasin|ngomongin)~'
	)
];
