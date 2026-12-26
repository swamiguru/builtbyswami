/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  LayoutGrid,
  List,
  Search,
  X,
} from "lucide-react";
import {
  NOTES_SORTED,
  TOTAL_NOTES_READ_MINUTES,
  extractNoteSections,
  formatNoteDate,
  formatShortNoteDate,
  getAllNoteTags,
  type Note,
} from "../data/notes";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import ScrollProgress from "../components/ScrollProgress";
import Reveal from "../components/Reveal";
import NoteCoverVisual from "../components/NoteCoverVisual";
import { usePageSeo } from "../hooks/usePageSeo";

type SortMode = "newest" | "oldest" | "shortest";
type ViewMode = "grid" | "list";

const formatMonth = (key: string): string =>
  new Date(key + "-01T00:00:00").toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
  });

const SORT_OPTIONS: { id: SortMode; label: string }[] = [
  { id: "newest", label: "Newest" },
  { id: "oldest", label: "Oldest" },
  { id: "shortest", label: "Quickest" },
];

export default function Notes() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParam = searchParams.get("q") || "";
  const tagParam = searchParams.get("tag") || "";

  const [query, setQuery] = useState(queryParam);
  const [activeTag, setActiveTag] = useState(tagParam);
  const [sortBy, setSortBy] = useState<SortMode>("newest");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const allTags = useMemo(() => getAllNoteTags(), []);

  // Stable chronological issue numbers (oldest = 1, newest = N)
  const issueNumberBySlug = useMemo(() => {
    const map = new Map<string, number>();
    const total = NOTES_SORTED.length;
    NOTES_SORTED.forEach((n, idx) => {
      map.set(n.slug, total - idx);
    });
    return map;
  }, []);

  // Synchronize state if URL params change externally
  useEffect(() => {
    setQuery(queryParam);
  }, [queryParam]);

  useEffect(() => {
    setActiveTag(tagParam);
  }, [tagParam]);

  const updateFilters = (newQuery: string, newTag: string) => {
    const params: Record<string, string> = {};
    if (newQuery.trim()) params.q = newQuery.trim();
    if (newTag.trim()) params.tag = newTag.trim();
    setSearchParams(params, { replace: true });
  };

  const handleQueryChange = (val: string) => {
    setQuery(val);
    updateFilters(val, activeTag);
  };

  const handleTagClick = (tag: string) => {
    const nextTag = activeTag.toLowerCase() === tag.toLowerCase() ? "" : tag;
    setActiveTag(nextTag);
    updateFilters(query, nextTag);
  };

  const resetFilters = () => {
    setQuery("");
    setActiveTag("");
    setSortBy("newest");
    setSearchParams({}, { replace: true });
  };

  // Filter notes by query & tag
  const filteredNotes = useMemo(() => {
    const q = query.toLowerCase().trim();
    return NOTES_SORTED.filter((n) => {
      const matchesTag =
        !activeTag || n.tag.toLowerCase() === activeTag.toLowerCase();
      if (!matchesTag) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.description.toLowerCase().includes(q) ||
        n.tag.toLowerCase().includes(q) ||
        (n.content && n.content.toLowerCase().includes(q))
      );
    });
  }, [query, activeTag]);

  // Apply chosen sort mode
  const sortedNotes = useMemo(() => {
    const copy = [...filteredNotes];
    if (sortBy === "oldest") {
      copy.sort((a, b) => a.date.localeCompare(b.date));
    } else if (sortBy === "shortest") {
      copy.sort(
        (a, b) =>
          a.readMinutes - b.readMinutes || b.date.localeCompare(a.date)
      );
    } else {
      copy.sort((a, b) => b.date.localeCompare(a.date));
    }
    return copy;
  }, [filteredNotes, sortBy]);

  const isFiltered = Boolean(query.trim() || activeTag);
  const showLeadSpread =
    !isFiltered && sortBy === "newest" && sortedNotes.length > 0;
  const leadNote = showLeadSpread ? sortedNotes[0] : undefined;
  const archiveNotes = showLeadSpread ? sortedNotes.slice(1) : sortedNotes;

  const leadSections = useMemo(
    () => (leadNote ? extractNoteSections(leadNote.content, 3) : []),
    [leadNote]
  );

  // Month grouping for chronological editorial list view
  const monthGroups = useMemo(() => {
    if (sortBy === "shortest") {
      return archiveNotes.length > 0
        ? [["Quickest reads first", archiveNotes] as [string, Note[]]]
        : [];
    }
    const map = new Map<string, Note[]>();
    for (const n of archiveNotes) {
      const key = n.date.slice(0, 7);
      const list = map.get(key);
      if (list) list.push(n);
      else map.set(key, [n]);
    }
    return Array.from(map.entries()).map(
      ([monthKey, items]) => [formatMonth(monthKey), items] as [string, Note[]]
    );
  }, [archiveNotes, sortBy]);

  usePageSeo("notes");
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="min-h-screen md:py-5 md:px-8 selection:bg-m3-primary selection:text-m3-on-primary">
      <ScrollProgress />
      <div className="max-w-[1100px] mx-auto min-h-[90vh] flex flex-col relative liquid-glass-shell rounded-m3-xl md:rounded-[32px] overflow-x-clip">
        <SiteHeader />

        {/* Editorial Masthead Band */}
        <section className="relative overflow-hidden px-5 sm:px-6 md:px-14 pt-9 sm:pt-11 md:pt-14 pb-8 md:pb-10 bg-gradient-to-br from-m3-surface-variant/85 via-white/70 to-m3-tertiary-container/20 border-b border-white/75">
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-[0.22] pointer-events-none"
            style={{
              backgroundImage:
                "radial-gradient(var(--color-m3-outline) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
              maskImage: "radial-gradient(60% 60% at 20% 15%, black, transparent)",
              WebkitMaskImage:
                "radial-gradient(60% 60% at 20% 15%, black, transparent)",
            }}
          />

          <div className="relative z-10 max-w-4xl">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-m3-primary mb-3">
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Build Notes</span>
              <span aria-hidden="true" className="opacity-50">·</span>
              <span className="text-m3-on-surface-variant font-semibold">
                Editorial archive
              </span>
            </div>

            <motion.h1
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.65,
                delay: 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="serif text-3xl sm:text-4xl md:text-[3rem] font-medium tracking-tight text-m3-on-surface leading-[1.08] text-balance"
            >
              The wiring behind the builds
            </motion.h1>

            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.55,
                delay: 0.18,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="mt-4 text-sm sm:text-base md:text-[17px] font-medium text-m3-on-surface-variant max-w-2xl leading-relaxed"
            >
              Build notes from shipping solo &mdash; the brief, the method, and
              what broke. Written after each thing goes live, while the
              decisions are still fresh.
            </motion.p>

            {/* Quiet Tabular Publication Ledger */}
            <div className="mt-6 pt-5 border-t border-m3-outline/15 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-m3-on-surface-variant">
              <span className="font-mono font-semibold text-m3-on-surface tabular-nums">
                {NOTES_SORTED.length} essays
              </span>
              <span aria-hidden="true" className="opacity-45">·</span>
              <span className="font-mono tabular-nums">
                {allTags.length} topics
              </span>
              <span aria-hidden="true" className="opacity-45">·</span>
              <span className="font-mono tabular-nums">
                {TOTAL_NOTES_READ_MINUTES} min total reading
              </span>
              {NOTES_SORTED[0] && (
                <>
                  <span aria-hidden="true" className="opacity-45">·</span>
                  <span>
                    Updated{" "}
                    <span className="font-mono tabular-nums text-m3-on-surface font-semibold">
                      {formatNoteDate(NOTES_SORTED[0].date)}
                    </span>
                  </span>
                </>
              )}
            </div>
          </div>
        </section>

        {/* Main Reading Room */}
        <section className="px-5 sm:px-6 md:px-14 py-8 md:py-11 flex-1 bg-gradient-to-b from-white/45 via-m3-surface/65 to-m3-surface-variant/30">
          {/* Lead Feature Spread (unfiltered default magazine cover) */}
          {leadNote && (
            <Reveal y={16} className="mb-8 md:mb-10">
              <Link
                to={`/notes/${leadNote.slug}`}
                className="group block relative overflow-hidden rounded-[26px] md:rounded-[30px] liquid-glass-dark bg-grain text-m3-surface border border-white/12 hover:border-m3-primary-container/40 transition-all"
              >
                <div
                  aria-hidden="true"
                  className="hidden md:block absolute -top-24 -left-16 w-80 h-80 rounded-full bg-m3-primary/20 blur-3xl pointer-events-none"
                />

                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  {/* Left Editorial Story Column */}
                  <div className="lg:col-span-6 p-6 sm:p-8 md:p-9 flex flex-col justify-between gap-6">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-m3-surface/75 mb-3">
                        <span className="font-bold text-m3-primary-container">
                          Latest issue
                        </span>
                        <span aria-hidden="true" className="opacity-40">·</span>
                        <span className="text-m3-primary-container/90">
                          {leadNote.tag}
                        </span>
                        <span aria-hidden="true" className="opacity-40">·</span>
                        <span className="font-mono text-[11px] tabular-nums">
                          {formatNoteDate(leadNote.date)}
                        </span>
                        <span aria-hidden="true" className="opacity-40">·</span>
                        <span className="font-mono text-[11px] tabular-nums">
                          {leadNote.readMinutes} min read
                        </span>
                      </div>

                      <h2 className="serif text-2xl sm:text-[1.75rem] md:text-[2rem] font-medium tracking-tight text-white leading-[1.15] text-balance group-hover:text-m3-primary-container transition-colors">
                        {leadNote.title}
                      </h2>

                      <p className="mt-3.5 text-sm sm:text-[15px] leading-relaxed text-m3-surface/82 font-medium">
                        {leadNote.description}
                      </p>

                      {leadSections.length > 0 && (
                        <div className="mt-5 pt-4 border-t border-white/12">
                          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-m3-surface/55 mb-2.5">
                            Inside this note
                          </div>
                          <ol className="space-y-1.5">
                            {leadSections.map((heading, idx) => (
                              <li
                                key={heading}
                                className="flex items-baseline gap-2.5 text-xs sm:text-[13px] text-m3-surface/85"
                              >
                                <span className="font-mono text-[10px] text-m3-primary-container tabular-nums shrink-0">
                                  {String(idx + 1).padStart(2, "0")}
                                </span>
                                <span className="font-medium line-clamp-1">
                                  {heading}
                                </span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-4 pt-4 border-t border-white/12">
                      <span className="inline-flex items-center gap-2 font-display font-bold text-sm text-m3-primary-container">
                        Read full note
                        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                      </span>
                      <span className="font-mono text-[11px] text-m3-surface/55 tabular-nums">
                        No. {String(issueNumberBySlug.get(leadNote.slug) ?? NOTES_SORTED.length).padStart(2, "0")}
                      </span>
                    </div>
                  </div>

                  {/* Right Framed Cover Illustration */}
                  <div className="lg:col-span-6 p-4 sm:p-5 lg:p-6 lg:pl-0 flex items-center">
                    <NoteCoverVisual
                      note={leadNote}
                      issueNumber={issueNumberBySlug.get(leadNote.slug)}
                      aspectClass="aspect-[16/10] lg:aspect-[16/10.5] w-full"
                      priority
                      darkContext
                      className="rounded-[18px] shadow-2xl"
                    />
                  </div>
                </div>
              </Link>
            </Reveal>
          )}

          {/* Unified Discovery Toolbar: Segmented Topics + Instant Search + Sort & View Switch */}
          <div className="liquid-glass-card rounded-[22px] p-3.5 sm:p-4 mb-7 md:mb-8 flex flex-col gap-3.5">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
              {/* Segmented Topic Filter Control */}
              <div
                role="group"
                aria-label="Filter notes by topic"
                className="flex flex-wrap items-center gap-1 p-1 rounded-[14px] bg-m3-surface-variant/85 border border-m3-outline/10"
              >
                <button
                  type="button"
                  aria-pressed={!activeTag}
                  onClick={() => {
                    setActiveTag("");
                    updateFilters(query, "");
                  }}
                  className={`px-3 py-1.5 min-h-[36px] rounded-[10px] text-xs font-display font-bold transition-all cursor-pointer whitespace-nowrap ${
                    !activeTag
                      ? "bg-m3-primary text-m3-on-primary shadow-xs"
                      : "text-m3-on-surface-variant hover:text-m3-on-surface hover:bg-white/70"
                  }`}
                >
                  All{" "}
                  <span className="font-mono tabular-nums opacity-75">
                    ({NOTES_SORTED.length})
                  </span>
                </button>

                {allTags.map(({ tag, count }) => {
                  const isActive =
                    activeTag.toLowerCase() === tag.toLowerCase();
                  return (
                    <button
                      key={tag}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleTagClick(tag)}
                      className={`px-3 py-1.5 min-h-[36px] rounded-[10px] text-xs font-display font-bold transition-all cursor-pointer whitespace-nowrap ${
                        isActive
                          ? "bg-m3-primary text-m3-on-primary shadow-xs"
                          : "text-m3-on-surface-variant hover:text-m3-on-surface hover:bg-white/70"
                      }`}
                    >
                      {tag}{" "}
                      <span className="font-mono tabular-nums opacity-75">
                        ({count})
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Instant Full-Text Search */}
              <div className="relative w-full lg:w-[290px] shrink-0">
                <Search className="w-4 h-4 text-m3-on-surface-variant/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => handleQueryChange(e.target.value)}
                  placeholder="Search notes, topics, or tech..."
                  aria-label="Search build notes"
                  className="w-full min-h-[42px] bg-white/90 text-m3-on-surface placeholder:text-m3-on-surface-variant/55 text-xs sm:text-[13px] font-medium rounded-[13px] pl-10 pr-9 py-2 border border-m3-outline/20 focus:border-m3-primary focus:ring-2 focus:ring-m3-primary/15 focus:outline-none transition-all"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => handleQueryChange("")}
                    aria-label="Clear search query"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-m3-on-surface-variant/70 hover:text-m3-on-surface p-1 rounded-full hover:bg-m3-surface-variant transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Secondary Utility Row: Live Count + Sort + Grid/List View Toggle */}
            <div className="pt-3 border-t border-m3-outline/12 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-m3-on-surface-variant">
                <span className="font-mono tabular-nums">
                  {isFiltered ? (
                    <>
                      Showing{" "}
                      <strong className="text-m3-on-surface font-bold">
                        {sortedNotes.length}
                      </strong>{" "}
                      of {NOTES_SORTED.length}
                      {query.trim() && (
                        <span> for &ldquo;{query.trim()}&rdquo;</span>
                      )}
                      {activeTag && <span> in {activeTag}</span>}
                    </>
                  ) : showLeadSpread ? (
                    <>
                      Archive &middot;{" "}
                      <strong className="text-m3-on-surface font-bold">
                        {archiveNotes.length}
                      </strong>{" "}
                      earlier essays
                    </>
                  ) : (
                    <>
                      Showing all{" "}
                      <strong className="text-m3-on-surface font-bold">
                        {sortedNotes.length}
                      </strong>{" "}
                      essays
                    </>
                  )}
                </span>

                {(isFiltered || sortBy !== "newest") && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="font-display font-bold text-m3-primary hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    Reset
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Sort Control */}
                <div
                  role="group"
                  aria-label="Sort notes"
                  className="inline-flex items-center p-0.5 rounded-[11px] bg-m3-surface-variant/85 border border-m3-outline/10"
                >
                  {SORT_OPTIONS.map((opt) => {
                    const active = sortBy === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSortBy(opt.id)}
                        className={`px-2.5 py-1.5 min-h-[32px] rounded-[9px] text-[11.5px] font-display font-bold transition-all cursor-pointer whitespace-nowrap ${
                          active
                            ? "bg-white text-m3-on-surface shadow-xs"
                            : "text-m3-on-surface-variant hover:text-m3-on-surface"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {/* Grid / List View Switcher */}
                <div
                  role="group"
                  aria-label="Switch notes layout"
                  className="inline-flex items-center p-0.5 rounded-[11px] bg-m3-surface-variant/85 border border-m3-outline/10"
                >
                  <button
                    type="button"
                    aria-pressed={viewMode === "grid"}
                    onClick={() => setViewMode("grid")}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[32px] rounded-[9px] text-[11.5px] font-display font-bold transition-all cursor-pointer whitespace-nowrap ${
                      viewMode === "grid"
                        ? "bg-white text-m3-primary shadow-xs"
                        : "text-m3-on-surface-variant hover:text-m3-on-surface"
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>Grid</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={viewMode === "list"}
                    onClick={() => setViewMode("list")}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[32px] rounded-[9px] text-[11.5px] font-display font-bold transition-all cursor-pointer whitespace-nowrap ${
                      viewMode === "list"
                        ? "bg-white text-m3-primary shadow-xs"
                        : "text-m3-on-surface-variant hover:text-m3-on-surface"
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    <span>Index</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Archive Content: Asymmetric Magazine Bento Grid OR Editorial List Index */}
          {archiveNotes.length > 0 ? (
            viewMode === "grid" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
                {archiveNotes.map((n, i) => {
                  const issueNum = issueNumberBySlug.get(n.slug);
                  const isWideClosingCard =
                    archiveNotes.length > 1 &&
                    archiveNotes.length % 2 === 1 &&
                    i === archiveNotes.length - 1;

                  return (
                    <Reveal
                      key={n.slug}
                      index={i}
                      y={16}
                      className={isWideClosingCard ? "md:col-span-2" : "flex"}
                    >
                      <Link
                        to={`/notes/${n.slug}`}
                        className={`group liquid-glass-card rounded-[22px] overflow-hidden w-full hover:ring-1 hover:ring-m3-primary/35 hover:-translate-y-0.5 transition-all ${
                          isWideClosingCard
                            ? "grid grid-cols-1 md:grid-cols-12 items-stretch"
                            : "flex flex-col justify-between"
                        }`}
                      >
                        <div
                          className={
                            isWideClosingCard ? "md:col-span-5 flex" : ""
                          }
                        >
                          <NoteCoverVisual
                            note={n}
                            issueNumber={issueNum}
                            aspectClass={
                              isWideClosingCard
                                ? "aspect-[16/10] md:aspect-auto md:h-full w-full md:border-b-0 md:border-r md:border-m3-outline/10"
                                : "aspect-[16/10] w-full"
                            }
                          />
                        </div>

                        <div
                          className={`p-5 sm:p-6 flex flex-col justify-between gap-4 ${
                            isWideClosingCard
                              ? "md:col-span-7 md:p-7"
                              : "flex-1"
                          }`}
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-m3-on-surface-variant mb-2">
                              <span className="text-m3-primary font-bold">
                                {n.tag}
                              </span>
                              <span aria-hidden="true" className="opacity-45">
                                ·
                              </span>
                              <span className="font-mono text-[11px] tabular-nums">
                                {formatNoteDate(n.date)}
                              </span>
                              <span aria-hidden="true" className="opacity-45">
                                ·
                              </span>
                              <span className="font-mono text-[11px] tabular-nums">
                                {n.readMinutes} min read
                              </span>
                            </div>

                            <h3 className="serif text-xl sm:text-[1.35rem] font-medium tracking-tight text-m3-on-surface leading-[1.2] text-balance group-hover:text-m3-primary transition-colors">
                              {n.title}
                            </h3>

                            <p className="mt-2.5 text-sm leading-relaxed text-m3-on-surface-variant font-medium line-clamp-3">
                              {n.description}
                            </p>
                          </div>

                          <div className="pt-3.5 border-t border-m3-outline/10 flex items-center justify-between gap-3">
                            <span className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-display font-bold text-m3-primary">
                              Read note
                              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                            </span>
                            {typeof issueNum === "number" && (
                              <span className="font-mono text-[11px] text-m3-on-surface-variant/60 tabular-nums">
                                No. {String(issueNum).padStart(2, "0")}
                              </span>
                            )}
                          </div>
                        </div>
                      </Link>
                    </Reveal>
                  );
                })}
              </div>
            ) : (
              /* Editorial Publication Index (List View) */
              <div className="flex flex-col gap-7">
                {monthGroups.map(([groupLabel, items]) => (
                  <div key={groupLabel} className="flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <h2 className="font-display text-xs font-extrabold tracking-wide text-m3-on-surface-variant">
                        {groupLabel}
                      </h2>
                      <div className="h-px flex-1 bg-m3-outline/15" />
                      <span className="font-mono text-[11px] text-m3-on-surface-variant/70 tabular-nums">
                        {items.length} {items.length === 1 ? "note" : "notes"}
                      </span>
                    </div>

                    <div className="liquid-glass-card rounded-[22px] divide-y divide-m3-outline/12 overflow-hidden">
                      {items.map((n) => {
                        const issueNum = issueNumberBySlug.get(n.slug);
                        return (
                          <Link
                            key={n.slug}
                            to={`/notes/${n.slug}`}
                            className="group flex flex-col sm:flex-row sm:items-baseline gap-2.5 sm:gap-6 px-5 sm:px-6 py-5 hover:bg-m3-primary/[0.035] transition-colors"
                          >
                            <div className="sm:w-32 shrink-0 flex sm:flex-col items-baseline gap-2.5 sm:gap-0.5">
                              <span className="font-mono text-xs font-semibold text-m3-on-surface tabular-nums">
                                {formatShortNoteDate(n.date)}
                              </span>
                              {typeof issueNum === "number" && (
                                <span className="font-mono text-[11px] text-m3-on-surface-variant/65 tabular-nums">
                                  No. {String(issueNum).padStart(2, "0")}
                                </span>
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold text-m3-on-surface-variant mb-1">
                                <span className="text-m3-primary font-bold">
                                  {n.tag}
                                </span>
                                <span aria-hidden="true" className="opacity-45">
                                  ·
                                </span>
                                <span className="font-mono tabular-nums">
                                  {n.readMinutes} min read
                                </span>
                              </div>
                              <h3 className="serif text-lg sm:text-xl font-medium tracking-tight text-m3-on-surface leading-snug group-hover:text-m3-primary transition-colors">
                                {n.title}
                              </h3>
                              <p className="mt-1.5 text-xs sm:text-[13.5px] leading-relaxed text-m3-on-surface-variant font-medium line-clamp-2 max-w-2xl">
                                {n.description}
                              </p>
                            </div>

                            <span className="inline-flex items-center gap-1 text-xs font-display font-bold text-m3-primary shrink-0 sm:self-center">
                              <span className="sm:hidden">Read note</span>
                              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : isFiltered ? (
            /* Empty Search / Filter Recovery Panel */
            <div className="liquid-glass-card rounded-[24px] p-8 md:p-12 text-center max-w-xl mx-auto flex flex-col items-center gap-4 my-6">
              <div className="w-12 h-12 rounded-2xl liquid-glass-tint flex items-center justify-center text-m3-primary">
                <Search className="w-5 h-5" />
              </div>
              <div>
                <h3 className="serif text-xl sm:text-2xl font-medium text-m3-on-surface">
                  No matching build notes
                </h3>
                <p className="text-sm text-m3-on-surface-variant mt-1.5 leading-relaxed">
                  Nothing matched{" "}
                  {query.trim() ? (
                    <strong className="text-m3-on-surface">
                      &ldquo;{query.trim()}&rdquo;
                    </strong>
                  ) : (
                    "your current filter"
                  )}
                  . Try clearing your search or jumping directly to a topic:
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                {allTags.map(({ tag }) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setActiveTag(tag);
                      updateFilters("", tag);
                    }}
                    className="px-3.5 py-2 min-h-[38px] rounded-m3-full liquid-glass-pill text-xs font-display font-bold text-m3-on-surface hover:text-m3-primary transition-colors cursor-pointer"
                  >
                    {tag}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-1 liquid-glass-primary text-m3-on-primary font-display font-bold text-xs px-5 py-2.5 min-h-[42px] rounded-m3-full hover:m3-elevation-1-shadow active:scale-95 transition-all cursor-pointer"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <p className="text-m3-on-surface-variant font-medium">
              Notes are on the way &mdash; check back soon.
            </p>
          )}

          {/* Quiet Editorial Bridge Strip */}
          <div className="mt-12 pt-7 border-t border-m3-outline/15 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="font-display text-sm font-bold text-m3-on-surface">
                Want to see what these notes turned into?
              </p>
              <p className="text-xs sm:text-[13px] text-m3-on-surface-variant font-medium mt-0.5">
                Explore the live shipped apps or reach out about a platform,
                launch, or AI workflow engagement.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/builds"
                className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-m3-full liquid-glass-pill font-display font-bold text-xs text-m3-on-surface hover:text-m3-primary transition-colors whitespace-nowrap"
              >
                Explore Builds <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/work-with-me"
                className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-m3-full liquid-glass-primary font-display font-bold text-xs text-m3-on-primary hover:m3-elevation-1-shadow transition-all whitespace-nowrap"
              >
                Work with me <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>

        <SiteFooter />
      </div>
    </div>
  );
}
