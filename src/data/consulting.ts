/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Globe,
  Hammer,
  ScanSearch,
  Server,
  Sparkles,
} from "lucide-react";

export const CAL_LINK = "https://cal.com/swami-guru/30min";
export const CONTACT_EMAIL = "builtbyswami@gmail.com";
export const CASE_STUDY_URL = "/case-study/middle-east";
export const REPLATFORM_CASE_STUDY_URL = "/case-study/replatforming";

export interface ConsultingService {
  id: string;
  icon: typeof Globe;
  name: string;
  shortName: string;
  duration: string;
  meta: string;
  headlineMetric: string;
  shortSummary: string;
  startHere?: boolean;
  summary: string;
  takeaways: string[];
  startIf: string[];
  covers: [string, string][];
  whatYouGet: string;
  notIncluded: string;
  proof: string;
  proofLink?: { label: string; to: string };
}

export const CONSULTING_SERVICES: ConsultingService[] = [
  {
    id: "site-health-audit",
    icon: ScanSearch,
    name: "Publisher Site Health Audit",
    shortName: "Site Health Audit",
    duration: "1–2 weeks",
    meta: "1–2 weeks · fixed scope · start here",
    headlineMetric: "90-day ranked fix plan",
    shortSummary:
      "A sharp technical and editorial audit of search, Search Console, GA4 tagging, and site architecture — ranked by impact, owner, and effort so your team can ship fixes on Monday.",
    startHere: true,
    summary:
      "A written audit of how your site is actually found, measured and structured, not a crawler export. Search and indexing, Google Search Console, GA4 and tag setup, site architecture and navigation, and the technical issues quietly costing you traffic. You get a ranked list of what to fix first, who owns it and how much effort each fix takes, so your team can start on Monday.",
    takeaways: ["Ranked findings", "90-day fix plan", "45-minute readout"],
    startIf: [
      "Search traffic dropped and nobody can say why.",
      "You replatformed and never checked what broke.",
      "Your analytics, your ad server and your editors each report a different number.",
      "You're planning a migration or a launch and want a baseline first.",
    ],
    covers: [
      [
        "Search and indexing",
        "Crawl and index coverage, sitemaps, canonicals, redirects, structured data, page speed.",
      ],
      [
        "Google Search Console",
        "Which sections and query types earn clicks, what isn't being indexed, and why.",
      ],
      [
        "Analytics",
        "GA4 and Tag Manager setup, event and conversion tracking, consent, cross-domain measurement, and whether the numbers can be trusted.",
      ],
      [
        "Site structure",
        "Navigation, naming, taxonomy and internal linking, and where good content is buried.",
      ],
    ],
    whatYouGet:
      "A ranked findings list with severity, owner and effort. A 90-day fix plan. A 45-minute readout with your team.",
    notIncluded:
      "Ongoing monitoring, or doing the fixes for you. I hand your team the plan. If it points to a launch, a migration or a workflow problem, the offers below are the next step.",
    proof:
      "I audit my own sites the same way. On builtbyswami.com and Long Press I found a sitemap that returned a web page instead of XML, so search engines couldn't use it; a category rule that filed 39 commentary pieces under News, so my own reports described a different publication from the one I was running; and a Tag Manager container that never listened for the events my site was sending, so none of my button clicks reached Google Analytics. All three are fixed. I also moved a 60-issue archive to a new domain behind permanent redirects.",
  },
  {
    id: "market-launch",
    icon: Globe,
    name: "Market Launch & Expansion Readiness",
    shortName: "Market Launch",
    duration: "2–3 weeks",
    meta: "2–3 weeks · fixed scope",
    headlineMetric: "$20M+ Yr 1 · 5 titles launched",
    shortSummary:
      "A decision-ready regional go-to-market plan covering audience sizing, localisation architecture, ad & commerce stack, and regulatory timing — before engineering writes a line of code.",
    summary:
      "A written go-to-market plan for a new region, with the platform, content, commercial and regulatory decisions already made — not a list of things to figure out. Audience and revenue modelling, platform readiness, localisation architecture, ad and commerce stack, launch sequencing, and the risks that actually move launch dates.",
    takeaways: ["Go-to-market plan", "Go/No-Go framework", "Ranked launch risks"],
    startIf: [
      "You've approved a new region, but the business case rests on interest rather than numbers.",
      "Your global platform has never been tested for this region's currencies, languages or ad tech.",
      "A licence or privacy requirement could move your launch date, and nobody has mapped it.",
      "Your central and local teams don't share a playbook.",
    ],
    covers: [
      [
        "Business case",
        "Audience sizing and a five-year model with localised monetisation, capex, opex and a breakeven date.",
      ],
      [
        "Platform readiness",
        "CMS integration, localised rendering, multi-currency payments, ad-tech delivery and automated SEO indexing.",
      ],
      [
        "Operational enablement",
        "Playbooks, governance, taxonomy mapping, aligned workflows and unified analytics between central and local teams.",
      ],
      [
        "Regulatory timing",
        "Licensing and data-privacy requirements mapped early, with schedule buffer built into the plan.",
      ],
    ],
    whatYouGet:
      "A written go-to-market plan with the platform, content, commercial and regulatory decisions already made. Launch sequencing. A Go/No-Go framework across technical, editorial, legal and commercial readiness. The risks that actually move launch dates, ranked.",
    notIncluded:
      "Running the launch itself. If you want me in the seat through go-live, that is the fractional engagement below.",
    proof:
      "Five titles, three waves, three years. Exceeded the $20M+ Year 1 target, and the third wave shipped in half the time.",
    proofLink: { label: "Read the launches case study", to: CASE_STUDY_URL },
  },
  {
    id: "cms-migration",
    icon: Server,
    name: "Platform & CMS Migration Readiness",
    shortName: "CMS Migration",
    duration: "2–3 weeks",
    meta: "2–3 weeks · fixed scope",
    headlineMetric: "13 properties · 0 rollbacks",
    shortSummary:
      "The migration blueprint that protects search equity and revenue through cutover — content model, redirect ownership, ad/commerce integrations, and a board-defensible phased rollout.",
    summary:
      "The replatform plan that protects your traffic and revenue through the cutover. Content modelling, taxonomy, redirect and SEO strategy, integration surface, ad and commerce continuity, your team's workflow on the far side, and a phased cutover you can defend to your board.",
    takeaways: ["Replatform plan", "Redirect & SEO strategy", "Phased cutover plan"],
    startIf: [
      "A replatform is planned or approved and you're afraid of what the cutover costs you.",
      "Traffic dipped after your last migration and nobody can say why.",
      "Nobody owns the redirect map.",
      "Around fifteen integrations fire on every page view and none of them has a named owner.",
    ],
    covers: [
      [
        "Content model and taxonomy",
        "What moves, what changes shape, and what quietly ranks by accident.",
      ],
      [
        "Redirects and SEO",
        "An editorial owner for the redirect map, plus pre- and post-launch audits sized to your markets.",
      ],
      [
        "Integration surface",
        "Ads, consent, affiliate, newsletters, subscription state, recommendations, tag manager and Search Console, each with a named owner and an after-launch check.",
      ],
      [
        "Newsroom and cutover",
        "Training, documentation and parallel running for your editors, and a phased cutover that starts with your smallest property, with a rollback plan.",
      ],
    ],
    whatYouGet:
      "The replatform plan, and a document that names every team touching the property, what each does before and after cutover, and who is accountable by name. A redirect and SEO strategy. A phased cutover you can defend to your board.",
    notIncluded: "Doing the migration or building the platform.",
    proof:
      "Thirteen properties across four brands in eight years. Organic dipped slightly at cutover and recovered in about a week, and no rollback was ever used.",
    proofLink: {
      label: "Read the replatforming case study",
      to: REPLATFORM_CASE_STUDY_URL,
    },
  },
  {
    id: "ai-workflows",
    icon: Sparkles,
    name: "AI Workflow & Product Operations",
    shortName: "AI Workflows",
    duration: "2–3 weeks",
    meta: "2–3 weeks · fixed scope",
    headlineMetric: "50% faster · +11% ad rev/visit",
    shortSummary:
      "I find the repeatable manual bottlenecks in your editorial or product ops, ship working AI automations with real guardrails, and hand them to your team — never just a policy deck.",
    summary:
      "For teams whose content or product workflow hasn't caught up with what AI can actually do. I map where the manual work is, build the automation with real guardrails, and hand your team something they'll actually use — not a policy doc, not a workshop. This is the same approach that cut a launch programme's time-to-market by 50% and lifted ad revenue per visit ~11%, with the same five-person team.",
    takeaways: ["Mapped workflow", "Working automation", "Team handover"],
    startIf: [
      "Your team does repeatable work by hand: metadata, social copy, translation passes, configuration.",
      "You've run AI pilots that produced a policy document or a workshop, and no change in how the work gets done.",
      "You want automation, but you don't trust it without checks.",
    ],
    covers: [
      [
        "Workflow map",
        "Where the manual work is, and which of it is repeatable and expensive.",
      ],
      [
        "Automation with guardrails",
        "The automation built into your team's workflow, with automated checks replacing manual oversight.",
      ],
      [
        "Measurement",
        "Time-to-market and quality measured before and after, so the gain is a number.",
      ],
      [
        "Handover",
        "Something your team will actually use. Not a policy document, not a workshop.",
      ],
    ],
    whatYouGet:
      "A mapped workflow with the repeatable work ranked, working automation for the highest-value steps with guardrails, and a handover your team can run without me.",
    notIncluded: "A policy document, a workshop, or ongoing tooling support.",
    proof:
      "The same approach cut a launch programme's time-to-market by 50% and lifted ad revenue per visit by about 11%, with the same five-person team.",
  },
  {
    id: "build-sprint",
    icon: Hammer,
    name: "Build Sprint",
    shortName: "Build Sprint",
    duration: "2–3 weeks",
    meta: "2–3 weeks · fixed scope",
    headlineMetric: "Clickable prototype in 2–3 wks",
    shortSummary:
      "A working clickable tool in your hands before you commit full engineering — scoped to one real publisher problem with a clean handover brief for your dev team.",
    summary:
      "A working prototype in your hands, not a slide deck. For teams who need to see the thing before committing engineering to it. I build and ship my own products — this is that, pointed at your problem.",
    takeaways: ["Working prototype", "Short written brief", "Engineer handover note"],
    startIf: [
      "You have an idea that has lived in slide decks for months.",
      "You need to see it working before you commit engineering to it.",
      "You want to test a workflow or a tool with real users, fast.",
    ],
    covers: [
      [
        "One problem",
        "Chosen with you, and written down as a constraint before anything is built.",
      ],
      [
        "A working prototype",
        "Something you can click and put in front of people, not a mockup.",
      ],
      [
        "A stack that fits",
        "Chosen to match what your team can take over.",
      ],
    ],
    whatYouGet:
      "A working prototype you can open and use, a short written brief covering what it is, the constraint and what broke, and a handover note for your engineers.",
    notIncluded:
      "Production engineering, or owning your codebase. I'm a product lead, not your engineering hire.",
    proof:
      "I build and ship my own products: Long Press has run daily since 12 July, and Free Word Tool shipped in a one-day sprint.",
    proofLink: { label: "See Builds", to: "/builds" },
  },
];

