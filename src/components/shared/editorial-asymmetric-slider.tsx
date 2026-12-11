"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useHorizontalSlideGesture } from "@/hooks/use-horizontal-slide-gesture";
import { cn } from "@/utils/cn";

export interface EditorialAsymmetricSlideItem {
  id: string;
  /** Top editorial label or badge on the image card */
  badgeLabel: string;
  /** Title shown below the active card and in aria labels */
  title: string;
  /** Subtitle / role / category shown below the title */
  subtitle?: string;
  /** Optional footer action link/button rendered under each card (e.g. "Read bio") */
  actionLabel?: string;
  /** Custom media node (image, video, or live interactive preview) */
  renderMedia: (params: { isPrimary: boolean }) => ReactNode;
}

export interface EditorialAsymmetricSliderProps {
  items: EditorialAsymmetricSlideItem[];
  ariaLabel: string;
  autoCascadeMs?: number;
  initialDelayMs?: number;
  /** Show per-card editorial caption & action below every visible card (Leadership style) */
  showPerCardMeta?: boolean;
  /** Optional callback when a card's bottom action (e.g. "Read bio") is clicked */
  onCardAction?: (item: EditorialAsymmetricSlideItem, index: number) => void;
  /** Optional callback whenever the primary active slide index changes */
  onActiveIndexChange?: (index: number) => void;
  /** Optional custom controls header row */
  controlsLabel?: string;
  className?: string;
}

