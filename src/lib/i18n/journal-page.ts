import { reader } from './define';
import { journal } from './messages/journal';
import { patterns } from './messages/patterns';

export const JOURNAL_MESSAGES = { journal, patterns };

/** The texts of the journal: `t.common.writeInJournal`. */
export const journalTexts = reader(JOURNAL_MESSAGES);
