"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { CursorFillButton } from "@/components/ui/cursor-fill-button";
import {
  HOME_OFFERINGS_CTA_HREF,
  HOME_OFFERINGS_CTA_LABEL,
  HOME_OFFERINGS_DESCRIPTION,
  HOME_OFFERINGS_HEADING,
  HOME_OFFERINGS_INTERVAL_MS,
  HOME_OFFERINGS_SLIDES,
} from "@/constants/home-constants";
import { cn } from "@/utils/cn";

export function HomeOfferingsShowcase() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.25 });
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (HOME_OFFERINGS_SLIDES.length <= 1) return;

    const intervalId = window.setInterval(() => {
      setActiveIndex(
        (previousIndex) => (previousIndex + 1) % HOME_OFFERINGS_SLIDES.length,
      );
    }, HOME_OFFERINGS_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Agency Offerings Showcase"
      className="relative w-full overflow-hidden border-b border-border bg-surface py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto grid w-full max-w-(--spacing-container) grid-cols-1 items-center gap-12 px-6 sm:px-10 lg:grid-cols-12 lg:gap-16">
        {/* Static left editorial column — sequenced entrance: 2nd header from left, 3rd subtext & CTA from base */}
        <div className="flex flex-col items-start lg:col-span-5">
          <motion.h2
            initial={false}
            animate={{
              opacity: isInView ? 1 : 0,
              x: isInView ? 0 : -64,
            }}
            transition={{
              duration: 0.75,
              delay: isInView ? 0.32 : 0,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="text-3xl font-medium leading-[1.08] tracking-tight text-ink will-change-transform sm:text-5xl"
          >
            {HOME_OFFERINGS_HEADING}
          </motion.h2>

          <motion.div
            initial={false}
            animate={{
              opacity: isInView ? 1 : 0,
              y: isInView ? 0 : 28,
              scaleY: isInView ? 1 : 0.85,
            }}
            transition={{
              duration: 0.72,
              delay: isInView ? 0.62 : 0,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{ transformOrigin: "bottom left" }}
            className="flex flex-col items-start will-change-transform"
          >
            <p className="mt-6 max-w-md text-base leading-relaxed text-ink-secondary sm:text-lg">
              {HOME_OFFERINGS_DESCRIPTION}
            </p>

            <div className="mt-8">
              <CursorFillButton
                href={HOME_OFFERINGS_CTA_HREF}
                className="rounded-full px-7 py-3.5 text-sm font-medium sm:text-base"
              >
                {HOME_OFFERINGS_CTA_LABEL}
              </CursorFillButton>
            </div>
          </motion.div>
        </div>

        {/* Right rounded contrasting display frame — 1st in sequence: runs in from the right */}
        <motion.div
          initial={false}
          animate={{
            opacity: isInView ? 1 : 0,
            x: isInView ? 0 : 88,
          }}
          transition={{
            duration: 0.8,
            delay: 0,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="will-change-transform lg:col-span-7"
        >
          <div className="relative aspect-4/3 w-full overflow-hidden rounded-3xl border border-border bg-ink shadow-xl sm:aspect-16/11">
            {HOME_OFFERINGS_SLIDES.map((slide, index) => {
              const isActive = index === activeIndex;

              return (
                <div
                  key={slide.id}
                  aria-hidden={!isActive}
                  className={cn(
                    "absolute inset-0 transition-all duration-700 ease-out",
                    isActive
                      ? "z-10 scale-100 opacity-100"
                      : "pointer-events-none z-0 scale-103 opacity-0",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={slide.imageSrc}
                    alt={slide.imageAlt}
                    className="h-full w-full object-cover"
                  />
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}