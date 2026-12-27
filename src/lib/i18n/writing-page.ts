import { reader } from './define';
import { writing } from './messages/writing';

export const WRITING_MESSAGES = { writing };

/** The texts for fields in which somebody writes a lot: `writingTexts.writing.cut(5000)`. */
export const writingTexts = reader(WRITING_MESSAGES);
