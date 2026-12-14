"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AsymmetricMediaSlider,
  type AsymmetricMediaSlideItem,
} from "@/components/shared/asymmetric-media-slider";
import { DualCtaBar } from "@/components/shared/dual-cta-bar";
import { cn } from "@/utils/cn";

export interface BranchFeaturedCaseStudy {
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

export interface BranchFeaturedWorkSliderProps {
  sectionAriaLabel: string;
  sliderAriaLabel: string;
  indexHeading: string;
  ctaPrompt: string;
  ctaHref: string;
  ctaLabel: string;
  projects: readonly BranchFeaturedCaseStudy[];
  initialDelayMs?: number;
}

export function BranchFeaturedWorkSlider({
  sectionAriaLabel,
  sliderAriaLabel,
  indexHeading,
  ctaPrompt,
  ctaHref,
  ctaLabel,
  projects,
  initialDelayMs = 0,
}: BranchFeaturedWorkSliderProps) {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [settledIndex, setSettledIndex] = useState(0);
  const [inViewStage, setInViewStage] = useState<
    "hidden" | "header" | "track" | "active"
  >("hidden");

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    let trackTimer = 0;
    let expandTimer = 0;
    let isTriggered = false;

    const triggerSequence = () => {
      if (isTriggered) return;
      isTriggered = true;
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
      projects.map((project) => ({
        id: project.id,
        badgeLabel: `${project.badgeLabel} · ${project.year}`,
        title: `${project.clientName} — ${project.title}`,
        subtitle: project.summary,
        actionLabel: "View Case Study →",
        renderMedia: () => (
          <img
            src={project.imageUrl}
            alt={`${project.clientName} — ${project.title}`}
            loading="lazy"
            draggable={false}
            className={cn(
              "h-full w-full object-cover",
              project.objectPosition ?? "object-center",
            )}
          />
        ),
      })),
    [projects],
  );

  const handleSlideSettled = useCallback(
    (_item: AsymmetricMediaSlideItem, index: number) => {
      setSettledIndex(index);
    },
    [],
  );

  if (projects.length === 0) {
    return null;
  }

  const safeIndex = Math.min(settledIndex, projects.length - 1);
  const activeProject = projects[safeIndex];
  const hasHeaderEntered = inViewStage !== "hidden";
  const hasTrackEntered = inViewStage === "track" || inViewStage === "active";
  const isActiveExpanded = inViewStage === "active";

  return (
    <section
      ref={sectionRef}
      aria-label={sectionAriaLabel}
      className="border-b border-border bg-canvas py-24 text-ink lg:py-32"
    >
      <div className="mx-auto max-w-(--spacing-container) px-6 lg:px-12">
        <AsymmetricMediaSlider
          items={sliderItems}
          ariaLabel={sliderAriaLabel}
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
          onCardFocusComplete={(_item, index) => {
            const targetProject = projects[index];
            if (targetProject) {
              router.push(`/our-work/${targetProject.slug}`);
            }
          }}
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
                    href="/our-work"
                    className="font-mono text-xs uppercase tracking-widest text-ink-muted transition-colors hover:text-ink"
                  >
                    {indexHeading}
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
                  <span>Selected Client Work.</span>{" "}
                  <span className="text-ink-muted">
                    Flagship engagements engineered and shipped in production.
                  </span>
                </h2>
              </div>
            </div>
          )}
        />

        {/* Bottom Synced Case Study Details & Branch CTAs */}
        <div
          className={cn(
            "mt-8 grid grid-cols-1 gap-6 px-6 md:px-0 lg:grid-cols-12 lg:items-start",
            isActiveExpanded ? "animate-hero-cta-rise" : "opacity-0",
          )}
        >
          <div className="lg:col-span-3">
            <p className="text-lg font-semibold tracking-tight text-ink">
              {activeProject.clientName}
            </p>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-widest text-ink-muted">
              {activeProject.year}
            </p>
          </div>

          <div className="lg:col-span-6">
            <p
              key={activeProject.id}
              className="animate-focus-scroll-in text-xl font-medium leading-snug tracking-tight text-ink sm:text-2xl"
            >
              <span>{activeProject.title}.</span>{" "}
              <span className="text-ink-muted">{activeProject.summary}</span>
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-6">
              <Link
                href={`/our-work/${activeProject.slug}`}
                className="inline-flex items-center gap-2 border-b border-ink pb-1 text-sm font-medium text-ink transition-opacity hover:opacity-60"
              >
                <span>View Case Study</span>
                <span aria-hidden="true">→</span>
              </Link>

              <Link
                href="/our-work"
                className="font-mono text-xs uppercase tracking-widest text-ink-muted transition-colors hover:text-ink"
              >
                See More Works ↗
              </Link>
            </div>
          </div>
        </div>

        <DualCtaBar
          prompt={ctaPrompt}
          primaryAction={{ label: ctaLabel, href: ctaHref }}
          secondaryAction={{ label: "See More Works", href: "/our-work" }}
        />
      </div>
    </section>
  );
}