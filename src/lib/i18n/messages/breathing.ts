import { messages } from '../define';

export const breathing = messages({
	done: { en: 'Nice. Take that with you.', id: 'Bagus. Bawa rasa itu bersamamu.' },
	in: { en: 'Breathe in…', id: 'Tarik napas…' },
	out: { en: 'Breathe out…', id: 'Embuskan…' },
	title: { en: 'Breathe with me', id: 'Bernapas bersamaku' },
	intro: {
		en: 'A minute to settle. Follow the ring: in for 4, out for 6. You can stop anytime.',
		id: 'Satu menit untuk menenangkan diri. Ikuti lingkarannya: tarik 4 hitungan, embuskan 6. Kamu bisa berhenti kapan saja.'
	},
	stop: { en: 'Stop', id: 'Berhenti' },
	left: { en: (time: string) => `${time} left`, id: (time) => `${time} lagi` },
	breatheWithMe: { en: 'Breathe with me', id: 'Bernapas bersamaku' }
});
