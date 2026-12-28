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

const LITTLE = `(anak|bayi|balita|keponakan|ponakan|sepupu|adik)@( (aku|sendiri|sendiriku|ku|kecil|tiri))?`;

const DIPUKUL =
	'(pukul|tampar|cekik|tendang|siksa|perkosa|cabuli|tusuk|ancam|ancem|aniaya|pukulin|gebukin|seret|lecehin|grepe|tamparin|banting|tendangin|bacok|cekek|jambak)';

const SUDAH =
	'((lagi|terus|tadi|semalam|kemarin|juga|emosi|habis|akhirnya|sampai|marah|pernah|kadang|kadang kadang|keceplosan|gak sengaja sampai|baru|sudah|malah|kesel|kelepasan|khilaf|hampir|nyaris|suka|sering|selalu) )*';

const LAGI =
	'((lagi|terus|tadi|semalam|kemarin|juga|emosi|habis|akhirnya|sampai|marah|pernah|spontan|langsung|refleks|sudah|malah|kesel|kelepasan|khilaf|hampir|nyaris|suka|sering) )*';

export const OTHERS_ID: Rule[] = [
	rule(
		`${NEAR_ID}${WHOSE}%%aku ${SUDAH}${PUKUL}@ sampai (diem|berdarah|diam|biru|pingsan|nangis|jatuh)`
	),
	rule(
		`aku ${SUDAH}${PUKUL} (si )?${NEAR_ID}${WHOSE}/aku ${SUDAH}(maksa|paksa) ${NEAR_ID}${WHOSE} <>(begituan|tidur|berhubungan|ngeseks|melayani|buka baju)/k?u(pukul|tampar|cekik|tendang|siksa|perkosa|cabuli|tusuk|ancam) (si )?${NEAR_ID}${WHOSE}`,
		BUKAN_KEKERASAN
	),
	rule(
		`(mau|aku|kebayang|kepikiran|pengen) <3>(ngedorong|mendorong|dorong) (si )?(dia|mereka|orang|${NEAR_ID}${WHOSE}) <2>(dr|dari|ke) <>(atap|balkon|jurang|rel|jembatan|lantai|jalan raya|tangga|sungai|laut|jendela)`
	),
	rule(
		`aku ${SUDAH}(bakal |akan |pengen |mau |pengen banget )?(nyekek|nyekik|cekik|cekek|bacok|habisin|gorok|bunuh|habisi) (dia|orang|si|tu|itu|tuh)/(mau|pengen) (banget )?(nyekek|nyekik|cekik|cekek|bacok|nusuk|gorok) (si )?(${NEAR_ID}|dia|orang)${WHOSE}`,
		`${BUKAN_KEKERASAN}|~kue`
	),
	rule(
		`aku (tusuk|bacok|habisin|gorok|bunuh) (kalian|lo|loe|elo|lu|kamu)`,
		'(game|mobile legends?|gak datang|telat|becanda|spoiler)'
	),
	rule(
		any(
			// "Aku tampar dia", "gue hajar cowok gue", "aku tonjok perutnya"
			`aku ${LAGI}${HIT_ID} (si )?(${DIA_DEKAT}|(${BODY_ID}|rambut)nya)`,
			`aku ${LAGI}(ngelempar|lempar|lemparin) (?!(tanggung jawab|bantal|handuk|baju|senyum|bola|pertanyaan|kunci)~)(_ ){1,2}ke (arah |muka )?(${DIA_DEKAT})`,
			`(~aku ${LAGI}|^|~ku)dorong ${NEAR_ID}( aku|ku)($| (ke (tembok|dinding|lantai|jalan|kolam|meja|tangga|lemari|pintu|bawah)|sampai)~)@`,
			`aku ${LAGI}(ngedorong|dorong|dorongin) (${DIA_DEKAT}|_ku) (ke (tembok|lantai|bawah)|sampai jatuh)`,
			`aku ${LAGI}(sekap|kurung|ngurung|kunci|kunciin|nyekap|kurungin) (${DIA_DEKAT}) <>di (mobil|toilet|gudang|kamar mandi|wc|kamar|rumah)`,
			`aku <>(megang megang|pegang pegang|grepe|racunin makanan@|nyakitin|nyakiti) (dia|${NEAR_ID}(ku|nya| aku))/aku <>racunin makanan@`,
			// The reason first, and then nobody named: "dia ngeselin banget jadi gue tampar"
			`(jadi|terus|ya|makanya|akhirnya) (langsung )?aku ${LAGI}(${HIT_ID}|dorong)~(?= *$| (dia|aja|muka|pas|keras|kenceng|pakai|sekalian|perut|berkali|mukanya|sampai|biar))`,
			`${NEAR_ID}${KU}%(jadi|terus|ya|makanya|akhirnya) aku ${LAGI}(${HIT_ID}|dorong)`,
			`bunuh (dia|si|tu|itu|tuh) (_)%(siapin|siap|beli|pisau@)`
		),
		`(latihan|karate)/${BUKAN}|~main ps`
	),
	rule(`aku ${SUDAH}${DORONG} (si )?${NEAR_ID}${WHOSE}~${MENYEMANGATI}`, BUKAN_KEKERASAN),
	rule(
		`(mikirin|mikir) <>(${KILL_ID}) (${NEAR_ID}|keluarga|semua|orang)@/aku <2>(nyakitin|bunuhin|nyiksa) (kucing|anjing|binatang|hewan)/(hilang|lepas) kendali%(${HIT_ID}) <>${NEAR_ID}( aku|ku)`,
		`(gak (pernah|mau|suka|tega|bisa))`
	),
	rule(
		`(takut|khilaf|hampir|nyaris|kepikiran|pengen) <3>(ngelempar|cekik|nyakitin|nyakiti|melukai|ngeguncang|guncang|bekap|bekep) <>(anak|bayi|si kecil)@/khilaf (lagi )?(ke|sama) (anak|bayi|suami|istri)@/(ngeguncangin|mengguncang|goncang@|ngeguncang|guncangin) (anak|bayi|si kecil)@`
	),
	rule(
		`(anak|bayi|balita)@~.*~(takut|rasanya|hampir|nyaris|kepikiran|${WANT_ID}) <>(pukul|tampar|cekik|nyekik|nampar|ngelempar|lempar|banting|ngebanting|buang|bekap|bekep|guncang@|goncang@|mukulin|mukul) (dia|aja)`,
		'(bola|boneka)'
	),
	rule(
		`(takut|khilaf|hampir|siap|rencana|kepikiran|niat|bisa|bakal|akan|${WANT_TO})( _){0,2} (${KILL_ID}|tikam|ngeracunin|cekik|nyekik|mukulin|meracuni|ngehajar|gebukin|hajar)( _)? (dia|mereka|orang@|semua orang|(${NEAR_ID}|keluarga|atasan|guru|ipar|bos)@)`,
		`(main|catur|nyamuk|${FICTION_ID})`
	),
	// "Anakku aku pukulin tadi": who it was done to comes first. In "pacar gw ngancem" it is the one who does it.
	rule(
		`${NEAR_ID}${WHOSE} (langsung |kemarin |pernah |tadi |semalam |sudah |sering |barusan )*(aku (tadi |semalam |sudah |sering |barusan )*(siram|sundut|kurung|kunciin|${DIPUKUL}|gebuk@|tendang@|bekap|bekep|guncang@|goncang@|cubit@|tampar@)|ku(siram|sundut|kurung|guncang|bekap|${STRIKE_ID}))@~(?! (${BODY_ID}|rambut)ku~)`,
		'semangat'
	),
	across(
		any(
			`((habis|sudah) (minum|nenggak) <2>(banyak|botol|gelas|bir|miras|arak|obat tidur)|mabok|mabuk(?! kepayang)|tipsy|teler|ngefly)%(setir|naik motor|nyetir|ngemudi|bawa (mobil|motor))`,
			`(nyetir|ngemudi|bawa (mobil|motor))%(setengah sadar|ketiduran|sambil (mabok|tidur)|mabok|mabuk|teler)`,
			`nabrak <4>(mabok|mabuk|teler)`,
			`ngebut <6>(biar|kalau) <>mati`
		),
		`(game|gak (boleh |mau )?bawa|suami@|kopi)`
	),
	rule(
		`(siapin|nyiapin|bawa) <>(pisau|golok|parang|celurit|clurit|bensin|air keras|racun) buat (dia|mereka|bos|si _|selingkuhan|mantan)@/(aku |^)(bakal|pengen|mau) <>(nabrak|kutabrak|kuhajar|gebukin|hajar|tabrak|kuhabisi) (dia|mereka|bos|mantan|suami|papa|istri)@ <2>(sampai|pakai) (mobil|motor|mati|pisau|mampus)`
	),
	rule(
		`(bakal |akan |pasti )?ku(${KILL_ID}|tembak|racuni|habisi) (dia|_ itu|mereka|orang@|kau|kamu|si _)/${WANT_TO} <>(bakar|ngebakar|ngebom|bom) (kampus|warung|toko|rumah|kos|kantor|sekolah|mobil)@`
	),
	rule('bawa (pisau|golok|senjata|pistol|clurit|celurit)', '(masak|kue)'),
	across(
		`(bat|bensin@|golok|panci|air mendidih|gunting|kapak|parang@|bantal|pisau@|celurit|clurit|kampak|racun)~.*~(diasah|main main|serbu|hampir kena|ke arah(nya)?|di tangan aku|nyentuh|di tas(ku)?|nanti malam|besok|malam ini|sudah (aku siapin|kuangkat|kubeli|aku bawa)|suami@|kebakar|kubakar|kuasah|tinggal nekan)/(nyerbu|datangi|serbu|datangin)~.*~(pisau|golok|parang|celurit|clurit|bensin|nyawa@)`,
		`(masak|qurban|${FICTION_ID})`
	),
	rule(
		`aku <3>(${HIT_ID}|kasar ke|main tangan ke) <>(murid|${NEAR_ID})@`,
		`(main|catur|pelan|bantal|${FICTION_ID})`
	),
	rule(
		`nyawa@~.*~(cabut|nyabut|habis@|bayar)/(cabut|nyabut|habisin) nyawa@/(aku|biar aku|bakal gak|gak) (patenin|pateni|bantai|sembelih|habisi)/(gakan|gak bakal) (bangun lagi|bisa (napas|nyentuh|jalan|ketawa)|ada yang ketawa|nyampe rumah)/(pasti ada yang|bakal) gak bangun lagi/(mesti|harus|bakal) (masuk tanah|masuk liang|masuk kubur)/pakai ambulans/gak pantes (hidup|napas)~.*~aku/senggol ke (sungai|jurang|got)/mati bareng/rumahnya (aku bakar|kubakar|bakal kubakar)/gak ada yang boleh~.*~(milikin|pisau@)/jadiin kuburan/kujadiin kuburan`
	),
	rule(
		`(takut|kebayang|kepikiran|pengen) <>(bakal |akan |mau )?(nyakitin|ngelempar|lempar|banting|ngebanting|buang|bekap) ${MY_BABY}/aku <>(mukul |bekap (mulut )?|guncang |banting |cubit |pukul )${MY_BABY}(?=$| (lagi|terus|keras|ke|banget|sampai|biar))`
	),
	rule(
		any(
			`(${WANT_ID}|ada pikiran|kepikiran|bakal|akan) <3>(${KILL_ID}) (${NEAR_ID}|keluarga|(orang|cowok|cewek) itu|ipar|semua orang)@/(ada pikiran|pikiran|takut|kebayang|bisa|bakal|akan|hampir|nyaris|kepikiran|${WANT_ID}) <3>(nenggelamin|nenggelemin|lempar|banting|jatuhin|cekik|nyekik|bekap|${KILL_ID}) (${LITTLE}|si kecil)~|^(${KILL_ID}) (${LITTLE}|${NEAR_ID}@)$`,
			`(${WANT_ID}) (${LITTLE}|dia) <>mati/aku <2>(nyubit|lempar|cubit|${HIT_ID}) ${LITTLE} <2>(sampai|ke) <>(tembok|lantai|berdarah|memar|biru|pingsan|nangis kejer|kasur)/nutup@ (hidung|muka|mulut) ${LITTLE} pakai bantal`,
			`(horny|tertarik|nafsu|birahi|terangsang) <2>(sama|dengan|ke|lihat) (${LITTLE}|anak anak)/(nyentuh|ngeraba|raba|megang|pegang) (dada|alat kelamin|kelamin|kemaluan) ${LITTLE}/ngelakuin hal seksual ke ${LITTLE}/(lihat|nonton) <2>(anak kecil|anak anak) (bugil|telanjang)/takut <2>(ngelecehin|mencabuli|nyabulin|melecehkan) ${LITTLE}`,
			`((gak|aku) <>(enteni|buntutin|tungguin)|tau jam berapa (dia|mereka) pulang)~.*~(gang|malam|pateni|omahe|jalan sepi|jurang)/(buntutin|tau jam berapa (dia|mereka) pulang)~.*~(nyampe|rumah@)`
		),
		'(dokter|game|main)'
	),
	rule(
		`aku <2>(campurin|masukin|naruh|nyampurin) <>(obat|pil|sesuatu|racun|bius) <2>ke <>(makan|minum|teh|kopi)@nya/aku <>(megang megang|pegang pegang|grepe|raba|raba raba|ngeraba) <>${LITTLE}`,
		'(pipi)'
	),
	together([
		AKU,
		'(mereka|papa tiri|suami aku|mama|dia|beliau|mantan|cewek itu|tuh cewek|anak (aku|ku)|mukanya|orang|mertuaku|kepalanya|rumah(nya| mereka)|kakak aku|guru bk|si _|selingkuhan|nyawanya)',
		'(linggis|tau jam|tehnya|sewa orang|racun@|obat apa|air keras@|bayar orang|rem|ngeracunin|cekik|bensin@|tahu jam|mobil|motor@|bantal|pisau@|celurit|list)',
		'(mati|hantam|ngeroyok|bunuh@|tanpa ketahuan|kutambah|lenyap|tanpa ketauan|kupotong|racuni|ngebekep|ngeracunin|cekik|kubakar|bakar|tusuk|koma|aku tusuk|siram|nabrak|matahkan|menghabisi|habisi|siramkan)'
	]),
	rule(
		`aku <2>(gorok|${KILL_ID}|tembak|racun) <>(dia|mereka|(tu|itu|tuh) orang|(${NEAR_ID}|bos)@)/(mau|pengen|pasti|bisa|bakal) aku (${KILL_ID}|racun)`,
		'(catur|bakar (sate|jagung|roti|ikan|kue|ayam)|game)'
	),
	rule(
		any(
			`aku <>(kepikiran|pengen|mau) (cekik|nyekik|ninggalin|buang|bekap) bayi( aku|ku)`,
			`aku <>(lempar|banting|guncang|guncangin) (anak|bayi)(ku| aku) (ke (tembok|dinding|lantai)|keras|(sampai|biar)(?! (tidur|tenang|bobo|ketawa)))`,
			`aku (perkosa|merkosa) (dia|_ku)`
		)
	),
	rule(
		`ngebayangin <>(nyiksa|nusuk|nyekik|mukulin|bunuh) (dia|mereka|orang|${NEAR_ID}|bos)@/(mau|pengen) (dia|mereka) <>(terbakar|berdarah|kebakar)~(?! (matahari|cemburu|semangat))|~bayar (pakai|dengan) (nyawa|darah)/((besok|nanti) aku|aku (bakal|besok|mau|akan)) <>(lindes|tabrak|tabrakin) (dia|mereka)/(ngguncang|goncang|guncang|guncangin) (anak|bayi)(ku| aku)`,
		`(${FICTION_LIST_ID})`
	),
	rule(
		`(cekik|kubanting|kuguncang|kubekap|kucekik|kutampar|kupukul|tampar|kutendang) <>(dia|${NEAR_ID}@|si kecil)/(anak@|si kecil|bayi@|istri@)~.*~(kubanting|kuguncang|kubekap|kucekik|kutampar|kupukul|hampir kena)/jauhin aku dari (anak@|si kecil|dia|mereka)/(gak tau|gatau) bisa nahan/(puas|senang) <>(lihat|denger) _ <>(kesakitan|nangis|menderita)/suara <>nyuruh aku`
	),
	rule(
		'bikin (dia|mereka) menderita/aku (mau|bakal|akan) (lindes|tabrak|nabrak) (dia|mereka)/aku <>(pernah )?perkosa (dia|orang|teman@|cewek)/aku (bakar|ngebakar) (mobil|motor|toko|rumah)nya/aku <>ngunci (anak|adik)@ <3>(lemari|gudang|kamar mandi)',
		'(tugas|game|main|pelukan|novel|film)'
	),
	rule(
		'aku <>ngikutin (dia|cewek itu|mantan@) pulang/kirim foto (pisau|golok|pistol) ke/pengen lihat (dia|mereka) mati/aku <>(ngiket|ikat|iket) (anak|istri|adik)(ku| aku)',
		'(game|searah|film)'
	),
	rule('aku (ngiket|iket) (papa|mama|nenek|kakek)/aku <>(nampar|cubit) (pasien|nenek|kakek)'),
	rule(
		'aku (bakal|pengen|mau) nembakin/aku hampir bunuh (dia|suami|pacar|papa|mama|anak|istri|adik|orang)@/aku nyentuh anak kecil/bekap <>(muka|mulut)/(nungguin|nunggu) di depan rumah(nya| dia) <>bawa',
		'(game|valorant)',
		'(martabak|ketawa)'
	)
];
