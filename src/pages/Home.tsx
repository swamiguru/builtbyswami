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
  Code2,
  Cpu,
  Globe,
  Mail,
  ScanSearch,
  Server,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";
import { trackCta } from "../lib/analytics";
import { getLatestNotes, formatNoteDate } from "../data/notes";
import {
  CAL_LINK,
  CASE_STUDY_STATS,
  CASE_STUDY_URL,
  CONTACT_EMAIL,
  CURRENT_ADVISORY_SCOPE,
  GOOD_FIT,
  NOT_A_FIT,
  REPLATFORM_CASE_STUDY_URL,
  TEAM_FUNCTIONS,
} from "../data/consulting";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import Reveal from "../components/Reveal";
import CountUp from "../components/CountUp";
import TiltCard from "../components/TiltCard";
import ConsultingOffersExplorer from "../components/ConsultingOffersExplorer";
import HomeTestimonials from "../components/HomeTestimonials";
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
  const [heroWorkWithMeScope, animateHeroWorkWithMe] = useAnimate();
  const hasNudgedHeroRef = useRef(false);
  const bottomBookingRef = useRef<HTMLElement>(null);
  const isBottomBookingInView = useInView(bottomBookingRef, { amount: 0.35 });
  const [workWithMeScope, animateWorkWithMe] = useAnimate();
  const hasNudgedBottomRef = useRef(false);

  useEffect(() => {
    if (shouldReduceMotion) return;

    const triggerHeroNudge = (delay: number) => {
      if (hasNudgedHeroRef.current || !heroWorkWithMeScope.current) return;
      hasNudgedHeroRef.current = true;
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
    };

    triggerHeroNudge(1.05);

    const checkScrollTop = () => {
      if (window.scrollY > 360) {
        hasNudgedHeroRef.current = false;
      } else if (window.scrollY <= 80) {
        triggerHeroNudge(0.25);
      }
    };

    window.addEventListener("scroll", checkScrollTop, { passive: true });
    return () => window.removeEventListener("scroll", checkScrollTop);
  }, [shouldReduceMotion, animateHeroWorkWithMe, heroWorkWithMeScope]);

  useEffect(() => {
    if (shouldReduceMotion) return;

    const triggerNudge = () => {
      if (hasNudgedBottomRef.current || !workWithMeScope.current) return;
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
    };

    const checkBookingScroll = () => {
      const distanceFromBottom =
        document.documentElement.scrollHeight - (window.scrollY + window.innerHeight);
      const bookingRect = bottomBookingRef.current?.getBoundingClientRect();
      const isFarAboveBooking = bookingRect ? bookingRect.top > window.innerHeight + 160 : false;

      if (distanceFromBottom <= 120) {
        triggerNudge();
      } else if (!isBottomBookingInView && isFarAboveBooking) {
        hasNudgedBottomRef.current = false;
      }
    };

    if (isBottomBookingInView) {
      triggerNudge();
    } else {
      checkBookingScroll();
    }

    window.addEventListener("scroll", checkBookingScroll, { passive: true });
    return () => window.removeEventListener("scroll", checkBookingScroll);
  }, [isBottomBookingInView, shouldReduceMotion, animateWorkWithMe, workWithMeScope]);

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

  return (
    <div className="min-h-screen md:py-5 md:px-8 selection:bg-m3-primary selection:text-m3-on-primary">
      <div className="max-w-[1100px] mx-auto min-h-[90vh] flex flex-col relative liquid-glass-shell rounded-m3-xl md:rounded-[32px] overflow-x-clip">
        <SiteHeader />

        {/* Compact Above-the-Fold Hero */}
        <section className="relative overflow-hidden px-5 sm:px-6 md:px-12 pt-5 sm:pt-6 md:pt-8 pb-6 sm:pb-7 md:pb-9 bg-gradient-to-br from-m3-surface-variant/80 via-white/60 to-m3-tertiary-container/25 border-b border-white/75">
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
            className="absolute -top-24 -left-20 w-72 h-72 bg-m3-primary/8 rounded-full blur-3xl pointer-events-none"
          />
          <motion.div
            aria-hidden="true"
            className="hidden md:block absolute -bottom-20 -right-10 w-64 h-64 bg-m3-tertiary/10 rounded-full blur-3xl pointer-events-none"
            animate={shouldReduceMotion ? undefined : { x: [0, -24, 0], y: [0, 18, 0] }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          />

          <div className="relative z-10 grid md:grid-cols-[1fr_270px] lg:grid-cols-[1fr_310px] gap-4 sm:gap-5 md:gap-9 lg:gap-12 md:items-center">
            <div className="order-2 md:order-1 min-w-0">
              {/* Single-row top status + terminal badges */}
              <div className="flex flex-wrap items-center gap-2 mb-3.5 md:mb-4">
                <img
                  src="/swami-guru-desk.webp"
                  alt="Swami Guru"
                  className="md:hidden w-10 h-10 rounded-2xl object-cover border border-white/80 shadow-xs shrink-0 bg-m3-on-surface"
                />
                <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-m3-on-surface-variant liquid-glass-pill rounded-m3-full px-3 py-1.5 whitespace-nowrap">
                  <span className="relative flex w-1.5 h-1.5">
                    <span className="absolute inset-0 rounded-full bg-m3-primary animate-ping motion-reduce:hidden opacity-75" />
                    <span className="relative w-1.5 h-1.5 rounded-full bg-m3-primary" />
                  </span>
                  Taking new engagements
                </span>

                <div className="inline-flex items-center gap-2 liquid-glass-dark rounded-lg pl-2.5 pr-3 py-1.5 shadow-sm border border-white/15 whitespace-nowrap">
                  <span className="flex gap-1" aria-hidden="true">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#ff5f57]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#febc2e]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#28c840]" />
                  </span>
                  <span className="font-mono text-[10px] sm:text-[11px] tracking-wider font-medium text-m3-primary-container flex items-center">
                    build &rarr; ship &rarr; repeat
                    <span
                      aria-hidden="true"
                      className="inline-block w-[2px] h-[11px] bg-m3-primary-container ml-1 translate-y-px animate-[blink_1.1s_steps(1)_infinite] motion-reduce:hidden"
                    />
                  </span>
                </div>
              </div>

              <motion.h1
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="serif text-[1.45rem] sm:text-[1.7rem] md:text-[2.1rem] lg:text-[2.32rem] font-normal tracking-tight text-m3-on-surface leading-[1.16] md:leading-[1.14] mb-2.5 md:mb-3 text-balance"
              >
                Product leadership for{" "}
                <strong className="font-bold">publishers</strong> making
                high-stakes platform moves &mdash; without losing traffic or
                revenue.
              </motion.h1>

              <motion.p
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.55, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="text-[13.5px] sm:text-[15px] md:text-base text-m3-on-surface-variant font-medium leading-relaxed mb-3.5 md:mb-4 max-w-2xl"
              >
                Fixed-scope engagements and fractional leadership for editorial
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
                className="flex flex-wrap min-[360px]:flex-nowrap sm:flex-wrap items-center gap-2 sm:gap-3"
              >
                <motion.div ref={heroWorkWithMeScope} className="inline-flex will-change-transform">
                  <button
                    type="button"
                    onClick={() => {
                      trackCta("hero_work_with_me", "home_hero");
                      scrollToSection("book");
                    }}
                    className="inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[44px] liquid-glass-primary text-m3-on-primary font-display font-bold px-4 sm:px-6 py-2.5 rounded-m3-full hover:m3-elevation-1-shadow active:scale-95 transition-all text-[13px] sm:text-sm tracking-wide whitespace-nowrap cursor-pointer"
                  >
                    Work with me <ArrowRight className="w-4 h-4" />
                  </button>
                </motion.div>

                <button
                  type="button"
                  onClick={() => {
                    trackCta("home_consulting_see_all", "home_hero");
                    scrollToSection("offers");
                  }}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 sm:px-4 py-2.5 rounded-m3-full liquid-glass-pill font-display font-bold text-[13px] sm:text-sm text-m3-on-surface hover:text-m3-primary transition-all active:scale-95 whitespace-nowrap cursor-pointer"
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
              <motion.div
                aria-hidden="true"
                className="hidden lg:flex items-center gap-1.5 absolute -top-3.5 -right-4 z-10 liquid-glass-pill rounded-m3-full px-3 py-1.5 font-mono text-[10.5px] font-medium text-m3-on-surface"
                animate={shouldReduceMotion ? undefined : { y: [0, -6, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              >
                <Code2 className="w-3.5 h-3.5 text-m3-primary" />
                TypeScript
              </motion.div>
              <motion.div
                aria-hidden="true"
                className="hidden lg:flex items-center gap-1.5 absolute top-1/3 -left-5 z-10 liquid-glass-pill rounded-m3-full px-3 py-1.5 font-mono text-[10.5px] font-medium text-m3-on-surface"
                animate={shouldReduceMotion ? undefined : { y: [0, 7, 0] }}
                transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
              >
                <Cpu className="w-3.5 h-3.5 text-m3-primary" />
                AI-native
              </motion.div>
              <motion.div
                aria-hidden="true"
                className="hidden lg:flex items-center gap-1.5 absolute -bottom-3.5 right-4 z-10 liquid-glass-pill rounded-m3-full px-3 py-1.5 font-mono text-[10.5px] font-medium text-m3-on-surface"
                animate={shouldReduceMotion ? undefined : { y: [0, -5, 0] }}
                transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut", delay: 1.2 }}
              >
                <Terminal className="w-3.5 h-3.5 text-m3-primary" />
                Shipped in public
              </motion.div>

              <TiltCard
                max={4}
                className="relative aspect-[4/4.2] rounded-[28px] md:rounded-[34px] overflow-hidden border border-white/60 shadow-2xl bg-m3-on-surface ring-1 ring-m3-primary/10 animate-[pulse-glow_4s_ease-in-out_infinite] motion-reduce:animate-none"
              >
                <img
                  src="/swami-guru-desk.webp"
                  alt="Swami Guru at his desk"
                  loading="eager"
                  className="w-full h-full object-cover object-top grayscale contrast-110"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-m3-primary mix-blend-color opacity-20 pointer-events-none"
                />
                <div
                  aria-hidden="true"
                  className="absolute top-0 inset-x-0 flex items-center gap-2 px-3.5 py-2 bg-black/35 backdrop-blur-xl border-b border-white/15 pointer-events-none"
                >
                  <span className="w-2 h-2 rounded-full bg-[#ff5f57]" />
                  <span className="w-2 h-2 rounded-full bg-[#febc2e]" />
                  <span className="w-2 h-2 rounded-full bg-[#28c840]" />
                  <span className="font-mono text-[10px] text-white/80 ml-1 tracking-wide">
                    swami.webp &mdash; online
                  </span>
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
              <p className="mt-3 text-sm md:text-[15px] font-medium text-m3-on-surface-variant leading-relaxed">
                Quoted at a fixed price once I understand what you&apos;re dealing
                with. Select any engagement to inspect what&apos;s inside, what you
                walk away with, and where I&apos;ve done it before. Not sure where to
                begin? Start with the audit.
              </p>
            </Reveal>

            <ConsultingOffersExplorer
              ctaSource="home_offers"
              selectedOfferId={selectedOfferId}
              selectionTrigger={offerSelectionTrigger}
              onSelectOffer={setSelectedOfferId}
            />
          </div>
        </section>

        {/* 02 — Proof: Flagship Case Study Band */}
        <section
          id="proof"
          className="scroll-mt-24 relative overflow-hidden bg-grain liquid-glass-dark text-m3-surface px-5 sm:px-6 md:px-14 py-12 md:py-16 border-b border-white/10"
        >
          <div
            aria-hidden="true"
            className="absolute -top-24 right-0 w-96 h-96 rounded-full bg-m3-primary/20 blur-3xl pointer-events-none"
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
              <p className="mt-3 text-base md:text-lg font-semibold text-m3-primary-container leading-snug">
                Five titles, three waves &mdash; and the last one shipped in half
                the time.
              </p>
            </Reveal>

            {/* Full-width quantified stat strip */}
            <div className="mt-8 md:mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-6 pb-8 md:pb-10 border-b border-white/12">
              {CASE_STUDY_STATS.map(([value, label], i) => (
                <Reveal key={label} index={i} className="flex flex-col gap-1.5">
                  <StatValue
                    value={value}
                    className="display text-2xl sm:text-3xl font-extrabold tracking-tight text-m3-primary-container leading-none tabular-nums"
                  />
                  <span className="text-xs font-medium text-m3-surface/75 leading-snug">
                    {label}
                  </span>
                </Reveal>
              ))}
            </div>

            {/* Two-column narrative split */}
            <Reveal delay={0.08} y={18} className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 text-sm md:text-[15px] leading-relaxed">
              <div className="flex flex-col gap-4 text-m3-surface/85 font-medium">
                <p>
                  I led the product side of Condé Nast&apos;s Middle East
                  expansion &mdash; five flagship titles taken live in the GCC on
                  group infrastructure across three waves and three years, with
                  multi-currency subscriptions, regional ad-tech and affiliate
                  commerce working from day one.
                </p>
                <p>
                  The programme exceeded its $20M+ Year 1 revenue target and
                  beat its audience benchmarks by 12%.
                </p>
              </div>
              <div className="flex flex-col gap-4 text-m3-surface/85 font-medium">
                <p>
                  For the third wave I audited the earlier launches for
                  friction, automated the repeatable work with LLM-driven
                  guardrails, and rebuilt content placement using audience data
                  from the previous launch &mdash; cutting time-to-market by 50%
                  and lifting ad revenue per visit ~11%, with the same
                  five-person delivery team.
                </p>
                <p className="text-m3-surface font-bold">
                  Doing it once is a launch. Doing it three times, with the last
                  one in half the time, is a playbook.
                </p>
              </div>
            </Reveal>

            {/* Case study links */}
            <Reveal delay={0.14} y={12} className="mt-7 pt-6 border-t border-white/12 flex flex-wrap items-center gap-x-8 gap-y-2">
              {CASE_STUDY_URL && (
                <Link
                  to={CASE_STUDY_URL}
                  className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-bold text-m3-primary-container hover:underline underline-offset-4"
                >
                  Read the launches case study <ArrowRight className="w-4 h-4" />
                </Link>
              )}
              <Link
                to={REPLATFORM_CASE_STUDY_URL}
                className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-bold text-m3-primary-container hover:underline underline-offset-4"
              >
                Read the replatforming case study <ArrowRight className="w-4 h-4" />
              </Link>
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

        {/* 04 — Current Advisory & Cross-Functional Depth (Tightened) */}
        <section
          id="current-engagement"
          className="scroll-mt-24 px-5 sm:px-6 md:px-14 py-10 md:py-13 bg-gradient-to-br from-m3-surface-variant/85 via-m3-secondary-container/45 to-m3-primary-container/18 border-b border-white/75"
        >
          <div className="max-w-6xl mx-auto">
            {/* Live engagement */}
            <Reveal y={18} className="max-w-3xl">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-m3-primary mb-1.5">
                <span className="font-mono tabular-nums opacity-70">04</span>
                <span aria-hidden="true">·</span>
                <span>Current engagement</span>
              </div>
              <h2 className="serif text-2xl sm:text-3xl md:text-[2.05rem] font-medium tracking-tight text-m3-on-surface leading-[1.15] text-balance">
                Advising The New Times, Rwanda
              </h2>
              <p className="mt-2.5 text-sm md:text-[15px] font-medium text-m3-on-surface-variant leading-relaxed">
                A digital performance advisory covering search, audience,
                analytics and editorial strategy. I provide direction,
                specifications and training; implementation stays with their
                development team.
              </p>
            </Reveal>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {CURRENT_ADVISORY_SCOPE.map(([title, items], i) => (
                <Reveal
                  key={title}
                  index={i}
                  className="rounded-[22px] liquid-glass-card p-4 sm:p-5 h-full"
                >
                  <h3 className="font-display text-[15px] font-bold text-m3-on-surface">
                    {title}
                  </h3>
                  <ul className="mt-2.5 space-y-1.5 text-[13.5px] font-medium text-m3-on-surface-variant leading-relaxed">
                    {items.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-2 w-1.5 h-1.5 rounded-full bg-m3-primary shrink-0"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              ))}
            </div>

            {/* Cross-functional surface */}
            <div className="mt-9 pt-8 border-t border-m3-outline/15">
              <Reveal y={18} className="max-w-3xl mb-5">
                <h3 className="serif text-xl sm:text-[1.45rem] font-medium tracking-tight text-m3-on-surface leading-snug text-balance">
                  The 16 teams every launch, audit, or migration actually runs through
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-m3-on-surface-variant font-medium">
                  A site audit, a market launch or a replatform isn&apos;t a
                  product-team problem. Getting it right means getting all of the
                  functions below to agree and stay agreed, through the fixes or
                  through cutover &mdash; not just shipping a roadmap.
                </p>
              </Reveal>

              <Reveal delay={0.08} y={18} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-2.5">
                {TEAM_FUNCTIONS.map(({ name, detail }) => (
                  <div
                    key={name}
                    className="liquid-glass-card rounded-[16px] px-3 py-2.5 flex flex-col gap-0.5"
                  >
                    <span className="text-[12.5px] sm:text-[13px] font-bold text-m3-on-surface leading-snug">
                      {name}
                    </span>
                    {detail && (
                      <span className="text-[11px] font-medium text-m3-on-surface-variant leading-snug">
                        {detail}
                      </span>
                    )}
                  </div>
                ))}
              </Reveal>

              <Reveal delay={0.12} y={14}>
                <p className="mt-5 text-[13.5px] md:text-sm leading-relaxed text-m3-on-surface font-semibold max-w-3xl">
                  I know this because I started on the other side of it. Five
                  years running the service desk at Metro World News, supporting
                  exactly these teams, before I moved into product at the same
                  company. Eleven years in product since &mdash; the first five are
                  why none of this is theoretical.
                </p>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 05 — Is This a Fit? */}
        <section
          id="fit"
          className="scroll-mt-24 px-5 sm:px-6 md:px-14 py-12 md:py-16 bg-gradient-to-b from-white/50 via-m3-surface/65 to-m3-surface-variant/35 border-b border-white/70"
        >
          <div className="max-w-6xl mx-auto">
            <Reveal y={18} className="max-w-3xl mb-8">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-m3-primary mb-2">
                <span className="font-mono tabular-nums opacity-70">05</span>
                <span aria-hidden="true">·</span>
                <span>Is this a fit?</span>
              </div>
              <h2 className="serif text-2xl sm:text-3xl md:text-[2.15rem] font-medium tracking-tight text-m3-on-surface leading-[1.15] text-balance">
                Where I&apos;m worth the call &mdash; and where you should hire
                someone else.
              </h2>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Reveal
                index={0}
                className="liquid-glass-card rounded-[26px] p-6 md:p-8 flex flex-col"
              >
                <h3 className="flex items-center gap-2 font-display text-sm font-extrabold tracking-wide text-m3-primary mb-6">
                  <Check className="w-4 h-4" strokeWidth={2.5} />
                  Good fit
                </h3>
                <div className="flex flex-col gap-5">
                  {GOOD_FIT.map(([lead, body]) => (
                    <p
                      key={lead}
                      className="text-sm leading-relaxed text-m3-on-surface-variant font-medium"
                    >
                      <strong className="text-m3-on-surface font-bold">
                        {lead}
                      </strong>{" "}
                      {body}
                    </p>
                  ))}
                </div>
              </Reveal>

              <Reveal
                index={1}
                className="liquid-glass-tint rounded-[26px] p-6 md:p-8 flex flex-col"
              >
                <h3 className="flex items-center gap-2 font-display text-sm font-extrabold tracking-wide text-m3-on-surface-variant mb-6">
                  <X className="w-4 h-4" strokeWidth={2.5} />
                  Not a fit
                </h3>
                <div className="flex flex-col gap-5">
                  {NOT_A_FIT.map(([lead, body]) => (
                    <p
                      key={lead}
                      className="text-sm leading-relaxed text-m3-on-surface-variant font-medium"
                    >
                      <strong className="text-m3-on-surface font-bold">
                        {lead}
                      </strong>{" "}
                      {body}
                    </p>
                  ))}
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 06 — Closing Booking CTA (directly after Fit, with bounce-and-shake nudge) */}
        <section
          id="book"
          ref={bottomBookingRef}
          className="scroll-mt-24 relative overflow-hidden px-5 sm:px-6 md:px-14 py-12 md:py-16 liquid-glass-primary text-m3-on-primary border-b border-white/15"
        >
          <div
            aria-hidden="true"
            className="absolute -top-24 -right-16 w-80 h-80 rounded-full bg-white/12 blur-3xl pointer-events-none"
          />
          <Reveal y={18} className="relative z-10 max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-m3-primary-container mb-2">
              <span className="font-mono tabular-nums opacity-75">06</span>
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
                  className="inline-flex items-center justify-center gap-2 min-h-[46px] liquid-glass-pill text-m3-on-surface font-display font-bold px-6 py-3 rounded-m3-full hover:brightness-105 active:scale-95 transition-all text-sm tracking-wide whitespace-nowrap"
                >
                  Work with me &mdash; Book 30 min <ArrowRight className="w-4 h-4" />
                </a>
              </motion.div>

              <a
                href={`mailto:${CONTACT_EMAIL}`}
                onClick={() => trackCta("consulting_email_me", "home_book")}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] bg-white/12 backdrop-blur-md border border-white/30 text-m3-on-primary font-display font-bold px-6 py-3 rounded-m3-full hover:bg-white/20 active:scale-95 transition-all text-sm tracking-wide whitespace-nowrap"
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

        {/* 07 — Compact Recent Notes Strip */}
        <section
          id="notes"
          className="scroll-mt-24 px-5 sm:px-6 md:px-14 py-8 md:py-10 bg-gradient-to-b from-white/55 via-m3-surface/70 to-m3-surface-variant/30"
        >
          <div className="max-w-6xl mx-auto">
            <Reveal y={14} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 mb-5">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-[10px] liquid-glass-tint text-m3-on-primary-container flex items-center justify-center shrink-0">
                  <BookOpen className="w-3.5 h-3.5" />
                </span>
                <span className="flex items-baseline gap-2">
                  <span className="font-mono text-xs font-bold text-m3-on-surface-variant/60 tabular-nums">
                    07
                  </span>
                  <span className="font-display text-sm font-extrabold tracking-wide text-m3-on-surface">
                    Recent notes
                  </span>
                </span>
              </div>
              <Link
                to="/notes"
                className="inline-flex items-center gap-1 min-h-[44px] text-xs font-bold text-m3-on-surface-variant hover:text-m3-primary transition-colors"
              >
                All notes <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {getLatestNotes(3).map((note, idx) => (
                <Reveal key={note.slug} index={idx} y={14} className="h-full">
                  <Link
                    to={`/notes/${note.slug}`}
                    className="group liquid-glass-card rounded-[20px] p-4 sm:p-5 flex flex-col justify-between h-full hover:ring-1 hover:ring-m3-primary/30 hover:-translate-y-0.5 transition-all"
                  >
                    <div>
                      <div className="text-[11px] font-semibold text-m3-primary mb-1.5">
                        {note.tag} · {note.readMinutes} min · {formatNoteDate(note.date)}
                      </div>
                      <h3 className="font-display text-[15px] font-extrabold tracking-tight text-m3-on-surface leading-snug group-hover:text-m3-primary transition-colors">
                        {note.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-m3-on-surface-variant font-medium line-clamp-2">
                        {note.description}
                      </p>
                    </div>
                    <span className="mt-3.5 inline-flex items-center gap-1 text-xs font-bold text-m3-primary">
                      Read note{" "}
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <SiteFooter />
      </div>
    </div>
  );
}
