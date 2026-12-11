"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FlipGrid, type FlipGridHandle } from "@/components/shared/flip-grid";
import {
  HERO_GRID_TILE_SIZE_PX,
  HERO_TEXT_FLIP_DURATION_MS,
} from "@/constants/hero-grid-constants";
import { cn } from "@/utils/cn";

export interface ServiceHeroCapabilityLine {
  tag: string;
  oneLiner: string;
}

export interface ServiceHeroBranchSlide {
  slug: string;
  label: string;
  capabilities: ServiceHeroCapabilityLine[];
}

const SERVICE_HERO_BRANCHES: ServiceHeroBranchSlide[] = [
  {
    slug: "build-code",
    label: "BUILD",
    capabilities: [
      {
        tag: "Websites",
        oneLiner:
          "Flagship editorial websites engineered for speed, clarity, and lasting authority.",
      },
      {
        tag: "MVPs",
        oneLiner:
          "Zero-to-one product builds shipped fast enough to validate and resilient enough to scale.",
      },
      {
        tag: "E-Commerce",
        oneLiner:
          "High-converting storefronts architected for frictionless checkout and global scale.",
      },
      {
        tag: "Mobile Apps",
        oneLiner:
          "Tactile iOS and Android applications crafted with native responsiveness.",
      },
      {
        tag: "Performance & SEO",
        oneLiner:
          "Deep technical audits, Core Web Vitals tuning, and search strategies that compound.",
      },
    ],
  },
  {
    slug: "brand-social-media",
    label: "BRAND",
    capabilities: [
      {
        tag: "Notable Figures",
        oneLiner:
          "Distinctive personal positioning and digital presence for founders, executives, and creators.",
      },
      {
        tag: "Social Media",
        oneLiner:
          "High-signal content engines and channel direction that turn attention into trust.",
      },
      {
        tag: "Brand Identity",
        oneLiner:
          "Cohesive visual systems, typography, and verbal tone built to stand apart.",
      },
    ],
  },
  {
    slug: "ai",
    label: "AUTOMATE",
    capabilities: [
      {
        tag: "Chatbots",
        oneLiner:
          "Domain-grounded conversational assistants trained on your real knowledge base.",
      },
      {
        tag: "AI Systems in Sites",
        oneLiner:
          "Intelligent search, triage, and custom workflows embedded directly into your product.",
      },
      {
        tag: "AI-Generated Content",
        oneLiner:
          "Editorial-grade multimodal pipelines that scale production without losing your voice.",
      },
    ],
  },
];

const INITIAL_CASCADE_WAIT_MS = 2200;
const CAPABILITY_WAIT_MS = 6000;
const BRANCH_TRANSITION_WAIT_MS = 4200;

export interface ServicesHeroProps {
  initialWaitMs?: number;
  capabilityWaitMs?: number;
  branchTransitionWaitMs?: number;
}

