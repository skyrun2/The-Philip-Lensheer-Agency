"use client";

import {
  Children,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/utils/cn";

export interface HorizontalCarouselProps {
  children: ReactNode;
  headerLeft?: ReactNode;
  headerRight?: ReactNode;
  ariaLabel?: string;
  itemClassName?: string;
  trackClassName?: string;
  gapPx?: number;
}

export function HorizontalCarousel({
  children,
  headerLeft,
  headerRight,
  ariaLabel = "Horizontal carousel",
  itemClassName = "w-[82vw] shrink-0 snap-start sm:w-[44vw] lg:w-[calc((100%-3rem)/3)] xl:w-[calc((100%-4.5rem)/3.45)]",
  trackClassName,
  gapPx = 24,
}: HorizontalCarouselProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);

  const items = Children.toArray(children);

  const syncScrollControls = useCallback(() => {
    const track = trackRef.current;
    if (!track) {
      return;
    }

    const maxScrollLeft = track.scrollWidth - track.clientWidth;
    const hasOverflow = maxScrollLeft > 4;
    setIsOverflowing(hasOverflow);
    setCanScrollPrev(track.scrollLeft > 4);
    setCanScrollNext(hasOverflow && track.scrollLeft < maxScrollLeft - 4);
  }, []);

  useEffect(() => {
    syncScrollControls();
    window.addEventListener("resize", syncScrollControls);
    return () => window.removeEventListener("resize", syncScrollControls);
  }, [items.length, syncScrollControls]);

  const handleSlideTrack = useCallback(
    (direction: "prev" | "next") => {
      const track = trackRef.current;
      if (!track) {
        return;
      }

      const firstSlide = track.querySelector<HTMLElement>("[data-carousel-slide]");
      const stepPx = firstSlide
        ? firstSlide.offsetWidth + gapPx
        : Math.max(280, Math.round(track.clientWidth * 0.72));

      track.scrollBy({
        left: direction === "next" ? stepPx : -stepPx,
        behavior: "smooth",
      });
    },
    [gapPx],
  );

  // Enable desktop mouse drag-to-scroll & Shift+Wheel horizontal scrolling globally across HorizontalCarousel
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let isMouseDown = false;
    let startX = 0;
    let startScrollLeft = 0;

    const onMouseDown = (event: MouseEvent) => {
      if (event.button !== 0) return;
      isMouseDown = true;
      startX = event.pageX - track.offsetLeft;
      startScrollLeft = track.scrollLeft;
    };

    const onMouseMove = (event: MouseEvent) => {
      if (!isMouseDown) return;
      event.preventDefault();
      const x = event.pageX - track.offsetLeft;
      const walk = (x - startX) * 1.25;
      track.scrollLeft = startScrollLeft - walk;
    };

    const onMouseUp = () => {
      isMouseDown = false;
    };

    const onWheel = (event: WheelEvent) => {
      if (event.shiftKey && Math.abs(event.deltaY) > 0) {
        event.preventDefault();
        track.scrollBy({ left: event.deltaY, behavior: "auto" });
      }
    };

    track.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    track.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      track.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      track.removeEventListener("wheel", onWheel);
    };
  }, []);

  const hasHeader = Boolean(headerLeft || headerRight || isOverflowing);

  return (
    <div>
      {hasHeader && (
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>{headerLeft}</div>

          <div className="flex items-center gap-6">
            {isOverflowing && (
              <div className="flex items-center gap-2" aria-label={ariaLabel}>
                <button
                  type="button"
                  onClick={() => handleSlideTrack("prev")}
                  disabled={!canScrollPrev}
                  aria-label="Previous slide"
                  className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-canvas font-mono text-sm text-ink transition-colors hover:border-border-strong disabled:cursor-not-allowed disabled:opacity-30"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => handleSlideTrack("next")}
                  disabled={!canScrollNext}
                  aria-label="Next slide"
                  className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-canvas font-mono text-sm text-ink transition-colors hover:border-border-strong disabled:cursor-not-allowed disabled:opacity-30"
                >
                  →
                </button>
              </div>
            )}

            {headerRight}
          </div>
        </div>
      )}

      <div
        ref={trackRef}
        onScroll={syncScrollControls}
        style={{ gap: `${gapPx}px` }}
        className={cn(
          "no-scrollbar mt-12 flex snap-x snap-mandatory overflow-x-auto pb-4 scroll-smooth",
          !isOverflowing && "justify-center",
          !hasHeader && "mt-0",
          trackClassName,
        )}
      >
        {items.map((child, index) => (
          <div
            key={index}
            data-carousel-slide="true"
            className={cn(itemClassName)}
          >
            {child}
          </div>
        ))}
      </div>
    </div>
  );
}