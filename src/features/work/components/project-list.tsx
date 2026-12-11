import { EditorialReveal } from "@/components/shared/editorial-reveal";
import { SectionHeader } from "@/components/shared/section-header";
import type { Project } from "../types/project-types";
import { ProjectCard } from "./project-card";

interface ProjectListProps {
  projects: Project[];
}

export function ProjectList({ projects }: ProjectListProps) {
  return (
    <section className="mx-auto max-w-(--spacing-container) px-6 py-24 lg:px-12">
      <EditorialReveal>
        <h1 className="max-w-4xl text-5xl font-medium tracking-tight text-ink sm:text-7xl">
          Selected Work
        </h1>
        <p className="mt-8 max-w-2xl text-lg leading-relaxed text-ink-secondary">
          A curated index of systems, brand architectures, and intelligent
          products shipped with our partners.
        </p>
      </EditorialReveal>

      <div className="mt-24">
        <SectionHeader
          eyebrow="Archive"
          title="Case Studies"
          description="Filterable and managed through the agency CMS."
        />

        <div>
          {projects.map((project, index) => (
            <EditorialReveal key={project.id} delaySeconds={index * 0.06}>
              <ProjectCard project={project} />
            </EditorialReveal>
          ))}
        </div>
      </div>
    </section>
  );
}