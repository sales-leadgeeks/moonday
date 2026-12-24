import { z } from 'zod';
import {
	MAX_PASSWORD_LENGTH,
	MIN_PASSWORD_LENGTH,
	normalizeUsername,
	USERNAME_HINT,
	USERNAME_PATTERN
} from '../../types/account';

export const usernameSchema = z
	.string()
	.max(100)
	.transform(normalizeUsername)
	.pipe(z.string().regex(USERNAME_PATTERN, `Use ${USERNAME_HINT}`));

/** Length is what makes a password hard to guess, so it is the only rule. */
export const newPasswordSchema = z
	.string()
	.min(MIN_PASSWORD_LENGTH, `Use at least ${MIN_PASSWORD_LENGTH} characters.`)
	.max(MAX_PASSWORD_LENGTH, 'This password is too long.');

/** A password that is only compared: the rules for new ones do not apply. */
export const givenPasswordSchema = z.string().min(1).max(MAX_PASSWORD_LENGTH);
