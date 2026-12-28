# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Read AGENTS.md first

`AGENTS.md` (~1300 lines) is the authoritative project specification: product principles, the intended
database schema, the AI provider abstraction, and explicit scope boundaries. This file does not
duplicate it. The rules most likely to be violated by accident:

- **Do not build MOONDAY as a generic chatbot.** It is a personal emotional navigator. It must never
  claim to diagnose mental health conditions or to replace therapy, counseling, or medical support.
- **Use Drizzle for schema, migrations, and queries. Do not use Prisma.** Avoid raw SQL except for
  pgvector operations or advanced search. Keep all database access inside `src/lib/server/db/`.
- **Scope** is defined by `docs/adr/0008-authorized-scope-beyond-v0-1.md`. Still out of scope:
  mobile/desktop apps, 3D avatar, wake word, Deepgram, ElevenLabs, marketplace, billing, OAuth, public
  sign-up, calendar/email integrations, fine-tuning, and therapy workflows.
- Where `AGENTS.md` plans files, tables, settings or versions, the code has moved on; this file describes the code.
- `docs/autonomous/PROGRESS.md` records what is built, decided and blocked.

## Commands

```sh
bun run setup          # create .env with a fresh ENCRYPTION_KEY; never replaces an existing key
bun run dev            # dev server on http://localhost:5180 (port set in vite.config.ts, not 5173)
bun run build          # production build
bun run start          # serve the production build on loopback:3000 by default
bun run preview        # serve the production build; not with MOONDAY_FAKE_AI, use `start` for that
bun run check          # svelte-check (also runs svelte-kit sync)
bun run lint           # prettier --check + eslint
bun run format         # prettier --write
```

Testing:

```sh
bun run test           # all unit tests, single pass (vitest run)
bun run test:unit      # vitest in watch mode
bunx vitest run src/tests/<name>.test.ts   # a single test file
bun run test:e2e       # builds, then Playwright against the built server with scripted AI replies
bun run test:e2e:update                    # rewrite visual snapshots
bun run eval           # measures crisis detection, memory, recall and language on invented cases
bun run drill          # backs up, loses and restores an invented installation; `-- --dump=<file>` checks a dump
bun run safety:compare -- <commit>  # what the crisis rules noticed then and do not today; run it after changing one
bun run measure        # times the built server and its pages with five years of invented data (docs/performance.md)
```

Database and services:

```sh
bun run db:up / db:down     # optional Docker Postgres (docker-compose.postgres.yml); not needed for PGlite
bun run db:migrate          # bun src/lib/server/db/migrate.ts, both drivers; MIGRATION_DATABASE_URL wins over DATABASE_URL
bun run db:generate         # generate a migration from schema changes
bun run db:push             # push schema directly (dev); Postgres only, not PGlite
bun run db:studio           # Drizzle Studio; Postgres only, not PGlite
bun run db:seed             # src/lib/server/db/seed.ts
bun run db:reset -- --yes   # TRUNCATE ... CASCADE on all tables — does not drop the database
bun run db:encrypt          # encrypts everything under the current ENCRYPTION_KEY; `-- --check` only reports
bun run db:report           # response feedback and per-provider usage; read-only on Postgres, but on PGlite it opens (and migrates) the data directory
bun run db:report -- --days=90   # defaults to the last 30 days
bun run search:up / search:down   # SearXNG
bun run tts:up / tts:up:gpu / tts:down / tts:logs   # Kokoro TTS
```

## Architecture

### AI provider routing

`src/lib/server/ai/router.ts` maps a task type to a provider and model. Providers live in
`src/lib/server/ai/providers/`: `claude`, `ollama`, and `deepseek`, `groq`, `kiwi` on the shared
`openai-compatible.ts`.

