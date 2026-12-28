/**
 * What the website chat accepts from a browser, and what it takes out before
 * anything reaches the model.
 */
export const CHAT_LIMITS = {
  messageChars: 1200,
  historyEntries: 12,
  historyChars: 600,
  perSession: 20,
  perAddressPerDay: 40,
  answersPerMonth: 2000,
  // Visible answer and reasoning tokens together.
  completionTokens: 1000,
  timeoutMs: 12000,
};

export type WorkflowChatRequest = {
  sessionId: string;
  message: string;
  turnstileToken: string;
  history: Array<{ role: "assistant" | "user"; content: string }>;
  turnIndex: number;
};

const EMAIL = "[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}";
const PHONE = "\\+?1?[\\s.-]?\\(?\\d{3}\\)?[\\s.-]?\\d{3}[\\s.-]?\\d{4}";

export function normalizeWorkflowChatRequest(
  body: unknown,
): WorkflowChatRequest | null {
  if (!body || typeof body !== "object") {
    return null;
  }

  const record = body as Record<string, unknown>;
  const message = clean(record.message, CHAT_LIMITS.messageChars);
  if (!message) {
    return null;
  }

  const sessionId = clean(record.sessionId, 80);
  const turnIndex = Number(record.turnIndex);

  return {
    sessionId: /^[a-zA-Z0-9_-]{8,80}$/.test(sessionId)
      ? sessionId
      : "anonymous",
    message,
    turnstileToken: clean(record.turnstileToken, 3000),
    history: normalizeHistory(record.history),
    turnIndex:
      Number.isInteger(turnIndex) && turnIndex > 0
        ? Math.min(turnIndex, 1000)
        : 0,
  };
}

// Comes from the browser, so it is untrusted text.
function normalizeHistory(value: unknown): WorkflowChatRequest["history"] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.slice(-CHAT_LIMITS.historyEntries).flatMap((item) => {
    const record = (item || {}) as Record<string, unknown>;
    const role = record.role;
    const content = clean(record.content, CHAT_LIMITS.messageChars);
    return (role === "assistant" || role === "user") && content
      ? [{ role, content }]
      : [];
  });
}

// Social Security numbers, then runs of 13 to 19 digits, as cards are written.
const SSN = /(?<!\d)\d{3}[- ]\d{2}[- ]\d{4}(?!\d)/g;
const CARD = /(?<!\d[ -]?)\d(?:[ -]?\d){12,18}(?![ -]?\d)/g;

function redactPrivateNumbers(value: string) {
  return value.replace(SSN, "[private number]").replace(CARD, (run) => {
    const groups = run.split(/[ -]/);
    // A phone number with another number after it is left to the phone rule.
    const notACard =
      /(?<!\d)\d{3}[ -]\d{3}[ -]\d{4}(?!\d)/.test(run) ||
      (groups.length > 1 && groups.some((group) => group.length === 10));
    return notACard ? run : "[private number]";
  });
}

export function redactSensitiveText(value: string) {
  // Private numbers go before phones, so that none is cut into a "[phone]".
  return redactPrivateNumbers(value.replace(new RegExp(EMAIL, "gi"), "[email]"))
    .replace(new RegExp(PHONE, "g"), "[phone]")
    .replace(
      /\b\d{2,6}\s+[A-Za-z0-9 .'-]{3,80}(street|st|road|rd|drive|dr|lane|ln|avenue|ave|court|ct|circle|cir)\b/gi,
      "[street address]",
    );
}

export function hasContactInfo(value: string) {
  return (
    new RegExp(EMAIL, "i").test(value) ||
    new RegExp(PHONE).test(redactPrivateNumbers(value))
  );
}

function clean(value: unknown, max: number) {
  const text = String(value || "")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= max) {
    return text;
  }

  const cut = text.slice(0, max);
  // A cut inside an address or a number would leave a part that the redaction
  // no longer recognizes, so that part goes too: the half word, then any
  // digits at the end, since a card number is written in groups.
  const whole = /[A-Za-z0-9._%+@-]/.test(text[max])
    ? cut.replace(/[A-Za-z0-9._%+@-]+$/, "")
    : cut;
  return whole.replace(/\d[\d -]*$/, "");
}
