"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useHorizontalSlideGesture } from "@/hooks/use-horizontal-slide-gesture";
import { cn } from "@/utils/cn";

export interface AsymmetricMediaSlideItem {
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

export interface AsymmetricMediaSliderProps {
  items: AsymmetricMediaSlideItem[];
  ariaLabel: string;
  autoCascadeMs?: number;
  initialDelayMs?: number;
  /** Show per-card editorial caption & action below every visible card (Leadership style) */
  showPerCardMeta?: boolean;
  /** Only display the subtitle below the active primary hero card while keeping titles/actions visible */
  onlyActiveCardSubtitle?: boolean;
  /** Hide the subtitle text below all cards while keeping titles and action buttons visible */
  hideCardSubtitle?: boolean;
  /** Optional callback when a card's bottom action (e.g. "Read bio") is clicked */
  onCardAction?: (item: AsymmetricMediaSlideItem, index: number) => void;
  /** Optional callback once a clicked card finishes scrolling and expanding into the far-left hero slot */
  onCardFocusComplete?: (item: AsymmetricMediaSlideItem, index: number) => void;
  /** Optional callback whenever the primary active slide index changes */
  onActiveIndexChange?: (index: number) => void;
  /** Optional callback whenever the displayed slide index updates (including mid-scrub) */
  onDisplayedIndexChange?: (index: number) => void;
  /** Optional callback when the active slide has finished scrolling and expanding to full hero state */
  onSlideSettled?: (item: AsymmetricMediaSlideItem, index: number) => void;
  /** Optional custom header rendered on the left of the top controls bar */
  renderHeaderContent?: (params: {
    displayedIndex: number;
    activeIndex: number;
    slideCount: number;
  }) => ReactNode;
  /** Optional custom controls header row */
  controlsLabel?: string;
  /** Hide top controls bar (counter and prev/next buttons) */
  hideControlsBar?: boolean;
  /** Hide the 01 / 0N slide counter inside the controls bar */
  hideSlideCounter?: boolean;
  /** Hide the ↗ arrow inside the card badge */
  hideBadgeArrow?: boolean;
  /** Hide the border around slide cards */
  hideCardBorder?: boolean;
  /** Center the active hero card on mobile with 10% left/right peeks of adjacent cards */
  mobileCenteredPeek?: boolean;
  /** Desktop hero card width percentage (default 34) */
  desktopHeroWidthPct?: number;
  /** Desktop non-hero card width percentage (default 22) */
  desktopRegularWidthPct?: number;
  /** Optional rounding class for the card image container */
  cardRoundedClassName?: string;
  /** Optional className for the media track viewport wrapper */
  trackClassName?: string;
  /** Optional className applied to the top prev/next controls container */
  controlsClassName?: string;
  /** Optional inline style applied to the top prev/next controls container */
  controlsStyle?: React.CSSProperties;
  /** Optional inline style applied to the media track viewport wrapper */
  trackStyle?: React.CSSProperties;
  /** When true, holds the active hero card at regular compact width & grayscale until released */
  holdHeroCompact?: boolean;
  className?: string;
}

const AUTOPLAY_DWELL_MS = 5200;
const AUTOPLAY_MORPH_DURATION_MS = 1350;
const SETTLE_DURATION_MS = 560;
const SNAP_COMMIT_THRESHOLD = 0.35;
const SCRUB_STEP_DISTANCE_PX = 340;

function linearEase(t: number): number {
  return t;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function AsymmetricMediaSlider({
  items,
  ariaLabel,
  showPerCardMeta = false,
  onlyActiveCardSubtitle = false,
  hideCardSubtitle = false,
  onCardAction,
  onCardFocusComplete,
  onActiveIndexChange,
  onDisplayedIndexChange,
  onSlideSettled,
  renderHeaderContent,
  controlsLabel,
  hideControlsBar = false,
  hideSlideCounter = false,
  hideBadgeArrow = false,
  hideCardBorder = false,
  mobileCenteredPeek = false,
  desktopHeroWidthPct = 34,
  desktopRegularWidthPct = 22,
  cardRoundedClassName,
  trackClassName,
  controlsClassName,
  controlsStyle,
  trackStyle,
  holdHeroCompact = false,
  className,
}: AsymmetricMediaSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  // Unwrapped step counter: keeps each card's React key stable as it moves between slots
  const [trackPosition, setTrackPosition] = useState(0);
  // Continuous progress in [-1, 1]:
  //  0 = resting at activeIndex
  // >0 = scrubbing forward (next card on right grows & pushes current big card left out of view)
  // <0 = scrubbing in reverse (previous card enters from left & grows into big card, shrinking current big card right)
  const [scrubProgress, setScrubProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [viewportBreakpoint, setViewportBreakpoint] = useState<"mobile" | "tablet" | "desktop">("desktop");

  const slideCount = items.length;
  const activeIndexRef = useRef(0);
  activeIndexRef.current = activeIndex;

  const [isClickScrolling, setIsClickScrolling] = useState(false);
  const [isManualScrolling, setIsManualScrolling] = useState(false);

  const progressRef = useRef(0);
  const animRafRef = useRef<number | null>(null);
  const expandRafRef = useRef<number | null>(null);
  const isUserScrubbingRef = useRef(false);

  const trackViewportRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const updateBreakpoint = () => {
      const width = window.innerWidth;
      if (width >= 1024) {
        setViewportBreakpoint("desktop");
      } else if (width >= 768) {
        setViewportBreakpoint("tablet");
      } else {
        setViewportBreakpoint("mobile");
      }
    };
    updateBreakpoint();
    window.addEventListener("resize", updateBreakpoint);
    return () => window.removeEventListener("resize", updateBreakpoint);
  }, []);

  const cancelAnimation = useCallback(() => {
    if (animRafRef.current !== null) {
      window.cancelAnimationFrame(animRafRef.current);
      animRafRef.current = null;
    }
    if (expandRafRef.current !== null) {
      window.cancelAnimationFrame(expandRafRef.current);
      expandRafRef.current = null;
    }
    setIsClickScrolling(false);
    setIsManualScrolling(false);
    setHeroExpandProgress(1);
  }, []);

  useEffect(() => {
    return () => cancelAnimation();
  }, [cancelAnimation]);

  const commitStep = useCallback(
    (deltaSteps: number) => {
      if (slideCount <= 1 || deltaSteps === 0) return;
      const nextIdx =
        (((activeIndexRef.current + deltaSteps) % slideCount) + slideCount) %
        slideCount;
      activeIndexRef.current = nextIdx;
      setActiveIndex(nextIdx);
      setTrackPosition((position) => position + deltaSteps);
      onActiveIndexChange?.(nextIdx);
    },
    [onActiveIndexChange, slideCount],
  );

  const animateProgressTo = useCallback(
    (
      target: number,
      durationMs: number,
      easingFn: (t: number) => number,
      onComplete?: () => void,
      shouldKeepCompact = false,
    ) => {
      // A settle after scrubbing must not reset the hero card to expanded mid-flight
      if (!shouldKeepCompact) {
        cancelAnimation();
      }
      const startVal = progressRef.current;
      const delta = target - startVal;

      if (Math.abs(delta) < 0.0005 || durationMs <= 0) {
        progressRef.current = target;
        setScrubProgress(target);
        onComplete?.();
        return;
      }

      const startTime = performance.now();

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const rawT = clamp(elapsed / durationMs, 0, 1);
        const easedT = easingFn(rawT);
        const currentVal = startVal + delta * easedT;
        progressRef.current = currentVal;
        setScrubProgress(currentVal);

        if (rawT < 1) {
          animRafRef.current = window.requestAnimationFrame(tick);
        } else {
          animRafRef.current = null;
          onComplete?.();
        }
      };

      animRafRef.current = window.requestAnimationFrame(tick);
    },
    [cancelAnimation],
  );

