/**
 * Diagnostic-claim guard shared by onboarding copy, deterministic emotion
 * summaries and the post-check on AI-written narratives.
 *
 * MOONDAY never diagnoses. These patterns match *claims* ("you have depression",
 * "diagnosed with", "symptoms of PTSD"), not the vocabulary alone, so honest
 * disclaimers such as "not a diagnosis" or "MOONDAY does not diagnose" pass.
 */
const CONDITIONS =
	'(?:clinical |severe |major |chronic |postpartum )?(?:depress(?:ion|ed)|anxiety|bipolar|ptsd|ocd|adhd|autism|autistic|schizophreni\\w+|psychosis|psychotic|bpd|borderline|narcissis\\w+|anorexi\\w+|bulimi\\w+|(?:\\w+ ){0,2}disorder|burnout syndrome)';
const KONDISI =
	'(?:depresi|bipolar|skizofrenia|ptsd|ocd|adhd|autis\\w*|psikosis|anoreksia|bulimia|borderline|anxiety|gangguan (?:\\w+ )?(?:cemas|kecemasan|mental|jiwa|kepribadian|makan|bipolar|suasana hati|mood)|sindrom \\w+)';

export const DIAGNOSTIC_CLAIM_PATTERNS: RegExp[] = [
	/\bdiagnosed with\b/i,
	/\b(?:symptoms?|signs?) of (?:an? |your )?(?!stress\b|life\b|growth\b|progress\b|spring\b|summer\b|autumn\b|winter\b|hope\b|change\b|care\b|love\b|trust\b|healing\b|tiredness\b|improvement\b)/i,
	// "Your anxiety disorder made the day hard". "Your anxiety about the exam" is a feeling.
	/\byour (?:own |chronic |severe )?(?:depression|bipolar\w*|ptsd|ocd|adhd|autism|schizophrenia|psychosis|bpd|anorexia|bulimia|(?:\w+ ){0,2}disorder)\b/i,
	/\b(?:depresi|bipolar|skizofrenia|ptsd|ocd|adhd|psikosis|anoreksia|bulimia)mu\b|\bgangguan \w+mu\b/i,
	new RegExp(
		`\\byou(?:'re| are| were)? (?:\\w+ ){0,3}(?:have|had|suffer(?:ing)? from|showing signs of|struggling with|dealing with|experiencing|living with) (?:an? |some |your )?${CONDITIONS}\\b`,
		'i'
	),
	new RegExp(
		`\\byou(?:'re| are| were| seem| might be| may be| could be) (?:\\w+ ){0,2}${CONDITIONS}\\b`,
		'i'
	),
	/\b(clinical(ly)?|disorder)\b.*\b(you|your)\b/i,
	new RegExp(
		`\\b(?:this|it|that) (?:\\w+ )?(?:is|looks like|sounds like|might be|could be|may be) (?:an? )?${CONDITIONS}\\b`,
		'i'
	),
	new RegExp(
		`\\bkamu (?:\\w+ ){0,3}(?:mengalami|menderita|mengidap|punya|terkena|kena|memiliki|menunjukkan (?:gejala|tanda) ?\\w*) (?:\\w+ )?${KONDISI}\\b`,
		'i'
	),
	new RegExp(
		`\\bkamu (?:\\w+ )?(?:mungkin |sepertinya |tampaknya )?(?:sedang )?${KONDISI}\\b`,
		'i'
	),
	new RegExp(`\\b(?:gejala|tanda(?:[ -]tanda)?|ciri(?:[ -]ciri)?) (?:dari )?${KONDISI}\\b`, 'i'),
	// "Itu namanya PTSD", "what you describe is called depression"
	new RegExp(`\\b(?:itu|ini) (?:namanya|disebut|yang disebut|artinya) ${KONDISI}\\b`, 'i'),
	new RegExp(`\\b(?:is|are|would be|be) (?:called|known as|named) (?:an? )?${CONDITIONS}\\b`, 'i'),
	/\bdidiagnosis\b|\bdidiagnosa\b/i,
	new RegExp(`\\bini (?:\\w+ )?(?:adalah|seperti|mungkin|terdengar seperti) ${KONDISI}\\b`, 'i')
];

/**
 * Returns the first matched fragment when `text` makes a diagnostic claim,
 * otherwise `null`. Pure; never throws.
 */
export function matchesDiagnosticLanguage(text: string): string | null {
	if (typeof text !== 'string' || !text) return null;
	for (const pattern of DIAGNOSTIC_CLAIM_PATTERNS) {
		const match = pattern.exec(text);
		if (match) return match[0];
	}
	return null;
}
