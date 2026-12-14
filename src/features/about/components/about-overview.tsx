import Link from "next/link";
import { EditorialReveal } from "@/components/shared/editorial-reveal";
import { Button } from "@/components/ui/button";
import { AboutHero } from "./about-hero";
import { AboutLeadership } from "./about-leadership";
import { AboutWhatWeDo } from "./about-what-we-do";

export function AboutOverview() {
  return (
    <>
      <AboutHero />

      <AboutWhatWeDo />

      <AboutLeadership />

      <section className="mx-auto max-w-(--spacing-container) px-6 py-20 lg:px-12 lg:py-24">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <EditorialReveal direction="left" distancePx={26}>
            <h2 className="text-3xl font-medium tracking-tight text-ink sm:text-4xl">
              Want to work with us?
            </h2>
          </EditorialReveal>
          <EditorialReveal delaySeconds={0.12}>
            <Link href="/contact">
              <Button variant="primary" size="lg" className="rounded-full px-8">
                Work with us →
              </Button>
            </Link>
          </EditorialReveal>
        </div>
      </section>
    </>
  );
}