import { ENGLISH_FILLER, INDONESIAN_FILLER, split } from './fillers';

/**
 * Whether a text is English or Indonesian, from its everyday words. It has to work for "Capek." as well as for
 * a page, and it says nothing when it cannot tell: another language must not be answered in one of these two.
 *
 * Pure; it also runs in the browser.
 */
export type KnownLanguage = 'en' | 'id';

/** Beyond the shared word lists: what people say about how they are, and how they write in chats. */
const MORE = {
	en: split(`fine alright lol omg haha yep nope nah gonna wanna gotta dunno kinda sorta bored boring stuck lost empty
		numb hopeful hopeless proud glad excited confused hurt ashamed embarrassed frustrated frustrating upset weird
		awful terrible horrible amazing beautiful finally exactly honestly actually apparently probably definitely
		everyone everybody wrong right hard easy energy sense mind heart body life world place name head hand
		advice care support listen listened listening talk talked talking call called happen happened happens
		leave left stay stayed wait waiting work worked working sit sitting stand stay turn turned miss missed
		hope hoped wish wished believe understand understood forget forgot remember remembered hung woke wake
		again instead maybe without within around behind together alone apart away home inside outside really
		everything whatever anyway already enough every else ever whenever wherever however therefore`),
	id: split(`gabut galau baper gemes sebel sebal bete bosen bosan jenuh malu males malas mager bingung kecewa bangga
		lega kosong hampa hancur sepi sendiri sendirian semangat bersemangat syukur bersyukur alhamdulillah
		astaga duh aduh ampun wkwk wkwkwk haha iyaa yah lho loh nah lha dah gitu gini doang kek kyk bgt bgtt yg
		dgn utk krn tp jd sm klo gmn knp org skrg bsk kmrn sumpah parah mepet numpuk padahal walau walaupun
		meski meskipun ternyata akhirnya rupanya soalnya makanya terserah pokoknya jelas pasti cerita curhat
		ngobrol ngomong bicara denger dengar dengerin nunggu tunggu tinggal pulang pergi datang ketemu bertemu
		ikut coba nyoba bantu dibantu butuh merasakan berasa kangen rindu sayang cinta benci hidup hati pikiran
		badan kepala dunia masalah kejadian keluarga berat ringan susah sulit gampang mudah cepat pelan besar kecil
		bagus jelek enak nyaman aman sendiriin semalam semalem semoga mudah-mudahan insyaallah`)
};
const WORDS = {
	en: new Set([...ENGLISH_FILLER, ...MORE.en]),
	id: new Set([...INDONESIAN_FILLER, ...MORE.id])
};
/** Little words that Spanish, French, German, Dutch or Italian write the same. Alone they prove nothing. */
const SHARED_WITH_OTHERS = new Set(
	split(
		'a am an as at do he i in is it me no of on or so to was we die den dia ini di se ya la si lo'
	)
);

/** What only one of the two builds its words with. */
const SHAPES: Record<KnownLanguage, RegExp> = {
	en: /'(?:s|m|re|ve|ll|d)$|n't$|(?:tion|ness|ful|less|ment|ght|ough)$|^wh|^th/,
	id: /^(\p{L}{2,})-(?:\p{L}{0,3})\1|.{3}nya$|^(?:me|di|mem|men|meng|pen|per).{3,}kan$|^ng[aeiou]|^ke.{4,}an$/u
};

const NONE: ReadonlySet<string> = new Set();
/**
 * `alsoKnown` are words beyond those here. Somebody's message may be a word or two, so the server knows more of them. A reply that is
 * read aloud is made of sentences.
 */
export function guessLanguage(
	text: string,
	alsoKnown: Record<KnownLanguage, ReadonlySet<string>> = { en: NONE, id: NONE }
): KnownLanguage | null {
	const words =
		text
			.toLowerCase()
			.replace(/[‘’ʼ]/g, "'")
			.match(/\p{L}[\p{L}'-]*/gu) ?? [];
	const score = { en: 0, id: 0 };
	let proof = 0;
	for (const word of words) {
		const isEnglish = WORDS.en.has(word) || alsoKnown.en.has(word) || SHAPES.en.test(word);
		const isIndonesian = WORDS.id.has(word) || alsoKnown.id.has(word) || SHAPES.id.test(word);
		// Words that both use say nothing about which one it is.
		if (isEnglish === isIndonesian) continue;
		const isWeak = SHARED_WITH_OTHERS.has(word);
		score[isEnglish ? 'en' : 'id'] += isWeak ? 0.5 : 1;
		if (!isWeak) proof++;
	}
	if (score.en === score.id || proof === 0) return null;
	// A word or two in a long text can be a coincidence.
	if (Math.max(score.en, score.id) < words.length / 6) return null;
	return score.en > score.id ? 'en' : 'id';
}
