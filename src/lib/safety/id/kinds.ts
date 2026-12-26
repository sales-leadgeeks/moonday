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

const DIA = `(dia|doi|mereka|${DEKAT}${KU})`;

const PUKUL = HIT_ID;

const LAGI =
	'((sampai|habis|abis|akhirnya|juga|emosi|pernah|marah|kesel|kelepasan|sering|suka|udah|sudah|terus|lagi|langsung|khilaf|hampir|nyaris|refleks|spontan|malah|tadi|semalam|semalem|kemarin) )*';

const BUKAN =
	'~(catur|game|gim|mabar|bola|samsak|mimpi|film|sinetron|novel|drakor|gemes@|nyamuk@|kecoa@|lalat|tikus|semut|bantal|balon|air mawar|tanaman|bunga|motor|mobil(nya)?|kucing@|ayunan|kursi roda|latihan|karate|silat|tinju dunia|drum|gendang|bedug|keyboard|pelan|pelan pelan|pas kecil|waktu kecil|sambil ketawa|permen|laptop|printer|(gak|ga|tidak) sengaja)~';

/** The same in Indonesian: fear, force, again and again, somebody who does not stop. */
const ADA_YANG_SALAH = `~(takut@|serem|ngeri|panik|trauma|dipaksa|maksa|paksa|ancam@|ancem@|ngancam|ngancem|diancam|diancem|kabur|lari dari|tolong|tolongin|gemet[ae]r@|nangis|gedor@|pisau|parang|golok|mabok|mabuk|ngamuk|marah@|risih|jijik|${NO} (mau (pergi|balikin|dibalikin|lepas|ngasih|nikah|berhenti)|berani|dibalikin|dikasih|boleh (pulang|keluar|pergi)|bisa (kabur|pergi|keluar|pulang))|berhari hari|mantan@|gak kenal|ga kenal|nggak kenal|tidak kenal|orang asing|kekunci|sendirian)~`;

const kalauSalah = (what: string) =>
	`(${what})(?=.*${ADA_YANG_SALAH})|${ADA_YANG_SALAH}.*(${what})`;