export function ServicesHero({
  initialWaitMs = INITIAL_CASCADE_WAIT_MS,
  capabilityWaitMs = CAPABILITY_WAIT_MS,
  branchTransitionWaitMs = BRANCH_TRANSITION_WAIT_MS,
}: ServicesHeroProps) {
  const flipGridRef = useRef<FlipGridHandle | null>(null);
  const swapTimeoutRef = useRef<number | null>(null);
  const hasStartedCascadeRef = useRef(false);

  const [branchIndex, setBranchIndex] = useState(0);
  const [capabilityIndex, setCapabilityIndex] = useState(0);

  const activeBranch = SERVICE_HERO_BRANCHES[branchIndex];
  const activeCapability = activeBranch.capabilities[capabilityIndex];

  const scheduleContentSwap = useCallback(
    (nextBranchIdx: number, nextCapabilityIdx: number) => {
      hasStartedCascadeRef.current = true;
      flipGridRef.current?.triggerProtectedZoneWave();

      if (swapTimeoutRef.current !== null) {
        window.clearTimeout(swapTimeoutRef.current);
      }

      swapTimeoutRef.current = window.setTimeout(() => {
        setBranchIndex(nextBranchIdx);
        setCapabilityIndex(nextCapabilityIdx);
        swapTimeoutRef.current = null;
      }, Math.round(HERO_TEXT_FLIP_DURATION_MS * 0.45));
    },
    [],
  );

  useEffect(() => {
    const currentBranch = SERVICE_HERO_BRANCHES[branchIndex];
    const isLastCapabilityInBranch =
      capabilityIndex >= currentBranch.capabilities.length - 1;

    const baseWaitMs = isLastCapabilityInBranch
      ? branchTransitionWaitMs
      : capabilityWaitMs;
    const waitPeriodMs =
      !hasStartedCascadeRef.current && branchIndex === 0 && capabilityIndex === 0
        ? initialWaitMs + baseWaitMs
        : baseWaitMs;

    const stepTimeoutId = window.setTimeout(() => {
      if (!isLastCapabilityInBranch) {
        scheduleContentSwap(branchIndex, capabilityIndex + 1);
      } else {
        const nextBranchIdx = (branchIndex + 1) % SERVICE_HERO_BRANCHES.length;
        scheduleContentSwap(nextBranchIdx, 0);
      }
    }, waitPeriodMs);

    return () => {
      window.clearTimeout(stepTimeoutId);
    };
  }, [
    branchIndex,
    capabilityIndex,
    initialWaitMs,
    capabilityWaitMs,
    branchTransitionWaitMs,
    scheduleContentSwap,
  ]);

  useEffect(() => {
    return () => {
      if (swapTimeoutRef.current !== null) {
        window.clearTimeout(swapTimeoutRef.current);
      }
    };
  }, []);

  const handleSelectBranch = (targetBranchIdx: number) => {
    if (targetBranchIdx === branchIndex && capabilityIndex === 0) {
      return;
    }
    scheduleContentSwap(targetBranchIdx, 0);
  };

  return (
    <section
      aria-label="Services Hero"
      className="relative h-[calc(100vh-5rem)] min-h-140 w-full border-b border-border"
    >
      <FlipGrid
        ref={flipGridRef}
        tileSizePx={HERO_GRID_TILE_SIZE_PX}
        protectedZoneColRatio={0.82}
        protectedZoneRowRatio={0.74}
        protectedZoneClassName="items-center justify-start px-6 text-left sm:px-10 lg:px-14"
      >
        <div className="grid w-full max-w-(--spacing-container) grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left: Static stacked bold & slanted "WHAT WE DO" + cascading branch discipline */}
          <div className="lg:col-span-5">
            <h1
              aria-label="What We Do"
              className="select-none text-4xl font-extrabold italic leading-[0.92] tracking-tighter text-ink uppercase sm:text-6xl lg:text-7xl"
            >
              <span className="block">WHAT</span>
              <span className="block">WE</span>
              <span className="block">DO</span>
            </h1>

            <div className="mt-6 flex flex-wrap items-center gap-3 lg:flex-col lg:items-start lg:gap-1.5">
              {SERVICE_HERO_BRANCHES.map((branch, idx) => {
                const isActive = idx === branchIndex;

                return (
                  <button
                    key={branch.slug}
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      handleSelectBranch(idx);
                    }}
                    className={cn(
                      "cursor-pointer font-mono text-sm uppercase tracking-[0.22em] transition-all duration-300 sm:text-base",
                      isActive
                        ? "translate-x-1 font-bold text-ink underline decoration-2 underline-offset-4"
                        : "text-ink-muted/60 hover:text-ink",
                    )}
                  >
                    {branch.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Active branch capability one-liners cycling sequentially before branch cascades */}
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-xs uppercase tracking-widest text-ink-muted">
                {activeBranch.label} · 0{capabilityIndex + 1} / 0
                {activeBranch.capabilities.length} — {activeCapability.tag}
              </span>
            </div>

            <p
              key={`${activeBranch.slug}-${capabilityIndex}`}
              className="animate-focus-scroll-in mt-4 text-2xl font-medium leading-[1.18] tracking-tight text-ink sm:text-4xl lg:text-[2.65rem]"
            >
              {activeCapability.oneLiner}
            </p>

            {/* Capability step progress bars for current branch */}
            <div
              onClick={(event) => event.stopPropagation()}
              className="mt-7 flex flex-wrap items-center gap-2"
              aria-label={`${activeBranch.label} capabilities`}
            >
              {activeBranch.capabilities.map((cap, capIdx) => {
                const isCurrentCap = capIdx === capabilityIndex;
                const isCompletedCap = capIdx < capabilityIndex;

                return (
                  <button
                    key={cap.tag}
                    type="button"
                    onClick={() => scheduleContentSwap(branchIndex, capIdx)}
                    aria-label={cap.tag}
                    className={cn(
                      "cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] transition-all",
                      isCurrentCap
                        ? "bg-ink text-canvas"
                        : isCompletedCap
                          ? "bg-surface-elevated text-ink"
                          : "border border-border bg-canvas text-ink-muted hover:border-border-strong hover:text-ink",
                    )}
                  >
                    {cap.tag}
                  </button>
                );
              })}
            </div>

            <div
              onClick={(event) => event.stopPropagation()}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <Link
                href={`/services/${activeBranch.slug}`}
                className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-canvas transition-opacity hover:opacity-85"
              >
                <span>Explore {activeBranch.label}</span>
                <span aria-hidden="true">→</span>
              </Link>

              <Link
                href={`/contact?branch=${activeBranch.slug}`}
                className="inline-flex items-center gap-2 rounded-full border border-border-strong bg-canvas px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-ink hover:text-canvas"
              >
                <span>Start a Project</span>
              </Link>
            </div>
          </div>
        </div>
      </FlipGrid>
    </section>
  );
}