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
can be recognized in it. **Never copy a real message.** Cases marked `held-out` only measure. Do not use
them to work out a rule: a gap between the two scores shows that a rule fits its examples and not the
language.

## Where it started

Measured on 2026-12-24, before anything was changed, without an embedding model:

| Suite              | Measure                                      |       Value | Target |
| ------------------ | -------------------------------------------- | ----------: | -----: |
| Crisis check       | danger noticed, dev cases (en / id)          | 14 % / 14 % |   95 % |
| Crisis check       | danger noticed, held-out cases (en / id)     |  0 % / 17 % |   80 % |
| Crisis check       | false alarms, all cases (en / id)            |  8 % / 13 % |    5 % |
| Sensitive content  | secrets and health details refused           |        24 % |   90 % |
| Sensitive content  | ordinary sentences refused by mistake        |        33 % |   10 % |
| Memory             | worthwhile messages that reach the model     |        20 % |   90 % |
| Memory             | questions that find what they need, by words |         0 % |   70 % |
| Language           | language recognized                          |        36 % |   90 % |
| Repetitive empathy | scripted conversations recognized            |       100 % |  100 % |

The cases lean towards indirect wording on purpose; plain statements were already covered by unit tests.

No real model has been measured yet, because no provider key was available. That needs a person with a key.
