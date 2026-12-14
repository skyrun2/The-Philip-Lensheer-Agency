"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import {
  HOME_BRAND_LEFT_MEDIA_SRC,
  HOME_BRAND_RIGHT_VIDEO_SRC,
  HOME_BRAND_SLANTED_LINES,
} from "@/constants/home-constants";

type BrandIntroStage = "paired-center" | "drifted";

interface MediaTransformDelta {
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
}

const IDENTITY_DELTA: MediaTransformDelta = {
  x: 0,
  y: 0,
  scaleX: 1,
  scaleY: 1,
};

export function HomeBrandSection() {
  const [topLine, middleLine, bottomLine] = HOME_BRAND_SLANTED_LINES;

  const sectionRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const leftMediaRef = useRef<HTMLDivElement | null>(null);
  const rightMediaRef = useRef<HTMLDivElement | null>(null);

  const isInView = useInView(sectionRef, { once: true, amount: 0.28 });
  const [stage, setStage] = useState<BrandIntroStage>("paired-center");
  const [hasMeasured, setHasMeasured] = useState(false);
  const [leftDelta, setLeftDelta] =
    useState<MediaTransformDelta>(IDENTITY_DELTA);
  const [rightDelta, setRightDelta] =
    useState<MediaTransformDelta>(IDENTITY_DELTA);

  // Measure the un-transformed layout center of each column (using offsetLeft/offsetTop
  // so active CSS transforms never corrupt subsequent resize measurements) and compute the
  // exact delta back to two equal-height small square boxes paired at the center.
  useLayoutEffect(() => {
    const measurePairedCenterDeltas = () => {
      const gridEl = gridRef.current;
      const leftEl = leftMediaRef.current;
      const rightEl = rightMediaRef.current;

      if (!gridEl || !leftEl || !rightEl) return;

      const gridWidth = gridEl.offsetWidth;
      const gridHeight = gridEl.offsetHeight;
      const leftWidth = leftEl.offsetWidth;
      const leftHeight = leftEl.offsetHeight;
      const rightWidth = rightEl.offsetWidth;
      const rightHeight = rightEl.offsetHeight;

      if (
        !gridWidth ||
        !gridHeight ||
        !leftWidth ||
        !leftHeight ||
        !rightWidth ||
        !rightHeight
      ) {
        return;
      }

      const squareSize = Math.min(156, Math.max(116, gridWidth * 0.12));
      const pairGap = 18;

      const gridCenterX = gridWidth / 2;
      const gridCenterY = gridHeight / 2;

      const leftTargetCenterX = gridCenterX - pairGap / 2 - squareSize / 2;
      const rightTargetCenterX = gridCenterX + pairGap / 2 + squareSize / 2;

      const leftLayoutCenterX = leftEl.offsetLeft + leftWidth / 2;
      const leftLayoutCenterY = leftEl.offsetTop + leftHeight / 2;

      const rightLayoutCenterX = rightEl.offsetLeft + rightWidth / 2;
      const rightLayoutCenterY = rightEl.offsetTop + rightHeight / 2;

      setLeftDelta({
        x: leftTargetCenterX - leftLayoutCenterX,
        y: gridCenterY - leftLayoutCenterY,
        scaleX: squareSize / leftWidth,
        scaleY: squareSize / leftHeight,
      });

      setRightDelta({
        x: rightTargetCenterX - rightLayoutCenterX,
        y: gridCenterY - rightLayoutCenterY,
        scaleX: squareSize / rightWidth,
        scaleY: squareSize / rightHeight,
      });

      setHasMeasured(true);
    };

    measurePairedCenterDeltas();
    window.addEventListener("resize", measurePairedCenterDeltas);
    return () => window.removeEventListener("resize", measurePairedCenterDeltas);
  }, []);

  useEffect(() => {
    if (!isInView || !hasMeasured) return;

    const driftTimer = window.setTimeout(() => {
      setStage("drifted");
    }, 520);

    return () => window.clearTimeout(driftTimer);
  }, [isInView, hasMeasured]);

  const isDrifted = stage === "drifted";

  return (
    <section
      ref={sectionRef}
      aria-label="Brand Vision"
      className="relative w-full overflow-hidden border-b border-border bg-canvas px-6 py-28 sm:px-10 sm:py-36 lg:px-14 lg:py-48"
    >
      <div
        ref={gridRef}
        className="relative mx-auto grid w-full max-w-(--spacing-container) grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(13rem,17vw)_1fr_minmax(13rem,17vw)] lg:gap-10"
      >
        {/* Left tall media column — staggered halfway higher than right column */}
        <motion.div
          ref={leftMediaRef}
          initial={false}
          animate={{
            opacity: isInView && hasMeasured ? 1 : 0,
            x: isDrifted ? 0 : leftDelta.x,
            y: isDrifted ? 0 : leftDelta.y,
            scaleX: isDrifted ? 1 : leftDelta.scaleX,
            scaleY: isDrifted ? 1 : leftDelta.scaleY,
          }}
          transition={{
            opacity: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
            x: { duration: 1.0, ease: [0.22, 1, 0.36, 1] },
            y: { duration: 1.0, ease: [0.22, 1, 0.36, 1] },
            scaleX: { duration: 1.0, ease: [0.22, 1, 0.36, 1] },
            scaleY: { duration: 1.0, ease: [0.22, 1, 0.36, 1] },
          }}
          className="relative z-20 h-88 w-4/5 overflow-hidden rounded-2xl border border-border bg-ink will-change-transform sm:h-112 lg:-top-28 lg:h-136 lg:w-full"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={HOME_BRAND_LEFT_MEDIA_SRC}
            alt="Film burn brand texture"
            className="h-full w-full object-cover"
          />
        </motion.div>

        {/* Center diagonal editorial statement — starts top-left and leans to bottom-right */}
        <div className="mx-auto flex w-full max-w-3xl flex-col px-2 sm:px-6">
          <h2 className="flex flex-col select-none text-5xl leading-[0.95] tracking-tight text-ink-muted sm:text-7xl lg:text-[6.25rem]">
            <span className="self-start overflow-hidden pb-1">
              <motion.span
                initial={false}
                animate={{
                  opacity: isDrifted ? 1 : 0,
                  y: isDrifted ? "0%" : "105%",
                  scaleY: isDrifted ? 1 : 0.85,
                }}
                transition={{
                  duration: 0.78,
                  delay: isDrifted ? 0.16 : 0,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ transformOrigin: "bottom center" }}
                className="block font-serif font-normal will-change-transform"
              >
                {topLine}
              </motion.span>
            </span>

            <span className="self-center overflow-hidden pb-1">
              <motion.span
                initial={false}
                animate={{
                  opacity: isDrifted ? 1 : 0,
                  y: isDrifted ? "0%" : "105%",
                  scaleY: isDrifted ? 1 : 0.85,
                }}
                transition={{
                  duration: 0.78,
                  delay: isDrifted ? 0.28 : 0,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ transformOrigin: "bottom center" }}
                className="block font-sans font-light will-change-transform"
              >
                {middleLine}
              </motion.span>
            </span>

            <span className="self-end overflow-hidden pb-2">
              <motion.span
                initial={false}
                animate={{
                  opacity: isDrifted ? 1 : 0,
                  y: isDrifted ? "0%" : "105%",
                  scaleY: isDrifted ? 1 : 0.85,
                }}
                transition={{
                  duration: 0.78,
                  delay: isDrifted ? 0.4 : 0,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ transformOrigin: "bottom center" }}
                className="block font-serif italic font-normal will-change-transform"
              >
                {bottomLine}
              </motion.span>
            </span>
          </h2>
        </div>

        {/* Right tall video column — staggered halfway lower than left column */}
        <motion.div
          ref={rightMediaRef}
          initial={false}
          animate={{
            opacity: isInView && hasMeasured ? 1 : 0,
            x: isDrifted ? 0 : rightDelta.x,
            y: isDrifted ? 0 : rightDelta.y,
            scaleX: isDrifted ? 1 : rightDelta.scaleX,
            scaleY: isDrifted ? 1 : rightDelta.scaleY,
          }}
          transition={{
            opacity: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
            x: { duration: 1.0, ease: [0.22, 1, 0.36, 1] },
            y: { duration: 1.0, ease: [0.22, 1, 0.36, 1] },
            scaleX: { duration: 1.0, ease: [0.22, 1, 0.36, 1] },
            scaleY: { duration: 1.0, ease: [0.22, 1, 0.36, 1] },
          }}
          className="relative z-20 ml-auto h-88 w-4/5 overflow-hidden rounded-2xl border border-border bg-ink will-change-transform sm:h-112 lg:top-28 lg:ml-0 lg:h-136 lg:w-full"
        >
          <video
            src={HOME_BRAND_RIGHT_VIDEO_SRC}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            aria-label="Brand showcase reel"
            className="h-full w-full object-cover"
          />
        </motion.div>
      </div>
    </section>
  );
}