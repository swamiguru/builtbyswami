/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

interface RingingPhoneIconProps {
  className?: string;
}

/**
 * Custom vector phone icon with subtle periodic ringing at rest and
 * staggered radiating sound-wave arcs on parent `.group` hover/focus.
 * Uses pure CSS compositor-only transforms/opacity (see src/index.css)
 * and degrades to a crisp static icon under prefers-reduced-motion.
 */
export default function RingingPhoneIcon({
  className = "w-4 h-4",
}: RingingPhoneIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.1}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`ringing-phone-svg overflow-visible shrink-0 ${className}`}
    >
      <path
        className="ringing-phone-handset"
        d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"
      />
      <path className="ringing-phone-wave-1" d="M13 6a5 5 0 0 1 5 5" />
      <path className="ringing-phone-wave-2" d="M13 2a9 9 0 0 1 9 9" />
    </svg>
  );
}
