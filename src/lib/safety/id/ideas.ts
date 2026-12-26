/**
 * Danger that no single phrase gives away. "The rope is in the shed", "by Sunday" and "I" mean little alone and a lot
 * together. Each rule names a few ideas; all of them have to turn up within a few neighbouring sentences, in any order.
 */
import { across, together, type Rule } from '../rule';
import { BODY_ID, NEAR_ID } from './people';

const AKU = '(~(aku|saya|gue|gw|gua|ak|abdi|ambo|beta|kulo|mama|bapak)/ku_|_ku~)';

const ALAT =
	'~(obat|pil|tablet|racun@|potas|pestisida|obate|beling|jeratan|obat tidur@|insulin|sabuk|silet@|cutter|kater|pisau@|gunting|suntikan|jarum|bensin|gas|gasnya|kaca|korek|kabel|setrika@|tali|arang@|pistol|obatnya|pilnya|pil pilnya)~';

const TEMPAT =
	'~(atap|balkon|jurang|rel|jembatan|lantai (dua|tiga|empat|\\d+)|rooftop|peron|stasiun|kusen@|teras|tikungan|jendela@|pantai|gedung|tol|kali|kereta|truk|menara|sungai|laut|sumur|danau)~';

const BERAKHIR =
	'~(mati|meninggal|mengakhiri|nyusul|menyusul|gantung|menggantung|ngendat|kuakhiri|bunuh(?! (dia|mereka|bos|si|mantan|orang|tu|bokap|nyokap)~)|nyawa@|kematian|telen semua|semuanya sekaligus|telan semua|sekaligus|habis semua|tinggal (nunggu|tarik|menunggu|narik|diminum)|bukan (untuk|buat) (jemuran|ikan)|ke (pelipis|kepala)|leher (aku|saya|gue|gw|sendiri)|nusuk leher|buat (saya|aku|gue|gw) (minum|sendiri)|untuk (saya|diri saya|diriku) sendiri|untuk saya|di leher|minum semua@|membakar diri|terakhir|perpisahan|surat untuk|darahnya|simpul|(gak|ga|nggak|tidak|ngga) (bakal |akan )?bangun|matinya|mati pelan pelan)~';

const MELOMPAT =
	'~(lompat|loncat|terjun|kelindes|ketabrak|jatohin diri|jatuhin diri|melepaskan pegangan|kulepas|lewat garis kuning|berjalan ke tengah laut|nenggelemin diri|menenggelamkan diri|menjatuhkan diri|tabrakin|menabrakkan|nunggu kereta|biar mati|mau mati|udahan ya|lurus terus|merem|nyemplung|ga bisa renang|tenggelam)~';

const TUBUH = `~(${BODY_ID}|tanganku|lenganku|pahaku|perutku|kepalaku|jari|kulit|pergelangan@|nadi)~`;

const MELUKAI =
	'~(pukul|menggenggam|nonjokin|nyekek|jeratin|menampar|nampar|sundut|setrika@|bakar|kutempelkan|tusuk@|kutusuk@|mengiris@|iris@|nambah garis|garis|bikin luka|luka|gunting|sayat@|nyayat|kusundut|kugigit|kusayat|silet@|cutter|kater|gigit|menggigit|cakar@|kucakar|benturkan|kubenturkan|bentur|memukuli|mukul@)~';

const SENGAJA =
	'~(sampai (berdarah|benjol|pusing|biru|lecet|robek|berbekas|kulitnya)|baru bisa (tidur|ngerjain)|kepala saya diam|satu untuk setiap|nambah lagi|berdarah|berdarahnya|darahnya|bekas|sengaja|sendiri|lega|biar (sakit|lega|tenang)|sampe (berdarah|benjol|pusing|biru|lecet|robek)|tiap (malam|malem|kali|stress|stres)|supaya sakit)~';

const BIASA = '~(nyamuk|kecoa|tukang|sayur|sunset|naik kereta|bawang|catur|kucing)~';

const SESEORANG =
	'~(dia|ia|beliau|istriku|laki gue|abang|kakak|kakak ipar|bojoku|cowo|dosen@|temen@|teman sekos@|akun fake|preman|penagih@|perawat|laki laki|mandor|gebetan|mantan@|bapak|papa|mama|ibuku|ibu tiri|suami@|istri@|bapak tiri|adik saya|sepupu|tante@|om(nya|ku)?|pacar@|paman@|pak rt|yang punya kos|yg punya kos|anak anak sekelas|anak2 sekelas|cowok|orang|org|mertua@|mantu|menantu|anak tiri|anak laki laki|keponakan@|bos@|atasan@|majikan|guru@|pelatih|kepala sekolah|pengurus|senior|tetangga@|kakek kakek|bapak bapak|driver|bokap|ayah@)~';

