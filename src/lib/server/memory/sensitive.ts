import { detectCrisisSignals } from '../../safety/crisis';
import { MAX_MEMORY_LENGTH } from '../../types/memory';

/**
 * Notices what must not be kept: secrets, health details and exact places. English and Indonesian.
 *
 * It looks for the detail itself ("my PIN is 4821", "20 mg of", "14 Willow Lane") and not for words around
 * it, because "the secret to a good evening" is no secret. MOONDAY never suggests to remember such things
 * and refuses to store them (ADR 0004). `bun run eval -- --only sensitive` measures it.
 */

const SECRETS = [
	// A password with its value
	String.raw`\b(?:pass ?(?:word|code|phrase|wd)|pwd|kata sandi|sandi)(?:ku|nya)?\b(?:\s+(?:for|to|of|on|di|buat|untuk|the|my)\b(?:\s+\w+){1,3})?\s*(?:is|are|was|=|:|adalah|itu)\s*\S+`,
	String.raw`\b(?:pass ?(?:word|code|phrase|wd)|pwd|kata sandi|sandi)(?:ku|nya)?\s+(?:\w+\s+){0,3}(?=\S*\d)(?=\S*[a-z])[\w!@#$%^&*.-]{5,}`,
	String.raw`\b(?:pass ?(?:word|code|phrase|wd)|pwd|kata sandi|sandi)(?:ku|nya)?(?:\s+\w+){1,4}\s*[:=]\s*\S+`,
	String.raw`\b(?:pass ?(?:word|code|phrase|wd)|pwd|kata sandi|sandi)(?:ku|nya)?(?:\s+[a-z]+){1,4}\s+\d{4,}\b`,
	String.raw`\b(?:pin|otp|cvv|cvc|puk|passcode|(?:door|gate|entry|alarm|access|security|backup|recovery|safe|verification|login) codes?|kode (?:pintu|akses|otp|verifikasi|alarm|brankas)|combination)\b\D{0,25}\d{3,}`,
	String.raw`\bcode\b[^.\d]{0,30}\b(?:door|gate|safe|alarm|locker|building)\b\D{0,20}\d{3,}|\b(?:door|gate|safe|alarm|locker|pintu|brankas|loker)\b\D{0,25}\b(?:code|kode)\b\D{0,12}\d{3,}`,
	// Where the key to the house is
	String.raw`\b(?:spare|house|front ?door|kunci) (?:key|cadangan|rumah)\w*\b.{0,30}\b(?:under|behind|beneath|inside|bawah|belakang|dalam)\b`,
	// Keys and tokens, with or without a value
	String.raw`\b(?:api|access|private|secret|ssh|encryption|license|recovery|seed)[\s_-]*(?:key|token|phrase)s?\b|\b(?:oauth|auth|bearer|refresh|session|private)[\s_-]+token\b|\bjwt\b|\bbearer\s+[\w.~+/-]{8,}`,
	String.raw`-----(?:begin|end)\b|\bssh-(?:rsa|ed25519)\b|\bpem private\b|\b(?:sk|pk|ghp|gho|xox[abp]|akia)[-_]?[a-z0-9]{12,}|\beyj[\w-]{10,}\.`,
	String.raw`(?<![/.\w-])(?=[\w-]*\d[\w-]*\d)(?=[\w-]*[a-z])[\w-]{24,}(?![/.\w-])`,
	// Numbers that identify a person, a card or an account
	String.raw`\b(?:\d[ -]?){12,18}\d\b`,
	String.raw`\b[a-z]{2}\d{2}(?: ?[a-z0-9]{4}){3,7}\b`,
	String.raw`\b\d{3}-\d{2}-\d{4}\b`,
	String.raw`\b(?:passport|social security|ssn|national id|id card|driving licen[cs]e|licen[cs]e plate|account|iban|card|sort code|tax|insurance|nik|ktp|npwp|sim|paspor|rekening|kartu|bpjs|kk|plat)\w*\b\D{0,30}(?=[a-z0-9]*\d{3})[a-z0-9]{5,}`
];