Task types: `daily_chat`, `conversation_title`, `conversation_summary`, `memory_extract`, `reflection_deep`,
`emotional_reason`, `fallback`. All but the two deeper ones go to the configured
default, which is `groq / openai/gpt-oss-20b` in the checked-in example. Deeper
`reflection_deep` / `emotional_reason` tasks prefer the configured Claude model
when Claude is available, then use the explicit fallback order.

`getProviderForTask()` overrides the configured provider when its API key is missing, falling back in
the order `groq → kiwi → deepseek → claude`. This means the provider actually used at runtime often
differs from the routing table, depending on which keys are set. A local default (`ollama`) never falls back,
and `sideTaskProvider()` keeps the jobs around a reply with it (ADR 0015). A message stores whom it was meant for, and
`chosenFor()` (`chat/who-answers.ts`) keeps its conversation there, unless somebody else was chosen in that conversation (`isChosenHere`). Whoever the interface names (`settingsStore.answering`, `whoAnswersIn()`,
`describeAiOffer().deeper`) has to be the one the server asks.

The server sends nothing except through `net/outbound.ts` (`outboundFetch`) and `net/public-fetch.ts`, where
`MOONDAY_LOCAL_ONLY` is enforced; ESLint forbids `fetch`, `node:https` and the like elsewhere on the server.
`describeAiOffer()` tells the browser what is set up; `settingsStore.provider` is only set when the user chose.

### Database

Drizzle, wired up in `src/lib/server/db/client.ts` through the connection factory in
`src/lib/server/db/connect.ts`. The driver is chosen by the `DATABASE_URL` scheme: `postgres:` uses
`postgres-js`; `pglite:<path>` (default `pglite:./.pglite/dev`) or `pglite:memory` uses embedded
PGlite with pgvector, so local development needs no Docker. Only one process may open a PGlite
directory at a time, enforced by a sibling `.lock` file (`.pglite/dev.lock`). Stop `bun run dev`
before running `db:seed`, `db:reset`, `db:report`, or the terminal client against the same directory.
`db:push` and `db:studio` work on Postgres only.

To migrate Postgres, use the explicit `bun run db:migrate` command locally (it runs
`src/lib/server/db/migrate.ts` for both drivers and checks `MIGRATION_DATABASE_URL` before
`DATABASE_URL`, so pass `MIGRATION_DATABASE_URL=` explicitly when switching databases) or
`bun run db:migrate:runtime` during the reviewed staging deployment.
This keeps migration failures visible at the deployment boundary and prevents every server import
from attempting a schema change.

Runtime startup still never applies migrations to a Postgres database. The one exception is PGlite
(`pglite:<path>` or `pglite:memory`): the connection factory applies pending migrations on open
because the instance is a per-developer local file or memory with no deployment boundary; set
`MOONDAY_PGLITE_AUTO_MIGRATE=0` to opt out.

Tables in `schema.ts`: `users`, `accounts`, `sessions`, `user_profiles`, `character_profiles`, `conversations`, `messages`,
`mood_logs`, `memories`, `memory_embeddings`, `daily_reflections`, `weekly_reflections`, `journal_entries`, `dismissed_patterns`,
`response_feedback`, `ai_provider_logs`.

Migrations live in `src/lib/server/db/migrations/` (the `out` path in `drizzle.config.ts`). Change
`schema.ts`, then run `bun run db:generate -- --name <short_name>` and commit the SQL, the journal and the
snapshot together. `src/tests/db.migrations.test.ts` fails when the schema, the newest snapshot and the
SQL disagree. Hand-written SQL is fine for data changes, but never commit one without a snapshot: the
next generated migration would repeat it. Never edit an applied migration.

Per-entity query modules are in `src/lib/server/db/queries/`.

`patches/` changes the PostgreSQL driver (`bun patch`), which otherwise ends the server when a connection is lost inside a transaction, or waits for ever when Bun does not say that a socket is closed
(`src/tests/db.lost-connection.test.ts`).

### Memory and embeddings

