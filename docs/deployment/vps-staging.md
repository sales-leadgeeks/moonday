# Private VPS staging deployment

This runbook describes the supported remote staging shape for MOONDAY. It is
an operator guide, not a public-production deployment recipe.

The staging environment is deliberately private:

- Ubuntu 24.04 LTS VPS, assumed baseline: 2 vCPU, 4 GB RAM, and 40 GB disk.
- Bun 1.3.5 under systemd, running the app as an unprivileged `moonday` user.
- Tailscale Serve as private ingress to `127.0.0.1:3000`.
- No Tailscale Funnel, public reverse proxy, or public application port.
- A fresh managed PostgreSQL 16 database with pgvector and TLS.
- No production or personal database clone.
- Manual full-SHA GitHub Actions delivery through a protected `staging`
  environment.

By default the application has one local user and asks nobody to sign in. If
more than one person can reach the tailnet address, turn on accounts as
described in [Ask people to sign in](#ask-people-to-sign-in). Accounts are an
additional layer behind the tailnet, not a replacement for it: do not expose
staging to the public internet.

## Topology

```text
operator browser / SSH client
            |
            v
       Tailscale tailnet
            |
            v
Tailscale Serve (private HTTPS; no Funnel)
            |
            v
127.0.0.1:3000  -- systemd -->  Bun 1.3.5 / SvelteKit
                                      |
                                      v
                         managed PostgreSQL + pgvector (TLS)
```

The app process must remain loopback-bound. Tailscale provides private
network reachability; it does not turn terminal or web requests into shell,
filesystem, browser, tool, or device-control permissions.

## Prerequisites

Before bootstrapping the host, an operator should have:

1. An Ubuntu 24.04 LTS VPS with a current security update and an out-of-band
   provider console.
2. Tailscale installed and enrolled with a hostname reserved for staging.
3. A Tailscale ACL that permits only the intended operators and deployment
   identity to reach the host. Use Tailscale SSH or a narrowly scoped SSH
   path; do not open SSH to the public internet.
4. A managed PostgreSQL 16 instance with pgvector available, TLS verification,
   network restrictions to the VPS, automated backups/PITR, and a tested
   restore procedure.
5. Two database roles: a runtime role for application queries and a migration
   role for schema changes. Use separate passwords and connection URLs.
6. A fresh staging database. Never restore a production or personal MOONDAY
   database into this environment for convenience.
7. A protected GitHub Actions environment named `staging`, a manual workflow,
   pinned SSH host keys, and a Tailscale workload identity/ephemeral tag.

## Bootstrap the host

The deployment workstream provides the checked-in service and host wrappers:

- [`deploy/moonday-staging.service`](../../deploy/moonday-staging.service)
- [`deploy/moonday-staging-deploy`](../../deploy/moonday-staging-deploy)
- [`deploy/moonday-staging-rollback`](../../deploy/moonday-staging-rollback)
- [`deploy/moonday-staging.sudoers`](../../deploy/moonday-staging.sudoers)
- [`.github/workflows/deploy-staging.yml`](../../.github/workflows/deploy-staging.yml)

Install and verify the pinned runtime before installing the service. Use the
official Bun distribution method, verify its checksum where provided, and
install the binary at the path expected by the unit (normally
`/usr/local/bin/bun`). Do not substitute an unpinned latest runtime:

```sh
/usr/local/bin/bun --version
# Required: 1.3.5
```

Create dedicated accounts and directories. Keep the `current` path available
for the deployment wrapper to create as a symlink; do not make it a writable
directory owned by the service user.

```sh
sudo useradd --system --home /nonexistent --shell /usr/sbin/nologin moonday
# scp needs a remote command subsystem; keep this account unprivileged and
# restrict its SSH key in authorized_keys, while sudoers below limits its only
# privileged action to the reviewed deployment wrapper.
sudo useradd --system --home /var/lib/moonday-deploy --shell /bin/bash moonday-deploy

sudo install -d -o root -g root -m 0755 /opt/moonday
sudo install -d -o root -g moonday -m 0750 /opt/moonday/releases
sudo install -d -o root -g root -m 0755 /etc/moonday
sudo install -d -o root -g root -m 0755 /var/lib/moonday-deploy
sudo install -d -o moonday-deploy -g moonday-deploy -m 0750 /var/lib/moonday-deploy/incoming
sudo install -d -o moonday -g moonday -m 0750 /var/cache/moonday/transformers
```

Put the public half of the workflow's SSH key where only root can change it, with `restrict` in front of it, which turns
off forwarding and terminals:

```sh
sudo install -d -o root -g moonday-deploy -m 0750 /var/lib/moonday-deploy/.ssh
printf 'restrict %s\n' "$(cat moonday-staging.pub)" |
  sudo install -o root -g moonday-deploy -m 0640 /dev/stdin /var/lib/moonday-deploy/.ssh/authorized_keys
```

Install the unit, wrapper, and restricted sudo policy from the checked-out
release or an operator-reviewed copy. Inspect each file before installing it.

```sh
sudo install -o root -g root -m 0644 deploy/moonday-staging.service \
  /etc/systemd/system/moonday-staging.service
sudo install -o root -g root -m 0750 deploy/moonday-staging-deploy \
  /usr/local/sbin/moonday-staging-deploy
sudo install -o root -g root -m 0750 deploy/moonday-staging-rollback \
  /usr/local/sbin/moonday-staging-rollback
sudo install -o root -g root -m 0440 deploy/moonday-staging.sudoers \
  /etc/sudoers.d/moonday-staging
sudo visudo -cf /etc/sudoers.d/moonday-staging
sudo systemctl daemon-reload
sudo systemd-analyze verify /etc/systemd/system/moonday-staging.service
```

The service should have `NoNewPrivileges`, a read-only view of the release
tree, an explicit writable Transformers cache, restart limits, and a graceful
stop timeout. The deploy identity may invoke only the reviewed root wrapper;
it must not receive general root or unrestricted `systemctl` access.

## Network and Tailscale setup

Bind the app to loopback only. Configure the host firewall and cloud firewall
to deny public inbound traffic. Permit only the Tailscale interface and the
minimal administrative path required for bootstrap. Apply the narrower
Tailscale ACL as the primary access control; do not rely on an application
route being secret.

After the service is healthy, configure Tailscale Serve from the host so the
tailnet hostname forwards to `http://127.0.0.1:3000`. Confirm that the URL is
reachable from an authorized tailnet client and not from an unrelated public
network. Do not use Funnel.

The app's `ORIGIN` must be the HTTPS Tailscale URL, for example
`https://moonday-staging.<tailnet>.ts.net`. Do not set it to a public alias.

## Managed PostgreSQL

Provision a new staging database and enable the `vector` extension using the
managed provider's supported procedure. Require TLS certificate and hostname
verification in both connection URLs. Restrict the database network policy to
the staging VPS (and the provider's administrative path), not the public
internet.

Use separate roles:

- The runtime role is stored in `DATABASE_URL` and is read by the app service.
- The migration role is stored in `MIGRATION_DATABASE_URL` and is read only by
  the explicit deployment migration step.
  That step runs as the same system user as the service. While a deployment runs, a service that
  somebody has taken over could therefore read it. A system user of its own for migrations closes
  that; it needs a change on the host (`deploy/`, the sudoers file and the owner of the release).

Tables belong to whoever creates them, which is the migration role. Before the first deployment, connect **as the
migration role** and let the runtime role use whatever that role creates from now on:

```sql
GRANT USAGE ON SCHEMA public TO moonday_runtime;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO moonday_runtime;
-- Only if there are tables already:
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO moonday_runtime;
```

Without that a release is not ready: `/api/health/ready` asks for the right to read and write every table, and the
deployment puts back what ran before.

Apply migrations before the new release becomes current. Migrations must be
backward-compatible with the currently running release so a failed application
restart can roll back the code without reversing the schema.

Enable automated backups or point-in-time recovery before the first deployment.
For every release that changes `src/lib/server/db/migrations/`, create or
identify a backup and record its reference in the workflow input. A backup
reference is an operator assertion that the backup exists; it is not a
substitute for periodically testing a restore.

## Secret and configuration handling

Copy only safe names and placeholders from [`.env.example`](../../.env.example).
The example file is not a staging secret file. Put the runtime environment in
`/etc/moonday/staging.env` and keep it readable only by root and the service
account's group. Put the migration URL in a separate root-readable file used
by the deployment wrapper.

Recommended ownership and modes are:

```sh
sudo chown root:moonday /etc/moonday/staging.env
sudo chmod 0640 /etc/moonday/staging.env
sudo chown root:root /etc/moonday/migration.env
sudo chmod 0600 /etc/moonday/migration.env
```

The deploy account writes only the incoming archive and its adjacent SHA-256
file. The root wrapper copies both to where only root can write, verifies that copy before extracting it, and
removes both files after a successful deployment.

The staging environment must set these values:

| Variable                     | Staging rule                                                             |
| ---------------------------- | ------------------------------------------------------------------------ |
| `APP_ENV`                    | `staging`                                                                |
| `NODE_ENV`                   | `production`                                                             |
| `HOST`                       | `127.0.0.1`                                                              |
| `PORT`                       | Exactly `3000` for the checked-in unit and readiness probe               |
| `ORIGIN`                     | HTTPS Tailscale Serve URL                                                |
| `DATABASE_URL`               | Managed PostgreSQL runtime URL with `sslmode=verify-full`                |
| `MIGRATION_DATABASE_URL`     | Managed PostgreSQL migration URL with TLS; deploy step only              |
| `DEFAULT_AI_PROVIDER`        | Explicit provider selected by the operator, normally `groq`              |
| `DEFAULT_AI_MODEL`           | A valid model for that provider, currently `openai/gpt-oss-20b` for Groq |
| provider API key             | Present only for the selected provider and kept on the VPS               |
| `ENCRYPTION_KEY`             | Exactly 32 bytes; preserve it across releases                            |
| `ENCRYPTION_KEY_PREVIOUS`    | Only during a key rotation; see [Encryption](../encryption.md)           |
| `MOONDAY_REQUIRE_LOGIN`      | Optional; `true` once the owner has a password                           |
| `MOONDAY_RELEASE_SHA`        | Full deployed commit SHA, set by the release process                     |
| `MOONDAY_TRANSFORMERS_CACHE` | Writable cache path, normally `/var/cache/moonday/transformers`          |

Generate an encryption key in a mode-600 temporary file; do not print or
commit it. The command below produces 32 printable bytes from 24 random bytes
of entropy and verifies its length without echoing the value:

```sh
umask 077
key_file="$(mktemp /tmp/moonday-encryption-key.XXXXXX)"
openssl rand -base64 24 | tr -d '\n' > "$key_file"
test "$(wc -c < "$key_file")" -eq 32
printf 'Copy the value from %s into /etc/moonday/staging.env with sudoedit.\n' "$key_file"
```

When the value is in the environment file, and only then, remove the temporary one:

```sh
rm -- "$key_file"
```

Paste the value into the protected VPS environment through the provider's
secret mechanism or a root-only editor. Do not put it in GitHub Actions,
issues, logs, shell history, screenshots, or the repository. Losing it makes
everything written in words unrecoverable, even from a backup.

The GitHub environment may contain only deployment metadata and access
material: the Tailscale workload identity, deploy SSH private key, pinned
`known_hosts`, staging tailnet hostname, and deploy username. It must not
contain `DATABASE_URL`, `MIGRATION_DATABASE_URL`, provider API keys,
`ENCRYPTION_KEY`, cookies, or bearer tokens. The workflow must never print
environment files, command environments, SSH private keys, or raw provider
errors.

## First start and readiness

Create the first reviewed release with the deployment workflow or an
operator-controlled bootstrap transfer. Do not start the service until the
release contains `build/`, `server.mjs`, `package.json`, the lockfile, and the
authoritative migration files. Production dependencies are installed on the
host with the pinned lockfile; `.env` files and `node_modules` are never
packaged from a developer workstation.

Enable the service after its environment file and `current` symlink exist:

```sh
sudo systemctl enable moonday-staging
sudo systemctl restart moonday-staging
sudo systemctl status --no-pager moonday-staging
```

Check liveness and readiness locally on the host:

```sh
curl --fail --silent http://127.0.0.1:3000/api/health/live
curl --fail --silent http://127.0.0.1:3000/api/health/ready
```

Expected liveness is `200` with `"status":"ok"`, the environment and the release. Expected readiness is
`200` with `{"status":"ready"}` and release metadata. A readiness `503` is
generic by design; inspect `journalctl` and the protected configuration rather
than exposing provider or database details to callers.

Useful non-secret diagnostics:

```sh
sudo journalctl -u moonday-staging -n 100 --no-pager
sudo systemctl show moonday-staging -p ActiveState -p SubState -p ExecMainStatus
```

## Upgrade a database from migration `0010`

Releases up to migration `0010` stored titles, notes, reflections and the
profile as readable text. This is the order for the first deployment after it:

1. Take a database backup and keep its reference. The older release cannot read
   what the newer one writes, so going back means restoring this backup.
2. Install the unit, the wrapper, the rollback script and the sudo policy of the
   new release on the host, as in the section on the host above. The old wrapper
   does not know what to check. When the certificate of the database comes from a
   private authority, set `NODE_EXTRA_CA_CERTS` in both environment files.
3. Check that `ENCRYPTION_KEY` in the environment file is the one in use. The
   service no longer starts without a key, or with one that opens nothing.
4. Deploy. The deployment runs the migrations (`0011` to the newest) before it
   switches the release. Existing rows are kept; `0013` moves times that a
   server outside UTC wrote in its own zone. Four tables are new, `accounts`,
   `sessions`, `journal_entries` and `dismissed_patterns`: if the runtime role
   does not own the schema, grant it the same rights on them as on the others, or it is not ready.
5. Once the new release has proved itself, encrypt what earlier releases left
   readable. After this the older release can no longer read the data, so do not
   hurry. The service may keep running, and the command can be repeated:

   ```sh
   sudo systemd-run --pipe --wait -p User=moonday \
     -p EnvironmentFile=/etc/moonday/staging.env \
     -p WorkingDirectory=/opt/moonday/current \
     /usr/local/bin/bun run db:encrypt
   ```

6. Run the same command with `db:encrypt -- --check`. It should report that
   everything is up to date. Then run `VACUUM FULL` as the migration role, or the
   readable text stays in the files of the server for a while.

Nothing else changes: signing in stays off, and everything belongs to the one
user as before.

## Ask people to sign in

Accounts are off until this is done, and existing data stays where it is.

1. Give the owner a password. The command makes the existing user the owner, so
   everything stored so far is theirs. `--pty` lets it ask without showing what
   is typed:

   ```sh
   sudo systemd-run --pty --wait -p User=moonday \
     -p EnvironmentFile=/etc/moonday/staging.env \
     -p WorkingDirectory=/opt/moonday/current \
     /usr/local/bin/bun run account password your-name
   ```

2. Set `MOONDAY_REQUIRE_LOGIN="true"` in `/etc/moonday/staging.env` and restart
   the service.
3. Open the tailnet address. It must show the sign-in page, and
   `curl --silent --output /dev/null --write-out '%{http_code}' http://127.0.0.1:3000/api/memories`
   on the host must print `401`. The health endpoints keep answering without
   signing in.
4. The owner adds everyone else under **Settings → People** and hands over the
   first password in person. There is no registration and no email.

The same command without a name resets a forgotten owner password and signs the
owner out everywhere. To turn accounts off again, remove the variable and
restart: MOONDAY then shows the owner's data to everyone who can reach it.

Accounts keep the people who use MOONDAY apart. They do not protect anyone from
whoever operates the server, who holds both the database and the key.

## Manual SHA deployment

Use `.github/workflows/deploy-staging.yml` through GitHub's **Run workflow**
control. The workflow must:

1. Accept a full commit SHA and verify that it is reachable from `main`.
2. Run `bun run check`, `bun run lint`, `bun run test`, `bun run build`, and
   the available end-to-end checks before packaging.
3. Require a non-empty backup reference when the selected commit changes the
   migration directory. The host wrapper decides: it compares with the release
   that is running, so a change some commits earlier counts as well.
4. Package only the selected release, build output, runtime dependencies, and
   migration sources. Never include `.env`, credentials, or a developer's
   `node_modules`.
5. Connect over SSH with a pinned host key. A GitHub runner has to join the
   tailnet for that, and **the workflow has no such step yet**: it depends on the
   operator's Tailscale account. Add it before the SSH step, pinned to a commit,
   with `id-token: write` for that job.
6. Let the root-owned host wrapper install dependencies, run the explicit
   runtime migration command with the migration role, atomically switch
   `/opt/moonday/current`, restart systemd, and wait for readiness.
7. Verify the returned release SHA and both health endpoints. A real provider
   generation is a staging smoke test, not a CI unit test, and must be run only
   after the operator has confirmed provider billing and privacy expectations.

The protected environment should serialize deployments, and the host wrappers
also take `/run/lock/moonday-staging.lock` so a deployment and rollback cannot
run concurrently. Do not manually change `current` while a workflow is active.
If a workflow fails before the symlink switch, the previous release remains in
place. If it fails after the switch, the wrapper has already put back what ran before and says so. Do not roll back
then: that would go one release further. Once the cause is gone, for example a setting on the host, the same release can
be deployed again. The rollback below is for a release that became ready and turns out to be bad.

## Post-deploy smoke tests

Run the following from an authorized tailnet client or through the host's
loopback. Avoid putting secret values in commands or output:

```sh
curl --fail --silent https://moonday-staging.<tailnet>.ts.net/api/health/live
curl --fail --silent https://moonday-staging.<tailnet>.ts.net/api/health/ready

# Run the catalog-only provider probe as the service user, with its protected
# environment loaded by the shell; do not print that file.
sudo -u moonday -- bash -lc \
  'set -a; . /etc/moonday/staging.env; set +a; cd /opt/moonday/current && bun run moonday doctor'
```

Then verify one intentionally small, non-sensitive real conversation through
the web or CLI. Confirm the response uses the configured provider/model and
that the conversation is visible from both interfaces. Do not make paid API
calls part of the automated test suite.

For the terminal path, also verify:

- a normal prompt works with no shell/filesystem/browser/tool/device-control
  capability;
- piped text and `--file` are treated as untrusted transient context;
- a missing file, oversized input, invalid provider, and invalid model produce
  concise errors without secrets;
- history and continuation resolve the same database rows as the web app; and
- an ambiguous conversation ID prefix is rejected rather than guessed.

## Cancellation and database verification

The shared turn invariant is:

1. Once accepted, the user message remains persisted.
2. Ctrl+C or an aborted request propagates to the provider.
3. Partial assistant text is never persisted.
4. The assistant row is committed only after a complete reply. A stream that
   breaks off or stays empty is a failure, not a reply.
5. A cancellation race after that transaction may leave a complete assistant
   response, but never a partial response.
6. Every attempt leaves one row in `ai_provider_logs`, also a failed or
   cancelled one, with its outcome and without any content (ADR 0009).

Exercise these cases against staging with a disposable test conversation:

- cancel before the first token;
- cancel after one or more tokens;
- cancel near completion;
- allow a provider failure after tokens; and
- send a normal completion.

Inspect only metadata/counts or the specific disposable conversation. Confirm
that the user row exists for accepted turns, no partial assistant row exists
for interrupted/failed turns while their provider log says `cancelled` or
`error`, and exactly one complete assistant row exists for normal completion. Do not paste private message
content into tickets or deployment logs.

## Rollback and retention

Application rollback is a symlink and process operation, not a database
rollback. Use the reviewed host rollback wrapper:

```sh
sudo /usr/local/sbin/moonday-staging-rollback
curl --fail --silent http://127.0.0.1:3000/api/health/ready
```

The wrapper should select the previous known-good release, restart the service,
wait for readiness, and report the resulting SHA. If the release included a
schema change, keep the code rollback only when the migration is backward
compatible. Otherwise stop and use the managed PostgreSQL restore/forward-fix
procedure with an operator-approved backup reference.

Retain the current release plus the previous three release trees. Remove
older artifacts only after confirming the active symlink and the retained
release list; never delete the active release or the shared Transformers
cache. Keep database backups according to the managed provider policy even
after old application releases are removed.

## Operations and exit criteria

Before calling staging usable, record:

- the VPS image, Bun version, systemd unit checksum, and deployed SHA;
- the `bun audit` result and why each advisory left does not apply. At the last
  look there were five: `esbuild` in development tools, and SvelteKit before 3
  for features MOONDAY does not use;
- Tailscale ACL and Serve configuration, with no Funnel/public port;
- database provider, pgvector availability, TLS verification, role separation,
  backup/PITR status, and a restore-test reference;
- protected environment file ownership/modes and a secret-rotation owner;
- successful liveness/readiness, provider doctor, one real generation, and the
  cancellation/transient-context checks; and
- the rollback SHA and the retained release list.

This runbook does not authorize or implement agent mode, shell execution,
repository scanning, arbitrary filesystem exploration, browser control, device
control, autonomous loops, automatic tool execution, public sign-up, or
production exposure. Those require separate product,
security, and architecture decisions.
