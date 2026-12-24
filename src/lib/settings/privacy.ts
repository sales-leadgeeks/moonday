import { apiJson, apiSend } from '$lib/api/client';
import type { Deletable, PrivacyReport } from '$lib/types/privacy';

export const loadPrivacyReport = () => apiJson<PrivacyReport>('/api/data');

/** Resolves only once the server has confirmed that it is gone. */
export function deleteStoredData(what: Deletable[] | 'everything'): Promise<void> {
	return apiSend('/api/data', {
		method: 'DELETE',
		body: what === 'everything' ? { everything: true } : { kinds: what }
	});
}
