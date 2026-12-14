"use client";

import { useEffect, useState, type RefObject } from "react";

export interface HeroVideoExpandMetrics {
  progress: number;
}

export function useHeroVideoExpand(
  sectionRef: RefObject<HTMLElement | null>,
): HeroVideoExpandMetrics {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId: number | null = null;

    const updateProgress = () => {
      rafId = null;
      const sectionElement = sectionRef.current;
      if (!sectionElement) return;

      const rect = sectionElement.getBoundingClientRect();
      const scrollableDistance = Math.max(
        1,
        sectionElement.offsetHeight - window.innerHeight,
      );
      const scrolled = Math.min(
        scrollableDistance,
        Math.max(0, -rect.top),
      );
      const nextProgress = scrolled / scrollableDistance;

      setProgress((previous) =>
        Math.abs(previous - nextProgress) < 0.0005 ? previous : nextProgress,
      );
    };

    const handleScrollOrResize = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", handleScrollOrResize, { passive: true });
    window.addEventListener("resize", handleScrollOrResize, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScrollOrResize);
      window.removeEventListener("resize", handleScrollOrResize);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [sectionRef]);

  return { progress };
}