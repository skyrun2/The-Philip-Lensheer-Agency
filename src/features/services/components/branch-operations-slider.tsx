"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AsymmetricMediaSlider,
  type AsymmetricMediaSlideItem,
} from "@/components/shared/asymmetric-media-slider";
import { BentoSlotRenderer } from "@/components/shared/bento-slot-renderer";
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
  build: [
    {
      id: "build-websites",
      slug: "websites",
      title: "Flagship Websites",
      leadBold: "Web platforms built to command.",
      leadMuted: "Fast, high-craft Next.js sites engineered for clarity and authority.",
      tags: ["Websites", "Next.js", "Custom CMS", "Design Systems"],
      media: {
        kind: "image",
        url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=85",
        alt: "Monochrome architectural glass facade representing flagship web architecture",
        objectPosition: "object-center",
      },
      badgeLabel: "WEBSITES",
    },
    {
      id: "build-mvp",
      slug: "mvp-builds",
      title: "Zero-to-One MVPs",
      leadBold: "From thesis to live product in weeks.",
      leadMuted: "Full-stack MVPs shipped fast to validate and built to scale.",
      tags: ["MVP", "Full-Stack", "Auth & Billing", "Rapid Launch"],
      media: {
        kind: "live",
        presetKey: "build-pipeline",
        label: "LIVE MVP PIPELINE",
      },
      badgeLabel: "MVP",
    },
    {
      id: "build-ecommerce",
      slug: "ecommerce-stores",
      title: "E-Commerce Storefronts",
      leadBold: "Commerce engineered to convert.",
      leadMuted: "Bespoke storefronts with instant filtering and tailored checkout.",
      tags: ["E-Commerce", "Headless Store", "Checkout UX", "Payments"],
      media: {
        kind: "image",
        url: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=85",
        alt: "Minimalist monochrome retail flagship interior",
        objectPosition: "object-center",
      },
      badgeLabel: "E-COMMERCE",
    },
    {
      id: "build-mobile",
      slug: "mobile-apps",
      title: "Mobile Applications",
      leadBold: "Tactile iOS and Android apps.",
      leadMuted: "Fluid gestures, offline sync, and clean API foundations.",
      tags: ["Mobile Apps", "iOS", "Android", "Real-Time Sync"],
      media: {
        kind: "image",
        url: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=1400&q=85",
        alt: "Minimalist smartphone hardware in monochrome studio lighting",
        objectPosition: "object-center",
      },
      badgeLabel: "MOBILE APPS",
    },
    {
      id: "build-perf-seo",
      slug: "performance-seo",
      title: "Performance Review & SEO",
      leadBold: "Sub-second speed and compounding search.",
      leadMuted: "Core Web Vitals tuning and technical SEO for measurable growth.",
      tags: ["Performance Review", "SEO Optimization", "Core Web Vitals", "Growth Strategy"],
      media: {
        kind: "image",
        url: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=85",
        alt: "Precision circuit board and telemetry systems",
        objectPosition: "object-center",
      },
      badgeLabel: "PERFORMANCE & SEO",
    },
  ],
  brand: [
    {
      id: "brand-notable-figure",
      slug: "notable-figure-identity",
      title: "Notable Figure Identity",
      leadBold: "Positioning for founders and leaders.",
      leadMuted: "Distinctive personal identity, flagship web presence, and narrative.",
      tags: ["Notable Figure Identity", "Executive Positioning", "Personal Flagship"],
      media: {
        kind: "image",
        url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1400&q=85",
        alt: "Editorial studio portrait in monochrome contrast",
        objectPosition: "object-[50%_18%]",
      },
      badgeLabel: "NOTABLE FIGURES",
    },
    {
      id: "brand-social-media",
      slug: "social-media-management",
      title: "Social Media Management",
      leadBold: "Editorial engines that compound.",
      leadMuted: "Channel direction, repeatable formats, and steady publishing cadence.",
      tags: ["Social Media", "Channel Direction", "Content Engine", "Campaigns"],
      media: {
        kind: "live",
        presetKey: "brand-specimen",
        label: "LIVE EDITORIAL ENGINE",
      },
      badgeLabel: "SOCIAL MEDIA",
    },
    {
      id: "brand-identity",
      slug: "brand-identity",
      title: "Brand Identity Systems",
      leadBold: "Visual restraint with real authority.",
      leadMuted: "Cohesive visual identities, typography, and verbal systems.",
      tags: ["Brand Identity", "Typography", "Visual System", "Guidelines"],
      media: {
        kind: "image",
        url: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=85",
        alt: "Minimalist architectural studio space",
        objectPosition: "object-center",
      },
      badgeLabel: "BRAND IDENTITY",
    },
  ],
  automate: [
    {
      id: "ai-chatbots",
      slug: "ai-chatbots",
      title: "Domain-Grounded Chatbots",
      leadBold: "Conversational AI anchored in truth.",
      leadMuted: "Assistants trained on your docs with verifiable citations.",
      tags: ["Chatbots", "RAG Knowledge Base", "Customer & Internal Ops"],
      media: {
        kind: "live",
        presetKey: "ai-retrieval",
        label: "LIVE AGENT",
      },
      badgeLabel: "CHATBOTS",
    },
    {
      id: "ai-site-systems",
      slug: "ai-systems-in-sites",
      title: "AI Systems in Sites",
      leadBold: "Intelligence woven into your product.",
      leadMuted: "Semantic search, smart triage, and embedded agentic workflows.",
      tags: ["AI Systems in Sites", "Semantic Search", "Agentic Workflows"],
      media: {
        kind: "image",
        url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1400&q=85",
        alt: "Structured analytical telemetry and automated triage view",
        objectPosition: "object-center",
      },
      badgeLabel: "AI IN SITES",
    },
    {
      id: "ai-generated-content",
      slug: "ai-generated-content",
      title: "AI-Generated Content",
      leadBold: "Editorial scale in your exact voice.",
      leadMuted: "Brand-calibrated multimodal pipelines built for speed and craft.",
      tags: ["AI-Generated Content", "Multimodal Pipelines", "Editorial QA"],
      media: {
        kind: "image",
        url: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1400&q=85",
        alt: "Structured monochrome data and generative pipeline matrix",
        objectPosition: "object-center",
      },
      badgeLabel: "AI CONTENT",
    },
  ],
};

