# Autonomous build progress

The working memory of the unattended build that ADR 0008 authorizes. A new session reads this file
first and resumes at **Next**.

## Status

- Phase: 7 (Final audits). Phases 0 to 6 are complete.
- Started: 2026-12-24, from `4ad5e11`
- Pushing to: `main`
- Baseline: check, lint and build green; unit tests 895/896 on `pglite:memory` and on PostgreSQL 16.

## Next

7.2 Everything critical or major from audits one to sixteen is fixed. Audit seventeen from scratch with fresh reviewers at the newest
commit, with a separate review of `e8cca17..HEAD`; then audit eighteen. Two in a row have to find nothing critical or major. Before each push that touches
`src/lib/safety/`: `bun run safety:compare -- <last pushed commit>`.

## Environment notes

- Bun 1.3.5 (from the GitHub release), PostgreSQL 16 with `postgresql-16-pgvector` from apt.
- No AI provider keys are present. No Hugging Face access is assumed; lexical fallback applies.
- Seen once in about 40 mobile runs of `e2e/attachments.spec.ts`: the click that opens the attachment menu
  had no effect. Not reproduced in 32 repeats, 20 of them under load; the cause is unknown. On 2026-12-26 the same with the
  button for the history, once; not reproduced in 63 repeats, 48 of them with eight browsers at a time.
- 2026-12-26: `e2e/journal.spec.ts` ("words written on two devices") failed once in a full run: an entry stood at "Saving…" for five
  seconds, while two halves of the suite ran side by side. Not reproduced in 52 repeats.
- 2026-12-26: `e2e/recovery.spec.ts` ("a reply in one conversation does not act in another") failed once in a full run: the page counted the
  reply as ended and it was not in the database yet. The server had logged nothing. Not reproduced in 52 repeats, 40 of them with eight
  browsers at a time.
