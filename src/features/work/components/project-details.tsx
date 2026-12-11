import Link from "next/link";
import { EditorialReveal } from "@/components/shared/editorial-reveal";
import { Button } from "@/components/ui/button";
import type { Project } from "../types/project-types";

interface ProjectDetailsProps {
  project: Project;
}

export function ProjectDetails({ project }: ProjectDetailsProps) {
  return (
    <article className="mx-auto max-w-(--spacing-container) px-6 py-24 lg:px-12">
      <EditorialReveal>
        <Link
          href="/our-work"
          className="font-mono text-xs uppercase tracking-widest text-ink-muted hover:text-ink"
        >
          ← Back to Our Work
        </Link>

        <div className="mt-8 flex flex-wrap items-center gap-4 font-mono text-xs uppercase tracking-widest text-ink-muted">
          <span>{project.clientName}</span>
          <span>·</span>
          <span>{project.branchLabel}</span>
          <span>·</span>
          <span>{project.year}</span>
        </div>

        <h1 className="mt-4 max-w-4xl text-4xl font-medium tracking-tight text-ink sm:text-6xl">
          {project.title}
        </h1>
        <p className="mt-6 max-w-2xl text-xl leading-relaxed text-ink-secondary">
          {project.summary}
        </p>
      </EditorialReveal>

      <div className="mt-16 grid grid-cols-1 gap-6 border-y border-border py-12 sm:grid-cols-2 lg:grid-cols-4">
        {project.metrics.map((metric) => (
          <div key={metric.label} className="border-l border-border pl-6">
            <p className="text-4xl font-medium tracking-tight text-ink">
              {metric.value}
            </p>
            <p className="mt-2 font-mono text-xs uppercase tracking-widest text-ink-muted">
              {metric.label}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-20 grid grid-cols-1 gap-16 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 className="font-mono text-xs uppercase tracking-widest text-ink-muted">
            The Challenge
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-ink">
            {project.challenge}
          </p>
        </div>

        <div className="lg:col-span-6">
          <h2 className="font-mono text-xs uppercase tracking-widest text-ink-muted">
            The Outcome
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-ink">
            {project.outcome}
          </p>
        </div>
      </div>

      <div className="mt-24 border-t border-border pt-12">
        <Link href="/contact">
          <Button variant="outline" size="lg">
            Discuss a Similar Project →
          </Button>
        </Link>
      </div>
    </article>
  );
}