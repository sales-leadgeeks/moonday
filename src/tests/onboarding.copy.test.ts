import { describe, expect, it } from 'vitest';
import { allOnboardingCopy, onboardingCopy } from '$lib/onboarding/copy';
import { matchesDiagnosticLanguage } from '$lib/safety/blocklist';

describe.each(['en', 'id'] as const)('onboarding copy in %s', (locale) => {
	const { steps } = onboardingCopy(locale);

	it('has the three steps in order', () => {
		expect(steps.map((step) => step.id)).toEqual(['about', 'memory', 'setup']);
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