const BRANCH_EDITORIAL_HEADERS: Record<
  string,
  { eyebrow: string; boldLead: string; mutedLead: string }
> = {
  build: {
    eyebrow: "Build",
    boldLead: "Built from zero to scale.",
    mutedLead: "Websites, MVPs, commerce, mobile apps, and speed.",
  },
  brand: {
    eyebrow: "Brand",
    boldLead: "Identity built to command.",
    mutedLead: "Founder positioning, social direction, and visual systems.",
  },
  automate: {
    eyebrow: "Automate",
    boldLead: "Intelligence in production.",
    mutedLead: "Grounded chatbots, site AI systems, and content pipelines.",
  },
};

interface BranchOperationsSliderProps {
  branch: ServiceBranch;
  initialDelayMs?: number;
}

export function BranchOperationsSlider({
  branch,
  initialDelayMs,
}: BranchOperationsSliderProps) {
  const slides: OperationSlideSpec[] = useMemo(
    () =>
      BRANCH_OPERATION_SLIDES_BY_SLUG[branch.slug] ??
      branch.subServices.map((sub) => ({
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
        badgeLabel: sub.title.toUpperCase(),
      })),
    [branch.slug, branch.subServices],
  );

  const headerCopy = BRANCH_EDITORIAL_HEADERS[branch.slug] ?? {
    eyebrow: branch.title,
    boldLead: `${branch.title}.`,
    mutedLead: branch.tagline,
  };

  const [settledIndex, setSettledIndex] = useState(0);
  const articleRef = useRef<HTMLElement | null>(null);
  const [inViewStage, setInViewStage] = useState<
    "hidden" | "header" | "track" | "active"
  >("hidden");

  useEffect(() => {
    const node = articleRef.current;
    if (!node) return;

    let trackTimer = 0;
    let expandTimer = 0;
    let triggered = false;

    const triggerSequence = () => {
      if (triggered) return;
      triggered = true;
      setInViewStage("header");
      trackTimer = window.setTimeout(() => {
        setInViewStage("track");
      }, 480);
      expandTimer = window.setTimeout(() => {
        setInViewStage("active");
      }, 1180);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          triggerSequence();
        }
      },
      { threshold: 0.14, rootMargin: "0px 0px -60px 0px" },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      window.clearTimeout(trackTimer);
      window.clearTimeout(expandTimer);
    };
  }, []);

  const sliderItems: AsymmetricMediaSlideItem[] = useMemo(
    () =>
      slides.map((slide) => ({
        id: slide.id,
        badgeLabel: slide.badgeLabel,
        title: slide.title,
        subtitle: branch.title,
        renderMedia: () => {
          if (slide.media.kind === "live") {
            return (
              <BentoSlotRenderer
                slot={{
                  id: slide.id,
                  kind: "live",
                  presetKey: slide.media.presetKey,
                  label: slide.media.label,
                }}
                className="h-full w-full [&_div]:border-0"
              />
            );
          }

          if (slide.media.kind === "video") {
            return (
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
            );
          }

          return (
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
          );
        },
      })),
    [branch.title, slides],
  );

  const handleSlideSettled = useCallback(
    (_item: AsymmetricMediaSlideItem, index: number) => {
      setSettledIndex(index);
    },
    [],
  );

  if (slides.length === 0) {
    return null;
  }

  const safeIndex = Math.min(settledIndex, slides.length - 1);
  const activeSlide = slides[safeIndex];
  const hasHeaderEntered = inViewStage !== "hidden";
  const hasTrackEntered = inViewStage === "track" || inViewStage === "active";
  const isActiveExpanded = inViewStage === "active";

  return (
    <article ref={articleRef} className="py-20 first:pt-8 lg:py-28">
      <AsymmetricMediaSlider
        items={sliderItems}
        ariaLabel={`${branch.title} capabilities slider`}
        initialDelayMs={initialDelayMs}
        hideSlideCounter
        hideBadgeArrow
        mobileCenteredPeek
        desktopHeroWidthPct={50}
        desktopRegularWidthPct={25}
        cardRoundedClassName="rounded-xl"
        holdHeroCompact={!isActiveExpanded}
        controlsClassName={
          hasHeaderEntered ? "animate-branch-slide-from-left" : "opacity-0"
        }
        controlsStyle={
          hasHeaderEntered ? { animationDelay: "180ms" } : undefined
        }
        trackClassName={cn(
          "mt-12",
          hasTrackEntered ? "animate-branch-track-run-in-left" : "opacity-0",
        )}
        onSlideSettled={handleSlideSettled}
        renderHeaderContent={() => (
          <div className="grid grid-cols-1 gap-6 px-6 md:px-0 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-3">
              <div
                style={
                  hasHeaderEntered ? { animationDelay: "0ms" } : undefined
                }
                className={
                  hasHeaderEntered
                    ? "animate-branch-slide-from-left"
                    : "opacity-0"
                }
              >
                <Link
                  href={`/services/${branch.slug}`}
                  className="font-mono text-xs uppercase tracking-widest text-ink-muted transition-colors hover:text-ink"
                >
                  {headerCopy.eyebrow}
                </Link>
              </div>
            </div>

            <div className="overflow-hidden lg:col-span-9">
              <h2
                style={
                  hasHeaderEntered ? { animationDelay: "110ms" } : undefined
                }
                className={cn(
                  "max-w-3xl text-3xl font-medium leading-[1.14] tracking-tight text-ink sm:text-4xl lg:text-[2.75rem]",
                  hasHeaderEntered
                    ? "animate-hero-branch-rise"
                    : "opacity-0",
                )}
              >
                <span>{headerCopy.boldLead}</span>{" "}
                <span className="text-ink-muted">{headerCopy.mutedLead}</span>
              </h2>
            </div>
          </div>
        )}
      />

      {/* Bottom Synced Operation Details & "Get Started" CTA */}
      <div
        className={cn(
          "mt-8 grid grid-cols-1 gap-6 px-6 md:px-0 lg:grid-cols-12 lg:items-start",
          isActiveExpanded ? "animate-hero-cta-rise" : "opacity-0",
        )}
      >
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
              href={`/services/${branch.slug}`}
              className="font-mono text-xs uppercase tracking-widest text-ink-muted transition-colors hover:text-ink"
            >
              Explore {branch.title} ↗
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}