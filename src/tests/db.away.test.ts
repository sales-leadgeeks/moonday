import { describe, expect, it, vi } from 'vitest';
import { apiEvent } from './helpers/api-event';
import { databaseAvailable } from './helpers/database';

const disk = vi.hoisted(() => ({ isFull: false, left: Infinity }));
vi.mock('../lib/server/db/client', async (importOriginal) => ({
	...(await importOriginal<typeof import('../lib/server/db/client')>()),
	isDiskFull: (more = 0) => disk.isFull || more > disk.left
}));

import { GET as list, POST as create } from '../routes/api/conversations/+server';
import { POST as search } from '../routes/api/search/+server';
import { DELETE as remove } from '../routes/api/conversations/[id]/+server';
import { POST as exportEncrypted } from '../routes/api/export/+server';
import { classifyDatabaseError, orUnreachable } from '../lib/server/db/errors';

describe('a database that takes the question and never answers', () => {
	it('counts as not there after a while', async () => {
		const failure = await orUnreachable(new Promise(() => {}), 20).catch((error) => error);
		expect(classifyDatabaseError(failure)).toBe('unreachable');
		expect(await orUnreachable(Promise.resolve('there'), 20)).toBe('there');
		const own = new Error('of its own');
		await expect(orUnreachable(Promise.reject(own), 20)).rejects.toBe(own);
	});
});

describe.skipIf(!databaseAvailable)('a disk that is almost full', () => {
	it('takes nothing new, but shows, exports and deletes what is there', async () => {
		const made = await create(apiEvent('POST', '/api/conversations', {}));
		expect(made.status).toBeLessThan(300);
		const { id } = (await made.json()).conversation;
		disk.isFull = true;
		try {
			const refused = await create(apiEvent('POST', '/api/conversations', {}));
			expect(refused.status).toBe(507);
			expect((await refused.json()).error.code).toBe('DISK_FULL');
			expect((await list(apiEvent('GET', '/api/conversations'))).status).toBe(200);
			expect((await search(apiEvent('POST', '/api/search', { query: 'tide' }))).status).toBe(200);
			const file = await exportEncrypted(
				apiEvent('POST', '/api/export', { passphrase: 'tidal pools at dusk' })
			);
			expect(file.status).toBe(200);
			expect(
				(
					await remove(
						apiEvent('DELETE', `/api/conversations/${id}`, undefined, { params: { id } })
					)
				).status
			).toBeLessThan(300);
		} finally {
			disk.isFull = false;
		}
	});

	it('takes nothing that needs more room than there is', async () => {
		disk.left = 1_000;
		try {
			const event = () => apiEvent('POST', '/api/conversations', {});
			expect((await create(event())).status).toBeLessThan(300);
			const large = event();
			large.request.headers.set('content-length', '400');
			expect((await create(large)).status).toBe(507);
		} finally {
			disk.left = Infinity;
		}
	});
});
