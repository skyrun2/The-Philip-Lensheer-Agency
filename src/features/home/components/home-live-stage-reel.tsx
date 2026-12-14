"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useMotionValue } from "motion/react";
import {
  ChatbotHeadCanvas,
  IdeaToStrandsCanvas,
  SystemArchitectureCanvas,
} from "@/features/services";
import {
  HOME_STAGE_REEL_INTERVAL_MS,
  HOME_STAGE_REEL_ITEMS,
} from "@/constants/home-constants";
import { cn } from "@/utils/cn";

export function HomeLiveStageReel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const ambientProgress = useMotionValue(0.32);

  useEffect(() => {
    let rafId: number | null = null;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsedSeconds = (now - startTime) / 1000;
      const wave = 0.5 + 0.45 * Math.sin(elapsedSeconds * 0.45);
      ambientProgress.set(wave);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [ambientProgress]);

  useEffect(() => {
    if (isPaused) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setActiveIndex(
        (previousIndex) => (previousIndex + 1) % HOME_STAGE_REEL_ITEMS.length,
      );
    }, HOME_STAGE_REEL_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [isPaused]);

  const activeStage = HOME_STAGE_REEL_ITEMS[activeIndex];

  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl border border-border bg-ink p-4 text-canvas shadow-sm sm:p-5"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Top interactive discipline selector */}
      <div className="relative z-10 flex items-center justify-between gap-2 border-b border-canvas/15 pb-3">
        <div
          className="flex items-center gap-1.5"
          role="tablist"
          aria-label="Agency live stage disciplines"
        >
          {HOME_STAGE_REEL_ITEMS.map((item, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveIndex(idx)}
                className={cn(
                  "rounded-full px-3 py-1 font-mono text-[11px] uppercase tracking-widest transition-colors",
                  isSelected
                    ? "bg-canvas text-ink"
                    : "text-canvas/65 hover:bg-canvas/10 hover:text-canvas",
                )}
              >
                {item.indexLabel} {item.branchLabel}
              </button>
            );
          })}
        </div>

        <span className="hidden items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-canvas/60 sm:inline-flex">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-canvas" />
          LIVE STAGE
        </span>
      </div>

      {/* Interactive Canvas Viewport */}
      <motion.div
        key={activeStage.id}
        initial={{ opacity: 0, scale: 0.985 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative my-3 min-h-64 flex-1 overflow-hidden rounded-xl border border-canvas/10 bg-ink sm:min-h-80"
      >
        {activeStage.canvasKind === "architecture" && (
          <SystemArchitectureCanvas
            progress={ambientProgress}
            variant="dark-tile"
            className="h-full w-full"
          />
        )}

        {activeStage.canvasKind === "strands" && (
          <IdeaToStrandsCanvas
            progress={ambientProgress}
            variant="dark-tile"
            className="h-full w-full"
          />
        )}

        {activeStage.canvasKind === "chatbot" && (
          <div className="flex h-full w-full items-center justify-center p-4">
            <ChatbotHeadCanvas className="h-full w-full max-w-sm" />
          </div>
        )}
      </motion.div>

      {/* Bottom minimal caption + direct branch jump */}
      <div className="relative z-10 flex items-center justify-between gap-4 border-t border-canvas/15 pt-3">
        <p className="truncate text-sm font-medium tracking-tight text-canvas">
          {activeStage.headline}
        </p>

        <Link
          href={activeStage.href}
          className="shrink-0 font-mono text-xs uppercase tracking-widest text-canvas/80 transition-colors hover:text-canvas"
        >
          Explore {activeStage.branchLabel} →
        </Link>
      </div>
    </div>
  );
}