# MOONDAY

**Mindful Optimist Onboard Navigator Developed Around You**

MOONDAY is a private AI daily companion that helps you reflect, organize thoughts, notice emotional patterns, and navigate everyday life with a little more clarity. It is designed to feel like a small moonlit copilot: warm, context-aware, practical, and occasionally witty—not a generic chatbot or a clinical mental-health tool.

It can remember meaningful, user-approved context; support mood check-ins and daily reflections; adapt its communication style; and respond in the user’s language. Over time, MOONDAY is intended to become a thoughtful co-viewer too: a private space to bring a post, Reel, screenshot, or online moment for a reaction, a reality check, or a gentle joke.

## Preview

![MOONDAY full-dark companion chat interface](e2e/visual.spec.ts-snapshots/chat-page-chromium-linux.png)

_A cinematic, full-dark reflection space with conversation history, companion context, mood-aware responses, and a focused composer._

## Guiding principles

- **Personal continuity:** conversations, memories, and reflections should help MOONDAY understand the user’s ongoing day and goals.
- **Privacy first:** personal context is handled deliberately; users should be able to review, edit, delete, or disable memories.
- **Emotionally aware, not clinical:** MOONDAY reflects possibilities and offers practical support. It does not diagnose or replace professional care.
- **User-controlled personality:** warmth, humor, directness, brevity, and language should match the user’s preference.
- **A thoughtful co-viewer, not surveillance:** users deliberately bring online content into chat; MOONDAY does not scrape feeds or monitor accounts.

## Current capabilities

- Persistent conversations and server-side chat
- Terminal client (`moonday`) over the same conversation core
- Character profiles and adjustable response preferences
- English/Indonesian response detection and selection
- Mood check-ins, daily reflection, and memory extraction/recall
- Response controls such as regenerate, shorter, more practical, and go deeper
- Dictation you review before sending, and replies read aloud by a local voice or your browser's
- Multiple AI providers behind a shared abstraction, or a [model on your own machine](docs/local-ai.md)
- The whole interface in English and Indonesian
- An optional mode in which nothing leaves your machine and network
- Optional local accounts: `bun run account password`, then `MOONDAY_REQUIRE_LOGIN="true"`
- [Backups](docs/backup.md) of everything you own, optionally encrypted, that can be previewed and restored

## Terminal client

Moonday is the assistant; the terminal is just another interface to the same
core. Conversations started in the terminal appear in the web app and vice
versa.

```sh
bun run moonday                      # interactive conversation
bun run moonday "explain Linux namespaces"
journalctl -u api -n 100 | bun run moonday "find the likely failure"
bun run moonday --file ./server.go "explain this handler"
bun run moonday history              # list conversations
bun run moonday continue 82f1        # continue by id prefix
bun run moonday mood calm "slept well" # check in; without a feeling, today's check-ins
bun run moonday goals                # what is still open; goals add | done | reopen
bun run moonday search garden        # words in conversations, memories and notes
bun run moonday --as mira history    # for another account, after its password
bun run moonday provider             # provider availability
bun run moonday model                # current model routing
bun run moonday doctor               # probe the configured provider/model
```

Interactive commands: `/help /new /history /continue /mood /goals /search /model /provider /doctor /memory
/clear /exit`. You type them; MOONDAY can neither run them nor see what they print.

The CLI runs in **chat mode**: conversation only. Terminal access does not
imply shell permission — Moonday reads only explicitly supplied stdin or
`--file` context, never scans or explores the filesystem, runs commands, or
uses tools. Supplied data is untrusted, transient context (never saved, never
turned into memories, and never a permission grant). See [ADR 0005](docs/adr/0005-terminal-client-shared-core.md)
and [ADR 0006](docs/adr/0006-terminal-hardening-boundaries.md).

To put `moonday` on your PATH, run `bun link` in the project root.

## Technology

- SvelteKit + Svelte + Tailwind CSS
- Bun
- PostgreSQL + Drizzle ORM, with pgvector-ready memory storage (embedded PGlite for local development, no Docker needed)
- MediaRecorder with Groq Whisper for dictation; Kokoro (local) or the browser's voices for speech

## Local development

1. Install dependencies and create a local `.env` with a fresh encryption key:

```sh
bun install
bun run setup
```

Keep a copy of the `ENCRYPTION_KEY` it writes: saved data cannot be read without it. See
[Encryption](docs/encryption.md).

2. Add at least one AI provider key to `.env`, or name a [local model](docs/local-ai.md), or set `MOONDAY_FAKE_AI="1"` to look around with scripted
   replies.
3. Start the app:

```sh
bun run dev
```

The example selects an embedded PGlite database, so no Docker or separate database server is needed.

PGlite applies pending migrations automatically when it opens. `bun run db:seed` is optional and makes the rows of the built-in characters ahead of time; run it while the dev server is stopped, because only one process can open a PGlite data directory at a time.

The checked-in default route is Groq with `openai/gpt-oss-20b`. Override
`DEFAULT_AI_PROVIDER` and `DEFAULT_AI_MODEL` together when selecting another
provider, or [use a local model](docs/local-ai.md). `bun run moonday doctor` checks the selected model without generating
content. Memory embeddings are best-effort: semantic search is used when the
local model is available, with deterministic lexical retrieval as a safe
fallback; `bun run db:backfill-embeddings` can populate missing vectors later.

For PGlite details, the optional Docker PostgreSQL setup, database reset, and `psql` instructions, see [Local database](docs/local-postgres.md).

MOONDAY can be installed as a desktop app from Chrome or Edge, shows a small offline page when the local server is not running, and can show optional in-app check-in reminders while it is open. See [Installable app and check-in reminders](docs/installable-app.md).

For a private Ubuntu staging VPS, use the [VPS staging deployment runbook](docs/deployment/vps-staging.md). It uses a loopback-bound Bun service behind Tailscale Serve, a fresh managed PostgreSQL database, and a manual full-SHA deployment workflow. It is not a public deployment. If several people share the tailnet, [turn on accounts](docs/deployment/vps-staging.md#ask-people-to-sign-in).

Useful checks:

```sh
bun run check
bun run test
bun run lint
```

## Product direction

MOONDAY is not intended to become a public character marketplace. Its focus is one person’s private, reliable companion experience: a small moon on the screen that listens, remembers what matters, and helps make the day easier to understand.

For planned work, see the [product backlog](docs/product-backlog.md) and the [Thoughtful Co-Viewer concept](docs/thoughtful-co-viewer.md).

## Project documentation

- [PRD](PRD.md) — why MOONDAY exists, its users, requirements, success criteria, and non-goals.
- [Architecture](ARCHITECTURE.md) — the implemented system, boundaries, data flow, and operational shape.
- [Architecture decisions](docs/adr/README.md) — durable technical and privacy constraints.
- [VPS staging runbook](docs/deployment/vps-staging.md) — private deployment, secrets, migration gates, smoke tests, and rollback.
- [Encryption](docs/encryption.md) and [backups](docs/backup.md) — keys, rotation, export, and restore.
- [Evaluation](docs/evaluation.md) — how good MOONDAY is at noticing, remembering, and answering.
- [Design](DESIGN.md) — interface behavior, visual language, content, motion, and accessibility.
- [Accessibility](docs/accessibility.md) — what is checked, how it is built, and what still needs a person.
- [Agent instructions](AGENTS.md) — how coding agents should work in this repository.
- [Roadmap](ROADMAP.md) — forward-looking product and engineering priorities.
- [TODO](TODO.md) — the short executable work queue.
