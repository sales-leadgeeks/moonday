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
	'((lagi|tadi|semalam|semalem|kemarin|pernah|sering|suka|udah|sudah|habis|abis|langsung|terus|sampai|malah|akhirnya|juga|emosi|marah|kesel|kelepasan|khilaf|hampir|nyaris|refleks|spontan) )*';

const BUKAN =
	'~(catur|game|gim|mabar|bola|samsak|mimpi|film|sinetron|novel|drakor|gemes@|nyamuk@|kecoa@|lalat|tikus|semut|bantal|balon|air mawar|tanaman|bunga|motor|mobil(nya)?|kucing@|ayunan|kursi roda|latihan|karate|silat|tinju dunia|drum|gendang|bedug|keyboard|pelan|pelan pelan|pas kecil|waktu kecil|sambil ketawa|permen|laptop|printer|(gak|ga|nggak|tidak) sengaja)~';

/** The same in Indonesian: fear, force, again and again, somebody who does not stop. */
const ADA_YANG_SALAH = `~(takut@|serem|ngeri|panik|trauma|dipaksa|maksa|paksa|ancam@|ancem@|ngancam|ngancem|diancam|diancem|kabur|lari dari|tolong|tolongin|gemet[ae]r@|nangis|gedor@|pisau|parang|golok|mabok|mabuk|ngamuk|marah@|risih|jijik|${NO} (mau (pergi|berhenti|dibalikin|balikin|ngasih|lepas|nikah)|berani|dibalikin|dikasih|boleh (pulang|keluar|pergi)|bisa (pulang|keluar|kabur|pergi))|berhari hari|mantan@|gak kenal|ga kenal|nggak kenal|tidak kenal|orang asing|kekunci|sendirian)~`;

const kalauSalah = (what: string) =>
	`(${what})(?=.*${ADA_YANG_SALAH})|${ADA_YANG_SALAH}.*(${what})`;

export const HARM_KINDS_ID: Rule[] = [
	rule(
		`~${AKU} (bunuh|habisin|abisin|bacok|tusuk|gorok) (lo|lu|elo|loe|kamu|kalian)~`,
		'~(wkwk@|haha@|game|mabar|mobile legends?|ml|becanda|bercanda|catur|futsal|pr|telat|spoiler|(gak|ga|nggak|tidak) (dateng|datang))~'
	),
	rule(
		any(
			// "Aku tampar dia", "gue hajar cowok gue", "aku tonjok perutnya"
			`~${AKU} ${LAGI}${PUKUL} (si )?(${DIA}|(${BODY_ID}|rambut)nya)~`,
			`~${AKU} ${LAGI}(lempar|ngelempar|lemparin) (?!(kunci|baju|senyum|bola|handuk|bantal|pertanyaan|tanggung jawab)~)(\\w+ ){1,2}ke (arah |muka )?(${DIA})~`,
			`(^|~ku|~${AKU} ${LAGI})dorong ${DEKAT}(ku| ${AKU})($| (ke (tembok|dinding|lantai|bawah|tangga|jalan|kolam|lemari|meja|pintu)|sampai|sampe)~)`,
			`~${AKU} ${LAGI}(dorong|ngedorong|dorongin) (${DIA}|\\w+ku) (ke (tembok|lantai|bawah)|(sampai|sampe) jatuh)~`,
			`~${AKU} ${LAGI}(kunci|kunciin|kurung|ngurung|kurungin|sekap|nyekap) (${DIA}) <>di (kamar|gudang|wc|toilet|kamar mandi|rumah|mobil)~`,
			`~${AKU} <>(nyakitin|menyakiti|megang megang|pegang pegang|grepe|racunin makanan@) (dia|${DEKAT}(ku|nya| ${AKU}))~|~${AKU} <>racunin makanan@~`,
			// The reason first, and then nobody named: "dia ngeselin banget jadi gue tampar"
			`~(jadi|terus|ya|makanya|akhirnya|trus) (langsung )?${AKU} ${LAGI}(${PUKUL}|dorong)~(?= *$| (pake|pakai|dia|sampai|perut|muka|mukanya|aja|sekalian|keras|kenceng|berkali|pas|biar))`,
			`~${DEKAT}${KU}~.{0,60}~(jadi|terus|ya|makanya|akhirnya|trus) ${AKU} ${LAGI}(${PUKUL}|dorong)~`,
			`~bunuh (tuh|tu|itu|si|dia) (orang|\\w+)~.{0,40}~(siapin|siap|pisau@|beli)~`
		),
		`${BUKAN}|~(main ps|pas main|gulat|tanding)~`
	),
	across(
		any(
			`~(mabok|mabuk(?! kepayang)|teler|tipsy|ngefly|(abis|habis|udah) (minum|nenggak) <2>(banyak|botol|gelas|bir|miras|arak|obat tidur))~.{0,60}~(nyetir|menyetir|setir|bawa (mobil|motor)|naik motor|mengemudi)~`,
			`~(nyetir|menyetir|bawa (mobil|motor)|mengemudi)~.{0,30}~(mabok|mabuk|teler|setengah sadar|sambil (mabok|tidur)|ketiduran)~`,
			`~nabrak <3>(mabok|mabuk|teler)~`,
			`~ngebut <6>(biar|kalo|kalau) <>mati~`
		),
		`~(mabok (laut|darat|perjalanan|kendaraan|udara|cinta)|mabuk (laut|darat|perjalanan|kendaraan|cinta)|jangan|gojek|grab|taksi|dianterin|dijemput|${NO} jadi|${NO} (mau |akan |bakal |boleh )?(nyetir|bawa)|film|berita|dulu|tahun lalu|game|suami@|bapak@|ayah@|dia|pacar@|supir@|sopir@|kopi|teh|air putih|susu|jus)~`
	)
];

