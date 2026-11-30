/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import type { DeepDive } from "../data/builds";

interface LongPressDeepDiveProps {
  data: DeepDive;
}

export default function LongPressDeepDive({ data }: LongPressDeepDiveProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeLens = data.lenses[activeIndex] ?? data.lenses[0];

  if (!activeLens) return null;

  return (
    <div className="mb-6 rounded-[20px] bg-m3-surface-variant/50 border border-m3-outline/10 p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <span className="text-[10px] font-bold uppercase tracking-widest text-m3-primary">
          Under the hood
        </span>
        {data.reach && data.reach.length > 0 && (
          <div className="flex flex-wrap gap-4">
            {data.reach.map((item) => (
              <div key={item.label} className="flex items-baseline gap-1.5">
                <span className="display text-sm font-extrabold text-m3-on-surface">
                  {item.value}
                </span>
                <span className="text-[11px] font-medium text-m3-on-surface-variant">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div
        role="tablist"
        aria-label="Long Press discipline lenses"
        className="flex flex-wrap gap-1.5 mb-5"
      >
        {data.lenses.map((lens, idx) => {
          const selected = idx === activeIndex;
          return (
            <button
              key={lens.label}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveIndex(idx)}
              className={`px-3 py-1.5 rounded-m3-full text-xs font-display font-bold transition-colors cursor-pointer ${
                selected
                  ? "bg-m3-primary text-m3-on-primary shadow-xs"
                  : "bg-m3-surface text-m3-on-surface-variant border border-m3-outline/15 hover:border-m3-primary/40 hover:text-m3-primary"
              }`}
            >
              {lens.label}
            </button>
          );
        })}
      </div>

      <div role="tabpanel">
        <h3 className="display text-base md:text-lg font-extrabold tracking-tight text-m3-on-surface mb-3">
          {activeLens.headline}
        </h3>
        <ul className="space-y-2 text-sm leading-relaxed text-m3-on-surface-variant font-medium">
          {activeLens.points.map((point) => (
            <li key={point} className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-2 w-1.5 h-1.5 rounded-full bg-m3-primary shrink-0"
              />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
