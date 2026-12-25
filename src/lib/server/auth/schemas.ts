import { settingsTexts } from '$lib/i18n/settings-page';
import { t } from '$lib/i18n';
import { say } from '$lib/server/messages';
import { z } from 'zod';
import {
	MAX_PASSWORD_LENGTH,
	MIN_PASSWORD_LENGTH,
	normalizeUsername,
	USERNAME_PATTERN
} from '../../types/account';

export const usernameSchema = z
	.string()
	.max(100)
	.transform(normalizeUsername)
	.pipe(z.string().regex(USERNAME_PATTERN, { error: () => settingsTexts.settings.usernameHint }));

/** Length is what makes a password hard to guess, so it is the only rule. */
export const newPasswordSchema = z
	.string()
	.min(MIN_PASSWORD_LENGTH, {
		error: () => t.common.useAtLeast(MIN_PASSWORD_LENGTH)
	})
	.max(MAX_PASSWORD_LENGTH, { error: () => say.refusals.passwordTooLong });

/** A password that is only compared: the rules for new ones do not apply. */
export const givenPasswordSchema = z.string().min(1).max(MAX_PASSWORD_LENGTH);
