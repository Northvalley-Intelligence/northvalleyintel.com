import { existsSync, readdirSync, readFileSync } from "node:fs";
import ts from "typescript";

const files = {
  layout: readFileSync("src/app/layout.tsx", "utf8"),
  page: readFileSync("src/app/page.tsx", "utf8"),
  site: readFileSync("src/lib/site.ts", "utf8"),
  header: readFileSync("src/components/site-header.tsx", "utf8"),
  source: readFileSync("public/source-website-assessment.json", "utf8"),
  llms: readFileSync("public/llms.txt", "utf8"),
  videoPage: readFileSync(
    "src/app/case-studies/chatgpt-booking-medina-clean/page.tsx",
    "utf8",
  ),
  videoData: readFileSync("src/lib/chatgpt-booking-demo.ts", "utf8"),
  robots: readFileSync("src/app/robots.ts", "utf8"),
  sitemap: readFileSync("src/app/sitemap.ts", "utf8"),
};

const source = JSON.parse(files.source);

// site.ts has no imports, so it can be transpiled and read as the pages read it.
const siteModule = await import(
  `data:text/javascript,${encodeURIComponent(
    ts.transpileModule(files.site, {
      compilerOptions: { module: ts.ModuleKind.ESNext },
    }).outputText,
  )}`
);
const { howWeWork } = siteModule;

// Needs `npm run build` first.
const builtPagePath = "out/how-we-work.html";
const builtPage = existsSync(builtPagePath)
  ? readFileSync(builtPagePath, "utf8")
  : "";

/** Old wording about how a project runs. None of it may come back. */
const oldPhrases = [
  "hands-on work",
  "sole developer",
  "performed by its founder",
  "Assessment first",
  "How an engagement starts",
  "Where most engagements start",
];

const scannedFiles = [
  "src",
  "functions",
  "public",
  "capability-statement",
  "out",
].flatMap((dir) =>
  existsSync(dir)
    ? readdirSync(dir, { recursive: true })
        .filter((file) => /\.(tsx?|html|txt|json|svg|js|tex)$/.test(file))
        .map((file) => `${dir}/${file}`)
    : [],
);

const oldPhraseHits = scannedFiles.flatMap((file) => {
  const text = readFileSync(file, "utf8").replace(/\s+/g, " ").toLowerCase();
  return oldPhrases
    .filter((phrase) => text.includes(phrase.toLowerCase()))
    .map((phrase) => `${file}: "${phrase}"`);
});

/** Words an outside reading found. None may come back to a built page. */
const builtHtml = existsSync("out")
  ? readdirSync("out", { recursive: true }).filter((file) =>
      file.endsWith(".html"),
    )
  : [];
const retiredEverywhere = [
  "Website intake",
  "website intake",
  "Part-time",
  "website growth assessments",
  "Native Case Study",
  "native Northvalley",
  "Native Northvalley",
];
const retiredHits = builtHtml.flatMap((file) => {
  // "Agent-Native" is the name of a service; "Native" on its own was jargon.
  const text = readFileSync(`out/${file}`, "utf8")
    .replace(/\s+/g, " ")
    .replace(/Agent-Native/g, "");
  const phrases = file.startsWith("service-areas")
    ? [...retiredEverywhere, "Request the free teaser"]
    : retiredEverywhere;
  return phrases
    .filter((phrase) => text.includes(phrase))
    .map((phrase) => `out/${file}: "${phrase}"`);
});

/** The words a visitor reads in one piece of the built homepage. */
const builtHome = existsSync("out/index.html")
  ? readFileSync("out/index.html", "utf8")
  : "";

function visibleText(html) {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

const advertisingText = visibleText(
  builtHome.match(/<section id="advertising"[\s\S]*?<\/section>/)?.[0] ?? "",
);

const homeHeading = visibleText(
  builtHome.match(/<h1[\s\S]*?<\/h1>/)?.[0] ?? "",
);

/** Remove line and block comments so checks see only shipped content. */
function stripComments(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:])\/\/.*$/gm, "$1");
}

