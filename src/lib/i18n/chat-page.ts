import { reader } from './define';
import { chat } from './messages/chat';
import { feedback } from './messages/feedback';
import { conversationList } from './messages/conversation-list';

export const CHAT_MESSAGES = { chat, conversationList, feedback };

/** The texts of the conversation: `chatTexts.chat.sendMessage`. */
export const chatTexts = reader(CHAT_MESSAGES);
