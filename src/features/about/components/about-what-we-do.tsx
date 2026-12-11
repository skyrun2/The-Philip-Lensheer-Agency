import Link from "next/link";
import { EditorialReveal } from "@/components/shared/editorial-reveal";

interface BranchCapabilityColumn {
  slug: string;
  title: string;
  items: { label: string; subServiceSlug: string }[];
}

const BRANCH_CAPABILITY_COLUMNS: BranchCapabilityColumn[] = [
  {
    slug: "build-code",
    title: "Build",
    items: [
      { label: "Flagship websites", subServiceSlug: "websites" },
      { label: "Zero-to-one MVPs", subServiceSlug: "mvp-builds" },
      { label: "E-commerce storefronts", subServiceSlug: "ecommerce-stores" },
      { label: "Mobile applications", subServiceSlug: "mobile-apps" },
      { label: "Performance & SEO", subServiceSlug: "performance-seo" },
    ],
  },
  {
    slug: "brand-social-media",
    title: "Brand",
    items: [
      { label: "Notable figure identity", subServiceSlug: "notable-figure-identity" },
      { label: "Brand identity systems", subServiceSlug: "brand-identity" },
      { label: "Social media direction", subServiceSlug: "social-media-management" },
      { label: "Positioning & narrative", subServiceSlug: "brand-identity" },
    ],
  },
  {
    slug: "ai",
    title: "Automate",
    items: [
      { label: "Domain-grounded chatbots", subServiceSlug: "ai-chatbots" },
      { label: "AI systems in sites", subServiceSlug: "ai-systems-in-sites" },
      { label: "AI-generated content", subServiceSlug: "ai-generated-content" },
      { label: "Agentic workflows", subServiceSlug: "ai-systems-in-sites" },
    ],
  },
];

export function AboutWhatWeDo() {
  return (
    <section
      aria-labelledby="about-what-we-do-heading"
      className="border-b border-border bg-canvas py-24 lg:py-32"
    >
      <div className="mx-auto max-w-(--spacing-container) px-6 lg:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Eyebrow Column */}
          <div className="lg:col-span-3">
            <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
              What We Do
            </p>
          </div>

          {/* Right Editorial Statement + 3 Branch Columns (Build, Brand, Automate) */}
          <div className="lg:col-span-9">
            <EditorialReveal>
              <h2
                id="about-what-we-do-heading"
                className="max-w-4xl text-3xl font-medium leading-[1.15] tracking-tight text-ink sm:text-5xl lg:text-[3.25rem]"
              >
                <span>Build, brand and automate</span>{" "}
                <span className="text-ink-muted">
                  developed together, with the same thinking running through
                  everything people see, use, and scale.
                </span>
              </h2>
            </EditorialReveal>

            <div className="mt-16 grid grid-cols-1 gap-12 sm:grid-cols-3 sm:gap-8 lg:mt-20">
              {BRANCH_CAPABILITY_COLUMNS.map((column, colIndex) => (
                <EditorialReveal key={column.slug} delaySeconds={colIndex * 0.08}>
                  <div>
                    <Link
                      href={`/services/${column.slug}`}
                      className="inline-flex items-center gap-1.5 text-base font-medium tracking-tight text-ink transition-opacity hover:opacity-65"
                    >
                      <span>{column.title}</span>
                    </Link>

                    <ul className="mt-6 space-y-3.5">
                      {column.items.map((item) => (
                        <li key={item.label}>
                          <Link
                            href={`/services/${column.slug}/${item.subServiceSlug}`}
                            className="text-lg font-normal leading-snug text-ink-muted transition-colors hover:text-ink sm:text-xl"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </EditorialReveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}