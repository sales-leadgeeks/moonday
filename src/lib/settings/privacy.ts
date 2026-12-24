import { forget } from '$lib/kept';
import { apiJson, apiSend } from '$lib/api/client';
import type { Deletable, PrivacyReport } from '$lib/types/privacy';

export const loadPrivacyReport = () => apiJson<PrivacyReport>('/api/data');

/** Resolves only once the server has confirmed that it is gone. What only this browser had of it goes too. */
export async function deleteStoredData(what: Deletable[] | 'everything'): Promise<void> {
	await apiSend('/api/data', {
		method: 'DELETE',
		body: what === 'everything' ? { everything: true } : { kinds: what }
	});
	const isGone = (kind: Deletable) => what === 'everything' || what.includes(kind);
	if (isGone('conversations')) {
		forget('draft/');
		forget('unsent/');
	}
	if (isGone('journalEntries')) forget('entry/');
}
