import { LiquidGlassFilter } from "@/components/ui/liquid-glass-filter";
import { ParticleDrift } from "@/components/ui/particle-drift";
import { FloatingNav } from "@/components/ui/floating-navbar";
import { Opening } from "@/sections/Opening";
import { Airlock } from "@/sections/Airlock";
import { HardwareStory } from "@/sections/HardwareStory";
import { Intro } from "@/sections/Intro";
import { Innovation } from "@/sections/Innovation";
import { Engineering } from "@/sections/Engineering";
import { Applications } from "@/sections/Applications";
import { About } from "@/sections/About";

const navItems = [
  { name: "The Challenge", link: "#challenge" },
  { name: "CryoCore", link: "#cryocore" },
  { name: "Engineering", link: "#engineering" },
  { name: "Applications", link: "#applications" },
];

export default function App() {
  return (
    <>
      <ParticleDrift className="fixed inset-0 -z-10" />
      <LiquidGlassFilter />
      <Opening />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[9999] focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:text-black">
        Skip to content
      </a>
      <FloatingNav navItems={navItems} />
      <main id="main">
        <Airlock />
        <HardwareStory />
        <Intro />
        <Innovation />
        <Engineering />
        <Applications />
        <About />
      </main>
    </>
  );
}
