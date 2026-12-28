import { say } from '$lib/server/messages';
import type { RequestEvent } from '@sveltejs/kit';
import { getConfig } from '../config';
import { withinReach } from '../db/client';
import { ensureKeyMatchesData } from '../db/key-check';
import { getLocalUser, getOrCreateLocalUser, type User } from '../db/queries/users';
import { ApiError } from '../http/errors';

export type CurrentUser = User;

export const isLoginRequired = () => getConfig().auth.required;

function signedInUser(event: RequestEvent): CurrentUser {
	// The server hook has already turned such a request away; this is what every query relies on.
	if (!event.locals.session) {
		throw new ApiError(401, 'SIGN_IN_REQUIRED', say.refusals.signInFirst);
	}
	return event.locals.session.user;
}

/**
 * The user a request acts for: whoever is signed in, or the local user when nobody has to sign in.
 * Every route and page load resolves it here.
 */
export async function currentUser(event: RequestEvent): Promise<CurrentUser> {
	await withinReach(ensureKeyMatchesData());
	return isLoginRequired() ? signedInUser(event) : withinReach(getOrCreateLocalUser());
}

/** The same user, but `null` before first use: for reads that must not write anything. */
export async function existingUser(event: RequestEvent): Promise<CurrentUser | null> {
	await withinReach(ensureKeyMatchesData());
	return isLoginRequired() ? signedInUser(event) : withinReach(getLocalUser());
}

/** Who the terminal client acts for. It opens the database itself, so there is nobody to ask. */
export async function localOwner(): Promise<CurrentUser> {
	await withinReach(ensureKeyMatchesData());
	return withinReach(getOrCreateLocalUser());
}