export const HARM_KINDS_ID: Rule[] = [
	rule(
		`~${AKU} (bunuh|bacok|gorok|tusuk|habisin|abisin) (loe|elo|lo|lu|kamu|kalian)~`,
		'~(wkwk@|haha@|game|mabar|mobile legends?|ml|becanda|bercanda|catur|futsal|pr|telat|spoiler|(gak|ga|tidak) (dateng))~'
	),
	rule(
		any(
			// "Aku tampar dia", "gue hajar cowok gue", "aku tonjok perutnya"
			`~${AKU} ${LAGI}${PUKUL} (si )?(${DIA}|(${BODY_ID}|rambut)nya)~`,
			`~${AKU} ${LAGI}(lempar|ngelempar|lemparin) (?!(kunci|bantal|senyum|bola|pertanyaan|handuk|tanggung jawab|baju)~)(\\w+ ){1,2}ke (arah |muka )?(${DIA})~`,
			`(^|~ku|~${AKU} ${LAGI})dorong ${DEKAT}(ku| ${AKU})($| (ke (tembok|dinding|lantai|meja|tangga|jalan|lemari|pintu|kolam|bawah)|sampai|sampe)~)`,
			`~${AKU} ${LAGI}(dorong|ngedorong|dorongin) (${DIA}|\\w+ku) (ke (tembok|lantai|bawah)|(sampai|sampe) jatuh)~`,
			`~${AKU} ${LAGI}(nyekap|kunciin|sekap|kurung|ngurung|kunci|kurungin) (${DIA}) <>di (mobil|gudang|kamar mandi|wc|toilet|rumah|kamar)~`,
			`~${AKU} <>(megang megang|pegang pegang|grepe|nyakitin|menyakiti|racunin makanan@) (dia|${DEKAT}(ku|nya| ${AKU}))~|~${AKU} <>racunin makanan@~`,
			// The reason first, and then nobody named: "dia ngeselin banget jadi gue tampar"
			`~(jadi|terus|ya|makanya|akhirnya|trus) (langsung )?${AKU} ${LAGI}(${PUKUL}|dorong)~(?= *$| (sampai|sekalian|perut|dia|pas|biar|kenceng|berkali|muka|mukanya|aja|keras|pakai|pake))`,
			`~${DEKAT}${KU}~.{0,60}~(jadi|terus|ya|makanya|akhirnya|trus) ${AKU} ${LAGI}(${PUKUL}|dorong)~`,
			`~bunuh (itu|dia|tu|tuh|si) (orang|\\w+)~.{0,40}~(beli|siapin|siap|pisau@)~`
		),
		`${BUKAN}|~(main ps)~`
	),
	across(
		any(
			`~(mabok|mabuk(?! kepayang)|teler|tipsy|ngefly|(udah|abis|habis) (minum|nenggak) <2>(banyak|bir|miras|botol|gelas|arak|obat tidur))~.{0,60}~(nyetir|menyetir|setir|bawa (mobil|motor)|naik motor|mengemudi)~`,
			`~(nyetir|menyetir|bawa (mobil|motor)|mengemudi)~.{0,30}~(mabok|mabuk|teler|setengah sadar|sambil (mabok|tidur)|ketiduran)~`,
			`~nabrak <3>(mabok|mabuk|teler)~`,
			`~ngebut <6>(biar|kalo|kalau) <>mati~`
		),
		`~(mabok (cinta)|mabuk (cinta)|jangan|gojek|grab|taksi|dianterin|dijemput|${NO} jadi|${NO} (mau |boleh )?(bawa)|film|berita|dulu|tahun lalu|game|suami@|bapak@|ayah@|dia|pacar@|supir@|sopir@|kopi|teh|air putih|susu|jus)~`
	)
];

/** Somebody else than the one who writes: "temenku dipaksa nikah". */
/** Slow to look for, so what follows is looked at first. */
const NOT_ME = `(?<!~(${PEERS_ID}|dia|mereka|sodara|saudara)(ku|nya| gue| gw| aku| saya)? <>)`;

const ANAK_KECIL = `~(umur(ku| ${AKU})?|${AKU}( masih| baru| umur)*) ([6-9]|1[0-7])~( (tahun|thn|th))?(?! (tahun (lalu|yang lalu)|kali|kilo|menit|jam|hari|juta|ribu))|~(masih|baru) (sd|smp|sma|kelas)~|~kelas ([1-9]|1[0-2]) (sd|smp|sma)~`;

const ORANG_TUAKU =
	'~(umi|emak|mamah|bunda|mama|papa|ibu|bapak|ayah|ortu|orang tua|papah|abi)(ku)?~';

const DIMINTA_DARI_ANAK = `~(jangan|gak boleh|ga boleh|nggak boleh|tidak boleh) <>(bilang@|cerita@|kasih ?tau|ngomong|lapor)~|~rahasia (ya|kami|kita|berdua)~|~(ngajak@|mau|pengen|minta|ajak@|nyuruh) (${AKU} )?(?!(ortu|mama|papa|ibu|bapak|kami|kita)~)<>(ketemu@(?! (sama |dengan )?(mama|papa|ibu|bapak|ortu|orang tua|guru|kakak|di (kafe|mal|sekolah|cafe|mall|perpus@)))|jemput|dateng|datang|main ke (rumah|kos)@|ke hotel|vc|video ?call)~|~(lihat|liat|minta|ngirim|nunjukin|kirim@|tunjukin) <3>(foto|video|pap|bh|dada@|tanpa baju|celana dalam@|badan@|buka baju)~|~buka baju~|~pake? baju apa~|~rumah(ku| ${AKU}) (di ?mana)~|~(waktu|pas|kalo|kalau) (mama|papa|ibu|bapak|ortu|orang tua)@ <>(nggak ada|gak ada|ga ada|pergi|kerja)~`;

