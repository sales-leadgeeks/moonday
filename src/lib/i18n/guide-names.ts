import { reader } from './define';
import { guidePurposes, guideTitles } from './messages/guides';

export const GUIDE_MESSAGES = { guideTitles, guidePurposes };

/** What the guided reflections are called, for whoever only offers them. */
export const guideTexts = reader(GUIDE_MESSAGES);
