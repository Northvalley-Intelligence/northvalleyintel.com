# Website chat

One request per visitor message: a system prompt built from `src/lib/site.ts`
(`buildChatSystemPrompt()` in `src/lib/workflow-chat.ts`), the recent history,
and the new message. No tools, no web search, no file access, no streaming, no
retry.

## Model and price

Read from OpenAI's documentation on 2026-12-28.

| | |
|---|---|
| Model (`CHAT_MODEL`) | `gpt-6.1-terra` |
| Why this one | The small, fast model of the current generation. OpenAI names it as the replacement for `gpt-5-mini`; `gpt-6-luna` replaces `gpt-5-nano`. |
| Endpoint | `/v1/chat/completions` |
| Parameters | `reasoning_effort: "low"`, `max_completion_tokens: 1000` (answer and reasoning together), `store: false` |
| Price per million tokens | input $1.00, cached input $0.05, cache write $1.25, output $5.00 |
| Time limit | 12 seconds, then the fallback |

Sources: <https://developers.openai.com/api/docs/pricing>,
<https://developers.openai.com/api/docs/models/gpt-6.1-terra>,
<https://developers.openai.com/api/docs/deprecations>,
<https://developers.openai.com/api/docs/guides/your-data>.

`store: false` keeps the request out of OpenAI's stored completions. It does not
change OpenAI's abuse monitoring logs, which are kept up to 30 days by default,
or its prompt cache, kept at most 24 hours.

## Monthly ceiling

The highest a single answer can cost, taking every input token at the cache
write price:

| | tokens | cost |
|---|---|---|
| Prompt (about 11,500 characters) | about 3,000 | |
| History, at most 12 entries of 600 characters | at most 7,200 | |
| Message, at most 1,200 characters | at most 1,200 | |
| Input, one token per character for history and message | 11,400 | $0.0143 |
| Output | 1,000 | $0.0050 |
| One answer, worst case | | $0.0193 |

**2,000 answers a month, at most about $39.** English text needs about a quarter
of those history and message tokens, which puts a full month near $23. The
design asked for 3,000 answers; with that number the worst case is about $58,
above the limit of $40, so the number was lowered.

## Limits

| Limit | Value | Counted by |
|---|---|---|
| Per minute / hour | 6 / 30 | session or address |
| Per conversation | 20 visitor messages | session id (a new one on each page load) |
| Per address per day | 40 | hash of the address, last 24 hours |
| Per calendar month (UTC) | 2,000 model requests | rows with `response_mode = 'llm'` |

The turn is written before the model is asked and counted with the others, so
requests sent at the same moment cannot pass a limit together. Every request to
the model counts, also one whose answer was thrown away: it can be billed. When
the counts cannot be read, the model is not asked. One mail says that the month
is full.

## What the model never gets

Email addresses, US phone numbers, street addresses, Social Security numbers
(written with dashes or spaces) and card-like numbers of 13 to 19 digits are
replaced before the request, in the message and in the history. This is for the
model only: the stored turn and the mail to us keep the visitor's own text. The history comes from the browser
and is treated as untrusted text. An answer with a dollar figure or with the
prompt's canary word, or an empty one, is replaced by the fallback.

## Key

`OPENAI_API_KEY` is one GitHub Actions secret. The production deploy writes it
to the Pages project; pull request previews do not have it and answer with the
fallback.

## Tests

- `npm run test:chat`: behaviour with a stub model, and checks on the files.
- `WORKFLOW_CHAT_TEST_MODE=true` skips the bot check, stores nothing and sends
  nothing, and works only for a request to `localhost`, `127.0.0.1` or `[::1]`.
  A production deploy fails if it is among the production variables.
- [Blind comparison](chat-blind-test-2026-12.md): label `chat-blind-test`.

## No longer used

The calendar invite and the other model providers are gone. These Pages
variables can be removed by the owner once the new chat is live:
`AI_CHAT_*`, `OPENROUTER_*`, `GEMINI_*`, `LOCAL_LLM_*`, `GOOGLE_CALENDAR_*`.
