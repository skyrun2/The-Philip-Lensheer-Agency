"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useInView } from "motion/react";

export interface FocusStatementItem {
  id: string;
  headline: string;
  subline: string;
}

const DEFAULT_FOCUS_STATEMENTS: FocusStatementItem[] = [
  {
    id: "focus-build",
    headline: "Build, code and architecture.",
    subline:
      "Engineering resilient digital platforms that turn complex systems into effortless products.",
  },
  {
    id: "focus-brand",
    headline: "Brand, website and product.",
    subline:
      "Making high-stakes technology easier to understand, choose and use.",
  },
  {
    id: "focus-ai",
    headline: "Applied AI and intelligent workflows.",
    subline:
      "Designing grounded agents and interfaces built for real operational leverage.",
  },
];

interface HomeFocusSectionProps {
  items?: FocusStatementItem[];
  intervalMs?: number;
}

export function HomeFocusSection({
  items = DEFAULT_FOCUS_STATEMENTS,
  intervalMs = 4200,
}: HomeFocusSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.25 });
  const [activeIndex, setActiveIndex] = useState(0);
  const [exitingIndex, setExitingIndex] = useState<number | null>(null);

  useEffect(() => {
    if (items.length <= 1) {
      return;
    }

    let cleanupTimeoutId: number | undefined;

    const intervalId = window.setInterval(() => {
      setActiveIndex((current) => {
        const next = (current + 1) % items.length;
        setExitingIndex(current);

        cleanupTimeoutId = window.setTimeout(() => {
          setExitingIndex(null);
        }, 780);

        return next;
      });
    }, intervalMs);

    return () => {
      window.clearInterval(intervalId);
      if (cleanupTimeoutId !== undefined) {
        window.clearTimeout(cleanupTimeoutId);
      }
    };
  }, [items.length, intervalMs]);

  const activeItem = items[activeIndex];
  const exitingItem = exitingIndex !== null ? items[exitingIndex] : null;

  return (
    <section
      ref={sectionRef}
      className="overflow-hidden border-t border-border bg-surface/65 py-28"
    >
      <div className="mx-auto max-w-(--spacing-container) px-6 lg:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <motion.div
            initial={false}
            animate={{
              opacity: isInView ? 1 : 0,
              y: isInView ? 0 : 44,
              scaleY: isInView ? 1 : 0.85,
            }}
            transition={{
              duration: 0.78,
              delay: 0,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{ transformOrigin: "bottom left" }}
            className="will-change-transform lg:col-span-4"
          >
            <p className="text-sm font-medium tracking-tight text-ink">
              Our Focus
            </p>
          </motion.div>

          <div className="lg:col-span-8">
            <motion.div
              initial={false}
              animate={{
                opacity: isInView ? 1 : 0,
                y: isInView ? 0 : 56,
                scaleY: isInView ? 1 : 0.88,
              }}
              transition={{
                duration: 0.85,
                delay: isInView ? 0.14 : 0,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ transformOrigin: "bottom left" }}
              className="relative min-h-44 overflow-hidden will-change-transform sm:min-h-48 lg:min-h-52"
              aria-live="polite"
            >
              {exitingItem && (
                <div
                  key={`exit-${exitingItem.id}-${exitingIndex}`}
                  aria-hidden="true"
                  className="animate-focus-scroll-out pointer-events-none absolute inset-x-0 top-0"
                >
                  <h2 className="font-serif text-3xl font-normal leading-[1.15] tracking-tight text-ink sm:text-5xl lg:text-[3.25rem]">
                    {exitingItem.headline}
                  </h2>
                  <p className="mt-1 font-serif text-3xl font-normal leading-[1.15] tracking-tight text-ink-muted sm:text-5xl lg:text-[3.25rem]">
                    {exitingItem.subline}
                  </p>
                </div>
              )}

              <div
                key={`active-${activeItem.id}-${activeIndex}`}
                className={exitingItem ? "animate-focus-scroll-in" : ""}
              >
                <h2 className="font-serif text-3xl font-normal leading-[1.15] tracking-tight text-ink sm:text-5xl lg:text-[3.25rem]">
                  {activeItem.headline}
                </h2>
                <p className="mt-1 font-serif text-3xl font-normal leading-[1.15] tracking-tight text-ink-muted sm:text-5xl lg:text-[3.25rem]">
                  {activeItem.subline}
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={false}
              animate={{
                opacity: isInView ? 1 : 0,
                y: isInView ? 0 : 40,
                scaleY: isInView ? 1 : 0.85,
              }}
              transition={{
                duration: 0.78,
                delay: isInView ? 0.28 : 0,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ transformOrigin: "bottom left" }}
              className="mt-10 flex items-center gap-6 will-change-transform"
            >
              <Link
                href="/about"
                className="inline-flex items-center justify-center rounded-full bg-surface-elevated px-7 py-3.5 text-sm font-medium text-ink transition-colors hover:bg-ink hover:text-canvas"
              >
                How We Work
              </Link>

              {items.length > 1 && (
                <div
                  className="flex items-center gap-2"
                  aria-label="Focus statement progress"
                >
                  {items.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        if (idx === activeIndex) return;
                        setExitingIndex(activeIndex);
                        setActiveIndex(idx);
                        window.setTimeout(() => setExitingIndex(null), 780);
                      }}
                      aria-label={`Show focus ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        idx === activeIndex
                          ? "w-6 bg-ink"
                          : "w-1.5 bg-ink/25 hover:bg-ink/50"
                      }`}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}