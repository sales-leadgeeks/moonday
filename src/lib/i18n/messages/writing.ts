import { messages } from '../define';
import { formatNumber } from '../format';

/** For fields in which somebody writes a lot. */
export const writing = messages({
	cut: {
		en: (limit: number) =>
			`That was too long. Only what fitted is here: up to ${formatNumber(limit)} characters.`,
		id: (limit) =>
			`Itu terlalu panjang. Yang masuk hanya sebagian: paling banyak ${formatNumber(limit)} karakter.`
	}
});
