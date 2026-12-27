import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { connect } from 'node:net';
import { parseEnv } from 'node:util';
import { expect, test } from '@playwright/test';

/** What stands on the wire. Every client that knows HTTP hides a body that should not be there. */
const rawAnswer = (port: number, firstLine: string) =>
	new Promise<string>((resolve, reject) => {
		let answer = '';
		connect(port, '127.0.0.1')
			.on('data', (chunk) => (answer += chunk))
			.on('error', reject)
			.on('close', () => resolve(answer))
			.write(`${firstLine}\r\nHost: 127.0.0.1:${port}\r\nConnection: close\r\n\r\n`);
	});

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

		// Whoever only asks what there is gets no body, or it would be taken for the next answer on the same connection.
		for (const path of ['/manifest.webmanifest', '/login', '/api/health/live']) {
			const answer = await rawAnswer(Number(port), `HEAD ${path} HTTP/1.1`);
			expect(answer, path).toMatch(/^HTTP\/1\.1 \d{3} /);
			expect(answer.slice(answer.indexOf('\r\n\r\n') + 4), path).toBe('');
		}
	} finally {
		server.kill();
	}
});
