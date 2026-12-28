/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useAnimate, useInView, useReducedMotion } from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  Globe,
  Mail,
  ScanSearch,
  Server,
  Sparkles,
  X,
} from "lucide-react";
import { trackCta } from "../lib/analytics";
import {
  NOTES_SORTED,
  extractNoteSections,
  formatNoteDate,
  getLatestNotes,
} from "../data/notes";
import {
  CAL_LINK,
  CASE_STUDY_STATS,
  CASE_STUDY_URL,
  COMPACT_GOOD_FIT,
  COMPACT_NOT_A_FIT,
  CONTACT_EMAIL,
  CURRENT_ADVISORY_SCOPE,
  REPLATFORM_CASE_STUDY_URL,
  WHY_WORK_METRICS,
} from "../data/consulting";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import Reveal from "../components/Reveal";
import CountUp from "../components/CountUp";
import TiltCard from "../components/TiltCard";
import ConsultingOffersExplorer from "../components/ConsultingOffersExplorer";
import HomeTestimonials from "../components/HomeTestimonials";
import ProofWaveDiagram from "../components/ProofWaveDiagram";
import CrossFunctionalHub from "../components/CrossFunctionalHub";
import RingingPhoneIcon from "../components/RingingPhoneIcon";
import NoteCoverVisual from "../components/NoteCoverVisual";
import { usePageSeo } from "../hooks/usePageSeo";

const HOUSES = ["Condé Nast", "Newsweek", "Metro World News"];
const TITLES = [
  "Vogue",
  "GQ",
  "Wired",
  "Condé Nast Traveller",
  "Architectural Digest",
  "Vanity Fair",
  "Glamour",
  "Allure",
  "Pitchfork",
];
const METRICS: { to: number; prefix?: string; suffix?: string; label: string }[] = [
  { to: 20, label: "brand launches" },
  { to: 5, label: "continents since 2015" },
  { to: 20, prefix: "$", suffix: "M", label: "peak year" },
];

const HERO_CAPABILITIES: {
  id: string;
  label: string;
  timing: string;
  icon: typeof Globe;
}[] = [
  { id: "site-health-audit", label: "Site Health Audits", timing: "1–2 wks", icon: ScanSearch },
  { id: "market-launch", label: "Market Launches", timing: "2–3 wks", icon: Globe },
  { id: "cms-migration", label: "CMS Migrations", timing: "2–3 wks", icon: Server },
  { id: "ai-workflows", label: "AI Workflows", timing: "2–3 wks", icon: Sparkles },
];

function parseMetric(raw: string): { prefix: string; to: number; suffix: string } | null {
  const m = raw.match(/^(\$|~)?(\d+(?:\.\d+)?)([%+]|[A-Z]\+?)?$/);
  if (!m) return null;
  const [, prefix = "", num, suffix = ""] = m;
  const to = parseFloat(num);
  if (to < 2) return null;
  return { prefix, to, suffix };
}

function StatValue({ value, className }: { value: string; className?: string }) {
  const parsed = parseMetric(value);
  if (!parsed) return <span className={className}>{value}</span>;
  return (
    <CountUp
      to={parsed.to}
      prefix={parsed.prefix}
      suffix={parsed.suffix}
      className={`${className ?? ""} tabular-nums`}
    />
  );
}

