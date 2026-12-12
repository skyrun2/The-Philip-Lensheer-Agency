"use client";

import { useRef } from "react";
import Link from "next/link";
import { useScroll } from "motion/react";
import { IdeaToStrandsCanvas } from "./idea-to-strands-canvas";

const CREATION_CHAPTERS = [
  {
    index: "01",
    heading: "A raw spark is not yet a market position.",
    body: "Every enduring brand begins as an intuition—a conviction that the category is missing something vital. Brand creation turns that raw spark into a disciplined strategic thesis, defining who you serve, what you refuse to be, and the territory only you can own.",
  },
  {
    index: "02",
    heading: "Naming, narrative, and architecture built from zero.",
    body: "Before a single visual token is drawn, we engineer the verbal and structural spine of the company: category framing, brand naming, core messaging pillars, and audience psychology—giving your business a blueprint built to scale without losing its edge.",
  },
  {
    index: "03",
    heading: "From foundational blueprint to living brand strands.",
    body: "At The Philip Lensheer Agency, brand creation never stops at a slide deck. We carry your strategic blueprint directly into visual identity and daily execution—threading your original idea seamlessly into every touchpoint your market encounters.",
  },
] as const;

export function BrandCreationSection() {
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  return (
    <section
      ref={sectionRef}
      aria-label="Why Brand Creation Matters With The Philip Lensheer Agency"
      className="relative border-b border-border bg-canvas text-ink"
    >
      <div className="relative mx-auto max-w-(--spacing-container) md:grid md:grid-cols-12 md:gap-10 md:px-6 lg:gap-16 lg:px-12">
        {/* Mobile (< 768px): Sticky white backdrop with high-contrast dark ink Idea-to-Strands animation */}
        <div
          aria-hidden="true"
          className="pointer-events-none sticky top-0 z-0 h-[100svh] w-full overflow-hidden bg-canvas md:hidden"
        >
          <div className="flex h-full w-full items-center justify-center p-4">
            <IdeaToStrandsCanvas
              progress={scrollYProgress}
              variant="light-mobile"
              className="aspect-square w-full max-w-[460px] opacity-90"
            />
          </div>
        </div>

        {/* Left Column: Scrolling Editorial Pitch (ultra-light translucent cards on mobile so white bg + dark strands shine through) */}
        <div className="relative z-10 -mt-[100svh] px-6 py-24 text-ink/90 md:col-span-6 md:mt-0 md:px-0 md:py-32 md:text-ink lg:py-40">
          <div className="rounded-xs border border-ink/10 bg-canvas/20 p-6 backdrop-blur-[0.75px] md:rounded-none md:border-none md:bg-transparent md:p-0 md:backdrop-blur-none">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-ink/60 md:text-ink-muted">
              Why Brand Creation Matters · Partner With TPLA
            </p>

            <h2 className="mt-5 font-sans text-4xl font-medium leading-[1.06] tracking-tight text-ink/90 sm:text-5xl md:text-ink lg:text-[3.5rem]">
              Every category leader begins with a deliberate origin.
            </h2>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/75 md:text-ink-secondary">
              Before design can amplify your signal, brand creation defines what
              you stand for—turning raw founder conviction into an unmistakable
              strategic blueprint.
            </p>
          </div>

          <div className="mt-16 space-y-12 md:mt-24 md:space-y-28 md:border-t md:border-border md:pt-16">
            {CREATION_CHAPTERS.map((chapter) => (
              <article
                key={chapter.index}
                className="max-w-xl rounded-xs border border-ink/10 bg-canvas/20 p-6 backdrop-blur-[0.75px] md:rounded-none md:border-none md:bg-transparent md:p-0 md:backdrop-blur-none"
              >
                <span className="font-mono text-xs tracking-widest text-ink/55 md:text-ink-muted">
                  ({chapter.index})
                </span>
                <h3 className="mt-3 font-sans text-2xl font-medium leading-snug tracking-tight text-ink/90 sm:text-3xl md:text-ink">
                  {chapter.heading}
                </h3>
                <p className="mt-4 text-base leading-relaxed text-ink/75 sm:text-lg md:text-ink-secondary">
                  {chapter.body}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-16 rounded-xs border border-ink/10 bg-canvas/20 p-6 backdrop-blur-[0.75px] md:mt-28 md:rounded-none md:border-x-0 md:border-b-0 md:border-t md:border-border md:bg-transparent md:px-0 md:pb-0 md:pt-12 md:backdrop-blur-none">
            <p className="font-mono text-xs uppercase tracking-widest text-ink/60 md:text-ink-muted">
              Ready to build a brand from the ground up?
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2.5 rounded-full bg-ink px-6 py-3.5 text-sm font-medium tracking-tight text-canvas transition-opacity hover:opacity-85"
              >
                <span>Start a Brand Creation Project</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Right Column (>= 768px): Pinned Dark Square Tile Scrubbing Idea -> Blueprint -> Exiting Strands */}
        <div className="hidden md:col-span-6 md:block">
          <div className="sticky top-0 flex h-screen items-center justify-center py-12">
            <div className="relative flex aspect-square w-full max-w-[560px] items-center justify-center overflow-hidden rounded-2xl border border-border-strong/20 bg-ink p-5 shadow-xs lg:p-6">
              <IdeaToStrandsCanvas
                progress={scrollYProgress}
                variant="dark-tile"
                className="h-full w-full"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}