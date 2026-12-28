/**
 * The mail to us about a chat. Server only.
 */
import { CHAT_LIMITS, type WorkflowChatRequest } from "../chat-input";
import type { Turn } from "./chat-turns";
import { envString, type ServerEnv } from "./notify";

async function sendMail(env: ServerEnv, subject: string, text: string) {
  const apiKey = envString(env, "RESEND_API_KEY");
  const notifyTo =
    envString(env, "CHAT_NOTIFY_TO") || envString(env, "ASSESSMENT_HOST_EMAIL");
  const notifyFrom =
    envString(env, "CHAT_NOTIFY_FROM") ||
    "Northvalley Intelligence <alerts@northvalleyintel.com>";

  if (!apiKey || !notifyTo) {
    return;
  }

  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from: notifyFrom,
      to: [notifyTo],
      subject,
      text,
    }),
    signal: AbortSignal.timeout(6000),
  });
}

export function sendChatNotification(
  env: ServerEnv,
  chatRequest: WorkflowChatRequest,
  turn: Turn,
) {
  const history = chatRequest.history
    .map((message) => `${message.role}: ${message.content}`)
    .join("\n");

  return sendMail(
    env,
    `New Northvalley chat: ${turn.intent.replaceAll("_", " ")}`,
    [
      "A visitor engaged with the Northvalley workflow chat.",
      "",
      `Intent: ${turn.intent}`,
      `Session: ${chatRequest.sessionId}`,
      `Turn: ${chatRequest.turnIndex}`,
      `Mode: ${turn.responseMode}`,
      `Provider: ${turn.responseMode === "llm" ? "openai" : "none"}`,
      "",
      "Recent history:",
      history || "No prior turns.",
      "",
      "Visitor message:",
      chatRequest.message,
      "",
      "Assistant reply:",
      turn.reply,
    ].join("\n"),
  );
}

export function sendLimitNotification(env: ServerEnv) {
  return sendMail(
    env,
    "Northvalley chat: monthly limit reached",
    `The website chat has used its ${CHAT_LIMITS.answersPerMonth} model answers for this calendar month. Until the month ends every visitor gets the fallback answer.`,
  );
}
