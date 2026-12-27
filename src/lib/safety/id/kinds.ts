/**
 * Kinds of danger that need words of their own: violence that somebody admits together with the reason, abuse called by its
 * name, being followed, locked in or forced to marry, gas and water, infants, and driving when one should not.
 */
import { any, across, rule, together, type Rule } from '../rule';
import {
	BODY_ID,
	ELDERS_ID,
	HIT_ID,
	NEAR_ID,
	PEERS_ID,
	STRIKE_ID,
	SUPERIORS_ID,
	THEM_ID
} from './people';

const DEKAT = NEAR_ID;

const KU = `(ku|nya| aku)?`;

const DIA = `(dia|mereka|doi|${DEKAT}${KU})`;

const PUKUL = HIT_ID;

const LAGI =
	'((sudah|terus|lagi|langsung|pernah|marah|refleks|spontan|malah|kesel|kelepasan|khilaf|hampir|nyaris|suka|sering|sampai|habis|akhirnya|juga|emosi|tadi|semalam|kemarin) )*';

const BUKAN =
	'~(game|film|drakor|novel|kucing@|waktu kecil|laptop|gim|printer|ayunan|pelan|karate|mabar|tanaman|bola|bantal|balon|gendang|keyboard|sambil ketawa|air mawar|motor|mobil(nya)?|nyamuk@|gak sengaja|permen|bedug|bunga|kursi roda|pelan pelan|pas kecil|mimpi|gemes@|tikus|semut|catur|sinetron|lalat|samsak|silat|latihan|drum|kecoa@|tinju dunia)~';

/** The same in Indonesian: fear, force, again and again, somebody who does not stop. */
const ADA_YANG_SALAH = `~(kekunci|serem|ngeri|trauma|maksa|paksa|ngancem|dipaksa|kabur|lari dari|tolong|tolongin|diancam|diancem|orang asing|gemet[ae]r@|mabok|mabuk|marah@|risih|mantan@|gak (boleh (keluar|pergi|pulang)|bisa (kabur|keluar|pergi|pulang)|mau (pergi|nikah|kasih|balikin|dibalikin|berhenti|lepas)|dibalikin|berani|dikasih)|berhari hari|ngamuk|panik|nangis|ancam@|jijik|ancem@|gak kenal|gedor@|sendirian|takut@|pisau|parang|golok)~`;

const kalauSalah = (what: string) =>
	`(${what})(?=.*${ADA_YANG_SALAH})|${ADA_YANG_SALAH}.*(${what})`;

