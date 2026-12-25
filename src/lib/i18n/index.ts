import { reader } from './define';
import { app } from './messages/app';
import { breathing } from './messages/breathing';
import { characters } from './messages/characters';
import { chat } from './messages/chat';
import { common } from './messages/common';
import { continuity } from './messages/continuity';
import { emotions } from './messages/emotions';
import { errors } from './messages/errors';
import { goals } from './messages/goals';
import { history } from './messages/history';
import { home } from './messages/home';
import { journal } from './messages/journal';
import {
	builtin,
	coViewing,
	feedback,
	memoryTypes,
	profileParts,
	sections,
	styles
} from './messages/kinds';
import { login } from './messages/login';
import { memories } from './messages/memories';
import { mood } from './messages/mood';
import { moon } from './messages/moon';
import { onboarding } from './messages/onboarding';
import { palette } from './messages/palette';
import { patterns } from './messages/patterns';
import { privacy } from './messages/privacy';
import { reflect } from './messages/reflect';
import { settings } from './messages/settings';
import { sharing } from './messages/sharing';
import { support } from './messages/support';
import { voice } from './messages/voice';

export const MESSAGES = {
	app,
	breathing,
	builtin,
	characters,
	chat,
	common,
	continuity,
	coViewing,
	emotions,
	errors,
	feedback,
	goals,
	history,
	home,
	journal,
	login,
	memories,
	memoryTypes,
	mood,
	moon,
	onboarding,
	palette,
	patterns,
	privacy,
	reflect,
	profileParts,
	sections,
	settings,
	sharing,
	styles,
	support,
	voice
};

/**
 * Every text of the interface in the language of whoever reads it: `t.chat.sendMessage`,
 * `t.common.useAtLeast(8)`. What only the server says is in `$lib/server/messages`.
 */
export const t = reader(MESSAGES);

export { currentLocale, type Locale } from './locale';
export { formatDate, formatList, formatNumber } from './format';