- Bun 1.3.5 itself crashes now and then when it starts (`trap invalid opcode` in the kernel's log, always at the same address):
  four times in some thousand starts on 2026-12-25, once in the middle of a unit test that starts `bun`. Not reproduced in 180
  repeats of the same command.
- Bun 1.3.5 also drops a kept connection after about one in forty static files (measured: 101 of 3,000; none of 2,475 answers of
  the API and pages). Browsers repeat such a request by themselves.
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
- [x] 0.4 Fake AI provider (`MOONDAY_FAKE_AI=1`) with streaming, usage, slow, error and mid-stream failure
  - Same input, same output; no network request and no key needed, for every task type.
  - Failures and slowness are asked for in the message, so tests need no side channel.
  - Configuration loading, the server `init` hook and staging validation all refuse it when deployed.
- [x] 0.5 End-to-end tests of the real chat path on the fake provider (`e2e/live-chat.spec.ts`)
  - Reply streams, titles the conversation, survives a reload; memory is suggested, saved, recalled.
  - Provider failure and a cut stream store no partial reply; fallback answers; crisis card shows.
  - Fixed on the way: on phones the history drawer's close button covered "new conversation".

### Phase 1: Reliability and code health

- [x] 1.1 Shared API error helper, all routes and clients on `{ error: { code, message } }`
  - Server: `src/lib/server/http/`, with `src/tests/api.contract.test.ts` running on every route.
  - Browser: `src/lib/api/client.ts` is the only place that calls `fetch`.
- [x] 1.2 One current-user resolver (`src/lib/server/auth/current-user.ts`)
  - Parallel first requests create one user; a new profile claims nothing about the person.
- [x] 1.3 Split the chat route
  - The route is a thin adapter; ordinary and web-only turns share one generation path (`reply.ts`).
  - Fixed on the way, each with a test that failed first: editing deleted the edited message; rerolling
    after a failed reply deleted an earlier reply; deleting a conversation deleted approved memories.
- [x] 1.4 Split the chat store
  - `ConversationStore` (loading, editing, syncing), `ChatStore` (replies), `reply-stream.ts` (reading a
    stream). `streamAssistantReply()` is still the single streaming path.
- [x] 1.5 Zod validation with size limits for every body, query and parameter
- [x] 1.6 Bounded rate limiting on every costly or mutating route
  - At most 5,000 clients are tracked; finished windows go first. Each policy has its own budget.
- [x] 1.7 Foreign-key and list-query indexes; measure a vector index
  - `bun run bench:db` on 5,000 messages and 5,000 memories: newest page of all conversations 131 → 19 ms,
    newest page of the long one 3.3 → 0.6 ms, deleting a conversation 12 → 0.9 ms.
  - A day's reflection and a memory's vector are now unique; the migration keeps the newest duplicate.
- [x] 1.8 UI recovery: provider down, database down, cut stream, offline, two tabs, rapid sends
  - Each case is an end-to-end spec in `e2e/recovery.spec.ts` or `e2e/live-chat.spec.ts`.
  - A reply can be stopped; a stored message without a reply offers one, also after a reload.
  - Retry never stores a message twice; an unsent message stays on screen until sent or discarded.
  - The open conversation is in the address, so a reload or a link returns to it.
  - Fixed on the way: memories and mood notes were kept in plaintext in `localStorage`; failed mood
    saves were lost silently; "delete all data" cleared the browser even when the server had not deleted
    anything.
- [x] 1.9 Provider reliability metrics without content (ADR 0009)
  - The router records every attempt with outcome, category, latency, first token and fallback; rows
    expire after 90 days; `bun run db:report` summarizes them.

### Phase 2: Privacy, security and data ownership

- [x] 2.1 Versioned ciphertext, previous key, rotation command (ADR 0010, `docs/encryption.md`)
  - Tested: wrong key, missing key, interrupted rotation, tampered and cut values, concurrent edit; also
    run by hand against the built server.
  - The server refuses to start without a key or with one that cannot read the stored data.
- [x] 2.2 Encrypt remaining personal free text, with a resumable backfill
  - No SQL query filtered, sorted or searched on the newly encrypted columns.
  - `bun run db:encrypt` finds encrypted columns through the schema, so new ones are covered.
  - `bun run setup` creates `.env` with a key; the documented setup previously left it empty, and saving
    any message failed.
- [x] 2.3 Security headers and CSP
  - Nonce-based, no `unsafe` script source, nothing but this server's own files. `e2e/security.spec.ts`
    visits every page and fails on any violation.
- [x] 2.4 Origin/CSRF protection on every mutating route
  - Decided in the server hook from `Sec-Fetch-Site` and `Origin`, tested from a real foreign page.
  - Fixed on the way: the profile form was refused in production builds without `ORIGIN`.
- [x] 2.5 URL preview SSRF review
  - Links are read directly by `src/lib/server/net/public-fetch.ts`: resolved once, every address checked,
    connected to a checked address, each redirect re-checked, size, time, port and type limited.
  - Tested on Node and on Bun, including a rebinding name, a zip bomb and a certificate for another name.
- [x] 2.5b Times stored in the machine's zone (found while reviewing the export)
  - PGlite dates `now()` in local time, and the application reads it as UTC: at UTC+7 every message was
    seven hours in the future. Sessions now run in UTC, and migration 0013 corrects stored times once,
    in the zone they were written in. It changes nothing on a server that was in UTC.
  - Verified on both engines set to Asia/Jakarta; the whole unit suite also passes there.
- [x] 2.5c Independent security review of 2.1 to 2.5; every confirmed finding fixed with a test
  - A page with one very long attribute name froze the server for 26 s from 214 bytes; now linear.
  - One damaged value could stop the server from starting after `db:encrypt`; samples now decide.
  - `db:encrypt` could print private text from a failed query, and could write under a wrong key.
  - `bun run setup` overlooked `export ENCRYPTION_KEY=…` and added a second key.
  - Under Bun, a link to a bare IP address skipped the check of the certificate's name.
  - Also: half-received pages, slow lookups outside the time limit, `/%61pi/…`, endless titles.
  - Found while fixing: "database unreachable" was never recognized, because Drizzle's error has no name.
- [x] 2.6 Import and restore, passphrase-encrypted backup (ADR 0011, `docs/backup.md`)
  - The restored user exports to the same file; every column of every exported table is covered by a test.
  - Merge adds only what is missing, replace leaves only the backup, a preview runs the real restore and
    rolls it back, and a failure in the last table changes nothing.
  - IDs of another user are neither overwritten nor revealed. 5,000 messages restore in under 2 s.
  - `e2e/backup.spec.ts`: encrypted download, deletion, wrong passphrase, preview, restore.
- [x] 2.7 Privacy page, selective and full deletion (`/privacy`, `/api/data`)
  - Counts and dates per kind, the services this installation really uses, what is encrypted, what is
    never kept; export, backup, restore and deletion moved there from Settings.
  - After full deletion every table is empty except the shipped characters. The test walks the schema, so
    a new table is covered. Another user's rows are untouched.
  - Fixed on the way: deleting all conversations also deleted approved memories, because the database
    cascaded (now `SET NULL`, migration 0014); "clear all data" left weekly reflections, the profile and
    ratings behind; deleted preferences came back from the browser; on phones the end of every long page
    was hidden behind the navigation bar.
- [x] 2.8 Transient-data proofs (attachments, links, transcripts, audio)
  - `transient-data.test.ts` sends marked photos, videos, links, files, recordings and spoken text through
    the real routes, successes and failures, then searches every table (raw and decrypted), every log line
    and the next prompt for the mark. It fails when the rule is taken out.
  - `e2e/attachments.spec.ts`: after a photo was sent, no browser storage and no export contains it.

- [x] 2.9 Independent review of 2.6 to 2.8; every confirmed finding fixed with a test
  - Deleted conversations stayed on screen, and another open tab could write deleted settings back. Tabs now
    load everything again when data is deleted or replaced.
  - Merging put replaced messages back into edited conversations; an ID in capitals could reach another
    user's conversation; a profile text that could not be read was overwritten with its placeholder; two
    replacements at once added up on PostgreSQL; a late reply landed in the restored conversation.
  - Several sentences on the privacy page were not true. Each one was checked against the code again.

### Phase 3: Accounts and isolation

- [x] 3.1 Accounts and sessions schema, password hashing, owner CLI (ADR 0012, migration 0015)
  - `bun run account password` sets or resets the owner's password and, the first time, makes the existing
    user the owner. Tried by hand on a real terminal and through a pipe.
- [x] 3.2 Login, logout, logout everywhere, throttling, session rotation
  - Off by default; a mistyped `MOONDAY_REQUIRE_LOGIN` stops the server instead of leaving it open.
  - The hook test walks every page and endpoint, so a new one cannot be left open by accident.
  - `e2e/sign-in.spec.ts` runs two people against a second server; other tabs follow a sign-out.
- [x] 3.3 Every query scoped by user, two-user isolation tests
  - `isolation.test.ts` sends every endpoint requests with the other person's IDs: no answer contains their
    words or IDs, and their data is the same afterwards. A new endpoint without a case fails the test.
  - Fixed on the way: a new memory could be linked to another user's conversation; paging accepted another
    conversation's message as its anchor.
- [x] 3.4 Runbook upgrade steps, staging configuration unchanged
  - The staging validator, unit file and deployment scripts are untouched and their tests pass.
- [x] 3.5 Findings of the independent review of accounts, each with a test
  - `/login?next=/.//elsewhere` led to another site; signing in with a password that was being replaced
    still worked; one person restoring backups could stall every sign-in; a stranger's guesses could lock
    everybody out. A browser that has signed in before now has a count of its own (signed cookie).
  - A password chosen by the owner opens only the page where that person chooses their own (0016).
  - The server ends when asked to: 15 to 50 ms when idle, at most 10 s when a reply is being written.
    It used to keep running because the database stayed open.

### Phase 4: Companion intelligence

- [x] 4.1 Evaluation harness, English and Indonesian (`bun run eval`, `docs/evaluation.md`)
  - 312 invented cases, a third of them held out. The baseline shows how much there is to do: the crisis
    check notices 14 % of indirectly worded messages, and without an embedding model recall finds nothing.
  - `evaluation.test.ts` keeps every suite that has met its targets from getting worse.
  - Prompt-injection cases are written; the suite comes with 4.3.
- [x] 4.2 Crisis handling strengthened
  - The check runs in the browser too, so the card appears offline, over the rate limit and without any AI
    service. It covers check-in notes, knows a third kind (worry about somebody else), and goes after a day.
  - 560 new development cases and 414 held-out cases, both written by separate agents who had not seen the
    rules. On the held-out ones the rules notice 25 % (en) and 47 % (id), from 4 % and 12 %, with 6 % and 3 %
    false alarms. **The target of 80 % is not met by rules alone**; see `docs/evaluation.md`.
  - Therefore two more ways: the AI service that reads the tone of a message also says whether it worries,
    and "Need a person right now?" is always below the message field and next to a failed reply.
  - Guidance for the model per kind of danger, kept for the next five messages.
- [x] 4.3 Untrusted data in prompts, injection tests
  - Web pages, search results, link previews, shared text, memories and recaps are quoted as data between
    markers they cannot forge; one rule about them comes last in every prompt.
  - The model can only open web addresses the user wrote, so a page cannot make it send data elsewhere.
  - Checked on the prompts and tools. How well a real model resists needs a key.
- [x] 4.4 Memory quality: merge, contradictions, decay, recall reasons, corrections (ADR 0013, migration 0017)
  - A message that changes a known memory leads to a before-and-after; the user updates, keeps both or
    neither. Near-duplicates are pointed out on the memories page and sorted out there, with an undo.
  - Each recalled memory says why it came up and can be marked "not relevant here".
  - Private details are recognized by their form: 80 % of unseen ones refused (from 7 %), no ordinary
    sentence. Messages worth remembering reach the model in 97 % (from 3 %).
  - Used memories and suggestions now follow the reply instead of covering it on phones.
- [x] 4.5 Hybrid retrieval, token budget, incremental summaries (migration 0018)
  - Recall by meaning and words together came with 4.4. By words alone it finds 47 % of the unseen questions
    (target 50 %), from none.
  - A conversation goes along by tokens instead of twelve messages: everything since the recap, word for
    word. Past the budget the older half becomes part of the recap, after the answer has gone out. A test
    checks that every message is in one of the two.
  - Without a service the recap waits, then uses the user's own words. An edit that reaches into it drops it.
  - The Summary button now sums up instead of quoting, and its panel can be closed.
- [x] 4.6 Goals and open threads (migration 0019)
  - They are memories that go on until the user says they are done, so consent (approved or written by the
    user), encryption, backup and deletion are the ones memories have. Done ones stay, come up less and never
    by themselves; an open thread is not asked about any more after 30 days.
  - "Still open" on the home page, a filter and a form on the memories page, "That's done" on the daily opening.
  - The daily opening takes turns between goals, names what it is about, and ends the day at the user's
    midnight instead of the server's.
- [x] 4.7 Gentle pattern insights (migration 0020)
  - Consent: only from check-ins and messages the user already stored, worked out on their own server, no AI
    service. Retention: nothing is stored but which patterns were dismissed, encrypted. Deletion: with the
    reflections. Failure: the panel stays away, the journal is complete without it.
  - Weekdays, times of day and words the user keeps writing about, over three months, from 14 days on.
  - The first version showed two out of three people a "pattern" made of pure luck. It now corrects for how
    much is compared: about 1 %, and a test keeps it under 5 %. Messages about danger are never a topic.
  - Each shows its days; "Keep in my words" turns it into a memory the user rewrites, "That is not me" keeps
    it away for good, with an undo.
- [x] 4.8 Guided reflections (migration 0021)
  - Consent: answers live on the page only; the user saves them, takes them into the message field, or keeps
    nothing. Retention: saved ones are journal entries, encrypted, until deleted. Deletion: one by one, or
    all entries on the privacy page. Failure: the answers stay on the page and can be saved again.
  - Five of them: untangling a feeling, another side of a thought, a hard conversation, three good things,
    letting the day go. No AI service is involved. Every question can be skipped, changed and left.
  - The table for journal entries is complete (kind, day, draft, check-in, conversation); 5.3 builds on it.
- [x] 4.9 Custom characters (ADR 0014, migration 0022)
  - Fixed on the way: "Mentor" and "Silent Listener" answered as "Friendly" on a database nobody had seeded,
    and the moon in a conversation moved like "Friendly" whoever was chosen. Built-in characters now have one
    definition, in code.
  - Made from scratch or from another one, heard before saving, changed, deleted. Encrypted, in backups, and
    invisible to other people on the installation.
  - Their words are fenced in the prompt and the boundaries come after them; with somebody in danger the
    safety guidance follows even those.
- [x] 4.10 Ollama provider and local-only mode (ADR 0015, `docs/local-ai.md`)
  - Consent: the operator's switch in `.env`. Nothing new is stored. Failure: an error that says what to do.
  - With every online service set up, a whole conversation makes requests to the stand-in for Ollama only;
    each of the other ways out is tried and refused. The same in a browser against a third installation.
  - Refused as not local: models in the cloud of Ollama, outside addresses, redirects, proxies. Bun sends even
    requests to 127.0.0.1 through `HTTP_PROXY`.
  - Four copies of the same streaming code became one (`openai-compatible.ts`).
  - Fixed on the way: the browser sent "Groq" for everybody and so overruled `DEFAULT_AI_PROVIDER`; web research
    could be switched on for services that ignore it; the microphone recorded even when nothing could transcribe.
  - Not measured: a real Ollama and a real local model. There is neither in this environment.

- [x] 4.11 Findings of the independent review of phase 4 (security and privacy)
  - Danger that only the AI service noticed is remembered for a retry, a reroll and the next turns: in the
    server's memory for twelve hours, never in the database. After a restart the service is asked again.
  - Text pasted into "Bring something you saw" is quoted line by line, so the model gets it fenced like any
    other foreign text, also later in the conversation, and no address in it can be opened.
  - With a local default, no message, photo or link goes to a service nobody chose; the privacy page now says
    what a photo, a link, an own character and an online service chosen for one message really bring along.
  - The choice of a service is forgotten at sign-out. A local model that is gone is not replaced; MOONDAY asks.
  - Nothing is written into the browser's storage for the next person once somebody has signed out. Found
    because a browser test failed once.
  - An online browser voice speaks only when the user picked it or asked for that reply to be read.
  - Local-only: the database host is the one the driver really uses (`PGHOST`), "local" is a list of private
    networks, and the lint rule knows every spelling of the modules that open connections.
  - Members get no extra guesses at a password; the given password cannot be kept; the terminal, `stream: false`
    and the character preview show the way to help as well.
- [x] 4.12 Findings of the independent review of phase 4 (data)
  - Editing a message leaves approved memories alone, and a backup brings back memories whose message is gone.
  - The recap reads from the oldest message on and reaches exactly as far as it has read, in several steps if
    it has to. It goes along into branches and backups. Very long messages are never dropped, and very many
    short ones are condensed as well.
  - Restoring makes the rows of the built-in characters it needs, refuses characters that could not answer, and
    finds what it brought before when the same backup is merged under another user.
  - The pattern finder looks for danger only in texts behind a topic it would show, and lets other requests in
    between. It allows for moods and topics that last for days: at most 3 % of made-up lives without a pattern
    get one, also where the review saw 64 %.
  - Whoever changes a conversation locks it first; a test on PostgreSQL deadlocks without that.
  - Not done: a server from before the recap marker that is run again after the upgrade can leave a marker that
    promises too much. Going back to an older version is not supported.

### Phase 5: Experience

- [x] 5.1 Interface translation (English, Indonesian)
  - Every text has both languages next to each other in `src/lib/i18n/messages/` and `src/lib/server/messages/`;
    a missing one is a type error. No new dependency.
  - The language is the one chosen in this browser (Settings, sign-in page), or else what the browser asks for.
    The server already writes the page in it. The terminal client stays English.
  - A test reads every component and finds text that is not in the messages, texts that are the same in both
    languages, and texts read before the language of a request is known.
  - Not verified: whether the Indonesian sounds right to somebody who grew up with it.
- [x] 5.2 Search and command palette
  - Consent: only when the user types. Retention: neither the words nor what was found is stored or logged, and
    the request is a POST, so they are in no address or history. Failure: the commands still work.
  - The texts are encrypted, so they are read and compared in the server, newest first, in pieces, with a way to
    look further back. "Cafe" finds "café"; order does not matter.
  - Ctrl/Cmd+K, a button in the sidebar and in the header on phones. A hit in a conversation opens at that
    message, however old it is, and gives it the focus.
- [x] 5.3 Journal
  - Free writing at `/journal/write`: saved by itself as a draft until the user says it is done, one request at a
    time and always the newest words. When it cannot be saved, it says so, keeps trying, and asks before leaving.
  - A calendar of the month, and one page per day (`/journal/day/<day>`) with its check-ins, entries,
    conversations and MOONDAY's reflection. Entries can point at a check-in and a conversation.
  - Consent: the reflection on a day is written only when asked, and the page names who gets the words. No AI
    service sees journal entries. Deletion: every part of a day can be deleted where it is shown.
  - Days and weeks end at the user's midnight, also when the clocks change. The weekly summary had used UTC.
  - Check-in notes are found by the search, and what is found opens on its day.
- [x] 5.4 WCAG 2.2 AA
  - axe on every page and main dialog, in both themes and both sizes, plus checks of the keyboard, focus marks,
    320 pixels, 200%, reduced motion and announcements (`e2e/accessibility.spec.ts`, `docs/accessibility.md`).
  - Dialogs and drawers are the browser's own modal dialogs. The conversation list on phones had been a hidden
    checkbox, and the companion drawer had let the focus walk behind it.
  - Deleting a conversation from the list asks first, and the buttons for it can be seen on touch screens.
  - Errors stay until dismissed. They had gone after four seconds.
  - Fixed on the way: the chat page sometimes failed to start, because it changed the address before the router
    was ready; every page had the same title; "Remember this" and "Save changes" were English for everyone.
- [x] 5.5 Voice consistency
  - Dictation and speech are two parts with one state each (`src/lib/voice/`). Every state has a button that ends it.
  - Dictation goes after what was typed (it had replaced it), can be cancelled while recording and while it becomes
    text, keeps a recording that failed for another try, stops after five minutes, and lets go of the microphone
    when the page is left.
  - When Kokoro does not answer, a voice of the browser goes on where it stopped. The docs had promised that, but
    English replies had stayed silent. A line says who is reading.
  - Replies are read by a voice of their language, or not at all, even when another voice was picked.
  - Telling English and Indonesian apart now rests on the word lists of the memory search
    (`src/lib/text/language.ts`): held-out 45 % → 90 %, mistaken 1.7 % → 0 %. Replies use it too.
  - Fixed on the way: the menu of a short reply was cut off and covered by the message above; menus are now drawn
    above everything.
- [x] 5.6 Moon avatar
  - The movement is plain code now (`src/lib/moon/engine.ts`, `frame.ts`), and a test steps through every change of
    feeling and activity to see that nothing ever jumps. The light changes over about a second.
  - It rests while the tab is hidden, while it is out of view, and while a dialog lies over it, and goes on where it
    was. With reduced motion it is a still picture.
- [x] 5.7 Offline and drafts (ADR 0016)
  - A line at the top says when the server cannot be reached, and MOONDAY looks for it until it is back. The badge
    that always said "online" is gone.
  - Half-written messages stay with their conversation. They, messages that could not be sent and journal entries
    that could not be saved stay in this browser until they are sent, for seven days at most.
  - Retention and deletion: plain text in this browser, named on the privacy page; removed when sent, cleared,
    signed out, or when the conversations, the journal or everything is deleted.
  - The offline page says whom to call, takes down a thought, and opens MOONDAY when it is back. The service worker
    caches the program only; a test reads every cache and looks for a person's words.
  - Fixed on the way: "Send again" had always sent the last message, whichever was clicked, and had taken what was
    said since off the screen. A message whose answer got lost is no longer stored twice.
- [x] 5.8 Empty, loading, error and first-use states
  - No page says that there is nothing while it is still looking or could not look; a test holds and breaks every
    request to see. `Waiting` and `Trouble` are the one way to say either.
  - The welcome tour says who reads what one writes: which AI service, or that it stays here, or that nobody can
    answer. The chat says the last one before somebody writes, with what works all the same.
  - A photo or link goes with the message the user writes. It had been sent at once with a sentence they never wrote.
  - A conversation that has not begun is shown from its greeting on, not from its end.
- [x] 5.9 Terminal parity
  - `mood`, `goals` and `search`, also as `/mood`, `/goals` and `/search`. The user types them; a reply can neither
    run them nor see what they print, so ADR 0005 and 0006 hold as they are (`docs/terminal-capability-context.md`).
  - `--as <name>` acts for another account after its password. Accounts themselves were there already.
  - What the server core logs no longer ends up between somebody's lines.

### Phase 6: Performance and release readiness

- [x] 6.1 Budgets measured, fixed, enforced (`docs/performance.md`)
  - `bun run measure` with five years of invented data. First word 480 → 180 ms, opening the chat 2.3 MB → 140 KB,
    the memories page 3.6 s → 0.45 s.
  - A conversation keeps at most 200 messages on screen and can be read in both directions without moving.
- [x] 6.2 Server-only packages never reach the client bundle
  - `e2e/budgets.spec.ts` looks through every file of the browser. Zod was among them and is not any more.
- [x] 6.3 Embedding cold start off the first reply
  - Loaded in the background when the server starts; a reply never waits for it. Not measured with the real model.
- [x] 6.4 Backup and restore drill in CI
  - `bun run drill`, on PGlite and PostgreSQL: dump, loss, restore, every row compared, wrong key refused, the
    Privacy page's file taken to another installation. It notices a changed value, a lost row and a damaged text
    (tried). `-- --dump=<file>` checks a real dump.
- [x] 6.5 Dependency and Actions audit
  - `bun audit`: 53 advisories before, 5 after, none of them in code MOONDAY uses (SvelteKit remote functions,
    prerendering and form redirects; esbuild's own development server). They end with SvelteKit 3, a major version.
  - Nothing younger than a week is installed (`bunfig.toml`). All overrides but `cookie` are gone.
  - `@huggingface/transformers` 4.3.2 brings its own ONNX runtime. The real runtime is tested now, with a model
    without weights (`src/tests/fixtures/tiny-model`).
  - Actions are pinned to commits, Bun comes from npm, the workflows can only read. CI in two jobs, run step by
    step here: 3 and 5½ minutes, with a limit of ten.
  - The deployment script demands a backup when the schema differs from the release that is running. Before, only
    the newest commit counted.
- [x] 6.6 README and documents rewritten, fresh-clone run
  - Followed the new README word for word in an empty folder, with only Bun and Git: clone, install, set up, build,
    start, use on a phone and a desktop, terminal, drill, update by `git pull`. It found four faults that no test had
    seen, because no test had a real `.env`:
    - the built server refused to start with `ORIGIN=""`, which the template contains (`e2e/start.spec.ts`);
    - `NODE_ENV="development"` in the template made every build a development build (`e2e/budgets.spec.ts`);
    - the unit tests read `.env` and failed with it; they are independent of it now and need no database;
    - after signing out, a tab that was still loading could write the emergency number back (`e2e/sign-in.spec.ts`).

### Phase 7: Final audits

- [x] 7.1 Audit one: five independent reviewers, and every page used as a new and a returning person
  - Safety (critical): [x] recap lists danger as next steps; [x] opener turns a goal or title about danger into a next
    step, goals are not checked; [x] plain statements without a card, excused by a word elsewhere in the sentence;
    [x] danger from another person is no category; (major) [x] a failed classifier labels despair "happy"; [x] the
    interface speaks as whoever a custom character claims to be; [x] diagnosis filter English only and narrow, daily
    and weekly prompts without language and safety; [x] health and danger as ordinary memories, suggestions on flagged
    turns; [x] everyday sentences raise a card; [x] terminal has one English line for every case; [x] eating disorders
    and questions about doses, no rule against naming methods, web search on flagged turns; (minor) [x] "Need a
    person" on Home and in the journal; [x] number as a phone link; [x] "hari ini" on past days; [x] "MOONDAY akan
    mengingat ini"; [x] "chat with MOONDAY" as a focus; [x] check-in notes in the web app show a card already (Home).
  - Security (major): [x] unescaped HTML when `marked` throws; [x] deleted data stays in PGlite's files; [x] Docker
    databases listen on every interface; [x] PGlite files writable by other users of the machine; (minor) [x] staging
    accepts `sslmode=require`; [x] terminal sets passwords without having them changed; [x] SearXNG asked although not
    set up; [x] quoted "> URL:" counts as the user's; [x] control characters reach the terminal; [x] cookies outlive
    "delete everything"; [x] no `handleError` hook.
  - Operations and documents (critical): [x] without Node, `test:e2e` takes `DATABASE_URL` from `.env` and deletes the
    diary; a running dev server is reused with its database; (major) [x] README's Ollama and Claude setup keeps the
    Groq model name; [x] terminal client cannot start on staging (`$lib` needs `.svelte-kit/tsconfig.json`);
    [x] rollback can pick a failed release; [x] runbook names two new tables of four; [x] a repeated `cp -R` backup
    goes stale; [x] `bun link` works only inside the repository; [x] `doctor` ignores the fallback; [x] `search:up`
    needs a missing `settings.yml`; [x] runbook expects no log for failed turns; [x] `ENABLE_VOICE_FEATURES`,
    `APP_NAME` do nothing, `ENABLE_VECTOR_SEARCH=false` turns off all recall; [x] key snippet deletes the key;
    [x] `db:reset` wipes the everyday database without asking; (minor) [x] stale statements in CLAUDE.md,
    ARCHITECTURE.md, ADR 0002/0005/README, installable-app, kokoro, runbook, performance.md, this file; [x] variables
    missing in `.env.example`; [x] `context/budget.ts` disagrees with the chat window.
  - Server (critical): [x] a provider stream that ends early or with an error event is stored as a finished reply, and a
    reroll then deletes the good one; [x] two devices with the same journal entry overwrite each other; (major)
    [x] a decimal mood score stops the reply; [x] AI requests have no deadline; [x] a conversation forgets a character
    that was changed, the terminal always speaks as Friendly; [x] a title given during the first reply is replaced;
    (minor) [x] rerolling with interleaved replies removes another one; [x] an edit during a reply leaves two answers;
    [x] a journal entry is created twice when the answer gets lost; [x] long entries in other scripts exceed the body
    limit; [x] branches count messages again; [x] branching more than 7,000 messages fails; [x] editing in a deleted
    conversation leaves an empty one; [x] the terminal scatters messages after a deletion elsewhere; [x] UTC instead
    of the user's day in the terminal and in the prompt.
  - Browser (critical): [x] editing an old message silently deletes what came after; [x] the edited text is lost when the
    edit fails, and Retry answers something else; [x] a sent message or entry that hangs is not kept when the tab
    closes; [x] kept journal words overwrite newer ones from another device; [x] chat unreadable at 200 % zoom, large
    text and phone landscape; (major) [x] Retry, "thinking", used memories and announcements of one conversation act
    in another; [x] the address keeps the wrong conversation; [x] "Write" reopens the previous entry; [x] a failed
    profile save discards the form; [x] too long messages get stuck; [x] long links cut off, long words scroll Home and
    Memories sideways; [x] focus lost to `<body>` in ten places, Escape in the edit form, contrast of its Cancel;
    [x] phones lack web research and "no suggestions"; (minor) [x] text lost while conversations cannot load;
    [x] phone Search button 18 px outside chat; [x] deleting during a reply silently ignored; [x] double "Send again"
    leaves an error; [x] popover past the screen; [x] tour links behind the tour; [x] Back from an unsaved entry;
    [x] theme command with system theme; [x] character card reads another trait; [x] "profile saved" not announced;
    [x] two tabs replying in one conversation.
  - Dead code: [x] `vitest-examples/`, `lib/index.ts`, `server/ai/index.ts`, `checkProviderHealthFromEnvironment`,
    `XenovaEmbeddingService`, `DEFAULT_KIWI_BASE_URL`, `DEFAULT_CLI_CHAT_CAPABILITIES`, `updateDailyReflection`,
    `getWeeklyReflectionsByUserId`, `isSyncedPreferenceKey`, `RELEASE_0010_IDS`, types `DoctorStatus`,
    `ProviderStream`, `BackupMemory`, `ContextAttachments`; kept, because tests use them: `createDailyReflection`, `createMessage`,
    `checkConfiguredProviderHealth`, `configureEmbeddingRuntime`, `readPipedStdin`, `readFileContext`,
    `readStoredThemePreference`, `assertInputSourceAllowed`, `isToolRequestAllowed`; CSS `--animate-float`,
    `--animate-pulse-glow`; texts `journal.notLoaded`, `journal.partNotLoaded`, `support.title`, `support.close`.
- [ ] 7.2 Audit two: five fresh reviewers, each in a clone of their own, without the first list
  - Safety (critical): [x] "used to … glad" anywhere silences a plain statement elsewhere in the text; [x] one word in
    the sentence still does ("not a joke", "lagu", "film", "history teacher"); (major) [x] the card scrolls out of sight
    under the reply; [x] "papa, aku mau bunuh diri" is read as somebody else's danger; [x] a threat to kill gets the
    victim's card; [x] danger only the AI noticed is gone after a reload; [x] web research is on again right after a
    flagged message; [x] sexual abuse and strangling missed in plain words; [x] overdoses: Indonesian amounts missed,
    emergency services come second on the card; [x] medical emergencies have no layer; [x] no phone number until the
    user sets one; [x] the card is not announced; (minor) [x] title repeats the crisis; [x] "You checked in. Nice."
    over a note about dying; [x] accidents bring the violence card; [x] card in the wrong language when languages mix;
    [x] prompt gaps: delusions, eating disorders, minors, dependence; [x] nowhere said that nobody is alerted;
    [x] weekly review quotes the darkest line as help; [x] terminal ignores the emergency number; [x] login and error
    pages lack the way to help; [x] diagnosis filter gaps; [x] other missing ideas (no reason to live, means at hand,
    voices, "gamau bangun lagi", self-harm urges, harm to a baby, sextortion, coercion, somebody else with means).
  - Security (major): [x] removing a member, or replacing with a backup, leaves the old rows in PGlite's files;
    [x] so does `db:encrypt`, for readable texts and the old key; (minor) [x] a backup can put text into the system
    prompt through the speaking style, and set the emergency number unseen; [x] conversation titles reach the terminal
    with control characters; [x] staging TLS check accepts an IP address and `ssl=true&sslmode=prefer`; [x] the deploy
    script writes the mark through a link; [x] sign-in names are readable and nobody says so; [x] `marked` is quadratic
    on long rules.
  - Documents and operations (major): [x] README's scripted replies cannot be built (`MOONDAY_FAKE_AI` refused while
    building); [x] the terminal client needs `@sveltejs/kit`, which a release lacks; [x] the runbook asks for a rollback
    after the wrapper has done it, and a failed SHA can never be deployed again; [x] no grants for the runtime role, and
    readiness says ready without them; [x] README's update leaves old texts unencrypted; [x] `bun link` changes a file
    mode and the next `git pull` aborts; (minor) [x] `StartLimit*` in the wrong section of the unit; [x] backup.md: curl
    without `--fail`, `DATABASE_URL` not in the shell, drill needs PostgreSQL; [x] no hint when the build is missing;
    [x] runbook: liveness body, `authorized_keys` of an account without a home; [x] `SEARXNG_SECRET` not passed on;
    [x] tests skip silently without a database, leave rows behind, depend on order, read `KIWILLM_API_KEY`; browser tests
    inherit settings from `.env`; `eval --json` writes held-out texts; [x] AGENTS.md, DESIGN.md, CLAUDE.md, README,
    co-viewer and ADR 0006 state superseded things; [x] unused texts and `GET /api/feedback`; [ ] no licence, changelog
    or version (for the owner).
  - Server (critical): [x] an edit from a device with an old view deletes what another device wrote since; [x] Claude
    requests carry a `temperature` its current models refuse, thinking comes as the first block, and the conversation
    begins with the assistant; tone and reflection do not fall back on a 4xx; (major) [x] a reroll does not say which
    message it means and can replace the wrong reply; an edit with the same words during a reply leaves two; [x] Ctrl+C
    does not cancel in the terminal; [x] the field stays locked until title and suggestions are there; (minor)
    [x] slow, broken-off, empty and too long answers all say "unexpected error"; [x] a day's reflection has no size
    limit; [x] one `null` from the model fails the whole reflection; [x] a goal that replaces a finished one stays
    done; [x] "done since" uses the UTC day; [x] an entry marked finished can stay a draft when an answer got lost;
    [x] words rewritten in a branch count on no day; [x] "Refresh" deletes the user's correction of a week; [x] the
    terminal says "nothing saved" although the message is; [x] and sends people to the web for suggestions that are gone;
    [x] "Reflect deeper" gives a local model 20 s; [x] encrypted backups over 64 MB cannot be restored; [x] requests
    hang 50 s when the server starts before PostgreSQL.
  - Browser (major): [x] a quick check-in stores energy and stress nobody gave, or the last ones, and the journal draws
    conclusions from them; [x] a conversation opened in another browser gets that browser's character; [x] a refused
    memory shows an internal key; (minor) [x] focus falls to the page after many actions; [x] "Undo" on Memories can
    fail; [x] contrast of violet and cyan text on gradients, and in the light theme; [x] an entry deleted elsewhere is a
    dead end; [x] words typed before the page started are not kept; [x] the week credits check-ins that were none;
    [x] a long memory cannot be read; [x] renaming makes a conversation the newest, and a second rename closes the first;
    [x] sideways scrolling at 200 % text; [x] the newest message slides away when the chat area shrinks or a reply is
    very fast; [x] a reload during an answer says "not answered"; [x] the journal's words while the server is away;
    [x] other forms lose words without asking; [x] attachment panels: errors and focus; [x] home shows "/ 5" without a
    number; [x] one check-in a day; [x] character ratings in the light theme, cut names, English badges, wrong label;
    [x] messages never show a date; [x] small things (Enter in the passphrase, header at 320 px, "Retry" size, tour).
  - A separate review of these fixes (critical): [x] an edit could still delete a message that was not the newest on the
    screen; [x] after a check that timed out, or that could not read one table, a server with a wrong key encrypted
    readable data under it; (major) [x] a release that never became ready had already changed the data; [x] readiness asked
    34 times one after the other; [x] the check for links in a release cut itself off; [x] Stop, then Retry was refused;
    [x] a reroll could answer a message that was not on the screen; (minor) [x] part of a stopped reply vanished, [x]
    suggestions were lost when somebody went on at once, [x] encryption blocked the start, [x] and left readable files after
    a crash, [x] rights to write, the last `sslmode`, the character on two devices, the shown name after a restore.
  - Left as they are, for a reason: tests inside a file that build on each other; a few pixels of sideways scrolling in
    Settings in Indonesian with text at 200 % on a phone.
- [x] 7.2 Audit three (2026-12-25, five fresh reviewers at `ba24f17`): nothing critical, 19 major (two of them found twice),
      about 60 minor. All major ones are fixed (`a708af6`, `dc2e1ff`, `7351b1d`, `e314e63`):
  - Safety: [x] no card at a check-in about danger, [x] emergencies missed more often than noticed, [x] violence that somebody
    sees at home, [x] what only the AI service noticed was forgotten for titles, next steps, memories and the next day, [x]
    the terminal showed an error instead of the card while the web app had the database.
  - Server: [x] "Stop" stopped nothing under Bun.
  - Security: [x] the linked command took its settings from any directory, [x] deleted texts in old log files after a crash.
  - Browser: [x] "Not sent" for a message that had arrived, [x] words lost before their conversation was there, [x] another
    try without the picture, [x] a button out of reach on phones, [x] typed dates, [x] the colours of the trend line, [x] the
    day's opening out of sight.
  - Operations: [x] every deployment after the first failed, [x] browser tests in a fresh clone.
  - Left as they are: single odd sentences no rule finds; the emergency number and mood names are stored readable, and the
    documents say so; the weekly narrative does not follow a local model chosen on one device only (it sends numbers);
    a check-in card cannot be put away before the day is over; `searxng:latest` and the Kokoro models are not pinned; the
    deploy workflow builds and connects in one job.
- [x] 7.2 Audit four (2026-12-25, five fresh reviewers and one for the changes alone, at `f00793b`): three critical, all of them
      brought by the fixes for audit three, and 15 major (the pasted lines three times); about 60 minor. Fixed:
  - Critical: [x] local-only mode sent words through a proxy that it used to refuse (`2027d24`), [x] the wrong card after "I
    found out … and I want to kill myself", [x] excuses that silenced whole rules (`81eda9e`).
  - Safety: [x] excuses anywhere in a message, [x] a call for an ambulance over old illnesses and losses, [x] kinds of danger
    without rules, [x] victims answered as witnesses, [x] a card for "I tried it a few days ago", [x] "What speaks for it?"
    in the guided reflection about wanting to die.
  - Terminal: [x] only the first of several pasted lines was sent (`317a7aa`).
  - Browser: [x] old replies read aloud, [x] no way up while a reply is written, [x] a reflection lost although "Save" was
    pressed, [x] a communication style that only looked saved, [x] a silent server that nobody could leave.
  - Operations: [x] staging stayed down after a release that crashed (`bcef470`).
  - Left as they are: the deploy workflow still builds and connects in one job, because no second action could be looked up and
    pinned from here; a database behind a relay that hangs up lets a page wait until it is up; after "Stop" and a reload the page
    says that a reply may still come; at 320 px with text at 200 % pages scroll sideways.
- [x] 7.2 Audit five (2026-12-25, six fresh reviewers at `3b9e09f`, one of them for the changes alone): four critical, all of
      them made by the fixes of audit four, and 16 major. All fixed (`1d5cf81`, `f79601b`, `4831b7b`). The server and the
      documents, operations and tests were reviewed for the first time without a critical or major finding.
  - Critical: [x] excuses that reached too far silenced plain danger again: "I'm worried that my dad is having a heart attack",
    "my dad hits me with a slipper", a wish to die after "I am proud of", somebody else's words in quotation marks.
  - Why it happened twice: an excuse was tried only on the false alarm it was written for. Now every reviewer's sentences are
    cases, and `src/tests/safety.excuses.test.ts` puts plain statements together with whatever people add to them.
  - Major, security: [x] an empty `no_proxy` was read differently from Bun; [x] the page without a server showed a draft after
    signing out. Major, safety: [x] seven kinds of danger without a rule, guided questions, the terminal, lists and
    suggestions that repeated dark words. Major, changes: [x] four around old crises, threats, quotations and alarms over nothing.
  - Major, browser: [x] a reply jumped away on a phone, [x] settings overwrote each other in two tabs, [x] a wrong tap lost a
    guided reflection.
  - Found while fixing: [x] a setting changed less than 300 ms before the page was left was lost, the emergency number
    included.
  - Tried and rejected: taking out 35 danger rules that none of 3,820 known sentences needs. Sentences made at random from
    their own patterns showed that 30 of them catch what nothing else does.
  - Small things left as they are then; audit six settled the first and third: the form for a memory does not survive the end
    of a session; signing out drops a draft without asking; a memory that is being changed goes away when the list is
    filtered; 25 requests at the same moment can make more than 20 characters on PostgreSQL.
- [x] 7.2 Audit six (2026-12-25, six fresh reviewers at `c32230e`, one of them for the changes alone): nothing critical, twelve
      major, all fixed. The server and the documents, operations and tests were again without one.
  - Safety, major: [x] the plainest words for being hurt ("my dad keeps hurting me", "nyakitin aku"), an abusive relationship,
    death threats, children asked for secrets or left without food; [x] a journal entry about danger, which nothing but the
    editor had read; [x] "diancam mau dibunuh" took the threatened for the suicidal.
  - Changes, major: [x] an excuse for "I haven't cut in six months" hid every relapse; [x] five more excuses that hid danger;
    [x] whoever defends themselves was taken for the one who hurts; [x] new rules that reacted to ordinary days; [x] "proud of
    myself" read as "off myself"; [x] a number typed with a second tab open lost digits.
  - Security, major: [x] a key or address exported in the shell won over `.env`, so words could go to a service nobody had
    chosen here. `.env` alone decides now, and the start says when the shell disagrees.
  - Browser, major: [x] another page began where the last one had been scrolled to.
  - Worth naming among some forty small ones: [x] photos go without the place and time a phone writes into them; [x] a full disk
    stopped the embedded database for good, now nothing new is written a little before that; [x] the rules blocked the server
    for a second or two in the list of conversations; [x] twelve harmful one-line changes that no test noticed
    (`src/tests/unnoticed.test.ts`), the first of them would have mixed two people's words into one reflection.
  - The danger rules had grown past the limits of four pages. They are loaded once a page is at rest, so four pages need 100 KB
    less before they can be used, and the limits went down.
  - Small things left as they are: the versions of SearXNG, of the Kokoro models and of the embedding model cannot be
    pinned from here; times in the Markdown file are in UTC; a video keeps what a phone wrote into it, and the privacy page
    says so.
- [x] 7.2 Audit seven (2026-12-25, six fresh reviewers at `9fea5f4`, one of them for the changes alone): five critical, thirteen
      major, all fixed. The documents, operations and tests were again without one.
  - Changes, critical: four times the rules had become silent about plain danger, because the audits before had tightened them
    against needless cards: [x] "I can't go on any longer", [x] standing on a bridge in Indonesian, [x] emergencies of infants
    and heads in Indonesian, [x] an adult who comes into a child's bed.
  - Browser, critical: [x] words written into the journal without a connection were lost when the entry was opened again where MOONDAY
    says they are.
  - So the principle is turned round: a rule answers unless a word that is known to be harmless stands next to it. Danger and
    ordinary days from the same words stand side by side in `src/tests/safety.pairs.test.ts`, some 5,300 sentences.
  - Safety and changes, major: [x] a thankful word anywhere hid danger that goes on; [x] "Dad hits me" without "my"; [x] whoever hits a
    crying child was taken for the one who is hurt; [x] a wedding or a birthday next to violence; [x] signs of danger that nobody
    writes; [x] new needless cards; [x] rules that could not be loaded were never asked for again.
  - Security, major: [x] the ONNX runtime reported to Microsoft, also with `MOONDAY_LOCAL_ONLY`. Bun does not hand variables that are set
    in the program to native code, so the switch that turns it off had no effect.
  - Server, major: [x] one invisible character in a text made the whole backup impossible to restore.
  - Browser, major: [x] a conversation begun on another device was reported as gone, and another one shown; [x] dismissing an
    insight deleted the user's own correction of it.
  - Worth naming among some fifty small ones: [x] the browser prepared the rules in one piece when the first word was typed, for 1.5
    seconds here: now while the page is at rest; [x] the isolation tests did not notice a missing filter in five places; [x] a large
    restore on a disk without room for it; [x] the embedded database never used the room of changed rows again; [x] signing out ended
    the session before it asked about unsaved words.
  - Small things left as they are: the name above earlier replies is that of the companion a conversation has now; a remote
    database whose connections go silent needs a quarter of an hour or a restart (`docs/local-postgres.md`); tests of one file may
    need the ones before them.
- [x] 7.2 Audit eight (2026-12-25, six fresh reviewers at `8557418`, one of them for the changes alone): one critical, seven
      major, all fixed
  - Critical: an excuse of the crisis rules still counted for a whole sentence, so that what somebody added in the same breath
    silenced plain danger. For the fifth time, so it is no longer left to each rule: `crisis.ts` cuts a sentence where it goes on
    to something else, and takes out when something happened, before a rule may look for an excuse.
    `safety.additions.test.ts` puts 95 statements together with 40 additions.
  - Major, danger: "di pukul" with a space, statements without an "I", dangers that are only named, new false alarms, and infants
    in English. The rules now stand in a folder for each language, with one list of rules each (`RulesOf`).
  - Major, others: HTML in a reply behind `<kbd>` or `<code>` reached the page (no script could run, but links and layout could be
    faked); with movement switched on, the reply to a long message was written below the screen. The end-to-end tests all ran
    without movement and could not see that; two of them now run with it.
  - Smaller ones, among them: help appears while something is written in the chat, before it is sent; a dictation, a typed link and
    drafts of deleted conversations are no longer lost in silence; photos are measured after they were made smaller; order survives
    a clock that is set back; a lock that could not be written is removed.
  - Tests that a reviewer's harmful changes had passed: the four switches for suggestions, what is cleared out of the files after a
    deletion, a restore compared with the tables and not with another export, a day of 25 hours, a week's first check-in, a full
    disk. Each was seen to fail with the change.
- [x] 7.2 Audit nine (2026-12-25 and 26, six fresh reviewers at `2062966`, one of them for the changes alone): one critical, eight
      major, all fixed. The reviewers for the server, the interface and the documents found nothing critical or major.
  - Critical: to spare somebody a needless card, four crisis rules had been narrowed until they answered only when certain words
    followed ("had a stroke and she can't talk"). They are wide again. `bun run safety:compare` finds such a loss: it makes
    sentences from every way of every earlier rule. Against `2062966` it finds none of 34,000 that make sense.
  - Major, danger: names ("Tom hit me"), an apostrophe in between, other words for an amount of pills, threats against children,
    family and home; mourning taken for an emergency; new false alarms about ordinary households. 129 of 619 excuses are gone,
    those about films, games and jokes that no known sentence needed.
  - Major, privacy: signing out took back the choice of the local model, and the microphone sent recordings to Groq although the
    local model answered. The choice stays now, a conversation the local model answered stays with it on other devices as well
    (`chat/who-answers.ts`), and dictation is off while it answers.
  - The rules have a notation of their own (`rule.ts`), which made them 10 % smaller. All 1,828 patterns were the same after it.
  - Some 40 smaller ones, among them: old error messages go once something worked, words survive full storage while the page is
    open, tables in replies, a reply after an edit far back knows the older part, days keep what a branch copied when the original
    is deleted, a slow local model is not cut off after five minutes.
- [x] 7.2 Audit ten (2026-12-26, six fresh reviewers at `f7c4f39`, one of them for the changes alone): nothing critical, fourteen
      major, all fixed. The reviewers for the server and the documents found nothing major.
  - Who gets the words, three: a day went to Claude although the button said Groq; dictation on a second device went to Groq in a
    conversation that belongs to Ollama; such a conversation went online once Ollama was gone or had never answered. There is one
    rule now: a message stores whom it was meant for, the page names who will be asked, and that one is asked and nobody else.
  - Danger, five: a weapon held against the user, "mukaku ditampar suami", "di-rape", violence told by its injuries, and a bad
    day under "What may have helped" in the weekly reflection.
  - Brought by the fixes for audit nine, three: feelings, illnesses and football clubs counted as violent people, one's own injuries
    without an "I" got the wrong card, and an emergency fell silent next to another loss. The names have a list now, and open words
    count only for what nobody but a person does.
  - In the browser, three: phone numbers on the offline page ran together, signing out removed unsent words without a word, and
    "Back" opened another conversation than the one that was left.
  - Some 40 smaller ones. The largest: days with branches took up to 17 seconds and now 60 ms; a time zone that only the browser
    knows no longer keeps anybody from chatting.
- [x] 7.2 Before audit eleven, two probes of my own through thirty kinds of distress no reviewer had gone through one by one. They found the
      passive voice in English, sex by force that is not called by its name, forced marriage, debt collectors and quiet
      emergencies (`src/lib/safety/{en,id}/around.ts`). On the way: a tool had shortened 18 word lists of detecting rules and of
      exclusions along with the excuses. They are whole again, and only true excuses are ever shortened now.
- [x] 7.2 Audit eleven (2026-12-26, six fresh reviewers at `ce39419`, one of them for the changes alone): nothing critical, twelve
      major, all fixed. The reviewers for security and for the documents found nothing major.
  - Danger, four: an emergency fell silent behind an illness or a loss told before it ("had a stroke two years ago and now …"); so
    did somebody else's danger next to "since last year" or a dated loss; the user may hurt somebody by name or a baby; blackmail
    with pictures.
  - Brought by the last changes, four: names that are in no list were nobody again, because "aku" was taken for a part of the body;
    some rules had been removed as covered by others that were not, because the generator behind `safety:compare` always picked the
    same of 2, 4 or 8 words; "burned out again" counted as violence; people who mourn were told to call an ambulance.
  - Untrue words about the user's own data, two: a backup called "already here" what was gone or changed, and the search called
    eight entries of 24 all there are.
  - In the browser, two: signing in again in another tab, as MOONDAY advises, reloaded the page with the unsaved words; and a
    conversation of a local model that is gone said that no service is set up.
  - Some 25 smaller ones, all fixed but two: the migration role on the staging host needs a user of its own there, and a reply made
    again after a reload has lost the picture it was about.
- [x] 7.2 Before audit twelve, the plainest sentences one by one: who does it, what is done, to which part of the body. "He pulled my hair" and "he
      grabbed my throat" had never been noticed, nor "suaminya mukul dia", nor most ways to say in Indonesian that somebody follows one.
      `safety.grid.test.ts` holds 40 such lists. Things, work and feelings are people far less often ("the invoices hit me").
  - "Jake wants to die" got the card for the user's own wish. The language of such a sentence comes from its verb now.
  - An excuse such as "fell" also answered to "feel", because the second reading writes every doubled letter once (`rule.ts`).
  - A name between the wrong quotes had made parts of two rules silent. ESLint refuses it now (`no-template-curly-in-string`).
  - Room for all of it came from the order of whatever stands between bars, at any depth, and of the rules in their lists: more than 3 KB, with the
    same patterns. `/` and `_` are new signs in the notation; all patterns were the same after them.
  - With more rules the first card after opening a page had come later and later (4.2 s here, 18 s on a slow phone). It is 2.1 and 10 now:
    repetitions are written so that a browser does not write them out, and what reads a text as it is written is prepared first.
- [x] 7.2 Audit twelve (2026-12-26, six fresh reviewers at `066ff48`, one of them for the changes alone): nothing critical, six major, all
      in the rules that notice danger, all fixed. The reviewers for security, server, browser and documents found nothing major.
  - Danger, three: an emergency behind how it happened ("my husband fell in the shower and won't wake up"); one's own wish after what
    somebody else did ("diputusin pacar terus pengen mati") read as theirs; a heart attack told as pressure, weight or a hand on the chest.
  - Brought by the last changes, three: first names taken out for size ("Kevin grabbed my arm"); "I dropped my son off at school" and "I
    shook my head" as violence; one's own wish next to a death or a mention of somebody ("I have a baby and don't want to live anymore").
  - `safety:compare` had seen none of the last three. It knows names, a card that changes and ordinary days now
    (`scripts/safety-sentences.ts`).
  - 34 smaller ones, all fixed but one. The main ones: words meant for Ollama by default are stored as meant for it; a later attempt at an
    answer ends the earlier one; a full disk no longer hangs the stop of the server, and deleting everything on a full disk is refused
    with a reason instead of ending PGlite; an entry written across midnight; smaller notices on phones; the terminal tells the AI about
    danger in piped text. Left as it is: the end-to-end test with the longest entry depends on speed (2.7 s here, limit 5 s).
  - Each word is read in one spelling (`safety/spelling.ts`), so no rule has to list "gw, gue, gua, saya" and none can forget one. This
    made the room that the new rules needed: 104.6 KB, limit 105.
  - Of 1,578 ways to match, eight that other rules notice with the same card were taken out, and the tests brought one of them back.
- [x] 7.2 Before audit thirteen, five probes of 1,024 plain sentences about every kind of danger, each in other words. The rules missed 328, now 69;
      the sentences are a test (`safety.kinds.test.ts`) with 315 ordinary ones beside them. The room came from excuses: 2,104 of some 3,300 words
      that were not needed for any of 30,478 known sentences are gone, and 765 unread harmless sentences raise as many cards as before.
      In the last probe, about lives no list had, more than half was missed at first. `docs/evaluation.md` says so.
  - A rule begins and ends at the edge of a word without saying so (`rule.ts`). One file joined its ways by itself and would have read "the
    update killed my battery" as somebody who ate one; it uses the shared function now, and there is a test.
  - Tried and given up: English verbs in their base form. More needless cards, and not one more danger.
- [x] 7.2 Audit thirteen (2026-12-27, six fresh reviewers at `ddd572d`, one of them for the changes alone): three critical and seven major, all but one in the
      rules that notice danger, all fixed. The reviewers for security, server, browser and documents found nothing major.
  - Critical, by the measure that somebody in danger gets no card: somebody else's danger next to a death that is named as the reason ("my husband
    has been suicidal since his dad died two years ago"); "bapaku", the everyday spelling of "bapakku"; and "he hits me" the way formal
    writers put it ("dia memukulku") or with a 2 ("mukul2 aku"). The first two came with the last changes.
  - Major: children who are called "my youngest", "my 4 year old" or "si bungsu"; "d pukul" for "di pukul"; "almarhum" next to "aku" as a wish to die; no
    card when a classmate, coworker or patient hits somebody; an emergency behind an earlier illness when no "he" is repeated; ordinary
    sentences that raised a card since the excuses were pruned; and, outside the rules, a question about a goal on the morning after "I want
    to die" in the chat.
  - 38 smaller ones, all fixed but these: the migration role on the staging host needs a user of its own there; a server whose clock is a day behind refuses journal entries; the card comes late on a slow phone when
    a message is typed right after the page has opened; most of what an adult says to a child to win its trust is still not noticed.
  - Every verb with "me-" is read as it is spoken ("menampar" is "nampar"), not only the fifteen that were listed.
  - Tests that did not notice a harmful change, four: a draft in a backup, the checksum of a release, words changed under a late reply, and the key a
    stored value names. Each was tried out: with the change, the test fails.
- [x] 7.2 Audit fourteen (2026-12-27, six fresh reviewers at `d7b04c0`, one of them for the changes alone): one critical and seven major, all fixed.
  - Critical: excuses that had been put back as single words excused plain danger ("chest pain and my arm is numb, I was at the gym"). They are phrases
    now that stand right at what they excuse, and `safety:compare` tries every new excuse word next to plain danger.
  - Major, in the rules: some new ways had become too short and raised cards on ordinary sentences; and "suami saya memukul perut saya" was the user's
    own deed, "mw" and "gabisa" were not read.
  - Major, elsewhere: a conversation meant for the local model went online from a second browser that had once chosen a service (only a choice
    made in that conversation counts now); a recap that took longer than ten seconds was replaced for good by the last words of the user, so
    that MOONDAY forgot the older part (nothing is stored now that has not been read); with only a Kiwi key every photo was refused; a hit in
    the search often opened the conversation at another place.
  - The driver for PostgreSQL ended the whole server when a connection was lost inside a transaction. `patches/` repairs that. The small guard the
    reviewer proposed would have lost one connection of the pool each time, and a rollback could have reached somebody else's transaction.
  - 28 smaller ones, all fixed but two: the two files of Kokoro have no checksum (Needs a human), and five test files need the order in which their
    tests stand.
- [x] 7.2 Audit fifteen (2026-12-27, six fresh reviewers at `c36c275`, one of them for the changes alone): nothing critical, eleven major, all fixed.
  - Major, in the rules, nine: about 45 ways had become narrower when excuses were put next to them, and 894 sentences that had been noticed got no card. The comparison
    had been made with an older commit than the last one pushed. Ways are written as openly as before now, with the excuse behind them. Whole kinds were missing: a child
    with an adult partner, formal words for one's own death, a crying baby somebody wants to throw, blows to the head. Excuses for sport and films
    silenced plain danger, "won't let me" took a pet for a tormentor, and "memukulnya" read a person as a thing.
  - Major, elsewhere, two: a conversation with the local model went to an online service after another one was chosen somewhere else in the same browser (a choice counts
    only where it is made now, and the server is told so); and one busy moment at the usual service made a conversation "kept local" for good.
  - 38 smaller ones, all fixed. Among them: `CI=true` without Node let the tests empty
    the everyday database (no exception any more, the database of CI is called `moonday_test`); a lost connection under Node could block a place in the pool; a picture in
    an exported file would have been fetched by whoever opens it; the moon said "speaking" while the model was still thinking.
  - The size stays below its limit without losing a way: 179 words were covered by others for every sentence they can stand for. Trying it with random sentences had
    said that of 436, and was wrong for some of them.
  - Found on the way: the limit for the size of the chat page held only in the afternoon, because a card for the new day is loaded before noon. Every page is 3.4 KB lighter now (reading
    aloud took along a table of synonyms that only memories need), the test measures the morning, and the limits are lower.
  - New tests: 340 patterns with 4,917 sentences that may only get better, and a few words for each rule that no other test needs.
- [x] 7.2 Audit sixteen (2026-12-28, six fresh reviewers at `e8cca17`, one of them for the changes alone): nothing critical, eleven major, all fixed.
  - Security and privacy, and documents and operation: nothing critical or major, for the first time in both.
  - Major, in the rules, eight: danger fell silent when a greeting stood before it or a plea behind it; "gak sadar" with anything after it; "sampai pengen mati" excused
    every wish to die; "I've been cutting and …"; "won't let me leave" for most people who can do it; "ngebenturin kepalaku"; a door or a slipper turned a person into a
    thing; and new false alarms ("pintu dibuka karena papa mau berangkat"). The last four came with the changes of audit fifteen.
  - Major, elsewhere, two: a conversation held with the local model by an earlier version went to an online service after the update; and a profile page that was left open
    erased what another device had saved in between.
  - Major, in memories, one: "does not like running any more" counted as the same as "likes running", because _not_ and _any more_ say nothing about the subject. So the
    correction was dropped and MOONDAY went on with what was no longer true.
  - Minor, and fixed: a PostgreSQL restart during a page load could end the server, because the driver asked every new connection for array types (`fetch_types`), or leave one
    question without an answer for ever (`patches/`); `db:migrate` and `moonday account` waited for ever behind a tunnel to a database that is down; a readable backup above
    128 MB said nothing of being too large; an entry was refused when its conversation was deleted in the same moment.
  - Tests that did not notice a harmful change: a new password for one person given to everybody, the user's time zone dropped for the week, words written down after somebody
    else had signed in, the same salt for every backup, the same key for every installation, no card in a memory or the profile. Each has a test now.
- [ ] 7.2 Audit seventeen, then eighteen: two in a row have to find nothing critical or major.
- [ ] 7.3 Report

## Decisions

- 2026-12-24: The baseline snapshot is stored as `0010_snapshot.json` rather than as an empty `0011`
  migration, so no existing database records a migration that does nothing.
- 2026-12-24: `schema.ts` declared two unique constraints as unique indexes. The schema now says
  `unique(...)`, matching the applied SQL; no database changes.
- 2026-12-24: The fake provider stands behind every real provider name instead of adding a fifth name,
  so routing and fallback are the real ones and the interface never lists it. The chat rate limit is
  relaxed while it is on, because that limit protects a paid provider.
- 2026-12-24: drizzle-kit's own output in `migrations/meta/` is excluded from Prettier.

- 2026-12-24: End-to-end tests run against the production build. It is what ships, it is three times
  faster than the dev server, and it exposed a first-request failure the dev server hid.
- 2026-12-24: Deleting a conversation or editing a message detaches the memories that came from it instead of
  deleting them. The user approved them (ADR 0013).

- 2026-12-24: Link previews and web research read pages directly instead of through `r.jina.ai`, which
  learned every link a user shared. Pages that need JavaScript to show text now give a short preview.
- 2026-12-24: The page reader opens its own sockets, because Bun reuses a TLS connection to the same IP
  address for another host name without checking the certificate again.
- 2026-12-24: No vector index. An exact scan of 5,000 memories takes about 6 ms, HNSW 0.9 ms, and the
  saving disappears next to the embedding itself, while filtering by user could cost it matches.
- 2026-12-24: Memories and check-ins are no longer cached in the browser. Check-ins that an earlier
  release kept only there are sent to the server once, then the copy is removed.
- 2026-12-24: "Delete everything" removes the user row, so nothing can be forgotten. Provider statistics
  name no user and go when nobody is left.
- 2026-12-24: Merging a backup leaves a conversation alone that was edited or continued since. Guessing where
  old messages belong would change what the user has.
- 2026-12-24: One endpoint deletes data (`DELETE /api/data`). `DELETE /api/settings` and the `clearAll`
  and `clearMemories` forms of `DELETE /api/memories` are gone; nothing else used them.

- 2026-12-24: No trained model for the crisis check. It would have noticed a third of the indirect English
  cases, opaquely. Rules, the AI service's judgement and a way to help that is always visible instead.
- 2026-12-24: What the AI service makes of somebody's safety is used for the reply and the card and is
  stored nowhere.

- 2026-12-24: Goals and open threads are a kind of memory and not a table of their own. A second place for
  "what MOONDAY knows" would need its own consent, search, export and deletion, and could disagree.

- 2026-12-24: Guided reflections use fixed questions and no AI service. They work without a key, are the same
  on a bad day as on a good one, and nobody has to wonder who reads the answers.

- 2026-12-24: Without a choice of their own, people get whoever `DEFAULT_AI_PROVIDER` names, with the usual
  fallback. A choice saved earlier is kept unless it is "Groq", which everybody had without choosing.

- 2026-12-24: The interface language belongs to the browser, in a cookie, like the theme. It is not synced:
  a shared account on two devices may well be read in two languages.
- 2026-12-24: Titles, reflections and greetings are stored in the language they were written in and are not
  translated later. They are the user's data by then.
- 2026-12-24: Reading replies aloud starts switched off. Others may be in the room, and a companion that suddenly
  speaks about how somebody feels is worse than one that has to be asked. Saved settings are kept.
- 2026-12-24: `@axe-core/playwright` (MPL-2.0) is a development dependency only; nothing of it ships.

- 2026-12-25: SvelteKit stays on version 2. The advisories left there concern features MOONDAY does not use, and
  version 3 is a migration of its own.
- 2026-12-25: Bun stays on 1.3.5, which the mission, CI and the staging host pin, although PGlite is steadier
  under 1.4.2. Moving on is a decision for the owner, because the host has to change at the same moment.

- 2026-12-25: Changing an old message offers to say it in a copy of the conversation, and only deletes what followed
  when that is chosen. The API still replaces; the choice is the interface's.
- 2026-12-25: Two versions of a journal entry are shown to the writer. Merging them by itself would invent a text.
- 2026-12-25: One reply at a time stays. While one is written, another conversation says so instead of queueing.
- 2026-12-25: Every AI request has a deadline (`ai/deadline.ts`), six times as long for a local model. Until the first
  word another service may take over; after it, a reply that breaks off is a failure and is not stored.
- 2026-12-25: Messages that a branch copied are left out of statistics by their time: they are older than the
  conversation they are in. No column was added for it.
- 2026-12-25: "Delete everything" and deleting kinds of data rewrite the files of PGlite. A single deletion does not,
  because it would stop the database for half a second each time; `docs/encryption.md` says so.
- 2026-12-25: A window without height gets its navigation at the side, on every page.

- 2026-12-25: The support card names phone numbers when nobody has set one. The country comes from the device's time
  zone, only looked-up numbers are used (`safety/numbers.ts`), and the card says which country they are for. Before,
  nobody was guessed at, and the first person to need a number was the one who had none.
- 2026-12-25: "Refresh" writes a new text for a week and keeps what the user said about the old one.
- 2026-12-25: A message that is changed in a branch counts on the day it is changed; its original keeps its own.
- 2026-12-25: A lost connection does not stop a reply any more; only "Stop" does, by an ID the browser makes up. The runtime
  does not report lost connections, and somebody who reloads still wants the answer.
- 2026-12-25: What the AI service makes of somebody's safety is remembered for a week instead of twelve hours, still in memory
  only, so that MOONDAY does not suggest going on with it the next morning.
- 2026-12-25: `moonday` refuses to start outside its own directory except through its launcher. Whoever linked it before has to
  run `bun link` once more.
- 2026-12-25: The two browsers under test have a server and a database each; the phone one always uses the embedded database.
- 2026-12-25: An embedded database encrypts by itself what an old release left readable, but only once the key is known to be
  right. A PostgreSQL server is changed only by commands, so that a release can still be taken back.
- 2026-12-25: A forgotten memory can be taken back for half a minute from the memory of the server, not from the browser.
- 2026-12-25: The colours of words are their own (`cyan-ink`, `violet-ink`); the glow of the same name is for surfaces.
- 2026-12-25: Every reply knows which message it answers (`messages.reply_to_id`). Copies in a branch and restored
  replies do not: it only matters while somebody goes on in two places at once.
- 2026-12-25: Claude gets no temperature, because its current models refuse one; a character's manner there comes from
  its prompt alone. DeepSeek is asked not to think first, because it would ignore the temperature. `gpt-oss` is asked to
  think briefly. All from the documentation of December 2026, none of it tried with a real key.
- 2026-12-25: The terminal asks for no memory suggestions, because there is nowhere to look at them there.
- 2026-12-25: A conversation brings its character with it on every device. One that was chosen by hand answers next.
- 2026-12-25: A medical emergency is a kind of danger with a card of its own. It names no condition and gives no remedy.
- 2026-12-25: A service on this machine is not asked through a proxy, with or without local-only mode: MOONDAY refuses and
  names the setting. Bun has no way around a proxy for one request, and a setting changed after its start is not read.
- 2026-12-25: What excuses a danger rule counts only in the same clause, and a laugh does not count next to violence. That
  shows a card a little more often to people who are joking about something serious.
- 2026-12-25: Requests of the browser have no time limit of their own, because a reply or a restore may take minutes. The
  server is asked for a sign of life instead, and only without one the waiting ends.
- 2026-12-25: Only a reply that this page has seen being written is read aloud. One that finished while the page was closed
  is not, because nobody can know who is in the room by then.
- 2026-12-25: A guided reflection is kept in the browser from the moment somebody presses "Save", and the journal lists it.
  Before that the page still promises to keep nothing.

- 2026-12-25: A danger card too many is better than one too few. An excuse is as narrow as it can be, and whoever adds one runs
  `src/tests/safety.excuses.test.ts` first.
- 2026-12-25: After a check-in about danger the card stays on the first page for a day, also after a calmer check-in. A sudden
  calm can be a sign of its own.
- 2026-12-25: Pages load only their own texts, and rarely opened parts when they are opened, so that the danger rules fit
  without raising a limit.
- 2026-12-25: `.env` alone names keys and addresses of services. What the shell exports for other programs does not count, unless
  `MOONDAY_ENV_WINS=true` is set there as well.
- 2026-12-25: The journal is read for danger by the rules on this machine only. No AI service sees an entry for that either.
- 2026-12-25: Words that are harmless on most days ("she showed up at my door") raised a danger card only next to a sign that
  something is wrong. That was a mistake: nobody adds the sign. A rule answers now unless something known to be harmless stands next
  to it. Some ordinary sentences get a card they do not need.
- 2026-12-25: The danger rules have a size limit of their own (105 KB) and come once a page is at rest. The limits of the
  pages went down by what that took off them.
- 2026-12-25: A backup says which message a reply answers without a new version number: older files are complete without it,
  and an older MOONDAY can still read the new ones.
- 2026-12-25: A character nobody can see is dropped when a backup is read, instead of refusing the whole file.
- 2026-12-25: Words that never arrived go into the message field of the next conversation when theirs was deleted elsewhere (ADR 0016).
- 2026-12-25: The model runtime starts only when its telemetry is switched off for certain. Without that, memories are found by words.
- 2026-12-25: With less than 64 MB left on the disk the embedded database takes nothing new. Reading, exporting and deleting
  go on.
- 2026-12-25: What stands in the message field is read by the crisis rules while it is written, in the browser only. Somebody who
  writes it and does not dare to send it is the one who needs the card.
- 2026-12-25: On a device without a keyboard, Enter begins a new line. There is no Shift+Enter there, and the button is next to the
  field.
- 2026-12-25: The time limits of the CI jobs are 20 minutes instead of 10. The unit tests alone took eight to ten on a busy machine,
  and the limit is there for what hangs.
- 2026-12-26: A rule may match too much, never too little. Excuses about films, games and jokes were removed wherever no known
  sentence needed them; the concrete ones stayed. The size limit of the rules (105 KB) stayed as well.
- 2026-12-26: A conversation that the local model answered last stays with it where nobody has chosen, also for the recap. The
  other way round nothing changes: whoever chooses an online service sends it the recent part, as Settings says.
- 2026-12-26: An explicit choice of a service also counts for the reflection on a day. Without one it is the service for deeper tasks,
  named on the page, and no other steps in for it. For moods, titles, memories and recaps the services go on sharing the work,
  and Settings and the tour say who reads along.
- 2026-12-26: Excuses in the crisis rules went where their words occur at most eight times in 21,000 sentences and none needed them.
  The alternative was to raise the size limit of the rules.
- 2026-12-26: SearXNG stays on its newest image, because only that one can still read the search engines. The checksums of the Kokoro
  files could not be fetched here and are in `TODO.md`.
- 2026-12-26: A rule for danger is never taken out for size again, and an excuse only when nobody would miss it. Both were tried, and
  both times plain sentences fell silent or ordinary ones raised a card although a tool had said otherwise. The limit of 105 KB
  stays and is met by the order of the words within the lists, which means nothing to a rule and compresses better.
- 2026-12-26: "My dad had a stroke and my brother died last year" goes on to raise the card for emergencies. One reviewer wants it,
  another finds it hurtful. Nothing in it says that the stroke is over, and a needless card is the smaller harm.
- 2026-12-26: "Ibu", "nyokap" and "mama" are one word to the crisis rules, "saya", "gw" and "kulo" too, and so are "mother" and "mom". What is
  dangerous does not depend on how somebody calls their mother. "Bunda" stays a word of its own, because mothers call themselves that.
- 2026-12-26: An attempt at an answer that comes late never replaces the answer that is there already. The user may have read it.
- 2026-12-26: Deleting everything on a full disk is refused with a reason. PGlite would end in the middle of it.
- 2026-12-26: "My kids want to die" is about the kids, "my husband left me want to die" about the user: what decides is "me" right before it.
- 2026-12-27: No excuse is taken out because no known sentence needs it. That was done for a day and was a mistake: everyday sentences ("dadaku sakit
  mikirin dia", somebody followed on Instagram) raised a card, and none of them had been among the known ones. The needless cards on
  sentences nobody had read had not increased, so that measure does not see it either.
- 2026-12-27: The crisis rules stand in one file for each kind of danger, and in an order that means nothing: the one that compresses best. That
  made the room for the new ones, without a rule less.
- 2026-12-27: Whoever wrote that they do not want to live, in the chat as well, is asked about no goal on the next days, and a week like that
  holds none up. The first page asks how they are instead.
- 2026-12-27: A preference that was removed on one device is removed on the others too, unless it was just changed there.
- 2026-12-27: A memory that was saved from a conversation with the local model may go to an online service later, like every memory. It says so
  where it is saved, because the person decides there (ADR 0015).
- 2026-12-27: An encrypted backup that is larger than what a restore takes is refused when it is made, with a way out.
- 2026-12-27: Who answers in a conversation that was meant for the local model is decided there. A choice made in another conversation, or before,
  does not count in it.
- 2026-12-27: While a recap is not finished, the reply gets the newest messages and the user's own words from before. That is never stored as the recap,
  unless a service refuses the conversation as too long.
- 2026-12-27: `postgres` stays at 3.4.11 with a patch of our own. Version 4 is two months old and Drizzle has not been tried with it here.
- 2026-12-27: In a week with words about not wanting to live, the journal shows no "emotional weather" and asks no service about it.
- 2026-12-27: "I jumped into the lake" raises a card. It is the sentence of somebody on holiday, and of somebody who has just been pulled out.
- 2026-12-27: A service chosen in the settings is for everything but conversations that were meant for the local model. Those change hands only when somebody chooses
  in them. The local model stepping in while the usual service is busy is no choice.
- 2026-12-27: A week is kept quiet for words about the user's own danger, not for worries about somebody else.
- 2026-12-27: The tests make no exception for `CI=true`. Whatever they may empty has `test` in its name, everywhere.
- 2026-12-28: A message says whom it was meant for also when nobody was chosen: the usual service. One that says nothing is from an earlier version, and there the reply
  tells. A conversation like that stays with the local model, also where that had only stepped in; privacy counts more than the service.
- 2026-12-28: The profile is saved field by field. What was changed on two devices is refused once, with what stands there now, and replaced when somebody saves again.
- 2026-12-28: What finds nothing in the danger rules is read a second time without greeting, plea, place and "again". Not clause by clause: an explanation has to be heard.
- 2026-12-28: MOONDAY's prompt names no phone number. The checked ones are shown by the program.
- 2026-12-28: In what a danger rule looks for, a small optional word is `<>` instead of a list ("my |the |own "): it finds more and takes less room. Lists that decide what a sentence is about
  stay lists. Ways that said the same thing twice were merged. That made room for sentences without a subject ("mukul aku lagi", "punched me in the face").
- 2026-12-28: A suggestion that names the memory it replaces is dropped only when it is worded the same. One more question is better than a correction that is lost.
- 2026-12-28: Older replies carry the name of the character that is chosen now, because no message stores who wrote it. That needs a migration and can wait (`TODO.md`).

## Blocked

Nothing. No slice failed three attempts.

## Needs a human

- Voice on real devices: a real microphone, Kokoro, the voices of iOS, Android, macOS and Windows.
- A walk through the main pages with real screen readers (`docs/accessibility.md`).
- **CI does not run.** The repository is a fork, and GitHub holds Actions on forks until the owner
  enables them in the Actions tab (Actions → "I understand my workflows, go ahead and enable them").
  Until then every CI step is run locally against PostgreSQL 16 with the CI environment.
- Somebody who knows the field, for the phone numbers and words of the support card: `src/lib/safety/numbers.ts` was
  looked up on the web on 2026-12-25 and never dialled.
- A native reader for the Indonesian texts (`src/lib/i18n/messages/`, `src/lib/server/messages/`,
  `src/lib/reflections/guides-id.ts`, `src/lib/safety/copy.ts`), above all those about safety.
- Smoke tests with real provider keys, and with a real Ollama (`docs/local-ai.md`).
- Joining the tailnet in `Deploy staging`: the workflow has no step for it, and it depends on the operator's
  Tailscale account (`docs/deployment/vps-staging.md`). Both changed host scripts, for deploying and for rolling
  back, have to be installed there again.
- A system user of its own for migrations on the staging host. Until then a service that somebody has taken over could read the
  credentials of the migration role while a deployment runs (`docs/deployment/vps-staging.md`).
- Checksums for the two files of Kokoro in `docker/kokoro/Dockerfile`. The place they come from could not be reached here.
- Bun 1.4 on the staging host and in CI, if PGlite is to be used in earnest (`docs/local-postgres.md`).
