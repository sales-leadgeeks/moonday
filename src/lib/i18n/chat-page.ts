import { reader } from './define';
import { chat } from './messages/chat';
import { feedback } from './messages/feedback';

export const CHAT_MESSAGES = { chat, feedback };

/** The texts of the conversation: `chatTexts.chat.sendMessage`. */
export const chatTexts = reader(CHAT_MESSAGES);
