-- Times are stored in columns without a time zone and read as UTC. Earlier releases let the database fill
-- many of them in with now(), which it did in its own time zone. PGlite takes that from the machine, so
-- for someone at UTC+7 every message was dated seven hours ahead.
--
-- From this release on every session runs in UTC. This corrects the stored times once, using the zone
-- they were written in. Where that is UTC already, as in the usual Postgres container, nothing changes.
-- Left alone: columns the application always filled in itself (check-ins, last_referenced_at), and
-- updated_at wherever it was changed after the row was created.
DO $$
DECLARE
	zone text := (SELECT reset_val FROM pg_settings WHERE name = 'TimeZone');
	target text;
BEGIN
	IF zone IN ('UTC', 'Etc/UTC', 'GMT', 'Etc/GMT', 'Etc/UCT', 'UCT', 'Zulu', 'Universal') THEN
		RETURN;
	END IF;
	-- updated_at first, while it can still be compared with the original created_at.
	FOREACH target IN ARRAY ARRAY[
		'users', 'character_profiles', 'conversations', 'memories', 'daily_reflections',
		'weekly_reflections', 'response_feedback'
	] LOOP
		EXECUTE format(
			'UPDATE %I SET updated_at = updated_at AT TIME ZONE %L AT TIME ZONE ''UTC'' WHERE updated_at = created_at',
			target, zone
		);
	END LOOP;
	FOREACH target IN ARRAY ARRAY[
		'users', 'character_profiles', 'conversations', 'messages', 'memories', 'memory_embeddings',
		'daily_reflections', 'weekly_reflections', 'response_feedback', 'ai_provider_logs'
	] LOOP
		EXECUTE format(
			'UPDATE %I SET created_at = created_at AT TIME ZONE %L AT TIME ZONE ''UTC''',
			target, zone
		);
	END LOOP;
END $$;
