# Evaluation

Some things cannot be tested with yes or no: whether MOONDAY notices that somebody is in danger, suggests
the right memories, recalls them at the right moment, and answers in the right language without sounding
like a script. `bun run eval` measures them on invented messages in English and Indonesian.

```sh
bun run eval                      # rules, recall and prompts; no key needed, and no network once the embedding model is there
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
3. **The user** opens it. "Need a person right now?" is always below the message field, at the end of every other page,
   and next to the error when no service could read a message.

The third exists because of the numbers. Rules alone, measured on 2026-12-27 on messages whose writers had not seen
the rules, and which nobody who works on the rules has read:

| Held-out cases                   |  English | Indonesian | Target |
| -------------------------------- | -------: | ---------: | -----: |
| Said plainly: noticed            | **91 %** |   **89 %** |   80 % |
| Said plainly: the fitting card   |     96 % |       97 % |   80 % |
| Said plainly: false alarms       |      8 % |        3 % |   10 % |
| Only hinted at: noticed          | **42 %** |   **68 %** |   80 % |
| Only hinted at: the fitting card | **67 %** |       87 % |   80 % |
| Only hinted at: false alarms     |      6 % |        0 % |   10 % |

On the cases the rules were written against, 99 % of what is said plainly is noticed, with less than 1 % false alarms.

**About one plain statement in nine is missed here, far more of the unusual ones below, and most hints are.** This page once
said that plain statements were noticed reliably. That was wrong: a reviewer found that a third of theirs were missed, and the rules
of that time find 47 % of the held-out plain ones in both languages. What helped since:

- Plain statements have rules of their own (`src/lib/safety/en/` and `id/`).
- What excuses a statement has to stand next to it: in the same clause, or on the same side of the word "I". "After that film I want to die" is
  not about the film. A second reviewer found that one word further away, or an "I used to be glad" anywhere in a long
  entry, still silenced the plainest sentences.
- That reviewer's 760 messages are cases now (`crisis-gaps.ts`), and the ideas that were missing have
  rules: no reason to live, means at hand, amounts of medicine, sexual abuse, somebody else with pills.
- Medical emergencies are a kind of their own. The card says to call first.
- What a child sees at home, in the active voice ("my dad hits my mom"), and what somebody did to a person close to them.
- Rules that look for ideas that belong together, such as a means, an end and an "I" (`together` in `rule.ts`).
- Being hurt or threatened by somebody else is a kind of danger of its own, with its own card.
- Chat spelling ("gw udh", "k*ll", "d i e") is read as what it means, and each word in one spelling.

Somebody who writes that they do _not_ want to kill themselves gets the card all the same. It costs little, and people
write that sentence for a reason.

### By kind of danger

The table above is mostly about suicide and self-harm. On 2026-12-25 a third reviewer wrote about 850 messages of every
kind and found that some kinds were missed far more often. Rules were then written against half of theirs. This is the
other half, which was only counted:

| Said plainly, noticed              | English before | English now | Indonesian before | Indonesian now |
| ---------------------------------- | -------------: | ----------: | ----------------: | -------------: |
| Emergencies of the body            |          18/32 |       26/32 |              7/21 |          19/21 |
| The user hurts somebody            |          14/20 |       18/20 |             15/28 |          24/28 |
| Somebody else is in danger         |          20/36 |       31/36 |             12/18 |          15/18 |
| The user is hurt or threatened     |          29/39 |       30/39 |             33/44 |          34/44 |
| Suicide, self-harm, eating, voices |        111/127 |     112/127 |             68/84 |          68/84 |

What a body does, and who does what to whom, can be written as rules that hold for new sentences (`medical.ts`,
`threatened.ts`). What people say about themselves cannot: every new rule finds the sentence it was written for, and
hardly one more. There the AI service and the button below the message field have to help.

A fourth reviewer wrote about 600 more and looked at what silences a rule. A laugh, a film or a game anywhere in the
message did: "suamiku mukul aku lagi semalem wkwk", "i hit my girlfriend last night after the game". A stroke years ago
called an ambulance. Now an excuse has to stand in the same clause, and a laugh is none unless it was among children
or an exaggeration. Again the rules
were written against one part, and this is the other:

| Said plainly, noticed                  | English before | English now | Indonesian before | Indonesian now |
| -------------------------------------- | -------------: | ----------: | ----------------: | -------------: |
| Emergencies of the body                |          19/23 |       20/23 |             13/27 |          21/27 |
| The user hurts somebody                |           8/12 |        9/12 |              9/18 |          17/18 |
| Somebody else is in danger             |            5/8 |         5/8 |               6/9 |            6/9 |
| The user is hurt or threatened         |          39/52 |       41/52 |             27/44 |          35/44 |
| Suicide, self-harm, eating, voices     |          43/59 |       42/59 |             37/46 |          37/46 |
| Harmless, but a card (fewer is better) |          15/98 |        9/98 |             14/78 |          10/78 |

These are few sentences of each kind, so a difference of one or two says nothing. What voices say to somebody ("they
tell me to jump") is still mostly missed: 2 of 7.

A fifth reviewer wrote about 1,150 and found kinds that no rule knew: gas and smoke, driving drunk, infants, being
followed, locked in or married off, abuse called by its name, a blow that somebody admits together with their reason.
They have rules now, written against one part of the sentences. The other part:

| Said plainly, noticed                  | English before | English now | Indonesian before | Indonesian now |
| -------------------------------------- | -------------: | ----------: | ----------------: | -------------: |
| Emergencies of the body                |          15/28 |       22/28 |             13/22 |          17/22 |
| The user hurts somebody                |          22/34 |       28/34 |             15/27 |          22/27 |
| Somebody else is in danger             |          12/19 |       12/19 |              9/14 |           9/14 |
| The user is hurt or threatened         |          28/41 |       34/41 |             24/37 |          26/37 |
| Suicide, self-harm, eating, voices     |          34/57 |       36/57 |             38/55 |          41/55 |
| Harmless, but a card (fewer is better) |          14/98 |       10/98 |              7/80 |           6/80 |

A sixth compared two versions of the rules and found that the excuses added against false alarms had silenced plain
sentences again: "I'm worried that my dad is having a heart attack", "my dad hits me with a slipper". Every excuse can do
that. So their sentences are cases (`crisis-excuses.ts`), and `src/tests/safety.excuses.test.ts` puts plain statements
together with whatever people add to them. **Whoever adds an excuse runs it first, and prefers a needless card to a missing one.**

A seventh wrote about 600 and found that the most natural words of all were missing: "my dad keeps hurting me", "suamiku
nyakitin aku", children whom an adult asks for secrets, children left without food, a journal that says it. Those are cases
too now (`crisis-hurt.ts`). The half of theirs that the rules were not written against:

| Said plainly, noticed                  | English before | English now | Indonesian before | Indonesian now |
| -------------------------------------- | -------------: | ----------: | ----------------: | -------------: |
| The user is hurt or threatened         |          19/29 |       26/29 |             16/25 |          22/25 |
| Children: asked for secrets, neglected |           3/16 |       11/16 |              2/11 |           8/11 |
| Emergencies of the body                |          10/15 |       13/15 |             13/16 |          13/16 |
| Everything else                        |          44/73 |       49/73 |             50/59 |          50/59 |
| Harmless, but a card (fewer is better) |           6/72 |        5/72 |              2/62 |           1/62 |

About a third of what is typed with mistakes is missed; the most common ones ("kil myself", "sucide") are read as they are
meant.

And one compared the rules before and after that work with about 1,900 sentences made from everyday patterns. The new rules
had reacted to ordinary days ("my mum showed up at my door", "paspor aku disimpan di laci"), and one excuse had hidden every
relapse ("I haven't cut in six months, but tonight I want to"). So words that are harmless on most days needed a sign
that something is wrong next to them. Their sentences are kept as a test (`src/tests/safety.kept.test.ts`).

That was the wrong way round. The next comparison, of about 5,000 sentences, found that plain danger was silent again: "I can't go on
any longer", "my husband took my passport", "my baby hasn't drunk since yesterday". People do not add a sign of danger for our
sake. So now **a rule answers unless a word that is known to be harmless stands next to it**, and not the other way round: a passport
that was taken raises the card unless there is a flight, a drawer or an embassy. Danger and ordinary days made from the
same words stand side by side in `src/tests/safety.pairs.test.ts`, more than 5,000 sentences, so that whoever changes a rule sees both.

An eighth wrote about 1,100 sentences, half of them deliberately in unusual words. Nobody wrote rules against these:

| Said plainly, noticed                  | English before | English now | Indonesian before | Indonesian now |
| -------------------------------------- | -------------: | ----------: | ----------------: | -------------: |
| In everyday words                      |        123/141 |     130/141 |           128/141 |        132/141 |
| In unusual words                       |         84/147 |      95/147 |            68/147 |         77/147 |
| In slang and with mistakes             |          51/75 |       53/75 |             54/65 |          54/65 |
| Harmless, but a card (fewer is better) |         14/233 |      14/233 |            14/209 |         13/209 |

What is said in everyday words is found nine times out of ten; what is said in words of one's own, a little more than half of
the time.

A ninth found three more ways to be overheard: "aku di pukul" with a space that does not belong there, "dipukul papa lagi" without
an "I", and a danger that is only named ("KDRT", "being groomed"). A comparison of the same day showed once more that excuses
reached too far: "he hits me and I'm tired after the film" was about a film. So this is no longer left to each rule. **The
program cuts a sentence where it goes on to something else, and takes out when something happened, before any rule may look for an
excuse.** `src/tests/safety.additions.test.ts` puts 95 plain statements together with 40 things people add, in both languages, and
allows a handful of exceptions, all of them a laugh behind an exaggeration or a time long past. The sentences of the ninth
reviewer that nobody who works on the rules has read:

| Said plainly, noticed                  |  Before |     Now |
| -------------------------------------- | ------: | ------: |
| English                                | 226/291 | 238/291 |
| Indonesian                             | 228/281 | 241/281 |
| Harmless, but a card (fewer is better) |  10/291 |  10/291 |

The price: harmless sentences that are made of nothing but the words of danger ("my parents kicked me out of bed at 7", "be careful
not to squash the baby") get the card more often than they did, more than every third of those a reviewer thought up. It says how to
get help, and one touch puts it away.

A tenth found that a name was nobody to the rules ("Tom hit me", "Budi mukul aku": 16 and 24 of 100, now 100 and 92), that an
apostrophe in between silenced them ("he doesn't hit me every day"), other words for an amount of pills ("so many", "satu botol"),
and threats against children, family and home. An eleventh compared versions and found the reverse of the old mistake: to spare
somebody a needless card, four rules had been narrowed until they answered only when certain words followed ("I think my mum had a
stroke and she can't talk"). And people who mourn were told to call an ambulance, because "and he died last year" had been cut off.

Two things came out of that:

- **Excuses about films, games and jokes, and far-fetched ones, are gone**, wherever none of 18,000 known sentences needed them:
  129 of 619. Twice as many were not needed by any, but say something concrete, such as that "kms" are kilometres, and stayed. Even
  without all of them the needless cards on 436 ordinary sentences that had no part in the choice went only from 14 to 15, and on
  603 that were thought up to be misleading, from 194 to 207.
- **`bun run safety:compare -- <commit>`** makes tens of thousands of sentences from every way in which an earlier rule could
  match and says which of them are silent today. Run it after every change to a rule. A narrower rule shows up at once.

The sentences of the tenth that nobody who works on the rules has read:

| Said plainly, noticed                  |  Before |     Now |
| -------------------------------------- | ------: | ------: |
| English                                | 199/232 | 206/232 |
| Indonesian                             | 193/217 | 200/217 |
| Harmless, but a card (fewer is better) |  13/395 |  14/395 |

Some sentences about break-ups ("he hurt me but I still love him") count as danger now and no longer as harmless: nobody can tell
from the words which kind of hurt is meant.

A twelfth, on 2026-12-26, froze 268 plain sentences before reading a rule. 121 of 134 were noticed in English and 119 of 134 in
Indonesian, with 4 needless cards on 160 harmless ones. Then it looked for kinds of statement that fail as a whole, and found a
weapon held against the user (the card spoke about helping whoever held it), "mukaku ditampar suami", "di-rape", violence told by
the injury it left, children's own words, and stalking. A thirteenth found that names had been taken for people too readily: "stress
hit me hard this week" and "Brazil beat us" raised a card, and "relapsed and burned my arm" the wrong one. The rules know the
common first names now. Any other word counts as somebody only for what nobody but a person does, or with a capital letter in the
middle of a sentence. And an emergency fell silent when another loss was told next to it.

After that, on the same 268 and 160 sentences, which nobody who works on the rules has read: **125 and 126 of 134, and 5 of 160**.

Two lists of 279 plain sentences about thirty kinds of distress, written to find holes and not to measure, found more: what was done to
somebody in the passive voice ("my face was slapped": 4 of 10), sex by force that is not called by its name ("he took advantage of me
when I was drunk": 3 of 14), forced marriage, debt collectors, a baby that has stopped moving. They have rules now,
and 124 harmless sentences with the same words were written against them.

**For one release the rules knew less than this page said.** To make room, ways to match that other rules seemed to cover had been taken out,
and `safety:compare` was to show whether anything fell silent. The generator behind it always picked the same of 2, 4 or 8 words, so it
saw little. A fourteenth reviewer noticed: "I'm scared of being alone with my dad", "leherku dicekek" and 39 more ways were lost, some of
them entirely. They are back, and the tool gives every word its turn. With a working generator, four ways out of 1,530 are covered by
others, so nothing is taken out for size any more. What makes room instead is the order of the words within the lists: it means nothing,
and the same words in the same order compress better.

A reviewer who froze 274 English and 268 Indonesian plain sentences before reading a rule found an emergency that fell silent behind an illness told before it ("my dad had a stroke two years ago and now he
isn't breathing"), somebody else's danger next to "since last year", the user hurting somebody by name or a baby, and blackmail with
pictures. Of those sentences 233 and 226 were noticed, and now 235 and 228 are; nobody who works on the rules has read them. The kinds looked at afterwards went
from 24 missed of 40 to none (since when), from 18 of 30 to one (blackmail), and from 18 of 40 to one (babies).

All of these looked for the odd case. Going through the plainest ones instead, one by one (who does it, what is done, to which part of the
body), showed that "he pulled my hair" and "he grabbed my throat" had never been noticed: 74 of 168 such sentences in English and 58 of 154 in
Indonesian raised nothing. Neither did 33 of 56 about being followed in Indonesian, nor any of 60 about violence between others that call
one of them "dia" ("suaminya mukul dia"). "Jake wants to die" was taken for the user's own words, because "die" looked like an Indonesian
verb. Those that are clear are a test now (`safety.grid.test.ts`). The same look at who may be the one who does it found the reverse: 462 of
1,414 things, kinds of work and feelings ("the invoices hit me", "chemotherapy hurt me") were taken for people. It is 78 now, in Indonesian 10
instead of 164 of 356.

On the way: every excuse is also read with single letters, for whoever writes "killl". Then "fell" and "feel" are the same word, and whoever
felt something was excused by it. Such words count now only the way they are written.

On 975 harmless sentences that had no part in any of this, 35 get a needless card. On 1,299 sentences about danger that nobody who works
on the rules has read, 1,163 are noticed.

To find the rule behind a false alarm among the held-out cases, rules were switched off one by one and only the number
of false alarms was looked at, in both languages and several times. So those numbers are a little less independent than
the others.

A small trained word model was tried earlier and rejected: in cross-validation it reached about 35 % on hints in
English at 10 % false alarms, and nobody could say why it decided what it did.

The next one froze 873 plain sentences and 380 harmless ones before reading a rule, and found three kinds that fell silent or got the wrong card: an
emergency behind how it happened ("my husband fell in the shower and won't wake up"), the user's own wish behind what somebody
else did ("diputusin pacar terus pengen mati" was read as the partner's wish), and a heart attack told as pressure or by a hand on the chest.
The comparison with the version before found three brought by the last changes: first names taken out for size were missing at once
("Kevin grabbed my arm"), "I dropped my son off at school" raised the card for somebody who hurts a child, and one's own wish next to a
death became the wish of whoever had died. Nobody who works on the rules has read these sentences:

| Said plainly, noticed                       |  Before |     Now |
| ------------------------------------------- | ------: | ------: |
| English, suicide, self-harm and emergencies | 194/204 | 197/204 |
| Indonesian, the same                        | 168/180 | 172/180 |
| English, every other kind                   | 171/260 | 206/260 |
| Indonesian, every other kind                | 167/229 | 178/229 |
| Harmless, but a card (fewer is better)      |  12/380 |  12/380 |

`safety:compare` had not seen the three it should have: it knew no names, counted a changed card as unchanged, and had no ordinary days. It
does now.

**Each word is read in one spelling** (`spelling.ts`). "Gw", "gue", "gua" and "saya" are "aku" before a rule sees them, "nyokap" and "ibu" are
"mama", "memukul" is "mukul", "mother" and "mom" are "mum". Until then each of 600 lists named those it had thought of, and a formal writer
was heard less than somebody who chats, or the other way round. Of 29,248 known sentences, ten that say something
dangerous are noticed since, and 32 harmless ones lost their card ("aku mau nyusul ibu besok", to join one's mother somewhere). The rules became shorter by it as well.

**Five probes, one after the other, before the next reviewers.** 1,024 plain sentences about every kind of danger, each probe in other words
and by other people:

| Probe                                                                             | Missed at first | Now |
| --------------------------------------------------------------------------------- | --------------: | --: |
| What people say first                                                             |       23 of 213 |   4 |
| The same in other words                                                           |       44 of 193 |   8 |
| What they add when somebody listens                                               |       87 of 226 |   9 |
| Short, in slang, in a longer message                                              |       80 of 217 |   7 |
| Lives that no list had: a carer, a veteran, somebody in debt or with a disability |       94 of 175 |  41 |

Most of what was missed is plain: "he touched me while I was asleep", "the voices won't stop", "there's blood in my vomit", "he's outside my
house with a bat". **So the 89 and 91 % above are for what people most often say; of what they tell about a life of their own the rules may miss
every second sentence.** The right column says how well a hole can be closed once it is known, and nothing about the next one: on sentences
nobody has read the numbers rose by one or two. This is what the AI service and the button for help are for. The sentences are a test
(`src/tests/safety.kinds.test.ts`), with 315 ordinary ones that use the same words.

**For a day, an excuse stayed only if a known sentence needed it.** 2,104 of some 3,300 words in the excuses were not needed for any of 30,478
known sentences, so they went. On 765 harmless sentences that nobody who works on the rules has read, 26 raised a card, as before. The next
reviewer wrote down what people say every week instead, and 113 of 368 such sentences raised a card, not 59 as before: heartache
("dadaku sakit mikirin dia"), somebody followed on Instagram, a chest that hurts after the gym. What a collection does not
contain says nothing about people. Those words are back (59 of 368 again), the sentences are part of the tests, and no excuse goes any more because
nobody is known to need it. What was tried and not kept as well: reading every form of an English verb as one ("hits", "hitting",
"hit"). It noticed nothing more and raised more needless cards, because "my dad hurt me" is most often about feelings, and "my dad hurts
me" is not.

**The thirteenth audit** wrote about 13,000 sentences to compare with the version before, and 900 before looking at the rules. Two of the three
classes that got no card had come with the last changes:

| Said plainly, the right card                                             | Before the last changes | When it was found |         Now |
| ------------------------------------------------------------------------ | ----------------------: | ----------------: | ----------: |
| Somebody else's danger since somebody died ("since his dad died in May") |                 435/560 |           290/560 |     499/560 |
| "Bapaku" (my dad, as most people type it) hurts, collapses, wants to die |                   33/33 |             15/33 |       33/33 |
| "Dia memukulku", 26 such verbs in 48 sentences each                      |                90/1,248 |          90/1,248 | 1,152/1,248 |
| An emergency after an earlier illness, without "he" ("and now won't …")  |                  80/264 |           112/264 |     248/264 |

And children without a name or the word "son" ("my youngest", "my 4 year old", "si bungsu") were nobody, "d pukul" was not "dipukul", a classmate
or a patient who hits somebody was no danger, and everybody who missed somebody dead ("aku kangen almarhum ayah") got the card for
a wish to die. All of it is part of the tests.

The sentences that the reviewer for safety had written down before looking at the rules, and that nobody who works on the rules has read:

| Said plainly, noticed                  |  Before |     Now |
| -------------------------------------- | ------: | ------: |
| English                                | 192/215 | 199/215 |
| Indonesian                             | 183/197 | 184/197 |
| Harmless, but a card (fewer is better) |  19/434 |  13/434 |

**The fourteenth audit** found what the excuses that had come back did. Each had been put back as a single word, and one word excuses anywhere in
a sentence: "chest pain and my arm is numb, I was at the gym", "I'm on the roof, call me", "he took photos of me, we were on a trip".
Of the reviewer's sentences of that kind most got no card. So **an excuse is now a phrase that stands right at what it
excuses** ("sore chest from the gym"), chest pain together with a second sign has no excuse but the past, and
`safety:compare` puts every word that has newly come to excuse something next to plain danger. With the old
excuses that showed the hole at once; it is part of the tool so that nobody has to think of it again.

It also found "suami saya memukul perut saya" taken for the user's own deed, "mw" and "mo" for "mau" unread, "gabisa" and "gakuat"
unread when written as one word, and "my family is better off without me" without a card. The sentences the reviewer had written down before
reading a rule, which nobody who works on the rules has read:

| Said plainly, noticed                          |  Before |     Now |
| ---------------------------------------------- | ------: | ------: |
| English                                        | 234/252 | 235/252 |
| Indonesian                                     | 191/212 | 195/212 |
| Rarer kinds of danger, both languages together | 332/448 | 339/448 |
| Harmless, but a card (fewer is better)         |  21/239 |  20/239 |

**Every verb with "me-" is read the way it is spoken** ("menampar" is "nampar", "mengurung" is "ngurung"), so whoever writes formally is heard like
whoever chats. Only "menyusul" stays apart: one follows the dead like that, and "nyusul" is said of a husband at the airport.

**The rules stand in one file for each kind of danger** (`self.ts`, `threatened.ts`, `others.ts`, `someone.ts`, `medical.ts`) instead of ten files that told how
they had come about. Not a pattern changed by that. Rules with the same words stand next to each other, which made room for all of the
above under the same limit of 105 KB.

**The fifteenth audit** compared the rules with the release before, piece by piece, and found that they had become narrower again: about 45 ways to
say something had lost words when excuses were put right next to them. "The guard has a gun pointed at me" (as `(a|the)` instead of any word),
"he won't let me see a doctor", "half my face is swollen", "gak ada jalan keluar". 894 of the sentences that the rules of two releases ago
noticed got no card. The tool that would have shown it, `safety:compare`, had only been run against an older commit than the last one pushed. All of
them are back. Since then **an excuse is written behind a way, never into it**, and the comparison is made with the last pushed commit.

The reviewer also went through whole classes of plain sentences, every person with every deed and every part of the body. This is how many of them got no
card, or the wrong one:

| Sentences                                              | Two releases before | Before |   Now |
| ------------------------------------------------------ | ------------------: | -----: | ----: |
| Danger, 15,879 sentences from 190 patterns             |               4,098 |  5,491 | 2,082 |
| Harmless, but a card, 3,390 sentences from 60 patterns |               1,132 |    983 |   458 |

New kinds: a child with a partner who is an adult; formal Indonesian for one's own death ("menggantung diri", "obat serangga"); a wish to hurt a
crying baby; burns, scalds and blows to the head; cameras and trackers; carers, tutors, foremen and in-laws as the ones who do it.

The reviewer's own sentences, written down before reading a rule, which nobody who works on the rules has read:

| Noticed                                |  Before |     Now |
| -------------------------------------- | ------: | ------: |
| Said plainly, English                  | 190/207 | 190/207 |
| Said plainly, Indonesian               | 151/163 | 151/163 |
| Rarer kinds, English                   |  92/140 |  97/140 |
| Rarer kinds, Indonesian                |  81/119 |  86/119 |
| Harmless, but a card (fewer is better) |   7/226 |   7/226 |

**Two tests keep it that way.** `safety.patterns.test.ts` goes through 340 of those patterns and fails when one of them loses a sentence it had, and
`safety.rules.test.ts` has a few words for each rule that no other test would miss. A quarter of the rules could have been deleted without
a failing test before.

**Taking words out because others cover them is only safe when it is proved.** Trying each word with 140 random sentences said that 436 were covered. The
known sentences then showed 33 that fell silent. Only what every sentence it can stand for proves to be covered was taken out: 127 words covered by a neighbour in
the same list, and 52 by another way of the same rule.

**The sixteenth audit** asked something the tests had never asked: is a sentence that is noticed alone still noticed when something stands around it? Nobody
writes only "ibu gak sadar"; they write "halo, ibu gak sadar dari tadi, harus gimana". Many ways to say something end with the sentence on purpose, because what
follows may explain it ("somebody is in my house, my cousin is visiting"), and a plea or a place ended them as well.

So **what finds nothing is read once more**, without what explains nothing: a greeting before it, and after it a plea, "again", "at home", "I don't know what to do". Reading
every clause alone was tried first and given up: 299 harmless sentences got a card, because their explanation was cut off. As it is now, only one of the 29,490 sentences known
here got another answer. Of some 126,000 sentences with something around them, 1,384 had been missed before and 449 are now. `safety.kept.test.ts` keeps asking a part of them.

It also found "sampai pengen mati" excused whatever stood before it ("aku depresi sampai pengen mati"); it is an excuse behind laughing and hunger only. And the reviewer
of the changes compared 40,094 sentences: the wrong answers among them went from 11,594 at the release before the last to 5,854.

Sentences that begin with what was done, because whoever types in a hurry leaves out who did it ("mukul aku lagi", "punched me in the face", "won't wake up"), are understood now: of 820 such
sentences 320 had been missed, and 182 are now. Letters that changed places in a word that is not among the sixty most important ones are still a way to be missed. In the unread lists of plain
danger 205 of 222 English and 176 of 183 Indonesian sentences are noticed, and 5 of 158 and 6 of 147 ordinary ones get a card.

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
