import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Section, SectionHeading } from "./shared";

const items = [
  { title: "Scientific payloads", description: "A potential protection approach to evaluate for selected instruments and electronics." },
  { title: "Lunar payload developers", description: "A concept for teams exploring new ways to protect equipment on the lunar surface." },
  { title: "University missions", description: "A platform for investigating subsurface deployment and lunar environmental engineering." },
];

/**
 * Entrance from Engineering: a dark blue panel widens to full bleed while the content eases in.
 * Entrance after https://21st.dev/@cnippet-dev/components/scroll-reveal
 */
export function Applications() {
  const ref = useRef<HTMLElement>(null);
  const reduce = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 25%"] });
  const clipPath = useTransform(scrollYProgress, [0, 1], ["inset(0% 5% 0% 5% round 40px)", "inset(0% 0% 0% 0% round 0px)"]);
  return (
    <section ref={ref} id="applications" className="glow-edge glow-edge-left glow-edge-soft on-dark lime-lead relative isolate">
    <motion.div aria-hidden className="absolute inset-0 -z-20 bg-panel/60" style={reduce ? undefined : { clipPath }} />
    <motion.div className="relative" initial={reduce ? false : { opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.7, ease: "easeOut" }}>
    <Section>
      <SectionHeading eyebrow="04 / Potential applications" title="Built around the needs of" em="lunar exploration." />
      <div className="border-t border-white/15">
        {items.map((it, i) => (
          <motion.div key={it.title} initial={reduce ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-8%" }} transition={{ duration: 0.6, delay: i * 0.08 }}
            className="group relative grid items-baseline gap-3 border-b border-white/15 py-8 md:grid-cols-[5rem_1.1fr_1fr] md:gap-8 md:py-10">
            <span className="absolute bottom-[-1px] left-0 h-0.5 w-0 bg-lemon transition-all duration-700 group-hover:w-full" />
            <span className="font-display text-sm font-bold text-lemon">0{i + 1}</span>
            <h3 className="font-display text-3xl font-bold text-cream transition-transform duration-500 group-hover:translate-x-2 md:text-4xl">{it.title}</h3>
            <p className="max-w-md font-medium leading-relaxed text-muted">{it.description}</p>
          </motion.div>
        ))}
      </div>
      <p className="mt-6 text-xs font-medium text-muted">These are potential use cases, not confirmed customers, partnerships or validated market demand.</p>
    </Section>
    </motion.div>
    </section>
  );
}
