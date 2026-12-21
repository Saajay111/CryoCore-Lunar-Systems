"use client"

// Peak Chart by Louis Studios.
// Source supplied by the owner from https://21st.dev/r/louisstudios/peak-chart
// 200 more hand-made React components at https://studios.lou15.com/?ref=21st-code
// Adapted for single reference values, observed-point hover, and accessible labels.
import * as React from "react"

const CW = 540, CH = 696, CR = 56
const HN = CH / CW, RN = CR / CW, BX = 0.32 * CW, BY = 0.16 * CW
const FIELD_FILL = "#2a2a2a"
const FIELD_SHADES = [
  { shape: [0.4748, 0.8152, 0.7509, 0.8801, 0.7026], color: "#191919", opacity: 1 },
  { shape: [0.3741, 0.2723, 0.7371, 0.3009, 0.1168], color: "#222222", opacity: 1 },
  { shape: [0.7846, 0.0251, 0.3833, 0.1301, -0.5566], color: "#a3e635", opacity: 0.4756 },
  { shape: [0.6206, -0.2018, 0.1282, 0.5909, 0.2754], color: "#bef264", opacity: 0.3146 },
  { shape: [0.6, 1.2391, 0.827, 0.2111, -1.6357], color: "#191919", opacity: 1 },
  { shape: [0.0964, 0.5388, 1000, 0.1285, 0.5421], color: "#191919", opacity: 0.2298 },
]
const FIELD_RIMS = [
  { shape: [0.1207, -0.0365, 0.0492], color: "#4d7c0f", opacity: 1 },
  { shape: [0.0667, -0.0166, 0.0176], color: "#a3e635", opacity: 1 },
  { shape: [0.037, -0.0134, 0.0154], color: "#bef264", opacity: 0.8091 },
]
const HALO = { cx: 0.4996, cy: 0.6438, sx: 0.2498, sy: 0.2433, opacity: 0.38, color: "#a3e635" }
const BREATH_GAIN = 0.42, GRAIN = 1.7, BACKDROP = "#191919"
const PLOT_X0 = 20.29, PLOT_X1 = 503.69, PLOT_TOP = 158.49, PLOT_BOTTOM = 385.28
const LINE_W = 7.1, LINE_COLOR = "#a3e635", LINE_FALLOFF = 108, LINE_POWER = 1.44, LINE_CENTER = 12
const DOT_R = 13, DOT_DX = 8, DOT_DY = 2.6
const GRID_DX = 40.64, GRID_DY = 40.07, GRID_Y0 = 468.7, GRID_COLOR = "#a3e635", GRID_ALPHA = 0.23
const T_GRID = 0.9, T_DRAW0 = 0.25, T_DRAW = 2.1, T_NUM0 = 1, T_NUM = 1.7, T_ARROW = 2.65, T_REST = 3.3, T_BREATH = 4.6, T_MORPH = 0.75
const BASE_ACCENT = "#a3e635", DOT_TOP = "#a3e635", DOT_MID = "#bef264", DOT_BOTTOM = "#ffffff", DOT_GLOW = "#a3e635", PULSE_COLOR = "#bef264"
const MONTH_DATA = [60, 75, 91, 110, 120, 122, 116, 106, 96, 89, 88, 95, 112, 150, 339, 384, 400, 388, 318, 240, 182, 146, 126, 117, 115, 117, 121, 127, 134, 143]
const SERIES: Record<string, { data: number[]; labels: string[] }> = {
  Weekly: { data: [128, 152, 141, 226, 384, 262, 214], labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] },
  Monthly: { data: MONTH_DATA, labels: MONTH_DATA.map((_, i) => `Day ${i + 1}`) },
  Yearly: { data: [92, 108, 104, 146, 171, 158, 214, 246, 231, 397, 322, 288], labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] },
}

type ChartType = "line" | "bars" | "timeline"

export interface PeakChartProps {
  chartType?: ChartType
  /** Short labels displayed under the plotted marks. */
  axisLabels?: string[]
  data?: number[]
  labels?: string[]
  value?: number
  valueSuffix?: string
  decimals?: number
  title?: string
  caption?: string
  updatedText?: string
  trend?: "up" | "down" | "none"
  periods?: string[]
  period?: string
  defaultPeriod?: string
  onPeriodChange?: (period: string) => void
  accent?: string
  width?: number
  loop?: number
  backdrop?: boolean
  formatValue?: (value: number) => string
  font?: string
  className?: string
  style?: React.CSSProperties
  /** Explain what the visual represents, independently of its headline. */
  plotLabel?: string
  /** Read only supplied observations instead of interpolated values. */
  snapToData?: boolean
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const smooth = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t) }
const easeInOut = (x: number) => { const t = clamp01(x); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2 }
const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3)
const backOut = (x: number) => { const t = clamp01(x), c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2) }
function erf(x: number) {
  const s = x < 0 ? -1 : 1, a = Math.abs(x), t = 1 / (1 + 0.3275911 * a)
  return s * (1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a))
}
const phi = (x: number) => 0.5 * (1 + erf(x / Math.SQRT2))
function sdf(u: number, v: number) {
  const qx = Math.abs(u - 0.5) - (0.5 - RN), qy = Math.abs(v - HN / 2) - (HN / 2 - RN)
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - RN
}
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), s | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
function rgbOf(color: string): [number, number, number] {
  const hex = /^#([0-9a-f]{6}|[0-9a-f]{3})(?![0-9a-f])/i.exec(color.trim())
  if (hex) {
    const h = hex[1].length === 3 ? hex[1].split("").map((d) => d + d).join("") : hex[1]
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
  }
  const m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(color)
  return m ? [+m[1], +m[2], +m[3]] : [0, 0, 0]
}
const rgba = (color: string, a: number) => `rgba(${rgbOf(color).join(",")},${clamp01(a).toFixed(4)})`
function hslOf(color: string): [number, number] | null {
  if (!/^\s*(#|rgb)/i.test(color)) return null
  const [r, g, b] = rgbOf(color).map((v) => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2
  if (d === 0) return [0, 0]
  const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [(h * 60 + 360) % 360, d / (1 - Math.abs(2 * l - 1))]
}
function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas")
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h))
  return c
}

