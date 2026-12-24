import { messages } from '../define';

export const onboarding = messages({
	step: {
		en: (step: number, total: number) => `Step ${step} of ${total}`,
		id: (step, total) => `Langkah ${step} dari ${total}`
	},
	finish: { en: 'Finish', id: 'Selesai' },
	next: { en: 'Next', id: 'Berikutnya' },
	back: { en: 'Back', id: 'Kembali' },
	skip: { en: 'Skip for now', id: 'Lewati dulu' }
});