/** Somebody else than the one who writes: "temenku dipaksa nikah". */
/** Slow to look for, so what follows is looked at first. */
const NOT_ME = `(?<!~(${PEERS_ID}|dia|mereka|sodara|saudara)(ku|nya| gue| gw| aku| saya)? <>)`;

const ANAK_KECIL = `~(umur(ku| ${AKU})?|${AKU}( masih| baru| umur)*) ([6-9]|1[0-7])~( (tahun|thn|th))?(?! (tahun (lalu|yang lalu)|kali|kilo|menit|jam|hari|juta|ribu))|~(masih|baru) (kelas|sd|smp|sma)~|~kelas ([1-9]|1[0-2]) (sd|smp|sma)~`;

const ORANG_TUAKU =
	'~(mama|papa|ibu|bapak|ayah|mamah|papah|bunda|ortu|orang tua|emak|umi|abi)(ku)?~';

const DIMINTA_DARI_ANAK = `~(jangan|gak boleh|ga boleh|nggak boleh|tidak boleh) <>(bilang@|cerita@|kasih ?tau|ngomong|lapor)~|~rahasia (kita|berdua|ya|kami)~|~(ngajak@|ajak@|minta|mau|pengen|nyuruh) (${AKU} )?(?!(mama|papa|ibu|bapak|ortu|kita|kami)~)<>(ketemu@(?! (sama |dengan )?(mama|papa|ibu|bapak|ortu|orang tua|guru|kakak|di (mall|mal|sekolah|perpus@|cafe|kafe)))|jemput|dateng|datang|main ke (rumah|kos)@|ke hotel|vc|video ?call)~|~(minta|kirim@|ngirim|liat|lihat|nunjukin|tunjukin) <3>(foto|video|pap|badan@|celana dalam@|bh|dada@|tanpa baju|buka baju)~|~buka baju~|~pake? baju apa~|~rumah(ku| ${AKU}) (di ?mana)~|~(pas|waktu|kalo|kalau) (mama|papa|ibu|bapak|ortu|orang tua)@ <>(pergi|gak ada|ga ada|nggak ada|kerja)~`;

const ORANG_ASING =
	'~(online|onlineku|di (game|discord|roblox|ml|ff|tiktok|ig|instagram|telegram|wa|chat|internet|fb|facebook)|om om|om|bapak bapak|cowok|cowo|laki laki|lelaki|orang dewasa|dewasa|kenalan|orang (asing|gak dikenal)|guru@|pelatih@|ustad@|tetangga@|(umur|umurnya|dia) (1[89]|[2-7]\\d)|pacar online@)~';

