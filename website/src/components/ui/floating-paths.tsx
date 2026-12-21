"use client";

import { useMemo, useRef } from "react";
import { useInView } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * "Floating Paths" by Toby Belhome (bundui.io/r/floating-paths.json): same curve family.
 * Adapted to be a background layer for a whole section: it stays in view while the section scrolls,
 * light streams along faint curves from two opposite corners (leaving the middle calm for text),
 * and it uses CSS animation that pauses off screen (reduced motion is handled globally).
 *
 * The parent needs `relative isolate` and must not clip overflow.
 */
export function FloatingPaths({ position = 1, className }: { position?: 1 | -1; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const paths = useMemo(
    () =>
      Array.from({ length: 18 }, (_, n) => {
        const i = n * 2;
        return {
          id: i,
          d: `M-${380 - i * 5 * position} -${189 + i * 6}C-${380 - i * 5 * position} -${189 + i * 6} -${312 - i * 5 * position} ${216 - i * 6} ${152 - i * 5 * position} ${343 - i * 6}C${616 - i * 5 * position} ${470 - i * 6} ${684 - i * 5 * position} ${875 - i * 6} ${684 - i * 5 * position} ${875 - i * 6}`,
          width: 0.45 + i * 0.022,
          opacity: 0.22 + i * 0.016,
          duration: 14 + ((i * 7) % 11),
        };
      }),
    [position],
  );

  const set = (flip: boolean) => (
    <g transform={flip ? "rotate(180 348 158)" : undefined}>
      {paths.map((p) => (
        <g key={p.id} stroke="currentColor" strokeWidth={p.width}>
          <path d={p.d} strokeOpacity={p.opacity * 0.35} />
          <path d={p.d} strokeOpacity={p.opacity} pathLength={1} strokeDasharray="0.22 0.28" strokeLinecap="round"
            style={{ animation: `path-flow ${p.duration}s linear ${-p.id}s infinite`, animationPlayState: inView ? "running" : "paused" }} />
        </g>
      ))}
    </g>
  );

  return (
    <div ref={ref} aria-hidden className={cn("pointer-events-none absolute inset-0 -z-10", className)}>
      {/* lines stay full strength at the edges and fade where the reading happens */}
      <div className="sticky top-0 h-screen max-h-full w-full overflow-hidden [mask-image:radial-gradient(ellipse_62%_58%_at_45%_48%,rgba(0,0,0,0.12)_35%,black_100%)]">
        <svg className="h-full w-full text-lemon" viewBox="0 0 696 316" preserveAspectRatio="none" fill="none">
          {set(false)}
          {set(true)}
        </svg>
      </div>
    </div>
  );
}
