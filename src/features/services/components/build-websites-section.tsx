"use client";

import { StickyEditorialShowcase } from "@/components/shared/sticky-editorial-showcase";
import { ArchitectureGridCanvas } from "./architecture-grid-canvas";

const WEBSITE_CHAPTERS = [
  {
    index: "01",
    heading: "Templates flatten category leaders.",
    body: "We build from a blank grid—aligning hierarchy, pacing, and narrative directly to buyer trust.",
  },
  {
    index: "02",
    heading: "Built for flagship brands and notable individuals.",
    body: "Calibrated to your exact scale—from multi-product enterprise flagships to intimate founder platforms.",
  },
  {
    index: "03",
    heading: "Tactile motion, clean code, sub-second speed.",
    body: "Design and engineering under one roof for crisp 60fps interaction and effortless long-term maintainability.",
  },
] as const;

export function BuildWebsitesSection() {
  return (
    <StickyEditorialShowcase
      ariaLabel="Website Development With The Philip Lensheer Agency"
      eyebrow="01 · Website Development"
      heading="The flagship architecture of your reputation."
      lead="Bespoke brand flagships and personal platforms engineered to command authority on first contact."
      chapters={WEBSITE_CHAPTERS}
      ctaPrompt="Ready to build a flagship brand or personal website?"
      ctaLabel="Start a Website Project"
      ctaHref="/contact?branch=build&track=websites"
      desktopVisualSide="right"
      mobileLayout="sticky-overlap"
      mobileVisualSide="left"
      mobileTextDissolvePct={20}
      renderVisual={({ scrollYProgress }) => (
        <ArchitectureGridCanvas
          progress={scrollYProgress}
          variant="dark-tile"
          className="h-full w-full"
        />
      )}
    />
  );
}