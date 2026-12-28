import { FALLBACK_REPLY, SESSION_LIMIT_REPLY } from "../../src/lib/chat-texts";
import { addressKey } from "../../src/lib/chat-input";
import {
  askChatModel,
  CHAT_MODEL,
  hasContactInfo,
  isLiveSite,
  isLocalTestRequest,
  isLocalUrl,
  normalizeWorkflowChatRequest,
  type WorkflowChatRequest,
} from "../../src/lib/workflow-chat";
import {
  mailAboutTurn,
  mailWhileRateLimited,
} from "../../src/lib/server/chat-mail";
import {
  checkRateLimit,
  finishTurn,
  reserveTurn,
  type D1Database,
  type Gate,
  type Turn,
} from "../../src/lib/server/chat-turns";

type FunctionContext = {
  request: Request;
  env: WorkflowChatFunctionEnv;
  waitUntil?: (promise: Promise<unknown>) => void;
};

type WorkflowChatFunctionEnv = {
  [key: string]: unknown;
  WORKFLOW_CHAT_DB?: D1Database;
};

export async function onRequestPost({
  request,
  env,
  waitUntil,
}: FunctionContext) {
  const body = await request.json().catch(() => null);
  const chatRequest = normalizeWorkflowChatRequest(body);

  if (!chatRequest) {
    return json({ error: "Message is required." }, 400);
  }

  const clientIp = request.headers.get("cf-connecting-ip") || "local";
  const ipHash = await hashValue(addressKey(clientIp));
  // A test on this machine: no bot check, nothing stored, nothing sent.
  const testMode = isLocalTestRequest(request.url, env.WORKFLOW_CHAT_TEST_MODE);
  // Previews share the production database: they do not touch it.
  const live = isLiveSite(request.url);

  if (!testMode) {
    const turnstile = await verifyTurnstile(
      env,
      chatRequest.turnstileToken,
      clientIp,
    );
    if (!turnstile.ok) {
      return json(
        { error: "Please complete the verification and try again." },
        403,
      );
    }
  }

  if (chatRequest.sessionId === "anonymous") {
    chatRequest.sessionId = `anon-${ipHash.slice(0, 32)}`;
  }

  const db = testMode || !live ? undefined : env.WORKFLOW_CHAT_DB;
  const contact = hasContactInfo(chatRequest.message);
  let limitsReadable = true;
  try {
    const rateLimit = await checkRateLimit(
      env,
      db,
      chatRequest.sessionId,
      ipHash,
    );
    if (!rateLimit.ok) {
      if (contact) {
        waitUntil?.(mailWhileRateLimited(env, db, chatRequest, ipHash));
      }
      return json(
        { error: "Please wait a moment, then send your message again." },
        429,
      );
    }
  } catch {
    limitsReadable = false;
  }

  const work = (async () => {
    const gate: Gate = testMode
      ? { verdict: "ask", firstTurn: false }
      : await reserveTurn(
          limitsReadable ? db : undefined,
          chatRequest,
          ipHash,
          contact,
        );
    const turn = await answerTurn(
      env,
      request.url,
      testMode,
      chatRequest,
      gate.verdict,
    );
    if (contact) {
      turn.intent = "contact_given";
    }
    return { gate, turn };
  })();
  // Registered before anything is awaited: reserving, asking, finishing and
  // the mail all complete even when the visitor leaves.
  waitUntil?.(
    work.then(async ({ gate, turn }) => {
      await finishTurn(db, gate.id, turn);
      if (!testMode && live) {
        await mailAboutTurn(env, db, chatRequest, contact, gate, turn, ipHash);
      }
    }),
  );
  const { turn } = await work;

  return json({
    reply: turn.reply,
    mode: turn.answered ? "llm" : "deterministic_fallback",
    provider: turn.responseMode === "llm" ? "openai" : "none",
    model: turn.responseMode === "llm" ? CHAT_MODEL : "none",
  });
}

export async function onRequestGet() {
  return json({ error: "Method not allowed." }, 405);
}

async function answerTurn(
  env: WorkflowChatFunctionEnv,
  requestUrl: string,
  testMode: boolean,
  chatRequest: WorkflowChatRequest,
  verdict: Gate["verdict"],
): Promise<Turn> {
  const turn: Turn = {
    intent: "fallback",
    reply: verdict === "session_limit" ? SESSION_LIMIT_REPLY : FALLBACK_REPLY,
    responseMode:
      verdict === "daily_limit" || verdict === "monthly_limit"
        ? verdict
        : "deterministic_fallback",
    answered: false,
  };
  // Another model address is honoured only in a local test, and only if local.
  const testUrl = envString(env, "WORKFLOW_CHAT_TEST_OPENAI_URL");
  const url =
    testMode && isLocalUrl(requestUrl) && isLocalUrl(testUrl)
      ? testUrl
      : undefined;
  const apiKey = envString(env, "OPENAI_API_KEY") || (url ? "local-test" : "");

  if (verdict !== "ask" || !apiKey) {
    return turn;
  }

  turn.responseMode = "llm";
  try {
    turn.reply = await askChatModel(chatRequest, { apiKey, url });
    turn.intent = "conversation";
    turn.answered = true;
  } catch (error) {
    // The status or the kind of failure only: no key, no visitor text.
    const reason = error instanceof Error ? error : new Error("unknown");
    turn.modelRefused = /^provider_(401|403|429)$/.test(reason.message)
      ? reason.message.slice("provider_".length)
      : undefined;
    console.warn(
      "workflow_chat_model_failed",
      /^(provider_\d+|answer_rejected)$/.test(reason.message)
        ? reason.message
        : reason.name,
    );
  }
  return turn;
}

async function verifyTurnstile(
  env: WorkflowChatFunctionEnv,
  token: string,
  clientIp: string,
) {
  if (
    envString(env, "WORKFLOW_CHAT_TEST_BYPASS_TURNSTILE") === "true" &&
    (clientIp === "local" || clientIp === "127.0.0.1" || clientIp === "::1")
  ) {
    return { ok: true };
  }

  const secret = envString(env, "TURNSTILE_SECRET_KEY");

  if (!secret) {
    return { ok: true };
  }

  if (!token) {
    return { ok: false };
  }

  const response = await fetchWithTimeout(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      body: new URLSearchParams({
        secret,
        response: token,
        remoteip: clientIp,
      }),
    },
    5000,
  );

  if (!response.ok) {
    return { ok: false };
  }

  const data = (await response.json().catch(() => ({}))) as {
    success?: boolean;
  };
  return { ok: data.success === true };
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
    },
  });
}

function envString(env: WorkflowChatFunctionEnv, key: string) {
  const value = env[key];
  return typeof value === "string" ? value : "";
}

async function hashValue(value: string) {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function fetchWithTimeout(
  input: string,
  init: RequestInit,
  timeoutMs: number,
) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await Promise.race([
      fetch(input, { ...init, signal: controller.signal }),
      new Promise<Response>((_, reject) => {
        setTimeout(() => reject(new Error("provider_timeout")), timeoutMs);
      }),
    ]);
  } finally {
    clearTimeout(timeout);
  }
}
