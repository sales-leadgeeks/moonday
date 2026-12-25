import { reader } from './define';
import { sharing } from './messages/sharing';
import { coViewing } from './messages/co-viewing';

export const SHARING_MESSAGES = { sharing, coViewing };

/** The texts for what is added to a message: `sharingTexts.sharing.addLink`. */
export const sharingTexts = reader(SHARING_MESSAGES);
