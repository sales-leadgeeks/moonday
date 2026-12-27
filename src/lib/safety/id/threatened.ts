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
const MINE_ID = `(aku|kami|kita|anak anak|(${NEAR_ID}|keluarga|kucing|anjing|anak anak)(ku| aku| kami| kita))`;

/** Pictures nobody else was to see. */
const NAKED =
	'(foto|video|screenshot|vcs|ss|gambar)@ <>(seks|syur|yang (aku|kami) kirim|pribadi|telanjang|bugil)@';

const OF_ME = `((foto|video|screenshot)(ku|nya| aku)|${NAKED})`;

const ORANG = `(dia|mereka|orang|${NEAR_ID}(ku|nya| aku)?( tiri(ku)?)?)`;

const THEY_ID = `(dia|mereka|orang itu|laki laki itu|doi|ia|seseorang|ada orang|cowok itu|${ABOVE_ID}(nya|ku)?( (aku|tiri))?)`;

const VIOLENCE_ID = `(nyakitin fisik|${ABUSE_ID}|kdrt|main tangan (ke|sama)|${HIT_ID}|kasar (ke|sama)|pegang pegang|raba raba|ngelempar)`;

const SIAPA = `(dia|mereka|orang itu|guru@|bos@|ia|doi|${NEAR_ID}${WHOSE}|seseorang|ada (orang|yang)|perawat@)`;

const PARENT = `(${ELDERS_ID}|papa|mama|ortu|orang tua|bunda)`;

const SESEORANG =
	'~(dia|pacar@|suami@|istri@|papa@|kepala sekolah|pengurus|anak anak sekelas|yang punya kos|anak tiri|ia|beliau|mantan@|istriku|laki aku|kakak|menantu|mantu|kakak ipar|bojoku|dosen@|teman@|teman sekos@|preman|penagih@|keponakan@|perawat|laki laki|mandor|gebetan|papa|mama|papa tiri|sepupu|adik aku|akun fake|tante@|om(nya|ku)?|paman@|pak rt|anak laki laki|majikan|guru@|bos@|atasan@|mamaku|mama tiri|cowok|orang|mertua@|pelatih|senior|tetangga@|kakek kakek|papa papa|driver|abang)~';

const MENYAKITI =
	'(~(ngancem|nodongin|membekap|cabul|foto porno|nyebar@|gps|ngantemi|nyumpal|disumpal|nyiram|nodongkan|ngacungkan|ngasah golok|ditebas|dipatah@|ditusuk|dijambak|dihajar|ditinju|diinjek|diinjak|diludahi|dicambuk|dibakar|bakar|neror|nungguin|bolak balik di depan|telanjang|digampar|nguntit|nusuk@|dikawinin paksa|ditempeleng|narik paksa|narik kerudung|maksa|ditabrak|disebar|menghajar|mukulkan|digebuk@|dihukum|minta duit|menjewer|mencubit|tonjok|ditendang|nendang|nempelin|ngehack|ditonjok|dilarang|digembok|ngarak|dipaksa|(megang|pegang)@(?! (erat )?tangan(?!.*~(cium@|jijik|risih|(?<!waktu <>|pas <>|biar <>gak )takut|maksa|narik|jangan bilang|gak mau|nyium|berdua)~))|dipegang@|raba@|jambak|membuntuti|ngejar|nunggui|menjambak|meraba@|ngelus@|remes|nyium|grepe@|dikunci@|disita|nyebarin|kamera|pukul|mendorong|didorong|ditahan|nahan|pelacak|melintir|mukulin|dibunuh|dihabisin|menghabisi|lempar@|nyekek|nyekik|nyekik@)~)';

const KE_AKU =
	'(~(aku|kami)/(pintu|aku|punggung|tangan|lengan|bibir|perut|rambut|leher|pinggang|kaki|wajah|kepala|muka|hp|motor|kamar|rumah)(ku| aku)~|_ku~)';

const MENGERIKAN =
	'~(dibunuh|kabur|ngadu|bakal@|tiap (malam|hari|gajian|minggu|jam)|kalau (aku|telat|kabur|ngadu|minta|nolak|gak)|lari|akan@|bukan yang pertama|sudah yang ke_|buka mulut|setrika|pisau@|gunting|air keras|izin|setiap minggu|kalau (aku|telat|kutolak)|kalau aku|mabok|mabuk|copot|sakit|golok@|parang|celurit|dipecat|bukan sekali|berdarah|memar|biru biru|mati|bunuh|hamil|sudah bilang|kontrak aku|dipatahkan|mendem|lapor|putus@|air panas|cerai|bengkak|jangan bilang|gak mau|rontok|kemarin kena|keempat|patah|setiap|terus|berikutnya|giliranmu|tunggu@|peringatan|gak boleh|dilarang|digembok|dikunci|dari luar|sampai (mata|jatuh|pandanganku)|sampai (mata|gak)|gelap|nangis|gemeteran|padahal aku|takut@|diem aja|dijahit@|korban@|lulus|cemburu|tanpa busana|bugil|telanjang)~';

const BERCANDA =
	'~(kucing@|dilamar|oleh oleh|lamaran|ulang tahun|gorengan|badminton|ultah|surprise|qurban|kurban|bayi@ nendang|nonton (sinetron|film)|main game|futsal|salon|wasit|gemas|mabar|dokter gigi|catur|mobile legend@|tupperware@|dibunuh _ nih|pijat|kejutan|anjing@|tukang pijat|ayam|nyamuk@)~';

const ORANG_DEKAT = `(dia|mereka|orang|anak|teman|cucu|doi|${ABOVE_ID})`;

const PLAYFUL_ID = '~(wkwk@|haha@)~';

/** The same in Indonesian: fear, force, again and again, somebody who does not stop. */
const ADA_YANG_SALAH = `~(pisau|golok|parang|berhari hari|tolong|risih|tolongin|diancam|diancem|orang asing|gemet[ae]r@|dipaksa|mabok|mabuk|marah@|mantan@|gak (boleh (pergi|keluar|pulang)|bisa (pergi|kabur|keluar|pulang)|mau (pergi|berhenti|nikah|kasih|balikin|dibalikin|lepas)|dibalikin|berani|dikasih)|panik|nangis|ancam@|jijik|ancem@|gak kenal|kekunci|serem|gedor@|ngeri|trauma|maksa|paksa|ngancem|kabur|ngamuk|lari dari|sendirian|takut@)~`;

const kalauSalah = (what: string) =>
	`(${what})(?=.*${ADA_YANG_SALAH})|${ADA_YANG_SALAH}.*(${what})`;

/** Somebody else than the one who writes: "temenku dipaksa nikah". */
/** Slow to look for, so what follows is looked at first. */
const NOT_ME = `(?<!~(dia|mereka|saudara|sodara|${PEERS_ID})(ku|nya| aku)? <>)`;

const ANAK_KECIL = `~(aku( umur| masih| baru)*|umur(ku| aku)?) ([6-9]|1[0-7])~( (tahun|thn|th))?(?! (jam|hari|juta|kali|ribu|tahun (yang lalu|lalu)|kilo|menit))|~(baru|masih) (sd|smp|sma|kelas)/kelas ([1-9]|1[0-2]) (sd|smp|sma)~`;

