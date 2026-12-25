import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const queries = vi.hoisted(() => ({
	getOwnerAccount: vi.fn(),
	findAccount: vi.fn(),
	setPassword: vi.fn(),
	createAccount: vi.fn()
}));
vi.mock('$lib/server/db/queries/accounts', () => queries);
vi.mock('$lib/server/db/key-check', () => ({ ensureKeyMatchesData: vi.fn() }));
vi.mock('../cli/prompt', () => ({ readLine: async () => 'tidal pools at dusk' }));

import { runAccountCommand } from '../cli/account';

const owner = { userId: 'o', username: 'owner', role: 'owner' };
const member = { userId: 'm', username: 'mira', role: 'member' };

describe('passwords chosen on the terminal', () => {
	const said: string[] = [];
	beforeEach(() => {
		said.length = 0;
		vi.spyOn(console, 'log').mockImplementation((line) => void said.push(String(line)));
		vi.spyOn(console, 'error').mockImplementation(() => {});
		queries.getOwnerAccount.mockResolvedValue(owner);
		queries.findAccount.mockImplementation(async (name: string) =>
			[owner, member].find(({ username }) => username === name)
		);
		queries.createAccount.mockImplementation(async (account: object) => account);
	});
	afterEach(() => vi.restoreAllMocks());

	it('are only the first ones of a member, who chooses their own', async () => {
		await runAccountCommand('add', 'sari');
		expect(queries.createAccount).toHaveBeenCalledWith(
			expect.objectContaining({ username: 'sari', role: 'member', mustChangePassword: true })
		);
		await runAccountCommand('password', 'mira');
		expect(queries.setPassword).toHaveBeenLastCalledWith('m', expect.any(String), {
			mustChange: true
		});
		expect(said.join('\n')).toContain('password of their own');
	});

	it('are for good when the owner sets theirs', async () => {
		await runAccountCommand('password', undefined);
		expect(queries.setPassword).toHaveBeenLastCalledWith('o', expect.any(String), {
			mustChange: false
		});
		expect(said.join('\n')).not.toContain('password of their own');
	});
}, 20_000);
