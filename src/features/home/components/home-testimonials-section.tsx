"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useInView } from "motion/react";

export interface TestimonialItem {
  id: string;
  lines: [string, string, string];
  author: string;
  role: string;
}

const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "testimonial-mosaic",
    lines: [
      "“I’ve never met a team that",
      "had a better understanding of",
      "what we do and how we think.”",
    ],
    author: "Ryan Winemiller",
    role: "Head of Marketing, Mosaic",
  },
  {
    id: "testimonial-kestrel",
    lines: [
      "“They turned a fragmented stack",
      "into an editorial platform that",
      "ships twice as fast every week.”",
    ],
    author: "Elena Vance",
    role: "VP of Engineering, Kestrel",
  },
  {
    id: "testimonial-veridian",
    lines: [
      "“Rare clarity across brand and AI—",
      "every workflow they designed felt",
      "inevitable the day it launched.”",
    ],
    author: "Marcus Sterling",
    role: "Chief Product Officer, Veridian",
  },
];

interface HomeTestimonialsSectionProps {
  testimonials?: TestimonialItem[];
  intervalMs?: number;
}

export function HomeTestimonialsSection({
  testimonials = DEFAULT_TESTIMONIALS,
  intervalMs = 5000,
}: HomeTestimonialsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.25 });
  const [activeIndex, setActiveIndex] = useState(0);
  const [exitingIndex, setExitingIndex] = useState<number | null>(null);

  useEffect(() => {
    if (testimonials.length <= 1) {
      return;
    }

    let cleanupTimeoutId: number | undefined;

    const intervalId = window.setInterval(() => {
      setActiveIndex((current) => {
        const next = (current + 1) % testimonials.length;
        setExitingIndex(current);

        cleanupTimeoutId = window.setTimeout(() => {
          setExitingIndex(null);
        }, 980);

        return next;
      });
    }, intervalMs);

    return () => {
      window.clearInterval(intervalId);
      if (cleanupTimeoutId !== undefined) {
        window.clearTimeout(cleanupTimeoutId);
      }
    };
  }, [testimonials.length, intervalMs]);

  const activeQuote = testimonials[activeIndex];
  const exitingQuote =
    exitingIndex !== null ? testimonials[exitingIndex] : null;

  return (
    <section
      ref={sectionRef}
      className="overflow-hidden border-t border-border bg-surface/65 py-32"
    >
      <div className="mx-auto max-w-(--spacing-container) px-6 lg:px-12">
        <div
          className="relative mx-auto max-w-4xl overflow-hidden text-center"
          aria-live="polite"
        >
          {/* Outgoing testimonial: staggered horizontal wave out */}
          {exitingQuote && (
            <figure
              key={`quote-exit-${exitingQuote.id}-${exitingIndex}`}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0"
            >
              <blockquote className="font-serif text-3xl font-normal leading-[1.2] tracking-tight text-ink sm:text-5xl">
                {exitingQuote.lines.map((line, lineIndex) => (
                  <span
                    key={lineIndex}
                    style={{ animationDelay: `${lineIndex * 85}ms` }}
                    className="animate-quote-wave-out block"
                  >
                    {line}
                  </span>
                ))}
              </blockquote>

              <figcaption
                style={{ animationDelay: "240ms" }}
                className="animate-quote-wave-out mt-10"
              >
                <p className="font-serif text-base font-medium text-ink">
                  {exitingQuote.author}
                </p>
                <p className="mt-1 text-xs tracking-wide text-ink-muted">
                  {exitingQuote.role}
                </p>
              </figcaption>
            </figure>
          )}

          {/* Incoming / active testimonial: staggered horizontal wave in */}
          <figure key={`quote-active-${activeQuote.id}-${activeIndex}`}>
            <motion.blockquote
              initial={false}
              animate={{
                opacity: isInView ? 1 : 0,
                y: isInView ? 0 : 56,
                scaleY: isInView ? 1 : 0.88,
              }}
              transition={{
                duration: 0.85,
                delay: 0,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ transformOrigin: "bottom center" }}
              className="font-serif text-3xl font-normal leading-[1.2] tracking-tight text-ink will-change-transform sm:text-5xl"
            >
              {activeQuote.lines.map((line, lineIndex) => (
                <span
                  key={lineIndex}
                  style={{
                    animationDelay: exitingQuote
                      ? `${120 + lineIndex * 95}ms`
                      : "0ms",
                  }}
                  className={
                    exitingQuote ? "animate-quote-wave-in block" : "block"
                  }
                >
                  {line}
                </span>
              ))}
            </motion.blockquote>

            <motion.figcaption
              initial={false}
              animate={{
                opacity: isInView ? 1 : 0,
                y: isInView ? 0 : 40,
                scaleY: isInView ? 1 : 0.85,
              }}
              transition={{
                duration: 0.78,
                delay: isInView ? 0.16 : 0,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                transformOrigin: "bottom center",
                animationDelay: exitingQuote ? "390ms" : "0ms",
              }}
              className={
                exitingQuote
                  ? "animate-quote-wave-in mt-10 will-change-transform"
                  : "mt-10 will-change-transform"
              }
            >
              <p className="font-serif text-base font-medium text-ink">
                {activeQuote.author}
              </p>
              <p className="mt-1 text-xs tracking-wide text-ink-muted">
                {activeQuote.role}
              </p>
            </motion.figcaption>
          </figure>

          <motion.div
            initial={false}
            animate={{
              opacity: isInView ? 1 : 0,
              y: isInView ? 0 : 36,
              scaleY: isInView ? 1 : 0.85,
            }}
            transition={{
              duration: 0.75,
              delay: isInView ? 0.3 : 0,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{ transformOrigin: "bottom center" }}
            className="mt-12 flex flex-col items-center justify-center gap-6 will-change-transform sm:flex-row"
          >
            {testimonials.length > 1 && (
              <div
                className="flex items-center gap-2"
                aria-label="Testimonial slides"
              >
                {testimonials.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (idx === activeIndex) return;
                      setExitingIndex(activeIndex);
                      setActiveIndex(idx);
                      window.setTimeout(() => setExitingIndex(null), 980);
                    }}
                    aria-label={`View testimonial from ${item.author}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === activeIndex
                        ? "w-6 bg-ink"
                        : "w-1.5 bg-ink/25 hover:bg-ink/50"
                    }`}
                  />
                ))}
              </div>
            )}

            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-canvas transition-opacity hover:opacity-85"
            >
              <span>Start Your Story</span>
              <span aria-hidden="true">→</span>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}