import { useRef, type ReactNode } from "react";
import { motion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { VortexDrill, depthAt } from "@/components/ui/vortex-drill";
import { BlurFade } from "@/components/ui/blur-fade";
import { HorizontalTimeline, type TimelineItem } from "@/components/ui/horizontal-timeline";
import { WordHeroPage } from "@/components/ui/scroll-hero-section";
import { SectionHeading } from "./shared";

type Step = { n: string; title: string; body: string; side: "l" | "r"; range: [number, number] };
const steps: Step[] = [
  { n: "01 / Deploy", title: "Set down on the surface.", body: "The system is placed on the lunar surface.", side: "l", range: [0.0, 0.2] },
  { n: "02 / Burrow", title: "Down through the regolith.", body: "The proposed dual counter-rotating auger assembly is intended to move the pod into the regolith.", side: "r", range: [0.26, 0.5] },
  { n: "03 / Position", title: "Settle at depth.", body: "The current concept targets a subsurface depth of approximately 30 cm.", side: "l", range: [0.56, 0.76] },
  { n: "04 / Protect", title: "Let the soil do the work.", body: "Surrounding regolith may provide passive thermal protection; performance requires testing.", side: "r", range: [0.82, 1.0] },
];

function StepText({ p, s }: { p: MotionValue<number>; s: Step }) {
  const [a, b] = s.range;
  const opacity = useTransform(p, [a - 0.05, a + 0.02, b - 0.02, b + 0.05], [0, 1, 1, 0]);
  const y = useTransform(p, [a - 0.05, a + 0.02, b - 0.02, b + 0.05], [36, 0, 0, -36]);
  const left = s.side === "l";
  return (
    <div className={`pointer-events-none absolute inset-x-6 bottom-[9%] z-10 text-center md:inset-x-auto md:bottom-auto md:top-1/2 md:-translate-y-1/2 md:max-w-sm ${left ? "md:left-[5vw] md:text-left" : "md:right-[5vw] md:text-right"}`}>
      <motion.div style={{ opacity, y }} className="[text-shadow:0_2px_24px_rgba(25,25,25,0.95)]">
        <p className="font-display mb-3 text-[11px] font-medium uppercase tracking-[0.3em] text-lemon">{s.n}</p>
        <h3 className="font-display text-3xl font-semibold leading-[1.05] tracking-tight text-cream md:text-5xl">{s.title}</h3>
        <p className="mt-4 text-sm leading-relaxed text-cream/80 md:text-lg">{s.body}</p>
      </motion.div>
    </div>
  );
}

const parts: [string, string, string][] = [
  ["A", "Subsurface pod", "Houses protected payload components"],
  ["B", "Surface station", "Concept for solar power and communications"],
  ["C", "Connection tether", "Links the surface and subsurface elements"],
];

const partItems: TimelineItem[] = parts.map(([k, t, d]) => ({
  key: k,
  content: (
    <>
      <span className="font-display flex h-12 w-12 items-center justify-center rounded-full border border-lemon/60 bg-navy text-2xl font-bold text-lemon">{k}</span>
      <strong className="font-display mt-5 block text-sm uppercase tracking-[0.2em]">{t}</strong>
      <small className="mt-1 block text-base text-muted">{d}</small>
    </>
  ),
}));

export function Innovation(): ReactNode {
  const track = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.4 });
  const depthLabel = useTransform(p, (v) => `${Math.round(depthAt(v) * 30)}`);
  const bar = useTransform(p, [0, 1], [0, 1]);

  return (
    <section id="cryocore" className="lime-lead relative">
      <WordHeroPage
        className="innovation-word-stage"
        prefix="CryoCore is designed to"
        items={["deploy.", "burrow.", "shelter.", "connect.", "protect."]}
        outro={
          <div className="mx-auto w-full max-w-7xl px-6 py-24 md:px-10">
            <SectionHeading eyebrow="02 / The innovation" title="Meet" em="CryoCore." summary="A compact subsurface pod concept that combines a proposed burrowing assembly with a surface support station." />
            <BlurFade inView>
              <h3 className="font-display mb-3 max-w-2xl text-2xl font-semibold md:text-3xl">Move critical technology below the surface.</h3>
              <p className="max-w-2xl text-muted">
                CryoCore is designed around a proposed dual counter-rotating auger arrangement intended to help position a compact pod within lunar regolith. The surrounding soil would then act as an additional passive thermal barrier.
              </p>
            </BlurFade>
          </div>
        }
      />

      {/* scroll-driven stage: the vortex is the centrepiece, copy sits left and right */}
      <div ref={track} className="relative h-[800vh]">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <div className="absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent,black_9%,black_91%,transparent)] [-webkit-mask-image:linear-gradient(to_bottom,transparent,black_9%,black_91%,transparent)]">
            <VortexDrill progress={p} />
          </div>
          {steps.map((s) => <StepText key={s.n} p={p} s={s} />)}

          <div className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex flex-col items-center gap-2">
            <span className="font-display text-[10px] tracking-[0.28em] text-cream/60">
              SCHEMATIC · DEPTH <motion.span className="text-lemon">{depthLabel}</motion.span> / 30 CM TARGET
            </span>
            <div className="h-px w-40 bg-white/15"><motion.div style={{ scaleX: bar }} className="h-px origin-left bg-lemon" /></div>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl px-6 md:px-10">
        <p className="text-xs text-muted">Schematic illustration of the concept. This does not depict test results.</p>
      </div>
      <HorizontalTimeline items={partItems} itemWidth="min(78vw, 27rem)" className="pb-12" />
    </section>
  );
}