export const CURRENT_ADVISORY_SCOPE: [string, string[]][] = [
  [
    "Content and editorial strategy",
    [
      "Headline, standfirst and image standards, including captions and alt text",
      "Update-time display standards for developing stories",
      "Navigation, related-story and topic hub specifications",
      "Guidance on stories that compete with each other in search",
    ],
  ],
  [
    "Audience and distribution",
    [
      "Newsletter sign-up prompt design, copy and placement",
      "Social content audit and campaign tagging convention",
      "Video-to-article integration specification",
      "Article structure for citation by AI assistants",
    ],
  ],
  [
    "Analytics and measurement",
    [
      "GA4 and Google Tag Manager configuration, including conversion events",
      "Channel attribution and campaign tagging",
      "Looker Studio editorial dashboard",
      "Search Console monitoring and monthly performance reviews",
    ],
  ],
  [
    "Training and knowledge transfer",
    [
      "Platform performance audits and Search Console monitoring for the IT office",
      "GA4, data-informed journalism and content performance reporting",
    ],
  ],
];

export const TEAM_FUNCTIONS: { name: string; detail?: string }[] = [
  { name: "Engineering & Core Platform" },
  { name: "CMS & Cloud/CDN" },
  { name: "Design" },
  { name: "Editorial & Content Strategy" },
  { name: "Newsletters" },
  { name: "Marketing Technology" },
  { name: "Subscriptions" },
  { name: "Audience Development" },
  { name: "Social & Video" },
  { name: "Ad Tech" },
  {
    name: "Data & Analytics",
    detail: "Google Analytics, Tag Manager, consent management",
  },
  { name: "Affiliate Commerce & Product Listings" },
  { name: "Content Recommendation Engines" },
  { name: "Legal" },
  { name: "SEO & Search Console" },
  { name: "Commercial & Marketing" },
];

