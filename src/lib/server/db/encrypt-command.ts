import '../../../cli/env-shim';
import { existsSync } from 'node:fs';
import { safeErrorMessage } from '../security/redaction';
import { isPgliteUrl, pgliteTarget } from './db-guard';
import { explainAndExit } from './explain';

/**
 * `bun run db:encrypt`: encrypts everything personal under the current `ENCRYPTION_KEY`.
 * `bun run db:encrypt -- --check` only reports. Exits with 1 when something cannot be read.
 */
const check = process.argv.includes('--check');
// A mistyped name of a backup would otherwise make an empty database, in which everything is in order.
const target = process.env.DATABASE_URL ?? '';
if (check && isPgliteUrl(target)) {
	const place = pgliteTarget(target);
	if (!place.memory && !existsSync(place.dataDir)) {
		console.error(`There is no database at ${place.dataDir}.`);
		process.exit(1);
	}
}

const { closeDatabase, databaseKind, db, forgetDeleted } = await import('./client').catch(
	explainAndExit
);
const { assertKeyMatchesData } = await import('./key-check');
const { reencryptAll } = await import('./reencrypt');

try {
	// Encrypting the readable rest under a key that opens none of the data would only add to the damage.
	if (!check) await assertKeyMatchesData();
	const reports = await reencryptAll(db, { check });
	const total = (key: 'current' | 'previous_key' | 'legacy_format' | 'plaintext' | 'unreadable') =>
		reports.reduce((sum, report) => sum + report[key], 0);
	const outdated = total('previous_key') + total('legacy_format') + total('plaintext');

	for (const report of reports) {
		const pending = report.previous_key + report.legacy_format + report.plaintext;
		if (pending + report.unreadable === 0) continue;
		console.log(
			`  ${report.name.padEnd(38)} previous key ${report.previous_key}, old format ${report.legacy_format}, ` +
				`not encrypted ${report.plaintext}, unreadable ${report.unreadable}`
		);
	}
	console.log(
		check
			? `${total('current')} values are up to date, ${outdated} are not.`
			: `${total('current')} values were already up to date, ${outdated} were encrypted with the current key.`
	);
	if (check && outdated > 0) console.log('Run `bun run db:encrypt` to bring them up to date.');
	if (!check) {
		// The old values are still in the files until something else needs their place.
		await forgetDeleted();
		if (databaseKind === 'postgres' && outdated > 0) {
			console.log(
				'PostgreSQL keeps the old values in its files for a while. `VACUUM FULL` by the owner of the tables removes them now.'
			);
		}
	}
	if (total('unreadable') > 0) {
		console.error(
			`${total('unreadable')} values cannot be read with ENCRYPTION_KEY or ENCRYPTION_KEY_PREVIOUS. ` +
				'They were left as they are. If you changed the key, set the old one as ENCRYPTION_KEY_PREVIOUS.'
		);
		process.exitCode = 1;
	}
} catch (error) {
	console.error(`Encryption failed: ${safeErrorMessage(error)}`);
	console.error('Nothing is lost: values already done stay done, and running it again continues.');
	process.exitCode = 1;
} finally {
	await closeDatabase({ timeout: 5 });
}
