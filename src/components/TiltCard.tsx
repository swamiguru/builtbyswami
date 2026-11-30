/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useRef, type PointerEvent, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";

interface TiltCardProps {
  children: ReactNode;
  max?: number;
  className?: string;
}

export default function TiltCard({
  children,
  max = 4,
  className = "",
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || e.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    const rotateX = (-y * max * 2).toFixed(2);
    const rotateY = (x * max * 2).toFixed(2);
    ref.current.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  };

  const handlePointerLeave = () => {
    if (!ref.current) return;
    ref.current.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
  };

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`tilt-card transition-transform duration-200 ease-out ${className}`}
    >
      {children}
    </div>
  );
}