export default function Home() {
  const shouldReduceMotion = useReducedMotion();
  const [selectedOfferId, setSelectedOfferId] = useState<string>("site-health-audit");
  const [offerSelectionTrigger, setOfferSelectionTrigger] = useState(0);
  const [advisoryScopeOpen, setAdvisoryScopeOpen] = useState(false);
  const heroSectionRef = useRef<HTMLElement>(null);
  const isHeroInView = useInView(heroSectionRef, { amount: 0.25 });
  const [heroWorkWithMeScope, animateHeroWorkWithMe] = useAnimate();
  const hasNudgedHeroRef = useRef(false);
  const isFirstHeroNudgeRef = useRef(true);

  const bottomBookingRef = useRef<HTMLElement>(null);
  const isBottomBookingInView = useInView(bottomBookingRef, { amount: 0.3 });
  const isBookingAnyInView = useInView(bottomBookingRef, { amount: 0 });
  const [workWithMeScope, animateWorkWithMe] = useAnimate();
  const hasNudgedBottomRef = useRef(false);

  // Pure IntersectionObserver hero CTA nudge — zero main-thread scroll listeners
  useEffect(() => {
    if (shouldReduceMotion) return;

    if (isHeroInView && !hasNudgedHeroRef.current && heroWorkWithMeScope.current) {
      hasNudgedHeroRef.current = true;
      const delay = isFirstHeroNudgeRef.current ? 1.05 : 0.25;
      isFirstHeroNudgeRef.current = false;
      void animateHeroWorkWithMe(
        heroWorkWithMeScope.current,
        {
          y: [0, -6, 0, -3, 0],
          rotate: [0, -1.6, 1.6, -0.8, 0],
          scale: [1, 1.035, 1, 1.015, 1],
        },
        {
          duration: 0.7,
          delay,
          ease: [0.22, 1, 0.36, 1],
        }
      );
    } else if (!isHeroInView) {
      hasNudgedHeroRef.current = false;
    }
  }, [isHeroInView, shouldReduceMotion, animateHeroWorkWithMe, heroWorkWithMeScope]);

  // Pure IntersectionObserver booking CTA nudge — zero layout reflows during scroll
  useEffect(() => {
    if (shouldReduceMotion) return;

    if (isBottomBookingInView && !hasNudgedBottomRef.current && workWithMeScope.current) {
      hasNudgedBottomRef.current = true;
      void animateWorkWithMe(
        workWithMeScope.current,
        {
          y: [0, -6, 0, -3, 0],
          rotate: [0, -1.6, 1.6, -0.8, 0],
          scale: [1, 1.035, 1, 1.015, 1],
        },
        {
          duration: 0.7,
          delay: 0.25,
          ease: [0.22, 1, 0.36, 1],
        }
      );
    } else if (!isBookingAnyInView) {
      hasNudgedBottomRef.current = false;
    }
  }, [
    isBottomBookingInView,
    isBookingAnyInView,
    shouldReduceMotion,
    animateWorkWithMe,
    workWithMeScope,
  ]);

  usePageSeo("home");

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const jumpToOffer = (offerId: string) => {
    setSelectedOfferId(offerId);
    setOfferSelectionTrigger((n) => n + 1);
    trackCta(
      offerId === "site-health-audit"
        ? "consulting_book_audit"
        : "home_consulting_see_all",
      `hero_pillar_${offerId}`
    );
    scrollToSection("offers");
  };

  const latestNotes = getLatestNotes(4);
  const [leadNote, ...companionNotes] = latestNotes;
  const leadSections = leadNote ? extractNoteSections(leadNote.content, 2) : [];

  return (
    <div className="min-h-screen md:py-5 md:px-8 selection:bg-m3-primary selection:text-m3-on-primary">
      <div className="max-w-[1100px] mx-auto min-h-[90vh] flex flex-col relative liquid-glass-shell rounded-m3-xl md:rounded-[32px] overflow-x-clip">
        <SiteHeader />

        {/* Compact Above-the-Fold Hero */}
        <section
          ref={heroSectionRef}
          className="relative overflow-hidden px-5 sm:px-6 md:px-12 pt-5 sm:pt-6 md:pt-8 pb-6 sm:pb-7 md:pb-9 bg-gradient-to-br from-m3-surface-variant/80 via-white/60 to-m3-tertiary-container/25 border-b border-white/75"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-[0.26] pointer-events-none"
            style={{
              backgroundImage:
                "radial-gradient(var(--color-m3-outline) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
              maskImage: "radial-gradient(60% 55% at 30% 20%, black, transparent)",
              WebkitMaskImage: "radial-gradient(60% 55% at 30% 20%, black, transparent)",
            }}
          />
          <div
            aria-hidden="true"
            className="hidden md:block absolute -top-24 -left-20 w-72 h-72 bg-m3-primary/8 rounded-full blur-3xl pointer-events-none"
          />
          <motion.div
            aria-hidden="true"
            className="hidden md:block absolute -bottom-20 -right-10 w-64 h-64 bg-m3-tertiary/10 rounded-full blur-3xl pointer-events-none"
            animate={shouldReduceMotion ? undefined : { x: [0, -24, 0], y: [0, 18, 0] }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          />

          <div className="relative z-10 grid md:grid-cols-[1fr_270px] lg:grid-cols-[1fr_310px] gap-4 sm:gap-5 md:gap-9 lg:gap-12 md:items-center">
            <div className="order-2 md:order-1 min-w-0">
              {/* Top availability status badge */}
              <div className="flex flex-wrap items-center gap-2 mb-3.5 md:mb-4">
                <img
                  src="/assets/aistudio/8DC4D397-E0F6-4F14-A82F-243FC9EB4E6D_2f7286ee.jpeg"
                  alt="Swami Guru"
                  className="md:hidden w-10 h-10 rounded-2xl object-cover object-top border border-white/80 shadow-xs shrink-0 bg-m3-on-surface"
                />
                <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-m3-on-surface-variant liquid-glass-pill rounded-m3-full px-3 py-1.5 whitespace-nowrap">
                  <span className="relative flex w-1.5 h-1.5">
                    <span className="absolute inset-0 rounded-full bg-m3-primary animate-ping motion-reduce:hidden opacity-75" />
                    <span className="relative w-1.5 h-1.5 rounded-full bg-m3-primary" />
                  </span>
                  Taking new engagements
                </span>
              </div>

              <motion.h1
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="serif text-[1.45rem] sm:text-[1.7rem] md:text-[2.1rem] lg:text-[2.32rem] font-normal tracking-tight text-m3-on-surface leading-[1.16] md:leading-[1.14] mb-2.5 md:mb-3 text-balance"
              >
                I help <strong className="font-bold">publishers</strong> keep
                their readers when search and AI assistants answer first.
              </motion.h1>

              <motion.p
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.55, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="text-[13.5px] sm:text-[15px] md:text-base text-m3-on-surface-variant font-medium leading-relaxed mb-3.5 md:mb-4 max-w-2xl"
              >
                Product leadership for high-stakes platform moves &mdash;
                fixed-scope engagements and fractional leadership for editorial
                and content-driven teams.
              </motion.p>

              {/* Compact 4-pillar interactive capability strip */}
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.5, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3.5 md:mb-4"
              >
                {HERO_CAPABILITIES.map(({ id, label, timing, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => jumpToOffer(id)}
                    className="group text-left rounded-[16px] liquid-glass-card px-3 py-2.5 hover:ring-1 hover:ring-m3-primary/35 active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-m3-primary"
                  >
                    <div className="flex items-center justify-between gap-1.5 mb-1">
                      <Icon className="w-3.5 h-3.5 text-m3-primary shrink-0" strokeWidth={2.25} />
                      <span className="font-mono text-[10px] font-medium text-m3-on-surface-variant/85 tabular-nums whitespace-nowrap">
                        {timing}
                      </span>
                    </div>
                    <div className="font-display text-[12px] sm:text-[12.5px] font-bold text-m3-on-surface group-hover:text-m3-primary transition-colors leading-tight">
                      {label}
                    </div>
                  </button>
                ))}
              </motion.div>

              <p className="text-xs sm:text-[13px] text-m3-on-surface-variant font-medium mb-4 md:mb-5 leading-snug">
                Currently advising{" "}
                <strong className="font-semibold text-m3-on-surface">
                  The New Times (Rwanda)
                </strong>{" "}
                on search, audience, analytics &amp; editorial strategy.{" "}
                <button
                  type="button"
                  onClick={() => {
                    trackCta("current_engagement", "home_hero");
                    setAdvisoryScopeOpen(true);
                    scrollToSection("current-engagement");
                  }}
                  className="inline-flex items-center gap-0.5 font-bold text-m3-primary hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  View scope <ArrowDown className="w-3 h-3" />
                </button>
              </p>

              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.48, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-wrap items-center gap-2.5 sm:gap-3"
              >
                <motion.div ref={heroWorkWithMeScope} className="inline-flex will-change-transform">
                  <a
                    href={CAL_LINK}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackCta("consulting_book_call", "home_hero")}
                    className="group inline-flex items-center justify-center gap-2 min-h-[44px] liquid-glass-primary text-m3-on-primary font-display font-bold px-4 sm:px-6 py-2.5 rounded-m3-full hover:m3-elevation-1-shadow active:scale-95 transition-all text-[13px] sm:text-sm tracking-wide whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-m3-primary focus-visible:ring-offset-2"
                  >
                    <RingingPhoneIcon className="w-[17px] h-[17px]" />
                    <span>Work with me &mdash; Book 30 min</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 shrink-0" />
                  </a>
                </motion.div>

                <button
                  type="button"
                  onClick={() => {
                    trackCta("home_consulting_see_all", "home_hero");
                    scrollToSection("offers");
                  }}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 sm:px-4 py-2.5 rounded-m3-full liquid-glass-pill font-display font-bold text-[13px] sm:text-sm text-m3-on-surface hover:text-m3-primary transition-all active:scale-95 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-m3-primary focus-visible:ring-offset-2"
                >
                  Explore engagements <ArrowDown className="w-4 h-4" />
                </button>
              </motion.div>
            </div>

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.95, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.65, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="hidden md:block relative order-2 w-full"
            >
              <TiltCard
                max={4}
                className="relative flex flex-col rounded-[28px] md:rounded-[34px] overflow-hidden border border-white/60 shadow-2xl bg-m3-on-surface ring-1 ring-m3-primary/10 animate-[pulse-glow_4s_ease-in-out_infinite] motion-reduce:animate-none"
              >
                <div
                  aria-hidden="true"
                  className="shrink-0 flex items-center gap-2 px-4 py-2.5 bg-[#161E24] border-b border-white/12 pointer-events-none"
                >
                  <span className="w-2 h-2 rounded-full bg-[#ff5f57]" />
                  <span className="w-2 h-2 rounded-full bg-[#febc2e]" />
                  <span className="w-2 h-2 rounded-full bg-[#28c840]" />
                  <span className="font-mono text-[10px] text-white/80 ml-1 tracking-wide">
                    swami.jpg &mdash; online
                  </span>
                </div>
                <div className="relative aspect-[4/4.15] w-full overflow-hidden">
                  <img
                    src="/assets/aistudio/8DC4D397-E0F6-4F14-A82F-243FC9EB4E6D_2f7286ee.jpeg"
                    alt="Swami Guru headshot"
                    loading="eager"
                    className="w-full h-full object-cover object-top contrast-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-m3-primary mix-blend-color opacity-15 pointer-events-none"
                  />
                </div>
              </TiltCard>
            </motion.div>
          </div>
        </section>

        {/* Credential Trust Bar */}
        <section className="liquid-glass-dark text-m3-surface px-5 sm:px-6 md:px-12 py-4 sm:py-5 md:py-5.5 border-b border-white/10">
          <Reveal y={14} className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center gap-4 md:gap-9">
            <div className="flex flex-wrap gap-x-6 sm:gap-x-7 gap-y-2 shrink-0">
              {METRICS.map((m) => (
                <div key={m.label} className="flex items-baseline gap-2">
                  <CountUp
                    to={m.to}
                    prefix={m.prefix}
                    suffix={m.suffix}
                    className="display text-lg sm:text-xl md:text-2xl font-extrabold tracking-tight text-m3-primary-container leading-none tabular-nums"
                  />
                  <span className="text-[11px] font-semibold tracking-wide text-m3-surface/85">
                    {m.label}
                  </span>
                </div>
              ))}
            </div>
            <div className="hidden md:block w-px h-8 bg-white/15 shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-wide text-m3-surface/75 mb-0.5">
                11 years of product leadership at
              </p>
              <p className="font-display font-bold text-sm md:text-[15px] leading-snug text-white">
                {HOUSES.join(" · ")}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-m3-surface/82">
                {TITLES.join(" · ")}
              </p>
            </div>
          </Reveal>
        </section>

        {/* 01 — What I Offer (Interactive Master-Detail on Desktop, Accordion on Mobile) */}
        <section
          id="offers"
          className="scroll-mt-24 px-5 sm:px-6 md:px-14 py-12 md:py-16 bg-gradient-to-b from-white/50 via-m3-surface/65 to-m3-surface-variant/35 border-b border-white/70"
        >
          <div className="max-w-6xl mx-auto">
            <Reveal y={18} className="max-w-3xl mb-8 md:mb-10">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-m3-primary mb-2">
                <span className="font-mono tabular-nums opacity-70">01</span>
                <span aria-hidden="true">·</span>
                <span>What I offer</span>
              </div>
              <h2 className="serif text-2xl sm:text-3xl md:text-[2.15rem] font-medium tracking-tight text-m3-on-surface leading-[1.15] text-balance">
                Five fixed-scope engagements &mdash; each ends with something your
                team can act on.
              </h2>
              <p className="mt-2.5 text-sm md:text-[15px] font-medium text-m3-on-surface-variant leading-relaxed">
                Quoted at a fixed price after a 30-minute call. Select any
                engagement for the core deliverables &mdash; or expand full
                scope when ready.
              </p>
            </Reveal>

            <ConsultingOffersExplorer
              ctaSource="home_offers"
              selectedOfferId={selectedOfferId}
              selectionTrigger={offerSelectionTrigger}
              onSelectOffer={setSelectedOfferId}
              compactMode
            />
          </div>
        </section>

        {/* 02 — Proof: Flagship Case Study Band + 3-Wave Launch Velocity Diagram */}
        <section
          id="proof"
          className="scroll-mt-24 relative overflow-hidden bg-grain liquid-glass-dark text-m3-surface px-5 sm:px-6 md:px-14 py-12 md:py-16 border-b border-white/10"
        >
          <div
            aria-hidden="true"
            className="hidden md:block absolute -top-24 right-0 w-96 h-96 rounded-full bg-m3-primary/20 blur-3xl pointer-events-none"
          />
          <div className="relative z-10 max-w-6xl mx-auto">
            <Reveal>
              <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-m3-primary-container mb-2">
                <span className="font-mono tabular-nums opacity-75">02</span>
                <span aria-hidden="true">·</span>
                <span>Proof of delivery</span>
              </div>
              <h2 className="serif text-2xl sm:text-3xl md:text-4xl font-medium tracking-tight leading-[1.12] max-w-3xl text-balance">
                Launching global media brands into the Middle East
              </h2>
              <p className="mt-2.5 text-base md:text-lg font-semibold text-m3-primary-container leading-snug">
                Five titles, three waves &mdash; and the last one shipped in half
                the time.
              </p>
            </Reveal>

            {/* Full-width quantified stat strip */}
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-5 pb-7 border-b border-white/12">
              {CASE_STUDY_STATS.map(([value, label], i) => (
                <Reveal key={label} index={i} className="flex flex-col gap-1.5">
                  <StatValue
                    value={value}
                    className="display text-2xl sm:text-3xl font-extrabold tracking-tight text-m3-primary-container leading-none tabular-nums"
                  />
                  <span className="text-xs font-medium text-m3-surface/80 leading-snug">
                    {label}
                  </span>
                </Reveal>
              ))}
            </div>

            {/* Visual 3-Wave Launch Playbook Chart (replaces dense prose walls) */}
            <Reveal delay={0.08} y={16}>
              <ProofWaveDiagram />
            </Reveal>

            {/* Concise 1-line punchline + case study links */}
            <Reveal
              delay={0.12}
              y={12}
              className="mt-7 pt-6 border-t border-white/12 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
            >
              <p className="text-sm md:text-[15px] text-white font-bold max-w-xl leading-snug">
                Doing it once is a launch. Doing it three times, with the last
                one in half the time, is a playbook.
              </p>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-1 shrink-0">
                {CASE_STUDY_URL && (
                  <Link
                    to={CASE_STUDY_URL}
                    className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-bold text-m3-primary-container hover:underline underline-offset-4"
                  >
                    Launches case study <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
                <Link
                  to={REPLATFORM_CASE_STUDY_URL}
                  className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-bold text-m3-primary-container hover:underline underline-offset-4"
                >
                  Replatforming case study <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 03 — Testimonials */}
        <section
          id="testimonials"
          className="scroll-mt-24 px-5 sm:px-6 md:px-14 py-12 md:py-16 bg-gradient-to-b from-white/50 via-m3-surface/65 to-m3-surface-variant/35 border-b border-white/70"
        >
          <div className="max-w-6xl mx-auto">
            <Reveal y={18} className="max-w-3xl mb-8 md:mb-10">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-m3-primary mb-2">
                <span className="font-mono tabular-nums opacity-70">03</span>
                <span aria-hidden="true">·</span>
                <span>What people say</span>
              </div>
              <h2 className="serif text-2xl sm:text-3xl md:text-[2.15rem] font-medium tracking-tight text-m3-on-surface leading-[1.15] text-balance">
                Direct words from executives and partners I&apos;ve shipped with
              </h2>
            </Reveal>

            <HomeTestimonials />
          </div>
        </section>

        {/* 04 — Why Work With Me + Cross-Functional Hub + Compact Rwanda Spotlight */}
        <section
          id="current-engagement"
          className="scroll-mt-24 px-5 sm:px-6 md:px-14 py-11 md:py-14 bg-gradient-to-br from-m3-surface-variant/85 via-m3-secondary-container/45 to-m3-primary-container/18 border-b border-white/75"
        >
          <div className="max-w-6xl mx-auto">
            <Reveal y={16} className="max-w-3xl">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-m3-primary mb-1.5">
                <span className="font-mono tabular-nums opacity-70">04</span>
                <span aria-hidden="true">·</span>
                <span>Why work with me</span>
              </div>
              <h2 className="serif text-2xl sm:text-3xl md:text-[2.1rem] font-medium tracking-tight text-m3-on-surface leading-[1.15] text-balance">
                Platform moves fail between teams. I align all 16 of them
                through cutover.
              </h2>
            </Reveal>

            {/* 3 Big-Number Differentiators */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {WHY_WORK_METRICS.map((item, i) => (
                <Reveal
                  key={item.value}
                  index={i}
                  className="rounded-[22px] liquid-glass-card p-5 flex flex-col gap-1.5"
                >
                  <span className="display text-2xl sm:text-[1.65rem] font-extrabold tracking-tight text-m3-primary tabular-nums leading-none">
                    {item.value}
                  </span>
                  <span className="font-display text-sm font-extrabold text-m3-on-surface">
                    {item.label}
                  </span>
                  <p className="text-xs leading-relaxed text-m3-on-surface-variant font-medium">
                    {item.detail}
                  </p>
                </Reveal>
              ))}
            </div>

            {/* Interactive 4-Domain Cross-Functional Orchestration Hub */}
            <Reveal delay={0.08} y={16} className="mt-7">
              <CrossFunctionalHub />
            </Reveal>

            {/* Compact 1-Card Live Advisory Spotlight (The New Times, Rwanda) */}
            <Reveal delay={0.12} y={16} className="mt-7">
              <div className="rounded-[24px] liquid-glass-card p-5 sm:p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold text-m3-primary mb-1">
                      <span>Current advisory</span>
                      <span aria-hidden="true" className="text-m3-outline/60">
                        ·
                      </span>
                      <span className="text-m3-on-surface-variant font-semibold">
                        Direction, specs &amp; team training
                      </span>
                    </div>
                    <h3 className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-m3-on-surface">
                      Advising The New Times, Rwanda
                    </h3>
                    <p className="mt-1 text-xs sm:text-[13px] font-medium text-m3-on-surface-variant leading-relaxed">
                      Editorial strategy · Audience &amp; distribution · GA4 &amp;
                      Search Console · Newsroom &amp; IT training
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setAdvisoryScopeOpen((prev) => !prev)}
                    aria-expanded={advisoryScopeOpen}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-m3-full liquid-glass-pill font-display font-bold text-xs sm:text-[13px] text-m3-on-surface hover:text-m3-primary transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start md:self-center"
                  >
                    {advisoryScopeOpen ? "Hide scope" : "Inspect advisory scope"}
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        advisoryScopeOpen ? "rotate-180 text-m3-primary" : ""
                      }`}
                    />
                  </button>
                </div>

                {advisoryScopeOpen && (
                  <div className="mt-5 pt-5 border-t border-m3-outline/12 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {CURRENT_ADVISORY_SCOPE.map(([title, items]) => (
                      <div
                        key={title}
                        className="rounded-[18px] liquid-glass-tint p-4"
                      >
                        <h4 className="font-display text-sm font-bold text-m3-on-surface">
                          {title}
                        </h4>
                        <ul className="mt-2 space-y-1.5 text-xs font-medium text-m3-on-surface-variant leading-relaxed">
                          {items.map((item) => (
                            <li key={item} className="flex items-start gap-2">
                              <span
                                aria-hidden="true"
                                className="mt-1.5 w-1.5 h-1.5 rounded-full bg-m3-primary shrink-0"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </section>

        {/* 05 — Is This a Fit? (Crisp Scannable Executive Checklist) */}
        <section
          id="fit"
          className="scroll-mt-24 px-5 sm:px-6 md:px-14 py-11 md:py-14 bg-gradient-to-b from-white/50 via-m3-surface/65 to-m3-surface-variant/35 border-b border-white/70"
        >
          <div className="max-w-6xl mx-auto">
            <Reveal y={16} className="max-w-3xl mb-7">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-m3-primary mb-2">
                <span className="font-mono tabular-nums opacity-70">05</span>
                <span aria-hidden="true">·</span>
                <span>Is this a fit?</span>
              </div>
              <h2 className="serif text-2xl sm:text-3xl md:text-[2.1rem] font-medium tracking-tight text-m3-on-surface leading-[1.15] text-balance">
                Where I&apos;m worth the call &mdash; and where you should hire
                someone else.
              </h2>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Reveal
                index={0}
                className="liquid-glass-card rounded-[24px] p-5 sm:p-6 md:p-7 flex flex-col"
              >
                <h3 className="flex items-center gap-2 font-display text-sm font-extrabold tracking-wide text-m3-primary mb-4">
                  <Check className="w-4 h-4" strokeWidth={2.5} />
                  Good fit
                </h3>
                <ul className="flex flex-col gap-3.5">
                  {COMPACT_GOOD_FIT.map(([lead, body]) => (
                    <li key={lead} className="flex items-start gap-2.5">
                      <Check
                        className="w-4 h-4 text-m3-primary mt-0.5 shrink-0"
                        strokeWidth={2.5}
                      />
                      <p className="text-[13.5px] leading-snug text-m3-on-surface-variant font-medium">
                        <strong className="text-m3-on-surface font-bold block sm:inline">
                          {lead}
                        </strong>{" "}
                        {body}
                      </p>
                    </li>
                  ))}
                </ul>
              </Reveal>

              <Reveal
                index={1}
                className="liquid-glass-tint rounded-[24px] p-5 sm:p-6 md:p-7 flex flex-col"
              >
                <h3 className="flex items-center gap-2 font-display text-sm font-extrabold tracking-wide text-m3-on-surface-variant mb-4">
                  <X className="w-4 h-4" strokeWidth={2.5} />
                  Not a fit
                </h3>
                <ul className="flex flex-col gap-3.5">
                  {COMPACT_NOT_A_FIT.map(([lead, body]) => (
                    <li key={lead} className="flex items-start gap-2.5">
                      <X
                        className="w-4 h-4 text-m3-on-surface-variant/75 mt-0.5 shrink-0"
                        strokeWidth={2.5}
                      />
                      <p className="text-[13.5px] leading-snug text-m3-on-surface-variant font-medium">
                        <strong className="text-m3-on-surface font-bold block sm:inline">
                          {lead}
                        </strong>{" "}
                        {body}
                      </p>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 06 — Recent Notes (Prominent Editorial Showcase above Closing Booking CTA) */}
        <section
          id="notes"
          className="scroll-mt-24 px-5 sm:px-6 md:px-14 py-12 md:py-16 bg-gradient-to-br from-m3-surface-variant/85 via-white/75 to-m3-primary-container/15 border-b border-white/75"
        >
          <div className="max-w-6xl mx-auto">
            <Reveal
              y={16}
              className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8 md:mb-9"
            >
              <div className="max-w-2xl">
                <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-m3-primary mb-2">
                  <span className="font-mono tabular-nums opacity-70">06</span>
                  <span aria-hidden="true">·</span>
                  <span>Recent notes</span>
                </div>
                <h2 className="serif text-2xl sm:text-3xl md:text-[2.15rem] font-medium tracking-tight text-m3-on-surface leading-[1.15] text-balance">
                  Field notes from building and shipping
                </h2>
                <p className="mt-2 text-sm md:text-[15px] font-medium text-m3-on-surface-variant leading-relaxed">
                  Architecture decisions, AI workflows, and platform lessons
                  written while the work is still fresh.
                </p>
              </div>

              <Link
                to="/notes"
                className="group inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-m3-full liquid-glass-pill font-display font-bold text-xs sm:text-[13px] text-m3-on-surface hover:text-m3-primary transition-all whitespace-nowrap shrink-0 self-start md:self-auto"
              >
                <BookOpen className="w-3.5 h-3.5 text-m3-primary shrink-0" />
                <span>Browse all {NOTES_SORTED.length} notes</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 shrink-0" />
              </Link>
            </Reveal>

            {leadNote && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-5 items-stretch">
                {/* Lead Feature Note */}
                <Reveal index={0} y={16} className="lg:col-span-7 flex">
                  <Link
                    to={`/notes/${leadNote.slug}`}
                    className="group liquid-glass-card rounded-[24px] overflow-hidden flex flex-col justify-between w-full hover:ring-1 hover:ring-m3-primary/35 hover:-translate-y-0.5 transition-all"
                  >
                    <div>
                      <NoteCoverVisual
                        note={leadNote}
                        issueNumber={NOTES_SORTED.length}
                        aspectClass="aspect-[16/9]"
                      />
                      <div className="p-5 sm:p-6 md:p-7">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-m3-on-surface-variant mb-2.5">
                          <span className="font-bold text-m3-primary">Latest</span>
                          <span aria-hidden="true" className="opacity-50">·</span>
                          <span className="text-m3-primary">{leadNote.tag}</span>
                          <span aria-hidden="true" className="opacity-50">·</span>
                          <span className="font-mono text-[11px] tabular-nums">
                            {formatNoteDate(leadNote.date)}
                          </span>
                          <span aria-hidden="true" className="opacity-50">·</span>
                          <span className="font-mono text-[11px] tabular-nums">
                            {leadNote.readMinutes} min read
                          </span>
                        </div>
                        <h3 className="serif text-xl sm:text-2xl md:text-[1.6rem] font-medium tracking-tight text-m3-on-surface leading-[1.2] text-balance group-hover:text-m3-primary transition-colors">
                          {leadNote.title}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-m3-on-surface-variant font-medium line-clamp-3">
                          {leadNote.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 sm:px-6 md:px-7 pb-5 sm:pb-6 md:pb-7 pt-3 border-t border-m3-outline/10 flex flex-wrap items-center justify-between gap-3">
                      {leadSections.length > 0 ? (
                        <span className="text-[11.5px] font-medium text-m3-on-surface-variant/85 line-clamp-1 max-w-md">
                          {leadSections.join(" · ")}
                        </span>
                      ) : (
                        <span />
                      )}
                      <span className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-display font-bold text-m3-primary whitespace-nowrap shrink-0">
                        Read full note
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                </Reveal>

                {/* Companion Recent Trio */}
                <div className="lg:col-span-5 flex flex-col gap-3.5">
                  {companionNotes.map((note, idx) => (
                    <Reveal key={note.slug} index={idx + 1} y={14} className="flex-1 flex">
                      <Link
                        to={`/notes/${note.slug}`}
                        className="group liquid-glass-card rounded-[20px] p-4 sm:p-5 flex flex-col justify-between w-full hover:ring-1 hover:ring-m3-primary/35 hover:-translate-y-0.5 transition-all"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold text-m3-on-surface-variant mb-1.5">
                            <span className="text-m3-primary font-bold">{note.tag}</span>
                            <span aria-hidden="true" className="opacity-50">·</span>
                            <span className="font-mono tabular-nums">
                              {formatNoteDate(note.date)}
                            </span>
                            <span aria-hidden="true" className="opacity-50">·</span>
                            <span className="font-mono tabular-nums">
                              {note.readMinutes} min
                            </span>
                          </div>
                          <h3 className="font-display text-[15px] sm:text-base font-extrabold tracking-tight text-m3-on-surface leading-snug group-hover:text-m3-primary transition-colors">
                            {note.title}
                          </h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-m3-on-surface-variant font-medium line-clamp-2">
                            {note.description}
                          </p>
                        </div>
                        <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-m3-primary">
                          Read note{" "}
                          <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
                      </Link>
                    </Reveal>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 07 — Closing Booking CTA (with bounce-and-shake nudge & animated phone icon) */}
        <section
          id="book"
          ref={bottomBookingRef}
          className="scroll-mt-24 relative overflow-hidden px-5 sm:px-6 md:px-14 py-12 md:py-16 liquid-glass-primary text-m3-on-primary"
        >
          <div
            aria-hidden="true"
            className="hidden md:block absolute -top-24 -right-16 w-80 h-80 rounded-full bg-white/12 blur-3xl pointer-events-none"
          />
          <Reveal y={18} className="relative z-10 max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-m3-primary-container mb-2">
              <span className="font-mono tabular-nums opacity-75">07</span>
              <span aria-hidden="true">·</span>
              <span>Start a conversation</span>
            </div>
            <h2 className="serif text-2xl sm:text-3xl md:text-4xl font-medium tracking-tight leading-[1.12] mb-3 text-balance">
              Book a 30-minute call
            </h2>
            <p className="text-sm sm:text-base text-m3-on-primary/85 font-medium leading-relaxed max-w-2xl mb-7">
              No pitch. Tell me what you&apos;re dealing with &mdash; a traffic
              drop, a new market launch, a CMS migration, or an editorial
              workflow &mdash; and I&apos;ll tell you plainly if I can help.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <motion.div
                ref={workWithMeScope}
                className="inline-flex will-change-transform"
              >
                <a
                  href={CAL_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackCta("consulting_book_call", "home_book")}
                  className="group inline-flex items-center justify-center gap-2 min-h-[46px] liquid-glass-pill text-m3-on-surface font-display font-bold px-5 sm:px-6 py-3 rounded-m3-full hover:brightness-105 active:scale-95 transition-all text-[13.5px] sm:text-sm tracking-wide whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-m3-primary"
                >
                  <RingingPhoneIcon className="w-[17px] h-[17px] text-m3-primary" />
                  <span>Work with me &mdash; Book 30 min</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 shrink-0" />
                </a>
              </motion.div>

              <a
                href={`mailto:${CONTACT_EMAIL}`}
                onClick={() => trackCta("consulting_email_me", "home_book")}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] bg-white/14 md:backdrop-blur-md border border-white/30 text-m3-on-primary font-display font-bold px-6 py-3 rounded-m3-full hover:bg-white/22 active:scale-95 transition-all text-sm tracking-wide whitespace-nowrap"
              >
                <Mail className="w-4 h-4" />
                Email me
              </a>
            </div>

            <div className="mt-6 pt-5 border-t border-white/15 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-[13px] text-m3-on-primary/80">
              <span>
                11 years · 3 global media companies · $20M+ scaled
              </span>
              <Link
                to="/about"
                onClick={() => trackCta("fork_the_work", "home_book")}
                className="inline-flex items-center gap-1 font-bold text-m3-primary-container hover:underline underline-offset-4"
              >
                Read the full career story <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </Reveal>
        </section>

        <SiteFooter />
      </div>
    </div>
  );
}
