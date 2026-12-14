Content: "use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useInView, useScroll, type MotionValue } from "motion/react";
import { CursorFillButton } from "@/components/ui/cursor-fill-button";

const EDITORIAL_REVEAL_EASE = [0.22, 1, 0.36, 1] as const;

export interface EditorialChapter {
  index: string;
  heading: string;
  body: string;
}

export interface StickyEditorialShowcaseProps {
  ariaLabel: string;
  eyebrow: string;
  heading: string;
  lead: string;
  chapters: readonly EditorialChapter[];
  ctaPrompt?: string;
  ctaLabel?: string;
  ctaHref?: string;
  /** Render prop receiving scrollYProgress (0..1 across section) for the sticky visual tile */
  renderVisual: (context: {
    scrollYProgress: MotionValue<number>;
    isMobile: boolean;
  }) => ReactNode;
  /** Choose whether mobile (< 768px) renders the animation (`renderVisual`) or custom media (`renderMobileMedia`) */
  mobileMediaMode?: "animation" | "media";
  /** Optional custom media (image/video) rendered on mobile when `mobileMediaMode="media"` */
  renderMobileMedia?: (context: {
    scrollYProgress: MotionValue<number>;
  }) => ReactNode;
  /** Desktop (>= 768px) layout: visual on right (default) or visual on left */
  desktopVisualSide?: "right" | "left";
  /** Mobile (< 768px) layout: overlapping pinned tile with text dissolve, stacked tile above copy, or hidden */
  mobileLayout?: "sticky-overlap" | "stacked" | "hidden";
  /** Mobile (< 768px) sticky-overlap side: tile on top-left & text right-shifted (default), or mirrored */
  mobileVisualSide?: "left" | "right";
  /** Percentage (0..100) up from the bottom of the mobile sticky tile where scrolling text dissolves */
  mobileTextDissolvePct?: number;
  /** Desktop visual frame styling override */
  desktopTileClassName?: string;
  /** Mobile visual frame styling override */
  mobileTileClassName?: string;
  /** Section wrapper styling override */
  sectionClassName?: string;
}

