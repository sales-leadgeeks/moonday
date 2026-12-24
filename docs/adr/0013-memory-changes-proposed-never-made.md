# 0013: Memory changes are proposed, never made

- Status: Accepted
- Date: 2026-12-24
- Extends: [0004](0004-conservative-user-controlled-memory.md)

## Context

Memories age. People move, change jobs and correct themselves, and the same fact gets saved twice in other
words. A companion that keeps insisting on last year's city is worse than one that remembers nothing.
Cleaning up on its own would be worse still: the user would no longer know what MOONDAY knows.

## Decision

- **A change is a suggestion.** When a message corrects or completes a known memory, the suggestion shows what
  is known now and what it would become. The user updates, keeps both, or does nothing. The server never
  merges, changes or deletes a memory by itself, and duplicates are only pointed out on the memories page.
- **What the AI service sees for this:** up to eight known memories close to the message, quoted as data and
  never the ones marked sensitive. Memories that are recalled for a reply already went there.
- **Recall uses meaning and words together.** The embedding model finds paraphrases; words find names, bridge
  English and Indonesian, and are all there is when the model is not available. The same words are shown as
  the reason why a memory came up.
- **Rank.** Fit decides most. A memory that has not been used or changed for 60 days counts for half as fresh.
  "Not relevant here" halves its fit each time, up to five times, and correcting the memory resets that. No
  memory drops out for good.
- **Secrets, health details and exact places** are recognized by the detail itself and refused in new and in
  changed memories.

Consent: the user approves every new or changed memory. Retention: until they delete it. Deletion: the counter
and the vector go with the memory. Failure: without an AI service nothing is suggested; without the embedding
model recall goes by words.

## Consequences

- Suggestions cost one request more context, and a wrong label from the model costs a glance, not a memory.
- The vocabulary for matching words (`src/lib/text/words.ts`) is small and grows by hand.
- Pairs the user chose to keep are remembered in the browser as IDs, so another browser asks once more.
- Editing a message no longer takes away memories that came from the messages it replaces. They were approved,
  and what the user approved only the user removes. (Until 2026-12-24 they were deleted without a word.)
- An approved change carries what the card showed as known so far. If the memory says something else by then,
  nothing is overwritten.
