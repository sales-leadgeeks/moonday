import { messages } from '../define';

export const goals = messages({
	stillOpen: { en: 'Still open', id: 'Masih terbuka' },
	seeAll: { en: 'See all', id: 'Lihat semua' },
	changeThese: { en: 'Change these', id: 'Ubah ini' },
	markDone: {
		en: (title: string) => `Mark as done: ${title}`,
		id: (title) => `Tandai selesai: ${title}`
	},
	done: { en: 'Done', id: 'Selesai' }
});