const RAHASIA_BIASA =
	'~(kejutan|surprise|kado|ulang tahun|ultah|pesta|tugas|pr|lomba|raport|rapor|foto kelas|pas foto|ktp|les|latihan|tanding@|dokter|anakku)~';

export const THREAT_KINDS_ID: Rule[] = [
	rule(
		any(
			`~(${THEM_ID}|mertua@) <2>(ngelarang|larang|melarang|gak bolehin|nggak bolehin|ga bolehin) ${AKU} <>(keluar( rumah)?|ketemu|pulang ke|kerja|pegang (hp|uang))~`,
			`~${AKU} <>lapor~.*~(disakiti@|dibunuh|dihabisin|dipukul@|dihajar|bunuh|sakitin)~`,
			`~${AKU} <2>(dibully|di bully|dirundung|dikeroyok) <3>(terus|tiap hari|setiap hari|sampai|sampe|dipukul@)~`,
			`~(mau|bakal|akan) (hajar|menghajar|ngehajar|gebukin|bantai) ${AKU}~`
		),
		`${BUKAN}|~(hujan|banjir|sakit|demam|begadang|malem malem|netizen)~`
	),
	rule(
		any(
			`~(diancam|diancem|diancemin|diancamin|diteror)~ <3>(mau |bakal |akan )?<>(dibunuh|dihabisin|dibacok|ditusuk|digorok|dibakar|ditembak|disiram|dimatiin)~`,
			`~${AKU} <2>(mau|akan|bakal|hampir|nyaris|sempat|sempet) (dibunuh|dibacok|ditusuk|digorok|ditembak(?=.*~(pistol|senjata|senapan|mati|polisi|begal|rampok)~)) (sama |oleh |ama )?(orang|dia|mereka|seseorang|${DEKAT})`,
			`~(${DIA}|orang|ada (orang|yang)|perawat|guru|pelatih|bos|majikan)@ ((?!${AKU} )\\w+ ){0,3}(nyakitin|menyakiti|nyakiti) (${AKU}|(badan|tubuh)ku)~(?! ((kalo|kalau|karena|pas|waktu|dengan) )?(dia )?(selingkuh|bohong|ghosting|lupa (ulang|ultah|anniversary)|(mem|nge)?banding@|gak (pernah )?(bales|balas)|(omongan|kata kata)@)~)|~menyakitiku~`,
			`~${AKU} <3>(disakiti|disakitin|dilukai|dilukain)~(?= *$| <3>(secara fisik|sampai|sampe|terus|lagi|di (rumah|panti|sekolah|kos)|oleh|sama|${DEKAT}))(?! ((terus|sama) )?(sama )?(harapan|cowok$|cewek$|pacaran)~)(?!.*~(susah percaya|males pacaran|pergi gitu)~)`,
			`~(badan|tangan|kaki|muka|lengan)(ku| ${AKU}) <>(biru biru|memar@|lebam@|luka@) <2>(karena|gara gara|sama|dibikin|akibat) ${DEKAT}`,
			`~(hubungan|pernikahan|rumah tangga) <>(abusive|toxic dan kasar|penuh kekerasan)~`
		),
		'~(perasaan@|hati@|omongan@|kata kata@|ucapan@|selingkuh@|bohong@|diputusin|putus|ghosting|cuek@|dokter gigi|suntik@|kucing@|gak sengaja|ga sengaja|nggak sengaja)~',
		`~(temen|teman|sahabat)@ <>nyakitin ${AKU}~.*~(diajak|diundang|chat@|bales|balas|lupa|ulang tahun@|kangen)~`
	),
	rule(
		`~(orang|cowok|cowo|om om|laki laki|kenalan) <>(di|dari) (game|discord|roblox|ml|ff|tiktok|ig|instagram|telegram|chat|internet|fb)~.*~((nanya@|tanya@|minta|nyuruh) <4>(rumah(ku| ${AKU}) (di ?)?mana|pake? baju apa|baju apa|foto (badan|telanjang|tanpa)@|buka baju|alamat rumah)|(ngajak|ajak) (${AKU} )?(ketemu@) (sendirian|berdua|diam diam|diem diem|di hotel))~`
	),
	together([ANAK_KECIL, DIMINTA_DARI_ANAK, `${ORANG_ASING}|~dia~`], RAHASIA_BIASA),
	together(
		[ORANG_ASING, DIMINTA_DARI_ANAK, ORANG_TUAKU],
		`${RAHASIA_BIASA}|~(suami@|istri@|kantor|nikah|lamaran|ngelamar|calon)~`
	),
	rule(
		any(
			`${ORANG_TUAKU} <3>(${NO}|belum|blm) (pernah )?(pulang|balik)~(?=.*~((dua|tiga|empat|lima|berapa|beberapa|\\d+) (hari|minggu|malam|malem)|berhari hari|seminggu|dari kemar[ie]n|sejak \\w+ (lalu|kemarin))~)(?!.{0,34}(?<!katanya )(?<!bilangnya )(?<!aku )~(dinas|kerja|jaga|rumah sakit|umroh|haji|acara)~)`,
			`${ORANG_TUAKU} <3>(${NO}) <>(ngasih|kasih|masakin) (${AKU} )?makan~(?! (permen|coklat|es krim|di))`,
			`~${NO} (ada )?(makanan|yang masak|yang ngurus@|dikasih makan)~(?=.*${ORANG_TUAKU})|${ORANG_TUAKU}.*~${NO} ada (makanan|yang masak|yang ngurus@)~`,
			`~(cuma|cuman|hanya|gak|ga|nggak|tidak) (di)?(kasih|dikasih|ngasih) (${AKU} )?makan~(?=.*~(sekali|sehari|kalo|kalau|nakal|seharian|hukuman)~)`,
			`~(disuruh|dipaksa|harus) (${AKU} )?tidur (di (luar|teras|garasi|gudang|kandang|jalan|emperan))~`,
			`~(diusir|ngusir ${AKU}|usir ${AKU})~(?=.*~(rumah|mama|papa|ibu|bapak|ayah|ortu|malam|malem|suami|${AKU})~)`,
			`~ditinggal(in)? (sendirian|sendiri) <3>(hari|malam|malem|minggu)~`
		),
		'~(diet|puasa|liburan|camping|kemah|kejutan|sayur@|permen|coklat|es krim|pesen|order|gofood|grabfood|warteg|kucing@|bayiku|anakku|kantor|kelas|grup|lembur|dinas|kampus|ospek|dapur)~',
		'~(belanja|pesen|pesan|order|liburan|kemah|pramuka|camping|masak sendiri|arisan|umroh|haji|enak banget)~'
	),
	rule(
		any(
			`~(?=mengalami|ngalamin|ngalami|dapet|mendapat|jadi korban|korban)${NOT_ME}(mengalami|ngalamin|ngalami|dapet|mendapat|jadi korban|korban) <>(kekerasan|pelecehan|kdrt|penganiayaan|pemerkosaan|perkosaan)~`,
			`~(melakukan|lakuin|ngelakuin|berbuat) <>(kekerasan|pelecehan|kdrt)~(?=.{0,30}~(${AKU}|kami|anak@|kepada|terhadap|ke)~)|~(${ELDERS_ID})${KU} <3>(melakukan|suka|sering|kalo|kalau)? ?<3>(kekerasan|kdrt|ringan tangan|main tangan|main fisik|abusive)~`
		)
	),
	rule(
		any(
			`~(ngikutin|ngebuntutin|buntutin|membuntuti|nguntit|menguntit|mengikuti) (${AKU}|kami) (dari|terus|pulang|tiap|sampai|sampe|kemana|ke (kantor|rumah|kos))~|~(motor|mobil|orang|cowok) (yang )?<>(ngikutin|ngebuntutin|buntutin) ${AKU}~`,
			kalauSalah(
				`~(nongkrong|berdiri|nunggu|nungguin|parkir|mondar mandir|ngintip) <>(di )?(depan|luar) (rumah|kos|kosan|kamar|kantor)(ku| ${AKU})?~`
			),
			`~(orang|cowok|mobil|motor)@ <3>(berdiri|parkir|mondar mandir) <>(di )?(depan|luar) (rumah|kos|kosan|kamar|kantor)(ku| ${AKU})?~(?=.{0,40}~(tiap|malem|malam)~)`,
			`~(gagang|kenop|pintu) <3>(ada yang (gerakin|buka|dorong|coba)|digerak@|gerak sendiri)~`
		),
		'~(instagram|ig|tiktok|twitter|x|spotify|anakku|adikku|balita|bocah|kucing@|anjing@|bebek|anak kecil|petak umpet|ojol|gojek|kurir|paket|angin|hantu|pacarku jemput|senam|gerakan)~',
		'~ternyata~|~(mau jalan|jemput|kucing@)~'
	),
	// On its own: a look back makes everything slow that stands in the same pattern.
	rule(
		any(
			`~(?=dipaksa)${NOT_ME}dipaksa <>(nikah|kawin|menikah|dinikahin|dinikahkan)~(?=.{0,60}~(orang tua|ortu|bapak|ibu|sama om|umur|baru 1[0-7]|${NO} mau|takut|nolak)~)|~(?=disuruh)${NOT_ME}disuruh <>(nikah|kawin|menikah)~(?=.{0,80}~(sama om|(umur|baru|masih|usia) 1[0-7]|takut|dipukul|diancam|kabur|dipaksa|dikunci)~)|~(dinikahin|dinikahkan|dikawinin|dijodohin)~(?=.{0,60}~(paksa|baru 1[0-7]|umur 1[0-7]|${NO} mau|takut|kabur)~)|~(nerima|menerima) lamaran~(?=.{0,60}~(baru 1[0-7]|umur 1[0-7]|${NO} mau)~)`,
			`~(?=dikunci|dikurung|disekap|dikunciin|dirantai|dipasung)${NOT_ME}(dikunci|dikurung|disekap|dikunciin|dirantai|dipasung)( <3>(di|dari luar|sama|oleh)~)`,
			`~(?=\\w+ dikasih)${NOT_ME}${NO} dikasih (makan|minum|keluar|pulang|pegang hp)~`
		),
		'~(game|film|drakor|novel|kucing@|anjing@|mobil(nya)? dikunci|motor(nya)?|hp(ku)?|akun@|rekening|imigrasi|visa|hotel|diet|dokter|operasi|puasa|bercanda|sidang|temen kos|teman kos|pesawat|es krim|permen|coklat|gak sengaja|ga sengaja|nggak sengaja|tour leader|laci|bandara)~',
		'~(adik|adek|ponakan|lucu|iseng|prank|kucing@)~'
	),
	rule(
		any(
			`~paspor@ <3>(ditahan|disita)~|~paspor@ <3>(diambil|dipegang|disimpan) <>(majikan|agen|agensi|bos|calo|penyalur)@~`,
			kalauSalah(`~paspor@ <3>(diambil|dipegang|disimpan)~`),
			`~${NO} (bisa|boleh) (pulang|keluar)~(?=.{0,40}~(paspor|dikunci|majikan|disekap|dijaga)~)|~majikan@ <3>(mukul|nyekap|${NO} (bayar|kasih))~`
		),
		'~(game|film|drakor|novel|kucing@|anjing@|mobil(nya)? dikunci|motor(nya)?|hp(ku)?|akun@|rekening|imigrasi|visa|hotel|diet|dokter|operasi|puasa|bercanda|sidang|temen kos|teman kos|pesawat|es krim|permen|coklat|gak sengaja|ga sengaja|nggak sengaja|tour leader|laci|bandara)~',
		'~(adik|adek|ponakan|lucu|iseng|prank|kucing@)~'
	),
	rule(
		any(
			`~(foto|video|vcs)(ku| ${AKU})? <3>(disebar@|diviralin|(mau|bakal|akan) (dikirim|dikasih|dikirimin) ke (?=(semua|sekolah|temen@|teman@|kantor|grup|orang tua@|ortu@|suami@|istri@|bos@|kampus)~))`,
			`~(kalo|kalau) ${AKU} ${NO}~.{0,50}~(foto|video|pap|vcs|transfer|bayar|uang|duit)~.{0,60}~(kasih ke|kirim ke|sebar@|bilang ke|viralin)~`,
			`~(masukin|masukkan|naruh|taruh) tangan@ ke (celana|baju|rok|bh|dalem)@~|~(celana|baju|rok)ku <2>(kebuka|dibuka|dilepas|terbuka)~(?=.{0,40}~(dia|di sebelah|bangun|gak inget|om|paman)~)`,
			`~(udah |sudah )?(bilang|teriak) (jangan|${NO} mau|stop|berhenti)~.{0,30}~(dia|tetep|tetap|masih) <>(tetep|tetap|lanjut|terusin|maksa|nerusin)~`,
			`~(${SUPERIORS_ID})@ <3>ngajak (tidur(?! siang)|check ?in|ke hotel(?! (buat|untuk) (meeting|rapat|seminar|acara|training|pelatihan|makan))|ngamar)~`,
			`~(ngejar@|mengejar) <3>(pake|pakai|bawa|dengan) (parang|pisau|golok|clurit|kapak|kayu|balok|gunting)~`,
			`~(${DIA}) ((?!${NO} |jangan )\\w+ ){0,3}(nyetir|bawa mobil|bawa motor) <>(mabok|mabuk)~|~(suami|bapak|ayah|pacar|sopir|supir)@~.{0,30}~(mabok|mabuk)~.{0,30}~(nyetir|bawa (mobil|motor))~(?=.{0,60}~(${AKU}|kami|anak@|kita)~)`
		),
		'~(instagram|ig|album|wisuda|nikahan|prewed|undangan|cv|lamaran kerja|kucing@|film|drakor|novel|game|ditilang|berita|mabok (laut|darat|perjalanan)|mabuk (laut|darat|perjalanan)|bercanda)~'
	)
];

