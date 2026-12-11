import Link from "next/link";
import { EditorialReveal } from "@/components/shared/editorial-reveal";
import { HorizontalCarousel } from "@/components/shared/horizontal-carousel";
import { SectionHeader } from "@/components/shared/section-header";
import type { Project } from "@/features/work";
import { cn } from "@/utils/cn";

interface HomeFeaturedWorkProps {
  projects: Project[];
}

const PORTRAIT_MEDIA_BY_SLUG: Record<
  string,
  { imageUrl: string; monogram: string; isDarkSurface?: boolean }
> = {
  "kestrel-commerce-engine": {
    imageUrl:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=900&q=80",
    monogram: "K",
    isDarkSurface: false,
  },
  "monolith-editorial-rebrand": {
    imageUrl:
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80",
    monogram: "M",
    isDarkSurface: true,
  },
  "veridian-agentic-ops": {
    imageUrl:
      "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=900&q=80",
    monogram: "V",
    isDarkSurface: true,
  },
};

function getProjectCardVisual(project: Project, index: number) {
  const mapped = PORTRAIT_MEDIA_BY_SLUG[project.slug];
  if (mapped) {
    return mapped;
  }

  const label = project.clientName || project.title || "P";

  return {
    imageUrl:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80",
    monogram: label.charAt(0).toUpperCase(),
    isDarkSurface: index % 2 === 1,
  };
}

export function HomeFeaturedWork({ projects }: HomeFeaturedWorkProps) {
  return (
    <section className="py-28">
      <div className="mx-auto max-w-(--spacing-container) px-6 lg:px-12">
        <HorizontalCarousel
          ariaLabel="Slide recent engagements"
          headerLeft={
            <SectionHeader
              eyebrow="Selected Work"
              title="Recent Engagements"
            />
          }
          headerRight={
            <Link
              href="/our-work"
              className="font-mono text-xs uppercase tracking-widest text-ink underline-offset-4 hover:underline"
            >
              View All Work →
            </Link>
          }
        >
          {projects.map((project, index) => {
            const visual = getProjectCardVisual(project, index);

            return (
              <EditorialReveal
                key={project.id}
                delaySeconds={index * 0.06}
                className="h-full"
              >
                <article className="group flex h-full flex-col">
                  <Link
                    href={`/our-work/${project.slug}`}
                    className={cn(
                      "relative block aspect-3/4 w-full overflow-hidden rounded-lg border border-border",
                      visual.isDarkSurface ? "bg-ink" : "bg-surface-elevated",
                    )}
                  >
                    <img
                      src={visual.imageUrl}
                      alt={`${project.clientName} — ${project.title}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />

                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <span
                        className={cn(
                          "select-none text-5xl font-semibold tracking-tighter sm:text-6xl",
                          visual.isDarkSurface
                            ? "text-canvas drop-shadow-sm"
                            : "text-ink",
                        )}
                      >
                        {visual.monogram}
                      </span>
                    </div>

                    <div className="absolute top-3.5 right-3.5 rounded bg-canvas/90 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-ink">
                      {project.year}
                    </div>
                  </Link>

                  <p className="mt-4 text-base leading-relaxed text-ink-secondary">
                    <strong className="font-medium text-ink">
                      {project.clientName}.
                    </strong>{" "}
                    {project.summary}
                  </p>

                  <div className="mt-5 pt-1">
                    <Link
                      href={`/our-work/${project.slug}`}
                      className="inline-block border-b border-transparent pb-0.5 text-sm font-medium text-ink transition-colors hover:border-border-strong"
                    >
                      View {project.clientName}
                    </Link>
                  </div>
                </article>
              </EditorialReveal>
            );
          })}
        </HorizontalCarousel>
      </div>
    </section>
  );
}