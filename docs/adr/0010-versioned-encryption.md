# 0010: Encrypt all personal free text with versioned, rotatable values

- Status: Accepted
- Date: 2026-12-24

## Context

Only message and memory content was encrypted. Titles, summaries, mood notes, reflections and profile
text were readable in the database and in every backup. Ciphertext did not say which key it needed, so a
key could never be changed, and a wrong key showed up as scattered failures while new data was written
under it.

## Decision

Every column that can hold personal free text uses the `encryptedText` column type. A value is
`v2.<key id>.<iv>:<tag>:<data>`, AES-256-GCM with the header as additional authenticated data. The key ID
is a short hash of the key. Values from earlier releases, encrypted or readable, can still be read.

`ENCRYPTION_KEY_PREVIOUS` is accepted for reading. `bun run db:encrypt` moves everything to the current
key and format: idempotent, resumable, and safe while the application runs, because each value is
replaced only if it is unchanged.

`ENCRYPTION_KEY` is required. The server does not start without one, or with one that cannot read the data
already present.

Emotion labels, scores, types and times stay readable because trends and ranking need them in SQL.
Embeddings stay readable because pgvector needs them; the documentation says what they can reveal.

## Consequences

- Encrypted columns cannot be filtered, sorted or searched in SQL. Search has to work on decrypted values
  in the application.
- The schema did not change, because the values are still `text`. Release 0010 and older cannot read v2
  values, so going back to such a release means restoring a backup.
- Losing the key loses the data. Setup and documentation say so where the key is created.
