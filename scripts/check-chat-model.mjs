/**
 * One small real request before the production deploy writes the model key: a
 * key that cannot ask the chat's model must not reach the site. It is the
 * request the chat makes, with a few words in place of the prompt. Prints the
 * status code only.
 */
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export async function chatModelStatus(apiKey, send = fetch) {
  const model = readFileSync("src/lib/workflow-chat.ts", "utf8").match(
    /CHAT_MODEL = "([^"]+)"/,
  )[1];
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
  return response?.status ?? 0;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const status = await chatModelStatus(process.env.OPENAI_API_KEY);
  console.log(`OpenAI answered with status ${status}.`);
  if (status !== 200) {
    console.error(
      "::error::The key in OPENAI_API_KEY cannot use the chat's model, so nothing is deployed. Check the key, its permissions and the account's credit.",
    );
    process.exit(1);
  }
}
