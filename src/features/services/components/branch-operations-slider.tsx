"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BentoSlotRenderer } from "@/components/shared/bento-slot-renderer";
import { useHorizontalSlideGesture } from "@/hooks/use-horizontal-slide-gesture";
import type { BentoLivePresetKey, ServiceBranch } from "../types/service-types";
import { cn } from "@/utils/cn";

const BRANCH_AUTOPLAY_DWELL_MS = 5600;
const BRANCH_AUTOPLAY_MORPH_DURATION_MS = 1350;
const BRANCH_SETTLE_DURATION_MS = 560;
const BRANCH_SNAP_COMMIT_THRESHOLD = 0.34;
const BRANCH_SCRUB_STEP_DISTANCE_PX = 360;

function branchEaseInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function branchEaseOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function branchLerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

function branchClamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export type OperationSlideMedia =
  | {
      kind: "image";
      url: string;
      alt: string;
      objectPosition?: string;
    }
  | {
      kind: "video";
      url: string;
      posterUrl?: string;
      alt: string;
      objectPosition?: string;
    }
  | {
      kind: "live";
      presetKey: BentoLivePresetKey;
      label: string;
    };

interface OperationSlideSpec {
  id: string;
  slug: string;
  title: string;
  leadBold: string;
  leadMuted: string;
  tags: string[];
  media: OperationSlideMedia;
  badgeLabel: string;
}

