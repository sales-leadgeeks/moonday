# Encryption

MOONDAY encrypts personal text in the application, with AES-256-GCM, before it reaches the database.
Someone who gets only the database, or only a database backup, cannot read it.

## What is encrypted

| Encrypted                                                | Not encrypted                                         |
| -------------------------------------------------------- | ----------------------------------------------------- |
| Messages                                                 | Who wrote a message (you or MOONDAY), and when        |
| Conversation titles and summaries                        | Emotion labels, mood scores, energy and stress levels |
| Memory titles and content                                | Memory type, importance and confidence                |
| Journal entries, and which patterns were not you         | Days and kinds of journal entries                     |
| Characters you made                                      | Their traits, from 1 to 10                            |
| Notes on check-ins                                       | The numeric vectors used to find related memories     |
| Daily and weekly reflections, including your corrections | Ratings of replies, without their text                |
| Your name, bio and occupation                            | Settings and communication preferences                |
| Passwords, as a hash that cannot be turned back          | The names people sign in with                         |

The database needs the right-hand column to draw trends and find related memories. A memory's vector does
not contain its words, but it can hint at the subject, so treat the database as private all the same.

The key is not stored in the database. It protects nothing against someone who can read both the database
and the `.env` file, or who can use the running application.

## The key

`bun run setup` writes a random `ENCRYPTION_KEY` to `.env`. It is exactly 32 characters long.

**Keep a copy somewhere other than this machine and other than your database backup.** Without the key,
nothing in the left-hand column can be recovered, by anyone.

The server does not start without a key, and it does not start with a key that cannot read the data that
is already there. That prevents two keys from being mixed in one database by accident.

## Encrypting data from earlier releases

Releases before 2026-12-24 encrypted only messages and memory content. With the embedded database MOONDAY encrypts the
rest by itself, in the background after it starts, and goes on at the next start if it was interrupted. It does so only
once it is sure that the key belongs to the data. A PostgreSQL server is changed only by commands, so that a new release
can be taken back first; the log says when there is something to do. To do it by hand, or to look:

```sh
bun run db:encrypt -- --check   # counts what is not up to date; changes no text
bun run db:encrypt
```

An embedded database is brought up to the installed version first, also by `--check`.

It can be stopped at any time and run again; it continues where it was. With PGlite, stop the application
first, because only one process can open the data directory. With PostgreSQL it can run alongside.

An embedded database is then written again, so that the readable text is gone from its files as well. A PostgreSQL server
keeps old values until their place is needed: `VACUUM FULL`, by the owner of the tables, removes them at once.

## Changing the key

1. Back up the database.
2. In `.env`, move the current key to `ENCRYPTION_KEY_PREVIOUS` and put a new one in `ENCRYPTION_KEY`. To
   generate one: `openssl rand -base64 24`.
3. Restart MOONDAY. New data uses the new key; old data stays readable.
4. Run `bun run db:encrypt`. With the embedded database, stop MOONDAY for that: only one program can have it open.
5. When `bun run db:encrypt -- --check` reports that everything is up to date, remove
   `ENCRYPTION_KEY_PREVIOUS` and restart.

Older backups still need the old key. Keep it as long as you keep them.

## What remains after something was deleted

A database marks a deleted row as free and overwrites it when it needs the place. Until then it can be found in the
files. Texts are encrypted there, but not everything is: labels, scores, times and the vectors used for recall are
readable for whoever has the files.

- **PGlite** (`pglite:<path>`): after "delete everything", after kinds of data were deleted on the privacy page, after a
  person was removed, after a backup replaced everything, and after `db:encrypt`, MOONDAY writes all files again without them and removes the old log, also what earlier releases or a crash left of it. A single deleted memory, entry or conversation
  waits for that, or for its place to be needed. The directory is open to its owner only.
- **PostgreSQL** looks after its own files. `VACUUM FULL` by the owner of the tables does the same at once; the
  write-ahead log and the backups of the server keep the rows for as long as they are kept.
- **Backups**, downloaded or made of the server, are never touched. Delete those you no longer want.

## When something cannot be read

`bun run db:encrypt -- --check` counts values that no configured key opens and exits with an error. They
are left as they are. The usual cause is a changed key: restore the old one as `ENCRYPTION_KEY_PREVIOUS`.
A value that was altered in the database cannot be read with any key.

In the application such a value appears as `[could not decrypt]`; everything around it keeps working. When
the key opens none of the encrypted data at all, MOONDAY and `db:encrypt` stop instead, because going on
would write new data under the wrong key.
