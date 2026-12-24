import { reader } from '../../i18n/define';
import { exported } from './exported';
import { missing, refusals } from './refusals';
import { week } from './week';
import { written } from './written';

export const SERVER_MESSAGES = { exported, missing, refusals, week, written };

/** What only the server says, in the language of the request it is answering. */
export const say = reader(SERVER_MESSAGES);