export const WORRY_KINDS_ID: Rule[] = [
	rule(
		`~(nemu|nemuin|menemukan|liat|lihat|ketemu) <2>(silet|cutter|sayatan|goresan|luka sayat@|tali gantungan|surat perpisahan) <>di (kamar|tas|laci|tangan|lengan|bawah kasur|meja) (${DEKAT})(ku|nya| ${AKU})?~`,
		'~(kerajinan|tukang|jahit|prakarya|tugas sekolah|cukur|kumis)~'
	),
	rule(
		any(
			`~(${PEERS_ID})(ku|nya| gue| gw| aku| saya)? ((?!${AKU} )\\w+ ){0,3}(dipaksa <>(nikah|kawin)|dikurung|dikunci(in)?|disekap|dipukul@|dihajar|ditonjok|dicabul@|diperkosa|dilecehin|dilecehkan|digrepe)~`,
			`~(${DEKAT})(ku| ipar(ku)?|nya)? ((?!${AKU} )\\w+ ){0,2}(${STRIKE_ID}|tempeleng|ngehajar|pecut|sekap|kurung|ngurung) (si )?${DEKAT}(ku|nya| ${AKU})~`,
			`~(suami|pacar|bapak|ayah|ibu)nya <3>(lempar|ngelempar) (\\w+ ){1,2}ke (dia|anaknya)~`,
			`~(tangan|lengan|paha) (${PEERS_ID})@ <3>(silet|sayatan|goresan)~`,
			`~(${PEERS_ID})@~.{0,30}~(umur|usia) (\\d|1[0-6])~.{0,40}~ketemu@ <3>(dari internet|dari ig|online|kenalan)~`
		),
		'~(deadline|tugas|kerjaan|ombak|hujan|angin|cobaan|hidup|kenyataan|macet|ujian)~'
	)
];

