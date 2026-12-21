"use client"

import { useEffect, useRef } from "react"
import type { MotionValue } from "motion/react"
import { cn } from "@/lib/utils"
import type { PodRenderer } from "./pod-renderer"

/**
 * Large, always-animating vortex (mesh funnel in the regolith) with the CAD pod model descending
 * along its axis. `progress` (0–1, e.g. scroll progress) drives both depth and auger rotation, so
 * the drill moves with every bit of scroll: surface → ~30 cm target at 0.96 · "protect" rings ≥0.84
 * Inspired by 21st.dev "prismatic-display" (Vortex topology) by daiwiikharihar.
 * Schematic illustration only : not a simulation or test result.
 */
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const depthAt = (p: number) => clamp(p / 0.96) // linear: never pauses while scrolling
const TURNS = 16 // auger revolutions over the whole scroll

type Rig = { x: number; ground: number; topY: number; half: number; deckY: number; rx: number; ry: number }

function rigGeometry(x: number, ground: number, pw: number, tall: number, restY: number): Rig {
  const rx = pw * 1.15
  return { x, ground, topY: restY - tall * 0.09, half: pw * 0.82, deckY: ground - tall * 0.13, rx, ry: rx * 0.2 }
}

function strut(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, w: number, color: string) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = "round"
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke()
}

function footpad(ctx: CanvasRenderingContext2D, x: number, y: number, u: number) {
  ctx.fillStyle = "#dadada"
  ctx.beginPath(); ctx.ellipse(x, y, 9 * u, 2.8 * u, 0, 0, Math.PI * 2); ctx.fill()
}

