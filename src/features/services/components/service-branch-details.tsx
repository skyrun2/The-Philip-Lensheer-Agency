import Link from "next/link";
import { EditorialReveal } from "@/components/shared/editorial-reveal";
import { SectionHeader } from "@/components/shared/section-header";
import { BrandHero } from "./brand-hero";
import { BuildHero } from "./build-hero";
import { AutomateHero } from "./automate-hero";
import { AutomateContentSection } from "./automate-content-section";
import { AutomateChatbotSection } from "./automate-chatbot-section";
import { AutomateSystemsSection } from "./automate-systems-section";
import {
  AUTOMATE_FEATURED_WORKS,
  BRAND_FEATURED_WORKS,
  BUILD_FEATURED_WORKS,
} from "@/constants/service-featured-works";
import { BuildWebsitesSection } from "./build-websites-section";
import { BuildEcommerceSection } from "./build-ecommerce-section";
import { BuildMobileSection } from "./build-mobile-section";
import { BuildPerformanceSection } from "./build-performance-section";
import { BrandCreationSection } from "./brand-creation-section";
import { BrandPitchSection } from "./brand-pitch-section";
import { SocialMediaSection } from "./social-media-section";
import { BranchFeaturedWorkSlider } from "./branch-featured-work-slider";
import type { ServiceBranch } from "../types/service-types";

interface ServiceBranchDetailsProps {
  branch: ServiceBranch;
}

export function ServiceBranchDetails({ branch }: ServiceBranchDetailsProps) {
  const isBrandBranch = branch.slug === "brand";
  const isBuildBranch = branch.slug === "build";
  const isAutomateBranch = branch.slug === "automate";

  if (isBrandBranch) {
    return (
      <>
        <BrandHero />
        <BrandCreationSection />
        <BrandPitchSection />
        <SocialMediaSection />
        <BranchFeaturedWorkSlider
          sectionAriaLabel="Featured Brand Work"
          sliderAriaLabel="Featured brand work showcase"
          indexHeading="Selected Brand Index"
          ctaPrompt="Ready to shape an unmistakable brand?"
          ctaHref="/contact"
          ctaLabel="Start a Brand Project"
          projects={BRAND_FEATURED_WORKS}
        />
      </>
    );
  }

  if (isBuildBranch) {
    return (
      <>
        <BuildHero />
        <BuildWebsitesSection />
        <BuildEcommerceSection />
        <BuildMobileSection />
        <BuildPerformanceSection />
        <BranchFeaturedWorkSlider
          sectionAriaLabel="Featured Build Work"
          sliderAriaLabel="Featured build work showcase"
          indexHeading="Selected Build Index"
          ctaPrompt="Ready to ship your next digital product or platform?"
          ctaHref="/contact?branch=build"
          ctaLabel="Start a Build Project"
          projects={BUILD_FEATURED_WORKS}
        />
      </>
    );
  }

  if (isAutomateBranch) {
    return (
      <>
        <AutomateHero />
        <AutomateContentSection />
        <AutomateChatbotSection />
        <AutomateSystemsSection />
        <BranchFeaturedWorkSlider
          sectionAriaLabel="Featured Automate Work"
          sliderAriaLabel="Featured automate work showcase"
          indexHeading="Selected Automate Index"
          ctaPrompt="Ready to deploy production AI systems across your operations?"
          ctaHref="/contact?branch=automate"
          ctaLabel="Start an AI & Automation Project"
          projects={AUTOMATE_FEATURED_WORKS}
        />
      </>
    );
  }

  return (
    <>
      <section className="mx-auto max-w-(--spacing-container) px-6 py-24 lg:px-12">
      <EditorialReveal>
        <Link
          href="/services"
          className="font-mono text-xs uppercase tracking-widest text-ink-muted hover:text-ink"
        >
          ← All Services
        </Link>
        <p className="mt-8 font-mono text-sm text-ink-muted">
          Branch ({branch.indexNumber})
        </p>
        <h1 className="mt-3 max-w-4xl text-5xl font-medium tracking-tight text-ink sm:text-7xl">
          {branch.title}
        </h1>
        <p className="mt-8 max-w-2xl text-xl leading-relaxed text-ink-secondary">
          {branch.overview}
        </p>
      </EditorialReveal>

      <div className="mt-24">
        <SectionHeader
          eyebrow="Sub-Services"
          title={`Inside ${branch.title}`}
          description="Select a track below for deliverables and engagement structure."
        />

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
          {branch.subServices.map((subService, index) => (
            <EditorialReveal key={subService.id} delaySeconds={index * 0.08}>
              <div className="flex h-full flex-col justify-between border border-border bg-canvas p-8">
                <div>
                  <span className="font-mono text-xs text-ink-muted">
                    0{index + 1}
                  </span>
                  <h2 className="mt-4 text-2xl font-medium tracking-tight text-ink">
                    {subService.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                    {subService.summary}
                  </p>
                </div>

                <div className="mt-8 border-t border-border pt-6">
                  <ul className="flex flex-wrap gap-2">
                    {subService.deliverables.map((deliverable) => (
                      <li
                        key={deliverable}
                        className="bg-surface px-3 py-1 font-mono text-xs text-ink-secondary"
                      >
                        {deliverable}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </EditorialReveal>
          ))}
        </div>
      </div>
      </section>
    </>
  );
}