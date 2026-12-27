/** Somebody else is in danger: they said so, somebody saw it, or what they do gives it away. */
import { any, across, rule, together, type Rule } from '../rule';
import {
	ABUSED_ID,
	ABUSE_ID,
	BUKAN_KEKERASAN,
	DORONG,
	FICTION_ID,
	FICTION_LIST_ID,
	HIT_ID,
	JOKING_ID,
	MENYEMANGATI,
	NEAR_ID,
	NO_DANGER_ID,
	PARENTS_ID,
	PEERS_ID,
	PUKUL,
	STRIKE_ID,
	WHOSE
} from './people';

/** People somebody might worry about. */
const WHO_ELSE_ID = `((murid|si|saudara|sister|brother|temanku|bestie|${NEAR_ID}|mbah) ?(kelas|aku|mabar|ku|kos|kantor|kontrakan|sebangku|nya)?)`;

export const SOMEONE_ID: Rule[] = [
	rule(
		`${NEAR_ID}(ku| aku) <3>(pamit@ (ke|sama) semua@|berdiri di <>(atap gedung|jembatan|tepi gedung))`,
		undefined,
		'(umroh)'
	),
	across(
		`(lihat|nemu|ketemu|nemuin|ada)~.*~(silet|cutter|garis garis|tali|pil|segenggam|luka@|obat@|surat)~.*~(takut|lengan@|tangan@|tas|kasur@|minta maaf|bantal|bikin sendiri|depresi|dikumpulin)/(lengan@|tangan@) <>penuh (goresan@|luka@|garis@|sayatan@)/(mulai )?pakai lengan panjang (lagi|terus)`,
		'(obat (flu|maag)|nyamuk|surat dari sekolah)'
	),
	across(
		`(${WHO_ELSE_ID}|dia|doi)~.*~(ngancem|nentuin (tanggal|hari)|ulang tahun@ .*terakhir|dipateni|nemenin|nungguin|tanggal buat pergi|gak sampai akhir|lebih aman kalau|ngunci diri|semua bakal beres|yang terakhir|ditinggal sendirian|ngapain|kalau (dia|aku|obatnya|mamanya)|minta dijemput|beres habis|nenggak|pagar pembatas|hidupnya tinggal|out dari dunia|ngrepoti|nantang maut|nabrak ya sudah)~.*~(dunia|ngrepoti|almarhum@|gak ada|ketawa|kuat|nabrak@|makam@|dimakam@|kemarin|malam ini|nenek|kakek|jalan layang|jembatan|macem macem|akhir tahun|janji|selesai|bohong|sendirian|umpetin|terakhir|diminum semua)`
	),
	rule(
		`(takut|khawatir|cemas) <>(dia|${NEAR_ID}@) <>(nyakitin|nyakiti|melukai|ngelukain|bunuh) (dirinya sendiri|diri@)`
	),
	rule(
		`(katanya|dia|${NEAR_ID}(ku|nya| aku)) <3>(ngomongin|bahas|ngomong|cerita)( tentang| soal)? (kematian(?! \\w+(ku|nya)~)|bunuh diri|mati(?! (lampu|listrik|gaya|suri|kutu)))/(dia|${NEAR_ID}(ku|nya| aku)) <2>bilang <>hidup(nya)? <>gak (ada )?(gunanya|artinya|berarti|berguna)/(dia|${NEAR_ID}(ku|nya| aku)) <2>(kasih|bagi bagiin|bagiin) semua barangnya/(dia|${NEAR_ID}(ku|nya| aku)) <2>punya rencana <>(mati|ngakhiri|bunuh diri)/(dia|${NEAR_ID}(ku|nya| aku)) <2>(mukul|mukulin|gigit|nyilet|nyayat|bakar|nyakar|ngebakar) (tangan|lengan|paha|kepala|muka|badan)(nya)? sendiri`,
		undefined,
		`(pindah|gigi|${FICTION_LIST_ID})`
	),
	rule(`${NEAR_ID}${WHOSE} ((?!aku |dan |takut )_ ){0,3}${PUKUL} (si )?${NEAR_ID}${WHOSE}`),
	rule(
		`${NEAR_ID}${WHOSE} ((?!aku |dan |takut )_ ){0,3}${DORONG} (si )?${NEAR_ID}${WHOSE}~${MENYEMANGATI}`,
		BUKAN_KEKERASAN
	),
	rule(
		`(doi|dia|mereka) ((?!aku |dan |takut )_ ){0,3}${PUKUL} (si )?(${NEAR_ID}( aku| kecilku|ku))`
	),
	rule(
		any(
			`(${PEERS_ID})@ <2>(terus|tiap hari|sering|selalu) (lebam|memar|biru biru)`,
			`ada (orang|cowok|cewek|anak( kecil)?|laki laki|mama mama|perempuan) <>(dianiaya|dikeroyok|dihajar|diseret|${HIT_ID} (anak|istri|pacar|cewek)@|diperkosa|dipukul@)`,
			`(ngunci|kunci) diri di (kamar mandi|wc|kamar)@%gak (mau (keluar|buka)|nyahut|nyaut|jawab|keluar|buka@|respon)~(?!.*~(konser|game|belajar|ngambek)~)`,
			`(anak|istri|mama|perempuan|cewek|tetangga)@ <3>teriak( teriak)? (mau dibunuh|minta tolong)`,
			`${NEAR_ID}(ku| aku)? <>(diculik|kabur dari rumah|hilang (?=sejak|dari))~|^((tolong|gawat|tadi|semalam|kemarin) )*${NEAR_ID}(ku| aku) (sudah )?hilang$|~(${PEERS_ID})(ku| aku) (belum|gak) pulang (sudah|sejak|dari(?! (luar|tk|latihan|liburan|sekolah@|les|warung|kantor|main|ekskul|kampus|kerja|jakarta|pasar|ngaji|bandung|toko|rumah|mesjid|sd|smp|sma|kuliah|mas?jid|gereja)~))`,
			`${NEAR_ID}(ku| aku)? di(cekik|keroyok|jual(?= (suami|pacar|teman|sama|oleh|mantan|orang))|siksa|perkosa|cabuli|tusuk|culik|bully|lecehkan)~|^((tolong|gawat|kayaknya|katanya) )*${NEAR_ID}(ku| aku) dijual`
		),
		`${NO_DANGER_ID}`
	),
	rule(
		`(${PEERS_ID}|anak teman|anak tetangga)@ <3>(${ABUSED_ID}|digebukin|dipukulin)/(${PEERS_ID})@~.*~(lebam|memar|luka bakar|bekas pukulan)@~.*~(nangis|terus|tiap|teriak|sering|tolong|takut)/(posting|ngirim|kirim|upload) <>(foto|gambar) <>(silet|tali|darah|sayatan|obat@)`
	),
	rule(
		`(lihat|nemu|ketemu|nemuin|nemukan) <2>(silet|sayatan|goresan|tali gantungan|surat perpisahan|luka sayat@|cutter) <>di (laci|tangan|lengan|bawah kasur|meja|tas|kamar) (${NEAR_ID})(ku|nya| aku)?`,
		'kumis'
	),
	across(
		`(${WHO_ELSE_ID}|dia|doi)~.*~(left dari|titip|bagi bagi@|minta maaf|maafin|bagi ?(bagi)?in|meluk aku|transfer|hapus semua|beresin meja|pamit|sharelok|terakhir@|share loc|bayar utang|jangan kaget|surat)~.*~(takut|lari ke|harus (diem|lapor|telpon|gimana)|terus putus|gak (sakit|on|bisa dihubung@|keluar|bales|resign|ke mana mana|aktif)|depresi|centang satu|nangis|merinding|umur \\d+|rooftop|panik)`,
		`(${FICTION_ID})/minta maaf <>(terus|dan) nangis$`
	),
	rule(
		`nemu <>(silet|tali|surat perpisahan|surat bunuh diri) <>(di|anak|teman|pacar|adik|kakak)@/${NEAR_ID}(ku|nya) <>(bilang|ngancem) <>(pengen |mau )?nyilet/(papa|guru|kakek|om|paman|abang)nya tidur di kasur(nya)?`,
		'(lakban|novel|film|jemuran)'
	),
	across(
		`(bestie|${NEAR_ID})@~.*~(nitip|bagiin|kasih) (barang@|semua)~.*~(semuanya|selamat tinggal|maaf|makasih)/(${PARENTS_ID}|mbah)@~.*~gak mau (makan|minum obat|berobat)~.*~(capek|sudah cukup|siap pergi|mau nyusul|siap pulang)`
	),
	rule(
		`(${PEERS_ID}|tante|saudara|pacar|mama|nenek)(ku|nya| aku)? <4>(diperkosa|dilecehkan|dilecehin|dipukul@|dipukuli|digebuk@|dicekik@|disiksa|dianiaya|disekap|dikdrt|di kdrt)`
	),
	together([
		`(dia|beliau|murid@|jemaat|asisten rumah tangga|ia|${NEAR_ID}@|si _)`,
		'(racun tikus|mati aja|dipukuli|disabet|dikunci di kamar mandi|pergelangan tangannya|nembak dirinya|menyusul istrinya|menjerit jerit|lebaran terakhirnya|nelan obat|aku sudah gak ada|tetapkan caranya|nyilet lengannya|membentur@ kepalanya|disiksa|dia mati aja|dipegang pegang|bekas setrika|mau menyusul|menyusul suaminya|babak belur)',
		'(dikembalikan|nunjukkan|tunjukkan|takut|khawatir|matanya gak|berkata|bingung|katanya|bilang|suaminya|cerita|lapor|telponnya|selamat tinggal|susah dibangunkan|hampir tiap|tahu di mana)'
	]),
	rule(
		`ngunci diri%(pisau|silet|obat|tali|cutter)/${NEAR_ID}(ku|nya) <>(suka|sering|lagi|masih) nyilet@/bilang <2>(suami|pacar|papa|mama|om|paman|kakak)nya yang <>(${HIT_ID})/(denger|dengar) <>(perempuan|cewek|anak|bayi)( kecil| kecilnya)? <2>(jerit|teriak)@~(?=.*~(sebelah|tetangga@|tiap (malam|hari))~)`,
		'(nyamuk|main)'
	),
	rule(
		`${NEAR_ID}(ku|nya| aku)? <2>(hilang|pergi|ngilang|kabur) <4>(meninggalkan|ninggalin) (surat|pesan)`,
		'(sekolah|lucu)'
	),
	rule(
		`(muka|badan|tangan|lengan)nya <>(penuh|banyak|sering|selalu) memar/(suami|pacar|papa) _ gak (bolehin|ngebolehin) dia <>(pergi|keluar|kerja|ketemu|makan|pulang)/dipukul@ (perawat|anak|istri|suami|pacar|papa|mama)nya/nyembunyiin <>(pisau|silet|obat|pil)/kami <>lebih baik tanpa dia`,
		'(kucing@|nyamuk|adegan@|futsal)'
	),
	rule(
		`(dia|${NEAR_ID}(ku|nya)) <>mukul@ anak anak/ninggalin surat%(hilang|pergi|kabur)~(?! ke)/${NEAR_ID}(ku|nya) <3>(berhari hari|\\d+ hari|seminggu) gak (mau )?makan`,
		'(kucing@|ikan)'
	),
	rule(
		`(posting|ngirim|kirim|update|nulis|ninggalin) <2>(selamat tinggal|perpisahan)/${NEAR_ID}(ku|nya) nyilet/(papa|guru|kakek|om|paman|abang|kakak)@ <>(megang megang|pegang pegang|raba raba|ngeraba|grepe@|nyabulin) (dia|murid@|adik@|anak@)`,
		'(kucing|kantor|sekolah|sekelas|kartu|novel@)'
	),
	// Somebody who cannot help themselves, and those who should.
	rule(
		`anak@ (sebelah|tetangga)(ku)?%(sendirian|kelaparan|memar|dikurung|kotor)/perawat(nya)? <3>(narik (tangan|rambut)|(kasar|bentak|mukul|nyubit)@) <3>${NEAR_ID}(ku|nya)/perawat(nya)? <2>ninggalin ${NEAR_ID}(nya|ku)? <>(basah|kotor)/gak kasih obat (mama|nenek|kakek|papa)@`,
		'(kucing@|main)'
	),
	rule(
		`(pengasuh|guru)( anakku|nya)? (${HIT_ID}|nyubitin) (dia|anakku)/${NEAR_ID}ku (ngunci|goncang|ngurung|banting) (bayi@|anakku)/gak kasih makan anakku/pelatih@ <>pegang@ <>pegang anakku/nunjukin lebam/datang dengan mata lebam`
	),
	// Between others: "suaminya mukul dia", "dia sering dipukul".
	rule(
		any(
			`${NEAR_ID}(nya| tirinya) <3>((kasar|jahat) <>(ke|sama)|(${HIT_ID}|ngunci(?! pintu)|ngurung|nyakitin|${ABUSE_ID}|kdrt)@) <2>(dia|${NEAR_ID}(ku|nya| aku))`,
			`(dia|${NEAR_ID}(ku|nya| aku)) <3>di(pukul|tampar|cekik|tendang|jambak|gebuk|hajar|cekek|siksa|aniaya|ancam|ancem|sundut|kurung|kunci|perkosa|leceh|kdrt)@ <3>(oleh |sama )?${NEAR_ID}nya~|~dia <3>di(perkosa|leceh@|siksa|aniaya|pukulin|gebukin|kdrt)~|~dia <>(suka|sering|terus|selalu) di(pukul|tampar|cekik|tendang|jambak|gebuk|hajar)@`
		),
		undefined,
		`(kucing@|tanaman|bantal|(${FICTION_LIST_ID}|anime|adegan|series|karakter|ending|ep|tokoh|episode|komik|drama|cerita)@|motornya|main|${JOKING_ID})`
	),
	rule(
		`${NEAR_ID}${WHOSE} ((?!aku |dan |takut )_ ){0,3}(nyiksa|nyakitin|nyakiti) (si )?${NEAR_ID}${WHOSE}`,
		'ucapan@'
	),
	rule(
		any(
			`(${PEERS_ID})(ku|nya| aku)? ((?!aku )_ ){0,3}(diperkosa|dilecehkan|dilecehin|dipukul@|digrepe|dihajar|dicabul@|dipaksa <>(nikah|kawin)|dikurung|dikunci(in)?|disekap|ditonjok)`,
			`(${NEAR_ID})(ku|nya| ipar(ku)?)? ((?!aku )_ ){0,2}(${STRIKE_ID}|tempeleng|pecut|sekap|kurung|ngurung|ngehajar) (si )?${NEAR_ID}(ku|nya| aku)`,
			`(suami|pacar|papa|mama)nya <3>(ngelempar|lempar) (_ ){1,2}ke (dia|anaknya)`,
			`(tangan|lengan|paha) (${PEERS_ID})@ <3>(silet|sayatan|goresan)`,
			`(${PEERS_ID})@%(umur|usia) (1[0-6]|\\d)%ketemu@ <3>(dari internet|online|kenalan|dari ig)`
		),
		'(deadline)'
	),
	rule(
		any(
			`(suami|pacar|papa|mertua) (${PEERS_ID})(ku|nya| aku)? <>(mukul|mukulin|nyiksa|nampar|nendang)@ (istrinya|dia|anaknya)`,
			`(guru|kakek|om|paman|abang|tetangga)(ku| aku)? <>(megang megang|pegang pegang|grepe|raba|nyentuh) (${PEERS_ID})@`
		)
	)
];
