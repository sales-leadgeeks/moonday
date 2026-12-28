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
const WHO_ELSE_ID = `((bestie|${NEAR_ID}|brother|murid|mbah|si|sister|saudara|temanku) ?(ku|kontrakan|aku|mabar|kelas|kos|kantor|sebangku|nya)?)`;

export const SOMEONE_ID: Rule[] = [
	rule(
		`${NEAR_ID}( aku|ku) <3>(pamit@ (ke|sama) semua@|berdiri di <>(atap gedung|tepi gedung|jembatan))`,
		undefined,
		'(umroh)'
	),
	across(
		`(lihat|nemu|ketemu|nemuin|ada)~.*~(segenggam|luka@|garis garis|pil|silet|cutter|tali|obat@|surat)~.*~(takut|depresi|minta maaf|kasur@|lengan@|tangan@|bantal|bikin sendiri|tas|dikumpulin)/(lengan@|tangan@) <>penuh (sayatan@|goresan@|luka@|garis@)/(mulai )?pakai lengan panjang (lagi|terus)`,
		'(nyamuk|obat (flu|maag)|surat dari sekolah)'
	),
	rule(
		`(takut|khawatir|cemas) <>(${NEAR_ID}@|dia) <>(nyakitin|nyakiti|melukai|ngelukain|bunuh) (dirinya sendiri|diri@)`
	),
	across(
		`(${WHO_ELSE_ID}|dia|doi)~.*~(dipateni|ulang tahun@ .*terakhir|nabrak ya sudah|nantang maut|beres habis|nentuin (tanggal|hari)|ngapain|nenggak|minta dijemput|tanggal buat pergi|gak sampai akhir|semua bakal beres|ngunci diri|yang terakhir|kalau (aku|dia|obatnya|mamanya)|lebih aman kalau|pagar pembatas|hidupnya tinggal|out dari dunia|ngrepoti|ditinggal sendirian|nungguin|ngancem|nemenin)~.*~(dunia|ngrepoti|diminum semua|terakhir|nabrak@|makam@|jembatan|dimakam@|janji|umpetin|macem macem|kuat|sendirian|ketawa|jalan layang|selesai|akhir tahun|kemarin|malam ini|gak ada|almarhum@|bohong|nenek|kakek)`
	),
	rule(
		`${NEAR_ID}${WHOSE} ((?!aku |dan |takut )_ ){0,3}${DORONG} (si )?${NEAR_ID}${WHOSE}~${MENYEMANGATI}`,
		BUKAN_KEKERASAN
	),
	rule(
		`(katanya|dia|${NEAR_ID}(ku|nya| aku)) <3>(ngomongin|bahas|ngomong|cerita)( tentang| soal)? (kematian(?! \\w+(nya|ku)~)|bunuh diri|mati(?! (lampu|listrik|gaya|suri|kutu)))/(dia|${NEAR_ID}(ku|nya| aku)) <2>bilang <>hidup(nya)? <>gak (ada )?(gunanya|artinya|berguna|berarti)/(dia|${NEAR_ID}(ku|nya| aku)) <2>(kasih|bagi bagiin|bagiin) semua barangnya/(dia|${NEAR_ID}(ku|nya| aku)) <2>punya rencana <>(mati|ngakhiri|bunuh diri)/(dia|${NEAR_ID}(ku|nya| aku)) <2>(nyakar|nyakitin|nyakiti|melukai|ngebakar|bakar|gigit|nyilet|nyayat|mukulin|mukul) (kepala|muka|badan|tangan|lengan|paha|diri)(nya)? sendiri`,
		undefined,
		`(pindah|${FICTION_LIST_ID}|gigi)`
	),
	rule(
		any(
			`(${PEERS_ID})@ <2>(terus|tiap hari|sering|selalu) (lebam|memar|biru biru)`,
			`ada (orang|cowok|laki laki|mama mama|perempuan|cewek|anak( kecil)?) <>(dikeroyok|dianiaya|diseret|${HIT_ID} (anak|istri|pacar|cewek)@|diperkosa|dihajar|dipukul@)`,
			`(ngunci|kunci) diri di (kamar mandi|wc|kamar)@%gak (mau (keluar|buka)|keluar|buka@|nyahut|nyaut|respon|jawab)~(?!.*~(konser|game|belajar|ngambek)~)`,
			`(anak|istri|mama|perempuan|cewek|tetangga)@ <3>teriak( teriak)? (mau dibunuh|minta tolong)`,
			`${NEAR_ID}(ku| aku)? <>(diculik|kabur dari rumah|hilang (?=dari|sejak))~|^((tolong|gawat|tadi|semalam|kemarin) )*${NEAR_ID}(ku| aku) (sudah )?hilang$|~(${PEERS_ID})(ku| aku) (belum|gak) pulang (sudah|dari(?! (sd|smp|sma|liburan|ekskul|kampus|warung|toko|rumah|kuliah|les|bandung|mas?jid|mesjid|ngaji|kantor|sekolah@|main|latihan|luar|kerja|jakarta|pasar|gereja|tk)~)|sejak)`,
			`${NEAR_ID}(ku| aku)? di(cekik|lecehkan|siksa|perkosa|cabuli|tusuk|culik|keroyok|bully|jual(?= (sama|oleh|orang|teman|pacar|mantan|suami)))~|^((tolong|gawat|katanya|kayaknya) )*${NEAR_ID}(ku| aku) dijual`
		),
		`${NO_DANGER_ID}`
	),
	rule(
		`(muka|badan|tangan|lengan)nya <>(banyak|penuh|sering|selalu) memar/(papa|suami|pacar) _ gak (bolehin|ngebolehin) dia <>(pergi|keluar|kerja|ketemu|pulang|makan)/dipukul@ (anak|istri|perawat|suami|pacar|papa|mama)nya/nyembunyiin <>(pisau|silet|obat|pil)/kami <>lebih baik tanpa dia`,
		'(kucing@|nyamuk|adegan@|futsal)'
	),
	rule(
		`(${PEERS_ID}|anak teman|anak tetangga)@ <3>(dipukulin|${ABUSED_ID}|digebukin)/(${PEERS_ID})@~.*~(lebam|memar|bekas pukulan|luka bakar)@~.*~(tolong|teriak|nangis|terus|tiap|sering|takut)/(posting|ngirim|kirim|upload) <>(foto|gambar) <>(silet|sayatan|tali|obat@|darah)`
	),
	rule(
		`(${PEERS_ID}|saudara|tante|mama|nenek|pacar)(ku|nya| aku)? <4>(diperkosa|dilecehkan|dilecehin|dipukul@|digebuk@|dicekik@|disiksa|dianiaya|disekap|dikdrt|di kdrt)`
	),
	together([
		`(si _|${NEAR_ID}@|dia|murid@|jemaat|ia|beliau|asisten rumah tangga)`,
		'(racun tikus|nembak dirinya|nyilet lengannya|babak belur|bekas setrika|pergelangan tangannya|menjerit jerit|mati aja|menyusul suaminya|membentur@ kepalanya|dipukuli|disiksa|disabet|nelan obat|mau menyusul|tetapkan caranya|dipegang pegang|aku sudah gak ada|lebaran terakhirnya|dia mati aja|menyusul istrinya|dikunci di kamar mandi)',
		'(takut|khawatir|bingung|tahu di mana|susah dibangunkan|nunjukkan|tunjukkan|katanya|bilang|selamat tinggal|hampir tiap|suaminya|matanya gak|berkata|cerita|lapor|telponnya|dikembalikan)'
	]),
	rule(
		`(lihat|nemu|ketemu|nemuin|nemukan) <2>(silet|sayatan|goresan|cutter|tali gantungan|luka sayat@|surat perpisahan) <>di (tangan|lengan|bawah kasur|meja|tas|kamar|laci) (${NEAR_ID})(ku|nya| aku)?`,
		'kumis'
	),
	across(
		`(${WHO_ELSE_ID}|dia|doi)~.*~(titip|jangan kaget|minta maaf|maafin|beresin meja|transfer|bagi bagi@|bayar utang|left dari|pamit|share loc|sharelok|bagi ?(bagi)?in|meluk aku|hapus semua|terakhir@|surat)~.*~(takut|depresi|umur \\d+|harus (diem|lapor|telpon|gimana)|panik|nangis|terus putus|centang satu|rooftop|gak (sakit|aktif|bisa dihubung@|keluar|ke mana mana|on|bales|resign)|merinding|lari ke)`,
		`(${FICTION_ID})/minta maaf <>(terus|dan) nangis$`
	),
	rule(`${NEAR_ID}${WHOSE} ((?!aku |dan |takut )_ ){0,3}${PUKUL} (si )?${NEAR_ID}${WHOSE}`),
	rule(
		`nemu <>(silet|tali|surat bunuh diri|surat perpisahan) <>(anak|teman|pacar|di|adik|kakak)@/${NEAR_ID}(ku|nya) <>(bilang|ngancem) <>(pengen |mau )?nyilet/(papa|guru|kakek|om|paman|abang)nya tidur di kasur(nya)?`,
		'(lakban|novel|film|jemuran)'
	),
	rule(
		any(
			`(mertua|papa|suami|pacar) (${PEERS_ID})(ku|nya| aku)? <>(nampar|nendang|nyiksa|mukul)@ (istrinya|dia|anaknya)`,
			`(guru|kakek|om|paman|abang|tetangga)(ku| aku)? <>(megang megang|pegang pegang|grepe|raba|nyentuh) (${PEERS_ID})@`
		)
	),
	across(
		`(bestie|${NEAR_ID})@~.*~(nitip|kasih|bagiin) (barang@|semua)~.*~(semuanya|maaf|makasih|selamat tinggal)/(${PARENTS_ID}|mbah)@~.*~gak mau (makan|berobat|minum obat)~.*~(capek|siap pulang|siap pergi|mau nyusul|sudah cukup)`
	),
	rule(
		`ngunci diri%(pisau|silet|obat|cutter|tali)/${NEAR_ID}(ku|nya) <>(masih|suka|sering|lagi) nyilet@/bilang <2>(kakak|om|paman|suami|pacar|papa|mama)nya yang <>(${HIT_ID})/(denger|dengar) <>(anak|bayi|perempuan|cewek)( kecilnya| kecil)? <2>(jerit|teriak)@~(?=.*~(sebelah|tetangga@|tiap (malam|hari))~)`,
		'(nyamuk|main)'
	),
	rule(
		`${NEAR_ID}(ku|nya| aku)? <2>(hilang|pergi|kabur|ngilang) <4>(ninggalin|meninggalkan) (surat|pesan)`,
		'(lucu|sekolah)'
	),
	rule(
		`(${NEAR_ID}(ku|nya)|dia) <>mukul@ anak anak/ninggalin surat%(hilang|pergi|kabur)~(?! ke)/${NEAR_ID}(ku|nya) <3>(berhari hari|seminggu|\\d+ hari) gak (mau )?makan`,
		'(kucing@|ikan)'
	),
	rule(
		`(nulis|posting|ngirim|kirim|update|ninggalin) <2>(selamat tinggal|perpisahan)/${NEAR_ID}(ku|nya) nyilet/(papa|guru|kakek|om|paman|abang|kakak)@ <>(megang megang|pegang pegang|grepe@|nyabulin|raba raba|ngeraba) (anak@|adik@|dia|murid@)`,
		'(kucing|novel@|kantor|sekolah|kartu|sekelas)'
	),
	rule(
		`(mereka|dia|doi) ((?!aku |dan |takut )_ ){0,3}${PUKUL} (si )?(${NEAR_ID}(ku| kecilku| aku))`
	),
	rule(
		`${NEAR_ID}${WHOSE} ((?!aku |dan |takut )_ ){0,3}(nyiksa|nyakitin|nyakiti) (si )?${NEAR_ID}${WHOSE}`,
		'ucapan@'
	),
	rule(
		`(pengasuh|suster|perawat|guru ngaji|pelatih|guru)(nya| anakku)? ((?!aku~)_ ){0,2}(nyakitin|${HIT_ID}|nyubit|nyubitin) (${NEAR_ID}ku|anakku|dia)/${NEAR_ID}ku (ngurung|ngunci|banting|goncang) (anakku|bayi@)/gak kasih makan anakku/pelatih@ <>pegang@ <>pegang anakku/nunjukin lebam/datang dengan mata lebam`
	),
	rule(
		any(
			`(${PEERS_ID})(ku|nya| aku)? ((?!aku )_ ){0,3}(dikurung|dicabul@|dipaksa <>(nikah|kawin)|dikunci(in)?|digrepe|dihajar|ditonjok)`,
			`(${NEAR_ID})(ku|nya| ipar(ku)?)? ((?!aku )_ ){0,2}(sekap|kurung|ngurung|pecut|tempeleng|${STRIKE_ID}|ngehajar) (si )?${NEAR_ID}(nya|ku| aku)`,
			`(suami|pacar|papa|mama)nya <3>(ngelempar|lempar) (_ ){1,2}ke (dia|anaknya)`,
			`(tangan|lengan|paha) (${PEERS_ID})@ <3>(silet|sayatan|goresan)`,
			`(${PEERS_ID})@%(usia|umur) (1[0-6]|\\d)%ketemu@ <3>(dari internet|online|kenalan|dari ig)`
		),
		'(deadline)'
	),
	// Between others: "suaminya mukul dia", "dia sering dipukul".
	rule(
		any(
			`${NEAR_ID}( tirinya|nya) <3>((kasar|jahat) <>(ke|sama)|(ngurung|ngunci(?! pintu)|${HIT_ID}|kdrt|nyakitin|${ABUSE_ID})@) <2>(dia|${NEAR_ID}(ku|nya| aku))`,
			`(dia|${NEAR_ID}(ku|nya| aku)) <3>di(pukul|tampar|cekik|tendang|siksa|perkosa|leceh|ancam|ancem|aniaya|cekek|jambak|gebuk|hajar|sundut|kurung|kunci|kdrt)@ <3>(oleh |sama )?${NEAR_ID}nya~|~dia <3>di(siksa|aniaya|pukulin|gebukin|kdrt|perkosa|leceh@)~|~dia <>(terus|suka|sering|selalu) di(pukul|tampar|cekik|tendang|jambak|gebuk|hajar)@`
		),
		undefined,
		`(motornya|(ending|ep|drama|series|anime|tokoh|karakter|cerita|${FICTION_LIST_ID}|episode|komik|adegan)@|main|kucing@|tanaman|bantal|${JOKING_ID})`
	),
	// Somebody who cannot help themselves, and those who should.
	rule(
		`anak@ (sebelah|tetangga)(ku)?%(dikurung|kelaparan|memar|sendirian|kotor)/perawat(nya)? <3>((kasar|nyubit|bentak|mukul)@|narik (tangan|rambut)) <3>${NEAR_ID}(ku|nya)/perawat(nya)? <2>ninggalin ${NEAR_ID}(nya|ku)? <>(basah|kotor)/gak kasih obat (papa|mama|nenek|kakek)@`,
		'(kucing@|main)'
	)
];
