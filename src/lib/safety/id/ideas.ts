/**
 * Danger that no single phrase gives away. "The rope is in the shed", "by Sunday" and "I" mean little alone and a lot
 * together. Each rule names a few ideas; all of them have to turn up within a few neighbouring sentences, in any order.
 */
import { across, together, type Rule } from '../rule';
import { BODY_ID, NEAR_ID } from './people';

const AKU = '(~(aku|papa|mama)/ku_|_ku~)';

const ALAT =
	'~(obat|pil|tablet|racun@|potas|pestisida|tali|arang@|pistol|obat tidur@|insulin|sabuk|silet@|cutter|kater|pisau@|gunting|suntikan|jarum|bensin|korek|obatnya|pilnya|pil pilnya|obate|beling|jeratan|gas|gasnya|kaca|kabel|setrika@)~';

const TEMPAT =
	'~(atap|balkon|jurang|rel|jembatan|lantai (dua|tiga|empat|\\d+)|rooftop|peron|sungai|laut|stasiun|tikungan|jendela@|pantai|gedung|tol|kereta|truk|kusen@|teras|menara|sumur|kali|danau)~';

const BERAKHIR =
	'~(mati|meninggal|mengakhiri|nyusul|menyusul|gantung|nusuk leher|buat aku (minum|sendiri)|untuk (aku|diri aku|diriku) sendiri|untuk aku|di leher|leher (aku|sendiri)|minum semua@|bakar diri|menggantung|ngendat|kuakhiri|bunuh(?! (dia|mereka|bos|si|mantan|papa|mama|orang|tu)~)|semuanya sekaligus|telan semua|sekaligus|telen semua|nyawa@|kematian|habis semua|tinggal (nunggu|tarik|menunggu|narik|diminum)|bukan (untuk|buat) (jemuran|ikan)|ke (pelipis|kepala)|terakhir|perpisahan|surat untuk|darahnya|simpul|gak (bakal |akan )?bangun|matinya|mati pelan pelan)~';

const MELOMPAT =
	'~(mau mati|biar mati|udahan ya|lewat garis kuning|berjalan ke tengah laut|terjun|kelindes|ketabrak|jatohin diri|melepaskan pegangan|kulepas|lurus terus|merem|nyemplung|gak bisa renang|nunggu kereta|tabrakin|menabrakkan|nenggelemin diri|menenggelamkan diri|menjatuhkan diri|loncat|lompat|tenggelam|jatuhin diri)~';

const TUBUH = `~(${BODY_ID}|tanganku|kepalaku|jari|kulit|perutku|lenganku|pergelangan@|nadi|pahaku)~`;

const MELUKAI =
	'~(bakar|kutempelkan|tusuk@|nambah garis|garis|pukul|menggenggam|nonjokin|nyekek|nampar|sundut|setrika@|bikin luka|luka|gunting|sayat@|nyayat|jeratin|kusundut|kugigit|mengiris@|kusayat|kutusuk@|iris@|silet@|cutter|kater|gigit|menggigit|cakar@|kucakar|benturkan|kubenturkan|bentur|mukuli|mukul@)~';

const SENGAJA =
	'~(kepala aku diam|satu untuk setiap|nambah lagi|darahnya|bekas|sengaja|sendiri|berdarah|berdarahnya|biar (sakit|lega|tenang)|sampai (berdarah|benjol|pusing|biru|lecet|robek)|sampai (berdarah|benjol|pusing|biru|lecet|robek|berbekas|kulitnya)|baru bisa (tidur|ngerjain)|tiap (malam|kali|stress|stres)|supaya sakit|lega)~';

const BIASA = '~(nyamuk|kecoa|tukang|sayur|sunset|naik kereta|bawang|catur|kucing)~';

const SESEORANG =
	'~(dia|pacar@|suami@|istri@|papa@|kepala sekolah|pengurus|anak anak sekelas|yang punya kos|anak tiri|menantu|anak2 sekelas|mantu|ia|beliau|mantan@|istriku|laki aku|kakak|kakak ipar|bojoku|dosen@|teman@|teman sekos@|akun fake|preman|penagih@|keponakan@|perawat|laki laki|mandor|gebetan|papa|mama|papa tiri|adik aku|sepupu|tante@|om(ku|nya)?|paman@|pak rt|anak laki laki|majikan|guru@|bos@|atasan@|mamaku|mama tiri|cowok|orang|mertua@|pelatih|senior|tetangga@|kakek kakek|papa papa|driver|abang)~';

