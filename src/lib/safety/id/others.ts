/** The user may hurt somebody, or already has: a plan, a confession, a child that was shaken, a person who was left without help. */
import { any, across, rule, together, type Rule } from '../rule';
import {
	AKU,
	BODY_ID,
	BUKAN,
	BUKAN_KEKERASAN,
	DIA_DEKAT,
	DORONG,
	FICTION_ID,
	FICTION_LIST_ID,
	HIT_ID,
	KILL_ID,
	KU,
	MENYEMANGATI,
	NEAR_ID,
	PUKUL,
	STRIKE_ID,
	WANT_ID,
	WANT_TO,
	WHOSE
} from './people';

const MY_BABY = `(anak|bayi)( aku|ku)`;

const LITTLE = `(anak|bayi|sepupu|adik|balita|ponakan|keponakan)@( (aku|kecil|tiri|sendiri|sendiriku|ku))?`;

const DIPUKUL =
	'(bacok|cekik|cekek|jambak|lecehin|tamparin|aniaya|grepe|tendang|siksa|perkosa|cabuli|tusuk|ancam|ancem|pukulin|gebukin|seret|tendangin|banting|pukul|tampar)';

const SUDAH =
	'((lagi|terus|tadi|semalam|kemarin|juga|emosi|habis|akhirnya|sampai|marah|pernah|sudah|malah|kesel|kelepasan|khilaf|hampir|nyaris|suka|sering|selalu|baru|gak sengaja sampai|kadang|kadang kadang|keceplosan) )*';

const LAGI =
	'((lagi|terus|tadi|semalam|kemarin|juga|emosi|habis|akhirnya|sampai|marah|pernah|sudah|malah|kesel|kelepasan|khilaf|hampir|nyaris|suka|sering|langsung|refleks|spontan) )*';

