import { CliError, redactSensitiveText } from './errors';

/** Short IDs, the way git shows them: as short as possible, but never the beginning of another one. */

const SHORTEST = 8;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function shortIds(ids: readonly string[]): string[] {
	return ids.map((id, index) => {
		const isShared = (length: number) =>
			ids.some(
				(other, at) =>
					at !== index && other.toLowerCase().startsWith(id.toLowerCase().slice(0, length))
			);
		let length = Math.min(SHORTEST, id.length);
		while (length < id.length && isShared(length)) length++;
		return id.slice(0, length);
	});
}

/**
 * The row an ID or its beginning stands for. It has to be compared with every row there is, not only with those
 * on screen, so that an older one with the same beginning is never taken by mistake.
 */
export function findByRef<Row extends { id: string }>(
	rows: readonly Row[],
	ref: string,
	{ thing, listedBy }: { thing: string; listedBy: string }
): Row {
	const wanted = ref.trim().toLowerCase();
	const shown = redactSensitiveText(ref.trim());
	const isWhole = UUID_PATTERN.test(wanted);
	if (!isWhole && wanted.length < 4) {
		throw new CliError(`${thing} id prefixes need at least 4 characters.`);
	}
	const matches = rows.filter(({ id }) =>
		isWhole ? id.toLowerCase() === wanted : id.toLowerCase().startsWith(wanted)
	);
	if (matches.length === 0) {
		throw new CliError(`${thing} not found: ${shown}\nRun '${listedBy}' to list them.`);
	}
	if (matches.length > 1) {
		throw new CliError(
			`${thing} id "${shown}" is ambiguous (${matches.length} matches). Use more characters or the full id.`
		);
	}
	return matches[0];
}
