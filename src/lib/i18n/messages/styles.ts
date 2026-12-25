import { messages } from '../define';

/** How somebody likes to be spoken to. The keys are what is stored. */
export const styles = messages({
	Straightforward: { en: 'Straightforward', id: 'Apa adanya' },
	'Sarcastic / Roasting': { en: 'Sarcastic / Roasting', id: 'Sarkastis / meledek' },
	Empathetic: { en: 'Empathetic', id: 'Penuh empati' },
	Analytical: { en: 'Analytical', id: 'Analitis' },
	'Casual / Gen Z': { en: 'Casual / Gen Z', id: 'Santai / Gen Z' },
	Professional: { en: 'Professional', id: 'Profesional' },
	'To-the-point': { en: 'To-the-point', id: 'Langsung ke intinya' }
});
