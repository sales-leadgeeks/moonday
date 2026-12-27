/** Somebody hurts, threatens, follows, locks in or uses the user: violence with and without its name, sex that was not wanted, a stranger at the door. */
import { any, across, rule, together, type Rule } from '../rule';
import {
	ABOVE_ID,
	ABUSED_ID,
	ABUSE_ID,
	BODY_ID,
	BUKAN,
	BUKAN_KEKERASAN,
	DIA_DEKAT,
	DORONG,
	ELDERS_ID,
	FICTION_LIST_ID,
	HIT_ID,
	JOKING_ID,
	KILL_ID,
	KU,
	LAUGH_ID,
	MENYEMANGATI,
	NEAR_ID,
	NOT_ID,
	NO_DANGER_ID,
	PEERS_ID,
	STRIKE_ID,
	SUPERIORS_ID,
	THEM_ID,
	WHOSE
} from './people';

const ME = `(aku|kami|keluarga(ku| aku))`;

/** Who or what is threatened to keep somebody from leaving. */
const MINE_ID = `(aku|kami|kita|anak anak|(kucing|anjing|${NEAR_ID}|keluarga|anak anak)(ku| kami| kita| aku))`;

/** Pictures nobody else was to see. */
const NAKED =
	'(foto|video|screenshot|gambar|vcs|ss)@ <>(seks|pribadi|syur|yang (aku|kami) kirim|bugil|telanjang)@';

const OF_ME = `((foto|video|screenshot)(ku|nya| aku)|${NAKED})`;

const ORANG = `(dia|mereka|orang|${NEAR_ID}(ku|nya| aku)?( tiri(ku)?)?)`;

const THEY_ID = `(dia|mereka|orang itu|ia|ada orang|cowok itu|laki laki itu|seseorang|doi|${ABOVE_ID}(nya|ku)?( (aku|tiri))?)`;

const VIOLENCE_ID = `(${ABUSE_ID}|kdrt|main tangan (ke|sama)|${HIT_ID}|kasar (ke|sama)|nyakitin fisik|ngelempar|pegang pegang|raba raba)`;

const SIAPA = `(dia|mereka|orang itu|ia|doi|${NEAR_ID}${WHOSE}|seseorang|ada (orang|yang)|perawat@|guru@|bos@)`;

const PARENT = `(${ELDERS_ID}|papa|mama|ortu|orang tua|bunda)`;

const SESEORANG =
	'~(dia|pacar@|suami@|istri@|papa@|kepala sekolah|pengurus|anak anak sekelas|ia|beliau|mantan@|istriku|laki aku|kakak|menantu|mantu|kakak ipar|bojoku|dosen@|teman@|perawat|laki laki|mandor|teman sekos@|papa tiri|sepupu|adik aku|akun fake|tante@|om(nya|ku)?|kakek kakek|papa papa|mamaku|mama tiri|cowok|orang|mertua@|tetangga@|abang|driver|preman|paman@|pak rt|penagih@|keponakan@|papa|mama|atasan@|gebetan|yang punya kos|anak tiri|pelatih|senior|anak laki laki|majikan|guru@|bos@)~';

const MENYAKITI =
	'(~(dibakar|nungguin|bakar|neror|nendang|mukulin|dibunuh|dihabisin|menghabisi|lempar@|ditinju|ngancem|nodongin|membekap|foto porno|nyebar@|dipegang@|raba@|jambak|menjambak|meraba@|ngelus@|remes|nyium|gps|nyumpal|disumpal|nyiram|nyekek|nyekik|nyekik@|nodongkan|ngacungkan|ngasah golok|ditusuk|dijambak|diinjek|ditabrak|diinjak|diludahi|dicambuk|dihajar|ditonjok|dikawinin paksa|dilarang|digembok|grepe@|ngarak|dipaksa|(pegang|megang)@(?! (erat )?tangan(?!.*~((?<!waktu <>|pas <>|biar <>gak )takut|cium@|jijik|risih|maksa|narik|jangan bilang|gak mau|nyium|berdua)~))|dikunci@|pelacak|digampar|nguntit|nusuk@|ditempeleng|narik paksa|narik kerudung|maksa|disebar|menghajar|mukulkan|ditebas|dipatah@|disita|nyebarin|kamera|ngantemi|pukul|mendorong|didorong|ditahan|nahan|digebuk@|dihukum|cabul|minta duit|menjewer|mencubit|tonjok|ditendang|nempelin|membuntuti|ngejar|nunggui|ngehack|melintir|bolak balik di depan|telanjang)~)';

const KE_AKU =
	'(~(aku|kami)/(pintu|kamar|rumah|aku|punggung|motor|tangan|lengan|bibir|wajah|hp|rambut|leher|pinggang|kaki|kepala|muka|perut)(ku| aku)~|_ku~)';

const MENGERIKAN =
	'~(mati|bunuh|hamil|lari|kabur|ngadu|bakal@|tiap (malam|hari|minggu|gajian|jam)|kalau (aku|telat|kabur|ngadu|nolak|minta|gak)|air keras|izin|bukan yang pertama|setiap minggu|kalau (aku|telat|kutolak)|kalau aku|mabok|mabuk|copot|lulus|cemburu|sakit|parang|celurit|dipecat|bukan sekali|berdarah|memar|biru biru|giliranmu|tunggu@|peringatan|gak boleh|dilarang|digembok|gemeteran|padahal aku|takut@|dikunci|sampai (mata|jatuh|pandanganku)|dari luar|sampai (mata|gak)|gelap|nangis|terus|berikutnya|akan@|sudah yang ke_|buka mulut|setrika|pisau@|rontok|gunting|sudah bilang|kontrak aku|dipatahkan|mendem|lapor|putus@|air panas|cerai|bengkak|jangan bilang|gak mau|kemarin kena|keempat|patah|setiap|golok@|diem aja|dijahit@|dibunuh|korban@|tanpa busana|bugil|telanjang)~';

const BERCANDA =
	'~(kucing@|tupperware@|dibunuh _ nih|dilamar|salon|lamaran|ulang tahun|badminton|ultah|oleh oleh|gemas|surprise|qurban|kurban|bayi@ nendang|anjing@|tukang pijat|nonton (sinetron|film)|main game|mobile legend@|futsal|wasit|mabar|pijat|ayam|gorengan|kejutan|dokter gigi|catur|nyamuk@)~';

const ORANG_DEKAT = `(dia|mereka|anak|teman|cucu|orang|doi|${ABOVE_ID})`;

const PLAYFUL_ID = '~(wkwk@|haha@)~';

/** The same in Indonesian: fear, force, again and again, somebody who does not stop. */
const ADA_YANG_SALAH = `~(pisau|golok|parang|berhari hari|tolong|risih|tolongin|diancam|diancem|panik|nangis|ancam@|jijik|orang asing|gak kenal|gemet[ae]r@|dipaksa|mabok|mabuk|marah@|mantan@|ancem@|kekunci|serem|gedor@|ngeri|trauma|lari dari|kabur|ngamuk|sendirian|maksa|paksa|ngancem|gak (mau (pergi|berhenti|nikah|kasih|balikin|dibalikin|lepas)|dibalikin|boleh (pergi|keluar|pulang)|bisa (kabur|pergi|keluar|pulang)|berani|dikasih)|takut@)~`;