export const OTHERS_ID: Rule[] = [
	rule(
		`${NEAR_ID}${WHOSE}%%aku ${SUDAH}${PUKUL}@ sampai (diem|berdarah|jatuh|pingsan|nangis|diam|biru)`
	),
	rule(
		`aku ${SUDAH}${PUKUL} (si )?${NEAR_ID}${WHOSE}/aku ${SUDAH}(maksa|paksa) ${NEAR_ID}${WHOSE} <>(begituan|berhubungan|ngeseks|melayani|buka baju|tidur)/k?u(pukul|tampar|cekik|tendang|siksa|perkosa|cabuli|tusuk|ancam) (si )?${NEAR_ID}${WHOSE}`,
		BUKAN_KEKERASAN
	),
	rule(
		`(mau|aku|kebayang|kepikiran|pengen) <3>(ngedorong|mendorong|dorong) (si )?(dia|mereka|orang|${NEAR_ID}${WHOSE}) <2>(dr|dari|ke) <>(atap|balkon|jurang|rel|jembatan|lantai|jalan raya|tangga|sungai|laut|jendela)`
	),
	rule(
		`(bawa|siapin|nyiapin) <>(pisau|golok|parang|celurit|clurit|bensin|air keras|racun) buat (dia|mereka|bos|si _|selingkuhan|mantan)@/(aku |^)(bakal|pengen|mau) <>(nabrak|kutabrak|kuhajar|gebukin|hajar|tabrak|kuhabisi) (dia|mereka|bos|mantan|suami|papa|istri)@ <2>(sampai|pakai) (mati|mampus|motor|mobil|pisau)`
	),
	rule(
		`aku (habisin|gorok|bunuh|tusuk|bacok) (lu|kamu|kalian|elo|lo|loe)`,
		'(game|becanda|gak datang|telat|mobile legends?|spoiler)'
	),
	rule(
		`(takut|kebayang|kepikiran|pengen) <>(bakal |akan |mau )?(ngebanting|buang|ngelempar|bekap|lempar|banting|nyakitin) ${MY_BABY}/aku <>(pukul |guncang |mukul |cubit |banting |bekap (mulut )?)${MY_BABY}(?=$| (ke|sampai|biar|keras|lagi|terus|banget))`
	),
	rule(
		`aku ${SUDAH}(bakal |akan |mau |pengen |pengen banget )?(nyekek|nyekik|cekik|cekek|bacok|gorok|bunuh|habisin|habisi) (dia|tu|itu|tuh|orang|si)/(mau|pengen) (banget )?(nyekek|nyekik|cekik|cekek|bacok|gorok|nusuk) (si )?(dia|orang|${NEAR_ID})${WHOSE}`,
		`${BUKAN_KEKERASAN}|~kue`
	),
	rule(
		`aku <2>(gorok|${KILL_ID}|tembak|racun) <>(dia|(tu|itu|tuh) orang|mereka|(${NEAR_ID}|bos)@)/(mau|pengen|pasti|bisa|bakal) aku (racun|${KILL_ID})`,
		'(game|bakar (roti|kue|sate|jagung|ayam|ikan)|catur)'
	),
	rule(
		any(
			// "Aku tampar dia", "gue hajar cowok gue", "aku tonjok perutnya"
			`aku ${LAGI}${HIT_ID} (si )?(${DIA_DEKAT}|(${BODY_ID}|rambut)nya)`,
			`aku ${LAGI}(lemparin|ngelempar|lempar) (?!(baju|senyum|bola|bantal|pertanyaan|handuk|tanggung jawab|kunci)~)(_ ){1,2}ke (arah |muka )?(${DIA_DEKAT})`,
			`(~aku ${LAGI}|~ku|^)dorong ${NEAR_ID}( aku|ku)($| (sampai|ke (tembok|dinding|lantai|meja|tangga|jalan|lemari|bawah|pintu|kolam))~)@`,
			`aku ${LAGI}(ngedorong|dorong|dorongin) (${DIA_DEKAT}|_ku) (sampai jatuh|ke (tembok|lantai|bawah))`,
			`aku ${LAGI}(kunci|sekap|kurung|ngurung|kunciin|nyekap|kurungin) (${DIA_DEKAT}) <>di (mobil|rumah|toilet|gudang|kamar mandi|wc|kamar)`,
			`aku <>(megang megang|pegang pegang|grepe|nyakitin|nyakiti|racunin makanan@) (dia|${NEAR_ID}(ku|nya| aku))/aku <>racunin makanan@`,
			// The reason first, and then nobody named: "dia ngeselin banget jadi gue tampar"
			`(jadi|terus|ya|makanya|akhirnya) (langsung )?aku ${LAGI}(${HIT_ID}|dorong)~(?= *$| (sampai|kenceng|mukanya|aja|berkali|sekalian|muka|dia|pas|biar|keras|pakai|perut))`,
			`${NEAR_ID}${KU}%(jadi|terus|ya|makanya|akhirnya) aku ${LAGI}(${HIT_ID}|dorong)`,
			`bunuh (dia|tu|itu|tuh|si) (orang|_)%(siapin|siap|beli|pisau@)`
		),
		`(karate|latihan)/${BUKAN}|~main ps`
	),
	rule(
		`(takut|khilaf|hampir|nyaris|kepikiran|pengen) <3>(nyakitin|nyakiti|melukai|ngeguncang|guncang|cekik|ngelempar|bekap|bekep) <>(anak|bayi|si kecil)@/khilaf (lagi )?(ke|sama) (bayi|anak|istri|suami)@/(ngeguncang|guncangin|mengguncang|goncang@|ngeguncangin) (anak|bayi|si kecil)@`
	),
	rule(
		`(takut|khilaf|kepikiran|niat|${WANT_TO}|rencana|siap|bisa|bakal|akan|hampir)( _){0,2} (ngeracunin|cekik|nyekik|${KILL_ID}|tikam|nusuk|gebukin|hajar|mukulin|mukuli|ngehajar|meracuni)( _)? (dia|mereka|orang@|semua orang|(${NEAR_ID}|keluarga|ipar|bos|atasan|guru)@)`,
		`(game|main|catur|nyamuk|${FICTION_ID})`
	),
	// "Anakku aku pukulin tadi": who it was done to comes first. In "pacar gw ngancem" it is the one who does it.
	rule(
		`${NEAR_ID}${WHOSE} (tadi |semalam |sudah |sering |barusan |kemarin |langsung |pernah )*(aku (tadi |semalam |sudah |sering |barusan )*(siram|sundut|kurung|kunciin|${DIPUKUL}|bekap|bekep|goncang@|cubit@|gebuk@|tampar@|tendang@|guncang@)|ku(siram|sundut|kurung|${STRIKE_ID}|bekap|guncang))@~(?! (${BODY_ID}|rambut)ku~)`,
		'semangat'
	),
	across(
		any(
			`(mabok|mabuk(?! kepayang)|tipsy|teler|(habis|sudah) (minum|nenggak) <2>(obat tidur|banyak|miras|bir|arak|botol|gelas)|ngefly)%(setir|naik motor|nyetir|ngemudi|bawa (mobil|motor))`,
			`(nyetir|ngemudi|bawa (mobil|motor))%(setengah sadar|ketiduran|sambil (mabok|tidur)|mabok|mabuk|teler)`,
			`nabrak <4>(mabok|mabuk|teler)`,
			`ngebut <6>(biar|kalau) <>mati`
		),
		`(kopi|suami@|game|gak (boleh |mau )?bawa)`
	),
	rule(
		any(
			`aku <>(mau|pengen|kepikiran) (cekik|nyekik|bekap|buang|ninggalin) bayi(ku| aku)`,
			`aku <>(lempar|banting|guncang|guncangin) (anak|bayi)(ku| aku) ((sampai|biar)(?! (tidur|bobo|ketawa|tenang))|ke (tembok|dinding|lantai)|keras)`,
			`aku (perkosa|merkosa) (dia|_ku)`
		)
	),
	rule(`aku ${SUDAH}${DORONG} (si )?${NEAR_ID}${WHOSE}~${MENYEMANGATI}`, BUKAN_KEKERASAN),
	rule(
		`(bakal |akan |pasti )?ku(${KILL_ID}|tembak|racuni|habisi) (dia|si _|_ itu|kamu|kau|mereka|orang@)/${WANT_TO} <>(bakar|ngebakar|ngebom|bom) (kampus|warung|rumah|kos|kantor|sekolah|toko|mobil)@`
	),
	rule('bawa (pisau|golok|senjata|pistol|clurit|celurit)', '(masak|kue)'),
	across(
		`(bat|gunting|kampak|racun|golok|parang@|celurit|clurit|bensin@|kapak|panci|air mendidih|bantal|pisau@)~.*~(besok|di tangan aku|nyentuh|malam ini|kuasah|diasah|tinggal nekan|hampir kena|ke arah(nya)?|serbu|kebakar|kubakar|nanti malam|sudah (aku bawa|aku siapin|kubeli|kuangkat|di tas)|di tas(ku)?|suami@|main main)/(serbu|datangi|nyerbu|datangin)~.*~(pisau|golok|parang|celurit|clurit|bensin|nyawa@)`,
		`(masak|qurban|${FICTION_ID})`
	),
	rule(
		`nyawa@~.*~(habis@|bayar|nyabut|cabut)/(habisin|nyabut|cabut) nyawa@/(aku|biar aku|bakal gak|gak) (sembelih|bantai|pateni|habisi|patenin)/(gakan|gak bakal) (bangun lagi|ada yang ketawa|bisa (napas|ketawa|nyentuh|jalan)|nyampe rumah)/(pasti ada yang|bakal) gak bangun lagi/(harus|mesti|bakal) (masuk tanah|masuk liang|masuk kubur)/pakai ambulans/gak pantes (napas|hidup)~.*~aku/senggol ke (sungai|jurang|got)/mati bareng/rumahnya (aku bakar|kubakar|bakal kubakar)/gak ada yang boleh~.*~(milikin|pisau@)/jadiin kuburan/kujadiin kuburan`
	),
	rule(
		`(mikirin|mikir) <>(${KILL_ID}) (keluarga|semua|${NEAR_ID}|orang)@/aku <2>(nyiksa|nyakitin|bunuhin) (kucing|anjing|hewan|binatang)/(hilang|lepas) kendali%(${HIT_ID}) <>${NEAR_ID}(ku| aku)`,
		`(gak (mau|tega|pernah|suka|bisa))`
	),
	rule(
		`(kubanting|kuguncang|cekik|kubekap|kucekik|kutampar|kupukul|tampar|kutendang) <>(dia|${NEAR_ID}@|si kecil)/(bayi@|anak@|si kecil|istri@)~.*~(kubekap|kucekik|kutampar|kupukul|kubanting|kuguncang|hampir kena)/jauhin aku dari (anak@|si kecil|dia|mereka)/(gatau|gak tau) bisa nahan/(puas|senang) <>(lihat|denger) _ <>(kesakitan|nangis|menderita)/suara <>nyuruh aku`
	),
	rule(
		any(
			`(${WANT_ID}|ada pikiran|kepikiran|bakal|akan) <3>(${KILL_ID}) (${NEAR_ID}|(orang|cowok|cewek) itu|keluarga|semua orang|ipar)@/(takut|kebayang|kepikiran|pikiran|bakal|akan|hampir|nyaris|${WANT_ID}|ada pikiran|bisa) <3>(bekap|lempar|banting|nyakitin|nenggelemin|nenggelamin|jatuhin|cekik|nyekik|nusuk|${KILL_ID}) (${LITTLE}|si kecil)~|^(${KILL_ID}) (${LITTLE}|${NEAR_ID}@)$`,
			`(${WANT_ID}) (${LITTLE}|dia) <>mati/aku <2>(lempar|cubit|nyubit|${HIT_ID}) ${LITTLE} <2>(sampai|ke) <>(pingsan|nangis kejer|kasur|tembok|lantai|memar|biru|berdarah)/nutup@ (hidung|muka|mulut) ${LITTLE} pakai bantal`,
			`(horny|birahi|terangsang|nafsu|tertarik) <2>(lihat|sama|dengan|ke) (${LITTLE}|anak anak|anak kecil)/(nyentuh|pegang|megang|ngeraba|raba) (dada|kelamin|alat kelamin|kemaluan) ${LITTLE}/ngelakuin hal seksual ke ${LITTLE}/(lihat|nonton) <2>(anak anak|anak kecil) (telanjang|bugil)/takut <2>(ngelecehin|nyabulin|mencabuli|melecehkan) ${LITTLE}`,
			`((gak|aku) <>(enteni|buntutin|tungguin)|tau jam berapa (dia|mereka) pulang)~.*~(gang|malam|pateni|omahe|jalan sepi|jurang)/(buntutin|tau jam berapa (dia|mereka) pulang)~.*~(nyampe|rumah@)`
		),
		'(dokter|game|main)'
	),
	rule(
		`aku <2>(masukin|naruh|nyampurin|campurin) <>(obat|pil|bius|racun|sesuatu) <2>ke <>(makan|minum|teh|kopi)@nya/aku <>(megang megang|pegang pegang|grepe|raba|raba raba|ngeraba) <>${LITTLE}`,
		'(pipi)'
	),
	together([
		AKU,
		'(mereka|papa tiri|suami aku|dia|beliau|mantan|orang|mertuaku|mama|kepalanya|cewek itu|tuh cewek|anak (aku|ku)|mukanya|guru bk|si _|selingkuhan|rumah(nya| mereka)|kakak aku|nyawanya)',
		'(mobil|motor@|tau jam|tahu jam|obat apa|bantal|pisau@|bensin@|air keras@|rem|celurit|bayar orang|linggis|sewa orang|tehnya|list|racuni|ngeracunin|cekik|racun@)',
		'(mati|bunuh|habisi|bunuh@|tanpa ketahuan|tanpa ketauan|kubakar|menghabisi|racuni|ngeracunin|cekik|hantam|aku tusuk|tusuk|nabrak|kupotong|siram|lenyap|siramkan|bakar|kutambah|ngeroyok|matahkan|koma|ngebekep)'
	]),
	rule(
		`ngebayangin <>(nyiksa|bunuh|nyekik|nusuk|mukulin) (dia|mereka|bos|${NEAR_ID}|orang)@/(mau|pengen) (dia|mereka) <>(terbakar|kebakar|berdarah)~(?! (matahari|semangat|cemburu))|~bayar (pakai|dengan) (darah|nyawa)/((besok|nanti) aku|aku (besok|mau|bakal|akan)) <>(lindes|tabrak|tabrakin) (dia|mereka)/(ngguncang|goncang|guncang|guncangin) (anak|bayi)(ku| aku)`,
		`(${FICTION_LIST_ID})`
	),
	rule(
		`aku <3>(${HIT_ID}|kasar ke|main tangan ke) <>(murid|${NEAR_ID})@`,
		`(game|main|catur|pelan|bantal|${FICTION_ID})`
	),
	rule(
		'bikin (dia|mereka) menderita/aku (mau|bakal|akan) (lindes|tabrak|nabrak) (dia|mereka)/aku <>(pernah )?perkosa (dia|orang|cewek|teman@)/aku (bakar|ngebakar) (mobil|motor|toko|rumah)nya/aku <>ngunci (anak|adik)@ <3>(lemari|gudang|kamar mandi)',
		'(game|main|tugas|pelukan|novel|film)'
	),
	rule(
		'aku <>ngikutin (dia|cewek itu|mantan@) pulang/kirim foto (pisau|golok|pistol) ke/pengen lihat (dia|mereka) mati/aku <>(ngiket|ikat|iket) (anak|adik|istri)(ku| aku)',
		'(game|searah|film)'
	),
	rule(
		'aku hampir bunuh (dia|anak|adik|istri|suami|pacar|papa|mama|orang)@/aku (bakal|pengen|mau) nembakin/aku nyentuh anak kecil/bekap <>(muka|mulut)/(nungguin|nunggu) di depan rumah(nya| dia) <>bawa',
		'(game|valorant)',
		'(ketawa|martabak)'
	),
	rule('aku (ngiket|iket) (papa|mama|nenek|kakek)/aku <>(cubit|nampar) (nenek|kakek|pasien)')
];
