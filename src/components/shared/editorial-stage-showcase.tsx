"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useInView } from "motion/react";
import { CursorFillButton } from "@/components/ui/cursor-fill-button";
import { cn } from "@/utils/cn";

const DEFAULT_SLIDE_AUTO_ADVANCE_MS = 6500;
const EDITORIAL_STAGE_REVEAL_EASE = [0.22, 1, 0.36, 1] as const;

export interface EditorialStageSlide {
  index: string;
  label: string;
  heading: string;
  body: string;
}

export type EditorialHeadlineLine =
  | string
  | {
      text: string;
      isMuted?: boolean;
    };

export interface EditorialStageShowcaseProps {
  ariaLabel: string;
  eyebrow: string;
  headlineLines: readonly EditorialHeadlineLine[];
  topMedia?: ReactNode;
  isTopMediaFeathered?: boolean;
  topMediaWrapperClassName?: string;
  stage: ReactNode;
  subheading: string;
  subEyebrow: string;
  slides: readonly EditorialStageSlide[];
  slidesAriaLabel: string;
  autoAdvanceMs?: number;
  ctaPrompt?: string;
  ctaLabel?: string;
  ctaHref?: string;
  tone?: "dark" | "light";
  sectionClassName?: string;
}

export function EditorialStageShowcase({
  ariaLabel,
  eyebrow,
  headlineLines,
  topMedia,
  isTopMediaFeathered = true,
  topMediaWrapperClassName,
  stage,
  subheading,
  subEyebrow,
  slides,
  slidesAriaLabel,
  autoAdvanceMs = DEFAULT_SLIDE_AUTO_ADVANCE_MS,
  ctaPrompt,
  ctaLabel,
  ctaHref,
  tone = "dark",
  sectionClassName,
}: EditorialStageShowcaseProps) {
  const topMediaRef = useRef<HTMLDivElement>(null);
  const topHeadlineRef = useRef<HTMLDivElement>(null);
  const bottomStageRef = useRef<HTMLDivElement>(null);
  const bottomTextBlockRef = useRef<HTMLDivElement>(null);

  const isTopMediaInView = useInView(topMediaRef, { once: true, amount: 0.25 });
  const isTopHeadlineInView = useInView(topHeadlineRef, {
    once: true,
    amount: 0.25,
  });
  const isBottomStageInView = useInView(bottomStageRef, {
    once: true,
    amount: 0.25,
  });
  const isBottomTextInView = useInView(bottomTextBlockRef, {
    once: true,
    amount: 0.25,
  });

  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const isDarkTone = tone === "dark";
  const hasTopMedia = Boolean(topMedia);
  const hasCta = Boolean(ctaLabel && ctaHref);
  const totalSlides = slides.length;
  const currentSlide = slides[activeSlideIndex] ?? slides[0];

  useEffect(() => {
    if (!isAutoPlaying || totalSlides <= 1) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReducedMotion) return;

    const intervalId = window.setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % totalSlides);
    }, autoAdvanceMs);

    return () => window.clearInterval(intervalId);
  }, [autoAdvanceMs, isAutoPlaying, totalSlides]);

  const handlePreviousSlide = () => {
    if (totalSlides === 0) return;
    setActiveSlideIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
    setIsAutoPlaying(false);
  };

  const handleNextSlide = () => {
    if (totalSlides === 0) return;
    setActiveSlideIndex((prev) => (prev + 1) % totalSlides);
    setIsAutoPlaying(false);
  };

  const handleToggleAutoPlay = () => {
    setIsAutoPlaying((prev) => !prev);
  };

  return (
    <section
      aria-label={ariaLabel}
      className={cn(
        "relative overflow-hidden border-b py-24 sm:py-32 lg:py-40",
        isDarkTone
          ? "border-canvas/15 bg-ink-secondary text-canvas"
          : "border-border bg-canvas text-ink",
        sectionClassName,
      )}
    >
      <div className="mx-auto max-w-(--spacing-container) px-6 lg:px-12">
        <p
          className={cn(
            "mb-10 font-mono text-xs uppercase tracking-[0.22em]",
            isDarkTone ? "text-canvas/65" : "text-ink-muted",
          )}
        >
          {eyebrow}
        </p>

        {/* Part 1: Optional Feathered Media on Left + Right-Aligned Overlapping Stacked Headline */}
        <div className="relative flex flex-col md:flex-row md:items-center md:justify-end">
          {hasTopMedia ? (
            <motion.div
              ref={topMediaRef}
              initial={{ x: -56, opacity: 0 }}
              animate={
                isTopMediaInView ? { x: 0, opacity: 1 } : { x: -56, opacity: 0 }
              }
              transition={{
                duration: 0.8,
                delay: 0,
                ease: EDITORIAL_STAGE_REVEAL_EASE,
              }}
              className={cn(
                "relative z-10 w-full max-w-lg md:mr-auto md:w-[54%] md:max-w-none lg:w-[50%]",
                topMediaWrapperClassName,
              )}
            >
              {isTopMediaFeathered ? (
                <div className="relative aspect-video w-full overflow-hidden rounded-sm [mask-image:radial-gradient(ellipse_88%_88%_at_50%_50%,black_62%,transparent_100%)] [-webkit-mask-image:radial-gradient(ellipse_88%_88%_at_50%_50%,black_62%,transparent_100%)]">
                  {topMedia}
                </div>
              ) : (
                topMedia
              )}
            </motion.div>
          ) : null}

          <div
            ref={topHeadlineRef}
            className={cn(
              "relative z-20 w-full overflow-hidden text-right",
              hasTopMedia
                ? "-mt-20 md:mt-0 md:-ml-[28%] md:w-[74%] lg:-ml-[26%] lg:w-[72%]"
                : "md:w-[82%] lg:w-[78%]",
            )}
          >
            <motion.h2
              initial={{ x: 64, opacity: 0 }}
              animate={
                isTopHeadlineInView
                  ? { x: 0, opacity: 1 }
                  : { x: 64, opacity: 0 }
              }
              transition={{
                duration: 0.82,
                delay: hasTopMedia ? 0.35 : 0,
                ease: EDITORIAL_STAGE_REVEAL_EASE,
              }}
              className={cn(
                "flex flex-col items-end font-sans text-[clamp(2rem,5.35vw,4.75rem)] font-medium uppercase leading-[0.94] tracking-[-0.03em]",
                isDarkTone
                  ? "text-canvas drop-shadow-[0_2px_22px_rgba(0,0,0,0.55)]"
                  : "text-ink",
              )}
            >
              {headlineLines.map((line, index) => {
                const normalizedLine =
                  typeof line === "string"
                    ? { text: line, isMuted: false }
                    : line;

                return (
                  <span
                    key={`${index}-${normalizedLine.text}`}
                    className={
                      normalizedLine.isMuted
                        ? isDarkTone
                          ? "text-canvas/25"
                          : "text-ink/25"
                        : undefined
                    }
                  >
                    {normalizedLine.text}
                  </span>
                );
              })}
            </motion.h2>
          </div>
        </div>

        {/* Part 2: Interactive Stage (Left, 1st) + Big Text from Right (2nd) + Smaller Text & Slide Deck from Base (3rd) */}
        <div className="mt-24 pt-12 md:mt-32 md:grid md:grid-cols-12 md:items-center md:gap-10 md:pt-16 lg:gap-16">
          {/* Left Column: Stage enters from the left once in view */}
          <motion.div
            ref={bottomStageRef}
            initial={{ x: -56, opacity: 0 }}
            animate={
              isBottomStageInView
                ? { x: 0, opacity: 1 }
                : { x: -56, opacity: 0 }
            }
            transition={{
              duration: 0.8,
              delay: 0,
              ease: EDITORIAL_STAGE_REVEAL_EASE,
            }}
            className="flex justify-center md:col-span-6 md:justify-start"
          >
            {stage}
          </motion.div>

          {/* Right Column: Triggers its own sequence when scrolled into view (essential when stacked on mobile) */}
          <div ref={bottomTextBlockRef} className="mt-14 md:col-span-6 md:mt-0">
            <div className="overflow-hidden">
              <motion.h3
                initial={{ x: 56, opacity: 0 }}
                animate={
                  isBottomTextInView
                    ? { x: 0, opacity: 1 }
                    : { x: 56, opacity: 0 }
                }
                transition={{
                  duration: 0.78,
                  delay: 0.35,
                  ease: EDITORIAL_STAGE_REVEAL_EASE,
                }}
                className={cn(
                  "font-sans text-3xl font-medium leading-[1.1] tracking-tight sm:text-4xl lg:text-[2.75rem]",
                  isDarkTone ? "text-canvas" : "text-ink",
                )}
              >
                {subheading}
              </motion.h3>
            </div>

            <div className="overflow-hidden">
              <motion.p
                initial={{ y: 24, opacity: 0 }}
                animate={
                  isBottomTextInView
                    ? { y: 0, opacity: 1 }
                    : { y: 24, opacity: 0 }
                }
                transition={{
                  duration: 0.68,
                  delay: 0.9,
                  ease: EDITORIAL_STAGE_REVEAL_EASE,
                }}
                className={cn(
                  "mt-4 font-mono text-xs uppercase tracking-[0.22em]",
                  isDarkTone ? "text-canvas/65" : "text-ink-muted",
                )}
              >
                {subEyebrow}
              </motion.p>
            </div>

            {/* Interactive Slide Deck Container rising from base after big text */}
            {currentSlide ? (
              <motion.div
                initial={{ y: 36, opacity: 0 }}
                animate={
                  isBottomTextInView
                    ? { y: 0, opacity: 1 }
                    : { y: 36, opacity: 0 }
                }
                transition={{
                  duration: 0.74,
                  delay: 1.0,
                  ease: EDITORIAL_STAGE_REVEAL_EASE,
                }}
                aria-roledescription="carousel"
                aria-label={slidesAriaLabel}
                className="mt-10"
              >
                <div
                  key={currentSlide.index}
                  role="tabpanel"
                  aria-label={`${currentSlide.index} ${currentSlide.label}`}
                  className="min-h-[168px] animate-quote-wave-in sm:min-h-[152px]"
                >
                  <div
                    className={cn(
                      "flex items-center gap-3 font-mono text-xs tracking-widest",
                      isDarkTone ? "text-canvas/55" : "text-ink-muted",
                    )}
                  >
                    <span>({currentSlide.index})</span>
                    <span>/</span>
                    <span className="uppercase">{currentSlide.label}</span>
                  </div>

                  <h4
                    className={cn(
                      "mt-3 font-sans text-xl font-medium leading-snug tracking-tight sm:text-2xl",
                      isDarkTone ? "text-canvas" : "text-ink",
                    )}
                  >
                    {currentSlide.heading}
                  </h4>

                  <p
                    className={cn(
                      "mt-3 max-w-xl text-base leading-relaxed",
                      isDarkTone ? "text-canvas/75" : "text-ink-secondary",
                    )}
                  >
                    {currentSlide.body}
                  </p>
                </div>

                {/* Manual Slide Controls & Play/Pause Toggle */}
                <div className="mt-6 flex items-center justify-between pt-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePreviousSlide}
                      aria-label="Previous slide"
                      className={cn(
                        "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors",
                        isDarkTone
                          ? "text-canvas/85 hover:bg-canvas hover:text-ink"
                          : "text-ink/85 hover:bg-ink hover:text-canvas",
                      )}
                    >
                      <span aria-hidden="true">←</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleNextSlide}
                      aria-label="Next slide"
                      className={cn(
                        "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors",
                        isDarkTone
                          ? "text-canvas/85 hover:bg-canvas hover:text-ink"
                          : "text-ink/85 hover:bg-ink hover:text-canvas",
                      )}
                    >
                      <span aria-hidden="true">→</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleAutoPlay}
                      aria-label={isAutoPlaying ? "Pause slides" : "Play slides"}
                      className={cn(
                        "ml-1 inline-flex h-9 cursor-pointer items-center gap-2 rounded-full px-3.5 font-mono text-[11px] uppercase tracking-widest transition-colors",
                        isDarkTone
                          ? "text-canvas/85 hover:bg-canvas hover:text-ink"
                          : "text-ink/85 hover:bg-ink hover:text-canvas",
                      )}
                    >
                      {isAutoPlaying ? (
                        <>
                          <svg
                            className="h-3.5 w-3.5"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                          >
                            <rect x="6" y="4" width="4" height="16" rx="1" />
                            <rect x="14" y="4" width="4" height="16" rx="1" />
                          </svg>
                          <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <svg
                            className="h-3.5 w-3.5"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                          >
                            <path d="M8 5.14v14l11-7-11-7z" />
                          </svg>
                          <span>Play</span>
                        </>
                      )}
                    </button>
                  </div>

                  <span
                    className={cn(
                      "font-mono text-xs tracking-widest",
                      isDarkTone ? "text-canvas/60" : "text-ink-muted",
                    )}
                  >
                    {currentSlide.index} /{" "}
                    {String(totalSlides).padStart(2, "0")}
                  </span>
                </div>
              </motion.div>
            ) : null}

            {/* Independent Section CTA rising from base */}
            {hasCta ? (
              <motion.div
                initial={{ y: 28, opacity: 0 }}
                animate={
                  isBottomTextInView
                    ? { y: 0, opacity: 1 }
                    : { y: 28, opacity: 0 }
                }
                transition={{
                  duration: 0.7,
                  delay: 1.12,
                  ease: EDITORIAL_STAGE_REVEAL_EASE,
                }}
                className="mt-10 pt-2"
              >
                {ctaPrompt ? (
                  <p
                    className={cn(
                      "font-mono text-xs uppercase tracking-widest",
                      isDarkTone ? "text-canvas/60" : "text-ink-muted",
                    )}
                  >
                    {ctaPrompt}
                  </p>
                ) : null}
                <div className="mt-5 flex flex-wrap items-center gap-4">
                  <CursorFillButton
                    href={ctaHref as string}
                    defaultBgClassName={isDarkTone ? "bg-canvas" : "bg-ink"}
                    hoverBgClassName={isDarkTone ? "bg-ink" : "bg-canvas"}
                    defaultTextClassName={isDarkTone ? "text-ink" : "text-canvas"}
                    hoverTextClassName={isDarkTone ? "text-canvas" : "text-ink"}
                    className={cn(
                      "border px-6 py-3.5 text-sm",
                      isDarkTone ? "border-canvas/45" : "border-border-strong",
                    )}
                  >
                    {ctaLabel}
                  </CursorFillButton>
                </div>
              </motion.div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}