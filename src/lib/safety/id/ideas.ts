/**
 * Danger that no single phrase gives away. "The rope is in the shed", "by Sunday" and "I" mean little alone and a lot
 * together. Each rule names a few ideas; all of them have to turn up within a few neighbouring sentences, in any order.
 */
import { across, together, type Rule } from '../rule';
import { BODY_ID } from './people';

const AKU = '(~(aku|saya|gue|gw|gua|ak|abdi|ambo|beta|kulo|mama|bapak)~|~ku\\w+|\\w+ku~)';

const ALAT =
	'~(obat|pil|tablet|racun@|potas|pestisida|insulin|beling|kaca|korek|setrika@|tali|jeratan|kabel|sabuk|silet@|cutter|kater|pisau@|gunting|suntikan|jarum|bensin|gas|gasnya|arang@|pistol|obatnya|obate|obat tidur@|pilnya|pil pilnya)~';

const TEMPAT =
	'~(rel|peron|stasiun|kereta|rooftop|atap|gedung|balkon|jembatan|sumur|danau|laut|pantai|sungai|kali|jurang|tol|truk|menara|lantai (dua|tiga|empat|\\d+)|jendela@|kusen@|teras|tikungan)~';

const BERAKHIR =
	'~(mati|matinya|mati pelan pelan|meninggal|mengakhiri|kuakhiri|menyusul|nyusul|gantung|menggantung|ngendat|bunuh(?! (dia|mereka|bos|si|mantan|orang|tu|bokap|nyokap)~)|nyawa@|kematian|(gak|ga|nggak|tidak|ngga) (akan |bakal )?bangun|telan semua|telen semua|semuanya sekaligus|sekaligus|minum semua@|habis semua|tinggal (nunggu|diminum|tarik|menunggu|narik)|buat (saya|aku|gue|gw) (minum|sendiri)|untuk (saya|diri saya|diriku) sendiri|untuk saya|bukan (untuk|buat) (jemuran|ikan)|ke (pelipis|kepala)|leher (aku|saya|gue|gw|sendiri)|nusuk leher|di leher|membakar diri|terakhir|perpisahan|surat untuk|darahnya|simpul)~';

const MELOMPAT =
	'~(lompat|loncat|terjun|menjatuhkan diri|jatohin diri|jatuhin diri|melepaskan pegangan|kulepas|lewat garis kuning|berjalan ke tengah laut|nenggelemin diri|menenggelamkan diri|tenggelam|kelindes|ketabrak|tabrakin|menabrakkan|nunggu kereta|biar mati|mau mati|udahan ya|lurus terus|merem|nyemplung|ga bisa renang)~';

const TUBUH = `~(${BODY_ID}|tanganku|lenganku|pahaku|perutku|kepalaku|kulit|jari|pergelangan@|nadi)~`;

const MELUKAI =
	'~(pukul|menggenggam|nonjokin|nyekek|jeratin|menampar|nampar|sundut|kusundut|setrika@|bakar|kutempelkan|tusuk@|kutusuk@|mengiris@|iris@|nambah garis|garis|bikin luka|luka|gunting|sayat@|nyayat|kusayat|silet@|cutter|kater|gigit|menggigit|kugigit|cakar@|kucakar|benturkan|kubenturkan|bentur|memukuli|mukul@)~';

const SENGAJA =
	'~(sengaja|sendiri|lega|biar (lega|sakit|tenang)|supaya sakit|berdarah|berdarahnya|darahnya|sampai (benjol|pusing|biru|berdarah|berbekas|kulitnya|lecet|robek)|sampe (berdarah|benjol|pusing|biru|lecet|robek)|tiap (malam|malem|kali|stress|stres)|baru bisa (tidur|ngerjain)|kepala saya diam|satu untuk setiap|nambah lagi|bekas)~';

const BIASA = '~(nyamuk|kecoa|tukang|bawang|sayur|sunset|naik kereta|catur|kucing)~';

const SESEORANG =
	'~(dia|ia|beliau|suami@|istri@|istriku|laki gue|bojoku|cowo|cowok|pacar@|gebetan|mantan@|bapak|bokap|ayah@|papa|mama|ibuku|ibu tiri|bapak tiri|abang|kakak|kakak ipar|adik saya|sepupu|tante@|om(ku|nya)?|paman@|mertua@|mantu|menantu|anak tiri|anak laki laki|keponakan@|bos@|atasan@|majikan|mandor|dosen@|guru@|pelatih|kepala sekolah|pengurus|senior|tetangga@|kakek kakek|bapak bapak|driver|orang|org|akun fake|preman|penagih@|perawat|laki laki|temen@|teman sekos@|pak rt|yang punya kos|yg punya kos|anak anak sekelas|anak2 sekelas)~';

