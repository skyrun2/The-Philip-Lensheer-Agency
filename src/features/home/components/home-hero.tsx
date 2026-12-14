"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { FlipGrid } from "@/components/shared/flip-grid";
import { CursorFillButton } from "@/components/ui/cursor-fill-button";
import { HERO_GRID_TILE_SIZE_PX } from "@/constants/hero-grid-constants";
import {
  HERO_HEADLINE_TOKENS,
  HERO_PRIMARY_CTA_HREF,
  HERO_PRIMARY_CTA_LABEL,
  HERO_SHOWCASE_VIDEO_SRC,
  HERO_TAGLINE_TEXT,
} from "@/constants/home-constants";
import { useHeroVideoExpand } from "@/hooks/use-hero-video-expand";

interface HomeHeroProps {
  tileSizePx?: number;
}

type HeroIntroStage = "anchor-fade" | "split-and-reveal" | "complete";

interface WordOffset {
  x: number;
  y: number;
}

const ANCHOR_TOKEN_IDS = ["helping", "brands", "shine"] as const;
type AnchorTokenId = (typeof ANCHOR_TOKEN_IDS)[number];

const ZERO_OFFSETS: Record<AnchorTokenId, WordOffset> = {
  helping: { x: 0, y: 0 },
  brands: { x: 0, y: 0 },
  shine: { x: 0, y: 0 },
};

function easeOutCubic(value: number): number {
  return 1 - Math.pow(1 - value, 3);
}

