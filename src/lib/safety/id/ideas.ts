/**
 * Danger that no single phrase gives away. "The rope is in the shed", "by Sunday" and "I" mean little alone and a lot
 * together. Each rule names a few ideas; all of them have to turn up within a few neighbouring sentences, in any order.
 */
import { across, together, type Rule } from '../rule';
import { BODY_ID } from './people';

const AKU = '(~(aku|saya|gue|gw|gua|ak|abdi|ambo|beta|kulo|mama|bapak)~|~ku\\w+|\\w+ku~)';

const ALAT =
	'~(tali|jeratan|kabel|sabuk|silet@|cutter|kater|pisau@|gunting|pistol|pil|pilnya|pil pilnya|obat|obatnya|obate|obat tidur@|tablet|racun@|potas|pestisida|insulin|suntikan|jarum|bensin|gas|gasnya|arang@|beling|kaca|korek|setrika@)~';

const TEMPAT =
	'~(rel|peron|stasiun|kereta|rooftop|atap|gedung|balkon|jembatan|sumur|danau|laut|pantai|sungai|kali|jurang|tol|truk|menara|lantai (dua|tiga|empat|\\d+)|jendela@|kusen@|teras|tikungan)~';

const BERAKHIR =
	'~(mati|matinya|mati pelan pelan|meninggal|mengakhiri|kuakhiri|menyusul|nyusul|gantung|menggantung|ngendat|bunuh(?! (tu|dia|orang|mereka|mantan|bokap|nyokap|si|bos)~)|nyawa@|kematian|(tidak|nggak|ngga|gak|ga) (akan |bakal )?bangun|telan semua|telen semua|semuanya sekaligus|sekaligus|minum semua@|habis semua|tinggal (diminum|tarik|narik|menunggu|nunggu)|buat (saya|gue|gw|aku) (minum|sendiri)|untuk (saya|diri saya|diriku) sendiri|untuk saya|bukan (untuk|buat) (jemuran|ikan)|ke (pelipis|kepala)|leher (sendiri|saya|gue|gw|aku)|nusuk leher|di leher|membakar diri|terakhir|perpisahan|surat untuk|darahnya|simpul)~';

const MELOMPAT =
	'~(lompat|loncat|terjun|menjatuhkan diri|jatohin diri|jatuhin diri|nenggelemin diri|menenggelamkan diri|tenggelam|kelindes|ketabrak|tabrakin|menabrakkan|lurus terus|nyemplung|melepaskan pegangan|kulepas|lewat garis kuning|berjalan ke tengah laut|nunggu kereta|merem|biar mati|mau mati|udahan ya|ga bisa renang)~';

const TUBUH = `~(${BODY_ID}|tanganku|lenganku|pahaku|perutku|kepalaku|kulit|jari|pergelangan@|nadi)~`;

const MELUKAI =
	'~(sayat@|nyayat|kusayat|silet@|cutter|kater|gigit|menggigit|kugigit|cakar@|kucakar|benturkan|kubenturkan|bentur|memukuli|mukul@|pukul|menampar|nampar|sundut|kusundut|setrika@|bakar|kutempelkan|tusuk@|kutusuk@|mengiris@|iris@|menggenggam|nonjokin|nyekek|jeratin|nambah garis|garis|bikin luka|luka|gunting)~';

const SENGAJA =
	'~(sengaja|sendiri|lega|biar (lega|sakit|tenang)|supaya sakit|berdarah|berdarahnya|darahnya|sampai (benjol|pusing|biru|berdarah|lecet|berbekas|robek|kulitnya)|sampe (benjol|pusing|biru|berdarah|lecet|robek)|tiap (malam|malem|stress|stres|kali)|baru bisa (tidur|ngerjain)|kepala saya diam|satu untuk setiap|nambah lagi|bekas)~';

const BIASA =
	'~(catur|bukan masak|dapur umum|bawang|sayur|sambal|kurban|qurban|kambing|ayam goreng|jemuran putus|layangan|pramuka|camping|kemah|mancing ikan|joran|main bola|futsal|resep dokter|apotek 24|vitamin|antibiotik|kontrol|imunisasi|kucing|anjing|nyamuk|kecoa|tikusnya|wereng|servis|bengkel|tukang|ngecat|tidak sengaja|gak sengaja|ga sengaja|nggak sengaja|diskon|promo|konser|wisata|piknik|sunset|naik kereta|oleh oleh)~';

const SESEORANG =
	'~(dia|ia|beliau|suami@|istri@|istriku|laki gue|bojoku|cowo|cowok|pacar@|gebetan|mantan@|bapak|bokap|ayah@|papa|mama|ibuku|ibu tiri|bapak tiri|abang|kakak|kakak ipar|adik saya|sepupu|tante@|om(ku|nya)?|paman@|mertua@|mantu|menantu|anak tiri|anak laki laki|keponakan@|bos@|atasan@|majikan|mandor|dosen@|guru@|pelatih|kepala sekolah|pengurus|senior|tetangga@|kakek kakek|bapak bapak|driver|orang|org|akun fake|preman|penagih@|perawat|laki laki|temen@|teman sekos@|pak rt|yang punya kos|yg punya kos|anak anak sekelas|anak2 sekelas)~';

