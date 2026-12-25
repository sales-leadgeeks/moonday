import type { EmotionLabel } from './palette';

/** How light or heavy a feeling is, from -5 to 5, when somebody checks in with it. In the order it is offered. */
export const MOOD_SCORES: Readonly<Record<EmotionLabel, number>> = {
	happy: 4,
	motivated: 5,
	hopeful: 3,
	calm: 2,
	neutral: 0,
	tired: -1,
	confused: -2,
	anxious: -3,
	sad: -4,
	lonely: -3,
	angry: -4,
	overwhelmed: -5
};
