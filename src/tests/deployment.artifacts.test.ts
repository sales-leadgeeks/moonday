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
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

function repositoryFile(path: string): string {
	return readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
}

describe('containers for the machine of whoever uses them', () => {
	it('are reached from this machine only, because their passwords are public', () => {
		const files = readdirSync(new URL('../../', import.meta.url)).filter((name) =>
			/^docker-compose.*\.yml$/.test(name)
		);
		const ports = files.flatMap(
			(name) => repositoryFile(name).match(/(?<=^\s+- ')[\d.:]+(?='$)/gm) ?? []
		);
		expect(ports.length).toBeGreaterThanOrEqual(3);
		for (const port of ports) expect(port).toMatch(/^127\.0\.0\.1:\d+:\d+$/);
	});
});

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
		// After it was copied, nothing reads what lies where anybody can upload.
		const [, afterwards] = deploy.split('"$verified_archive.sha256"');
		expect(afterwards.split('\n').filter((line) => /\$archive_real_path/.test(line))).toEqual([
			expect.stringMatching(/^\s*rm -f/)
		]);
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

	it('installs, migrates, hands over and switches in that order, and keeps the cache usable', () => {
		const deploy = repositoryFile('deploy/moonday-staging-deploy');
		const steps = [
			'validate_archive_members "$verified_archive"',
			'install --frozen-lockfile --production --ignore-scripts',
			'run config:validate:staging',
			'run db:migrate:runtime',
			'mv -- "$temporary_root" "$release_root"',
			'chown -R root:moonday "$release_root"',
			'chmod -R u=rwX,g=rX,o= "$release_root"',
			'if ! restart_service; then\n\tprintf'
		];
		const places = steps.map((step) => deploy.lastIndexOf(step));
		expect(places.every((place) => place > 0)).toBe(true);
		expect(places).toEqual([...places].sort((a, b) => a - b));
		// With hard links the `chown` above would take the cache away from whoever installs the next one.
		expect(deploy).toMatch(
			/bun\S*" install [^\n]*--backend=copyfile|"\$BUN" install [^\n]*--backend=copyfile/
		);
	});

	it('compares the schema with the release that is running, not with the commit before', () => {
		const deploy = repositoryFile('deploy/moonday-staging-deploy');
		expect(deploy).toMatch(
			/-z "\$backup_reference" \]\] && migrations_differ "\$running_target" "\$temporary_root"; then\n\tdie /
		);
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

	describe('deploying on a stand-in for the host', () => {
		const sha = (letter: string) => letter.repeat(40);
		let root: string;
		const at = (...parts: string[]) => join(root, ...parts);

		beforeEach(() => {
			root = mkdtempSync(join(tmpdir(), 'moonday-deploy-'));
			for (const folder of ['bin', 'opt/releases', 'etc', 'incoming', 'run', 'lib', 'cache']) {
				mkdirSync(at(folder), { recursive: true });
			}
			writeFileSync(at('etc/staging.env'), '');
			writeFileSync(at('etc/migration.env'), '');
			const nothing = '#!/bin/sh\nexit 0\n';
			const commands = {
				// Like the real one, it refuses to start what has died too often, until it is told to forget that.
				systemctl: `#!/bin/sh
spent=${at('run/spent')}; running=${at('run/running')}
case "$1" in
	reset-failed) rm -f "$spent" ;;
	restart)
		rm -f "$running"
		[ -e "$spent" ] && exit 1
		if [ -e ${at('opt/current')}/crashes ]; then : > "$spent"; else readlink -e ${at('opt/current')} > "$running"; fi ;;
esac
exit 0
`,
				chown: nothing,
				sleep: nothing,
				bun: '#!/bin/sh\n[ "$1" = --version ] && echo 1.3.5\nexit 0\n',
				// Ready is a release that runs and has a file that says so.
				curl: `#!/bin/sh\ntest -f "$(cat ${at('run/running')} 2>/dev/null)/answers"\n`,
				// As somebody else, which only root can do.
				runuser: '#!/bin/bash\nwhile [ "$1" != -- ]; do shift; done\nshift\nexec "$@"\n',
				install:
					'#!/bin/bash\nkeep=()\nwhile (($#)); do case "$1" in -o|-g) shift 2;; *) keep+=("$1"); shift;; esac; done\nexec /usr/bin/install "${keep[@]}"\n'
			};
			for (const [name, script] of Object.entries(commands)) {
				writeFileSync(at('bin', name), script, { mode: 0o755 });
			}
		});
		afterEach(() => rmSync(root, { recursive: true }));

		/** Puts a release where the workflow would upload it. */
		function upload(name: string, { answers = true, links = false, crashes = false } = {}) {
			const folder = at('built');
			rmSync(folder, { recursive: true, force: true });
			const files = {
				'release-metadata/commit-sha': name,
				'release-metadata/migrations-changed': 'false',
				'package.json': '{}',
				'bun.lock': '',
				'server.mjs': '',
				'build/index.js': '',
				'.svelte-kit/tsconfig.json': '{}',
				'src/lib/server/db/migrate.ts': '',
				'src/lib/server/db/migrations/0001.sql': 'create table a ();',
				...(answers ? { answers: '' } : {}),
				...(crashes ? { crashes: '' } : {})
			};
			for (const [path, text] of Object.entries(files)) {
				mkdirSync(dirname(join(folder, path)), { recursive: true });
				writeFileSync(join(folder, path), text);
			}
			if (links) symlinkSync('/etc/passwd', join(folder, '.was-ready'));
			const archive = `moonday-staging-${name}.tar.gz`;
			execFileSync('bash', [
				'-c',
				`tar -czf "${at('incoming', archive)}" -C "${folder}" . && cd "${at('incoming')}" && sha256sum "${archive}" > "${archive}.sha256"`
			]);
		}
		function run(script: 'deploy' | 'rollback', ...args: string[]) {
			const text = repositoryFile(`deploy/moonday-staging-${script}`)
				.replaceAll('/var/lib/moonday-deploy/incoming', at('incoming'))
				.replaceAll('/var/lib/moonday', at('lib'))
				.replaceAll('/var/cache/moonday', at('cache'))
				.replaceAll('/opt/moonday', at('opt'))
				.replaceAll('/etc/moonday', at('etc'))
				.replace('/run/lock', at('run'))
				.replace('/usr/local/bin/bun', at('bin/bun'))
				.replace('/usr/bin/curl', at('bin/curl'));
			return execFileSync('bash', ['-c', text, script, ...args], {
				env: { ...process.env, PATH: `${at('bin')}:${process.env.PATH}` },
				stdio: 'pipe'
			}).toString();
		}
		const deploy = (name: string) =>
			run('deploy', at(`incoming/moonday-staging-${name}.tar.gz`), name);
		/** The release that runs, which is not always the one the link points to. */
		const inUse = () => {
			const current = realpathSync(at('opt/current'));
			return readFileSync(at('run/running'), 'utf8').trim() === current && current.slice(-1);
		};

		it('puts back what ran before by itself, and takes the same release again once it can answer', () => {
			upload(sha('a'));
			expect(deploy(sha('a'))).toContain('is ready');
			upload(sha('b'), { answers: false });
			expect(() => deploy(sha('b'))).toThrow(/did not become ready; restoring the previous/);
			expect(inUse()).toBe('a');

			upload(sha('b'));
			expect(deploy(sha('b'))).toContain('is ready');
			expect(inUse()).toBe('b');
			// One that has worked is never replaced.
			upload(sha('a'));
			expect(() => deploy(sha('a'))).toThrow(/release SHA already exists/);
		});

		it('takes no archive that is not the one it was given the checksum of', () => {
			upload(sha('a'));
			const checksum = at(`incoming/moonday-staging-${sha('a')}.tar.gz.sha256`);
			writeFileSync(
				checksum,
				readFileSync(checksum, 'utf8').replace(/^./, (one) => (one === '0' ? '1' : '0'))
			);
			expect(() => deploy(sha('a'))).toThrow(/checksum verification failed/);
		});

		it('starts the release before again when the new one has died as often as systemd allows', () => {
			upload(sha('a'));
			deploy(sha('a'));
			upload(sha('b'), { crashes: true });
			expect(() => deploy(sha('b'))).toThrow(/did not become ready; restoring the previous/);
			expect(inUse()).toBe('a');

			// One that worked, and begins to die later.
			upload(sha('c'));
			deploy(sha('c'));
			writeFileSync(at('opt/releases', sha('c'), 'crashes'), '');
			writeFileSync(at('run/spent'), '');
			rmSync(at('run/running'));
			expect(run('rollback')).toContain('rolled back');
			expect(inUse()).toBe('a');
		});

		it('says so when the release before does not answer any more either', () => {
			upload(sha('a'));
			deploy(sha('a'));
			rmSync(at('opt/releases', sha('a'), 'answers'));
			upload(sha('b'), { crashes: true });
			expect(() => deploy(sha('b'))).toThrow(/previous release does not answer either/);
		});

		it('keeps the release that runs and the three before it, and no more', () => {
			const letters = ['a', 'b', 'c', 'd', 'e', 'f'];
			for (const [index, letter] of letters.entries()) {
				upload(sha(letter));
				deploy(sha(letter));
				// In a test they are all put there within the same second or two.
				utimesSync(at('opt/releases', sha(letter)), index + 1, index + 1);
			}
			upload(sha('0'));
			deploy(sha('0'));
			const kept = readdirSync(at('opt/releases')).map((name) => name[0]);
			expect(kept.sort()).toEqual(['0', 'd', 'e', 'f']);
			expect(inUse()).toBe('0');
		});

		it('takes no release that brings a link along', () => {
			upload(sha('c'), { links: true });
			expect(() => deploy(sha('c'))).toThrow(/contains a link or a special file/);
			expect(readdirSync(at('opt/releases'))).toEqual([]);
		});
	});

	it('limits how often the service starts, where systemd reads it', () => {
		const [unit] = repositoryFile('deploy/moonday-staging.service').split('[Service]');
		expect(unit).toMatch(/^StartLimitIntervalSec=120s\nStartLimitBurst=5$/m);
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