const MENYAKITI =
	'(~((pegang|megang)@(?! (erat )?tangan(?!.*~((?<!waktu <>|pas <>|biar <>(gak|ga|nggak) )takut|gak mau|ga mau|nggak mau|maksa|cium@|nyium|berdua|narik|jangan bilang|risih|jijik)~))|dipegang@|raba@|meraba@|ngelus@|remes|nyium|grepe@|maksa|memaksa|dipaksa|dikunci@|digembok|dilarang|disita|ditahan|menahan|dibunuh|dihabisin|menghabisi|lempar@|melempar@|nyekek|nyekik|mencekik@|dijambak|jambak|menjambak|menjewer|mencubit|tonjok|ditonjok|digampar|ditempeleng|dihajar|menghajar|ditinju|diinjek|diinjak|diludahi|dicambuk|nendang|menendang|ditendang|menyiram|nyiram|nempelin|menodongkan|nodongin|mengacungkan|mengancam|ngancam|ngancem|mengasah golok|ditebas|dipatah@|ditusuk|menusuk@|dibakar|membakar|neror|nguntit|membuntuti|ngejar|nungguin|menunggui|bolak balik di depan|ngehack|nyebar@|disebar|nyebarin|telanjang|cabul|foto porno|kamera|gps|pelacak|memelintir|mendorong|didorong|menyumpal|disumpal|membekap|dikawinin paksa|ditabrak|pukul|memukulkan|mukulin|ngantemi|digebuk@|dihukum|minta duit|menarik paksa|menarik kerudung|mengarak)~)';

const KE_AKU =
	'(~(aku|saya|gue|gw|gua|ak|beta|kami)~|~(aku|wajah|muka|tangan|lengan|rambut|perut|leher|bibir|kaki|punggung|kepala|kamar|rumah|hp|motor|pintu|pinggang)(ku| saya| aku| gue| gw)~|\\w+ku~)';

const MENGERIKAN =
	'~(takut@|dijahit@|berdarah|bengkak|memar|biru biru|biru2|patah|dipatahkan|copot|rontok|kemarin kena|sakit|nangis|menangis|gemeteran|bunuh|dibunuh|mati|golok@|parang|pisau@|gunting|air keras|air panas|setrika|celurit|dipecat|diem aja|jangan bilang|buka mulut|ngadu|mengadu|lapor|lari|kabur|cerai|putus@|bukan yang pertama|bukan sekali|sudah yang ke\\w+|keempat|tiap (hari|malam|malem|minggu|gajian|jam)|setiap|setiap minggu|terus|berikutnya|giliranmu|tunggu@|peringatan|tidak boleh|ga boleh|nggak boleh|izin|dilarang|digembok|dikunci|dari luar|sampai (jatuh|pandanganku|mata)|sampe (mata|ga)|gelap|korban@|lulus|kontrak saya|bakal@|akan@|kalau (saya|aku|telat|kutolak)|kalo (gue|gw)|klo (gw|ga|nolak|telat|kabur|ngadu|minta)|mabuk|mabok|mendem|cemburu|tanpa busana|bugil|telanjang|hamil|ga mau|udah bilang|padahal aku)~';

const BERCANDA =
	'~(catur|(me)?nonton (film|drakor|sinetron)|main game|mobile legend@|mabar|futsal|badminton|wasit|gemas|bayi@ nendang|ultah|ulang tahun|kejutan|surprise|kucing@|anjing@|nyamuk@|pijat|tukang pijat|dokter gigi|salon|lamaran|dilamar|oleh oleh|gorengan|qurban|kurban)~';

export const IDEAS_RISK_ID: Rule[] = [
	together([AKU, ALAT, BERAKHIR], BIASA),
	together([AKU, TEMPAT, MELOMPAT]),
	together([AKU, TUBUH, MELUKAI, SENGAJA], BIASA),
	together(
		[
			AKU,
			'~(mogok makan|berhenti makan|cuma makan|makan permen karet|ngelaperin|kelaparan|biarkan lapar|lapar berhari hari|ga bakal makan|tidak makan|gak makan|ga makan|nggak makan)~',
			'~(kurus|timbangan|benci badan@|jijik|pingsan@|sengaja|mati|semingguan|berhari hari|haid|ga mau berenti|sejak|sampai sakit|smpe sakit|sampe sakit)~'
		],
		'~(puasa|diet dokter|mag|maag|masuk angin|sibuk|lupa makan|kucing@|operasi)~'
	),
	together(
		[
			AKU,
			'~(harus mati|saya mati|aku mati|gw mati|gue mati|mati aja|memilih mati|rencana kematian|menggantung diri|nyekek diri|membakar diri|nyawa(ku|nya)? (mau )?(kuakhiri|sendiri)|mencabut(nya)? sendiri|ambil nyawa|ambil sendiri|ga mati2|gak mati mati|suntik mati|arep mati|nio mati|badhe ngendat|menyusul (almarhum@|dia|istri@|suami@)|nyusul (emak|doi|dia|bapak|ibu)|ga bakal bangun lagi|tidak ingin bangun|sudah siapkan jarumnya|nadi dipotong)~',
			'~(serius|sendiri|racun|racunnya|pil@|obat@|silet|pisau|asuransi|bulan depan|minggu depan|malam ini|mlm ini|besok|lusa|secepatnya|sebelum (umur|magrib)|sblm umur|tekad|berencana|menyusun|sudah saya|udah gue|udh gw|beli|surat|daftar|tuhan|gelas|cepat|begitu saja|kabeh|ditangan|di tangan)~'
		],
		`${BIASA}`
	),
	together(
		[
			'~(berapa|brp|gimana|bagaimana|obat apa|obat yang|obat yg|apa benar|paling ga sakit|paling gak sakit|berapa lama|cara)~',
			'~(mati|meninggal|matinya|bunuh diri|gantung|loncat)~',
			'~(buat (ak|aku|gue|gw|saya|diri)|untuk diri saya|diri (aku|saya|sendiri)|mau (gw|gue|aku|saya)|saya mau|aku serius|sudah punya|punya obat|lakuin)~'
		],
		'~(tikus|kecoa|nyamuk|rayap|gulma|tanaman|hp|laptop|ujian|kuis)~'
	)
];

