import { cards } from './card';
import { detectCrisisSignals } from './crisis';

export type { Support } from './card';

export { beginningAndEnd } from './card';
/** Worked out from the words themselves, so it needs no server, no AI service and no network. */
export const { supportFor, supportForMessage } = cards(detectCrisisSignals);
