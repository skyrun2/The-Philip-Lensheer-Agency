"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useScroll } from "motion/react";
import { TplaStrandsCanvas } from "./tpla-strands-canvas";

const PITCH_CHAPTERS = [
  {
    index: "01",
    heading: "Great brand design commands authority before a word is read.",
    body: "Markets rarely reward capability in isolation—they reward visual conviction. When your typography, identity mark, and graphic language carry unmistakable precision, buyers immediately recognize your caliber and why you command premium value.",
  },
  {
    index: "02",
    heading: "Inconsistent visuals quietly tax every campaign you ship.",
    body: "Improvised layouts, mismatched palettes, and ad-hoc templates force your audience to re-learn who you are at every touchpoint. A cohesive visual system turns every deck, interface, and campaign into compounding recognition.",
  },
  {
    index: "03",
    heading: "Engineered as a living design system, not a one-off logo.",
    body: "At The Philip Lensheer Agency, we craft end-to-end brand design—from foundational identity and typographic hierarchy to modular design tokens and rollout guidelines—so your team executes with effortless consistency across every medium.",
  },
] as const;

export function BrandPitchSection() {
  const sectionRef = useRef<HTMLElement>(null);

  // 0 when the top of the section reaches the top of the viewport,
  // 1 when the bottom of the section reaches the bottom of the viewport—
  // keeping the pinned canvas in exact 1:1 lockstep with the scrolling copy.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Mobile-only (< 768px): continuously interpolate global theme tokens with scroll position
  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 767px)");
    const rootElement = document.documentElement;
    let rafId: number | null = null;
    let currentMix = 0;

    const THEME_TOKENS: ReadonlyArray<{
      name: string;
      light: [number, number, number];
      dark: [number, number, number];
    }> = [
      { name: "--token-canvas", light: [255, 255, 255], dark: [0, 0, 0] },
      { name: "--token-surface", light: [245, 245, 245], dark: [18, 18, 18] },
      {
        name: "--token-surface-elevated",
        light: [235, 235, 235],
        dark: [28, 28, 28],
      },
      { name: "--token-ink", light: [0, 0, 0], dark: [255, 255, 255] },
      {
        name: "--token-ink-secondary",
        light: [64, 64, 64],
        dark: [212, 212, 212],
      },
      {
        name: "--token-ink-muted",
        light: [115, 115, 115],
        dark: [138, 138, 138],
      },
      { name: "--token-border", light: [229, 229, 229], dark: [38, 38, 38] },
      {
        name: "--token-border-strong",
        light: [0, 0, 0],
        dark: [255, 255, 255],
      },
      { name: "--token-accent", light: [0, 0, 0], dark: [255, 255, 255] },
      { name: "--token-accent-ink", light: [255, 255, 255], dark: [0, 0, 0] },
    ];

    const smoothstep = (edge0: number, edge1: number, x: number) => {
      const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
      return t * t * (3 - 2 * t);
    };

    const clearTokenOverrides = () => {
      for (const token of THEME_TOKENS) {
        rootElement.style.removeProperty(token.name);
      }
      rootElement.classList.remove("dark");
    };

    const applyThemeMix = (mix: number) => {
      if (mix <= 0.001) {
        clearTokenOverrides();
        return;
      }

      rootElement.classList.toggle("dark", mix >= 0.5);

      for (const token of THEME_TOKENS) {
        const r = Math.round(
          token.light[0] + (token.dark[0] - token.light[0]) * mix,
        );
        const g = Math.round(
          token.light[1] + (token.dark[1] - token.light[1]) * mix,
        );
        const b = Math.round(
          token.light[2] + (token.dark[2] - token.light[2]) * mix,
        );
        rootElement.style.setProperty(token.name, `rgb(${r} ${g} ${b})`);
      }
    };

    const getTargetMix = (): number => {
      if (!mobileQuery.matches || !sectionRef.current) return 0;

      const rect = sectionRef.current.getBoundingClientRect();
      const vh = window.innerHeight;

      // Smoothly ramp in as section top rises from 88% to 22% of viewport height
      const enterProgress = smoothstep(vh * 0.88, vh * 0.22, rect.top);
      // Smoothly ramp out as section bottom rises from 78% to 12% of viewport height
      const exitProgress = smoothstep(vh * 0.12, vh * 0.78, rect.bottom);

      return Math.min(enterProgress, exitProgress);
    };

    const tick = () => {
      const targetMix = getTargetMix();
      // Gentle exponential damping so fast flicks and slow drags both feel fluid
      const delta = targetMix - currentMix;

      if (Math.abs(delta) > 0.001) {
        currentMix += delta * 0.16;
        applyThemeMix(currentMix);
        rafId = window.requestAnimationFrame(tick);
      } else if (currentMix !== targetMix) {
        currentMix = targetMix;
        applyThemeMix(currentMix);
        rafId = null;
      } else {
        rafId = null;
      }
    };

    const scheduleTick = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    // Snap immediately to initial scroll state without startup lag
    currentMix = getTargetMix();
    applyThemeMix(currentMix);

    window.addEventListener("scroll", scheduleTick, { passive: true });
    window.addEventListener("resize", scheduleTick);
    mobileQuery.addEventListener("change", scheduleTick);

    return () => {
      window.removeEventListener("scroll", scheduleTick);
      window.removeEventListener("resize", scheduleTick);
      mobileQuery.removeEventListener("change", scheduleTick);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      clearTokenOverrides();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Why Brand Design Matters With The Philip Lensheer Agency"
      className="relative border-b border-border bg-canvas text-ink"
    >
      <div className="relative mx-auto max-w-(--spacing-container) md:grid md:grid-cols-12 md:gap-10 md:px-6 lg:gap-16 lg:px-12">
        {/* Mobile (< 768px): Sticky full-bleed dark TPLA animation pinned behind the scrolling copy */}
        <div
          aria-hidden="true"
          className="pointer-events-none sticky top-0 z-0 h-[100svh] w-full overflow-hidden bg-[#000000] md:hidden"
        >
          <div className="flex h-full w-full items-center justify-center p-4">
            <TplaStrandsCanvas
              progress={scrollYProgress}
              className="aspect-square w-full max-w-[460px] opacity-95 brightness-125"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-[#000000]/55 via-[#000000]/35 to-[#000000]/60" />
        </div>

        {/* Left Column: Scrolling Editorial Pitch (pulled up over the sticky background on mobile) */}
        <div className="relative z-10 -mt-[100svh] px-6 py-24 text-ink transition-colors duration-300 md:col-span-6 md:mt-0 md:px-0 md:py-32 lg:py-40">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-ink-muted">
            Why Brand Design Matters · Partner With TPLA
          </p>

          <h2 className="mt-5 font-sans text-4xl font-medium leading-[1.06] tracking-tight sm:text-5xl lg:text-[3.5rem]">
            Design is the visible proof of your standard.
          </h2>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-secondary">
            Before a prospect reads a single line of copy or books a call, your
            brand design has already answered whether you are intentional,
            credible, and built to lead.
          </p>

          <div className="mt-16 space-y-20 border-t border-border pt-14 md:mt-24 md:space-y-28 md:pt-16">
            {PITCH_CHAPTERS.map((chapter) => (
              <article key={chapter.index} className="max-w-xl">
                <span className="font-mono text-xs tracking-widest text-ink-muted">
                  ({chapter.index})
                </span>
                <h3 className="mt-3 font-sans text-2xl font-medium leading-snug tracking-tight sm:text-3xl">
                  {chapter.heading}
                </h3>
                <p className="mt-4 text-base leading-relaxed text-ink-secondary sm:text-lg">
                  {chapter.body}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-20 border-t border-border pt-12 md:mt-28">
            <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
              Ready to elevate your visual system?
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2.5 rounded-full bg-ink px-6 py-3.5 text-sm font-medium tracking-tight text-canvas transition-opacity hover:opacity-85"
              >
                <span>Start a Brand Design Project</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Right Column (>= 768px): Pinned Dark Square Tile Scrubbing TPLA Strands on Scroll */}
        <div className="hidden md:col-span-6 md:block">
          <div className="sticky top-0 flex h-screen items-center justify-center py-12">
            <div className="relative flex aspect-square w-full max-w-[560px] items-center justify-center overflow-hidden rounded-2xl border border-border-strong/20 bg-ink p-5 shadow-xs lg:p-6">
              <TplaStrandsCanvas
                progress={scrollYProgress}
                className="h-full w-full"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}