  const [heroExpandProgress, setHeroExpandProgress] = useState(
    holdHeroCompact ? 0 : 1,
  );
  const prevHoldHeroCompactRef = useRef(holdHeroCompact);

  const animateHeroExpand = useCallback(
    (durationMs = 460, onComplete?: () => void) => {
      if (expandRafRef.current !== null) {
        window.cancelAnimationFrame(expandRafRef.current);
        expandRafRef.current = null;
      }
      setHeroExpandProgress(0);
      const startTime = performance.now();

      const tickExpand = (now: number) => {
        const elapsed = now - startTime;
        const rawT = clamp(elapsed / durationMs, 0, 1);
        setHeroExpandProgress(easeOutCubic(rawT));
        if (rawT < 1) {
          expandRafRef.current = window.requestAnimationFrame(tickExpand);
        } else {
          expandRafRef.current = null;
          setHeroExpandProgress(1);
          onComplete?.();
        }
      };

      expandRafRef.current = window.requestAnimationFrame(tickExpand);
    },
    [],
  );

  useEffect(() => {
    const wasHolding = prevHoldHeroCompactRef.current;
    prevHoldHeroCompactRef.current = holdHeroCompact;
    if (holdHeroCompact) {
      setHeroExpandProgress(0);
    } else if (wasHolding) {
      animateHeroExpand(620);
    }
  }, [animateHeroExpand, holdHeroCompact]);