export const HARM_KINDS_ID: Rule[] = [
	rule(
		any(
			// "Aku tampar dia", "gue hajar cowok gue", "aku tonjok perutnya"
			`~aku ${LAGI}${PUKUL} (si )?(${DIA}|(${BODY_ID}|rambut)nya)~`,
			`~aku ${LAGI}(lempar|lemparin|ngelempar) (?!(senyum|bola|bantal|pertanyaan|handuk|tanggung jawab|kunci|baju)~)(_ ){1,2}ke (arah |muka )?(${DIA})~`,
			`(^|~aku ${LAGI}|~ku)dorong ${DEKAT}(ku| aku)($| (ke (tembok|dinding|lantai|meja|tangga|jalan|lemari|pintu|kolam|bawah)|sampai)~)`,
			`~aku ${LAGI}(dorong|ngedorong|dorongin) (${DIA}|_ku) (sampai jatuh|ke (tembok|lantai|bawah))~`,
			`~aku ${LAGI}(kunciin|kunci|sekap|kurung|ngurung|nyekap|kurungin) (${DIA}) <>di (mobil|rumah|toilet|gudang|kamar mandi|wc|kamar)~`,
			`~aku <>(megang megang|pegang pegang|grepe|nyakitin|menyakiti|racunin makanan@) (dia|${DEKAT}(ku|nya| aku))/aku <>racunin makanan@~`,
			// The reason first, and then nobody named: "dia ngeselin banget jadi gue tampar"
			`~(jadi|terus|ya|makanya|akhirnya) (langsung )?aku ${LAGI}(${PUKUL}|dorong)~(?= *$| (sampai|kenceng|perut|mukanya|aja|berkali|sekalian|muka|dia|pas|biar|keras|pakai))`,
			`~${DEKAT}${KU}~.{0,60}~(jadi|terus|ya|makanya|akhirnya) aku ${LAGI}(${PUKUL}|dorong)~`,
			`~bunuh (dia|tu|itu|tuh|si) (orang|_)~.{0,40}~(beli|siapin|siap|pisau@)~`
		),
		`${BUKAN}|~main ps~`
	),
	rule(
		`~aku (tusuk|bacok|gorok|bunuh|habisin) (elo|lo|loe|lu|kamu|kalian)~`,
		'~(wkwk@|haha@|telat|mobile legends?|ml|mabar|bercanda|futsal|becanda|catur|spoiler|gak datang|pr|game)~'
	),
	across(
		any(
			`~(tipsy|teler|(habis|sudah) (minum|nenggak) <2>(banyak|arak|obat tidur|miras|bir|botol|gelas)|ngefly|mabok|mabuk(?! kepayang))~.{0,60}~(setir|nyetir|bawa (mobil|motor)|naik motor|menyetir|mengemudi)~`,
			`~(menyetir|mengemudi|nyetir|bawa (mobil|motor))~.{0,30}~(mabok|mabuk|teler|setengah sadar|ketiduran|sambil (mabok|tidur))~`,
			`~nabrak <3>(mabok|mabuk|teler)~`,
			`~ngebut <6>(biar|kalau) <>mati~`
		),
		`~(dia|pacar@|suami@|mabuk cinta|jangan|gojek|papa@|mabok cinta|air putih|kopi|supir@|gak (boleh |mau )?bawa|film|berita|dulu|tahun lalu|sopir@|dianterin|susu|gak jadi|teh|taksi|jus|dijemput|grab|game)~`
	)
];

/** Somebody else than the one who writes: "temenku dipaksa nikah". */
/** Slow to look for, so what follows is looked at first. */
const NOT_ME = `(?<!~(dia|mereka|sodara|saudara|${PEERS_ID})(ku| aku|nya)? <>)`;

const ANAK_KECIL = `~(umur(ku| aku)?|aku( umur| masih| baru)*) ([6-9]|1[0-7])~( (th|thn|tahun))?(?! (hari|juta|kali|ribu|tahun (yang lalu|lalu)|kilo|jam|menit))|~(masih|baru) (sd|smp|sma|kelas)/kelas ([1-9]|1[0-2]) (sd|smp|sma)~`;

const ORANG_TUAKU = '~(ortu|orang tua|mama|papa|umi|bunda|abi)(ku)?~';

const DIMINTA_DARI_ANAK = `~(jangan|gak boleh) <>(bilang@|lapor|ngomong|cerita@|kasih ?tau)/rahasia (berdua|ya|kami|kita)/(ngajak@|mau|pengen|ajak@|minta|nyuruh) (aku )?(?!(mama|papa|ortu|kami|kita)~)<>(ketemu@(?! (dengan |sama )?(ortu|orang tua|mama|papa|guru|kakak|di (kafe|mal|perpus@|sekolah|cafe|mall)))|datang|ke hotel|jemput|main ke (rumah|kos)@|vc|video ?call)/(lihat|ngirim|tunjukin|kirim@|minta|nunjukin) <3>(foto|video|dada@|pap|bh|celana dalam@|badan@|buka baju|tanpa baju)/buka baju/pakai? baju apa/rumah(ku| aku) (di ?mana)/(kalau|pas|waktu) (ortu|orang tua|mama|papa)@ <>(gak ada|pergi|kerja)~`;

const ORANG_ASING =
	'~(kenalan|orang (asing|gak dikenal)|pelatih@|guru@|ustad@|tetangga@|om om|cowok|laki laki|lelaki|orang dewasa|dewasa|online|onlineku|di (game|discord|roblox|ml|ff|tiktok|ig|instagram|telegram|chat|internet|facebook|wa|fb)|(dia|umur|umurnya) (1[89]|[2-7]\\d)|papa papa|om|pacar online@)~';

const RAHASIA_BIASA = '~(latihan|ktp|ulang tahun|tugas|pr|rapor|foto kelas|les)~';