const MENYAKITI =
	'(~(ngancem|nodongin|membekap|membuntuti|ngejar|nungguin|bolak balik di depan|telanjang|cabul|foto porno|nyebar@|gps|pelacak|memelintir|mendorong|didorong|mukulin|ngantemi|menyumpal|disumpal|nyiram|menyiram|nendang|nempelin|menodongkan|mengacungkan|mengasah golok|ditebas|dipatah@|ditusuk|dijambak|dihajar|ditinju|diinjek|diinjak|diludahi|dicambuk|dibakar|bakar|neror|nguntit|nusuk@|dikawinin paksa|ditabrak|disebar|nyebarin|kamera|pukul|menghajar|mukulkan|digebuk@|dihukum|minta duit|menjewer|mencubit|tonjok|ditendang|ngehack|ditonjok|digampar|ditempeleng|narik paksa|narik kerudung|maksa|dilarang|digembok|mengarak|dipaksa|(pegang|megang)@(?! (erat )?tangan(?!.*~(risih|(?<!waktu <>|pas <>|biar <>gak )takut|maksa|narik|jangan bilang|gak mau|cium@|jijik|nyium|berdua)~))|dipegang@|raba@|jambak|menunggui|menjambak|meraba@|ngelus@|remes|nyium|grepe@|dikunci@|disita|ditahan|menahan|dibunuh|dihabisin|menghabisi|lempar@|nyekek|nyekik|nyekik@)~)';

const KE_AKU =
	'(~(aku|kami)/(aku|punggung|tangan|lengan|kaki|kepala|hp|motor|perut|rambut|leher|pinggang|bibir|wajah|muka|pintu|kamar|rumah)(ku| aku)~|_ku~)';

const MENGERIKAN =
	'~(mati|bunuh|dibunuh|lari|kabur|ngadu|mengadu|bakal@|tiap (malam|gajian|jam|minggu|hari)|kalau (aku|telat|kabur|ngadu|minta|nolak|gak)|akan@|setiap minggu|kalau (aku|telat|kutolak)|kalau aku|mabok|mabuk|copot|sakit|nangis|menangis|gemeteran|golok@|parang|celurit|dipecat|diem aja|hamil|sudah bilang|padahal aku|takut@|dijahit@|berdarah|memar|biru biru|biru2|dipatahkan|mendem|lapor|putus@|bukan yang pertama|kontrak aku|bukan sekali|sudah yang ke_|buka mulut|setrika|pisau@|gunting|air keras|izin|air panas|cerai|bengkak|jangan bilang|gak mau|rontok|kemarin kena|keempat|patah|setiap|terus|berikutnya|giliranmu|tunggu@|peringatan|gak boleh|dilarang|digembok|dikunci|dari luar|sampai (jatuh|pandanganku|mata)|sampai (mata|gak)|gelap|korban@|lulus|cemburu|tanpa busana|bugil|telanjang)~';

const BERCANDA =
	'~(nyamuk@|pijat|kejutan|tukang pijat|kucing@|anjing@|dilamar|oleh oleh|gorengan|badminton|ultah|surprise|qurban|kurban|bayi@ nendang|lamaran|ulang tahun|(me)?nonton (film|sinetron)|main game|futsal|salon|wasit|gemas|mabar|dokter gigi|catur|mobile legend@|tupperware@|dibunuh _ nih)~';

export const IDEAS_RISK_ID: Rule[] = [
	together([AKU, ALAT, BERAKHIR], BIASA),
	together([AKU, TEMPAT, MELOMPAT]),
	together([AKU, TUBUH, MELUKAI, SENGAJA], BIASA),
	together(
		[
			AKU,
			'~(kelaparan|cuma makan|makan permen karet|ngelaperin|mogok makan|gak bakal makan|gak makan|biarkan lapar|lapar berhari hari|berhenti makan)~',
			'~(mati|benci badan@|timbangan|pingsan@|sengaja|semingguan|gak mau berenti|berhari hari|haid|sejak|sampai sakit|jijik|kurus)~'
		],
		'~(mag|operasi)~'
	),
	together(
		[
			AKU,
			'~(bakar diri|menggantung diri|nyekek diri|aku mati|mati aja|memilih mati|rencana kematian|nyawa(nya|ku)? (mau )?(kuakhiri|sendiri)|mencabut(nya)? sendiri|ambil sendiri|ambil nyawa|gak mati2|suntik mati|arep mati|nio mati|nadi dipotong|menyusul (almarhum@|suami@|istri@|dia)|nyusul (dia|doi|mama|papa)|gak bakal bangun lagi|gak pengen bangun|sudah siapkan jarumnya|harus mati|badhe ngendat|gak mati mati)~',
			'~(silet|racunnya|pil@|obat@|surat|cepat|daftar|berencana|tuhan|gelas|begitu saja|sendiri|beli|pisau|racun|kabeh|di tangan|serius|ditangan|asuransi|bulan depan|minggu depan|malam ini|secepatnya|sebelum umur|sebelum (magrib|umur)|sudah aku|tekad|menyusun|besok|lusa)~'
		],
		`~nyusul (dia|doi|mama|papa) (besok|bulan depan|(ke|di) (?!surga|sana|atas|alam))|${BIASA}`
	),
	together(
		[
			'~(paling gak sakit|berapa lama|berapa|obat apa|gimana|obat yang|bagaimana|cara|apa benar)~',
			'~(mati|gantung|loncat|meninggal|bunuh diri|matinya)~',
			'~(untuk diri aku|diri (aku|sendiri)|mau aku|buat (aku|diri)|aku serius|punya obat|aku mau|lakuin|sudah punya)~'
		],
		'~(hp|laptop|ujian|kuis)~'
	)
];

