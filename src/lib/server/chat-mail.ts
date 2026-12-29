/**
 * The mail to us about a chat. Server only.
 */
import { CHAT_LIMITS, type WorkflowChatRequest } from "../chat-input";
import {
  claimChatMail,
  firstModelRefusal,
  storeUnansweredTurn,
  type D1Database,
  type Gate,
  type Turn,
} from "./chat-turns";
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

function sendChatNotification(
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

/**
 * What we are told about one turn: the chat itself at its start and whenever it
 * holds a contact, a limit that filled up, and a model that refuses us.
 */
export async function mailAboutTurn(
  env: ServerEnv,
  db: D1Database | undefined,
  chatRequest: WorkflowChatRequest,
  contact: boolean,
  gate: Gate,
  turn: Turn,
  ipHash: string,
) {
  const mails: Array<Promise<unknown>> = [];
  const wanted = contact || (gate.verdict === "ask" && gate.firstTurn);
  // Without a database nothing can be counted, and a contact still goes.
  if (wanted) {
    mails.push(sendWithinCaps(env, db, gate.id, ipHash, chatRequest, turn));
  }

  if (gate.tellLimit) {
    const [period, most] =
      gate.verdict === "daily_limit"
        ? ["day", CHAT_LIMITS.answersPerDay]
        : ["month", CHAT_LIMITS.answersPerMonth];
    mails.push(
      sendMail(
        env,
        `Northvalley chat: ${period} limit reached`,
        `The website chat has used its ${most} model answers for this ${period} (UTC). Until it ends every visitor gets the fallback answer.`,
      ),
    );
  }

  if (turn.modelRefused && db && gate.id !== undefined) {
    const first = await firstModelRefusal(db, gate.id).catch(() => false);
    if (first) {
      mails.push(
        sendMail(
          env,
          "Northvalley chat: the model refuses requests",
          `OpenAI answered with status ${turn.modelRefused}. Visitors get the fallback answer. Check the key, its permissions and the account's credit and limits.`,
        ),
      );
    }
  }

  await Promise.allSettled(mails);
}

/** A contact sent too fast to be answered still reaches us. */
export async function mailWhileRateLimited(
  env: ServerEnv,
  db: D1Database | undefined,
  chatRequest: WorkflowChatRequest,
  ipHash: string,
) {
  if (!db) {
    return;
  }
  const turn: Turn = {
    intent: "contact_given",
    reply: "(not answered: too many messages at once)",
    responseMode: "deterministic_fallback",
    answered: false,
  };
  try {
    const id = await storeUnansweredTurn(db, chatRequest, ipHash);
    if (id !== null) {
      await sendWithinCaps(env, db, id, ipHash, chatRequest, turn);
    }
  } catch {
    // Not stored, so the mail is the only copy.
    await sendChatNotification(env, chatRequest, turn);
  }
}

async function sendWithinCaps(
  env: ServerEnv,
  db: D1Database | undefined,
  id: number | undefined,
  ipHash: string,
  chatRequest: WorkflowChatRequest,
  turn: Turn,
) {
  const claim =
    db && id !== undefined
      ? await claimChatMail(db, id, ipHash).catch(() => "send" as const)
      : "send";
  if (claim === "send") {
    await sendChatNotification(env, chatRequest, turn);
  }
  if (claim === "tell_full") {
    await sendMail(
      env,
      "Northvalley chat: today's limit of chat mails is reached",
      `Today's limit of ${CHAT_LIMITS.chatMailsPerDay} chat mails is reached, read the table. Until the day ends (UTC) further chats and contacts are stored in workflow_chat_turns without a mail.`,
    );
  }
}
