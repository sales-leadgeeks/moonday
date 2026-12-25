import { reader } from './define';
import { privacyPage } from './messages/privacy-page';

export const PAGE_MESSAGES = { page: privacyPage };

/** The texts of the privacy page: `privacyTexts.page.readableTitle`. */
export const privacyTexts = reader(PAGE_MESSAGES);
