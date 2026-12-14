"use client";

import { useEffect, useState, type RefObject } from "react";
import {
  RIVET_SCROLL_TRAVEL_VIEWPORT_RATIO,
  RIVET_START_AFTER_BASE_VIEWPORT_RATIO,
} from "@/constants/rivet-constants";

function clampProgress(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function useRivetScrollProgress(
  sectionRef: RefObject<HTMLElement | null>,
  targetRef: RefObject<HTMLElement | null>,
): number {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let animationFrameId: number | null = null;

    const updateProgress = () => {
      animationFrameId = null;
      const sectionElement = sectionRef.current;
      const targetElement = targetRef.current;
      if (!sectionElement || !targetElement) {
        return;
      }

      const sectionRect = sectionElement.getBoundingClientRect();
      const targetRect = targetElement.getBoundingClientRect();
      const viewportHeight = window.innerHeight || 1;
      const startThresholdY =
        viewportHeight * (1 - RIVET_START_AFTER_BASE_VIEWPORT_RATIO);

      if (targetRect.bottom > startThresholdY) {
        setScrollProgress((previousProgress) =>
          previousProgress === 0 ? previousProgress : 0,
        );
        return;
      }

      const scrolledPastThresholdPx = startThresholdY - targetRect.bottom;
      const travelDistancePx = Math.max(
        viewportHeight * RIVET_SCROLL_TRAVEL_VIEWPORT_RATIO,
        sectionRect.height * 0.35,
      );

      const rawProgress = scrolledPastThresholdPx / travelDistancePx;
      setScrollProgress((previousProgress) => {
        const nextProgress = clampProgress(rawProgress);
        return Math.abs(nextProgress - previousProgress) < 0.0005
          ? previousProgress
          : nextProgress;
      });
    };

    const handleScrollOrResize = () => {
      if (animationFrameId === null) {
        animationFrameId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", handleScrollOrResize, { passive: true });
    window.addEventListener("resize", handleScrollOrResize, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScrollOrResize);
      window.removeEventListener("resize", handleScrollOrResize);
      if (animationFrameId !== null) {
        window.cancelAnimationFrame(animationFrameId);
      }
    };
  }, [sectionRef, targetRef]);

  return scrollProgress;
}