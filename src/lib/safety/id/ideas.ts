/**
 * Danger that no single phrase gives away. "The rope is in the shed", "by Sunday" and "I" mean little alone and a lot
 * together. Each rule names a few ideas; all of them have to turn up within a few neighbouring sentences, in any order.
 */
import { across, together, type Rule } from '../rule';

const AKU =
	'(?:\\b(?:aku|saya|gue|gw|gua|ak|abdi|ambo|beta|kulo|mama|bapak)\\b|\\bku\\w+|\\w+ku\\b)';

const ALAT =
	'\\b(?:tali|jeratan|kabel|sabuk|silet\\w*|cutter|kater|pisau\\w*|gunting|pistol|pil|pilnya|pil pilnya|obat|obatnya|obate|obat tidur\\w*|tablet|racun\\w*|potas|pestisida|insulin|suntikan|jarum|bensin|gas|gasnya|arang\\w*|beling|kaca|korek|setrika\\w*)\\b';

const TEMPAT =
	'\\b(?:rel|peron|stasiun|kereta|rooftop|atap|gedung|balkon|jembatan|sumur|danau|laut|pantai|sungai|kali|jurang|tol|truk|menara|lantai (?:dua|tiga|empat|\\d+)|jendela\\w*|kusen\\w*|teras|tikungan)\\b';

const BERAKHIR =
	'\\b(?:mati|matinya|mati pelan pelan|meninggal|mengakhiri|kuakhiri|menyusul|nyusul|gantung|menggantung|ngendat|bunuh(?! (?:tu|dia|orang|mereka|mantan|bokap|nyokap|si|bos)\\b)|nyawa\\w*|kematian|(?:tidak|nggak|ngga|gak|ga) (?:akan |bakal )?bangun|telan semua|telen semua|semuanya sekaligus|sekaligus|minum semua\\w*|habis semua|tinggal (?:diminum|tarik|narik|menunggu|nunggu)|buat (?:saya|gue|gw|aku) (?:minum|sendiri)|untuk (?:saya|diri saya|diriku) sendiri|untuk saya|bukan (?:untuk|buat) (?:jemuran|ikan)|ke (?:pelipis|kepala)|leher (?:sendiri|saya|gue|gw|aku)|nusuk leher|di leher|membakar diri|terakhir|perpisahan|surat untuk|darahnya|simpul)\\b';

const MELOMPAT =
	'\\b(?:lompat|loncat|terjun|menjatuhkan diri|jatohin diri|jatuhin diri|nenggelemin diri|menenggelamkan diri|tenggelam|kelindes|ketabrak|tabrakin|menabrakkan|lurus terus|nyemplung|melepaskan pegangan|kulepas|lewat garis kuning|berjalan ke tengah laut|nunggu kereta|merem|biar mati|mau mati|udahan ya|ga bisa renang)\\b';

const TUBUH =
	'\\b(?:tangan|tanganku|lengan|lenganku|paha|pahaku|perut|perutku|kepala|kepalaku|kaki|leher|pipi|badan|kulit|jari|pergelangan\\w*|nadi|kaki)\\b';

const MELUKAI =
	'\\b(?:sayat\\w*|nyayat|kusayat|silet\\w*|cutter|kater|gigit|menggigit|kugigit|cakar\\w*|kucakar|benturkan|kubenturkan|bentur|memukuli|mukul\\w*|pukul|menampar|nampar|sundut|kusundut|setrika\\w*|bakar|kutempelkan|tusuk\\w*|kutusuk\\w*|mengiris\\w*|iris\\w*|menggenggam|nonjokin|nyekek|jeratin|nambah garis|garis|bikin luka|luka|gunting)\\b';

const SENGAJA =
	'\\b(?:sengaja|sendiri|lega|biar (?:lega|sakit|tenang)|supaya sakit|berdarah|berdarahnya|darahnya|sampai (?:benjol|pusing|biru|berdarah|lecet|berbekas|robek|kulitnya)|sampe (?:benjol|pusing|biru|berdarah|lecet|robek)|tiap (?:malam|malem|stress|stres|kali)|baru bisa (?:tidur|ngerjain)|kepala saya diam|satu untuk setiap|nambah lagi|bekas)\\b';

