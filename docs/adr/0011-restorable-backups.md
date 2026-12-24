# 0011: One versioned backup format, restored completely or not at all

- Status: Accepted
- Date: 2026-12-24

## Context

The JSON export could be downloaded but not read back in, and it left out message ratings, memory sources,
the communication style and which character a conversation used. A database dump is tied to one
installation, its key and its migrations. People need a copy that outlives all three.

## Decision

The JSON export is the backup. `src/lib/server/backup/format.ts` defines it with Zod and a version number,
which goes up whenever something is added or changes meaning. Older versions are upgraded on reading; newer
ones are refused. User IDs, embeddings and provider logs are not part of it, nor are the built-in characters,
which are code. A user's own characters are, since version 3.

A restore is one database transaction. `merge` adds what is missing and changes nothing that is there.
`replace` removes the user's data first. The preview does the same work and rolls it back, so its numbers
cannot differ from the restore. IDs are kept, unless they belong to another user; then the item gets a new
one, without saying so to either. That ID is worked out from the user and the old ID, so merging the same
backup again finds what is already there.

An encrypted backup is the same file under a passphrase (scrypt, AES-256-GCM), not under `ENCRYPTION_KEY`,
so it can be opened on another machine. The passphrase only ever travels in a request body and is never
stored or logged.

A backup is untrusted input: size, shape, lengths, repeated IDs and key-derivation cost are checked, and a
message cannot claim the `system` role.

## Consequences

- Every new table or column with user data has to be added to the format, to the collector and to the
  restore. A test fails when a column of an exported table is missing.
- Restored memories get new embeddings in the background; until then, recall for them is lexical.
- A forgotten passphrase makes the backup useless. The interface says so where the passphrase is chosen.
- Values this installation could not decrypt are in the file as `[could not decrypt]`, and are counted.
