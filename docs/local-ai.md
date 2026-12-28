# Answering with a model on your own machine

MOONDAY can use [Ollama](https://ollama.com) instead of an online service.

1. Install Ollama and get a model that fits your machine, for example:

```sh
ollama pull qwen3:8b
```

2. Name it in `.env` and make it the one that answers:

```sh
DEFAULT_AI_PROVIDER="ollama"
OLLAMA_MODEL="qwen3:8b"
```

3. Check it, without generating anything:

```sh
bun run moonday doctor
```

With Ollama as the default, replies, titles, moods, memory suggestions, recaps and reflections all stay with it,
and no online service steps in when it fails. If you set up online services as well, a message goes to one of
them only when you choose it under Settings. That service then also reads the recent part of the conversation,
including what Ollama answered. Dictation is off while Ollama answers, because recordings would go to Groq.

The choice under Settings counts for the browser it is made in. A conversation that was meant for Ollama stays with it
everywhere, also when no reply came, and also in a browser in which you chose an online service earlier, until you choose somebody else
in the chat while it is open. A choice under Settings does not change it. A reflection on a day or a week with such messages stays with Ollama unless this browser has a choice of its own; the page says who
reads it before you press the button. For new conversations on every device, make Ollama the default. If the local model is no longer set up, MOONDAY does not answer there
until you choose somebody else in that conversation.

What you save as a memory is no longer part of the conversation. It goes along to whoever answers later when it fits the subject, also to an
online service. The page says so next to a suggestion from such a conversation. To keep everything here, use the mode below.

## Nothing leaves this machine

```sh
MOONDAY_LOCAL_ONLY="true"
```

This is the stronger promise. It takes effect when MOONDAY starts, and then:

| Off                                       | What happens instead                                            |
| ----------------------------------------- | --------------------------------------------------------------- |
| Online AI services, even with keys set    | Ollama answers                                                  |
| Web search, also with your own SearXNG    | The button says why it is off                                   |
| Link previews and reading web pages       | A message says why                                              |
| Dictation                                 | Type; recordings would go to Groq                               |
| Voices that a browser makes online        | Kokoro, or a voice that is on your device                       |
| A database on another network             | MOONDAY does not start                                          |
| Downloading the model for semantic search | Memories are recalled by words, unless it was downloaded before |

"This machine" includes your own network, so Ollama and Kokoro may run on another computer at home. If
`HTTP_PROXY` is set, add the address of Ollama to `NO_PROXY`, or to `no_proxy` where that is set as well (Bun prefers it); MOONDAY refuses to send your words through a proxy.

The switch covers MOONDAY only. Ollama can also run models in its own cloud. MOONDAY refuses those, and
`OLLAMA_NO_CLOUD=1` turns them off in Ollama itself.

## Choosing a model

- `OLLAMA_CONTEXT_TOKENS` (8192) is how much the model reads at once. More needs more memory. Keep
  `MOONDAY_HISTORY_TOKENS` at half of it or less.
- Photos need a model that can see. Others say so instead of guessing.
- The first answer takes longer, because Ollama loads the model.
- Small models follow instructions less reliably. This has not been measured with MOONDAY; `bun run eval -- --real`
  shows how yours does with invented conversations.
