"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FlipGrid, type FlipGridHandle } from "@/components/shared/flip-grid";
import {
  HERO_GRID_TILE_SIZE_PX,
  HERO_ONE_LINER_INTERVAL_MS,
  HERO_ONE_LINERS,
  HERO_TEXT_FLIP_DURATION_MS,
} from "@/constants/hero-grid-constants";

interface HomeHeroProps {
  tileSizePx?: number;
}

export function HomeHero({
  tileSizePx = HERO_GRID_TILE_SIZE_PX,
}: HomeHeroProps) {
  const flipGridRef = useRef<FlipGridHandle | null>(null);
  const swapTimeoutRef = useRef<number | null>(null);
  const [activeLineIndex, setActiveLineIndex] = useState(0);

  const handleAdvanceOneLiner = useCallback(() => {
    flipGridRef.current?.triggerProtectedZoneWave();

    if (swapTimeoutRef.current !== null) {
      window.clearTimeout(swapTimeoutRef.current);
    }

    swapTimeoutRef.current = window.setTimeout(() => {
      setActiveLineIndex(
        (previousIndex) => (previousIndex + 1) % HERO_ONE_LINERS.length,
      );
      swapTimeoutRef.current = null;
    }, Math.round(HERO_TEXT_FLIP_DURATION_MS * 0.48));
  }, []);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      handleAdvanceOneLiner();
    }, HERO_ONE_LINER_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
      if (swapTimeoutRef.current !== null) {
        window.clearTimeout(swapTimeoutRef.current);
      }
    };
  }, [handleAdvanceOneLiner]);

  return (
    <section
      aria-label="Agency Hero"
      className="h-[calc(100vh-5rem)] min-h-128 w-full border-b border-border"
    >
      <FlipGrid
        ref={flipGridRef}
        tileSizePx={tileSizePx}
        protectedZoneAriaLabel="Switch headline"
        onProtectedZoneClick={handleAdvanceOneLiner}
      >
        <div>
          <h1 className="text-3xl font-medium leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl">
            {HERO_ONE_LINERS[activeLineIndex]}
          </h1>

          <div
            onClick={(event) => event.stopPropagation()}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <Link
              href="/our-work"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-canvas transition-opacity hover:opacity-85"
            >
              <span>See Our Work</span>
              <span aria-hidden="true">→</span>
            </Link>

            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-border-strong bg-canvas px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-ink hover:text-canvas"
            >
              <span>Start a Project</span>
            </Link>
          </div>
        </div>
      </FlipGrid>
    </section>
  );
}