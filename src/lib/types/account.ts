/** Limits the sign-in forms and the server agree on. */
export const MIN_PASSWORD_LENGTH = 10;
export const MAX_PASSWORD_LENGTH = 1_000;
export const USERNAME_PATTERN = /^[a-z0-9][a-z0-9._-]{1,31}$/;
export const USERNAME_HINT =
	'2 to 32 characters: letters, digits, dots, dashes and underscores, starting with a letter or digit.';

/** Names are matched without regard to case or stray spaces. */
export const normalizeUsername = (value: string) => value.trim().toLowerCase();

export const ACCOUNT_ROLES = ['owner', 'member'] as const;
/** The owner looks after the accounts of this installation. It gives no access to anyone's data. */
export type AccountRole = (typeof ACCOUNT_ROLES)[number];

export type AccountSummary = {
	userId: string;
	username: string;
	role: AccountRole;
	createdAt: string;
};
