# 0012: Optional local accounts with sessions in the database

- Status: Accepted
- Date: 2026-12-24

## Context

MOONDAY has had exactly one local user, protected by listening on loopback only. That stays right for a
personal machine. Behind Tailscale, or on a machine several people use, everyone who can reach the port
would share one emotional diary.

## Decision

`MOONDAY_REQUIRE_LOGIN` turns signing in on. It is off by default, and a value that is not understood stops
the server rather than meaning "no". The loopback, Host and origin checks stay in front of it unchanged.

- **Accounts** are local. The owner creates them; there is no registration, email or OAuth. The owner's
  account attaches to the user the installation already has, so existing data is theirs. An owner looks after
  accounts and sees nobody's data. A password the owner gives out opens nothing but the page where that
  person chooses their own.
- **Passwords** are hashed with Node's `scrypt` (N=2^17, r=8, p=1). The cost is stored with each hash and
  raised at the next sign-in. The only rule for a password is its length.
- **Sessions** are rows with a hash of a random token. The cookie is `HttpOnly`, `SameSite=Lax`, and with an
  https `ORIGIN` also `Secure` with the `__Host-` prefix. Every sign-in starts a new session and ends the
  browser's previous one. A session ends after 30 days without use, or 180 days in any case. Changing or
  resetting a password ends all others.
- **Guessing** is slowed down per name, with waits that double, and limited per client. A browser that has
  signed in under a name before, and somebody who is signed in, have a count of their own, so a stranger
  cannot lock anybody out. Wrong names and wrong passwords cannot be told apart by answer or time.
- **One gate** in `src/hooks.server.ts` covers every route except the sign-in page, `/api/session` and the
  health checks. Every query takes the user ID as well, so the gate is not the only thing between two people.
- **The terminal client and `bun run account`** open the database themselves and act for the owner, or with
  `--as <name>` for somebody else after their password. That is
  also the way back in for an owner who has lost the password.

## Consequences

- Whoever runs the server or holds its key can read the database. Accounts separate the people who use
  MOONDAY; they do not protect anyone from its operator, and the interface does not claim they do.
- An owner who resets a member's password could sign in as them by choosing the next one too. The member
  notices, because their own password no longer works.
- Browsers do not keep cookies apart by port. Over plain http, a program of somebody else on the same machine receives the
  cookie once its page is opened in the same browser. Where people share the machine that MOONDAY runs on, give it an https
  `ORIGIN`.
- A reply that is being written when somebody signs out is still sent to the end.
- Names are stored readable, because signing in looks them up.
- Failed attempts are counted in memory, so a restart forgets them.
- Accounts and sessions are not part of a backup. Restoring one never signs anybody in.
- This makes sharing an installation possible. It does not make it a public service, which stays out of
  scope (ADR 0008).
