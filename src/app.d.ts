// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
import type { ActiveSession } from '$lib/server/db/queries/sessions';

declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			/** Who is signed in; `null` when nobody is, or when nobody has to be. */
			session: ActiveSession | null;
		}
		// interface PageData {}
		interface PageState {
			/** The month the calendar of the journal shows, for whoever comes back to it. */
			month?: string;
		}
		// interface Platform {}
	}
}

export {};