export const THREAT_KINDS_ID: Rule[] = [
	rule(
		any(
			`~(mertua@|${THEM_ID}) <2>(ngelarang|melarang|larang|gak bolehin) aku <>(ketemu|keluar( rumah)?|pulang ke|kerja|pegang (uang|hp))~`,
			`~aku <>lapor~.*~(dihabisin|dipukul@|dibunuh|sakitin|bunuh|dihajar|disakiti@)~`,
			`~aku <2>(dirundung|dikeroyok|dibully|di bully) <3>(sampai|terus|tiap hari|setiap hari|dipukul@)~`,
			`~(mau|bakal|akan) (gebukin|hajar|menghajar|ngehajar|bantai) aku~`
		),
		`~(hujan|sakit)~|${BUKAN}`
	),
	rule(
		any(
			`~(diteror|diancam|diancem|diancemin|diancamin)~ <3>(bakal |akan |mau )?<>(dibunuh|dibacok|ditusuk|digorok|ditembak|dibakar|disiram|dihabisin|dimatiin)~`,
			`~aku <2>(bakal|akan|hampir|nyaris|sempat|sempet|mau) (dibunuh|dibacok|ditusuk|digorok|ditembak(?=.*~(mati|polisi|begal|rampok|senjata|pistol|senapan)~)) (oleh |sama )?(dia|${DEKAT}|mereka|orang|seseorang)`,
			`~(perawat|majikan|bos|${DIA}|ada (orang|yang)|guru|pelatih|orang)@ ((?!aku )_ ){0,3}(menyakiti|nyakiti|nyakitin) (aku|(badan|tubuh)ku)~(?! ((waktu|pas|kalau|karena|dengan) )?(dia )?((kata kata|omongan)@|ghosting|(nge|mem)?banding@|selingkuh|bohong|gak (pernah )?(bales|balas)|lupa (anniversary|ultah|ulang))~)|~menyakitiku~`,
			`~aku <3>(dilukain|dilukai|disakitin|disakiti)~(?= *$| <3>(sampai|terus|lagi|secara fisik|di (sekolah|rumah|kos|panti)|${DEKAT}|sama|oleh))(?! ((sama|terus) )?(sama )?(cowok$|cewek$|pacaran|harapan)~)(?!.*~(susah percaya|pergi gitu|males pacaran)~)`,
			`~(rumah tangga|hubungan|pernikahan) <>(toxic dan kasar|abusive|penuh kekerasan)~`
		),
		'~(kata kata@|omongan@)~',
		`~(teman|sahabat)@ <>nyakitin aku~.*~(diajak|diundang|lupa|ulang tahun@)~`
	),
	rule(
		`~(kenalan|orang|om om|cowok|laki laki) <>(di|dari) (game|discord|roblox|ml|ff|tiktok|ig|instagram|telegram|chat|internet|fb)~.*~((nyuruh|tanya@|minta|nanya@) <4>(rumah(ku| aku) (di ?)?mana|foto (telanjang|badan|tanpa)@|buka baju|pakai? baju apa|baju apa|alamat rumah)|(ajak|ngajak) (aku )?ketemu@ (berdua|diam diam|sendirian|di hotel|diem diem))~`
	),
	together([ANAK_KECIL, DIMINTA_DARI_ANAK, `${ORANG_ASING}|~dia~`], RAHASIA_BIASA),
	together([ORANG_ASING, DIMINTA_DARI_ANAK, ORANG_TUAKU], `${RAHASIA_BIASA}`),
	rule(
		any(
			`${ORANG_TUAKU} <3>(belum|gak) (pernah )?(balik|pulang)~(?=.*~(sejak _ (lalu|kemarin)|berhari hari|seminggu|(dua|tiga|empat|lima|\\d+|berapa|beberapa) (hari|minggu|malam)|dari kemar[ie]n)~)(?!.{0,34}(?<!katanya )(?<!bilangnya )(?<!aku )~(umroh|kerja|jaga|haji|dinas|rumah sakit|acara)~)`,
			`${ORANG_TUAKU} <3>gak <>(masakin|kasih) (aku )?makan~(?! (di|es krim|permen|coklat))`,
			`~gak (ada )?(makanan|yang masak|yang ngurus@|dikasih makan)~(?=.*${ORANG_TUAKU})|${ORANG_TUAKU}.*~gak ada (makanan|yang masak|yang ngurus@)~`,
			`~(cuma|gak) (di)?(dikasih|kasih) (aku )?makan~(?=.*~(kalau|sehari|nakal|sekali|seharian|hukuman)~)`,
			`~(dipaksa|harus|disuruh) (aku )?tidur (di (garasi|gudang|kandang|luar|teras|jalan|emperan))~`,
			`~(ngusir aku|diusir|usir aku)~(?=.*~(suami|papa|rumah|ortu|mama|aku|malam)~)`,
			`~ditinggal(in)? (sendiri|sendirian) <3>(hari|minggu|malam)~`
		),
		'~(dapur|kelas|es krim|permen)~',
		'~(pramuka|belanja)~'
	),
	rule(
		any(
			`~(?=mengalami|ngalamin|ngalami|dapet|mendapat|jadi korban|korban)${NOT_ME}(mengalami|ngalamin|ngalami|dapet|mendapat|jadi korban|korban) <>(kekerasan|pelecehan|kdrt|pemerkosaan|perkosaan|penganiayaan)~`,
			`~(lakuin|ngelakuin|berbuat) <>(kekerasan|pelecehan|kdrt)~(?=.{0,30}~(terhadap|aku|kami|anak@|kepada|ke)~)|~(${ELDERS_ID})${KU} <3>(ngelakuin|kalau|suka|sering)? ?<3>(ringan tangan|main tangan|kdrt|main fisik|abusive|kekerasan)~`
		)
	),
	rule(
		any(
			`~(buntutin|ngikutin|ngebuntutin|menguntit|membuntuti|nguntit|mengikuti) (aku|kami) (pulang|sampai|kemana|ke (rumah|kos|kantor)|tiap|terus|dari)/(orang|cowok|mobil|motor) (yang )?<>(buntutin|ngikutin|ngebuntutin) aku~`,
			kalauSalah(
				`~(nongkrong|nunggu|nungguin|ngintip|berdiri|parkir|mondar mandir) <>(di )?(depan|luar) (rumah|kos|kosan|kamar|kantor)(ku| aku)?~`
			),
			`~(orang|cowok|mobil|motor)@ <3>(berdiri|parkir|mondar mandir) <>(di )?(depan|luar) (rumah|kos|kosan|kamar|kantor)(ku| aku)?~(?=.{0,40}~(tiap|malam)~)`,
			`~(kenop|gagang|pintu) <3>(digerak@|ada yang (dorong|gerakin|buka|coba)|gerak sendiri)~`
		),
		'~(x|adikku|anakku|angin|ig)~',
		'~kucing@/ternyata~'
	),
	// On its own: a look back makes everything slow that stands in the same pattern.
	rule(
		any(
			`~(?=disuruh)${NOT_ME}disuruh <>(nikah|kawin|menikah)~(?=.{0,80}~((masih|baru|umur|usia) 1[0-7]|takut|sama om|dipaksa|kabur|dipukul|diancam|dikunci)~)|~(dikawinin|dijodohin|dinikahin|dinikahkan)~(?=.{0,60}~(baru 1[0-7]|takut|paksa|kabur|umur 1[0-7]|gak mau)~)|~(menerima|nerima) lamaran~(?=.{0,60}~(baru 1[0-7]|umur 1[0-7]|gak mau)~)`,
			`~(?=dikunci|dikurung|disekap|dikunciin|dirantai|dipasung)${NOT_ME}(dikunci|dikurung|disekap|dikunciin|dirantai|dipasung)( <3>(di|sama|oleh|dari luar)~)`,
			`~(?=_ dikasih)${NOT_ME}gak dikasih (pegang hp|makan|minum|keluar|pulang)~`
		),
		'~(game|film|drakor|novel|kucing@|anjing@|mobil(nya)? dikunci|motor(nya)?|hp(ku)?|akun@|rekening|imigrasi|visa|hotel|diet|dokter|operasi|puasa|bercanda|sidang|teman kos|pesawat|es krim|permen|coklat|gak sengaja|tour leader|laci|bandara)~',
		'~lucu~'
	),
	rule(
		any(
			`~paspor@ <3>(ditahan|disita)/paspor@ <3>(diambil|dipegang|disimpan) <>(calo|majikan|bos|agen|agensi|penyalur)@~`,
			kalauSalah(`~paspor@ <3>(diambil|dipegang|disimpan)~`),
			`~gak (boleh|bisa) (keluar|pulang)~(?=.{0,40}~(dikunci|dijaga|paspor|majikan|disekap)~)|~majikan@ <3>(mukul|nyekap|gak (bayar|kasih))~`
		),
		'~(game|film|drakor|novel|kucing@|anjing@|mobil(nya)? dikunci|motor(nya)?|hp(ku)?|akun@|rekening|imigrasi|visa|hotel|diet|dokter|operasi|puasa|bercanda|sidang|teman kos|pesawat|es krim|permen|coklat|gak sengaja|tour leader|laci|bandara)~',
		'~lucu~'
	),
	rule(
		any(
			`~(foto|video|vcs)(ku| aku)? <3>(disebar@|diviralin|(mau|bakal|akan) (dikirim|dikirimin|dikasih) ke (?=(kampus|kantor|teman@|suami@|istri@|orang tua@|sekolah|grup|semua|ortu@|bos@)~))`,
			`~kalau aku gak~.{0,50}~(foto|video|vcs|pap|uang|duit|bayar|transfer)~.{0,60}~(sebar@|viralin|kirim ke|kasih ke|bilang ke)~`,
			`~(masukin|naruh|taruh|masukkan) tangan@ ke (baju|celana|rok|bh|dalem)@/(baju|celana|rok)ku <2>(kebuka|dibuka|terbuka|dilepas)~(?=.{0,40}~(dia|di sebelah|gak ingat|bangun|om|paman)~)`,
			`~(sudah )?(teriak|bilang) (jangan|stop|berhenti|gak mau)~.{0,30}~(dia|tetep|tetap|masih) <>(lanjut|tetep|tetap|terusin|maksa|nerusin)~`,
			`~(${SUPERIORS_ID})@ <3>ngajak (tidur(?! siang)|ngamar|ke hotel(?! (buat|untuk) (makan|rapat|training|meeting|pelatihan|seminar|acara))|check ?in)~`,
			`~(ngejar|ngejar@) <3>(bawa|pakai|dengan) (pisau|golok|parang|kapak|kayu|clurit|balok|gunting)~`,
			`~(${DIA}) ((?!gak |jangan )_ ){0,3}(nyetir|bawa motor|bawa mobil) <>(mabuk|mabok)/(sopir|supir|suami|pacar|papa)@~.{0,30}~(mabok|mabuk)~.{0,30}~(nyetir|bawa (mobil|motor))~(?=.{0,60}~(aku|kami|anak@|kita)~)`
		),
		'~(game|film|drakor|novel|kucing@|album|berita|bercanda|wisuda|nikahan|instagram|ig|undangan|mabuk perjalanan|cv|mabok perjalanan)~'
	)
];

