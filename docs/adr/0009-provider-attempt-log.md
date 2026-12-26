# 0009: Record every provider attempt in the router, without content

- Status: Accepted
- Date: 2026-12-24

## Context

`ai_provider_logs` got a row only when a chat reply or a title was complete. Failures, fallbacks,
cancelled replies and every other task left no trace, so neither reliability nor the effect of the
routing policy could be measured. The row was written in the same transaction as the reply, which tied
bookkeeping to user data.

## Decision

`AIRouter` reports each request to each provider exactly once: provider, model, task, outcome (`ok`,
`error`, `cancelled`), error category, latency, time to first token, token counts, and the provider that
failed just before it. The shared router stores that in `ai_provider_logs`, after the fact and on its own.
A failed insert is logged and ignored.

A row holds no prompt, reply or provider message, and names no user or conversation. Rows older than 90
days are deleted.

This replaces the statement in ADR 0005 and 0006 that a reply and its provider log commit together. The
rule that matters to the user is unchanged: a partial reply is never stored.

## Consequences

- `bun run db:report` shows answer rate, median and p95 latency, first token, error categories and the
  share of requests answered as a fallback.
- A crash between storing a reply and logging the attempt loses that log row, which is acceptable for
  statistics.
- Deleting one person's data does not touch these rows, because nothing in them belongs to anybody. Once nobody is left, they go
  as well.
