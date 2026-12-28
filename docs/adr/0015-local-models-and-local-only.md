# 0015: A local model, and a mode in which nothing leaves

- Status: Accepted
- Date: 2026-12-24

## Context

Everything a person writes to MOONDAY went to an online AI service, often to more than one, because titles,
mood, memories and recaps are separate requests that the router may give to different services. Some people
want none of that. Two things have to be possible: answering with a model on their own machine, and being sure
that nothing goes anywhere else.

## Decision

- **Ollama is a provider like the others**, turned on by naming a model or an address, or by making it the
  default. It is spoken to in its own API and not the OpenAI-compatible one, because only that one can say how
  much context a model gets. Otherwise Ollama cuts off what does not fit without a word.
- **"Ollama" has to mean local.** It can pass a model on to its own cloud, and its address can be any. Before
  the first word is sent, MOONDAY asks about the model and refuses one that is marked as remote, an address
  outside this machine and its private network, a redirect, and a proxy that would carry the request.
- **A choice for the local model covers the message as a whole.** Mood, title, the search for something worth remembering, recap and photos of
  that message stay with it. When it is the default, so do reflections, and no other service steps in when it
  fails: no answer is better than one from somewhere the user did not want. Signing out does not take the choice back. A memory that the user
  saves belongs to every conversation and goes to whoever answers; the page says so before it is saved.
- **A conversation remembers whom it was meant for.** The message itself says who was asked, so that a conversation stays with the
  local model on other devices and in the terminal, which know nothing of the choice, also when no reply came or the model is
  gone (`chat/who-answers.ts`). A choice that a browser made earlier, for something else, does not end that: only one that is made while
  the conversation is open, in the chat and not in the settings, and the server is told where it was made. A reply that the local model gave
  only because the usual service was busy begins nothing. A reflection on a day or a week with such messages stays as well. Dictation is off in it, and the server refuses
  a recording as well. The browser and the terminal remember it while the conversation is open and say so with each message, because it may be
  deleted on another device in between.
- **Whoever is named gets it, and nobody else.** The page says who reads a day, or the numbers of a week, before the button is pressed. That one is asked,
  with no other service in their place. An explicit choice counts for that, too; without one it is the service for deeper tasks.
- **`MOONDAY_LOCAL_ONLY=true` is enforced where requests leave, not where features begin.** Everything the
  server sends goes through `net/outbound.ts` or the page reader `net/public-fetch.ts`; a lint rule forbids any
  other way. In this mode both refuse what is not local, the keys of online services are not even read, and
  web search, link previews, page reading, dictation and the download of the embedding model are off. A database elsewhere stops the server. In the
  browser, only voices that are on the device read aloud. A value that is not understood stops the server.
- **The browser offers what works.** The server tells it which services are set up, who usually answers and
  what can search the web. A choice is stored only when the user makes one. Until now the browser sent "Groq"
  for everybody, which overruled `DEFAULT_AI_PROVIDER`.

Consent: the operator turns it on in `.env`; nobody can turn it off from the browser. Retention and deletion do
not change. Failure: an error that says what to do, such as `ollama pull <model>`.

## Consequences

- `src/tests/local-only.test.ts` sets up every online service, holds a whole conversation, and fails when a
  request goes anywhere but to the stand-in for Ollama. `e2e/local-only.spec.ts` does the same in a browser.
- The mode covers MOONDAY. What the browser, the operating system or Ollama itself do is outside it; Ollama has
  its own switch, `OLLAMA_NO_CLOUD=1`.
- A web search engine on the same machine is off as well, because it passes the question on.
- The language models people run at home are weaker. How well one follows the boundaries, or notices that
  somebody is in danger, has not been measured. The rules and the way to help that is always visible do not
  depend on it.
