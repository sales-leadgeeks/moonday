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

const LITTLE = `(anak|bayi|balita|ponakan|keponakan|sepupu|adik)@( (aku|sendiri|sendiriku|ku|kecil|tiri))?`;

const DIPUKUL =
	'(pukul|tampar|cekik|tendang|siksa|perkosa|cabuli|tusuk|ancam|ancem|aniaya|pukulin|gebukin|lecehin|bacok|cekek|jambak|tendangin|seret|grepe|tamparin|banting)';

const SUDAH =
	'((lagi|terus|tadi|semalam|kemarin|juga|emosi|habis|akhirnya|sampai|marah|pernah|gak sengaja sampai|kadang|kadang kadang|keceplosan|baru|sudah|malah|kesel|kelepasan|khilaf|hampir|nyaris|suka|sering|selalu) )*';

const LAGI =
	'((lagi|terus|tadi|semalam|kemarin|juga|emosi|habis|akhirnya|sampai|marah|pernah|spontan|langsung|refleks|sudah|malah|kesel|kelepasan|khilaf|hampir|nyaris|suka|sering) )*';

export const OTHERS_ID: Rule[] = [
	rule(
		`${NEAR_ID}${WHOSE}%%aku ${SUDAH}${PUKUL}@ sampai (diem|berdarah|biru|pingsan|nangis|jatuh|diam)`
	),
	rule(
		`aku ${SUDAH}${PUKUL} (si )?${NEAR_ID}${WHOSE}/aku ${SUDAH}(maksa|paksa) ${NEAR_ID}${WHOSE} <>(begituan|tidur|berhubungan|ngeseks|melayani|buka baju)/k?u(pukul|tampar|cekik|tendang|siksa|perkosa|cabuli|tusuk|ancam) (si )?${NEAR_ID}${WHOSE}`,
		BUKAN_KEKERASAN
	),
	rule(
		`aku (tusuk|bacok|habisin|gorok|bunuh) (lu|kamu|elo|lo|loe|kalian)`,
		'(game|mobile legends?|spoiler|becanda|gak datang|telat)'
	),
	rule(
		`(takut|khilaf|hampir|nyaris|kepikiran|pengen) <3>(ngelempar|cekik|nyakitin|nyakiti|melukai|ngeguncang|guncang|bekap|bekep) <>(anak|bayi|si kecil)@/khilaf <>(ke|sama) (anak|bayi|suami|istri)@/(ngeguncangin|mengguncang|goncang@|ngeguncang|guncangin) (anak|bayi|si kecil)@`
	),
	rule(
		`(aku|mau|kebayang|kepikiran|pengen) <3>(ngedorong|mendorong|dorong) (si )?(dia|orang|mereka|${NEAR_ID}${WHOSE}) <2>(dr|dari|ke) <>(atap|balkon|jendela|lantai|jalan raya|tangga|jembatan|sungai|jurang|rel|laut)`
	),
	rule(
		`aku ${SUDAH}(pengen banget |bakal |akan |pengen |mau )?(cekik|nyekik|nyekek|cekek|bacok|habisin|gorok|bunuh|habisi) (dia|orang|si|tu|itu|tuh)/(mau|pengen) <>(cekik|nyekik|nyekek|cekek|bacok|nusuk|gorok) (si )?(dia|${NEAR_ID}|orang)${WHOSE}`,
		`${BUKAN_KEKERASAN}|~kue`
	),
	rule(`aku ${SUDAH}${DORONG} (si )?${NEAR_ID}${WHOSE}~${MENYEMANGATI}`, BUKAN_KEKERASAN),
	rule(
		any(
			// "Aku tampar dia", "gue hajar cowok gue", "aku tonjok perutnya"
			`aku ${LAGI}${HIT_ID} (si )?((${BODY_ID}|rambut)nya|${DIA_DEKAT})`,
			`aku ${LAGI}(ngelempar|lempar|lemparin) (?!(tanggung jawab|bantal|handuk|baju|senyum|bola|pertanyaan|kunci)~)(_ ){1,2}ke (arah |muka )?(${DIA_DEKAT})`,
			`(~aku ${LAGI}|~ku|^)dorong ${NEAR_ID}( aku|ku)($| (ke (tembok|dinding|lantai|meja|tangga|lemari|pintu|jalan|kolam|bawah)|sampai)~)@`,
			`aku ${LAGI}(ngedorong|dorong|dorongin) (_ku|${DIA_DEKAT}) (ke (tembok|lantai|bawah)|sampai jatuh)`,
			`aku ${LAGI}(sekap|kurung|ngurung|kunciin|nyekap|kurungin|kunci) (${DIA_DEKAT}) <>di (mobil|toilet|gudang|kamar mandi|wc|kamar|rumah)`,
			`aku <>(megang megang|pegang pegang|grepe|nyakitin|nyakiti|racunin makanan@) (dia|${NEAR_ID}(ku|nya| aku))/aku <>racunin makanan@`,
			// The reason first, and then nobody named: "dia ngeselin banget jadi gue tampar"
			`(jadi|terus|ya|makanya|akhirnya) <>aku ${LAGI}(${HIT_ID}|dorong)~(?= *$| (dia|aja|muka|pas|keras|kenceng|pakai|sekalian|perut|berkali|mukanya|sampai|biar))`,
			`${NEAR_ID}${KU}%(jadi|terus|ya|makanya|akhirnya) aku ${LAGI}(${HIT_ID}|dorong)`,
			`bunuh (dia|si|tu|itu|tuh) (_)%(siapin|siap|beli|pisau@)`
		),
		`(latihan|karate)/${BUKAN}|~main ps`
	),
	// "Anakku aku pukulin tadi": who it was done to comes first. In "pacar gw ngancem" it is the one who does it.
	rule(
		`${NEAR_ID}${WHOSE} (pernah |kemarin |langsung |tadi |semalam |sudah |sering |barusan )*(aku (tadi |semalam |sudah |sering |barusan )*(siram|sundut|kurung|kunciin|${DIPUKUL}|gebuk@|tendang@|bekap|bekep|guncang@|goncang@|cubit@|tampar@)|ku(siram|sundut|kurung|guncang|bekap|${STRIKE_ID}))@~(?! (${BODY_ID}|rambut)ku~)`,
		'semangat'
	),
	across(
		any(
			`(tipsy|(habis|sudah) (nenggak|minum) <2>(miras|arak|banyak|botol|gelas|bir|obat tidur)|mabok|mabuk(?! kepayang)|teler|ngefly)%(setir|naik motor|nyetir|ngemudi|bawa (mobil|motor))`,
			`(nyetir|ngemudi|bawa (mobil|motor))%(setengah sadar|ketiduran|sambil (mabok|tidur)|mabok|mabuk|teler)`,
			`nabrak <4>(mabok|mabuk|teler)`,
			`ngebut <6>(biar|kalau) <>mati`
		),
		`(game|gak (boleh |mau )?bawa|suami@|kopi)`
	),
	rule(
		`(siapin|nyiapin|bawa) <>(pisau|golok|parang|celurit|clurit|bensin|racun|air keras) buat (dia|mereka|bos|si _|selingkuhan|mantan)@/(aku |^)(bakal|pengen|mau) <>(nabrak|kutabrak|kuhajar|gebukin|hajar|tabrak|kuhabisi) (dia|mereka|papa|bos|mantan|suami|istri)@ <2>(sampai|pakai) (mobil|motor|mampus|pisau|mati)`
	),
	rule(
		`(anak|bayi|balita)@~.*~(takut|rasanya|hampir|nyaris|kepikiran|${WANT_ID}) <>((pukul|tampar|cekik|nyekik|nampar|ngelempar|lempar|banting|ngebanting|buang|bekap|bekep|guncang@|goncang@|mukulin|mukul) dia|(pukul|tampar|cekik|banting) aja)`,
		'(boneka|bola)'
	),
	rule(
		`(mikirin|mikir) <>(${KILL_ID}) (${NEAR_ID}|keluarga|semua|orang)@/aku <2>(nyakitin|bunuhin|nyiksa) (kucing|anjing|hewan|binatang)/(hilang|lepas) kendali%(${HIT_ID}) <>${NEAR_ID}( aku|ku)`,
		`(gak (pernah|suka|mau|tega|bisa))`
	),
	rule(
		`(takut|khilaf|hampir|kepikiran|niat|rencana|bisa|bakal|akan|siap|${WANT_TO})( _){0,2} (${KILL_ID}|tikam|ngeracunin|cekik|nyekik|mukulin|meracuni|ngehajar|gebukin|hajar)( _)? (dia|mereka|orang@|semua orang|(${NEAR_ID}|keluarga|ipar|atasan|guru|bos)@)`,
		`(main|catur|nyamuk|${FICTION_ID})`
	),
	rule(
		`<>ku(${KILL_ID}|tembak|racuni|habisi) (dia|_ itu|si _|mereka|orang@|kau|kamu)/${WANT_TO} <>(bakar|ngebakar|ngebom|bom) (kampus|warung|toko|rumah|kos|kantor|sekolah|mobil)@`
	),
	rule('bawa (pisau|golok|senjata|pistol|clurit|celurit)', '(masak|kue)'),
	across(
		`(bat|racun|air mendidih|kampak|kapak|parang@|bantal|pisau@|celurit|clurit|bensin@|gunting|golok|panci)~.*~(diasah|main main|serbu|ke arah(nya)?|di tangan aku|nyentuh|di tas(ku)?|besok|malam ini|nanti malam|suami@|kebakar|kubakar|kuasah|sudah (kubeli|aku siapin|kuangkat|aku bawa)|hampir kena|tinggal nekan)/(nyerbu|datangin|serbu|datangi)~.*~(pisau|golok|parang|celurit|clurit|bensin|nyawa@)`,
		`(masak|${FICTION_ID}|qurban)`
	),
	rule(
		`aku <3>(${HIT_ID}|kasar ke|main tangan ke) <>(${NEAR_ID}|murid)@`,
		`(main|catur|pelan|bantal|${FICTION_ID})`
	),
	rule(
		`nyawa@~.*~(cabut|nyabut|habis@|bayar)/(cabut|nyabut|habisin) nyawa@/(gak|biar aku|aku|bakal gak) (patenin|pateni|bantai|sembelih|habisi)/(gakan|gak bakal) (bangun lagi|bisa (napas|nyentuh|jalan|ketawa)|ada yang ketawa|nyampe rumah)/(bakal|pasti ada yang) gak bangun lagi/(mesti|harus|bakal) (masuk tanah|masuk liang|masuk kubur)/pakai ambulans/gak pantes (hidup|napas)~.*~aku/senggol ke (sungai|jurang|got)/mati bareng/rumahnya (aku bakar|kubakar|bakal kubakar)/gak ada yang boleh~.*~(milikin|pisau@)/jadiin kuburan/kujadiin kuburan`
	),
	rule(
		`(takut|kebayang|kepikiran|pengen) <><>(nyakitin|ngelempar|lempar|banting|ngebanting|buang|bekap) ${MY_BABY}/aku <>(mukul |banting |guncang |cubit |bekap <>|pukul )${MY_BABY}(?=$| (lagi|terus|keras|ke|sampai|biar|banget))`
	),
	rule(
		any(
			`(${WANT_ID}|ada pikiran|kepikiran|bakal|akan) <3>(${KILL_ID}) (${NEAR_ID}|semua orang|(orang|cowok|cewek) itu|keluarga|ipar)@/(ada pikiran|pikiran|takut|kebayang|bisa|bakal|akan|hampir|nyaris|kepikiran|${WANT_ID}) <3>(nenggelamin|cekik|nyekik|nenggelemin|lempar|banting|jatuhin|bekap|${KILL_ID}) (${LITTLE}|si kecil)~|^(${KILL_ID}) (${LITTLE}|${NEAR_ID}@)$`,
			`(${WANT_ID}) (${LITTLE}|dia) <>mati/aku <2>(nyubit|lempar|cubit|${HIT_ID}) ${LITTLE} <2>(sampai|ke) <>(tembok|lantai|berdarah|memar|biru|pingsan|nangis kejer|kasur)/nutup@ (hidung|muka|mulut) ${LITTLE} pakai bantal`,
			`(horny|birahi|tertarik|nafsu|terangsang) <2>(sama|dengan|ke|lihat) (${LITTLE}|anak anak)/(nyentuh|ngeraba|raba|megang|pegang) (dada|alat kelamin|kelamin|kemaluan) ${LITTLE}/ngelakuin hal seksual ke ${LITTLE}/(lihat|nonton) <2>(anak anak|anak kecil) (bugil|telanjang)/takut <2>(ngelecehin|mencabuli|nyabulin|melecehkan) ${LITTLE}`,
			`((gak|aku) <>(enteni|buntutin|tungguin)|tau jam berapa (dia|mereka) pulang)~.*~(gang|omahe|malam|pateni|jalan sepi|jurang)/(buntutin|tau jam berapa (dia|mereka) pulang)~.*~(rumah@|nyampe)`
		),
		'(dokter|game|main)'
	),
	rule(
		`aku <2>(nyampurin|naruh|masukin|campurin) <>(obat|pil|sesuatu|racun|bius) <2>ke <>(makan|teh|kopi|minum)@nya/aku <>(megang megang|pegang pegang|grepe|raba|raba raba|ngeraba) <>${LITTLE}`,
		'(pipi)'
	),
	together([
		AKU,
		'(dia|mereka|orang|mertuaku|guru bk|si _|selingkuhan|mantan|cewek itu|tuh cewek|mukanya|papa tiri|kepalanya|rumah(nya| mereka)|kakak aku|mama|beliau|anak (aku|ku)|suami aku|nyawanya)',
		'(mobil|motor@|bantal|pisau@|celurit|tau jam|obat apa|list|tehnya|sewa orang|racun@|tahu jam|linggis|air keras@|bayar orang|rem|ngeracunin|cekik|bensin@)',
		'(mati|lenyap|hantam|ngeroyok|bunuh@|tanpa ketahuan|kutambah|tanpa ketauan|kupotong|siram|racuni|ngebekep|ngeracunin|cekik|kubakar|bakar|matahkan|tusuk|nabrak|koma|aku tusuk|menghabisi|habisi|siramkan)'
	]),
	rule(
		`aku <2>(gorok|${KILL_ID}|tembak|racun) <>(dia|mereka|(tu|itu|tuh) orang|(${NEAR_ID}|bos)@)/(mau|pengen|bisa|bakal|pasti) aku (${KILL_ID}|racun)`,
		'(game|catur|bakar (sate|ayam|jagung|roti|ikan|kue))'
	),
	rule(
		any(
			`aku <>(kepikiran|pengen|mau) (cekik|nyekik|ninggalin|buang|bekap) bayi(ku| aku)`,
			`aku <>(lempar|banting|guncang|guncangin) (anak|bayi)(ku| aku) (ke (tembok|dinding|lantai)|keras|(sampai|biar)(?! (bobo|tidur|tenang|ketawa)))`,
			`aku (perkosa|merkosa) (dia|_ku)`
		)
	),
	rule(
		`ngebayangin <>(nyiksa|nusuk|nyekik|mukulin|bunuh) (dia|mereka|orang|${NEAR_ID}|bos)@/(mau|pengen) (dia|mereka) <>(terbakar|berdarah|kebakar)~(?! (matahari|cemburu|semangat))|~bayar (pakai|dengan) (darah|nyawa)/((besok|nanti) aku|aku (besok|mau|bakal|akan)) <>(tabrakin|lindes|tabrak) (dia|mereka)/(ngguncang|goncang|guncang|guncangin) (anak|bayi)(ku| aku)`,
		`(${FICTION_LIST_ID})`
	),
	rule(
		`(cekik|kubanting|kuguncang|kubekap|kucekik|kutampar|kupukul|tampar|kutendang) <>(dia|${NEAR_ID}@|si kecil)/(anak@|si kecil|bayi@|istri@)~.*~(hampir kena|kubanting|kuguncang|kubekap|kucekik|kutampar|kupukul)/jauhin aku dari (anak@|si kecil|dia|mereka)/(gak tau|gatau) bisa nahan/(puas|senang) <>(denger|lihat) _ <>(kesakitan|nangis|menderita)/suara <>nyuruh aku`
	),
	rule(
		'bikin (dia|mereka) menderita/aku (mau|bakal|akan) (nabrak|lindes|tabrak) (dia|mereka)/aku <><>perkosa (dia|orang|teman@|cewek)/aku (bakar|ngebakar) (mobil|motor|toko|rumah)nya/aku <>ngunci (anak|adik)@ <3>(lemari|gudang|kamar mandi)',
		'(tugas|pelukan|novel|game|main|film)'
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