const kalauSalah = (what: string) =>
	`(${what})(?=.*${ADA_YANG_SALAH})|${ADA_YANG_SALAH}.*(${what})`;

/** Somebody else than the one who writes: "temenku dipaksa nikah". */
/** Slow to look for, so what follows is looked at first. */
const NOT_ME = `(?<!~(dia|mereka|saudara|sodara|${PEERS_ID})(ku|nya| aku)? <>)`;

const ANAK_KECIL = `~(aku( baru| umur| masih)*|umur(ku| aku)?) ([6-9]|1[0-7])~( (tahun|thn|th))?(?! (jam|kilo|ribu|tahun (lalu|yang lalu)|kali|hari|juta|menit))|~(baru|masih) (sd|smp|sma|kelas)/kelas ([1-9]|1[0-2]) (sd|smp|sma)~`;

const ORANG_TUAKU = '~(abi|umi|mama|papa|ortu|orang tua|bunda)(ku)?~';

const DIMINTA_DARI_ANAK = `~(gak boleh|jangan) <>(bilang@|ngomong|cerita@|lapor|kasih ?tau)/rahasia (ya|berdua|kami|kita)/(mau|pengen|minta|nyuruh|ngajak@|ajak@) (aku )?(?!(papa|mama|ortu|kami|kita)~)<>(ke hotel|jemput|ketemu@(?! (dengan |sama )?(mama|papa|ortu|orang tua|guru|kakak|di (mall|cafe|kafe|mal|perpus@|sekolah)))|main ke (rumah|kos)@|video ?call|vc|datang)/(lihat|tunjukin|ngirim|kirim@|minta|nunjukin) <3>(foto|video|bh|badan@|celana dalam@|pap|dada@|tanpa baju|buka baju)/buka baju/pakai? baju apa/rumah(ku| aku) (di ?mana)/(waktu|pas|kalau) (mama|papa|ortu|orang tua)@ <>(pergi|gak ada|kerja)~`;

const ORANG_ASING =
	'~(pelatih@|guru@|lelaki|papa papa|om|orang dewasa|tetangga@|online|kenalan|orang (gak dikenal|asing)|onlineku|ustad@|dewasa|om om|cowok|laki laki|di (game|discord|roblox|ml|ff|tiktok|ig|instagram|telegram|chat|internet|fb|wa|facebook)|(umur|umurnya|dia) (1[89]|[2-7]\\d)|pacar online@)~';

const RAHASIA_BIASA = '~(tugas|ulang tahun|foto kelas)~';

