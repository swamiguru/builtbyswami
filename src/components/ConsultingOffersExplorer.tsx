/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Users,
} from "lucide-react";
import {
  CAL_LINK,
  CONSULTING_SERVICES,
  type ConsultingService,
} from "../data/consulting";
import { trackCta } from "../lib/analytics";
import Reveal from "./Reveal";

function OfferDetailContent({
  service,
  ctaSource,
  compactMode = false,
}: {
  service: ConsultingService;
  ctaSource: string;
  compactMode?: boolean;
}) {
  const Icon = service.icon;
  const [expanded, setExpanded] = useState(!compactMode);

  useEffect(() => {
    setExpanded(!compactMode);
  }, [service.id, compactMode]);

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-start gap-3.5">
          <span className="w-11 h-11 rounded-[14px] bg-m3-primary-container text-m3-on-primary-container flex items-center justify-center shrink-0">
            <Icon className="w-5 h-5" strokeWidth={2.25} />
          </span>
          <div className="min-w-0">
            <h3 className="display text-xl md:text-2xl font-extrabold tracking-tight text-m3-on-surface leading-snug">
              {service.name}
            </h3>
            <p className="mt-1 text-xs font-semibold text-m3-on-surface-variant flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
              <span>{service.duration}</span>
              <span aria-hidden="true" className="text-m3-outline/60">
                ·
              </span>
              <span>Fixed scope</span>
              <span aria-hidden="true" className="text-m3-outline/60">
                ·
              </span>
              <span className="font-mono text-m3-primary font-bold tabular-nums">
                {service.headlineMetric}
              </span>
            </p>
          </div>
        </div>
        <p className="text-sm md:text-[15px] leading-relaxed text-m3-on-surface-variant font-medium">
          {compactMode && !expanded ? service.shortSummary : service.summary}
        </p>
      </div>

      {/* Deliverables strip */}
      <div className="rounded-[20px] liquid-glass-tint p-4 sm:p-5">
        <p className="text-xs font-bold tracking-wide text-m3-on-surface-variant mb-2.5">
          You walk away with
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {service.takeaways.map((item) => (
            <li
              key={item}
              className="flex items-center gap-2 text-sm font-bold text-m3-on-surface"
            >
              <Check className="w-4 h-4 text-m3-primary shrink-0" strokeWidth={2.5} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Full scope details (always open on /work-with-me, expandable on homepage) */}
      {expanded && (
        <div className="flex flex-col gap-5 pt-1">
          {/* Start here if */}
          <div>
            <h4 className="display text-sm font-extrabold tracking-tight text-m3-on-surface mb-2.5">
              Start here if
            </h4>
            <ul className="flex flex-col gap-2">
              {service.startIf.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-m3-on-surface-variant font-medium"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 w-1.5 h-1.5 rounded-full bg-m3-primary shrink-0"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Scope breakdown */}
          <div>
            <h4 className="display text-sm font-extrabold tracking-tight text-m3-on-surface mb-3">
              What it covers
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {service.covers.map(([label, detail]) => (
                <div
                  key={label}
                  className="rounded-[18px] liquid-glass-card p-4"
                >
                  <div className="text-sm font-bold text-m3-on-surface leading-snug">
                    {label}
                  </div>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-m3-on-surface-variant font-medium">
                    {detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Boundaries & proof */}
          <div className="pt-4 border-t border-m3-outline/12 flex flex-col gap-3 text-sm leading-relaxed text-m3-on-surface-variant font-medium">
            <p>
              <strong className="text-m3-on-surface font-bold">What you get: </strong>
              {service.whatYouGet}
            </p>
            <p>
              <strong className="text-m3-on-surface font-bold">
                What it doesn&apos;t include:{" "}
              </strong>
              {service.notIncluded}
            </p>
            <p>
              <strong className="text-m3-on-surface font-bold">
                Where I&apos;ve done it:{" "}
              </strong>
              {service.proof}
              {service.proofLink && (
                <>
                  {" "}
                  <Link
                    to={service.proofLink.to}
                    className="inline-flex items-center gap-0.5 font-bold text-m3-primary hover:underline underline-offset-4"
                  >
                    {service.proofLink.label}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </>
              )}
            </p>
          </div>
        </div>
      )}

      {/* Action row */}
      <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={CAL_LINK}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackCta(
                service.id === "site-health-audit"
                  ? "consulting_book_audit"
                  : "consulting_book_call",
                `${ctaSource}_${service.id}`
              )
            }
            className="inline-flex items-center justify-center gap-2 min-h-[44px] liquid-glass-primary text-m3-on-primary font-display font-bold px-5 py-2.5 rounded-m3-full hover:m3-elevation-1-shadow active:scale-95 transition-all text-sm tracking-wide whitespace-nowrap"
          >
            Book a 30-minute call <ArrowRight className="w-4 h-4" />
          </a>

          {compactMode && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-m3-full liquid-glass-pill font-display font-bold text-xs sm:text-[13px] text-m3-on-surface hover:text-m3-primary transition-colors cursor-pointer whitespace-nowrap"
            >
              {expanded ? "Hide full scope" : "Inspect full scope"}
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  expanded ? "rotate-180 text-m3-primary" : ""
                }`}
              />
            </button>
          )}
        </div>

        {service.proofLink && compactMode && !expanded ? (
          <Link
            to={service.proofLink.to}
            className="inline-flex items-center gap-1 text-xs font-bold text-m3-primary hover:underline underline-offset-4 whitespace-nowrap"
          >
            {service.proofLink.label} <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        ) : (
          <span className="text-xs font-medium text-m3-on-surface-variant">
            No pitch · fixed quote after we talk
          </span>
        )}
      </div>
    </div>
  );
}

export default function ConsultingOffersExplorer({
  ctaSource = "home_offers",
  selectedOfferId,
  selectionTrigger = 0,
  onSelectOffer,
  compactMode = false,
}: {
  ctaSource?: string;
  selectedOfferId?: string;
  selectionTrigger?: number;
  onSelectOffer?: (id: string) => void;
  compactMode?: boolean;
}) {
  const [internalActiveId, setInternalActiveId] = useState<string>(
    selectedOfferId ?? CONSULTING_SERVICES[0].id
  );
  const [mobileOpenId, setMobileOpenId] = useState<string | null>(
    selectedOfferId ?? CONSULTING_SERVICES[0].id
  );
  const shouldReduceMotion = useReducedMotion();

  const activeId = selectedOfferId ?? internalActiveId;

  useEffect(() => {
    if (selectedOfferId) {
      setInternalActiveId(selectedOfferId);
      setMobileOpenId(selectedOfferId);
    }
  }, [selectedOfferId, selectionTrigger]);

  const handleSelectDesktop = (id: string) => {
    setInternalActiveId(id);
    onSelectOffer?.(id);
  };

  const activeService =
    CONSULTING_SERVICES.find((s) => s.id === activeId) ?? CONSULTING_SERVICES[0];

  return (
    <div className="flex flex-col gap-6">
      {/* Desktop Master-Detail Explorer (lg+) */}
      <div className="hidden lg:grid lg:grid-cols-[310px_1fr] gap-6 items-start">
        <Reveal
          y={18}
          className="flex flex-col gap-2"
        >
          <div
            role="tablist"
            aria-label="Consulting engagements"
            className="flex flex-col gap-2"
          >
          {CONSULTING_SERVICES.map((service, index) => {
            const Icon = service.icon;
            const isSelected = service.id === activeService.id;
            return (
              <button
                key={service.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`offer-panel-${service.id}`}
                id={`offer-tab-${service.id}`}
                onClick={() => handleSelectDesktop(service.id)}
                className={`group text-left rounded-[22px] p-4 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-m3-primary ${
                  isSelected
                    ? "liquid-glass-card ring-1 ring-m3-primary/30"
                    : "liquid-glass-tint opacity-85 hover:opacity-100 hover:liquid-glass-card"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? "liquid-glass-primary text-m3-on-primary"
                        : "bg-m3-primary-container/80 text-m3-on-primary-container group-hover:bg-m3-primary-container"
                    }`}
                  >
                    <Icon className="w-4 h-4" strokeWidth={2.25} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-m3-on-surface-variant tabular-nums">
                        {String(index + 1).padStart(2, "0")} · {service.duration}
                      </span>
                      {service.startHere && (
                        <span className="text-[11px] font-bold text-m3-primary whitespace-nowrap">
                          Start here
                        </span>
                      )}
                    </div>
                    <div
                      className={`mt-1 font-display text-[15px] font-bold leading-snug transition-colors ${
                        isSelected
                          ? "text-m3-on-surface"
                          : "text-m3-on-surface/85 group-hover:text-m3-on-surface"
                      }`}
                    >
                      {service.name}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
          </div>
        </Reveal>

        {/* Active Offer Panel */}
        <Reveal delay={0.1} y={20}>
          <div
            role="tabpanel"
            id={`offer-panel-${activeService.id}`}
            aria-labelledby={`offer-tab-${activeService.id}`}
            className={`rounded-[26px] liquid-glass-card p-6 xl:p-7 ${
              compactMode ? "" : "min-h-[520px]"
            }`}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeService.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.18, ease: [0.16, 1, 0.3, 1] }}
              >
                <OfferDetailContent
                  service={activeService}
                  ctaSource={ctaSource}
                  compactMode={compactMode}
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </Reveal>
      </div>

      {/* Mobile & Tablet Accordion Stack (< lg) */}
      <div className="lg:hidden flex flex-col gap-3">
        {CONSULTING_SERVICES.map((service, index) => {
          const Icon = service.icon;
          const isOpen = mobileOpenId === service.id;
          return (
            <Reveal
              key={service.id}
              index={index}
              y={16}
              className={`rounded-[24px] transition-all overflow-hidden ${
                isOpen
                  ? "liquid-glass-card ring-1 ring-m3-primary/30"
                  : "liquid-glass-tint"
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() =>
                  setMobileOpenId((prev) => (prev === service.id ? null : service.id))
                }
                className="w-full text-left px-4 sm:px-5 py-4 min-h-[64px] flex items-center gap-3.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-m3-primary"
              >
                <span
                  className={`w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0 transition-colors ${
                    isOpen
                      ? "bg-m3-primary text-m3-on-primary"
                      : "bg-m3-primary-container text-m3-on-primary-container"
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={2.25} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs font-semibold text-m3-on-surface-variant">
                    <span className="font-mono tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{service.duration}</span>
                    {service.startHere && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-m3-primary font-bold">Start here</span>
                      </>
                    )}
                  </div>
                  <div className="mt-0.5 font-display text-base font-bold text-m3-on-surface leading-snug">
                    {service.name}
                  </div>
                </div>
                <ChevronDown
                  className={`w-5 h-5 text-m3-on-surface-variant shrink-0 transition-transform duration-200 ${
                    isOpen ? "rotate-180 text-m3-primary" : ""
                  }`}
                />
              </button>

              {isOpen && (
                <div className="px-4 sm:px-5 pb-6 pt-3 border-t border-m3-outline/10">
                  <OfferDetailContent
                    service={service}
                    ctaSource={ctaSource}
                    compactMode={compactMode}
                  />
                </div>
              )}
            </Reveal>
          );
        })}
      </div>

      {/* Fractional Product Lead — distinctly separated from fixed-scope engagements */}
      <Reveal
        delay={0.08}
        y={18}
        className="rounded-[26px] liquid-glass-tint border-dashed border-m3-primary/25 p-5 sm:p-6 md:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5"
      >
        <div className="flex items-start gap-4 max-w-3xl">
          <span className="mt-0.5 w-11 h-11 shrink-0 rounded-[14px] liquid-glass-card text-m3-on-secondary-container flex items-center justify-center">
            <Users className="w-5 h-5" />
          </span>
          <div>
            <p className="text-xs font-bold tracking-wide text-m3-on-surface-variant">
              Ongoing leadership · 2–3 days/wk · 3+ months · 1–2 clients max
            </p>
            <h3 className="mt-0.5 display text-lg md:text-xl font-extrabold tracking-tight text-m3-on-surface">
              Fractional Product Lead
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-m3-on-surface-variant font-medium">
              {compactMode
                ? "Group-scale product leadership part-time — for teams that need hard calls through a launch or replatform before justifying a full-time hire."
                : "For teams that need product leadership for longer than a sprint but don't need, or can't yet justify, a full-time hire. I ran this exact seat full-time at group scale for three years — here it's the same decisions, part-time. Scope and rate are set on the call, not published; every fractional engagement is different enough that a fixed number would be dishonest."}
            </p>
          </div>
        </div>
        <a
          href={CAL_LINK}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackCta("consulting_book_call", `${ctaSource}_fractional`)}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] liquid-glass-pill text-m3-on-surface font-display font-bold px-5 py-2.5 rounded-m3-full hover:text-m3-primary active:scale-95 transition-all text-sm whitespace-nowrap shrink-0 self-start lg:self-center"
        >
          Discuss fractional <ArrowRight className="w-4 h-4" />
        </a>
      </Reveal>
    </div>
  );
}
