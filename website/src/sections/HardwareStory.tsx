import { useRef } from "react";
import { useReducedMotion, useScroll, useTransform } from "motion/react";
import { ParticleTitle } from "@/components/ui/particle-title";
import { Hero, HardwareTicker } from "./Hero";
import { Controller } from "./Controller";

/** One continuous field behind the drill and its surface control box. */
export function HardwareStory() {
  const titleTrack = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: titleTrack, offset: ["start start", "end end"] });
  const progress = useTransform(scrollYProgress, [0, 0.8], [0, 1]);
  return (
    <>
      <div className="on-space relative isolate">
        <div aria-hidden="true" className="pointer-events-none sticky top-0 h-screen w-full overflow-hidden">
          <div className="h-full bg-[radial-gradient(ellipse_55%_50%_at_50%_55%,rgba(163,230,53,0.16),transparent_70%)]" />
        </div>
        <div className="relative -mt-[100vh]">
          <Hero />
          <section ref={titleTrack} id="control-story" aria-labelledby="control-story-title" className={reduce ? "relative min-h-screen" : "relative h-[300vh]"}>
            <div className={reduce ? "relative flex min-h-screen flex-col justify-center py-20" : "sticky top-0 flex h-screen flex-col justify-center overflow-hidden py-20"}>
            <p className="font-display absolute inset-x-6 top-20 text-center text-[11px] font-semibold uppercase tracking-[0.3em] text-navy/70">Two halves. One connected prototype.</p>
            <ParticleTitle id="control-story-title" text={"Below, the drill.\nAbove, the control."} theme="dark" fontSize={88} progress={progress} className="h-[65vh] min-h-[20rem]" />
            <div className="relative mx-auto -mt-10 max-w-md px-6 text-center">
              <p className="text-sm font-medium leading-relaxed text-navy/80 md:text-base">The pod moves beneath the surface. Its control box keeps power and sensing connected above.</p>
              <a href="#controller" className="font-display mt-6 inline-flex items-center gap-3 rounded-full border border-navy/30 bg-white/20 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] backdrop-blur-sm transition hover:bg-white">Explore the control box <span aria-hidden="true">↓</span></a>
            </div>
            </div>
          </section>
          <Controller />
        </div>
      </div>
      <HardwareTicker />
    </>
  );
}