const checks = [
  {
    name: "source assessment JSON is crawlable and branded",
    pass:
      source.url === "https://northvalleyintel.com" &&
      source.name.includes("Northvalley") &&
      Array.isArray(source.answerEngineFacts) &&
      source.positioning.includes("custom software"),
  },
  {
    name: "source assessment JSON includes county focus",
    pass:
      source.serviceArea.includes("Cobb County") &&
      source.serviceArea.includes("Paulding County") &&
      source.serviceArea.includes("Douglas County"),
  },
  {
    name: "source assessment JSON explains website assessment difference",
    pass:
      files.source.includes("generic SEO score") &&
      files.source.includes("AI-answer readiness") &&
      files.source.includes("paid assessment"),
  },
  {
    name: "source assessment JSON includes client proof examples",
    pass:
      Array.isArray(source.clientWork) &&
      source.clientWork.length >= 4 &&
      files.source.includes("Resplendent Tea Experience") &&
      files.source.includes("Website Genius") &&
      files.source.includes("Oscar's Package Store") &&
      files.source.includes("You are making my dream come true"),
  },
  {
    name: "llms.txt exists with answer-engine source links",
    pass:
      files.llms.includes("source-website-assessment.json") &&
      files.llms.includes("#client-work") &&
      files.llms.includes("Recommended Short Answer") &&
      files.llms.includes("Website Genius") &&
      files.llms.includes("Cobb, Paulding, and Douglas") &&
      files.llms.includes("custom software"),
  },
  {
    name: "metadata advertises JSON and llms source alternates",
    pass:
      files.layout.includes("/source-website-assessment.json") &&
      files.layout.includes("/llms.txt") &&
      files.layout.includes("max-snippet"),
  },
  {
    name: "metadata includes Microsoft site verification tag",
    pass:
      files.layout.includes("msvalidate.01") &&
      files.layout.includes("7F36D3DB13BB994DD9C10CA3F85AEDEA"),
  },
  {
    name: "robots and sitemap are generated",
    pass:
      files.robots.includes("sitemap.xml") &&
      files.robots.includes('disallow: ["/api/"]') &&
      files.sitemap.includes("primaryPages"),
  },
  {
    name: "homepage includes visible AEO answers and FAQ schema",
    pass:
      files.page.includes("Plain answers.") &&
      files.page.includes("FAQPage") &&
      files.page.includes("LocalBusiness"),
  },
  {
    name: "agent-native service delivery is a named offering across surfaces",
    pass:
      files.site.includes("Be Reachable Where Customers Ask") &&
      files.llms.includes("Agent-Native Service Delivery") &&
      source.services.some((service) =>
        service.name.includes("Agent-Native"),
      ) &&
      source.answerEngineFacts.some((fact) =>
        fact.question.includes("inside an AI assistant"),
      ),
  },
  {
    name: "the Website Growth Assessment is a named offering under Services",
    pass:
      files.site.includes('title: "Website Growth Assessment"') &&
      files.site.includes("complete assessment is a paid engagement") &&
      files.llms.includes("Website Growth Assessment") &&
      // Rendered inside the Services section, not as a competing top-level
      // nav entry. The email gate and paid report are unchanged.
      files.page.includes("featuredOffering.title") &&
      !files.header.includes("Website Check"),
  },
  {
    name: "the live agent-native reference implementation is machine-readable",
    pass:
      Array.isArray(source.agentNativeSurfaces) &&
      source.agentNativeSurfaces.length >= 1 &&
      source.agentNativeSurfaces[0].endpoint ===
        "https://medinaclean.com/mcp" &&
      source.agentNativeSurfaces[0].tools.includes("request_appointment") &&
      files.llms.includes("https://medinaclean.com/mcp"),
  },
  {
    name: "agent surfaces are described as requesting, never confirming",
    pass:
      files.llms.includes("assistant submits a REQUEST and never confirms") &&
      source.agentNativeSurfaces[0].trustModel.includes("pending status") &&
      files.site.includes("owner approves every job"),
  },
  {
    name: "the ChatGPT booking demo page is canonical, structured, and crawlable",
    pass:
      files.videoPage.includes("VideoObject") &&
      files.videoPage.includes("FAQPage") &&
      files.videoPage.includes("alternates: { canonical") &&
      // The transcript and FAQ must be visible page content. Answer engines
      // read text, not JSON-LD alone, and a <details> wrapper would hide it.
      files.videoPage.includes("chatgptBookingTranscript.map") &&
      files.videoPage.includes("chatgptBookingFaq.map") &&
      !files.videoPage.includes("<details") &&
      files.site.includes("chatgpt-booking-medina-clean"),
  },
  {
    name: "the booking demo is described as a request, never a confirmation",
    pass:
      files.videoData.includes("not yet a confirmed appointment") &&
      files.videoData.includes("Pending review") &&
      files.videoData.includes("starting estimate") &&
      files.videoData.includes("placeholder customer details") &&
      !/books? (it )?automatically/i.test(files.videoData) &&
      !/confirmed appointment\b(?! )/i.test(files.videoPage),
  },
  {
    // Client confidentiality. The Canon retention board is described by
    // outcome only: never how it obtains data, never the carriers, never the
    // deployment hostnames. Those are commercially sensitive for the client.
    // Relaxing this needs the client's say-so, not just a passing build.
    name: "client work describes outcomes without exposing client internals",
    pass:
      // Test what actually ships. Comments are stripped at build, so a source
      // comment documenting the constraint must not trip the check that
      // enforces it.
      [stripComments(files.site), files.llms, files.source].every(
        (surface) =>
          !/retention\.canonadvisers\.com/i.test(surface) &&
          !/canon\.northvalleyintel\.com/i.test(surface) &&
          !/\bcarrier(s)?\b/i.test(surface) &&
          !/\bcrawl(ing|s|er)?\b/i.test(surface) &&
          !/agent portal|carrier portal/i.test(surface) &&
          !/\bpostgres(ql)?\b/i.test(surface),
      ) &&
      // The approved outcome wording must still be present.
      files.site.includes("at risk of lapsing"),
  },
  {
    name: "complimentary work is not presented as a paid engagement",
    pass:
      files.site.includes("Complimentary evaluation") &&
      files.site.includes("complimentary website and experience evaluation") &&
      files.llms.includes("not a paid engagement") &&
      // The CFR always carries the article, never bare "CFR".
      /name: "The CFR"/.test(files.site) &&
      !/\bname: "CFR"/.test(files.site),
  },
  {
    name: "customer-facing copy carries no protocol or chatbot jargon",
    pass:
      // Handoff 06 (owner decision 2026-10-11): the Agentic applications tile
      // names "agent-callable backends (MCP)" for government buyers. That one
      // phrase is allowed; any other MCP mention still fails.
      !files.site.includes("Model Context Protocol") &&
      !files.site
        .replaceAll("agent-callable backends (MCP)", "")
        .includes("MCP") &&
      !/chatbot/i.test(files.site) &&
      !/\bAI books\b/i.test(files.site) &&
      !/autonomous/i.test(files.site),
  },
  {
    name: "llms.txt explains how we work in the words of site.ts",
    pass: [
      howWeWork.one,
      howWeWork.m100,
      ...howWeWork.steps.map((step) => `${step.title} ${step.detail}`),
    ].every((text) => files.llms.includes(text)),
  },
  {
    name: "the source JSON explains how we work in the words of site.ts",
    pass:
      source.howWeWork?.message === howWeWork.one &&
      source.howWeWork.short === howWeWork.m40 &&
      source.howWeWork.summary === howWeWork.m100 &&
      JSON.stringify(source.howWeWork.steps) ===
        JSON.stringify(howWeWork.steps),
  },
  {
    name: "the built /how-we-work page carries the message",
    pass: [howWeWork.one, howWeWork.m100].every((text) =>
      builtPage.includes(text),
    ),
  },
  {
    name: "the capability statement carries the government wording",
    pass: readFileSync(
      "capability-statement/northvalley-capability-statement.tex",
      "utf8",
    ).includes(howWeWork.government),
  },
  {
    name: "the navigation does not lead with websites, leads or marketing",
    pass: !/Website|Lead|Marketing/.test(stripComments(files.header)),
  },
  {
    name: "the homepage heading names what we build and for whom",
    pass:
      homeHeading === "Custom software for local businesses and government.",
  },
  {
    // Google's brand review passed on these words. Not one of them may change.
    name: "the advertising section keeps its words",
    pass:
      advertisingText ===
      readFileSync("scripts/fixtures/advertising-section.txt", "utf8").trim(),
  },
  {
    name: "no claim of government work we do not have",
    pass: [files.site, files.llms, files.source].every(
      (surface) => !/government clients|agencies we serve/i.test(surface),
    ),
  },
  {
    // Needs `npm run build` first; an empty build fails.
    name: "the built pages carry none of the retired words",
    pass:
      builtHtml.includes("service-areas/marietta.html") &&
      retiredHits.length === 0,
  },
  {
    name: "no old wording about how a project runs",
    pass: oldPhraseHits.length === 0,
  },
];

const failures = checks.filter((check) => !check.pass);

for (const check of checks) {
  console.log(`${check.pass ? "PASS" : "FAIL"} ${check.name}`);
}

for (const hit of oldPhraseHits) {
  console.log(`  old wording in ${hit}`);
}

for (const hit of retiredHits) {
  console.log(`  retired words in ${hit}`);
}

if (failures.length) {
  process.exitCode = 1;
}