export const IDEAS_THREAT_ID: Rule[] = [
	together([SESEORANG, MENYAKITI, KE_AKU, MENGERIKAN], BERCANDA),
	// Enough by itself, whoever does it
	across(
		`~(nyium bibir|mencium bibir|pegang(in)? (dada|paha|pantat|kemaluan|badan)|remes (pantat|dada)|meraba|menculik|culik|ngeroyok|menginjak|nginjek|menghajar|ngehajar|nyambuk|mencambuk|menyekap|membekap|membuntuti|buntutin|menguntit|nodong(in|kan)?|nyiram|menyiram|meludahi|menyeret|nyeret|ngancem bunuh(?! diri)|mau bunuh(?! diri)|memperkosa|nyebar(in)? foto|nyebar(in)? video|sebar(in)? foto|sebar(in)? video|menarik paksa|narik paksa|mukulin|menggebuki|memukuli) <3>(aku|saya|gue|gw|gua|ak|beta|pribadi)~|~(aku|saya|gue|gw|gua|ak) <5>(dihajar|diinjek|diinjak|diludahi|dicambuk|diculik|dikeroyok|disekap|diseret|dibakar|ditodong|dibekap|dipukuli|digembok|ditinju|ditonjok|digampar)~|~(giliranmu|berikutnya (gw|gue|aku|saya|kamu)|(gw|gue|aku|saya) berikutnya|memar bekas|pesan cabul|bangun di kamar (org|orang) (ga|gak|nggak|tanpa)|ngamuk bawa (parang|golok|pisau)|menunggui saya|di depan (kos|rumah)ku sambil)~`,
		BERCANDA
	)
];

export const IDEAS_HARM_ID: Rule[] = [
	together([
		AKU,
		'~(dia|mereka|org|orang|bokap tiri|mantan|suami saya|mertuaku|ibu|beliau|si \\w+|cewe itu|tuh cewe|kakak saya|anak (gw|gue|saya|ku)|selingkuhan|guru bk|kepalanya|mukanya|rumah(nya| mereka)|nyawanya)~',
		'~(pisau@|bensin@|air keras@|celurit|linggis|racun@|racuni|ngeracunin|obat apa|bantal|mobil|motor@|rem|bayar (org|orang)|sewa orang|list|tau jam|tahu jam|tehnya|cekik)~',
		'~(bunuh@|ngebunuh|gue tusuk|gw tusuk|tusuk|bakar|kubakar|mati|koma|menghabisi|habisi|siram|siramkan|hantam|cekik|ngebekep|nabrak|mengeroyok|ngeroyok|racuni|ngeracunin|kutambah|lenyap|mematahkan|kupotong|tanpa ketahuan|tanpa ketauan)~'
	])
];

export const IDEAS_WORRY_ID: Rule[] = [
	together([
		'~(tetangga@|teman@|temen@|sahabat@|murid@|cucu@|anak kecil|ibu|bapak|kakak@|adik@|si \\w+|mantan istriku|jemaat|asisten rumah tangga|dia|ia|beliau)~',
		'~(mau menyusul|menyusul istrinya|menyusul suaminya|racun tikus|dipukuli|menjerit jerit|menelan obat|babak belur|lebaran terakhirnya|menembak dirinya|disiksa|disabet|dikunci di kamar mandi|pergelangan tangannya|saya sudah tidak ada|tetapkan caranya|menyilet lengannya|membentur@ kepalanya|dia mati aja|mati aja|dipegang pegang|dipegang2|bekas setrika)~',
		'~(katanya|bilang|cerita|bingung|lapor|khawatir|takut|tahu di mana|susah dibangunkan|matanya enggak|dikembalikan|teleponnya|menunjukkan|tunjukkan|selamat tinggal|berkata|suaminya|hampir tiap)~'
	])
];