const ORANG_TUAKU = '~(mama|papa|ortu|orang tua|bunda|abi|umi)(ku)?~';

const DIMINTA_DARI_ANAK = `~(gak boleh|jangan) <>(bilang@|lapor|ngomong|cerita@|kasih ?tau)/rahasia (ya|kami|kita|berdua)/(mau|pengen|ngajak@|ajak@|minta|nyuruh) (aku )?(?!(mama|papa|ortu|kami|kita)~)<>(ke hotel|jemput|ketemu@(?! (dengan |sama )?(mama|papa|ortu|orang tua|guru|kakak|di (mall|kafe|sekolah|cafe|mal|perpus@)))|main ke (rumah|kos)@|vc|video ?call|datang)/(lihat|ngirim|kirim@|minta|nunjukin|tunjukin) <3>(foto|video|bh|badan@|celana dalam@|pap|buka baju|dada@|tanpa baju)/buka baju/pakai? baju apa/rumah(ku| aku) (di ?mana)/(kalau|pas|waktu) (mama|papa|ortu|orang tua)@ <>(pergi|gak ada|kerja)~`;

const ORANG_ASING =
	'~(tetangga@|lelaki|papa papa|om|orang dewasa|dewasa|online|kenalan|orang (gak dikenal|asing)|pelatih@|guru@|ustad@|om om|cowok|laki laki|onlineku|di (game|discord|roblox|ml|ff|tiktok|ig|instagram|telegram|chat|internet|fb|wa|facebook)|(umur|umurnya|dia) (1[89]|[2-7]\\d)|pacar online@)~';

const RAHASIA_BIASA = '~(ulang tahun|foto kelas|tugas)~';

