"use client";

import { StickyEditorialShowcase } from "@/components/shared/sticky-editorial-showcase";
import { IdeaToStrandsCanvas } from "./idea-to-strands-canvas";

const CREATION_CHAPTERS = [
  {
    index: "01",
    heading: "A raw spark is not yet a market position.",
    body: "Every enduring brand begins as an intuition—a conviction that the category is missing something vital. Brand creation turns that raw spark into a disciplined strategic thesis, defining who you serve, what you refuse to be, and the territory only you can own.",
  },
  {
    index: "02",
    heading: "Naming, narrative, and architecture built from zero.",
    body: "Before a single visual token is drawn, we engineer the verbal and structural spine of the company: category framing, brand naming, core messaging pillars, and audience psychology—giving your business a blueprint built to scale without losing its edge.",
  },
  {
    index: "03",
    heading: "From foundational blueprint to living brand strands.",
    body: "At The Philip Lensheer Agency, brand creation never stops at a slide deck. We carry your strategic blueprint directly into visual identity and daily execution—threading your original idea seamlessly into every touchpoint your market encounters.",
  },
] as const;

export function BrandCreationSection() {
  return (
    <StickyEditorialShowcase
      ariaLabel="Why Brand Creation Matters With The Philip Lensheer Agency"
      eyebrow="01 · Brand Creation · Partner With TPLA"
      heading="Every category leader begins with a deliberate origin."
      lead="Before design can amplify your signal, brand creation defines what you stand for—turning raw founder conviction into an unmistakable strategic blueprint."
      chapters={CREATION_CHAPTERS}
      ctaPrompt="Ready to build a brand from the ground up?"
      ctaLabel="Start a Brand Creation Project"
      ctaHref="/contact"
      desktopVisualSide="right"
      mobileLayout="sticky-overlap"
      mobileVisualSide="left"
      mobileTextDissolvePct={20}
      renderVisual={({ scrollYProgress }) => (
        <IdeaToStrandsCanvas
          progress={scrollYProgress}
          variant="dark-tile"
          className="h-full w-full"
        />
      )}
    />
  );
}