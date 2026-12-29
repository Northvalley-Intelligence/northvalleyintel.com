import { readFileSync } from "node:fs";

const files = {
  page: readFileSync("src/app/intake/page.tsx", "utf8"),
  form: readFileSync("src/components/client-intake-form.tsx", "utf8"),
  api: readFileSync("functions/api/client-intake.ts", "utf8"),
  lib: readFileSync("src/lib/client-intake.ts", "utf8"),
  middleware: readFileSync("functions/_middleware.ts", "utf8"),
  // Delivery and credential rejection were extracted into shared server helpers
  // so the website form and the agent-native MCP write path use one path.
  notify: readFileSync("src/lib/server/notify.ts", "utf8"),
  secretGuard: readFileSync("src/lib/server/secret-guard.ts", "utf8"),
};

const requiredFields = [
  "businessName",
  "contactName",
  "contactEmail",
  "need",
  "consent",
];

// What the form sends and refuses is exercised in
// src/lib/server/__tests__/client-intake.test.ts (npm run test:unit).
const checks = [
  {
    name: "intake page renders the real form",
    pass:
      files.page.includes("<ClientIntakeForm />") &&
      files.page.includes("Tell us what you need."),
  },
  {
    name: "intake page is not indexed as a public marketing page",
    pass:
      files.page.includes("index: false") &&
      files.page.includes("follow: false"),
  },
  {
    name: "small mandatory field set is enforced",
    pass: requiredFields.every(
      (field) => files.form.includes(field) && files.lib.includes(field),
    ),
  },
  {
    name: "form is visible first and says who reads it",
    pass:
      files.page.includes("lg:grid-cols-[1fr_0.36fr]") &&
      files.page.includes("The founder reads them before we talk."),
  },
  {
    name: "the form asks no website, photo, style or market questions",
    pass: !/currentWebsite|photos|styleNotes|primaryMarket|inspiration/.test(
      files.form,
    ),
  },
  {
    name: "client-side validation runs on blur without native blocking",
    pass:
      files.form.includes("noValidate") &&
      files.form.includes("validateFieldOnBlur"),
  },
  {
    name: "the form warns against secrets and the server refuses them",
    pass:
      files.form.includes("Do not enter passwords") &&
      files.lib.includes("containsBlockedCredentialTerms") &&
      files.secretGuard.includes("api key") &&
      files.secretGuard.includes("cloudflare token"),
  },
  {
    name: "files posted to the endpoint stay limited to five images",
    pass:
      files.api.includes("const maxFiles = 5") &&
      files.api.includes("isAllowedIntakeFile") &&
      files.lib.includes('file.type.startsWith("image/")'),
  },
  {
    name: "no text promises a reply time",
    pass: ![files.page, files.form, files.api].some((text) =>
      /within \d|business day|24 hours|same day/i.test(text),
    ),
  },
  {
    name: "submission endpoint sends privately and fails closed",
    pass:
      files.notify.includes("RESEND_API_KEY") &&
      files.notify.includes("CLIENT_INTAKE_NOTIFY_TO") &&
      files.notify.includes("not_configured") &&
      files.api.includes("replyTo: payload.contactEmail") &&
      files.api.includes("not fully configured yet") &&
      files.api.includes("The founder replies by email or phone."),
  },
  {
    name: "intake delivery goes through the one shared helper, not a forked path",
    pass:
      files.api.includes("sendNotificationEmail") &&
      !files.api.includes("api.resend.com") &&
      files.notify.includes("api.resend.com"),
  },
  {
    name: "Turnstile verification is honored when configured",
    pass:
      files.api.includes("TURNSTILE_SECRET_KEY") &&
      files.api.includes("Please complete the verification"),
  },
  {
    name: "intake subdomain root redirects to form route",
    pass:
      files.middleware.includes("intake.northvalleyintel.com") &&
      files.middleware.includes('url.pathname = "/intake"'),
  },
];

const failures = checks.filter((check) => !check.pass);

for (const check of checks) {
  console.log(`${check.pass ? "PASS" : "FAIL"} ${check.name}`);
}

if (failures.length) {
  process.exitCode = 1;
}
