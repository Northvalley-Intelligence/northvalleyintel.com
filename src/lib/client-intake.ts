import { containsBlockedCredentialTerms } from "./server/secret-guard";

export type ClientIntakeFieldErrors = Record<string, string>;

export type ClientIntakePayload = {
  businessName: string;
  contactName: string;
  contactEmail: string;
  phone: string;
  currentWebsiteStatus: string;
  currentWebsiteUrl: string;
  oneSentenceDescription: string;
  primaryOfferings: string;
  bestFitCustomers: string;
  primaryMarket: string;
  primaryAction: string;
  photosPermission: string;
  goals: string;
  trustProof: string;
  styleNotes: string;
  inspirationSites: string;
  optionalTechnicalNotes: string;
  need: string;
  toolsUsed: string;
  timeline: string;
  consent: boolean;
  turnstileToken: string;
};

type RequiredTextField =
  | "businessName"
  | "contactName"
  | "contactEmail"
  | "need";

const requiredTextFields: RequiredTextField[] = [
  "businessName",
  "contactName",
  "contactEmail",
  "need",
];

export const maxNeedLength = 2000;

const credentialMessage =
  "Do not include passwords, API keys, access tokens, or account logins in this form.";

// The credential term list lives in server/secret-guard so the website form and
// the agent-native MCP write path reject the same things.

export function validateClientIntakePayload(payload: ClientIntakePayload) {
  const errors: ClientIntakeFieldErrors = {};

  for (const field of requiredTextFields) {
    if (!payload[field].trim()) {
      errors[field] = "Please fill in this field.";
    }
  }

  if (!isValidEmail(payload.contactEmail)) {
    errors.contactEmail = "Enter a valid email address.";
  }

  if (payload.need.length > maxNeedLength) {
    errors.need = "Please keep this to 2,000 characters.";
  }

  // Only an older copy of the form still sends a website address.
  if (
    payload.currentWebsiteUrl &&
    !isLikelyWebsite(payload.currentWebsiteUrl)
  ) {
    errors.currentWebsiteUrl =
      "Enter a website like example.com or https://example.com.";
  }

  if (!payload.consent) {
    errors.consent =
      "Confirm that Northvalley can use this intake to prepare for the conversation.";
  }

  for (const field of ["need", "toolsUsed", "timeline"] as const) {
    if (containsBlockedCredentialTerms(payload[field])) {
      errors[field] = credentialMessage;
    }
  }

  if (
    containsBlockedCredentialTerms(
      payload.optionalTechnicalNotes,
      payload.goals,
      payload.trustProof,
      payload.styleNotes,
    )
  ) {
    errors.optionalTechnicalNotes = credentialMessage;
  }

  return {
    ok: Object.keys(errors).length === 0,
    errors,
  };
}

export function normalizeClientIntakeFormData(formData: FormData) {
  const payload: ClientIntakePayload = {
    businessName: formValue(formData, "businessName"),
    contactName: formValue(formData, "contactName"),
    contactEmail: formValue(formData, "contactEmail"),
    phone: formValue(formData, "phone"),
    currentWebsiteStatus: formValue(formData, "currentWebsiteStatus"),
    currentWebsiteUrl: normalizeWebsiteUrl(
      formValue(formData, "currentWebsiteUrl"),
    ),
    oneSentenceDescription: formValue(formData, "oneSentenceDescription"),
    primaryOfferings: formValue(formData, "primaryOfferings"),
    bestFitCustomers: formValue(formData, "bestFitCustomers"),
    primaryMarket: formValue(formData, "primaryMarket"),
    primaryAction: formValue(formData, "primaryAction"),
    photosPermission: formValue(formData, "photosPermission"),
    goals: formValue(formData, "goals"),
    trustProof: formValue(formData, "trustProof"),
    styleNotes: formValue(formData, "styleNotes"),
    inspirationSites: formValue(formData, "inspirationSites"),
    optionalTechnicalNotes: formValue(formData, "optionalTechnicalNotes"),
    // A tab opened before the form changed has no "need" field: its one-line
    // description of the business stands in, so that it can still be sent.
    need:
      formValue(formData, "need") ||
      formValue(formData, "oneSentenceDescription"),
    toolsUsed: formValue(formData, "toolsUsed"),
    timeline: formValue(formData, "timeline"),
    consent:
      formData.get("consent") === "on" || formData.get("consent") === "true",
    turnstileToken: formValue(formData, "turnstileToken"),
  };

  return payload;
}

export function buildClientIntakeNotificationText(input: {
  payload: ClientIntakePayload;
  files: Array<{ name: string; size: number; type: string }>;
  submittedAt: string;
}) {
  const { payload, files, submittedAt } = input;

  // A field that was not filled in, or is no longer asked, is left out.
  const line = (label: string, value: string) =>
    value ? [`${label}: ${value}`] : [];

  return [
    "A client sent the Northvalley project form.",
    "",
    `Submitted: ${submittedAt}`,
    "",
    `Business or organization: ${payload.businessName}`,
    `Name: ${payload.contactName}`,
    `Email: ${payload.contactEmail}`,
    ...line("Phone", payload.phone),
    "",
    "What they need built, or what is not working:",
    payload.need,
    "",
    ...line("Tools or systems in use", payload.toolsUsed),
    ...line("When they need it", payload.timeline),
    ...line("Website status", payload.currentWebsiteStatus),
    ...line("Current website", payload.currentWebsiteUrl),
    ...line(
      "What they do",
      payload.oneSentenceDescription === payload.need
        ? ""
        : payload.oneSentenceDescription,
    ),
    ...line("Primary offerings", payload.primaryOfferings),
    ...line("Best-fit customers", payload.bestFitCustomers),
    ...line("Primary market", payload.primaryMarket),
    ...line("Primary website action", payload.primaryAction),
    ...line("Goals", payload.goals),
    ...line("Trust proof", payload.trustProof),
    ...line("Style notes", payload.styleNotes),
    ...line("Inspiration sites", payload.inspirationSites),
    ...line("Photo permission", payload.photosPermission),
    ...line("Technical notes", payload.optionalTechnicalNotes),
    ...(files.length
      ? [
          "",
          "Uploaded files",
          ...files.map(
            (file, index) =>
              `${index + 1}. ${file.name} (${file.type || "unknown"}, ${file.size} bytes)`,
          ),
        ]
      : []),
  ].join("\n");
}

export function intakeFileSummary(files: File[]) {
  return files.map((file) => ({
    name: file.name,
    size: file.size,
    type: file.type,
  }));
}

export function isAllowedIntakeFile(file: File) {
  return file.type.startsWith("image/") && file.size <= 4 * 1024 * 1024;
}

export function normalizeWebsiteUrl(value: string) {
  const trimmed = value.trim();

  if (!trimmed) {
    return "";
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  return `https://${trimmed}`;
}

function formValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function isLikelyWebsite(value: string) {
  try {
    const url = new URL(normalizeWebsiteUrl(value));
    return (
      (url.protocol === "http:" || url.protocol === "https:") &&
      /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(url.hostname)
    );
  } catch {
    return false;
  }
}