export function EditorialAsymmetricSlider({
  items,
  ariaLabel,
  autoCascadeMs = 0,
  initialDelayMs = 0,
  showPerCardMeta = false,
  onCardAction,
  onActiveIndexChange,
  controlsLabel,
  className,
}: EditorialAsymmetricSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [rotationStep, setRotationStep] = useState(0);
  const [shiftDirection, setShiftDirection] = useState<"ltr" | "rtl">("ltr");
  const [isPaused, setIsPaused] = useState(false);

  const slideCount = items.length;

  const updateActiveIndex = useCallback(
    (nextIndex: number, direction: "ltr" | "rtl") => {
      setShiftDirection(direction);
      setActiveIndex(nextIndex);
      setRotationStep((prev) => prev + 1);
      onActiveIndexChange?.(nextIndex);
    },
    [onActiveIndexChange],
  );

  // Advance forward (left-to-right circular cascade)
  const stepForward = useCallback(() => {
    if (slideCount <= 1) return;
    const nextIdx = (activeIndex - 1 + slideCount) % slideCount;
    updateActiveIndex(nextIdx, "ltr");
  }, [activeIndex, slideCount, updateActiveIndex]);

  // Step backward (right-to-left circular cascade)
  const stepBackward = useCallback(() => {
    if (slideCount <= 1) return;
    const prevIdx = (activeIndex + 1) % slideCount;
    updateActiveIndex(prevIdx, "rtl");
  }, [activeIndex, slideCount, updateActiveIndex]);

  const { containerRef, didDragRef } = useHorizontalSlideGesture({
    onStepNext: stepBackward,
    onStepPrev: stepForward,
    isEnabled: slideCount > 1,
  });

  useEffect(() => {
    if (slideCount <= 1 || autoCascadeMs <= 0 || isPaused) {
      return;
    }

    let intervalId: number | null = null;
    const startDelayId = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        stepForward();
      }, autoCascadeMs);
    }, initialDelayMs);

    return () => {
      window.clearTimeout(startDelayId);
      if (intervalId !== null) {
        window.clearInterval(intervalId);
      }
    };
  }, [autoCascadeMs, initialDelayMs, isPaused, slideCount, stepForward]);

  if (slideCount === 0) {
    return null;
  }

  // Circular window of up to 4 cards on wide screens (matching Service & Leadership layouts)
  const visibleCount = Math.min(4, slideCount);
  const visibleSlides = Array.from({ length: visibleCount }, (_, offset) => {
    const index = (activeIndex + offset) % slideCount;
    return {
      item: items[index],
      slotPosition: offset,
      slideIndex: index,
    };
  });

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      aria-label={ariaLabel}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className={cn(
        "touch-pan-y select-none focus:outline-none",
        className,
      )}
    >
      {/* Top Counter & Circular Controls Bar */}
      {slideCount > 1 && (
        <div className="mb-6 flex items-center justify-between gap-4 border-b border-border pb-4">
          <span className="font-mono text-xs uppercase tracking-widest text-ink-muted">
            {controlsLabel ?? "Slide or drag horizontally"}
          </span>

          <div
            className="flex shrink-0 items-center gap-2"
            aria-label={`${ariaLabel} controls`}
          >
            <span className="mr-2 font-mono text-xs text-ink-muted">
              0{activeIndex + 1} / 0{slideCount}
            </span>
            <button
              type="button"
              onClick={stepBackward}
              aria-label="Previous slide"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border bg-canvas font-mono text-sm text-ink transition-colors hover:border-border-strong hover:bg-ink hover:text-canvas"
            >
              ←
            </button>
            <button
              type="button"
              onClick={stepForward}
              aria-label="Next slide"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border bg-canvas font-mono text-sm text-ink transition-colors hover:border-border-strong hover:bg-ink hover:text-canvas"
            >
              →
            </button>
          </div>
        </div>
      )}

      {/* Circular Asymmetric Media Track */}
      <div className="overflow-hidden">
        <div
          key={rotationStep}
          className={cn(
            "flex items-stretch gap-3 sm:gap-4",
            shiftDirection === "ltr"
              ? "animate-circular-shift-ltr"
              : "animate-circular-shift-rtl",
          )}
        >
          {visibleSlides.map(({ item, slotPosition, slideIndex }) => {
            const isLeftmostPrimary = slotPosition === 0;
            const isThirdTabletPlus = slotPosition === 2;
            const isFourthDesktopOnly = slotPosition === 3;

            return (
              <div
                key={`${item.id}-${slotPosition}`}
                className={cn(
                  "flex flex-col transition-all duration-700 ease-out",
                  isLeftmostPrimary
                    ? "w-[68%] shrink-0 md:w-[42%] lg:w-[34%]"
                    : isFourthDesktopOnly
                      ? "hidden lg:flex lg:w-[22%] lg:shrink-0"
                      : isThirdTabletPlus
                        ? "hidden md:flex md:w-[29%] md:shrink-0 lg:w-[22%]"
                        : "w-[32%] shrink-0 md:w-[29%] lg:w-[22%]",
                )}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (didDragRef.current) return;
                    if (!isLeftmostPrimary) {
                      updateActiveIndex(slideIndex, "ltr");
                    }
                  }}
                  aria-label={`Focus ${item.title}`}
                  className={cn(
                    "group relative w-full overflow-hidden border border-border bg-surface-elevated text-left transition-all duration-700 ease-out",
                    "h-80 sm:h-[26rem] lg:h-[30rem]",
                    isLeftmostPrimary ? "cursor-grab active:cursor-grabbing" : "cursor-pointer",
                  )}
                >
                  {item.renderMedia({ isPrimary: isLeftmostPrimary })}

                  <div
                    className={cn(
                      "absolute inset-x-0 bottom-0 z-10 flex items-center justify-between px-4 py-3 font-mono text-[10px] uppercase tracking-widest transition-all duration-300",
                      isLeftmostPrimary
                        ? "bg-ink/90 text-canvas"
                        : "bg-canvas/90 text-ink opacity-90 group-hover:bg-ink group-hover:text-canvas group-hover:opacity-100",
                    )}
                  >
                    <span className="truncate">{item.badgeLabel}</span>
                    {!isLeftmostPrimary && (
                      <span aria-hidden="true" className="ml-2 shrink-0">
                        ↗
                      </span>
                    )}
                  </div>
                </button>

                {/* Optional per-card editorial metadata & bio action (used by Leadership).
                    On mobile (<md), hide metadata beneath the narrow secondary preview card until it becomes the main slide. */}
                {showPerCardMeta && (
                  <div
                    className={cn(
                      "mt-4 flex-col items-start",
                      isLeftmostPrimary ? "flex" : "hidden md:flex",
                    )}
                  >
                    <p className="text-lg font-medium tracking-tight text-ink">
                      {item.title}
                    </p>
                    {item.subtitle && (
                      <p className="mt-0.5 text-sm text-ink-muted">
                        {item.subtitle}
                      </p>
                    )}
                    {item.actionLabel && (
                      <button
                        type="button"
                        onClick={() => {
                          if (didDragRef.current) return;
                          onCardAction?.(item, slideIndex);
                        }}
                        className="mt-3 cursor-pointer font-mono text-xs font-medium text-ink underline-offset-4 transition-opacity hover:underline hover:opacity-70"
                      >
                        {item.actionLabel}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}