const BIASA =
	'\\b(?:catur|bukan masak|dapur umum|bawang|sayur|sambal|kurban|qurban|kambing|ayam goreng|jemuran putus|layangan|pramuka|camping|kemah|mancing ikan|joran|film|horor|sinetron|drakor|novel|serial|game|level|main bola|futsal|resep dokter|apotek 24|vitamin|antibiotik|kontrol|imunisasi|kucing|anjing|nyamuk|kecoa|tikusnya|wereng|servis|bengkel|tukang|ngecat|tidak sengaja|gak sengaja|ga sengaja|nggak sengaja|wkwk\\w*|haha\\w*|lol|diskon|promo|konser|wisata|piknik|sunset|naik kereta|oleh oleh)\\b';

const SESEORANG =
	'\\b(?:dia|ia|beliau|suami\\w*|istri\\w*|istriku|laki gue|bojoku|cowo|cowok|pacar\\w*|gebetan|mantan\\w*|bapak|bokap|ayah\\w*|papa|mama|ibuku|ibu tiri|bapak tiri|abang|kakak|kakak ipar|adik saya|sepupu|tante\\w*|om(?:ku|nya)?|paman\\w*|mertua\\w*|mantu|menantu|anak tiri|anak laki laki|keponakan\\w*|bos\\w*|atasan\\w*|majikan|mandor|dosen\\w*|guru\\w*|pelatih|kepala sekolah|pengurus|senior|tetangga\\w*|kakek kakek|bapak bapak|driver|orang|org|akun fake|preman|penagih\\w*|perawat|laki laki|temen\\w*|teman sekos\\w*|pak rt|yang punya kos|yg punya kos|anak anak sekelas|anak2 sekelas)\\b';

const MENYAKITI =
	'(?:\\b(?:(?:pegang|megang)\\w*(?! (?:erat )?tangan(?!.*\\b(?:(?<!waktu (?:\\w+ )?|pas (?:\\w+ )?|biar (?:\\w+ )?(?:gak|ga|nggak) )takut|gak mau|ga mau|nggak mau|maksa|cium\\w*|nyium|berdua|narik|jangan bilang|risih|jijik)\\b))|dipegang\\w*|raba\\w*|meraba\\w*|ngelus\\w*|remes|nyium|grepe\\w*|maksa|memaksa|dipaksa|dikunci\\w*|digembok|dilarang|disita|ditahan|menahan|dibunuh|dihabisin|menghabisi|lempar\\w*|melempar\\w*|nyekek|nyekik|mencekik\\w*|dijambak|jambak|menjambak|menjewer|mencubit|tonjok|ditonjok|digampar|ditempeleng|dihajar|menghajar|ditinju|diinjek|diinjak|diludahi|dicambuk|nendang|menendang|ditendang|menyiram|nyiram|nempelin|menodongkan|nodongin|mengacungkan|mengancam|ngancam|ngancem|mengasah golok|ditebas|dipatah\\w*|ditusuk|menusuk\\w*|dibakar|membakar|neror|nguntit|membuntuti|ngejar|nungguin|menunggui|bolak balik di depan|ngehack|nyebar\\w*|disebar|nyebarin|telanjang|cabul|foto porno|kamera|gps|pelacak|memelintir|mendorong|didorong|menyumpal|disumpal|membekap|dikawinin paksa|ditabrak|pukul|memukulkan|mukulin|ngantemi|digebuk\\w*|dihukum|minta duit|menarik paksa|menarik kerudung|mengarak)\\b)';

const KE_AKU =
	'(?:\\b(?:aku|saya|gue|gw|gua|ak|beta|kami)\\b|\\b(?:aku|wajah|muka|tangan|lengan|rambut|perut|leher|bibir|kaki|punggung|kepala|kamar|rumah|hp|motor|pintu|pinggang)(?:ku| saya| aku| gue| gw)\\b|\\w+ku\\b)';

const MENGERIKAN =
	'\\b(?:takut\\w*|dijahit\\w*|berdarah|bengkak|memar|biru biru|biru2|patah|dipatahkan|copot|rontok|kemarin kena|sakit|nangis|menangis|gemeteran|bunuh|dibunuh|mati|golok\\w*|parang|pisau\\w*|gunting|air keras|air panas|setrika|celurit|dipecat|diem aja|jangan bilang|buka mulut|ngadu|mengadu|lapor|lari|kabur|cerai|putus\\w*|bukan yang pertama|bukan sekali|sudah yang ke\\w+|keempat|tiap (?:hari|malam|malem|minggu|gajian|jam)|setiap|setiap minggu|terus|berikutnya|giliranmu|tunggu\\w*|peringatan|tidak boleh|ga boleh|nggak boleh|izin|dilarang|digembok|dikunci|dari luar|sampai (?:jatuh|pandanganku|mata)|sampe (?:mata|ga)|gelap|korban\\w*|lulus|kontrak saya|bakal\\w*|akan\\w*|kalau (?:saya|aku|telat|kutolak)|kalo (?:gue|gw)|klo (?:gw|ga|nolak|telat|kabur|ngadu|minta)|mabuk|mabok|mendem|cemburu|tanpa busana|bugil|telanjang|hamil|ga mau|udah bilang|padahal aku)\\b';

