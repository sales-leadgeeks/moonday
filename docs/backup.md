# Backups

MOONDAY can put everything you own into one file and read it back in, on this or another installation:
conversations, messages with their ratings, memories, check-ins, daily and weekly reflections, your profile
and the check-in preferences. Appearance, voice and AI settings belong to the browser and are not included.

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
curl -OJ "http://localhost:3000/api/export?format=json"
```

## Restore one

Choose the file on the **Privacy** page, then one of:

- **Add what is missing.** Nothing you have now changes. An item that is already there is kept as it is,
  and so is your own reflection for a day or week that the backup also has. A conversation gets back
  messages it has lost, unless you have edited or continued it since; then it stays as it is.
- **Replace everything.** Your current data is removed and you end up with the backup.

The preview shows what will be added, kept and removed. Restoring does exactly that, or nothing at all if
anything goes wrong. Files up to 64 MB are accepted. Backups from older versions stay readable; a backup
from a newer version asks you to update first.

## Database backups

For an installation on PostgreSQL, a regular `pg_dump` covers what this file does not: characters and
provider statistics. A dump only opens with the `ENCRYPTION_KEY` it was written under. See
[encryption.md](encryption.md).
