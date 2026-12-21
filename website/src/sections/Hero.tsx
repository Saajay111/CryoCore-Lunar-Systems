import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { HardwareCallout, onTrack, type Track } from "@/components/ui/hardware-callout";
import { Marquee } from "@/components/ui/marquee";
import { useActiveSection } from "@/lib/use-active-section";

const base = import.meta.env.BASE_URL;
const FRAMES = 82;
const SRC_W = 1600;
const SRC_H = 900;
const frameUrl = (i: number) => `${base}frames/f_${String(i + 1).padStart(3, "0")}.webp`;

const ticker = ["Self-burrowing pod", "Dual counter-rotating augers", "Regolith as thermal shield", "30 cm target depth", "Solar surface station", "Tethered link", "Conrad Challenge · Innovation Stage"];
const nav: [string, string][] = [["The Challenge", "#challenge"], ["CryoCore", "#cryocore"], ["Engineering", "#engineering"], ["Applications", "#applications"]];

/**
 * Part notes, anchored in source-frame coordinates (0–1) of the fully exploded frame.
 * Descriptions say what each part is intended to do; the concept has not been validated.
 */
/** `from`: frame at which the part is visible enough to label; `track`: where it is from then on. */
type Part = { label: string; note: string; side: "l" | "r"; from: number; track: Track };
const parts: Part[] = [
  { label: "Tether port", note: "Brass elbow that leads the cable up to the surface.", side: "r", from: 10, track: [[1, 0.52, 0.208], [27, 0.52, 0.217], [40, 0.52, 0.157], [52, 0.53, 0.08], [62, 0.535, 0.075]] },
  { label: "Top cap", note: "Closes the pod and carries the top fittings.", side: "l", from: 16, track: [[1, 0.445, 0.303], [27, 0.445, 0.312], [40, 0.445, 0.252], [52, 0.445, 0.175], [62, 0.445, 0.17]] },
  { label: "Upper ball bearing", note: "Intended to let the drive stack turn with less friction.", side: "r", from: 58, track: [[62, 0.5, 0.257]] },
  { label: "Support plate", note: "Three-post mount that holds the drive in place.", side: "l", from: 60, track: [[62, 0.44, 0.31]] },
  { label: "Drive gear", note: "Passes the motor's torque along the drive line.", side: "r", from: 62, track: [[62, 0.525, 0.4]] },
  { label: "Gearmotor", note: "Geared electric motor that powers the burrowing.", side: "l", from: 64, track: [[62, 0.45, 0.445], [72, 0.45, 0.45]] },
  { label: "Motor leads", note: "Red and black wires that supply power.", side: "l", from: 66, track: [[62, 0.4, 0.46], [72, 0.385, 0.49]] },
  { label: "Seal ring", note: "O-ring intended to keep grit out of the canister.", side: "r", from: 70, track: [[72, 0.545, 0.525]] },
  { label: "Shell panel", note: "Ribbed outer wall that faces the regolith.", side: "r", from: 30, track: [[27, 0.575, 0.55], [40, 0.575, 0.48], [52, 0.58, 0.41], [62, 0.645, 0.42], [72, 0.66, 0.5], [82, 0.66, 0.6]] },
  { label: "Inner canister", note: "Enclosure for the equipment being protected.", side: "l", from: 44, track: [[44, 0.47, 0.68], [52, 0.47, 0.63], [62, 0.47, 0.62]] },
  { label: "Base ring", note: "Joins the shell to the drill end.", side: "r", from: 38, track: [[40, 0.55, 0.72], [52, 0.555, 0.725]] },
  { label: "Screws & nuts", note: "Small hardware that holds the assembly together.", side: "l", from: 40, track: [[40, 0.4, 0.71], [52, 0.355, 0.735], [82, 0.355, 0.745]] },
  { label: "Auger", note: "Spiral drill intended to pull the pod into the soil.", side: "r", from: 4, track: [[1, 0.51, 0.855], [52, 0.515, 0.865], [82, 0.52, 0.865]] },
];
/** Scroll positions: frames play, parts are annotated one by one, then the closing call to action. */
const EXPLODE: [number, number] = [0.11, 0.64];
const NOTES = { from: 0.65, to: 0.84, out: 0.93 };
const frameT = (p: number) => Math.min(1, Math.max(0, (p - EXPLODE[0]) / (EXPLODE[1] - EXPLODE[0])));

