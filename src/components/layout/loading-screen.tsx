"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AgencyLogoLoader } from "@/components/shared/agency-logo-loader";
import { FlipGrid, type FlipGridHandle } from "@/components/shared/flip-grid";
import {
  LOADING_SCREEN_DECELERATION_MS,
  LOADING_SCREEN_DURATION_MS,
  LOADING_SCREEN_FADE_OUT_MS,
  LOADING_SCREEN_INVERSE_TILE_COUNT,
  LOADING_SCREEN_PROTECTED_COL_RATIO,
  LOADING_SCREEN_PROTECTED_ROW_RATIO,
  LOADING_SCREEN_TRIPLET_FLIP_INTERVAL_MS,
} from "@/constants/loading-screen-constants";
import { cn } from "@/utils/cn";

export function LoadingScreen() {
  const flipGridRef = useRef<FlipGridHandle | null>(null);
  const [isLoadComplete, setIsLoadComplete] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  // Testing: simulated load. Completion is signalled early enough that the
  // deceleration finishes around LOADING_SCREEN_DURATION_MS.
  useEffect(() => {
    const timerId = window.setTimeout(
      () => setIsLoadComplete(true),
      LOADING_SCREEN_DURATION_MS - LOADING_SCREEN_DECELERATION_MS,
    );
    return () => window.clearTimeout(timerId);
  }, []);

  // One row-of-three full flip at a time while loading.
  useEffect(() => {
    if (isLoadComplete) {
      return;
    }
    const intervalId = window.setInterval(() => {
      flipGridRef.current?.triggerRandomTripletFlip();
    }, LOADING_SCREEN_TRIPLET_FLIP_INTERVAL_MS);
    return () => window.clearInterval(intervalId);
  }, [isLoadComplete]);

  // Lock page scroll until the loader is gone.
  useEffect(() => {
    if (isDismissed) {
      return;
    }
    const rootElement = document.documentElement;
    const previousOverflow = rootElement.style.overflow;
    rootElement.style.overflow = "hidden";
    return () => {
      rootElement.style.overflow = previousOverflow;
    };
  }, [isDismissed]);

  useEffect(() => {
    if (!isExiting) {
      return;
    }
    const timerId = window.setTimeout(
      () => setIsDismissed(true),
      LOADING_SCREEN_FADE_OUT_MS,
    );
    return () => window.clearTimeout(timerId);
  }, [isExiting]);

  const handleOrbitSettle = useCallback(() => {
    setIsExiting(true);
  }, []);

  if (isDismissed) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading"
      style={{ transitionDuration: `${LOADING_SCREEN_FADE_OUT_MS}ms` }}
      className={cn(
        "fixed inset-0 z-100 bg-canvas transition-opacity ease-out",
        isExiting ? "pointer-events-none opacity-0" : "opacity-100",
      )}
    >
      <FlipGrid
        ref={flipGridRef}
        activeInverseTileCount={LOADING_SCREEN_INVERSE_TILE_COUNT}
        protectedZoneColRatio={LOADING_SCREEN_PROTECTED_COL_RATIO}
        protectedZoneRowRatio={LOADING_SCREEN_PROTECTED_ROW_RATIO}
        isLoadWaveEnabled={false}
      >
        <AgencyLogoLoader
          isLoadComplete={isLoadComplete}
          onSettle={handleOrbitSettle}
        />
      </FlipGrid>
    </div>
  );
}