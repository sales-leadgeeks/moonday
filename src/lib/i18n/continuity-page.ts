import { reader } from './define';
import { continuity } from './messages/continuity';

export const CONTINUITY_MESSAGES = { continuity };

/** How MOONDAY opens a day: `continuityTexts.continuity.plain`. */
export const continuityTexts = reader(CONTINUITY_MESSAGES);
