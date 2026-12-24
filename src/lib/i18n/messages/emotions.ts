import { messages } from '../define';

/** One word for each feeling, as in "Calm", and in a sentence, as in "I feel calm". */
export const emotions = messages({
	neutral: { en: 'Neutral', id: 'Biasa saja' },
	calm: { en: 'Calm', id: 'Tenang' },
	happy: { en: 'Happy', id: 'Senang' },
	hopeful: { en: 'Hopeful', id: 'Berharap' },
	tired: { en: 'Tired', id: 'Lelah' },
	confused: { en: 'Confused', id: 'Bingung' },
	anxious: { en: 'Anxious', id: 'Cemas' },
	sad: { en: 'Sad', id: 'Sedih' },
	angry: { en: 'Angry', id: 'Marah' },
	overwhelmed: { en: 'Overwhelmed', id: 'Kewalahan' },
	lonely: { en: 'Lonely', id: 'Kesepian' },
	motivated: { en: 'Motivated', id: 'Bersemangat' }
});
