# MOONDAY

**Mindful Optimist Onboard Navigator Developed Around You**

A private companion for one person, on your own machine. You talk or write to a small moon; it listens, remembers
what you let it remember, and helps you find words for the day. It is not a therapist and never plays one: it does
not diagnose, and when somebody may be in danger it points to people who can help.

![The chat: conversations on the left, the moon and the open conversation on the right](e2e/visual.spec.ts-snapshots/chat-page-chromium-linux.png)

## What it does

- **Talks** in English and Indonesian, in the manner you choose: warmth, humour, directness, length, or a character
  of your own. An answer that is almost right can be made shorter, warmer or more practical.
- **Remembers with your consent.** It suggests what might be worth keeping, and nothing is kept or changed without
  you. Every memory can be read, corrected and forgotten, and a reply shows which ones it used and why.
- **Keeps a journal** with entries, check-ins, a month at a glance and guided reflections. Patterns are only
  mentioned when they are more than chance, and as a possibility.
- **Looks at things with you:** a link, a picture or a text you bring. It watches nothing by itself. Pictures need Claude,
  Kiwi or a local model that can see; videos need Kiwi.
- **Speaks and listens,** if you like. What you dictate is shown before it is sent; turning speech into text needs a Groq
  key.
- **Finds things again** with one search over conversations, memories and journal.
- **Works in the terminal** too, with the same conversations.

## What stays with you

Everything is in a database on your machine, and everything you write in words is encrypted there. To answer, MOONDAY sends
your message, what came before it and the memories that fit to the AI service **you** choose. With keys for several
services they share the work: one may read the tone of a message that another answers. With a
[model on your own machine](docs/local-ai.md) and `MOONDAY_LOCAL_ONLY="true"`, nothing leaves your network. The
**Privacy** page in the app lists what is kept, for how long and who else sees it, and has buttons to download,
restore and delete it.

It listens on this machine only. Do not put it on the public internet.

## Start

You need [Bun](https://bun.sh) 1.3.5. No Docker and no database server.

```sh
git clone https://github.com/sales-leadgeeks/moonday.git
cd moonday
bun install
bun run setup
```

`setup` writes `.env` with a new `ENCRYPTION_KEY`. **Keep a copy of that key somewhere else:** without it, nobody can
read what you saved.

Then choose in `.env` who answers. One of these is enough:

| In `.env`                                                                 | Who answers                                     |
| ------------------------------------------------------------------------- | ----------------------------------------------- |
| `GROQ_API_KEY`, `ANTHROPIC_API_KEY`, `DEEPSEEK_API_KEY` or `KIWI_API_KEY` | That service                                    |
| `DEFAULT_AI_PROVIDER="ollama"` and `OLLAMA_MODEL`                         | A [model on your own machine](docs/local-ai.md) |
| `MOONDAY_FAKE_AI="1"`                                                     | Nobody: scripted replies, to look around        |

For every day, build it once and start it:

```sh
bun run build
bun run start
```

Open <http://127.0.0.1:3000>. It can be [installed as an app](docs/installable-app.md) from Chrome or Edge. To work on
the code, use `bun run dev` and <http://localhost:5180> instead.

`bun run moonday doctor` tells whether the AI service answers and has the model (Kiwi has no
list of its models to ask). If a memory is worded quite
differently from what you say, a small model that runs here still finds it; it is downloaded once in the background
(about 90 MB), and until then memories are found by their words. What was saved meanwhile is added once it is there.

## Look after it

- **Back up.** A file from the **Privacy** page, encrypted if you like, or the whole database. `bun run drill` proves
  that a backup can be restored. See [Backups](docs/backup.md) and [Encryption](docs/encryption.md).
- **Update.** Make a backup first: an older release cannot read the data any more once a newer one had it. Then `git pull`,
  `bun install`, `bun run build`, and start it again. The embedded database updates itself,
  and encrypts what a release from before 2026-12-24 stored readable; PostgreSQL needs `bun run db:migrate` first and,
  after such a release, `bun run db:encrypt`.
- **Let others in.** `bun run account password` gives you a password, and `MOONDAY_REQUIRE_LOGIN="true"` asks everybody
  for theirs. You add people in Settings; everyone sees only what is their own. If others can run programs on that machine, give
  MOONDAY an https `ORIGIN` as well ([why](docs/adr/0012-optional-local-accounts.md)).
- **Use PostgreSQL** instead of the embedded database: [Local database](docs/local-postgres.md).
- **Run it on a private server** for your own devices: [VPS runbook](docs/deployment/vps-staging.md).

`.env.example` explains every setting. Keys and addresses of services count only as they are in `.env`: those of other
programs, exported in your shell, are not used.

## In the terminal

```sh
bun run moonday                        # talk
bun run moonday "explain Linux namespaces"
journalctl -u api -n 100 | bun run moonday "find the likely failure"
bun run moonday --file ./server.go "explain this handler"
bun run moonday history                # conversations; `continue 82f1` goes on with one
bun run moonday mood calm "slept well" # check in; without a feeling, today's check-ins
bun run moonday goals                  # what is still open; goals add | done | reopen
bun run moonday search garden          # words in conversations, memories and notes
bun run moonday support                # people and numbers to turn to, also while the web app has the database
bun run moonday help                   # everything else
```

It reads what you pipe in or name with `--file`, and nothing else: no shell, no other files, no tools
([ADR 0006](docs/adr/0006-terminal-hardening-boundaries.md)). `bun link` puts `moonday` on your PATH; it always
uses MOONDAY's own settings, wherever you type it. (Linked before 2026-12-25? Run `bun link` once more.) With the
embedded database, stop the web app first; only one program can have it open.

What you type behind `moonday` also stays in the history of your shell, which "Delete everything" does not reach, and other people on the
same machine can see it while it runs. For private words, start `moonday` alone and write inside.

## Work on it

SvelteKit and Svelte 5, Tailwind CSS 4, Drizzle, PostgreSQL or PGlite with pgvector, Bun.

```sh
bun run check       # types
bun run lint        # formatting and rules
bun run test        # unit tests, on a database in memory
bun run test:e2e    # builds it and uses it in a browser; `bun run test:e2e:install` gets the browser
```

The unit tests also need [Node.js](https://nodejs.org) 22 or later, which Vitest runs in.

`bun run eval` measures how well it notices danger, remembers and recalls; `bun run measure` how fast it is after five
years.

| Document                                                                                | What it settles                                     |
| --------------------------------------------------------------------------------------- | --------------------------------------------------- |
| [Product](PRD.md)                                                                       | Whom it is for, what it must do, what it never does |
| [Architecture](ARCHITECTURE.md) and [decisions](docs/adr/README.md)                     | How it is built, and why                            |
| [Design](DESIGN.md) and [accessibility](docs/accessibility.md)                          | How it looks, sounds and behaves                    |
| [Evaluation](docs/evaluation.md) and [performance](docs/performance.md)                 | How good and how fast it is, with what is missing   |
| [Agent instructions](AGENTS.md)                                                         | Rules for coding agents                             |
| [Roadmap](ROADMAP.md), [open work](TODO.md) and [progress](docs/autonomous/PROGRESS.md) | What comes next and what was done                   |
