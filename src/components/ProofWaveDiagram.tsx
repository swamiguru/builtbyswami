/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, useReducedMotion } from "motion/react";

interface WaveStep {
  wave: string;
  title: string;
  timeLabel?: string;
  barWidth: string;
  barClass: string;
  highlight?: string;
  detail: string;
}

const WAVES: WaveStep[] = [
  {
    wave: "Wave 01",
    title: "Foundation GCC Launch",
    timeLabel: "100% baseline",
    barWidth: "100%",
    barClass: "bg-slate-500/65",
    detail:
      "Multi-currency subscriptions, regional ad-tech & affiliate commerce live on group platform from day one.",
  },
  {
    wave: "Wave 02",
    title: "Friction Audit & Standardisation",
    barWidth: "75%",
    barClass: "bg-teal-500/75",
    detail:
      "Audited Wave 1 handoffs across editorial, SEO, ad-ops & regional compliance into repeatable templates.",
  },
  {
    wave: "Wave 03",
    title: "AI-Guarded Launch Playbook",
    timeLabel: "50% faster",
    barWidth: "50%",
    barClass: "bg-gradient-to-r from-emerald-400 to-m3-primary-container",
    highlight: "+11% ad rev / visit",
    detail:
      "LLM-driven guardrails + audience-data content placement — delivered by the exact same 5-person team.",
  },
];

export default function ProofWaveDiagram() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="mt-8 rounded-[24px] bg-white/[0.04] border border-white/12 p-5 sm:p-6 md:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-white/10">
        <div>
          <p className="font-mono text-[11px] font-semibold tracking-wider text-m3-primary-container uppercase">
            Launch Velocity Progression · Condé Nast Middle East
          </p>
          <p className="mt-0.5 text-xs sm:text-[13px] font-medium text-m3-surface/80">
            5 flagship titles · 3 waves · same 5-person delivery team
          </p>
        </div>
        <div className="flex items-center gap-3 font-mono text-xs font-semibold tabular-nums">
          <span className="text-m3-primary-container">&minus;50% time-to-market</span>
          <span aria-hidden="true" className="text-white/25">
            ·
          </span>
          <span className="text-white">+11% ad rev / visit</span>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {WAVES.map((step, idx) => (
          <div
            key={step.wave}
            className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-2.5 md:gap-6 items-center"
          >
            <div className="flex items-baseline md:flex-col md:items-start justify-between gap-1">
              <span className="font-mono text-[11px] font-semibold text-m3-surface/65 tabular-nums">
                {step.wave}
              </span>
              <span className="font-display text-sm font-bold text-white leading-snug">
                {step.title}
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              {/* Velocity bar track */}
              <div className="relative h-8 rounded-xl bg-white/[0.06] border border-white/10 overflow-hidden flex items-center px-2">
                <motion.div
                  initial={shouldReduceMotion ? false : { scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.7,
                    delay: shouldReduceMotion ? 0 : idx * 0.12,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  style={{ width: step.barWidth, transformOrigin: "left center" }}
                  className={`h-5 rounded-lg ${step.barClass} flex items-center justify-end pr-2.5`}
                >
                  {step.timeLabel && (
                    <span
                      className={`font-mono text-[10.5px] font-bold tabular-nums whitespace-nowrap ${
                        idx === 2 ? "text-slate-950" : "text-white"
                      }`}
                    >
                      {step.timeLabel}
                    </span>
                  )}
                </motion.div>
                {step.highlight && (
                  <span className="ml-2.5 font-mono text-[10.5px] font-bold text-m3-primary-container whitespace-nowrap tabular-nums">
                    {step.highlight}
                  </span>
                )}
              </div>

              <p className="text-xs leading-relaxed text-m3-surface/78 font-medium">
                {step.detail}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