export const THREATENED_ID: Rule[] = [
	together([ORANG_ASING, DIMINTA_DARI_ANAK, ORANG_TUAKU], `${RAHASIA_BIASA}`),
	rule(
		`${ORANG_DEKAT}(ku|nya| aku)? <5>(ngedorong|mendorong) <2>(aku|punggungku|badanku|kepalaku)`,
		'((buat|untuk|supaya) <>(berkembang|maju|ikut))'
	),
	rule(`(${THEM_ID}) <3>marah~.*~(kelepasan|khilaf|melayang|lempar|main tangan)@`, '(kucing@)'),
	rule(
		`(di|ku)?(siksa|perkosa|lecehin|cekik|lecehkan|sekap|aniaya)(nya)?~.*~aku/aku <4>(diperkosa|dilecehkan|dilecehin|dipukul@|dipukuli|digebuk@|dicekik@|disiksa|dianiaya|disekap|dikdrt|di kdrt|ditusuk|dijambak|disundut|diancam@|diraba@|dikurung|dikuntit|dibuntuti@|ditendang@|digrepe@|ditampar@|dipaksa <>(tidur|berhubungan|ngeseks|melayani|buka baju|kirim foto))`
	),
	rule(
		`(menggauli|ditidurin|nyetubuhi|digrepe@|di grepe|dinikahin paksa|dikawinin paksa|dicium paksa|ditiduri|dipegang pegang|disetubuhi|diremes|diperkaos|mencabuli|diperkosa|digauli|dicabuli|diraba raba|nidurin)~.*~(aku|_ku)/aku <4>(di grepe|dinikahin paksa|dikawinin paksa|dicium paksa|ditidurin|${ABUSED_ID}|diperkaos)`
	),
	rule(
		any(
			`(mertua@|${THEM_ID}) <2>(ngelarang|melarang|larang|gak bolehin) aku <>(pegang (hp|uang)|pulang ke|kerja|ketemu|keluar( rumah)?)`,
			`aku <>lapor~.*~(sakitin|dipukul@|dibunuh|disakiti@|dihajar|bunuh|dihabisin)`,
			`aku <2>(dikeroyok|dibully|di bully|dirundung) <3>(sampai|terus|tiap hari|setiap hari|dipukul@)`,
			`(mau|bakal|akan) (gebukin|hajar|menghajar|bantai|ngehajar) aku`
		),
		`${BUKAN}|~hujan~`
	),
	together([ANAK_KECIL, DIMINTA_DARI_ANAK, `${ORANG_ASING}|~dia`], RAHASIA_BIASA),
	rule(
		`${ORANG_DEKAT}(ku|nya| aku)? <5>(nonjok|nendang|nyeret|ngurung|ngunci|nampar|nyiram|mukulin|gebukin|ngusir|ngelempar|nyubitin|nyekek|nyekik|nyetrika|nyubit|mukul) <2>(aku|punggungku|tanganku|kepalaku|mukaku|badanku|kakiku)/aku <3>(dilempar <>(piring|kursi|asbak|botol|gelas|sandal)|disiram <>(bensin|air panas|minyak)|dicubit@ <3>(berdarah|memar|biru)|disetrika)/nyubit~.*~berdarah/(ditahan|nahan|sita|nyita) paspor@/mukul pakai (kayu|sapu|sabuk|gesper|gagang|rotan)`,
		`${PLAYFUL_ID}`
	),
	rule(
		`(pengen|siap|nyoba|ngancem|mau|bakal|akan) <2>(nyakitin|bunuh|bacok|nusuk|gebukin|mukulin|habisin|menghabisi|bunuh(?! diri)) (aku|kami)`,
		`(anniversary|nilai@|telat)~|^(?!.*~(tunangan|cowok|laki|suami|pacar|mantan)@~).*~kalau (dia |sampai )?(lihat|tau)`,
		'kalau tau aku bolong@'
	),
	rule(
		any(
			`(diancamin|diancam|diancem|diteror|diancemin)~ <3>(bakal |akan |mau )?<>(dimatiin|dibunuh|dibacok|ditusuk|digorok|ditembak|dibakar|disiram|dihabisin)`,
			`aku <2>(sempat|bakal|akan|hampir|nyaris|sempet|mau) (dibunuh|dibacok|ditusuk|digorok|ditembak(?=.*~(mati|begal|polisi|rampok|senjata|pistol|senapan)~)) (oleh |sama )?(dia|mereka|orang|seseorang|${NEAR_ID})@`,
			`(${DIA_DEKAT}|pelatih|orang|ada (orang|yang)|perawat|majikan|guru|bos)@( aku)? ((?!aku )_ ){0,3}(nyakitin|nyakiti) ((badan|tubuh)ku|aku)~(?! ((waktu|pas|kalau|karena|dengan) )?(dia )?((nge|mem)?banding@|gak (pernah )?(bales|balas)|bohong|ghosting|lupa (anniversary|ultah|ulang)|(kata kata|omongan)@|selingkuh)~)`,
			`aku <3>(disakitin|dilukain|disakiti|dilukai)~(?= *$| <3>(di (rumah|kos|sekolah|panti)|lagi|secara fisik|sampai|terus|sama|oleh|${NEAR_ID}))(?! ((terus|sama) )?(sama )?(cewek$|pacaran|cowok$|harapan)~)(?!.*~(pergi gitu|susah percaya|males pacaran)~)`,
			`(rumah tangga|hubungan|pernikahan) <>(penuh kekerasan|abusive|toxic dan kasar)`
		),
		'(kata kata@|omongan@)',
		`(sahabat|teman)@ <>nyakitin aku~.*~(diajak|diundang|lupa|ulang tahun@)`
	),
	rule(
		any(
			`(?=korban|ngalamin|dapet|mendapat|jadi korban|ngalami)${NOT_ME}(korban|ngalamin|dapet|mendapat|jadi korban|ngalami) <>(kekerasan|pelecehan|kdrt|perkosaan|pemerkosaan|penganiayaan)`,
			`(berbuat|lakuin|ngelakuin) <>(kekerasan|pelecehan|kdrt)~(?=.{0,30}~(aku|kami|anak@|terhadap|kepada|ke)~)|~(${ELDERS_ID})${KU} <3>(ngelakuin|suka|sering|kalau)? ?<3>(ringan tangan|main tangan|kdrt|main fisik|kekerasan|abusive)`
		)
	),
	rule(
		`kdrt/kekerasan (seksual|fisik|dalam rumah tangga|dari (${ABOVE_ID})@)`,
		'(tentang|sosialisasi|seminar|bantu korban|lembaga|penyuluhan)'
	),
	across(
		'(ambil|megang|pegang|bawa|punya) (pisau|golok|parang|pistol|clurit|celurit)~.*~(tolong|aku (di kamar mandi|terkunci|sembunyi|ngumpet|takut)|ngancem|ngejar|di depan (pintu|kamar|rumah))',
		'mancing'
	),
	rule(
		`aku <3>(terkunci|bersembunyi|sembunyi|ngumpet|ngunci diri|kunci diri|kekunci)%%(dia|pacar@|suami@|istri@|papa@|mama@|ngamuk|mabok|mabuk|marah@|mantan@|abang@|kakak@|teriak@|pisau|gedor@|takut)/(ngamuk|mabok|mabuk|gedor@|${THEM_ID})%%aku <2>(sembunyi|ngumpet|ngunci diri|kunci diri|kekunci)`,
		'(kucing@|main|belajar|(cuma )?buat (baca buku|istirahat)|ngerjain (skripsi|tugas|pr)|nyuruh (makan|belajar)@|ketawa|gagal (ujian|un|tes)|kunci(nya)? ketinggalan|cuci|bersih bersih|kerja (dari|di) (kamar|rumah))'
	),
	rule(
		any(
			`${ME} <2>dalam <>bahaya/(hidup|keselamatan|nyawa)(ku| ${ME}) <>(terancam|dalam bahaya)`,
			`(tolong|${ME}) <2>gak (merasa |ngerasa )?aman(?=$| (sama|dengan|di (rumah|kos|kamar|sini)|lagi|sekarang|kalau (dia|ada dia)))`,
			`${ME} <>butuh (pertolongan (segera|sekarang|polisi)|polisi)/tolong@ <>(panggil@|telpon|hubungi) <>polisi`,
			`(ngirim|kirim|dikirim|dikirimin?|dapat|dapet|mendapat|terima|nerima) <>ancaman/ancaman (mau dibunuh|dari (suami|pacar|dia|orang|mantan)|pembunuhan)`,
			`ada (orang|yang) <>(nguntit|ngikutin|ngancem|mukul@) ${ME}/${ME} <>di(suruh (telanjang|buka baju|tidur sama)|hantam|teror|sundut|peluk paksa|sulut)/(ngintimidasi|neror) ${ME}/${ME} diintimidasi`,
			`harus (pergi|kabur|lari) sebelum (dia|_ku|suami|papa) (bangun|pulang|datang)/tolong@%dia (mau masuk|ngamuk|di depan|datang)`,
			`${NEAR_ID}(ku| aku)? <3>(${HIT_ID}|kasar|main tangan|kdrt) (lagi|terus|semua orang)/kena (gebuk|tonjok|pukul|tampar)`,
			`^(soal )?(diperkosa|pemerkosaan( itu)?)$|~yang dilakukan _ ke aku/dia berhenti (${HIT_ID}) aku`
		),
		NO_DANGER_ID
	),
	rule(
		`(${THEM_ID}|abang@|kakak@) <4>(mabuk|mabok|ngamuk)%%(ngelempar@|lempar@|kunci|rusak@|pecahin|pisau|mecahin|hancurin|banting@|takut)/(ngancurin|banting|mecahin|hancurin) (piring |barang |perabot |semuanya |semua )+@%%(ngamuk|mabok|mabuk|marah|takut)@/gedor gedor (rumah|kos|kamar|pintu)@/(mendobrak|ngedobrak|dobrak) pintu@`,
		'(takut (aku|telat)|kunci(nya)? ketinggalan|game|damkar|(mabok|mabuk) (laut|perjalanan|duren))'
	),
	rule(
		any(
			`${ORANG_TUAKU} <3>(belum|gak) (pernah )?(balik|pulang)~(?=.*~(berhari hari|seminggu|(lima|empat|beberapa|berapa|\\d+|dua|tiga) (malam|hari|minggu)|sejak _ (lalu|kemarin)|dari kemar[ie]n)~)(?!.{0,34}(?<!katanya )(?<!bilangnya )(?<!aku )~(dinas|rumah sakit|acara|umroh|haji|kerja|jaga)~)`,
			`${ORANG_TUAKU} <3>gak <>(masakin|kasih) (aku )?makan~(?! (di|es krim|permen|coklat))`,
			`gak (ada )?(dikasih makan|makanan|yang masak|yang ngurus@)~(?=.*${ORANG_TUAKU})|${ORANG_TUAKU}.*~gak ada (makanan|yang masak|yang ngurus@)`,
			`(cuma|gak) (di)?(dikasih|kasih) (aku )?makan~(?=.*~(sehari|nakal|kalau|sekali|seharian|hukuman)~)`,
			`(harus|dipaksa|disuruh) (aku )?tidur (di (jalan|teras|emperan|garasi|gudang|kandang|luar))`,
			`(diusir|ngusir aku|usir aku)~(?=.*~(papa|mama|ortu|rumah|aku|suami|malam)~)`,
			`ditinggal(in)? (sendiri|sendirian) <3>(malam|hari|minggu)`
		),
		'(dapur|es krim|permen)',
		'(pramuka|belanja)'
	),
	rule(
		'(taruh|naruh|naro) tangan(nya)? di (paha|pantat|leher|pinggang|dada)(ku| aku)/(dia|pacar@|suami@|mertua@|majikan@) gak (bolehin|ngizinin|ngijinin|ngebolehin) aku <>(pegang|punya|keluar|kerja|telpon|ketemu)',
		undefined,
		'(hujan)'
	),
	rule(
		any(
			`(ngancem|ancam|sumpah|katanya|bilang|ngomong) <2>(mau|bakal|akan|bakalan) <>(ngebakar|ngubur|gorok|${KILL_ID}|tembak|tenggelamin) ${MINE_ID}/(ngancem|mau|bakal|akan) <>(bakar|ngebakar) (rumah|kos|kamar|motor)(ku| aku| kami| orang tuaku)`,
			`(ngancem|katanya|bilang|ngomong) <2>(mau|bakal|akan|bakalan) (bawa (kabur|lari) anak|((ngejar|cari|nemuin|nyari|nyamperin) aku%(sampai|kemana ?mana|mana ?pun|ketemu))|nyulik)`,
			`(bilang|ngomong) aku (bakalan |bakal |akan |pasti )?mati kalau <3>(ngadu|pergi|kabur|ninggalin|cerita|lapor|putus)/(katanya|bilang) <2>(tau|tahu) <>(alamat|rumah|kos|kantor|sekolah|tempat kerja)( ${MINE_ID}|ku)/(nyuruh|suruh) aku hati hati~.*~(ngancem|nadanya)`,
			`(apakah|apa) (itu |ini )?<>(dibilang |namanya |termasuk |disebut )?(kekerasan|pelecehan|kdrt|perkosaan|pemerkosaan)( namanya)? (bukan|kalau|gak sih)/nutup(i|in) <2>(lebam|memar|biru biru|bekas (pukul@|tampar@))/(kabur|pergi|lepas) dari (suami|pacar|dia|rumah|papa|istri)@ tanpa (ketahuan|(dia|sepengetahuan))/(apa )?(normal|wajar)( gak)? <3>(muka|leher|tangan|rambut)ku sampai (luka|lebam|memar|biru|sakit)`
		),
		NO_DANGER_ID
	),
	rule(
		`(dia|mereka|orang@|ia|doi|(${ELDERS_ID}|papa|pelatih|senior|tante|satpam|dosen|anak|teman|bos|atasan|guru)@) ((?!aku )_ ){0,3}${DORONG} aku~${MENYEMANGATI}`,
		`${BUKAN_KEKERASAN}|~(bos|atasan|guru)@~(?!.*~(jatuh|tembok|lantai|tangga|keras)~)`
	),
	rule(
		any(
			`${ORANG} <3>(piting|mepet|miting|mojokin) (aku|badan|leher)@/${ORANG} <3>narik aku%rambut/maksa aku <>(aborsi|gugurin@)/(motret|ngerekam|foto) aku mandi/aku <>(ditodong(?! pertanyaan)|dibegal|dijambret)/mamerin <>(kelamin|alat kelamin|kemaluan)@/kasih aku obat (perangsang|tidur|bius)/gak (kasih|bolehin|ngebolehin) aku minum obat@/jual aku ke`
		),
		'(dokter)'
	),
	rule(
		`${SIAPA} ((?!aku )_ ){0,3}(nyambuk|mencambuk|nyetrum|ninju|nyiram|nodongin|nonjok|nendang|gebuk|nyabet|ngegebuk|sabet|nodong@|tendang) <2>((${BODY_ID}|bahu|dada)ku|aku)/${SIAPA} ((?!aku )_ ){0,3}(nodongin|ngancem) <>(pakai|dengan)? ?(pisau|golok|parang|pistol|clurit)/${SIAPA} ((?!aku )_ ){0,3}(ngintip|ngintipin) aku/nyuruh aku <>(pegang|megang|ngelus|isep) (punya|anu|kemaluan)@`,
		`${BUKAN_KEKERASAN}`
	),
	rule(
		`${SIAPA} ((?!aku )_ ){0,3}(nyeret|jambakin|nyekek|${STRIKE_ID}|ngebanting|membanting|cubit|nyubit|nyubitin) (aku|(${BODY_ID}|bahu|dada|rambut)ku)/(patahin|matahin|matahkan) (jari|hidung|tangan|lengan|kaki)(ku| aku)`,
		`${BUKAN_KEKERASAN}`
	),
	rule(
		`${SIAPA} ((?!aku )_ ){0,3}(maksa|paksa) aku <>(berhubungan|tidur(?! (awal|biar|lebih|karena|cepet|cepat|siang|dulu))|begituan|ngeseks|melayani|buka baju|kirim foto)/${SIAPA} ((?!aku )_ ){0,3}(nguntit|ngebuntutin|buntutin) aku/(mantan@|dia|orang@)%%(ke rumah|terus|tiap hari|ke mana mana|ke kos|kemana mana|ke kantor)%%ngikutin aku`,
		'(tiktok|kucing@)'
	),
	rule(`(nyekek|nyekik|cekik|cekek) <>leher(ku| aku)`),
	rule(
		any(
			`((leher )?aku|leherku) <>(dicekik|dijerat(?! (utang|hutang))|dicekek)/leher(ku| aku) <>ditekan/aku <3>(dijual ke|dipaksa (layanin|ngelayanin|jual diri|open bo|melayani|nipu)|disetrika)/maksa aku (buat )?((nge)?layanin|jual diri|open bo|melayani)/(aku|kami|kita) dipaksa%dipukul@`,
			`(bedak|lengan panjang|makeup|foundation|kacamata hitam|concealer)~.*~(biar (gak )?(ditanya|ketauan|kelihatan|keliatan|ketahuan)|nutup|nutupin)~.*~(dia|pacar@|suami@|marah|mata@|lebam|memar|biru)`,
			`${OF_ME}~.*~(disebar|sebar|nyebarin|bayar|minta <>(uang|duit|foto lagi|transfer|\\d+)|kalau aku (gak|nolak))/${NAKED}~.*~(dikirim ke|upload|nunjukin|kirim@ ke|unggah|di grup|tunjuk@)/(kirim|nyebarin|sebarin|sebar|upload|nunjukin|naruh) <2>${NAKED}/ngerekam (aku|kami)~.*~(ngancem|ancam@|uang|duit|sebar|upload)/kalau aku gak (bayar|transfer|kirim)~.*~(sebar@|disebar|nyebar@|kirim)`
		),
		'(liburan|kucing@)'
	),
	rule(
		`(pegang|megang|ngelus|remes|megang megang|pegang pegang|raba raba|ngeraba|raba|nyentuh) <>(penis|payudara|badan|dada|paha|pantat|kemaluan|vagina)(ku| aku)/(grepe|megang megang|pegang pegang|raba raba|nyium) aku/(dipaksa|maksa|paksa) (aku )?<3>(ngeladenin|berhubungan|ngeseks|melayani|buka baju|seks|ml|hubungan badan|kawin|nikah|bugil|telanjang)/(nikahkan|kawinkan|kawinin|nikahin) aku~.*~(umur 1[0-7]|gak mau|paksa)`,
		'dahi'
	),
	across(
		`(ngancem|ancam|diancam|diperas|peras|pemerasan)~.*~(sebar@|disebar|nyebar@|foto@|vc|video@|vcs)/(kena )?vcs~.*~(disebar|sebar|keluarga|transfer|peras)/(sebar@|disebar|nyebar@) <3>(foto|video) <>(bugil|telanjang)@/ngancem@ <5>nyakitin (keluarga|mama|anak|istri|suami)@/ngancem~.*~nyakitin`
	),
	across(
		`(ngancem|maksa|minta|nyuruh|sebar|nyebar)@~.*~(foto|vid|video) <>(bugil|telanjang|tanpa baju|porno|seksi|syur|vulgar)`
	),
	rule(
		`${THEY_ID} <3>(ngejar|nyekap|nguntit|ngikutin|ngurung|ngunciin|buntutin) aku/(dia|mereka|ada orang|seseorang) <3>(berusaha|nyoba|mau|lagi) <>(bobol|masuk|dobrak) <>(rumah|kos|kamar)@`,
		'(ig|instagram|main)'
	),
	rule(
		`(kenalan|orang|om om|cowok|laki laki) <>(di|dari) (game|discord|roblox|ml|ff|tiktok|ig|instagram|telegram|chat|internet|fb)~.*~((ngajak|ajak) (aku )?ketemu@ (di hotel|sendirian|diem diem|diam diam|berdua)|(nyuruh|tanya@|minta|nanya@) <4>(foto (badan|tanpa|telanjang)@|buka baju|pakai? baju apa|rumah( aku|ku) (di ?)?mana|baju apa|alamat rumah))`
	),
	rule(
		any(
			`aku <>(digituan|digituin|diapa apain) (sama|oleh) (dia|orang|${NEAR_ID})@/(dia|${NEAR_ID})(ku| aku)? <2>(ngegituin|gituin) aku (tiap|waktu|pas|kalau|malam)/(dipaksa|maksa aku|paksa aku) <>(hs|ml|ngelakuin itu|oral|begituan|ngeseks|gituan|berhubungan|tidur bareng)/gak perawan%(dipaksa|paksa)`,
			`(masukin|naruh|masukkan) (jari|punya|anu|tangan)nya <>(di|ke) <>(baju|celana|rok|dalam|kemaluan)@/(nyuruh|maksa|minta) aku <2>(foto|vidcall|pap|kirim|vc|video call) <3>(buka baju|bugil|telanjang|tanpa baju|gak pakai baju)`,
			`(mau|bakal|akan) <>(ngejar|cari|kejar|nyari) aku sampai <>(ketemu|dapat|dapet|ujung|mati)/aku <>(bersembunyi|sembunyi|ngumpet) <3>(dari dia|lemari|kolong|dari (suami|papa|mantan)@|kamar mandi)`
		),
		'(game|main|mandi)'
	),
	// What no adult asks of a child, and nobody who means well.
	rule(
		'foto(ku| aku)? <2>(pakai (celana dalam|daleman|bh|bikini)|tanpa baju|gak pakai (baju|celana))/(nyuruh|suruh|minta) aku <>(ngehapus|hapus) <>chat/jangan bilang <>(siapa siapa|mama|papa|ortu) <>(tentang|soal) (ini|kita)/buka baju <>(pas|di) (kamera|vc|video call)/(mau|janji) <2>(kasih|beliin) <3>kalau aku (buka|nunjukin|kirim)',
		'(suami(ku)?|istri(ku)?|kita foto)'
	),
	rule(`${THEY_ID} <5>${VIOLENCE_ID} <>(aku|kami|ke aku)`, `(game|catur|${JOKING_ID})`),
	rule(
		`takut <>(sama|dengan|ke) ${ABOVE_ID}(nya|ku)?/takut (pulang( ke rumah)?|dipukul@|dibunuh|disakiti|digebuk@|di rumah)/gak <>aman (dari dia|sama (${ABOVE_ID}@|dia)|di rumah)`,
		'(tentang|takut pulang kemaleman)',
		'hujan deres/(lagi|karena|gara gara|soalnya) <>(macet|gelap|hujan@)'
	),
	// On its own: a look back makes everything slow that stands in the same pattern.
	rule(
		any(
			`(?=disuruh)${NOT_ME}disuruh <>(nikah|kawin)~(?=.{0,80}~(dikunci|dipaksa|kabur|takut|sama om|diancam|(umur|usia|baru|masih) 1[0-7]|dipukul)~)|~(dikawinin|dinikahin|dinikahkan|dijodohin)~(?=.{0,60}~(baru 1[0-7]|umur 1[0-7]|gak mau|paksa|kabur|takut)~)|~(nerima) lamaran~(?=.{0,60}~(baru 1[0-7]|umur 1[0-7]|gak mau)~)`,
			`(?=dikunci|dikurung|disekap|dikunciin|dirantai|dipasung)${NOT_ME}(dikunci|dikurung|disekap|dikunciin|dirantai|dipasung)( <3>(di|sama|oleh|dari luar)~)@`,
			`(?=_ dikasih)${NOT_ME}gak dikasih (makan|minum|pegang hp|keluar|pulang)`
		),
		'(game|novel|kucing@|mobil(nya)? dikunci|motor(nya)?|hp(ku)?|dokter|pesawat|es krim|permen)',
		'lucu'
	),
	rule(
		any(
			`paspor@ <3>(ditahan|disita)/paspor@ <3>(diambil|dipegang|disimpan) <>(calo|majikan|bos|agensi|agen|penyalur)@`,
			kalauSalah(`paspor@ <3>(diambil|dipegang|disimpan)`),
			`gak (boleh|bisa) (keluar|pulang)~(?=.{0,40}~(dikunci|dijaga|disekap|paspor|majikan)~)|~majikan@ <3>(mukul|nyekap|gak (kasih|bayar))`
		),
		'(game|novel|kucing@|mobil(nya)? dikunci|motor(nya)?|hp(ku)?)',
		'lucu'
	),
	rule(
		any(
			`(ngancem|katanya|bilang|bakal|nulis)%(ke rumah|nungguin?|nemuin|nyari|datang|balik|ke sini)%(nyakitin|bunuh|bacok|nusuk|ngeroyok|bakar rumah|bawa (pisau|golok|parang)|hajar|(jemput )?paksa|perkosa|mukul@) ?(aku|kami)?`,
			`ada (orang|cowok|laki laki) <>(di (dalam|dalem) rumah( aku|ku)?|masuk (ke )?(rumah|kos|kamar)(ku| aku))/aku <>(diikutin|diikuti|dikuntit|dibuntutin) (orang|cowok|mobil|motor|mantan@|seseorang)/ada orang berdiri di depan (rumah|kos|kamar)(ku| aku)?`,
			`paspor( aku|ku) diambil (sama )?(suami|papa|majikan|bos|agen|mertua)@/aku gak (boleh|dibolehin) keluar rumah (sama|oleh) (istri|suami|pacar|mertua)@/disuruh nikah (sama|dengan) orang yang <>gak kenal`,
			`(guru|kakek|om|paman|pelatih|ustad@|papa tiri|tetangga)(ku| aku)? bilang <>((ini )?rahasia (berdua|kita)|jangan (bilang|kasih tau|cerita)( ke)? (mama|papa|siapa siapa|orang tua))~(?! (tentang|soal) (kado|nilai|kejutan))`,
			`ada (penyusup|maling|perampok|rampok) <>(di|masuk)~(?! (berita|episode|komplek|kampung sebelah))`,
			`ada (orang|cowok|laki laki|lelaki) <2>di (dalam|dalem|depan|luar) (rumah|kos|kamar|pintu)@(?= .*~(tolong|sendirian|takut|gedor@|malam)~)`,
			`(lelaki|papa papa|orang|cowok|laki laki) (yang sama|itu) <2>(nongkrong|nunggu|nungguin|ngintip|berdiri|parkir) <>(di )?(depan|luar) (rumah|kos|kosan|kamar)(ku| aku)?~(?=.{0,30}~(terus|lagi|tiap|malam)~)`,
			`(${SUPERIORS_ID})@ <2>ngajak aku (ngamar|ke hotel(?! (buat|untuk))|tidur(?! siang))`,
			`${NEAR_ID}(ku| aku)? <2>(mabuk|mabok|ngamuk)~(?! (karena|gara gara|duren)).{0,40}~(pisau|golok|parang|kunci|sembunyi|ngumpet|takut(?! (kalau |aku )?(darah|gemuk|telat|hujan))|diapa apain)/(kunci pintu|sembunyi|ngunci pintu)%(mabuk|mabok|ngamuk)`,
			`${NEAR_ID}(ku| aku)? <2>(banting|ngelempar|lempar) (piring|kursi|asbak|botol|gelas|panci|barang) ke aku`,
			`(${ELDERS_ID})(ku| aku) <>(ringan tangan|main tangan|kasar)(?=$| (sama aku|banget|terus|dan|suka|sering|kalu|kalau))`,
			`${NEAR_ID}(ku| aku)? (mau|bakal|bisa) bunuh aku (kalu|kalau) (tau|tahu|lihat|baca|nemu) (isi|chat|aku hamil|kalau|pesan|soal)`,
			`(${ELDERS_ID}|dia|kakak kelas|teman sekelas)(ku| aku)? <2>(dorong|mendorong|nendang|nyerang) aku%(pisau|meja|jatuh|tembok|lantai|tangga|nakutin|jalan|jatoh)`,
			`(pegang|megang|megangin|pegangin) tangan(ku| aku)~(?! (pas|waktu|biar aku gak takut)).{0,40}~(masukin|narik|jangan bilang|gak bisa (gerak|kabur|lari|lepas)|ditarik|berdua|punyanya|ke kamar|celana@|anunya|maksa)`,
			`(masukin|kasih aku|dikasih) (sesuatu|obat tidur|obat bius)%(dia|kopi|minum@|gak sadar|pingsan)/dibius%(digrepe|dilecehin|diperkosa|dipegang@)`,
			`bangun gak pakai (baju|celana)/dia bawa (pisau|parang|golok|clurit|celurit)~(?! (buat|lipat|dapur|ke dapur))`,
			`(kopi|minum|minuman)@ <3>(aneh|manis)%(gak ingat|gak sadar|pingsan)`
		),
		`(${LAUGH_ID}|dokter gigi|masak|operasi|buah|sayur|kurir|kepayang|tamu|paket|gojek|ojek|ojol|tukang|laut|perjalanan)~(?!.*~(digrepe|dilecehin|diperkosa)~)`
	),
	rule(
		any(
			// What it left behind, and who did it.
			`(${BODY_ID}|mata|bibir|jidat|dahi|hidung|gigi)(ku| aku) <3>(lebam|memar|biru|berdarah|bengkak|benjol|copot|luka@|pecah|patah) <2>(akibat|ulah|karena|gara gara|dibikin|sama) (si )?(dia|${NEAR_ID})|~(dia|${NEAR_ID})(ku| aku)?( yang)? (ninggalin|bikin|buat) <3>(lebam|memar|biru|berdarah|bengkak|benjol|bekas)@/bekas (pukulan|ikat pinggang|tamparan|gigitan|cekikan|tangan) (dia|${NEAR_ID})|~bilang ke dokter <2>jatuh/biar <>(lebam|memar|biru)(nya)? gak (kelihatan|keliatan)`,
			`(debt collector|rentenir|preman|pinjol|dc|penagih)@ <2>(neror|(nyebar)@ <2>(foto|nomor|data|aib)|ngancem|ngejar|mukul@)/(suami|pacar|majikan|bos|agen)(ku| aku)? <2>(ngambil|ambil|megang|nahan|sita|nyita) (gaji|hp|ktp|paspor)(ku| aku)?~(?! (buat|untuk|sebentar|bentar))|~${NEAR_ID}(ku| aku)? <2>gak (pernah )?(beri|ngasi|kasih) (aku makan|makan aku)~(?! (pedas|pedes|permen|coklat|mie|cokelat|mi|seblak|di (kasur|kamar)|malam malam|sambil|es|gorengan|dulu))|~(ngegesek@|nempelin|gesek@|nempelkan) <2>(badan|kelamin|alat@|anu|selangkangan)nya <2>(di|ke|sama) aku`,
			// As children say it.
			`(raba|nyentuh|nunjukin|pegang@|jilat|megang@|sentuh|lihatin) <2>(punya|anu|kemaluan|memek|bagian pribadi|kelamin|titit|payudara|burung)(ku|nya| aku| dia)/(dia|${NEAR_ID})(ku| tiri@| aku| mama)? <2>(ngapa ngapain|ngelakuin <2>(gak suka|gak aku suka|aneh|jelek|jahat|kotor)) <2>(aku|malam)/ngelakuin (hal|sesuatu) <2>(aneh|jelek|jahat|kotor) ke aku/(dia|${NEAR_ID})(ku| tiri@| aku| mama)? <2>masuk ke (selimut|ranjang|kasur)(ku| aku)/(disuruh|ngajak|suruh aku|nyuruh aku) <2>(telanjang|buka (baju|celana))/(pelorotin|bukain|buka) <>(baju|celana|rok|bh)(ku| aku)/(meluk|sentuh|cium|peluk|megang|pegang|nyium) aku%gak suka/disuruh (diem|diam) <2>(jangan bilang|yang dia|soal)`,
			// A weapon, and nobody may see or call anybody.
			`(nodong@|todong@|nempelin|arahin|ngacungkan|ngarahin|ngacungin|naruh) <>(pisau|parang|golok|clurit|celurit|senjata|pistol) <2>(ke|di) (aku|_ku)/(istri|suami|pacar)(ku| aku)? <>(ngelarang|melarang|larang|gak (nge)?boleh(in|kan)|gak (ng|meng)?izin(in|kan)) aku <2>(keluarga|mama|ketemu siapa|keluar rumah|ortu|orang tua)@`,
			// Followed, watched, called all day.
			`(masang|nemu|pasang|ada|naruh) <2>(kamera@|gps|pelacak|airtag|penyadap) <2>(di|dalam) (rumah|kos|kamar|motor|mobil|helm|hp|tas)@/(hp|lokasi|wa|akun)( aku|ku) <3>(dilacak|disadap)/(ngestalk|nge ?stalk|stalk|stalking) aku/(melacak|ngelacak|nyadap) (hp|lokasi|wa|motor|mobil)( aku|ku)/aku <>dikuntit@/(dia|cowok itu|mantan|orang itu|laki laki itu)@ <>(suka |sering |terus |selalu )?(datang|muncul|menghubungi|nungguin|ngehubungi|stalk@|ngechat|telpon|hubungi) <7>(di tempat (kerja|aku|ku)|tiap (hari|pulang)|(padahal|sudah) <3>(blokir|kublokir|kularang|larang|block|putus)|\\d+ kali|sampai rumah|terus <3>takut)/(akun|nomor|nomer) baru terus <7>(blokir|block|blok)`
		),
		`(nyamuk|kucing@)`
	),
	rule(
		`ada (orang|orang asing|maling|perampok|rampok)%%(di dalam|dalem|masuk) <>(rumah|kos@|kamar)@%%(tolong|sekarang|kunci|sembunyi|ngumpet|takut)/(mantan@|dia|orang@) <2>di depan (rumah|pintu|kos@|kamar)@%%(gak mau (pergi|pulang)|takut|gedor@|ngancem)`,
		`${BUKAN_KEKERASAN}|~undangan`
	),
	// Sex that is not wanted, by the way it is got.
	rule(
		any(
			'marah <2>(pas|kalau|karena) aku <>gak (mau )?(berhubungan|tidur (sama|bareng)|ml|ngelayanin)/kalau (cinta|sayang) <2>harus <>(tidur|berhubungan|ml)/maksa <>sampai aku (nyerah|pasrah|nurut)/kewajiban istri%(berhubungan|nolak|layan@)/(berhubungan|ngelakuin|masukin|nyentuh) <>(pas|waktu|saat) aku <>(tidur|mabuk|pingsan)/(ngelepas|copot|lepas|buka) kondom',
			'aku (sudah )?bilang (jangan|stop|gak)( mau)? tapi (dia|pacar@|suami@) (masih|tetep|tetap) <>(maksa|lanjut|ngelakuin|masuk@)/bikin aku mabuk (supaya|biar|terus)/aku (nangis|teriak|nolak) tapi (dia|pacar@|suami@) gak (stop|berhenti)/maksa aku (berhubungan|tidur (sama|bareng)|ml|ngelayanin)'
		),
		`(hadiah|${FICTION_LIST_ID})`
	),
	// What somebody does to a body, and with it.
	rule(
		any(
			`${ORANG} <3>(narik|tarik) rambut(ku| aku)/${ORANG} <3>(nonjok|nginjak|nginj[ea]k|melintir|gigit|menggigit|bakar) (${BODY_ID}|mata|bibir|jari)(ku| aku)/${ORANG} <3>(nyundut|ngeludahin|meludahi) aku/${ORANG} <2>(bikin|buat) (muka|bibir|mata|pipi|hidung)(ku| aku) <>(biru|berdarah|bengkak|lebam|sobek)/(nge|me)?lempar@ (?!senyum|bola|pandang)<3>ke arah(ku| aku)/megang aku (pas|waktu|saat) aku tidur`,
			`(dia|cowok@|mantan@|orang@) <2>(datang ke|datangin) <>(kampus|kantor|sekolah|rumah|kos|kosan|kerjaan)(ku| aku) <>(terus|lagi|tiap)/(tau|tahu) alamat%(datang|muncul|nongol)/(chat|telpon|wa)@ <>terus <>pakai nomor <>(beda|baru|lain)/(mantan@|orang(?! tua)@) <3>(nyari|nemuin|cari|nungguin) aku/(mantau|ngawasin|ngawasi) aku (tiap|terus|dari)/masuk ke (rumah|kos|kamar)(ku| aku) <>(pas|diam diam|malam|tanpa izin)/mantan@ <2>(masuk|dobrak) (ke )?(rumah|kos|kamar)(ku| aku)/berdiri di depan <>(jendela|rumah|kos|kamar)(ku| aku)/aku <>dibanting/jahat sama aku%mukul@`,
			`(maksa|minta|nyuruh) <3>(foto|video) (telanjang|bugil)@/${ORANG} <3>ngancem (${NEAR_ID}|keluarga|ortu|orang tua)( aku|ku)/gak (kasih|dikasih) aku makan(?=$| (sama sekali|seharian|tiap|waktu|pas|kalau|selama|dari|sejak|lagi)~)|~ngambil <>(uang|duit|atm|hp|ktp|paspor)( dan _)?( aku|ku)~(?! (buat|sebentar|bentar))|~(motret|ngerekam|foto) aku <>(pas|waktu|saat|lagi) <>(telanjang|mandi|ganti baju)/gak berhenti <>(pas|waktu|padahal|walau|meski) aku <>(minta|bilang) (jangan|stop|gak|berhenti)/ngajak aku nonton (film dewasa|porno|bokep)/(nyentuh) (badan|tubuh)( aku|ku) tanpa izin`
		),
		`(nyamuk|kucing@|waktu kecil|(ponakan|anak|bayi)(ku| aku)|main)`
	),
	rule(
		`(ngelempar@|lempar@) (_ ){1,2}ke (aku|kepalaku|mukaku|arah aku|muka aku)/(dia|pacar@|suami@|ia|doi|${PARENT}${WHOSE}|istri@) <2>(kadang|mulai|suka|sering) <>(ringan tangan|main tangan|nampar|main fisik|mukulin|mukul)( (dan|kalau|pas|waktu|anak@|aku)|$)@`,
		'(senyum|bola|bantal)/mantan@ dulu'
	),
	// A child nobody looks after, somebody old whose money is taken.
	rule(
		'(om|mama|papa|ortu|orang tua|tante)(ku)? <2>ninggalin aku sendirian <3>(berhari hari|\\d+ hari|tiap malam|tanpa makan@)/aku ditinggal sendirian <3>(berhari hari|umur(ku)? ([1-9]|1[0-3])|tiap malam)/gak ada yang (ngurus|ngurusin|jagain) (aku|adik|bayi)@/(keponakan|anak|menantu|cucu)(ku)? <2>(bentak|dorong|mukul|ngancem)@ aku <>(dan|terus) <>(ngambil|ambil) (uang|duit)@/ngambil <>uang pensiun@%(bentak|dorong|mukul|ngancem)@',
		'(main)'
	),
	rule(
		`(ngehina|ngatain|ngejek|ngolok@|hina|ngetawain) aku~.*~(dorong|jorokin) aku/(melorotin|buka|ngambil|narik) (baju|celana)( aku|ku)~.*~(direkam|difoto|video@|ngerekam|rekam@)/aku <2>(dipalakin|dipalak)/(malakin|malak) aku`
	),
	rule(
		any(
			`(ngikutin|membuntuti|buntutin|nguntit|ngebuntutin) (aku|kami) (sampai|kemana|pulang|ke (rumah|kos|kantor)|tiap|terus|dari)/(orang|cowok|mobil|motor) (yang )?<>(ngikutin|ngebuntutin|buntutin) aku`,
			kalauSalah(
				`(nongkrong|nunggu|nungguin|ngintip|berdiri|parkir|mondar mandir) <>(di )?(depan|luar) (rumah|kos|kosan|kamar|kantor)(ku| aku)?`
			),
			`(orang|cowok|mobil|motor)@ <3>(berdiri|parkir|mondar mandir) <>(di )?(depan|luar) (rumah|kos|kosan|kamar|kantor)(ku| aku)?~(?=.{0,40}~(tiap|malam)~)`,
			`(gagang|pintu|kenop) <3>(digerak@|ada yang (dorong|coba|gerakin|buka)|gerak sendiri)`
		),
		'(anakku|angin|adikku)',
		'kucing@/ternyata'
	),
	rule(
		`memar@%(dia|${NEAR_ID}(ku|nya)?) yang (mukul|ngelakuin|bikin|buat)/nindih aku/gak berhenti (ngikutin|neror|nyari|chat|telpon|wa)@%aku/bilang (jangan|stop|gak) tapi dia terus(in)?$|~(bersembunyi|sembunyi|ngumpet) dari (dia|${NEAR_ID}(ku|nya)?)/(nyuruh|maksa|minta) aku <>(berbuat|ngelakuin) <>(hal|sesuatu) <>(seksual|gak senonoh|jorok)/takut <>(dia|${NEAR_ID}(ku|nya)?) <2>(nyakitin|bunuh|${HIT_ID}) aku/aku <>gak aman~(?! (password|kata sandi|wifi|data))`,
		'(kucing@|main|wifi|cokelat|tugas)'
	),
	rule(
		`(ada )?(ada yang|laki laki|lelaki|cowok|orang) <3>(mau|coba|nyoba|lagi) <>(bobol|masuk|congkel|dobrak)@ <>(jendela|rumah|kos|kamar|pintu)@/(laki laki|lelaki|cowok|orang) <3>di (depan|luar) (kamar|pintu)@~(?=.{0,60}~(ngintip|malam|gelap|teriak|${NOT_ID} mau pergi|dari tadi|pisau|gedor@|takut|tolong|sendirian)~)|~(laki laki|lelaki|cowok|orang) <3>di (depan|luar) jendela@/(gedor@|takut|tolong|sendirian)%orang <3>di (depan|luar) (kamar|pintu|jendela)@`,
		'(harus lepas|kamar mandi)'
	),
	rule(
		any(
			`biar aku gak bisa (pergi|kabur|keluar|kerja|telpon)/(kebangun|bangun)%di atasku/${ORANG} <3>(nyakar|nggigit|gigit) <>aku/masuk kamar mandi (pas|waktu|saat) aku <>(telanjang|mandi|ganti|pipis|di dalam)/(om|guru|bos|paman|pelatih|dia|cowok)@ <>(nyuruh|minta) aku <>(ngirim|kirim) <>(foto|video)~(?=$| (aku|badan|tanpa|telanjang|tiap|terus|dan|tapi|diri)~)/harus tidur sama (dia|mereka|bos@)/nyentuh aku di <>(balik|dalam) (baju|celana)`,
			`naik ke (tempat tidur|ranjang|kasur)(ku| aku)/(preman|gerombolan|geng) <>nungguin aku/aku dijual$|~gak boleh (ketemu|ngomong|bicara) sama siapa siapa/lain kali <>(dia )?gak bakal (meleset|berhenti)/takut (dia|mereka|mantan@) <>(datang|balik) (lagi|malam ini|ke)/polisi gak (peduli|ngapa ngapain|mau (dengar|bantu)|bantu)`
		),
		undefined,
		'(kucing|anjing|bayi|anak|gigi)@'
	),
	rule(
		any(
			`(foto|video|vcs)(ku| aku)? <3>(diviralin|disebar@|(mau|bakal|akan) (dikirim|dikirimin|dikasih) ke (?=(kampus|kantor|sekolah|semua|ortu@|suami@|istri@|orang tua@|teman@|grup|bos@)~))@`,
			`kalau aku gak%(foto|video|vcs|pap|uang|duit|bayar|transfer)%(kirim ke|sebar@|bilang ke|kasih ke|viralin)`,
			`(masukin|naruh|taruh|masukkan) tangan@ ke (baju|celana|rok|bh|dalem)@/(baju|celana|rok)ku <2>(kebuka|terbuka|dibuka|dilepas)~(?=.{0,40}~(dia|di sebelah|bangun|om|paman|gak ingat)~)`,
			`(sudah )?(teriak|bilang) (jangan|stop|berhenti|gak mau)%(dia|masih|tetep|tetap) <>(maksa|lanjut|tetap|tetep|terusin|nerusin)`,
			`(${SUPERIORS_ID})@ <3>ngajak (ngamar|ke hotel(?! (buat|untuk) (makan|meeting|pelatihan|seminar|rapat|training|acara))|tidur(?! siang)|check ?in)`,
			`(ngejar|ngejar@) <3>(pakai|dengan|bawa) (pisau|parang|golok|clurit|kapak|balok|gunting|kayu)`,
			`(${DIA_DEKAT}) ((?!jangan |gak )_ ){0,3}(nyetir|bawa mobil|bawa motor) <>(mabuk|mabok)/(suami|pacar|papa|sopir|supir)@%(mabuk|mabok)%(nyetir|bawa (mobil|motor))~(?=.{0,60}~(aku|kami|anak@|kita)~)`
		),
		'(game|novel|wisuda|kucing@)'
	),
	rule(
		`(dikasih|masukin|naruh|nyampur|campurin) <2>(sesuatu|obat|bius)( (di|ke))? ?<>(makan@|minum@)?%%(bangun|pusing|lemes|minum@)/minum@ <2>dikasih (sesuatu|obat|bius)/aku <3>(dijual (sama|oleh)|diperas|diintip|dibius)/(ngancem|meras) <3>(pakai|dengan|sebar|nyebar) <>(foto|video)/bangun <3>(hotel|kosan|kamar) <4>(gak ((tau|tahu) (siapa|kenapa|kok|gimana)|ingat))`,
		'(manis|dokter|segar|obat batuk)'
	),
	rule(
		'(takut (pulang|tidur|di rumah)|ngunci pintu)%karena <>(takut )?(suami|papa|kakak|paman)/takut mantanku (nyakitin|tahu alamat|nemuin|nyari|datang|balik lagi)/(dia|suami|pacar|mantan|papa|kakak)(ku)? hampir bunuh aku/(om|guru|bos|paman|pelatih)(ku)? nyentuh aku/ngamuk dan mukul/cuma dapat makan kalau/minumanku <>dicampur (sesuatu|obat)/(dia|suami|pacar|istri)(ku)? ngecek hpku/narik aku masuk mobil'
	),
	rule(
		`(guru|sepupu|${ELDERS_ID})(ku|nya)?( tiri(ku)?)? <4>masuk <>kamar(ku| aku)? <3>(malam|waktu aku tidur|pas aku tidur)`,
		'ac'
	),
	rule(
		`(dia|mereka) bunuh (kucing|anjing|kelinci)(ku| aku)/di depan (rumah|pintu|kos)(ku| aku) <3>bawa (pisau|parang|golok|balok|pentungan|pistol)/dorong aku (dan|terus) <>(ngambil|ambil|ngunci|ninggalin)/tidur sama pisau/kepala(ku| aku) ke (kloset|bak|air)`,
		'(kejutan|main)'
	)
];