export function StickyEditorialShowcase({
  ariaLabel,
  eyebrow,
  heading,
  lead,
  chapters,
  ctaPrompt,
  ctaLabel,
  ctaHref,
  renderVisual,
  mobileMediaMode = "animation",
  renderMobileMedia,
  desktopVisualSide = "right",
  mobileLayout = "sticky-overlap",
  mobileVisualSide = "left",
  mobileTextDissolvePct = 20,
  desktopTileClassName,
  mobileTileClassName,
  sectionClassName,
}: StickyEditorialShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const mobileStickyScopeRef = useRef<HTMLDivElement>(null);
  const mobileTileRef = useRef<HTMLDivElement>(null);
  const mobileTextColumnRef = useRef<HTMLDivElement>(null);
  const [mobileMaskClipTopPx, setMobileMaskClipTopPx] = useState(0);

  const isInView = useInView(sectionRef, { once: true, amount: 0.14 });
  const headerBlockRef = useRef<HTMLDivElement>(null);
  const isHeaderInView = useInView(headerBlockRef, { once: true, amount: 0.25 });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const isMobileOverlapActive = mobileLayout === "sticky-overlap";
  const isMobileVisualRight = mobileVisualSide === "right";
  const isDesktopVisualLeft = desktopVisualSide === "left";
  const hasCta = Boolean(ctaLabel && ctaHref);

  // Direction the black header enters from based on layout side
  const desktopHeaderInitialX = isDesktopVisualLeft ? 48 : -48;
  const mobileHeaderInitialX = isMobileVisualRight ? -48 : 48;

  const renderMobileVisualContent = () => {
    if (mobileMediaMode === "media" && renderMobileMedia) {
      return renderMobileMedia({ scrollYProgress });
    }
    return renderVisual({ scrollYProgress, isMobile: true });
  };

  useEffect(() => {
    if (!isMobileOverlapActive) {
      setMobileMaskClipTopPx(0);
      return;
    }

    let rafId = 0;

    const updateMobileMaskClip = () => {
      rafId = 0;
      if (window.innerWidth >= 768) {
        setMobileMaskClipTopPx((prev) => (prev === 0 ? prev : 0));
        return;
      }

      const scopeEl = mobileStickyScopeRef.current;
      const tileEl = mobileTileRef.current;
      const textEl = mobileTextColumnRef.current;
      if (!scopeEl || !tileEl || !textEl) return;

      const scopeRect = scopeEl.getBoundingClientRect();
      const tileRect = tileEl.getBoundingClientRect();
      const textRect = textEl.getBoundingClientRect();

      // Release mask once the sticky scope ends so the tile scrolls away cleanly before the CTA enters
      if (scopeRect.bottom <= tileRect.bottom + 4) {
        setMobileMaskClipTopPx((prev) => (prev === 0 ? prev : 0));
        return;
      }

      const clampedDissolveRatio = Math.min(
        1,
        Math.max(0, mobileTextDissolvePct / 100),
      );
      const fadeThresholdY =
        tileRect.bottom - tileRect.height * clampedDissolveRatio;
      const nextClip = Math.max(0, Math.round(fadeThresholdY - textRect.top));

      setMobileMaskClipTopPx((prev) =>
        Math.abs(prev - nextClip) >= 1 ? nextClip : prev,
      );
    };

    const scheduleUpdate = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(updateMobileMaskClip);
    };

    updateMobileMaskClip();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [isMobileOverlapActive, mobileTextDissolvePct]);

  const mobileTextFadeMask =
    isMobileOverlapActive && mobileMaskClipTopPx > 0
      ? `linear-gradient(to bottom, transparent 0px, transparent ${Math.max(0, mobileMaskClipTopPx - 26)}px, #000 ${mobileMaskClipTopPx}px, #000 100%)`
      : undefined;

  return (
    <section
      ref={sectionRef}
      aria-label={ariaLabel}
      className={
        sectionClassName ??
        "relative border-b border-border bg-canvas text-ink"
      }
    >
      <div className="relative mx-auto max-w-(--spacing-container) md:grid md:grid-cols-12 md:gap-10 md:px-6 lg:gap-16 lg:px-12">
        {/* Editorial Column */}
        <div
          className={`relative pb-24 text-ink md:col-span-6 md:px-0 md:py-32 lg:py-40 ${
            isDesktopVisualLeft ? "md:order-2" : "md:order-1"
          }`}
        >
          {/* Mobile (< 768px): Optional Stacked Top Visual (Step 1: Visual loads in first) */}
          {mobileLayout === "stacked" && (
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={
                isInView
                  ? { opacity: 1, y: 0, scale: 1 }
                  : { opacity: 0, y: 24, scale: 0.96 }
              }
              transition={{ duration: 0.72, delay: 0, ease: EDITORIAL_REVEAL_EASE }}
              className="px-6 pt-12 pb-6 md:hidden"
            >
              <div
                className={
                  mobileTileClassName ??
                  "mx-auto flex aspect-square w-full max-w-[345px] items-center justify-center overflow-hidden rounded-2xl bg-ink p-3 shadow-md"
                }
              >
                {renderMobileVisualContent()}
              </div>
            </motion.div>
          )}

          {/* Sticky scope ends right when the editorial chapters finish, so the mobile tile scrolls away before the CTA enters */}
          <div ref={mobileStickyScopeRef} className="relative">
            {isMobileOverlapActive && (
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 z-10 flex items-start px-4 pt-4 md:hidden ${
                  isMobileVisualRight ? "justify-end" : "justify-start"
                }`}
              >
                <motion.div
                  ref={mobileTileRef}
                  initial={{
                    opacity: 0,
                    x: isMobileVisualRight ? 36 : -36,
                    scale: 0.96,
                  }}
                  animate={
                    isInView
                      ? { opacity: 1, x: 0, scale: 1 }
                      : {
                          opacity: 0,
                          x: isMobileVisualRight ? 36 : -36,
                          scale: 0.96,
                        }
                  }
                  transition={{
                    duration: 0.72,
                    delay: 0,
                    ease: EDITORIAL_REVEAL_EASE,
                  }}
                  className={
                    mobileTileClassName ??
                    "sticky top-4 flex aspect-square h-auto w-[69%] max-w-[345px] shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-ink p-3 shadow-md"
                  }
                >
                  {renderMobileVisualContent()}
                </motion.div>
              </div>
            )}

            <div
              ref={mobileTextColumnRef}
              style={
                mobileTextFadeMask
                  ? {
                      maskImage: mobileTextFadeMask,
                      WebkitMaskImage: mobileTextFadeMask,
                    }
                  : undefined
              }
              className={`relative z-20 ${
                isMobileOverlapActive
                  ? isMobileVisualRight
                    ? "mr-[38%] pt-[calc(min(69vw,345px)-1.5rem)] pl-5 md:mr-0 md:pt-0 md:pl-0"
                    : "ml-[38%] pt-[calc(min(69vw,345px)-1.5rem)] pr-5 md:ml-0 md:pt-0 md:pr-0"
                  : mobileLayout === "hidden"
                    ? "px-6 pt-20 md:px-0 md:pt-0"
                    : "px-6 pt-2 md:px-0 md:pt-0"
              }`}
            >
              <div ref={headerBlockRef}>
                {/* Desktop black header: enters first from left (when visual is right) or right (when visual is left) once in view */}
                <div className="hidden overflow-hidden md:block">
                  <motion.h2
                    initial={{ x: desktopHeaderInitialX, opacity: 0 }}
                    animate={
                      isHeaderInView
                        ? { x: 0, opacity: 1 }
                        : { x: desktopHeaderInitialX, opacity: 0 }
                    }
                    transition={{
                      duration: 0.76,
                      delay: 0.48,
                      ease: EDITORIAL_REVEAL_EASE,
                    }}
                    className="font-sans text-4xl font-medium leading-[1.06] tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]"
                  >
                    {heading}
                  </motion.h2>
                </div>

                {/* Mobile black header: enters first from opposite side of the mobile visual tile once in view */}
                <div className="overflow-hidden md:hidden">
                  <motion.h2
                    initial={{ x: mobileHeaderInitialX, opacity: 0 }}
                    animate={
                      isHeaderInView
                        ? { x: 0, opacity: 1 }
                        : { x: mobileHeaderInitialX, opacity: 0 }
                    }
                    transition={{
                      duration: 0.76,
                      delay: 0.48,
                      ease: EDITORIAL_REVEAL_EASE,
                    }}
                    className="font-sans text-4xl font-medium leading-[1.06] tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]"
                  >
                    {heading}
                  </motion.h2>
                </div>

                {/* Grey eyebrow & lead subtext rise from the ground after the black header finishes */}
                <div className="overflow-hidden">
                  <motion.p
                    initial={{ y: 24, opacity: 0 }}
                    animate={
                      isHeaderInView
                        ? { y: 0, opacity: 1 }
                        : { y: 24, opacity: 0 }
                    }
                    transition={{
                      duration: 0.68,
                      delay: 1.26,
                      ease: EDITORIAL_REVEAL_EASE,
                    }}
                    className="mt-5 font-mono text-xs uppercase tracking-[0.22em] text-ink-muted"
                  >
                    {eyebrow}
                  </motion.p>
                </div>

                <div className="overflow-hidden">
                  <motion.p
                    initial={{ y: 36, opacity: 0 }}
                    animate={
                      isHeaderInView
                        ? { y: 0, opacity: 1 }
                        : { y: 36, opacity: 0 }
                    }
                    transition={{
                      duration: 0.74,
                      delay: 1.34,
                      ease: EDITORIAL_REVEAL_EASE,
                    }}
                    className="mt-6 max-w-xl text-lg leading-relaxed text-ink-secondary"
                  >
                    {lead}
                  </motion.p>
                </div>
              </div>

              {chapters.length > 0 && (
                <div className="mt-16 space-y-12 border-t border-border pt-12 md:mt-24 md:space-y-28 md:pt-16">
                  {chapters.map((chapter) => (
                    <motion.article
                      key={chapter.index}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true, amount: 0.3 }}
                      className="max-w-xl"
                    >
                      {/* Black chapter header loads in first when this chapter scrolls into view */}
                      <div className="hidden overflow-hidden md:block">
                        <motion.h3
                          variants={{
                            hidden: { x: desktopHeaderInitialX, opacity: 0 },
                            visible: {
                              x: 0,
                              opacity: 1,
                              transition: {
                                duration: 0.72,
                                delay: 0.08,
                                ease: EDITORIAL_REVEAL_EASE,
                              },
                            },
                          }}
                          className="font-sans text-2xl font-medium leading-snug tracking-tight text-ink sm:text-3xl"
                        >
                          {chapter.heading}
                        </motion.h3>
                      </div>

                      <div className="overflow-hidden md:hidden">
                        <motion.h3
                          variants={{
                            hidden: { x: mobileHeaderInitialX, opacity: 0 },
                            visible: {
                              x: 0,
                              opacity: 1,
                              transition: {
                                duration: 0.72,
                                delay: 0.08,
                                ease: EDITORIAL_REVEAL_EASE,
                              },
                            },
                          }}
                          className="font-sans text-2xl font-medium leading-snug tracking-tight text-ink sm:text-3xl"
                        >
                          {chapter.heading}
                        </motion.h3>
                      </div>

                      {/* Grey index & body subtext rise from the ground after the black chapter header */}
                      <div className="overflow-hidden">
                        <motion.span
                          variants={{
                            hidden: { y: 20, opacity: 0 },
                            visible: {
                              y: 0,
                              opacity: 1,
                              transition: {
                                duration: 0.64,
                                delay: 0.82,
                                ease: EDITORIAL_REVEAL_EASE,
                              },
                            },
                          }}
                          className="mt-3 block font-mono text-xs tracking-widest text-ink-muted"
                        >
                          ({chapter.index})
                        </motion.span>
                      </div>

                      <div className="overflow-hidden">
                        <motion.p
                          variants={{
                            hidden: { y: 32, opacity: 0 },
                            visible: {
                              y: 0,
                              opacity: 1,
                              transition: {
                                duration: 0.72,
                                delay: 0.9,
                                ease: EDITORIAL_REVEAL_EASE,
                              },
                            },
                          }}
                          className="mt-4 text-base leading-relaxed text-ink-secondary sm:text-lg"
                        >
                          {chapter.body}
                        </motion.p>
                      </div>
                    </motion.article>
                  ))}
                </div>
              )}
            </div>
          </div>

          {hasCta && (
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={isInView ? { y: 0, opacity: 1 } : { y: 24, opacity: 0 }}
              transition={{
                duration: 0.7,
                delay: 1.18,
                ease: EDITORIAL_REVEAL_EASE,
              }}
              className="relative z-20 mt-16 px-6 pt-2 text-center md:mt-28 md:border-t md:border-border md:px-0 md:pt-12 md:text-left"
            >
              {ctaPrompt && (
                <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
                  {ctaPrompt}
                </p>
              )}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-4 md:justify-start">
                <CursorFillButton
                  href={ctaHref!}
                  defaultBgClassName="bg-ink"
                  hoverBgClassName="bg-canvas"
                  defaultTextClassName="text-canvas"
                  hoverTextClassName="text-ink"
                  className="border border-border-strong px-6 py-3.5 text-sm"
                >
                  {ctaLabel}
                </CursorFillButton>
              </div>
            </motion.div>
          )}
        </div>

        {/* Desktop (>= 768px): Pinned Sticky Square Visual Tile (Step 1: Animation loads in first) */}
        <div
          className={`hidden md:col-span-6 md:block ${
            isDesktopVisualLeft ? "md:order-1" : "md:order-2"
          }`}
        >
          <div className="sticky top-0 flex h-screen items-center justify-center py-12">
            <motion.div
              initial={{
                opacity: 0,
                x: isDesktopVisualLeft ? -44 : 44,
                scale: 0.96,
              }}
              animate={
                isInView
                  ? { opacity: 1, x: 0, scale: 1 }
                  : {
                      opacity: 0,
                      x: isDesktopVisualLeft ? -44 : 44,
                      scale: 0.96,
                    }
              }
              transition={{
                duration: 0.78,
                delay: 0,
                ease: EDITORIAL_REVEAL_EASE,
              }}
              className={
                desktopTileClassName ??
                "relative flex aspect-square w-full max-w-[560px] items-center justify-center overflow-hidden rounded-2xl border border-border-strong/20 bg-ink p-5 shadow-xs lg:p-6"
              }
            >
              {renderVisual({ scrollYProgress, isMobile: false })}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}