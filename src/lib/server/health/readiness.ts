export const DATABASE_READINESS_TIMEOUT_MS = 2_000;

export type DatabaseReadinessProbe = () => Promise<unknown>;

async function defaultDatabaseReadinessProbe(): Promise<void> {
	const [{ db }, schema, { getTableName, is, sql }, { PgTable }] = await Promise.all([
		import('../db'),
		import('../db/schema'),
		import('drizzle-orm'),
		import('drizzle-orm/pg-core')
	]);
	// Every column of every table, without a row, and the right to write: a database that was not migrated, or that the
	// runtime role may not use, answers `select 1` like any other. In one question, because it may be far away.
	const questions = Object.values(schema)
		.filter((entry) => is(entry, PgTable))
		.map((table) => {
			const columns = db.select().from(table).limit(0);
			const right = sql`has_table_privilege(current_user, ${getTableName(table)}, 'insert')`;
			return sql`(select ${right} and count(*) = 0 from (${columns}) as probe)`;
		});
	const [row] = await db
		.select({ ready: sql<boolean>`${sql.join(questions, sql` and `)}` })
		.from(sql`(select 1) as once`);
	if (!row?.ready) throw new Error('The runtime role may not write to every table.');
}

/**
 * Run a cheap database probe with a hard upper bound for the HTTP request.
 * The probe is injectable so this boundary can be tested without PostgreSQL.
 */
export async function checkDatabaseReadiness(
	probe: DatabaseReadinessProbe = defaultDatabaseReadinessProbe,
	timeoutMs = DATABASE_READINESS_TIMEOUT_MS
): Promise<boolean> {
	let timer: ReturnType<typeof setTimeout> | undefined;
	try {
		const probeResult = Promise.resolve().then(probe);
		const timeoutResult = new Promise<never>((_, reject) => {
			timer = setTimeout(() => reject(new Error('Database readiness probe timed out.')), timeoutMs);
		});
		await Promise.race([probeResult, timeoutResult]);
		return true;
	} catch {
		return false;
	} finally {
		if (timer) clearTimeout(timer);
	}
}
