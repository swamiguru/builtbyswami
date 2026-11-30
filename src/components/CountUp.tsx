/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from "react";
import { useInView, useReducedMotion } from "motion/react";

interface CountUpProps {
  to: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}

export default function CountUp({
  to,
  prefix = "",
  suffix = "",
  duration = 800,
  className = "",
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: "some" });
  const shouldReduceMotion = useReducedMotion();

  const decimals = Number.isInteger(to) ? 0 : (to.toString().split(".")[1]?.length ?? 1);
  const format = (val: number) =>
    `${prefix}${decimals > 0 ? val.toFixed(decimals) : Math.round(val).toString()}${suffix}`;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (shouldReduceMotion) {
      el.textContent = format(to);
      return;
    }
    if (!isInView) return;

    let rafId = 0;
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = format(to * eased);

      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        el.textContent = format(to);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, to, prefix, suffix, decimals, duration, shouldReduceMotion]);

  return (
    <span ref={ref} className={className}>
      {format(shouldReduceMotion ? to : 0)}
    </span>
  );
}