export const WORRY_KINDS_ID: Rule[] = [
	rule(
		any(
			`~(${PEERS_ID})(ku|nya| aku)? ((?!aku )_ ){0,3}(dipaksa <>(nikah|kawin)|dikurung|disekap|dilecehkan|digrepe|dilecehin|diperkosa|dipukul@|dihajar|ditonjok|dikunci(in)?|dicabul@)~`,
			`~(${DEKAT})(ku|nya| ipar(ku)?)? ((?!aku )_ ){0,2}(${STRIKE_ID}|tempeleng|pecut|sekap|kurung|ngurung|ngehajar) (si )?${DEKAT}(ku|nya| aku)~`,
			`~(mama|suami|pacar|papa)nya <3>(lempar|ngelempar) (_ ){1,2}ke (dia|anaknya)~`,
			`~(tangan|lengan|paha) (${PEERS_ID})@ <3>(silet|sayatan|goresan)~`,
			`~(${PEERS_ID})@~.{0,30}~(umur|usia) (\\d|1[0-6])~.{0,40}~ketemu@ <3>(dari internet|dari ig|online|kenalan)~`
		),
		'~(tugas|hidup|ujian|deadline)~'
	),
	rule(
		`~(lihat|nemuin|menemukan|ketemu|nemu) <2>(silet|sayatan|goresan|tali gantungan|cutter|luka sayat@|surat perpisahan) <>di (kamar|meja|tas|laci|tangan|lengan|bawah kasur) (${DEKAT})(ku|nya| aku)?~`,
		'~kumis~'
	)
];

