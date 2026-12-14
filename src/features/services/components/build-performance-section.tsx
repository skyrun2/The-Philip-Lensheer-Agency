"use client";

import { StickyEditorialShowcase } from "@/components/shared/sticky-editorial-showcase";
import { VitalsTelemetryCanvas } from "./vitals-telemetry-canvas";

const PERFORMANCE_CHAPTERS = [
  {
    index: "01",
    heading: "Latency quietly taxes conversion and rank.",
    body: "We strip bloated scripts, unoptimized media, and layout shift at the network and rendering layers.",
  },
  {
    index: "02",
    heading: "Core Web Vitals tuned to green.",
    body: "Compressed payloads, edge caching, and asset delivery pushing LCP, INP, and CLS into top-decile scores.",
  },
  {
    index: "03",
    heading: "Technical SEO built for compounding discovery.",
    body: "Clean semantic HTML, XML sitemaps, canonical hygiene, and JSON-LD schema for search and AI engines.",
  },
] as const;

export function BuildPerformanceSection() {
  return (
    <StickyEditorialShowcase
      ariaLabel="SEO and Performance Optimization With The Philip Lensheer Agency"
      eyebrow="04 · SEO & Performance"
      heading="Sub-second speed and technical SEO for visibility."
      lead="We tune Core Web Vitals, rendering pipelines, and structured metadata for instant load times and measurable search lift."
      chapters={PERFORMANCE_CHAPTERS}
      ctaPrompt="Want to audit and accelerate an existing site or launch clean?"
      ctaLabel="Request a Performance & SEO Audit"
      ctaHref="/contact?branch=build&track=seo-performance"
      desktopVisualSide="right"
      mobileLayout="sticky-overlap"
      mobileVisualSide="left"
      mobileTextDissolvePct={20}
      desktopTileClassName="relative flex aspect-[5/6] w-full max-w-[560px] items-center justify-center overflow-hidden rounded-2xl border border-border-strong/20 bg-ink p-5 shadow-xs lg:p-6"
      mobileTileClassName="sticky top-4 flex aspect-[5/6] h-auto w-[69%] max-w-[345px] shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-ink p-3 shadow-md"
      renderVisual={({ scrollYProgress }) => (
        <VitalsTelemetryCanvas
          progress={scrollYProgress}
          variant="dark-tile"
          className="h-full w-full"
        />
      )}
    />
  );
}