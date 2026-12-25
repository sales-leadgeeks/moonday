import { reader } from './define';
import { home } from './messages/home';

export const HOME_MESSAGES = { home };

/** The texts of the first page: `homeTexts.home.greeting`. */
export const homeTexts = reader(HOME_MESSAGES);
