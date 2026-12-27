import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { expect, test } from '@playwright/test';

/** `bun run setup` copies `.env.example` and fills in the key, and that is all most people ever set. */
test('starts with nothing but the settings of .env.example and a key', async ({
	request
}, info) => {
	test.skip(info.project.name !== 'chromium', 'the same server for every browser');
	const port = String(Number(process.env.PLAYWRIGHT_PORT || 5181) + 40);
	const server = spawn('bun', ['server.mjs'], {
		env: {
			PATH: process.env.PATH,
			HOME: process.env.HOME,
			...parseEnv(readFileSync('.env.example', 'utf8')),
			ENCRYPTION_KEY: 'abcdefghijklmnopqrstuvwxyz123456',
			DATABASE_URL: 'pglite:memory',
			// Not what is in the `.env` of whoever runs this.
			MOONDAY_ENV_WINS: 'true',
			// No test fetches the model.
			ENABLE_VECTOR_SEARCH: 'false',
			PORT: port
		}
	});
	let output = '';
	server.stderr.on('data', (chunk) => (output += chunk));
	try {
		await expect
			.poll(
				async () => {
					if (server.exitCode !== null) throw new Error(`It stopped: ${output}`);
					const answer = await request
						.get(`http://127.0.0.1:${port}/api/health/ready`)
						.catch(() => undefined);
					return answer?.status();
				},
				{ timeout: 30_000 }
			)
			.toBe(200);
	} finally {
		server.kill();
	}
});
