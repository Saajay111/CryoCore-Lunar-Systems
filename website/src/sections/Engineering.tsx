import { FloatingPaths } from "@/components/ui/floating-paths";
import { NumberTicker } from "@/components/ui/number-ticker";
import { BlurFade } from "@/components/ui/blur-fade";
import { HorizontalTimeline, type TimelineItem } from "@/components/ui/horizontal-timeline";
import { SectionHeading, Eyebrow } from "./shared";

const specs: { label: string; value: number | string; unit?: string }[] = [
  { label: "Project designation", value: "CC-01" },
  { label: "Concept pod length", value: 280, unit: "mm" },
  { label: "Concept pod diameter", value: 80, unit: "mm" },
  { label: "Target burial depth", value: 300, unit: "mm" },
  { label: "Burrowing approach", value: "Dual auger" },
  { label: "Thermal approach", value: "Regolith shielding" },
];

const dev = [
  ["01", "CAD design", "Developing the pod envelope, component layout and assembly concept.", "In development"],
  ["02", "Physical prototype", "Planned prototype work to examine fit, assembly and basic mechanical behavior.", "Planned"],
  ["03", "Testing & iteration", "Future evaluation of movement, stability, energy use and thermal behavior under controlled conditions.", "Planned"],
];

const specItems: TimelineItem[] = specs.map((s, i) => ({
  key: s.label,
  filled: i === 3,
  content: (
    <>
      <span className="font-display text-[11px] uppercase tracking-[0.25em] text-muted">{s.label}</span>
      <div className="font-display mt-3 text-5xl font-bold leading-tight text-cream md:text-6xl">
        {typeof s.value === "number" ? <NumberTicker value={s.value} /> : <span className={s.value.length > 9 ? "text-4xl md:text-5xl" : ""}>{s.value}</span>}
        {s.unit && <small className="ml-1 text-xl font-medium text-lemon">{s.unit}</small>}
      </div>
    </>
  ),
}));

const devItems: TimelineItem[] = dev.map(([n, t, d, st]) => ({
  key: n,
  filled: st === "In development",
  content: (
    <>
      <span className="font-display text-sm text-lemon">{n}</span>
      <h4 className="font-display mt-1 text-3xl font-semibold">{t}</h4>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted md:text-base">{d}</p>
      <span className={`font-display mt-5 flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] ${st === "In development" ? "text-lemon" : "text-muted"}`}>
        <span className={`h-px w-8 ${st === "In development" ? "bg-lemon" : "bg-white/25"}`} />{st}
      </span>
    </>
  ),
}));

export function Engineering() {
  return (
    <section id="engineering" className="on-dark relative isolate">
      <FloatingPaths position={1} />
      <HorizontalTimeline
        items={specItems}
        itemWidth="min(72vw, 21rem)"
        header={<div className="pt-20 md:pt-24"><SectionHeading eyebrow="03 / Engineering" title="Designed with" em="purpose." summary="The current dimensions define a starting envelope for CAD development. The design will evolve as components are modeled and evaluated." /></div>}
        footer={<p className="text-xs text-muted">Preliminary concept parameters, subject to CAD refinement and engineering validation. These are not verified flight specifications.</p>}
      />

      {/* design philosophy : open typographic block, hairlines only */}
      <div className="mx-auto w-full max-w-7xl px-6 py-12 md:px-10 md:py-16">
        <BlurFade inView>
          <div className="glow-edge glow-edge-right relative overflow-hidden border-y border-white/10 py-16 md:py-24">
            <Eyebrow className="relative mb-5">Design philosophy</Eyebrow>
            <h3 className="font-display relative max-w-4xl text-4xl font-semibold leading-[1.02] md:text-6xl">Make the environment part of the solution.</h3>
            <p className="relative mt-8 max-w-3xl text-lg leading-relaxed text-muted">
              CryoCore investigates whether subsurface placement can complement conventional thermal-management approaches. The engineering challenge is to determine whether the mechanical system can deploy reliably and whether the resulting thermal benefit justifies its mass, energy and complexity.
            </p>
          </div>
        </BlurFade>
      </div>

      <div id="development" className="pb-10">
        <HorizontalTimeline items={devItems} itemWidth="min(78vw, 27rem)" header={<Eyebrow>Current development</Eyebrow>} />
      </div>
    </section>
  );
}