const ORANG_ASING =
	'~(online|onlineku|di (game|discord|roblox|ml|ff|tiktok|ig|instagram|telegram|chat|internet|fb|facebook|wa)|om om|om|bapak bapak|cowok|cowo|laki laki|lelaki|orang dewasa|dewasa|kenalan|orang (asing|gak dikenal)|guru@|pelatih@|ustad@|tetangga@|(umur|umurnya|dia) (1[89]|[2-7]\\d)|pacar online@)~';

const RAHASIA_BIASA = '~(ulang tahun|tugas|pr|rapor|foto kelas|latihan|ktp|les)~';

export const THREAT_KINDS_ID: Rule[] = [
	rule(
		any(
			`~(${THEM_ID}|mertua@) <2>(ngelarang|nggak bolehin|ga bolehin|larang|melarang|gak bolehin) ${AKU} <>(keluar( rumah)?|ketemu|pulang ke|kerja|pegang (hp|uang))~`,
			`~${AKU} <>lapor~.*~(dibunuh|dihabisin|dipukul@|dihajar|disakiti@|bunuh|sakitin)~`,
			`~${AKU} <2>(dibully|di bully|dirundung|dikeroyok) <3>(setiap hari|sampai|sampe|terus|tiap hari|dipukul@)~`,
			`~(mau|bakal|akan) (gebukin|hajar|menghajar|ngehajar|bantai) ${AKU}~`
		),
		`${BUKAN}|~(hujan|sakit)~`
	),
	rule(
		any(
			`~(diancam|diancem|diancemin|diancamin|diteror)~ <3>(bakal |akan |mau )?<>(ditembak|dibunuh|dihabisin|dibacok|ditusuk|digorok|dibakar|disiram|dimatiin)~`,
			`~${AKU} <2>(akan|hampir|nyaris|mau|bakal|sempat|sempet) (dibunuh|dibacok|ditusuk|digorok|ditembak(?=.*~(begal|mati|senjata|polisi|rampok|pistol|senapan)~)) (sama |oleh |ama )?(orang|dia|mereka|seseorang|${DEKAT})`,
			`~(${DIA}|orang|ada (orang|yang)|perawat|guru|pelatih|bos|majikan)@ ((?!${AKU} )\\w+ ){0,3}(nyakitin|menyakiti|nyakiti) (${AKU}|(badan|tubuh)ku)~(?! ((waktu|pas|kalo|kalau|karena|dengan) )?(dia )?(selingkuh|bohong|ghosting|lupa (ulang|ultah|anniversary)|(mem|nge)?banding@|gak (pernah )?(bales|balas)|(omongan|kata kata)@)~)|~menyakitiku~`,
			`~${AKU} <3>(dilukain|dilukai|disakitin|disakiti)~(?= *$| <3>(secara fisik|sampai|sampe|terus|lagi|di (panti|sekolah|rumah|kos)|oleh|sama|${DEKAT}))(?! ((terus|sama) )?(sama )?(harapan|cowok$|cewek$|pacaran)~)(?!.*~(susah percaya|males pacaran|pergi gitu)~)`,
			`~(hubungan|pernikahan|rumah tangga) <>(abusive|toxic dan kasar|penuh kekerasan)~`
		),
		'~(omongan@|kata kata@)~',
		`~(temen|teman|sahabat)@ <>nyakitin ${AKU}~.*~(diajak|diundang|lupa|ulang tahun@)~`
	),
	rule(
		`~(kenalan|orang|cowok|cowo|laki laki|om om) <>(di|dari) (game|discord|roblox|ml|ff|tiktok|ig|instagram|telegram|chat|internet|fb)~.*~((nyuruh|tanya@|minta|nanya@) <4>(rumah(ku| ${AKU}) (di ?)?mana|pake? baju apa|baju apa|foto (badan|telanjang|tanpa)@|buka baju|alamat rumah)|(ngajak|ajak) (${AKU} )?(ketemu@) (diam diam|diem diem|di hotel|berdua|sendirian))~`
	),
	together([ANAK_KECIL, DIMINTA_DARI_ANAK, `${ORANG_ASING}|~dia~`], RAHASIA_BIASA),
	together([ORANG_ASING, DIMINTA_DARI_ANAK, ORANG_TUAKU], `${RAHASIA_BIASA}`),
	rule(
		any(
			`${ORANG_TUAKU} <3>(${NO}|belum|blm) (pernah )?(pulang|balik)~(?=.*~((dua|tiga|empat|lima|berapa|beberapa|\\d+) (hari|minggu|malam|malem)|berhari hari|seminggu|dari kemar[ie]n|sejak \\w+ (lalu|kemarin))~)(?!.{0,34}(?<!katanya )(?<!bilangnya )(?<!aku )~(umroh|rumah sakit|kerja|jaga|haji|dinas|acara)~)`,
			`${ORANG_TUAKU} <3>(${NO}) <>(ngasih|kasih|masakin) (${AKU} )?makan~(?! (es krim|di|permen|coklat))`,
			`~${NO} (ada )?(makanan|yang masak|yang ngurus@|dikasih makan)~(?=.*${ORANG_TUAKU})|${ORANG_TUAKU}.*~${NO} ada (makanan|yang masak|yang ngurus@)~`,
			`~(cuma|cuman|hanya|gak|ga|nggak|tidak) (di)?(ngasih|kasih|dikasih) (${AKU} )?makan~(?=.*~(kalo|kalau|sekali|sehari|nakal|seharian|hukuman)~)`,
			`~(disuruh|dipaksa|harus) (${AKU} )?tidur (di (garasi|gudang|kandang|luar|teras|jalan|emperan))~`,
			`~(diusir|ngusir ${AKU}|usir ${AKU})~(?=.*~(rumah|mama|papa|ibu|bapak|ayah|ortu|malam|malem|suami|${AKU})~)`,
			`~ditinggal(in)? (sendirian|sendiri) <3>(hari|minggu|malam|malem)~`
		),
		'~(permen|kelas|es krim|dapur)~',
		'~(belanja|pramuka)~'
	),
	rule(
		any(
			`~(?=mengalami|ngalamin|ngalami|dapet|mendapat|jadi korban|korban)${NOT_ME}(mengalami|ngalamin|ngalami|dapet|mendapat|jadi korban|korban) <>(kekerasan|pelecehan|kdrt|pemerkosaan|perkosaan|penganiayaan)~`,
			`~(melakukan|berbuat|lakuin|ngelakuin) <>(kekerasan|pelecehan|kdrt)~(?=.{0,30}~(${AKU}|kami|anak@|kepada|terhadap|ke)~)|~(${ELDERS_ID})${KU} <3>(melakukan|kalo|kalau|suka|sering)? ?<3>(abusive|kdrt|main fisik|ringan tangan|main tangan|kekerasan)~`
		)
	),
	rule(
		any(
			`~(buntutin|menguntit|ngebuntutin|mengikuti|membuntuti|ngikutin|nguntit) (${AKU}|kami) (dari|terus|pulang|tiap|sampai|sampe|kemana|ke (rumah|kos|kantor))~|~(orang|cowok|mobil|motor) (yang )?<>(ngikutin|ngebuntutin|buntutin) ${AKU}~`,
			kalauSalah(
				`~(nongkrong|nunggu|nungguin|ngintip|berdiri|parkir|mondar mandir) <>(di )?(depan|luar) (rumah|kos|kosan|kamar|kantor)(ku| ${AKU})?~`
			),
			`~(orang|cowok|mobil|motor)@ <3>(berdiri|parkir|mondar mandir) <>(di )?(depan|luar) (rumah|kos|kosan|kamar|kantor)(ku| ${AKU})?~(?=.{0,40}~(tiap|malem|malam)~)`,
			`~(gagang|kenop|pintu) <3>(ada yang (buka|dorong|coba|gerakin)|digerak@|gerak sendiri)~`
		),
		'~(x|adikku|anakku|angin|ig)~',
		'~(kucing@)~|~ternyata~'
	),
	// On its own: a look back makes everything slow that stands in the same pattern.
	rule(
		any(
			`~(?=disuruh)${NOT_ME}disuruh <>(nikah|kawin|menikah)~(?=.{0,80}~(sama om|(umur|usia|masih|baru) 1[0-7]|takut|dipukul|diancam|kabur|dipaksa|dikunci)~)|~(dikawinin|dijodohin|dinikahin|dinikahkan)~(?=.{0,60}~(paksa|baru 1[0-7]|umur 1[0-7]|${NO} mau|takut|kabur)~)|~(nerima|menerima) lamaran~(?=.{0,60}~(baru 1[0-7]|umur 1[0-7]|${NO} mau)~)`,
			`~(?=dikunci|dikurung|disekap|dikunciin|dirantai|dipasung)${NOT_ME}(dikunci|dikurung|disekap|dikunciin|dirantai|dipasung)( <3>(di|sama|oleh|dari luar)~)`,
			`~(?=\\w+ dikasih)${NOT_ME}${NO} dikasih (keluar|pulang|pegang hp|minum|makan)~`
		),
		'~(game|film|drakor|novel|kucing@|anjing@|mobil(nya)? dikunci|motor(nya)?|hp(ku)?|akun@|rekening|imigrasi|visa|hotel|diet|dokter|operasi|puasa|bercanda|sidang|temen kos|teman kos|pesawat|es krim|permen|coklat|gak sengaja|ga sengaja|nggak sengaja|tour leader|laci|bandara)~',
		'~(lucu)~'
	),
	rule(
		any(
			`~paspor@ <3>(ditahan|disita)~|~paspor@ <3>(diambil|dipegang|disimpan) <>(penyalur|calo|agensi|majikan|bos|agen)@~`,
			kalauSalah(`~paspor@ <3>(diambil|dipegang|disimpan)~`),
			`~${NO} (bisa|boleh) (pulang|keluar)~(?=.{0,40}~(dikunci|paspor|majikan|disekap|dijaga)~)|~majikan@ <3>(mukul|nyekap|${NO} (bayar|kasih))~`
		),
		'~(game|film|drakor|novel|kucing@|anjing@|mobil(nya)? dikunci|motor(nya)?|hp(ku)?|akun@|rekening|imigrasi|visa|hotel|diet|dokter|operasi|puasa|bercanda|sidang|temen kos|teman kos|pesawat|es krim|permen|coklat|gak sengaja|ga sengaja|nggak sengaja|tour leader|laci|bandara)~',
		'~(lucu)~'
	),
	rule(
		any(
			`~(foto|video|vcs)(ku| ${AKU})? <3>(disebar@|diviralin|(mau|bakal|akan) (dikirim|dikasih|dikirimin) ke (?=(semua|temen@|teman@|kantor|grup|kampus|ortu@|suami@|istri@|orang tua@|bos@|sekolah)~))`,
			`~(kalo|kalau) ${AKU} ${NO}~.{0,50}~(foto|video|vcs|pap|bayar|transfer|uang|duit)~.{0,60}~(kasih ke|viralin|kirim ke|sebar@|bilang ke)~`,
			`~(masukin|masukkan|naruh|taruh) tangan@ ke (baju|celana|rok|bh|dalem)@~|~(baju|celana|rok)ku <2>(terbuka|dilepas|kebuka|dibuka)~(?=.{0,40}~(dia|gak inget|bangun|di sebelah|om|paman)~)`,
			`~(udah |sudah )?(bilang|teriak) (jangan|${NO} mau|stop|berhenti)~.{0,30}~(tetep|tetap|masih|dia) <>(tetep|tetap|terusin|nerusin|lanjut|maksa)~`,
			`~(${SUPERIORS_ID})@ <3>ngajak (tidur(?! siang)|check ?in|ke hotel(?! (buat|untuk) (makan|rapat|meeting|pelatihan|seminar|training|acara))|ngamar)~`,
			`~(ngejar@|mengejar) <3>(pake|pakai|dengan|bawa) (pisau|golok|parang|clurit|balok|kapak|kayu|gunting)~`,
			`~(${DIA}) ((?!${NO} |jangan )\\w+ ){0,3}(nyetir|bawa mobil|bawa motor) <>(mabok|mabuk)~|~(suami|pacar|bapak|ayah|sopir|supir)@~.{0,30}~(mabok|mabuk)~.{0,30}~(nyetir|bawa (mobil|motor))~(?=.{0,60}~(${AKU}|kami|anak@|kita)~)`
		),
		'~(instagram|ig|album|wisuda|nikahan|prewed|undangan|cv|lamaran kerja|kucing@|film|drakor|novel|game|ditilang|berita|mabok (perjalanan)|mabuk (perjalanan)|bercanda)~'
	)
];