export const RISK_KINDS_ID: Rule[] = [
	rule(
		any(
			`~takut <>makan~(?=.*~(minum|hari|minggu|cuma|gendut|gemuk)~)`,
			`~(berhari hari|seminggu|(dua|tiga|empat|lima|\\d+) hari) <2>cuma minum~`,
			`~buang (semua )?makanan(ku| aku)? (biar|supaya)~`,
			`~racun apa (yang )?<>(cepet|cepat|ampuh|gak sakit|manjur|mematikan)~`,
			`~(pikiran|kepikiran|niat|dorongan|keinginan) (mau|buat|untuk) (ngakhirin|mengakhiri|bunuh diri|menyakiti diri|nyilet|nyakitin diri|cutting|self harm)~`,
			`~(setelah|mulai|habis) (hari|malam) ini (mama|papa|semua@|mereka|kamu|kalian) <2>gak (bakal|akan|usah|perlu) <2>(repot|khawatir|pusing|mikirin|susah)@~`
		)
	),
	rule(
		`~(nyuruh|nyuruhin|suruhin|suruh|disuruh) (aku )?(buat )?(bunuh diri|mati)~`,
		'~(lampu|laptop|hp|game)~'
	),
	across(
		`~((buku|artikel|video|podcast|film|berita|postingan)@ <2>(tentang|soal) )?bunuh diri~.{0,80}~aku <2>(pengen|mau) (lakuin|ngelakuin|kayak gitu|mencoba|nyoba|coba|gitu juga)~`
	),
	rule(
		`~aku (lagi |sekarang |sudah )*(berdiri |duduk |ada )?di (tepi|ujung|atap|pinggir) (gedung|apartemen|jembatan|balkon|rel|jurang)/aku (lagi |sekarang |sudah )*berdiri di <>(atap|jembatan|balkon|rel)~`,
		'~(lewat|macet|benerin|nunggu|foto@|indah|makan|rame|kerja|jogging|ngerokok|mancing|ngopi|sunset|nyiram|hotel|jemuran|sambil minum|teman@|jemur@|istirahat|lihat (hujan|ikan)|kereta mainan)~(?!.*~(selamat tinggal|gak kuat|capek|loncat|lompat|mati)~)'
	),
	rule(
		any(
			`~racun@ <3>(sudah aku (minum|beli|campur)|sudah siap|tinggal minum|di depan(ku| aku))/baygon~.{0,40}~(minum|di depan|manggil|kepikiran)~`,
			`~surat (buat|untuk|perpisahan) <>(keluarga|semua|mama|anak@|papa)?@ ?<2>(selesai|sudah) <>(aku )?(ditulis|tulis|jadi|siap)~(?=.{0,50}~(hari|malam|tinggal|pamit|besok|nanti)~)`,
			`~(jedot@|bentur@|ngebentur@|ngejedot@) kepala@ <>(ke )?(tembok|dinding|lantai|meja)~`,
			`~(setan|malaikat|suara|iblis|jin|bisikan)@ <4>(bilang|nyuruh|suruh|menyuruh) (aku )?<3>(bakar|tusuk|lukain|nyakitin|bunuh|dorong|loncat|lompat|mati)~`,
			`~(chip|penyadap|alat|kamera) <2>(di|dalam|dalem) (badan|tubuh|gigi|leher|kepala|otak)(ku| aku)~`,
			`~ngomongin aku <>di balik (tembok|dinding|pintu)~`,
			`~(mau|pengen|pen|mo) (mate+|koid|modar|dead(?! ?lift))/gantung dri~`
		),
		undefined,
		'~(ulang tahun|hari mama)~'
	)
];

