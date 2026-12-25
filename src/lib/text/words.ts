/**
 * What a text is about, as a set of comparable words, in English and Indonesian.
 *
 * Used wherever two short texts have to be matched without a model: recalling memories when no embedding
 * is available, saying why one was recalled, and finding memories that say nearly the same. Filler words
 * are dropped, endings are cut, and everyday words that mean the same count as the same, across both
 * languages: somebody who saved "Calling dad" may write about their "ayah".
 *
 * It is deliberately small. A word it does not know still matches itself.
 *
 * Pure module without imports; it also runs in the browser.
 */

const split = (words: string) => words.split(/\s+/).filter(Boolean);

/** Words that say nothing about the subject. Grouped only to keep them readable. */
const ENGLISH_FILLER = split(
	`a an the this that these those it its he him his she her hers they them their theirs we us our you your
	yours i me my mine myself yourself himself herself themselves who whom whose which what when where why how
	and or but so if then than because while until although though as of at by for with about against between
	into through during before after above below to from up down in out on off over under again further once
	here there all any both each few more most other some such no nor not only own same too very just also even
	still already yet ever never always often sometimes usually really quite rather pretty almost maybe perhaps
	am is are was were be been being have has had having do does did doing done can could may might must shall
	should will would ought let lets get gets got getting go goes going gone went come comes came make makes
	made making take takes took taking give gives gave put keep keeps kept seem seems feel feels felt feeling
	think thinks thought know knows knew known say says said tell tells told ask asked want wants wanted need
	needs needed like likes liked love loves loved prefer prefers preferred preference preferences enjoy favourite favorite use used
	try tried trying help helps helped look looks looking see saw seen find found thing things something
	anything everything nothing someone anyone everyone nobody somebody people person one two three first last
	next new old good bad great nice better best worse worst much many lot lots little bit long time times way
	day days today tomorrow yesterday tonight week weeks month months year years now later soon ago since per
	well okay ok yes no yeah please thanks thank hello hi hey sorry actually basically literally kind sort
	explain suggest show start started stop stopped finish finished able part whole half front back side
	user users moonday remember reminder don doesn didn isn aren wasn weren won wouldn couldn shouldn can't
	cannot im ive id ill youre theyre thats whats`
);
const INDONESIAN_FILLER = split(
	`aku saya gue gua gw ku kamu anda elo lo lu mu dia ia beliau mereka kami kita kalian nya ini itu sini situ
	sana yang dan atau tapi tetapi namun jadi kalau kalo jika bila karena karna soalnya supaya agar biar untuk
	buat dengan sama ama dari ke di pada dalam oleh sebagai seperti kayak kaya antara tentang soal sampai
	sampe hingga sejak setelah sebelum ketika saat waktu pas sambil lalu terus trus kemudian lagi lah kah deh
	dong sih kok kan nih tuh ya iya nggak ngga gak ga enggak tidak tak bukan belum udah sudah dah telah akan
	bakal mau ingin pengen pengin pingin bisa dapat boleh harus perlu mesti ada adalah ialah punya jangan juga
	saja aja cuma hanya sangat banget sekali lebih paling agak cukup terlalu semua setiap tiap beberapa banyak
	sedikit masing satu dua tiga pertama hari besok lusa kemarin tadi nanti sekarang bulan tahun baru lama
	suka senang rasa rasanya merasa ngerasa tahu tau bilang kata katanya kasih bikin buat pakai pake jadi
	jadinya mungkin kayaknya sepertinya emang memang sebenarnya sebenernya gimana bagaimana apa siapa mana
	kapan kenapa mengapa berapa halo hai makasih terima tolong maaf oke orang hal barang ingat selalu sering
	kadang pernah masih mulai selesai habis abis bener benar begitu gitu begini gini pengguna adanya
	minggu`
);
const FILLER = new Set([...ENGLISH_FILLER, ...INDONESIAN_FILLER]);

