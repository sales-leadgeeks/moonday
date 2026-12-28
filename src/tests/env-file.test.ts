import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { loadConfig } from '../lib/server/config';
import { overruledByShell, placesInEnvFile } from '../lib/server/config/env-file';

describe('where words may go', () => {
	let folder: string;
	beforeEach(() => (folder = mkdtempSync(join(tmpdir(), 'moonday-env-'))));
	afterEach(() => rmSync(folder, { recursive: true }));
	/** What a developer has in their shell for other programs. */
	const shell = {
		HOME: '/home/mira',
		ANTHROPIC_API_KEY: 'a-company-key',
		ANTHROPIC_BASE_URL: 'https://gateway.example.test',
		KIWILLM_API_KEY: 'another-key',
		GROQ_API_KEY: 'an-old-key'
	};
	const configFor = (environment: Record<string, string>) =>
		loadConfig({ ...environment, ...placesInEnvFile(folder, environment) }).ai.providers;

	it('is said by .env, also with an empty line, and by a line that is missing', () => {
		writeFileSync(
			join(folder, '.env'),
			'ANTHROPIC_API_KEY=""\nGROQ_API_KEY="my-key"\nHOME="/nowhere"\n'
		);
		expect(placesInEnvFile(folder, shell)).toEqual({
			ANTHROPIC_API_KEY: '',
			ANTHROPIC_BASE_URL: '',
			KIWILLM_API_KEY: '',
			GROQ_API_KEY: 'my-key'
		});
		const { claude, groq, kiwi } = configFor(shell);
		expect(claude).toMatchObject({ enabled: false, baseUrl: 'https://api.anthropic.com' });
		expect(groq).toMatchObject({ enabled: true, apiKey: 'my-key' });
		expect(kiwi.enabled).toBe(false);
	});

	it('is read in the order Bun reads the files', () => {
		writeFileSync(join(folder, '.env'), 'GROQ_API_KEY=one\nTAVILY_API_KEY=web\n');
		writeFileSync(join(folder, '.env.production'), 'GROQ_API_KEY=two\n');
		writeFileSync(join(folder, '.env.local'), 'GROQ_API_KEY=three\n');
		expect(placesInEnvFile(folder, { NODE_ENV: 'production' })).toEqual({
			GROQ_API_KEY: 'three',
			TAVILY_API_KEY: 'web'
		});
		rmSync(join(folder, '.env.local'));
		expect(placesInEnvFile(folder, { NODE_ENV: 'production' }).GROQ_API_KEY).toBe('two');
		expect(placesInEnvFile(folder, {}).GROQ_API_KEY).toBe('one');
	});

	it('is read as Bun reads it, with names in values and a file for the mode on this machine', () => {
		writeFileSync(
			join(folder, '.env'),
			'MINE=abc\nGROQ_API_KEY="${MINE}-1"\nTAVILY_API_KEY=$MINE\nKIWILLM_API_KEY=${NONE:-spare}\nBRAVE_SEARCH_API_KEY=a\\$b\n'
		);
		expect(placesInEnvFile(folder, {})).toEqual({
			GROQ_API_KEY: 'abc-1',
			TAVILY_API_KEY: 'abc',
			KIWILLM_API_KEY: 'spare',
			BRAVE_SEARCH_API_KEY: 'a$b'
		});
		writeFileSync(join(folder, '.env.local'), 'GROQ_API_KEY=local\n');
		writeFileSync(join(folder, '.env.development.local'), 'GROQ_API_KEY=last\n');
		expect(placesInEnvFile(folder, {}).GROQ_API_KEY).toBe('last');
	});

	it('is read when an editor has put an invisible mark at its beginning', () => {
		writeFileSync(join(folder, '.env'), '\uFEFFMOONDAY_LOCAL_ONLY=true\nGROQ_API_KEY=a\n');
		expect(placesInEnvFile(folder, {}).MOONDAY_LOCAL_ONLY).toBe('true');
	});

	it('is a warning when the shell brings another database or key', () => {
		const other = { ...shell, DATABASE_URL: 'postgres://else', ENCRYPTION_KEY: 'x'.repeat(32) };
		expect(overruledByShell(folder, other)).toEqual([]);
		writeFileSync(
			join(folder, '.env'),
			`DATABASE_URL="pglite:./.pglite/dev"\nENCRYPTION_KEY="${'x'.repeat(32)}"\n`
		);
		expect(overruledByShell(folder, other)).toEqual(['DATABASE_URL']);
		expect(overruledByShell(folder, shell)).toEqual([]);
		writeFileSync(join(folder, '.env'), 'DEFAULT_AI_PROVIDER=ollama\n');
		// An empty one would send to a service on the internet what was meant for this machine.
		for (const DEFAULT_AI_PROVIDER of ['groq', '']) {
			expect(overruledByShell(folder, { DEFAULT_AI_PROVIDER })).toEqual(['DEFAULT_AI_PROVIDER']);
		}
	});

	it('is a warning when the shell opens MOONDAY to the network', () => {
		writeFileSync(join(folder, '.env'), 'HOST="127.0.0.1"\n');
		expect(overruledByShell(folder, { HOST: '0.0.0.0' })).toEqual(['HOST']);
		expect(overruledByShell(folder, { HOST: '127.0.0.1' })).toEqual([]);
	});

	it('is not opened by a protection that is empty in the shell', () => {
		const empty = { MOONDAY_LOCAL_ONLY: '', MOONDAY_REQUIRE_LOGIN: ' ' };
		const read = (environment: Record<string, string>) => {
			const { localOnly, auth } = loadConfig({
				...environment,
				...placesInEnvFile(folder, environment)
			});
			return [localOnly, auth.required];
		};
		writeFileSync(join(folder, '.env'), 'MOONDAY_LOCAL_ONLY="true"\nMOONDAY_REQUIRE_LOGIN=true\n');
		expect(read(empty)).toEqual([true, true]);
		expect(read({ ...empty, MOONDAY_ENV_WINS: 'true' })).toEqual([true, true]);
		// What somebody says on the command line counts, and is a warning.
		const off = { MOONDAY_LOCAL_ONLY: 'false', MOONDAY_REQUIRE_LOGIN: 'true' };
		expect(read(off)).toEqual([false, true]);
		expect(overruledByShell(folder, off)).toEqual(['MOONDAY_LOCAL_ONLY']);
	});

	it('is the environment where there is no .env, as on a server, or when somebody means it', () => {
		expect(placesInEnvFile(folder, shell)).toEqual({});
		writeFileSync(join(folder, '.env'), 'GROQ_API_KEY=""\n');
		expect(placesInEnvFile(folder, { ...shell, MOONDAY_ENV_WINS: 'true' })).toEqual({});
	});
});
