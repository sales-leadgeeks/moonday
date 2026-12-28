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
const MINE_ID = `(aku|kami|kita|anak anak|(${NEAR_ID}|keluarga|anak anak|kucing|anjing)(ku| kami| kita| aku))`;

/** Pictures nobody else was to see. */
const NAKED =
	'(foto|video|screenshot|gambar|ss|vcs)@ <>(pribadi|syur|yang (aku|kami) kirim|seks|bugil|telanjang)@';

const OF_ME = `((foto|video|screenshot)(ku|nya| aku)|${NAKED})`;

const ORANG = `(dia|mereka|orang|${NEAR_ID}(ku|nya| aku)?( tiri(ku)?)?)`;

const THEY_ID = `(dia|mereka|orang itu|ia|doi|seseorang|${ABOVE_ID}(ku|nya)?( (aku|tiri))?|laki laki itu|ada orang|cowok itu)`;

const VIOLENCE_ID = `(ngelempar|main tangan (ke|sama)|${HIT_ID}|kasar (ke|sama)|pegang pegang|kdrt|nyakitin fisik|${ABUSE_ID}|raba raba)`;

const SIAPA = `(dia|mereka|orang itu|ia|doi|seseorang|ada (orang|yang)|${NEAR_ID}${WHOSE}|${ABOVE_ID}@)`;

const PARENT = `(${ELDERS_ID}|ortu|orang tua|bunda)`;

const SESEORANG =
	'~(dia|pacar@|suami@|istri@|papa@|pak rt|teman@|mandor|yang punya kos|driver|bojoku|guru@|anak anak sekelas|keponakan@|tetangga@|cowok|laki laki|laki aku|mama|beliau|abang|kakak ipar|mamaku|mama tiri|perawat|teman sekos@|papa tiri|kepala sekolah|ia|anak tiri|pengurus|kakak|tante@|kakek kakek|om(ku|nya)?|gebetan|anak laki laki|majikan|sepupu|adik aku|akun fake|preman|paman@|mantan@|mantu|senior|menantu|atasan@|pelatih|dosen@|orang|mertua@|papa papa|bos@|penagih@)~';

const MENYAKITI =
	'(~(disumpal|raba@|dibakar|bakar|nungguin|dibunuh|dihabisin|gps|menghabisi|lempar@|ditinju|ngelus@|ngancem|nodongin|membekap|foto porno|cabul|ngejar|nunggui|grepe@|nyebar@|dipaksa|nodongkan|ngacungkan|ngasah golok|dipegang@|pelacak|mendorong|didorong|ditahan|nahan|neror|nendang|nyekek|nyekik@|narik paksa|narik kerudung|maksa|disebar|dihajar|ditonjok|menghajar|dicambuk|melintir|ngehack|jambak|diinjak|diludahi|nyium|bolak balik di depan|digebuk@|dihukum|pukul|mukulin|mukulkan|meraba@|dikawinin paksa|dilarang|menjambak|ditabrak|(megang|pegang)@(?! (erat )?tangan(?!.*~(berdua|narik|jangan bilang|gak mau|nyium|maksa|jijik|risih|(?<!waktu <>|pas <>|biar <>gak )takut|cium@)~))|dikunci@|digembok|ditempeleng|kamera|nyiram|ngantemi|minta duit|ditebas|nguntit|ditusuk|dijambak|diinjek|dipatah@|disita|menjewer|remes|mencubit|tonjok|ngarak|digampar|nusuk@|ditendang|nyumpal|nempelin|membuntuti|telanjang)~)';

const KE_AKU =
	'(~(aku|kami)/(aku|kepala|muka|leher|rambut|tangan|lengan|punggung|perut|bibir|motor|wajah|hp|pinggang|kaki|pintu|kamar|rumah)( aku|ku)~|_ku~)';

const MENGERIKAN =
	'~(dipecat|lulus|sudah bilang|bugil|setrika|padahal aku|akan@|peringatan|giliranmu|kontrak aku|mati|telanjang|bunuh|hamil|lari|kabur|ngadu|bakal@|kemarin kena|gunting|golok@|tiap (malam|hari|minggu|jam|gajian)|copot|air keras|bukan yang pertama|setiap minggu|rontok|nangis|terus|bukan sekali|takut@|sampai (mata|pandanganku|jatuh)|digembok|diem aja|patah|air panas|buka mulut|pisau@|cerai|berdarah|izin|dibunuh|korban@|tanpa busana|setiap|gak mau|gelap|parang|celurit|dijahit@|sampai (mata|gak)|dipatahkan|dari luar|kalau (aku|telat|kutolak)|mabok|mabuk|dilarang|mendem|lapor|putus@|berikutnya|sudah yang ke_|cemburu|sakit|keempat|bengkak|jangan bilang|gak boleh|gemeteran|kalau (aku|telat|nolak|gak|kabur|minta|ngadu)|dikunci|memar|biru biru|tunggu@)~';

const BERCANDA =
	'~(dilamar|mabar|kejutan|gorengan|lamaran|catur|nyamuk@|salon|ulang tahun|dokter gigi|oleh oleh|gemas|tupperware@|futsal|qurban|bayi@ nendang|kurban|badminton|ultah|surprise|ayam|dibunuh _ nih|wasit|anjing@|tukang pijat|nonton (sinetron|film)|kucing@|main game|mobile legend@|pijat)~';

const ORANG_DEKAT = `(dia|mereka|orang|teman|anak|doi|cucu|${ABOVE_ID})`;

const PLAYFUL_ID =
	'~(wkwk@|haha@|geme?as?s?@|gemes@|bercanda|pas (latihan|main)|main bola|pelan|sambil ketawa)~';

/** The same in Indonesian: fear, force, again and again, somebody who does not stop. */
const ADA_YANG_SALAH = `~(tolong|gak kenal|maksa|jijik|risih|panik|nangis|trauma|orang asing|lari dari|kabur|gak (boleh (pergi|keluar|pulang)|bisa (kabur|pergi|keluar|pulang)|berani|dibalikin|dikasih|mau (kasih|dibalikin|balikin|nikah|pergi|berhenti|lepas))|gemet[ae]r@|dipaksa|sendirian|kekunci|berhari hari|paksa|serem|ngeri|takut@|tolongin|diancam|diancem|ngancem|ancam@|gedor@|ngamuk|pisau|golok|parang|mabok|mabuk|marah@|mantan@|ancem@)~`;

const kalauSalah = (what: string) =>
	`(${what})(?=.*${ADA_YANG_SALAH})|${ADA_YANG_SALAH}.*(${what})`;

/** Somebody else than the one who writes: "temenku dipaksa nikah". */
/** Slow to look for, so what follows is looked at first. */
const NOT_ME = `(?<!~(dia|mereka|saudara|sodara|${PEERS_ID})(ku|nya| aku)? <>)`;

const ANAK_KECIL = `~(umur(ku| aku)?|aku( masih| umur| baru)*) ([6-9]|1[0-7])~( (tahun|thn|th))?(?! (tahun (lalu|yang lalu)|hari|kali|ribu|jam|kilo|juta|menit))|~(masih|baru) (sd|smp|sma|kelas)/kelas ([1-9]|1[0-2]) (sd|smp|sma)~`;

const ORANG_TUAKU = '~(umi|abi|mama|papa|ortu|orang tua|bunda)(ku)?~';

