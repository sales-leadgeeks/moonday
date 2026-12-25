import { reader } from './define';
import { profileParts } from './messages/profile-parts';
import { privacyPage } from './messages/privacy-page';

export const PAGE_MESSAGES = { page: privacyPage, profileParts };

/** The texts of the privacy page: `privacyTexts.page.readableTitle`. */
export const privacyTexts = reader(PAGE_MESSAGES);
