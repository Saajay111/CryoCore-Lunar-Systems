import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";
import { Camera } from "lucide-react";

export function Team() {
  const reduce = !!useReducedMotion();

  // Container Scroll–style tilt for the team photo
  const photoRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: pp } = useScroll({ target: photoRef, offset: ["start end", "center center"] });
  const photoRotate = useTransform(pp, [0, 1], [reduce ? 0 : 24, 0]);
  const photoScale = useTransform(pp, [0, 1], [reduce ? 1 : 1.06, 1]);
  const photoY = useTransform(pp, [0, 1], [reduce ? 0 : 40, 0]);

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
      </div>
    </section>
  );
}
