/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { Menu, X } from "lucide-react";
import BrandLogo from "./BrandLogo";

interface NavItem {
  label: string;
  to: string;
  external?: boolean;
}

const NAV: NavItem[] = [
  { label: "Consulting", to: "/#offers" },
  { label: "Builds", to: "/builds" },
  { label: "Notes", to: "/notes" },
  { label: "The Work", to: "/about" },
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const { pathname } = useLocation();

  const [scrolled, setScrolled] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
      setScrolled(currentScrollY > 8);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNavClick = (to: string) => {
    close();
    if (to.startsWith("/#") && pathname === "/") {
      const el = document.getElementById(to.slice(2));
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const renderItem = (item: NavItem, className: string) =>
    item.external ? (
      <a
        key={item.label}
        href={item.to}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        onClick={close}
      >
        {item.label}
      </a>
    ) : (
      <Link
        key={item.label}
        to={item.to}
        className={className}
        onClick={() => handleNavClick(item.to)}
      >
        {item.label}
      </Link>
    );

  const desktopLink =
    "px-4 py-2 hover:bg-white/80 hover:text-m3-primary text-m3-on-surface rounded-m3-full transition-all whitespace-nowrap shrink-0";
  const mobileLink =
    "px-4 py-3 rounded-[16px] hover:bg-white/75 text-m3-on-surface transition-all";

  return (
    <>
      <motion.header
        className="sticky top-0 z-30 liquid-glass-bar border-b border-white/70 will-change-transform rounded-t-m3-xl md:rounded-t-[32px]"
        initial={false}
        animate={{ opacity: 1 }}
        transition={{ duration: shouldReduceMotion ? 0.05 : 0.2, ease: [0.16, 1, 0.3, 1] }}
        style={{
          boxShadow: scrolled
            ? "inset 0 1px 0 rgba(255, 255, 255, 0.94), 0 12px 32px -14px rgba(16, 48, 34, 0.16), 0 1px 0 rgba(27, 94, 67, 0.08)"
            : "inset 0 1px 0 rgba(255, 255, 255, 0.94), 0 1px 0 rgba(27, 94, 67, 0.06)",
        }}
      >
        <div className="h-[64px] md:h-[74px] flex items-center justify-between px-5 sm:px-6 md:px-10">
          <BrandLogo />

          {/* Desktop nav in iOS Liquid Glass capsule */}
          <nav className="hidden md:flex items-center gap-1 p-1 rounded-m3-full liquid-glass-pill font-display font-bold text-sm">
            {NAV.map((item) => renderItem(item, desktopLink))}
          </nav>

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="md:hidden w-11 h-11 flex items-center justify-center rounded-full liquid-glass-pill text-m3-on-surface transition-all active:scale-95 cursor-pointer"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile dropdown */}
        {open && (
          <nav className="md:hidden border-t border-white/60 bg-white/70 backdrop-blur-2xl px-4 py-4 flex flex-col gap-1 font-display font-bold text-base">
            {NAV.map((item) => renderItem(item, mobileLink))}
          </nav>
        )}
      </motion.header>
    </>
  );
}
