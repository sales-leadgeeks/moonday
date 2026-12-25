import { reader } from './define';
import { memories } from './messages/memories';

export const MEMORY_MESSAGES = { memories };

/** The texts of the memories: `memoryTexts.memories.edit`. */
export const memoryTexts = reader(MEMORY_MESSAGES);
