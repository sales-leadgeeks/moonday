# 0016: Words that have not been sent are kept in the browser

- Status: Accepted
- Date: 2026-12-24

## Context

MOONDAY keeps nothing a person wrote in the browser. Conversations, memories, the journal and check-ins are on the
server, encrypted, and are fetched each time. The price was that whatever had not reached the server was gone with
the page: a half-written message, one that could not be sent, a journal entry written while the server was away.
Losing such words hurts more than most data loss, because nobody writes them the same way twice.

## Decision

- **Only what has not reached the server is kept, and only for that.** What is being typed to a conversation, a
  message from the moment it is sent until the server has it, and a journal entry from its first letter until it is
  saved. A guided reflection is kept from the moment somebody presses "Save", never before. The moment it is sent, saved, cleared or thrown away, it is removed from the browser.
- **It ends in any case.** After seven days it is dropped, the next time MOONDAY is opened in that browser. Signing out, a different person signing in, deleting
  the conversations or the journal, and deleting everything remove it as well.
- **It is plain text in this browser's storage, and MOONDAY says so.** Encrypting it with a key that lies next to
  it would only look safer. Who can open this browser profile can read it, as they could read the open page.
  The privacy page names it.
- **Pictures, videos and recordings are not kept.** They were promised to be used for one reply and never saved.
- **The service worker still caches no answer of the server.** It holds the program, the icons and the offline
  page. What is shown without a server comes from the open page or from the words above.
- **A message is never sent by itself.** When the server is back, MOONDAY says so, and the person decides. Before
  sending again it asks the server whether the message had arrived after all.
- **Words that never arrived outlive their conversation.** When it was deleted on another device meanwhile, they go into the message
  field of the next one, and MOONDAY says that the conversation is gone. Whoever deletes it here deletes them as well.
- **What was written meanwhile elsewhere is not replaced.** A kept journal entry remembers which saved version it
  goes on from. When the server has a newer one, the page shows both and the person decides; the server refuses
  (409) to overwrite a version the writer has not seen.

## Consequences

- A shared computer without separate accounts shows unfinished words to whoever opens MOONDAY next. That was
  already true for the conversations themselves.
- Two tabs that write to the same conversation keep the text of the one that wrote last. Neither page loses
  what it shows.
- `src/lib/kept.ts` is the only place that does this. Anything new that wants to keep words in the browser needs
  a reason as strong as this one.
