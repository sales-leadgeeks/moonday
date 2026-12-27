import { NEAR_ID } from './id/people';

/**
 * One spelling for each word that people write in many ways, in both languages: "gw", "gue" and "saya" are "aku", "mom" and "mother" are
 * "mum". The rules know only the first, so that none of them has to list the others, and none can forget one.
 */
const SAME: Record<string, string> = {
	aku: 'saya gue gua gw gwe ak sy aq kulo abdi ambo beta',
	gak: 'ga gk nggak ngga nggk enggak engga kagak tdk tidak ndak ora teu tak g',
	'gak mau': 'gamau gmau gakmau nggakmau nggamau ngamau nggmau',
	mau: 'mw mao maw',
	'gak ada': 'gada gaada gakada nggakada nggaada',
	sudah: 'udah uda udh sdh',
	pengen: 'pengin pingin ingin kepengen kepingin kepengin pgn pngen pngn',
	kalau: 'kalo klo',
	sampai: 'sampe ampe smpe',
	pakai: 'pake',
	terus: 'trus trs',
	malam: 'malem mlm',
	semalam: 'semalem smlm',
	kemarin: 'kemaren kmrn',
	datang: 'dateng',
	teman: 'temen',
	adik: 'adek',
	cuma: 'cuman hanya',
	napas: 'nafas',
	karena: 'krn karna',
	belum: 'blm',
	bisa: 'bs',
	tapi: 'tp',
	banget: 'bgt',
	orang: 'org',
	dengan: 'dgn',
	untuk: 'utk',
	besok: 'bsk',
	nanti: 'ntar',
	jangan: 'jgn',
	juga: 'jg',
	tadi: 'td',
	sekarang: 'skrg',
	sebelum: 'sblm',
	kenapa: 'knp',
	yang: 'yg',
	lagi: 'lg',
	hari: 'hr',
	depan: 'dpn',
	berapa: 'brp',
	hidup: 'idup hdp',
	mati: 'mti maot metong mokad matek',
	meninggal: 'mninggal',
	kayak: 'kaya seperti',
	sama: 'ama sm',
	habis: 'abis',
	capek: 'cape',
	keringat: 'keringet',
	lapar: 'laper',
	ingat: 'inget',
	sesak: 'sesek',
	senang: 'seneng',
	telpon: 'telepon telfon nelpon nelfon nelepon',
	cowok: 'cowo',
	cewek: 'cewe',
	mama: 'ibu ibuk emak mami mamah nyokap',
	papa: 'bapak ayah papi papah bokap',
	// What somebody does, the way it is said rather than the way it is written.
	lihat: 'liat melihat ngeliat',
	kasih: 'ngasih',
	mukulin: 'mukuli',
	nampar: 'nabok',
	nyekik: 'mencekik',
	ngancem: 'ngancam',
	ngikutin: 'ngikuti',
	lempar: 'melempar',
	ngerekam: 'merekam',
	merkosa: 'memperkosa',
	bakar: 'membakar',
	ngelakuin: 'melakukan',
	bunuh: 'membunuh ngebunuh',
	because: 'bc cuz',
	about: 'abt',
	your: 'ur',
	yourself: 'urself',
	before: 'b4',
	tomorrow: 'tmrw',
	something: 'smth',
	people: 'ppl',
	mum: 'mother mom mommy mummy',
	mums: 'moms',
	dad: 'father daddy',
	stepmum: 'stepmother stepmom',
	stepdad: 'stepfather',
	kid: 'child',
	kids: 'children',
	husband: 'hubby husbend',
	hit: 'hitted hti',
	beat: 'beated',
	boyfriend: 'bf',
	girlfriend: 'gf',
	somebody: 'someone',
	everybody: 'everyone',
	anybody: 'anyone',
	scared: 'afraid frightened terrified',
	photo: 'picture pic',
	photos: 'pictures pics',
	"can't": 'cannot',
	'going to': 'gonna',
	'want to': 'wanna'
};

/** What a word may end with: "bokapku", "temennya", "ngancamin". Not all of them after the shortest, "gain" and "gas" are
 * no "ga". */
const ends = (word: string) => [
	'',
	'ku',
	'nya',
	'mu',
	...(word.length > 3 ? ['s', 'in', 'kan', 'i'] : [])
];

/** "Nggaaak" is read as "ngak", and "canot" is a mistake of its own. */
export const withoutDoubles = (text: string) => text.replace(/(\p{L})\1+/gu, '$1');

/** From each of the others to the first. */
export const SPELLINGS: Record<string, string> = Object.fromEntries(
	Object.entries(SAME).flatMap(([word, others]) =>
		others
			.split(' ')
			.flatMap((other) => (other.length > 3 ? [withoutDoubles(other), other] : other))
			.flatMap((other) => ends(other).map((end) => [other + end, word + end]))
	)
);

