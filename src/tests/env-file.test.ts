import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { loadConfig } from '../lib/server/config';
import { placesInEnvFile } from '../lib/server/config/env-file';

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

	it('is the environment where there is no .env, as on a server, or when somebody means it', () => {
		expect(placesInEnvFile(folder, shell)).toEqual({});
		writeFileSync(join(folder, '.env'), 'GROQ_API_KEY=""\n');
		expect(placesInEnvFile(folder, { ...shell, MOONDAY_ENV_WINS: 'true' })).toEqual({});
	});
});
