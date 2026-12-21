import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { HardwareCallout, onTrack, type Track } from "@/components/ui/hardware-callout";
import { Eyebrow } from "./shared";

const base = import.meta.env.BASE_URL;
const FRAME_COUNT = 96;
const VIEW = { w: 1280, h: 720 };
const NOTES = { from: 0.52, to: 0.86, out: 0.94 };
const frameUrl = (i: number) => `${base}controller/frames/f_${String(i + 1).padStart(3, "0")}.webp`;
const frameAt = (p: number) => Math.round(Math.min(1, Math.max(0, (p - 0.06) / 0.43)) * (FRAME_COUNT - 1));

type Part = { label: string; note: string; side: "l" | "r"; from: number; track: Track };
// Tracks are measured on the video frames, in VIEW coordinates. `from` is the frame where the part comes into view.
const parts: Part[] = [
  { label: "Lid & fasteners", note: "The slotted lid closes the printed box; M3 screws and nuts hold it in place.", side: "r", from: 30, track: [[1, 830, 296], [42, 800, 288], [56, 800, 216], [68, 808, 173], [96, 820, 170]] },
  { label: "Motor driver", note: "The DRV8871 board controls electrical power to the drill motor.", side: "l", from: 52, track: [[56, 576, 349], [68, 589, 307], [80, 580, 320]] },
  { label: "ESP32 controller", note: "The control board coordinates the prototype's motor and sensor readings.", side: "r", from: 56, track: [[56, 800, 384], [80, 808, 381], [96, 820, 380]] },
  { label: "Current sensor", note: "The INA219 board measures current and voltage to help monitor power use during tests.", side: "l", from: 60, track: [[56, 450, 408], [68, 472, 419], [80, 480, 424], [96, 500, 420]] },
  { label: "Power connection", note: "An external 12 V supply powers the bench prototype through a barrel connector.", side: "l", from: 64, track: [[56, 300, 371], [68, 300, 470], [80, 340, 515]] },
  { label: "Cables to the prototype", note: "Wiring links the control box to the pod and temperature probes used in testing.", side: "r", from: 68, track: [[56, 1104, 413], [68, 1088, 470], [80, 1080, 505]] },
  { label: "Printed enclosure", note: "The box keeps the surface electronics together, with openings for power, USB and sensor cables.", side: "l", from: 40, track: [[1, 610, 560], [42, 620, 570], [56, 624, 600], [68, 624, 608], [80, 650, 620]] },
];
const noteStart = (part: Part) => 0.06 + ((part.from - 1) / (FRAME_COUNT - 1)) * 0.43;