/* Original fitted glow field, rims, grain, halo and grid. */
function buildField(px: number, seed: number) {
  const w = Math.round(px), h = Math.round(px * HN), rest = makeCanvas(w, h), lift = makeCanvas(w, h)
  const c1 = rest.getContext("2d")!, c2 = lift.getContext("2d")!, i1 = c1.createImageData(w, h), i2 = c2.createImageData(w, h)
  const rand = rng(seed), fill = rgbOf(FIELD_FILL)
  const shades = FIELD_SHADES.map(({ shape: [cx, cy, sx, sy, th], color, opacity }) => ({ cx, cy, isx: 1 / Math.abs(sx), isy: 1 / Math.abs(sy), c: Math.cos(th), s: Math.sin(th), rgb: rgbOf(color), a: opacity }))
  const rims = FIELD_RIMS.map(({ shape: [off, sp, sg], color, opacity }) => ({ off, sp, sg, rgb: rgbOf(color), a: opacity }))
  for (let j = 0; j < h; j++) {
    const v = (j + 0.5) / w
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w
      let [r, g, b] = fill
      for (const o of shades) {
        const du = u - o.cx, dv = v - o.cy, x = (o.c * du + o.s * dv) * o.isx, y = (-o.s * du + o.c * dv) * o.isy
        const m = o.a * Math.exp(-0.5 * (x * x + y * y))
        r += m * (o.rgb[0] - r); g += m * (o.rgb[1] - g); b += m * (o.rgb[2] - b)
      }
      let r2 = r, g2 = g, b2 = b
      for (const o of rims) {
        const vs = v + o.off, dx = Math.min(u, 1 - u), dy = Math.min(vs, HN - vs)
        const ratio = Math.min(1, phi((-sdf(u, vs) - o.sp) / o.sg) / Math.max(1e-9, phi((Math.min(dx, dy) - o.sp) / o.sg)))
        const m = o.a * (1 - phi((dx - o.sp) / o.sg) * phi((dy - o.sp) / o.sg) * ratio)
        r += m * (o.rgb[0] - r); g += m * (o.rgb[1] - g); b += m * (o.rgb[2] - b)
        const m2 = Math.min(1, m * (1 + BREATH_GAIN))
        r2 += m2 * (o.rgb[0] - r2); g2 += m2 * (o.rgb[1] - g2); b2 += m2 * (o.rgb[2] - b2)
      }
      const n = (rand() + rand() + rand() - 1.5) * 2 * GRAIN, p = (j * w + i) * 4
      i1.data[p] = r + n; i1.data[p + 1] = g + n; i1.data[p + 2] = b + n; i1.data[p + 3] = 255
      i2.data[p] = r2 + n; i2.data[p + 1] = g2 + n; i2.data[p + 2] = b2 + n; i2.data[p + 3] = 255
    }
  }
  c1.putImageData(i1, 0, 0); c2.putImageData(i2, 0, 0)
  return { rest, lift }
}
function buildHalo(px: number) {
  const w = Math.max(8, Math.round((CW + 2 * BX) * px * 0.25 / CW)), h = Math.max(8, Math.round((CH + 2 * BY) * px * 0.25 / CW))
  const c = makeCanvas(w, h), ctx = c.getContext("2d")!, img = ctx.createImageData(w, h), [r, g, b] = rgbOf(HALO.color)
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const u = ((i + 0.5) / w * (CW + 2 * BX) - BX) / CW, v = ((j + 0.5) / h * (CH + 2 * BY) - BY) / CW
    const a = (u - HALO.cx) / HALO.sx, e = (v - HALO.cy) / HALO.sy, p = (j * w + i) * 4
    img.data[p] = r; img.data[p + 1] = g; img.data[p + 2] = b; img.data[p + 3] = Math.min(255, Math.exp(-0.5 * (a * a + e * e)) * HALO.opacity * 255)
  }
  ctx.putImageData(img, 0, 0)
  return c
}
function buildGrid(px: number) {
  const w = Math.round(px), h = Math.round(px * HN), c = makeCanvas(w, h), ctx = c.getContext("2d")!
  ctx.scale(px / CW, px / CW); ctx.strokeStyle = GRID_COLOR; ctx.lineWidth = 1; ctx.beginPath()
  for (let k = -6; k <= 6; k++) { const x = CW / 2 + GRID_DX * k; ctx.moveTo(x, 250); ctx.lineTo(x, CH) }
  for (let k = -6; k <= 6; k++) { const y = GRID_Y0 + GRID_DY * k; if (y >= 250 && y <= CH) { ctx.moveTo(0, y); ctx.lineTo(CW, y) } }
  ctx.stroke()
  const mw = 64, mh = Math.round(64 * HN), m = makeCanvas(mw, mh), mc = m.getContext("2d")!, img = mc.createImageData(mw, mh)
  for (let j = 0; j < mh; j++) for (let i = 0; i < mw; i++) {
    const x = (i + 0.5) / mw * CW, y = (j + 0.5) / mh * CH
    img.data[(j * mw + i) * 4 + 3] = Math.round(255 * GRID_ALPHA * Math.exp(-0.5 * Math.pow((x - CW / 2) / 92, 2)) * smooth((y - 350) / 230))
  }
  mc.putImageData(img, 0, 0); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "destination-in"; ctx.drawImage(m, 0, 0, w, h)
  return c
}
function grainTile() {
  const c = makeCanvas(160, 160), ctx = c.getContext("2d")!, img = ctx.createImageData(160, 160), base = rgbOf(BACKDROP), rand = rng(7)
  for (let p = 0; p < img.data.length; p += 4) {
    const k = (rand() + rand() + rand() - 1.5) * 2 * GRAIN
    img.data[p] = base[0] + k; img.data[p + 1] = base[1] + k; img.data[p + 2] = base[2] + k; img.data[p + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  return c.toDataURL()
}
// All three cards share these painted layers; do not rebuild the expensive field for each one.
const layerCache = new Map<number, { field: ReturnType<typeof buildField>; grid: HTMLCanvasElement; halo: HTMLCanvasElement }>()
function layersFor(width: number, dpr: number) {
  const key = Math.round(width * dpr)
  let layers = layerCache.get(key)
  if (!layers) {
    layers = { field: buildField(Math.min(key, 480), 11), grid: buildGrid(key), halo: buildHalo(width) }
    if (layerCache.size >= 4) layerCache.delete(layerCache.keys().next().value!)
    layerCache.set(key, layers)
  }
  return layers
}

// Categorical bars use a zero-based Kelvin axis. A mission interval is drawn
// horizontally, with duration on the x-axis rather than an invented rising metric.
function pointX(index: number, count: number, kind: ChartType) {
  const left = kind === "line" ? PLOT_X0 : kind === "bars" ? 112 : 76
  const right = kind === "line" ? PLOT_X1 : kind === "bars" ? 448 : 464
  return count <= 1 ? CW / 2 : left + index / (count - 1) * (right - left)
}
function pointIndex(x: number, count: number, kind: ChartType) {
  if (count <= 1) return 0
  return Math.round(clamp01((x - pointX(0, count, kind)) / (pointX(count - 1, count, kind) - pointX(0, count, kind))) * (count - 1))
}
function barMaximum(data: number[]) { return Math.max(100, Math.ceil(Math.max(...data) / 100) * 100) }
function barY(value: number, data: number[]) { return 318 - Math.max(0, value) / barMaximum(data) * 172 }
function paintEvidencePlot(ctx: CanvasRenderingContext2D, kind: ChartType, data: number[], labels: string[], progress: number, active: number | null) {
  ctx.save()
  ctx.font = '400 15px "Space Grotesk", system-ui, sans-serif'
  ctx.textBaseline = "middle"
  if (kind === "bars") {
    const max = barMaximum(data)
    for (let tick = 0; tick <= 4; tick++) {
      const value = max * tick / 4, y = barY(value, data)
      ctx.strokeStyle = rgba(GRID_COLOR, tick === 0 ? 0.5 : 0.15); ctx.lineWidth = 1
      ctx.beginPath(); ctx.moveTo(65, y); ctx.lineTo(492, y); ctx.stroke()
      ctx.fillStyle = "#c7c7c7"; ctx.textAlign = "right"; ctx.fillText(String(Math.round(value)), 55, y)
    }
    ctx.textAlign = "left"; ctx.fillText("K", 39, 123)
    data.forEach((value, i) => {
      const x = pointX(i, data.length, kind), y = barY(value, data), height = (318 - y) * easeOut(progress), top = 318 - height
      const selected = active === i
      const gradient = ctx.createLinearGradient(0, top, 0, 318)
      gradient.addColorStop(0, selected ? "#bef264" : LINE_COLOR); gradient.addColorStop(1, "rgba(163,230,53,0.15)")
      ctx.globalAlpha = active === null || selected ? 1 : 0.55
      ctx.fillStyle = gradient; ctx.beginPath(); ctx.roundRect(x - 30, top, 60, Math.max(0.1, height), [7, 7, 0, 0]); ctx.fill()
      ctx.strokeStyle = selected ? "#ffffff" : rgba(GRID_COLOR, 0.5); ctx.lineWidth = selected ? 2 : 1; ctx.stroke()
      ctx.globalAlpha = 1; ctx.textAlign = "center"; ctx.fillStyle = "#ffffff"; ctx.font = '600 20px "Space Grotesk", system-ui, sans-serif'
      ctx.fillText(String(value), x, top - 17)
      ctx.font = '400 15px "Space Grotesk", system-ui, sans-serif'; ctx.fillStyle = "#c7c7c7"
      ;(labels[i] ?? "").split("\n").forEach((line, row) => ctx.fillText(line, x, 339 + row * 18))
    })
  } else {
    const x0 = pointX(0, data.length, kind), x1 = pointX(data.length - 1, data.length, kind), y = 245
    ctx.fillStyle = "rgba(163,230,53,0.1)"; ctx.beginPath(); ctx.roundRect(x0, y - 22, x1 - x0, 44, 12); ctx.fill()
    const gradient = ctx.createLinearGradient(x0, 0, x1, 0)
    gradient.addColorStop(0, "rgba(163,230,53,0.3)"); gradient.addColorStop(1, "#a3e635")
    ctx.fillStyle = gradient; ctx.beginPath(); ctx.roundRect(x0, y - 22, Math.max(0.1, (x1 - x0) * progress), 44, 12); ctx.fill()
    ctx.textAlign = "center"; ctx.fillStyle = "#ffffff"; ctx.font = '600 20px "Space Grotesk", system-ui, sans-serif'
    ctx.fillText("Planned operation", CW / 2, 190)
    data.forEach((value, i) => {
      const x = pointX(i, data.length, kind)
      ctx.strokeStyle = active === i ? "#ffffff" : "#bef264"; ctx.lineWidth = active === i ? 3 : 1.5
      ctx.beginPath(); ctx.moveTo(x, y - 30); ctx.lineTo(x, y + 35); ctx.stroke()
      ctx.font = '500 18px "Space Grotesk", system-ui, sans-serif'; ctx.fillStyle = "#ffffff"; ctx.fillText(String(value), x, 303)
      ctx.font = '400 15px "Space Grotesk", system-ui, sans-serif'; ctx.fillStyle = "#c7c7c7"; ctx.fillText(labels[i] ?? "", x, 330)
    })
    ctx.fillStyle = "#c7c7c7"; ctx.fillText("Elapsed lunar days", CW / 2, 357)
  }
  ctx.restore()
}

type Curve = { ys: Float32Array; peakX: number; lo: number; hi: number; n: number }
function buildCurve(data: number[]): Curve {
  const vals = data.length >= 2 ? data : data.length === 1 ? [data[0], data[0]] : [0, 0]
  const n = vals.length
  let lo = Infinity, hi = -Infinity, pk = 0
  for (let i = 0; i < n; i++) { if (vals[i] < lo) lo = vals[i]; if (vals[i] > hi) { hi = vals[i]; pk = i } }
  const span = hi - lo || 1
  const yv = vals.map((v) => hi === lo ? (PLOT_TOP + PLOT_BOTTOM) / 2 : PLOT_TOP + (1 - (v - lo) / span) * (PLOT_BOTTOM - PLOT_TOP))
  const h = (PLOT_X1 - PLOT_X0) / (n - 1), sl: number[] = []
  for (let i = 0; i < n - 1; i++) sl.push((yv[i + 1] - yv[i]) / h)
  const m: number[] = [sl[0]]
  for (let i = 1; i < n - 1; i++) {
    const a = sl[i - 1], b = sl[i]
    m.push((Math.sign(a) + Math.sign(b)) * Math.min(Math.abs(a), Math.abs(b), 0.25 * Math.abs(a + b)))
  }
  m.push(sl[n - 2])
  const ys = new Float32Array(CW + 1)
  for (let x = 0; x <= CW; x++) {
    let y: number
    if (x <= PLOT_X0) y = yv[0] + (x - PLOT_X0) * m[0]
    else if (x >= PLOT_X1) y = yv[n - 1] + (x - PLOT_X1) * m[n - 1]
    else {
      const t = (x - PLOT_X0) / h, i = Math.min(n - 2, Math.floor(t)), f = t - i, f2 = f * f, f3 = f2 * f
      y = (2 * f3 - 3 * f2 + 1) * yv[i] + (f3 - 2 * f2 + f) * h * m[i] + (-2 * f3 + 3 * f2) * yv[i + 1] + (f3 - f2) * h * m[i + 1]
    }
    ys[x] = y
  }
  // A single supplied observation is a reference point, not a flat time series.
  return { ys, peakX: data.length === 1 ? CW / 2 : PLOT_X0 + pk * h, lo, hi, n: data.length || 2 }
}
function curveY(ys: Float32Array, x: number) {
  const xc = Math.max(0, Math.min(CW, x)), i = Math.min(CW - 1, Math.floor(xc)), f = xc - i
  return ys[i] * (1 - f) + ys[i + 1] * f
}
const lineAlpha = (d: number) => Math.exp(-Math.pow(Math.abs(d) / LINE_FALLOFF, LINE_POWER))
type Frame = { grid: number; draw: number; erase: number; dotS: number; dotA: number; num: number; numA: number; numY: number; arrow: number; arrowA: number; breath: number }
function inverseEase(target: number) {
  let lo = 0, hi = 1
  for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (easeInOut(m) < target) lo = m; else hi = m }
  return (lo + hi) / 2
}
function frameAt(t: number, loop: number): Frame {
  const f = {
    grid: smooth(t / T_GRID), draw: easeInOut((t - T_DRAW0) / T_DRAW), erase: 0,
    dotS: backOut((t - T_DRAW0) / 0.4), dotA: smooth((t - T_DRAW0) / 0.2), num: easeOut((t - T_NUM0) / T_NUM),
    numA: smooth((t - T_NUM0) / 0.45), numY: 1 - easeOut((t - T_NUM0) / 0.7), arrow: backOut((t - T_ARROW) / 0.45), arrowA: smooth((t - T_ARROW) / 0.18), breath: 0,
  }
  if (loop > 0) {
    const out = (a: number, d: number) => 1 - smooth((t - (loop - a)) / d)
    f.erase = easeInOut((t - (loop - 1.4)) / 1.15)
    const dk = out(1.05, 0.45), nk = out(1.3, 0.55)
    f.dotA *= dk; f.dotS *= 0.6 + 0.4 * dk; f.numA *= nk; f.arrowA *= nk; f.numY -= (1 - nk) * 0.7; f.grid *= out(1.1, 0.85)
    const s = (((t - (loop - 2.2)) % loop) + loop) % loop
    f.breath = s < T_BREATH ? Math.pow(Math.sin(Math.PI * s / T_BREATH), 2) : 0
  } else if (t > T_REST) f.breath = 0.6 * Math.pow(Math.sin(Math.PI * (t - T_REST) / 7), 2)
  return f
}

export function PeakChart({
  data, labels, value = 400, valueSuffix = "%", decimals = 0, title = "Conversion rate", caption = "Increase vs last month", updatedText = "Data updated 2h ago",
  trend = "up", periods = ["Weekly", "Monthly", "Yearly"], period, defaultPeriod = "Monthly", onPeriodChange, accent = BASE_ACCENT,
  width = 420, loop = 0, backdrop = false, formatValue, font = 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  className, style, plotLabel, snapToData = false, chartType = "line", axisLabels,
}: PeakChartProps) {
  const [innerPeriod, setInnerPeriod] = React.useState(defaultPeriod), current = period ?? innerPeriod
  const [open, setOpen] = React.useState(false), [grain, setGrain] = React.useState<string | null>(null)
  const [selectedPoint, setSelectedPoint] = React.useState(0)
  const touchPinned = React.useRef(false)
  const hintId = React.useId()
  const u = width / CW, series = data ?? SERIES[current]?.data ?? MONTH_DATA, builtIn = SERIES[current]
  const pointLabels = labels ?? (builtIn && builtIn.data.length === series.length ? builtIn.labels : undefined)
  const rootRef = React.useRef<HTMLDivElement>(null), cardRef = React.useRef<HTMLDivElement>(null), canvasRef = React.useRef<HTMLCanvasElement>(null)
  const digitsRef = React.useRef<HTMLSpanElement>(null), numRef = React.useRef<HTMLDivElement>(null), arrowRef = React.useRef<SVGSVGElement>(null)
  const readRef = React.useRef<HTMLDivElement>(null), readValRef = React.useRef<HTMLSpanElement>(null), readLabRef = React.useRef<HTMLSpanElement>(null)
  const pillRef = React.useRef<HTMLButtonElement>(null), menuRef = React.useRef<HTMLDivElement>(null)
  const live = React.useRef({
    chartType, axisLabels, curve: buildCurve(series), from: null as Curve | null, morph: 1, labels: pointLabels, data: series, snap: snapToData,
    value, shownValue: 0, valueFrom: 0, valueT: 1, hover: null as number | null, hoverX: 0, hoverMix: 0,
    fmt: formatValue, suffix: valueSuffix, decimals, loop, kick: () => {},
  })
  Object.assign(live.current, { chartType, axisLabels, labels: pointLabels, data: series, snap: snapToData, fmt: formatValue, suffix: valueSuffix, decimals, loop })
  const key = series.join(","), firstData = React.useRef(true)
  React.useEffect(() => {
    if (firstData.current) { firstData.current = false; return }
    const L = live.current, next = buildCurve(series), t = easeInOut(L.morph)
    if (L.from && L.morph < 1) {
      const ys = new Float32Array(CW + 1)
      for (let x = 0; x <= CW; x++) ys[x] = L.from.ys[x] + (L.curve.ys[x] - L.from.ys[x]) * t
      L.from = { ...L.curve, ys, peakX: L.from.peakX + (L.curve.peakX - L.from.peakX) * t }
    } else L.from = L.curve
    L.curve = next; L.morph = 0; L.kick()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  React.useEffect(() => {
    const L = live.current
    if (L.value === value) return
    L.valueFrom = L.shownValue; L.value = value; L.valueT = 0; L.kick()
  }, [value])
  React.useEffect(() => { if (backdrop && !grain) setGrain(grainTile()) }, [backdrop, grain])

  React.useEffect(() => {
    const canvas = canvasRef.current, card = cardRef.current
    if (!canvas || !card) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const L = live.current, media = matchMedia("(prefers-reduced-motion: reduce)")
    let reduce = media.matches
    const dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1)), bxc = Math.ceil(BX * u), byc = Math.ceil(BY * u), bx = bxc * dpr, by = byc * dpr
    canvas.width = Math.ceil(CW * u * dpr + 2 * bx); canvas.height = Math.ceil(CH * u * dpr + 2 * by)
    Object.assign(canvas.style, { left: `${-bxc}px`, top: `${-byc}px`, width: `${canvas.width / dpr}px`, height: `${canvas.height / dpr}px` })
    let layers: ReturnType<typeof layersFor> | undefined
    const tLand = (frac: number) => T_DRAW0 + T_DRAW * inverseEase(frac)
    let clock = reduce ? T_REST + 0.01 : 0, started = reduce, visible = false, raf = 0, last = performance.now()
    const roundRect = () => {
      ctx.beginPath(); ctx.moveTo(CR, 0); ctx.arcTo(CW, 0, CW, CH, CR); ctx.arcTo(CW, CH, 0, CH, CR); ctx.arcTo(0, CH, 0, 0, CR); ctx.arcTo(0, 0, CW, 0, CR); ctx.closePath()
    }
    const draw = (dt: number) => {
      layers ??= layersFor(width, dpr)
      const loopS = L.loop > 0 ? Math.max(6, L.loop) : 0, hovering = L.hover !== null
      if (started && !reduce) {
        const tl = loopS ? clock % loopS : clock
        if (!(hovering && tl >= T_REST && (!loopS || tl < loopS - 2.2))) clock += dt
      }
      const t = loopS ? clock % loopS : clock, F = started ? frameAt(t, loopS) : frameAt(0, 0)
      if (reduce) F.breath = 0
      if (L.morph < 1) L.morph = reduce ? 1 : Math.min(1, L.morph + dt / T_MORPH)
      const mk = easeInOut(L.morph), C = L.curve, ys = L.from && L.morph < 1 ? new Float32Array(CW + 1) : C.ys
      if (ys !== C.ys && L.from) for (let x = 0; x <= CW; x++) ys[x] = L.from.ys[x] + (C.ys[x] - L.from.ys[x]) * mk
      const peakX = L.from && L.morph < 1 ? L.from.peakX + (C.peakX - L.from.peakX) * mk : C.peakX
      const lo = L.from && L.morph < 1 ? L.from.lo + (C.lo - L.from.lo) * mk : C.lo, hi = L.from && L.morph < 1 ? L.from.hi + (C.hi - L.from.hi) * mk : C.hi
      const landed = L.chartType === "line" ? t >= tLand((peakX + DOT_DX) / CW) && F.erase <= 0 && F.dotA > 0.99 : F.draw >= 0.95
      const wantHover = hovering && (landed || reduce)
      if (L.hover !== null) L.hoverX = reduce || L.snap ? L.hover : L.hoverX + (L.hover - L.hoverX) * (1 - Math.exp(-dt * 14))
      L.hoverMix = reduce ? (wantHover ? 1 : 0) : L.hoverMix + ((wantHover ? 1 : 0) - L.hoverMix) * (1 - Math.exp(-dt * 10))
      if (L.valueT < 1) L.valueT = reduce ? 1 : Math.min(1, L.valueT + dt / 0.9)
      const shown = (L.valueFrom + (L.value - L.valueFrom) * easeOut(L.valueT)) * F.num
      L.shownValue = shown
      if (digitsRef.current) {
        const txt = shown.toLocaleString("en-US", { minimumFractionDigits: L.decimals, maximumFractionDigits: L.decimals })
        if (digitsRef.current.textContent !== txt) digitsRef.current.textContent = txt
      }
      if (numRef.current) {
        numRef.current.style.opacity = String(F.numA); numRef.current.style.transform = `translateY(${(F.numY * 5 * u).toFixed(2)}px)`
        numRef.current.style.filter = Math.abs(F.numY) * 6 * u > 0.05 ? `blur(${(Math.abs(F.numY) * 6 * u).toFixed(2)}px)` : ""
      }
      if (arrowRef.current) { arrowRef.current.style.opacity = String(F.arrowA); arrowRef.current.style.transform = `scale(${Math.max(0, F.arrow).toFixed(3)})` }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height)
      const s = dpr * u
      ctx.setTransform(s, 0, 0, s, bx, by); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"
      ctx.drawImage(layers.halo, -BX, -BY, CW + 2 * BX, CH + 2 * BY)
      ctx.save(); roundRect(); ctx.clip(); ctx.drawImage(layers.field.rest, 0, 0, CW, CH)
      if (F.breath > 0.001) { ctx.globalAlpha = F.breath; ctx.drawImage(layers.field.lift, 0, 0, CW, CH) }
      if (F.grid > 0.001) { ctx.globalAlpha = F.grid; ctx.drawImage(layers.grid, 0, 0, CW, CH) }
      ctx.globalAlpha = 1
      const x0 = F.erase * CW, x1 = F.draw * CW
      if (L.chartType !== "line") paintEvidencePlot(ctx, L.chartType, L.data, L.axisLabels ?? L.labels ?? [], F.draw, wantHover && L.hover !== null ? pointIndex(L.hoverX, L.data.length, L.chartType) : null)
      // Retain the original line renderer for genuine series supplied by other callers.
      if (L.chartType === "line" && C.n > 1 && x1 - x0 > 0.5) {
        const g = ctx.createLinearGradient(0, 0, CW, 0), head = 0.95 * (1 - smooth((F.draw - 0.8) / 0.2))
        for (let i = 0; i <= 54; i++) {
          const x = i / 54 * CW
          let a = Math.max(L.snap ? 0.4 : 0, lineAlpha(x - peakX - LINE_CENTER))
          if (head > 0.001 && x <= x1 + 10) a = Math.max(a, head * Math.exp(-Math.max(0, x1 - x) / 70))
          if (F.erase > 0) a *= smooth((x - x0) / 60)
          g.addColorStop(i / 54, rgba(LINE_COLOR, a))
        }
        ctx.strokeStyle = g; ctx.lineWidth = LINE_W; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath()
        // Evidence charts stop at the first and last supplied observations.
        const start = L.snap ? Math.max(PLOT_X0, x0) : x0, end = L.snap ? Math.min(PLOT_X1, x1) : x1
        if (end > start) {
          ctx.moveTo(start, curveY(ys, start))
          for (let x = Math.floor(start) + 1; x < end; x++) ctx.lineTo(x, ys[x])
          ctx.lineTo(end, curveY(ys, end)); ctx.stroke()
        }
      }
      if (L.hoverMix > 0.01) {
        const hoverX = Math.max(PLOT_X0, Math.min(PLOT_X1, L.hoverX))
        ctx.save()
        ctx.globalAlpha = L.hoverMix * 0.55
        ctx.strokeStyle = GRID_COLOR; ctx.lineWidth = 1.5; ctx.setLineDash([4, 7])
        ctx.beginPath(); ctx.moveTo(hoverX, PLOT_TOP - 12); ctx.lineTo(hoverX, PLOT_BOTTOM + 12); ctx.stroke()
        ctx.restore()
      }
      if (F.dotA > 0.001) {
        const peakIndex = L.data.indexOf(Math.max(...L.data))
        const restX = L.chartType !== "line" ? pointX(peakIndex, L.data.length, L.chartType) : C.n === 1 || L.snap ? peakX : peakX + DOT_DX
        const baseX = L.chartType !== "line" || C.n === 1 ? restX : Math.min(x1, restX)
        const dx = L.snap && wantHover ? L.hoverX : baseX + (L.hoverX - baseX) * L.hoverMix
        const selected = pointIndex(dx, L.data.length, L.chartType)
        const dy = L.chartType === "bars" ? barY(L.data[selected], L.data) : L.chartType === "timeline" ? 245 : curveY(ys, dx) + (L.snap || C.n === 1 ? 0 : DOT_DY * (1 - L.hoverMix) * clamp01(baseX / restX))
        const sinceLand = t - tLand(restX / CW), pulse = sinceLand > 0 && sinceLand < 1.1 && !reduce ? sinceLand / 1.1 : -1
        ctx.globalAlpha = F.dotA; ctx.translate(dx, dy); ctx.scale(F.dotS, F.dotS)
        const boost = pulse >= 0 ? Math.sin(Math.PI * Math.min(1, pulse * 1.6)) : 0, hg = ctx.createRadialGradient(0, 0, 0, 0, 0, 30)
        const ha = (a: number) => rgba(DOT_GLOW, Math.min(1, a * (1 + 0.9 * boost)))
        for (const [stop, alpha] of [[0, 0.47], [0.5, 0.47], [17 / 30, 0.41], [19 / 30, 0.31], [0.7, 0.17], [23 / 30, 0.1], [25 / 30, 0.06], [0.9, 0.03], [1, 0]]) hg.addColorStop(stop, ha(alpha))
        ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill()
        if (pulse >= 0) {
          ctx.strokeStyle = rgba(PULSE_COLOR, 0.55 * Math.pow(1 - pulse, 2)); ctx.lineWidth = 2.2 * (1 - pulse) + 0.6
          ctx.beginPath(); ctx.arc(0, 0, DOT_R + 26 * easeOut(pulse), 0, Math.PI * 2); ctx.stroke()
        }
        const bg = ctx.createLinearGradient(0, -DOT_R, 0, DOT_R)
        bg.addColorStop(0, DOT_TOP); bg.addColorStop(0.45, DOT_MID); bg.addColorStop(1, DOT_BOTTOM)
        ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(0, 0, DOT_R, 0, Math.PI * 2); ctx.fill()
        ctx.setTransform(s, 0, 0, s, bx, by); ctx.globalAlpha = 1
        const rd = readRef.current
        if (rd) {
          rd.style.opacity = L.hoverMix.toFixed(3)
          const half = rd.offsetWidth / 2 + 8
          const readX = Math.max(half, Math.min(width - half, dx * u))
          rd.style.transform = `translate(${readX.toFixed(1)}px, ${((dy - 26) * u).toFixed(1)}px) translate(-50%, -100%) scale(${(0.92 + 0.08 * L.hoverMix).toFixed(3)})`
          if (L.hoverMix > 0.01) {
            const idx = pointIndex(dx, L.data.length, L.chartType)
            const v = L.snap ? L.data[idx] : lo + ((PLOT_BOTTOM - curveY(ys, dx)) / (PLOT_BOTTOM - PLOT_TOP)) * (hi - lo)
            const txt = L.fmt ? L.fmt(v) : `${Math.round(v).toLocaleString("en-US")}${L.suffix}`, lab = L.labels?.[idx] ?? ""
            if (readValRef.current) readValRef.current.textContent = txt
            if (readLabRef.current) { readLabRef.current.textContent = lab; readLabRef.current.style.display = lab ? "" : "none" }
          }
        }
      }
      ctx.restore()
    }
    const busy = () => started && (!reduce || L.morph < 1 || L.valueT < 1 || Math.abs(L.hoverMix - (L.hover !== null ? 1 : 0)) > 0.001)
    const tick = () => {
      raf = 0
      const now = performance.now(), dt = Math.min(0.1, Math.max(0, (now - last) / 1000))
      last = now; draw(dt)
      if (visible && !document.hidden && busy()) raf = requestAnimationFrame(tick)
    }
    const kick = () => { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick) } }
    L.kick = kick
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) { started = true; kick() } else if (raf) { cancelAnimationFrame(raf); raf = 0 }
    })
    io.observe(card)
    const onVis = () => { if (!document.hidden) kick() }
    const onReduce = () => { reduce = media.matches; if (reduce) clock = T_REST + 0.01; kick() }
    document.addEventListener("visibilitychange", onVis); media.addEventListener("change", onReduce)
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", onVis); media.removeEventListener("change", onReduce); if (raf) cancelAnimationFrame(raf); L.kick = () => {} }
  }, [width, u, chartType])

  React.useEffect(() => {
    if (!open) return
    const down = (e: PointerEvent) => { const t = e.target as Node; if (!menuRef.current?.contains(t) && !pillRef.current?.contains(t)) setOpen(false) }
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); pillRef.current?.focus() } }
    window.addEventListener("pointerdown", down); window.addEventListener("keydown", key)
    return () => { window.removeEventListener("pointerdown", down); window.removeEventListener("keydown", key) }
  }, [open])
  const choose = (p: string) => { setOpen(false); if (p === current) return; if (period === undefined) setInnerPeriod(p); onPeriodChange?.(p) }
  const selectPoint = (index: number) => {
    const L = live.current
    const point = Math.max(0, Math.min(L.data.length - 1, index))
    const x = pointX(point, L.data.length, L.chartType)
    if (L.hover === null) L.hoverX = x
    L.hover = x; L.kick(); setSelectedPoint(point)
  }
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "touch") touchPinned.current = false
    const r = cardRef.current!.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * CW, L = live.current
    const nx = Math.max(PLOT_X0, Math.min(PLOT_X1, x))
    const point = pointIndex(nx, L.data.length, L.chartType)
    if (L.snap || L.data.length <= 1) selectPoint(point)
    else { if (L.hover === null && L.hoverMix < 0.02) L.hoverX = nx; L.hover = nx; L.kick(); setSelectedPoint(point) }
  }
  const clearSelection = () => { touchPinned.current = false; live.current.hover = null; live.current.kick() }
  const onLeave = () => { if (!touchPinned.current) clearSelection() }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { clearSelection(); return }
    const direction = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0
    if (direction || e.key === "Home" || e.key === "End") {
      e.preventDefault()
      selectPoint(e.key === "Home" ? 0 : e.key === "End" ? series.length - 1 : selectedPoint + direction)
    }
  }
  const tint = (() => {
    const a = hslOf(accent), b = hslOf(BASE_ACCENT)
    if (!a || !b) return undefined
    let d = a[0] - b[0]
    if (d > 180) d -= 360
    if (d < -180) d += 360
    const k = b[1] > 0 ? a[1] / b[1] : 1
    return Math.abs(d) < 0.5 && Math.abs(k - 1) < 0.02 ? undefined : `hue-rotate(${d.toFixed(1)}deg) saturate(${k.toFixed(3)})`
  })()
  const px = (n: number) => `${(n * u).toFixed(3)}px`
  const textBase: React.CSSProperties = { position: "absolute", whiteSpace: "nowrap", fontFamily: font, fontStretch: "110%", fontWeight: 300, margin: 0, lineHeight: 1 }
  const finalDigits = value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
  const cardEl = <div ref={cardRef} data-peak-chart="" style={{ position: "relative", width, height: width * HN, borderRadius: px(CR), flex: "none", fontFamily: font, color: "#ffffff", textShadow: "none", backgroundColor: "#191919", userSelect: "none", WebkitUserSelect: "none" }}>
    <canvas ref={canvasRef} aria-hidden="true" style={{ position: "absolute", pointerEvents: "none", filter: tint }} />
    <div data-part="interaction" tabIndex={0} role="slider" aria-label={`${title}: explore graph points`}
      aria-describedby={hintId} aria-valuemin={0} aria-valuemax={Math.max(0, series.length - 1)} aria-valuenow={Math.min(selectedPoint, series.length - 1)}
      aria-valuetext={`${pointLabels?.[selectedPoint] ?? `Point ${selectedPoint + 1}`}: ${formatValue ? formatValue(series[selectedPoint] ?? series[0]) : `${series[selectedPoint] ?? series[0]}${valueSuffix}`}`}
      onPointerMove={onMove} onPointerDown={(e) => { onMove(e); touchPinned.current = e.pointerType === "touch" }}
      onPointerLeave={onLeave} onPointerCancel={clearSelection} onFocus={() => selectPoint(selectedPoint)} onBlur={clearSelection} onKeyDown={onKey}
      style={{ position: "absolute", left: 0, top: px(96), width: "100%", height: px(330), borderRadius: px(18), touchAction: "pan-y", cursor: "crosshair", outlineOffset: -4 }} />
    <p id={hintId} style={{ ...textBase, left: px(45.6), top: px(85), fontSize: px(15), color: "#c7c7c7", pointerEvents: "none" }}>Hover or tap to explore<span className="sr-only">. Keyboard: use arrow keys to select a point.</span></p>
    <p data-part="updated" style={{ ...textBase, left: px(45.6), top: px(43.6), fontSize: px(18.6), fontStretch: "107.7%", fontWeight: 400, color: "#c7c7c7" }}>{updatedText}</p>
    {periods.length > 0 && <>
      <button ref={pillRef} type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={`Period: ${current}`} onClick={() => setOpen((o) => !o)} style={{ position: "absolute", right: px(46), top: px(35), height: px(37), borderRadius: px(18.5), border: 0, padding: `0 ${px(19.8)}`, display: "flex", alignItems: "center", gap: px(7), background: "rgba(255,255,255,0.13)", cursor: "pointer", color: "#d5d5d5", fontFamily: font, fontSize: px(17.2) }}>
        <span data-part="period">{current}</span><svg viewBox="0 0 12 7" width={12 * u} height={7 * u} aria-hidden="true"><path d="M0.8 0.8 L6 6 L11.2 0.8" fill="none" stroke="currentColor" strokeWidth="1.25" /></svg>
      </button>
      <div ref={menuRef} role="listbox" aria-label="Period" hidden={!open} style={{ position: "absolute", right: px(46), top: px(80), minWidth: px(150), padding: px(6), borderRadius: px(16), zIndex: 3, background: "rgba(25,25,25,0.95)", border: "1px solid rgba(255,255,255,0.12)", boxShadow: "0 18px 40px -12px rgba(0,0,0,0.6)", backdropFilter: "blur(18px)" }}>
        {periods.map((p) => <button key={p} type="button" role="option" aria-selected={p === current} onClick={() => choose(p)} style={{ display: "block", width: "100%", padding: `${px(10)} ${px(12)}`, border: 0, borderRadius: px(10), background: p === current ? "rgba(255,255,255,0.09)" : "transparent", cursor: "pointer", color: "#f8f8f8", fontFamily: font, fontSize: px(15.5), textAlign: "left" }}>{p}</button>)}
      </div>
    </>}
    <div ref={readRef} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, opacity: 0, pointerEvents: "none", zIndex: 2, display: "flex", alignItems: "baseline", gap: px(7), padding: `${px(7)} ${px(11)}`, borderRadius: px(11), background: "rgba(25,25,25,0.95)", border: "1px solid rgba(190,242,100,0.18)", whiteSpace: "nowrap", fontFamily: font }}>
      <span ref={readValRef} style={{ fontSize: px(16), fontWeight: 600, color: "#ffffff" }} /><span ref={readLabRef} style={{ fontSize: px(12.5), color: "#c7c7c7" }} />
    </div>
    {plotLabel && <p style={{ ...textBase, top: px(chartType === "line" ? 355 : 390), left: px(40), right: px(40), whiteSpace: "normal", textAlign: "center", lineHeight: 1.4, fontSize: px(16), color: "#c7c7c7" }}>{plotLabel}</p>}
    <p data-part="title" style={{ ...textBase, left: px(30), right: px(30), textAlign: "center", top: px(441.4), fontSize: px(20.2), fontWeight: 300, color: "#ffffff" }}>{title}</p>
    <span className="sr-only">{finalDigits}{valueSuffix}</span>
    <div ref={numRef} aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: px(469), display: "flex", justifyContent: "center", opacity: 0 }}>
      <div data-part="value" style={{ position: "relative", fontFamily: font, fontWeight: 700, color: "#a3e635", fontSize: px(89.2), lineHeight: 1, letterSpacing: px(-0.5), whiteSpace: "nowrap", marginLeft: px(-8.5) }}>
        <span style={{ position: "relative", display: "inline-block", fontVariantNumeric: "tabular-nums", fontStretch: "106%" }}><span style={{ visibility: "hidden" }}>{finalDigits}</span><span ref={digitsRef} style={{ position: "absolute", right: 0, top: 0 }}>{finalDigits}</span></span>
        <span data-part="suffix" style={{ display: "inline-block", fontStretch: "76%", marginLeft: px(1.5), marginRight: px(-4), transform: "scaleX(0.93)", transformOrigin: "0 50%" }}>{valueSuffix}</span>
        {trend !== "none" && <svg ref={arrowRef} viewBox="0 0 8 8" aria-hidden="true" style={{ position: "absolute", left: "100%", marginLeft: px(5.5), top: px(16.4), width: px(7), height: px(7), overflow: "visible", transformOrigin: "0% 100%", opacity: 0, rotate: trend === "down" ? "90deg" : undefined }}><path d="M0.6 7.4 L7.2 0.8 M2 0.6 L7.4 0.6 L7.4 6" fill="none" stroke={trend === "down" ? "#f08a8a" : "#93cfa2"} strokeWidth={1.1} /></svg>}
      </div>
    </div>
    <p data-part="caption" style={{ ...textBase, left: px(38), right: px(38), whiteSpace: "normal", textAlign: "center", top: px(560.9), fontSize: px(17), lineHeight: 1.5, fontWeight: 300, color: "#ffffff" }}>{caption}</p>
  </div>
  return <div ref={rootRef} className={className} style={backdrop ? { position: "relative", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", backgroundColor: BACKDROP, backgroundImage: grain ? `url(${grain})` : undefined, backgroundSize: "160px 160px", ...style } : { display: "inline-block", ...style }}>{cardEl}</div>
}
export default PeakChart