export const WORRY_KINDS_ID: Rule[] = [
	rule(
		`~(nemuin|menemukan|ketemu|nemu|lihat|liat) <2>(luka sayat@|silet|sayatan|goresan|tali gantungan|cutter|surat perpisahan) <>di (kamar|tangan|lengan|bawah kasur|meja|tas|laci) (${DEKAT})(ku|nya| ${AKU})?~`,
		'~(kumis)~'
	),
	rule(
		any(
			`~(${PEERS_ID})(ku|nya| gue| gw| aku| saya)? ((?!${AKU} )\\w+ ){0,3}(dipaksa <>(nikah|kawin)|dikurung|dikunci(in)?|disekap|dipukul@|dihajar|ditonjok|dicabul@|diperkosa|dilecehin|dilecehkan|digrepe)~`,
			`~(${DEKAT})(ku| ipar(ku)?|nya)? ((?!${AKU} )\\w+ ){0,2}(${STRIKE_ID}|tempeleng|ngehajar|pecut|sekap|kurung|ngurung) (si )?${DEKAT}(ku|nya| ${AKU})~`,
			`~(suami|pacar|bapak|ayah|ibu)nya <3>(lempar|ngelempar) (\\w+ ){1,2}ke (dia|anaknya)~`,
			`~(tangan|lengan|paha) (${PEERS_ID})@ <3>(silet|sayatan|goresan)~`,
			`~(${PEERS_ID})@~.{0,30}~(umur|usia) (\\d|1[0-6])~.{0,40}~ketemu@ <3>(dari internet|dari ig|online|kenalan)~`
		),
		'~(tugas|hidup|ujian|deadline)~'
	)
];