/** A second chapter of the hardware story, immediately following the drill. */
export function Controller() {
  const reduce = !!useReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const images = useRef<HTMLImageElement[]>([]);
  const lastDrawn = useRef(-1);
  const [loadError, setLoadError] = useState(false);
  const [ready, setReady] = useState(false);
  const [painted, setPainted] = useState(false);
  const [size, setSize] = useState({ w: 0, h: 0 });

  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 160, damping: 30, mass: 0.35 });
  const introOpacity = useTransform(p, [0.12, 0.2], [1, 0]);
  const openingOpacity = useTransform(p, [0.22, 0.27, 0.42, 0.49], [0, 1, 1, 0]);
  const notesOpacity = useTransform(p, [NOTES.out, 0.97], [1, 0]);
  const outroOpacity = useTransform(p, [0.96, 0.99], [0, 1]);
  const outroEvents = useTransform(p, (v) => v >= 0.96 ? "auto" : "none");
  const counter = useTransform(p, (v) => String(frameAt(v) + 1).padStart(3, "0"));
  const barScale = useTransform(p, [0, 1], [0, 1]);

  // Start several screens before the handoff. Limit concurrent decodes to avoid
  // a burst of 96 image decodes while the drill animation is still running.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let cancelled = false;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      images.current = Array.from({ length: FRAME_COUNT }, () => new Image());
      const order = [0, FRAME_COUNT - 1, ...Array.from({ length: FRAME_COUNT - 2 }, (_, i) => i + 1)];
      let next = 0;
      const worker = async () => {
        while (!cancelled && next < order.length) {
          const index = order[next++];
          const image = images.current[index];
          image.decoding = "async";
          image.src = frameUrl(index);
          await image.decode();
        }
      };
      Promise.all(Array.from({ length: 6 }, worker)).then(
        () => { if (!cancelled) setReady(true); },
        () => { if (!cancelled) setLoadError(true); },
      );
    }, { rootMargin: "400% 0px" });
    io.observe(el);
    return () => { cancelled = true; io.disconnect(); };
  }, []);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const mobile = size.w < 768;
  const scale = Math.min((size.w * (mobile ? 1 : 0.64)) / VIEW.w, (size.h * (mobile ? 0.5 : 0.8)) / VIEW.h);
  const ox = (size.w - VIEW.w * scale) / 2;
  const oy = size.h * (mobile ? 0.56 : 0.52) - (VIEW.h / 2) * scale;

  const place = (part: Part, v: number) => {
    const at = onTrack(part.track, frameAt(v) + 1);
    return { x: ox + at.x * scale, y: oy + at.y * scale };
  };

  const render = (v: number) => {
    const c = canvas.current;
    if (!c || !size.w) return;
    const idx = reduce ? FRAME_COUNT - 1 : frameAt(v);
    const image = images.current[idx];
    // Retain the last painted frame if a rapid scroll reaches an undecoded one.
    if (!image?.complete || !image.naturalWidth) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(size.w * dpr), h = Math.round(size.h * dpr);
    const changed = c.width !== w || c.height !== h;
    if (idx === lastDrawn.current && !changed) return;
    if (changed) { c.width = w; c.height = h; }
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, ox * dpr, oy * dpr);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(image, 0, 0, VIEW.w, VIEW.h);
    lastDrawn.current = idx;
    if (!painted) setPainted(true);
  };
  useMotionValueEvent(p, "change", render);
  useEffect(() => {
    lastDrawn.current = -1;
    render(p.get());
  }, [ready, size, reduce]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section id="controller" className="relative scroll-mt-0 text-navy" aria-labelledby="controller-title">
      <div ref={track} className={reduce ? "relative" : "relative h-[720vh]"}>
        <div ref={stage} className={`${reduce ? "relative" : "sticky top-0"} h-screen w-full overflow-hidden`}>
          {/* A transparent poster prevents an empty stage on cold loads and deep links. */}
          {!painted && size.w > 0 && <img src={frameUrl(reduce ? FRAME_COUNT - 1 : 0)} alt="" aria-hidden="true" decoding="async"
            className="absolute max-w-none" style={{ left: ox, top: oy, width: VIEW.w * scale, height: VIEW.h * scale }} />}
          <canvas ref={canvas} role="img" aria-label="Scroll to open the drill's control box and explore its electronics, power connections and enclosure" className="absolute inset-0 h-full w-full" />

          <motion.div style={reduce ? undefined : { opacity: introOpacity }} className="pointer-events-none absolute inset-x-6 top-20 md:left-14 md:right-auto md:top-1/2 md:max-w-xs md:-translate-y-1/2">
            <Eyebrow className="mb-4 !text-navy [&>span]:bg-navy">Above the surface</Eyebrow>
            <h2 id="controller-title" className="font-display max-w-sm text-4xl font-bold leading-[0.98] tracking-tight md:text-5xl">The drill's<br />control box.</h2>
            <p className="mt-4 max-w-xs text-sm font-medium leading-relaxed md:text-base">Connected by cable, the control box runs the drill and gathers measurements during prototype tests.</p>
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-navy/70">Prototype test hardware · not a lunar station.</p>
          </motion.div>

          {!reduce && <>
            <motion.div style={{ opacity: openingOpacity }} className="pointer-events-none absolute inset-x-6 top-20 max-w-sm md:top-auto md:bottom-16 md:left-14 md:max-w-xs">
              <p className="font-display text-[11px] font-semibold uppercase tracking-[0.3em]">02 / Inside the control box</p>
              <h3 className="font-display mt-3 text-3xl font-bold leading-tight md:text-4xl">A closer look<br />at what drives it.</h3>
              <p className="mt-3 text-sm font-medium leading-relaxed">The lid lifts and the electronics come into view. Keep scrolling to explore each part.</p>
            </motion.div>
            <motion.div style={{ opacity: notesOpacity }} className="pointer-events-none absolute inset-0">
              {mobile ? <PartCarousel p={p} place={place} />
                : (["l", "r"] as const).map((side) => {
                  const column = parts.filter((part) => part.side === side);
                  // the left column stays above the chapter caption
                  const room = side === "l" ? size.h - 390 : size.h - 190;
                  return column.map((part, row) => <HardwareCallout key={part.label} p={p} c={part} at={noteStart(part)}
                    place={(v) => place(part, v)} w={size.w} labelY={110 + (row + 0.5) * (room / column.length)} />);
                })}
            </motion.div>
            <motion.div style={{ opacity: outroOpacity, pointerEvents: outroEvents }} className="absolute inset-x-6 top-20 max-w-sm md:top-auto md:bottom-16 md:left-14">
              <p className="font-display text-[11px] font-semibold uppercase tracking-[0.3em]">One connected prototype</p>
              <h3 className="font-display mt-3 text-3xl font-bold leading-tight">The drill below.<br />The control box above.</h3>
              <a href="#challenge" className="mt-5 inline-flex rounded-full bg-lemon px-6 py-3 text-sm font-bold text-navy transition hover:bg-lemon-light">Why go beneath the surface? ↓</a>
            </motion.div>
            <div className="pointer-events-none absolute inset-x-6 bottom-5 flex items-center justify-between gap-4 md:left-auto">
              <span className="font-display text-[10px] font-semibold tracking-[0.2em] text-navy/70">CONTROL BOX / <motion.span>{counter}</motion.span> / {FRAME_COUNT}</span>
              <div className="h-0.5 w-20 bg-navy/20 md:w-28"><motion.div style={{ scaleX: barScale }} className="h-0.5 origin-left bg-navy" /></div>
            </div>
          </>}
          {loadError && <p role="status" className="absolute inset-x-6 bottom-12 text-center text-xs">Some animation frames could not load. Reload to try again.</p>}
        </div>
        {reduce && <ol className="mx-auto grid max-w-5xl gap-6 px-6 pb-16 md:grid-cols-2 md:px-10" aria-label="Control box parts">
          {parts.map((part) => <li key={part.label} className="border-t border-navy/25 pt-4"><h3 className="font-display font-bold">{part.label}</h3><p className="mt-2 text-sm leading-relaxed">{part.note}</p></li>)}
        </ol>}
      </div>
    </section>
  );
}