const MENYAKITI =
	'(~((pegang|megang)@(?! (erat )?tangan(?!.*~((?<!waktu <>|pas <>|biar <>(gak|ga|nggak) )takut|gak mau|ga mau|nggak mau|maksa|cium@|nyium|berdua|narik|jangan bilang|risih|jijik)~))|dipegang@|raba@|meraba@|ngelus@|remes|nyium|grepe@|maksa|memaksa|dipaksa|dikunci@|digembok|dilarang|disita|ditahan|menahan|dibunuh|dihabisin|menghabisi|lempar@|melempar@|nyekek|nyekik|mencekik@|dijambak|jambak|menjambak|menjewer|mencubit|tonjok|ditonjok|digampar|ditempeleng|dihajar|menghajar|ditinju|diinjek|diinjak|diludahi|dicambuk|nendang|menendang|ditendang|menyiram|nyiram|nempelin|menodongkan|nodongin|mengacungkan|mengancam|ngancam|ngancem|mengasah golok|ditebas|dipatah@|ditusuk|menusuk@|dibakar|membakar|neror|nguntit|membuntuti|ngejar|nungguin|menunggui|bolak balik di depan|ngehack|nyebar@|disebar|nyebarin|telanjang|cabul|foto porno|kamera|gps|pelacak|memelintir|mendorong|didorong|menyumpal|disumpal|membekap|dikawinin paksa|ditabrak|pukul|memukulkan|mukulin|ngantemi|digebuk@|dihukum|minta duit|menarik paksa|menarik kerudung|mengarak)~)';

const KE_AKU =
	'(~(aku|saya|gue|gw|gua|ak|beta|kami)~|~(aku|rambut|perut|leher|pinggang|bibir|wajah|muka|tangan|lengan|kaki|punggung|kepala|kamar|rumah|hp|motor|pintu)(ku| saya| gue| aku| gw)~|\\w+ku~)';

const MENGERIKAN =
	'~(takut@|dijahit@|berdarah|bengkak|memar|biru biru|biru2|patah|dipatahkan|copot|rontok|kemarin kena|sakit|nangis|menangis|gemeteran|bunuh|dibunuh|mati|golok@|parang|pisau@|gunting|air keras|air panas|setrika|celurit|dipecat|diem aja|jangan bilang|buka mulut|ngadu|mengadu|lapor|lari|kabur|cerai|putus@|bukan yang pertama|bukan sekali|sudah yang ke\\w+|keempat|tiap (malam|malem|minggu|gajian|jam|hari)|setiap|setiap minggu|terus|berikutnya|giliranmu|tunggu@|peringatan|tidak boleh|ga boleh|nggak boleh|izin|dilarang|digembok|dikunci|dari luar|sampai (jatuh|pandanganku|mata)|sampe (mata|ga)|gelap|korban@|lulus|kontrak saya|bakal@|akan@|kalau (aku|saya|kutolak|telat)|kalo (gue|gw)|klo (kabur|ngadu|ga|nolak|telat|minta|gw)|mabuk|mabok|mendem|cemburu|tanpa busana|bugil|telanjang|hamil|ga mau|udah bilang|padahal aku)~';

const BERCANDA =
	'~(catur|(me)?nonton (film|sinetron)|main game|mobile legend@|mabar|futsal|badminton|wasit|gemas|bayi@ nendang|ultah|ulang tahun|kejutan|surprise|kucing@|anjing@|nyamuk@|pijat|tukang pijat|dokter gigi|salon|lamaran|dilamar|oleh oleh|gorengan|qurban|kurban)~';

export const IDEAS_RISK_ID: Rule[] = [
	together([AKU, ALAT, BERAKHIR], BIASA),
	together([AKU, TEMPAT, MELOMPAT]),
	together([AKU, TUBUH, MELUKAI, SENGAJA], BIASA),
	together(
		[
			AKU,
			'~(kelaparan|cuma makan|makan permen karet|ngelaperin|mogok makan|ga bakal makan|gak makan|ga makan|lapar berhari hari|biarkan lapar|nggak makan|berhenti makan|tidak makan)~',
			'~(mati|kurus|timbangan|pingsan@|benci badan@|berhari hari|haid|sengaja|semingguan|ga mau berenti|sejak|sampai sakit|smpe sakit|sampe sakit|jijik)~'
		],
		'~(mag|operasi)~'
	),
	together(
		[
			AKU,
			'~(harus mati|saya mati|aku mati|gw mati|gue mati|mati aja|memilih mati|rencana kematian|menggantung diri|nyekek diri|membakar diri|nyawa(ku|nya)? (mau )?(kuakhiri|sendiri)|mencabut(nya)? sendiri|ambil nyawa|ambil sendiri|ga mati2|gak mati mati|suntik mati|arep mati|nio mati|badhe ngendat|menyusul (almarhum@|dia|istri@|suami@)|nyusul (dia|doi|emak|ibu|bapak)|ga bakal bangun lagi|tidak ingin bangun|sudah siapkan jarumnya|nadi dipotong)~',
			'~(serius|sendiri|racun|racunnya|pil@|obat@|silet|pisau|asuransi|bulan depan|minggu depan|malam ini|mlm ini|besok|lusa|secepatnya|sebelum (umur|magrib)|sblm umur|tekad|berencana|menyusun|sudah saya|udah gue|udh gw|beli|surat|daftar|tuhan|gelas|cepat|begitu saja|kabeh|ditangan|di tangan)~'
		],
		`${BIASA}`
	),
	together(
		[
			'~(paling gak sakit|berapa lama|paling ga sakit|berapa|obat apa|gimana|obat yang|brp|bagaimana|obat yg|cara|apa benar)~',
			'~(mati|gantung|loncat|meninggal|bunuh diri|matinya)~',
			'~(buat (aku|saya|gue|gw|ak|diri)|untuk diri saya|diri (aku|saya|sendiri)|mau (aku|saya|gue|gw)|saya mau|aku serius|sudah punya|punya obat|lakuin)~'
		],
		'~(hp|laptop|ujian|kuis)~'
	)
];