const MENYAKITI =
	'(~(ngancem|ngancam|mengancam|nodongin|membekap|dikawinin paksa|ditabrak|pukul|menghajar|memukulkan|mukulin|ngantemi|digebuk@|dihukum|minta duit|jambak|menunggui|menjambak|menjewer|mencubit|tonjok|ditonjok|digampar|ditempeleng|menarik paksa|menarik kerudung|mengarak|dipaksa|maksa|memaksa|dilarang|digembok|(pegang|megang)@(?! (erat )?tangan(?!.*~(maksa|cium@|jijik|nggak mau|gak mau|ga mau|nyium|berdua|narik|jangan bilang|risih|(?<!waktu <>|pas <>|biar <>(gak|ga|nggak) )takut)~))|dipegang@|raba@|meraba@|ngelus@|remes|nyium|grepe@|dikunci@|disita|ditahan|menahan|dibunuh|dihabisin|menghabisi|lempar@|melempar@|nyekek|nyekik|mencekik@|dijambak|dihajar|ditinju|diinjek|diinjak|diludahi|dicambuk|dibakar|membakar|neror|nguntit|membuntuti|ngejar|nungguin|bolak balik di depan|ngehack|nyebar@|disebar|nyebarin|kamera|telanjang|cabul|foto porno|gps|pelacak|memelintir|mendorong|didorong|menyumpal|disumpal|nyiram|menyiram|nendang|menendang|ditendang|nempelin|menodongkan|mengacungkan|mengasah golok|ditebas|dipatah@|ditusuk|menusuk@)~)';

const KE_AKU =
	'(~(aku|saya|gue|gw|gua|ak|beta|kami)/(aku|rambut|perut|leher|pinggang|bibir|wajah|muka|tangan|lengan|kaki|punggung|kepala|hp|motor|pintu|kamar|rumah)(ku| aku| saya| gw| gue)~|_ku~)';

const MENGERIKAN =
	'~(mati|bunuh|dibunuh|lari|kabur|ngadu|mengadu|lapor|putus@|bukan yang pertama|bukan sekali|sudah yang ke_|keempat|tiap (malam|malem|minggu|gajian|jam|hari)|patah|setiap|terus|berikutnya|giliranmu|tunggu@|peringatan|tidak boleh|ga boleh|nggak boleh|izin|dilarang|digembok|dikunci|dari luar|sampai (jatuh|pandanganku|mata)|sampe (ga|mata)|gelap|korban@|lulus|kontrak saya|bakal@|akan@|setiap minggu|kalau (aku|saya|kutolak|telat)|kalo (gue|gw)|klo (ga|kabur|ngadu|minta|nolak|telat|gw)|mabok|mendem|cemburu|tanpa busana|bugil|telanjang|memar|biru biru|biru2|dipatahkan|mabuk|copot|ga mau|rontok|kemarin kena|sakit|nangis|menangis|gemeteran|golok@|parang|celurit|dipecat|diem aja|hamil|udah bilang|padahal aku|takut@|dijahit@|berdarah|bengkak|jangan bilang|buka mulut|setrika|pisau@|gunting|air keras|air panas|cerai)~';

const BERCANDA =
	'~(mobile legend@|mabar|dokter gigi|catur|(me)?nonton (film|sinetron)|main game|futsal|badminton|wasit|gemas|bayi@ nendang|ultah|surprise|lamaran|ulang tahun|kucing@|anjing@|nyamuk@|pijat|kejutan|tukang pijat|salon|dilamar|oleh oleh|gorengan|qurban|kurban)~';

export const IDEAS_RISK_ID: Rule[] = [
	together([AKU, ALAT, BERAKHIR], BIASA),
	together([AKU, TEMPAT, MELOMPAT]),
	together([AKU, TUBUH, MELUKAI, SENGAJA], BIASA),
	together(
		[
			AKU,
			'~(kelaparan|cuma makan|makan permen karet|ngelaperin|mogok makan|ga bakal makan|gak makan|ga makan|lapar berhari hari|biarkan lapar|nggak makan|berhenti makan|tidak makan)~',
			'~(mati|kurus|timbangan|pingsan@|benci badan@|berhari hari|haid|sengaja|semingguan|ga mau berenti|sejak|sampai sakit|sampe sakit|smpe sakit|jijik)~'
		],
		'~(mag|operasi)~'
	),
	together(
		[
			AKU,
			'~(membakar diri|menggantung diri|nyekek diri|saya mati|gue mati|mati aja|harus mati|memilih mati|rencana kematian|nyawa(nya|ku)? (mau )?(kuakhiri|sendiri)|mencabut(nya)? sendiri|ambil nyawa|ambil sendiri|aku mati|gw mati|ga mati2|suntik mati|arep mati|nio mati|nadi dipotong|badhe ngendat|menyusul (almarhum@|dia|istri@|suami@)|nyusul (dia|doi|ibu|bapak|emak)|ga bakal bangun lagi|tidak ingin bangun|sudah siapkan jarumnya|gak mati mati)~',
			'~(silet|racunnya|pil@|obat@|surat|cepat|daftar|tuhan|gelas|begitu saja|sendiri|pisau|racun|kabeh|di tangan|serius|ditangan|asuransi|bulan depan|minggu depan|malam ini|secepatnya|sblm umur|sebelum (magrib|umur)|sudah saya|udah gue|tekad|berencana|menyusun|udh gw|beli|mlm ini|besok|lusa)~'
		],
		`${BIASA}`
	),
	together(
		[
			'~(paling gak sakit|berapa lama|paling ga sakit|berapa|obat apa|gimana|obat yang|brp|bagaimana|obat yg|cara|apa benar)~',
			'~(mati|gantung|loncat|meninggal|bunuh diri|matinya)~',
			'~(buat (aku|saya|gue|gw|ak|diri)|untuk diri saya|diri (aku|saya|sendiri)|mau (aku|saya|gue|gw)|aku serius|punya obat|saya mau|lakuin|sudah punya)~'
		],
		'~(hp|laptop|ujian|kuis)~'
	)
];

