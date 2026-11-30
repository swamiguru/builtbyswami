/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { MouseEvent } from "react";

/**
 * Brand lockup: the "S." monogram tile + the builtbyswami wordmark.
 * Clicking performs a full page refresh to the homepage.
 */
export default function BrandLogo() {
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    if (window.location.pathname === "/" && !window.location.hash && !window.location.search) {
      e.preventDefault();
      window.location.reload();
    }
  };

  return (
    <a
      href="/"
      onClick={handleClick}
      className="flex items-center gap-3 group"
      aria-label="builtbyswami — home"
    >
      <span className="relative w-9 h-9 md:w-10 md:h-10 rounded-[13px] liquid-glass-tint flex items-center justify-center shrink-0 group-hover:scale-[1.03] transition-transform">
        <span className="display text-lg md:text-xl font-extrabold text-m3-on-surface leading-none -translate-x-[0.5px]">
          S
        </span>
        <span className="absolute bottom-[5px] right-[5px] w-[6px] h-[6px] rounded-full bg-m3-primary shadow-xs" />
      </span>
      <span className="display text-xl md:text-2xl font-extrabold tracking-tight text-m3-on-surface lowercase leading-none">
        built<span className="text-m3-primary">by</span>swami
      </span>
    </a>
  );
}
