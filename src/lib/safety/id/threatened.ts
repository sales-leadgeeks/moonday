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
const MINE_ID = `(aku|kami|kita|anak anak|(${NEAR_ID}|keluarga|anak anak|kucing|anjing)(ku| kita| kami| aku))`;

/** Pictures nobody else was to see. */
const NAKED =
	'(foto|video|screenshot|vcs|gambar|ss)@ <>(seks|pribadi|syur|yang (aku|kami) kirim|bugil|telanjang)@';

const OF_ME = `((foto|video|screenshot)(ku|nya| aku)|${NAKED})`;

const ORANG = `(dia|mereka|orang|${NEAR_ID}(ku|nya| aku)?( tiri(ku)?)?)`;

const THEY_ID = `(dia|mereka|orang itu|ia|doi|seseorang|${ABOVE_ID}(nya|ku)?( (aku|tiri))?|laki laki itu|ada orang|cowok itu)`;

const VIOLENCE_ID = `(ngelempar|main tangan (ke|sama)|${HIT_ID}|kdrt|nyakitin fisik|${ABUSE_ID}|kasar (ke|sama)|pegang pegang|raba raba)`;

const SIAPA = `(dia|mereka|orang itu|ia|doi|seseorang|ada (orang|yang)|${NEAR_ID}${WHOSE}|${ABOVE_ID}@)`;

const PARENT = `(${ELDERS_ID}|ortu|orang tua|bunda)`;

const SESEORANG =
	'~(dia|pacar@|suami@|istri@|papa@|kepala sekolah|atasan@|pak rt|senior|anak anak sekelas|anak tiri|pengurus|kakek kakek|keponakan@|tetangga@|cowok|laki laki|laki aku|mama|abang|kakak ipar|bojoku|mamaku|mama tiri|dosen@|teman@|perawat|teman sekos@|papa tiri|ia|beliau|mantu|anak laki laki|majikan|sepupu|adik aku|akun fake|preman|paman@|mantan@|papa papa|mandor|kakak|tante@|gebetan|yang punya kos|driver|om(nya|ku)?|menantu|guru@|orang|mertua@|pelatih|bos@|penagih@)~';

const MENYAKITI =
	'(~(disumpal|nyiram|ngantemi|raba@|dibakar|bakar|nungguin|neror|nendang|mukulin|dibunuh|dihabisin|gps|menghabisi|lempar@|ditinju|ngancem|nodongin|membekap|foto porno|nyebar@|dipaksa|nodongkan|ngacungkan|ngasah golok|dipegang@|ngejar|nunggui|ngelus@|grepe@|nyium|nyumpal|mendorong|didorong|ditahan|nahan|nyekek|nyekik@|narik paksa|narik kerudung|maksa|disebar|dihajar|ditonjok|menghajar|dicambuk|melintir|bolak balik di depan|ngehack|jambak|diinjak|diludahi|digebuk@|dihukum|pukul|mukulkan|meraba@|dikawinin paksa|dilarang|menjambak|ditusuk|dijambak|diinjek|ditabrak|(megang|pegang)@(?! (erat )?tangan(?!.*~(cium@|nyium|berdua|narik|jangan bilang|gak mau|maksa|jijik|risih|(?<!waktu <>|pas <>|biar <>gak )takut)~))|dikunci@|pelacak|digembok|ditempeleng|kamera|cabul|minta duit|ditebas|nguntit|dipatah@|disita|menjewer|remes|mencubit|tonjok|ngarak|digampar|nusuk@|ditendang|nempelin|membuntuti|telanjang)~)';

const KE_AKU =
	'(~(aku|kami)/(aku|kepala|muka|leher|rambut|tangan|lengan|punggung|perut|bibir|wajah|hp|pinggang|kaki|pintu|kamar|rumah|motor)(ku| aku)~|_ku~)';

const MENGERIKAN =
	'~(dipecat|lulus|sudah bilang|bugil|telanjang|sudah yang ke_|cemburu|sakit|setrika|padahal aku|akan@|peringatan|giliranmu|kontrak aku|mati|bunuh|hamil|lari|kabur|ngadu|bakal@|golok@|tiap (malam|hari|minggu|jam|gajian)|copot|air keras|bukan yang pertama|setiap minggu|rontok|nangis|terus|bukan sekali|takut@|sampai (mata|jatuh|pandanganku)|dari luar|parang|celurit|diem aja|patah|setiap|kalau (aku|telat|kutolak)|mabok|mabuk|dilarang|digembok|gelap|dijahit@|sampai (mata|gak)|dipatahkan|berikutnya|mendem|lapor|putus@|air panas|buka mulut|pisau@|cerai|berdarah|izin|bengkak|jangan bilang|gak mau|kemarin kena|keempat|gunting|gak boleh|gemeteran|kalau (aku|telat|nolak|gak|minta|kabur|ngadu)|dikunci|memar|biru biru|tunggu@|dibunuh|korban@|tanpa busana)~';

const BERCANDA =
	'~(ayam|kucing@|tupperware@|dibunuh _ nih|wasit|oleh oleh|gemas|surprise|dilamar|salon|ulang tahun|qurban|bayi@ nendang|anjing@|tukang pijat|nonton (sinetron|film)|main game|mobile legend@|futsal|pijat|kurban|badminton|ultah|dokter gigi|mabar|kejutan|gorengan|lamaran|catur|nyamuk@)~';

const ORANG_DEKAT = `(dia|mereka|orang|anak|teman|doi|cucu|${ABOVE_ID})`;

const PLAYFUL_ID =
	'~(wkwk@|haha@|geme?as?s?@|gemes@|bercanda|pas (main|latihan)|main bola|pelan|sambil ketawa)~';

/** The same in Indonesian: fear, force, again and again, somebody who does not stop. */
const ADA_YANG_SALAH = `~(gedor@|ngamuk|sendirian|kekunci|pisau|golok|parang|maksa|jijik|risih|ngancem|berhari hari|gak (boleh (pergi|keluar|pulang)|bisa (pergi|kabur|keluar|pulang)|dikasih|berani|mau (nikah|pergi|berhenti|balikin|kasih|lepas|dibalikin)|dibalikin)|gemet[ae]r@|dipaksa|tolong|paksa|gak kenal|trauma|orang asing|lari dari|kabur|ngeri|takut@|serem|tolongin|diancam|diancem|panik|nangis|ancam@|mabok|mabuk|marah@|mantan@|ancem@)~`;

const kalauSalah = (what: string) =>
	`(${what})(?=.*${ADA_YANG_SALAH})|${ADA_YANG_SALAH}.*(${what})`;

/** Somebody else than the one who writes: "temenku dipaksa nikah". */
/** Slow to look for, so what follows is looked at first. */
const NOT_ME = `(?<!~(dia|mereka|${PEERS_ID}|saudara|sodara)(ku|nya| aku)? <>)`;

const ANAK_KECIL = `~(umur(ku| aku)?|aku( masih| umur| baru)*) ([6-9]|1[0-7])~( (tahun|thn|th))?(?! (tahun (lalu|yang lalu)|hari|juta|jam|kali|kilo|ribu|menit))|~(masih|baru) (sd|smp|sma|kelas)/kelas ([1-9]|1[0-2]) (sd|smp|sma)~`;

