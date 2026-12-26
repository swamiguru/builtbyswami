/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Raw markdown is imported at build time via Vite's ?raw suffix.
import sprintPost from "../content/notes/24-hour-task-manager-sprint.md?raw";
import freeWordToolPost from "../content/notes/freewordtool-one-day-sprint.md?raw";
import builtBySwamiOriginPost from "../content/notes/why-i-built-builtbyswami-from-scratch.md?raw";
import addaPost from "../content/notes/adda-a-product-with-no-job.md?raw";
import cmsMigrationPost from "../content/notes/what-a-cms-migration-actually-costs.md?raw";
import whatGotFasterPost from "../content/notes/what-got-faster-and-what-didnt.md?raw";
import personalAssistantPost from "../content/notes/proactive-personal-ai-assistant.md?raw";

export interface Note {
  slug: string;
  title: string;
  description: string;
  date: string; // ISO
  readMinutes: number;
  tag: string;
  coverImage?: string;
  coverAlt?: string;
  coverFit?: "cover" | "contain";
  videoUrl?: string;
  ctaUrl?: string;
  ctaLabel?: string;
  content: string;
}

export const NOTES: Note[] = [
  {
    slug: "proactive-personal-ai-assistant",
    title: "Building My Own Proactive Personal AI Assistant (Inspired by Duet & Muse)",
    description:
      "How I built a proactive personal assistant with Kotlin, Jetpack Compose, FastAPI, and Gemini on Google Cloud Run to unify Gmail, Calendar, and SMS into one calm daily brief.",
    date: "2026-12-26",
    readMinutes: 6,
    tag: "Build-in-public",
    coverImage: "/notes/personal-assistant/hero_personal_assistant.svg",
    coverAlt: "Illustration showing notification overload transformed into a calm daily brief",
    coverFit: "contain",
    ctaUrl: "/work-with-me",
    ctaLabel: "Collaborate with me",
    content: personalAssistantPost,
  },
  {
    slug: "what-got-faster-and-what-didnt",
    title: "What got faster when I started building with AI, and what didn't",
    description:
      "Producing code got faster. Deciding what to build and knowing when to stop did not. What eleven years of product work looks like when the execution barrier disappears — and the two rules I broke anyway.",
    date: "2026-08-19",
    readMinutes: 4,
    tag: "Method",
    content: whatGotFasterPost,
  },
  {
    slug: "what-a-cms-migration-actually-costs",
    title: "What a CMS migration actually costs you",
    description:
      "The business case prices the license, the build and the data move. The three costs that sink migrations aren't in it — editorial throughput, the redirect map, and ad integrations that break quietly.",
    date: "2026-08-19",
    readMinutes: 5,
    tag: "Platform",
    ctaUrl: "/work-with-me",
    ctaLabel: "Migration readiness",
    content: cmsMigrationPost,
  },
  {
    slug: "adda-a-product-with-no-job",
    title: "I built a product with no job to do",
    description:
      "Adda plays a city's songs under its own sky and its own clock. Twenty-four deploys in four hours — and the only thing that broke loudly was the cheapest thing to fix.",
    date: "2026-08-11",
    readMinutes: 5,
    tag: "Build-in-public",
    coverImage: "/builds/adda.webp",
    coverAlt: "Adda web app showing city songs, sky backdrop, and local clock",
    coverFit: "cover",
    ctaUrl: "https://adda.builtbyswami.com",
    ctaLabel: "Open Adda",
    content: addaPost,
  },
  {
    slug: "why-i-built-builtbyswami-from-scratch",
    title:
      "Why I Built My Own Brand From Scratch — And What It Taught Me About Building Products in the AI Era",
    description:
      "After Condé Nast made my role redundant, I built a website, a newsletter, and a daily habit — and used AI as a real tool, not a buzzword, the whole way through.",
    date: "2026-07-23",
    readMinutes: 5,
    tag: "Build-in-public",
    coverImage: "/notes/why-i-built-builtbyswami-from-scratch/architecture-overview.png",
    coverAlt: "Architecture overview diagram of builtbyswami.com",
    coverFit: "contain",
    ctaUrl: "https://builtbyswami.beehiiv.com/",
    ctaLabel: "Subscribe to Builtbyswami Weekly",
    content: builtBySwamiOriginPost,
  },
  {
    slug: "24-hour-task-manager-sprint",
    title: "I built a task manager from zero in 24 hours with AI",
    description:
      "A solo, single-cycle build of a working task-management engine — the method, what broke, and why LLM context is the new foundational code.",
    date: "2026-07-12",
    readMinutes: 4,
    tag: "Build-in-public",
    coverImage: "/builds/taskmanager.webp",
    coverAlt: "Task manager Android app built in a 24-hour sprint",
    coverFit: "cover",
    videoUrl: "https://www.youtube.com/@builtbyswami",
    content: sprintPost,
  },
  {
    slug: "freewordtool-one-day-sprint",
    title: "I built a word counter in one day — and it almost turned into five products",
    description:
      "A one-day, eight-commit build of a privacy-first word counter — the brief, the method, and the scope creep I had to catch mid-sprint.",
    date: "2026-07-13",
    readMinutes: 4,
    tag: "Build-in-public",
    coverImage: "/builds/freewordtool.webp",
    coverAlt: "Free Word Tool browser-based text analysis workspace",
    coverFit: "cover",
    ctaUrl: "https://www.freewordtool.com/",
    ctaLabel: "Try Free Word Tool",
    content: freeWordToolPost,
  },
];

export const getNote = (slug: string): Note | undefined =>
  NOTES.find((n) => n.slug === slug);

// Newest-first, regardless of how NOTES is authored above — used for the
// archive listing and prev/next navigation on individual note pages.
export const NOTES_SORTED: Note[] = [...NOTES].sort((a, b) =>
  b.date.localeCompare(a.date)
);

export const getLatestNotes = (n = 3): Note[] =>
  [...NOTES].sort((a, b) => b.date.localeCompare(a.date)).slice(0, n);

export const TOTAL_NOTES_READ_MINUTES: number = NOTES.reduce(
  (sum, note) => sum + note.readMinutes,
  0
);

/**
 * Extracts clean top-level markdown section headings (`## ...`) from a note's
 * body so cards and typographic cover plates can preview real essay structure
 * without duplicating copy by hand.
 */
export const extractNoteSections = (markdown: string, limit = 3): string[] => {
  const sections: string[] = [];
  for (const line of markdown.split("\n")) {
    const match = line.match(/^##\s+(.+)$/);
    if (!match) continue;
    const clean = match[1]
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[*_`~]/g, "")
      .trim();
    if (clean) sections.push(clean);
    if (sections.length >= limit) break;
  }
  return sections;
};

export interface NoteTagCount {
  tag: string;
  count: number;
}

export const getAllNoteTags = (): NoteTagCount[] => {
  const counts = new Map<string, number>();
  for (const n of NOTES) {
    counts.set(n.tag, (counts.get(n.tag) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
};

export const formatNoteDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

export const formatShortNoteDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "2-digit",
  });