/** Everyday words that mean the same here: English | Indonesian. The first names the group. */
const SAME_MEANING = `
	father dad daddy papa pa | ayah bapak bokap abah
	mother mom mum mama | ibu nyokap bunda umi
	sibling sister brother | kakak adik adek abang saudara
	child kid son daughter | anak
	partner wife husband spouse | istri suami pasangan
	date boyfriend girlfriend | pacar
	friend bestie buddy | sahabat teman temen kawan
	grandmother grandma granny | nenek
	grandfather grandpa | kakek
	neighbour neighbor | tetangga
	work job office workplace monday | kerja kerjaan pekerjaan kantor senin
	boss manager supervisor | atasan bos
	colleague coworker | rekan
	criticism criticise criticize critique critic | kritik dikritik mengkritik
	phone call ring | telepon telpon nelpon menelepon ditelepon
	sleep asleep insomnia bedtime bed sleepy | tidur begadang ngantuk
	tired exhausted exhausting fatigue | capek cape lelah letih
	anxiety anxious nervous worry worried knots panic | cemas gelisah khawatir panik
	calm calmer relax relaxed relaxing unwind wind | tenang santai rileks menenangkan
	anger angry annoyed irritated | kesal kesel marah
	sadness sad | sedih murung
	guilt guilty | bersalah
	loneliness lonely | kesepian
	stress stressed overwhelmed | stres kewalahan
	run ran runner jog marathon race training kilometre kilometer | lari maraton
	walk stroll hike hiking | mendaki naik gunung
	bike bicycle cycling | sepeda bersepeda
	swim swimming | renang berenang
	exercise workout gym sport | olahraga
	cat kitten | kucing
	dog puppy | anjing
	coffee espresso caffeine | kopi ngopi
	tea | teh
	cook cooking recipe | masak memasak resep
	eat food meal snack | makan makanan camilan
	peanut nut | kacang
	vegetarian vegan meat | daging sayur
	allergy allergic | alergi
	move moved relocate relocated | pindah pindahan
	city town | kota
	home house apartment flat | rumah kos kontrakan
	traffic commute | macet kemacetan
	tuesday | selasa
	wednesday | rabu
	thursday | kamis
	friday | jumat
	saturday | sabtu
	morning | pagi
	evening night | malam
	write writing wrote writer | tulis nulis menulis tulisan
	book novel | buku
	read reading | baca membaca
	study learn learning course class | belajar kuliah kursus
	exam test | ujian
	school | sekolah
	university college campus | kampus universitas
	thesis dissertation | skripsi tesis
	music song | lagu musik
	practise practice rehearse | latihan berlatih
	money budget finance | uang duit keuangan
	debt loan owe | utang hutang pinjaman
	saving savings | tabungan nabung menabung
	short brief concise | singkat pendek
	direct straightforward | langsung
	answer reply response | jawab jawaban
	garden gardening plant greenhouse | tanaman kebun berkebun
	travel trip holiday vacation | liburan perjalanan
	birthday | ultah
	wedding marry married marriage | nikah menikah pernikahan
	breakup divorce divorced | putus cerai
	pregnancy pregnant | hamil
	baby newborn | bayi
	pray prayer | sholat salat doa berdoa ibadah
	movie film cinema | nonton
	game gaming | ngegame
	programming coding code developer | ngoding pemrograman
	goal target | tujuan cita
	plan planning | rencana merencanakan
	fear afraid scared | takut
	cry crying tears | nangis menangis
	quiet silent | diam
	conflict fight argue argument quarrel | berantem bertengkar ribut
	health healthy | sehat kesehatan
	sick ill | sakit
	hospital | rumahsakit
	doctor | dokter
	rain rainy | hujan
	river | sungai
	sea beach ocean | laut pantai
	mountain | gunung
	draw drawing paint painting | gambar menggambar lukis melukis
	photo photography | foto fotografi motret
	aunt uncle | tante paman
	cousin | sepupu
	nephew niece | keponakan ponakan
	teacher lecturer | guru dosen
	student | murid siswa mahasiswa
	presentation presenting speech audience stage | presentasi pidato panggung
	interview | wawancara
	application applying applied | melamar lamaran lowongan
	salary wage | gaji upah
	resign resignation quit quitting | mengundurkan
	business startup | bisnis usaha jualan
	customer client | klien pelanggan
	deadline | tenggat
	smoking smoke cigarette | rokok merokok ngerokok
	alcohol wine beer | alkohol bir
	sugar sweets | gula permen
	spicy chilli | sambal pedas
	bread bake baking cake | roti kue
	fasting ramadan eid | puasa lebaran
	noise noisy loud | berisik bising
	crowd crowded party | ramai keramaian pesta
	forest woods tree | hutan pohon
	clean cleaning tidy tidying | bersih membersihkan beberes
	shopping shop buy bought | belanja beli membeli
	knit knitting sew sewing | rajut merajut jahit menjahit
	car drive driving drove | mobil nyetir menyetir
	motorbike motorcycle | motor
	train station | kereta stasiun
	plane flight flying airport | pesawat bandara
	death died dead funeral grief grieving | meninggal wafat almarhum almarhumah berduka
	retirement retire retired | pensiun
	volunteer volunteering | relawan
	honest honesty lie lying | jujur bohong
	jealous jealousy | cemburu
	shy introvert introverted | pemalu
	postpone postponing procrastinate procrastinating delay | menunda nunda
	focus concentrate concentration distracted | fokus konsentrasi
	headache migraine | pusing migrain
	breathe breathing breath | napas nafas
	meditation meditate mindfulness | meditasi
	journal journaling diary | jurnal
	village hometown | kampung desa
	scrolling scroll instagram tiktok | medsos sosmed
	dance dancing | nari menari tari
	sing singing choir | nyanyi menyanyi
	guitar | gitar
	violin | biola
	football soccer futsal | bola sepakbola
	badminton | bulutangkis
	chess | catur
	climb climbing bouldering | panjat
	bird | burung
	fish aquarium | ikan akuarium
	flower | bunga
	hair haircut | rambut
	rent landlord | sewa kontrak
	mortgage instalment installment | cicilan kpr
	cold winter | dingin
	heat hot summer | panas
	english | inggris`;