/** How a source frame is placed in a w×h viewport: keeps the whole product visible. */
function fit(w: number, h: number) {
  if (w / h >= 1) {
    const s = Math.max((h * 0.88) / SRC_H, (w * 0.8) / SRC_W);
    return { s, ox: (w - SRC_W * s) / 2, oy: h * 0.53 - (SRC_H * s) / 2 };
  }
  const s = Math.max(w / (SRC_W * 0.5), (h * 0.4) / SRC_H);
  return { s, ox: (w - SRC_W * s) / 2, oy: h * 0.42 - (SRC_H * s) / 2 };
}

function useViewport() {
  const [v, setV] = useState({ w: 1280, h: 800 });
  useEffect(() => {
    const f = () => setV({ w: window.innerWidth, h: window.innerHeight });
    f();
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  return v;
}

/** Preloads the frame sequence; reports progress. */
function useFrames() {
  const frames = useRef<HTMLImageElement[]>([]);
  const [loaded, setLoaded] = useState(0);
  useEffect(() => {
    let cancelled = false;
    let n = 0;
    frames.current = Array.from({ length: FRAMES }, (_, i) => {
      const img = new Image();
      img.decoding = "async";
      img.src = frameUrl(i);
      const done = () => { if (!cancelled) setLoaded(++n); };
      img.onload = done;
      img.onerror = done;
      return img;
    });
    return () => { cancelled = true; };
  }, []);
  return { frames, loaded };
}

function Fade({ p, range, children, className = "" }: { p: MotionValue<number>; range: [number, number, number, number]; children: ReactNode; className?: string }) {
  const opacity = useTransform(p, range, [0, 1, 1, 0]);
  const y = useTransform(p, range, [24, 0, 0, -24]);
  return <motion.div style={{ opacity, y }} className={`pointer-events-none absolute ${className}`}>{children}</motion.div>;
}

export function Hero() {
  const track = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { w, h } = useViewport();
  const mobile = w < 768;
  const { frames, loaded } = useFrames();
  const activeSection = useActiveSection(["challenge", "cryocore", "engineering", "applications"]);
  const ready = loaded >= FRAMES;
  const lastDrawn = useRef(-1);

  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 160, damping: 30, mass: 0.35 });

  /* ---- draw the frame that matches scroll position ---- */
  const draw = (progress: number) => {
    const c = canvas.current;
    if (!c) return;
    const t = frameT(progress);
    const idx = Math.min(FRAMES - 1, Math.max(0, Math.round(t * (FRAMES - 1))));
    const img = frames.current[idx] ?? frames.current[0];
    if (!img || !img.complete || !img.naturalWidth) return;
    if (idx === lastDrawn.current && c.dataset.sized === `${w}x${h}`) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (c.dataset.sized !== `${w}x${h}`) {
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      c.dataset.sized = `${w}x${h}`;
    }
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const f = fit(c.width, c.height);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(img, f.ox, f.oy, SRC_W * f.s, SRC_H * f.s);
    lastDrawn.current = idx;
  };
  useMotionValueEvent(p, "change", draw);
  useEffect(() => { lastDrawn.current = -1; draw(p.get()); }, [ready, w, h]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (loaded >= 1) { lastDrawn.current = -1; draw(p.get()); } }, [loaded >= 1]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---- the product grows out of the headline, then breaks apart ---- */
  const { s: sc, ox, oy } = fit(w, h);
  const originY = oy + 0.55 * SRC_H * sc; // centre of the assembled pod
  const podScale = useTransform(p, [0, 0.18], [mobile ? 0.68 : 0.7, 1]);
  // The product sinks as it grows; the shared sky continues through the control box.
  const podY = useTransform(p, [0, 0.4, 0.62], [-h * 0.1, -h * 0.02, h * 0.008]);
  const leftX = useTransform(p, [0, 0.1], [0, -w * 0.6]);
  const rightX = useTransform(p, [0, 0.1], [0, w * 0.6]);
  const titleOpacity = useTransform(p, [0.03, 0.1], [1, 0]);
  const scrim = useTransform(p, [0.08, 0.14], [0, 1]); // phones only: keeps captions readable over the product
  const hint = useTransform(p, [0, 0.03], [1, 0]);
  const notesOpacity = useTransform(p, [NOTES.out, NOTES.out + 0.025], [1, 0]);
  const barScale = useTransform(p, [0, 1], [0, 1]);
  const counter = useTransform(p, (v) => String(Math.round(frameT(v) * (FRAMES - 1)) + 1).padStart(3, "0"));

  const place = (c: Part, v: number) => {
    const at = onTrack(c.track, frameNo(v)), zoom = podScale.get();
    return { x: w / 2 + (ox + at.x * SRC_W * sc - w / 2) * zoom, y: originY + (oy + at.y * SRC_H * sc - originY) * zoom };
  };

  return (
    <section id="home" className="relative text-navy">
      <div ref={track} className="relative h-[950vh]">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          {/* header */}
          <header className="absolute inset-x-0 top-0 z-40 flex items-center justify-between px-5 py-5 md:px-10">
            <a href="#home" className="font-display flex items-center gap-2.5 text-lg font-bold" aria-label="CryoCore Lunar Systems home">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#ffffff] shadow-[0_4px_14px_rgba(25,25,25,0.25)]"><img src={`${base}logos/mark.svg`} alt="" className="h-9 w-9" /></span> CryoCore
            </a>
            <nav className="hidden items-center gap-1 rounded-full bg-white/25 p-1 text-sm font-medium ring-1 ring-inset ring-white/50 backdrop-blur-md md:flex" aria-label="Main navigation">
              {nav.map(([n, l]) => {
                const on = activeSection === l.slice(1);
                return (
                  <a key={l} href={l} aria-current={on ? "true" : undefined} className={`relative rounded-full px-4 py-1.5 transition-colors duration-300 ${on ? "text-cream" : "text-navy hover:bg-white/30"}`}>
                    {on && <motion.span layoutId="hero-nav-active" transition={{ type: "spring", stiffness: 380, damping: 32 }} className="absolute inset-0 rounded-full bg-navy" />}
                    <span className="relative">{n}</span>
                  </a>
                );
              })}
            </nav>
            <a href="#team" className="rounded-full bg-navy px-4 py-2 text-xs font-semibold text-lemon transition hover:bg-panel">Our Team ↗</a>
          </header>

          {/* poster headline, sitting behind the product */}
          <motion.div style={{ opacity: titleOpacity }} className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center whitespace-nowrap text-center font-display font-bold leading-[0.9] tracking-tighter">
            <motion.span style={{ x: leftX }} className="block text-[20vw] text-lemon [text-shadow:0_4px_28px_rgba(25,25,25,0.35)] md:text-[min(17vw,30vh)]">THE NEXT</motion.span>
            <span className="block h-[17vh] md:h-[8vh]" />
            <motion.span style={{ x: rightX }} className="block text-[12.4vw] text-navy md:text-[min(11.6vw,21vh)]">GOES BENEATH.</motion.span>
          </motion.div>

          <motion.p style={{ opacity: titleOpacity }} className="pointer-events-none absolute inset-x-0 top-[5.5rem] z-30 text-center font-display text-[10px] font-semibold uppercase tracking-[0.3em] md:text-xs">
            Lunar systems · Innovation in progress
          </motion.p>

          {/* the product itself: transparent frames drawn straight onto the page */}
          <motion.div style={{ scale: podScale, y: podY, transformOrigin: `50% ${originY}px` }} className="pointer-events-none absolute inset-0 z-20">
            <div aria-hidden className="absolute -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(25,25,25,0.38),transparent)]"
              style={{ left: ox + 0.5 * SRC_W * sc, top: oy + 0.955 * SRC_H * sc, width: 0.2 * SRC_W * sc, height: 0.05 * SRC_H * sc }} />
            <canvas ref={canvas} className="relative h-full w-full" aria-label="Scroll-driven animation of the CryoCore pod breaking apart into its components" role="img" />
          </motion.div>

          {/* chapter captions */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[60%]">
            <motion.div style={{ opacity: scrim }} className="absolute inset-x-0 bottom-0 h-[70%] bg-gradient-to-t from-[#000000] via-[#000000]/60 to-transparent md:hidden" />
            <Fade p={p} range={[0.1, 0.14, 0.23, 0.27]} className="bottom-10 left-6 max-w-md pr-6 md:bottom-16 md:left-14 md:pr-0">
              <p className="font-display mb-3 text-[11px] font-semibold uppercase tracking-[0.3em]">01 / Assembled</p>
              <h1 className="font-display text-[8.5vw] font-bold leading-[0.98] tracking-tight md:text-5xl">One compact pod.</h1>
              <p className="mt-4 max-w-sm text-sm font-medium md:text-base">CryoCore (CC-01) is a proposed self-burrowing lunar pod designed to explore how the Moon's own soil could help protect critical technology.</p>
            </Fade>
            <Fade p={p} range={[0.29, 0.33, 0.43, 0.47]} className="max-md:hidden bottom-10 left-6 max-w-md pr-6 md:bottom-16 md:left-14 md:pr-0">
              <p className="font-display mb-3 text-[11px] font-semibold uppercase tracking-[0.3em]">02 / Coming apart</p>
              <h2 className="font-display text-[8.5vw] font-bold leading-[0.98] tracking-tight md:text-5xl">A few essential parts.</h2>
              <p className="mt-4 max-w-sm text-sm font-medium md:text-base">Keep scrolling as the shell opens up and every component separates.</p>
            </Fade>
            <Fade p={p} range={[0.49, 0.53, 0.61, 0.645]} className="max-md:hidden bottom-10 left-6 max-w-sm md:bottom-16 md:left-14">
              <p className="font-display mb-3 text-[11px] font-semibold uppercase tracking-[0.3em]">03 / Laid bare</p>
              <h2 className="font-display text-[8.5vw] font-bold leading-[0.98] tracking-tight md:text-5xl">Every component, in view.</h2>
            </Fade>
            <Fade p={p} range={[0.945, 0.975, 1.2, 1.3]} className="bottom-10 left-6 max-w-md md:bottom-16 md:left-14">
              <h2 className="font-display text-[8vw] font-bold leading-[1] tracking-tight md:text-5xl">The drill is only half the story.</h2>
              <div className="pointer-events-auto mt-5 flex flex-wrap items-center gap-5">
                <a href="#control-story" className="rounded-full bg-lemon px-6 py-3 text-sm font-bold text-navy transition hover:bg-lemon-light">Continue the story ↓</a>
                <a href="#cryocore" className="text-sm font-semibold underline-offset-4 hover:underline">Discover CryoCore ↗</a>
              </div>
            </Fade>
          </div>

          {/* annotated exploded view */}
          <motion.div style={{ y: podY, opacity: notesOpacity }} className="pointer-events-none absolute inset-0 z-30">
            {mobile
              ? <PartCarousel p={p} place={place} />
              : (["l", "r"] as const).map((side) => {
                  const column = parts.filter((c) => c.side === side);
                  // the left column stays above the chapter captions
                  const room = side === "l" ? h - 390 : h - 150;
                  return column.map((c, row) => (
                    <HardwareCallout key={c.label} p={p} c={c} at={noteStart(c)} place={(v) => place(c, v)} w={w}
                      labelY={104 + (row + 0.5) * (room / column.length)} />
                  ));
                })}
          </motion.div>

          {/* spec card + progress rail */}
          <Fade p={p} range={[0.945, 0.975, 1.2, 1.3]} className="z-30 right-6 top-24 hidden w-64 md:right-10 md:block">
            <p className="font-display border-b-2 border-navy pb-2 text-[10px] font-semibold uppercase tracking-[0.25em]">CC-01 · concept envelope</p>
            {[["Pod length", "280 mm"], ["Pod diameter", "80 mm"], ["Target depth", "300 mm"]].map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between border-b border-navy/30 py-2.5 text-sm font-medium">
                <span>{k}</span><span className="font-display font-bold">{v}</span>
              </div>
            ))}
            <p className="font-display mt-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em]"><span className="h-2 w-2 rounded-full bg-lemon ring-1 ring-navy" />Preliminary · not verified</p>
          </Fade>

          <motion.p style={{ opacity: hint }} className="font-display absolute inset-x-0 bottom-6 z-30 text-center text-[11px] font-semibold uppercase tracking-[0.3em]">
            Scroll to expand ↓
          </motion.p>
          <div className="pointer-events-none absolute bottom-5 right-6 z-30 hidden items-center gap-3 md:flex">
            <span className="font-display text-[10px] font-semibold tracking-[0.25em] text-navy/80">CC-01 / FRAME <motion.span>{counter}</motion.span> / {FRAMES}</span>
            <div className="h-0.5 w-28 bg-navy/20"><motion.div style={{ scaleX: barScale }} className="h-0.5 origin-left bg-navy" /></div>
          </div>

          {!ready && (
            <div className="absolute inset-x-0 bottom-1 z-50 text-center font-display text-[10px] tracking-[0.3em] text-navy/70">
              LOADING SEQUENCE {Math.round((loaded / FRAMES) * 100)}%
            </div>
          )}
        </div>
      </div>


    </section>
  );
}

