/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight, ChevronDown, Quote } from "lucide-react";
import {
  SERVICE_TESTIMONIALS,
  TESTIMONIALS,
  initialsFor,
  type Testimonial,
} from "../data/testimonials";
import Reveal from "./Reveal";

const LINKEDIN_RECS_URL =
  "https://www.linkedin.com/in/swaminathanguru/details/recommendations/";

const TONE_CLASSES = [
  "bg-m3-primary-container text-m3-on-primary-container",
  "bg-m3-secondary-container text-m3-on-secondary-container",
  "bg-m3-tertiary-container text-m3-on-tertiary-container",
];

function SupportingTestimonialCard({
  testimonial,
  toneClass,
}: {
  testimonial: Testimonial;
  toneClass: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const hasMore = testimonial.full.length > testimonial.quote.length + 40;

  return (
    <figure className="rounded-[26px] liquid-glass-card p-6 md:p-7 flex flex-col justify-between gap-5 h-full">
      <div className="flex flex-col gap-4">
        <Quote
          aria-hidden="true"
          className="w-5 h-5 text-m3-primary/50 shrink-0"
        />
        <blockquote className="text-sm md:text-[15px] leading-relaxed text-m3-on-surface font-medium whitespace-pre-line">
          {expanded ? testimonial.full : `“${testimonial.quote}”`}
        </blockquote>
        {hasMore && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="self-start min-h-[44px] -my-2 inline-flex items-center text-xs font-bold text-m3-primary hover:underline underline-offset-4 cursor-pointer"
          >
            {expanded ? "Show less" : "Read full recommendation"}
          </button>
        )}
      </div>

      <figcaption className="pt-4 border-t border-m3-outline/12 flex items-center gap-3">
        <span
          aria-hidden="true"
          className={`w-10 h-10 shrink-0 rounded-m3-full flex items-center justify-center font-display font-bold text-xs tracking-wide ${toneClass}`}
        >
          {initialsFor(testimonial)}
        </span>
        <cite className="not-italic min-w-0">
          <span className="block font-display font-bold text-sm text-m3-on-surface leading-snug">
            {testimonial.name}
          </span>
          <span className="block text-xs font-medium text-m3-on-surface-variant leading-snug">
            {testimonial.title}
            {testimonial.company ? `, ${testimonial.company}` : ""}
          </span>
        </cite>
      </figcaption>
    </figure>
  );
}

