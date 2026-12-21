import { TextReveal } from "@/components/ui/text-reveal";
import { BackgroundAsciiDither } from "@/components/ui/background-ascii-dither";
import { NumberTicker } from "@/components/ui/number-ticker";
import { Eyebrow } from "./shared";

export function Intro() {
  return (
    <section id="challenge" className="on-dark relative">
      <TextReveal
        className="h-[200vh]"
        textClassName="text-xl md:text-2xl lg:text-3xl xl:text-3xl md:p-4 lg:p-4 max-w-3xl"
        eyebrow={
          <div className="flex flex-col items-center">
            <Eyebrow className="mb-6 justify-center">A different perspective</Eyebrow>
            <div className="font-display flex items-start justify-center leading-[0.8]">
              <span className="mt-[0.18em] text-[clamp(2rem,5vw,4.5rem)] font-bold text-lemon">~</span>
              <NumberTicker value={14} className="bg-gradient-to-b from-cream via-lemon-light to-lemon bg-clip-text text-[clamp(4.5rem,13vw,10rem)] font-bold !text-transparent [text-shadow:none]" />
            </div>
            <span className="font-display mt-3 block text-[11px] uppercase tracking-[0.45em] text-cream/80 md:text-xs">Earth days of night</span>
          </div>
        }
        footer={
          <p className="text-xs text-muted">
            Source: <a className="underline hover:text-lemon" href="https://science.nasa.gov/moon/" target="_blank" rel="noreferrer">NASA: Moon</a>. Conditions vary by location, terrain and mission design.
          </p>
        }
        backdrop={
          <div className="absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)] [-webkit-mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]">
            <BackgroundAsciiDither baseColor="163,230,53" accentColor="190,242,100" baseAlpha={0.24} />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.9),transparent_62%)]" />
          </div>
        }
      >
        A lunar night lasts roughly two Earth weeks at locations with a normal day-night cycle. Without sunlight, surface systems face a difficult power and thermal environment.
      </TextReveal>
    </section>
  );
}
