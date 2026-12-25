import { safeErrorMessage } from '../security/redaction';

/** A script that cannot open the database says why, without the lines of code around it. */
export function explainAndExit(error: unknown): never {
	console.error(safeErrorMessage(error));
	process.exit(1);
}
