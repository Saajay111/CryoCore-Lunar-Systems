"use client";
import React, { useEffect, useRef, useState } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export const StickyScroll = ({
  content,
  contentClassName,
  visual,
}: {
  /** Optional persistent visual (one instance, driven by the active step) instead of per-item content. */
  visual?: (activeCard: number) => React.ReactNode;
  content: {
    title: string;
    description: string;
    content?: React.ReactNode | any;
  }[];
  contentClassName?: string;
}) => {
  const [activeCard, setActiveCard] = React.useState(0);
  const ref = useRef<any>(null);
  const { scrollYProgress } = useScroll({
    // uncomment line 22 and comment line 23 if you DONT want the overflow container and want to have it change on the entire page scroll
    // target: ref
    container: ref,
    offset: ["start start", "end start"],
  });
  const cardLength = content.length;

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    // Spread the steps over the *scrollable* range so the last step is reachable
    // (progress here never reaches 1 for a container scrolled with offset "end start").
    const el = ref.current as HTMLElement | null;
    const max = el && el.scrollHeight > 0 ? (el.scrollHeight - el.clientHeight) / el.scrollHeight : 1;
    const cardsBreakpoints = content.map((_, index) => (index / Math.max(1, cardLength - 1)) * max);
    const closestBreakpointIndex = cardsBreakpoints.reduce(
      (acc, breakpoint, index) => {
        const distance = Math.abs(latest - breakpoint);
        if (distance < Math.abs(latest - cardsBreakpoints[acc])) {
          return index;
        }
        return acc;
      },
      0,
    );
    setActiveCard(closestBreakpointIndex);
  });

  const backgroundColors = [
    "#191919", "#191919", "#222222", "#181818",
  ];
  const linearGradients = [
    "linear-gradient(to bottom right, #2a2a2a, #191919)",
    "linear-gradient(to bottom right, #2b2b2b, #191919)",
    "linear-gradient(to bottom right, #2a2a2a, #191919)",
    "linear-gradient(to bottom right, #4a2c3f, #191919)",
  ];

  const [backgroundGradient, setBackgroundGradient] = useState(
    linearGradients[0],
  );

  useEffect(() => {
    setBackgroundGradient(linearGradients[activeCard % linearGradients.length]);
  }, [activeCard]);

  return (
    <motion.div
      animate={{
        backgroundColor: backgroundColors[activeCard % backgroundColors.length],
      }}
      className="relative flex h-[34rem] justify-center gap-10 overflow-y-auto rounded-2xl border border-white/10 p-6 md:p-10"
      ref={ref}
    >
      <div className="div relative flex items-start px-4">
        <div className="max-w-2xl">
          {content.map((item, index) => (
            <div key={item.title + index} className="my-20">
              <motion.h2
                initial={{
                  opacity: 0,
                }}
                animate={{
                  opacity: activeCard === index ? 1 : 0.3,
                }}
                className="font-display text-2xl md:text-3xl font-bold text-cream"
              >
                {item.title}
              </motion.h2>
              <motion.p
                initial={{
                  opacity: 0,
                }}
                animate={{
                  opacity: activeCard === index ? 1 : 0.3,
                }}
                className="mt-6 max-w-sm text-base leading-relaxed text-muted"
              >
                {item.description}
              </motion.p>
            </div>
          ))}
          <div className="h-40" />
        </div>
      </div>
      <div
        style={{ background: backgroundGradient }}
        className={cn(
          "sticky top-10 hidden h-72 w-96 overflow-hidden rounded-xl border border-white/10 lg:block",
          contentClassName,
        )}
      >
        {visual ? visual(activeCard) : content[activeCard].content ?? null}
      </div>
    </motion.div>
  );
};
