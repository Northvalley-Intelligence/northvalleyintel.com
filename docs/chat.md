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

A token is at least one byte of UTF-8, so bytes bound tokens in any script. The
request builder gives history and message together at most 7,500 bytes (the
newest entries first). The prompt is fixed English text: 11,565 characters,
2,419 tokens with the `o200k_base` tokenizer (the newest published one; the
model's own is not published), counted here as 4,000 for margin. A test keeps
the prompt under 12,800 bytes. Every input token is taken at the cache write
price, the dearest.

| Worst case for one answer | tokens | cost |
|---|---|---|
| Prompt | 4,000 | |
| History and message | 7,500 | |
| Message framing | 100 | |
| Input | 11,600 | $0.0145 |
| Output, answer and reasoning | 1,000 | $0.0050 |
| Total | | $0.0195 |

**2,000 answers a month, at most $39.** Ordinary English text costs about half
of that.

## Limits

| Limit | Value | Counted by |
|---|---|---|
| Per minute / hour | 6 / 30 | session or address |
| Per conversation | 20 visitor messages | session id (a new one on each page load) |
| Per address per day | 40 | hash of the IPv4 address or IPv6 /64, last 24 hours |
| Whole site per day (UTC) | 200 model requests | rows of provider `openai` with `response_mode = 'llm'` |
| Whole site per month (UTC) | 2,000 model requests | the same rows |
| Chat mails per day (UTC) | 60, at most 3 for one address | rows with `calendar_invite = 'mail_sent'` |

The turn is written before the model is asked and counted with those written
before it, so requests sent at the same moment cannot pass a limit together. A
refused turn is marked at once. Every request to the model counts, also one
whose answer was thrown away: it can be billed. When the counts cannot be read,
the model is not asked.

The `calendar_invite` column has no other use any more; it marks mailed turns.
`reviewed_notes = 'model_refused'` marks a turn the model refused.

## Mail to us

- The chat at its first answered turn, and whenever a message holds contact
  details, also when it was sent too fast to be answered. At most 3 a day for
  one address and 60 in all; one more mail says when the 60 are used up. Chats
  and contacts over a cap are still in the table (of the messages sent too fast,
  the first 3 of an address each day).
  When the counts cannot be read, only contact details are mailed, uncounted.
- One mail when the day's or the month's limit is reached.
- One mail a day when the model answers 401, 403 or 429.

## Hosts

Only `northvalleyintel.com` and `www.northvalleyintel.com` read and write the
database, ask the model and send mail. Every other host, previews included,
answers with the fallback.

## What the model never gets

Email addresses, phone numbers (US numbers, and `+` with 8 to 15 digits),
street addresses, Social Security numbers (written with dashes or spaces) and
card numbers (13 to 19 digits that pass the card checksum) are replaced before
the request, in the message and in the history. This is for the model only: the stored turn and the
mail to us keep the visitor's own text. An answer with a dollar figure or with
the prompt's canary word, or an empty one, is replaced by the fallback.

Not caught: seven-digit local phone numbers, email or street addresses written
out in words, and private numbers written without separators or with dots (a
card number written as one run of digits is caught; a Social Security number so
written is not).

## Key

`OPENAI_API_KEY` is one GitHub Actions secret. The production deploy writes it
to the Pages project, after one small real request with the chat's model. It
is retried twice; status 400, 401, 403 or 404 stops the deploy, any other
failure prints a warning and the deploy goes on. A read of the model's entry is
not used for that check, because a key limited to model requests may not be
allowed to read it. The deploy also stops when `TURNSTILE_SECRET_KEY` is not
among the production variables.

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
