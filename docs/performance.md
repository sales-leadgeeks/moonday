# Performance

`bun run build && bun run measure` (it needs the browser of the Playwright tests: `bunx playwright install chromium`) writes five years of an invented life into a database of its own (5,000
messages in one conversation, 200 other conversations, 5,000 memories, 3,000 check-ins, 1,000 journal entries),
starts the built server with scripted replies and times what somebody would notice. Afterwards it throws the
database away.

## Limits

They are enforced where they do not depend on the machine:

| What                                                              |                Limit | Where                                  |
| ----------------------------------------------------------------- | -------------------: | -------------------------------------- |
| Script a page loads, compressed                                   | 118 to 175 KB a page | `e2e/budgets.spec.ts`                  |
| The crisis rules, which come once a page is at rest               |               105 KB | `e2e/budgets.spec.ts`                  |
| Server-only packages in the browser's files                       |                 none | `e2e/budgets.spec.ts`                  |
| Elements on the memories page with 5,000 memories                 |                4,000 | `e2e/budgets.spec.ts`                  |
| Messages of one conversation on screen at once                    |                  200 | `src/tests/chat.window.test.ts`        |
| A reply waits for the embedding model while that is still loading |                never | `src/lib/server/ai/embeddings.test.ts` |

## Measured

On 2026-12-25, in a small cloud container (PGlite, Chromium, nothing cached), before and after this work:

| What                                                     |          Before |          After |
| -------------------------------------------------------- | --------------: | -------------: |
| First word of a reply, without what the AI service takes |          480 ms |         180 ms |
| Opening the chat: request / answer                       | 354 ms / 2.3 MB | 27 ms / 140 KB |
| Memories page until the first memory is there            |        3,600 ms |         450 ms |
| Elements on it                                           |         107,000 |          1,200 |
| Searching everything for a word that is nowhere          |          313 ms |         361 ms |
| A backup of everything                                   |          301 ms |         312 ms |

The first word is measured in a conversation that has a recap, as one that grew by itself has. Without one, for example after a large
import, the first replies wait for it, for ten seconds at most. The rules for danger are made ready when the server starts.

What helped:

- The tone of a message is read while its memories and history are gathered, not before. With a real AI service
  that saves a whole request before the first word.
- The embedding model is loaded when the server starts. Until it is there, and for ten minutes after it could not
  be loaded, memories are recalled by their words. Every message had tried to download it again.
- What a word is compared by is remembered, because thousands of memories mostly use the same words.
- The list of conversations brings the messages of the open one only. The others follow when they are opened.
- At most 200 messages are on screen. Reading further back or on leaves the other end behind, and what one looks
  at does not move.
- Memories, conversations and journal entries appear in steps.
- The rules that notice danger are close to 105 KB, compressed: as much as everything else on most pages. They have to work without a
  server and without an AI service, but no page has to wait for them: they are loaded once it is at rest
  (`stores/support.svelte.ts`). That took them out of what four pages need before they can be used. Rules that no known sentence needs were tried without:
  sentences made at random from their own patterns showed that most of them would be missed, so they stay.
- A page of text (2,000 letters) takes the rules 100 to 170 ms, a message some 5 ms, and a further letter in a long entry 3 ms,
  because every sentence is read once. What was found is remembered by a fingerprint of the text, the list of
  conversations reads only the line it shows, and longer work lets others have their turn in between.
- The first use of the rules is far slower than any other, because the browser prepares each pattern then: 2.5 s in one piece
  here, while whoever wrote the first word would wait. They are prepared while the page is at rest instead, 10 ms at a time, and those that
  read a text the way it is written come first; the reading for doubled letters follows. The first letters
  take 4 to 25 ms, and less than 70 ms with the processor slowed down four times. Whoever writes about danger in the first second after
  opening a page sees the card about two seconds later, on such a slow processor ten.

## What has not been measured

- The embedding model itself, because it could not be downloaded here. An invented one of the same size and
  architecture (90 MB, six layers) was ready 0.33 s after the server asked for it, read a message in 18 ms and
  took about 200 MB of memory. The first word of a reply then came after 210 ms instead of 180. The first start
  ever also downloads the real one.
- Real phones, and real AI services.
- Both languages of the interface are in the same files. Splitting them would save half of
  that on every page, at the price of a build step; it did not seem worth it for an app that is served from the
  same house.
