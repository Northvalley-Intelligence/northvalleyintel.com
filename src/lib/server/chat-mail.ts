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
) {
  const mails: Array<Promise<unknown>> = [];
  const wanted = contact || (gate.verdict === "ask" && gate.firstTurn);
  // Without a database nothing can be counted, and a contact still goes.
  if (wanted && (await claimed(db, gate.id))) {
    mails.push(sendChatNotification(env, chatRequest, turn));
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
  const wanted = await storeUnansweredTurn(db, chatRequest, ipHash).catch(
    () => true,
  );
  if (wanted) {
    await sendChatNotification(env, chatRequest, {
      intent: "contact_given",
      reply: "(not answered: too many messages at once)",
      responseMode: "deterministic_fallback",
      answered: false,
    });
  }
}

async function claimed(db: D1Database | undefined, id: number | undefined) {
  if (!db || id === undefined) {
    return true;
  }
  return claimChatMail(db, id).catch(() => true);
}