const BRANCH_OPERATION_SLIDES_BY_SLUG: Record<string, OperationSlideSpec[]> = {
  build: [
    {
      id: "build-websites",
      slug: "websites",
      title: "Flagship Websites",
      leadBold: "Editorial web platforms built to command.",
      leadMuted:
        "High-craft Next.js marketing and product flagships engineered for speed, clarity, and authority.",
      tags: ["Websites", "Next.js", "Custom CMS", "Design Systems"],
      media: {
        kind: "image",
        url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=85",
        alt: "Monochrome architectural glass facade representing flagship web architecture",
        objectPosition: "object-center",
      },
      badgeLabel: "01 / WEBSITES",
    },
    {
      id: "build-mvp",
      slug: "mvp-builds",
      title: "Zero-to-One MVPs",
      leadBold: "From thesis to live product in weeks.",
      leadMuted:
        "Full-stack MVPs shipped fast enough to validate with real users and resilient enough to scale.",
      tags: ["MVP", "Full-Stack", "Auth & Billing", "Rapid Launch"],
      media: {
        kind: "live",
        presetKey: "build-pipeline",
        label: "LIVE MVP PIPELINE",
      },
      badgeLabel: "02 / MVP",
    },
    {
      id: "build-ecommerce",
      slug: "ecommerce-stores",
      title: "E-Commerce Storefronts",
      leadBold: "Frictionless commerce engineered to convert.",
      leadMuted:
        "Bespoke digital storefronts with instant product filtering, tailored checkout, and global inventory sync.",
      tags: ["E-Commerce", "Headless Store", "Checkout UX", "Payments"],
      media: {
        kind: "image",
        url: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=85",
        alt: "Minimalist monochrome retail flagship interior",
        objectPosition: "object-center",
      },
      badgeLabel: "03 / E-COMMERCE",
    },
    {
      id: "build-mobile",
      slug: "mobile-apps",
      title: "Mobile Applications",
      leadBold: "Tactile iOS and Android experiences.",
      leadMuted:
        "Native-feeling mobile apps built with fluid gestures, offline sync, and clean API foundations.",
      tags: ["Mobile Apps", "iOS", "Android", "Real-Time Sync"],
      media: {
        kind: "image",
        url: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=1400&q=85",
        alt: "Minimalist smartphone hardware in monochrome studio lighting",
        objectPosition: "object-center",
      },
      badgeLabel: "04 / MOBILE APPS",
    },
    {
      id: "build-perf-seo",
      slug: "performance-seo",
      title: "Performance Review & SEO",
      leadBold: "Sub-second speed and compounding search.",
      leadMuted:
        "Deep Core Web Vitals remediation, technical SEO architecture, and measurable growth strategies.",
      tags: ["Performance Review", "SEO Optimization", "Core Web Vitals", "Growth Strategy"],
      media: {
        kind: "image",
        url: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=85",
        alt: "Precision circuit board and telemetry systems",
        objectPosition: "object-center",
      },
      badgeLabel: "05 / PERFORMANCE & SEO",
    },
  ],
  brand: [
    {
      id: "brand-notable-figure",
      slug: "notable-figure-identity",
      title: "Notable Figure Identity",
      leadBold: "Positioning for founders and category voices.",
      leadMuted:
        "Distinctive personal identity, flagship web presence, and narrative direction for notable figures.",
      tags: ["Notable Figure Identity", "Executive Positioning", "Personal Flagship"],
      media: {
        kind: "image",
        url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1400&q=85",
        alt: "Editorial studio portrait in monochrome contrast",
        objectPosition: "object-[50%_18%]",
      },
      badgeLabel: "01 / NOTABLE FIGURES",
    },
    {
      id: "brand-social-media",
      slug: "social-media-management",
      title: "Social Media Management",
      leadBold: "High-signal editorial engines that compound.",
      leadMuted:
        "End-to-end channel direction, repeatable content formats, and publishing cadence that build trust.",
      tags: ["Social Media", "Channel Direction", "Content Engine", "Campaigns"],
      media: {
        kind: "live",
        presetKey: "brand-specimen",
        label: "LIVE EDITORIAL ENGINE",
      },
      badgeLabel: "02 / SOCIAL MEDIA",
    },
    {
      id: "brand-identity",
      slug: "brand-identity",
      title: "Brand Identity Systems",
      leadBold: "Visual restraint that signals real authority.",
      leadMuted:
        "Cohesive visual identities, typographic hierarchies, and verbal systems built to stand apart.",
      tags: ["Brand Identity", "Typography", "Visual System", "Guidelines"],
      media: {
        kind: "image",
        url: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=85",
        alt: "Minimalist architectural studio space",
        objectPosition: "object-center",
      },
      badgeLabel: "03 / BRAND IDENTITY",
    },
  ],
  automate: [
    {
      id: "ai-chatbots",
      slug: "ai-chatbots",
      title: "Domain-Grounded Chatbots",
      leadBold: "Conversational intelligence anchored in truth.",
      leadMuted:
        "Custom assistants trained on your real documentation with verifiable citations and clean handoff.",
      tags: ["Chatbots", "RAG Knowledge Base", "Customer & Internal Ops"],
      media: {
        kind: "live",
        presetKey: "ai-retrieval",
        label: "LIVE AGENT",
      },
      badgeLabel: "01 / CHATBOTS",
    },
    {
      id: "ai-site-systems",
      slug: "ai-systems-in-sites",
      title: "AI Systems in Sites",
      leadBold: "Intelligence woven directly into your product.",
      leadMuted:
        "Semantic search, automated triage, and purpose-built agentic workflows embedded inside your web app.",
      tags: ["AI Systems in Sites", "Semantic Search", "Agentic Workflows"],
      media: {
        kind: "image",
        url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1400&q=85",
        alt: "Structured analytical telemetry and automated triage view",
        objectPosition: "object-center",
      },
      badgeLabel: "02 / AI IN SITES",
    },
    {
      id: "ai-generated-content",
      slug: "ai-generated-content",
      title: "AI-Generated Content",
      leadBold: "Editorial scale without losing your voice.",
      leadMuted:
        "Brand-calibrated multimodal content pipelines that accelerate publishing while preserving craft.",
      tags: ["AI-Generated Content", "Multimodal Pipelines", "Editorial QA"],
      media: {
        kind: "image",
        url: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1400&q=85",
        alt: "Structured monochrome data and generative pipeline matrix",
        objectPosition: "object-center",
      },
      badgeLabel: "03 / AI CONTENT",
    },
  ],
};

const BRANCH_EDITORIAL_HEADERS: Record<
  string,
  { eyebrow: string; boldLead: string; mutedLead: string }