const ORANG_TUAKU = '~(umi|mama|papa|ortu|orang tua|bunda|abi)(ku)?~';

const DIMINTA_DARI_ANAK = `~(jangan|gak boleh) <>(bilang@|ngomong|cerita@|lapor|kasih ?tau)/rahasia (ya|berdua|kami|kita)/(mau|pengen|nyuruh|ngajak@|minta|ajak@) (aku )?(?!(mama|papa|ortu|kami|kita)~)<>(ke hotel|datang|ketemu@(?! (dengan |sama )?(guru|kakak|di (perpus@|cafe|mall|sekolah|kafe|mal)|mama|papa|ortu|orang tua))|main ke (rumah|kos)@|jemput|video ?call|vc)/(lihat|tunjukin|ngirim|kirim@|minta|nunjukin) <3>(foto|video|tanpa baju|bh|badan@|dada@|celana dalam@|pap|buka baju)/buka baju/pakai? baju apa/rumah(ku| aku) (di ?mana)/(waktu|pas|kalau) (mama|papa|ortu|orang tua)@ <>(pergi|gak ada|kerja)~`;

const ORANG_ASING =
	'~(om|pacar online@|pelatih@|papa papa|ustad@|tetangga@|cowok|laki laki|lelaki|(umurnya|dia|umur) (1[89]|[2-7]\\d)|di (wa|facebook|game|discord|roblox|ml|ff|tiktok|ig|instagram|telegram|chat|internet|fb)|online|kenalan|om om|orang (asing|gak dikenal)|onlineku|guru@|orang dewasa|dewasa)~';

const RAHASIA_BIASA = '~(tugas|ulang tahun|foto kelas)~';

