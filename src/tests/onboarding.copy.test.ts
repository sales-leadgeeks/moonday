import { describe, expect, it } from 'vitest';
import { allOnboardingCopy, onboardingCopy, type Reader } from '$lib/onboarding/copy';
import { matchesDiagnosticLanguage } from '$lib/safety/blocklist';

describe.each(['en', 'id'] as const)('onboarding copy in %s', (locale) => {
	const { steps } = onboardingCopy(locale);

	it('has the steps in order', () => {
		expect(steps.map((step) => step.id)).toEqual(['about', 'words', 'memory', 'setup']);
	});

	it('says plainly where the words go', () => {
		const about = (reader: Reader) =>
			onboardingCopy(locale, reader).steps.find(({ id }) => id === 'words')!.paragraphs[0];
		expect(about({ label: 'Claude', helpers: [], isHere: false })).toMatch(/Claude.*internet/);
		expect(about({ label: 'Groq', helpers: ['Claude'], isHere: false })).toMatch(
			/Groq (and|dan) Claude.*internet/
		);
		expect(about({ label: 'Ollama', helpers: [], isHere: true })).toMatch(/Ollama/);
		expect(about({ label: 'Ollama', helpers: [], isHere: true })).not.toMatch(/internet/);
		expect(about(null)).toMatch(/nobody can answer|belum ada yang bisa menjawab/);
	});

	it.each(steps.map((step) => [step.id, step] as const))(
		'step %s makes no diagnostic claim',
		(_id, step) => {
			expect(matchesDiagnosticLanguage([step.title, ...step.paragraphs].join(' '))).toBeNull();
		}
	);

	it('no individual string makes a diagnostic claim', () => {
		for (const text of allOnboardingCopy(locale)) {
			expect(matchesDiagnosticLanguage(text)).toBeNull();
		}
	});

	it('says what MOONDAY is not and points to local emergency services', () => {
		const about = steps[0].paragraphs.join(' ');
		expect(about).toMatch(/not therapy|bukan terapi/i);
		expect(about).toMatch(/does not diagnose|tidak mendiagnosis/i);
		expect(about).toMatch(/local emergency services|layanan darurat setempat/i);
	});
});
