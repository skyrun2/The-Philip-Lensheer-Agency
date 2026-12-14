"use client";

import { StickyEditorialShowcase } from "@/components/shared/sticky-editorial-showcase";
import { TplaStrandsCanvas } from "./tpla-strands-canvas";

const PITCH_CHAPTERS = [
  {
    index: "01",
    heading: "Great brand design commands authority before a word is read.",
    body: "Markets rarely reward capability in isolation—they reward visual conviction. When your typography, identity mark, and graphic language carry unmistakable precision, buyers immediately recognize your caliber and why you command premium value.",
  },
  {
    index: "02",
    heading: "Inconsistent visuals quietly tax every campaign you ship.",
    body: "Improvised layouts, mismatched palettes, and ad-hoc templates force your audience to re-learn who you are at every touchpoint. A cohesive visual system turns every deck, interface, and campaign into compounding recognition.",
  },
  {
    index: "03",
    heading: "Engineered as a living design system, not a one-off logo.",
    body: "At The Philip Lensheer Agency, we craft end-to-end brand design—from foundational identity and typographic hierarchy to modular design tokens and rollout guidelines—so your team executes with effortless consistency across every medium.",
  },
] as const;

export function BrandPitchSection() {
  return (
    <StickyEditorialShowcase
      ariaLabel="Why Brand Design Matters With The Philip Lensheer Agency"
      eyebrow="02 · Brand Design · Partner With TPLA"
      heading="Design is the visible proof of your standard."
      lead="Before a prospect reads a single line of copy or books a call, your brand design has already answered whether you are intentional, credible, and built to lead."
      chapters={PITCH_CHAPTERS}
      ctaPrompt="Ready to elevate your visual system?"
      ctaLabel="Start a Brand Design Project"
      ctaHref="/contact"
      desktopVisualSide="left"
      mobileLayout="sticky-overlap"
      mobileVisualSide="right"
      mobileTextDissolvePct={20}
      renderVisual={({ scrollYProgress }) => (
        <TplaStrandsCanvas
          progress={scrollYProgress}
          className="h-full w-full"
        />
      )}
    />
  );
}