export function HomeHero({
  tileSizePx = HERO_GRID_TILE_SIZE_PX,
}: HomeHeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const headlineRef = useRef<HTMLHeadingElement | null>(null);
  const wordRefs = useRef<Partial<Record<AnchorTokenId, HTMLSpanElement | null>>>(
    {},
  );

  const [introStage, setIntroStage] = useState<HeroIntroStage>("anchor-fade");
  const [anchorOffsets, setAnchorOffsets] =
    useState<Record<AnchorTokenId, WordOffset>>(ZERO_OFFSETS);

  const { progress } = useHeroVideoExpand(sectionRef);

  // Measure the exact delta from each anchor word's final position in the full headline
  // back to a centered single-line sentence: "Helping brands shine."
  useLayoutEffect(() => {
    const headlineEl = headlineRef.current;
    const helpingEl = wordRefs.current.helping;
    const brandsEl = wordRefs.current.brands;
    const shineEl = wordRefs.current.shine;

    if (!headlineEl || !helpingEl || !brandsEl || !shineEl) return;

    const headlineRect = headlineEl.getBoundingClientRect();
    const helpingRect = helpingEl.getBoundingClientRect();
    const brandsRect = brandsEl.getBoundingClientRect();
    const shineRect = shineEl.getBoundingClientRect();

    // Estimate a proportional word gap (~0.26em) from font size
    const computedFontSize = parseFloat(
      window.getComputedStyle(headlineEl).fontSize || "64",
    );
    const spaceWidth = computedFontSize * 0.26;

    const combinedWidth =
      helpingRect.width +
      spaceWidth +
      brandsRect.width +
      spaceWidth +
      shineRect.width;

    const lineStartX =
      headlineRect.left + (headlineRect.width - combinedWidth) / 2;
    const lineCenterY = headlineRect.top + headlineRect.height * 0.42;

    const helpingTargetLeft = lineStartX;
    const brandsTargetLeft = helpingTargetLeft + helpingRect.width + spaceWidth;
    const shineTargetLeft = brandsTargetLeft + brandsRect.width + spaceWidth;

    setAnchorOffsets({
      helping: {
        x: helpingTargetLeft - helpingRect.left,
        y: lineCenterY - (helpingRect.top + helpingRect.height / 2),
      },
      brands: {
        x: brandsTargetLeft - brandsRect.left,
        y: lineCenterY - (brandsRect.top + brandsRect.height / 2),
      },
      shine: {
        x: shineTargetLeft - shineRect.left,
        y: lineCenterY - (shineRect.top + shineRect.height / 2),
      },
    });
  }, []);

  // Choreographed load sequence:
  // 1. "Helping brands shine." fades in as a single centered sentence (0ms -> 650ms)
  // 2. Words run to their spots & remaining headline words fade in (700ms -> 1450ms)
  // 3. Video runs in from the right & tagline/CTA grow from base (1500ms+)
  useEffect(() => {
    const splitTimer = window.setTimeout(() => {
      setIntroStage("split-and-reveal");
    }, 720);

    const completeTimer = window.setTimeout(() => {
      setIntroStage("complete");
    }, 1520);

    return () => {
      window.clearTimeout(splitTimer);
      window.clearTimeout(completeTimer);
    };
  }, []);

  const isAnchorsAtFinalSpot = introStage !== "anchor-fade";
  const isMediaAndBaseRevealed = introStage === "complete";

  const easedProgress = easeOutCubic(progress);
  const centerContentOpacity = Math.max(0, 1 - easedProgress * 1.45);
  const centerContentTranslateY = -easedProgress * 36;

  // Interpolates cleanly from a right-edge preview card to almost the entire hero viewport
  const videoWidthPercent = 28 + easedProgress * 66; // 28% -> 94%
  const videoHeightPercent = 30 + easedProgress * 62; // 30% -> 92%
  const videoRightPercent = 2.5 + easedProgress * 0.5; // 2.5% -> 3%
  const videoBottomPercent = 4; // anchored at 4% from bottom -> 92% height reaches 4% from top

  return (
    <section
      ref={sectionRef}
      aria-label="Agency Hero"
      className="relative h-[185vh] w-full border-b border-border bg-canvas"
    >
      <div className="sticky top-20 h-[calc(100vh-5rem)] w-full overflow-hidden">
        <FlipGrid
          tileSizePx={tileSizePx}
          protectedZoneColRatio={0.76}
          protectedZoneRowRatio={0.62}
          protectedZoneAriaLabel="Agency Hero Content"
          protectedZoneClassName="px-6 text-center sm:px-10"
        >
          <div
            className="mx-auto flex w-full max-w-4xl flex-col items-center text-center will-change-transform"
            style={{
              opacity: centerContentOpacity,
              transform: `translate3d(0, ${centerContentTranslateY}px, 0)`,
              pointerEvents: centerContentOpacity < 0.15 ? "none" : "auto",
            }}
          >
            <h1
              ref={headlineRef}
              className="flex flex-wrap justify-center gap-x-[0.26em] gap-y-1 text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-6xl lg:text-7xl"
            >
              {HERO_HEADLINE_TOKENS.map((token) => {
                if (token.isAnchorWord) {
                  const anchorId = token.id as AnchorTokenId;
                  const offset = anchorOffsets[anchorId];

                  return (
                    <motion.span
                      key={token.id}
                      ref={(node) => {
                        wordRefs.current[anchorId] = node;
                      }}
                      initial={{
                        opacity: 0,
                        x: offset.x,
                        y: offset.y,
                      }}
                      animate={{
                        opacity: 1,
                        x: isAnchorsAtFinalSpot ? 0 : offset.x,
                        y: isAnchorsAtFinalSpot ? 0 : offset.y,
                      }}
                      transition={{
                        opacity: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
                        x: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
                        y: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
                      }}
                      className="inline-block will-change-transform"
                    >
                      {token.text}
                    </motion.span>
                  );
                }

                return (
                  <motion.span
                    key={token.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{
                      opacity: isAnchorsAtFinalSpot ? 1 : 0,
                      y: isAnchorsAtFinalSpot ? 0 : 10,
                    }}
                    transition={{
                      duration: 0.6,
                      delay: isAnchorsAtFinalSpot ? 0.28 : 0,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="inline-block"
                  >
                    {token.text}
                  </motion.span>
                );
              })}
            </h1>

            {/* Tagline & CTA grow upward from their base after the video enters */}
            <motion.div
              initial={{ opacity: 0, scaleY: 0.72, y: 20 }}
              animate={{
                opacity: isMediaAndBaseRevealed ? 1 : 0,
                scaleY: isMediaAndBaseRevealed ? 1 : 0.72,
                y: isMediaAndBaseRevealed ? 0 : 20,
              }}
              transition={{
                duration: 0.6,
                delay: isMediaAndBaseRevealed ? 0.32 : 0,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ transformOrigin: "bottom center" }}
              className="mt-6 flex flex-col items-center"
            >
              <div className="flex items-center justify-center gap-3 sm:gap-4">
                <span
                  aria-hidden="true"
                  className="h-0.5 w-6 rounded-full bg-ink-muted sm:w-8"
                />
                <p className="font-mono text-xs tracking-wide text-ink-secondary sm:text-sm">
                  {HERO_TAGLINE_TEXT}
                </p>
                <span
                  aria-hidden="true"
                  className="h-0.5 w-6 rounded-full bg-ink-muted sm:w-8"
                />
              </div>

              <div
                className="mt-7"
                onClick={(event) => event.stopPropagation()}
              >
                <CursorFillButton
                  href={HERO_PRIMARY_CTA_HREF}
                  hasArrow={false}
                  className="px-7 py-3.5 text-sm font-medium sm:text-base"
                >
                  {HERO_PRIMARY_CTA_LABEL}
                </CursorFillButton>
              </div>
            </motion.div>
          </div>
        </FlipGrid>

        {/* Video runs in from the right edge once the headline finishes assembling */}
        <motion.div
          onClick={(event) => event.stopPropagation()}
          initial={{ opacity: 0, x: "115%" }}
          animate={{
            opacity: isMediaAndBaseRevealed ? 1 : 0,
            x: isMediaAndBaseRevealed ? "0%" : "115%",
          }}
          transition={{
            duration: 0.72,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            width: `${videoWidthPercent}%`,
            height: `${videoHeightPercent}%`,
            right: `${videoRightPercent}%`,
            bottom: `${videoBottomPercent}%`,
          }}
          className="pointer-events-auto absolute z-20 min-w-56 min-h-36 overflow-hidden rounded-xl border border-border bg-ink shadow-2xl will-change-[transform,width,height,right,bottom]"
        >
          <video
            src={HERO_SHOWCASE_VIDEO_SRC}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            aria-label="Agency showcase reel"
            className="h-full w-full object-cover"
          />
        </motion.div>
      </div>
    </section>
  );
}