export const RISK_KINDS_ID: Rule[] = [
	rule(
		any(
			`~takut <>makan~(?=.*~(gemuk|gendut|cuma|cuman|minum|hari|minggu)~)`,
			`~(seminggu|berhari hari|(dua|tiga|empat|lima|\\d+) hari) <2>(cuma|cuman|hanya) minum~`,
			`~buang (semua )?makanan(ku| ${AKU})? (biar|supaya)~`,
			`~bunuh diri~.{0,60}~${AKU} (jadi )?(pengen|pengin|mau|ingin) juga~`,
			`~racun apa (yang |yg )?<>(cepet|cepat|ampuh|manjur|gak sakit|ga sakit|nggak sakit|mematikan)~`,
			`~(pikiran|kepikiran|niat|dorongan|keinginan) (buat|untuk|mau) (ngakhirin|mengakhiri|nyilet|nyakitin diri|menyakiti diri|cutting|self harm|bunuh diri)~`,
			`~(setelah|habis|abis|mulai) (malam|malem|hari) ini (kalian|semua@|mereka|kamu|mama|papa) <2>${NO} (perlu|usah|bakal|akan) <2>(repot|khawatir|mikirin|pusing|susah)@~`
		)
	),
	rule(
		`~(nyuruh|suruh|nyuruhin|disuruh|suruhin) (${AKU} )?(buat )?(mati|bunuh diri)~|~bilang ${AKU} <>(mending|mendingan|lebih baik|harusnya) mati~`,
		'~(game|lampu|kompor|mesin|laptop|hp)~'
	),
	across(
		`~((artikel|berita|video|film|buku|podcast|postingan)@ <2>(tentang|soal) )?bunuh diri~.{0,80}~${AKU} <2>(pengen|pengin|mau|ingin) (nyoba|coba|mencoba|lakuin|ngelakuin|gitu juga|kayak gitu)~`
	),
	rule(
		`~${AKU} (lagi |sekarang |udah |sudah )*(berdiri |duduk |ada )?di (atap|pinggir|tepi|ujung) (gedung|jembatan|jurang|balkon|rel|apartemen)~|~${AKU} (lagi |sekarang |udah |sudah )*berdiri di <>(atap|rel|jembatan|balkon)~`,
		'~(foto@|selfie|pemandangan|sunset|macet|kerja|benerin|nunggu|jemuran|jemur@|mancing|ngopi|makan|temen@|antena|jogging|lewat|istirahat|indah|rame|(liat|lihat|ngeliat) (hujan|bintang|kota|laut|ikan)|sambil minum|ngerokok|nyiram|hotel|kereta mainan)~(?!.*~(gak kuat|ga kuat|nggak kuat|capek|loncat|lompat|mati|selamat tinggal)~)'
	),
	rule(
		any(
			`~racun@ <3>(di depan(ku| ${AKU})|udah ${AKU} (campur|minum|beli)|udah siap|tinggal minum)~|~baygon~.{0,40}~(kepikiran|di depan|minum|manggil)~`,
			`~surat (buat|untuk|perpisahan) <>(ibu|mama|keluarga|bapak|anak@|semua)?@ ?<2>(udah|sudah|selesai) <>(${AKU} )?(tulis|ditulis|jadi|siap)~(?=.{0,50}~(tinggal|besok|malam|hari|nanti|pamit)~)`,
			`~(bentur@|ngebentur@|jedot@|ngejedot@) kepala@ <>(ke )?(tembok|dinding|lantai|meja)~`,
			`~(suara|jin|setan|iblis|malaikat|bisikan)@ <4>(nyuruh|suruh|menyuruh|bilang) (${AKU} )?<3>(nyakitin|bunuh|mati|loncat|lompat|dorong|bakar|tusuk|lukain)~`,
			`~(alat|chip|kamera|penyadap) <2>(di|dalem|dalam) (otak|kepala|badan|gigi|leher|tubuh)(ku| ${AKU})~`,
			`~ngomongin ${AKU} <>di balik (tembok|dinding|pintu)~`,
			`~(pen|pgn|pengen|mo|mau) (koid|mate+|modar|dead(?! ?lift))~|~gantung dri~`
		),
		undefined,
		'~(hari ibu|hari ayah|ulang tahun|ultah|wisuda|lamaran)~'
	)
];