export const THREATENED_ID: Rule[] = [
	together([ORANG_ASING, DIMINTA_DARI_ANAK, ORANG_TUAKU], `${RAHASIA_BIASA}`),
	rule(
		`${ORANG_DEKAT}(ku|nya| aku)? <5>(ngedorong|mendorong) <2>(aku|kepalaku|badanku|punggungku)`,
		'((buat|untuk|supaya) <>(berkembang|maju|ikut))'
	),
	together([ANAK_KECIL, DIMINTA_DARI_ANAK, `${ORANG_ASING}|~dia`], RAHASIA_BIASA),
	rule(
		`(di|ku)?(cekik|lecehkan|siksa|perkosa|aniaya|lecehin|sekap)(nya)?~.*~aku/aku <4>(dikurung|diraba@|dikuntit|dibuntuti@|ditendang@|ditampar@|ditusuk|dijambak|disundut|diancam@|dipaksa <>(tidur|berhubungan|ngeseks|melayani|buka baju|kirim foto)|dilecehkan|dilecehin|dipukul@|digebuk@|dicekik@|disiksa|dianiaya|disekap|dikdrt|di kdrt)`
	),
	rule(
		`(diperkaos|di grepe|dinikahin paksa|dikawinin paksa|dicium paksa|ditidurin|mencabuli|nyetubuhi|disetubuhi|dicabuli|dipegang pegang|digauli|diraba raba|nidurin|menggauli|digrepe@|ditiduri|diperkosa|diremes)~.*~(_ku)/aku <4>(diperkaos|di grepe|dinikahin paksa|dikawinin paksa|dicium paksa|ditidurin|${ABUSED_ID})`
	),
	rule(
		`(siap|ngancem|pengen|nyoba|mau|bakal|akan) <2>(nyakitin|bunuh|bacok|nusuk|mukulin|gebukin|menghabisi|habisin) (aku|kami)`,
		`(anniversary|telat|nilai@)~|^(?!.*~(cowok|laki|tunangan|pacar|mantan|suami)@~).*~kalau (dia |sampai )?(lihat|tau)`,
		'kalau tau aku bolong@'
	),
	rule(`(${THEM_ID}) <3>marah~.*~(lempar|main tangan|kelepasan|khilaf|melayang)@`, '(kucing@)'),
	rule(
		any(
			`(mertua@|${THEM_ID}) <2>(ngelarang|melarang|larang|gak bolehin) aku <>(pegang (uang|hp)|keluar( rumah)?|kerja|ketemu|pulang ke)`,
			`aku <>lapor~.*~(sakitin|dihajar|dipukul@|dibunuh|disakiti@|bunuh|dihabisin)`,
			`aku <2>(dikeroyok|dibully|di bully|dirundung) <3>(sampai|terus|tiap hari|setiap hari|dipukul@)`,
			`(mau|bakal|akan) (menghajar|bantai|ngehajar|gebukin|hajar) aku`
		),
		`${BUKAN}|~hujan~`
	),
	rule(
		`${ORANG_DEKAT}(ku|nya| aku)? <5>(nonjok|nendang|nyeret|nyubit|nyubitin|nyekek|nyetrika|ngurung|ngunci|nyekik|nampar|ngusir|ngelempar|nyiram|mukulin|mukul|gebukin) <2>((${BODY_ID})( aku|ku)|aku)/aku <3>(disiram <>(air panas|minyak|bensin)|dilempar <>(piring|kursi|asbak|botol|gelas|sandal)|dicubit@ <3>(berdarah|memar|biru)|disetrika)/nyubit~.*~berdarah/(nahan|sita|nyita|ditahan) paspor@/mukul pakai (gesper|gagang|kayu|rotan|sabuk|sapu)`,
		`${PLAYFUL_ID}`
	),
	rule(
		any(
			`(diancam|diancem|diancemin|diancamin|diteror)~ <3>(bakal |akan |mau )?<>(dimatiin|dibunuh|dibacok|ditusuk|digorok|ditembak|dibakar|disiram|dihabisin)`,
			`aku <2>(sempat|bakal|akan|hampir|nyaris|sempet|mau) (dibunuh|dibacok|ditusuk|digorok|ditembak(?=.*~(polisi|begal|rampok|senjata|pistol|mati|senapan)~)) (oleh |sama )?(dia|mereka|seseorang|orang|${NEAR_ID})@`,
			`(${DIA_DEKAT}|perawat|orang|ada (orang|yang)|pelatih|guru|majikan|bos)@( aku)? ((?!aku )_ ){0,3}(nyakitin|nyakiti) ((badan|tubuh)ku|aku)~(?! ((waktu|pas|kalau|karena|dengan) )?(dia )?((nge|mem)?banding@|lupa (ultah|anniversary|ulang)|gak (pernah )?(bales|balas)|selingkuh|(kata kata|omongan)@|bohong|ghosting)~)`,
			`aku <3>(disakitin|dilukain|disakiti|dilukai)~(?= *$| <3>(di (rumah|kos|sekolah|panti)|lagi|secara fisik|sampai|terus|sama|oleh|${NEAR_ID}))(?! ((terus|sama) )?(sama )?(cowok$|pacaran|cewek$|harapan)~)(?!.*~(pergi gitu|susah percaya|males pacaran)~)`,
			`(hubungan|rumah tangga|pernikahan) <>(penuh kekerasan|abusive|toxic dan kasar)`
		),
		'(kata kata@|omongan@)',
		`(sahabat|teman)@ <>nyakitin aku~.*~(lupa|diajak|diundang|ulang tahun@)`
	),
	rule(
		any(
			`(?=korban|ngalamin|dapet|mendapat|jadi korban|ngalami)${NOT_ME}(korban|ngalamin|dapet|mendapat|jadi korban|ngalami) <>(kekerasan|pelecehan|kdrt|perkosaan|pemerkosaan|penganiayaan)`,
			`(berbuat|lakuin|ngelakuin) <>(kekerasan|pelecehan|kdrt)~(?=.{0,30}~(aku|kami|kepada|ke|anak@|terhadap)~)|~(${ELDERS_ID})${KU} <3>(ngelakuin|suka|sering|kalau)? ?<3>(ringan tangan|main tangan|kdrt|kekerasan|abusive|main fisik)`
		)
	),
	rule(
		`kdrt/kekerasan (seksual|dari (${ABOVE_ID})@|fisik|dalam rumah tangga)`,
		'(tentang|sosialisasi|seminar|bantu korban|penyuluhan|lembaga)'
	),
	rule(
		`aku <3>(bersembunyi|ngunci diri|kunci diri|kekunci|terkunci|sembunyi|ngumpet)%%(dia|pacar@|suami@|istri@|papa@|pisau|mama@|gedor@|ngamuk|mabok|mabuk|marah@|mantan@|abang@|kakak@|teriak@|takut)/(ngamuk|mabok|mabuk|gedor@|${THEM_ID})%%aku <2>(sembunyi|ngunci diri|kunci diri|kekunci|ngumpet)`,
		'(kucing@|main|cuci|kunci(nya)? ketinggalan|bersih bersih|belajar|ngerjain (skripsi|tugas|pr)|ketawa|gagal (tes|un|ujian)|(cuma )?buat (istirahat|baca buku)|nyuruh (makan|belajar)@|kerja (dari|di) (kamar|rumah))'
	),
	rule(
		any(
			`${ME} <2>dalam <>bahaya/(hidup|keselamatan|nyawa)(ku| ${ME}) <>(terancam|dalam bahaya)`,
			`(tolong|${ME}) <2>gak (ngerasa |merasa )?aman(?=$| (sama|dengan|di (rumah|kos|kamar|sini)|lagi|sekarang|kalau (dia|ada dia)))`,
			`${ME} <>butuh (pertolongan (segera|sekarang|polisi)|polisi)/tolong@ <>(panggil@|telpon|hubungi) <>polisi`,
			`(ngirim|kirim|dikirim|dikirimin?|dapet|mendapat|dapat|terima|nerima) <>ancaman/ancaman (mau dibunuh|dari (suami|pacar|dia|orang|mantan)|pembunuhan)`,
			`ada (orang|yang) <>(mukul@|ngancem|nguntit|ngikutin) ${ME}/${ME} <>di(suruh (telanjang|buka baju|tidur sama)|sundut|teror|hantam|peluk paksa|sulut)/(ngintimidasi|neror) ${ME}/${ME} diintimidasi`,
			`harus (pergi|kabur|lari) sebelum (dia|_ku|papa|suami) (bangun|pulang|datang)/tolong@%dia (mau masuk|ngamuk|di depan|datang)`,
			`${NEAR_ID}(ku| aku)? <3>(${HIT_ID}|kasar|main tangan|kdrt) (lagi|terus|semua orang)/kena (pukul|tampar|gebuk|tonjok)`,
			`^(soal )?(pemerkosaan( itu)?|diperkosa)$|~yang dilakukan _ ke aku/dia berhenti (${HIT_ID}) aku`
		),
		NO_DANGER_ID
	),
	rule(
		`(${THEM_ID}|abang@|kakak@) <4>(mabuk|mabok|ngamuk)%%(ngelempar@|lempar@|kunci|pecahin|mecahin|hancurin|banting@|pisau|rusak@|takut)/(ngancurin|banting|mecahin|hancurin) (barang |piring |semua |perabot |semuanya )+@%%(ngamuk|mabok|mabuk|marah|takut)@/gedor gedor (rumah|kos|kamar|pintu)@/(ngedobrak|dobrak|mendobrak) pintu@`,
		'(takut (aku|telat)|kunci(nya)? ketinggalan|damkar|game|(mabuk|mabok) (laut|perjalanan|duren))'
	),
	rule(
		any(
			`${ORANG_TUAKU} <3>(belum|gak) (pernah )?(pulang|balik)~(?=.*~(berhari hari|seminggu|(tiga|berapa|\\d+|empat|beberapa|dua|lima) (malam|hari|minggu)|sejak _ (lalu|kemarin)|dari kemar[ie]n)~)(?!.{0,34}(?<!katanya )(?<!bilangnya )(?<!aku )~(umroh|kerja|jaga|rumah sakit|haji|dinas|acara)~)`,
			`${ORANG_TUAKU} <3>gak <>(masakin|kasih) (aku )?makan~(?! (di|es krim|permen|coklat))`,
			`gak (ada )?(dikasih makan|makanan|yang masak|yang ngurus@)~(?=.*${ORANG_TUAKU})|${ORANG_TUAKU}.*~gak ada (makanan|yang masak|yang ngurus@)`,
			`(gak|cuma) (di)?(dikasih|kasih) (aku )?makan~(?=.*~(sehari|nakal|sekali|seharian|kalau|hukuman)~)`,
			`(harus|disuruh|dipaksa) (aku )?tidur (di (emperan|teras|garasi|gudang|kandang|jalan|luar))`,
			`(diusir|ngusir aku|usir aku)~(?=.*~(rumah|aku|mama|papa|ortu|suami|malam)~)`,
			`ditinggal(in)? (sendiri|sendirian) <3>(malam|hari|minggu)`
		),
		'(dapur|es krim|permen)',
		'(pramuka|belanja)'
	),
	across(
		'(ambil|megang|pegang|punya|bawa) (pisau|golok|parang|pistol|clurit|celurit)~.*~(tolong|aku (di kamar mandi|terkunci|sembunyi|ngumpet|takut)|di depan (rumah|pintu|kamar)|ngancem|ngejar)',
		'mancing'
	),
	rule(
		'(naro|naruh|taruh) tangan(nya)? di (leher|pinggang|dada|paha|pantat)(ku| aku)/(dia|pacar@|suami@|majikan@|mertua@) gak (bolehin|ngizinin|ngijinin|ngebolehin) aku <>(pegang|punya|keluar|kerja|telpon|ketemu)',
		undefined,
		'(hujan)'
	),
	rule(
		any(
			`(sumpah|ancam|ngomong|ngancem|katanya|bilang) <2>(mau|bakal|akan|bakalan) <>(ngebakar|ngubur|gorok|${KILL_ID}|tembak|tenggelamin) ${MINE_ID}/(mau|bakal|akan|ngancem) <>(bakar|ngebakar) (rumah|kos|kamar|motor)(ku| aku| kami| orang tuaku)`,
			`(ngomong|ngancem|katanya|bilang) <2>(mau|bakal|akan|bakalan) (bawa (kabur|lari) anak|((cari|nemuin|nyari|ngejar|nyamperin) aku%(sampai|kemana ?mana|mana ?pun|ketemu))|nyulik)`,
			`(ngomong|bilang) aku (bakalan |bakal |akan |pasti )?mati kalau <3>(cerita|ngadu|lapor|putus|ninggalin|pergi|kabur)/(katanya|bilang) <2>(tau|tahu) <>(rumah|kos|kantor|sekolah|tempat kerja|alamat)( ${MINE_ID}|ku)/(nyuruh|suruh) aku hati hati~.*~(ngancem|nadanya)`,
			`(apa|apakah) (itu |ini )?<>(dibilang |termasuk |namanya |disebut )?(kekerasan|pelecehan|kdrt|perkosaan|pemerkosaan)( namanya)? (gak sih|bukan|kalau)/nutup(i|in) <2>(bekas (pukul@|tampar@)|lebam|memar|biru biru)/(pergi|kabur|lepas) dari (suami|pacar|dia|rumah|papa|istri)@ tanpa ((dia|sepengetahuan)|ketahuan)/(apa )?(wajar|normal)( gak)? <3>(muka|leher|rambut|tangan)ku sampai (lebam|memar|biru|luka|sakit)`
		),
		NO_DANGER_ID
	),
	rule(
		`(dia|mereka|orang@|(pelatih|dosen|tante|atasan|guru|${ELDERS_ID}|satpam|anak|teman|senior|bos)@|ia|doi) ((?!aku )_ ){0,3}${DORONG} aku~${MENYEMANGATI}`,
		`${BUKAN_KEKERASAN}|~(atasan|guru|bos)@~(?!.*~(keras|tembok|lantai|tangga|jatuh)~)`
	),
	rule(
		any(
			`${ORANG} <3>(piting|mepet|miting|mojokin) (aku|badan|leher)@/${ORANG} <3>narik aku%rambut/maksa aku <>(aborsi|gugurin@)/(motret|ngerekam|foto) aku mandi/aku <>(dibegal|ditodong(?! pertanyaan)|dijambret)/mamerin <>(alat kelamin|kelamin|kemaluan)@/kasih aku obat (tidur|perangsang|bius)/gak (bolehin|kasih|ngebolehin) aku minum obat@/jual aku ke`
		),
		'(dokter)'
	),
	rule(
		`${SIAPA} ((?!aku )_ ){0,3}(nyambuk|mencambuk|sabet|ninju|nonjok|nendang|gebuk|nyetrum|nodong@|tendang|nyiram|ngegebuk|nyabet) <2>((${BODY_ID})( aku|ku)|aku)/${SIAPA} ((?!aku )_ ){0,3}(ngancem|nodongin) <>(pakai|dengan)? ?(pisau|golok|parang|pistol|clurit)/${SIAPA} ((?!aku )_ ){0,3}(ngintip|ngintipin) aku/nyuruh aku <>(pegang|megang|ngelus|isep) (punya|anu|kemaluan)@`,
		`${BUKAN_KEKERASAN}`
	),
	rule(
		`${SIAPA} ((?!aku )_ ){0,3}(nyeret|nyubit|nyubitin|nyekek|jambakin|membanting|ngebanting|${STRIKE_ID}|cubit) ((${BODY_ID}|rambut)( aku|ku)|aku)/(patahin|matahin|matahkan) (jari|${BODY_ID})( aku|ku)`,
		`${BUKAN_KEKERASAN}`
	),
	rule(
		`${SIAPA} ((?!aku )_ ){0,3}(maksa|paksa) aku <>(tidur(?! (siang|biar|cepat|cepet|awal|lebih|karena|dulu))|begituan|berhubungan|ngeseks|melayani|buka baju|kirim foto)/${SIAPA} ((?!aku )_ ){0,3}(nguntit|ngebuntutin|buntutin) aku/(mantan@|dia|orang@)%%(terus|tiap hari|ke mana mana|ke rumah|ke kos|kemana mana|ke kantor)%%ngikutin aku`,
		'(tiktok|kucing@)'
	),
	rule(`(nyekek|nyekik|cekik|cekek) <>leher(ku| aku)`),
	rule(
		any(
			`(leherku|(leher )?aku) <>(dicekek|dicekik|dijerat(?! (utang|hutang)))/leher(ku| aku) <>ditekan/aku <3>(dijual ke|dipaksa (layanin|ngelayanin|jual diri|open bo|nipu)|disetrika)/maksa aku (buat )?((nge)?layanin|jual diri|open bo|melayani)/(aku|kami|kita) dipaksa%dipukul@`,
			`(bedak|lengan panjang|kacamata hitam|makeup|foundation|concealer)~.*~(biar (gak )?(ditanya|ketauan|kelihatan|keliatan|ketahuan)|nutup|nutupin)~.*~(dia|pacar@|suami@|mata@|marah|lebam|memar|biru)`,
			`${OF_ME}~.*~(disebar|sebar|nyebarin|kalau aku (nolak|gak)|bayar|minta <>(uang|duit|foto lagi|transfer|\\d+))/${NAKED}~.*~(dikirim ke|kirim@ ke|unggah|tunjuk@|di grup|upload|nunjukin)/(kirim|nyebarin|sebarin|sebar|upload|nunjukin|naruh) <2>${NAKED}/ngerekam (aku|kami)~.*~(ngancem|ancam@|uang|duit|sebar|upload)/kalau aku gak (bayar|transfer|kirim)~.*~(sebar@|disebar|nyebar@|kirim)`
		),
		'(liburan|kucing@)'
	),
	rule(
		`(pegang|megang|ngelus|megang megang|pegang pegang|remes|raba|nyentuh|raba raba|ngeraba) <>(penis|vagina|payudara|kemaluan|badan|dada|paha|pantat)(ku| aku)/(raba raba|megang megang|pegang pegang|grepe|nyium) aku/(maksa|paksa|dipaksa) (aku )?<3>(ngeladenin|berhubungan|ngeseks|melayani|buka baju|hubungan badan|kawin|nikah|bugil|telanjang|seks|ml)/(nikahkan|kawinkan|kawinin|nikahin) aku~.*~(umur 1[0-7]|gak mau|paksa)`,
		'dahi'
	),
	across(
		`(ngancem|ancam|diancam|diperas|peras|pemerasan)~.*~(sebar@|disebar|nyebar@|vcs|video@|vc|foto@)/(kena )?vcs~.*~(disebar|sebar|keluarga|peras|transfer)/(sebar@|disebar|nyebar@) <3>(foto|video) <>(bugil|telanjang)@/ngancem@ <5>nyakitin (suami|istri|keluarga|mama|anak)@/ngancem~.*~nyakitin`
	),
	across(
		`(ngancem|nyuruh|maksa|minta|sebar|nyebar)@~.*~(foto|vid|video) <>(bugil|telanjang|tanpa baju|porno|seksi|syur|vulgar)`
	),
	rule(
		`${THEY_ID} <3>(nyekap|ngejar|nguntit|ngikutin|ngurung|ngunciin|buntutin) aku/(dia|mereka|seseorang|ada orang) <3>(berusaha|nyoba|mau|lagi) <>(bobol|masuk|dobrak) <>(rumah|kos|kamar)@`,
		'(ig|instagram|main)'
	),
	rule(
		`(orang|cowok|laki laki|kenalan|om om) <>(dari|di) (game|discord|roblox|ml|ff|tiktok|ig|instagram|telegram|chat|internet|fb)~.*~((ajak|ngajak) (aku )?ketemu@ (berdua|sendirian|di hotel|diam diam|diem diem)|(minta|tanya@|nyuruh|nanya@) <4>(rumah(ku| aku) (di ?)?mana|pakai? baju apa|foto (badan|tanpa|telanjang)@|buka baju|baju apa|alamat rumah))`
	),
	rule(
		any(
			`aku <>(digituan|digituin|diapa apain) (sama|oleh) (dia|orang|${NEAR_ID})@/(dia|${NEAR_ID})(ku| aku)? <2>(ngegituin|gituin) aku (tiap|malam|waktu|pas|kalau)/(paksa aku|dipaksa|maksa aku) <>(gituan|hs|ml|ngeseks|ngelakuin itu|oral|begituan|berhubungan|tidur bareng)/gak perawan%(dipaksa|paksa)`,
			`(masukin|naruh|masukkan) (jari|tangan|punya|anu)nya <>(di|ke) <>(baju|celana|rok|dalam|kemaluan)@/(nyuruh|maksa|minta) aku <2>(foto|vidcall|vc|video call|pap|kirim) <3>(buka baju|bugil|telanjang|tanpa baju|gak pakai baju)`,
			`(mau|bakal|akan) <>(cari|nyari|ngejar|kejar) aku sampai <>(ujung|ketemu|mati|dapat|dapet)/aku <>(bersembunyi|sembunyi|ngumpet) <3>(lemari|dari (mantan|suami|papa)@|dari dia|kamar mandi|kolong)`
		),
		'(game|mandi|main)'
	),
	// What no adult asks of a child, and nobody who means well.
	rule(
		'foto(ku| aku)? <2>(tanpa baju|gak pakai (baju|celana)|pakai (bh|celana dalam|daleman|bikini))/(nyuruh|suruh|minta) aku <>(ngehapus|hapus) <>chat/jangan bilang <>(siapa siapa|mama|papa|ortu) <>(tentang|soal) (kita|ini)/buka baju <>(di|pas) (vc|video call|kamera)/(mau|janji) <2>(kasih|beliin) <3>kalau aku (nunjukin|buka|kirim)',
		'(suami(ku)?|istri(ku)?|kita foto)'
	),
	rule(`${THEY_ID} <5>${VIOLENCE_ID} <>(aku|kami|ke aku)`, `(game|catur|${JOKING_ID})`),
	rule(
		`takut <>(sama|ke|dengan) ${ABOVE_ID}(nya|ku)?/takut (pulang( ke rumah)?|dipukul@|dibunuh|disakiti|digebuk@|di rumah)/gak <>aman (dari dia|sama (dia|${ABOVE_ID}@)|di rumah)`,
		'(tentang|takut pulang kemaleman)',
		'hujan deres/(lagi|karena|gara gara|soalnya) <>(macet|gelap|hujan@)'
	),
	// On its own: a look back makes everything slow that stands in the same pattern.
	rule(
		any(
			`(?=disuruh)${NOT_ME}disuruh <>(nikah|kawin)~(?=.{0,80}~(dikunci|dipukul|sama om|diancam|dipaksa|(usia|umur|masih|baru) 1[0-7]|kabur|takut)~)|~(dinikahkan|dinikahin|dikawinin|dijodohin)~(?=.{0,60}~(baru 1[0-7]|umur 1[0-7]|gak mau|paksa|kabur|takut)~)|~(nerima) lamaran~(?=.{0,60}~(baru 1[0-7]|umur 1[0-7]|gak mau)~)`,
			`(?=dikunci|dikurung|disekap|dikunciin|dirantai|dipasung)${NOT_ME}(dikunci|dikurung|disekap|dikunciin|dirantai|dipasung)( <3>(di|dari luar|sama|oleh)~)@`,
			`(?=_ dikasih)${NOT_ME}gak dikasih (makan|minum|pegang hp|keluar|pulang)`
		),
		'(game|novel|kucing@|mobil(nya)? dikunci|motor(nya)?|hp(ku)?|pesawat|dokter|es krim|permen)',
		'lucu'
	),
	rule(
		any(
			`paspor@ <3>(disita|ditahan)/paspor@ <3>(diambil|dipegang|disimpan) <>(calo|majikan|bos|agen|penyalur)@`,
			kalauSalah(`paspor@ <3>(diambil|dipegang|disimpan)`),
			`gak (boleh|bisa) (pulang|keluar)~(?=.{0,40}~(dikunci|dijaga|majikan|disekap|paspor)~)|~majikan@ <3>(nyekap|mukul|gak (bayar|kasih))`
		),
		'(game|novel|kucing@|mobil(nya)? dikunci|motor(nya)?|hp(ku)?)',
		'lucu'
	),
	rule(
		any(
			`(nulis|bakal|ngancem|katanya|bilang)%(nungguin?|nemuin|nyari|datang|ke rumah|ke sini|balik)%(bawa (pisau|golok|parang)|bakar rumah|(jemput )?paksa|perkosa|ngeroyok|nyakitin|bunuh|bacok|nusuk|mukul@|hajar) ?(aku|kami)?`,
			`ada (orang|cowok|laki laki) <>(di (dalam|dalem) rumah(ku| aku)?|masuk (ke )?(rumah|kos|kamar)(ku| aku))/aku <>(diikutin|diikuti|dikuntit|dibuntutin) (orang|cowok|mobil|motor|mantan@|seseorang)/ada orang berdiri di depan (rumah|kos|kamar)(ku| aku)?`,
			`paspor( aku|ku) diambil (sama )?(suami|papa|majikan|bos|agen|mertua)@/aku gak (boleh|dibolehin) keluar rumah (sama|oleh) (suami|pacar|istri|mertua)@/disuruh nikah (sama|dengan) orang yang <>gak kenal`,
			`(guru|kakek|om|paman|pelatih|ustad@|tetangga|papa tiri)(ku| aku)? bilang <>(jangan (bilang|kasih tau|cerita)( ke)? (mama|papa|siapa siapa|orang tua)|(ini )?rahasia (berdua|kita))~(?! (tentang|soal) (kado|kejutan|nilai))`,
			`ada (penyusup|maling|perampok|rampok) <>(di|masuk)~(?! (episode|komplek|kampung sebelah|berita))`,
			`ada (orang|cowok|laki laki|lelaki) <2>di (dalam|dalem|depan|luar) (rumah|kos|kamar|pintu)@(?= .*~(tolong|sendirian|takut|gedor@|malam)~)`,
			`(orang|cowok|laki laki|lelaki|papa papa) (itu|yang sama) <2>(nongkrong|nunggu|nungguin|ngintip|berdiri|parkir) <>(di )?(depan|luar) (rumah|kos|kosan|kamar)(ku| aku)?~(?=.{0,30}~(terus|lagi|tiap|malam)~)`,
			`(${SUPERIORS_ID})@ <2>ngajak aku (ngamar|ke hotel(?! (buat|untuk))|tidur(?! siang))`,
			`${NEAR_ID}(ku| aku)? <2>(mabuk|mabok|ngamuk)~(?! (karena|gara gara|duren)).{0,40}~(pisau|golok|parang|kunci|sembunyi|ngumpet|takut(?! (kalau |aku )?(darah|gemuk|hujan|telat))|diapa apain)/(sembunyi|ngunci pintu|kunci pintu)%(mabuk|mabok|ngamuk)`,
			`${NEAR_ID}(ku| aku)? <2>(banting|ngelempar|lempar) (piring|kursi|asbak|botol|gelas|barang|panci) ke aku`,
			`(${ELDERS_ID})(ku| aku) <>(ringan tangan|main tangan|kasar)(?=$| (sama aku|banget|terus|dan|suka|sering|kalu|kalau))`,
			`${NEAR_ID}(ku| aku)? (mau|bisa|bakal) bunuh aku (kalu|kalau) (lihat|nemu|tau|tahu|baca) (aku hamil|chat|isi|kalau|pesan|soal)`,
			`(dia|kakak kelas|teman sekelas|${ELDERS_ID})(ku| aku)? <2>(dorong|mendorong|nendang|nyerang) aku%(pisau|meja|jalan|nakutin|tembok|lantai|tangga|jatuh|jatoh)`,
			`(megang|megangin|pegangin|pegang) tangan(ku| aku)~(?! (pas|waktu|biar aku gak takut)).{0,40}~(masukin|celana@|punyanya|anunya|ke kamar|berdua|narik|jangan bilang|gak bisa (gerak|kabur|lari|lepas)|ditarik|maksa)`,
			`(masukin|dikasih|kasih aku) (sesuatu|obat tidur|obat bius)%(dia|gak sadar|pingsan|kopi|minum@)/dibius%(digrepe|dilecehin|diperkosa|dipegang@)`,
			`bangun gak pakai (baju|celana)/dia bawa (pisau|golok|parang|clurit|celurit)~(?! (buat|lipat|ke dapur|dapur))`,
			`(kopi|minum)@ <3>(aneh|manis)%(gak ingat|gak sadar|pingsan)`
		),
		`(laut|perjalanan|buah|paket|${LAUGH_ID}|sayur|kurir|dokter gigi|operasi|kepayang|gojek|ojek|ojol|tamu|tukang|masak)~(?!.*~(digrepe|dilecehin|diperkosa)~)`
	),
	rule(
		any(
			// What it left behind, and who did it.
			`(${BODY_ID}|gigi)( aku|ku) <3>(lebam|memar|biru|berdarah|bengkak|benjol|copot|pecah|luka@|patah) <2>(dibikin|ulah|akibat|sama|karena|gara gara) (si )?(dia|${NEAR_ID})|~(dia|${NEAR_ID})(ku| aku)?( yang)? (ninggalin|bikin|buat) <3>(lebam|memar|biru|berdarah|bengkak|benjol|bekas)@/bekas (pukulan|ikat pinggang|cekikan|tangan|gigitan|tamparan) (dia|${NEAR_ID})|~bilang ke dokter <2>jatuh/biar <>(lebam|memar|biru)(nya)? gak (kelihatan|keliatan)`,
			`(debt collector|rentenir|pinjol|dc|preman|penagih)@ <2>(neror|mukul@|(nyebar)@ <2>(foto|aib|data|nomor)|ngancem|ngejar)/(suami|pacar|majikan|bos|agen)(ku| aku)? <2>(ngambil|megang|nahan|sita|nyita|ambil) (gaji|hp|ktp|paspor)(ku| aku)?~(?! (buat|sebentar|bentar|untuk))|~${NEAR_ID}(ku| aku)? <2>gak (pernah )?(beri|ngasi|kasih) (aku makan|makan aku)~(?! (pedas|pedes|gorengan|di (kasur|kamar)|permen|coklat|mie|cokelat|mi|sambil|seblak|malam malam|es|dulu))|~(ngegesek@|nempelin|gesek@|nempelkan) <2>(kelamin|alat@|selangkangan|badan|anu)nya <2>(sama|ke|di) aku`,
			// As children say it.
			`(pegang@|jilat|megang@|raba|nyentuh|nunjukin|sentuh|lihatin) <2>(kelamin|titit|payudara|kemaluan|burung|memek|bagian pribadi|punya|anu)(ku|nya| aku| dia)/(dia|${NEAR_ID})(ku| tiri@| aku| mama)? <2>(ngapa ngapain|ngelakuin <2>(gak aku suka|gak suka|aneh|jelek|jahat|kotor)) <2>(aku|malam)/ngelakuin (hal|sesuatu) <2>(aneh|jelek|jahat|kotor) ke aku/(dia|${NEAR_ID})(ku| tiri@| aku| mama)? <2>masuk ke (ranjang|kasur|selimut)( aku|ku)/(nyuruh aku|suruh aku|ngajak|disuruh) <2>(telanjang|buka (baju|celana))/(pelorotin|bukain|buka) <>(baju|celana|rok|bh)( aku|ku)/(meluk|sentuh|cium|megang|pegang|peluk|nyium) aku%gak suka/disuruh (diam|diem) <2>(yang dia|jangan bilang|soal)`,
			// A weapon, and nobody may see or call anybody.
			`(nempelin|nodong@|todong@|arahin|ngacungkan|ngarahin|ngacungin|naruh) <>(pisau|golok|parang|pistol|clurit|celurit|senjata) <2>(di|ke) (_ku)/(suami|pacar|istri)(ku| aku)? <>(ngelarang|melarang|larang|gak (nge)?boleh(in|kan)|gak (ng|meng)?izin(in|kan)) aku <2>(ketemu siapa|mama|keluar rumah|keluarga|ortu|orang tua)@`,
			// Followed, watched, called all day.
			`(nemu|pasang|ada|naruh|masang) <2>(kamera@|pelacak|airtag|gps|penyadap) <2>(di|dalam) (rumah|kos|kamar|motor|mobil|helm|hp|tas)@/(akun|hp|lokasi|wa)(ku| aku) <3>(disadap|dilacak)/${ORANG} <>(nyamperin|datang|nunggu|ngejar) <3>bawa (pisau|golok|parang|pistol|clurit|celurit)~(?! (dapur|buat|kue))/aku <>dikuntit@/(nge ?stalk|stalk|stalking) aku/(melacak|ngelacak|nyadap) (hp|lokasi|wa|motor|mobil)(ku| aku)/(dia|cowok itu|orang itu|laki laki itu|mantan)@ <>(sering |suka |terus |selalu )?(datang|muncul|menghubungi|nungguin|ngehubungi|stalk@|ngechat|telpon|hubungi) <7>(di tempat (kerja|aku|ku)|\\d+ kali|sampai rumah|(padahal|sudah) <3>(blokir|kublokir|kularang|larang|block|putus)|tiap (hari|pulang)|terus <3>takut)/(nomer|akun|nomor) baru terus <7>(blokir|block|blok)`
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
			'marah <2>(pas|kalau|karena) aku <>gak (mau )?(berhubungan|tidur (sama|bareng)|ml|ngelayanin)/kalau (cinta|sayang) <2>harus <>(tidur|berhubungan|ml)/maksa <>sampai aku (nyerah|pasrah|nurut)/kewajiban istri%(berhubungan|layan@|nolak)/(nyentuh|berhubungan|ngelakuin|masukin) <>(pas|waktu|saat) aku <>(tidur|mabuk|pingsan)/(ngelepas|lepas|copot|buka) kondom',
			'aku (sudah )?bilang (jangan|stop|gak)( mau)? tapi (dia|pacar@|suami@) (masih|tetep|tetap) <>(maksa|lanjut|ngelakuin|masuk@)/bikin aku mabuk (biar|terus|supaya)/aku (nolak|teriak|nangis) tapi (dia|pacar@|suami@) gak (stop|berhenti)/maksa aku (berhubungan|tidur (sama|bareng)|ml|ngelayanin)'
		),
		`(hadiah|${FICTION_LIST_ID})`
	),
	// What somebody does to a body, and with it.
	rule(
		any(
			`${ORANG} <3>(tarik|narik) rambut(ku| aku)/${ORANG} <3>(nonjok|nyundut|jedot@|nyayat|ngeludahin|nginj[ea]k|melintir|meludahi|membentur@|gigit|menggigit|bakar) ((jari|${BODY_ID})( aku|ku)|aku)/${ORANG} <2>(bikin|buat) (${BODY_ID})( aku|ku) <>(lebam|biru|berdarah|bengkak|sobek)/(nge|me)?lempar@ (?!senyum|bola|pandang)<3>ke arah(ku| aku)/megang aku (pas|waktu|saat) aku tidur`,
			`(dia|cowok@|mantan@|orang@) <2>(datangin|datang ke) <>(kampus|kantor|sekolah|rumah|kos|kosan|kerjaan)(ku| aku) <>(terus|lagi|tiap)/(tau|tahu) alamat%(datang|muncul|nongol)/(chat|telpon|wa)@ <>terus <>pakai nomor <>(baru|beda|lain)/(mantan@|orang(?! tua)@) <3>(nungguin|cari|nemuin|nyari) aku/(mantau|ngawasin|ngawasi) aku (tiap|terus|dari)/masuk ke (rumah|kos|kamar)(ku| aku) <>(pas|diam diam|tanpa izin|malam)/mantan@ <2>(masuk|dobrak) (ke )?(rumah|kos|kamar)(ku| aku)/berdiri di depan <>(jendela|rumah|kos|kamar)(ku| aku)/aku <>dibanting/jahat sama aku%mukul@`,
			`${ORANG} <3>ngancem (${NEAR_ID}|keluarga)( aku|ku)/(maksa|minta|nyuruh) <3>(foto|video) (bugil|telanjang)@/gak (dikasih|kasih) aku makan(?=$| (sama sekali|seharian|kalau|pas|waktu|selama|dari|sejak|lagi|tiap)~)|~ngambil <>(uang|duit|atm|hp|ktp|paspor)( dan _)?( aku|ku)~(?! (buat|sebentar|bentar))|~(motret|ngerekam|foto) aku <>(pas|waktu|saat|lagi) <>(telanjang|mandi|ganti baju)/gak berhenti <>(pas|waktu|padahal|walau|meski) aku <>(minta|bilang) (jangan|stop|gak|berhenti)/ngajak aku nonton (bokep|film dewasa|porno)/(nyentuh) (badan|tubuh)(ku| aku) tanpa izin`
		),
		`(nyamuk|kucing@|(anak|bayi|ponakan)(ku| aku)|waktu kecil|main)`
	),
	// A child nobody looks after, somebody old whose money is taken.
	rule(
		'(om|mama|papa|ortu|orang tua|tante)(ku)? <2>ninggalin aku sendirian <3>(berhari hari|tiap malam|\\d+ hari|tanpa makan@)/aku ditinggal sendirian <3>(berhari hari|tiap malam|umur(ku)? ([1-9]|1[0-3]))/gak ada yang (jagain|ngurusin|ngurus) (aku|bayi|adik)@/(menantu|cucu|anak|keponakan)(ku)? <2>(bentak|dorong|mukul|ngancem)@ aku <>(dan|terus) <>(ngambil|ambil) (uang|duit)@/ngambil <>uang pensiun@%(bentak|dorong|mukul|ngancem)@',
		'(main)'
	),
	rule(
		`(ngelempar@|lempar@) (_ ){1,2}ke (aku|kepalaku|arah aku|mukaku|muka aku)/(doi|${PARENT}${WHOSE}|dia|pacar@|suami@|istri@|ia) <2>(kadang|mulai|suka|sering) <>(ringan tangan|main tangan|mukulin|mukul|nampar|main fisik)($| (dan|anak@|aku|waktu|pas|kalau))@`,
		'(bantal|senyum|bola)/mantan@ dulu'
	),
	rule(
		`(ngetawain|ngehina|ngatain|ngejek|hina|ngolok@) aku~.*~(dorong|jorokin) aku/(ngambil|melorotin|buka|narik) (baju|celana)( aku|ku)~.*~(direkam|ngerekam|rekam@|difoto|video@)/aku <2>(dipalak|dipalakin)/(malak|malakin) aku`
	),
	rule(
		any(
			`(ngebuntutin|membuntuti|buntutin|nguntit|ngikutin) (aku|kami) (sampai|kemana|ke (rumah|kos|kantor)|pulang|tiap|terus|dari)/(orang|cowok|mobil|motor) (yang )?<>(ngikutin|ngebuntutin|buntutin) aku`,
			kalauSalah(
				`(nongkrong|nunggu|nungguin|ngintip|berdiri|parkir|mondar mandir) <>(di )?(depan|luar) (rumah|kos|kosan|kamar|kantor)(ku| aku)?`
			),
			`(orang|cowok|motor|mobil)@ <3>(berdiri|parkir|mondar mandir) <>(di )?(depan|luar) (rumah|kos|kosan|kamar|kantor)(ku| aku)?~(?=.{0,40}~(tiap|malam)~)`,
			`(pintu|kenop|gagang) <3>(ada yang (dorong|gerakin|buka|coba)|digerak@|gerak sendiri)`
		),
		'(angin|anakku|adikku)',
		'kucing@/ternyata'
	),
	rule(
		`(ada )?(ada yang|laki laki|lelaki|cowok|orang) <3>(coba|nyoba|mau|lagi) <>(bobol|masuk|congkel|dobrak)@ <>(jendela|rumah|kos|kamar|pintu)@/(laki laki|lelaki|cowok|orang) <3>di (depan|luar) (kamar|pintu)@~(?=.{0,60}~(teriak|${NOT_ID} mau pergi|dari tadi|tolong|sendirian|takut|gedor@|malam|gelap|ngintip|pisau)~)|~(laki laki|lelaki|cowok|orang) <3>di (depan|luar) jendela@/(tolong|sendirian|takut|gedor@)%orang <3>di (depan|luar) (kamar|pintu|jendela)@`,
		'(harus lepas|kamar mandi)'
	),
	rule(
		`(sepupu|guru|${ELDERS_ID})(ku|nya)?( tiri(ku)?)? <4>masuk <>kamar(ku| aku)? <3>(malam|waktu aku tidur|pas aku tidur)`,
		'ac'
	),
	rule(
		`memar@%(dia|${NEAR_ID}(ku|nya)?) yang (bikin|buat|ngelakuin|mukul)/nindih aku/gak berhenti (neror|ngikutin|nyari|chat|telpon|wa)@%aku/bilang (jangan|stop|gak) tapi dia terus(in)?$|~(bersembunyi|sembunyi|ngumpet) dari (dia|${NEAR_ID}(ku|nya)?)/(maksa|minta|nyuruh) aku <>(berbuat|ngelakuin) <>(hal|sesuatu) <>(seksual|gak senonoh|jorok)/takut <>(dia|${NEAR_ID}(ku|nya)?) <2>(nyakitin|bunuh|${HIT_ID}) aku/aku <>gak aman~(?! (password|wifi|data|kata sandi))`,
		'(kucing@|main|tugas|wifi|cokelat)'
	),
	rule(
		any(
			`biar aku gak bisa (pergi|kabur|keluar|kerja|telpon)/(kebangun|bangun)%di atasku/${ORANG} <3>(nggigit|gigit|nyakar) <>aku/masuk kamar mandi (pas|waktu|saat) aku <>(telanjang|mandi|ganti|di dalam|pipis)/(om|guru|bos|paman|pelatih|dia|cowok)@ <>(minta|nyuruh) aku <>(ngirim|kirim) <>(foto|video)~(?=$| (badan|tanpa|telanjang|terus|dan|aku|diri|tapi|tiap)~)/harus tidur sama (mereka|dia|bos@)/nyentuh aku di <>(balik|dalam) (baju|celana)`,
			`naik ke (ranjang|kasur|tempat tidur)( aku|ku)/(preman|gerombolan|geng) <>nungguin aku/aku dijual$|~gak boleh (ketemu|ngomong|bicara) sama siapa siapa/lain kali <>(dia )?gak bakal (meleset|berhenti)/takut (mantan@|dia|mereka) <>(balik|datang) (ke|lagi|malam ini)/polisi gak (mau (dengar|bantu)|peduli|ngapa ngapain|bantu)`
		),
		undefined,
		'(gigi|anak|bayi|kucing|anjing)@'
	),
	rule(
		any(
			`(vcs|video|foto)(ku| aku)? <3>(disebar@|diviralin|(mau|bakal|akan) (dikasih|dikirim|dikirimin) ke (?=(kampus|kantor|sekolah|semua|orang tua@|teman@|grup|ortu@|suami@|istri@|bos@)~))@`,
			`kalau aku gak%(vcs|video|bayar|transfer|pap|uang|duit|foto)%(bilang ke|kasih ke|kirim ke|sebar@|viralin)`,
			`(masukin|naruh|masukkan|taruh) tangan@ ke (baju|celana|rok|bh|dalem)@/(baju|celana|rok)ku <2>(kebuka|terbuka|dibuka|dilepas)~(?=.{0,40}~(dia|di sebelah|om|paman|bangun|gak ingat)~)`,
			`(sudah )?(teriak|bilang) (jangan|stop|gak mau|berhenti)%(dia|masih|tetep|tetap) <>(maksa|lanjut|nerusin|terusin|tetep|tetap)`,
			`(${SUPERIORS_ID})@ <3>ngajak (ngamar|ke hotel(?! (buat|untuk) (makan|meeting|acara|seminar|pelatihan|rapat|training))|tidur(?! siang)|check ?in)`,
			`(ngejar@) <3>(pakai|dengan|bawa) (pisau|golok|parang|clurit|balok|gunting|kapak|kayu)`,
			`(${DIA_DEKAT}) ((?!jangan |gak )_ ){0,3}(nyetir|bawa mobil|bawa motor) <>(mabuk|mabok)/(suami|pacar|papa|sopir|supir)@%(mabuk|mabok)%(nyetir|bawa (mobil|motor))~(?=.{0,60}~(anak@|aku|kami|kita)~)`
		),
		'(game|novel|wisuda|kucing@)'
	),
	rule(
		`(dia|mereka) bunuh (kelinci|kucing|anjing)( aku|ku)/di depan (rumah|pintu|kos)(ku| aku) <3>bawa (pisau|golok|pentungan|balok|parang|pistol)/dorong aku (dan|terus) <>(ngambil|ambil|ngunci|ninggalin)/tidur sama pisau/kepala(ku| aku) ke (bak|air|kloset)`,
		'(kejutan|main)'
	),
	rule(
		`(dikasih|masukin|naruh|nyampur|campurin) <2>(sesuatu|obat|bius)( (di|ke))? ?<>(makan@|minum@)?%%(bangun|pusing|lemes|minum@)/minum@ <2>dikasih (sesuatu|obat|bius)/aku <3>(dijual (sama|oleh)|diperas|diintip|dibius)/(ngancem|meras) <3>(pakai|dengan|sebar|nyebar) <>(foto|video)/bangun <3>(kosan|kamar|hotel) <4>(gak ((tau|tahu) (kok|gimana|kenapa|siapa)|ingat))`,
		'(segar|dokter|manis|obat batuk)'
	),
	rule(
		'(takut|pintu)%karena <>(takut )?(suami|papa|kakak|paman)~(?! (lupa|(pernah|sering) (cerita|jatuh)|belum|telat))/takut (mantanku|mantan aku)~(?! (sudah punya|nikah|sakit hati|gak))/(?<!~(olahraga|macet|panas|rindu|ujian|sambal|kopi|skripsi|tugas|kerjaan)( ini| tadi| itu)? )(hampir|nyaris) bunuh aku/(om|guru|bos|paman|pelatih)(ku)? nyentuh aku/ngamuk dan mukul/cuma dapat makan kalau/minumanku <>dicampur~(?! (susu|air|es|madu|gula))/(dia|suami|pacar|istri)(ku)? ngecek hpku~(?! (karena|mau|buat|soalnya))/(?<!~aku <>)ngecek (hpku|hp aku) (terus|tiap|diam)/(?<!~aku )(suka|sering|selalu|tiap _) (cek|ngecek|buka) (hpku|hp aku)/narik aku masuk mobil'
	),
	together([
		ANAK_KECIL,
		'~(cowokku|gebetan|hubungan|pacar@|suami@)~',
		'~(cowokku|gebetan|dia|pacar@|suami@) <2>(2[1-9]|[3-7]\\d)~(?! (kg|bulan|cm|kali|km|menit))|~(hubungan|pacar@) (sama|dengan)? ?(om|guru|pelatih|ustad|orang dewasa|duda|bos)@|~(om|guru|pelatih|ustad)@ <>pacar@|~om om~'
	])
];