export const CASE_STUDY_STATS: [string, string][] = [
  ["5", "titles launched"],
  ["3", "waves, 3 years"],
  ["$20M+", "Year 1 target, exceeded"],
  ["12%", "above audience benchmark"],
  ["½", "the time — wave 3 vs. wave 1"],
];

export const GOOD_FIT: [string, string][] = [
  [
    "Your search traffic has slipped, or you don't trust your analytics, and you don't know where to look first.",
    "The audit tells you what's broken and what to fix first in a week or two. It's also the shortest way to find out whether you need one of the bigger engagements.",
  ],
  [
    "You're taking a brand into a new market and the risk is execution, not strategy.",
    "The decision is made; what you need is the platform, the ad stack, the SEO and the local team all working on day one. Five titles, three waves, three years — the last one shipped in half the time of the first.",
  ],
  [
    "You're replatforming or migrating a CMS and you're afraid of what the cutover costs you.",
    "Content modelling, redirects, taxonomy, ad and commerce integrations, your team's workflow on the other side. This is the work I've spent six years on across five global brands.",
  ],
  [
    "You have a content, catalog or editorial team and you want AI to actually make them faster.",
    "Not a workshop, not a policy doc — real workflows with real guardrails. I cut a launch programme's time-to-market by 50% doing exactly this.",
  ],
  [
    "You need product leadership for longer than three weeks but don't want to hire full-time yet.",
    "That's the fractional seat — the same kind of hard calls, just on a longer clock.",
  ],
];

