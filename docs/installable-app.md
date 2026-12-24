# Installable app and check-in reminders

MOONDAY can be installed as a desktop app from Chrome or Edge. The installed
app is the same local web app in its own window: it still talks to the
MOONDAY server on this machine, and your data stays on this machine.

## Install on desktop

1. Start MOONDAY. For the full installable experience use a production build:

   ```sh
   bun run build
   bun run start        # http://127.0.0.1:3000 by default
   ```

   `bun run dev` (`http://localhost:5180`) also serves the manifest and icons,
   but the service worker is only registered in production builds, so offline
   behaviour does not apply in dev.

2. Open the address in Chrome or Edge. Browsers treat `localhost` and
   `127.0.0.1` as secure origins, so no HTTPS certificate is needed locally.
3. Use the install icon in the address bar, or the browser menu:
   - Chrome: menu → **Cast, save, and share** → **Install page as app…**
     (older versions: **Install MOONDAY…**).
   - Edge: menu → **Apps** → **Install this site as an app**.
4. MOONDAY opens in its own window and appears in your app launcher. Uninstall
   it from the app window's menu like any other installed web app.

The app is installed for the exact origin you used (host and port). An install
made from the dev server on port 5180 and one from the production server on
port 3000 are separate apps.

## When MOONDAY cannot be reached

- **A page that is open** says so at the top and keeps looking for the server. You can go on writing: unfinished
  messages, messages that could not be sent, and journal entries stay in this browser until they are sent or
  saved, for seven days at most ([ADR 0016](adr/0016-words-kept-in-the-browser.md)). Nothing is sent by itself.
- **Opening or reloading** shows a small offline page instead of a browser error. It says whom to call when it
  cannot wait, takes a few lines that wait in the message field afterwards, and opens MOONDAY by itself as soon
  as the server is back.
- **Everything else needs the server.** Conversations, memories, the journal and settings are never kept in the
  browser. The service worker only holds the program itself, the icons and the offline page, and never an
  answer to an `/api/` request.

A new build replaces the cached shell automatically the next time the app is
opened.

## Check-in reminders

Reminders are optional and **off by default**. Turn them on in **Settings**;
the browser then asks for notification permission.

- Slots are local time: morning 09:00, afternoon 14:00, evening 20:00, daily
  or weekdays only, following the existing proactive check-in settings.
- Reminders are **in-app only**: they are shown only while a MOONDAY tab or the
  installed app window is open. There is no push server, so nothing arrives
  when MOONDAY is closed.
- A slot missed by more than 30 minutes (for example while the computer was
  asleep) is skipped, not shown late. Each slot is shown at most once.
- Clicking the reminder focuses MOONDAY and opens the home page.
- To stop reminders, turn the setting off or block notifications for the site
  in the browser.

## Phones and other devices

The MOONDAY server only accepts loopback connections, so a phone (or any other
device) cannot reach it, and it cannot be installed there. Making MOONDAY
reachable from other devices needs a non-loopback deployment with
authentication, which is out of scope for v0.1.