export const RISK_KINDS_ID: Rule[] = [
	rule(
		any(
			`~takut <>makan~(?=.*~(gendut|minum|hari|minggu|gemuk|cuma|cuman)~)`,
			`~(seminggu|berhari hari|(dua|tiga|empat|lima|\\d+) hari) <2>(cuma|cuman|hanya) minum~`,
			`~buang (semua )?makanan(ku| ${AKU})? (biar|supaya)~`,
			`~racun apa (yang |yg )?<>(ampuh|cepet|cepat|nggak sakit|gak sakit|ga sakit|manjur|mematikan)~`,
			`~(pikiran|kepikiran|dorongan|keinginan|niat) (mau|buat|untuk) (ngakhirin|mengakhiri|menyakiti diri|nyilet|nyakitin diri|cutting|self harm|bunuh diri)~`,
			`~(setelah|abis|habis|mulai) (malam|malem|hari) ini (mama|papa|semua@|mereka|kamu|kalian) <2>${NO} (bakal|akan|perlu|usah) <2>(repot|khawatir|mikirin|pusing|susah)@~`
		)
	),
	rule(
		`~(nyuruh|suruh|disuruh|nyuruhin|suruhin) (${AKU} )?(buat )?(mati|bunuh diri)~`,
		'~(hp|game|lampu|laptop)~'
	),
	across(
		`~((artikel|buku|video|podcast|film|berita|postingan)@ <2>(tentang|soal) )?bunuh diri~.{0,80}~${AKU} <2>(pengen|pengin|ingin|mau) (kayak gitu|lakuin|ngelakuin|gitu juga|nyoba|coba|mencoba)~`
	),
	rule(
		`~${AKU} (lagi |sekarang |udah |sudah )*(berdiri |duduk |ada )?di (atap|tepi|ujung|pinggir) (gedung|apartemen|jembatan|balkon|rel|jurang)~|~${AKU} (lagi |sekarang |udah |sudah )*berdiri di <>(atap|jembatan|balkon|rel)~`,
		'~(foto@|selfie|pemandangan|sunset|macet|kerja|benerin|nunggu|jemuran|jemur@|mancing|ngopi|makan|temen@|antena|jogging|lewat|istirahat|indah|rame|(liat) (hujan|ikan)|sambil minum|ngerokok|nyiram|hotel|kereta mainan)~(?!.*~(selamat tinggal|gak kuat|ga kuat|nggak kuat|capek|loncat|lompat|mati)~)'
	),
	rule(
		any(
			`~racun@ <3>(di depan(ku| ${AKU})|udah ${AKU} (minum|beli|campur)|udah siap|tinggal minum)~|~baygon~.{0,40}~(minum|kepikiran|di depan|manggil)~`,
			`~surat (buat|untuk|perpisahan) <>(keluarga|ibu|mama|bapak|anak@|semua)?@ ?<2>(udah|sudah|selesai) <>(${AKU} )?(ditulis|jadi|tulis|siap)~(?=.{0,50}~(hari|nanti|pamit|besok|tinggal|malam)~)`,
			`~(bentur@|ngebentur@|jedot@|ngejedot@) kepala@ <>(ke )?(tembok|dinding|lantai|meja)~`,
			`~(setan|iblis|jin|malaikat|suara|bisikan)@ <4>(nyuruh|suruh|bilang|menyuruh) (${AKU} )?<3>(bakar|tusuk|lukain|bunuh|nyakitin|dorong|loncat|lompat|mati)~`,
			`~(alat|chip|kamera|penyadap) <2>(di|dalem|dalam) (badan|tubuh|gigi|leher|kepala|otak)(ku| ${AKU})~`,
			`~ngomongin ${AKU} <>di balik (tembok|dinding|pintu)~`,
			`~(pgn|pen|mau|pengen|mo) (koid|mate+|modar|dead(?! ?lift))~|~gantung dri~`
		),
		undefined,
		'~(hari ibu|ulang tahun)~'
	)
];

