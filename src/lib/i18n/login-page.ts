import { reader } from './define';
import { login } from './messages/login';

export const LOGIN_MESSAGES = { login };

/** The texts of the page to sign in on: `loginTexts.login.password`. */
export const loginTexts = reader(LOGIN_MESSAGES);