/** Parts behind the pod: rear legs, rear half of the deck, guide rails, gantry, solar wings, antenna. */
function drawRigBack(ctx: CanvasRenderingContext2D, r: Rig, u: number) {
  const { x, ground, topY, half, deckY, rx, ry } = r
  for (const s of [-1, 1]) {
    strut(ctx, x + s * rx * 0.55, deckY - ry * 0.8, x + s * rx * 1.25, ground - 7 * u, 2.5 * u, "#787878")
    footpad(ctx, x + s * rx * 1.25, ground - 6 * u, u * 0.8)
  }
  ctx.strokeStyle = "#a1a1a1"; ctx.lineWidth = 4 * u
  ctx.beginPath(); ctx.ellipse(x, deckY, rx, ry, 0, Math.PI, Math.PI * 2); ctx.stroke()

  // twin guide rails with lattice bracing, outside the pod's fins
  const bays = 5, step = (deckY - topY) / bays
  for (const s of [-1, 1]) {
    const rail = x + s * half, outer = rail + s * 8 * u
    strut(ctx, rail, deckY, rail, topY, 3 * u, "#efefef")
    strut(ctx, outer, deckY, outer, topY, 1.5 * u, "#a1a1a1")
    for (let i = 0; i < bays; i++) strut(ctx, i % 2 ? outer : rail, topY + i * step, i % 2 ? rail : outer, topY + (i + 1) * step, u, "#a1a1a1")

    // solar wing on a short boom
    const inner = outer + s * 12 * u, w = s * 46 * u, y = topY + step * 0.7, h = 26 * u
    strut(ctx, outer, y + h * 0.5, inner, y + h * 0.5, 2 * u, "#dadada")
    ctx.beginPath(); ctx.moveTo(inner, y); ctx.lineTo(inner + w, y - 9 * u); ctx.lineTo(inner + w, y + h - 9 * u); ctx.lineTo(inner, y + h); ctx.closePath()
    ctx.fillStyle = "#4d7c0f"; ctx.fill()
    ctx.strokeStyle = "#a3e635"; ctx.lineWidth = u; ctx.stroke()
    for (let i = 1; i < 4; i++) {
      const cx = inner + (w * i) / 4, cy = y - (9 * u * i) / 4
      strut(ctx, cx, cy, cx, cy + h, 0.7 * u, "rgba(163,230,53,0.9)")
    }
    strut(ctx, inner, y + h / 2, inner + w, y + h / 2 - 9 * u, 0.7 * u, "rgba(163,230,53,0.9)")
  }

  // gantry beam, winch drum and antenna
  strut(ctx, x - half - 8 * u, topY, x + half + 8 * u, topY, 5 * u, "#efefef")
  ctx.fillStyle = "#a3e635"
  ctx.beginPath(); ctx.roundRect(x - 10 * u, topY - 5 * u, 20 * u, 11 * u, 3 * u); ctx.fill()
  const ax = x + half * 0.7
  strut(ctx, ax, topY, ax, topY - 13 * u, 1.5 * u, "#dadada")
  ctx.fillStyle = "#efefef"
  ctx.beginPath(); ctx.ellipse(ax + 3 * u, topY - 17 * u, 4 * u, 8 * u, 0.7, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = "#a3e635"
  ctx.beginPath(); ctx.arc(ax + 8 * u, topY - 21 * u, 2 * u, 0, Math.PI * 2); ctx.fill()
}

/** Parts in front of the pod: front half of the deck collar and the front legs. */
function drawRigFront(ctx: CanvasRenderingContext2D, r: Rig, u: number) {
  const { x, ground, deckY, rx, ry } = r
  ctx.lineCap = "butt"
  ctx.strokeStyle = "#efefef"; ctx.lineWidth = 7 * u
  ctx.beginPath(); ctx.ellipse(x, deckY, rx, ry, 0, 0, Math.PI); ctx.stroke()
  ctx.strokeStyle = "#a3e635"; ctx.lineWidth = 1.5 * u
  ctx.beginPath(); ctx.ellipse(x, deckY + 3 * u, rx, ry, 0, 0, Math.PI); ctx.stroke()
  for (const s of [-1, 1]) {
    strut(ctx, x + s * rx, deckY, x + s * rx * 1.75, ground + 3 * u, 3.5 * u, "#efefef")
    strut(ctx, x + s * rx * 0.72, deckY + ry * 0.7, x + s * rx * 1.45, ground - u, 1.5 * u, "#a1a1a1")
    footpad(ctx, x + s * rx * 1.75, ground + 4 * u, u)
  }
}

export function VortexDrill({ progress, className }: { progress: MotionValue<number>; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let W = 0, H = 0, raf = 0, last = 0, visible = true
    let spin = 0, label = 0, rings = 0
    let pod: PodRenderer | null = null, gone = false
    // three.js is only downloaded once this section mounts
    import("./pod-renderer")
      .then((m) => m.createPodRenderer(`${import.meta.env.BASE_URL}models/cryocore_pod.glb`))
      .then((r) => { if (gone) return r.dispose(); pod = r; if (reduce) draw(1, 10) })
      .catch((err) => console.error("3D pod unavailable, keeping the simple drawing", err))

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const r = canvas.getBoundingClientRect()
      W = r.width; H = r.height
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const N = 30, M = 64
    const NEAR = [198, 255, 0], FAR = [77, 124, 15]
    const mix = (t: number) => NEAR.map((c, i) => Math.round(c + (FAR[i] - c) * t))

    const draw = (time: number, dt: number) => {
      const p = progress.get()
      const d = depthAt(p)
      const surfaceY = H * 0.37, axisX = W / 2
      const tall = clamp(H * 0.245, 120, 330) // pod incl. auger, in px
      const pw = tall * 0.3, ph = tall * 0.64, augerL = tall - ph
      const restY = surfaceY - tall * 0.9
      const deepY = surfaceY + H * 0.505 - tall
      const podY = restY + (deepY - restY) * d // `progress` is already spring-smoothed
      spin = p * Math.PI * 2 * TURNS + time * 0.5 // scroll turns the drill; a slow idle keeps it alive
      label += ((d > 0.97 ? 1 : 0) - label) * Math.min(1, dt * 4)
      rings += ((p > 0.84 ? 1 : 0) - rings) * Math.min(1, dt * 3)

      ctx.clearRect(0, 0, W, H)
      const scale = clamp(H / 520, 0.9, 2)

      // regolith ground + surface line
      const g = ctx.createLinearGradient(0, surfaceY, 0, H)
      g.addColorStop(0, "rgba(163,230,53,0.12)"); g.addColorStop(1, "rgba(25,25,25,0)")
      ctx.fillStyle = g; ctx.fillRect(0, surfaceY, W, H - surfaceY)
      const sl = ctx.createLinearGradient(0, 0, W, 0)
      sl.addColorStop(0, "rgba(163,230,53,0)"); sl.addColorStop(0.5, "rgba(163,230,53,0.7)"); sl.addColorStop(1, "rgba(163,230,53,0)")
      ctx.strokeStyle = sl; ctx.lineWidth = 1.2
      ctx.beginPath(); ctx.moveTo(0, surfaceY); ctx.lineTo(W, surfaceY); ctx.stroke()

      // vortex geometry
      const Rmax = Math.min(W * (W < 700 ? 0.42 : 0.225), H * 0.5), depth = H * 0.57, squash = 0.2
      type P = { x: number; y: number; front: boolean; t: number }
      const grid: P[][] = []
      for (let k = 0; k < N; k++) {
        const t = k / (N - 1)
        const r = Rmax * Math.pow(1 - t, 1.15) + 4
        const cy = surfaceY + t * depth
        const phase = time * (0.35 + 1.1 * t) + t * 3.2
        const row: P[] = []
        for (let j = 0; j < M; j++) {
          const th = (j / M) * Math.PI * 2 + phase
          row.push({ x: axisX + r * Math.cos(th), y: cy + r * squash * Math.sin(th), front: Math.sin(th) > 0, t })
        }
        grid.push(row)
      }

      const pass = (front: boolean) => {
        ctx.globalCompositeOperation = "lighter"
        for (let k = 0; k < N; k++) {
          for (let j = 0; j < M; j++) {
            const q0 = grid[k][j]
            if (q0.front !== front) continue
            const [r, gC, b] = mix(q0.t)
            if (k < N - 1 && j % 2 === 0) {
              const q = grid[k + 1][(j + 1) % M]
              ctx.strokeStyle = `rgba(${r},${gC},${b},${front ? 0.17 : 0.07})`
              ctx.lineWidth = 0.8
              ctx.beginPath(); ctx.moveTo(q0.x, q0.y); ctx.lineTo(q.x, q.y); ctx.stroke()
            }
            // front dots crossing the pod are thinned so the drill stays readable
            const overPod = front && Math.abs(q0.x - axisX) < pw * 0.75 && q0.y > podY && q0.y < podY + tall
            ctx.fillStyle = `rgba(${r},${gC},${b},${overPod ? 0.2 : front ? 0.9 : 0.38})`
            const sz = (front ? 1.9 : 1.2) * scale
            ctx.fillRect(q0.x - sz / 2, q0.y - sz / 2, sz, sz)
          }
        }
        ctx.globalCompositeOperation = "source-over"
      }

      // glow at the funnel mouth
      const mouth = ctx.createRadialGradient(axisX, surfaceY, 4, axisX, surfaceY, Rmax)
      mouth.addColorStop(0, "rgba(163,230,53,0.34)"); mouth.addColorStop(1, "rgba(163,230,53,0)")
      ctx.save(); ctx.translate(0, surfaceY); ctx.scale(1, squash * 1.6); ctx.translate(0, -surfaceY)
      ctx.fillStyle = mouth; ctx.beginPath(); ctx.arc(axisX, surfaceY, Rmax, 0, Math.PI * 2); ctx.fill(); ctx.restore()

      pass(false) // back half of the vortex

      // surface station: the launch rig the pod deploys from, centred over the bore
      const rig = rigGeometry(axisX, surfaceY, pw, tall, restY)
      drawRigBack(ctx, rig, scale)
      // tether pays out from the winch at the top of the rig down to the pod
      ctx.strokeStyle = "rgba(190,242,100,0.85)"; ctx.lineWidth = 1.4
      ctx.beginPath(); ctx.moveTo(axisX, rig.topY + 6 * scale); ctx.lineTo(axisX, podY + tall * 0.02); ctx.stroke()

      // "protect" rings around the pod
      if (rings > 0.02) {
        for (let i = 0; i < 3; i++) {
          const f = (time * 0.6 + i / 3) % 1
          ctx.strokeStyle = `rgba(163,230,53,${(rings * (1 - f) * 0.75).toFixed(3)})`
          ctx.lineWidth = 1.4
          ctx.beginPath(); ctx.ellipse(axisX, podY + ph * 0.8, pw * (1.3 + f * 3), ph * (0.8 + f * 1.1), 0, 0, Math.PI * 2); ctx.stroke()
        }
      }

      // ~30 cm depth marker beside the pod
      if (label > 0.02) {
        const lx = axisX + pw * 2
        ctx.globalAlpha = label
        ctx.strokeStyle = "rgba(190,242,100,0.8)"; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.2
        ctx.beginPath(); ctx.moveTo(lx, surfaceY); ctx.lineTo(lx, podY + ph + augerL); ctx.stroke(); ctx.setLineDash([])
        ctx.fillStyle = "#bef264"; ctx.font = `600 ${Math.round(11 * Math.min(scale, 1.3))}px 'Space Grotesk', sans-serif`; ctx.textAlign = "left"
        ctx.fillText("~30 cm target", lx + 8, (surfaceY + podY + ph + augerL) / 2)
        ctx.globalAlpha = 1
      }

      if (pod) {
        // the CAD model, scaled so its visible height is `tall`
        const imgH = tall / (pod.bottom - pod.top), imgW = imgH * pod.aspect
        const image = pod.render(spin, imgH, Math.min(window.devicePixelRatio || 1, 2))
        ctx.drawImage(image, axisX - imgW / 2, podY - pod.top * imgH, imgW, imgH)
        drawRigFront(ctx, rig, scale)
        pass(true) // front half of the vortex passes over the pod
        return
      }

      // simple stand-in drawn until the model has loaded (or without WebGL)
      const px = axisX - pw / 2
      const body = ctx.createLinearGradient(px, 0, px + pw, 0)
      body.addColorStop(0, "#cfc8b4"); body.addColorStop(0.45, "#ffffff"); body.addColorStop(1, "#bdb6a2")
      ctx.fillStyle = body
      ctx.beginPath(); ctx.roundRect(px, podY, pw, ph, pw * 0.2); ctx.fill()
      ctx.fillStyle = "rgba(25,25,25,0.55)"; ctx.beginPath(); ctx.roundRect(px + pw * 0.22, podY + ph * 0.14, pw * 0.56, ph * 0.1, 3); ctx.fill()
      ctx.fillStyle = "rgba(25,25,25,0.25)"; ctx.fillRect(px, podY + ph * 0.86, pw, ph * 0.05)

      // auger (spinning helix)
      const ay = podY + ph
      ctx.fillStyle = "#c79a55"
      ctx.beginPath(); ctx.moveTo(axisX - pw * 0.34, ay); ctx.lineTo(axisX + pw * 0.34, ay); ctx.lineTo(axisX, ay + augerL); ctx.closePath(); ctx.fill()
      ctx.strokeStyle = "#5b3f16"; ctx.lineWidth = 1.5
      for (let i = 0; i < 5; i++) {
        const f = (i / 5 + (spin % (Math.PI * 2)) / (Math.PI * 2)) % 1
        const yy = ay + f * augerL, half = pw * 0.34 * (1 - f)
        ctx.beginPath(); ctx.moveTo(axisX - half, yy); ctx.lineTo(axisX + half, yy + 3 * (1 - f)); ctx.stroke()
      }

      drawRigFront(ctx, rig, scale)
      pass(true) // front half of the vortex passes over the pod
    }

    const loop = (time: number) => {
      raf = requestAnimationFrame(loop)
      if (!visible) { last = time; return }
      const dt = Math.min(0.05, (time - (last || time)) / 1000)
      last = time
      draw(time / 1000, dt)
    }

    resize()
    const ro = new ResizeObserver(() => { resize(); if (reduce) draw(1, 10) })
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(canvas)
    let unsub = () => {}
    if (reduce) { unsub = progress.on("change", () => draw(1, 10)); draw(1, 10) } else raf = requestAnimationFrame(loop)
    return () => { gone = true; pod?.dispose(); cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); unsub() }
  }, [progress])

  return <canvas ref={ref} role="img" aria-label="Animated schematic of the pod burrowing down through a vortex of regolith" className={cn("h-full w-full", className)} />
}

export default VortexDrill
