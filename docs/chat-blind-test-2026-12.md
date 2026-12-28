# Blind comparison of the old and the new chat

**Result: not run yet.** It needs the repository secret `OPENAI_API_KEY`, then
the label `chat-blind-test` on the pull request.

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

To be filled in after the run: both graders' tables, the key, the averages, the
prompts that failed and what was changed. No personal data.
