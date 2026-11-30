/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, ChevronRight, Menu, X } from "lucide-react";
import BrandLogo from "./BrandLogo";

interface NavItem {
  label: string;
  to: string;
  external?: boolean;
}

const NAV: NavItem[] = [
  { label: "Consulting", to: "/#offers" },
  { label: "The Work", to: "/about" },
  { label: "Notes", to: "/notes" },
  { label: "Builds", to: "/builds" },
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const { pathname } = useLocation();
  const shouldReduceMotion = useReducedMotion();

  const [scrolled, setScrolled] = useState(false);
  const scrolledRef = useRef(false);

  useEffect(() => {
    const handleScroll = () => {
      const next = (window.scrollY || 0) > 8;
      if (next !== scrolledRef.current) {
        scrolledRef.current = next;
        setScrolled(next);
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close drawer on route change
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Lock body scroll and listen for Escape while mobile drawer is open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleNavClick = (to: string) => {
    close();
    if (to.startsWith("/#") && pathname === "/") {
      const id = to.slice(2);
      requestAnimationFrame(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      });
    }
  };

  const renderDesktopItem = (item: NavItem) => {
    const className =
      "px-4 py-2 hover:bg-white/80 hover:text-m3-primary text-m3-on-surface rounded-m3-full transition-colors whitespace-nowrap shrink-0";
    return item.external ? (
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
  };

  const isRouteActive = (to: string) => {
    if (to === "/#offers") return pathname === "/";
    return pathname === to || pathname.startsWith(`${to}/`);
  };

  const mobileDrawer =
    typeof document !== "undefined"
      ? createPortal(
          <AnimatePresence>
            {open && (
              <div className="md:hidden fixed inset-0 z-50">
                {/* Backdrop scrim */}
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
                  onClick={close}
                  className="fixed inset-0 bg-slate-950/35"
                />

                {/* Slide-in Drawer Panel */}
                <motion.aside
                  role="dialog"
                  aria-modal="true"
                  aria-label="Site navigation"
                  initial={shouldReduceMotion ? { opacity: 0 } : { x: "100%" }}
                  animate={shouldReduceMotion ? { opacity: 1 } : { x: 0 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { x: "100%" }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.28,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="fixed top-0 right-0 bottom-0 w-[82vw] max-w-[320px] bg-m3-surface border-l border-white/85 shadow-2xl flex flex-col justify-between will-change-transform"
                  style={{
                    boxShadow:
                      "inset 1px 0 0 rgba(255, 255, 255, 0.9), -16px 0 40px -12px rgba(15, 23, 42, 0.22)",
                  }}
                >
                  <div>
                    {/* Drawer header */}
                    <div className="h-[64px] px-5 flex items-center justify-between border-b border-m3-outline/12">
                      <span className="font-display text-xs font-extrabold uppercase tracking-[0.18em] text-m3-on-surface-variant">
                        Menu
                      </span>
                      <button
                        type="button"
                        onClick={close}
                        aria-label="Close menu"
                        className="w-11 h-11 flex items-center justify-center rounded-full liquid-glass-pill text-m3-on-surface active:scale-95 transition-transform cursor-pointer"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Drawer links */}
                    <nav className="px-4 py-5 flex flex-col gap-1.5 font-display font-bold text-base">
                      {NAV.map((item, idx) => {
                        const active = isRouteActive(item.to);
                        const itemClasses = `group flex items-center justify-between min-h-[52px] px-4 py-3 rounded-[16px] transition-colors ${
                          active
                            ? "liquid-glass-tint text-m3-primary"
                            : "text-m3-on-surface hover:bg-m3-surface-variant/80"
                        }`;
                        return (
                          <motion.div
                            key={item.label}
                            initial={shouldReduceMotion ? false : { opacity: 0, x: 14 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              duration: shouldReduceMotion ? 0 : 0.24,
                              delay: shouldReduceMotion ? 0 : 0.05 + idx * 0.035,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                          >
                            {item.external ? (
                              <a
                                href={item.to}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={itemClasses}
                                onClick={close}
                              >
                                <span>{item.label}</span>
                                <ChevronRight className="w-4 h-4 opacity-50 group-hover:translate-x-0.5 transition-transform" />
                              </a>
                            ) : (
                              <Link
                                to={item.to}
                                className={itemClasses}
                                onClick={() => handleNavClick(item.to)}
                              >
                                <span>{item.label}</span>
                                <ChevronRight
                                  className={`w-4 h-4 transition-transform group-hover:translate-x-0.5 ${
                                    active ? "text-m3-primary" : "opacity-45"
                                  }`}
                                />
                              </Link>
                            )}
                          </motion.div>
                        );
                      })}
                    </nav>
                  </div>

                  {/* Drawer bottom CTA */}
                  <div className="p-5 border-t border-m3-outline/12 bg-m3-surface-variant/55">
                    <Link
                      to={pathname === "/" ? "/#book" : "/work-with-me"}
                      onClick={() =>
                        handleNavClick(pathname === "/" ? "/#book" : "/work-with-me")
                      }
                      className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] liquid-glass-primary text-m3-on-primary font-display font-bold px-5 py-2.5 rounded-m3-full active:scale-95 transition-transform text-sm tracking-wide"
                    >
                      Work with me <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </motion.aside>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )
      : null;

  return (
    <>
      <header
        className="sticky top-0 z-30 liquid-glass-bar border-b border-white/70 rounded-t-m3-xl md:rounded-t-[32px] transition-shadow duration-200"
        style={{
          boxShadow: scrolled
            ? "inset 0 1px 0 rgba(255, 255, 255, 0.96), 0 12px 32px -14px rgba(15, 23, 42, 0.14), 0 1px 0 rgba(15, 23, 42, 0.07)"
            : "inset 0 1px 0 rgba(255, 255, 255, 0.96), 0 1px 0 rgba(15, 23, 42, 0.06)",
        }}
      >
        <div className="h-[64px] md:h-[74px] flex items-center justify-between px-5 sm:px-6 md:px-10">
          <BrandLogo />

          {/* Desktop nav in iOS Liquid Glass capsule */}
          <nav className="hidden md:flex items-center gap-1 p-1 rounded-m3-full liquid-glass-pill font-display font-bold text-sm">
            {NAV.map((item) => renderDesktopItem(item))}
          </nav>

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="md:hidden w-11 h-11 flex items-center justify-center rounded-full liquid-glass-pill text-m3-on-surface transition-transform active:scale-95 cursor-pointer"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {mobileDrawer}
    </>
  );
}
