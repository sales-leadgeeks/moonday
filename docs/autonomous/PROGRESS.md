# Autonomous build progress

The working memory of the unattended build that ADR 0008 authorizes. A new session reads this file
first and resumes at **Next**.

## Status

- Phase: 0 (Foundation)
- Started: 2026-12-24, from `4ad5e11`
- Pushing to: `main`
- Baseline: check, lint and build green; unit tests 895/896 on `pglite:memory` and on PostgreSQL 16.

## Next

0.4 Fake AI provider.

## Environment notes

- Bun 1.3.5 (from the GitHub release), PostgreSQL 16 with `postgresql-16-pgvector` from apt.
- No AI provider keys are present. No Hugging Face access is assumed; lexical fallback applies.
- Unit tests run on both engines; Postgres test databases are named `moonday_test*`.

## Slices

### Phase 0: Foundation

- [x] 0.1 Migration baseline repaired, `db:generate` / `db:push` / `db:studio` fixed, stale `drizzle/` removed
  - Generating with no schema change yields no migration, and drizzle-kit is what says so.
  - A fresh database migrates to exactly what `schema.ts` declares (columns, constraints, indexes).
  - A database at `0010` with a row in every table upgrades and keeps every value.
  - A test fails when schema, snapshot or SQL drift apart (proved by adding a probe column).
- [x] 0.2 Every unit test passes on `pglite:memory` and Postgres
- [x] 0.3 Progress file and scope ADR (0008); contradicting documents updated
- [ ] 0.4 Fake AI provider with streaming, usage, slow, error and mid-stream failure
- [ ] 0.5 End-to-end tests of the real chat path on the fake provider

### Phase 1: Reliability and code health

- [ ] 1.1 Shared API error helper, all routes and clients on `{ error: { code, message } }`
- [ ] 1.2 One current-user resolver
- [ ] 1.3 Split the chat route
- [ ] 1.4 Split the chat store
- [ ] 1.5 Zod validation with size limits for every body, query and parameter
- [ ] 1.6 Bounded rate limiting on every costly or mutating route
- [ ] 1.7 Foreign-key and list-query indexes; measure a vector index
- [ ] 1.8 UI recovery: provider down, database down, cut stream, offline, two tabs, rapid sends
- [ ] 1.9 Provider reliability metrics without content

### Phase 2: Privacy, security and data ownership

- [ ] 2.1 Versioned ciphertext, previous key, rotation command
- [ ] 2.2 Encrypt remaining personal free text, with a resumable backfill
- [ ] 2.3 Security headers and CSP
- [ ] 2.4 Origin/CSRF protection on every mutating route
- [ ] 2.5 URL preview SSRF review
- [ ] 2.6 Import and restore, passphrase-encrypted backup
- [ ] 2.7 Privacy page, selective and full deletion
- [ ] 2.8 Transient-data proofs (attachments, links, transcripts, audio)

### Phase 3: Accounts and isolation

- [ ] 3.1 Accounts and sessions schema, password hashing, owner CLI
- [ ] 3.2 Login, logout, logout everywhere, throttling, session rotation
- [ ] 3.3 Every query scoped by user, two-user isolation tests
- [ ] 3.4 Runbook upgrade steps, staging configuration unchanged

### Phase 4: Companion intelligence

- [ ] 4.1 Evaluation harness (English and Indonesian)
- [ ] 4.2 Crisis handling strengthened
- [ ] 4.3 Untrusted data in prompts, injection tests
- [ ] 4.4 Memory quality: merge, contradictions, decay, recall reasons, corrections
- [ ] 4.5 Hybrid retrieval, token budget, incremental summaries
- [ ] 4.6 Goals and open threads
- [ ] 4.7 Gentle pattern insights
- [ ] 4.8 Guided reflections
- [ ] 4.9 Custom characters
- [ ] 4.10 Ollama provider and local-only mode

### Phase 5: Experience

- [ ] 5.1 Interface translation (English, Indonesian)
- [ ] 5.2 Search and command palette
- [ ] 5.3 Journal: free writing, drafts, calendar, timeline, links
- [ ] 5.4 WCAG 2.2 AA with axe checks
- [ ] 5.5 Voice consistency
- [ ] 5.6 Moon avatar transitions
- [ ] 5.7 Offline and drafts
- [ ] 5.8 Empty, loading, error and first-use states
- [ ] 5.9 Terminal parity

### Phase 6: Performance and release readiness

- [ ] 6.1 Budgets measured, fixed, enforced
- [ ] 6.2 Server-only packages never reach the client bundle
- [ ] 6.3 Embedding cold start off the first reply
- [ ] 6.4 Backup and restore drill in CI
- [ ] 6.5 Dependency and Actions audit
- [ ] 6.6 README and documents rewritten, fresh-clone run

### Phase 7: Final audits

- [ ] 7.1 Audit one
- [ ] 7.2 Audit two
- [ ] 7.3 Report

## Decisions

- 2026-12-24: The baseline snapshot is stored as `0010_snapshot.json` rather than as an empty `0011`
  migration, so no existing database records a migration that does nothing.
- 2026-12-24: `schema.ts` declared two unique constraints as unique indexes. The schema now says
  `unique(...)`, matching the applied SQL; no database changes.
- 2026-12-24: drizzle-kit's own output in `migrations/meta/` is excluded from Prettier.

## Blocked

Nothing yet.

## Needs a human

- Smoke tests with real provider keys.
