import { useEffect, useRef } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { ParticleDrift } from "@/components/ui/particle-drift";

/**
 * Spaceship opening: scrolling scrubs an astronaut out through two airlock hatches, then the hatch widens into the particle field.
 * Adapted from https://21st.dev/@yura/components/airlock-spaceship-hero (video and poster are the author's).
 * The original pins the body and captures the wheel; this uses a sticky track like the rest of the site,
 * so the nav, anchor links and the scrollbar keep working.
 */
const CDN = "https://cdn.jsdelivr.net/gh/yuraoak/airlock-hero-assets@main";
const VIDEO = `${CDN}/iss-hero-1080p.mp4`;
const POSTER = `${CDN}/iss-hero-poster.jpg`;
/** Share of the scroll spent on the film; the rest is the hand-off to the clouds. */
const FILM = 0.76;

function Title({ p, range, children }: { p: MotionValue<number>; range: [number, number, number, number]; children: string }) {
  const opacity = useTransform(p, range, [0, 1, 1, 0]);
  const y = useTransform(p, range, [24, 0, 0, -24]);
  const filter = useTransform(opacity, (o) => `blur(${(1 - o) * 10}px)`);
  return (
    <motion.p style={{ opacity, y, filter }} className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center font-display text-[11vw] font-bold uppercase leading-[0.95] tracking-tight text-white [text-shadow:0_4px_30px_rgba(0,0,0,0.75)] md:text-[min(7vw,6rem)]">
      {children}
    </motion.p>
  );
}

export function Airlock() {
  const reduce = !!useReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.35 });

  /* seek to the scroll position; while a seek is running, the latest target waits for "seeked" */
  const seek = () => {
    const v = video.current;
    if (!v || !v.duration || v.seeking || reduce) return;
    const t = Math.min(1, Math.max(0, p.get() / FILM)) * (v.duration - 0.04);
    if (Math.abs(v.currentTime - t) > 0.02) v.currentTime = t;
  };
  useMotionValueEvent(p, "change", seek);
  useEffect(seek); // eslint-disable-line react-hooks/exhaustive-deps

  const zoom = useTransform(p, [0, FILM], [1, 1.06]);
  const first = useTransform(p, [0, 0.14, 0.22], [1, 1, 0]);
  const firstBlur = useTransform(first, (o) => `blur(${(1 - o) * 10}px)`);
  const hint = useTransform(p, [0, 0.04], [1, 0]);
  const sky = useTransform(p, [FILM, 0.94], ["circle(0% at 50% 50%)", "circle(75% at 50% 50%)"]);
  const nameOpacity = useTransform(p, [0.86, 0.94], [0, 1]);
  const nameY = useTransform(p, [0.86, 0.94], [24, 0]);

  const heading = "pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center font-display font-bold uppercase leading-[0.95] tracking-tight";

  return (
    <section id="airlock" aria-label="Opening: through the airlock" className="relative scroll-mt-[-80px] bg-[#000000]">
      <div ref={track} className={reduce ? "relative h-screen" : "relative h-[520vh]"}>
        <div className={`${reduce ? "relative" : "sticky top-0"} h-screen w-full overflow-hidden`}>
          <motion.video ref={video} src={reduce ? undefined : VIDEO} poster={reduce ? POSTER : undefined} muted playsInline preload="auto" aria-hidden
            onLoadedData={seek} onSeeked={seek} style={{ scale: reduce ? 1 : zoom }} className="absolute inset-0 h-full w-full object-cover" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_44%_at_50%_50%,rgba(0,0,0,0.55),transparent_72%)]" />

          <motion.h2 style={reduce ? undefined : { opacity: first, filter: firstBlur }} className={`${heading} text-[11vw] text-white [text-shadow:0_4px_30px_rgba(0,0,0,0.75)] md:text-[min(7vw,6rem)]`}>
            The one and only
          </motion.h2>

          {!reduce && (
            <>
              <Title p={p} range={[0.26, 0.32, 0.43, 0.49]}>Built for the long night</Title>
              <Title p={p} range={[0.53, 0.59, 0.68, 0.74]}>Going where it's quiet</Title>

              <motion.div aria-hidden style={{ clipPath: sky }} className="absolute inset-0 bg-[#000000]">
                <ParticleDrift />
              </motion.div>
              <motion.div style={{ opacity: nameOpacity, y: nameY }} className={`${heading} text-cream`}>
                <span className="text-[15vw] md:text-[min(12vw,11rem)]">CryoCore</span>
                <span className="mt-3 text-xs tracking-[0.4em] md:text-sm">Lunar Systems</span>
              </motion.div>

              <motion.p style={{ opacity: hint }} className="pointer-events-none absolute inset-x-0 bottom-8 text-center font-display text-[11px] font-semibold uppercase tracking-[0.3em] text-white/80">
                Scroll ↓
              </motion.p>
            </>
          )}
          <a href="#home" className="font-display absolute bottom-6 right-6 rounded-full border border-white/40 bg-navy/60 px-5 py-2 text-[11px] uppercase tracking-[0.25em] text-white backdrop-blur-sm transition hover:bg-navy">
            Skip intro
          </a>
        </div>
      </div>
    </section>
  );
}