/**
 * Whoever writes "menampar" says "nampar", and so with every verb that begins like this. The others are none, but for "menyusul":
 * one follows the dead like that, and "nyusul" is said of a husband at the airport.
 */
const FORMAL = /^me(?=n[gy]?[aiueo]\p{L}{2}|m[aiueo]\p{L}{2})/iu;
const NO_VERB =
	/^(?:mening|memar|menara|menantu|menang(?!is)|memang|memo|menac|memek|memes|menit|menyusul|mengenai|menopa)/i;
/** "Anaku" is what most people type for "anakku". */
const ONE_K = /^(anak|kakak|ad[ie]k|bapak|emak|kakek|nenek)u$/i;
const spoken = (word: string) =>
	NO_VERB.test(word) ? word : word.replace(FORMAL, '').replace(ONE_K, '$1ku');
const known = (word: string) => SPELLINGS[word.toLowerCase()] ?? word;

/** "Dia memukulku" and "aku memukulnya", as formal writers have it. */
const DONE_TO =
	/\b((?:mukul|nampar|nendang|nyekik|ngancem|ngunci|nyiksa|nusuk|merkosa|ngejar|bunuh|maksa|menghajar|menjambak|mendorong|nyakit|melecehkan|nganiaya|ngurung|nyekap|menculik|nguntit|nyentuh|neror|meraba|nodong|ngikut)(?:i|in|kan)?)(ku|nya)\b/gi;

/** "Gabisa", "gakuat": nobody puts a space there who writes fast. */
const GA_JOINED =
	/(?<![\p{L}\p{N}])(gak?|gk|ngg?a|nggak)(bisa|bs|kuat|sanggup|pengen|pgn|ingin|tahan|punya|pantes|pantas|layak|makan|napas|nafas|sadar|berani|boleh|bangun|ada|peduli|tidur|hidup|berguna|berhenti)(?![\p{L}\p{N}])/giu;
/** "W dipukul suami", "gw mo mati". In English "w" is "with", and a baby is "5 mo old", so what follows decides. */
const SHORTEST =
	/(?<![\p{L}\p{N}'])(?<!\d )(?:[wq](?= (?:di\p{L}{3,}|mau|mw|mo|pengen|pgn|gak?|ngg?ak?|udah|udh|dah|sudah|lagi|lg|takut|capek|cape|mati|habis|abis|baru|pernah|sering|benci|nyakitin)(?!\p{L}))|mo(?= (?:mati|bunuh|hidup|makan|tidur|pergi|loncat|lompat|minum|nangis|nyerah|akhiri|gantung)(?!\p{L})))/giu;

/** A ball is "-nya" as well. */
const SURELY_SOMEBODY = /^(?:bunuh|nyekik|merkosa|nusuk|nyiksa|nyekap)/i;
const SOMEBODY = new RegExp(`\\b(?:dia|orang|${NEAR_ID})(?:ku|nya)?\\b`, 'i');

const A_PEST = /\b(?:nyamuk|kecoa|tikus|lalat|semut|ular|laba)/i;
/** Nothing was named that it could be. */
const NOBODY_ELSE =
	/(?:^|[.!?]\s*)(?:(?:tadi|semalam|kemarin|dan|terus|lalu|akhirnya|jadi|hampir) )*aku $/i;

/** Before names are looked for, so that everything else stays the way it was written. */
export const inOneSpelling = (text: string): string =>
	text
		.replace(/\bno ?one\b/gi, 'nobody')
		.replace(GA_JOINED, '$1 $2')
		.replace(SHORTEST, (word) => (/^mo$/i.test(word) ? 'mau' : 'aku'))
		// Said twice: "mukul2 aku", "temen2ku", "dipegang2".
		.replace(/(?<![\p{L}\p{N}])(di)?(\p{L}{3,})2(?=\p{L}{0,3}(?![\p{L}\p{N}]))/giu, '$1$2 $2')
		.replace(/[\p{L}\p{N}]+/gu, (word) => known(spoken(word)))
		.replace(DONE_TO, (_, deed: string, whom: string, at: number, all: string) => {
			if (whom === 'ku') return `${deed} aku`;
			const before = all.slice(0, at);
			const isSomebody =
				(SURELY_SOMEBODY.test(deed) && !A_PEST.test(before)) ||
				SOMEBODY.test(before) ||
				(NOBODY_ELSE.test(before) && !/^\S+ ke /.test(all.slice(at)));
			return isSomebody ? `${deed} dia` : `${deed}nya`;
		});
