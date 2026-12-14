"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { DominoFlipGridText } from "@/components/shared/domino-flip-grid-text";
import { TwinCursorFillButtons } from "@/components/ui/twin-cursor-fill-buttons";

const AUTOMATE_HERO_IMAGE_URL =
  "https://elements-resized.envatousercontent.com/envato-dam-assets-production/EVA/TRX/db/7e/5a/19/2d/v1_E10/E10411TM.jpg?w=1600&cf_fit=scale-down&mark-alpha=18&mark=https%3A%2F%2Felements-assets.envato.com%2Fstatic%2Fwatermark4.png&q=85&format=auto&s=166c61b9b14f64ad58898537d3f69773e4152a74611cc077b78a542758660295";

const HEADLINE_LINES = [
  { text: "Intelligence", muted: false },
  { text: "engineered into", muted: false },
  { text: "every workflow.", muted: true },
] as const;

const RESURRECT_EASE = [0.22, 1, 0.36, 1] as const;

export function AutomateHero() {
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
      aria-label="AI Content Systems, Conversational Agents, and App Intelligence"
      className="relative min-h-[125svh] w-full overflow-hidden border-b border-border bg-[#595959] text-canvas sm:min-h-[140svh] lg:min-h-[152svh]"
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
          <img
            ref={(node) => {
              imageRef.current = node;
              if (node?.complete && !isImageReady) {
                setIsImageReady(true);
              }
            }}
            src={AUTOMATE_HERO_IMAGE_URL}
            alt="Monochrome architectural silhouette viewed through rain-streaked glass"
            onLoad={() => setIsImageReady(true)}
            onError={() => setIsImageReady(true)}
            className="h-full w-full object-cover object-center pt-12 grayscale contrast-110 sm:pt-20 lg:pt-24"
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

      {/* Stage 2 (After Background Image Lands): Header Domino Flip-Grid Sequence */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={hasBackgroundLanded ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
        className="relative z-20"
      >
        <DominoFlipGridText
          text="The Next Frontier"
          variant="translucent-overlay"
          startTriggered={hasBackgroundLanded}
          dominoStepDelayMs={36}
          flipDurationMs={580}
        />
      </motion.div>

      {/* Foreground Content: Big Text Rises From Base After Header, Then Top-Left & Top-Right Run In */}
      <div className="relative z-10 mx-auto flex min-h-[111svh] max-w-(--spacing-container) flex-col justify-between px-6 pt-10 pb-16 sm:min-h-[126svh] sm:px-8 sm:pt-14 sm:pb-24 lg:min-h-[138svh] lg:px-12">
        {/* Top Utility & Branch Index Bar: Enters From Left and Right After Big Headline */}
        <div className="flex flex-wrap items-center justify-between gap-4 overflow-hidden">
          <motion.div
            initial={{ x: -48, opacity: 0 }}
            animate={
              hasBackgroundLanded
                ? { x: 0, opacity: 1 }
                : { x: -48, opacity: 0 }
            }
            transition={{
              duration: 0.72,
              delay: 1.62,
              ease: RESURRECT_EASE,
            }}
          >
            <Link
              href="/services"
              className="font-mono text-xs uppercase tracking-widest text-canvas/75 transition-colors hover:text-canvas"
            >
              ← All Services
            </Link>
          </motion.div>

          <motion.div
            initial={{ x: 48, opacity: 0 }}
            animate={
              hasBackgroundLanded
                ? { x: 0, opacity: 1 }
                : { x: 48, opacity: 0 }
            }
            transition={{
              duration: 0.72,
              delay: 1.62,
              ease: RESURRECT_EASE,
            }}
            className="flex flex-wrap items-center gap-3"
          >
            <span className="font-mono text-xs uppercase tracking-widest text-canvas">
              Automate
            </span>
          </motion.div>
        </div>

        {/* Center-Left Editorial Statement: Rises From Masked Base After Header Text */}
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
                  delay: 0.92,
                  ease: RESURRECT_EASE,
                }}
                className="font-mono text-[11px] uppercase tracking-[0.18em] text-canvas/75 sm:text-xs sm:tracking-[0.22em]"
              >
                AI Content Systems · Conversational Agents · Product Intelligence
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
                      delay: 0.98 + idx * 0.08,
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
                    delay: 1.48,
                    ease: RESURRECT_EASE,
                  }}
                  className="max-w-xl text-lg leading-relaxed text-canvas/85 sm:text-xl"
                >
                  We architect custom AI creative pipelines, autonomous customer
                  concierges, and embedded application intelligence—turning
                  manual bottlenecks into quiet, compounding leverage.
                </motion.p>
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
              delay: 1.78,
              ease: RESURRECT_EASE,
            }}
          >
            <TwinCursorFillButtons
              leftButton={{
                label: "View Work",
                href: "/our-work",
                hasArrow: false,
                defaultBgClassName: "bg-canvas",
                hoverBgClassName: "bg-ink",
                defaultTextClassName: "text-ink",
                hoverTextClassName: "text-canvas",
                className: "border-canvas/45 px-7 py-3.5 text-sm",
              }}
              rightButton={{
                label: "Start a Project",
                href: "/contact?branch=automate",
                defaultBgClassName: "bg-ink/35 backdrop-blur-xs",
                hoverBgClassName: "bg-canvas",
                defaultTextClassName: "text-canvas",
                hoverTextClassName: "text-ink",
                className: "border-canvas/45 px-7 py-3.5 text-sm",
              }}
            />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}