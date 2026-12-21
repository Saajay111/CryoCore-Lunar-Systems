import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useReducedMotion, type MotionValue } from "motion/react";
import { Camera } from "lucide-react";

type Member = { name: string; initials: string; role: string; grade: string; owns: string[]; hue: string; photo?: string; video?: string };

const photo = (f: string) => `${import.meta.env.BASE_URL}team/${f}`;

const team: Member[] = [
  { name: "Varun Surianarayanan", initials: "VS", role: "Team Lead & Systems Integration", grade: "10th grade", owns: ["Keeps CAD, research and the business plan aimed at one goal", "Integration of pod, station and tether"], hue: "from-[#a3e635] to-[#4d7c0f]", photo: photo("varun.jpg") },
  { name: "Saketh Chokkaraju", initials: "SC", role: "Mechanical Design & CAD", grade: "10th grade", owns: ["Pod envelope and auger assembly in CAD", "Assembly and fit"], hue: "from-[#bef264] to-[#a3e635]", photo: photo("saketh.jpg"), video: photo("saketh.mp4") },
  { name: "Sathvik Chokkaraju", initials: "SC", role: "Thermal Research & Analysis", grade: "10th grade", owns: ["Regolith thermal data and sources", "Modelling the temperature benefit"], hue: "from-[#a3e635] to-[#2a2a2a]", photo: photo("sathvik.jpg") },
  { name: "Aprateem Sinha", initials: "AS", role: "Prototyping & Testing", grade: "9th grade", owns: ["Physical prototype build", "Test plan for movement and stability"], hue: "from-[#c7c7c7] to-[#4d7c0f]" },
  { name: "Aajay K. Sutharsanam", initials: "AS", role: "Business Strategy & Outreach", grade: "9th grade", owns: ["Market, customers and budget", "Communication and this website"], hue: "from-[#bef264] to-[#222222]", photo: photo("aajay.jpg") },
];

/** Looping clip with sound. Plays only while on screen; if the browser blocks audio autoplay it starts muted and unmutes on the first tap, click or key press. */
function LoopClip({ src, poster, label, className }: { src: string; poster?: string; label: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    let visible = false;
    const unmute = () => { v.muted = false; if (visible) void v.play().catch(() => {}); };
    const events = ["pointerdown", "keydown"] as const;
    const start = () => {
      v.muted = false;
      v.play().catch(() => {
        v.muted = true;
        v.play().catch(() => {});
        events.forEach((e) => window.addEventListener(e, unmute, { once: true }));
      });
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start(); else v.pause();
    }, { threshold: 0.5 });
    io.observe(v);
    return () => { io.disconnect(); events.forEach((e) => window.removeEventListener(e, unmute)); };
  }, []);
  return <video ref={ref} src={src} poster={poster} loop playsInline preload="auto" aria-label={label} className={className} />;
}

/** Card Deal–style scroll effect: each card rises from a lower corner, near edge-on, then untwists into its slot. */
function DealCard({ m, i, p, reduce }: { m: Member; i: number; p: MotionValue<number>; reduce: boolean }) {
  const [flipped, setFlipped] = useState(false);
  const a = i * 0.11;
  const b = a + 0.34;
  const fromLeft = i < 2 ? -1 : i > 2 ? 1 : 0;
  const y = useTransform(p, [a, b], [reduce ? 0 : 260, 0]);
  const x = useTransform(p, [a, b], [reduce ? 0 : fromLeft * -90, 0]);
  const rotateZ = useTransform(p, [a, b], [reduce ? 0 : fromLeft * 16, 0]);
  const rotateX = useTransform(p, [a, b], [reduce ? 0 : 68, 0]);
  const opacity = useTransform(p, [a, a + 0.12], [reduce ? 1 : 0, 1]);

  return (
    <motion.li style={{ y, x, rotateZ, rotateX, opacity, transformPerspective: 900 }} className="list-none">
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
        aria-label={`${m.name}, ${m.role}. ${flipped ? "Show front" : "Show what they own"}`}
        className="group block aspect-[3/4.2] w-full [perspective:1000px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lemon"
      >
        <motion.span animate={{ rotateY: flipped ? 180 : 0 }} transition={{ type: "spring", stiffness: 140, damping: 18 }} className="relative block h-full w-full [transform-style:preserve-3d]">
          {/* front */}
          <span className="absolute inset-0 flex flex-col items-center overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-b from-white/[0.09] to-white/[0.02] p-6 text-center [backface-visibility:hidden]">
            <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-lemon/70 to-transparent" />
            <span className="mt-4 h-1.5 w-14 rounded-full bg-white/20" aria-hidden />
            {m.video && !reduce ? (
              <LoopClip src={m.video} poster={m.photo} label={`Looping clip of ${m.name}`} className="mt-8 h-28 w-28 rounded-full border border-white/25 object-cover shadow-[0_10px_40px_-8px_rgba(163,230,53,0.6)]" />
            ) : m.photo ? (
              <img src={m.photo} alt={`Portrait of ${m.name}`} width={112} height={112} loading="lazy" className="mt-8 h-28 w-28 rounded-full border border-white/25 object-cover shadow-[0_10px_40px_-8px_rgba(163,230,53,0.6)]" />
            ) : (
              <span className={`font-display mt-8 grid h-28 w-28 place-items-center rounded-full bg-gradient-to-br ${m.hue} text-3xl font-bold text-black shadow-[0_10px_40px_-8px_rgba(163,230,53,0.6)]`}>{m.initials}</span>
            )}
            <span className="font-display mt-6 text-lg font-semibold leading-tight text-cream">{m.name}</span>
            <span className="mt-2 text-sm leading-snug text-lemon">{m.role}</span>
            <span className="mt-auto text-[11px] uppercase tracking-[0.2em] text-muted">{m.grade} · Skyview HS</span>
            <span className="mt-2 text-[10px] uppercase tracking-[0.25em] text-cream/40 transition group-hover:text-lemon">Tap to flip ↻</span>
          </span>
          {/* back */}
          <span className="absolute inset-0 flex flex-col overflow-hidden rounded-3xl border border-lemon/40 bg-panel p-6 text-left [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <span className="font-display text-[11px] uppercase tracking-[0.25em] text-lemon">What {m.name.split(" ")[0]} owns</span>
            <span className="mt-5 flex flex-col gap-4">
              {m.owns.map((o) => (
                <span key={o} className="flex gap-3 text-sm leading-relaxed text-cream/90"><span className="mt-2 h-px w-4 shrink-0 bg-lemon" />{o}</span>
              ))}
            </span>
            <span className="mt-auto text-[10px] uppercase tracking-[0.25em] text-cream/40">Tap to flip back ↻</span>
          </span>
        </motion.span>
      </button>
    </motion.li>
  );
}

