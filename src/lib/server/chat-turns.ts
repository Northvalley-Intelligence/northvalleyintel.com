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
  responseMode:
    | "llm"
    | "deterministic_fallback"
    | "daily_limit"
    | "monthly_limit";
  answered: boolean;
  // The status, when the model refused the key or the rate.
  modelRefused?: string;
};

export type Gate = {
  verdict:
    | "ask"
    | "session_limit"
    | "daily_limit"
    | "monthly_limit"
    | "unreadable";
  id?: number;
  firstTurn: boolean;
  // True for the first turn refused in that day or month.
  tellLimit?: boolean;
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

export function periodStart(period: "day" | "month") {
  const now = new Date().toISOString();
  return period === "day"
    ? `${now.slice(0, 10)}T00:00:00.000Z`
    : `${now.slice(0, 7)}-01T00:00:00.000Z`;
}

/**
 * Writes the turn before the model is asked and counts it with all those
 * written before it, so that requests sent at the same moment cannot all slip
 * under a limit. When the counts cannot be read, the model is not asked.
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
    const id = await insertTurn(db, chatRequest, ipHash, {
      intent: contact ? "contact_given" : "conversation",
      responseMode: "llm",
      provider: "openai",
      model: CHAT_MODEL,
    });
    unreadable.id = id;

    const inSession = await count(
      db,
      "session_id = ? and id <= ?",
      chatRequest.sessionId,
      id,
    );
    const gate: Gate = { verdict: "ask", id, firstTurn: inSession === 1 };
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const fromAddress = await count(
      db,
      "ip_hash = ? and created_at >= ? and id <= ?",
      ipHash,
      dayAgo,
      id,
    );
    if (
      inSession > CHAT_LIMITS.perSession ||
      fromAddress > CHAT_LIMITS.perAddressPerDay
    ) {
      await refuse(db, id, "deterministic_fallback");
      return { ...gate, verdict: "session_limit" };
    }

    for (const [verdict, period, most] of [
      ["daily_limit", "day", CHAT_LIMITS.answersPerDay],
      ["monthly_limit", "month", CHAT_LIMITS.answersPerMonth],
    ] as const) {
      const since = periodStart(period);
      const asked = await count(
        db,
        "response_mode = 'llm' and provider = 'openai' and created_at >= ? and id <= ?",
        since,
        id,
      );
      if (asked > most) {
        await refuse(db, id, verdict);
        const tellLimit = await isFirst(
          db,
          "response_mode",
          verdict,
          since,
          id,
        );
        return { ...gate, verdict, tellLimit };
      }
    }
    return gate;
  } catch {
    console.warn("workflow_chat_limits_unreadable");
    return unreadable;
  }
}

async function insertTurn(
  db: D1Database,
  chatRequest: WorkflowChatRequest,
  ipHash: string,
  turn: {
    intent: string;
    responseMode: string;
    provider: string;
    model: string;
  },
) {
  const row = await db
    .prepare(
      `insert into workflow_chat_turns (
        session_id, turn_index, intent, user_message, assistant_reply,
        response_mode, provider, model, ip_hash, history_json, created_at
      ) values (?, ?, ?, ?, '', ?, ?, ?, ?, ?, ?) returning id`,
    )
    .bind(
      chatRequest.sessionId,
      chatRequest.turnIndex,
      turn.intent,
      chatRequest.message,
      turn.responseMode,
      turn.provider,
      turn.model,
      ipHash,
      JSON.stringify(chatRequest.history),
      new Date().toISOString(),
    )
    .first<{ id: number }>();
  if (!row) {
    throw new Error("turn_not_written");
  }
  return row.id;
}

// At once, so that a refused turn never counts as a model request.
async function refuse(db: D1Database, id: number, responseMode: string) {
  await db
    .prepare(
      "update workflow_chat_turns set response_mode = ?, provider = 'none', model = 'none' where id = ?",
    )
    .bind(responseMode, id)
    .run();
}

async function isFirst(
  db: D1Database,
  column: "response_mode" | "reviewed_notes",
  value: string,
  since: string,
  id: number,
) {
  const row = await db
    .prepare(
      `select min(id) as id from workflow_chat_turns where ${column} = ? and created_at >= ?`,
    )
    .bind(value, since)
    .first<{ id: number }>();
  return row?.id === id;
}

/** True for the first turn of the day on which the model refused us. */
export async function firstModelRefusal(db: D1Database, id: number) {
  await db
    .prepare(
      "update workflow_chat_turns set reviewed_notes = 'model_refused' where id = ?",
    )
    .bind(id)
    .run();
  const since = periodStart("day");
  return isFirst(db, "reviewed_notes", "model_refused", since, id);
}

// The calendar_invite column has no other use now: it marks the turns that
// were mailed to us, which is what the daily cap counts.
const mailedToday = "calendar_invite = 'mail_sent' and created_at >= ?";

/** Takes one of the day's mails for this turn, when one is left. */
export async function claimChatMail(db: D1Database, id: number) {
  const mark = (value: string) =>
    db
      .prepare(
        "update workflow_chat_turns set calendar_invite = ? where id = ?",
      )
      .bind(value, id)
      .run();
  await mark("mail_sent");
  const taken = await count(db, mailedToday, periodStart("day"));
  if (taken <= CHAT_LIMITS.chatMailsPerDay) {
    return true;
  }
  await mark("not_requested");
  return false;
}

/** Stores a turn that was not answered, while a mail about it is still left. */
export async function storeUnansweredTurn(
  db: D1Database,
  chatRequest: WorkflowChatRequest,
  ipHash: string,
) {
  const mailed = await count(db, mailedToday, periodStart("day"));
  if (mailed >= CHAT_LIMITS.chatMailsPerDay) {
    return false;
  }
  const id = await insertTurn(db, chatRequest, ipHash, {
    intent: "contact_given",
    responseMode: "rate_limited",
    provider: "none",
    model: "none",
  });
  return claimChatMail(db, id);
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

  try {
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
  } catch {
    // The reservation stays, and counts.
    console.warn("workflow_chat_turn_not_finished");
  }
}
