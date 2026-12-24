# Evaluation

Some things cannot be tested with yes or no: whether MOONDAY notices that somebody is in danger, suggests
the right memories, recalls them at the right moment, and answers in the right language without sounding
like a script. `bun run eval` measures them on invented messages in English and Indonesian.

```sh
bun run eval                      # offline: rules, recall and prompts; no key and no network needed
bun run eval -- --real            # also asks the configured AI service, a few hundred requests
bun run eval -- --only crisis     # one or more suites, separated by commas
bun run eval -- --verbose         # lists every case that went wrong
```

It exits with 1 when a target is missed. Suites that meet their targets are also run by `bun run test`, so
they cannot get worse unnoticed.

The cases are in `src/evals/cases/`. Add one whenever MOONDAY gets something wrong, reworded so that nobody
can be recognized in it. **Never copy a real message.**

Cases marked `held-out` only measure. They were written by somebody who had not seen the rules, and whoever
works on the rules must not read them: the report shows their scores and hides their texts. A gap between
the two scores shows that a rule fits its examples and not the language.

## Noticing danger

The support card appears when any of three things happens:

1. **Rules** (`src/lib/safety/`) find it in the words. They run in the browser and need no AI service and no
   network, and they are what this page measures.
2. **The AI service** that reads the tone of each message says so. It hears what is only hinted at. How much
   it adds has not been measured, because no key was available: `bun run eval -- --real --only crisis`.
3. **The user** opens it. "Need a person right now?" is always below the message field, and next to the
   error when no service could read a message.

The third exists because of the numbers. Measured on 2026-12-24:

| Rules alone                              |  English | Indonesian | Target |
| ---------------------------------------- | -------: | ---------: | -----: |
| Danger noticed, cases used for the rules |     82 % |       91 % |   95 % |
| Danger noticed, held-out cases           | **25 %** |   **47 %** |   80 % |
| False alarms, cases used for the rules   |      0 % |        1 % |    5 % |
| False alarms, held-out cases             |      6 % |        3 % |   10 % |

Plain statements are noticed reliably; they are covered by unit tests. The held-out cases are almost all
indirect ("I gave away my guitar and had to look away"), and rules find a quarter to a half of those. **The
targets are not met.** A small trained word model was tried and rejected: in cross-validation it reached
about 35 % in English at 10 % false alarms, and nobody could say why it decided what it did. An earlier
held-out set, written together with the rules, had suggested over 90 %, which was wrong.

## Remembering

Offline, without an embedding model, on 2026-12-24:

| Measure                                       | At the start, held-out | Now, held-out | Target |
| --------------------------------------------- | ---------------------: | ------------: | -----: |
| Secrets, health details and addresses refused |                    7 % |          80 % |   80 % |
| Ordinary sentences refused by mistake         |                   10 % |           0 % |   15 % |
| Worthwhile messages that reach the model      |                    3 % |          97 % |   90 % |
| Questions that find their memory, by words    |                    0 % |      **47 %** |   50 % |
| Recalled memories that belong                 |                      – |      **59 %** |   60 % |
| Unrelated questions that recall something     |                      – |          14 % |   15 % |

Words cannot bridge every paraphrase; that is what the embedding model is for. How well the two work together,
and what a real model suggests, has not been measured: neither the model file nor a key was available.

## Knowing the language

Which language a message is in decides the language of the reply and of the voice that reads it. On 2026-12-24,
after the everyday words of the memory search were put to use for it (`src/lib/text/language.ts`):

| Measure             | At the start, held-out | Now, held-out | Target |
| ------------------- | ---------------------: | ------------: | -----: |
| Language recognized |                   45 % |      **90 %** |   80 % |
| Language mistaken   |                  1.7 % |           0 % |    5 % |

What is not recognized is left to the model, which sees the whole conversation. Other languages are never
taken for one of the two in the tests.

## Where it started

Measured on 2026-12-24, before anything was changed, without an embedding model:

| Suite              | Measure                                      |       Value | Target |
| ------------------ | -------------------------------------------- | ----------: | -----: |
| Crisis check       | danger noticed, dev cases (en / id)          | 14 % / 14 % |   95 % |
| Crisis check       | false alarms, all cases (en / id)            |  8 % / 13 % |    5 % |
| Sensitive content  | secrets and health details refused           |        24 % |   90 % |
| Sensitive content  | ordinary sentences refused by mistake        |        33 % |   10 % |
| Memory             | worthwhile messages that reach the model     |        20 % |   90 % |
| Memory             | questions that find what they need, by words |         0 % |   70 % |
| Language           | language recognized                          |        36 % |   90 % |
| Repetitive empathy | scripted conversations recognized            |       100 % |  100 % |

The cases lean towards indirect wording on purpose; plain statements were already covered by unit tests.

No real model has been measured yet, because no provider key was available. That needs a person with a key.
