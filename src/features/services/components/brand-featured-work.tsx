"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { useHorizontalSlideGesture } from "@/hooks/use-horizontal-slide-gesture";
import { cn } from "@/utils/cn";

interface BrandFeaturedCaseStudy {
  readonly id: string;
  readonly slug: string;
  readonly badgeLabel: string;
  readonly clientName: string;
  readonly title: string;
  readonly summary: string;
  readonly year: string;
  readonly imageUrl: string;
  readonly objectPosition?: string;
}

const BRAND_FEATURED_WORKS: readonly BrandFeaturedCaseStudy[] = [
  {
    id: "brand-work-kinetix",
    slug: "kinetix-identity",
    badgeLabel: "01 / BRAND & SOCIAL ENGINE",
    clientName: "Kinetix Labs",
    title: "Category Redefinition & Social Engine",
    summary:
      "Monochrome editorial identity and modular social publishing system that lifted organic reach 3.4x.",
    year: "2026",
    imageUrl:
      "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1400&q=85",
    objectPosition: "object-center",
  },
  {
    id: "brand-work-monolith",
    slug: "monolith-cloud",
    badgeLabel: "02 / BRAND ARCHITECTURE",
    clientName: "Monolith Systems",
    title: "Infrastructure Positioning & Editorial System",
    summary:
      "Re-architecting a developer infrastructure brand into an unmistakable enterprise flagship.",
    year: "2026",
    imageUrl:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=85",
    objectPosition: "object-center",
  },
  {
    id: "brand-work-atelier",
    slug: "kinetix-identity",
    badgeLabel: "03 / VISUAL IDENTITY",
    clientName: "Atelier Vesper",
    title: "Typography, Art Direction & Launch Narrative",
    summary:
      "From raw founder conviction to a cohesive visual guideline and multi-channel launch system.",
    year: "2026",
    imageUrl:
      "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1400&q=85",
    objectPosition: "object-center",
  },
  {
    id: "brand-work-meridian",
    slug: "monolith-cloud",
    badgeLabel: "04 / EXECUTIVE PRESENCE",
    clientName: "Meridian Capital",
    title: "Principal Authority & Editorial Content Engine",
    summary:
      "Structured narrative direction and high-signal social stewardship built to compound trust.",
    year: "2025",
    imageUrl:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=85",
    objectPosition: "object-center",
  },
];

const SETTLE_DURATION_MS = 560;
const SNAP_COMMIT_THRESHOLD = 0.34;
const SCRUB_STEP_DISTANCE_PX = 360;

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

