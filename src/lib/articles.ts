// The articles listed on /articles. Titles, dates, addresses and lines are copied
// from https://feroshjacob.github.io/ (each line is the article's own meta
// description, cut at a sentence end when long). Newest first in every group.

export type Article = {
  title: string;
  /** Publication date, YYYY-MM-DD. */
  date: string;
  href: string;
  line: string;
};

export type ArticleGroup = {
  id: string;
  name: string;
  articles: Article[];
};

/** Series with the newest article first; articles outside a series last. */
export const articleGroups: ArticleGroup[] = [
  {
    id: "software-scarcity",
    name: "Software Scarcity",
    articles: [
      {
        title: "Same Developer, Two GitHub Profiles: Before and After AI",
        date: "2026-12-31",
        href: "https://feroshjacob.github.io/posts/2026/12/31/two-github-profiles-before-and-after-ai",
        line: "I have two GitHub profiles. One holds 14 years of code I typed. The other holds seven months of work with AI agents.",
      },
      {
        title:
          "A Software Company in a Computer: What a One-Person Company Can Now Own",
        date: "2026-12-07",
        href: "https://feroshjacob.github.io/posts/2026/12/07/software-company-in-a-computer",
        line: "What a one-person software company needs (code, builds, deploys, client mail, decisions, jobs, monitoring) and which to rent in the cloud or own on one computer run by AI agents.",
      },
      {
        title: "The Developer’s Job in Five Years: Conductor, Not Coder",
        date: "2026-09-26",
        href: "https://feroshjacob.github.io/posts/2026/09/26/developer-as-conductor-five-year-outlook",
        line: "Coding is getting cheap, but the developer’s job doesn’t vanish — it moves upstream into definition and downstream into validation.",
      },
      {
        title: "Software Is Getting Cheaper. But By How Much?",
        date: "2026-09-20",
        href: "https://feroshjacob.github.io/posts/2026/09/20/software-is-getting-cheaper-but-by-how-much",
        line: "I’ve spent months arguing AI is making software cheaper. So I went looking for the evidence, applied my own rule, and found something more interesting than a percentage: software purchasing power.",
      },
      {
        title:
          "The End of Software Scarcity, Part 4: Rosa’s Story — Lead Workflow",
        date: "2026-06-15",
        href: "https://feroshjacob.github.io/posts/2026/06/15/the-end-of-software-scarcity-part-2-lead-workflow",
        line: "A website is only the front door. In this article, I explore how an AI-enabled conversation becomes part of a small operations system for leads, clients, jobs, reviews, videos, and ads.",
      },
      {
        title:
          "The End of Software Scarcity, Part 3: Rosa’s Story — Website & AI Chat",
        date: "2026-06-08",
        href: "https://feroshjacob.github.io/posts/2026/06/08/the-end-of-software-scarcity-part-2-website-ai-chat",
        line: "Building the website was easy. The more interesting question was whether a small business could afford an AI-powered customer experience with virtually no recurring software costs.",
      },
      {
        title: "The End of Software Scarcity, Part 2: Rosa’s Story",
        date: "2026-06-01",
        href: "https://feroshjacob.github.io/posts/2026/06/01/the-end-of-software-scarcity-part-2-rosas-story",
        line: "In my previous article, I argued that AI-assisted development may be bringing an end to software scarcity. This article tests that idea through a real-world project with a local small business owner.",
      },
      {
        title:
          "The End of Software Scarcity, Part 1: Why Software Can Adapt to the Business",
        date: "2026-05-29",
        href: "https://feroshjacob.github.io/posts/2026/05/29/the-end-of-software-scarcity",
        line: "For decades, organizations adapted themselves to software because software was expensive to build and maintain.",
      },
    ],
  },
  {
    id: "modern-software-small-businesses-nonprofits",
    name: "Modern Software for Small Businesses and Nonprofits",
    articles: [
      {
        title:
          "Part 7: We Drew the Whole App Before Building It. What Penpot Taught Us",
        date: "2026-12-26",
        href: "https://feroshjacob.github.io/posts/2026/12/26/modern-software-for-small-businesses-and-nonprofits-part-7-what-penpot-taught-us",
        line: "We used Penpot, a free and open-source design tool, to draw every screen of a business app before building it. What worked, what did not, and whether I would recommend it to a one-person software company.",
      },
      {
        title: "Part 6: The Artist and the Algorithm: An Unlikely Friendship",
        date: "2026-10-15",
        href: "https://feroshjacob.github.io/posts/2026/10/15/modern-software-for-small-businesses-and-nonprofits-part-6-the-artist-and-the-algorithm-an-unlikely-friendship",
        line: "How a 64-year-old Georgia entrepreneur found an unexpected creative partner in artificial intelligence",
      },
      {
        title: "Part 5: Scope Creep During the AI Age",
        date: "2026-10-12",
        href: "https://feroshjacob.github.io/posts/2026/10/12/modern-software-for-small-businesses-and-nonprofits-part-5-scope-creep-during-the-ai-age",
        line: "AI agents made it cheap to start things, so the list of things in flight grows faster than one person can follow.",
      },
      {
        title:
          "Part 4: Providing Affordable SEO for Small Business Using Jev (Part 1)",
        date: "2026-10-05",
        href: "https://feroshjacob.github.io/posts/2026/10/05/modern-software-for-small-businesses-and-nonprofits-part-4-providing-affordable-seo-for-small-business-using-jev-part-1",
        line: "The SEO tools that manage several sites at once price out a small business before it starts.",
      },
      {
        title:
          "MS-SBN, Part 3: My Ten-Year-Old Built a Video Game From Four-Word Prompts",
        date: "2026-07-28",
        href: "https://feroshjacob.github.io/posts/2026/07/28/modern-software-for-small-businesses-and-nonprofits-part-3-my-ten-year-old-built-a-game-from-four-word-prompts",
        line: "I typed two sentences into a coding agent, asked it to write a plan, and handed the laptop to my ten-year-old son. Over four weeks Mathai built a real, playable 2D game without writing a line of code.",
      },
      {
        title: "MS-SBN, Part 2: Amy Turned a High-School Dream Into a Website",
        date: "2026-07-06",
        href: "https://feroshjacob.github.io/posts/2026/07/06/modern-software-for-small-businesses-and-nonprofits-part-2-amy-built-the-website-she-had-imagined-since-high-school",
        line: "Amy Givens owned the MyAmy Designs domain since high school, but the website stayed a dream for years. With ChatGPT and Codex, she finally turned that domain into a real business website for MyAmy Designs & Remodeling.",
      },
      {
        title:
          "Modern Software for Small Businesses and Nonprofits, Part 1: The Website Is Becoming the Software",
        date: "2026-07-01",
        href: "https://feroshjacob.github.io/posts/2026/07/01/modern-software-for-small-businesses-and-nonprofits-part-1-the-website-is-becoming-the-software",
        line: "AI agents and inexpensive hosted services are making the old static-versus-dynamic website distinction less important for small businesses and nonprofits. A website can now become the first useful custom workflow.",
      },
    ],
  },
  {
    id: "ai-search-vs-seo",
    name: "AI Search vs SEO: How AI Agents Rank Businesses and Products",
    articles: [
      {
        title:
          "Part 9: Case Study, 50 Acres Tea: Can Google and ChatGPT Find the Few Who Want Premium Tea?",
        date: "2026-12-19",
        href: "https://feroshjacob.github.io/posts/2026/12/19/ai-search-vs-seo-part-9-50-acres-premium-tea-google-and-chatgpt-shopping",
        line: "50 Acres sells single-region, high-elevation Ceylon tea from Sri Lanka. Its customers are the few who can taste the difference, so the question is how they find it.",
      },
      {
        title: "Part 8: E-commerce 102: How to Add Products to ChatGPT",
        date: "2026-12-12",
        href: "https://feroshjacob.github.io/posts/2026/12/12/ai-search-vs-seo-part-8-e-commerce-102-how-to-add-products-to-chatgpt",
        line: "How do you add a product to ChatGPT? Naomi, the seller from Part 7, did it herself for her $27 online course and shared her steps: Business Hub, a product feed, countries and currency, upload, review.",
      },
      {
        title: "Part 7: E-commerce 101: How to Add Products in Google Shopping",
        date: "2026-11-30",
        href: "https://feroshjacob.github.io/posts/2026/11/30/ai-search-vs-seo-part-7-e-commerce-101-how-to-add-products-in-google-shopping",
        line: "How do you add a product to Google Shopping?",
      },
      {
        title: "Part 6: ChatGPT Helps You Shop. Claude Helps You Build.",
        date: "2026-11-21",
        href: "https://feroshjacob.github.io/posts/2026/11/21/ai-search-vs-seo-part-6-chatgpt-helps-you-shop-claude-helps-you-build",
        line: "I ran Part 4’s eight product searches in ChatGPT on three evenings. ChatGPT sent shoppers to stores: 56 of its 92 links went to stores, 28 to the maker’s own site, 2 to review sites, none to Amazon.",
      },
      {
        title: "Part 5: How Can I Sell Products Through ChatGPT?",
        date: "2026-11-15",
        href: "https://feroshjacob.github.io/posts/2026/11/15/ai-search-vs-seo-part-5-how-can-i-sell-products-through-chatgpt",
        line: "You can be found in ChatGPT today, but the sale happens on your own site. Shopify and Etsy catalogs are already connected, other sellers apply, and OpenAI says purchases that start in ChatGPT carry no fees.",
      },
      {
        title:
          "Part 4: E-commerce Alert: AI Shoppers Read Reviews, Not Your Store",
        date: "2026-11-08",
        href: "https://feroshjacob.github.io/posts/2026/11/08/ai-search-vs-seo-part-4-ask-for-a-product-google-shows-stores-claude-reads-reviews",
        line: "Shoppers are starting to ask AI assistants what to buy, and agents that shop for them are next. I typed eight everyday product searches into Google, Bing and Claude on three evenings.",
      },
      {
        title:
          "Part 3: Everyone Says AI Answers Are Random. Google’s Map Changed Its Mind Too.",
        date: "2026-10-31",
        href: "https://feroshjacob.github.io/posts/2026/10/31/ai-search-vs-seo-part-3-everyone-says-ai-is-random-google-changed-too",
        line: "The usual assumption is that AI assistants are unpredictable and Google is steady. Over three evenings of ‘near me’ searches, Google’s map reshuffled about as much as ChatGPT and Claude did.",
      },
      {
        title: "Part 2: Google Picked One Plumber. ChatGPT Picked Another.",
        date: "2026-10-24",
        href: "https://feroshjacob.github.io/posts/2026/10/24/ai-search-vs-seo-part-2-google-picked-one-plumber-chatgpt-picked-another",
        line: "Three evenings, eight ‘near me’ questions, four tools. Google ranks by distance; ChatGPT reads what the web says about you. They never picked the same plumber.",
      },
      {
        title: "Part 1: Why I Am Running These Experiments",
        date: "2026-10-18",
        href: "https://feroshjacob.github.io/posts/2026/10/18/ai-search-vs-seo-part-1-why-i-am-running-these-experiments",
        line: "AI assistants now answer ‘who should I hire?’ from indexes that are not Google’s, with lists that can change between runs. This series measures what that does to a business that paid for SEO.",
      },
    ],
  },
  {
    id: "cpu-vs-gpu-battle",
    name: "CPU vs GPU Battle",
    articles: [
      {
        title:
          "CPU vs GPU battle, Round 1: leave the laptop, the ceiling comes with you",
        date: "2026-09-13",
        href: "https://feroshjacob.github.io/posts/2026/09/13/cpu-vs-gpu-battle-part-4-leave-the-laptop",
        line: "Three rounds of this experiment lived on a 16 GB laptop and nothing broke 0.5 QWK - a lexical floor at 0.222, and every learned or prompted arm crowded between 0.24 and 0.49.",
      },
      {
        title:
          "CPU vs GPU battle, Round 1: adapt the generalist, read the logits",
        date: "2026-09-06",
        href: "https://feroshjacob.github.io/posts/2026/09/06/cpu-vs-gpu-battle-part-3-adapt-the-generalist",
        line: "Part 2 trained a specialist cross-encoder that won in-domain but leaned on its training data.",
      },
      {
        title: "CPU vs GPU battle, Round 1: train the judge, don’t prompt it",
        date: "2026-08-29",
        href: "https://feroshjacob.github.io/posts/2026/08/29/cpu-vs-gpu-battle-part-2-train-the-judge",
        line: "In Part 1 we prompted a general model to grade e-commerce search relevance and watched it miscalibrate.",
      },
      {
        title: "CPU vs GPU battle, Round 1: the agents brought the GPU",
        date: "2026-08-23",
        href: "https://feroshjacob.github.io/posts/2026/08/23/cpu-vs-gpu-battle-part-1-search-relevance-easy-arms",
        line: "How well does a small prompted LLM grade e-commerce search relevance on a 0-3 scale, entirely on a laptop?",
      },
    ],
  },
  {
    id: "self-learning-agent-based-retail-search",
    name: "Self-Learning Agent-Based Retail Search",
    articles: [
      {
        title: "SLAB-RS, Part 8: The Word the Embeddings Couldn’t Read",
        date: "2026-08-16",
        href: "https://feroshjacob.github.io/posts/2026/08/16/self-learning-agent-based-retail-search-part-8-the-word-the-embeddings-couldnt-read",
        line: "Phase 3 measured the whole classical toolkit and shipped almost none of it. One thing did ship — and it didn’t come from a bigger model.",
      },
      {
        title:
          "SLAB-RS, Part 7: The Textbook Wins the Benchmark, and Loses the Trade",
        date: "2026-08-08",
        href: "https://feroshjacob.github.io/posts/2026/08/08/self-learning-agent-based-retail-search-part-7-the-textbook-wins-the-benchmark-and-loses-the-trade",
        line: "Retail is the first dataset in the project with real graded labels — so it is the first place the classical retail-search toolkit gets a fair audition. Field weighting stayed dormant.",
      },
      {
        title: "SLAB-RS, Part 6: The Agent Meets a Million Real Products",
        date: "2026-08-02",
        href: "https://feroshjacob.github.io/posts/2026/08/02/self-learning-agent-based-retail-search-part-6-the-agent-meets-a-million-real-products",
        line: "Five parts of a retail search series, and the documents were never products.",
      },
      {
        title: "SLAB-RS, Part 5: How the Agents Discovered Hybrid Search",
        date: "2026-07-26",
        href: "https://feroshjacob.github.io/posts/2026/07/26/self-learning-agent-based-retail-search-part-5-how-the-agents-discovered-hybrid-search",
        line: "The agents took their Phase 1 wins to fifteen new domains — and discovered hybrid search: the one method that improved every single one, by up to 64%.",
      },
      {
        title: "SLAB-RS, Interlude: Why the Agent Is Not in a Store Yet",
        date: "2026-07-14",
        href: "https://feroshjacob.github.io/posts/2026/07/14/self-learning-agent-based-retail-search-interlude-why-the-agent-is-not-in-a-store-yet",
        line: "Four articles into a series called retail search and there is not a single product — only aeronautics abstracts.",
      },
      {
        title: "SLAB-RS, Part 4: The Agent Breaks Its Ceiling with Embeddings",
        date: "2026-07-10",
        href: "https://feroshjacob.github.io/posts/2026/07/10/self-learning-agent-based-retail-search-part-4-when-embeddings-finally-earned-their-place",
        line: "Embeddings from a chat model scored five times worse than random vectors. A purpose-built retrieval model beat the keyword ceiling by 8.4%.",
      },
      {
        title:
          "SLAB-RS, Part 3: The Agent Climbs Keyword Search to Its Ceiling",
        date: "2026-07-10",
        href: "https://feroshjacob.github.io/posts/2026/07/10/self-learning-agent-based-retail-search-part-3-failure-driven-bm25-and-the-lexical-ceiling",
        line: "An AI agent ran five ranking experiments on a live OpenSearch baseline in six days — work that would have taken a core search team months.",
      },
      {
        title:
          "Self-Learning Agent-Based Retail Search, Part 2: The Baseline Before the Agents",
        date: "2026-07-06",
        href: "https://feroshjacob.github.io/posts/2026/07/06/self-learning-agent-based-retail-search-part-2-the-baseline-before-the-agents",
        line: "Before search agents tune anything, the system needs a measurable baseline.",
      },
      {
        title:
          "Self-Learning Agent-Based Retail Search, Part 1: Why Retail Search Is Harder Than It Looks",
        date: "2026-07-02",
        href: "https://feroshjacob.github.io/posts/2026/07/02/self-learning-agent-based-retail-search-part-1-why-retail-search-is-harder-than-it-looks",
        line: "Retail search is not just about returning relevant products.",
      },
    ],
  },
  {
    id: "application-generation",
    name: "From Code Generation to Application Generation",
    articles: [
      {
        title:
          "From Code Generation to Application Generation, Part 8: If Agents Are Doing the Coding, What Am I Doing?",
        date: "2026-06-28",
        href: "https://feroshjacob.github.io/posts/2026/06/28/from-code-generation-to-application-generation-part-8-if-agents-are-doing-the-coding",
        line: "If coding agents handle more implementation, the human role does not disappear. It moves toward mission, judgment, validation, integration, accountability, and helping more organizations use software well.",
      },
      {
        title:
          "From Code Generation to Application Generation, Part 7: How Mission-Driven Engineering Happened",
        date: "2026-06-24",
        href: "https://feroshjacob.github.io/posts/2026/06/24/from-code-generation-to-application-generation-part-7-how-mission-driven-engineering-happened",
        line: "Mission-Driven Engineering did not start as a framework.",
      },
      {
        title:
          "From Code Generation to Application Generation, Part 6: Inside Mission-Driven Engineering",
        date: "2026-06-22",
        href: "https://feroshjacob.github.io/posts/2026/06/22/from-code-generation-to-application-generation-part-6-inside-mission-driven-engineering",
        line: "A practical walk-through of Mission-Driven Engineering: how missions, validations, generations, learning loops, and shared MDE memory turn AI coding agents into application-generation systems.",
      },
      {
        title:
          "From Code Generation to Application Generation, Part 5: Why I Ended Up Looking Back at Model-Driven Engineering",
        date: "2026-06-18",
        href: "https://feroshjacob.github.io/posts/2026/06/18/from-code-generation-to-application-generation-part-5-model-driven-engineering",
        line: "AI application generation feels new, but it echoes Model-Driven Engineering: humans describe intent, machines generate implementation, and independent validation decides whether the result actually works.",
      },
      {
        title:
          "From Code Generation to Application Generation, Part 4: My Coding Agents Are Productive. I Am Exhausted.",
        date: "2026-06-16",
        href: "https://feroshjacob.github.io/posts/2026/06/16/from-code-generation-to-application-generation-part-4-my-coding-agents-are-productive-i-am-exhausted",
        line: "AI coding agents can make implementation dramatically faster, but they also create a new bottleneck: the human cost of managing context, attention, and learning across many parallel projects.",
      },
      {
        title:
          "From Code Generation to Application Generation, Part 3: Why I Stopped Looking at Generated Code",
        date: "2026-06-11",
        href: "https://feroshjacob.github.io/posts/2026/06/11/from-code-generation-to-application-generation-part-3-why-i-stopped-looking-at-generated-code",
        line: "As AI coding agents improved, the generated code became less interesting than the final application outcome. The question shifted from whether the code looked right to whether the application solved the problem.",
      },
      {
        title:
          "From Code Generation to Application Generation, Part 2: I Knew How to Fix It, But Wasn’t Sure You Wanted It Fixed",
        date: "2026-06-10",
        href: "https://feroshjacob.github.io/posts/2026/06/10/from-code-generation-to-application-generation-part-2-i-knew-how-to-fix-it",
        line: "Most of my interaction with coding agents became copying error messages from build systems and asking the agent to fix them. That raised an uncomfortable question: why was I in the loop at all?",
      },
      {
        title:
          "From Code Generation to Application Generation, Part 1: When Does the Agent Stop?",
        date: "2026-06-09",
        href: "https://feroshjacob.github.io/posts/2026/06/09/from-code-generation-to-application-generation-part-1-when-does-the-agent-stop",
        line: "I initially trusted AI through code generation because code could be validated. What surprised me was discovering that the hardest problem was no longer implementation, but defining when the work was actually complete.",
      },
    ],
  },
  {
    id: "retail-search",
    name: "Artificial Intelligent Retail Search",
    articles: [
      {
        title: "Artificial Intelligent Retail Search is here!-In Progress",
        date: "2026-03-01",
        href: "https://feroshjacob.github.io/posts/2026/03/01/artificial-intelligent-search-3",
        line: "In this article, I explore the evolution of retail search and attempt to predict the future of retail search",
      },
      {
        title:
          "Artificial Intelligent Retail Search is here! (2) - The Data Science Era",
        date: "2026-02-01",
        href: "https://feroshjacob.github.io/posts/2026/02/01/artificial-intelligent-search-2",
        line: "Moving beyond simple keyword matching. How the industry transitioned to hybrid systems, query understanding, and the “Builder’s Era” of search relevance.",
      },
      {
        title:
          "Artificial Intelligent Retail Search is here! (1) - The Legacy & The Problem",
        date: "2026-01-31",
        href: "https://feroshjacob.github.io/posts/2026/01/31/artificial-intelligent-search-1",
        line: "A look back at the “Black Box” era of retail search, why we moved away from it, and the fundamental tension between finding products and making money.",
      },
    ],
  },
  {
    id: "other",
    name: "Other articles",
    articles: [
      {
        title: "Is Agile Failing in the Age of AI?",
        date: "2026-06-07",
        href: "https://feroshjacob.github.io/posts/2026/06/07/is-agile-failing-in-the-age-of-ai",
        line: "Agile transformed software development by adapting to changing requirements. But what happens when AI dramatically reduces the cost of implementation? Are we still optimizing for the right bottleneck?",
      },
      {
        title:
          "AI Doesn’t Have a Coding Problem. Enterprises Have a Permission Problem.",
        date: "2026-06-03",
        href: "https://feroshjacob.github.io/posts/2026-06-03-ai-doesnt-have-a-coding-problem-enterprises-have-a-permission-problem/",
        line: "What if the biggest obstacle to AI transformation isn’t the technology, but the way we’ve organized our companies?",
      },
    ],
  },
];
