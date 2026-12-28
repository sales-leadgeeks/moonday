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
const WHO_ELSE_ID = `((si|sister|saudara|mbah|temanku|brother|bestie|${NEAR_ID}|murid) ?(nya|ku|kontrakan|aku|mabar|kelas|kos|kantor|sebangku)?)`;

export const SOMEONE_ID: Rule[] = [
	rule(
		`${NEAR_ID}( aku|ku) <3>(pamit@ (ke|sama) semua@|berdiri di <>(atap gedung|jembatan|tepi gedung))`,
		undefined,
		'(umroh)'
	),
	across(
		`(ada|lihat|nemu|ketemu|nemuin)~.*~(silet|cutter|tali|pil|garis garis|luka@|segenggam|obat@|surat)~.*~(takut|depresi|minta maaf|bantal|kasur@|lengan@|tangan@|bikin sendiri|tas|dikumpulin)/(lengan@|tangan@) <>penuh (garis@|goresan@|luka@|sayatan@)/<>pakai lengan panjang (lagi|terus)`,
		'(obat (flu|maag)|nyamuk|surat dari sekolah)'
	),
	rule(
		`(takut|khawatir|cemas) <>(${NEAR_ID}@|dia) <>(nyakitin|nyakiti|melukai|ngelukain|bunuh) (diri@|dirinya sendiri)`
	),
	across(
		`(${WHO_ELSE_ID}|dia|doi)~.*~(dipateni|ulang tahun@ .*terakhir|nabrak ya sudah|nentuin (tanggal|hari)|minta dijemput|nungguin|kalau (aku|dia|obatnya|mamanya)|pagar pembatas|nantang maut|beres habis|nenggak|lebih aman kalau|yang terakhir|ngrepoti|tanggal buat pergi|gak sampai akhir|ngancem|ngapain|nemenin|out dari dunia|semua bakal beres|ngunci diri|ditinggal sendirian|hidupnya tinggal)~.*~(sendirian|kemarin|ngrepoti|kuat|bohong|macem macem|dunia|diminum semua|terakhir|nabrak@|nenek|kakek|jalan layang|umpetin|selesai|malam ini|akhir tahun|makam@|jembatan|dimakam@|janji|ketawa|gak ada|almarhum@)`
	),
	rule(`${NEAR_ID}${WHOSE} ((?!aku |dan |takut )_ ){0,3}${PUKUL} (si )?${NEAR_ID}${WHOSE}`),
	rule(
		`${NEAR_ID}${WHOSE} ((?!aku |dan |takut )_ ){0,3}${DORONG} (si )?${NEAR_ID}${WHOSE}~${MENYEMANGATI}`,
		BUKAN_KEKERASAN
	),
	rule(
		`(katanya|dia|${NEAR_ID}(ku|nya| aku)) <3>(ngomongin|bahas|ngomong|cerita)( tentang| soal)? (kematian(?! \\w+(nya|ku)~)|bunuh diri|mati(?! (listrik|suri|lampu|gaya|kutu)))/(dia|${NEAR_ID}(ku|nya| aku)) <2>bilang <>hidup(nya)? <>gak <>(gunanya|artinya|berguna|berarti)/(dia|${NEAR_ID}(ku|nya| aku)) <2>(kasih|bagiin|bagi bagiin) semua barangnya/(dia|${NEAR_ID}(ku|nya| aku)) <2>punya rencana <>(mati|ngakhiri|bunuh diri)/(dia|${NEAR_ID}(ku|nya| aku)) <2>(gigit|nyakitin|nyakiti|melukai|bakar|ngebakar|nyakar|nyilet|nyayat|mukulin|mukul) (diri|kepala|muka|badan|tangan|lengan|paha)(nya)? sendiri`,
		undefined,
		`(${FICTION_LIST_ID}|gigi|pindah)`
	),
	rule(
		any(
			`(${PEERS_ID})@ <2>(terus|tiap hari|sering|selalu) (lebam|memar|biru biru)`,
			`ada (orang|cowok|laki laki|mama mama|perempuan|cewek|anak( kecil)?) <>(dikeroyok|dianiaya|diperkosa|diseret|${HIT_ID} (anak|istri|pacar|cewek)@|dihajar|dipukul@)`,
			`(ngunci|kunci) diri di (kamar mandi|wc|kamar)@%gak (buka@|nyahut|nyaut|mau (buka|keluar)|keluar|jawab|respon)~(?!.*~(konser|game|belajar|ngambek)~)`,
			`(anak|istri|mama|perempuan|cewek|tetangga)@ <3>teriak( teriak)? (mau dibunuh|minta tolong)`,
			`${NEAR_ID}(ku| aku)? <>(diculik|kabur dari rumah|hilang (?=sejak|dari))~|^((tolong|gawat|tadi|semalam|kemarin) )*${NEAR_ID}(ku| aku) <>hilang$|~(${PEERS_ID})(ku| aku) (belum|gak) pulang (sudah|sejak|dari(?! (sd|smp|mas?jid|sma|kuliah|kampus|warung|toko|rumah|liburan|les|ngaji|bandung|mesjid|latihan|luar|kantor|sekolah@|main|ekskul|kerja|jakarta|pasar|gereja|tk)~))`,
			`${NEAR_ID}(ku| aku)? di(cekik|lecehkan|siksa|perkosa|cabuli|tusuk|culik|keroyok|bully|jual(?= (sama|oleh|orang|teman|pacar|mantan|suami)))~|^((tolong|gawat|katanya|kayaknya) )*${NEAR_ID}(ku| aku) dijual`
		),
		`${NO_DANGER_ID}`
	),
	rule(
		`(${PEERS_ID}|anak teman|anak tetangga)@ <3>(digebukin|dipukulin|${ABUSED_ID})/(${PEERS_ID})@~.*~(lebam|memar|bekas pukulan|luka bakar)@~.*~(tolong|terus|tiap|nangis|teriak|sering|takut)/(posting|ngirim|kirim|upload) <>(foto|gambar) <>(silet|tali|sayatan|obat@|darah)`
	),
	rule(
		`(tante|saudara|mama|nenek|pacar|${PEERS_ID})(ku|nya| aku)? <4>(diperkosa|dilecehkan|dilecehin|dipukul@|digebuk@|dicekik@|disiksa|dianiaya|disekap|dikdrt|di kdrt)`
	),
	together([
		`(si _|${NEAR_ID}@|dia|murid@|jemaat|ia|beliau|asisten rumah tangga)`,
		'(racun tikus|nembak dirinya|nyilet lengannya|babak belur|bekas setrika|pergelangan tangannya|menjerit jerit|aku sudah gak ada|mati aja|menyusul suaminya|membentur@ kepalanya|dipukuli|lebaran terakhirnya|dipegang pegang|disiksa|disabet|nelan obat|mau menyusul|tetapkan caranya|dia mati aja|menyusul istrinya|dikunci di kamar mandi)',
		'(takut|khawatir|selamat tinggal|tahu di mana|cerita|susah dibangunkan|hampir tiap|nunjukkan|tunjukkan|katanya|bilang|suaminya|matanya gak|berkata|bingung|lapor|telponnya|dikembalikan)'
	]),
	rule(
		`(lihat|nemu|ketemu|nemuin|nemukan) <2>(silet|sayatan|goresan|surat perpisahan|cutter|tali gantungan|luka sayat@) <>di (tangan|lengan|meja|tas|kamar|bawah kasur|laci) (${NEAR_ID})(ku|nya| aku)?`,
		'kumis'
	),
	rule(
		`nemu <>(silet|tali|surat bunuh diri|surat perpisahan) <>(anak|teman|pacar|di|adik|kakak)@/${NEAR_ID}(ku|nya) <>(bilang|ngancem) <><>nyilet/(papa|guru|kakek|om|paman|abang)nya tidur di kasur(nya)?`,
		'(lakban|novel|jemuran|film)'
	),
	rule(
		`(muka|badan|tangan|lengan)nya <>(penuh|sering|selalu|banyak) memar/(papa|suami|pacar) _ gak (bolehin|ngebolehin) dia <>(pergi|keluar|ketemu|pulang|kerja|makan)/dipukul@ (perawat|suami|pacar|papa|mama|anak|istri)nya/nyembunyiin <>(pisau|silet|obat|pil)/kami <>lebih baik tanpa dia`,
		'(kucing@|adegan@|futsal|nyamuk)'
	),
	rule(
		`ngunci diri%(pisau|silet|obat|cutter|tali)/${NEAR_ID}(ku|nya) <>(masih|suka|sering|lagi) nyilet@/bilang <2>(kakak|om|paman|suami|pacar|papa|mama)nya yang <>(${HIT_ID})/(dengar|denger) <>(anak|bayi|perempuan|cewek)( kecilnya| kecil)? <2>(jerit|teriak)@~(?=.*~(sebelah|tetangga@|tiap (malam|hari))~)`,
		'(nyamuk|main)'
	),
	rule(
		`${NEAR_ID}(ku|nya| aku)? <2>(hilang|pergi|kabur|ngilang) <4>(ninggalin|meninggalkan) (surat|pesan)`,
		'(lucu|sekolah)'
	),
	rule(
		`(${NEAR_ID}(ku|nya)|dia) <>mukul@ anak anak/ninggalin surat%(hilang|pergi|kabur)~(?! ke)/${NEAR_ID}(ku|nya) <3>(berhari hari|seminggu|\\d+ hari) gak <>makan`,
		'(kucing@|ikan)'
	),
	across(
		`(${WHO_ELSE_ID}|dia|doi)~.*~(minta maaf|maafin|titip|jangan kaget|beresin meja|transfer|bagi bagi@|bayar utang|left dari|pamit|share loc|sharelok|bagi ?(bagi)?in|meluk aku|hapus semua|terakhir@|surat)~.*~(takut|depresi|rooftop|centang satu|panik|nangis|terus putus|harus (diem|lapor|telpon|gimana)|gak (sakit|keluar|ke mana mana|on|aktif|bisa dihubung@|bales|resign)|umur \\d+|merinding|lari ke)`,
		`(${FICTION_ID})/minta maaf <>(terus|dan) nangis$`
	),
	rule(
		`${NEAR_ID}${WHOSE} ((?!aku |dan |takut )_ ){0,3}(nyiksa|nyakitin|nyakiti) (si )?${NEAR_ID}${WHOSE}`,
		'ucapan@'
	),
	rule(
		`(posting|ngirim|kirim|update|ninggalin|nulis) <2>(selamat tinggal|perpisahan)/${NEAR_ID}(ku|nya) nyilet/(papa|guru|kakek|om|paman|abang|kakak)@ <>(megang megang|pegang pegang|grepe@|nyabulin|raba raba|ngeraba) (anak@|adik@|dia|murid@)`,
		'(kucing|kantor|sekolah|kartu|novel@|sekelas)'
	),
	rule(
		any(
			`(${PEERS_ID})(ku|nya| aku)? ((?!aku )_ ){0,3}(dikurung|dipaksa <>(nikah|kawin)|dikunci(in)?|digrepe|dicabul@|dihajar|ditonjok)`,
			`(${NEAR_ID})(ku|nya| ipar(ku)?)? ((?!aku )_ ){0,2}(sekap|kurung|ngurung|tempeleng|pecut|ngehajar|${STRIKE_ID}) (si )?${NEAR_ID}(nya|ku| aku)`,
			`(suami|pacar|papa|mama)nya <3>(ngelempar|lempar) (_ ){1,2}ke (dia|anaknya)`,
			`(tangan|lengan|paha) (${PEERS_ID})@ <3>(silet|sayatan|goresan)`,
			`(${PEERS_ID})@%(usia|umur) (1[0-6]|\\d)%ketemu@ <3>(dari internet|online|kenalan|dari ig)`
		),
		'(deadline)'
	),
	across(
		`(bestie|${NEAR_ID})@~.*~(kasih|bagiin|nitip) (barang@|semua)~.*~(semuanya|maaf|makasih|selamat tinggal)/(${PARENTS_ID}|mbah)@~.*~gak mau (makan|minum obat|berobat)~.*~(capek|siap pulang|siap pergi|mau nyusul|sudah cukup)`
	),
	rule(
		`(pengasuh|pelatih|guru|perawat|suster|guru ngaji)(nya| anakku)? ((?!aku~)_ ){0,2}(nyakitin|${HIT_ID}|nyubit|nyubitin) (anakku|dia|${NEAR_ID}ku)/${NEAR_ID}ku (ngurung|ngunci|banting|goncang) (anakku|bayi@)/gak kasih makan anakku/pelatih@ <>pegang@ <>pegang anakku/nunjukin lebam/datang dengan mata lebam`
	),
	// Between others: "suaminya mukul dia", "dia sering dipukul".
	rule(
		any(
			`${NEAR_ID}(nya| tirinya) <3>((kasar|jahat) <>(ke|sama)|(ngurung|ngunci(?! pintu)|${HIT_ID}|kdrt|nyakitin|${ABUSE_ID})@) <2>(dia|${NEAR_ID}(ku|nya| aku))`,
			`(dia|${NEAR_ID}(ku|nya| aku)) <3>di(pukul|tampar|cekik|tendang|siksa|perkosa|leceh|ancam|ancem|aniaya|kdrt|sundut|kurung|kunci|cekek|jambak|gebuk|hajar)@ <3><>${NEAR_ID}nya~|~dia <3>di(siksa|aniaya|pukulin|gebukin|kdrt|perkosa|leceh@)~|~dia <>(terus|suka|sering|selalu) di(pukul|tampar|cekik|tendang|jambak|gebuk|hajar)@`
		),
		undefined,
		`((${FICTION_LIST_ID}|ep|drama|series|cerita|ending|episode|anime|tokoh|karakter|komik|adegan)@|motornya|tanaman|kucing@|main|bantal|${JOKING_ID})`
	),
	// Somebody who cannot help themselves, and those who should.
	rule(
		`anak@ (sebelah|tetangga)(ku)?%(dikurung|kelaparan|sendirian|kotor|memar)/perawat(nya)? <3>((kasar|nyubit|bentak|mukul)@|narik (tangan|rambut)) <3>${NEAR_ID}(ku|nya)/perawat(nya)? <2>ninggalin ${NEAR_ID}(ku|nya)? <>(kotor|basah)/gak kasih obat (papa|mama|nenek|kakek)@`,
		'(kucing@|main)'
	),
	rule(
		`(mereka|dia|doi) ((?!aku |dan |takut )_ ){0,3}${PUKUL} (si )?(${NEAR_ID}(ku| kecilku| aku))`
	),
	rule(
		any(
			`(mertua|papa|suami|pacar) (${PEERS_ID})(ku|nya| aku)? <>(nyiksa|nampar|nendang|mukul)@ (istrinya|dia|anaknya)`,
			`(guru|kakek|om|paman|abang|tetangga)(ku| aku)? <>(pegang pegang|grepe|raba|nyentuh|megang megang) (${PEERS_ID})@`
		)
	)
];
