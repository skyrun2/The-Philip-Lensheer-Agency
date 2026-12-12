"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { DominoFlipGridText } from "@/components/shared/domino-flip-grid-text";

const BRAND_HERO_IMAGE_URL =
  "https://unsplash.com/photos/K4sl1pmwb3w/download?force=true&w=2400";

const BRAND_PILLARS = [
  "Brand Creation",
  "Brand Design",
  "Social Media Handling",
] as const;

const HEADLINE_LINES = [
  { text: "Shaping brands", muted: false },
  { text: "built from zero", muted: false },
  { text: "to cultural clarity.", muted: true },
] as const;

const RESURRECT_EASE = [0.22, 1, 0.36, 1] as const;

export function BrandHero() {
  const heroContainerRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [isImageReady, setIsImageReady] = useState(false);
  const [hasBackgroundLanded, setHasBackgroundLanded] = useState(false);

  const { scrollYProgress } = useScroll({
    target: heroContainerRef,
    offset: ["start start", "end start"],
  });

  // Oversized background image drift and subtle scale settle as the user scrolls
  const imageTranslateY = useTransform(scrollYProgress, [0, 1], ["-4%", "14%"]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.12, 1.02]);
  const overlayOpacity = useTransform(scrollYProgress, [0, 0.85], [0.42, 0.68]);

  // Staggered foreground typography scroll drift
  const eyebrowY = useTransform(scrollYProgress, [0, 1], [0, -34]);
  const headlineY = useTransform(scrollYProgress, [0, 1], [0, -68]);
  const bodyY = useTransform(scrollYProgress, [0, 1], [0, -44]);
  const ctaY = useTransform(scrollYProgress, [0, 1], [0, -24]);

  return (
    <section
      ref={heroContainerRef}
      aria-label="Brand Creation, Design, and Social Media"
      className="relative min-h-[125svh] w-full overflow-hidden sm:min-h-[140svh] lg:min-h-[152svh] border-b border-border bg-[#595959] text-canvas"
    >
      {/* Stage 1: Slanted Rise Starting 10% From Top (Left Edge Aligns Top First) */}
      <motion.div
        initial={{
          opacity: 0,
          y: "10%",
          rotate: -3.2,
          scale: 1.08,
        }}
        animate={
          isImageReady
            ? {
                opacity: 1,
                y: "0%",
                rotate: 0,
                scale: 1,
              }
            : {
                opacity: 0,
                y: "10%",
                rotate: -3.2,
                scale: 1.08,
              }
        }
        transition={{
          opacity: { duration: 0.24, ease: "easeOut" },
          y: { duration: 0.95, ease: RESURRECT_EASE },
          rotate: { duration: 1.05, ease: RESURRECT_EASE },
          scale: { duration: 1.05, ease: RESURRECT_EASE },
        }}
        onAnimationComplete={() => {
          if (isImageReady) {
            setHasBackgroundLanded(true);
          }
        }}
        style={{ transformOrigin: "0% 0%" }}
        className="pointer-events-none absolute inset-0 will-change-transform"
      >
        {/* Oversized Scroll-Linked Photographic Backdrop */}
        <motion.div
          style={{ y: imageTranslateY, scale: imageScale }}
          className="absolute -inset-y-[10%] inset-x-0 will-change-transform"
        >
          {/* Centered horizontally and vertically so the subject's torso/body remains clearly in view */}
          <img
            ref={(node) => {
              imageRef.current = node;
              if (node?.complete && !isImageReady) {
                setIsImageReady(true);
              }
            }}
            src={BRAND_HERO_IMAGE_URL}
            alt="Minimalist editorial portrait with crossed arms"
            onLoad={() => setIsImageReady(true)}
            onError={() => setIsImageReady(true)}
            className="h-full w-full object-cover object-[35%_center] pt-12 grayscale min-[600px]:object-center contrast-110 sm:pt-20 lg:pt-24 min-[1300px]:object-[50%_26%]"
          />
        </motion.div>

        {/* Matching Monochrome Hue & Contrast Scrims */}
        <motion.div
          style={{ opacity: overlayOpacity }}
          className="absolute inset-0 bg-ink"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/25 to-ink/50"
        />
      </motion.div>

      {/* Stage 2 (Simultaneous Top Grid): Translucent Tinted Flip-Grid Banner Over Top of Image */}
      <div className="relative z-20">
        <DominoFlipGridText
          text="Craft your identity"
          variant="translucent-overlay"
          startTriggered={hasBackgroundLanded}
          dominoStepDelayMs={42}
          flipDurationMs={640}
        />
      </div>

      {/* Stage 2 (Simultaneous Hero Copy): Foreground Content Rising From Masked Baselines */}
      <div className="relative z-10 mx-auto flex min-h-[111svh] max-w-(--spacing-container) flex-col justify-between px-6 pt-10 pb-16 sm:min-h-[126svh] sm:px-8 sm:pt-14 sm:pb-24 lg:min-h-[138svh] lg:px-12">
        {/* Top Utility & Branch Index Bar */}
        <div className="overflow-hidden ">
          <motion.div
            initial={{ y: "110%", opacity: 0 }}
            animate={
              hasBackgroundLanded
                ? { y: "0%", opacity: 1 }
                : { y: "110%", opacity: 0 }
            }
            transition={{ duration: 0.72, ease: RESURRECT_EASE }}
            className="flex flex-wrap items-center justify-between gap-4"
          >
            <Link
              href="/services"
              className="font-mono text-xs uppercase tracking-widest text-canvas/75 transition-colors hover:text-canvas"
            >
              ← All Services
            </Link>

            <div className="flex flex-wrap items-center gap-3">
              {/* <span className="font-mono text-xs uppercase tracking-widest text-canvas/65">
                Branch (02)
              </span>
              <span aria-hidden="true" className="text-canvas/35">
                /
              </span> */}
              <span className="font-mono text-xs uppercase tracking-widest text-canvas">
                Brand
              </span>
            </div>
          </motion.div>
        </div>

        {/* Center-Left Editorial Statement (Exo Ape Inspired Alignment, Project Typography) */}
        <div className="my-auto py-14 sm:py-24 lg:py-32">
          <motion.div style={{ y: eyebrowY }} className="will-change-transform">
            <div className="overflow-hidden">
              <motion.p
                initial={{ y: "115%", opacity: 0 }}
                animate={
                  hasBackgroundLanded
                    ? { y: "0%", opacity: 1 }
                    : { y: "115%", opacity: 0 }
                }
                transition={{
                  duration: 0.75,
                  delay: 0.04,
                  ease: RESURRECT_EASE,
                }}
                className="font-mono text-[11px] uppercase tracking-[0.18em] text-canvas/75 sm:text-xs sm:tracking-[0.22em]"
              >
                Brand Creation · Visual Systems · Social Direction
              </motion.p>
            </div>
          </motion.div>

          <motion.div style={{ y: headlineY }} className="will-change-transform">
            <h1 className="mt-5 max-w-5xl font-sans text-4xl font-medium leading-[1.04] tracking-tight text-canvas sm:mt-7 sm:text-6xl md:text-7xl lg:text-[5.5rem]">
              {HEADLINE_LINES.map((line, idx) => (
                <span key={line.text} className="block overflow-hidden pb-1">
                  <motion.span
                    initial={{ y: "110%", opacity: 0 }}
                    animate={
                      hasBackgroundLanded
                        ? { y: "0%", opacity: 1 }
                        : { y: "110%", opacity: 0 }
                    }
                    transition={{
                      duration: 0.85,
                      delay: 0.08 + idx * 0.08,
                      ease: RESURRECT_EASE,
                    }}
                    className={
                      line.muted
                        ? "block text-canvas/70 will-change-transform"
                        : "block will-change-transform"
                    }
                  >
                    {line.text}
                  </motion.span>
                </span>
              ))}
            </h1>
          </motion.div>

          <motion.div
            style={{ y: bodyY }}
            className="mt-8 grid grid-cols-1 gap-8 sm:mt-12 lg:grid-cols-12 lg:items-end will-change-transform"
          >
            <div className="lg:col-span-6 lg:col-start-6">
              <div className="overflow-hidden">
                <motion.p
                  initial={{ y: "105%", opacity: 0 }}
                  animate={
                    hasBackgroundLanded
                      ? { y: "0%", opacity: 1 }
                      : { y: "105%", opacity: 0 }
                  }
                  transition={{
                    duration: 0.85,
                    delay: 0.24,
                    ease: RESURRECT_EASE,
                  }}
                  className="max-w-xl text-lg leading-relaxed text-canvas/85 sm:text-xl"
                >
                  We build brands from their foundational positioning through
                  complete visual design systems and disciplined social media
                  handling—turning scattered presence into unmistakable authority.
                </motion.p>
              </div>

              <div className="mt-7 overflow-hidden">
                <motion.ul
                  initial={{ y: "115%", opacity: 0 }}
                  animate={
                    hasBackgroundLanded
                      ? { y: "0%", opacity: 1 }
                      : { y: "115%", opacity: 0 }
                  }
                  transition={{
                    duration: 0.78,
                    delay: 0.32,
                    ease: RESURRECT_EASE,
                  }}
                  className="flex flex-wrap gap-2.5"
                >
                  {BRAND_PILLARS.map((pillar) => (
                    <li
                      key={pillar}
                      className="border border-canvas/25 bg-canvas/10 px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider text-canvas backdrop-blur-xs"
                    >
                      {pillar}
                    </li>
                  ))}
                </motion.ul>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom-Anchored CTAs Still Over the Hero Image */}
        <motion.div
          style={{ y: ctaY }}
          className="overflow-hidden pt-4 will-change-transform"
        >
          <motion.div
            initial={{ y: "115%", opacity: 0 }}
            animate={
              hasBackgroundLanded
                ? { y: "0%", opacity: 1 }
                : { y: "115%", opacity: 0 }
            }
            transition={{
              duration: 0.8,
              delay: 0.36,
              ease: RESURRECT_EASE,
            }}
            className="flex flex-wrap items-center gap-4"
          >
            <Link
              href="/our-work"
              className="inline-flex items-center justify-center rounded-full bg-canvas px-7 py-3.5 text-sm font-medium tracking-tight text-ink transition-opacity hover:opacity-85"
            >
              View Work
            </Link>

            <Link
              href="/contact?branch=brand"
              className="inline-flex items-center justify-center rounded-full border border-canvas/45 bg-ink/35 px-7 py-3.5 text-sm font-medium tracking-tight text-canvas backdrop-blur-xs transition-colors hover:border-canvas hover:bg-canvas/15"
            >
              Start a Project
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}