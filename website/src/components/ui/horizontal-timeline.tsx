"use client"

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { motion, useScroll, useSpring, useTransform } from "motion/react"
import { cn } from "@/lib/utils"

/**
 * Scroll-driven horizontal timeline: the section pins, vertical scroll slides the track sideways,
 * a glowing progress line fills along it, and each milestone reveals (node pops, content rises)
 * as it enters. Falls back to a plain stacked timeline with reduced motion / when nothing overflows.
 * Modelled on 21st.dev "timeline" by hyperiux (install blocked by the free daily limit), without
 * the Lenis / GSAP dependencies : Motion springs provide the smoothing.
 */
export type TimelineItem = { key: string; filled?: boolean; content: ReactNode }

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

function Milestone({ item, width }: { item: TimelineItem; width: string }) {
  const viewport = { once: true, margin: "0px -14% 0px 0px" } as const
  return (
    <motion.div
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewport}
      transition={{ duration: 0.7, ease: "easeOut" }}
      style={{ width }}
      className="relative shrink-0 pr-10 pt-12"
    >
      <motion.span
        initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={viewport}
        transition={{ type: "spring", stiffness: 380, damping: 18 }}
        className="absolute left-0 top-0 flex h-3.5 w-3.5 items-center justify-center"
      >
        {item.filled && <span className="absolute h-3.5 w-3.5 animate-ping rounded-full bg-lemon/40" />}
        <span className={cn("h-3.5 w-3.5 rounded-full border", item.filled ? "border-lemon bg-lemon shadow-[0_0_14px_rgba(163,230,53,0.8)]" : "border-lemon/60 bg-navy")} />
      </motion.span>
      {item.content}
    </motion.div>
  )
}

export function HorizontalTimeline({
  items, header, footer, itemWidth = "min(78vw, 22rem)", className,
}: { items: TimelineItem[]; header?: ReactNode; footer?: ReactNode; itemWidth?: string; className?: string }) {
  const outer = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [dist, setDist] = useState(0)
  const [trackW, setTrackW] = useState(1)
  const [reduce, setReduce] = useState(false)

  useEffect(() => { setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches) }, [])
  useLayoutEffect(() => {
    const measure = () => {
      const el = track.current
      if (!el) return
      setTrackW(el.scrollWidth)
      setDist(Math.max(0, el.scrollWidth - window.innerWidth))
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (track.current) ro.observe(track.current)
    window.addEventListener("resize", measure)
    return () => { ro.disconnect(); window.removeEventListener("resize", measure) }
  }, [items.length, itemWidth])

  const pinned = dist > 120 && !reduce
  const { scrollYProgress } = useScroll({ target: outer, offset: ["start start", "end end"] })
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 })
  const x = useTransform(p, [0, 1], [0, -dist])
  const fill = useTransform(p, (v) => {
    const vw = typeof window === "undefined" ? 1200 : window.innerWidth
    return clamp((v * dist + vw * (0.8 + 0.2 * v)) / trackW) // reaches the end of the track at full scroll
  })

  const padL = "pl-[max(1.5rem,calc((100vw-80rem)/2+2.5rem))]"
  return (
    <div ref={outer} style={pinned ? { height: `calc(100vh + ${dist}px)` } : undefined} className={cn("relative", className)}>
      <div className={cn(pinned ? "sticky top-0 flex h-screen flex-col justify-center gap-10 overflow-hidden" : "flex flex-col gap-10 py-6", reduce && "overflow-x-auto")}>
        {header && <div className="mx-auto w-full max-w-7xl px-6 md:px-10">{header}</div>}
        <motion.div ref={track} style={pinned ? { x } : undefined} className={cn("relative flex w-max min-w-full pr-24", padL)}>
          <div className="absolute left-0 right-0 top-[7px] h-px bg-white/12" />
          {pinned ? (
            <motion.div style={{ scaleX: fill }} className="absolute left-0 right-0 top-[7px] h-px origin-left bg-gradient-to-r from-lemon via-lemon to-lemon-light shadow-[0_0_10px_rgba(163,230,53,0.7)]" />
          ) : (
            <motion.div initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true, margin: "-10%" }} transition={{ duration: 1.6, ease: "easeOut" }}
              className="absolute left-0 right-0 top-[7px] h-px origin-left bg-gradient-to-r from-lemon via-lemon to-lemon-light shadow-[0_0_10px_rgba(163,230,53,0.7)]" />
          )}
          {items.map((it) => <Milestone key={it.key} item={it} width={itemWidth} />)}
        </motion.div>
        {footer && <div className="mx-auto w-full max-w-7xl px-6 md:px-10">{footer}</div>}
      </div>
    </div>
  )
}

export default HorizontalTimeline