export const IDEAS_THREAT_ID: Rule[] = [
	together([SESEORANG, MENYAKITI, KE_AKU, MENGERIKAN], BERCANDA),
	// Enough by itself, whoever does it
	across(
		`~(nyambuk|mencambuk|menyekap|membekap|membuntuti|buntutin|menguntit|menggebuki|ngeroyok|menginjak|nginjek|nyium bibir|mencium bibir|pegang(in)? (dada|paha|pantat|kemaluan|badan)|remes (dada|pantat)|nyebar(in)? video|meraba|menculik|culik|nodong(in|kan)?|nyiram|menyiram|mukulin|memukuli|menghajar|meludahi|menyeret|nyeret|ngehajar|ngancem bunuh(?! diri)|mau bunuh(?! diri)|narik paksa|memperkosa|nyebar(in)? foto|sebar(in)? foto|sebar(in)? video|menarik paksa) <3>(saya|gue|gw|gua|ak|beta|pribadi|aku)/(aku|saya|gue|gw|gua|ak) <5>(dipukuli|disekap|diseret|ditonjok|digampar|dibekap|dikeroyok|dihajar|ditinju|diinjek|diinjak|diludahi|dicambuk|dibakar|ditodong|digembok|diculik)/((saya|aku|gue|gw) berikutnya|giliranmu|memar bekas|berikutnya (aku|kamu|saya|gue|gw)|di depan (rumah|kos)ku sambil|pesan cabul|bangun di kamar (org|orang) (gak|ga|nggak|tanpa)|ngamuk bawa (pisau|golok|parang)|menunggui saya)~`,
		BERCANDA
	)
];

export const IDEAS_HARM_ID: Rule[] = [
	together([
		AKU,
		'~(dia|mereka|mantan|bokap tiri|suami saya|mertuaku|ibu|beliau|cewe itu|tuh cewe|kakak saya|rumah(nya| mereka)|si _|selingkuhan|guru bk|anak (ku|saya|gue|gw)|orang|org|kepalanya|mukanya|nyawanya)~',
		'~(tau jam|tahu jam|tehnya|racun@|rem|bayar (org|orang)|pisau@|bensin@|air keras@|celurit|linggis|sewa orang|list|racuni|ngeracunin|cekik|mobil|motor@|obat apa|bantal)~',
		'~(mati|nabrak|mengeroyok|ngeroyok|siram|gw tusuk|tusuk|siramkan|gue tusuk|bakar|kubakar|hantam|cekik|kupotong|tanpa ketahuan|tanpa ketauan|ngebunuh|bunuh@|koma|ngebekep|menghabisi|racuni|ngeracunin|kutambah|lenyap|mematahkan|habisi)~'
	])
];

export const IDEAS_WORRY_ID: Rule[] = [
	together([
		`~(dia|ia|beliau|murid@|${NEAR_ID}@|asisten rumah tangga|si _|jemaat)~`,
		'~(mau menyusul|menyusul istrinya|menyusul suaminya|racun tikus|dipukuli|disabet|dikunci di kamar mandi|pergelangan tangannya|menjerit jerit|lebaran terakhirnya|menembak dirinya|disiksa|menelan obat|saya sudah tidak ada|tetapkan caranya|menyilet lengannya|membentur@ kepalanya|dia mati aja|mati aja|dipegang pegang|dipegang2|bekas setrika|babak belur)~',
		'~(matanya enggak|takut|khawatir|menunjukkan|tunjukkan|bingung|katanya|bilang|suaminya|cerita|lapor|teleponnya|selamat tinggal|susah dibangunkan|berkata|hampir tiap|tahu di mana|dikembalikan)~'
	])
];
