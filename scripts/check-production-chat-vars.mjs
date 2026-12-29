/**
 * Stops a production deploy when the chat's test switch is among the production
 * variables, or the bot check key is not. Prints names only, never a value.
 */
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const forbidden = ["WORKFLOW_CHAT_TEST_MODE", "WORKFLOW_CHAT_TEST_OPENAI_URL"];

/** The bot check has to be on in production. Secrets are listed by name. */
export function hasBotCheck(project) {
  return Object.hasOwn(
    project?.deployment_configs?.production?.env_vars || {},
    "TURNSTILE_SECRET_KEY",
  );
}

export function findTestVariables(project, wranglerToml) {
  const variables = project?.deployment_configs?.production?.env_vars || {};
  return forbidden.filter(
    (name) =>
      Object.hasOwn(variables, name) ||
      new RegExp(`^\\s*${name}\\s*=`, "m").test(wranglerToml),
  );
}

async function main() {
  const {
    CLOUDFLARE_ACCOUNT_ID: account,
    CLOUDFLARE_API_TOKEN: token,
    CLOUDFLARE_PROJECT_NAME: project,
  } = process.env;
  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${account}/pages/projects/${project}`,
    { headers: { authorization: `Bearer ${token}` } },
  );
  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data.success) {
    console.error(
      `::error::The production variables could not be read (status ${response.status}), so the deploy stops.`,
    );
    process.exit(1);
  }

  const found = findTestVariables(
    data.result,
    readFileSync("wrangler.toml", "utf8"),
  );
  if (found.length) {
    console.error(
      `::error::Remove ${found.join(" and ")} from the production variables: it is for tests on a developer machine only.`,
    );
    process.exit(1);
  }
  if (!hasBotCheck(data.result)) {
    console.error(
      "::error::TURNSTILE_SECRET_KEY is not among the production variables, so the chat would have no bot check.",
    );
    process.exit(1);
  }
  console.log(
    "The bot check key is there and the chat test switch is not among the production variables.",
  );
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