export function BrandFeaturedWork() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrubProgress, setScrubProgress] = useState(0);
  const [viewportBreakpoint, setViewportBreakpoint] = useState<
    "mobile" | "tablet" | "desktop"
  >("desktop");

  const slideCount = BRAND_FEATURED_WORKS.length;
  const activeIndexRef = useRef(0);
  activeIndexRef.current = activeIndex;

  const progressRef = useRef(0);
  const animRafRef = useRef<number | null>(null);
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
    },
    [slideCount],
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

      const trackWidth = trackViewportRef.current?.clientWidth ?? 0;
      const stepPx =
        trackWidth > 0 ? Math.max(260, trackWidth * 0.38) : SCRUB_STEP_DISTANCE_PX;

      let next = progressRef.current + deltaPx / stepPx;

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

  // Wider landscape proportions compared to AboutLeadership's taller portrait cards
  const heroWidthPct =
    viewportBreakpoint === "desktop"
      ? 54
      : viewportBreakpoint === "tablet"
        ? 64
        : 84;
  const regularWidthPct =
    viewportBreakpoint === "desktop"
      ? 34
      : viewportBreakpoint === "tablet"
        ? 42
        : 46;
  const gapPx = viewportBreakpoint === "mobile" ? 14 : 20;

  const relativeSlots = [-1, 0, 1, 2, 3];

  const displayedIndex =
    scrubProgress > 0.5
      ? (activeIndex + 1) % slideCount
      : scrubProgress < -0.5
        ? (activeIndex - 1 + slideCount) % slideCount
        : activeIndex;

  return (
    <section
      aria-label="Featured Brand Work"
      className="border-b border-border bg-canvas py-24 text-ink lg:py-32"
    >
      <div className="mx-auto max-w-(--spacing-container) px-6 lg:px-12">
        {/* Wider, More Rounded Asymmetric Featured Work Grid/Slider */}
        <div
          ref={containerRef}
          tabIndex={0}
          aria-label="Featured brand work showcase"
          className="touch-pan-y select-none focus:outline-none"
        >
          {/* Controls & "See More Works" Link Row */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
            <div className="flex items-center gap-6">
              <span className="font-mono text-xs uppercase tracking-widest text-ink-muted">
                Selected Index
              </span>
              <Link
                href="/our-work"
                className="font-mono text-xs uppercase tracking-widest text-ink underline-offset-4 transition-opacity hover:underline hover:opacity-75"
              >
                See More Works →
              </Link>
            </div>

            <div
              className="flex shrink-0 items-center gap-2"
              aria-label="Featured brand work controls"
            >
              <span className="mr-2 font-mono text-xs text-ink-muted">
                0{displayedIndex + 1} / 0{slideCount}
              </span>
              <button
                type="button"
                onClick={() => stepBackwardAnimated(820, easeInOutCubic)}
                aria-label="Previous featured project"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border bg-canvas font-mono text-sm text-ink transition-colors hover:border-border-strong hover:bg-ink hover:text-canvas"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => stepForwardAnimated(820, easeInOutCubic)}
                aria-label="Next featured project"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border bg-canvas font-mono text-sm text-ink transition-colors hover:border-border-strong hover:bg-ink hover:text-canvas"
              >
                →
              </button>
            </div>
          </div>

          {/* Horizontal Wide-Card Track */}
          <div ref={trackViewportRef} className="overflow-hidden">
            <div className="flex items-stretch">
              {relativeSlots.map((relSlot) => {
                const slideIndex =
                  (((activeIndex + relSlot) % slideCount) + slideCount) %
                  slideCount;
                const project = BRAND_FEATURED_WORKS[slideIndex];

                const continuousPos = relSlot - scrubProgress;
                const heroFactor = clamp(1 - Math.abs(continuousPos), 0, 1);

                const widthPct = lerp(regularWidthPct, heroWidthPct, heroFactor);
                const grayscaleAmount = 1 - heroFactor;
                const imageOpacity = lerp(0.84, 1, heroFactor);

                const leftExitFraction = clamp(-continuousPos, 0, 1);
                const marginLeftCalc =
                  leftExitFraction > 0
                    ? `calc(${-leftExitFraction * widthPct}% - ${leftExitFraction * gapPx}px)`
                    : "0px";

                const isPrimaryDominant = heroFactor >= 0.55;

                return (
                  <div
                    key={`brand-work-rel-${relSlot}-${slideIndex}`}
                    aria-hidden={continuousPos < -0.5 || undefined}
                    style={{
                      width: `${widthPct}%`,
                      marginLeft: marginLeftCalc,
                      marginRight: `${gapPx}px`,
                    }}
                    className="flex shrink-0 flex-col will-change-[width,margin]"
                  >
                    {/* Wide, Generously Rounded Media Frame */}
                    <div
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
                      className={cn(
                        "group relative w-full overflow-hidden rounded-3xl border border-border bg-surface-elevated",
                        "h-60 sm:h-72 lg:h-[22rem]",
                        isPrimaryDominant
                          ? "cursor-grab active:cursor-grabbing"
                          : "cursor-pointer",
                      )}
                    >
                      <img
                        src={project.imageUrl}
                        alt={`${project.clientName} — ${project.title}`}
                        loading="lazy"
                        draggable={false}
                        style={{
                          filter: `grayscale(${grayscaleAmount.toFixed(3)})`,
                          opacity: imageOpacity,
                        }}
                        className={cn(
                          "h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]",
                          project.objectPosition ?? "object-center",
                        )}
                      />
                    </div>

                    {/* Per-Card Editorial Metadata matching AboutLeadership */}
                    <div
                      style={{
                        opacity:
                          viewportBreakpoint === "mobile"
                            ? clamp(heroFactor * 1.4, 0, 1)
                            : clamp(1 - leftExitFraction * 1.6, 0, 1),
                      }}
                      className={cn(
                        "mt-5 flex-col items-start",
                        viewportBreakpoint === "mobile" && heroFactor < 0.15
                          ? "hidden"
                          : "flex",
                      )}
                    >
                      <p className="text-lg font-medium tracking-tight text-ink sm:text-xl">
                        {project.clientName} — {project.title}
                      </p>
                      <p className="mt-1.5 line-clamp-2 max-w-xl text-sm leading-relaxed text-ink-secondary">
                        {project.summary}
                      </p>
                      <Link
                        href={`/our-work/${project.slug}`}
                        tabIndex={continuousPos < -0.5 ? -1 : 0}
                        onClick={(event) => {
                          if (didDragRef.current) {
                            event.preventDefault();
                          }
                        }}
                        className="mt-3.5 inline-flex items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-wider text-ink underline-offset-4 transition-opacity hover:underline hover:opacity-70"
                      >
                        <span>View Case Study</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Footer Row: "See More Works" Link + Standard Agency CTA */}
        <div className="mt-16 flex flex-col justify-between gap-8 pt-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
              Ready to shape an unmistakable brand?
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2.5 rounded-full bg-ink px-6 py-3.5 text-sm font-medium tracking-tight text-canvas transition-opacity hover:opacity-85"
              >
                <span>Start a Brand Project</span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/our-work"
                className="inline-flex items-center gap-2 rounded-full border border-border-strong bg-canvas px-6 py-3.5 text-sm font-medium tracking-tight text-ink transition-colors hover:bg-ink hover:text-canvas"
              >
                <span>See More Works</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}