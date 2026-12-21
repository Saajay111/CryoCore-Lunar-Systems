"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

/**
 * Hyperspace warp: glowing light streaks rushing out of a vanishing point.
 * Stand-in for 21st.dev "light-speed" by chamaac (install blocked by the free daily limit);
 * Canvas 2D instead of WebGL so it needs no three.js dependency.
 */
type Star = { a: number; z: number; v: number; hue: number }

export function LightSpeed({ className, count = 240, speed = 0.42 }: { className?: string; count?: number; speed?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let w = 0, h = 0, raf = 0, last = 0, visible = true
    const rnd = (a: number, b: number) => a + Math.random() * (b - a)
    const mk = (): Star => ({ a: rnd(0, Math.PI * 2), z: rnd(0.04, 1), v: rnd(0.5, 1.5), hue: Math.random() })
    const stars: Star[] = Array.from({ length: count }, mk)
    const palette = ["163,230,53", "255,255,255", "163,230,53", "163,230,53"]

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const r = canvas.getBoundingClientRect()
      w = r.width; h = r.height
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const frame = (dt: number) => {
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = "lighter"
      ctx.lineCap = "round"
      const cx = w / 2, cy = h / 2, k = Math.max(w, h) * 0.085
      for (const s of stars) {
        s.z -= speed * s.v * dt
        if (s.z <= 0.025) Object.assign(s, mk(), { z: 1 })
        const trail = 0.055 * s.v
        const r1 = k * (1 / s.z - 1), r0 = k * (1 / (s.z + trail) - 1)
        if (r1 > Math.max(w, h)) { Object.assign(s, mk(), { z: 1 }); continue }
        const cos = Math.cos(s.a), sin = Math.sin(s.a)
        const x0 = cx + cos * r0, y0 = cy + sin * r0, x1 = cx + cos * r1, y1 = cy + sin * r1
        const near = 1 - s.z
        const col = palette[Math.min(palette.length - 1, Math.floor(s.hue * palette.length))]
        // bloom pass + core pass
        ctx.strokeStyle = `rgba(${col},${(0.10 + near * 0.18).toFixed(3)})`
        ctx.lineWidth = 1 + near * 7
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke()
        ctx.strokeStyle = `rgba(${col},${(0.25 + near * 0.75).toFixed(3)})`
        ctx.lineWidth = 0.5 + near * 1.8
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke()
      }
      ctx.globalCompositeOperation = "source-over"
    }

    const loop = (time: number) => {
      raf = requestAnimationFrame(loop)
      if (!visible) { last = time; return }
      const dt = Math.min(0.05, (time - (last || time)) / 1000)
      last = time
      frame(dt)
    }

    resize()
    const ro = new ResizeObserver(() => { resize(); if (reduce) frame(0.3) })
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(canvas)
    if (reduce) frame(0.3)
    else raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect() }
  }, [count, speed])

  return <canvas ref={ref} aria-hidden="true" className={cn("pointer-events-none absolute inset-0 h-full w-full", className)} />
}

export default LightSpeed