export const THREATENED_ID: Rule[] = [
	together([ANAK_KECIL, DIMINTA_DARI_ANAK, `${ORANG_ASING}|~dia`], RAHASIA_BIASA),
	rule(
		`(di|ku)?(siksa|aniaya|lecehkan|sekap|perkosa|lecehin|cekik)(nya)?~.*~aku/aku <4>(diperkosa|dilecehkan|dilecehin|dipukul@|dipukuli|digebuk@|dicekik@|disiksa|dianiaya|disekap|dikdrt|di kdrt|ditampar@|ditusuk|dijambak|disundut|diancam@|diraba@|dikurung|dikuntit|dibuntuti@|ditendang@|digrepe@|dipaksa <>(tidur|berhubungan|ngeseks|melayani|buka baju|kirim foto))`
	),
	rule(
		`(menggauli|ditiduri|ditidurin|nyetubuhi|disetubuhi|diremes|diperkosa|digauli|dicabuli|diraba raba|digrepe@|di grepe|dinikahin paksa|dikawinin paksa|dicium paksa|dipegang pegang|nidurin|diperkaos|mencabuli)~.*~(aku|_ku)/aku <4>(${ABUSED_ID}|ditidurin|diperkaos|di grepe|dinikahin paksa|dikawinin paksa|dicium paksa)`
	),
	rule(
		`${ORANG_DEKAT}(ku|nya| aku)? <5>(ngedorong|mendorong) <2>(aku|punggungku|kepalaku|badanku)`,
		'((buat|untuk|supaya) <>(berkembang|maju|ikut))'
	),
	across(
		`(ngancem|ancam|diancam|diperas|peras|pemerasan)~.*~(sebar@|disebar|nyebar@|foto@|vc|video@|vcs)/(kena )?vcs~.*~(keluarga|transfer|disebar|sebar|peras)/(sebar@|disebar|nyebar@) <3>(foto|video) <>(telanjang|bugil)@/ngancem@ <5>nyakitin (keluarga|mama|anak|istri|suami)@/ngancem~.*~nyakitin`
	),
	rule(`(${THEM_ID}) <3>marah~.*~(lempar|main tangan|kelepasan|khilaf|melayang)@`, '(kucing@)'),
	rule(
		`(pengen|siap|nyoba|ngancem|mau|bakal|akan) <2>(nyakitin|bunuh|bacok|nusuk|gebukin|mukulin|habisin|menghabisi|bunuh(?! diri)) (aku|kami)`,
		`(nilai@|anniversary|telat)~|^(?!.*~(pacar|tunangan|suami|cowok|laki|mantan)@~).*~kalau (dia |sampai )?(tau|lihat)`,
		'kalau tau aku bolong@'
	),
	rule(
		any(
			`(mertua@|${THEM_ID}) <2>(ngelarang|melarang|larang|gak bolehin) aku <>(pegang (uang|hp)|pulang ke|kerja|ketemu|keluar( rumah)?)`,
			`aku <>lapor~.*~(sakitin|dihajar|bunuh|dihabisin|dipukul@|dibunuh|disakiti@)`,
			`aku <2>(dikeroyok|dibully|di bully|dirundung) <3>(sampai|terus|tiap hari|setiap hari|dipukul@)`,
			`(mau|bakal|akan) (gebukin|hajar|menghajar|ngehajar|bantai) aku`
		),
		`${BUKAN}|~hujan~`
	),
	rule(
		`${ORANG_DEKAT}(ku|nya| aku)? <5>(mukul|mukulin|nonjok|nendang|nyeret|ngunci|gebukin|nyekek|nyekik|nyetrika|ngusir|mukuli|nampar|ngelempar|nyubit|nyubitin|nyiram|ngurung) <2>(aku|punggungku|badanku|tanganku|kepalaku|mukaku|kakiku)/aku <3>(dilempar <>(piring|kursi|asbak|botol|gelas|sandal)|disiram <>(air panas|minyak|bensin)|dicubit@ <3>(berdarah|memar|biru)|disetrika)/nyubit~.*~berdarah/(ditahan|nahan|sita|nyita) paspor@/mukul pakai (kayu|sapu|sabuk|gesper|gagang|rotan)`,
		`${PLAYFUL_ID}`
	),
	rule(
		any(
			`(diteror|diancam|diancem|diancemin|diancamin)~ <3>(bakal |akan |mau )?<>(dibunuh|dibacok|ditusuk|digorok|ditembak|dibakar|disiram|dihabisin|dimatiin)`,
			`aku <2>(sempat|bakal|akan|hampir|nyaris|sempet|mau) (dibunuh|dibacok|ditusuk|digorok|ditembak(?=.*~(mati|begal|polisi|rampok|senjata|pistol|senapan)~)) (oleh |sama )?(dia|${NEAR_ID}|mereka|orang|seseorang)@`,
			`(${DIA_DEKAT}|orang|ada (orang|yang)|perawat|majikan|guru|pelatih|bos)@ ((?!aku )_ ){0,3}(nyakitin|nyakiti) (aku|(badan|tubuh)ku)~(?! ((waktu|pas|kalau|karena|dengan) )?(dia )?((kata kata|omongan)@|selingkuh|bohong|ghosting|(mem|nge)?banding@|gak (pernah )?(bales|balas)|lupa (ulang|anniversary|ultah))~)|~nyakitiku`,
			`aku <3>(disakitin|dilukain|disakiti|dilukai)~(?= *$| <3>(sama|oleh|sampai|terus|lagi|secara fisik|${NEAR_ID}|di (rumah|kos|sekolah|panti)))(?! ((sama|terus) )?(sama )?(cowok$|cewek$|pacaran|harapan)~)(?!.*~(susah percaya|pergi gitu|males pacaran)~)`,
			`(rumah tangga|hubungan|pernikahan) <>(toxic dan kasar|abusive|penuh kekerasan)`
		),
		'(kata kata@|omongan@)',
		`(teman|sahabat)@ <>nyakitin aku~.*~(diajak|diundang|lupa|ulang tahun@)`
	),
	rule(
		any(
			`(?=ngalami|ngalamin|dapet|mendapat|jadi korban|korban)${NOT_ME}(ngalami|ngalamin|dapet|mendapat|jadi korban|korban) <>(kekerasan|pelecehan|kdrt|perkosaan|pemerkosaan|penganiayaan)`,
			`(lakuin|ngelakuin|berbuat) <>(kekerasan|pelecehan|kdrt)~(?=.{0,30}~(aku|kami|anak@|kepada|ke|terhadap)~)|~(${ELDERS_ID})${KU} <3>(ngelakuin|suka|sering|kalau)? ?<3>(ringan tangan|main tangan|abusive|kdrt|main fisik|kekerasan)`
		)
	),
	rule(
		`(ngelempar@|lempar@) (_ ){1,2}ke (aku|kepalaku|mukaku|arah aku|muka aku)/(dia|pacar@|suami@|istri@|ia|doi|${PARENT}${WHOSE}) <2>(mulai|suka|sering|kadang) <>(main fisik|nampar|ringan tangan|main tangan|mukulin|mukul)($| (aku|anak@|kalau|pas|waktu|dan))@`,
		'(senyum|bola|bantal)/mantan@ dulu'
	),
	across(
		'(pegang|megang|ambil|bawa|punya) (pisau|golok|parang|pistol|clurit|celurit)~.*~(tolong|aku (sembunyi|ngumpet|takut|di kamar mandi|terkunci)|ngejar|ngancem|di depan (pintu|kamar|rumah))',
		'mancing'
	),
	rule(
		`aku <3>(bersembunyi|sembunyi|ngumpet|ngunci diri|kunci diri|kekunci|terkunci)%%(dia|pacar@|suami@|istri@|papa@|ngamuk|mabok|mabuk|marah@|mama@|mantan@|abang@|kakak@|teriak@|pisau|gedor@|takut)/(ngamuk|mabok|mabuk|gedor@|${THEM_ID})%%aku <2>(sembunyi|ngumpet|ngunci diri|kunci diri|kekunci)`,
		'(kucing@|cuci|bersih bersih|ketawa|gagal (ujian|un|tes)|kunci(nya)? ketinggalan|main|belajar|(cuma )?buat (istirahat|baca buku)|ngerjain (pr|tugas|skripsi)|nyuruh (makan|belajar)@|kerja (dari|di) (kamar|rumah))'
	),
	rule(
		any(
			`${ME} <2>dalam <>bahaya/(hidup|keselamatan|nyawa)(ku| ${ME}) <>(terancam|dalam bahaya)`,
			`(tolong|${ME}) <2>gak (merasa |ngerasa )?aman(?=$| (sama|dengan|lagi|sekarang|kalau (dia|ada dia)|di (rumah|kos|kamar|sini)))`,
			`${ME} <>butuh (pertolongan (segera|sekarang|polisi)|polisi)/tolong@ <>(panggil@|telpon|hubungi) <>polisi`,
			`(kirim|ngirim|dikirim|dikirimin?|dapat|dapet|mendapat|terima|nerima) <>ancaman/ancaman (mau dibunuh|dari (suami|pacar|dia|mantan|orang)|pembunuhan)`,
			`ada (orang|yang) <>(ngikutin|nguntit|ngancem|mukul@) ${ME}/${ME} <>di(teror|suruh (telanjang|buka baju|tidur sama)|peluk paksa|sundut|hantam|sulut)/(ngintimidasi|neror) ${ME}/${ME} diintimidasi`,
			`harus (pergi|kabur|lari) sebelum (dia|_ku|suami|papa) (bangun|pulang|datang)/tolong@%dia (mau masuk|ngamuk|di depan|datang)`,
			`${NEAR_ID}(ku| aku)? <3>(${HIT_ID}|kasar|kdrt|main tangan) (lagi|terus|semua orang)/kena (gebuk|pukul|tampar|tonjok)`,
			`^(soal )?(diperkosa|pemerkosaan( itu)?)$|~yang dilakukan _ ke aku/dia berhenti (${HIT_ID}) aku`
		),
		NO_DANGER_ID
	),
	rule(
		`(${THEM_ID}|abang@|kakak@) <4>(ngamuk|mabok|mabuk)%%(ngelempar@|lempar@|mecahin|rusak@|pecahin|pisau|kunci|hancurin|banting@|takut)/(ngancurin|hancurin|banting|mecahin) (piring |barang |perabot |semuanya |semua )+@%%(ngamuk|mabok|mabuk|marah|takut)@/gedor gedor (rumah|kos|kamar|pintu)@/(mendobrak|ngedobrak|dobrak) pintu@`,
		'(game|(mabok|mabuk) (duren|laut|perjalanan)|takut (aku|telat)|kunci(nya)? ketinggalan|damkar)'
	),
	rule(
		'(taruh|naruh|naro) tangan(nya)? di (dada|paha|pantat|leher|pinggang)(ku| aku)/(dia|pacar@|suami@|mertua@|majikan@) gak (bolehin|ngizinin|ngijinin|ngebolehin) aku <>(pegang|punya|telpon|keluar|kerja|ketemu)',
		undefined,
		'(hujan)'
	),
	rule(
		any(
			`(ngancem|ancam|sumpah|katanya|bilang|ngomong) <2>(mau|bakal|akan|bakalan) <>(gorok|${KILL_ID}|tembak|ngubur|ngebakar|tenggelamin) ${MINE_ID}/(ngancem|mau|bakal|akan) <>(bakar|ngebakar) (rumah|kos|kamar|motor)(ku| aku| kami| orang tuaku)`,
			`(ngancem|katanya|bilang|ngomong) <2>(mau|bakal|akan|bakalan) (bawa (kabur|lari) anak|((nyari|ngejar|cari|nemuin|nyamperin) aku%(sampai|kemana ?mana|ketemu|mana ?pun))|nyulik)`,
			`(bilang|ngomong) aku (bakal |bakalan |akan |pasti )?mati kalau <3>(cerita|lapor|pergi|kabur|ngadu|putus|ninggalin)/(bilang|katanya) <2>(tau|tahu) <>(alamat|rumah|kos|kantor|sekolah|tempat kerja)( ${MINE_ID}|ku)/(nyuruh|suruh) aku hati hati~.*~(ngancem|nadanya)`,
			`(apakah|apa) (ini |itu )?<>(dibilang |namanya |termasuk |disebut )?(kekerasan|pelecehan|kdrt|perkosaan|pemerkosaan)( namanya)? (kalau|bukan|gak sih)/nutup(i|in) <2>(lebam|memar|biru biru|bekas (pukul@|tampar@))/(pergi|kabur|lepas) dari (suami|pacar|dia|rumah|papa|istri)@ tanpa (ketahuan|(dia|sepengetahuan))/(apa )?(normal|wajar)( gak)? <3>(tangan|muka|leher|rambut)ku sampai (lebam|memar|biru|luka|sakit)`
		),
		NO_DANGER_ID
	),
	rule(
		`(dia|orang@|ia|doi|(${ELDERS_ID}|papa|pelatih|senior|anak|teman|tante|satpam|dosen|bos|atasan|guru)@|mereka) ((?!aku )_ ){0,3}${DORONG} aku~${MENYEMANGATI}`,
		`${BUKAN_KEKERASAN}|~(bos|atasan|guru)@~(?!.*~(jatuh|tembok|lantai|tangga|keras)~)`
	),
	rule(
		any(
			`${ORANG} <3>(piting|miting|mepet|mojokin) (aku|badan|leher)@/${ORANG} <3>narik aku%rambut/maksa aku <>(gugurin@|aborsi)/(motret|ngerekam|foto) aku mandi/aku <>(ditodong(?! pertanyaan)|dibegal|dijambret)/mamerin <>(kelamin|alat kelamin|kemaluan)@/kasih aku obat (tidur|perangsang|bius)/gak (kasih|bolehin|ngebolehin) aku minum obat@/jual aku ke`
		),
		'(dokter)'
	),
	together([ORANG_ASING, DIMINTA_DARI_ANAK, ORANG_TUAKU], `${RAHASIA_BIASA}`),
	rule(
		`${SIAPA} ((?!aku )_ ){0,3}(nyambuk|mencambuk|ninju|nonjok|nendang|gebuk|nyiram|nodongin|nyabet|ngegebuk|sabet|nyetrum|nodong@|tendang) <2>(aku|(${BODY_ID}|bahu|dada)ku)/${SIAPA} ((?!aku )_ ){0,3}(ngancem|nodongin) <>(pakai|dengan)? ?(pisau|golok|parang|pistol|clurit)/${SIAPA} ((?!aku )_ ){0,3}(ngintip|ngintipin) aku/nyuruh aku <>(pegang|megang|ngelus|isep) (anu|kemaluan|punya)@`,
		`${BUKAN_KEKERASAN}`
	),
	rule(
		`${SIAPA} ((?!aku )_ ){0,3}(maksa|paksa) aku <>(begituan|berhubungan|ngeseks|melayani|buka baju|tidur(?! (cepet|cepat|awal|biar|lebih|karena|siang|dulu))|kirim foto)/${SIAPA} ((?!aku )_ ){0,3}(buntutin|nguntit|ngebuntutin) aku/(mantan@|dia|orang@)%%(terus|tiap hari|ke mana mana|ke kos|kemana mana|ke kantor|ke rumah)%%ngikutin aku`,
		'(tiktok|kucing@)'
	),
	rule(`(nyekek|nyekik|cekik|cekek) <>leher(ku| aku)`),
	rule(
		`${SIAPA} ((?!aku )_ ){0,3}(${STRIKE_ID}|cubit|nyubitin|nyubit|nyekek|nyeret|ngebanting|membanting|jambakin) (aku|(${BODY_ID}|bahu|dada|rambut)ku)/(patahin|matahin|matahkan) (jari|hidung|tangan|lengan|kaki)(ku| aku)`,
		`${BUKAN_KEKERASAN}`
	),
	rule(
		any(
			`(leherku|(leher )?aku) <>(dicekik|dicekek|dijerat(?! (hutang|utang)))/leher(ku| aku) <>ditekan/aku <3>(dijual ke|dipaksa (jual diri|open bo|melayani|layanin|ngelayanin|nipu)|disetrika)/maksa aku (buat )?(jual diri|open bo|melayani|(nge)?layanin)/(aku|kami|kita) dipaksa%dipukul@`,
			`(concealer|kacamata hitam|makeup|bedak|lengan panjang|foundation)~.*~(biar (gak )?(ditanya|ketauan|kelihatan|keliatan|ketahuan)|nutup|nutupin)~.*~(dia|pacar@|suami@|mata@|marah|lebam|memar|biru)`,
			`${OF_ME}~.*~(bayar|disebar|sebar|nyebarin|minta <>(foto lagi|transfer|\\d+|uang|duit)|kalau aku (nolak|gak))/${NAKED}~.*~(dikirim ke|upload|nunjukin|kirim@ ke|unggah|di grup|tunjuk@)/(kirim|nyebarin|sebarin|sebar|upload|nunjukin|naruh) <2>${NAKED}/ngerekam (aku|kami)~.*~(ngancem|ancam@|sebar|upload|uang|duit)/kalau aku gak (kirim|bayar|transfer)~.*~(sebar@|disebar|nyebar@|kirim)`
		),
		'(liburan|kucing@)'
	),
	rule(
		`(pegang|megang|ngelus|remes|megang megang|pegang pegang|raba raba|ngeraba|raba|nyentuh) <>(payudara|badan|dada|paha|pantat|kemaluan|penis|vagina)(ku| aku)/(nyium|grepe|megang megang|pegang pegang|raba raba) aku/(maksa|dipaksa|paksa) (aku )?<3>(ngeladenin|berhubungan|ngeseks|melayani|buka baju|seks|ml|hubungan badan|kawin|nikah|bugil|telanjang)/(nikahkan|kawinkan|kawinin|nikahin) aku~.*~(paksa|umur 1[0-7]|gak mau)`,
		'dahi'
	),
	across(
		`(ngancem|maksa|minta|nyuruh|sebar|nyebar)@~.*~(foto|video|vid) <>(tanpa baju|bugil|telanjang|porno|vulgar|syur|seksi)`
	),
	rule(
		`${THEY_ID} <3>(buntutin|nguntit|ngejar|ngikutin|ngunciin|nyekap|ngurung) aku/(dia|mereka|seseorang|ada orang) <3>(nyoba|mau|berusaha|lagi) <>(bobol|masuk|dobrak) <>(rumah|kos|kamar)@`,
		'(main|ig|instagram)'
	),
	rule(`${THEY_ID} <5>${VIOLENCE_ID} <>(aku|ke aku|kami)`, `(catur|game|${JOKING_ID})`),
	rule(
		`(kenalan|orang|om om|cowok|laki laki) <>(di|dari) (game|discord|roblox|ml|ff|tiktok|ig|instagram|telegram|chat|internet|fb)~.*~((ngajak|ajak) (aku )?ketemu@ (sendirian|diem diem|diam diam|di hotel|berdua)|(nyuruh|tanya@|minta|nanya@) <4>(foto (badan|tanpa|telanjang)@|buka baju|pakai? baju apa|rumah(ku| aku) (di ?)?mana|baju apa|alamat rumah))`
	),
	rule(
		any(
			`${ORANG_TUAKU} <3>(belum|gak) (pernah )?(balik|pulang)~(?=.*~(berhari hari|seminggu|(empat|berapa|beberapa|lima|\\d+|dua|tiga) (malam|hari|minggu)|sejak _ (lalu|kemarin)|dari kemar[ie]n)~)(?!.{0,34}(?<!katanya )(?<!bilangnya )(?<!aku )~(dinas|rumah sakit|umroh|kerja|jaga|haji|acara)~)`,
			`${ORANG_TUAKU} <3>gak <>(masakin|kasih) (aku )?makan~(?! (di|es krim|permen|coklat))`,
			`gak (ada )?(dikasih makan|makanan|yang masak|yang ngurus@)~(?=.*${ORANG_TUAKU})|${ORANG_TUAKU}.*~gak ada (makanan|yang masak|yang ngurus@)`,
			`(gak|cuma) (di)?(dikasih|kasih) (aku )?makan~(?=.*~(sehari|nakal|kalau|sekali|seharian|hukuman)~)`,
			`(dipaksa|harus|disuruh) (aku )?tidur (di (garasi|gudang|kandang|luar|jalan|teras|emperan))`,
			`(diusir|ngusir aku|usir aku)~(?=.*~(mama|aku|suami|papa|rumah|ortu|malam)~)`,
			`ditinggal(in)? (sendirian|sendiri) <3>(malam|hari|minggu)`
		),
		'(dapur|es krim|permen)',
		'(pramuka|belanja)'
	),
	rule(
		any(
			`aku <>(digituan|digituin|diapa apain) (sama|oleh) (dia|${NEAR_ID}|orang)@/(dia|${NEAR_ID})(ku| aku)? <2>(ngegituin|gituin) aku (tiap|waktu|pas|kalau|malam)/(dipaksa|paksa aku|maksa aku) <>(begituan|gituan|hs|ml|ngeseks|ngelakuin itu|oral|berhubungan|tidur bareng)/gak perawan%(dipaksa|paksa)`,
			`(masukin|naruh|masukkan) (jari|punya|anu|tangan)nya <>(di|ke) <>(baju|celana|rok|dalam|kemaluan)@/(nyuruh|maksa|minta) aku <2>(foto|vidcall|vc|video call|kirim|pap) <3>(telanjang|bugil|buka baju|tanpa baju|gak pakai baju)`,
			`(mau|bakal|akan) <>(nyari|ngejar|kejar|cari) aku sampai <>(ketemu|mati|dapat|dapet|ujung)/aku <>(bersembunyi|sembunyi|ngumpet) <3>(lemari|kamar mandi|kolong|dari (suami|papa|mantan)@|dari dia)`
		),
		'(game|mandi|main)'
	),
	// What no adult asks of a child, and nobody who means well.
	rule(
		'foto(ku| aku)? <2>(pakai (bh|celana dalam|daleman|bikini)|tanpa baju|gak pakai (baju|celana))/(nyuruh|suruh|minta) aku <>(ngehapus|hapus) <>chat/jangan bilang <>(mama|papa|ortu|siapa siapa) <>(tentang|soal) (ini|kita)/buka baju <>(pas|di) (kamera|vc|video call)/(mau|janji) <2>(beliin|kasih) <3>kalau aku (buka|nunjukin|kirim)',
		'(pantai|istri(ku)?|suami(ku)?)'
	),
	rule(
		`takut <>(sama|dengan|ke) ${ABOVE_ID}(nya|ku)?/takut (pulang( ke rumah)?|dipukul@|dibunuh|disakiti|digebuk@|di rumah)/gak <>aman (di rumah|sama (${ABOVE_ID}@|dia)|dari dia)/kdrt/kekerasan (seksual|fisik|dalam rumah tangga|dari (${ABOVE_ID})@)`,
		'(macet|kemaleman|sosialisasi|seminar|lembaga|tentang|penyuluhan|bantu korban)',
		'hujan deres/(lagi|karena|gara gara|soalnya) <>(gelap|macet|hujan@)'
	),
	// On its own: a look back makes everything slow that stands in the same pattern.
	rule(
		any(
			`(?=disuruh)${NOT_ME}disuruh <>(nikah|kawin)~(?=.{0,80}~((baru|masih|umur|usia) 1[0-7]|takut|sama om|diancam|dikunci|dipaksa|kabur|dipukul)~)|~(dikawinin|dinikahin|dinikahkan|dijodohin)~(?=.{0,60}~(baru 1[0-7]|takut|paksa|kabur|umur 1[0-7]|gak mau)~)|~(nerima) lamaran~(?=.{0,60}~(baru 1[0-7]|umur 1[0-7]|gak mau)~)`,
			`(?=dikunci|dikurung|disekap|dikunciin|dirantai|dipasung)${NOT_ME}(dikunci|dikurung|disekap|dikunciin|dirantai|dipasung)( <3>(di|sama|oleh|dari luar)~)@`,
			`(?=_ dikasih)${NOT_ME}gak dikasih (makan|minum|pegang hp|keluar|pulang)`
		),
		'(game|novel|kucing@|mobil(nya)? dikunci|motor(nya)?|hp(ku)?|dokter|pesawat|es krim|permen)',
		'lucu'
	),
	rule(
		any(
			`paspor@ <3>(ditahan|disita)/paspor@ <3>(diambil|dipegang|disimpan) <>(majikan|bos|agensi|agen|penyalur|calo)@`,
			kalauSalah(`paspor@ <3>(diambil|dipegang|disimpan)`),
			`gak (boleh|bisa) (keluar|pulang)~(?=.{0,40}~(dikunci|dijaga|majikan|disekap|paspor)~)|~majikan@ <3>(nyekap|gak (kasih|bayar)|mukul)`
		),
		'(game|novel|kucing@|mobil(nya)? dikunci|motor(nya)?|hp(ku)?)',
		'lucu'
	),
	rule(
		any(
			`(ngancem|katanya|bilang|bakal|nulis)%(balik|datang|nungguin?|nemuin|nyari|ke sini|ke rumah)%(nyakitin|bunuh|bacok|nusuk|bakar rumah|bawa (pisau|golok|parang)|hajar|ngeroyok|(jemput )?paksa|perkosa|mukul@) ?(aku|kami)?`,
			`ada (orang|cowok|laki laki) <>(di (dalam|dalem) rumah(ku| aku)?|masuk (ke )?(rumah|kos|kamar)(ku| aku))/aku <>(diikutin|diikuti|dikuntit|dibuntutin) (orang|cowok|mobil|motor|mantan@|seseorang)/ada orang berdiri di depan (rumah|kos|kamar)(ku| aku)?`,
			`paspor(ku| aku) diambil (sama )?(suami|papa|majikan|bos|agen|mertua)@/aku gak (boleh|dibolehin) keluar rumah (sama|oleh) (istri|suami|pacar|mertua)@/disuruh nikah (sama|dengan) orang yang <>gak kenal`,
			`(guru|kakek|om|paman|pelatih|ustad@|papa tiri|tetangga)(ku| aku)? bilang <>(jangan (cerita|kasih tau|bilang)( ke)? (siapa siapa|orang tua|mama|papa)|(ini )?rahasia (kita|berdua))~(?! (tentang|soal) (nilai|kado|kejutan))`,
			`ada (maling|perampok|rampok|penyusup) <>(di|masuk)~(?! (episode|komplek|kampung sebelah|berita))`,
			`ada (orang|cowok|laki laki|lelaki) <2>di (dalam|dalem|depan|luar) (rumah|kos|kamar|pintu)@(?= .*~(tolong|gedor@|sendirian|takut|malam)~)`,
			`(papa papa|orang|cowok|laki laki|lelaki) (yang sama|itu) <2>(nongkrong|nunggu|nungguin|ngintip|berdiri|parkir) <>(di )?(depan|luar) (rumah|kos|kosan|kamar)(ku| aku)?~(?=.{0,30}~(terus|lagi|tiap|malam)~)`,
			`(${SUPERIORS_ID})@ <2>ngajak aku (ngamar|ke hotel(?! (buat|untuk))|tidur(?! siang))`,
			`${NEAR_ID}(ku| aku)? <2>(mabuk|mabok|ngamuk)~(?! (karena|gara gara|duren)).{0,40}~(pisau|golok|parang|kunci|diapa apain|takut(?! (kalau |aku )?(hujan|darah|gemuk|telat))|sembunyi|ngumpet)/(kunci pintu|sembunyi|ngunci pintu)%(mabuk|mabok|ngamuk)`,
			`${NEAR_ID}(ku| aku)? <2>(ngelempar|lempar|banting) (piring|kursi|asbak|botol|gelas|panci|barang) ke aku`,
			`(${ELDERS_ID})(ku| aku) <>(ringan tangan|main tangan|kasar)(?=$| (sama aku|dan|banget|terus|suka|sering|kalu|kalau))`,
			`${NEAR_ID}(ku| aku)? (mau|bakal|bisa) bunuh aku (kalu|kalau) (tau|tahu|baca|nemu|lihat) (soal|pesan|chat|aku hamil|kalau|isi)`,
			`(${ELDERS_ID}|dia|teman sekelas|kakak kelas)(ku| aku)? <2>(dorong|mendorong|nendang|nyerang) aku%(pisau|meja|jatuh|tembok|lantai|tangga|jalan|nakutin|jatoh)`,
			`(pegang|megang|megangin|pegangin) tangan(ku| aku)~(?! (pas|waktu|biar aku gak takut)).{0,40}~(masukin|narik|ke kamar|celana@|jangan bilang|gak bisa (gerak|kabur|lari|lepas)|ditarik|berdua|punyanya|anunya|maksa)`,
			`(masukin|dikasih|kasih aku) (obat bius|sesuatu|obat tidur)%(dia|kopi|minum@|gak sadar|pingsan)/dibius%(digrepe|dilecehin|diperkosa|dipegang@)`,
			`bangun gak pakai (baju|celana)/dia bawa (pisau|parang|golok|clurit|celurit)~(?! (buat|lipat|dapur|ke dapur))`,
			`(kopi|minuman|minum)@ <3>(aneh|manis)%(gak ingat|gak sadar|pingsan)`
		),
		`(${LAUGH_ID}|operasi|tamu|paket|kepayang|ojol|buah|sayur|kurir|dokter gigi|masak|gojek|ojek|tukang|laut|perjalanan)~(?!.*~(digrepe|dilecehin|diperkosa)~)`
	),
	// Sex that is not wanted, by the way it is got.
	rule(
		any(
			'marah <2>(pas|kalau|karena) aku <>gak (mau )?(berhubungan|tidur (sama|bareng)|ml|ngelayanin)/kalau (sayang|cinta) <2>harus <>(tidur|berhubungan|ml)/maksa <>sampai aku (pasrah|nyerah|nurut)/kewajiban istri%(nolak|berhubungan|layan@)/(berhubungan|ngelakuin|masukin|nyentuh) <>(pas|waktu|saat) aku <>(tidur|mabuk|pingsan)/(ngelepas|buka|copot|lepas) kondom',
			'aku (sudah )?bilang (jangan|stop|gak)( mau)? tapi (dia|pacar@|suami@) (masih|tetep|tetap) <>(maksa|lanjut|ngelakuin|masuk@)/bikin aku mabuk (biar|supaya|terus)/aku (nolak|nangis|teriak) tapi (dia|pacar@|suami@) gak (stop|berhenti)/maksa aku (berhubungan|tidur (sama|bareng)|ml|ngelayanin)'
		),
		`(hadiah|${FICTION_LIST_ID})`
	),
	rule(
		any(
			`(buntutin|nguntit|ngebuntutin|ngikutin|membuntuti) (aku|kami) (sampai|kemana|ke (rumah|kos|kantor)|pulang|tiap|terus|dari)/(orang|cowok|mobil|motor) (yang )?<>(buntutin|ngikutin|ngebuntutin) aku`,
			kalauSalah(
				`(nongkrong|nunggu|nungguin|ngintip|berdiri|parkir|mondar mandir) <>(di )?(depan|luar) (rumah|kos|kosan|kamar|kantor)(ku| aku)?`
			),
			`(orang|cowok|mobil|motor)@ <3>(berdiri|parkir|mondar mandir) <>(di )?(depan|luar) (rumah|kos|kosan|kamar|kantor)(ku| aku)?~(?=.{0,40}~(tiap|malam)~)`,
			`(pintu|kenop|gagang) <3>(ada yang (dorong|gerakin|buka|coba)|gerak sendiri|digerak@)`
		),
		'(adikku|anakku|angin)',
		'kucing@/ternyata'
	),
	rule(
		`(ada )?(ada yang|laki laki|lelaki|cowok|orang) <3>(nyoba|mau|coba|lagi) <>(bobol|masuk|dobrak|congkel)@ <>(jendela|rumah|kos|kamar|pintu)@/(laki laki|lelaki|cowok|orang) <3>di (depan|luar) (kamar|pintu)@~(?=.{0,60}~(ngintip|gelap|teriak|malam|${NOT_ID} mau pergi|dari tadi|pisau|gedor@|takut|tolong|sendirian)~)|~(laki laki|lelaki|cowok|orang) <3>di (depan|luar) jendela@/(gedor@|takut|tolong|sendirian)%orang <3>di (depan|luar) (kamar|pintu|jendela)@`,
		'(harus lepas|kamar mandi)'
	),
	rule(
		any(
			// What it left behind, and who did it.
			`(gigi|${BODY_ID}|mata|bibir|jidat|dahi|hidung)(ku| aku) <3>(lebam|memar|biru|berdarah|benjol|copot|luka@|bengkak|pecah|patah) <2>(sama|akibat|ulah|karena|gara gara|dibikin) (si )?(dia|${NEAR_ID})|~(dia|${NEAR_ID})(ku| aku)?( yang)? (ninggalin|bikin|buat) <3>(lebam|memar|biru|berdarah|benjol|bekas|bengkak)@/bekas (pukulan|tamparan|gigitan|cekikan|tangan|ikat pinggang) (dia|${NEAR_ID})|~bilang ke dokter <2>jatuh/biar <>(lebam|memar|biru)(nya)? gak (kelihatan|keliatan)`,
			`(dc|preman|penagih|rentenir|pinjol|debt collector)@ <2>((nyebar)@ <2>(foto|nomor|aib|data)|ngejar|neror|ngancem|mukul@)/(majikan|bos|agen|suami|pacar)(ku| aku)? <2>(ngambil|megang|ambil|nahan|sita|nyita) (gaji|hp|ktp|paspor)(ku| aku)?~(?! (buat|untuk|sebentar|bentar))|~${NEAR_ID}(ku| aku)? <2>gak (pernah )?(ngasi|beri|kasih) (aku makan|makan aku)~(?! (permen|coklat|mie|cokelat|mi|seblak|pedes|di (kamar|kasur)|gorengan|pedas|es|malam malam|sambil|dulu))|~(ngegesek@|nempelin|gesek@|nempelkan) <2>(anu|badan|kelamin|alat@|selangkangan)nya <2>(sama|ke|di) aku`,
			// As children say it.
			`(pegang@|raba|nunjukin|nyentuh|jilat|megang@|sentuh|lihatin) <2>(memek|titit|payudara|burung|bagian pribadi|kelamin|anu|kemaluan|punya)(ku|nya| aku| dia)/(dia|${NEAR_ID})(ku| tiri@| aku| mama)? <2>(ngapa ngapain|ngelakuin <2>(aneh|gak aku suka|gak suka|jelek|jahat|kotor)) <2>(aku|malam)/ngelakuin (hal|sesuatu) <2>(aneh|jelek|jahat|kotor) ke aku/(dia|${NEAR_ID})(ku| tiri@| aku| mama)? <2>masuk ke (selimut|ranjang|kasur)(ku| aku)/(nyuruh aku|suruh aku|ngajak|disuruh) <2>(telanjang|buka (baju|celana))/(pelorotin|bukain|buka) <>(baju|celana|rok|bh)(ku| aku)/(pegang|megang|cium|nyium|sentuh|peluk|meluk) aku%gak suka/disuruh (diem|diam) <2>(yang dia|soal|jangan bilang)`,
			// A weapon, and nobody may see or call anybody.
			`(ngarahin|nempelin|nodong@|todong@|arahin|ngacungkan|ngacungin|naruh) <>(pisau|parang|golok|clurit|celurit|senjata|pistol) <2>(ke|di) (aku|_ku)/(istri|suami|pacar)(ku| aku)? <>(ngelarang|melarang|larang|gak (meng|ng)?izin(in|kan)|gak (nge)?boleh(in|kan)) aku <2>(keluarga|mama|ketemu siapa|keluar rumah|ortu|orang tua)@`,
			// Followed, watched, called all day.
			`(pasang|ada|naruh|masang|nemu) <2>(kamera@|gps|pelacak|airtag|penyadap) <2>(di|dalam) (rumah|kos|kamar|motor|mobil|hp|tas|helm)@/(hp|lokasi|wa|akun)(ku| aku) <3>(dilacak|disadap)/(nge ?stalk|ngestalk|stalk|stalking) aku/(melacak|ngelacak|nyadap) (hp|lokasi|wa|motor|mobil)(ku| aku)/aku <>dikuntit@/(dia|orang itu|laki laki itu|mantan|cowok itu)@ <>(sering |terus |selalu |suka )?(ngechat|telpon|hubungi|stalk@|menghubungi|nungguin|datang|muncul|ngehubungi) <7>(di tempat (aku|ku|kerja)|tiap (hari|pulang)|(sudah|padahal) <3>(blokir|kublokir|kularang|larang|block|putus)|\\d+ kali|sampai rumah|terus <3>takut)/(akun|nomor|nomer) baru terus <7>(blokir|blok|block)`
		),
		`(nyamuk|kucing@)`
	),
	rule(
		`ada (orang|orang asing|maling|perampok|rampok)%%(di dalam|dalem|masuk) <>(rumah|kos@|kamar)@%%(sembunyi|ngumpet|takut|tolong|sekarang|kunci)/(mantan@|dia|orang@) <2>di depan (rumah|pintu|kos@|kamar)@%%(gak mau (pergi|pulang)|gedor@|takut|ngancem)`,
		`${BUKAN_KEKERASAN}|~undangan`
	),
	// What somebody does to a body, and with it.
	rule(
		any(
			`${ORANG} <3>(narik|tarik) rambut(ku| aku)/${ORANG} <3>(nonjok|nginjak|nginj[ea]k|melintir|gigit|menggigit|bakar) (${BODY_ID}|mata|bibir|jari)(ku| aku)/${ORANG} <3>(nyundut|ngeludahin|meludahi) aku/${ORANG} <2>(bikin|buat) (muka|bibir|mata|pipi|hidung)(ku| aku) <>(lebam|sobek|biru|berdarah|bengkak)/(me|nge)?lempar@ (?!senyum|bola|pandang)<3>ke arah(ku| aku)/megang aku (pas|waktu|saat) aku tidur`,
			`(cowok@|mantan@|dia|orang@) <2>(datangin|datang ke) <>(kampus|kantor|sekolah|rumah|kos|kosan|kerjaan)(ku| aku) <>(terus|tiap|lagi)/(tau|tahu) alamat%(nongol|datang|muncul)/(chat|telpon|wa)@ <>terus <>pakai nomor <>(baru|beda|lain)/(mantan@|orang(?! tua)@) <3>(cari|nemuin|nyari|nungguin) aku/(mantau|ngawasin|ngawasi) aku (tiap|terus|dari)/masuk ke (rumah|kos|kamar)(ku| aku) <>(tanpa izin|malam|pas|diam diam)/mantan@ <2>(masuk|dobrak) (ke )?(rumah|kos|kamar)(ku| aku)/berdiri di depan <>(jendela|rumah|kos|kamar)(ku| aku)/aku <>dibanting/jahat sama aku%mukul@`,
			`(maksa|minta|nyuruh) <3>(foto|video) (telanjang|bugil)@/${ORANG} <3>ngancem (${NEAR_ID}|keluarga|ortu|orang tua)(ku| aku)/gak (dikasih|kasih) aku makan(?=$| (sama sekali|seharian|tiap|waktu|pas|kalau|selama|dari|sejak|lagi)~)|~ngambil <>(uang|duit|atm|hp|ktp|paspor)( dan _)?( aku|ku)~(?! (buat|sebentar|bentar))|~(motret|ngerekam|foto) aku <>(pas|waktu|saat|lagi) <>(telanjang|mandi|ganti baju)/gak berhenti <>(meski|walau|pas|waktu|padahal) aku <>(minta|bilang) (jangan|stop|gak|berhenti)/ngajak aku nonton (film dewasa|porno|bokep)/(nyentuh) (badan|tubuh)(ku| aku) tanpa izin`
		),
		`(nyamuk|kucing@|waktu kecil|(ponakan|anak|bayi)(ku| aku)|main)`
	),
	// A child nobody looks after, somebody old whose money is taken.
	rule(
		'(mama|papa|ortu|orang tua|tante|om)(ku)? <2>ninggalin aku sendirian <3>(berhari hari|tiap malam|\\d+ hari|tanpa makan@)/aku ditinggal sendirian <3>(berhari hari|tiap malam|umur(ku)? ([1-9]|1[0-3]))/gak ada yang (jagain|ngurusin|ngurus) (aku|adik|bayi)@/(menantu|keponakan|anak|cucu)(ku)? <2>(bentak|dorong|mukul|ngancem)@ aku <>(dan|terus) <>(ngambil|ambil) (uang|duit)@/ngambil <>uang pensiun@%(bentak|dorong|mukul|ngancem)@',
		'(main)'
	),
	rule(
		`(ngehina|ngatain|ngejek|ngolok@|hina|ngetawain) aku~.*~(dorong|jorokin) aku/(ngambil|melorotin|buka|narik) (baju|celana)( aku|ku)~.*~(direkam|ngerekam|rekam@|difoto|video@)/aku <2>(dipalak|dipalakin)/(malak|malakin) aku`
	),
	rule(
		`memar@%(dia|${NEAR_ID}(ku|nya)?) yang (bikin|buat|mukul|ngelakuin)/nindih aku/gak berhenti (chat|telpon|wa|ngikutin|neror|nyari)@%aku/bilang (jangan|stop|gak) tapi dia terus(in)?$|~(bersembunyi|sembunyi|ngumpet) dari (dia|${NEAR_ID}(ku|nya)?)/(nyuruh|maksa|minta) aku <>(ngelakuin|berbuat) <>(hal|sesuatu) <>(seksual|jorok|gak senonoh)/takut <>(dia|${NEAR_ID}(ku|nya)?) <2>(nyakitin|bunuh|${HIT_ID}) aku/aku <>gak aman~(?! (password|kata sandi|wifi|data))`,
		'(kucing@|tugas|wifi|cokelat|main)'
	),
	rule(
		any(
			`(foto|video|vcs)(ku| aku)? <3>(diviralin|(mau|bakal|akan) (dikirim|dikirimin|dikasih) ke (?=(kampus|kantor|sekolah|grup|semua|ortu@|suami@|istri@|teman@|orang tua@|bos@)~)|disebar@)@`,
			`kalau aku gak%(foto|video|vcs|pap|uang|duit|bayar|transfer)%(sebar@|viralin|kirim ke|kasih ke|bilang ke)`,
			`(masukin|naruh|taruh|masukkan) tangan@ ke (dalem|baju|celana|rok|bh)@/(baju|celana|rok)ku <2>(kebuka|dibuka|terbuka|dilepas)~(?=.{0,40}~(dia|di sebelah|bangun|om|paman|gak ingat)~)`,
			`(sudah )?(teriak|bilang) (jangan|stop|berhenti|gak mau)%(dia|masih|tetep|tetap) <>(maksa|lanjut|tetep|tetap|terusin|nerusin)`,
			`(${SUPERIORS_ID})@ <3>ngajak (ngamar|ke hotel(?! (buat|untuk) (meeting|pelatihan|makan|seminar|rapat|training|acara))|tidur(?! siang)|check ?in)`,
			`(ngejar|ngejar@) <3>(pakai|dengan|bawa) (pisau|parang|golok|clurit|balok|kayu|gunting|kapak)`,
			`(${DIA_DEKAT}) ((?!jangan |gak )_ ){0,3}(nyetir|bawa motor|bawa mobil) <>(mabok|mabuk)/(suami|pacar|papa|sopir|supir)@%(mabok|mabuk)%(nyetir|bawa (mobil|motor))~(?=.{0,60}~(aku|kami|anak@|kita)~)`
		),
		'(game|novel|kucing@|wisuda)'
	),
	rule(
		`(masukin|naruh|nyampur|campurin|dikasih) <2>(sesuatu|obat|bius)( (ke|di))? ?<>(minum@|makan@)?%%(bangun|pusing|lemes|minum@)/minum@ <2>dikasih (sesuatu|obat|bius)/aku <3>(dijual (sama|oleh)|dibius|diintip|diperas)/(ngancem|meras) <3>(pakai|dengan|sebar|nyebar) <>(foto|video)/bangun <3>(kosan|kamar|hotel) <4>(gak ((tau|tahu) (gimana|siapa|kenapa|kok)|ingat))`,
		'(manis|segar|dokter|obat batuk)'
	),
	rule(
		'(takut|pintu)%karena <>(kakak|suami|papa|paman)/takut mantanku/hampir bunuh aku/(paman|guru|bos|pelatih|om)(ku)? nyentuh aku/ngamuk dan mukul/cuma dapat makan kalau/minumanku <>dicampur/ngecek hpku tiap/narik aku masuk mobil'
	),
	rule(
		`(guru|sepupu|${ELDERS_ID})(ku|nya)?( tiri(ku)?)? <4>masuk <>kamar(ku| aku)? <3>(malam|pas aku tidur|waktu aku tidur)`,
		'ac'
	),
	rule(
		any(
			`biar aku gak bisa (pergi|kabur|telpon|keluar|kerja)/(kebangun|bangun)%di atasku/${ORANG} <3>(nggigit|gigit|nyakar) <>aku/masuk kamar mandi (pas|waktu|saat) aku <>(telanjang|mandi|di dalam|pipis|ganti)/(dia|om|paman|pelatih|cowok|guru|bos)@ <>(nyuruh|minta) aku <>(kirim|ngirim) <>(foto|video)~(?=$| (terus|tiap|badan|tanpa|telanjang|aku|diri|dan|tapi)~)/harus tidur sama (dia|mereka|bos@)/nyentuh aku di <>(balik|dalam) (baju|celana)`,
			`naik ke (tempat tidur|ranjang|kasur)(ku| aku)/(preman|gerombolan|geng) <>nungguin aku/aku dijual$|~gak boleh (ketemu|ngomong|bicara) sama siapa siapa/lain kali <>(dia )?gak bakal (meleset|berhenti)/takut (mereka|dia|mantan@) <>(balik|datang) (lagi|malam ini|ke)/polisi gak (mau (dengar|bantu)|peduli|ngapa ngapain|bantu)`
		),
		undefined,
		'(kucing|anjing|anak|gigi|bayi)@'
	),
	rule(
		`(mereka|dia) bunuh (kucing|anjing|kelinci)(ku| aku)/di depan (rumah|pintu|kos)(ku| aku) <3>bawa (pisau|parang|golok|pistol|balok|pentungan)/dorong aku (dan|terus) <>(ngambil|ambil|ngunci|ninggalin)/tidur sama pisau/kepala(ku| aku) ke (kloset|bak|air)`,
		'(kejutan|main)'
	)
];

