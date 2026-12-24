/**
 * Welcome-tour copy. Kept as data so `src/tests/onboarding.copy.test.ts` can
 * check every step with `matchesDiagnosticLanguage`: MOONDAY describes itself,
 * it never diagnoses.
 */
import { currentLocale, type Locale } from '$lib/i18n';

export interface OnboardingStep {
	id: 'about' | 'memory' | 'setup';
	title: string;
	paragraphs: string[];
}

type OnboardingCopy = {
	steps: OnboardingStep[];
	memoriesLink: string;
	emergencyLabel: string;
	emergencyHint: string;
};

const COPY: Record<Locale, OnboardingCopy> = {
	en: {
		steps: [
			{
				id: 'about',
				title: 'MOONDAY is a personal emotional navigator',
				paragraphs: [
					'MOONDAY helps you notice how you feel, reflect on your days, and find a gentle next step.',
					'It is not therapy and it does not diagnose anything. It cannot replace a counselor, doctor, or anyone you trust for support.',
					'If you are ever in danger or need urgent help, contact your local emergency services right away.'
				]
			},
			{
				id: 'memory',
				title: 'Memory works by suggestion',
				paragraphs: [
					'While you chat, MOONDAY may suggest something worth remembering.',
					'Nothing is saved until you approve it. Anything you keep can be edited or forgotten later.'
				]
			},
			{
				id: 'setup',
				title: 'Set up',
				paragraphs: ['Both of these are optional, and you can change them later in Settings.']
			}
		],
		memoriesLink: 'Open the Memories page',
		emergencyLabel: 'Local emergency number (optional)',
		emergencyHint:
			'Shown on the support card if MOONDAY notices you might be in danger. Leave it empty to show general wording.'
	},
	id: {
		steps: [
			{
				id: 'about',
				title: 'MOONDAY adalah penunjuk arah perasaanmu',
				paragraphs: [
					'MOONDAY membantumu menyadari perasaanmu, merenungkan hari-harimu, dan menemukan langkah lembut berikutnya.',
					'Ini bukan terapi dan tidak mendiagnosis apa pun. MOONDAY tidak bisa menggantikan konselor, dokter, atau siapa pun yang kamu percaya.',
					'Kalau kamu dalam bahaya atau butuh pertolongan segera, langsung hubungi layanan darurat setempat.'
				]
			},
			{
				id: 'memory',
				title: 'Ingatan bekerja lewat saran',
				paragraphs: [
					'Selama kamu mengobrol, MOONDAY bisa menyarankan sesuatu yang layak diingat.',
					'Tidak ada yang tersimpan sebelum kamu menyetujuinya. Yang kamu simpan bisa diubah atau dilupakan nanti.'
				]
			},
			{
				id: 'setup',
				title: 'Persiapan',
				paragraphs: ['Keduanya pilihan saja, dan bisa kamu ubah nanti di Pengaturan.']
			}
		],
		memoriesLink: 'Buka halaman Ingatan',
		emergencyLabel: 'Nomor darurat setempat (opsional)',
		emergencyHint:
			'Ditampilkan di kartu bantuan kalau MOONDAY merasa kamu mungkin dalam bahaya. Kosongkan untuk kalimat umum.'
	}
};

export const onboardingCopy = (locale: Locale = currentLocale()) => COPY[locale];

/** Every user-visible string of the tour, for the tone check. */
export function allOnboardingCopy(locale: Locale): string[] {
	const { steps, memoriesLink, emergencyLabel, emergencyHint } = COPY[locale];
	return [
		...steps.flatMap((step) => [step.title, ...step.paragraphs]),
		memoriesLink,
		emergencyLabel,
		emergencyHint
	];
}