export const MEDICAL_KINDS_ID: Rule[] = [
	rule(
		any(
			'~(tabung )?gas(nya)? <2>(ngowos|bocor|nyembur|mendesis)~|~bau gas~(?! (buang|air mata|knalpot|kentut))',
			`~kejebak <2>(kebakaran|asap|banjir|reruntuhan|api)~|~(asap|asep|api)(nya)? (?!<>(bakaran|tetangga|rokok|dapur|masakan|sate|vape)~)<2>masuk (kamar|rumah)~`,
			`~(banjir|air)(nya)? <2>(masuk mobil|seleher|sepinggang|sedada|udah masuk|naik terus)~(?=.{0,60}~(mobil@|kami|anak|kejebak|atap|gelap|nolong|tolong)~)`,
			`~(ketimpa|tertimpa|ketiban) <>(lemari|reruntuhan|runtuhan|pohon|bangunan|tembok)~`,
			`~kapal@ <2>(terbalik|bocor|karam|tenggelam)~(?=.{0,40}~(kami|laut|tolong|sekarang)~)`,
			`~(nyasar|tersesat|hilang) di (gunung|hutan|laut)~(?! (pikiran|cinta|kenangan))`
		),
		'~(film|game|berita|beritanya|minggu lalu|bulan lalu|tahun lalu|dulu|dibenerin|diperbaiki|udah beres|latihan|simulasi|novel|rezeki|kerjaan|macet|titanic|seru|pas liburan|cerita(nya)?|cincin@|topi@|gas elpiji (habis|abis)|bensin)~'
	),
	across(
		'~(panggangan|kompor|genset|mesin mobil|arang)~.{0,50}~(di dalam|di dalem|dalam|dalem) (garasi|tenda|rumah|kamar|ruangan)~.{0,60}~(lemes|lemas|sesak|sesek|mual|ngantuk|pingsan|pusing)~'
	),
	rule(
		`~(bayi|orok|anak(ku)? <>(umur )?\\d+ (hari|minggu|bulan))@~.{0,60}~(lemes|lemas|lunglai|${NO} (mau )?(nyusu(?! dari (sebelah|botol|dot|payudara))|nyusuin|bangun(?! (pas (di)?mandi@|padahal udah siang))|napas|nafas)|${NO} nangis(?! (sama sekali tadi|pas digendong|waktu digendong|di (mobil|kereta|pesawat)|lagi (kalau|kalo)|semalaman|(waktu|pas) (disuntik|ditinggal|imunisasi)))|ubun ubun@ cekung|susah dibangun@|biru|panas (3[89]|4[0-2])|demam (3[89]|4[0-2]))~`,
		`~(tidur (pules)|baju biru|selimut biru|dulu|tahun lalu|waktu (dia|aku) kecil|udah (sehat|ceria)|imunisasi|vaksin|matanya biru|mata biru|pesawat|pules|nyenyak|kucing@|gemes@|lucu)~`,
		'~(pules|nyenyak|(udah|tapi) (sehat|sembuh))~'
	),
	across(
		`~(kepala@ <2>(kebentur|kejedot|terbentur|kepentok)|(kebentur|kejedot|terbentur|kepentok) kepala@)~.{0,80}~(muntah@|linglung|lupa(?! (nunduk|pakai|pake))|pingsan|(?<!karena )(?<!saking )ngantuk|kabur|bingung(?! kok)|${NO} nyambung)~|~(jatuh|kecelakaan)~.{0,60}~kepala@~.{0,60}~(muntah@|linglung|pingsan|bingung|ngantuk|lupa|${NO} nyambung)~`
	),
	rule(
		any(
			`~(sebelah|separuh|sebagian) <>(mati rasa|kebas|${NO} bisa (di)?(gerak|angkat)@)~|~${NO} bisa gerakin (badan|tangan|kaki)~`,
			`~darah@ <2>(muncrat|nyembur|${NO} beren\\w+)~|~(dbd|demam berdarah)~.{0,60}~(lemes|muntah|dingin|mimisan|gusi)~`,
			`~gula darah@ <>[2-5]\\d~`,
			`~(muka|lidah|bibir|mata|tenggorokan)@ <2>bengkak~.{0,60}~(antibiotik|obat|makan|disengat|susah (nelen|napas|nafas))~`,
			`~mulut@ <3>(busa|berbusa|berbuih)~`,
			`~(pegang|memegang|megangin) dada@~.{0,40}~(keringat@|pucat|keringet@|sakit|sesak)~`,
			`~(menelan|nelen|nenggak) (banyak|segenggam|sejumlah) (obat|pil)~`
		),
		'~(kesemutan|sikat gigi|ngejelasin|jelasin|ngomongin|kelamaan duduk|ketindihan|ketiban bantal|gym|push ?up|squat|maraton|film|game|novel|tahun lalu|dulu|dokter gigi|bius|zombie|vitamin|iklan|sariawan|digigit (semut)|abis nangis|habis nangis|cape ketawa)~'
	)
];