  const handleScrubDelta = useCallback(
    (deltaPx: number) => {
      if (slideCount <= 1) return;
      // Only cancel an in-flight snap/expand animation when a fresh scrub starts;
      // avoid resetting heroExpandProgress on every wheel/move tick.
      if (!isUserScrubbingRef.current) {
        if (animRafRef.current !== null) {
          window.cancelAnimationFrame(animRafRef.current);
          animRafRef.current = null;
        }
        if (expandRafRef.current !== null) {
          window.cancelAnimationFrame(expandRafRef.current);
          expandRafRef.current = null;
        }
        isUserScrubbingRef.current = true;
        setIsClickScrolling(false);
        setIsManualScrolling(true);
        setHeroExpandProgress(0);
      }

      const trackWidth = trackViewportRef.current?.clientWidth ?? 0;
      const stepPx =
        trackWidth > 0 ? Math.max(240, trackWidth * 0.34) : SCRUB_STEP_DISTANCE_PX;

      let next = progressRef.current + deltaPx / stepPx;

      // Wrap seamlessly if the user continues scrolling past a full card
      while (next >= 1) {
        commitStep(1);
        next -= 1;
      }
      while (next <= -1) {
        commitStep(-1);
        next += 1;
      }

      progressRef.current = next;
      setScrubProgress(next);
    },
    [commitStep, slideCount],
  );

  const handleScrubEnd = useCallback(() => {
    if (!isUserScrubbingRef.current) return;
    isUserScrubbingRef.current = false;
    const progress = progressRef.current;
    const targetStep =
      progress > SNAP_COMMIT_THRESHOLD
        ? 1
        : progress < -SNAP_COMMIT_THRESHOLD
          ? -1
          : 0;
    const durationMs =
      targetStep === 0 ? SETTLE_DURATION_MS * 0.85 : SETTLE_DURATION_MS;

    animateProgressTo(
      targetStep,
      durationMs,
      easeOutCubic,
      () => {
        commitStep(targetStep);
        progressRef.current = 0;
        setScrubProgress(0);
        setIsManualScrolling(false);
        animateHeroExpand(480);
      },
      true,
    );
  }, [animateHeroExpand, animateProgressTo, commitStep]);

  const stepForwardAnimated = useCallback(
    (durationMs = 820, easingFn = easeInOutCubic) => {
      if (slideCount <= 1) return;
      animateProgressTo(1, durationMs, easingFn, () => {
        commitStep(1);
        progressRef.current = 0;
        setScrubProgress(0);
      });
    },
    [animateProgressTo, commitStep, slideCount],
  );

