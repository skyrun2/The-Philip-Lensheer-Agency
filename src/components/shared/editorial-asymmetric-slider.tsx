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

const AUTOPLAY_DWELL_MS = 5200;
const AUTOPLAY_MORPH_DURATION_MS = 1350;
const SETTLE_DURATION_MS = 560;
const SNAP_COMMIT_THRESHOLD = 0.34;
const SCRUB_STEP_DISTANCE_PX = 340;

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

export function EditorialAsymmetricSlider({
  items,
  ariaLabel,
  showPerCardMeta = false,
  onCardAction,
  onActiveIndexChange,
  controlsLabel,
  className,
}: EditorialAsymmetricSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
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

  const progressRef = useRef(0);
  const animRafRef = useRef<number | null>(null);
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
    ) => {
      cancelAnimation();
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

  const handleScrubDelta = useCallback(
    (deltaPx: number) => {
      if (slideCount <= 1) return;
      cancelAnimation();
      isUserScrubbingRef.current = true;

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
    [cancelAnimation, commitStep, slideCount],
  );

  const handleScrubEnd = useCallback(() => {
    isUserScrubbingRef.current = false;
    const p = progressRef.current;

    if (p >= SNAP_COMMIT_THRESHOLD) {
      animateProgressTo(1, SETTLE_DURATION_MS, easeOutCubic, () => {
        commitStep(1);
        progressRef.current = 0;
        setScrubProgress(0);
      });
    } else if (p <= -SNAP_COMMIT_THRESHOLD) {
      animateProgressTo(-1, SETTLE_DURATION_MS, easeOutCubic, () => {
        commitStep(-1);
        progressRef.current = 0;
        setScrubProgress(0);
      });
    } else {
      animateProgressTo(0, SETTLE_DURATION_MS * 0.85, easeOutCubic);
    }
  }, [animateProgressTo, commitStep]);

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

  const stepBackwardAnimated = useCallback(
    (durationMs = 820, easingFn = easeInOutCubic) => {
      if (slideCount <= 1) return;
      animateProgressTo(-1, durationMs, easingFn, () => {
        commitStep(-1);
        progressRef.current = 0;
        setScrubProgress(0);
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

  // Responsive slot geometry (percentages of track viewport width)
  const heroWidthPct =
    viewportBreakpoint === "desktop"
      ? 34
      : viewportBreakpoint === "tablet"
        ? 42
        : 68;
  const regularWidthPct =
    viewportBreakpoint === "desktop"
      ? 22
      : viewportBreakpoint === "tablet"
        ? 29
        : 32;
  const gapPx = viewportBreakpoint === "mobile" ? 12 : 16;

  // Render relative positions [-1, 0, 1, 2, 3, 4] around activeIndex so both forward and reverse scrubs
  // have pre-mounted cards ready to grow, shrink, and slide smoothly into or out of view.
  const relativeSlots = [-1, 0, 1, 2, 3, 4];

  const displayedIndex =
    scrubProgress > 0.5
      ? (activeIndex + 1) % slideCount
      : scrubProgress < -0.5
        ? (activeIndex - 1 + slideCount) % slideCount
        : activeIndex;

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
              0{displayedIndex + 1} / 0{slideCount}
            </span>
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
        </div>
      )}

      {/* Continuous Scroll-Scrubbed Asymmetric Media Track */}
      <div ref={trackViewportRef} className="overflow-hidden">
        <div className="flex items-stretch">
          {relativeSlots.map((relSlot) => {
            const slideIndex =
              (((activeIndex + relSlot) % slideCount) + slideCount) % slideCount;
            const item = items[slideIndex];

            // Continuous position relative to the primary hero slot (0 = primary hero)
            const continuousPos = relSlot - scrubProgress;

            // Hero prominence in [0, 1]:
            // 1.0 when continuousPos === 0, smoothly tapering to 0.0 as continuousPos reaches -1 or +1
            const heroFactor = clamp(1 - Math.abs(continuousPos), 0, 1);

            const widthPct = lerp(regularWidthPct, heroWidthPct, heroFactor);
            const grayscaleAmount = 1 - heroFactor;
            const imageOpacity = lerp(0.84, 1, heroFactor);

            // Cards to the left of slot 0 (continuousPos < 0) slide cleanly out of the left edge
            // using their own current width + gap so the next card's left edge stays pinned at 0px
            const leftExitFraction = clamp(-continuousPos, 0, 1);
            const marginLeftCalc =
              leftExitFraction > 0
                ? `calc(${-leftExitFraction * widthPct}% - ${leftExitFraction * gapPx}px)`
                : "0px";

            const marginRightPx = gapPx;
            const effectiveWidthCalc = `${widthPct}%`;

            const isPrimaryDominant = heroFactor >= 0.55;

            return (
              <div
                key={`rel-${relSlot}-${slideIndex}`}
                aria-hidden={continuousPos < -0.5 || undefined}
                style={{
                  width: effectiveWidthCalc,
                  marginLeft: marginLeftCalc,
                  marginRight: `${marginRightPx}px`,
                }}
                className="flex shrink-0 flex-col will-change-[width,margin]"
              >
                <button
                  type="button"
                  tabIndex={continuousPos < -0.5 ? -1 : 0}
                  onClick={() => {
                    if (didDragRef.current) return;
                    if (relSlot === 1) {
                      stepForwardAnimated(820, easeInOutCubic);
                    } else if (relSlot > 1) {
                      commitStep(relSlot - 1);
                      progressRef.current = 0;
                      setScrubProgress(0);
                      stepForwardAnimated(820, easeInOutCubic);
                    }
                  }}
                  aria-label={`Focus ${item.title}`}
                  className={cn(
                    "group relative w-full overflow-hidden border border-border bg-surface-elevated text-left",
                    "h-80 sm:h-[26rem] lg:h-[30rem]",
                    isPrimaryDominant
                      ? "cursor-grab active:cursor-grabbing"
                      : "cursor-pointer",
                  )}
                >
                  <div
                    style={{
                      filter: `grayscale(${grayscaleAmount.toFixed(3)})`,
                      opacity: imageOpacity,
                    }}
                    className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  >
                    {item.renderMedia({ isPrimary: isPrimaryDominant })}
                  </div>

                  <div
                    className={cn(
                      "absolute inset-x-0 bottom-0 z-10 flex items-center justify-between px-4 py-3 font-mono text-[10px] uppercase tracking-widest transition-colors duration-300",
                      isPrimaryDominant
                        ? "bg-ink/90 text-canvas"
                        : "bg-canvas/90 text-ink opacity-90 group-hover:bg-ink group-hover:text-canvas group-hover:opacity-100",
                    )}
                  >
                    <span className="truncate">{item.badgeLabel}</span>
                    {!isPrimaryDominant && (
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
                      "mt-4 flex-col items-start",
                      viewportBreakpoint === "mobile" && heroFactor < 0.15
                        ? "hidden"
                        : "flex",
                    )}
                  >
                    <p className="truncate text-lg font-medium tracking-tight text-ink">
                      {item.title}
                    </p>
                    {item.subtitle && (
                      <p className="mt-0.5 truncate text-sm text-ink-muted">
                        {item.subtitle}
                      </p>
                    )}
                    {item.actionLabel && (
                      <button
                        type="button"
                        tabIndex={continuousPos < -0.5 ? -1 : 0}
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