import { reader } from './define';
import { app } from './messages/app';
import { breathing } from './messages/breathing';
import { common } from './messages/common';
import { emotions } from './messages/emotions';
import { errors } from './messages/errors';
import { goals } from './messages/goals';
import { history } from './messages/history';
import { builtin, memoryTypes } from './messages/kinds';
import { mood } from './messages/mood';
import { moon } from './messages/moon';
import { notices } from './messages/notices';
import { onboarding } from './messages/onboarding';
import { privacy } from './messages/privacy';
import { support } from './messages/support';
import { voice } from './messages/voice';

export const MESSAGES = {
	app,
	breathing,
	builtin,
	common,
	emotions,
	errors,
	goals,
	history,
	memoryTypes,
	mood,
	moon,
	notices,
	onboarding,
	privacy,
	support,
	voice
};

/**
 * Every text that is needed on more than one page, in the language of whoever reads it: `t.common.useAtLeast(8)`. Those of
 * single pages are next to this one (`chat-page.ts`), so that no other page loads them. What only the server says is in
 * `$lib/server/messages`.
 */
export const t = reader(MESSAGES);

export { currentLocale, type Locale } from './locale';
export { formatDate, formatList, formatNumber } from './format';