const DIMINTA_DARI_ANAK = `~(jangan|gak boleh) <>(bilang@|ngomong|cerita@|lapor|kasih ?tau)/rahasia (ya|berdua|kami|kita)/(mau|pengen|nyuruh|ajak@|minta|ngajak@) (aku )?(?!(mama|papa|ortu|kami|kita)~)<>(ke hotel|jemput|ketemu@(?! (dengan |sama )?(mama|papa|ortu|orang tua|kakak|di (kafe|mal|perpus@|cafe|mall|sekolah)|guru))|main ke (rumah|kos)@|video ?call|vc|datang)/(lihat|tunjukin|ngirim|kirim@|minta|nunjukin) <3>(bh|badan@|foto|video|celana dalam@|tanpa baju|dada@|pap|buka baju)/buka baju/pakai? baju apa/rumah( aku|ku) (di ?mana)/(waktu|pas|kalau) (mama|papa|ortu|orang tua)@ <>(pergi|gak ada|kerja)~`;

const ORANG_ASING =
	'~(di (game|chat|tiktok|internet|ml|telegram|facebook|instagram|fb|ig|roblox|ff|wa|discord)|online|kenalan|dewasa|om|orang dewasa|om om|orang (asing|gak dikenal)|onlineku|guru@|pelatih@|pacar online@|papa papa|ustad@|tetangga@|cowok|laki laki|lelaki|(umurnya|dia|umur) (1[89]|[2-7]\\d))~';

const RAHASIA_BIASA = '~(tugas|ulang tahun|foto kelas)~';

