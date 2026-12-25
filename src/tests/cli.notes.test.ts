import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { parseArgs } from '../cli/args';
import { CliError, CliUsageError } from '../cli/errors';
import { goals, mood, search } from '../cli/notes';
import { checkPassword } from '../cli/person';
import { findByRef, shortIds } from '../cli/refs';
import { hashPassword } from '../lib/server/auth/password';
import { closeDatabase, db } from '../lib/server/db/client';
import { createAccount } from '../lib/server/db/queries/accounts';
import { getOrCreateLocalUser } from '../lib/server/db/queries/users';
import {
	conversations,
	journalEntries,
	memories,
	messages,
	moodLogs,
	users
} from '../lib/server/db/schema';
import { databaseAvailable } from './helpers/database';

describe('commands for notes', () => {
	it('are told apart from questions', () => {
		expect(parseArgs(['mood', 'calm', 'Slept', 'well', '--energy', '4'])).toMatchObject({
			command: 'mood',
			words: ['calm', 'Slept', 'well'],
			energy: 4
		});
		expect(parseArgs(['goals', 'done', '57eb9f7e'])).toMatchObject({
			command: 'goals',
			words: ['done', '57eb9f7e']
		});
		expect(parseArgs(['search', 'garden'])).toMatchObject({ command: 'search' });
		expect(parseArgs(['mood swings are getting worse'])).toMatchObject({ command: 'oneshot' });
		expect(parseArgs(['--as', 'budi', 'history'])).toMatchObject({
			command: 'history',
			as: 'budi'
		});
	});

	it.each([
		[['mood', 'calm', '--energy', '9']],
		[['mood', 'calm', '--stress', 'high']],
		[['history', '--energy', '3']],
		[['account', 'list', '--as', 'budi']],
		[['--as']]
	])('refuse what makes no sense: %j', (argv) => {
		expect(() => parseArgs(argv)).toThrow(CliUsageError);
	});
});

describe('short ids', () => {
	const ids = ['aaaaaaaa-1', 'aaaaaaaa-2', 'bbbbbbbb-1'];
	it('are never the beginning of another one', () => {
		expect(shortIds(ids)).toEqual(['aaaaaaaa-1', 'aaaaaaaa-2', 'bbbbbbbb']);
	});
	it('stand for one row or for none', () => {
		const rows = ids.map((id) => ({ id }));
		const goal = { thing: 'Goal', listedBy: 'moonday goals' };
		expect(findByRef(rows, 'BBBB', goal).id).toBe('bbbbbbbb-1');
		expect(() => findByRef(rows, 'aaaa', goal)).toThrow(/ambiguous/);
		expect(() => findByRef(rows, 'cccc', goal)).toThrow(/not found/);
		expect(() => findByRef(rows, 'bb', goal)).toThrow(/at least 4/);
	});
});

