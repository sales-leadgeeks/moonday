# Backups

MOONDAY can put everything you own into one file and read it back in, on this or another installation:
conversations, messages with their ratings, memories, check-ins, journal entries, daily and weekly reflections,
your own characters, patterns you dismissed, your profile and the check-in preferences. Appearance, voice and AI
settings belong to the browser and are not included.

## Make one

The **Privacy** page, also linked from Settings and from the side bar.

| Download         | Can be restored | Who can read it                 |
| ---------------- | --------------- | ------------------------------- |
| JSON             | yes             | anyone who has the file         |
| Encrypted backup | yes             | anyone who knows the passphrase |
| Markdown         | no              | anyone who has the file         |

The passphrase needs at least 12 characters. It has nothing to do with `ENCRYPTION_KEY` and is not saved
anywhere, so nobody can recover it.

From a terminal on the same machine:

```sh
curl --fail -OJ "http://localhost:3000/api/export?format=json"
```

That works only where nobody has to sign in; `--fail` keeps an error from being saved as if it were a backup.

## Restore one

Choose the file on the **Privacy** page, then one of:

- **Add what is missing.** Nothing you have now changes. An item that is already there is kept as it is,
  and so is your own reflection for a day or week that the backup also has. A conversation gets back
  messages it has lost, unless you have edited or continued it since; then it stays as it is.
- **Replace everything.** Your current data is removed and you end up with the backup.

The preview shows what will be added, what is here already, and what is removed. It also names what is no longer here as in the
file and would be left alone, such as an entry that was changed since; only "Replace everything" brings that back. Restoring does exactly that, or nothing at all if
anything goes wrong. Files up to 128 MB are accepted; an encrypted
backup that would be larger is refused when it is made, and a readable one is called `…-too-large-to-restore.json`. That takes some 160,000
messages; [copy the database](#database-backups) then. Backups from older versions stay readable; a backup
from a newer version asks you to update first. Releases before 2026-12-24 with the embedded database wrote times in the zone of
the machine without saying which, so times in such a file come back shifted by its distance from UTC. Updating the database
itself corrects them.

## Database backups

A backup of the database also covers what this file does not: accounts and provider statistics. It is only worth
something together with the `ENCRYPTION_KEY` it was written under, and the key must not be kept next to it. See
[encryption.md](encryption.md).

**PGlite.** Stop MOONDAY, then copy the data directory.

```sh
cp -R .pglite/dev ~/moonday-backup-$(date +%Y-%m-%d)
```

Each copy needs a name of its own: `cp -R` into a directory that exists puts the new copy inside the old one. For the same reason
the present directory has to make way when you restore. Stop MOONDAY, then:

```sh
mv .pglite/dev .pglite/dev-before-restore
cp -R ~/moonday-backup-2026-12-24 .pglite/dev
```

**PostgreSQL.** MOONDAY can keep running. The first line reads the address of the database from `.env`.

```sh
set -a; . ./.env; set +a
umask 077
pg_dump --format=custom --file=moonday.dump "$DATABASE_URL"
```

`umask 077` keeps the file to yourself: dates, scores and labels in it can be read without the key. If others can log in to the
machine, leave the password out of these addresses and put it into
[`~/.pgpass`](https://www.postgresql.org/docs/current/libpq-pgpass.html), because everybody there can see how a program was started.

To restore, create an empty database, load the dump, bring it up to the installed version, and only then point
`DATABASE_URL` at it:

```sh
createdb --maintenance-db="$DATABASE_URL" moonday_restored
pg_restore --exit-on-error --no-owner --no-privileges --dbname=postgres://…/moonday_restored moonday.dump
MIGRATION_DATABASE_URL= DATABASE_URL=postgres://…/moonday_restored bun run db:migrate
```

## Does it work?

A backup nobody has restored is a hope.

**PGlite.** Open the copy instead of your own database. This brings the copy up to the installed version, reads every
encrypted value in it, and says whether your `ENCRYPTION_KEY` opens them:

```sh
DATABASE_URL="pglite:$HOME/moonday-backup-2026-12-24" bun run db:encrypt -- --check
```

**PostgreSQL.** This restores a dump of yours into a database that is thrown away again, and says the same. Your own
database is not touched:

```sh
bun run drill -- --dump=moonday.dump
```

Without `--dump`, `bun run drill` does the whole thing with an invented person, on the kind of database
`DATABASE_URL` names: it backs up, loses the database, restores it and compares every row, makes sure that another
key does not open it, and brings the encrypted file of the Privacy page to a second installation with a key of its
own. The CI workflow does this for every change, once GitHub Actions is turned on.
