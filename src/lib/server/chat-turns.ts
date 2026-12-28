/**
 * The stored chat turns and the limits counted from them. Server only.
 */
import { CHAT_LIMITS, type WorkflowChatRequest } from "../chat-input";
import { CHAT_MODEL } from "../workflow-chat";
import { envString, type ServerEnv } from "./notify";

type D1Statement = {
  run: () => Promise<unknown>;
  first: <T = unknown>() => Promise<T | null>;
};

export type D1Database = {
  prepare: (query: string) => {
    bind: (...values: unknown[]) => D1Statement;
  };
};

export type Turn = {
  intent: "contact_given" | "conversation" | "fallback";
  reply: string;
  // "llm" means the model was asked, whatever became of its answer: the
  // monthly ceiling counts these rows.
  responseMode: "llm" | "deterministic_fallback" | "monthly_limit";
  answered: boolean;
};

export type Gate = {
  verdict: "ask" | "session_limit" | "monthly_limit" | "unreadable";
  id?: number;
  firstTurn: boolean;
  tellMonthlyLimit?: boolean;
};

export async function checkRateLimit(
  env: ServerEnv,
  db: D1Database | undefined,
  sessionId: string,
  ipHash: string,
) {
  if (!db) {
    return { ok: true };
  }

  const now = new Date();
  const oneMinuteAgo = new Date(now.getTime() - 60 * 1000).toISOString();
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000).toISOString();
  const minuteLimit = Number(
    envString(env, "CHAT_RATE_LIMIT_PER_MINUTE") || "6",
  );
  const hourLimit = Number(envString(env, "CHAT_RATE_LIMIT_PER_HOUR") || "30");

  const minuteCount = await db
    .prepare(
      `select count(*) as count
     from workflow_chat_turns
     where created_at >= ?
       and (session_id = ? or ip_hash = ?)`,
    )
    .bind(oneMinuteAgo, sessionId, ipHash)
    .first<{ count: number }>();
  const hourCount = await db
    .prepare(
      `select count(*) as count
     from workflow_chat_turns
     where created_at >= ?
       and (session_id = ? or ip_hash = ?)`,
    )
    .bind(oneHourAgo, sessionId, ipHash)
    .first<{ count: number }>();

  return {
    ok:
      Number(minuteCount?.count || 0) < minuteLimit &&
      Number(hourCount?.count || 0) < hourLimit,
  };
}

/**
 * Writes the turn before the model is asked and counts it with all the others,
 * so that requests sent at the same moment cannot all slip under a limit.
 * When the counts cannot be read, the model is not asked.
 */
export async function reserveTurn(
  db: D1Database | undefined,
  chatRequest: WorkflowChatRequest,
  ipHash: string,
  contact: boolean,
): Promise<Gate> {
  const unreadable: Gate = {
    verdict: "unreadable",
    firstTurn: chatRequest.turnIndex === 0,
  };
  if (!db) {
    return unreadable;
  }

  try {
    const now = new Date();
    const row = await db
      .prepare(
        `insert into workflow_chat_turns (
          session_id, turn_index, intent, user_message, assistant_reply,
          response_mode, provider, model, ip_hash, history_json, created_at
        ) values (?, ?, ?, ?, '', 'llm', 'openai', ?, ?, ?, ?) returning id`,
      )
      .bind(
        chatRequest.sessionId,
        chatRequest.turnIndex,
        contact ? "contact_given" : "conversation",
        chatRequest.message,
        CHAT_MODEL,
        ipHash,
        JSON.stringify(chatRequest.history),
        now.toISOString(),
      )
      .first<{ id: number }>();
    if (!row) {
      return unreadable;
    }
    unreadable.id = row.id;

    const inSession = await count(db, "session_id = ?", chatRequest.sessionId);
    const gate: Gate = {
      verdict: "ask",
      id: row.id,
      firstTurn: inSession === 1,
    };
    const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
    const inDay = await count(
      db,
      "ip_hash = ? and created_at >= ?",
      ipHash,
      dayAgo,
    );
    if (
      inSession > CHAT_LIMITS.perSession ||
      inDay > CHAT_LIMITS.perAddressPerDay
    ) {
      return { ...gate, verdict: "session_limit" };
    }

    const month = `${now.toISOString().slice(0, 7)}-01T00:00:00.000Z`;
    const inMonth = await count(
      db,
      "response_mode = 'llm' and created_at >= ?",
      month,
    );
    if (inMonth <= CHAT_LIMITS.answersPerMonth) {
      return gate;
    }

    // One mail a month: only the first refused row sends it.
    await db
      .prepare(
        "update workflow_chat_turns set response_mode = 'monthly_limit' where id = ?",
      )
      .bind(row.id)
      .run();
    const first = await db
      .prepare(
        "select min(id) as id from workflow_chat_turns where response_mode = 'monthly_limit' and created_at >= ?",
      )
      .bind(month)
      .first<{ id: number }>();
    return {
      ...gate,
      verdict: "monthly_limit",
      tellMonthlyLimit: first?.id === row.id,
    };
  } catch {
    console.warn("workflow_chat_limits_unreadable");
    return unreadable;
  }
}

async function count(db: D1Database, where: string, ...values: unknown[]) {
  const row = await db
    .prepare(`select count(*) as count from workflow_chat_turns where ${where}`)
    .bind(...values)
    .first<{ count: number }>();
  if (!row) {
    throw new Error("count_unreadable");
  }
  return Number(row.count);
}

export async function finishTurn(
  db: D1Database | undefined,
  id: number | undefined,
  turn: Turn,
) {
  if (!db || id === undefined) {
    return;
  }

  await db
    .prepare(
      `update workflow_chat_turns
       set intent = ?, assistant_reply = ?, response_mode = ?, provider = ?, model = ?
       where id = ?`,
    )
    .bind(
      turn.intent,
      turn.reply,
      turn.responseMode,
      turn.responseMode === "llm" ? "openai" : "none",
      turn.responseMode === "llm" ? CHAT_MODEL : "none",
      id,
    )
    .run();
}
