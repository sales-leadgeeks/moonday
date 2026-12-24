import { apiJson, apiSend } from '$lib/api/client';
import type { Deletable, PrivacyReport } from '$lib/types/privacy';

export const loadPrivacyReport = () => apiJson<PrivacyReport>('/api/data');

/** For example "Groq or Claude", in the reader's language. */
export const listOf = (names: string[], join: 'and' | 'or') =>
	new Intl.ListFormat('en', { type: join === 'or' ? 'disjunction' : 'conjunction' }).format(names);

/** Resolves only once the server has confirmed that it is gone. */
export function deleteStoredData(what: Deletable[] | 'everything'): Promise<void> {
	return apiSend('/api/data', {
		method: 'DELETE',
		body: what === 'everything' ? { everything: true } : { kinds: what }
	});
}
