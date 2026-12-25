import { execFileSync } from 'node:child_process';
import {
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	realpathSync,
	rmSync,
	symlinkSync,
	utimesSync,
	writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

function repositoryFile(path: string): string {
	return readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
}

describe('private staging deployment artifacts', () => {
	it('keeps the service on loopback and runs as an unprivileged user', () => {
		const unit = repositoryFile('deploy/moonday-staging.service');

		expect(unit).toContain('User=moonday');
		expect(unit).toContain(
			'ExecStart=/usr/bin/env HOST=127.0.0.1 PORT=3000 NODE_ENV=production APP_ENV=staging'
		);
		expect(unit).toContain('/usr/local/bin/bun server.mjs');
		expect(unit).toContain('UnsetEnvironment=MIGRATION_DATABASE_URL');
		expect(unit).toContain('ProtectSystem=strict');
		expect(unit).toContain('ProtectHome=true');
	});

	it('uses a restricted wrapper with immutable SHA paths and readiness rollback', () => {
		const deploy = repositoryFile('deploy/moonday-staging-deploy');
		const sudoers = repositoryFile('deploy/moonday-staging.sudoers');

		expect(deploy).toContain('=~ ^[0-9a-f]{40}$');
		expect(deploy).toContain('sha256sum --check');
		expect(deploy).toContain('backup reference is required when migrations changed');
		expect(deploy).toContain("readonly LOCK_FILE='/run/lock/moonday-staging.lock'");
		expect(deploy).toContain('backup reference contains unsupported characters');
		expect(deploy).toContain('chown -R root:moonday');
		expect(deploy).toContain('runuser -u moonday -- tar --extract');
		expect(deploy).toContain('readiness check failed');
		expect(repositoryFile('deploy/moonday-staging-rollback')).toContain('/usr/bin/flock -n 9');
		expect(deploy).toContain('rm -rf -- "$RELEASE_ROOT/$sha"');
		expect(sudoers).not.toMatch(/^[^#\n]*systemctl/m);
		expect(sudoers).toContain('/usr/local/sbin/moonday-staging-deploy *');
	});

	it('requires a manual SHA, protected environment, and pinned SSH config', () => {
		const workflow = repositoryFile('.github/workflows/deploy-staging.yml');

		expect(workflow).toContain('workflow_dispatch:');
		expect(workflow).toContain('database_backup_reference:');
		expect(workflow).toContain('environment: staging');
		expect(workflow).toContain('Configure pinned-host-key SSH');
		expect(workflow).toContain('bun@1.3.5');
		expect(workflow).toContain('\'"status":"ok"\'');
	});

	it('compares the schema with the release that is running, not with the commit before', () => {
		const deploy = repositoryFile('deploy/moonday-staging-deploy');
		const [compare] = /^migrations_differ\(\) \{[\s\S]*?^\}/m.exec(deploy)!;
		const root = mkdtempSync(join(tmpdir(), 'moonday-releases-'));
		const release = (name: string, files: Record<string, string>) => {
			const folder = join(root, name, 'src/lib/server/db/migrations');
			mkdirSync(folder, { recursive: true });
			for (const [file, text] of Object.entries(files)) writeFileSync(join(folder, file), text);
			return join(root, name);
		};
		const differ = (running: string, next: string) =>
			execFileSync(
				'bash',
				[
					'-c',
					`set -Eeuo pipefail\n${compare}\nmigrations_differ "$1" "$2" && echo yes || echo no`,
					'-',
					running,
					next
				],
				{ encoding: 'utf8' }
			).trim();
		try {
			const running = release('running', { '0001.sql': 'create table a ();' });
			const same = release('same', { '0001.sql': 'create table a ();' });
			const newer = release('newer', {
				'0001.sql': 'create table a ();',
				'0002.sql': 'drop table a;'
			});
			expect(differ(running, same)).toBe('no');
			expect(differ(running, newer)).toBe('yes');
			expect(differ(newer, running)).toBe('yes');
			// The first deployment has nothing to compare with, and nothing to back up.
			expect(differ(join(root, 'nothing'), newer)).toBe('no');
		} finally {
			rmSync(root, { recursive: true });
		}
	});

	it('goes back only to a release that has worked, and never to the one it came from', () => {
		const root = mkdtempSync(join(tmpdir(), 'moonday-rollback-'));
		const sha = (letter: string) => letter.repeat(40);
		const at = (...parts: string[]) => join(root, ...parts);
		const releases = { a: 'worked', b: 'worked', c: 'failed', d: 'worked' };
		mkdirSync(at('bin'));
		for (const [index, [letter, how]] of Object.entries(releases).entries()) {
			mkdirSync(at('releases', sha(letter)), { recursive: true });
			if (how === 'worked') writeFileSync(at('releases', sha(letter), '.was-ready'), '');
			utimesSync(at('releases', sha(letter)), index + 1, index + 1);
		}
		symlinkSync(at('releases', sha('d')), at('current'));
		for (const command of ['systemctl', 'chown', 'curl']) {
			writeFileSync(at('bin', command), '#!/bin/sh\nexit 0\n', { mode: 0o755 });
		}
		const script = repositoryFile('deploy/moonday-staging-rollback')
			.replaceAll('/opt/moonday', root)
			.replaceAll('/etc/moonday', root)
			.replace('/run/lock', root)
			.replace('/usr/bin/curl', at('bin', 'curl'));
		const rollBack = () => {
			execFileSync('bash', ['-c', script], {
				env: { ...process.env, PATH: `${at('bin')}:${process.env.PATH}` },
				stdio: 'pipe'
			});
			return realpathSync(at('current')).slice(-1);
		};
		try {
			expect(rollBack()).toBe('b');
			expect(rollBack()).toBe('a');
			expect(rollBack).toThrow(/no previous release is known to have worked/);
		} finally {
			rmSync(root, { recursive: true });
		}
	});

	it('ships what the terminal client needs to find its modules', () => {
		const workflow = repositoryFile('.github/workflows/deploy-staging.yml');
		expect(workflow).toContain('cp .svelte-kit/tsconfig.json "$release_dir/.svelte-kit/');
		expect(repositoryFile('deploy/moonday-staging-deploy')).toContain('.svelte-kit/tsconfig.json');
	});

	it('pins every action to a commit and gives the workflows nothing but reading', () => {
		const folder = new URL('../../.github/workflows/', import.meta.url);
		for (const name of readdirSync(folder)) {
			const workflow = readFileSync(new URL(name, folder), 'utf8');
			for (const [, action] of workflow.matchAll(/uses:\s*(\S+)/g)) {
				expect(action, name).toMatch(/@[0-9a-f]{40}$/);
			}
			expect(workflow, name).toContain('permissions:\n  contents: read\n\n');
			expect(workflow, name).not.toMatch(/:\s*write\b/);
		}
	});
});
