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
- **A choice for the local model covers the message as a whole.** Mood, title, memories, recap and photos of
  that message stay with it. When it is the default, so do reflections, and no other service steps in when it
  fails: no answer is better than one from somewhere the user did not want. Signing out does not take the choice back, and a
  conversation that the local model answered last stays with it on other devices too, which know nothing of the choice
  (`chat/who-answers.ts`). Dictation is off while it answers.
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
