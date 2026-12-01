/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { Globe, Layers, Newspaper, TrendingUp } from "lucide-react";
import { HUB_DOMAINS, type HubDomain } from "../data/consulting";

const DOMAIN_ICONS: Record<string, typeof Layers> = {
  platform: Layers,
  editorial: Newspaper,
  revenue: TrendingUp,
  growth: Globe,
};

function DomainCard({
  domain,
  isActive,
  onEnter,
  onLeave,
  onToggle,
}: {
  domain: HubDomain;
  isActive: boolean;
  onEnter: () => void;
  onLeave: () => void;
  onToggle: () => void;
}) {
  const Icon = DOMAIN_ICONS[domain.id] ?? Layers;

  return (
    <button
      type="button"
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onFocus={onEnter}
      onBlur={onLeave}
      onClick={onToggle}
      className={`text-left rounded-[22px] p-4 sm:p-5 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-m3-primary ${
        isActive
          ? "liquid-glass-card ring-1 ring-m3-primary/45 shadow-md"
          : "liquid-glass-card hover:ring-1 hover:ring-m3-primary/25"
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 transition-colors ${
              isActive
                ? "liquid-glass-primary text-m3-on-primary"
                : "bg-m3-primary-container/80 text-m3-on-primary-container"
            }`}
          >
            <Icon className="w-4 h-4" strokeWidth={2.25} />
          </span>
          <h4 className="font-display text-sm font-extrabold text-m3-on-surface leading-tight truncate">
            {domain.title}
          </h4>
        </div>
        <span className="font-mono text-[10.5px] font-semibold text-m3-on-surface-variant tabular-nums shrink-0">
          {domain.count}
        </span>
      </div>

      <ul className="grid grid-cols-1 gap-1.5 text-xs font-medium text-m3-on-surface-variant">
        {domain.teams.map((team) => (
          <li key={team} className="flex items-center gap-2 leading-snug">
            <span
              aria-hidden="true"
              className={`w-1.5 h-1.5 rounded-full shrink-0 transition-colors ${
                isActive ? "bg-m3-primary" : "bg-m3-outline/45"
              }`}
            />
            <span className={isActive ? "text-m3-on-surface font-semibold" : ""}>
              {team}
            </span>
          </li>
        ))}
      </ul>
    </button>
  );
}

export default function CrossFunctionalHub() {
  const [activeId, setActiveId] = useState<string | null>(null);

  const leftDomains = HUB_DOMAINS.slice(0, 2);
  const rightDomains = HUB_DOMAINS.slice(2, 4);

  const toggleDomain = (id: string) => {
    setActiveId((prev) => (prev === id ? null : id));
  };

  const spokeColor = (id: string) =>
    activeId === id ? "#0F7652" : "rgba(100, 116, 139, 0.32)";

  const spokeWidth = (id: string) => (activeId === id ? 2.25 : 1.25);

  return (
    <div className="relative">
      {/* Desktop 3-column Hub-and-Spoke Architecture (lg+) */}
      <div className="hidden lg:grid lg:grid-cols-[1fr_250px_1fr] gap-0 items-center relative">
        {/* Left 2 Domains */}
        <div className="flex flex-col gap-4 z-10">
          {leftDomains.map((domain) => (
            <DomainCard
              key={domain.id}
              domain={domain}
              isActive={activeId === domain.id}
              onEnter={() => setActiveId(domain.id)}
              onLeave={() => setActiveId(null)}
              onToggle={() => toggleDomain(domain.id)}
            />
          ))}
        </div>

        {/* Center SVG Spokes + Product Leadership Hub */}
        <div className="relative h-full min-h-[260px] flex items-center justify-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 250 260"
            className="absolute inset-0 w-full h-full pointer-events-none"
            preserveAspectRatio="none"
          >
            {/* Top-left spoke */}
            <path
              d="M 0 65 C 55 65, 65 130, 125 130"
              fill="none"
              stroke={spokeColor("platform")}
              strokeWidth={spokeWidth("platform")}
              strokeDasharray={activeId === "platform" ? undefined : "4 4"}
              className="transition-all duration-200"
            />
            {/* Bottom-left spoke */}
            <path
              d="M 0 195 C 55 195, 65 130, 125 130"
              fill="none"
              stroke={spokeColor("editorial")}
              strokeWidth={spokeWidth("editorial")}
              strokeDasharray={activeId === "editorial" ? undefined : "4 4"}
              className="transition-all duration-200"
            />
            {/* Top-right spoke */}
            <path
              d="M 250 65 C 195 65, 185 130, 125 130"
              fill="none"
              stroke={spokeColor("revenue")}
              strokeWidth={spokeWidth("revenue")}
              strokeDasharray={activeId === "revenue" ? undefined : "4 4"}
              className="transition-all duration-200"
            />
            {/* Bottom-right spoke */}
            <path
              d="M 250 195 C 195 195, 185 130, 125 130"
              fill="none"
              stroke={spokeColor("growth")}
              strokeWidth={spokeWidth("growth")}
              strokeDasharray={activeId === "growth" ? undefined : "4 4"}
              className="transition-all duration-200"
            />
          </svg>

          {/* Central Hub Node */}
          <div className="relative z-10 w-[166px] rounded-[24px] liquid-glass-dark text-white p-4 text-center border border-white/15 shadow-xl">
            <span className="inline-block font-mono text-[10px] font-semibold uppercase tracking-wider text-m3-primary-container mb-1">
              Single Point of Alignment
            </span>
            <p className="font-display text-sm font-extrabold leading-snug">
              Product Leadership
            </p>
            <p className="mt-1.5 font-mono text-[11px] font-semibold text-m3-surface/80 tabular-nums">
              16 functions · 1 plan
            </p>
          </div>
        </div>

        {/* Right 2 Domains */}
        <div className="flex flex-col gap-4 z-10">
          {rightDomains.map((domain) => (
            <DomainCard
              key={domain.id}
              domain={domain}
              isActive={activeId === domain.id}
              onEnter={() => setActiveId(domain.id)}
              onLeave={() => setActiveId(null)}
              onToggle={() => toggleDomain(domain.id)}
            />
          ))}
        </div>
      </div>

      {/* Mobile & Tablet Clean Hub Stack (< lg) */}
      <div className="lg:hidden flex flex-col gap-3">
        <div className="rounded-[20px] liquid-glass-dark text-white px-4 py-3.5 flex items-center justify-between gap-3 border border-white/15">
          <div>
            <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-m3-primary-container">
              Single Point of Alignment
            </span>
            <span className="font-display text-sm font-extrabold">
              Product Leadership
            </span>
          </div>
          <span className="font-mono text-xs font-semibold text-m3-primary-container tabular-nums whitespace-nowrap">
            16 functions
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {HUB_DOMAINS.map((domain) => (
            <DomainCard
              key={domain.id}
              domain={domain}
              isActive={activeId === domain.id}
              onEnter={() => setActiveId(domain.id)}
              onLeave={() => setActiveId(null)}
              onToggle={() => toggleDomain(domain.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
