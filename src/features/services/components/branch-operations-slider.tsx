"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BentoSlotRenderer } from "@/components/shared/bento-slot-renderer";
import { useHorizontalSlideGesture } from "@/hooks/use-horizontal-slide-gesture";
import type { BentoLivePresetKey, ServiceBranch } from "../types/service-types";
import { cn } from "@/utils/cn";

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
  "build-code": [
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
  "brand-social-media": [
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
  ai: [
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
  "build-code": {
    eyebrow: "01 — Build / Code",
    boldLead: "Engineered from zero to scale.",
    mutedLead:
      "Websites, MVPs, e-commerce flagships, mobile apps, and performance optimization built to endure.",
  },
  "brand-social-media": {
    eyebrow: "02 — Brand / Social Media",
    boldLead: "Identity built to command.",
    mutedLead:
      "Notable figure positioning, social media direction, and cohesive visual systems with editorial restraint.",
  },
  ai: {
    eyebrow: "03 — Automate / AI",
    boldLead: "Applied intelligence in production.",
    mutedLead:
      "Grounded chatbots, embedded site AI systems, and brand-calibrated content pipelines.",
  },
};

const SLIDER_AUTO_CASCADE_MS = 3800;

interface BranchOperationsSliderProps {
  branch: ServiceBranch;
  initialDelayMs?: number;
}

export function BranchOperationsSlider({
  branch,
  initialDelayMs = 0,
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
  const [rotationStep, setRotationStep] = useState(0);
  const [shiftDirection, setShiftDirection] = useState<"ltr" | "rtl">("ltr");
  const [isPaused, setIsPaused] = useState(false);

  const slideCount = slides.length;

  // Circular shift left-to-right: the last item wraps around into the leftmost dominant slot
  const stepCircularLeftToRight = useCallback(() => {
    if (slideCount <= 1) return;
    setShiftDirection("ltr");
    setActiveIndex((prev) => (prev - 1 + slideCount) % slideCount);
    setRotationStep((prev) => prev + 1);
  }, [slideCount]);

  // Reverse step when user clicks Previous
  const stepCircularRightToLeft = useCallback(() => {
    if (slideCount <= 1) return;
    setShiftDirection("rtl");
    setActiveIndex((prev) => (prev + 1) % slideCount);
    setRotationStep((prev) => prev + 1);
  }, [slideCount]);

  const { containerRef, didDragRef } = useHorizontalSlideGesture({
    onStepNext: stepCircularRightToLeft,
    onStepPrev: stepCircularLeftToRight,
    isEnabled: slideCount > 1,
  });

  useEffect(() => {
    if (slideCount <= 1 || isPaused) {
      return;
    }

    let intervalId: number | null = null;
    const startDelayId = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        stepCircularLeftToRight();
      }, SLIDER_AUTO_CASCADE_MS);
    }, initialDelayMs);

    return () => {
      window.clearTimeout(startDelayId);
      if (intervalId !== null) {
        window.clearInterval(intervalId);
      }
    };
  }, [initialDelayMs, isPaused, slideCount, stepCircularLeftToRight]);

  if (slideCount === 0) {
    return null;
  }

  // Build circular window of 3 slides starting at activeIndex:
  // Slot 0 = leftmost warped wide hero card; Slots 1 & 2 = narrower cards to the right
  const visibleCount = Math.min(3, slideCount);
  const visibleSlides = Array.from({ length: visibleCount }, (_, offset) => {
    const index = (activeIndex + offset) % slideCount;
    return {
      slide: slides[index],
      slotPosition: offset,
      slideIndex: index,
    };
  });

  const activeSlide = slides[activeIndex];

  return (
    <article
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="py-20 first:pt-8 lg:py-28"
    >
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
                0{activeIndex + 1} / 0{slideCount}
              </span>
              <button
                type="button"
                onClick={stepCircularRightToLeft}
                aria-label={`Previous ${branch.title} capability`}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border bg-canvas font-mono text-sm text-ink transition-colors hover:border-border-strong hover:bg-ink hover:text-canvas"
              >
                ←
              </button>
              <button
                type="button"
                onClick={stepCircularLeftToRight}
                aria-label={`Next ${branch.title} capability`}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border bg-canvas font-mono text-sm text-ink transition-colors hover:border-border-strong hover:bg-ink hover:text-canvas"
              >
                →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Circular Asymmetric Media Track (Supports horizontal trackpad/wheel scroll, pointer drag, and arrow keys):
          - Desktop (md+): 3 cards in view — Slot 0 warped wide (~50%), Slot 1 (~25%), Slot 2 (~25%)
          - Mobile (<md): 2 cards in view — Slot 0 warped wide (~68%), Slot 1 narrow (~32%), Slot 2 hidden
      */}
      <div
        ref={containerRef}
        tabIndex={0}
        aria-label={`${branch.title} capabilities slider`}
        className="mt-12 touch-pan-y select-none overflow-hidden focus:outline-none"
      >
        <div
          key={rotationStep}
          className={cn(
            "flex items-stretch gap-3 sm:gap-4",
            shiftDirection === "ltr"
              ? "animate-circular-shift-ltr"
              : "animate-circular-shift-rtl",
          )}
        >
          {visibleSlides.map(({ slide, slotPosition, slideIndex }) => {
            const isLeftmostPrimary = slotPosition === 0;
            const isThirdDesktopOnly = slotPosition === 2;

            return (
              <button
                key={`${slide.id}-${slotPosition}`}
                type="button"
                onClick={() => {
                  if (didDragRef.current) return;
                  if (!isLeftmostPrimary) {
                    setShiftDirection("ltr");
                    setActiveIndex(slideIndex);
                    setRotationStep((prev) => prev + 1);
                  }
                }}
                aria-label={`Focus ${slide.title}`}
                className={cn(
                  "group relative overflow-hidden border border-border bg-surface-elevated text-left transition-all duration-700 ease-out",
                  "h-80 sm:h-[26rem] lg:h-[30rem]",
                  isLeftmostPrimary
                    ? "w-[68%] shrink-0 cursor-default md:w-[50%]"
                    : isThirdDesktopOnly
                      ? "hidden md:block md:w-[25%] md:shrink-0 md:cursor-pointer"
                      : "w-[32%] shrink-0 cursor-pointer md:w-[25%]",
                )}
              >
                {slide.media.kind === "live" ? (
                  <div
                    className={cn(
                      "h-full w-full transition-all duration-700 ease-out",
                      isLeftmostPrimary
                        ? "grayscale-0"
                        : "grayscale opacity-90 group-hover:grayscale-0 group-hover:opacity-100",
                    )}
                  >
                    <BentoSlotRenderer
                      slot={{
                        id: slide.id,
                        kind: "live",
                        presetKey: slide.media.presetKey,
                        label: slide.media.label,
                      }}
                      className="h-full w-full [&_div]:border-0"
                    />
                  </div>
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
                      "h-full w-full object-cover transition-all duration-700 ease-out",
                      slide.media.objectPosition ?? "object-center",
                      "group-hover:scale-[1.04]",
                      isLeftmostPrimary
                        ? "grayscale-0 opacity-100"
                        : "grayscale opacity-85 group-hover:grayscale-0 group-hover:opacity-100",
                    )}
                  />
                ) : (
                  <img
                    src={slide.media.url}
                    alt={slide.media.alt}
                    loading="lazy"
                    className={cn(
                      "h-full w-full object-cover transition-all duration-700 ease-out",
                      slide.media.objectPosition ?? "object-center",
                      "group-hover:scale-[1.04]",
                      isLeftmostPrimary
                        ? "grayscale-0 opacity-100"
                        : "grayscale opacity-85 group-hover:grayscale-0 group-hover:opacity-100",
                    )}
                  />
                )}

                {/* Subtle editorial index tag */}
                <div
                  className={cn(
                    "absolute inset-x-0 bottom-0 z-10 flex items-center justify-between px-4 py-3 font-mono text-[10px] uppercase tracking-widest transition-all duration-300",
                    isLeftmostPrimary
                      ? "bg-ink/90 text-canvas"
                      : "bg-canvas/90 text-ink opacity-90 group-hover:bg-ink group-hover:text-canvas group-hover:opacity-100",
                  )}
                >
                  <span className="truncate">{slide.badgeLabel}</span>
                  {!isLeftmostPrimary && (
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