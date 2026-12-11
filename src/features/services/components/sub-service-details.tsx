import Link from "next/link";
import { EditorialReveal } from "@/components/shared/editorial-reveal";
import { Button } from "@/components/ui/button";
import type { ServiceBranch, SubService } from "../types/service-types";

interface SubServiceDetailsProps {
  branch: ServiceBranch;
  subService: SubService;
}

export function SubServiceDetails({
  branch,
  subService,
}: SubServiceDetailsProps) {
  return (
    <section className="mx-auto max-w-(--spacing-container) px-6 py-24 lg:px-12">
      <EditorialReveal>
        <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-ink-muted">
          <Link href="/services" className="hover:text-ink">
            Services
          </Link>
          <span>/</span>
          <Link href={`/services/${branch.slug}`} className="hover:text-ink">
            {branch.title}
          </Link>
        </div>

        <h1 className="mt-8 max-w-4xl text-4xl font-medium tracking-tight text-ink sm:text-6xl">
          {subService.title}
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-secondary">
          {subService.summary}
        </p>
      </EditorialReveal>

      <div className="mt-20 grid grid-cols-1 gap-16 border-t border-border pt-16 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="font-mono text-xs uppercase tracking-widest text-ink-muted">
            Key Deliverables
          </h2>
          <ul className="mt-6 divide-y divide-border border-y border-border">
            {subService.deliverables.map((deliverable) => (
              <li
                key={deliverable}
                className="py-3.5 text-sm font-medium text-ink"
              >
                {deliverable}
              </li>
            ))}
          </ul>

          <div className="mt-10">
            <Link href="/contact">
              <Button variant="primary" size="md">
                Start a Conversation
              </Button>
            </Link>
          </div>
        </div>

        <div className="space-y-12 lg:col-span-8">
          {subService.bodySections.map((section) => (
            <div key={section.heading} className="border-b border-border pb-10">
              <h3 className="text-2xl font-medium tracking-tight text-ink">
                {section.heading}
              </h3>
              <p className="mt-4 text-base leading-relaxed text-ink-secondary">
                {section.content}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}