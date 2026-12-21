import { ButtonWithIcon } from "@/components/ui/button-with-icon";
import { LightSpeed } from "@/components/ui/light-speed";
import { FloatingPaths } from "@/components/ui/floating-paths";
import { Eyebrow } from "./shared";
import { Vision } from "./Vision";
import { Team } from "./Team";

export function About() {
  return (
    <>
      <div className="on-dark relative isolate pb-px">
        <FloatingPaths position={-1} />
      <Vision />
      </div>

      <Team />

      <section id="contact" className="glow-edge relative overflow-hidden px-6 py-32 text-center">
        <LightSpeed className="opacity-90" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.9),rgba(0,0,0,0.55)_38%,transparent_70%)]" />
        <div className="pointer-events-none absolute inset-0 [background:linear-gradient(to_bottom,#000000,transparent_22%,transparent_78%,#000000)]" />
        <div className="relative z-10">
          <Eyebrow className="mb-6 justify-center">Let's explore what's possible</Eyebrow>
          <h2 className="font-display text-4xl font-bold leading-[1.05] md:text-7xl">The future of lunar<br /><em className="font-medium not-italic text-lemon">exploration starts here.</em></h2>
          <p className="mx-auto mt-6 max-w-xl text-lg text-muted">Follow the development of CryoCore as the concept moves through design, prototyping and evaluation.</p>
          <div className="mt-10 flex justify-center">
            <ButtonWithIcon href="https://github.com/Saajay111/nightroot-lunar-systems" newTab>View project on GitHub</ButtonWithIcon>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 px-6 py-10 text-center md:px-12">
        <div className="font-display mb-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs tracking-[0.2em] text-muted">
          <span className="text-lemon">✦ CRYOCORE LUNAR SYSTEMS</span>
          <span>CRYOCORE (CC-01) · CONRAD CHALLENGE</span>
          <a href="#home" className="hover:text-lemon-light">BACK TO TOP ↑</a>
        </div>
        <p className="mx-auto max-w-3xl text-xs leading-relaxed text-muted/80">
          © {new Date().getFullYear()} CryoCore Lunar Systems. Student innovation project. CryoCore is a concept under development; proposed capabilities and design parameters have not been experimentally validated.
        </p>
      </footer>
    </>
  );
}