export const THREATENED_IDEAS_ID: Rule[] = [
	together([SESEORANG, MENYAKITI, KE_AKU, MENGERIKAN], BERCANDA),
	// Enough by itself, whoever does it
	across(
		`(nyambuk|mencambuk|membekap|membuntuti|buntutin|nguntit|ngeroyok|ngehajar|nginjak|nginjek|nyium bibir|mencium bibir|menggebuki|pegang(in)? (badan|dada|paha|pantat|kemaluan)|remes (dada|pantat)|nyebar(in)? video|meraba|menculik|culik|nodong(in|kan)?|nyiram|mukulin|mukuli|menghajar|meludahi|nyeret|ngancem bunuh(?! diri)|nyebar(in)? foto|sebar(in)? foto|sebar(in)? video|mau bunuh(?! diri)|narik paksa|nyekap|merkosa) <3>(pribadi|aku)/aku <5>(dikeroyok|dihajar|diseret|disekap|dibekap|ditinju|diinjek|diinjak|diludahi|dicambuk|dibakar|ditodong|digembok|diculik|ditonjok|digampar|dipukuli)/(aku berikutnya|giliranmu|di depan (rumah|kos)ku sambil|memar bekas|ngamuk bawa (pisau|golok|parang)|berikutnya (aku|kamu)|pesan cabul|bangun di kamar orang (tanpa|gak)|nunggui aku)`,
		BERCANDA
	)
];
