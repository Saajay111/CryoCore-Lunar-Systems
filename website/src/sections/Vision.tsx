import { useLayoutEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { BlurFade } from "@/components/ui/blur-fade";
import { PeakChart, type PeakChartProps } from "@/components/ui/peak-chart";
import { Eyebrow, Section } from "./shared";

type Source = { label: string; href: string };

const argument: { n: string; claim: string; summary: string; body: string; stat: string; statLabel: string; sources: Source[] }[] = [
  {
    n: "01",
    claim: "The lunar night is the challenge.",
    summary: "Roughly two Earth weeks without sunlight make power and thermal control difficult.",
    stat: "385 K → 101 K",
    statLabel: "Equatorial surface, local noon to midnight (≈ 112 °C to −172 °C)",
    body: "Orbiter measurements show the equatorial surface swinging from about 385 K at local noon to about 101 K at midnight. Systems that survive the day are then asked to survive a night roughly two Earth weeks long.",
    sources: [
      { label: "Vasavada et al. 2012, JGR Planets (Diviner)", href: "https://doi.org/10.1029/2011JE003987" },
      { label: "NASA: Moon", href: "https://science.nasa.gov/moon/" },
    ],
  },
  {
    n: "02",
    claim: "The ground is steadier.",
    summary: "Apollo readings near 1 m depth show a steadier environment. Our 30 cm target still needs testing.",
    stat: "≈ 250 K",
    statLabel: "Apollo 15 & 17 probes, roughly 1 m down (≈ −20 °C, diurnal mean)",
    body: "Diviner night-time data are best fit by regolith whose thermal conductivity rises about eightfold within several centimetres of the surface, forming a loose, insulating top layer. Heat-flow probes left by Apollo 15 and 17 recorded subsurface temperatures near 250 K, far steadier than the surface above.",
    sources: [
      { label: "Vasavada et al. 2012", href: "https://doi.org/10.1029/2011JE003987" },
      { label: "Langseth et al. 1976, Apollo 15 & 17 heat flow", href: "https://ntrs.nasa.gov/api/citations/19760026028/downloads/19760026028.pdf" },
      { label: "Nagihara et al. 2018, restored Apollo data", href: "https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2018JE005579" },
    ],
  },
  {
    n: "03",
    claim: "Night survival has a cost.",
    summary: "Heaters and insulation add mass and power demands for small lunar payloads.",
    stat: "1 lunar day",
    statLabel: "Design life of Chandrayaan-3's rover, launched without heaters",
    body: "Chandrayaan-3's lander and rover carried no heaters and were built to work through a single lunar day; their survival of the night was left to chance. Heaters and extra insulation add mass and power, exactly what small lunar payloads have the least of.",
    sources: [{ label: "Space.com: Chandrayaan-3 and the lunar night", href: "https://www.space.com/india-chandrayaan-3-no-heaters-lunar-night-survival" }],
  },
];

const values = [
  ["Evidence before enthusiasm", "Every number on this site carries a source or a disclaimer. If we can’t cite it, we don’t claim it."],
  ["Use the environment before fighting it", "Regolith is free mass that is already there. Whether burrowing costs less energy than it saves is the question we intend to measure."],
  ["Say what is unproven", "CryoCore is a concept. Our 30 cm target is a design goal, not a result, and we label it that way."],
  ["Build small, learn early", "A 280 × 80 mm pod is cheap to model, print and test, so we can be wrong quickly and fix it."],
];

const Sources = ({ claim }: { claim: (typeof argument)[number] }) => (
  <details className="group mt-auto border-t border-white/15 pt-3 text-xs leading-relaxed text-muted">
    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-1 font-display font-semibold text-cream transition hover:text-lemon [&::-webkit-details-marker]:hidden">
      Evidence &amp; sources
      <span aria-hidden="true" className="text-base text-lemon transition-transform group-open:rotate-45">+</span>
    </summary>
    <div className="pt-3">
      <p className="font-medium text-cream">{claim.stat} · {claim.statLabel}</p>
      <p className="mt-2">{claim.body}</p>
      <ul className="mt-3 space-y-2">
        {claim.sources.map((source) => <li key={source.href}><a className="underline underline-offset-2 hover:text-lemon" href={source.href} target="_blank" rel="noreferrer">{source.label}</a></li>)}
      </ul>
    </div>
  </details>
);

// Peak Chart by Louis Studios, supplied from 21st.dev by the project owner.
// Compare the cited temperature references and show the mission design interval.
const claimCharts: Record<string, PeakChartProps> = {
  "01": {
    chartType: "bars", data: [385, 101], labels: ["Local noon", "Midnight"], axisLabels: ["Noon", "Midnight"],
    value: 284, valueSuffix: " K", title: "Surface temperature change",
    caption: "385 K at noon → 101 K at midnight",
    updatedText: "01 / Lunar surface",
    plotLabel: "Noon → midnight · two reported values",
    formatValue: (value) => `${Math.round(value)} K`,
  },
  "02": {
    chartType: "bars", data: [385, 250, 101], labels: ["Surface noon", "Apollo · ~1 m depth", "Surface midnight"],
    axisLabels: ["Surface\nnoon", "Apollo\n~1 m", "Surface\nmidnight"],
    value: 250, valueSuffix: " K", title: "Subsurface temperature (approx.)",
    caption: "Apollo 15 & 17 · roughly 1 m below the surface",
    updatedText: "02 / Beneath the surface",
    plotLabel: "Surface vs subsurface · reference comparison",
    formatValue: (value) => `≈ ${Math.round(value)} K`,
  },
  "03": {
    chartType: "timeline", data: [0, 1], labels: ["Start of planned operation", "End of design life"], axisLabels: ["Start", "Design life"],
    value: 1, valueSuffix: " lunar day", title: "Rover design life",
    caption: "Chandrayaan-3 · launched without heaters",
    updatedText: "03 / Mission design",
    plotLabel: "Planned operating interval · 0 to 1 lunar day",
    formatValue: (value) => `${Math.round(value)} lunar ${Math.round(value) === 1 ? "day" : "days"}`,
  },
};

/** Size the actual component to its grid column, rather than scaling a fixed card. */
function ClaimChart({ number }: { number: string }) {
  const container = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(300);
  useLayoutEffect(() => {
    const el = container.current;
    if (!el) return;
    const measure = () => setWidth(Math.max(1, Math.min(420, Math.floor(el.clientWidth))));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={container} className="relative isolate flex w-full min-w-0 justify-center">
      <PeakChart {...claimCharts[number]} width={width} accent="#a3e635"
        periods={[]} trend="none" snapToData loop={0}
        font='"Space Grotesk", ui-sans-serif, system-ui, sans-serif'
        className="[&_[data-part=suffix]]:text-[0.4em]" />
    </div>
  );
}

export function Vision() {
  return (
    <Section id="vision" className="pb-16 pt-24 md:pt-32">
      <BlurFade inView>
        <Eyebrow className="mb-8">05 / Mission, vision &amp; values</Eyebrow>
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-16">
          <div>
            <p className="font-display mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-muted">Our vision</p>
            <h2 className="font-display text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl">
              A Moon where equipment doesn’t have to <em className="font-medium not-italic text-lemon">fight the night alone.</em>
            </h2>
          </div>
          <div className="border-l-2 border-lemon pl-6">
            <h3 className="font-display text-xs font-semibold uppercase tracking-[0.25em] text-muted">Our mission</h3>
            <p className="mt-3 text-lg leading-relaxed text-cream md:text-xl">Investigate practical technologies that could help make extended lunar exploration more resilient.</p>
          </div>
        </div>
      </BlurFade>

      <BlurFade inView>
        <h3 className="font-display mt-20 text-2xl font-semibold tracking-tight text-cream md:text-3xl">Three claims behind the vision</h3>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted">Here is each one, with the evidence behind it.</p>
      </BlurFade>

      <ol className="mt-10 grid gap-x-8 gap-y-14 lg:grid-cols-3">
        {argument.map((a, i) => (
          <li key={a.n} className="min-w-0">
            <BlurFade inView delay={i * 0.08} className="h-full">
              <article className="flex h-full min-w-0 flex-col" aria-labelledby={`vision-claim-${a.n}`}>
                <ClaimChart number={a.n} />
                <div className="relative mt-6 flex flex-1 flex-col px-2 pb-6 md:px-4">
                  <h4 id={`vision-claim-${a.n}`} className="font-display text-xl font-semibold leading-tight text-cream">{a.claim}</h4>
                  <p className="mb-5 mt-3 text-sm leading-relaxed text-muted">{a.summary}</p>
                  <Sources claim={a} />
                </div>
              </article>
            </BlurFade>
          </li>
        ))}
      </ol>

      <BlurFade inView>
        <aside className="glow-edge glow-edge-right glow-edge-soft relative mt-4 grid gap-4 overflow-hidden rounded-2xl border border-lemon/30 bg-[var(--color-navy)] p-6 md:grid-cols-[16rem_1fr] md:gap-10 md:p-8">
          <h4 className="font-display text-xl font-semibold text-cream">What we haven’t shown yet</h4>
          <p className="max-w-3xl leading-relaxed text-muted">
            These sources motivate the concept; they do not validate CryoCore. Thermal benefit at 30 cm and the mass and energy tradeoffs of burrowing still require testing.
          </p>
        </aside>
      </BlurFade>

      <div className="mt-24 grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <BlurFade inView>
          <p className="font-display text-xs font-semibold uppercase tracking-[0.25em] text-muted">Our values</p>
          <h3 className="font-display mt-4 text-3xl font-bold tracking-tight text-cream md:text-4xl">How we work.</h3>
        </BlurFade>
        <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
          {values.map(([t, d], i) => (
            <li key={t}>
              <BlurFade inView delay={i * 0.06}>
                <div className="flex gap-4 border-t border-white/15 pt-6">
                  <Check aria-hidden className="mt-1 h-4 w-4 shrink-0 text-lemon" />
                  <div>
                    <h4 className="font-display text-lg font-semibold leading-snug text-cream">{t}</h4>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
                  </div>
                </div>
              </BlurFade>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