export const NOT_A_FIT: [string, string][] = [
  [
    "You need a pair of hands to write tickets and run standups.",
    "I'm not a delivery PM for hire. I'm worth the money where the decisions are hard, not where the backlog is long.",
  ],
  [
    "You're shopping for the lowest bid.",
    "I scope before I quote, and I don't discount to win work — I'd rather point you to someone cheaper than deliver a thin version of this.",
  ],
  [
    "You need an engineer to own your codebase.",
    "I build working prototypes and I ship my own products, but I'm a product lead, not your engineering hire.",
  ],
];

export const WHY_WORK_METRICS: {
  value: string;
  label: string;
  detail: string;
}[] = [
  {
    value: "5 + 11 yrs",
    label: "Ops desk to product lead",
    detail: "Five years running the Metro World News service desk before 11 years leading product.",
  },
  {
    value: "16 teams",
    label: "Aligned through cutover",
    detail: "Editorial, SEO, ad-tech, legal, and engineering kept in sync — not just a roadmap.",
  },
  {
    value: "0 rollbacks",
    label: "Across 13 replatforms",
    detail: "Traffic protected through high-stakes CMS cutovers and 20 global brand launches.",
  },
];

export interface HubDomain {
  id: string;
  title: string;
  count: string;
  teams: string[];
}

export const HUB_DOMAINS: HubDomain[] = [
  {
    id: "platform",
    title: "Platform & Delivery",
    count: "04 teams",
    teams: ["Engineering & Core Platform", "CMS & Cloud / CDN", "Design", "Legal & Compliance"],
  },
  {
    id: "editorial",
    title: "Editorial & Content",
    count: "04 teams",
    teams: [
      "Editorial & Content Strategy",
      "Newsletters",
      "Social & Video",
      "Content Recommendations",
    ],
  },
  {
    id: "revenue",
    title: "Revenue & Commercial",
    count: "04 teams",
    teams: [
      "Ad Tech",
      "Subscriptions",
      "Affiliate Commerce",
      "Commercial & Marketing",
    ],
  },
  {
    id: "growth",
    title: "Search & Analytics",
    count: "04 teams",
    teams: [
      "SEO & Search Console",
      "Data & Analytics (GA4 / GTM)",
      "Audience Development",
      "Marketing Technology",
    ],
  },
];

export const COMPACT_GOOD_FIT: [string, string][] = [
  [
    "Search traffic slipped or analytics don't match.",
    "A 1–2 week audit surfaces what broke and what to fix Monday.",
  ],
  [
    "Launching a brand into a new region.",
    "Platform, localisation, ad stack, and SEO working on day one.",
  ],
  [
    "Replatforming or migrating your CMS.",
    "Redirects, taxonomy, and integrations protected through cutover.",
  ],
  [
    "Turning AI into real newsroom speed.",
    "Working automations with guardrails — not workshops or policy decks.",
  ],
  [
    "Need senior product leadership part-time.",
    "Fractional seat (2–3 days/wk) before hiring full-time.",
  ],
];

export const COMPACT_NOT_A_FIT: [string, string][] = [
  [
    "Need a delivery PM for tickets and standups.",
    "Best used where platform and commercial calls are high-stakes.",
  ],
  [
    "Shopping for the lowest hourly bid.",
    "Fixed-scope pricing matched to outcomes, never discounted thin work.",
  ],
  [
    "Looking for a full-time production engineer.",
    "I ship working prototypes, then hand cleanly to your dev team.",
  ],
];
