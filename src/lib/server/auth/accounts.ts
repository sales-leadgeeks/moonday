import { say } from '$lib/server/messages';
import type { RequestEvent } from '@sveltejs/kit';
import type { ActiveSession } from '../db/queries/sessions';
import { ApiError } from '../http/errors';

/** The signed-in account, for everything that only makes sense when people sign in. */
export function requireAccount(event: RequestEvent): ActiveSession {
	const { session } = event.locals;
	if (!session) {
		throw new ApiError(403, 'ACCOUNTS_OFF', say.refusals.accountsOff);
	}
	return session;
}

/** Looking after accounts is the owner's job. It never includes reading anyone's data. */
export function requireOwner(event: RequestEvent): ActiveSession {
	const active = requireAccount(event);
	if (active.role !== 'owner') {
		throw new ApiError(403, 'OWNER_ONLY', say.refusals.ownerOnly);
	}
	return active;
}