export function Team() {
  const reduce = !!useReducedMotion();

  // Container Scroll–style tilt for the team photo
  const photoRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: pp } = useScroll({ target: photoRef, offset: ["start end", "center center"] });
  const photoRotate = useTransform(pp, [0, 1], [reduce ? 0 : 24, 0]);
  const photoScale = useTransform(pp, [0, 1], [reduce ? 1 : 1.06, 1]);
  const photoY = useTransform(pp, [0, 1], [reduce ? 0 : 40, 0]);

  // Card deal driven by the grid's own scroll progress
  const gridRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: gp } = useScroll({ target: gridRef, offset: ["start 92%", "start 25%"] });

  return (
    <section id="team" className="relative overflow-hidden px-6 py-24 md:px-10 md:py-32">
      <div className="pointer-events-none absolute left-1/2 top-[38%] h-[70vmin] w-[70vmin] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(163,230,53,0.22),transparent_65%)] blur-2xl" />
      <div className="relative mx-auto max-w-7xl">
        {/* centred intro, after https://21st.dev/@shadcnspace/components/team-02 */}
        <header className="mx-auto max-w-4xl text-center">
          <p className="font-display inline-block rounded-full border border-white/20 bg-white/[0.05] px-4 py-1.5 text-xs font-medium uppercase tracking-[0.28em] text-lemon">06 / The team</p>
          <h2 className="font-display mt-6 text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl">
            Five students. <em className="font-medium not-italic text-lemon">One question.</em>
          </h2>
          <p className="mx-auto mt-6 max-w-3xl text-pretty text-lg leading-relaxed text-cream md:text-xl">We are five students from Skyview High School in Herndon, Virginia, taking on a problem usually left to space agencies: how do you keep a machine alive through two weeks of darkness?</p>
          <p className="mx-auto mt-5 max-w-2xl text-pretty leading-relaxed text-muted">None of us has been to space, and we don’t pretend to have every answer. What we share is a habit. When a problem seems to demand more power, more mass and more complexity, we ask whether the environment can do part of the work.</p>
        </header>

        {/* team photo : placeholder; replace the inner block with <img src="/team/team.jpg" ... /> */}
        <div ref={photoRef} className="mt-16 [perspective:1200px]">
          <motion.div style={{ rotateX: photoRotate, scale: photoScale, y: photoY }} className="glow-edge relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] border border-white/20 bg-white/[0.04] p-3 shadow-[0_40px_120px_-30px_rgba(163,230,53,0.45)] md:p-4">
            <div className="grid aspect-[16/9] place-items-center rounded-[1.4rem] border border-dashed border-white/30 bg-gradient-to-br from-panel/60 to-navy-2/60">
              <div className="text-center">
                <Camera className="mx-auto h-10 w-10 text-lemon" strokeWidth={1.2} />
                <p className="font-display mt-4 text-sm uppercase tracking-[0.3em] text-cream/80">Team photo</p>
                <p className="mt-1 text-xs text-muted">Coming soon</p>
              </div>
            </div>
          </motion.div>
        </div>

        <div ref={gridRef} className="mt-24">
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {team.map((m, i) => (
              <DealCard key={m.name} m={m} i={i} p={gp} reduce={reduce} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
