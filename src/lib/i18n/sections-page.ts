import { reader } from './define';
import { sections } from './messages/sections';

export const SECTION_MESSAGES = { sections };

/** What the kinds of stored data are called: `sectionTexts.sections.moodLogs`. */
export const sectionTexts = reader(SECTION_MESSAGES);