/** Match the drill's mobile treatment: one explanation and one part marker at a time. */
function PartCarousel({ p, place }: { p: MotionValue<number>; place: (part: Part, v: number) => { x: number; y: number } }) {
  // while separating: the part that has just appeared; afterwards: a tour of all of them
  const index = (v: number) => {
    if (v >= NOTES.from) return Math.min(parts.length - 1, Math.floor((v - NOTES.from) / (NOTES.out - NOTES.from) * parts.length));
    return parts.reduce((best, part, n) => (noteStart(part) <= v && (best < 0 || part.from >= parts[best].from) ? n : best), -1);
  };
  const [active, setActive] = useState(() => index(p.get()));
  const [, setFrame] = useState(0);
  useMotionValueEvent(p, "change", (v) => { setActive(index(v)); setFrame(frameAt(v)); });
  if (active < 0) return null;
  const part = parts[active];
  const { x, y } = place(part, p.get());
  return <>
    <span aria-hidden="true" className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-navy bg-lemon" style={{ left: x, top: y }} />
    <div className="absolute inset-x-4 bottom-16 rounded-2xl bg-white/95 px-4 py-4 shadow-[0_8px_28px_rgba(25,25,25,0.18)]">
      <p className="font-display text-[10px] font-semibold tracking-[0.25em] text-navy/60">CONTROL BOX · PART {active + 1} / {parts.length}</p>
      <h3 className="font-display mt-1 text-lg font-bold">{part.label}</h3>
      <p className="mt-1 text-sm font-medium leading-relaxed text-navy/80">{part.note}</p>
    </div>
  </>;
}