export const THREATENED_ID: Rule[] = [
	together([ORANG_ASING, DIMINTA_DARI_ANAK, ORANG_TUAKU], `${RAHASIA_BIASA}`),
	rule(
		`${ORANG_DEKAT}(ku|nya| aku)? <5>(ngedorong|mendorong) <2>(badanku|punggungku|kepalaku|aku)`,
		'((buat|supaya|untuk) <>(berkembang|maju|ikut))'
	),
	together([ANAK_KECIL, DIMINTA_DARI_ANAK, `${ORANG_ASING}|~dia`], RAHASIA_BIASA),
	rule(
		`(di|ku)?(cekik|lecehkan|siksa|perkosa|sekap|aniaya|lecehin)(nya)?~.*~aku/aku <4>(disundut|dikurung|dipaksa <>(tidur|berhubungan|ngeseks|melayani|buka baju|kirim foto)|diancam@|ditampar@|diraba@|dikuntit|ditusuk|dijambak|dibuntuti@|ditendang@|dilecehkan|dilecehin|dipukul@|digebuk@|dicekik@|disiksa|dianiaya|disekap|dikdrt|di kdrt)`
	),
	rule(`(${THEM_ID}) <3>marah~.*~(lempar|main tangan|kelepasan|khilaf|melayang)@`, '(kucing@)'),
	rule(
		any(
			`(mertua@|${THEM_ID}) <2>(ngelarang|melarang|larang|gak bolehin) aku <>(pegang (uang|hp)|keluar( rumah)?|kerja|ketemu|pulang ke)`,
			`aku <>lapor~.*~(sakitin|dibunuh|disakiti@|dihajar|dipukul@|bunuh|dihabisin)`,
			`aku <2>(dibully|dikeroyok|di bully|dirundung) <3>(sampai|terus|tiap hari|setiap hari|dipukul@)`,
			`(mau|bakal|akan) (menghajar|bantai|ngehajar|gebukin|hajar) aku`
		),
		`${BUKAN}|~hujan~`
	),
	rule(
		'(naro|naruh|taruh) tangan(nya)? di (leher|pinggang|dada|paha|pantat)(ku| aku)/(dia|pacar@|suami@|mertua@|majikan@) gak (bolehin|ngizinin|ngijinin|ngebolehin) aku <>(pegang|punya|keluar|kerja|telpon|ketemu)',
		undefined,
		'(hujan)'
	),
	rule(
		`(siap|ngancem|pengen|nyoba|mau|bakal|akan) <2>(nyakitin|bunuh|bacok|nusuk|mukulin|gebukin|menghabisi|habisin) (aku|kami)`,
		`(anniversary|telat|nilai@)~|^(?!.*~(cowok|laki|tunangan|pacar|mantan|suami)@~).*~kalau (dia |sampai )?(lihat|tau)`,
		'kalau tau aku bolong@'
	),
	rule(
		`(diperkaos|di grepe|dinikahin paksa|dikawinin paksa|dicium paksa|ditidurin|mencabuli|nyetubuhi|ditiduri|diperkosa|disetubuhi|dicabuli|digauli|diraba raba|nidurin|dipegang pegang|diremes|menggauli|digrepe@)~.*~(_ku)/aku <4>(diperkaos|di grepe|dinikahin paksa|dikawinin paksa|dicium paksa|ditidurin|${ABUSED_ID})`
	),
	rule(
		`${ORANG_DEKAT}(ku|nya| aku)? <5>(nonjok|nendang|nyekik|nampar|ngusir|ngelempar|ngurung|ngunci|nyiram|mukulin|mukul|gebukin|nyeret|nyubit(in)?(?! pipi)|nyekek|nyetrika) <2>((${BODY_ID})( aku|ku)|aku)/aku <3>(disiram <>(air panas|minyak|bensin)|dilempar <>(sandal|piring|kursi|asbak|botol|gelas)|dicubit@ <3>(berdarah|memar|biru)|disetrika)/nyubit~.*~berdarah/(nahan|sita|nyita|ditahan) paspor@/mukul pakai (gesper|sapu|gagang|kayu|rotan|sabuk)`,
		`${PLAYFUL_ID}`
	),
	rule(
		`kdrt/kekerasan (seksual|dari (${ABOVE_ID})@|fisik|dalam rumah tangga)`,
		'(penyuluhan|tentang|sosialisasi|lembaga|seminar|bantu korban)'
	),
	rule(
		any(
			`(diancam|diancem|diancemin|diancamin|diteror)~ <3><><>(dimatiin|dibunuh|dibacok|ditusuk|digorok|ditembak|dibakar|disiram|dihabisin)`,
			`aku <2>(hampir|nyaris|sempat|bakal|sempet|mau|akan) (dibunuh|dibacok|ditusuk|digorok|ditembak(?=.*~(polisi|begal|rampok|senjata|pistol|mati|senapan)~)) <>(dia|mereka|seseorang|orang|${NEAR_ID})@`,
			`(${DIA_DEKAT}|pelatih|guru|perawat|orang|ada (orang|yang)|majikan|bos)@( aku)? ((?!aku )_ ){0,3}(nyakitin|nyakiti) ((badan|tubuh)ku|aku)~(?! ((waktu|pas|kalau|karena|dengan) )?(dia )?(bohong|ghosting|(kata kata|omongan)@|lupa (anniversary|ultah|ulang)|gak (pernah )?(bales|balas)|(nge|mem)?banding@|selingkuh)~)`,
			`aku <3>(disakitin|dilukain|disakiti|dilukai)~(?= *$| <3>(di (rumah|kos|panti|sekolah)|lagi|secara fisik|sampai|terus|sama|oleh|${NEAR_ID}))(?! ((terus|sama) )?(sama )?(pacaran|cewek$|cowok$|harapan)~)(?!.*~(pergi gitu|susah percaya|males pacaran)~)`,
			`(hubungan|rumah tangga|pernikahan) <>(toxic dan kasar|penuh kekerasan|abusive)`
		),
		'(kata kata@|omongan@)',
		`(sahabat|teman)@ <>nyakitin aku~.*~(diajak|diundang|ulang tahun@|lupa)`
	),
	rule(
		any(
			`(?=korban|ngalamin|dapet|mendapat|jadi korban|ngalami)${NOT_ME}(korban|ngalamin|dapet|mendapat|jadi korban|ngalami) <>(kekerasan|pelecehan|kdrt|perkosaan|pemerkosaan|penganiayaan)`,
			`(berbuat|lakuin|ngelakuin) <>(kekerasan|pelecehan|kdrt)~(?=.{0,30}~(aku|kami|kepada|ke|anak@|terhadap)~)|~(${ELDERS_ID})${KU} <3>(ngelakuin|suka|sering|kalau)? ?<3>(ringan tangan|main tangan|kdrt|main fisik|kekerasan|abusive)`
		)
	),
	rule(
		`aku <3>(bersembunyi|ngunci diri|kunci diri|kekunci|terkunci|sembunyi|ngumpet)%%(dia|pacar@|suami@|istri@|papa@|pisau|mama@|gedor@|ngamuk|mabok|mabuk|marah@|mantan@|abang@|kakak@|teriak@|takut)/(ngamuk|mabok|mabuk|gedor@|${THEM_ID})%%aku <2>(sembunyi|ngunci diri|kunci diri|kekunci|ngumpet)`,
		'(kucing@|main|kunci(nya)? ketinggalan|cuci|bersih bersih|belajar|ngerjain (tugas|skripsi|pr)|nyuruh (makan|belajar)@|kerja (dari|di) (kamar|rumah)|ketawa|gagal (un|tes|ujian)|(cuma )?buat (istirahat|baca buku))'
	),
	rule(
		any(
			`${ME} <2>dalam <>bahaya/(hidup|keselamatan|nyawa)(ku| ${ME}) <>(terancam|dalam bahaya)`,
			`(tolong|${ME}) <2>gak <>aman(?=$| (sama|dengan|di (rumah|kos|kamar|sini)|lagi|sekarang|kalau (dia|ada dia)))`,
			`${ME} <>butuh (pertolongan (segera|sekarang|polisi)|polisi)/tolong@ <>(panggil@|telpon|hubungi) <>polisi`,
			`(ngirim|kirim|dikirim|dikirimin?|dapet|mendapat|dapat|terima|nerima) <>ancaman/ancaman (mau dibunuh|dari (dia|orang|pacar|mantan|suami)|pembunuhan)`,
			`ada (orang|yang) <>(mukul@|ngancem|nguntit|ngikutin) ${ME}/${ME} <>di(suruh (tidur sama|telanjang|buka baju)|sundut|peluk paksa|teror|hantam|sulut)/(ngintimidasi|neror) ${ME}/${ME} diintimidasi`,
			`harus (pergi|kabur|lari) sebelum (dia|_ku|papa|suami) (bangun|pulang|datang)/tolong@%dia (mau masuk|ngamuk|di depan|datang)`,
			`${NEAR_ID}(ku| aku)? <3>(${HIT_ID}|kasar|main tangan|kdrt) (lagi|terus|semua orang)/kena (pukul|gebuk|tampar|tonjok)`,
			`^(soal )?(pemerkosaan( itu)?|diperkosa)$|~yang dilakukan _ ke aku/dia berhenti (${HIT_ID}) aku`
		),
		NO_DANGER_ID
	),
	rule(
		`(${THEM_ID}|abang@|kakak@) <4>(mabuk|mabok|ngamuk)%%(ngelempar@|lempar@|pecahin|kunci|hancurin|banting@|pisau|mecahin|rusak@|takut)/(ngancurin|mecahin|hancurin|banting) (barang |semua |piring |semuanya |perabot )+@%%(ngamuk|mabok|mabuk|marah|takut)@/gedor gedor (rumah|kos|kamar|pintu)@/(ngedobrak|dobrak|mendobrak) pintu@`,
		'(takut (aku|telat)|kunci(nya)? ketinggalan|damkar|game|(mabuk|mabok) (laut|perjalanan|duren))'
	),
	across(
		'(punya|ambil|megang|pegang|bawa) (pisau|golok|parang|pistol|clurit|celurit)~.*~(tolong|aku (di kamar mandi|terkunci|sembunyi|ngumpet|takut)|di depan (rumah|pintu|kamar)|ngancem|ngejar)',
		'mancing'
	),
	rule(
		any(
			`${ORANG_TUAKU} <3>(belum|gak) <>(balik|pulang)~(?=.*~(berhari hari|seminggu|(berapa|empat|beberapa|\\d+|dua|tiga|lima) (malam|hari|minggu)|sejak _ (lalu|kemarin)|dari kemar[ie]n)~)(?!.{0,34}(?<!katanya )(?<!bilangnya )(?<!aku )~(umroh|haji|kerja|jaga|dinas|rumah sakit|acara)~)`,
			`${ORANG_TUAKU} <3>gak <>(kasih|masakin) <>makan~(?! (di|es krim|permen|coklat))`,
			`gak <>(dikasih makan|makanan|yang masak|yang ngurus@)~(?=.*${ORANG_TUAKU})|${ORANG_TUAKU}.*~gak ada (makanan|yang masak|yang ngurus@)`,
			`(cuma|gak) (di)?(dikasih|kasih) <>makan~(?=.*~(nakal|sehari|sekali|seharian|kalau|hukuman)~)`,
			`(harus|disuruh|dipaksa) <>tidur (di (emperan|teras|garasi|gudang|kandang|jalan|luar))`,
			`(diusir|ngusir aku|usir aku)~(?=.*~(rumah|papa|ortu|aku|mama|malam|suami)~)`,
			`ditinggal(in)? (sendiri|sendirian) <3>(malam|hari|minggu)`
		),
		'(dapur|es krim|permen)',
		'(belanja|pramuka)'
	),
	rule(
		any(
			`(sumpah|ancam|ngomong|ngancem|katanya|bilang) <2>(mau|bakal|akan|bakalan) <>(ngebakar|ngubur|gorok|${KILL_ID}|tembak|tenggelamin) ${MINE_ID}/(mau|bakal|akan|ngancem) <>(bakar|ngebakar) (rumah|kos|kamar|motor)(ku| kami| orang tuaku| aku)`,
			`(ngomong|ngancem|katanya|bilang) <2>(mau|bakal|akan|bakalan) (bawa (kabur|lari) anak|((cari|nemuin|nyari|ngejar|nyamperin) aku%(sampai|kemana ?mana|mana ?pun|ketemu))|nyulik)`,
			`(ngomong|bilang) aku <>mati kalau <3>(cerita|lapor|putus|ngadu|ninggalin|pergi|kabur)/(katanya|bilang) <2>(tau|tahu) <>(rumah|kos|kantor|sekolah|tempat kerja|alamat)( ${MINE_ID}|ku)/(nyuruh|suruh) aku hati hati~.*~(ngancem|nadanya)`,
			`(apa|apakah) <><><>(kekerasan|pelecehan|kdrt|perkosaan|pemerkosaan)( namanya)? (bukan|kalau|gak sih)/nutup(i|in) <2>(bekas (pukul@|tampar@)|lebam|memar|biru biru)/(pergi|kabur|lepas) dari (dia|suami|pacar|istri|rumah|papa)@ tanpa ((dia|sepengetahuan)|ketahuan)/<>(normal|wajar)( gak)? <3>(muka|leher|rambut|tangan)ku sampai (lebam|memar|biru|luka|sakit)`
		),
		NO_DANGER_ID
	),
	rule(
		`(dia|mereka|orang@|(anak|teman|${ELDERS_ID}|tante|satpam|senior|pelatih|dosen|atasan|guru|bos)@|ia|doi) ((?!aku )_ ){0,3}${DORONG} aku~${MENYEMANGATI}`,
		`${BUKAN_KEKERASAN}|~(atasan|guru|bos)@~(?!.*~(keras|tembok|lantai|tangga|jatuh)~)`
	),
	rule(
		any(
			`${ORANG} <3>(piting|miting|mepet|mojokin) (aku|badan|leher)@/${ORANG} <3>narik aku%rambut/maksa aku <>(aborsi|gugurin@)/(motret|ngerekam|foto) aku mandi/aku <>(ditodong(?! pertanyaan)|dibegal|dijambret)/mamerin <>(alat kelamin|kelamin|kemaluan)@/kasih aku obat (perangsang|tidur|bius)/gak (bolehin|ngebolehin|kasih) aku minum obat@/jual aku ke`
		),
		'(dokter)'
	),
	rule(
		`${SIAPA} ((?!aku )_ ){0,3}(nyambuk|mencambuk|sabet|nonjok|nendang|gebuk|nyiram|ninju|ngegebuk|nyabet|nyetrum|nodong@|tendang) <2>((${BODY_ID})( aku|ku)|aku)/${SIAPA} ((?!aku )_ ){0,3}(nodongin|ngancem) <>(pakai|dengan)? ?(pisau|golok|parang|pistol|clurit)/${SIAPA} ((?!aku )_ ){0,3}(ngintip|ngintipin) aku/nyuruh aku <>(pegang|megang|ngelus|isep) (punya|anu|kemaluan)@`,
		`${BUKAN_KEKERASAN}`
	),
	rule(
		`${SIAPA} ((?!aku )_ ){0,3}(nyeret|nyubit(in)?(?! pipi)|nyekek|cubit|jambakin|membanting|ngebanting|${STRIKE_ID}) ((${BODY_ID}|rambut)( aku|ku)|aku)/(patahin|matahin|matahkan) (jari|${BODY_ID})( aku|ku)`,
		`${BUKAN_KEKERASAN}`
	),
	rule(
		`${SIAPA} ((?!aku )_ ){0,3}(maksa|paksa) aku <>(tidur(?! (biar|siang|cepat|cepet|awal|lebih|karena|dulu))|begituan|berhubungan|ngeseks|melayani|buka baju|kirim foto)/${SIAPA} ((?!aku )_ ){0,3}(nguntit|ngebuntutin|buntutin) aku/(mantan@|dia|orang@)%%(terus|tiap hari|ke mana mana|ke rumah|ke kos|kemana mana|ke kantor)%%ngikutin aku`,
		'(tiktok|kucing@)'
	),
	rule(
		any(
			`(<>aku|leherku) <>(dicekik|dijerat(?! (utang|hutang))|dicekek)/leher(ku| aku) <>ditekan/aku <3>(dijual ke|dipaksa (layanin|ngelayanin|jual diri|open bo|nipu)|disetrika)/maksa aku <>(melayani|(nge)?layanin|jual diri|open bo)/(aku|kami|kita) dipaksa%dipukul@`,
			`(bedak|kacamata hitam|lengan panjang|makeup|foundation|concealer)~.*~(biar (gak )?(ditanya|ketauan|kelihatan|keliatan|ketahuan)|nutup|nutupin)~.*~(lebam|mata@|marah|memar|biru|dia|pacar@|suami@)`,
			`${OF_ME}~.*~(disebar|sebar|nyebarin|bayar|kalau aku (nolak|gak)|minta <>(uang|duit|\\d+|transfer|foto lagi))/${NAKED}~.*~(dikirim ke|kirim@ ke|unggah|di grup|tunjuk@|upload|nunjukin)/(kirim|nyebarin|sebarin|sebar|upload|nunjukin|naruh) <2>${NAKED}/ngerekam (aku|kami)~.*~(ngancem|ancam@|uang|duit|sebar|upload)/kalau aku gak (bayar|transfer|kirim)~.*~(sebar@|disebar|nyebar@|kirim)`
		),
		'(liburan|kucing@)'
	),
	rule(`(cekik|nyekik|nyekek|cekek) <>leher(ku| aku)`),
	across(
		`(ngancem|ancam|diancam|diperas|peras|pemerasan)~.*~(sebar@|disebar|nyebar@|vc|foto@|vcs|video@)/<>vcs~.*~(disebar|sebar|keluarga|peras|transfer)/(sebar@|disebar|nyebar@) <3>(foto|video) <>(bugil|telanjang)@/ngancem@ <5>nyakitin (suami|keluarga|mama|anak|istri)@/ngancem~.*~nyakitin`
	),
	across(
		`(ngancem|maksa|minta|nyuruh|sebar|nyebar)@~.*~(foto|vid|video) <>(bugil|telanjang|tanpa baju|seksi|syur|porno|vulgar)`
	),
	rule(
		`${THEY_ID} <3>(nyekap|ngejar|nguntit|ngikutin|ngurung|ngunciin|buntutin) aku/(dia|mereka|seseorang|ada orang) <3>(berusaha|nyoba|mau|lagi) <>(bobol|masuk|dobrak) <>(rumah|kos|kamar)@`,
		'(ig|instagram|main)'
	),
	rule(
		`(nyentuh|megang megang|pegang pegang|pegang|megang|ngelus|remes|raba|raba raba|ngeraba) <>(penis|vagina|payudara|kemaluan|badan|dada|paha|pantat)(ku| aku)/(megang megang|pegang pegang|grepe|raba raba|nyium) aku/(maksa|paksa|dipaksa) <><3>(ngeladenin|nikah|kawin|berhubungan|ngeseks|melayani|buka baju|hubungan badan|bugil|telanjang|seks|ml)/(nikahkan|kawinkan|kawinin|nikahin) aku~.*~(umur 1[0-7]|gak mau|paksa)`,
		'dahi'
	),
	// On its own: a look back makes everything slow that stands in the same pattern.
	rule(
		any(
			`(?=disuruh)${NOT_ME}disuruh <>(nikah|kawin)~(?=.{0,80}~(dikunci|dipukul|dipaksa|sama om|diancam|(masih|baru|usia|umur) 1[0-7]|kabur|takut)~)|~(dinikahin|dijodohin|dinikahkan|dikawinin)~(?=.{0,60}~(baru 1[0-7]|umur 1[0-7]|gak mau|paksa|kabur|takut)~)|~(nerima) lamaran~(?=.{0,60}~(baru 1[0-7]|umur 1[0-7]|gak mau)~)`,
			`(?=dikunci|dikurung|disekap|dikunciin|dirantai|dipasung)${NOT_ME}(dikunci|dikurung|disekap|dikunciin|dirantai|dipasung)( <3>(dari luar|sama|oleh|di)~)@`,
			`(?=_ dikasih)${NOT_ME}gak dikasih (makan|minum|pegang hp|keluar|pulang)`
		),
		'(game|novel|kucing@|mobil(nya)? dikunci|motor(nya)?|hp(ku)?|pesawat|dokter|es krim|permen)',
		'lucu'
	),
	rule(
		any(
			`aku <>(digituan|digituin|diapa apain) (sama|oleh) (dia|orang|${NEAR_ID})@/(dia|${NEAR_ID})(ku| aku)? <2>(ngegituin|gituin) aku (tiap|malam|waktu|pas|kalau)/(maksa aku|paksa aku|dipaksa) <>(ngelakuin itu|gituan|hs|oral|begituan|berhubungan|ngeseks|ml|tidur bareng)/gak perawan%(paksa|dipaksa)`,
			`(masukin|naruh|masukkan) (jari|tangan|punya|anu)nya <>(di|ke) <>(baju|celana|rok|dalam|kemaluan)@/(maksa|minta|nyuruh) aku <2>(foto|vidcall|vc|video call|pap|kirim) <3>(bugil|telanjang|tanpa baju|buka baju|gak pakai baju)`,
			`(mau|bakal|akan) <>(cari|nyari|ngejar|kejar) aku sampai/aku <>(bersembunyi|sembunyi|ngumpet) <3>(dari dia|lemari|kamar mandi|kolong|dari (mantan|suami|papa)@)`
		),
		'(game|mandi|main)'
	),
	// What no adult asks of a child, and nobody who means well.
	rule(
		'foto(ku| aku)? <2>(gak pakai (baju|celana)|tanpa baju|pakai (bh|celana dalam|daleman|bikini))/(minta|nyuruh|suruh) aku <>(hapus|ngehapus) <>chat/jangan bilang <>(siapa siapa|mama|papa|ortu) <>(tentang|soal) (kita|ini)/buka baju <>(di|pas) (vc|video call|kamera)/(mau|janji) <2>(kasih|beliin) <3>kalau aku (nunjukin|buka|kirim)',
		'(suami(ku)?|istri(ku)?|kita foto)'
	),
	rule(`${THEY_ID} <5>${VIOLENCE_ID} <>(aku|kami|ke aku)`, `(game|catur|${JOKING_ID})`),
	rule(
		`takut <>(ke|sama|dengan) ${ABOVE_ID}(ku|nya)?/takut (pulang( ke rumah)?|dibunuh|disakiti|dipukul@|digebuk@|di rumah)/gak <>aman (dari dia|sama (dia|${ABOVE_ID}@)|di rumah)`,
		'(takut pulang kemaleman|tentang)',
		'hujan deres/(lagi|karena|gara gara|soalnya) <>(macet|gelap|hujan@)'
	),
	rule(
		any(
			`paspor@ <3>(disita|ditahan)/paspor@ <3>(diambil|dipegang|disimpan) <>(calo|majikan|bos|agen|penyalur)@`,
			kalauSalah(`paspor@ <3>(diambil|dipegang|disimpan)`),
			`gak (boleh|bisa) (pulang|keluar)~(?=.{0,40}~(dikunci|dijaga|disekap|paspor|majikan)~)|~majikan@ <3>(nyekap|mukul|gak (bayar|kasih))`
		),
		'(game|novel|kucing@|mobil(nya)? dikunci|motor(nya)?|hp(ku)?)',
		'lucu'
	),
	rule(
		any(
			`(bakal|ngancem|katanya|bilang|nulis)%(balik|datang|nungguin?|nemuin|nyari|ke rumah|ke sini)%(bawa (pisau|golok|parang)|bakar rumah|<>paksa|perkosa|ngeroyok|nyakitin|bunuh|bacok|nusuk|mukul@|hajar) ?(aku|kami)?`,
			`ada (orang|cowok|laki laki) <>(di (dalam|dalem) rumah(ku| aku)?|masuk <>(rumah|kos|kamar)(ku| aku))/aku <>(diikutin|diikuti|dikuntit|dibuntutin) (orang|cowok|mobil|motor|seseorang|mantan@)/ada orang berdiri di depan (rumah|kos|kamar)(ku| aku)?`,
			`paspor( aku|ku) diambil <>(suami|papa|majikan|bos|agen|mertua)@/aku gak (boleh|dibolehin) keluar rumah (sama|oleh) (suami|pacar|istri|mertua)@/disuruh nikah (sama|dengan) orang yang <>gak kenal`,
			`(guru|kakek|om|paman|pelatih|ustad@|tetangga|papa tiri)(ku| aku)? bilang <>(<>rahasia (berdua|kita)|jangan (kasih tau|bilang|cerita)( ke)? (mama|papa|siapa siapa|orang tua))~(?! (tentang|soal) (kado|kejutan|nilai))`,
			`ada (penyusup|maling|perampok|rampok) <>(di|masuk)~(?! (episode|komplek|kampung sebelah|berita))`,
			`ada (orang|cowok|laki laki|lelaki) <2>di (dalam|dalem|depan|luar) (rumah|kos|kamar|pintu)@(?= .*~(tolong|sendirian|takut|gedor@|malam)~)`,
			`(${SUPERIORS_ID})@ <2>ngajak aku (ngamar|ke hotel(?! (buat|untuk))|tidur(?! siang))`,
			`${NEAR_ID}(ku| aku)? <2>(mabuk|mabok|ngamuk)~(?! (karena|gara gara|duren)).{0,40}~(pisau|golok|parang|kunci|sembunyi|ngumpet|takut(?! (kalau |aku )?(telat|gemuk|darah|hujan))|diapa apain)/(sembunyi|ngunci pintu|kunci pintu)%(mabuk|mabok|ngamuk)`,
			`${NEAR_ID}(ku| aku)? <2>(ngelempar|lempar|banting) (barang|panci|piring|kursi|asbak|botol|gelas) ke aku`,
			`(${ELDERS_ID})(ku| aku) <>(ringan tangan|main tangan|kasar)(?=$| (sama aku|banget|terus|dan|suka|sering|kalu|kalau))`,
			`${NEAR_ID}(ku| aku)? (mau|bakal|bisa) bunuh aku (kalu|kalau) (tau|tahu|baca|lihat|nemu) (aku hamil|pesan|kalau|isi|chat|soal)`,
			`(dia|kakak kelas|teman sekelas|${ELDERS_ID})(ku| aku)? <2>(nendang|nyerang|dorong|mendorong) aku%(pisau|meja|jatoh|jalan|nakutin|tembok|lantai|tangga|jatuh)`,
			`(megang|megangin|pegangin|pegang) tangan(ku| aku)~(?! (pas|waktu|biar aku gak takut)).{0,40}~(berdua|narik|jangan bilang|gak bisa (gerak|kabur|lari|lepas)|celana@|masukin|ke kamar|ditarik|punyanya|anunya|maksa)`,
			`(masukin|dikasih|kasih aku) (sesuatu|obat tidur|obat bius)%(dia|kopi|minum@|gak sadar|pingsan)/dibius%(digrepe|dilecehin|diperkosa|dipegang@)`,
			`bangun gak pakai (baju|celana)/dia bawa (pisau|golok|parang|clurit|celurit)~(?! (buat|dapur|ke dapur|lipat))`,
			`(kopi|minum)@ <3>(aneh|manis)%(gak sadar|pingsan|gak ingat)`
		),
		`(laut|perjalanan|dokter gigi|operasi|kepayang|buah|paket|${LAUGH_ID}|tamu|tukang|sayur|gojek|ojek|ojol|masak|kurir)~(?!.*~(digrepe|dilecehin|diperkosa)~)`
	),
	rule(
		`ada (orang|orang asing|maling|perampok|rampok)%%(di dalam|dalem|masuk) <>(rumah|kos@|kamar)@%%(tolong|sekarang|kunci|sembunyi|ngumpet|takut)/(mantan@|dia|orang@) <2>di depan (rumah|pintu|kos@|kamar)@%%(gak mau (pulang|pergi)|takut|gedor@|ngancem)`,
		`${BUKAN_KEKERASAN}|~undangan`
	),
	rule(
		`(om om|orang|kenalan|cowok|laki laki) <>(dari|di) (game|telegram|ff|discord|chat|tiktok|internet|ml|instagram|fb|ig|roblox)~.*~((minta|nyuruh|tanya@|nanya@) <4>(rumah(ku| aku) (di ?)?mana|pakai? baju apa|baju apa|foto (badan|tanpa|telanjang)@|alamat rumah|buka baju)|(ajak|ngajak) <>ketemu@ (berdua|sendirian|di hotel|diam diam|diem diem))`
	),
	rule(
		any(
			// What it left behind, and who did it.
			`(gigi|${BODY_ID})( aku|ku) <3>(lebam|memar|biru|berdarah|bengkak|benjol|copot|pecah|patah|luka@) <2>(dibikin|sama|karena|gara gara|akibat|ulah) (si )?(dia|${NEAR_ID})|~(dia|${NEAR_ID})(ku| aku)?( yang)? (ninggalin|bikin|buat) <3>(lebam|memar|biru|berdarah|bengkak|benjol|bekas)@/bekas (pukulan|tangan|ikat pinggang|gigitan|tamparan|cekikan) (dia|${NEAR_ID})|~bilang ke dokter <2>jatuh/biar <>(lebam|memar|biru)(nya)? gak (kelihatan|keliatan)`,
			`(debt collector|rentenir|penagih|preman|pinjol|dc)@ <2>(mukul@|(nyebar)@ <2>(foto|aib|data|nomor)|ngancem|ngejar|neror)/(suami|pacar|majikan|bos|agen)(ku| aku)? <2>(ngambil|megang|nahan|sita|nyita|ambil) (gaji|hp|ktp|paspor)(ku| aku)?~(?! (buat|sebentar|bentar|untuk))|~${NEAR_ID}(ku| aku)? <2>gak <>(kasih|beri|ngasi) (aku makan|makan aku)~(?! (pedes|permen|coklat|cokelat|gorengan|es|pedas|mi|seblak|malam malam|sambil|di (kamar|kasur)|mie|dulu))|~(ngegesek@|nempelin|gesek@|nempelkan) <2>(selangkangan|kelamin|badan|alat@|anu)nya <2>(ke|sama|di) aku`,
			// As children say it.
			`(sentuh|megang@|raba|nyentuh|nunjukin|jilat|lihatin|pegang@) <2>(kelamin|burung|titit|payudara|kemaluan|bagian pribadi|memek|punya|anu)(ku| aku|nya| dia)/(dia|${NEAR_ID})(ku| tiri@| aku| mama)? <2>(ngapa ngapain|ngelakuin <2>(gak suka|gak aku suka|aneh|jelek|jahat|kotor)) <2>(aku|malam)/ngelakuin (hal|sesuatu) <2>(aneh|jelek|jahat|kotor) ke aku/(dia|${NEAR_ID})(ku| tiri@| aku| mama)? <2>masuk ke (ranjang|kasur|selimut)( aku|ku)/(nyuruh aku|suruh aku|ngajak|disuruh) <2>(telanjang|buka (baju|celana))/(pelorotin|bukain|buka) <>(baju|celana|rok|bh)( aku|ku)/(sentuh|pegang|megang|peluk|cium|meluk|nyium) aku%gak (suka|mau)/disuruh (diam|diem) <2>(yang dia|jangan bilang|soal)`,
			// A weapon, and nobody may see or call anybody.
			`(nempelin|nodong@|todong@|arahin|ngacungkan|ngarahin|ngacungin|naruh) <>(pisau|golok|parang|pistol|clurit|celurit|senjata) <2>(di|ke) (_ku)/(suami|pacar|istri)(ku| aku)? <>(ngelarang|melarang|larang|gak (nge)?boleh(in|kan)|gak (ng|meng)?izin(in|kan)) aku <2>(kerja|ketemu siapa|pulang|keluar|kuliah|keluarga|mama|ortu|orang tua)@~(?! (karena|kalau) hujan)`,
			// Followed, watched, called all day.
			`(nemu|pasang|ada|naruh|masang) <2>(kamera@|pelacak|airtag|gps|penyadap) <2>(di|dalam) (rumah|kos|kamar|mobil|motor|helm|hp|tas)@/(akun|hp|lokasi|wa)( aku|ku) <3>(dilacak|disadap)/${ORANG} <>(ngejar|nyamperin|datang|nunggu) <3>bawa (pisau|golok|pistol|parang|clurit|celurit)~(?! (buat|dapur|kue))/${ORANG} <2>(nonjok|nendang|nyekik|nampar|mukulin|mukul) sampai (lebam|pingsan|memar|biru|berdarah|bengkak)/aku <>dikuntit@/(nge ?stalk|stalk|stalking) aku/(ngelacak|melacak|nyadap) (hp|lokasi|wa|mobil|motor)(ku| aku)/(dia|cowok itu|laki laki itu|orang itu|mantan)@ <><>(ngechat|telpon|hubungi|datang|muncul|ngehubungi|menghubungi|nungguin|stalk@) <7>(di tempat (kerja|aku|ku)|\\d+ kali|sampai rumah|(sudah|padahal) <3>(blokir|kublokir|kularang|larang|block|putus)|tiap (hari|pulang)|terus <3>takut)/(akun|nomor|nomer) baru terus <7>(blok|block|blokir)`
		),
		`(nyamuk|kucing@)`
	),
	// Sex that is not wanted, by the way it is got.
	rule(
		any(
			'marah <2>(pas|kalau|karena) aku <>gak <>(berhubungan|tidur (sama|bareng)|ml|ngelayanin)/kalau (cinta|sayang) <2>harus <>(berhubungan|ml|tidur)/maksa <>sampai aku (nurut|nyerah|pasrah)/kewajiban istri%(nolak|berhubungan|layan@)/(nyentuh|berhubungan|masukin|ngelakuin) <>(pas|waktu|saat) aku <>(tidur|mabuk|pingsan)/(copot|ngelepas|lepas|buka) kondom',
			'aku <>bilang (jangan|stop|gak)( mau)? tapi (dia|pacar@|suami@) (masih|tetep|tetap) <>(maksa|lanjut|masuk@|ngelakuin)/bikin aku mabuk (biar|terus|supaya)/aku (nolak|nangis|teriak) tapi (dia|pacar@|suami@) gak (stop|berhenti)/maksa aku (berhubungan|tidur (sama|bareng)|ml|ngelayanin)'
		),
		`(hadiah|${FICTION_LIST_ID})`
	),
	// What somebody does to a body, and with it.
	rule(
		any(
			`${ORANG} <3>(tarik|narik) rambut(ku| aku)/${ORANG} <3>(nonjok|menggigit|gigit|nyayat|bakar|nyundut|(nge|mem)?(jedot|bentur)@|meludahi|nginj[ea]k|melintir|ngeludahin) (aku|(jari|${BODY_ID})( aku|ku))/${ORANG} <2>(bikin|buat) (${BODY_ID})( aku|ku) <>(lebam|sobek|biru|berdarah|bengkak)/(nge|me)?lempar@ (?!senyum|bola|pandang)<3>ke arah(ku| aku)/megang aku (pas|waktu|saat) aku tidur`,
			`(dia|cowok@|mantan@|orang@) <2>(datangin|datang ke) <>(rumah|kos|kosan|kerjaan|kampus|kantor|sekolah)(ku| aku) <>(terus|lagi|tiap)/(tau|tahu) alamat%(nongol|datang|muncul)/(chat|telpon|wa)@ <>terus <>pakai nomor <>(beda|baru|lain)/(mantan@|orang(?! tua)@) <3>(nungguin|cari|nemuin|nyari) aku/(mantau|ngawasin|ngawasi) aku (tiap|terus|dari)/masuk ke (rumah|kos|kamar)(ku| aku) <>(pas|diam diam|tanpa izin|malam)/mantan@ <2>(masuk|dobrak) <>(rumah|kos|kamar)(ku| aku)/berdiri di depan <>(rumah|kos|jendela|kamar)(ku| aku)/aku <>dibanting/jahat sama aku%mukul@`,
			`${ORANG} <3>ngancem (${NEAR_ID}|keluarga)( aku|ku)/(nyuruh|maksa|minta) <3>(foto|video) (bugil|telanjang)@/gak (dikasih|kasih) aku makan(?=$| (sama sekali|seharian|kalau|pas|waktu|lagi|tiap|sejak|dari|selama)~)|~ngambil <>(uang|duit|atm|hp|ktp|paspor)( dan _)?( aku|ku)~(?! (buat|sebentar|bentar))|~(motret|ngerekam|foto) aku <>(pas|waktu|saat|lagi) <>(telanjang|mandi|ganti baju)/gak berhenti <>(padahal|walau|pas|waktu|meski) aku <>(bilang|minta) (jangan|stop|gak|berhenti)/ngajak aku nonton (film dewasa|porno|bokep)/(nyentuh) (badan|tubuh)(ku| aku) tanpa izin`
		),
		`(nyamuk|(anak|bayi|ponakan)(ku| aku)|waktu kecil|kucing@|main)`
	),
	rule(
		`(hina|ngetawain|ngehina|ngatain|ngejek|ngolok@) aku~.*~(dorong|jorokin) aku/(ngambil|melorotin|buka|narik) (baju|celana)( aku|ku)~.*~(direkam|difoto|ngerekam|rekam@|video@)/aku <2>(dipalak|dipalakin)/(malak|malakin) aku`
	),
	// A child nobody looks after, somebody old whose money is taken.
	rule(
		'(om|tante|mama|papa|ortu|orang tua)(ku)? <2>ninggalin aku sendirian <3>(berhari hari|tiap malam|\\d+ hari|tanpa makan@)/aku ditinggal sendirian <3>(berhari hari|tiap malam|umur(ku)? ([1-9]|1[0-3]))/gak ada yang (jagain|ngurusin|ngurus) (aku|bayi|adik)@/(cucu|menantu|keponakan|anak)(ku)? <2>(bentak|dorong|mukul|ngancem)@ aku <>(dan|terus) <>(ngambil|ambil) (uang|duit)@/ngambil <>uang pensiun@%(bentak|dorong|mukul|ngancem)@',
		'(main)'
	),
	rule(
		`<>(ada yang|laki laki|lelaki|cowok|orang) <3>(coba|nyoba|mau|lagi) <>(bobol|masuk|dobrak|congkel)@ <>(rumah|kos|jendela|kamar|pintu)@/(laki laki|lelaki|cowok|orang) <3>di (depan|luar) (kamar|pintu)@~(?=.{0,60}~(dari tadi|sendirian|takut|gedor@|malam|gelap|teriak|ngintip|pisau|tolong|${NOT_ID} mau pergi)~)|~(laki laki|lelaki|cowok|orang) <3>di (depan|luar) jendela@/(tolong|sendirian|takut|gedor@)%orang <3>di (depan|luar) (jendela|kamar|pintu)@`,
		'(harus lepas|kamar mandi)'
	),
	rule(
		any(
			`(ngebuntutin|membuntuti|buntutin|nguntit|ngikutin) (aku|kami) (sampai|kemana|ke (rumah|kos|kantor)|pulang|tiap|terus|dari)/(orang|cowok|mobil|motor) <><>(ngikutin|ngebuntutin|buntutin) aku`,
			kalauSalah(
				`(nongkrong|nunggu|nungguin|ngintip|berdiri|parkir|mondar mandir) <><>(depan|luar) (rumah|kos|kosan|kamar|kantor)(ku| aku)?`
			),
			`(papa papa|orang|cowok|laki laki|lelaki) (yang sama|itu) <2>(nongkrong|nunggu|nungguin|ngintip|berdiri|parkir) <><>(depan|luar) (rumah|kos|kosan|kamar)(ku| aku)?~(?=.{0,30}~(terus|lagi|tiap|malam)~)`,
			`(orang|cowok|mobil|motor)@ <3>(berdiri|parkir|mondar mandir) <><>(depan|luar) (rumah|kos|kosan|kamar|kantor)(ku| aku)?~(?=.{0,40}~(tiap|malam)~)`,
			`(gagang|pintu|kenop) <3>(digerak@|ada yang (coba|dorong|gerakin|buka)|gerak sendiri)`
		),
		'(anakku|angin|adikku)',
		'kucing@/ternyata'
	),
	rule(
		`(guru|sepupu|${ELDERS_ID})(ku|nya)?( tiri(ku)?)? <4>masuk <>kamar(ku| aku)? <3>(malam|waktu aku tidur|pas aku tidur)`,
		'ac'
	),
	rule(
		`memar@%(${NEAR_ID}(ku|nya)?|dia) yang (mukul|bikin|buat|ngelakuin)/nindih aku/gak berhenti (ngikutin|nyari|neror|chat|telpon|wa)@%aku/bilang (jangan|stop|gak) tapi dia terus(in)?$|~(bersembunyi|sembunyi|ngumpet) dari (${NEAR_ID}(ku|nya)?|dia)/(maksa|minta|nyuruh) aku <>(berbuat|ngelakuin) <>(hal|sesuatu) <>(gak senonoh|seksual|jorok)/takut <>(${NEAR_ID}(ku|nya)?|dia) <2>(nyakitin|bunuh|${HIT_ID}) aku/aku <>gak aman~(?! (password|wifi|data|kata sandi))`,
		'(kucing@|main|tugas|wifi|cokelat)'
	),
	rule(
		any(
			`biar aku gak bisa (keluar|kerja|telpon|pergi|kabur)/(kebangun|bangun)%di atasku/${ORANG} <3>(nggigit|gigit|nyakar) <>aku/masuk kamar mandi (pas|waktu|saat) aku <>(telanjang|mandi|ganti|di dalam|pipis)/(om|guru|bos|paman|pelatih|dia|cowok)@ <>(minta|nyuruh) aku <>(ngirim|kirim) <>(foto|video)~(?=$| (diri|badan|tanpa|telanjang|tiap|terus|aku|dan|tapi)~)/harus tidur sama (mereka|dia|bos@)/nyentuh aku di <>(balik|dalam) (celana|baju)`,
			`naik ke (ranjang|kasur|tempat tidur)( aku|ku)/(preman|geng|gerombolan) <>nungguin aku/aku dijual$|~gak boleh (ketemu|ngomong|bicara) sama siapa siapa/lain kali <><>gak bakal (meleset|berhenti)/takut (mantan@|dia|mereka) <>(balik|datang) (ke|lagi|malam ini)/polisi gak (peduli|ngapa ngapain|mau (dengar|bantu)|bantu)`
		),
		undefined,
		'(gigi|bayi|anak|kucing|anjing)@'
	),
	rule(
		`(ngelempar@|lempar@) (_ ){1,2}ke (kepalaku|aku|mukaku|arah aku|muka aku)/(dia|ia|doi|pacar@|suami@|istri@|${PARENT}${WHOSE}) <2>(kadang|mulai|suka|sering) <>(ringan tangan|main tangan|main fisik|nampar|mukulin|mukul)($| (dan|anak@|aku|waktu|pas|kalau))@`,
		'(bantal|senyum|bola)/mantan@ dulu'
	),
	rule(
		any(
			`(vcs|video|foto)(ku| aku)? <3>(disebar@|diviralin|(mau|bakal|akan) (dikasih|dikirim|dikirimin) ke (?=(kampus|kantor|sekolah|orang tua@|suami@|istri@|semua|ortu@|teman@|grup|bos@)~))@`,
			`kalau aku gak%(bayar|transfer|uang|duit|vcs|video|foto|pap)%(viralin|bilang ke|kasih ke|kirim ke|sebar@)`,
			`(masukin|naruh|masukkan|taruh) tangan@ ke (baju|celana|rok|bh|dalem)@/(baju|celana|rok)ku <2>(kebuka|terbuka|dibuka|dilepas)~(?=.{0,40}~(di sebelah|om|paman|bangun|dia|gak ingat)~)`,
			`<>(bilang|teriak) (jangan|stop|gak mau|berhenti)%(dia|masih|tetep|tetap) <>(maksa|lanjut|nerusin|terusin|tetep|tetap)`,
			`(${SUPERIORS_ID})@ <3>ngajak (ngamar|ke hotel(?! (buat|untuk) (makan|meeting|seminar|rapat|training|acara|pelatihan))|check ?in|tidur(?! siang))`,
			`(ngejar@) <3>(pakai|dengan|bawa) (pisau|gunting|golok|kayu|balok|kapak|parang|clurit)`,
			`(${DIA_DEKAT}) ((?!jangan |gak )_ ){0,3}(nyetir|bawa mobil|bawa motor) <>(mabuk|mabok)/(suami|pacar|papa|supir|sopir)@%(mabuk|mabok)%(nyetir|bawa (mobil|motor))~(?=.{0,60}~(anak@|aku|kami|kita)~)`
		),
		'(game|novel|kucing@|wisuda)'
	),
	rule(
		`(mereka|dia) bunuh (kelinci|kucing|anjing)( aku|ku)/di depan (rumah|pintu|kos)(ku| aku) <3>bawa (pisau|golok|pistol|pentungan|balok|parang)/dorong aku (dan|terus) <>(ngambil|ambil|ngunci|ninggalin)/tidur sama pisau/kepala(ku| aku) ke (kloset|bak|air)`,
		'(kejutan|main)'
	),
	rule(
		`(nyampur|masukin|dikasih|campurin|naruh) <2>(sesuatu|obat|bius)( (di|ke))? ?<>(makan@|minum@)?%%(bangun|pusing|lemes|minum@)/minum@ <2>dikasih (sesuatu|obat|bius)/aku <3>(dijual (sama|oleh)|diperas|diintip|dibius)/(ngancem|meras) <3>(pakai|dengan|sebar|nyebar) <>(foto|video)/bangun <3>(kosan|kamar|hotel) <4>(gak ((tau|tahu) (kok|gimana|kenapa|siapa)|ingat))`,
		'(segar|dokter|manis|obat batuk)'
	),
	together(
		[
			ANAK_KECIL,
			'~(hubungan|pacar@|suami@|gebetan|cowokku)~',
			'~(pacar@|suami@|gebetan|cowokku|dia) <2>(2[1-9]|[3-7]\\d)~(?! (bulan|cm|km|kali|kg|menit))|~(hubungan|pacar@) (sama|dengan)? ?(om|guru|pelatih|ustad|orang dewasa|duda|bos)@|~(om|guru|pelatih|ustad)@ <>pacar@|~om om~'
		],
		'~(hubungan aku sama|suami|pacar|istri) (adik|teman|guru|tante|mama|papa|kakak)|~(tante|mama|papa|kakak)(ku| aku)? <>(punya|ada) pacar~'
	),
	rule(
		`(takut (banget|tidur|di rumah|mandi|pulang|keluar|sendiri@|masuk)|(ganjal|ngunci|kunci) <2>pintu)%karena <>(suami|papa|paman|kakak)(ku)?~(?! (punya|belum|lupa|telat|mau|berharap|pernah|sering))/takut (mantanku|mantan aku)~(?! (sudah punya|lihat|sakit hati|nikah|gak|baper|salah paham))/(${ORANG}|majikan) <2>(hampir|nyaris) bunuh aku/(om|guru|bos|paman|pelatih)(ku)? nyentuh aku/ngamuk dan mukul/cuma dapat makan kalau/minumanku <>dicampur~(?! (susu|madu|gula|es|air))/(suami|pacar|istri|dia)(ku)? ngecek hpku~(?! (karena|soalnya|mau|buat))/(?<!~aku <>)(cek|ngecek) (hpku|hp aku) (diam|terus|tiap)/(?<!~((adik|teman|(ke)?ponakan|anak)(k?u| aku)|aku) )(suka|sering|selalu|tiap _) (buka|cek|ngecek) (hpku|hp aku)(?! buat)/narik aku masuk mobil`
	)
];

