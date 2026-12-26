/**
 * Welcome-tour copy. Kept as data so `src/tests/onboarding.copy.test.ts` can
 * check every step with `matchesDiagnosticLanguage`: MOONDAY describes itself,
 * it never diagnoses.
 */
import { currentLocale, formatList, type Locale } from '$lib/i18n';

export interface OnboardingStep {
	id: 'about' | 'words' | 'memory' | 'setup';
	title: string;
	paragraphs: string[];
}

/** Who answers on this installation; `null` when nobody can. */
/** Who answers, and who else gets the messages then. */
export type Reader = { label: string; helpers: string[]; isHere: boolean } | null;

type OnboardingCopy = {
	steps: OnboardingStep[];
	/** The step that depends on who answers. It comes second. */
	words: (reader: Reader) => string[];
	wordsTitle: string;
	privacyLink: string;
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
				paragraphs: [
					'Both of these are optional. You can check in on Home whenever you like, and change the number in Settings.'
				]
			}
		],
		wordsTitle: 'Who reads what you write',
		words: (reader) => [
			!reader
				? 'MOONDAY keeps what you write on the computer it runs on. No AI service is set up yet, so nobody can answer; check-ins, the journal, breathing and memories work without one.'
				: reader.isHere
					? `Everything you write stays on the computer MOONDAY runs on. ${reader.label} answers there, too.`
					: `MOONDAY keeps what you write on the computer it runs on. To answer, it sends your messages to ${formatList([reader.label, ...reader.helpers], 'and')}, ${reader.helpers.length ? 'AI services' : 'an AI service'} on the internet.`,
			'What you write in the journal never goes to an AI service. The privacy page shows everything that is kept and everyone who sees it, and lets you take it with you or delete it.'
		],
		privacyLink: 'Open the privacy page',
		memoriesLink: 'Open the Memories page',
		emergencyLabel: 'Local emergency number (optional)',
		emergencyHint:
			'Shown on the support card if MOONDAY notices you might be in danger. Leave it empty to show the numbers MOONDAY knows for your country.'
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
				paragraphs: [
					'Keduanya pilihan saja. Suasana hati bisa kamu catat kapan saja di Beranda, dan nomornya bisa diubah di Pengaturan.'
				]
			}
		],
		wordsTitle: 'Siapa yang membaca tulisanmu',
		words: (reader) => [
			!reader
				? 'MOONDAY menyimpan tulisanmu di komputer tempatnya berjalan. Belum ada layanan AI yang disiapkan, jadi belum ada yang bisa menjawab; catatan suasana hati, jurnal, latihan napas, dan ingatan tetap berfungsi.'
				: reader.isHere
					? `Semua yang kamu tulis tetap di komputer tempat MOONDAY berjalan. ${reader.label} juga menjawab di sana.`
					: `MOONDAY menyimpan tulisanmu di komputer tempatnya berjalan. Untuk menjawab, pesanmu dikirim ke ${formatList([reader.label, ...reader.helpers], 'and')}, layanan AI di internet.`,
			'Yang kamu tulis di jurnal tidak pernah dikirim ke layanan AI. Halaman privasi menunjukkan semua yang disimpan dan siapa saja yang melihatnya, dan di sana kamu bisa membawa atau menghapusnya.'
		],
		privacyLink: 'Buka halaman privasi',
		memoriesLink: 'Buka halaman Ingatan',
		emergencyLabel: 'Nomor darurat setempat (opsional)',
		emergencyHint:
			'Ditampilkan di kartu bantuan kalau MOONDAY merasa kamu mungkin dalam bahaya. Kosongkan untuk menampilkan nomor yang MOONDAY tahu untuk negaramu.'
	}
};

export function onboardingCopy(locale: Locale = currentLocale(), reader: Reader = null) {
	const { steps, words, wordsTitle, ...rest } = COPY[locale];
	const [about, ...others] = steps;
	const reading: OnboardingStep = { id: 'words', title: wordsTitle, paragraphs: words(reader) };
	return { ...rest, steps: [about, reading, ...others] };
}

/** Every user-visible string of the tour, whoever answers, for the tone check. */
export function allOnboardingCopy(locale: Locale): string[] {
	const readers: Reader[] = [
		null,
		{ label: 'Groq', helpers: ['Claude'], isHere: false },
		{ label: 'Ollama', helpers: [], isHere: true }
	];
	return readers.flatMap((reader) => {
		const { steps, ...rest } = onboardingCopy(locale, reader);
		return [
			...steps.flatMap(({ title, paragraphs }) => [title, ...paragraphs]),
			...Object.values(rest)
		];
	});
}
