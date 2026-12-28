# Open work

Only what is really left. What was built is in [docs/autonomous/PROGRESS.md](docs/autonomous/PROGRESS.md), the order of
things in [ROADMAP.md](ROADMAP.md).

## Needs a person

- [ ] Smoke tests with real keys of each AI service, and with a real Ollama ([local models](docs/local-ai.md)).
- [ ] Run `bun run eval` with the model in use. The rules alone miss some targets ([evaluation](docs/evaluation.md)).
- [ ] Have the words and phone numbers for people in danger checked by somebody who knows (`src/lib/safety/`).
- [ ] Have the Indonesian texts read by a native reader (`src/lib/i18n/messages/`, `src/lib/server/messages/`).
- [ ] Voice on real devices: microphone, Kokoro, and the voices of iOS, Android, macOS and Windows.
- [ ] The main pages with real screen readers ([accessibility](docs/accessibility.md)).
- [ ] Choose a licence. The repository is public, and without one nobody else may use the code.
- [ ] Turn on GitHub Actions for this fork. Until then, CI has never run.

## Before the staging server is used again

- [ ] A step in `Deploy staging` that joins the tailnet, and the changed scripts for deploying and rolling back installed on the
      host ([runbook](docs/deployment/vps-staging.md)).

- [ ] A system user of its own for migrations on the host, so that the server cannot read the password that may change tables
      ([runbook](docs/deployment/vps-staging.md)).

## Later, when there is a reason

- [ ] Bun 1.4, on the host and in CI at the same time. PGlite is steadier there
      ([local database](docs/local-postgres.md#limits-and-caveats)).
- [ ] Checksums for the two files of Kokoro that `docker/kokoro/Dockerfile` downloads. They could not be fetched where this was
      written.
- [ ] postgres.js 4. Then `patches/` can probably go: `src/tests/db.lost-connection.test.ts` fails without it on 3.4.11.
- [ ] SvelteKit 3, which ends the last advisories of `bun audit`.
- [ ] Store with a reply which character wrote it. Until then older replies carry the name of the one that is chosen now.
