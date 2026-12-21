"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

/**
 * Full-bleed animated canvas: flowing noise rendered as a Bayer-dithered ASCII glyph
 * grid that brightens (and turns bright blue) near the cursor.
 *
 * Stand-in for 21st.dev "background-ascii-dither" by nikolas-sapa (install was blocked by
 * the free daily limit). Same file path, so it can be swapped for the original later.
 */
const RAMP = [".", "·", ":", "+", "*", "#"]
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
].map((r) => r.map((v) => v / 16))

export function BackgroundAsciiDither({
  className,
  cell = 14,
  baseColor = "43,43,43",
  accentColor = "163,230,53",
  baseAlpha = 0.62,
}: {
  className?: string
  cell?: number
  baseColor?: string
  accentColor?: string
  baseAlpha?: number
}) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let w = 0, h = 0, cols = 0, rows = 0, dpr = 1
    let raf = 0, last = 0, visible = true
    const mouse = { x: -9999, y: -9999 }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      const r = canvas.getBoundingClientRect()
      w = r.width; h = r.height
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cols = Math.ceil(w / cell); rows = Math.ceil(h / cell)
      ctx.font = `${cell}px ui-monospace, SFMono-Regular, Menlo, monospace`
      ctx.textBaseline = "middle"; ctx.textAlign = "center"
    }

    const draw = (time: number) => {
      const t = time / 1000
      ctx.clearRect(0, 0, w, h)
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const x = i * 0.9, y = j * 0.9
          let v =
            0.5 +
            0.26 * Math.sin(x * 0.11 + t * 0.7 + Math.sin(y * 0.08 + t * 0.45) * 2.2) +
            0.24 * Math.sin((x + y) * 0.06 - t * 0.55 + Math.cos(x * 0.05 - t * 0.3) * 2)
          const px = i * cell + cell / 2, py = j * cell + cell / 2
          const dx = px - mouse.x, dy = py - mouse.y
          const d = Math.sqrt(dx * dx + dy * dy)
          const boost = Math.pow(Math.max(0, 1 - d / 220), 2)
          v += boost * 0.65
          const level = Math.floor(Math.min(0.999, Math.max(0, v + (BAYER[j & 3][i & 3] - 0.5) * 0.45)) * (RAMP.length + 1)) - 1
          if (level < 0) continue
          const warm = Math.min(1, boost * 1.6)
          const color = warm > 0.05 ? accentColor : baseColor
          const alpha = Math.min(1, baseAlpha * (0.55 + level / RAMP.length) + boost * 0.7)
          ctx.fillStyle = `rgba(${color},${alpha.toFixed(3)})`
          ctx.fillText(RAMP[Math.min(level, RAMP.length - 1)], px, py)
        }
      }
    }

    const loop = (time: number) => {
      raf = requestAnimationFrame(loop)
      if (!visible || time - last < 33) return // ~30fps
      last = time
      draw(time)
    }

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top
    }
    const onLeave = () => { mouse.x = mouse.y = -9999 }

    resize()
    const ro = new ResizeObserver(() => { resize(); if (reduce) draw(0) })
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }, { threshold: 0 })
    io.observe(canvas)
    window.addEventListener("pointermove", onMove, { passive: true })
    document.addEventListener("pointerleave", onLeave)

    if (reduce) draw(0)
    else raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect()
      window.removeEventListener("pointermove", onMove)
      document.removeEventListener("pointerleave", onLeave)
    }
  }, [cell, baseColor, accentColor, baseAlpha])

  return <canvas ref={ref} aria-hidden="true" className={cn("pointer-events-none absolute inset-0 h-full w-full", className)} />
}

export default BackgroundAsciiDither