function CollapsibleTestimonialRow({
  testimonial,
  toneClass,
  isOpen,
  onToggle,
}: {
  testimonial: Testimonial;
  toneClass: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const [showFull, setShowFull] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const hasMore = testimonial.full.length > testimonial.quote.length + 40;

  return (
    <div
      className={`rounded-[22px] transition-all ${
        isOpen
          ? "liquid-glass-card ring-1 ring-m3-primary/25"
          : "liquid-glass-tint hover:liquid-glass-card"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={`testimonial-body-${testimonial.id}`}
        className="w-full text-left px-4 sm:px-6 py-4 min-h-[68px] flex items-center gap-3.5 sm:gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-m3-primary rounded-[20px]"
      >
        <span
          aria-hidden="true"
          className={`w-10 h-10 shrink-0 rounded-m3-full flex items-center justify-center font-display font-bold text-xs tracking-wide ${toneClass}`}
        >
          {initialsFor(testimonial)}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="font-display font-bold text-sm sm:text-[15px] text-m3-on-surface leading-snug">
              {testimonial.name}
            </span>
            <span className="text-xs font-medium text-m3-on-surface-variant leading-snug">
              {testimonial.title}
              {testimonial.company ? `, ${testimonial.company}` : ""}
            </span>
          </div>
          {!isOpen && (
            <p className="mt-1 text-xs sm:text-[13px] text-m3-on-surface-variant/85 line-clamp-1">
              “{testimonial.quote}”
            </p>
          )}
        </div>

        <span className="hidden md:inline text-xs font-semibold text-m3-on-surface-variant/75 whitespace-nowrap shrink-0">
          {testimonial.relationship}
        </span>

        <ChevronDown
          className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-m3-primary" : "text-m3-on-surface-variant"
          }`}
        />
      </button>

      {isOpen && (
        <motion.div
          id={`testimonial-body-${testimonial.id}`}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="px-4 sm:px-6 pb-5 pt-1 border-t border-m3-outline/10"
        >
          <div className="sm:pl-14 pt-3 flex flex-col gap-3">
            <blockquote className="text-sm md:text-[15px] leading-relaxed text-m3-on-surface font-medium whitespace-pre-line max-w-3xl">
              {showFull ? testimonial.full : `“${testimonial.quote}”`}
            </blockquote>
            <div className="flex flex-wrap items-center justify-between gap-2">
              {hasMore ? (
                <button
                  type="button"
                  onClick={() => setShowFull((prev) => !prev)}
                  aria-expanded={showFull}
                  className="min-h-[44px] -my-2 inline-flex items-center text-xs font-bold text-m3-primary hover:underline underline-offset-4 cursor-pointer"
                >
                  {showFull ? "Show excerpt" : "Read full LinkedIn recommendation"}
                </button>
              ) : (
                <span />
              )}
              <span className="md:hidden text-xs font-semibold text-m3-on-surface-variant/75">
                {testimonial.relationship}
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

export default function HomeTestimonials() {
  // Top 3 endorsements (open by default)
  const topThree = SERVICE_TESTIMONIALS.slice(0, 3);
  const topIds = new Set(topThree.map((t) => t.id));
  const [leadTestimonial, ...supporting] = topThree;

  // Next 5 endorsements (collapsible by default — 8 total on homepage)
  const moreTestimonials = TESTIMONIALS.filter((t) => !topIds.has(t.id)).slice(0, 5);

  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});

  if (!leadTestimonial) return null;

  const allExpanded =
    moreTestimonials.length > 0 &&
    moreTestimonials.every((t) => Boolean(openIds[t.id]));

  const toggleOne = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAll = () => {
    if (allExpanded) {
      setOpenIds({});
    } else {
      const next: Record<string, boolean> = {};
      for (const t of moreTestimonials) next[t.id] = true;
      setOpenIds(next);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* #1 Featured Leadership Endorsement — Open by default */}
      <Reveal y={20}>
        <figure className="rounded-[28px] liquid-glass-card p-6 sm:p-8 md:p-10">
          <Quote
            aria-hidden="true"
            className="w-7 h-7 text-m3-primary/45 mb-4"
          />
          <blockquote className="text-m3-on-surface max-w-4xl">
            {leadTestimonial.lead ? (
              <>
                <span className="serif block text-lg sm:text-xl md:text-[23px] font-medium tracking-tight leading-[1.35]">
                  “{leadTestimonial.lead}
                </span>
                <span className="block mt-4 text-sm md:text-[15px] font-medium leading-relaxed text-m3-on-surface-variant">
                  {leadTestimonial.quote
                    .slice(leadTestimonial.lead.length)
                    .trimStart()}
                  ”
                </span>
              </>
            ) : (
              <span className="serif block text-lg sm:text-xl md:text-[22px] font-medium leading-relaxed">
                “{leadTestimonial.quote}”
              </span>
            )}
          </blockquote>

          <figcaption className="mt-6 pt-5 border-t border-m3-outline/12 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span
                aria-hidden="true"
                className="w-11 h-11 shrink-0 rounded-m3-full bg-m3-primary text-m3-on-primary flex items-center justify-center font-display font-bold text-sm"
              >
                {initialsFor(leadTestimonial)}
              </span>
              <cite className="not-italic">
                <span className="block font-display font-bold text-sm md:text-base text-m3-on-surface leading-snug">
                  {leadTestimonial.name}
                </span>
                <span className="block text-xs md:text-[13px] font-medium text-m3-on-surface-variant">
                  {leadTestimonial.title}
                  {leadTestimonial.company ? `, ${leadTestimonial.company}` : ""}
                </span>
              </cite>
            </div>
            <span className="text-xs font-semibold text-m3-on-surface-variant">
              {leadTestimonial.relationship} · LinkedIn recommendation
            </span>
          </figcaption>
        </figure>
      </Reveal>

      {/* #2 & #3 Supporting Endorsements — Open by default */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {supporting.map((item, idx) => (
          <Reveal key={item.id} index={idx + 1} y={18} className="h-full">
            <SupportingTestimonialCard
              testimonial={item}
              toneClass={TONE_CLASSES[idx % TONE_CLASSES.length]}
            />
          </Reveal>
        ))}
      </div>

      {/* #4–#8 Additional Endorsements — Collapsible drawer rows */}
      {moreTestimonials.length > 0 && (
        <Reveal delay={0.12} y={18} className="mt-3 pt-6 border-t border-m3-outline/12">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <p className="font-display text-sm font-bold text-m3-on-surface">
              More recommendations from engineering, product &amp; program leaders
              <span className="ml-1.5 font-mono text-xs font-semibold text-m3-on-surface-variant tabular-nums">
                ({moreTestimonials.length})
              </span>
            </p>
            <button
              type="button"
              onClick={toggleAll}
              className="min-h-[40px] px-4 py-1.5 rounded-m3-full text-xs font-bold text-m3-primary liquid-glass-pill hover:brightness-105 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              {allExpanded ? "Collapse all" : "Expand all"}
            </button>
          </div>

          <div className="flex flex-col gap-2.5">
            {moreTestimonials.map((item, idx) => (
              <CollapsibleTestimonialRow
                key={item.id}
                testimonial={item}
                toneClass={TONE_CLASSES[(idx + 2) % TONE_CLASSES.length]}
                isOpen={Boolean(openIds[item.id])}
                onToggle={() => toggleOne(item.id)}
              />
            ))}
          </div>
        </Reveal>
      )}

      {/* Verification & full list links */}
      <Reveal
        delay={0.16}
        y={12}
        className="pt-2 flex flex-wrap items-center justify-between gap-4"
      >
        <Link
          to="/about#testimonials"
          className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-bold text-m3-primary hover:underline underline-offset-4"
        >
          Read all {TESTIMONIALS.length} recommendations{" "}
          <ArrowRight className="w-4 h-4" />
        </Link>
        <a
          href={LINKEDIN_RECS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 min-h-[44px] text-xs font-semibold text-m3-on-surface-variant hover:text-m3-primary transition-colors"
        >
          Verify on LinkedIn <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </Reveal>
    </div>
  );
}