> = {
  build: {
    eyebrow: "01 — Build",
    boldLead: "Engineered from zero to scale.",
    mutedLead:
      "Websites, MVPs, e-commerce flagships, mobile apps, and performance optimization built to endure.",
  },
  brand: {
    eyebrow: "02 — Brand",
    boldLead: "Identity built to command.",
    mutedLead:
      "Notable figure positioning, social media direction, and cohesive visual systems with editorial restraint.",
  },
  automate: {
    eyebrow: "03 — Automate",
    boldLead: "Applied intelligence in production.",
    mutedLead:
      "Grounded chatbots, embedded site AI systems, and brand-calibrated content pipelines.",
  },
};

interface BranchOperationsSliderProps {
  branch: ServiceBranch;
  initialDelayMs?: number;
}

export function BranchOperationsSlider({
  branch,
}: BranchOperationsSliderProps) {
    const slides: OperationSlideSpec[] =
    BRANCH_OPERATION_SLIDES_BY_SLUG[branch.slug] ??
    branch.subServices.map((sub, idx) => ({
      id: sub.id,
      slug: sub.slug,
      title: sub.title,
      leadBold: `${sub.title}.`,
      leadMuted: sub.summary,
      tags: sub.deliverables,
      media: {
        kind: "image",
        url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=85",
        alt: sub.title,
        objectPosition: "object-center",
      },
      badgeLabel: `0${idx + 1} / ${sub.title.toUpperCase()}`,
    }));

  const headerCopy = BRANCH_EDITORIAL_HEADERS[branch.slug] ?? {
    eyebrow: `${branch.indexNumber} — ${branch.title}`,
    boldLead: `${branch.title}.`,
    mutedLead: branch.tagline,
  };

  // Independent circular state per branch instance
  const [activeIndex, setActiveIndex] = useState(0);
  // Continuous progress in [-1, 1]:
  //  0 = resting at activeIndex
  // >0 = scrubbing forward (second card expands & loses greyscale while pushing primary card left out of view)
  // <0 = scrubbing in reverse (previous card enters from left, grows & loses greyscale while shrinking primary card right)
  const [scrubProgress, setScrubProgress] = useState(0);
  const [isDesktopUp, setIsDesktopUp] = useState(true);

  const slideCount = slides.length;
  const activeIndexRef = useRef(0);
  activeIndexRef.current = activeIndex;

  const progressRef = useRef(0);
  const animRafRef = useRef<number | null>(null);
  const isUserScrubbingRef = useRef(false);
  const trackViewportRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const updateMedia = () => {
      setIsDesktopUp(window.innerWidth >= 768);
    };
    updateMedia();
    window.addEventListener("resize", updateMedia);
    return () => window.removeEventListener("resize", updateMedia);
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
        const rawT = branchClamp(elapsed / durationMs, 0, 1);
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
        trackWidth > 0
          ? Math.max(250, trackWidth * 0.36)
          : BRANCH_SCRUB_STEP_DISTANCE_PX;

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
    isUserScrubbingRef.current = false;
    const p = progressRef.current;

    if (p >= BRANCH_SNAP_COMMIT_THRESHOLD) {
      animateProgressTo(1, BRANCH_SETTLE_DURATION_MS, branchEaseOutCubic, () => {
        commitStep(1);
        progressRef.current = 0;
        setScrubProgress(0);
      });
    } else if (p <= -BRANCH_SNAP_COMMIT_THRESHOLD) {
      animateProgressTo(-1, BRANCH_SETTLE_DURATION_MS, branchEaseOutCubic, () => {
        commitStep(-1);
        progressRef.current = 0;
        setScrubProgress(0);
      });
    } else {
      animateProgressTo(0, BRANCH_SETTLE_DURATION_MS * 0.85, branchEaseOutCubic);
    }
  }, [animateProgressTo, commitStep]);

  const stepForwardAnimated = useCallback(
    (durationMs = 860, easingFn = branchEaseInOutCubic) => {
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
    (durationMs = 860, easingFn = branchEaseInOutCubic) => {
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
    onStepNext: () => stepForwardAnimated(820, branchEaseInOutCubic),
    onStepPrev: () => stepBackwardAnimated(820, branchEaseInOutCubic),
    isEnabled: slideCount > 1,
  });


  if (slideCount === 0) {
    return null;
  }

  const displayedIndex =
    scrubProgress > 0.5
      ? (activeIndex + 1) % slideCount
      : scrubProgress < -0.5
        ? (activeIndex - 1 + slideCount) % slideCount
        : activeIndex;

  const activeSlide = slides[displayedIndex];

  // Desktop (md+): Hero = 50%, Regular = 25% (3 cards in view)
  // Mobile (<md): Hero = 68%, Regular = 32% (2 cards in view)
  const heroWidthPct = isDesktopUp ? 50 : 68;
  const regularWidthPct = isDesktopUp ? 25 : 32;
  const gapPx = isDesktopUp ? 16 : 12;

  const relativeSlots = [-1, 0, 1, 2, 3];

  return (
    <article className="py-20 first:pt-8 lg:py-28">
      {/* Top Editorial Header (Matches reference: small eyebrow left, large bold + muted statement right, NO pill toggle) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-3">
          <Link
            href={`/services/${branch.slug}`}
            className="font-mono text-xs uppercase tracking-widest text-ink-muted transition-colors hover:text-ink"
          >
            {headerCopy.eyebrow}
          </Link>
        </div>

        <div className="flex flex-col justify-between gap-6 lg:col-span-9 lg:flex-row lg:items-end">
          <h2 className="max-w-3xl text-3xl font-medium leading-[1.14] tracking-tight text-ink sm:text-4xl lg:text-[2.75rem]">
            <span>{headerCopy.boldLead}</span>{" "}
            <span className="text-ink-muted">{headerCopy.mutedLead}</span>
          </h2>

          {/* Manual Circular Carousel Handler Buttons */}
          {slideCount > 1 && (
            <div
              className="flex shrink-0 items-center gap-2 self-start lg:self-end"
              aria-label={`${branch.title} slider controls`}
            >
              <span className="mr-2 font-mono text-xs text-ink-muted">
                0{displayedIndex + 1} / 0{slideCount}
              </span>
              <button
                type="button"
                onClick={() => stepBackwardAnimated(860, branchEaseInOutCubic)}
                aria-label={`Previous ${branch.title} capability`}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border bg-canvas font-mono text-sm text-ink transition-colors hover:border-border-strong hover:bg-ink hover:text-canvas"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => stepForwardAnimated(860, branchEaseInOutCubic)}
                aria-label={`Next ${branch.title} capability`}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border bg-canvas font-mono text-sm text-ink transition-colors hover:border-border-strong hover:bg-ink hover:text-canvas"
              >
                →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Continuous Scroll-Scrubbed Asymmetric Media Track */}
      <div
        ref={containerRef}
        tabIndex={0}
        aria-label={`${branch.title} capabilities slider`}
        className="mt-12 touch-pan-y select-none overflow-hidden focus:outline-none"
      >
        <div ref={trackViewportRef} className="flex items-stretch">
          {relativeSlots.map((relSlot) => {
            const slideIndex =
              (((activeIndex + relSlot) % slideCount) + slideCount) % slideCount;
            const slide = slides[slideIndex];

            const continuousPos = relSlot - scrubProgress;
            const heroFactor = branchClamp(1 - Math.abs(continuousPos), 0, 1);

            const widthPct = branchLerp(
              regularWidthPct,
              heroWidthPct,
              heroFactor,
            );
            const grayscaleAmount = 1 - heroFactor;
            const mediaOpacity = branchLerp(0.84, 1, heroFactor);
            const leftExitFraction = branchClamp(-continuousPos, 0, 1);
            const marginLeftCalc =
              leftExitFraction > 0
                ? `calc(${-leftExitFraction * widthPct}% - ${leftExitFraction * gapPx}px)`
                : "0px";

            const marginRightPx = gapPx;
            const effectiveWidthCalc = `${widthPct}%`;

            const isPrimaryDominant = heroFactor >= 0.55;

            return (
              <button
                key={`rel-${relSlot}-${slideIndex}`}
                type="button"
                tabIndex={continuousPos < -0.5 ? -1 : 0}
                aria-hidden={continuousPos < -0.5 || undefined}
                onClick={() => {
                  if (didDragRef.current) return;
                  if (relSlot === 1) {
                    stepForwardAnimated(860, branchEaseInOutCubic);
                  } else if (relSlot > 1) {
                    commitStep(relSlot - 1);
                    progressRef.current = 0;
                    setScrubProgress(0);
                    stepForwardAnimated(860, branchEaseInOutCubic);
                  }
                }}
                aria-label={`Focus ${slide.title}`}
                style={{
                  width: effectiveWidthCalc,
                  marginLeft: marginLeftCalc,
                  marginRight: `${marginRightPx}px`,
                }}
                className={cn(
                  "group relative shrink-0 overflow-hidden border border-border bg-surface-elevated text-left will-change-[width,margin]",
                  "h-80 sm:h-[26rem] lg:h-[30rem]",
                  isPrimaryDominant
                    ? "cursor-grab active:cursor-grabbing"
                    : "cursor-pointer",
                )}
              >
                <div
                  style={{
                    filter: `grayscale(${grayscaleAmount.toFixed(3)})`,
                    opacity: mediaOpacity,
                  }}
                  className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                >
                  {slide.media.kind === "live" ? (
                    <BentoSlotRenderer
                      slot={{
                        id: slide.id,
                        kind: "live",
                        presetKey: slide.media.presetKey,
                        label: slide.media.label,
                      }}
                      className="h-full w-full [&_div]:border-0"
                    />
                  ) : slide.media.kind === "video" ? (
                    <video
                      src={slide.media.url}
                      poster={slide.media.posterUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      aria-label={slide.media.alt}
                      className={cn(
                        "h-full w-full object-cover",
                        slide.media.objectPosition ?? "object-center",
                      )}
                    />
                  ) : (
                    <img
                      src={slide.media.url}
                      alt={slide.media.alt}
                      loading="lazy"
                      draggable={false}
                      className={cn(
                        "h-full w-full object-cover",
                        slide.media.objectPosition ?? "object-center",
                      )}
                    />
                  )}
                </div>

                {/* Subtle editorial index tag */}
                <div
                  className={cn(
                    "absolute inset-x-0 bottom-0 z-10 flex items-center justify-between px-4 py-3 font-mono text-[10px] uppercase tracking-widest transition-colors duration-300",
                    isPrimaryDominant
                      ? "bg-ink/90 text-canvas"
                      : "bg-canvas/90 text-ink opacity-90 group-hover:bg-ink group-hover:text-canvas group-hover:opacity-100",
                  )}
                >
                  <span className="truncate">{slide.badgeLabel}</span>
                  {!isPrimaryDominant && (
                    <span aria-hidden="true" className="ml-2 shrink-0">
                      ↗
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Synced Operation Details & "Get Started" CTA (Matches reference bottom row) */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-3">
          <p className="text-lg font-semibold tracking-tight text-ink">
            {activeSlide.title}
          </p>
          <p className="mt-1 font-mono text-[11px] uppercase tracking-widest text-ink-muted">
            {branch.title}
          </p>
        </div>

        <div className="lg:col-span-6">
          <p
            key={activeSlide.id}
            className="animate-focus-scroll-in text-xl font-medium leading-snug tracking-tight text-ink sm:text-2xl"
          >
            <span>{activeSlide.leadBold}</span>{" "}
            <span className="text-ink-muted">{activeSlide.leadMuted}</span>
          </p>

          <p className="mt-3 font-mono text-xs text-ink-muted">
            {activeSlide.tags.join(", ")}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-6">
            <Link
              href={`/contact?branch=${branch.slug}&service=${activeSlide.slug}`}
              className="inline-flex items-center gap-2 border-b border-ink pb-1 text-sm font-medium text-ink transition-opacity hover:opacity-60"
            >
              <span>Get Started</span>
              <span aria-hidden="true">→</span>
            </Link>

            <Link
              href={`/services/${branch.slug}/${activeSlide.slug}`}
              className="font-mono text-xs uppercase tracking-widest text-ink-muted transition-colors hover:text-ink"
            >
              Explore {activeSlide.title} ↗
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}