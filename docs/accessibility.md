# Accessibility

The goal is WCAG 2.2, level AA, in both themes, on a desktop and on a phone.

## What is checked by a machine

`e2e/accessibility.spec.ts` runs with every `bun run test:e2e`:

- axe (WCAG 2.0 to 2.2 A and AA, and its best practices) finds nothing on any page and in any main dialog;
- every page can be walked through with Tab alone, every stop shows where one is, and nothing that has the
  focus is hidden behind the bars at the edges;
- nothing is cut off or scrolls sideways at 320 pixels, or in a 1280 × 800 window at 200%;
- menus follow the arrow keys, dialogs keep the focus and give it back, and what cannot be undone never has
  the focus first;
- a finished reply is announced once, not word by word;
- nothing keeps moving when the system asks for less motion;
- errors stay until they are dismissed.

`src/tests/i18n.test.ts` finds text, spoken labels included, that exists in one language only.

## How it is built

- `Modal.svelte` is the browser's own modal `<dialog>`: focus, Escape and the unreachable page behind it come
  from the browser. Use it, `Dialog.svelte` or `Drawer.svelte` for everything that covers the page.
- `Popover.svelte` is for menus. Its items need `role="menuitem"`.
- `Notice.svelte` is one live region that is always there. `uiStore.setNotice()` writes into it.
- The focus mark is set once, in `layout.css`. Do not remove an outline without putting something as clear in
  its place.
- When a form takes the place of the button that opened it, it takes the focus, and gives it back.

## What only a person can tell

These have not been done, and should be before a release:

- a walk through chat, check-in, journal and privacy with NVDA or JAWS, VoiceOver on macOS and iOS, and
  TalkBack;
- voice input and spoken replies on real devices, together with a screen reader;
- whether the Indonesian labels read naturally when they are spoken.

## Known limits

- Messages are not marked with their language. A screen reader reads an Indonesian message with the voice of
  the interface, because the language of a short text cannot be told reliably
  (see [evaluation](evaluation.md)).
- The moon's expression is decoration. What it stands for is always in words nearby.
