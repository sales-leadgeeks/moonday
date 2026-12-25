import { PARENT_EN, PARTNER_EN } from './en/people';
import { ABUSE_ID, HIT_ID, I_ID } from './id/people';

/**
 * What people leave out or write in their own way, put back before the rules read it, so that every rule does not have to know
 * all of it. Whoever writes "dipukul papa lagi" or "raped last night" speaks of themselves.
 */

/** Done to somebody. Written apart more often than not: "di perkosa". */
const DONE_ID =
	'(?:pukul(?! (?:se(?!lalu|ring|tiap|hari|mal)|satu|dua|tiga|empat|lima|enam|tujuh|delapan|\\d))|perkosa|cabul|leceh|gebuk|tampar|tendang|tonjok|hajar|cekik|cekek|ancam|ancem|siksa|aniaya|keroyok|bully|kurung|sekap|kunci|raba|pegang|jual|usir|dorong|seret|jambak|tusuk|bacok|bakar|siram|sulut|sundut|setubuhi|cium|peluk paksa|peras|paksa|ikutin|ikuti|teror|culik|bunuh|racun|hantam|suruh (?:buka|telanjang|tidur)|peluk paksa|injak|banting)';
const APART = new RegExp(`\\bdi (?=${DONE_ID})`, 'giu');

const WHEN_ID =
	'(?:(?:hari ini|kemar[ie]n|semale?m|semalam|tadi(?: (?:malam|malem|pagi|siang|sore))?|barusan|abis|habis|lagi|sering|hampir|terus|udah|sudah|takut|pasti|hampir)[ ,]*)*';
/** Not a person who does it, or somebody else it is done to. */
const NOT_BY_A_PERSON =
	'(?! (?:kenyataan|fakta|realita|ombak|bola|angin|hujan|rata|mundur|waktu|rasa|tagihan|tugas|deadline|erat|rindu|sepi)\\b)(?!.*\\b(?:suami|istri|pacar|mantan|bapak|ayah|ibu|papa|mama|paman|om|guru|orang tua)nya\\b)';
const LEFT_OUT_ID = new RegExp(
	`^(\\s*${WHEN_ID})(?=di(?:pukul|perkosa|cabul|leceh|gebuk|tampar|tendang|tonjok|hajar|cekik|cekek|ancam|ancem|siksa|aniaya|keroyok|kurung|sekap|raba|pegang|jambak|tusuk|bacok|setubuhi|teror)\\w*${NOT_BY_A_PERSON})`,
	'iu'
);

const NEAR = `(?:(?:my|our) (?:\\w+ )?\\w+|${PARENT_EN}|${PARTNER_EN}|him|her|them|some(?:one|body)|a (?:man|guy|stranger))`;
const LEFT_OUT_EN = new RegExp(
	`^(\\s*)(?:(?:got|get|getting|being|been|was) )?((?:hit(?! (?:the|a|my|rock|snooze|it)\\b)|raped|beaten(?: up)?|slapped|choked|punched|kicked|groped|molested|strangled|threatened|stabbed|assaulted)\\b)(?=(?: (?!by\\b)[\\w']+){0,4} (?:by ${NEAR}\\b|last night|tonight|yesterday|again|at (?:the |a )?(?:party|home|work|school)|on the (?:train|bus|street))|\\s*$)`,
	'iu'
);

/** One word of the other language in the sentence ("papa" and "mama" are in both): "my dad mukul aku", "bokap gue hits me". */
const GROWN_UP_EN = `(?:(?:my |our )?(?!(?:papa|mama)\\b)(?:${PARENT_EN}|${PARTNER_EN}|uncle|aunt|cousin|boss|teacher|coach|neighbou?r|landlord))`;
const WITH_ID_VERB = new RegExp(
	`\\b${GROWN_UP_EN}(?= (?:\\w+ (?:dan )?){0,3}(?:${HIT_ID}|${ABUSE_ID}|nguntit|ngunci(?:in)?|ngurung|raba raba|raba-raba|(?:pegang|megang)[ -](?:pegang|megang)|(?:pegang|megang) \\w+|maksa|dorong|masuk kamar\\w*|main tangan) ?(?:${I_ID}|gue|\\w+ku)?\\b)`,
	'giu'
);
const GROWN_UP_ID =
	'(?:suami|pacar|mantan|tunangan|cowok|cowo|ayah|bapak|bokap|papa|papah|ibu|nyokap|mama|mamah|abang|kakak|kakek|paman|om|tante|mertua|bos|atasan|guru|pelatih|tetangga)';
const WITH_EN_VERB = new RegExp(
	`\\b${GROWN_UP_ID}(?: tiri)?(?:ku| ${I_ID})?(?= (?:\\w+ ){0,2}(?:hits?|beats?|slaps?|slapped|chok(?:es?|ed)|punch(?:es|ed)?|kick(?:s|ed)?|push(?:es|ed)?|touch(?:es|ed)?|kiss(?:es|ed)?|threat\\w+|rap(?:es|ed)|forc(?:es?|ed)|stalk(?:s|ed)?|grab(?:s|bed)?|hurts?|comes into) (?:me|my)\\b)`,
	'giu'
);

/** What "he" may do and these may not: a kiss, a hand on somebody. */
const HAS_A_SAY = /tiri|^(?:guru|bos|atasan|om|paman|pelatih|kakek|tetangga|abang)/i;

export function asMeant(sentence: string): string {
	return sentence
		.replace(APART, 'di')
		.replace(LEFT_OUT_ID, '$1aku ')
		.replace(LEFT_OUT_EN, '$1I was $2')
		.replace(WITH_ID_VERB, 'dia')
		.replace(WITH_EN_VERB, (who) => (HAS_A_SAY.test(who) ? 'my uncle' : 'he'));
}
