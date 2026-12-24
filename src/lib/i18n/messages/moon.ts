import { messages } from '../define';

/** What the moon is doing, for those who do not see it. */
export const moon = messages({
	idle: { en: 'Idle', id: 'Santai' },
	listening: { en: 'Listening', id: 'Menyimak' },
	thinking: { en: 'Thinking', id: 'Berpikir' },
	speaking: { en: 'Speaking', id: 'Berbicara' },
	label: {
		en: (activity: string) => `MOONDAY moon, ${activity}`,
		id: (activity) => `Bulan MOONDAY, ${activity}`
	},
	/** Hedged, because it is a guess and not a diagnosis. */
	mightBeFeeling: {
		en: (feeling: string) => `You might be feeling ${feeling}`,
		id: (feeling) => `Mungkin kamu merasa ${feeling}`
	},
	respondingTo: {
		en: (feeling: string) => `, responding to ${feeling}`,
		id: (feeling) => `, menanggapi rasa ${feeling}`
	}
});
