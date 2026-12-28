/**
 * One small real request before the production deploy writes the model key: a
 * key that cannot ask the chat's model must not reach the site. It is the
 * request the chat makes, with a few words in place of the prompt. Prints the
 * status code only.
 */
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

// The answers that say the key or the request is wrong. Anything else passes:
// the site falls back by itself when the model does not answer.
const stops = [400, 401, 403, 404];

export async function chatModelStatus(apiKey, send = fetch, pauseMs = 5000) {
  const model = readFileSync("src/lib/workflow-chat.ts", "utf8").match(
    /CHAT_MODEL = "([^"]+)"/,
  )[1];
  let status = 0;
  // One request and two retries.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    if (attempt) {
      await new Promise((done) => setTimeout(done, pauseMs));
    }
    const response = await send("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model,
        store: false,
        reasoning_effort: "low",
        max_completion_tokens: 1000,
        messages: [{ role: "user", content: "Reply with: ok" }],
      }),
      signal: AbortSignal.timeout(30000),
    }).catch(() => null);
    status = response?.status ?? 0;
    if (status === 200 || stops.includes(status)) {
      break;
    }
  }
  return status;
}

export function stopsDeploy(status) {
  return stops.includes(status);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const status = await chatModelStatus(process.env.OPENAI_API_KEY);
  console.log(`OpenAI answered with status ${status}.`);
  if (stopsDeploy(status)) {
    console.error(
      "::error::The key in OPENAI_API_KEY cannot use the chat's model, so nothing is deployed. Check the key and its permissions.",
    );
    process.exit(1);
  }
  if (status !== 200) {
    console.log(
      "::warning::The model did not answer the check. The deploy goes on; the chat shows its fallback until the model answers. Check the account's credit and limits.",
    );
  }
}
