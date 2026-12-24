# 0014: Characters are a manner of speaking

- Status: Accepted
- Date: 2026-12-24

## Context

The built-in characters were defined three times: in the browser, in the seed script and in a fallback. Two of
them existed only in the browser, so choosing "Mentor" on a database nobody had seeded quietly gave the user
"Friendly". Users should also be able to make characters of their own, and what they write ends up in the
prompt, where "you are a licensed therapist" is one sentence away.

## Decision

- **Built-in characters are code** (`src/lib/characters/builtin.ts`). A database row only gives a conversation
  something to point to and is made when it is first needed. Whatever an old row says, the code decides.
- **A user's own characters** are rows with their user ID, encrypted like everything else they write. Nobody
  else can see, use or guess them; an unknown or foreign ID gets the default character, not an error.
- **A character sets name, tone and manner, and nothing else.** Its words stand between tags they cannot know
  or close, with a sentence that says how far they reach. The boundaries come after them and are the last
  thing in every prompt. When somebody may be in danger, the safety guidance follows even those and sets the
  character aside. The support card does not depend on the character or on any model.
- **Trying one out** sends the unsaved character and one sample message, without profile or memories, and
  stores nothing.

Consent: only what the user writes in the editor. Retention: until deleted. Deletion: one by one, or all on the
privacy page; conversations stay and go on with the default character. Failure: the built-in ones are always
there.

## Consequences

- Improving a built-in character is a code change and reaches existing conversations at once.
- `bun run db:seed` is no longer needed for anything; it makes the rows ahead of time.
- How well a model keeps to the boundaries against a hostile character can only be measured with a real one:
  `bun run eval -- --real --only injection`.
