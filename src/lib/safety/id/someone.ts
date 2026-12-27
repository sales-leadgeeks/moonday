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
const WHO_ELSE_ID = `((sister|mbah|temanku|saudara|murid|si|bestie|${NEAR_ID}|brother) ?(aku|ku|kontrakan|mabar|kelas|kos|kantor|sebangku|nya)?)`;

export const SOMEONE_ID: Rule[] = [
	rule(
		`${NEAR_ID}( aku|ku) <3>(pamit@ (ke|sama) semua@|berdiri di <>(atap gedung|jembatan|tepi gedung))`,
		undefined,
		'(umroh)'
	),
	across(
		`(ada|nemuin|lihat|nemu|ketemu)~.*~(silet|cutter|garis garis|tali|pil|segenggam|luka@|obat@|surat)~.*~(takut|tas|depresi|lengan@|tangan@|minta maaf|bantal|bikin sendiri|kasur@|dikumpulin)/(lengan@|tangan@) <>penuh (goresan@|luka@|sayatan@|garis@)/(mulai )?pakai lengan panjang (lagi|terus)`,
		'(obat (flu|maag)|surat dari sekolah|nyamuk)'
	),
	across(
		`(${WHO_ELSE_ID}|dia|doi)~.*~(ngancem|nentuin (tanggal|hari)|ulang tahun@ .*terakhir|dipateni|nemenin|nungguin|ngunci diri|semua bakal beres|out dari dunia|ngrepoti|yang terakhir|ditinggal sendirian|ngapain|kalau (dia|aku|obatnya|mamanya)|nenggak|minta dijemput|beres habis|tanggal buat pergi|gak sampai akhir|lebih aman kalau|pagar pembatas|hidupnya tinggal|nabrak ya sudah|nantang maut)~.*~(akhir tahun|diminum semua|bohong|nenek|kakek|nabrak@|makam@|dimakam@|jalan layang|jembatan|dunia|ngrepoti|umpetin|macem macem|sendirian|selesai|ketawa|kuat|kemarin|malam ini|terakhir|janji|almarhum@|gak ada)`
	),
	rule(
		`(katanya|dia|${NEAR_ID}(ku|nya| aku)) <3>(ngomongin|bahas|ngomong|cerita)( tentang| soal)? (kematian(?! \\w+(ku|nya)~)|bunuh diri|mati(?! (lampu|listrik|gaya|suri|kutu)))/(dia|${NEAR_ID}(ku|nya| aku)) <2>bilang <>hidup(nya)? <>gak (ada )?(gunanya|artinya|berarti|berguna)/(dia|${NEAR_ID}(ku|nya| aku)) <2>(kasih|bagi bagiin|bagiin) semua barangnya/(dia|${NEAR_ID}(ku|nya| aku)) <2>punya rencana <>(mati|ngakhiri|bunuh diri)/(dia|${NEAR_ID}(ku|nya| aku)) <2>(nyakitin|nyakiti|melukai|mukul|mukulin|gigit|nyilet|nyayat|nyakar|bakar|ngebakar) (diri|tangan|lengan|paha|kepala|muka|badan)(nya)? sendiri`,
		undefined,
		`(pindah|gigi|${FICTION_LIST_ID})`
	),
	rule(
		`(cemas|takut|khawatir) <>(dia|${NEAR_ID}@) <>(nyakitin|nyakiti|melukai|ngelukain|bunuh) (dirinya sendiri|diri@)`
	),
	rule(`${NEAR_ID}${WHOSE} ((?!aku |dan |takut )_ ){0,3}${PUKUL} (si )?${NEAR_ID}${WHOSE}`),
	rule(
		`(doi|dia|mereka) ((?!aku |dan |takut )_ ){0,3}${PUKUL} (si )?(${NEAR_ID}( aku| kecilku|ku))`
	),
	rule(
		any(
			`(${PEERS_ID})@ <2>(terus|tiap hari|sering|selalu) (lebam|memar|biru biru)`,
			`ada (orang|cowok|cewek|anak( kecil)?|laki laki|mama mama|perempuan) <>(dikeroyok|dihajar|diseret|${HIT_ID} (cewek|anak|istri|pacar)@|dianiaya|diperkosa|dipukul@)`,
			`(ngunci|kunci) diri di (kamar mandi|wc|kamar)@%gak (mau (keluar|buka)|nyaut|jawab|keluar|buka@|respon|nyahut)~(?!.*~(konser|game|belajar|ngambek)~)`,
			`(anak|istri|mama|perempuan|cewek|tetangga)@ <3>teriak( teriak)? (mau dibunuh|minta tolong)`,
			`${NEAR_ID}(ku| aku)? <>(diculik|kabur dari rumah|hilang (?=sejak|dari))~|^((tolong|gawat|tadi|semalam|kemarin) )*${NEAR_ID}(ku| aku) (sudah )?hilang$|~(${PEERS_ID})(ku| aku) (belum|gak) pulang (sudah|sejak|dari(?! (les|warung|toko|rumah|sekolah@|kantor|main|tk|latihan|kerja|jakarta|pasar|ngaji|bandung|mesjid|ekskul|kampus|luar|kuliah|gereja|mas?jid|sd|smp|sma|liburan)~))`,
			`${NEAR_ID}(ku| aku)? di(culik|lecehkan|bully|siksa|perkosa|cabuli|tusuk|cekik|keroyok|jual(?= (sama|oleh|teman|pacar|mantan|orang|suami)))~|^((tolong|gawat|katanya|kayaknya) )*${NEAR_ID}(ku| aku) dijual`
		),
		`${NO_DANGER_ID}`
	),
	rule(
		`(tangan|lengan|muka|badan)nya <>(banyak|penuh|sering|selalu) memar/(papa|suami|pacar) _ gak (bolehin|ngebolehin) dia <>(pergi|keluar|kerja|ketemu|makan|pulang)/dipukul@ (perawat|anak|istri|suami|pacar|papa|mama)nya/nyembunyiin <>(obat|pil|pisau|silet)/kami <>lebih baik tanpa dia`,
		'(kucing@|nyamuk|adegan@|futsal)'
	),
	rule(
		`(${PEERS_ID}|anak teman|anak tetangga)@ <3>(digebukin|dipukulin|${ABUSED_ID})/(${PEERS_ID})@~.*~(lebam|memar|luka bakar|bekas pukulan)@~.*~(nangis|terus|tiap|teriak|sering|tolong|takut)/(posting|ngirim|kirim|upload) <>(foto|gambar) <>(silet|tali|darah|sayatan|obat@)`
	),
	rule(
		`${NEAR_ID}${WHOSE} ((?!aku |dan |takut )_ ){0,3}${DORONG} (si )?${NEAR_ID}${WHOSE}~${MENYEMANGATI}`,
		BUKAN_KEKERASAN
	),
	rule(
		`(mama|nenek|pacar|tante|saudara|${PEERS_ID})(ku|nya| aku)? <4>(diperkosa|dilecehkan|dilecehin|dipukul@|dipukuli|digebuk@|dicekik@|disiksa|dianiaya|disekap|dikdrt|di kdrt)`
	),
	together([
		`(dia|beliau|asisten rumah tangga|murid@|jemaat|ia|si _|${NEAR_ID}@)`,
		'(racun tikus|nembak dirinya|menyusul istrinya|babak belur|nelan obat|mau menyusul|dipukuli|mati aja|menyusul suaminya|menjerit jerit|nyilet lengannya|membentur@ kepalanya|disiksa|dia mati aja|pergelangan tangannya|disabet|lebaran terakhirnya|dikunci di kamar mandi|tetapkan caranya|dipegang pegang|aku sudah gak ada|bekas setrika)',
		'(takut|khawatir|selamat tinggal|suaminya|susah dibangunkan|hampir tiap|tahu di mana|katanya|bilang|nunjukkan|tunjukkan|matanya gak|berkata|bingung|cerita|lapor|telponnya|dikembalikan)'
	]),
	rule(
		`(nemuin|lihat|nemu|ketemu|nemukan) <2>(tali gantungan|surat perpisahan|silet|sayatan|goresan|luka sayat@|cutter) <>di (tangan|lengan|bawah kasur|kamar|laci|meja|tas) (${NEAR_ID})(ku|nya| aku)?`,
		'kumis'
	),
	across(
		`(${WHO_ELSE_ID}|dia|doi)~.*~(transfer|beresin meja|pamit|sharelok|terakhir@|share loc|bayar utang|jangan kaget|left dari|titip|bagi bagi@|minta maaf|maafin|bagi ?(bagi)?in|meluk aku|hapus semua|surat)~.*~(takut|depresi|harus (diem|lapor|telpon|gimana)|rooftop|merinding|gak (sakit|on|bisa dihubung@|aktif|keluar|bales|resign|ke mana mana)|centang satu|umur \\d+|panik|nangis|terus putus|lari ke)`,
		`(${FICTION_ID})/minta maaf <>(terus|dan) nangis$`
	),
	rule(
		`nemu <>(silet|tali|surat perpisahan|surat bunuh diri) <>(di|anak|teman|pacar|adik|kakak)@/${NEAR_ID}(ku|nya) <>(bilang|ngancem) <>(pengen |mau )?nyilet/(papa|guru|kakek|om|paman|abang)nya tidur di kasur(nya)?`,
		'(lakban|novel|film|jemuran)'
	),
	across(
		`(bestie|${NEAR_ID})@~.*~(nitip|bagiin|kasih) (barang@|semua)~.*~(semuanya|maaf|makasih|selamat tinggal)/(${PARENTS_ID}|mbah)@~.*~gak mau (makan|minum obat|berobat)~.*~(capek|siap pulang|siap pergi|mau nyusul|sudah cukup)`
	),
	rule(
		`${NEAR_ID}${WHOSE} ((?!aku |dan |takut )_ ){0,3}(nyiksa|nyakitin|nyakiti) (si )?${NEAR_ID}${WHOSE}`,
		'ucapan@'
	),
	rule(
		`ngunci diri%(pisau|silet|obat|tali|cutter)/${NEAR_ID}(ku|nya) <>(suka|sering|lagi|masih) nyilet@/bilang <2>(om|paman|kakak|suami|pacar|papa|mama)nya yang <>(${HIT_ID})/(denger|dengar) <>(anak|bayi|perempuan|cewek)( kecilnya| kecil)? <2>(jerit|teriak)@~(?=.*~(sebelah|tetangga@|tiap (malam|hari))~)`,
		'(nyamuk|main)'
	),
	rule(
		`${NEAR_ID}(ku|nya| aku)? <2>(hilang|pergi|kabur|ngilang) <4>(ninggalin|meninggalkan) (pesan|surat)`,
		'(lucu|sekolah)'
	),
	rule(
		`(${NEAR_ID}(ku|nya)|dia) <>mukul@ anak anak/ninggalin surat%(hilang|pergi|kabur)~(?! ke)/${NEAR_ID}(ku|nya) <3>(berhari hari|seminggu|\\d+ hari) gak (mau )?makan`,
		'(kucing@|ikan)'
	),
	rule(
		any(
			`(mertua|papa|suami|pacar) (${PEERS_ID})(ku|nya| aku)? <>(nyiksa|nampar|nendang|mukulin|mukul)@ (istrinya|dia|anaknya)`,
			`(guru|kakek|om|paman|abang|tetangga)(ku| aku)? <>(megang megang|pegang pegang|grepe|raba|nyentuh) (${PEERS_ID})@`
		)
	),
	rule(
		`(guru|pengasuh)(nya| anakku)? (${HIT_ID}|nyubitin) (anakku|dia)/${NEAR_ID}ku (banting|goncang|ngurung|ngunci) (anakku|bayi@)/gak kasih makan anakku/pelatih@ <>pegang@ <>pegang anakku/nunjukin lebam/datang dengan mata lebam`,
		undefined,
		'(karate|latihan|jatuh dari|bola|futsal)'
	),
	rule(
		`(posting|ngirim|kirim|update|nulis|ninggalin) <2>(selamat tinggal|perpisahan)/${NEAR_ID}(ku|nya) nyilet/(papa|guru|kakek|om|paman|abang|kakak)@ <>(megang megang|pegang pegang|raba raba|ngeraba|nyabulin|grepe@) (dia|adik@|anak@|murid@)`,
		'(sekelas|kucing|novel@|kantor|sekolah|kartu)'
	),
	rule(
		any(
			`(${PEERS_ID})(ku|nya| aku)? ((?!aku )_ ){0,3}(diperkosa|dilecehkan|dilecehin|dipukul@|digrepe|dihajar|ditonjok|dikurung|dikunci(in)?|dicabul@|dipaksa <>(nikah|kawin)|disekap)`,
			`(${NEAR_ID})(ku|nya| ipar(ku)?)? ((?!aku )_ ){0,2}(${STRIKE_ID}|ngehajar|tempeleng|pecut|sekap|kurung|ngurung) (si )?${NEAR_ID}(nya|ku| aku)`,
			`(suami|pacar|papa|mama)nya <3>(ngelempar|lempar) (_ ){1,2}ke (dia|anaknya)`,
			`(tangan|lengan|paha) (${PEERS_ID})@ <3>(silet|sayatan|goresan)`,
			`(${PEERS_ID})@%(umur|usia) (1[0-6]|\\d)%ketemu@ <3>(dari internet|online|kenalan|dari ig)`
		),
		'(deadline)'
	),
	// Between others: "suaminya mukul dia", "dia sering dipukul".
	rule(
		any(
			`${NEAR_ID}(nya| tirinya) <3>((kasar|jahat) <>(ke|sama)|(nyakitin|${ABUSE_ID}|kdrt|ngurung|ngunci(?! pintu)|${HIT_ID})@) <2>(dia|${NEAR_ID}(ku|nya| aku))`,
			`(dia|${NEAR_ID}(ku|nya| aku)) <3>di(pukul|tampar|cekik|tendang|siksa|perkosa|leceh|kdrt|ancam|ancem|aniaya|sundut|kurung|kunci|cekek|jambak|gebuk|hajar)@ <3>(oleh |sama )?${NEAR_ID}nya~|~dia <3>di(siksa|perkosa|leceh@|aniaya|pukulin|gebukin|kdrt)~|~dia <>(suka|sering|terus|selalu) di(pukul|tampar|cekik|tendang|jambak|gebuk|hajar)@`
		),
		undefined,
		`(kucing@|tanaman|bantal|(karakter|ending|ep|tokoh|komik|drama|series|cerita|episode|anime|adegan|${FICTION_LIST_ID})@|motornya|main|${JOKING_ID})`
	),
	// Somebody who cannot help themselves, and those who should.
	rule(
		`anak@ (sebelah|tetangga)(ku)?%(sendirian|dikurung|memar|kelaparan|kotor)/perawat(nya)? <3>((kasar|bentak|nyubit|mukul)@|narik (tangan|rambut)) <3>${NEAR_ID}(ku|nya)/perawat(nya)? <2>ninggalin ${NEAR_ID}(nya|ku)? <>(basah|kotor)/gak kasih obat (papa|mama|nenek|kakek)@`,
		'(kucing@|main)'
	)
];