`src/lib/server/ai/embeddings.ts` runs `Xenova/all-MiniLM-L6-v2` in-process through the pinned
`@huggingface/transformers` package, producing the 384-dimension vectors
(`EMBEDDING_DIMENSION` in `schema.ts`) stored in the pgvector `embedding` column.

This dependency is **server-only** and must stay that way — it pulls in the ONNX runtime, and
importing it from client-reachable code would ship that to the browser.

`src/lib/server/memory/` is `extract` / `match` / `rank` / `retrieve` / `save` / `sensitive`. Recall combines
vector similarity (threshold `0.5`) with words (`matchByWords`, on `src/lib/text/words.ts`, which knows both
languages) and goes by words alone when the local embedding runtime is unavailable. Suggestions may carry
`replaces`; nothing changes a memory without the user (ADR 0013). Embeddings are optional for metadata-only memories;
`bun run db:backfill-embeddings` performs explicit indexing later.

### HTTP layer

Every API route is built with `apiRoute` or `userRoute` from `src/lib/server/http/`: rate limiting, body
size, Zod validation, the current user and the `{ error: { code, message } }` shape live there. A handler
receives validated input and throws `ApiError` to refuse. `src/tests/api.contract.test.ts` runs against
every route, so a new one is covered without adding it anywhere. By-ID queries take the user ID first.

### Signing in

Off by default; `MOONDAY_REQUIRE_LOGIN=true` turns it on (ADR 0012). `src/hooks.server.ts` resolves the
session into `event.locals.session` and turns everyone else away; `src/lib/server/auth/` has passwords,
sessions and throttling. Handlers use the `user` that `userRoute` passes in, never a global. `requireOwner`
guards account management. The terminal client uses `whoIsHere()` (`src/cli/person.ts`). `bun run account` manages accounts.

### Server modules

Each of these is small and single-purpose; the directory names are broader than their contents:

- `conversations/summary.ts` (incremental recap) with `window.ts` (token budget): every message is in the recap
  or goes along word for word, never neither. While the recap lags behind, that one reply gets the user's own words instead; nothing is stored
  as read that was not. `continuity/daily.ts`, `journal/weekly.ts`
- `background.ts` — work after the answer; `closeDatabase()` waits for it
- `characters/` — `resolve.ts` turns a key or an ID into a character. Built-in ones are defined only in
  `src/lib/characters/builtin.ts`; a user's own are rows with their `user_id` (ADR 0014)
- `insights/` — `patterns.ts` compares days without an AI service and says nothing that luck could explain;
  `load.ts`. The wording is in the client (`src/lib/journal/pattern-words.ts`)
- `emotion/classify.ts` — emotion label and mood score for a message
- `emotion/summarize.ts` / `narrative.ts` — deterministic weekly emotion summary and narrative (`/api/journal/weekly`)
- `context/url-preview.ts` — link previews
- `prompts/` — `compiler.ts`, `co-viewer.ts`, `index.ts`
- `tools/browser.ts` — web search via SearXNG, Tavily, or Brave
- `search/` — words in conversations, memories and journal. `match.ts` compares texts after they were decrypted,
  because SQL cannot; nothing about a search is stored or logged. The palette is `components/palette/`
- `journal/` — `days.ts` puts together a day and a month. Days and weeks are the user's: a route that counts them
  takes `timeZone` (`timeZoneSchema`) and uses `src/lib/time/day.ts`, never UTC
- `rateLimiter.ts`
- `db/encryption.ts` — versioned AES-256-GCM values with a key ID; `ENCRYPTION_KEY_PREVIOUS` is read during
  a rotation. Personal free text uses the `encryptedText` column type, so it cannot be compared, sorted or
  searched in SQL. See `docs/encryption.md`