const noteStart = (c: Part) => EXPLODE[0] + ((c.from - 1) / (FRAMES - 1)) * (EXPLODE[1] - EXPLODE[0]);
/** The frame on screen at a scroll position (the same rounding the canvas uses). */
const frameNo = (p: number) => Math.round(frameT(p) * (FRAMES - 1)) + 1;

/** Phones have no margins to spare: one part at a time, named in a card under the product. */
function PartCarousel({ p, place }: { p: MotionValue<number>; place: (c: Part, v: number) => { x: number; y: number } }) {
  // while separating: the part that has just appeared; afterwards: a tour of all of them
  const index = (v: number) => {
    if (v >= NOTES.from) return Math.min(parts.length - 1, Math.floor(((v - NOTES.from) / (NOTES.out - NOTES.from)) * parts.length));
    if (v < 0.27) return -1;
    return parts.reduce((best, c, n) => (noteStart(c) <= v && (best < 0 || c.from >= parts[best].from) ? n : best), -1);
  };
  const [i, setI] = useState(() => index(p.get()));
  const [, setFrame] = useState(0);
  useMotionValueEvent(p, "change", (v) => { setI(index(v)); setFrame(frameNo(v)); });
  if (i < 0) return null;
  const c = parts[i], { x, y } = place(c, p.get());
  return (
    <>
      <span aria-hidden className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-navy bg-lemon" style={{ left: x, top: y }} />
      <div className="absolute inset-x-4 bottom-10 rounded-2xl bg-white/90 px-4 py-3 shadow-[0_8px_28px_rgba(25,25,25,0.22)]">
        <p className="font-display text-[10px] font-semibold tracking-[0.25em] text-navy/60">PART {i + 1} / {parts.length}</p>
        <p className="font-display mt-1 text-lg font-bold text-navy">{c.label}</p>
        <p className="mt-1 text-sm font-medium text-navy/80">{c.note}</p>
      </div>
    </>
  );
}

/** The ticker follows both hardware chapters so it does not interrupt their handoff. */
export function HardwareTicker() {
  return (
      <div className="glow-edge glow-edge-soft relative overflow-hidden border-y border-white/10 bg-[#0a0a0a] py-3">
        <Marquee pauseOnHover className="[--duration:40s]">
          {ticker.map((t) => (
            <span key={t} className="font-display flex items-center gap-4 px-4 text-xs uppercase tracking-[0.25em] text-cream">
              <span className="text-glacier">✦</span> {t}
            </span>
          ))}
        </Marquee>
      </div>
  );
}