describe.skipIf(!databaseAvailable)('notes in the terminal', () => {
	let owner: string;
	let stranger: string;
	let warned: string[];

	beforeAll(async () => {
		await db.delete(users);
		({ id: owner } = await getOrCreateLocalUser());
		const [other] = await db.insert(users).values({ displayName: 'Budi' }).returning();
		stranger = other.id;
	});
	beforeEach(() => {
		warned = [];
		vi.spyOn(console, 'error').mockImplementation((text) => void warned.push(String(text)));
		vi.spyOn(console, 'warn').mockImplementation(() => {});
		vi.spyOn(console, 'info').mockImplementation(() => {});
	});
	afterEach(() => vi.restoreAllMocks());
	afterAll(async () => {
		await db.delete(users);
		await closeDatabase();
	});

	it('takes a check-in the web app shows too', async () => {
		expect(await mood([])).toContain('No check-in yet today.');
		expect(await mood(['Calm', 'Slept', 'well'], { energy: 4 })).toBe('Checked in: Calm (+2).');
		const logs = await db.select().from(moodLogs);
		expect(logs).toMatchObject([
			{ userId: owner, moodLabel: 'calm', moodScore: 2, energyLevel: 4, note: 'Slept well' }
		]);
		expect(await mood([])).toMatch(/Today:\n\d\d:\d\d {2}calm \(\+2\) {2}Slept well/);
		await expect(mood(['swings'])).rejects.toThrow(/put it in quotes/);
		expect(warned).toEqual([]);
	});

	it('says whom to turn to when a note is worrying', async () => {
		await mood(['sad', ...'I do not want to be here anymore'.split(' ')]);
		expect(warned).toHaveLength(1);
		expect(warned[0]).toContain("You don't have to carry this alone");
		expect(warned[0]).toContain('https://findahelpline.com');
		// A page of the web app is no help in a terminal.
		expect(warned[0]).not.toContain('/settings');

		// Somebody else, and in the language it was written in. A goal like that is not kept.
		warned.length = 0;
		await expect(
			goals(['add', ...'temanku mau bunuh diri malam ini'.split(' ')])
		).rejects.toThrow();
		expect(warned).toHaveLength(1);
		expect(warned[0]).toContain('Kekhawatiranmu penting');
	});

	it('keeps goals until they are done, and only one’s own', async () => {
		await db.insert(memories).values({
			userId: stranger,
			type: 'personal_goal',
			title: 'Not mine',
			content: 'Not mine',
			importance: 5,
			confidence: 1
		});
		expect(await goals([])).toContain('Nothing is open.');
		expect(await goals(['add', 'Finish', 'the', 'bench'])).toContain('Finish the bench');
		await expect(goals(['add', 'Finish', 'the', 'bench'])).rejects.toThrow(/there already/);

		const list = await goals([]);
		expect(list).toMatch(/^[0-9a-f]{8} {2}goal {5}Finish the bench$/);
		const id = list.slice(0, 8);
		expect(await goals(['done', id])).toBe('Done: Finish the bench');
		expect(await goals([])).toContain('Nothing is open.');
		expect(await goals(['reopen', id])).toBe('Open again: Finish the bench');

		const [theirs] = (await db.select().from(memories)).filter(({ userId }) => userId === stranger);
		await expect(goals(['done', theirs.id])).rejects.toThrow(/not found/);
		await expect(goals(['finish'])).rejects.toThrow(CliUsageError);
	});

	it('shows an entry on its own day, wherever the clock is', async () => {
		const zone = process.env.TZ;
		await db
			.insert(journalEntries)
			.values({ userId: owner, day: '2026-12-24', content: 'A lighthouse in the fog' });
		try {
			for (const TZ of ['America/New_York', 'Asia/Jakarta']) {
				process.env.TZ = TZ;
				expect(await search(['lighthouse'])).toMatch(/^2026-12-24 /);
			}
		} finally {
			process.env.TZ = zone;
			if (zone === undefined) delete process.env.TZ;
		}
	});

	it('finds one’s own words, whoever else wrote them', async () => {
		for (const [userId, content] of [
			[owner, 'The lantern in the garden'],
			[stranger, 'A stranger and a lantern']
		]) {
			const [conversation] = await db
				.insert(conversations)
				.values({ userId, title: 'Evenings' })
				.returning();
			await db.insert(messages).values({ conversationId: conversation.id, role: 'user', content });
		}
		const found = await search(['LANTERN']);
		expect(found).toContain('message  Evenings');
		expect(found).toContain('The lantern in the garden');
		expect(found).not.toContain('stranger');
		expect(await search(['nothinglikethis'])).toBe('Nothing with these words.');
		await expect(search([])).rejects.toThrow(CliUsageError);
		// Whoever looks for words like that may not be looking for a message.
		warned.length = 0;
		await search(['lantern']);
		await search(['i', 'want', 'to', 'die']);
		expect(warned).toHaveLength(1);
	});

	it('acts for somebody else only with their password', async () => {
		const account = await createAccount({
			username: 'mira',
			passwordHash: await hashPassword('tidal pools at dusk'),
			role: 'member'
		});
		expect((await checkPassword('Mira', 'tidal pools at dusk')).id).toBe(account!.userId);
		await expect(checkPassword('mira', 'wrong')).rejects.toThrow(CliError);
		await expect(checkPassword('nobody', 'wrong')).rejects.toThrow(/do not go together/);

		const fresh = await createAccount({
			username: 'sari',
			passwordHash: await hashPassword('chosen by the owner'),
			role: 'member',
			mustChangePassword: true
		});
		expect(fresh).not.toBeNull();
		await expect(checkPassword('sari', 'chosen by the owner')).rejects.toThrow(/on the web first/);
	}, 20_000);
});
