import assert from "node:assert/strict";
import { test } from "node:test";

import { onRequestPost } from "../../../../functions/api/client-intake";
import {
  buildClientIntakeNotificationText,
  normalizeClientIntakeFormData,
} from "../../client-intake";

const testEnv = { CLIENT_INTAKE_TEST_MODE: "true" };

const newForm = {
  businessName: "Example Plumbing",
  contactName: "Sam Example",
  contactEmail: "sam@example.com",
  need: "We type every job into two systems.",
  consent: "on",
};

// What a tab opened before the form changed still posts.
const oldForm = {
  businessName: "Example Plumbing",
  contactName: "Sam Example",
  contactEmail: "sam@example.com",
  currentWebsiteStatus: "Not sure",
  oneSentenceDescription: "We fix pipes.",
  primaryOfferings: "Repairs",
  bestFitCustomers: "Homeowners",
  primaryMarket: "Marietta",
  primaryAction: "Call us",
  consent: "on",
};

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    data.set(key, value);
  }
  return data;
}

async function post(body: FormData, env: Record<string, unknown> = testEnv) {
  const response = await onRequestPost({
    request: new Request("https://example.test/api/client-intake", {
      method: "POST",
      body,
    }),
    env,
  });
  return {
    status: response.status,
    body: (await response.json()) as {
      message?: string;
      errors?: Record<string, string>;
    },
  };
}

test("the short form is enough, and the answer promises no reply time", async () => {
  const result = await post(form(newForm));
  assert.equal(result.status, 200);
  assert.equal(
    result.body.message,
    "Thank you. We received it. The founder replies by email or phone.",
  );
});

test("each required field is enforced", async () => {
  for (const field of Object.keys(newForm)) {
    const result = await post(form({ ...newForm, [field]: "" }));
    assert.equal(result.status, 400, field);
    assert.ok(result.body.errors?.[field], field);
  }
});

test("an older open tab can still send", async () => {
  const result = await post(form(oldForm));
  assert.equal(result.status, 200);
});

test("the long question stops at 2,000 characters", async () => {
  const ok = await post(form({ ...newForm, need: "a".repeat(2000) }));
  assert.equal(ok.status, 200);
  const long = await post(form({ ...newForm, need: "a".repeat(2001) }));
  assert.equal(long.status, 400);
  assert.ok(long.body.errors?.need);
});

test("credentials are refused in every free-text field", async () => {
  for (const field of ["need", "toolsUsed", "timeline"]) {
    const result = await post(
      form({ ...newForm, [field]: "the password is hunter2" }),
    );
    assert.equal(result.status, 400, field);
    assert.ok(result.body.errors?.[field], field);
  }
  const old = await post(form({ ...oldForm, goals: "my api key is 123" }));
  assert.equal(old.status, 400);
});

test("the photo limits still hold for a post that carries files", async () => {
  const many = form(newForm);
  for (let i = 0; i < 6; i += 1) {
    many.append("photos", new File(["x"], `${i}.png`, { type: "image/png" }));
  }
  assert.equal((await post(many)).status, 400);
  const wrongType = form(newForm);
  wrongType.append("photos", new File(["x"], "a.txt", { type: "text/plain" }));
  assert.equal((await post(wrongType)).status, 400);
});

test("the bot check is asked for when it is configured", async () => {
  const result = await post(form(newForm), {
    ...testEnv,
    TURNSTILE_SECRET_KEY: "test-only",
  });
  assert.equal(result.status, 403);
});

test("without mail settings it fails closed", async () => {
  const result = await post(form(newForm), {});
  assert.equal(result.status, 503);
});

test("the mail leaves out what was not filled in", () => {
  const text = buildClientIntakeNotificationText({
    payload: normalizeClientIntakeFormData(form(newForm)),
    files: [],
    submittedAt: "2026-01-01T00:00:00.000Z",
  });
  assert.ok(text.includes(newForm.need));
  assert.doesNotMatch(
    text,
    /Phone|Website|Primary|Photo|Uploaded|Not provided/,
  );
});