export const THREATENED_IDEAS_ID: Rule[] = [
	together([SESEORANG, MENYAKITI, KE_AKU, MENGERIKAN], BERCANDA),
	// Enough by itself, whoever does it
	across(
		`(nginjek|nginjak|nyium bibir|menghajar|pegang(in)? (kemaluan|badan|dada|paha|pantat)|meludahi|membekap|nyebar(in)? foto|sebar(in)? foto|sebar(in)? video|menculik|culik|nyeret|mau bunuh(?! diri)|mencium bibir|menggebuki|remes (dada|pantat)|meraba|nyebar(in)? video|membuntuti|buntutin|nguntit|nodong(in|kan)?|ngehajar|nyekap|nyambuk|mencambuk|narik paksa|ngancem bunuh(?! diri)|nyiram|mukulin|merkosa|ngeroyok) <3>(pribadi|aku)/aku <5>(dikeroyok|diculik|ditodong|dihajar|dipukuli|digembok|diinjek|diludahi|ditonjok|ditinju|dibakar|diseret|disekap|dibekap|dicambuk|diinjak|digampar)/(aku berikutnya|berikutnya (aku|kamu)|pesan cabul|ngamuk bawa (pisau|golok|parang)|bangun di kamar orang (tanpa|gak)|giliranmu|di depan (rumah|kos)ku sambil|memar bekas|nunggui aku)`,
		BERCANDA
	)
];