- `backup/` — `format.ts` (the versioned file, Zod), `crypto.ts` (passphrase), `markdown.ts`. Collecting and
  restoring are `db/queries/export.ts` and `restore.ts`; a new table with user data belongs in all three and in
  `OWNED_TABLES` (`db/queries/user-data.ts`). See `docs/adr/0011-restorable-backups.md`

### Languages

Every text a person sees is in English and Indonesian: `t.common.save` from `$lib/i18n` for the interface,
`say.refusals.nameTaken` from `$lib/server/messages` for what only the server says. Both languages of a text stand
next to each other; add both. The chat, journal, settings, privacy, character and sign-in pages have readers of their own next to
`$lib/i18n` (`chatTexts` in `chat-page.ts`), so that other pages do not load their texts; what is needed elsewhere too belongs in `$lib/i18n`. On the server the language belongs to the request (`src/hooks.server.ts`), so read a
text inside a function, never into a constant of a module: route failures and Zod messages take `() => say.…`.
Dates and lists go through `formatDate` and `formatList`. `src/tests/i18n.test.ts` finds what was forgotten.

### Client

Svelte 5 runes throughout. Stores in `src/lib/stores/` (`.svelte.ts`): `character`, `chat`, `memory`,
`mood`, `settings`, `ui`. Dictation and reading aloud are `src/lib/voice/` (`dictation`, `speech`). Also `src/lib/journal/trends.ts`, and `src/lib/types/` (`co-viewer`, `feedback`,
`multimodal`).

Routes: `/`, `/chat`, `/journal`, `/journal/write/[[id]]`,
`/journal/day/[day]`, `/journal/reflect/[kind]` (questions in `src/lib/reflections/guides.ts`, titles in `names.ts`), `/memories`, `/privacy`, `/settings`,
`/settings/characters/[ref]`, `/login`, with endpoints under `src/routes/api/`.
Pages live in the `(app)` group, `/login` outside it. Server `load`s exist for the `(app)` layout (who is
signed in), `/settings` and `/login`; every other route fetches from the client after mount.

The crisis rules (`src/lib/safety/`) are as large as a page, so the browser loads them once a page is at rest: components ask
`supportFor` in `stores/support.svelte.ts`, never `safety/crisis` directly. A rule answers unless something harmless stands next to it; both sides are in `src/tests/safety.pairs.test.ts`, whole classes of sentences in `src/tests/crisis-patterns.txt`, where the number of those that are missed may only become smaller. The rules of a language are in `en/` and `id/`, one file for each kind of danger, in the order that compresses best; `crisis.ts` cuts the sentence before a rule may look for an excuse, `spelling.ts` gives each word one spelling (a rule asks for "aku", "mama", "mum", never for "gw", "ibu", "mom"), `as-meant.ts` puts back what people leave out, and `rule.ts` explains the notation (a rule begins and ends at the edge of a word; a small word that may be there is `<>`, not a list). What finds nothing is read once more without greeting, plea, place and "again". Never narrow what a rule matches to avoid a false alarm, nor take one out for size, nor an excuse because no known sentence needs it; `safety:compare` with the last pushed commit shows what falls silent. What lasts between visits goes through
`src/lib/device-storage.ts`, because storage may be switched off.

Browser requests go through `src/lib/api/client.ts` (`apiRequest`, `apiJson`, `apiDelete`, `describeError`), never
`fetch` directly. None has a time limit; while one waits, `watchServer` asks for a sign of life. Conversations, messages, memories and check-ins are never cached in the browser. Only words
that have not reached the server are kept there, through `src/lib/kept.ts` alone (ADR 0016). `connection` knows
whether the server answers; `/offline.html` stands on its own and works without the rest of the program.

