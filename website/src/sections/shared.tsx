import type { ReactNode } from "react";
import { BlurFade } from "@/components/ui/blur-fade";
import { cn } from "@/lib/utils";

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("font-display flex items-center gap-3 text-xs font-medium uppercase tracking-[0.28em] text-lemon", className)}>
      <span className="h-px w-10 bg-lemon" /> {children}
    </p>
  );
}

/** tone="glacier" switches the text colours for light-blue backgrounds. */
export function SectionHeading({ eyebrow, title, em, summary, tone = "navy" }: { eyebrow: string; title: ReactNode; em: string; summary?: string; tone?: "navy" | "glacier" }) {
  const g = tone === "glacier";
  return (
    <div className="mb-14 grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-end">
      <BlurFade inView>
        <Eyebrow className={cn("mb-5", g && "text-navy [&>span]:bg-navy")}>{eyebrow}</Eyebrow>
        <h2 className="font-display text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl">
          {title} <em className={cn("font-medium not-italic text-lemon", g && "text-white")}>{em}</em>
        </h2>
      </BlurFade>
      {summary && (
        <BlurFade inView delay={0.15}>
          <p className={cn("max-w-md text-lg leading-relaxed", g ? "font-medium text-navy" : "text-muted")}>{summary}</p>
        </BlurFade>
      )}
    </div>
  );
}

export const Section = ({ id, children, className }: { id?: string; children: ReactNode; className?: string }) => (
  <section id={id} className={cn("relative mx-auto w-full max-w-7xl px-6 py-20 md:px-10 md:py-24", className)}>
    {children}
  </section>
);
