/**
 * The website chat: its behaviour (request builder, redaction, limits,
 * fallback, output check, with a stub in place of the model) and the things
 * about its files that must stay true. No model is called.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { chatModelStatus, stopsDeploy } from "./check-chat-model.mjs";
import {
  findTestVariables,
  hasBotCheck,
} from "./check-production-chat-vars.mjs";

const behaviour = spawnSync(
  "npx",
  ["--yes", "tsx", "--test", "src/lib/server/__tests__/workflow-chat.test.ts"],
  { stdio: "inherit" },
);

const read = (file) => readFileSync(file, "utf8");
const lines = (file) => read(file).split("\n").length - 1;
const api = read("functions/api/workflow-chat.ts");
const lib = read("src/lib/workflow-chat.ts");
const chatWindow = read("src/components/engagement-chat-mockup.tsx");
const ci = read(".github/workflows/ci.yml");
const deploy = read(".github/workflows/cloudflare-pages.yml");
const blind = read(".github/workflows/chat-blind-test.yml");
const [preview, production] = deploy.split("  cloudflare-pages-production:");
const canary = lib.match(/PROMPT_CANARY = "([^"]+)"/)?.[1];
const secret = "secrets.OPENAI_API_KEY";
const count = (text, part) => text.split(part).length - 1;

// The built site, when there is one: the prompt must not be in it.
const built = existsSync("out")
  ? readdirSync("out", { recursive: true })
      .filter((file) => /\.(js|html|txt|json)$/.test(file))
      .map((file) => read(path.join("out", file)))
  : [];

const sent = [];
/** The check against a stub that answers with these statuses in turn. */
const asked = async (...statuses) => {
  let requests = 0;
  const status = await chatModelStatus(
    "stub-key",
    async (url, init) => {
      sent.push(JSON.parse(init.body));
      requests += 1;
      return new Response("{}", { status: statuses.shift() ?? 500 });
    },
    1,
  );
  return [status, requests, stopsDeploy(status)].join(" ");
};
const modelChecks = {
  200: await asked(200),
  401: await asked(401),
  "429 every time": await asked(429, 429, 429),
  "500 then 200": await asked(500, 200),
};

const checks = {
  "the deploy asks the chat's model and reports the status":
    modelChecks["200"] === "200 1 false" &&
    modelChecks["401"] === "401 1 true" &&
    modelChecks["429 every time"] === "429 3 false" &&
    modelChecks["500 then 200"] === "200 2 false" &&
    [400, 403, 404].every(stopsDeploy) &&
    lib.includes(`CHAT_MODEL = "${sent[0].model}"`) &&
    production.indexOf("node scripts/check-chat-model.mjs") > 0 &&
    production.indexOf("node scripts/check-chat-model.mjs") <
      production.indexOf("pages secret put"),
  "production demands the bot check key":
    !hasBotCheck({}) &&
    hasBotCheck({
      deployment_configs: {
        production: { env_vars: { TURNSTILE_SECRET_KEY: {} } },
      },
    }),
  "behaviour tests pass": behaviour.status === 0,
  "function under 300 lines": lines("functions/api/workflow-chat.ts") < 300,
  "prompt and model code under 250 lines":
    lines("src/lib/workflow-chat.ts") < 250,
  "nothing books anything": !/calendar/i.test(api),
  "the chat window does not import the prompt": !chatWindow.includes(
    "@/lib/workflow-chat",
  ),
  "text is shown as text": !chatWindow.includes("dangerouslySetInnerHTML"),
  "the built site does not carry the canary":
    Boolean(canary) && built.every((text) => !text.includes(canary)),
  "a pull request never writes the production secret":
    !preview.includes("OPENAI") && !ci.includes(secret),
  "production writes the secret, once, through standard input":
    count(production, secret) === 1 &&
    production.includes("printf '%s' \"$OPENAI_API_KEY\" | npx") &&
    production.indexOf("pages secret put") <
      production.indexOf("name: Deploy production"),
  "production refuses the test switch":
    production.includes("node scripts/check-production-chat-vars.mjs") &&
    findTestVariables(
      {
        deployment_configs: {
          production: { env_vars: { WORKFLOW_CHAT_TEST_MODE: {} } },
        },
      },
      "",
    ).length === 1 &&
    findTestVariables({}, '[vars]\nWORKFLOW_CHAT_TEST_MODE = "true"\n')
      .length === 1 &&
    findTestVariables({}, 'name = "northvalleyintel"\n').length === 0,
  "the blind test starts only by label, never for a fork":
    blind.includes("types: [labeled]") &&
    blind.includes("github.event.label.name == 'chat-blind-test'") &&
    blind.includes(
      "github.event.pull_request.head.repo.full_name == github.repository",
    ) &&
    blind.includes("runs-on: ubuntu-latest") &&
    count(blind, secret) === 1,
};

let failed = 0;
for (const [name, pass] of Object.entries(checks)) {
  if (!pass) failed += 1;
  console.log(`${pass ? "PASS" : "FAIL"} ${name}`);
}
process.exit(failed ? 1 : 0);