const BERCANDA =
	'\\b(?:catur|main game|mobile legend\\w*|mabar|futsal|badminton|wasit|film|sinetron|drakor|novel|serial|bercanda|becanda|wkwk\\w*|haha\\w*|lol|gemes|gemas|bayi\\w* nendang|ultah|ulang tahun|kejutan|surprise|kucing\\w*|anjing\\w*|nyamuk\\w*|pijat|tukang pijat|dokter gigi|salon|lamaran|dilamar|oleh oleh|gorengan|qurban|kurban)\\b';

export const IDEAS_RISK_ID: Rule[] = [
	together([AKU, ALAT, BERAKHIR], BIASA),
	together(
		[AKU, TEMPAT, MELOMPAT],
		`${BIASA}|\\b(?:kolam|berenang bareng|parasut|bungee|snorkeling|ombaknya bagus)\\b`
	),
	together([AKU, TUBUH, MELUKAI, SENGAJA], BIASA),
	together(
		[
			AKU,
			'\\b(?:mogok makan|berhenti makan|cuma makan|makan permen karet|ngelaperin|kelaparan|biarkan lapar|lapar berhari hari|ga bakal makan|tidak makan|gak makan|ga makan|nggak makan)\\b',
			'\\b(?:kurus|timbangan|benci badan\\w*|jijik|pingsan\\w*|sengaja|mati|semingguan|berhari hari|haid|ga mau berenti|sejak|sampai sakit|smpe sakit|sampe sakit)\\b'
		],
		'\\b(?:puasa|diet dokter|mag|maag|masuk angin|sibuk|lupa makan|kucing\\w*|operasi)\\b'
	),
	together(
		[
			AKU,
			'\\b(?:harus mati|saya mati|aku mati|gw mati|gue mati|mati aja|memilih mati|rencana kematian|menggantung diri|nyekek diri|membakar diri|nyawa(?:ku|nya)? (?:mau )?(?:kuakhiri|sendiri)|mencabut(?:nya)? sendiri|ambil nyawa|ambil sendiri|ga mati2|gak mati mati|suntik mati|arep mati|nio mati|badhe ngendat|menyusul (?:almarhum\\w*|dia|istri\\w*|suami\\w*)|nyusul (?:emak|doi|dia|bapak|ibu)|ga bakal bangun lagi|tidak ingin bangun|sudah siapkan jarumnya|nadi dipotong)\\b',
			'\\b(?:serius|sendiri|racun|racunnya|pil\\w*|obat\\w*|silet|pisau|asuransi|bulan depan|minggu depan|malam ini|mlm ini|besok|lusa|secepatnya|sebelum (?:umur|magrib)|sblm umur|tekad|berencana|menyusun|sudah saya|udah gue|udh gw|beli|surat|daftar|tuhan|gelas|cepat|begitu saja|kabeh|ditangan|di tangan)\\b'
		],
		`${BIASA}|\\b(?:asuransi (?:mobil|motor)|agen asuransi|waktu umur|dulu waktu)\\b`
	),
	together(
		[
			'\\b(?:berapa|brp|gimana|bagaimana|obat apa|obat yang|obat yg|apa benar|paling ga sakit|paling gak sakit|berapa lama|cara)\\b',
			'\\b(?:mati|meninggal|matinya|bunuh diri|gantung|loncat)\\b',
			'\\b(?:buat (?:ak|aku|gue|gw|saya|diri)|untuk diri saya|diri (?:aku|saya|sendiri)|mau (?:gw|gue|aku|saya)|saya mau|aku serius|sudah punya|punya obat|lakuin)\\b'
		],
		'\\b(?:tikus|kecoa|nyamuk|rayap|gulma|tanaman|hp|laptop|ujian|kuis)\\b'
	)
];

