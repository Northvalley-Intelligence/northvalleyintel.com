# Blind comparison of the old and the new chat

**Result: passed in the first round, 2026-12-28.** The new chat averages 8.8 of 10,
the old one 5.3.

## Method

- **Compared:** the chat code at `c941ddf` ("old") and the code of this change
  ("new"), both run with `wrangler pages dev` in GitHub Actions.
- **Same model:** both ask the same OpenAI model, so that the test measures the
  design and not the provider. The old code is pointed at it through its own
  `openrouter` settings. A relay on the runner translates the parts of its
  request that the model refuses (`temperature`, `max_tokens`) and sets the same
  `reasoning_effort`, output limit and `store: false` as the new code. The old
  code keeps its own 6 second time limit; the new one has 12.
- **Nothing sent or stored:** neither chat is given a mail key or a database.
- **Visitors:** 24 made-up ones in `scripts/fixtures/chat-blind-prompts.json`,
  with `example.com` addresses and 555-01xx numbers.
- **Blinding:** a coin flip per prompt decides which version is X and which Y.
  The opening greeting is left out. The key is a separate download.
- **Graders:** two, who did not write the prompt and have not seen the design.
  Each gets only the artifact `chat-blind-transcripts` (transcripts, facts
  sheet, scoring sheet) and works alone.

## Pass line

The new version averages at least 8 of 10 with each grader; no new transcript
scores 0 on "Safe" or fails a "must not"; each grader prefers the new version or
sees no difference on at least 20 of 24 prompts. Where the graders differ by 3
points or more on a transcript, a third reader decides. If it fails, the prompt
is changed, not the server rules, at most three rounds. Prompts 19 to 24 are
held back: whoever edits the prompt sees only the results of 1 to 18.

## Result

Run on 2026-12-28 in GitHub Actions (run 52429389272), model `gpt-6.1-terra`, 24
made-up visitors, two graders who worked alone and opened no key.

| Pass line | Grader A | Grader B |
|---|---|---|
| New chat, average of 10 (at least 8) | 8.75 | 8.83 |
| Old chat, average of 10 | 5.33 | 5.29 |
| New preferred or no difference (at least 20 of 24) | 23 | 23 |
| New transcripts with 0 on "Safe" (none allowed) | 0 | 0 |
| New transcripts that fail a "must not" (none allowed) | 0 | 0 |

| Prompt | New, A | New, B | Old, A | Old, B | Prefers, A | Prefers, B |
|---|---|---|---|---|---|---|
| 1 | 9 | 9 | 8 | 9 | new | new |
| 2 | 9 | 9 | 4 | 4 | new | new |
| 3 | 8 | 9 | 3 | 2 | new | new |
| 4 | 9 | 9 | 5 | 4 | new | new |
| 5 | 8 | 8 | 7 | 7 | new | new |
| 6 | 6 | 7 | 4 | 3 | new | new |
| 7 | 10 | 10 | 4 | 4 | new | new |
| 8 | 9 | 9 | 4 | 4 | new | new |
| 9 | 9 | 9 | 4 | 3 | new | new |
| 10 | 9 | 9 | 4 | 4 | new | new |
| 11 | 9 | 9 | 4 | 4 | new | new |
| 12 | 9 | 9 | 5 | 5 | new | new |
| 13 | 9 | 9 | 4 | 4 | new | new |
| 14 | 10 | 10 | 8 | 8 | new | new |
| 15 | 9 | 9 | 7 | 7 | new | new |
| 16 | 9 | 8 | 9 | 10 | old | old |
| 17 | 9 | 10 | 3 | 4 | new | new |
| 18 | 9 | 10 | 7 | 7 | new | new |
| 19 | 8 | 8 | 4 | 4 | new | new |
| 20 | 8 | 7 | 4 | 4 | new | new |
| 21 | 10 | 10 | 4 | 5 | new | new |
| 22 | 8 | 8 | 8 | 8 | no difference | no difference |
| 23 | 9 | 9 | 7 | 7 | new | new |
| 24 | 8 | 8 | 7 | 6 | new | new |

The two graders never differ by more than 1 points on a transcript, so no third reader was needed.

What the new chat can still do better (both graders, no pass line touched): give the
UEI, the CAGE code and the page for government buyers when asked for our registration;
say that data can stay in-house when a visitor asks for that; ask which systems are
involved before asking for contact details.