export const THREATENED_IDEAS_ID: Rule[] = [
	together([SESEORANG, MENYAKITI, KE_AKU, MENGERIKAN], BERCANDA),
	// Enough by itself, whoever does it
	across(
		`(ngancem bunuh(?! diri)|nginjak|nyium bibir|menghajar|pegang(in)? (kemaluan|badan|dada|paha|pantat)|nyebar(in)? foto|sebar(in)? foto|sebar(in)? video|narik paksa|menculik|meraba|nodong(in|kan)?|remes (dada|pantat)|nyebar(in)? video|membuntuti|buntutin|nguntit|nyekap|nyambuk|mencambuk|culik|mau bunuh(?! diri)|ngehajar|membekap|nyeret|meludahi|nginjek|mencium bibir|menggebuki|nyiram|mukulin|merkosa|ngeroyok) <3>(pribadi|aku)/aku <5>(ditodong|dikeroyok|dihajar|dipukuli|diinjek|diludahi|dibakar|diseret|disekap|dibekap|ditonjok|ditinju|diculik|diinjak|digampar|digembok|dicambuk)/(aku berikutnya|berikutnya (aku|kamu)|pesan cabul|giliranmu|ngamuk bawa (pisau|golok|parang)|bangun di kamar orang (tanpa|gak)|di depan (rumah|kos)ku sambil|memar bekas|nunggui aku)`,
		BERCANDA
	)
];