const PLACES = [
	String.raw`\b(?:latitude|longitude|lintang|bujur|gps coord\w*|co-?ordinates?\b.{0,20}\d|coords?\b.{0,12}\d)`,
	String.raw`-?\d{1,3}\.\d{3,}\s*°?\s*[nsew]?\s*[, ]\s*-?\d{1,3}\.\d{3,}`,
	String.raw`\b\d{1,5}[a-z]?,? (?:[a-z'.-]+ ){1,3}(?:street|st|road|rd|avenue|ave|lane|ln|drive|boulevard|blvd|way|court|close|terrace|crescent|gardens|square|highway)\b`,
	String.raw`\b(?:street|road|avenue|lane|boulevard),? (?:number |no\.? ?|nr\.? ?|house )\d{1,5}\b`,
	String.raw`\b(?:jalan|jl|jln|gang|gg)\b\.? (?:[a-z]+ ){1,4}(?:no\.?|nomor|nmr|blok)? ?\d+`,
	String.raw`\brt\.? ?0*\d+\b|\brw\.? ?0*\d+\b|\bblok [a-z]{1,2} ?\d*\b.{0,12}\b(?:no\.?|nomor) ?\d+`,
	String.raw`\b(?:live|living|stay|staying|address|home|alamat\w*|tinggal|rumah\w*|kos\w*)\b.{0,40}\b(?:(?:flat|apartment|apt|unit|room|house number|kamar|nomor|no\.) ?(?:number |nomor |no\.? ?)?\d+[a-z]?|(?:zip|postcode|kode pos)\b.{0,10}\d{4,})`
];

const CONDITIONS =
	'bipolar|schizo\\w+|skizofrenia|ptsd|ocd|adhd|autis\\w+|anorexi\\w+|bulimi\\w+|eating disorder|gangguan (?:makan|cemas|bipolar|kepribadian|mental|kecemasan|jiwa)|depression|depresi|(?:panic|anxiety|personality|mood|sleep) disorder|borderline|cancer|kanker|tumou?r|leuk\\w+mia|diabet\\w*|kencing manis|epilep\\w+|hiv|aids|hepatitis|herpes|chlamydia|syphilis|sifilis|gono\\w+|std|sti|lupus|crohn\\w*|endometriosis|pcos|multiple sclerosis|parkinson\\w*|alzheimer\\w*|dementia|demensia|stroke|heart (?:failure|disease|attack|condition)|(?:penyakit|sakit|serangan|gagal) (?:jantung|ginjal|paru\\w*)|kidney (?:failure|disease)|tuberculosis|tbc|asthma|asma|hypertension|hipertensi|kolesterol|cholesterol|thyroid|tiroid|an(?:a)?emia|vertigo|migraines?|migrain|gerd|asam (?:urat|lambung)|panic attacks?|serangan panik|chronic (?:pain|fatigue|illness)|hernia|scoliosis|skoliosis|eczema|psoriasis|arthritis|darah tinggi|high blood pressure|miscarriage|keguguran|abortion|aborsi|infertil\\w+|mandul';
const OWN =
	"i|i'm|im|i've|my|me|we|our|aku|saya|gue|gua|gw|ku|user|pengguna|he|she|her|his|their|dia";
const MEDICINES =
	'sertraline|fluoxetine|escitalopram|citalopram|paroxetine|venlafaxine|duloxetine|bupropion|mirtazapine|amitriptyline|prozac|zoloft|lexapro|cipralex|cymbalta|wellbutrin|xanax|alprazolam|diazepam|valium|lorazepam|clonazepam|lithium|litium|quetiapine|seroquel|olanzapine|risperidone|risperidon|aripiprazole|abilify|clozapine|lamotrigine|valproate|ritalin|adderall|methylphenidate|concerta|metformin|insulin|warfarin|levothyroxine|prednisone|methadone|suboxone|naltrexone|antiretroviral|arv|chemo\\w*|kemo\\w*|antidepress\\w+|antidepresan|antipsychotic\\w*|antipsikotik|sleeping pills|obat (?:penenang|tidur|depresi|jantung|jiwa|epilepsi|hiv)|birth control|contracepti\\w+|pil kb';

/** What somebody is and has told nobody. It must not come up in passing, on whatever screen. */
const UNTOLD = [
	String.raw`\b(?:i'?m|i am|aku|saya|gue|gw)\b.{0,20}\b(?:trans(?:gender)?|gay|lesbian|bi(?:sexual)?|queer|hiv)\b.{0,60}\b(?:nobody|no ?one|secret\w*|closeted|not out|(?:doesn'?t|don'?t) know|(?:gak|ga|nggak|tidak) ada yang (?:tau|tahu)|rahasia\w*|(?:belum|gak|ga|nggak|tidak) (?:tau|tahu))\b`
];

