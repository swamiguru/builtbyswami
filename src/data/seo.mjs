/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * One title and description per static route, read by both sides of the SPA's
 * metadata story:
 *
 *   - scripts/prerender-meta.mjs, which bakes them into the route shells that
 *     crawlers and social cards actually see;
 *   - the pages themselves, which set document.title on mount for the visitor.
 *
 * They used to be written twice, independently, with nothing tying them
 * together. They drifted: /about served "Product Builder Portfolio" to Google
 * and "Senior Product Leader & AI-Native Product Builder" to the reader, with
 * two different descriptions, and /tech-roundup disagreed on its title too.
 * Nobody would ever notice, because you have to view source to see it.
 *
 * This file is .mjs rather than .ts so Node can import it directly in the
 * build script and Vite can import it from .tsx. Adding a route means adding
 * it here once.
 *
 * Content-driven routes (individual notes, roundup issues, the case study)
 * derive their metadata from the content itself and aren't listed here.
 */

/**
 * @typedef {{ title: string, description: string }} PageSeo
 * @type {Record<string, PageSeo>}
 */
export const PAGE_SEO = {
  home: {
    title: "Product Consulting & Site Audits for Publishers | Swami Guru",
    description:
      "I help publishers keep their readers when search and AI assistants answer first. Product leadership for high-stakes platform moves, audits & launches — Swami Guru.",
  },
  about: {
    title: "Swami Guru | Senior Product Leader & AI-Native Product Builder",
    description:
      "Swami Guru — product leader turned solo builder, open to consulting and contract engagements. Previously Condé Nast, Newsweek and Metro World News.",
  },
  builds: {
    title: "Builds | Swami Guru",
    description:
      "Products Swami Guru has taken from brief to production single-handedly — builtbyswami.com, Free Word Tool, Adda and a 24-hour task engine. What each one was, the constraint, and how long it took.",
  },
  notes: {
    title: "Build Notes | Swami Guru",
    description:
      "Build notes by Swami Guru — the brief, the method and what broke, written after each product ships. Building in public with AI as a real tool.",
  },
  weekly: {
    title: "The Weekly | Swami Guru",
    description:
      "The Weekly archive — every issue of the Builtbyswami Weekly by Swami Guru: the best of the week from Long Press, plus what I was building in public. Free to read.",
  },
  workWithMe: {
    title: "Swami Guru | Publisher Site Audits & Product Consulting",
    description:
      "Product consulting for publishers: site health audits, market launches, CMS migrations and AI workflows, without losing traffic or revenue.",
  },
};