  const stepForwardMultipleAnimated = useCallback(
    (steps: number, perStepDurationMs = 520, onComplete?: () => void) => {
      if (slideCount <= 1 || steps <= 0) return;

      cancelAnimation();
      setIsClickScrolling(true);
      setHeroExpandProgress(0);
      const totalDurationMs = steps * perStepDurationMs;
      const startTime = performance.now();
      let committedSteps = 0;

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const rawT = clamp(elapsed / totalDurationMs, 0, 1);
        const totalProgress = rawT * steps;

        const targetCommitted = Math.min(steps - 1, Math.floor(totalProgress));
        if (targetCommitted > committedSteps) {
          const delta = targetCommitted - committedSteps;
          commitStep(delta);
          committedSteps = targetCommitted;
        }

        const localProgress = totalProgress - committedSteps;
        progressRef.current = localProgress;
        setScrubProgress(localProgress);

        if (rawT < 1) {
          animRafRef.current = window.requestAnimationFrame(tick);
        } else {
          animRafRef.current = null;
          commitStep(1);
          progressRef.current = 0;
          setScrubProgress(0);
          setIsClickScrolling(false);
          animateHeroExpand(480, onComplete);
        }
      };

      animRafRef.current = window.requestAnimationFrame(tick);
    },
    [animateHeroExpand, cancelAnimation, commitStep, slideCount],
  );

  const stepBackwardAnimated = useCallback(
    (durationMs = 820, easingFn = easeInOutCubic, onComplete?: () => void) => {
      if (slideCount <= 1) return;
      animateProgressTo(-1, durationMs, easingFn, () => {
        commitStep(-1);
        progressRef.current = 0;
        setScrubProgress(0);
        onComplete?.();
      });
    },
    [animateProgressTo, commitStep, slideCount],
  );

  const { containerRef, didDragRef } = useHorizontalSlideGesture({
    onScrubDelta: handleScrubDelta,
    onScrubEnd: handleScrubEnd,
    onStepNext: () => stepForwardAnimated(780, easeInOutCubic),
    onStepPrev: () => stepBackwardAnimated(780, easeInOutCubic),
    isEnabled: slideCount > 1,
  });

  
  if (slideCount === 0) {
    return null;
  }

  const isMobileCentered =
    mobileCenteredPeek && viewportBreakpoint === "mobile";

  // Responsive slot geometry (percentages of track viewport width)
  const gapPx = viewportBreakpoint === "mobile" ? 12 : 16;
  const heroWidthPct = isMobileCentered
    ? 80
    : viewportBreakpoint === "desktop"
      ? desktopHeroWidthPct
      : viewportBreakpoint === "tablet"
        ? 42
        : 68;
  const regularWidthPct = isMobileCentered
    ? 54
    : viewportBreakpoint === "desktop"
      ? desktopRegularWidthPct
      : viewportBreakpoint === "tablet"
        ? 29
        : 32;

  const isTrackScrolling = isClickScrolling || isManualScrolling;

  const getMobileCenteredSlotMetrics = (slot: number) => {
    const slotPos = slot - scrubProgress;
    const slotRawHero = clamp(1 - Math.abs(slotPos), 0, 1);
    const slotHero = isTrackScrolling ? 0 : slotRawHero * heroExpandProgress;
    const wPct = lerp(regularWidthPct, heroWidthPct, slotHero);
    const wPx = lerp(0, -2 * gapPx, slotHero);
    return {
      wPct,
      wPx,
      stridePct: wPct,
      stridePx: wPx + gapPx,
    };
  };

  let mobileCenteredFirstMarginLeft = "0px";
  if (isMobileCentered) {
    const mNeg2 = getMobileCenteredSlotMetrics(-2);
    const mNeg1 = getMobileCenteredSlotMetrics(-1);
    const mZero = getMobileCenteredSlotMetrics(0);
    const mPos1 = getMobileCenteredSlotMetrics(1);

    const basePct = mNeg2.stridePct + mNeg1.stridePct + 0.5 * mZero.wPct;
    const basePx = mNeg2.stridePx + mNeg1.stridePx + 0.5 * mZero.wPx;

    const deltaPct =
      scrubProgress >= 0
        ? scrubProgress * (0.5 * mZero.wPct + 0.5 * mPos1.wPct)
        : scrubProgress * (0.5 * mNeg1.wPct + 0.5 * mZero.wPct);
    const deltaPx =
      scrubProgress >= 0
        ? scrubProgress * (0.5 * mZero.wPx + gapPx + 0.5 * mPos1.wPx)
        : scrubProgress * (0.5 * mNeg1.wPx + gapPx + 0.5 * mZero.wPx);

    const marginLeftPct = 50 - (basePct + deltaPct);
    const marginLeftPx = -(basePx + deltaPx);
    mobileCenteredFirstMarginLeft = `calc(${marginLeftPct.toFixed(4)}% + ${marginLeftPx.toFixed(2)}px)`;
  }

  // Render relative positions around activeIndex so both forward and reverse scrubs
  // have pre-mounted cards ready to grow, shrink, and slide smoothly into or out of view.
  const relativeSlots = isMobileCentered
    ? [-2, -1, 0, 1, 2]
    : [-1, 0, 1, 2, 3, 4, 5];

  const displayedIndex =
    scrubProgress > 0.5
      ? (activeIndex + 1) % slideCount
      : scrubProgress < -0.5
        ? (activeIndex - 1 + slideCount) % slideCount
        : activeIndex;

  useEffect(() => {
    onDisplayedIndexChange?.(displayedIndex);
  }, [displayedIndex, onDisplayedIndexChange]);

  const isSlideSettled =
    !isClickScrolling &&
    !isManualScrolling &&
    Math.abs(scrubProgress) < 0.001 &&
    heroExpandProgress >= 1;

  useEffect(() => {
    if (!isSlideSettled || slideCount === 0) return;
    const settledItem = items[activeIndex];
    if (settledItem) {
      onSlideSettled?.(settledItem, activeIndex);
    }
  }, [activeIndex, isSlideSettled, items, onSlideSettled, slideCount]);

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      aria-label={ariaLabel}
      className={cn(
        "touch-pan-y select-none focus:outline-none",
        className,
      )}
    >
      {/* Top Counter & Circular Controls Bar */}
      {!hideControlsBar && (renderHeaderContent || slideCount > 1) && (
        <div
          className={cn(
            "mb-6 flex items-center justify-between gap-4",
            !renderHeaderContent && "border-b border-border pb-4",
          )}
        >
          {renderHeaderContent ? (
            <div className="min-w-0 flex-1">
              {renderHeaderContent({ displayedIndex, activeIndex, slideCount })}
            </div>
          ) : (
            <span className="font-mono text-xs uppercase tracking-widest text-ink-muted">
              {controlsLabel ?? "Slide or drag horizontally"}
            </span>
          )}

          {slideCount > 1 && (
            <div
              style={controlsStyle}
              className={cn(
                "flex shrink-0 items-center gap-2 self-start lg:self-end",
                controlsClassName,
              )}
              aria-label={`${ariaLabel} controls`}
            >
              {!hideSlideCounter && (
                <span className="mr-2 font-mono text-xs text-ink-muted">
                  0{displayedIndex + 1} / 0{slideCount}
                </span>
              )}
              <button
                type="button"
                onClick={() => stepBackwardAnimated(820, easeInOutCubic)}
                aria-label="Previous slide"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border bg-canvas font-mono text-sm text-ink transition-colors hover:border-border-strong hover:bg-ink hover:text-canvas"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => stepForwardAnimated(820, easeInOutCubic)}
                aria-label="Next slide"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border bg-canvas font-mono text-sm text-ink transition-colors hover:border-border-strong hover:bg-ink hover:text-canvas"
              >
                →
              </button>
            </div>
          )}
        </div>
      )}

      {/* Continuous Scroll-Scrubbed Asymmetric Media Track */}
      <div
        ref={trackViewportRef}
        style={trackStyle}
        className={cn(
          "overflow-hidden",
          showPerCardMeta && "h-[27rem] sm:h-[33rem] lg:h-[37rem]",
          trackClassName,
        )}
      >
        <div className="flex items-stretch">
          {relativeSlots.map((relSlot) => {
            const slideIndex =
              (((activeIndex + relSlot) % slideCount) + slideCount) % slideCount;
            const item = items[slideIndex];

            // Continuous position relative to the primary hero slot (0 = primary hero)
            const continuousPos = relSlot - scrubProgress;

            // Hero prominence in [0, 1]:
            // During click-triggered or manual scrolling, ALL cards stay at regular compact width
            // and grayscale until scrolling stops and settles, after which the far-left card grows & un-greys.
            const rawHeroFactor = clamp(1 - Math.abs(continuousPos), 0, 1);
            const heroFactor = isTrackScrolling
              ? 0
              : rawHeroFactor * heroExpandProgress;

            const widthPct = lerp(regularWidthPct, heroWidthPct, heroFactor);
            const widthPxOffset = isMobileCentered
              ? lerp(0, -2 * gapPx, heroFactor)
              : 0;
            const grayscaleAmount = 1 - heroFactor;
            const imageOpacity = lerp(0.84, 1, heroFactor);

            // Cards to the left of slot 0 (continuousPos < 0) slide cleanly out of the left edge
            // using their own current width + gap so the next card's left edge stays pinned at 0px
            const leftExitFraction = clamp(-continuousPos, 0, 1);
            const marginLeftCalc = isMobileCentered
              ? relSlot === -2
                ? mobileCenteredFirstMarginLeft
                : "0px"
              : leftExitFraction > 0
                ? `calc(${-leftExitFraction * widthPct}% - ${leftExitFraction * gapPx}px)`
                : "0px";

            const marginRightPx = gapPx;
            const effectiveWidthCalc =
              widthPxOffset === 0
                ? `${widthPct}%`
                : `calc(${widthPct}% + ${widthPxOffset.toFixed(2)}px)`;

            const isPrimaryDominant = heroFactor >= 0.55;
            const isHoverDisabled = isTrackScrolling || heroExpandProgress < 1;
            const isOffscreen = isMobileCentered
              ? continuousPos < -1.5 || continuousPos > 1.5
              : continuousPos < -0.5;

            return (
              <div
                key={trackPosition + relSlot}
                aria-hidden={isOffscreen || undefined}
                style={{
                  width: effectiveWidthCalc,
                  marginLeft: marginLeftCalc,
                  marginRight: `${marginRightPx}px`,
                }}
                className="flex shrink-0 flex-col will-change-[width,margin]"
              >
                <button
                  type="button"
                  tabIndex={isOffscreen ? -1 : 0}
                  onClick={() => {
                    if (didDragRef.current) return;
                    if (relSlot === 0) {
                      onCardFocusComplete?.(item, slideIndex);
                    } else if (relSlot === -1) {
                      stepBackwardAnimated(520, easeInOutCubic, () => {
                        onCardFocusComplete?.(item, slideIndex);
                      });
                    } else if (relSlot >= 1) {
                      stepForwardMultipleAnimated(relSlot, 520, () => {
                        onCardFocusComplete?.(item, slideIndex);
                      });
                    }
                  }}
                  aria-label={`Focus ${item.title}`}
                  className={cn(
                    "relative w-full overflow-hidden bg-surface-elevated text-left",
                    !hideCardBorder && "border border-border",
                    cardRoundedClassName,
                    !isHoverDisabled && "group",
                    "h-80 sm:h-[26rem] lg:h-[30rem]",
                    isHoverDisabled
                      ? "pointer-events-none cursor-default"
                      : isPrimaryDominant
                        ? "cursor-grab active:cursor-grabbing"
                        : "cursor-pointer",
                  )}
                >
                  <div
                    style={{
                      filter: `grayscale(${grayscaleAmount.toFixed(3)})`,
                      opacity: imageOpacity,
                    }}
                    className={cn(
                      "h-full w-full transition-transform duration-500 ease-out",
                      !isHoverDisabled && "group-hover:scale-[1.03]",
                    )}
                  >
                    {item.renderMedia({ isPrimary: isPrimaryDominant })}
                  </div>

                  <div
                    className={cn(
                      "absolute inset-x-0 bottom-0 z-10 flex items-center justify-between px-4 py-3 font-mono text-[10px] uppercase tracking-widest transition-colors duration-300",
                      isPrimaryDominant
                        ? "bg-ink/90 text-canvas"
                        : "bg-canvas/90 text-ink opacity-90",
                    )}
                  >
                    <span className="truncate">{item.badgeLabel}</span>
                    {!hideBadgeArrow && !isPrimaryDominant && (
                      <span aria-hidden="true" className="ml-2 shrink-0">
                        ↗
                      </span>
                    )}
                  </div>
                </button>

                {/* Optional per-card editorial metadata & bio action (used by Leadership) */}
                {showPerCardMeta && (
                  <div
                    style={{
                      opacity:
                        viewportBreakpoint === "mobile"
                          ? clamp(heroFactor * 1.4, 0, 1)
                          : clamp(1 - leftExitFraction * 1.6, 0, 1),
                    }}
                    className={cn(
                      "mt-4 flex flex-col items-start",
                      viewportBreakpoint === "mobile" &&
                        heroFactor < 0.15 &&
                        "invisible",
                    )}
                  >
                    <p className="w-full truncate text-lg font-medium tracking-tight text-ink">
                      {item.title}
                    </p>
                    {!hideCardSubtitle &&
                      item.subtitle &&
                      (!onlyActiveCardSubtitle || isPrimaryDominant) && (
                        <p
                          style={
                            onlyActiveCardSubtitle
                              ? { opacity: clamp((heroFactor - 0.55) / 0.45, 0, 1) }
                              : undefined
                          }
                          className="mt-0.5 line-clamp-2 text-sm text-ink-muted"
                        >
                          {item.subtitle}
                        </p>
                      )}
                    {item.actionLabel && (
                      <button
                        type="button"
                        tabIndex={isOffscreen ? -1 : 0}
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