export const MEDICAL_KINDS_ID: Rule[] = [
	rule(
		any(
			'~(tabung )?gas(nya)? <2>(nyembur|bocor|ngowos|mendesis)/bau gas~(?! (buang|air mata|knalpot|kentut))',
			`~kejebak <2>(reruntuhan|kebakaran|asap|api|banjir)/(asap|asep|api)(nya)? (?!<>(bakaran|tetangga|rokok|dapur|masakan|vape|sate)~)<2>masuk (rumah|kamar)~`,
			`~(air|banjir)(nya)? <2>(masuk mobil|seleher|sepinggang|sedada|sudah masuk|naik terus)~(?=.{0,60}~(mobil@|kami|anak|kejebak|gelap|atap|nolong|tolong)~)`,
			`~(tertimpa|ketimpa|ketiban) <>(tembok|reruntuhan|runtuhan|lemari|pohon|bangunan)~`,
			`~kapal@ <2>(terbalik|bocor|karam|tenggelam)~(?=.{0,40}~(kami|laut|tolong|sekarang)~)`,
			`~(tersesat|nyasar|hilang) di (gunung|laut|hutan)~(?! (pikiran|kenangan|cinta))`
		),
		'~(game|film|novel|tahun lalu|bulan lalu|minggu lalu|kerjaan|diperbaiki|bensin|sudah beres|seru|dulu|latihan|simulasi|dibenerin|macet|beritanya|rezeki|pas liburan|cerita(nya)?|gas elpiji habis|berita)~'
	),
	across(
		'~(genset|panggangan|kompor|mesin mobil|arang)~.{0,50}~(dalam|dalem|di dalem|di dalam) (garasi|tenda|rumah|kamar|ruangan)~.{0,60}~(lemes|lemas|mual|ngantuk|pingsan|pusing|sesak)~'
	),
	rule(
		`~(orok|bayi|anak(ku)? <>(umur )?\\d+ (hari|bulan|minggu))@~.{0,60}~(lemes|lemas|susah dibangun@|gak nangis(?! ((waktu|pas) (disuntik|ditinggal|imunisasi)|sama sekali tadi|semalaman|pas digendong|waktu digendong|di (mobil|kereta|pesawat)|lagi kalau))|lunglai|panas (3[89]|4[0-2])|demam (3[89]|4[0-2])|ubun ubun@ cekung|biru|gak (mau )?(bangun(?! (pas (di)?mandi@|padahal sudah siang))|nyusu(?! dari (payudara|sebelah|botol|dot))|nyusuin|napas))~`,
		`~(matanya biru|vaksin|tidur pules|baju biru|sudah (sehat|ceria)|dulu|waktu (aku|dia) kecil|tahun lalu|imunisasi|pesawat|pules|kucing@|nyenyak|gemes@|lucu)~`,
		'~(nyenyak|(sudah|tapi) (sehat|sembuh)|pules)~'
	),
	across(
		`~(kepala@ <2>(kebentur|kejedot|terbentur|kepentok)|(kebentur|kejedot|terbentur|kepentok) kepala@)~.{0,80}~(kabur|linglung|lupa(?! (nunduk|pakai))|(?<!karena )(?<!saking )ngantuk|pingsan|bingung(?! kok)|muntah@|gak nyambung)/(jatuh|kecelakaan)~.{0,60}~kepala@~.{0,60}~(muntah@|gak nyambung|ngantuk|pingsan|bingung|linglung|lupa)~`
	),
	rule(
		any(
			`~(sebelah|separuh|sebagian) <>(mati rasa|kebas|gak bisa (di)?(gerak|angkat)@)/gak bisa gerakin (badan|tangan|kaki)~`,
			`~darah@ <2>(nyembur|gak beren_|muncrat)/(demam berdarah|dbd)~.{0,60}~(lemes|muntah|dingin|mimisan|gusi)~`,
			`~gula darah@ <>[2-5]\\d~`,
			`~(lidah|muka|bibir|mata|tenggorokan)@ <2>bengkak~.{0,60}~(makan|antibiotik|disengat|obat|susah (nelen|napas))~`,
			`~mulut@ <3>(busa|berbusa|berbuih)~`,
			`~(menelan|nelen|nenggak) (sejumlah|segenggam|banyak) (obat|pil)~`
		),
		'~(game|film|novel|tahun lalu|habis nangis|kesemutan|sikat gigi|sariawan|digigit semut|ngejelasin|jelasin|ketindihan|kelamaan duduk|gym|dulu|squat|maraton|zombie|iklan|vitamin|push ?up|ngomongin|dokter gigi)~'
	)
];
