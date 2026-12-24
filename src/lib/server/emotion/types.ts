import type { CrisisCategory } from '../../safety/crisis';
import type { EmotionLabel } from './classify';

export type EmotionAnalysis = {
	primaryEmotion: EmotionLabel;
	secondaryEmotion?: EmotionLabel;
	moodScore: number;
	energyLevel?: number;
	stressLevel?: number;
	confidence: number;
	shouldStoreMemory: boolean;
	/** Whose safety the message gives reason to worry about, if anyone's. Never stored. */
	danger?: CrisisCategory;
	suggestedMemoryType?: string;
};
