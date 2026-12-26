/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from "react";
import { extractNoteSections, type Note } from "../data/notes";

interface NoteCoverVisualProps {
  note: Note;
  issueNumber?: number;
  aspectClass?: string;
  priority?: boolean;
  darkContext?: boolean;
  className?: string;
}

/**
 * Editorial cover plate for build notes.
 * - Renders verified product screenshots or SVG/PNG architecture diagrams when present.
 * - Automatically falls back to an intentional typographic contents plate (pulling real
 *   `##` headings from the note's markdown) for strategy essays or if an asset fails to load.
 */
export default function NoteCoverVisual({
  note,
  issueNumber,
  aspectClass = "aspect-[16/10]",
  priority = false,
  darkContext = false,
  className = "",
}: NoteCoverVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const sections = useMemo(() => extractNoteSections(note.content, 3), [note.content]);
  const hasImage = Boolean(note.coverImage) && !imgFailed;
  const isContain = note.coverFit === "contain";
  const isSvg = Boolean(note.coverImage?.endsWith(".svg"));

  if (hasImage && note.coverImage) {
    return (
      <div
        className={`relative overflow-hidden ${aspectClass} ${
          isContain
            ? isSvg
              ? "bg-[#F3F6EE]"
              : "bg-white"
            : "bg-m3-on-surface"
        } ${
          darkContext
            ? "border border-white/15"
            : "border-b border-m3-outline/10"
        } ${className}`}
      >
        <img
          src={note.coverImage}
          alt={note.coverAlt ?? note.title}
          loading={priority ? "eager" : "lazy"}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
            isContain
              ? isSvg
                ? "object-contain p-1.5 sm:p-2"
                : "object-contain p-3 sm:p-4"
              : "object-cover object-top"
          }`}
        />
        {!isContain && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent pointer-events-none"
          />
        )}
      </div>
    );
  }

  // Intentional Editorial Typographic Cover Plate for strategy / method essays
  const isPlatform = note.tag.toLowerCase() === "platform";

  return (
    <div
      className={`relative overflow-hidden ${aspectClass} flex flex-col justify-between p-5 sm:p-6 ${
        isPlatform
          ? "bg-gradient-to-br from-[#0F172A] via-[#13222B] to-[#0B3B2B] text-white"
          : "bg-gradient-to-br from-[#EFF5F2] via-[#F7FAF9] to-[#E4EFEA] text-m3-on-surface"
      } ${
        darkContext
          ? "border border-white/15"
          : "border-b border-m3-outline/10"
      } ${className}`}
    >
      <div
        aria-hidden="true"
        className={`absolute inset-0 pointer-events-none ${
          isPlatform ? "opacity-[0.14]" : "opacity-[0.26]"
        }`}
        style={{
          backgroundImage: isPlatform
            ? "radial-gradient(rgba(209, 250, 229, 0.7) 1px, transparent 1px)"
            : "radial-gradient(var(--color-m3-outline) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
          maskImage: "radial-gradient(80% 80% at 80% 15%, black, transparent)",
          WebkitMaskImage: "radial-gradient(80% 80% at 80% 15%, black, transparent)",
        }}
      />

      <div className="relative z-10 flex items-center justify-between gap-2 text-[11px] font-mono font-medium tracking-wide">
        <span
          className={
            isPlatform ? "text-m3-primary-container" : "text-m3-primary font-semibold"
          }
        >
          {note.tag}
        </span>
        {typeof issueNumber === "number" && (
          <span
            className={`tabular-nums ${
              isPlatform ? "text-white/55" : "text-m3-on-surface-variant/65"
            }`}
          >
            No. {String(issueNumber).padStart(2, "0")}
          </span>
        )}
      </div>

      <div className="relative z-10 mt-auto pt-3">
        <div
          className={`text-[10px] font-mono uppercase tracking-[0.18em] mb-2 ${
            isPlatform ? "text-white/55" : "text-m3-on-surface-variant/65"
          }`}
        >
          Inside this essay
        </div>
        {sections.length > 0 ? (
          <ol className="space-y-1.5">
            {sections.map((heading, idx) => (
              <li
                key={heading}
                className="flex items-baseline gap-2.5 text-xs sm:text-[13px] leading-snug"
              >
                <span
                  className={`font-mono text-[10px] tabular-nums shrink-0 ${
                    isPlatform ? "text-m3-primary-container/85" : "text-m3-primary"
                  }`}
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span
                  className={`font-medium line-clamp-1 ${
                    isPlatform ? "text-white/90" : "text-m3-on-surface/85"
                  }`}
                >
                  {heading}
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p
            className={`serif text-base sm:text-lg leading-snug line-clamp-2 ${
              isPlatform ? "text-white/90" : "text-m3-on-surface"
            }`}
          >
            {note.title}
          </p>
        )}
      </div>
    </div>
  );
}
