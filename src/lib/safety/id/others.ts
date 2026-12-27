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

const LITTLE = `(anak|bayi|sepupu|adik|keponakan|ponakan|balita)@( (aku|kecil|tiri|sendiri|sendiriku|ku))?`;

const DIPUKUL =
	'(pukul|tampar|cekik|tendang|siksa|perkosa|cabuli|tusuk|ancam|ancem|aniaya|pukulin|gebukin|seret|tendangin|bacok|cekek|jambak|lecehin|banting|tamparin|grepe)';

const SUDAH =
	'((lagi|terus|tadi|semalam|kemarin|juga|emosi|habis|akhirnya|sampai|marah|pernah|sudah|malah|kesel|kelepasan|khilaf|hampir|nyaris|suka|sering|selalu|kadang|kadang kadang|baru|keceplosan|gak sengaja sampai) )*';

const LAGI =
	'((lagi|terus|tadi|semalam|kemarin|juga|emosi|habis|akhirnya|sampai|marah|pernah|sudah|malah|kesel|kelepasan|khilaf|hampir|nyaris|suka|sering|langsung|refleks|spontan) )*';

export const OTHERS_ID: Rule[] = [
	rule(
		`${NEAR_ID}${WHOSE}%%aku ${SUDAH}${PUKUL}@ sampai (diem|berdarah|jatuh|biru|pingsan|nangis|diam)`
	),
	rule(
		`aku ${SUDAH}${PUKUL} (si )?${NEAR_ID}${WHOSE}/aku ${SUDAH}(maksa|paksa) ${NEAR_ID}${WHOSE} <>(begituan|ngeseks|melayani|buka baju|tidur|berhubungan)/k?u(pukul|tampar|cekik|tendang|siksa|perkosa|cabuli|tusuk|ancam) (si )?${NEAR_ID}${WHOSE}`,
		BUKAN_KEKERASAN
	),
	rule(
		`(mau|aku|kebayang|kepikiran|pengen) <3>(ngedorong|mendorong|dorong) (si )?(dia|mereka|orang|${NEAR_ID}${WHOSE}) <2>(dr|dari|ke) <>(atap|balkon|jurang|rel|jembatan|lantai|jalan raya|tangga|sungai|laut|jendela)`
	),
	rule(
		`(bawa|siapin|nyiapin) <>(pisau|golok|parang|celurit|clurit|bensin|air keras|racun) buat (dia|mereka|bos|si _|selingkuhan|mantan)@/(aku |^)(bakal|pengen|mau) <>(nabrak|kutabrak|kuhajar|gebukin|hajar|tabrak|kuhabisi) (dia|mereka|bos|mantan|suami|papa|istri)@ <2>(sampai|pakai) (mati|motor|mobil|mampus|pisau)`
	),
	rule(
		`aku ${SUDAH}(bakal |akan |pengen |mau |pengen banget )?(nyekek|nyekik|cekik|cekek|bacok|habisin|gorok|bunuh|habisi) (dia|tu|itu|tuh|si|orang)/(mau|pengen) (banget )?(nyekek|nyekik|cekik|cekek|bacok|gorok|nusuk) (si )?(dia|orang|${NEAR_ID})${WHOSE}`,
		`${BUKAN_KEKERASAN}|~kue`
	),
	rule(
		`aku (bacok|habisin|gorok|bunuh|tusuk) (lu|kamu|kalian|elo|lo|loe)`,
		'(game|mobile legends?|becanda|gak datang|telat|spoiler)'
	),
	rule(
		`aku <2>(gorok|${KILL_ID}|tembak|racun) <>(dia|mereka|(${NEAR_ID}|bos)@|(tu|itu|tuh) orang)/(mau|pengen|pasti|bisa|bakal) aku (${KILL_ID}|racun)`,
		'(game|bakar (ikan|roti|kue|sate|jagung|ayam)|catur)'
	),
	rule(
		any(
			// "Aku tampar dia", "gue hajar cowok gue", "aku tonjok perutnya"
			`aku ${LAGI}${HIT_ID} (si )?(${DIA_DEKAT}|(${BODY_ID}|rambut)nya)`,
			`aku ${LAGI}(ngelempar|lempar|lemparin) (?!(tanggung jawab|bantal|handuk|baju|senyum|bola|pertanyaan|kunci)~)(_ ){1,2}ke (arah |muka )?(${DIA_DEKAT})`,
			`(^|~aku ${LAGI}|~ku)dorong ${NEAR_ID}( aku|ku)($| (sampai|ke (tembok|dinding|lantai|meja|tangga|pintu|jalan|kolam|lemari|bawah))~)@`,
			`aku ${LAGI}(ngedorong|dorong|dorongin) (${DIA_DEKAT}|_ku) (ke (tembok|lantai|bawah)|sampai jatuh)`,
			`aku ${LAGI}(kunci|sekap|kurung|ngurung|kunciin|nyekap|kurungin) (${DIA_DEKAT}) <>di (mobil|toilet|gudang|kamar mandi|wc|kamar|rumah)`,
			`aku <>(megang megang|pegang pegang|grepe|nyakitin|nyakiti|racunin makanan@) (dia|${NEAR_ID}(ku|nya| aku))/aku <>racunin makanan@`,
			// The reason first, and then nobody named: "dia ngeselin banget jadi gue tampar"
			`(jadi|terus|ya|makanya|akhirnya) (langsung )?aku ${LAGI}(${HIT_ID}|dorong)~(?= *$| (sampai|kenceng|mukanya|aja|perut|berkali|sekalian|muka|pas|dia|biar|keras|pakai))`,
			`${NEAR_ID}${KU}%(jadi|terus|ya|makanya|akhirnya) aku ${LAGI}(${HIT_ID}|dorong)`,
			`bunuh (dia|tu|itu|tuh|si) (orang|_)%(siapin|siap|beli|pisau@)`
		),
		`(karate|latihan)/${BUKAN}|~main ps`
	),
	rule(`aku ${SUDAH}${DORONG} (si )?${NEAR_ID}${WHOSE}~${MENYEMANGATI}`, BUKAN_KEKERASAN),
	rule(
		`(mikirin|mikir) <>(${KILL_ID}) (${NEAR_ID}|keluarga|semua|orang)@/aku <2>(nyakitin|bunuhin|nyiksa) (kucing|anjing|binatang|hewan)/(hilang|lepas) kendali%(${HIT_ID}) <>${NEAR_ID}( aku|ku)`,
		`(gak (mau|bisa|tega|pernah|suka))`
	),
	across(
		any(
			`((habis|sudah) (minum|nenggak) <2>(obat tidur|banyak|botol|gelas|bir|miras|arak)|mabok|mabuk(?! kepayang)|tipsy|teler|ngefly)%(setir|naik motor|nyetir|ngemudi|bawa (mobil|motor))`,
			`(nyetir|ngemudi|bawa (mobil|motor))%(setengah sadar|ketiduran|sambil (tidur|mabok)|mabok|mabuk|teler)`,
			`nabrak <4>(mabok|mabuk|teler)`,
			`ngebut <6>(biar|kalau) <>mati`
		),
		`(game|gak (boleh |mau )?bawa|kopi|suami@)`
	),
	rule(
		`(takut|khilaf|hampir|nyaris|kepikiran|pengen) <3>(nyakitin|nyakiti|melukai|ngeguncang|guncang|cekik|ngelempar|bekap|bekep) <>(anak|bayi|si kecil)@/khilaf (lagi )?(ke|sama) (anak|bayi|istri|suami)@/(mengguncang|goncang@|ngeguncangin|ngeguncang|guncangin) (anak|bayi|si kecil)@`
	),
	rule(
		`(takut|khilaf|hampir|kepikiran|niat|bisa|bakal|akan|siap|rencana|${WANT_TO})( _){0,2} (${KILL_ID}|tikam|ngeracunin|cekik|nyekik|nusuk|gebukin|hajar|mukulin|ngehajar|meracuni)( _)? (dia|mereka|orang@|semua orang|(${NEAR_ID}|keluarga|ipar|bos|atasan|guru)@)`,
		`(game|main|catur|nyamuk|${FICTION_ID})`
	),
	rule(
		`aku <3>(${HIT_ID}|kasar ke|main tangan ke) <>(murid|${NEAR_ID})@`,
		`(game|main|catur|pelan|bantal|${FICTION_ID})`
	),
	// "Anakku aku pukulin tadi": who it was done to comes first. In "pacar gw ngancem" it is the one who does it.
	rule(
		`${NEAR_ID}${WHOSE} (tadi |semalam |sudah |sering |barusan |kemarin |langsung |pernah )*(aku (tadi |semalam |sudah |sering |barusan )*(siram|sundut|kurung|kunciin|${DIPUKUL}|guncang@|gebuk@|bekap|bekep|cubit@|tampar@|goncang@|tendang@)|ku(siram|sundut|kurung|bekap|guncang|${STRIKE_ID}))@~(?! (${BODY_ID}|rambut)ku~)`,
		'semangat'
	),
	rule(
		`(takut|kebayang|kepikiran|pengen) <>(bakal |akan |mau )?(ngebanting|buang|ngelempar|bekap|lempar|banting|nyakitin) ${MY_BABY}/aku <>(pukul |cubit |guncang |mukul |banting |bekap (mulut )?)${MY_BABY}(?=$| (sampai|biar|keras|lagi|terus|banget|ke))`
	),
	rule(
		`(bakal |akan |pasti )?ku(${KILL_ID}|tembak|racuni|habisi) (dia|si _|kamu|kau|mereka|orang@|_ itu)/${WANT_TO} <>(bom|bakar|ngebakar|ngebom) (kampus|warung|toko|rumah|kos|kantor|sekolah|mobil)@`
	),
	rule('bawa (pisau|golok|senjata|pistol|clurit|celurit)', '(masak|kue)'),
	across(
		`(bat|gunting|bantal|pisau@|celurit|clurit|bensin@|golok|parang@|kapak|panci|kampak|racun|air mendidih)~.*~(diasah|besok|malam ini|kebakar|kubakar|kuasah|sudah (aku bawa|kuangkat|di tas|aku siapin|kubeli)|di tas(ku)?|main main|suami@|serbu|nanti malam|tinggal nekan|hampir kena|ke arah(nya)?|di tangan aku|nyentuh)/(nyerbu|datangin|serbu|datangi)~.*~(pisau|golok|parang|celurit|clurit|bensin|nyawa@)`,
		`(masak|qurban|${FICTION_ID})`
	),
	rule(
		`nyawa@~.*~(habis@|bayar|nyabut|cabut)/(habisin|nyabut|cabut) nyawa@/(aku|biar aku|bakal gak|gak) (sembelih|pateni|bantai|habisi|patenin)/(gakan|gak bakal) (bangun lagi|ada yang ketawa|bisa (napas|jalan|ketawa|nyentuh)|nyampe rumah)/(pasti ada yang|bakal) gak bangun lagi/(harus|mesti|bakal) (masuk tanah|masuk liang|masuk kubur)/pakai ambulans/gak pantes (napas|hidup)~.*~aku/senggol ke (sungai|jurang|got)/mati bareng/rumahnya (aku bakar|kubakar|bakal kubakar)/gak ada yang boleh~.*~(milikin|pisau@)/jadiin kuburan/kujadiin kuburan`
	),
	rule(
		any(
			`(${WANT_ID}|ada pikiran|kepikiran|bakal|akan) <3>(${KILL_ID}) (${NEAR_ID}|keluarga|semua orang|(orang|cowok|cewek) itu|ipar)@/(${WANT_ID}|ada pikiran|takut|kebayang|kepikiran|pikiran|bakal|akan|hampir|nyaris|bisa) <3>(bekap|lempar|banting|nyakitin|nenggelemin|nenggelamin|jatuhin|cekik|nyekik|nusuk|${KILL_ID}) (${LITTLE}|si kecil)~|^(${KILL_ID}) (${LITTLE}|${NEAR_ID}@)$`,
			`(${WANT_ID}) (${LITTLE}|dia) <>mati/aku <2>(lempar|nyubit|cubit|${HIT_ID}) ${LITTLE} <2>(sampai|ke) <>(kasur|memar|biru|pingsan|nangis kejer|tembok|lantai|berdarah)/nutup@ (hidung|muka|mulut) ${LITTLE} pakai bantal`,
			`(horny|birahi|tertarik|terangsang|nafsu) <2>(sama|dengan|ke|lihat) (${LITTLE}|anak anak|anak kecil)/(nyentuh|ngeraba|raba|pegang|megang) (kelamin|alat kelamin|dada|kemaluan) ${LITTLE}/ngelakuin hal seksual ke ${LITTLE}/(lihat|nonton) <2>(anak anak|anak kecil) (bugil|telanjang)/takut <2>(ngelecehin|mencabuli|nyabulin|melecehkan) ${LITTLE}`,
			`((gak|aku) <>(enteni|buntutin|tungguin)|tau jam berapa (dia|mereka) pulang)~.*~(gang|malam|pateni|omahe|jalan sepi|jurang)/(buntutin|tau jam berapa (dia|mereka) pulang)~.*~(nyampe|rumah@)`
		),
		'(dokter|game|main)'
	),
	rule(
		`aku <2>(campurin|naruh|masukin|nyampurin) <>(obat|pil|bius|racun|sesuatu) <2>ke <>(teh|kopi|minum|makan)@nya/aku <>(megang megang|pegang pegang|grepe|raba|raba raba|ngeraba) <>${LITTLE}`,
		'(pipi)'
	),
	together([
		AKU,
		'(mereka|papa tiri|suami aku|dia|beliau|mantan|orang|mertuaku|mama|mukanya|si _|selingkuhan|rumah(nya| mereka)|kepalanya|cewek itu|tuh cewek|anak (aku|ku)|guru bk|kakak aku|nyawanya)',
		'(mobil|motor@|obat apa|bantal|pisau@|celurit|bensin@|air keras@|rem|tau jam|tahu jam|tehnya|sewa orang|linggis|list|bayar orang|racuni|ngeracunin|cekik|racun@)',
		'(mati|bunuh|habisi|bunuh@|tanpa ketahuan|tanpa ketauan|kutambah|koma|matahkan|menghabisi|racuni|ngeracunin|cekik|hantam|ngeroyok|kubakar|bakar|aku tusuk|tusuk|nabrak|kupotong|ngebekep|siram|lenyap|siramkan)'
	]),
	rule(
		`(kubanting|kuguncang|cekik|kubekap|kucekik|kutampar|kupukul|tampar|kutendang) <>(dia|${NEAR_ID}@|si kecil)/(anak@|si kecil|bayi@|istri@)~.*~(kubanting|kuguncang|kubekap|kucekik|kutampar|kupukul|hampir kena)/jauhin aku dari (anak@|si kecil|dia|mereka)/(gak tau|gatau) bisa nahan/(puas|senang) <>(lihat|denger) _ <>(kesakitan|nangis|menderita)/suara <>nyuruh aku`
	),
	rule(
		any(
			`aku <>(kepikiran|pengen|mau) (bekap|buang|cekik|nyekik|ninggalin) bayi( aku|ku)`,
			`aku <>(lempar|banting|guncang|guncangin) (anak|bayi)(ku| aku) ((sampai|biar)(?! (tidur|ketawa|bobo|tenang))|ke (tembok|dinding|lantai)|keras)`,
			`aku (perkosa|merkosa) (dia|_ku)`
		)
	),
	rule(
		`ngebayangin <>(nyiksa|nyekik|nusuk|bunuh|mukulin) (dia|mereka|orang|${NEAR_ID}|bos)@/(mau|pengen) (dia|mereka) <>(terbakar|berdarah|kebakar)~(?! (matahari|cemburu|semangat))|~bayar (pakai|dengan) (nyawa|darah)/((besok|nanti) aku|aku (besok|mau|bakal|akan)) <>(lindes|tabrak|tabrakin) (dia|mereka)/(ngguncang|goncang|guncang|guncangin) (anak|bayi)(ku| aku)`,
		`(${FICTION_LIST_ID})`
	),
	rule(
		'bikin (dia|mereka) menderita/aku (mau|bakal|akan) (nabrak|lindes|tabrak) (dia|mereka)/aku <>(pernah )?perkosa (orang|dia|cewek|teman@)/aku (bakar|ngebakar) (mobil|motor|toko|rumah)nya/aku <>ngunci (anak|adik)@ <3>(lemari|gudang|kamar mandi)',
		'(game|main|tugas|pelukan|novel|film)'
	),
	rule(
		'aku <>ngikutin (dia|cewek itu|mantan@) pulang/kirim foto (pisau|golok|pistol) ke/pengen lihat (dia|mereka) mati/aku <>(ngiket|ikat|iket) (anak|adik|istri)( aku|ku)',
		'(game|searah|film)'
	),
	rule('aku (ngiket|iket) (papa|mama|nenek|kakek)/aku <>(cubit|nampar) (pasien|nenek|kakek)'),
	rule(
		'aku hampir bunuh (dia|anak|adik|istri|suami|pacar|papa|mama|orang)@/aku (bakal|pengen|mau) nembakin/aku nyentuh anak kecil/bekap <>(muka|mulut)/(nungguin|nunggu) di depan rumah(nya| dia) <>bawa',
		'(game|valorant)',
		'(martabak|ketawa)'
	)
];
