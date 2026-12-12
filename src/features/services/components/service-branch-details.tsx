import Link from "next/link";
import { EditorialReveal } from "@/components/shared/editorial-reveal";
import { SectionHeader } from "@/components/shared/section-header";
import { BrandHero } from "./brand-hero";
import { BrandCreationSection } from "./brand-creation-section";
import { BrandPitchSection } from "./brand-pitch-section";
import { SocialMediaSection } from "./social-media-section";
import { BrandFeaturedWork } from "./brand-featured-work";
import type { ServiceBranch } from "../types/service-types";

interface ServiceBranchDetailsProps {
  branch: ServiceBranch;
}

export function ServiceBranchDetails({ branch }: ServiceBranchDetailsProps) {
  const isBrandBranch = branch.slug === "brand";

  if (isBrandBranch) {
    return (
      <>
        <BrandHero />
        <BrandCreationSection />
        <BrandPitchSection />
        <SocialMediaSection />
        <BrandFeaturedWork />
      </>
    );
  }

  return (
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
              <Link
                href={`/services/${branch.slug}/${subService.slug}`}
                className="group flex h-full flex-col justify-between border border-border bg-canvas p-8 transition-colors hover:border-border-strong hover:bg-surface"
              >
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
                        className="bg-surface px-3 py-1 font-mono text-xs text-ink-secondary group-hover:bg-canvas"
                      >
                        {deliverable}
                      </li>
                    ))}
                  </ul>
                </div>
              </Link>
            </EditorialReveal>
          ))}
        </div>
      </div>
    </section>
  );
}