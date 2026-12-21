"use client"

import { useRef, useState, type ReactNode } from "react"
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react"
import { cn } from "@/lib/utils"
import { FloatingPaths } from "@/components/ui/floating-paths"

/**
 * Pinned "keyword scroll" opener: a fixed lead-in stays put while words roll past it and the one on the
 * line lights up, then the next page grows up over them.
 * Adapted from 21st.dev "scroll-hero-section" by rahil1202: same sequence and the same page reveal
 * (a panel growing from 90% with rounded corners while its content fades in). The original restyles
 * html/body and relies on styled-jsx and CSS view timelines, so the motion is re-created with Motion
 * and scoped to this block.
 */
/** `outro` is the "next page": keep scrolling and it rises over the pinned words. */
export function WordHeroPage({ prefix, items, outro, className }: { prefix: string; items: string[]; outro?: ReactNode; className?: string }) {
  const track = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", outro ? "end 2" : "end end"] })
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 })
  // the next page: grows from 90% to full bleed over the first half of its entrance
  const page = useRef<HTMLDivElement>(null)
  const { scrollYProgress: entry } = useScroll({ target: page, offset: ["start end", "start center"] })
  const scale = useTransform(entry, [0, 1], [0.9, 1])
  const radius = useTransform(entry, [0, 1], [40, 0])
  const reveal = useTransform(entry, [0.15, 1], [0, 1])
  const last = items.length - 1
  const at = (v: number) => Math.min(1, Math.max(0, (v - 0.08) / 0.84)) * last // brief hold at both ends
  const y = useTransform(p, (v) => `${-at(v) * 1.15}em`)
  useMotionValueEvent(p, "change", (v) => setActive(Math.round(at(v))))

  return (
    <div className={cn("relative text-cream", className)}>
    <div ref={track} className="relative" style={{ height: reduce ? undefined : `${items.length * 55 + 60 + (outro ? 100 : 0)}vh` }}>
      <div className={cn("overflow-hidden", reduce ? "relative py-24" : "sticky top-0 h-screen")}>
        <div className={cn(
          "font-display relative mx-auto flex h-full max-w-7xl flex-col px-6 text-[clamp(2.6rem,7.2vw,6.5rem)] font-bold leading-[1.15] tracking-tight md:flex-row md:items-start md:gap-[0.3em] md:px-10",
          !reduce && "pt-[28vh] md:pt-[calc(50vh-0.575em)]",
        )}>
          <h2 className="shrink-0 text-[0.5em] leading-[2.3] whitespace-nowrap md:w-[50%] md:text-right md:text-[0.46em] md:leading-[2.5]">{prefix}</h2>
          <motion.ul aria-label={`${prefix} ${items.join(" ")}`} style={reduce ? undefined : { y }} className="m-0 list-none p-0">
            {items.map((word, i) => (
              <li key={word} className={cn(
                "transition-[color,opacity] duration-300",
                reduce || i === active ? "text-lemon" : "text-white opacity-20",
                !reduce && i < active && "max-md:opacity-0", // phones stack the lead-in above, so passed words clear it
              )}>{word}</li>
            ))}
          </motion.ul>
        </div>
      </div>
    </div>
    {outro && (
      <div ref={page} style={{ background: "transparent" }} className={cn("on-dark relative isolate z-10 flex min-h-screen flex-col justify-center", !reduce && "-mt-[100vh]")}>
        <motion.div aria-hidden style={reduce ? undefined : { scale, borderTopLeftRadius: radius, borderTopRightRadius: radius, originY: 1 }}
          className="absolute inset-0 -z-20 bg-background shadow-[0_-30px_80px_rgba(11,11,11,0.45)]" />
        <motion.div style={reduce ? undefined : { opacity: reveal, scale, originY: 1 }} className="absolute inset-0 -z-10">
          <FloatingPaths position={-1} className="!z-0" />
        </motion.div>
        <motion.div style={reduce ? undefined : { opacity: reveal }}>{outro}</motion.div>
      </div>
    )}
    </div>
  )
}

export default WordHeroPage