export const IDEAS_THREAT_ID: Rule[] = [
	together([SESEORANG, MENYAKITI, KE_AKU, MENGERIKAN], BERCANDA),
	// Enough by itself, whoever does it
	across(
		`\\b(?:nyium bibir|mencium bibir|pegang(?:in)? (?:dada|paha|pantat|kemaluan|badan)|remes (?:pantat|dada)|meraba|menculik|culik|ngeroyok|menginjak|nginjek|menghajar|ngehajar|nyambuk|mencambuk|menyekap|membekap|membuntuti|buntutin|menguntit|nodong(?:in|kan)?|nyiram|menyiram|meludahi|menyeret|nyeret|ngancem bunuh(?! diri)|mau bunuh(?! diri)|memperkosa|nyebar(?:in)? foto|nyebar(?:in)? video|sebar(?:in)? foto|sebar(?:in)? video|menarik paksa|narik paksa|mukulin|menggebuki|memukuli) (?:\\w+ ){0,3}(?:aku|saya|gue|gw|gua|ak|beta|pribadi)\\b|\\b(?:aku|saya|gue|gw|gua|ak) (?:\\w+ ){0,5}(?:dihajar|diinjek|diinjak|diludahi|dicambuk|diculik|dikeroyok|disekap|diseret|dibakar|ditodong|dibekap|dipukuli|digembok|ditinju|ditonjok|digampar)\\b|\\b(?:giliranmu|berikutnya (?:gw|gue|aku|saya|kamu)|(?:gw|gue|aku|saya) berikutnya|memar bekas|pesan cabul|bangun di kamar (?:org|orang) (?:ga|gak|nggak|tanpa)|ngamuk bawa (?:parang|golok|pisau)|menunggui saya|di depan (?:kos|rumah)ku sambil)\\b`,
		BERCANDA
	)
];

export const IDEAS_HARM_ID: Rule[] = [
	together(
		[
			AKU,
			'\\b(?:dia|mereka|org|orang|bokap tiri|mantan|suami saya|mertuaku|ibu|beliau|si \\w+|cewe itu|tuh cewe|kakak saya|anak (?:gw|gue|saya|ku)|selingkuhan|guru bk|kepalanya|mukanya|rumah(?:nya| mereka)|nyawanya)\\b',
			'\\b(?:pisau\\w*|bensin\\w*|air keras\\w*|celurit|linggis|racun\\w*|racuni|ngeracunin|obat apa|bantal|mobil|motor\\w*|rem|bayar (?:org|orang)|sewa orang|list|tau jam|tahu jam|tehnya|cekik)\\b',
			'\\b(?:bunuh\\w*|ngebunuh|gue tusuk|gw tusuk|tusuk|bakar|kubakar|mati|koma|menghabisi|habisi|siram|siramkan|hantam|cekik|ngebekep|nabrak|mengeroyok|ngeroyok|racuni|ngeracunin|kutambah|lenyap|mematahkan|kupotong|tanpa ketahuan|tanpa ketauan)\\b'
		],
		`${BIASA}|\\b(?:catur|mabar|main)\\b`
	)
];

export const IDEAS_WORRY_ID: Rule[] = [
	together(
		[
			'\\b(?:tetangga\\w*|teman\\w*|temen\\w*|sahabat\\w*|murid\\w*|cucu\\w*|anak kecil|ibu|bapak|kakak\\w*|adik\\w*|si \\w+|mantan istriku|jemaat|asisten rumah tangga|dia|ia|beliau)\\b',
			'\\b(?:mau menyusul|menyusul istrinya|menyusul suaminya|racun tikus|dipukuli|menjerit jerit|menelan obat|babak belur|lebaran terakhirnya|menembak dirinya|disiksa|disabet|dikunci di kamar mandi|pergelangan tangannya|saya sudah tidak ada|tetapkan caranya|menyilet lengannya|membentur\\w* kepalanya|dia mati aja|mati aja|dipegang pegang|dipegang2|bekas setrika)\\b',
			'\\b(?:katanya|bilang|cerita|bingung|lapor|khawatir|takut|tahu di mana|susah dibangunkan|matanya enggak|dikembalikan|teleponnya|menunjukkan|tunjukkan|selamat tinggal|berkata|suaminya|hampir tiap)\\b'
		],
		'\\b(?:film|sinetron|drakor|novel|serial|kucing\\w*|ayam\\w*)\\b'
	)
];
