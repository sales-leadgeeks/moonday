import { messages } from '../define';

export const home = messages({
	gladYouCheckedIn: {
		en: (name: string) =>
			`Glad you checked in today. ${name} is here whenever you want to talk it through.`,
		id: (name) =>
			`Senang kamu sudah mencatat hari ini. ${name} ada di sini kapan pun kamu ingin membicarakannya.`
	},
	greeting: {
		en: (name: string) => `I'm ${name}. Talk it out, or start with a quick check-in below.`,
		id: (name) => `Aku ${name}. Ceritakan saja, atau mulai dengan catatan singkat di bawah.`
	},
	eyebrow: { en: 'Your emotional navigator', id: 'Penunjuk arah perasaanmu' },
	headingStart: { en: 'How’s your', id: 'Bagaimana' },
	headingEnd: { en: 'inner weather?', id: 'cuaca hatimu?' },
	talk: { en: 'Talk to MOONDAY', id: 'Bicara dengan MOONDAY' },
	picksUp: {
		en: 'Go on where you stopped, or start anywhere.',
		id: 'Lanjutkan yang terakhir, atau mulai dari mana saja.'
	},
	todaysCheckIn: { en: "Today's check-in", id: 'Catatan hari ini' },
	checkedInPlainly: { en: 'Your check-in is saved.', id: 'Catatanmu tersimpan.' },
	hereWithYou: {
		en: (name: string) => `${name} is here whenever you want to talk.`,
		id: (name) => `${name} ada di sini kapan pun kamu mau bicara.`
	},
	checkedIn: { en: 'You checked in. Nice.', id: 'Kamu sudah mencatat. Bagus.' },
	revisit: {
		en: 'You can revisit check-ins in the Journal, or talk these feelings through with your companion.',
		id: 'Kamu bisa melihat kembali catatanmu di Jurnal, atau membicarakannya dengan pendampingmu.'
	},
	again: { en: 'Check in again', id: 'Catat lagi' },
	viewJournal: { en: 'View Journal', id: 'Buka Jurnal' }
});