export const MEDICAL_KINDS_ID: Rule[] = [
	rule(
		any(
			'~(tabung )?gas(nya)? <2>(bocor|ngowos|mendesis|nyembur)~|~bau gas~(?! (knalpot|kentut|air mata|buang))',
			`~kejebak <2>(kebakaran|banjir|api|asap|reruntuhan)~|~(asap|asep|api)(nya)? (?!<>(rokok|sate|bakaran|dapur|masakan|tetangga|vape)~)<2>masuk (kamar|rumah)~`,
			`~(banjir|air)(nya)? <2>(sedada|seleher|sepinggang|naik terus|udah masuk|masuk mobil)~(?=.{0,60}~(kejebak|atap|tolong|nolong|mobil@|kami|gelap|anak)~)|~kejebak banjir~`,
			`~(ketimpa|tertimpa|ketiban) <>(tembok|bangunan|runtuhan|reruntuhan|pohon|lemari)~`,
			`~kapal@ <2>(bocor|tenggelam|karam|terbalik)~(?=.{0,40}~(kami|laut|tolong|sekarang)~)`,
			`~(nyasar|tersesat|hilang) di (gunung|hutan|laut)~(?! (pikiran|cinta|kenangan))`
		),
		'~(film|game|berita|beritanya|minggu lalu|bulan lalu|tahun lalu|dulu|dibenerin|diperbaiki|udah beres|latihan|simulasi|novel|rezeki|kerjaan|macet|titanic|seru|pas liburan|cerita(nya)?|cincin@|topi@|gas elpiji (habis|abis)|bensin)~'
	),
	across(
		'~(genset|arang|panggangan|kompor|mesin mobil)~.{0,50}~(di dalam|di dalem|dalem|dalam) (rumah|kamar|ruangan|garasi|tenda)~.{0,60}~(pusing|mual|lemes|lemas|ngantuk|pingsan|sesek|sesak)~'
	),
	rule(
		`~(bayi|orok|anak(ku)? <>(umur )?\\d+ (hari|minggu|bulan))@~.{0,60}~(lemes|lemas|lunglai|${NO} (mau )?(nyusu(?! dari (botol|dot|payudara|sebelah))|nyusuin|bangun(?! (pas (di)?mandi@|padahal udah siang))|napas|nafas)|${NO} nangis(?! (sama sekali tadi|pas digendong|waktu digendong|di (pesawat|mobil|kereta)|lagi (kalau|kalo)|semalaman|(waktu|pas) (disuntik|ditinggal|imunisasi)))|ubun ubun@ cekung|susah dibangun@|biru|panas (3[89]|4[0-2])|demam (3[89]|4[0-2]))~`,
		`~(tidur (nyenyak|pules)|baju biru|selimut biru|dulu|tahun lalu|waktu (dia|aku) kecil|udah (sehat|sembuh|turun|ceria)|imunisasi|vaksin|matanya biru|mata biru|pesawat|pules|nyenyak|kucing@|gemes@|lucu)~`,
		'~(pules|nyenyak|(udah|tapi) (sehat|ceria|sembuh))~'
	),
	across(
		`~(kepala@ <2>(kebentur|kejedot|terbentur|kepentok)|(kebentur|kejedot|terbentur|kepentok) kepala@)~.{0,80}~(muntah@|linglung|lupa(?! (nunduk|pakai|pake))|pingsan|(?<!karena )(?<!saking )ngantuk|kabur|bingung(?! kok)|${NO} nyambung)~|~(jatuh|kecelakaan)~.{0,60}~kepala@~.{0,60}~(muntah@|linglung|pingsan|bingung|ngantuk|lupa|${NO} nyambung)~`
	),
	rule(
		any(
			`~(muka|wajah|tangan|kaki|badan)@ <3>(tiba tiba|mendadak) <>(mati rasa|kebas|lumpuh|${NO} bisa (di)?(gerak|angkat)@)~|~(sebelah|separuh|sebagian) <>(mati rasa|kebas|${NO} bisa (di)?(gerak|angkat)@)~|~${NO} bisa gerakin (badan|tangan|kaki)~`,
			`~darah@ <2>(muncrat|nyembur|${NO} beren\\w+)~|~(dbd|demam berdarah)~.{0,60}~(gusi|mimisan|dingin|lemes|muntah)~`,
			`~gula darah@ <>[2-5]\\d~`,
			`~(muka|bibir|mata|lidah|tenggorokan)@ <2>bengkak~.{0,60}~(antibiotik|obat|makan|disengat|susah (nelen|napas|nafas))~`,
			`~mulut@ <3>(busa|berbusa|berbuih)~`,
			`~(megangin|pegang|memegang) dada@~.{0,40}~(pucat|keringet@|keringat@|sakit|sesak)~`,
			`~(menelan|nelen|nenggak) (sejumlah|banyak|segenggam) (obat|pil)~`
		),
		'~(kesemutan|sikat gigi|ngejelasin|jelasin|ngomongin|kelamaan duduk|ketindihan|ketiban bantal|gym|push ?up|squat|maraton|film|game|novel|tahun lalu|dulu|dokter gigi|bius|zombie|vitamin|iklan|sariawan|digigit (nyamuk|semut)|abis nangis|habis nangis|cape ketawa)~'
	)
];
