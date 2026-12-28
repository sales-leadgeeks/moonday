import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { actions, load } from '../routes/(app)/settings/+page.server';
import { closeDatabase, db } from '../lib/server/db/client';
import { users } from '../lib/server/db/schema';
import { databaseAvailable } from './helpers/database';

type Profile = {
	name: string;
	bio: string | null;
	occupation: string | null;
	communicationStyle: Record<string, unknown> | null;
};
const event = (body?: FormData) =>
	({
		request: new Request('http://localhost/settings', { method: body ? 'POST' : 'GET', body }),
		locals: { session: null }
	}) as never;
const open = async () => ((await load(event())) as unknown as { profile: Profile }).profile;

/** Saves what a page would that was opened with `before`. */
async function save(before: Profile, changes: Partial<Profile>) {
	const form = new FormData();
	const now = { ...before, ...changes };
	form.set('name', now.name);
	form.set('bio', now.bio ?? '');
	form.set('occupation', now.occupation ?? '');
	form.set('communicationStyle', JSON.stringify(now.communicationStyle ?? {}));
	form.set('edit', JSON.stringify({ before, changed: Object.keys(changes) }));
	return (await actions.default(event(form))) as {
		status?: number;
		data?: { error: { _form: string }; elsewhere: Partial<Profile> };
	};
}

describe.skipIf(!databaseAvailable)('the profile, open on two devices', () => {
	beforeEach(async () => {
		await db.delete(users);
		const { name, bio, occupation, communicationStyle } = await open();
		await save({ name, bio, occupation, communicationStyle }, { name: 'Mira', bio: 'Old words.' });
	});
	afterAll(() => closeDatabase());
	const read = async () => {
		const { name, bio, occupation, communicationStyle } = await open();
		return { name, bio, occupation, communicationStyle };
	};

	it('keeps what the other one saved, where nothing was changed here', async () => {
		const desk = await read();
		await save(await read(), { bio: 'New words, written on the phone.' });
		await save(desk, { occupation: 'Gardener', communicationStyle: { tone: 'Analytical' } });
		expect(await read()).toEqual({
			name: 'Mira',
			bio: 'New words, written on the phone.',
			occupation: 'Gardener',
			communicationStyle: { tone: 'Analytical' }
		});
	});

	it('replaces nothing unseen that was changed on both', async () => {
		const desk = await read();
		await save(await read(), { bio: 'New words, written on the phone.' });
		const refused = await save(desk, { bio: 'Other words.', occupation: 'Gardener' });
		expect(refused.status).toBe(409);
		expect(refused.data?.error._form).toContain('“New words, written on the phone.”');
		expect(await read()).toMatchObject({ bio: 'New words, written on the phone.' });

		// Whoever saves again has seen it.
		await save({ ...desk, ...refused.data?.elsewhere }, { bio: 'Other words.' });
		expect((await read()).bio).toBe('Other words.');
	});

	it('still saves a form that says nothing about before', async () => {
		const form = new FormData();
		form.set('name', 'Mira');
		form.set('communicationStyle', '{}');
		await actions.default(event(form));
		expect(await read()).toMatchObject({ name: 'Mira', bio: '' });
	});
});