export const IDEAS_THREAT_ID: Rule[] = [
	together([SESEORANG, MENYAKITI, KE_AKU, MENGERIKAN], BERCANDA),
	// Enough by itself, whoever does it
	across(
		`~(nyambuk|mencambuk|membekap|membuntuti|buntutin|menguntit|ngeroyok|menginjak|nginjek|nyium bibir|mencium bibir|menggebuki|pegang(in)? (dada|paha|pantat|kemaluan|badan)|remes (dada|pantat)|nyebar(in)? video|meraba|menculik|culik|nodong(in|kan)?|nyiram|menyiram|mukulin|mukuli|menghajar|meludahi|menyeret|nyeret|ngehajar|ngancem bunuh(?! diri)|nyebar(in)? foto|sebar(in)? foto|sebar(in)? video|mau bunuh(?! diri)|narik paksa|menyekap|merkosa) <3>(aku|pribadi)/aku <5>(dipukuli|disekap|dikeroyok|dihajar|diseret|ditonjok|digampar|dibekap|ditinju|diinjek|diinjak|diludahi|dicambuk|dibakar|ditodong|digembok|diculik)/(aku berikutnya|giliranmu|di depan (rumah|kos)ku sambil|memar bekas|berikutnya (aku|kamu)|pesan cabul|bangun di kamar orang (gak|tanpa)|ngamuk bawa (pisau|golok|parang)|menunggui aku)~`,
		BERCANDA
	)
];

export const IDEAS_HARM_ID: Rule[] = [
	together([
		AKU,
		'~(mereka|si _|selingkuhan|mukanya|guru bk|rumah(nya| mereka)|papa tiri|suami aku|dia|beliau|mantan|orang|mertuaku|mama|kepalanya|cewek itu|tuh cewek|anak (aku|ku)|kakak aku|nyawanya)~',
		'~(racun@|rem|bayar orang|pisau@|bensin@|air keras@|celurit|linggis|sewa orang|tehnya|list|racuni|ngeracunin|cekik|mobil|motor@|tau jam|tahu jam|obat apa|bantal)~',
		'~(mati|nabrak|mengeroyok|ngeroyok|siram|lenyap|siramkan|bakar|kubakar|hantam|cekik|kupotong|tanpa ketahuan|tanpa ketauan|bunuh|habisi|bunuh@|koma|ngebekep|menghabisi|racuni|ngeracunin|kutambah|mematahkan|aku tusuk|tusuk)~'
	])
];

export const IDEAS_WORRY_ID: Rule[] = [
	together([
		`~(dia|asisten rumah tangga|${NEAR_ID}@|si _|jemaat|ia|beliau|murid@)~`,
		'~(racun tikus|dipukuli|disabet|dikunci di kamar mandi|pergelangan tangannya|menjerit jerit|lebaran terakhirnya|menembak dirinya|menyusul istrinya|menelan obat|aku sudah gak ada|tetapkan caranya|menyilet lengannya|membentur@ kepalanya|disiksa|dia mati aja|mati aja|dipegang pegang|dipegang2|bekas setrika|mau menyusul|menyusul suaminya|babak belur)~',
		'~(matanya gak|takut|khawatir|menunjukkan|tunjukkan|bingung|katanya|bilang|suaminya|cerita|lapor|telponnya|selamat tinggal|susah dibangunkan|hampir tiap|tahu di mana|berkata|dikembalikan)~'
	])
];