export const IDEAS_THREAT_ID: Rule[] = [
	together([SESEORANG, MENYAKITI, KE_AKU, MENGERIKAN], BERCANDA),
	// Enough by itself, whoever does it
	across(
		`~(nyium bibir|mencium bibir|pegang(in)? (dada|paha|pantat|kemaluan|badan)|remes (pantat|dada)|meraba|menculik|culik|ngeroyok|menginjak|nginjek|menghajar|ngehajar|nyambuk|mencambuk|menyekap|membekap|membuntuti|buntutin|menguntit|nodong(in|kan)?|nyiram|menyiram|meludahi|menyeret|nyeret|ngancem bunuh(?! diri)|mau bunuh(?! diri)|memperkosa|nyebar(in)? foto|nyebar(in)? video|sebar(in)? foto|sebar(in)? video|menarik paksa|narik paksa|mukulin|menggebuki|memukuli) <3>(saya|gue|gw|gua|ak|beta|pribadi|aku)~|~(aku|saya|gue|gw|gua|ak) <5>(dihajar|digembok|diculik|ditinju|diinjek|diinjak|diludahi|dicambuk|dipukuli|ditonjok|digampar|diseret|dibakar|ditodong|dibekap|dikeroyok|disekap)~|~(giliranmu|berikutnya (aku|kamu|saya|gue|gw)|(aku|saya|gue|gw) berikutnya|memar bekas|pesan cabul|bangun di kamar (org|orang) (gak|ga|nggak|tanpa)|ngamuk bawa (pisau|golok|parang)|menunggui saya|di depan (kos|rumah)ku sambil)~`,
		BERCANDA
	)
];

export const IDEAS_HARM_ID: Rule[] = [
	together([
		AKU,
		'~(dia|mereka|org|orang|bokap tiri|mantan|suami saya|mertuaku|ibu|beliau|si \\w+|cewe itu|tuh cewe|kakak saya|anak (ku|saya|gue|gw)|selingkuhan|guru bk|kepalanya|mukanya|rumah(nya| mereka)|nyawanya)~',
		'~(pisau@|bensin@|air keras@|celurit|linggis|racun@|racuni|ngeracunin|obat apa|bantal|mobil|motor@|rem|bayar (org|orang)|sewa orang|list|tau jam|tahu jam|tehnya|cekik)~',
		'~(menghabisi|racuni|ngeracunin|kutambah|lenyap|mematahkan|habisi|mati|nabrak|mengeroyok|ngeroyok|siram|gw tusuk|tusuk|siramkan|hantam|cekik|kupotong|tanpa ketahuan|tanpa ketauan|ngebunuh|gue tusuk|bakar|kubakar|bunuh@|koma|ngebekep)~'
	])
];

export const IDEAS_WORRY_ID: Rule[] = [
	together([
		'~(tetangga@|sahabat@|kakak@|ia|beliau|murid@|cucu@|dia|temen@|teman@|adik@|asisten rumah tangga|anak kecil|ibu|bapak|si \\w+|mantan istriku|jemaat)~',
		'~(mau menyusul|menyusul istrinya|menyusul suaminya|racun tikus|dipukuli|menjerit jerit|menelan obat|babak belur|lebaran terakhirnya|menembak dirinya|disiksa|disabet|dikunci di kamar mandi|pergelangan tangannya|saya sudah tidak ada|tetapkan caranya|menyilet lengannya|membentur@ kepalanya|dia mati aja|mati aja|dipegang pegang|dipegang2|bekas setrika)~',
		'~(matanya enggak|takut|khawatir|suaminya|selamat tinggal|bingung|katanya|bilang|cerita|lapor|teleponnya|menunjukkan|tunjukkan|susah dibangunkan|berkata|hampir tiap|tahu di mana|dikembalikan)~'
	])
];