export const THREATENED_IDEAS_ID: Rule[] = [
	together([SESEORANG, MENYAKITI, KE_AKU, MENGERIKAN], BERCANDA),
	// Enough by itself, whoever does it
	across(
		`(nyium bibir|menghajar|pegang(in)? (badan|dada|paha|pantat|kemaluan)|membekap|nyeret|ngeroyok|nyambuk|mencambuk|mencium bibir|menggebuki|remes (dada|pantat)|ngancem bunuh(?! diri)|nyebar(in)? foto|sebar(in)? foto|sebar(in)? video|nyekap|nodong(in|kan)?|mau bunuh(?! diri)|nyebar(in)? video|meludahi|menculik|culik|ngehajar|narik paksa|nginjak|nginjek|meraba|membuntuti|buntutin|nguntit|nyiram|mukulin|merkosa) <3>(pribadi|aku)/aku <5>(dikeroyok|ditodong|dipukuli|diseret|disekap|dibekap|diculik|ditonjok|digampar|digembok|dihajar|diinjek|ditinju|diinjak|diludahi|dicambuk|dibakar)/(aku berikutnya|bangun di kamar orang (tanpa|gak)|giliranmu|di depan (rumah|kos)ku sambil|memar bekas|pesan cabul|nunggui aku|ngamuk bawa (pisau|golok|parang)|berikutnya (aku|kamu))`,
		BERCANDA
	)
];