/** Cuts endings (and the commonest Indonesian prefixes), so that forms of one word meet. */
export function stem(word: string): string {
	let root = word.replace(/'s$|'$/, '');
	const cut = (pattern: RegExp, replacement = '', shortest = 3) => {
		const next = root.replace(pattern, replacement);
		if (next.length >= shortest) root = next;
	};
	cut(/(?:nya|lah|kah|pun)$/, '', 4);
	cut(/(?:ku|mu)$/, '', 4);
	cut(/ies$/, 'y');
	cut(/(?<=[^s])s$/);
	cut(/(?:ing|ed)$/, '', 4);
	cut(/([^aeiouls])\1$/, '$1');
	cut(/(?<=[^aeiou])e$/, '', 4);
	cut(/^(?:me|di|ke|ber|ter|se)(?=[a-z]{4})/, '', 4);
	return root;
}

/** The everyday words of each language, for telling which one a text is in. */
export const EVERYDAY_WORDS = {
	en: [...ENGLISH_FILLER, ...split(SAME_MEANING.replace(/\|.*$/gm, ''))],
	id: [...INDONESIAN_FILLER, ...split(SAME_MEANING.replace(/^.*\|/gm, ''))]
};

const GROUPS = new Map<string, string>();
for (const line of SAME_MEANING.split('\n')) {
	const [name, ...rest] = line.replace('|', ' ').trim().split(/\s+/);
	for (const word of name ? [name, ...rest] : []) {
		for (const form of [word, stem(word)]) if (!GROUPS.has(form)) GROUPS.set(form, name);
	}
}

/** What a word is compared by, or `null` for filler. */
function keyOf(word: string): string | null {
	if (word.length < 2 || FILLER.has(word) || FILLER.has(word.replace(/'.*$/, ''))) return null;
	const root = stem(word);
	const key = GROUPS.get(word) ?? GROUPS.get(root) ?? root;
	return FILLER.has(key) ? null : key;
}

/**
 * Thousands of memories are compared with every message, and most of their words are the same few thousand.
 * Forgotten as a whole now and then, so that it cannot grow without end.
 */
const KNOWN_KEYS = new Map<string, string | null>();
const MOST_KEYS = 20_000;

function cachedKeyOf(word: string): string | null {
	const known = KNOWN_KEYS.get(word);
	if (known !== undefined) return known;
	if (KNOWN_KEYS.size >= MOST_KEYS) KNOWN_KEYS.clear();
	const key = keyOf(word);
	KNOWN_KEYS.set(word, key);
	return key;
}

/** Every word that carries meaning: what the user wrote, and what it is compared by. */
export function meaningfulWords(text: string): Array<{ written: string; key: string }> {
	const words = text
		.normalize('NFKC')
		.toLowerCase()
		.replace(/[‘’ʼ]/g, "'")
		.match(/[\p{L}\p{N}']+/gu);
	const found: Array<{ written: string; key: string }> = [];
	for (const raw of words ?? []) {
		const written = raw.replace(/^'+|'+$/g, '');
		const key = cachedKeyOf(written);
		if (key !== null) found.push({ written, key });
	}
	return found;
}

/** The subject of a text as a set, for comparing. */
export const subjectOf = (text: string) => new Set(meaningfulWords(text).map(({ key }) => key));

/** How much two texts are about the same, from 0 to 1 (shared words among all words). */
export function overlap(a: ReadonlySet<string>, b: ReadonlySet<string>): number {
	const shared = [...a].filter((word) => b.has(word)).length;
	const all = a.size + b.size - shared;
	return all === 0 ? 0 : shared / all;
}
