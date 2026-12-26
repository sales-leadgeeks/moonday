import { reader } from './define';
import { leaving } from './messages/leaving';

export const LEAVING_MESSAGES = { leaving };

/** The texts of the question before the page goes for good: `leavingTexts.leaving.signOutTitle`. */
export const leavingTexts = reader(LEAVING_MESSAGES);