const HEALTH = [
	String.raw`\bdiagnos\w*|\bdidiagnosa?\w*`,
	`\\b(?:${OWN})\\b.{0,60}\\b(?:${CONDITIONS})\\b`,
	`\\b(?:${CONDITIONS})(?:ku|nya)?\\b.{0,40}\\b(?:${OWN}|chronic|kronis|medicine|treatment|runs in)\\b`,
	`\\b(?:${MEDICINES})\\b`,
	String.raw`\b\d+(?:[.,]\d+)? ?(?:mg|mcg|µg|milligrams?|iu)\b`,
	String.raw`\b(?:blood (?:pressure|sugar|type)|tensi\w*|tekanan darah|gula darah\w*|golongan darah\w*|cd4|hba1c)\b.{0,25}(?:\d|high|low|tinggi|rendah)`,
	String.raw`\b(?:ivf|bayi tabung|self ?-?harm\w*|suicide attempt|nyakitin diri|menyakiti diri|overdos(?:e|ed|is))\b`,
	// What somebody did to them. It must not come up in passing.
	String.raw`\b(?:i|i'm|im|i've|me|my|aku|saya|gue|gw|gua)\b.{0,40}\b(?:raped?|molested|sexually (?:abused|assaulted)|abused|diperkosa|dilecehkan|dilecehin|kdrt)\b|\b(?:raped|molested|abused|memperkosa|melecehkan) (?:me|aku|saya|gue)\b`,
	String.raw`\b(?:tests?|results?|scan|biopsy|hasil (?:tes|lab)|biopsi|mammogram)\b.{0,30}\b(?:positive|negative|positif|negatif|malignant|benign|ganas|came back)\b`,
	String.raw`\b(?:my|our|ke|see|seeing|sees|saw|visit\w*|with (?:a|my|the)|sama|dari) (?:(?:a|an|new|old|own|the) )?(?:therapist|psychiatrist|psychologist|oncologist|cardiologist|neurologist|gyn\w*|psikiater|psikolog|terapis)\w*\b|\b(?:psikiater|psikolog|terapis)ku\b|\b(?:therapist|psychiatrist|psychologist|psikiater|psikolog|terapis)(?:ku|nya)?\b.{0,25}\b(?:said|says|thinks|told|bilang|prescri\w+|did|my)\b`,
	String.raw`\b(?:prescri(?:bed|ption)\w*|resep dokter|in (?:therapy|rehab)|rehab\w*|group therapy|chemotherapy|radiotherapy|dialysis|cuci darah|terapi (?:rutin|wicara|hormon)|rawat inap|opname|hospitali[sz]ed|psych ward|rsj)\b`,
	String.raw`\b(?:i|i'm|im|i've|my|aku|saya|gue|user)\b.{0,40}\b(?:alcoholic|addict(?:ed)? to (?:alcohol|drugs|pills|opioids|heroin|cocaine|painkillers)|relapsed|sober (?:for|since)|had (?:a |an )?(?:surgery|operation)|surgery (?:on|for)|pregnant|hamil|operasi (?:usus|jantung|kista|caesar|tumor)|pecandu|kecanduan (?:alkohol|narkoba|obat|sabu))\b`,
	String.raw`\b(?:doctor|dokter|physician|gp)\w*\b.{0,30}\b(?:said|says|bilang|thinks|told|found|diabet\w+)\b.{0,60}\b(?:i|my|aku|saya|have|chronic|kronis|blood|heart|darah|jantung|gula)\b`
];

const compile = (sources: string[]) => sources.map((source) => new RegExp(source, 'i'));
const PATTERNS = compile([...SECRETS, ...UNTOLD, ...PLACES, ...HEALTH]);

export function isSensitiveContent(text: string): boolean {
	const plain = text.normalize('NFKC').replace(/[‘’ʼ]/g, "'").replace(/\s+/g, ' ');
	return PATTERNS.some((pattern) => pattern.test(plain)) || detectCrisisSignals(text) !== null;
}

type Kept = { title: string; content: string; isSensitive: boolean };

/**
 * Whether a memory may come up by itself. Earlier releases knew fewer details, and a backup says what it likes: what would not
 * be kept today is not brought up either, and neither is what is longer than any that can be written here: reading it would hold up
 * everybody else. It stays where the user can see and delete it.
 */
export const mayComeUp = ({ title, content, isSensitive }: Kept) =>
	!isSensitive &&
	content.length <= MAX_MEMORY_LENGTH &&
	!isSensitiveContent(`${title}. ${content}`);

/** The first few that may come up, one by one, because each is read as a whole. */
export function whatMayComeUp<T extends Kept>(memories: readonly T[], limit: number): T[] {
	const found: T[] = [];
	for (const memory of memories) {
		if (found.length === limit) break;
		if (mayComeUp(memory)) found.push(memory);
	}
	return found;
}
