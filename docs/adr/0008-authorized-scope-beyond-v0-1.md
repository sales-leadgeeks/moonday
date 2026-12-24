# 0008: Extend the authorized scope beyond v0.1

- Status: Accepted
- Date: 2026-12-24

## Context

`AGENTS.md` limited work to v0.1, and `PRD.md` described a "current release" without accounts,
local models or restore. The v0.1 definition of done and backlog items P0–P10 are complete. The owner
has decided to take MOONDAY to a finished, hardened product and has authorized the work that requires.

## Decision

The authorized scope now also includes:

- **Reliability:** consistent errors, validation, bounded rate limits, indexes, UI recovery, and
  provider metrics that hold no conversation content.
- **Data ownership:** encryption of all personal free text with key rotation, security headers, import
  and restore, a privacy page, and selective or full deletion.
- **Local accounts:** optional, off by default for loopback use, created only by the owner, with every
  query scoped to one user.
- **Companion intelligence:** an offline evaluation harness, reviewable memory maintenance, goals and
  open threads, tentative insights, guided reflections, custom characters, and local models through
  Ollama with a local-only mode.
- **Experience:** search, a fuller journal, an English and Indonesian interface, WCAG 2.2 AA, offline
  drafts, and terminal parity.
- **Release readiness:** performance budgets, a backup and restore drill, and accurate documents.

These stay out of scope:

- Diagnosis, therapy or medical workflows, and any claim to be conscious, a therapist or a doctor.
- Public characters, marketplace, followers, social feeds, and engagement or streak mechanics.
- Feed scraping, account connections, passive monitoring, autonomous actions in external services, and
  calendar or email integration.
- Billing, OAuth, public sign-up, model training and fine-tuning.
- Native mobile or desktop apps, 3D avatar, wake word, Deepgram and ElevenLabs.
- Making the app publicly reachable.

Every other rule in `AGENTS.md`, `PRD.md` and the earlier ADRs still applies, in particular the product
principles, privacy and safety rules, and "Drizzle, never Prisma".

## Consequences

- Where an older document says "v0.1 only", this ADR wins. Those passages have been updated.
- A feature that adds memory, external data or proactivity still defines consent, retention, deletion
  and failure behavior before it is built, as `ROADMAP.md` requires.
- Accounts change the single-local-user assumption in ADRs 0005–0007. They get their own ADR.
- Work and its evidence are tracked in [`docs/autonomous/PROGRESS.md`](../autonomous/PROGRESS.md).