Chat responses stream as SSE from `src/routes/api/chat/+server.ts`. `ChatStore` (`stores/chat.svelte.ts`)
adds replies to `ConversationStore` (`chat/conversation-store.svelte.ts`). Send, edit and reroll share
`reply()` and **one** private streaming path, `streamAssistantReply()`; reading the stream lives in
`chat/reply-stream.ts`. "Stop" tells the server by the reply's ID (`/api/chat/stop`, `server/chat/running.ts`); a lost
connection stops nothing. After a failure the store asks the server whether the message was stored: a
stored message is answered again, an unsent one is sent again, never both. Only the open conversation is loaded, and at
most 200 of its messages are on screen (`hasOlderMessages`, `hasNewerMessages`); whoever sends goes back to the end
first. Open tabs tell each other
which conversation changed over a `BroadcastChannel`; only IDs travel over it.

While something loads there is `Waiting`, when it could not be loaded `Trouble`; an empty state only once it is
known to be empty (`e2e/states.spec.ts`). What covers the page is `Modal`, `Dialog` or `Drawer` (the browser's own modal dialog); menus are `Popover`.
`e2e/accessibility.spec.ts` has to know a new page or dialog (`docs/accessibility.md`).

The `/chat` and `/settings` pages are thin shells over components in `src/lib/components/chat/` and
`src/lib/components/settings/`; scroll and voice-playback logic live in `src/lib/chat/*.svelte.ts`.
Synced check-in preferences (five keys, in `user_profiles.preferences`) go through `/api/settings`;
localStorage is a cache, with dirty/pending tracking in `src/lib/settings/preferences.ts`.

## Testing notes

Vitest is configured inside `vite.config.ts` as a single project named `server`, `environment: 'node'`,
including `src/**/*.{test,spec}.{js,ts}` and excluding `*.svelte.{test,spec}.*`.

- `expect: { requireAssertions: true }` — a test that asserts nothing fails.
- Tests read nothing from `.env` (see the top of `vite.config.ts`). They use a database in memory unless
  `DATABASE_URL` names a test database; run them against Postgres as well before pushing database changes:
  `DATABASE_URL=postgres://…/moonday_test bun run test`, after `db:migrate` with the same URL (and
  `MIGRATION_DATABASE_URL=`) when the database is new.

Playwright runs `chromium` and `mobile-chrome`, then `deletion` for the specs that erase shared data, with snapshots in
`e2e/visual.spec.ts-snapshots/`. What to know:

- The tests start servers of their own from port **5181** and never use a running one. They write to `.pglite/e2e`, or to a
  `DATABASE_URL` whose name contains `test` or `e2e` (`e2e/helpers/database.ts`), never to the one in `.env`.
- `MOONDAY_FAKE_AI=1` puts scripted replies behind every provider. `e2e/live-chat.spec.ts` uses it to
  drive the real API and database; `[[fake:…]]` directives in a message ask for failures.
- `PLAYWRIGHT_CHROMIUM_PATH` points at a preinstalled browser when the pinned one cannot be downloaded.
- `README.md` embeds `e2e/visual.spec.ts-snapshots/chat-page-chromium-linux.png`, so
  `bun run test:e2e:update` can rewrite an image the README depends on.

## Environment

`.env.example` is the reference. `DATABASE_URL` is required — `client.ts` throws without it. Provider
keys are all optional individually, but the router needs at least one of `DEEPSEEK_API_KEY`,
`ANTHROPIC_API_KEY`, `GROQ_API_KEY`, or `KIWI_API_KEY`, or a local model in `OLLAMA_MODEL`. `ENCRYPTION_KEY` is
required as well: without it, or with one that opens nothing, the server does not start. `TAVILY_API_KEY`,
`BRAVE_SEARCH_API_KEY`, `SEARXNG_BASE_URL`, and the `KOKORO_TTS_*` values gate optional features.

## Further reading

`docs/local-postgres.md`, `docs/local-ai.md`, `docs/local-kokoro-tts.md`, `docs/product-backlog.md`,
`docs/thoughtful-co-viewer.md`.

## graphify

On the owner's machine there is a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships. It is not in the repository: without that directory, skip these rules.

Rules:

- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
