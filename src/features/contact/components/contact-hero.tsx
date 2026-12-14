"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FlipGrid, type FlipGridHandle } from "@/components/shared/flip-grid";
import {
  HERO_GRID_TILE_SIZE_PX,
  HERO_TEXT_FLIP_DURATION_MS,
} from "@/constants/hero-grid-constants";
import { cn } from "@/utils/cn";

export interface ContactHeroSlide {
  id: string;
  label: string;
  tag: string;
  oneLiner: string;
}

const CONTACT_HERO_SLIDES: ContactHeroSlide[] = [
  {
    id: "project-brief",
    label: "Start a Project",
    tag: "Direct Principal Access",
    oneLiner:
      "Every engagement begins directly with our principals—no account layers, no templated pitches.",
  },
  {
    id: "scope-build",
    label: "Build & Ship",
    tag: "Websites · MVPs · AI",
    oneLiner:
      "Bring a product brief, a rebrand mandate, or an automation workflow ready for execution.",
  },
  {
    id: "response-sla",
    label: "24h Turnaround",
    tag: "Lagos HQ · Global Delivery",
    oneLiner:
      "Share your scope, timeline, and goals—our partners respond within one business day.",
  },
];

const INITIAL_CASCADE_WAIT_MS = 2200;
const SLIDE_WAIT_MS = 6000;

export interface ContactHeroProps {
  onStartProjectClick?: () => void;
}

function formatLagosTime(date: Date): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone: "Africa/Lagos",
    }).format(date);
  } catch {
    return "09:00:00";
  }
}

export function ContactHero({ onStartProjectClick }: ContactHeroProps) {
  const flipGridRef = useRef<FlipGridHandle | null>(null);
  const swapTimeoutRef = useRef<number | null>(null);
  const hasStartedCascadeRef = useRef(false);

  const [slideIndex, setSlideIndex] = useState(0);
  const [now, setNow] = useState<Date | null>(null);

  const activeSlide = CONTACT_HERO_SLIDES[slideIndex];

  useEffect(() => {
    setNow(new Date());
    const intervalId = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  const scheduleSlideSwap = useCallback((nextIdx: number) => {
    hasStartedCascadeRef.current = true;
    flipGridRef.current?.triggerProtectedZoneWave();

    if (swapTimeoutRef.current !== null) {
      window.clearTimeout(swapTimeoutRef.current);
    }

    swapTimeoutRef.current = window.setTimeout(() => {
      setSlideIndex(nextIdx);
      swapTimeoutRef.current = null;
    }, Math.round(HERO_TEXT_FLIP_DURATION_MS * 0.45));
  }, []);

  useEffect(() => {
    const waitPeriodMs =
      !hasStartedCascadeRef.current && slideIndex === 0
        ? INITIAL_CASCADE_WAIT_MS + SLIDE_WAIT_MS
        : SLIDE_WAIT_MS;

    const stepTimeoutId = window.setTimeout(() => {
      const nextIdx = (slideIndex + 1) % CONTACT_HERO_SLIDES.length;
      scheduleSlideSwap(nextIdx);
    }, waitPeriodMs);

    return () => {
      window.clearTimeout(stepTimeoutId);
    };
  }, [slideIndex, scheduleSlideSwap]);

  useEffect(() => {
    return () => {
      if (swapTimeoutRef.current !== null) {
        window.clearTimeout(swapTimeoutRef.current);
      }
    };
  }, []);

  const handleJumpToProjectForm = () => {
    onStartProjectClick?.();
    const formSection = document.getElementById("contact-inquiry-desk");
    if (formSection) {
      formSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      aria-label="Contact Hero"
      className="relative h-[calc(100vh-5rem)] min-h-140 w-full border-b border-border"
    >
      {/* Top-Right Nigerian Time Clock */}
      <div className="pointer-events-none absolute top-5 right-6 z-20 flex items-center gap-2.5 rounded-full border border-border bg-canvas/90 px-4 py-1.5 font-mono text-[11px] uppercase tracking-widest backdrop-blur-xs sm:right-10 lg:right-14">
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-ink" />
        <span className="text-ink tabular-nums">
          {now ? formatLagosTime(now) : "--:--:--"}
        </span>
        <span className="text-ink-muted">WAT (UTC+1)</span>
      </div>

      <FlipGrid
        ref={flipGridRef}
        tileSizePx={HERO_GRID_TILE_SIZE_PX}
        protectedZoneColRatio={0.82}
        protectedZoneRowRatio={0.74}
        protectedZoneClassName="items-center justify-start px-6 text-left sm:px-10 lg:px-14"
      >
        <div className="grid w-full max-w-(--spacing-container) grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left: Stacked bold & slanted headline */}
          <div className="lg:col-span-5">
            <h1
              aria-label="Start A Brief"
              className="select-none text-4xl font-extrabold italic leading-[0.92] tracking-tighter text-ink uppercase sm:text-6xl lg:text-7xl"
            >
              <span className="block">START</span>
              <span className="block">A</span>
              <span className="block">BRIEF</span>
            </h1>

            <div className="mt-6 flex flex-wrap items-center gap-3 lg:flex-col lg:items-start lg:gap-1.5">
              {CONTACT_HERO_SLIDES.map((slide, idx) => {
                const isActive = idx === slideIndex;

                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      if (idx !== slideIndex) {
                        scheduleSlideSwap(idx);
                      }
                    }}
                    className={cn(
                      "cursor-pointer font-mono text-sm uppercase tracking-[0.22em] transition-all duration-300 sm:text-base",
                      isActive
                        ? "translate-x-1 font-bold text-ink underline decoration-2 underline-offset-4"
                        : "text-ink-muted/60 hover:text-ink",
                    )}
                  >
                    {slide.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Sliding copy & rounded Start a Project button */}
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-xs uppercase tracking-widest text-ink-muted">
                0{slideIndex + 1} / 0{CONTACT_HERO_SLIDES.length} —{" "}
                {activeSlide.tag}
              </span>
            </div>

            <p
              key={activeSlide.id}
              className="animate-focus-scroll-in mt-4 text-2xl font-medium leading-[1.18] tracking-tight text-ink sm:text-4xl lg:text-[2.65rem]"
            >
              {activeSlide.oneLiner}
            </p>

            {/* Slide pills */}
            <div
              onClick={(event) => event.stopPropagation()}
              className="mt-7 flex flex-wrap items-center gap-2"
              aria-label="Contact highlights"
            >
              {CONTACT_HERO_SLIDES.map((slide, idx) => {
                const isCurrent = idx === slideIndex;
                const isCompleted = idx < slideIndex;

                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => {
                      if (idx !== slideIndex) {
                        scheduleSlideSwap(idx);
                      }
                    }}
                    aria-label={slide.label}
                    className={cn(
                      "cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] transition-all",
                      isCurrent
                        ? "bg-ink text-canvas"
                        : isCompleted
                          ? "bg-surface-elevated text-ink"
                          : "border border-border bg-canvas text-ink-muted hover:border-border-strong hover:text-ink",
                    )}
                  >
                    {slide.label}
                  </button>
                );
              })}
            </div>

            <div
              onClick={(event) => event.stopPropagation()}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <button
                type="button"
                onClick={handleJumpToProjectForm}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-canvas transition-opacity hover:opacity-85"
              >
                <span>Start a Project</span>
                <span aria-hidden="true">↓</span>
              </button>
            </div>
          </div>
        </div>
      </FlipGrid>
    </section>
  );
}