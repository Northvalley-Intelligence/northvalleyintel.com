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
  answersPerDay: 200,
  answersPerMonth: 2000,
  chatMailsPerDay: 60,
  chatMailsPerAddressPerDay: 3,
  // History and message together, in UTF-8 bytes. A token is at least one
  // byte, so this bounds the tokens whatever the script of the text.
  requestBytes: 7500,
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
// Every kind of dash, and the minus sign.
const DASH = "\\p{Pd}\\u2212";
const GAP = `[\\s.${DASH}]`;
// A "+" and 8 to 15 digits, or a US number.
const PHONE = `\\+\\d(?:[\\s.()${DASH}]{0,3}\\d){7,14}(?!\\d)|(?<!\\d)\\+?1?${GAP}?\\(?\\d{3}\\)?${GAP}?\\d{3}${GAP}?\\d{4}(?!\\d)`;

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

// Social Security numbers, then card numbers: 13 to 19 digits that pass the
// card checksum.
const SEP = `[\\s${DASH}]`;
const SSN = new RegExp(`(?<!\\d)\\d{3}${SEP}\\d{2}${SEP}\\d{4}(?!\\d)`, "gu");
const CARD = new RegExp(
  `(?<!\\d${SEP}?)(?<!\\+)\\d(?:${SEP}?\\d){12,18}(?!${SEP}?\\d)`,
  "gu",
);
const US_GROUPS = new RegExp(
  `(?<!\\d)\\d{3}${SEP}\\d{3}${SEP}\\d{4}(?!\\d)`,
  "u",
);

function passesLuhn(run: string) {
  const sum = [...run.replace(/\D/g, "")]
    .reverse()
    .reduce((total, digit, index) => {
      const value = Number(digit) * (index % 2 ? 2 : 1);
      return total + (value > 9 ? value - 9 : value);
    }, 0);
  return sum % 10 === 0;
}

function redactPrivateNumbers(value: string) {
  return value.replace(SSN, "[private number]").replace(CARD, (run) => {
    const groups = run.split(new RegExp(SEP, "u"));
    // A phone number with another number after it is left to the phone rule.
    const phone =
      US_GROUPS.test(run) ||
      (groups.length > 1 && groups.some((group) => group.length === 10));
    return !phone && passesLuhn(run) ? "[private number]" : run;
  });
}

export function redactSensitiveText(value: string) {
  // Private numbers go before phones, so that none is cut into a "[phone]".
  return redactPrivateNumbers(value.replace(new RegExp(EMAIL, "gi"), "[email]"))
    .replace(new RegExp(PHONE, "gu"), "[phone]")
    .replace(
      /\b\d{2,6}\s+[A-Za-z0-9 .'-]{3,80}(street|st|road|rd|drive|dr|lane|ln|avenue|ave|court|ct|circle|cir)\b/gi,
      "[street address]",
    );
}

export function hasContactInfo(value: string) {
  return (
    new RegExp(EMAIL, "i").test(value) ||
    new RegExp(PHONE, "u").test(redactPrivateNumbers(value))
  );
}

/** What the address limits count: the IPv4 address, or the IPv6 /64. */
export function addressKey(ip: string) {
  if (!ip.includes(":")) {
    return ip;
  }
  const mapped = ip.match(/(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) {
    return mapped[1];
  }

  const [head, tail] = ip.split("::");
  const front = head ? head.split(":") : [];
  const back = tail ? tail.split(":") : [];
  const zeros =
    tail === undefined ? 0 : Math.max(0, 8 - front.length - back.length);
  return [...front, ...Array<string>(zeros).fill("0"), ...back]
    .slice(0, 4)
    .map((group) => (parseInt(group, 16) || 0).toString(16))
    .join(":");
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
