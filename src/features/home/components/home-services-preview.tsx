import Link from "next/link";
import { EditorialReveal } from "@/components/shared/editorial-reveal";
import { SectionHeader } from "@/components/shared/section-header";
import type { BentoSlot, ServiceBranch } from "@/features/services";
import { cn } from "@/utils/cn";
import { BentoSlotRenderer } from "@/components/shared/bento-slot-renderer";

interface HomeServicesPreviewProps {
  branches: ServiceBranch[];
}

function getBentoSlotGridClass(slotIndex: number, totalSlots: number): string {
  if (totalSlots === 1) {
    return "col-span-2 row-span-2 min-h-88";
  }

  if (totalSlots === 2) {
    return "col-span-1 row-span-2 min-h-88";
  }

  // Asymmetric 3-slot layout: tall primary card on left (2 rows), two stacked cards on right
  if (slotIndex === 0) {
    return "col-span-2 sm:col-span-1 sm:row-span-2 min-h-72 sm:min-h-112";
  }

  return "col-span-2 sm:col-span-1 min-h-54";
}

function getBranchActionButton(branchSlug: string): {
  label: string;
  href: string;
} {
  if (branchSlug === "build-code") {
    return {
      label: "Build Your Product With Us",
      href: "/contact?branch=build-code",
    };
  }

  if (branchSlug === "brand-social-media") {
    return {
      label: "Craft Your Brand With Us",
      href: "/contact?branch=brand-social-media",
    };
  }

  return {
    label: "Create Your AI With Us",
    href: "/contact?branch=ai",
  };
}

function BranchBentoCollage({ slots }: { slots: BentoSlot[] }) {
  if (slots.length === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      {slots.map((slot, slotIndex) => (
        <BentoSlotRenderer
          key={slot.id}
          slot={slot}
          className={cn(getBentoSlotGridClass(slotIndex, slots.length))}
        />
      ))}
    </div>
  );
}

export function HomeServicesPreview({ branches }: HomeServicesPreviewProps) {
  return (
    <section className="border-t border-border bg-surface/40 py-28">
      <div className="mx-auto max-w-(--spacing-container) px-6 lg:px-12">
        <SectionHeader
          eyebrow="Capabilities"
          title="Three Specialized Branches"
          description="Modular engagements tailored from zero-to-one launches to enterprise scale."
        />

        <div className="divide-y divide-border">
          {branches.map((branch, index) => (
            <EditorialReveal key={branch.id} delaySeconds={index * 0.08}>
              <article className="grid grid-cols-1 gap-12 py-20 lg:grid-cols-12 lg:items-center">
                {/* Left: Asymmetric 2-Column Bento Visual Collage */}
                <div className="lg:col-span-7">
                  <Link
                    href={`/services/${branch.slug}`}
                    className="group block transition-transform duration-300 hover:-translate-y-0.5"
                    aria-label={`Explore ${branch.title}`}
                  >
                    <BranchBentoCollage slots={branch.bentoSlots} />
                  </Link>
                </div>

                {/* Right: Vertically Centered Editorial Summary & Branch Link */}
                <div className="lg:col-span-5 lg:pl-12">
                  <span className="font-mono text-xs uppercase tracking-widest text-ink-muted">
                    ({branch.indexNumber})
                  </span>

                  <h3 className="mt-4 text-3xl font-medium tracking-tight text-ink sm:text-4xl">
                    {branch.title}
                  </h3>

                  <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-secondary">
                    {branch.overview}
                  </p>

                  <ul className="mt-6 flex flex-wrap gap-2">
                    {branch.subServices.map((subService) => (
                      <li key={subService.id}>
                        <Link
                          href={`/services/${branch.slug}/${subService.slug}`}
                          className="inline-block border border-border bg-canvas px-3 py-1 font-mono text-xs text-ink-secondary transition-colors hover:border-border-strong hover:text-ink"
                        >
                          {subService.title}
                        </Link>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8 flex flex-wrap items-center gap-5">
                    <Link
                      href={`/services/${branch.slug}`}
                      className="inline-flex items-center gap-2 border-b border-border-strong pb-1 text-sm font-medium text-ink transition-opacity hover:opacity-60"
                    >
                      <span>Explore {branch.title}</span>
                      <span aria-hidden="true">→</span>
                    </Link>

                    <Link
                      href={getBranchActionButton(branch.slug).href}
                      className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-medium tracking-tight text-canvas transition-opacity hover:opacity-80"
                    >
                      <span>{getBranchActionButton(branch.slug).label}</span>
                    </Link>
                  </div>
                </div>
              </article>
            </EditorialReveal>
          ))}
        </div>
      </div>
    </section>
  );
}