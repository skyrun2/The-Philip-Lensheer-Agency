import Link from "next/link";
import { EditorialReveal } from "@/components/shared/editorial-reveal";
import { SectionHeader } from "@/components/shared/section-header";
import { Button } from "@/components/ui/button";
import { AboutHero } from "./about-hero";
import { AboutLeadership } from "./about-leadership";
import { AboutWhatWeDo } from "./about-what-we-do";

const OPERATING_PRINCIPLES = [
  {
    number: "01",
    title: "Small Senior Teams",
    description:
      "You work directly with the engineers, designers, and strategists building your product—never layers of account translation.",
  },
  {
    number: "02",
    title: "Systems Over One-Offs",
    description:
      "Whether code, brand, or AI workflows, every deliverable is structured to scale cleanly with your internal team.",
  },
  {
    number: "03",
    title: "Editorial Clarity",
    description:
      "We strip away visual and technical noise so your product and message land with unmistakable precision.",
  },
];

export function AboutOverview() {
  return (
    <>
      <AboutHero />

      <AboutWhatWeDo />

      <AboutLeadership />

      <section className="mx-auto max-w-(--spacing-container) px-6 py-24 lg:px-12">
        <div>
          <SectionHeader
            eyebrow="Principles"
            title="How We Operate"
            description="Three commitments behind every partnership."
          />

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          {OPERATING_PRINCIPLES.map((principle, index) => (
            <EditorialReveal key={principle.number} delaySeconds={index * 0.08}>
              <div className="border-t border-border-strong pt-8">
                <span className="font-mono text-xs text-ink-muted">
                  ({principle.number})
                </span>
                <h2 className="mt-4 text-2xl font-medium tracking-tight text-ink">
                  {principle.title}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                  {principle.description}
                </p>
              </div>
            </EditorialReveal>
          ))}
        </div>
      </div>

        <div className="mt-28 border-t border-border pt-16">
          <h2 className="text-3xl font-medium tracking-tight text-ink">
            Ready to build together?
          </h2>
          <div className="mt-6">
            <Link href="/contact">
              <Button variant="primary" size="lg">
                Get in Touch →
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}