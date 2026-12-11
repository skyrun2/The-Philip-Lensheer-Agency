import Link from "next/link";
import type { Project } from "../types/project-types";

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Link
      href={`/our-work/${project.slug}`}
      className="group block border-b border-border px-4 py-12 transition-colors hover:bg-surface/60"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-baseline">
        <div className="lg:col-span-3">
          <span className="font-mono text-xs uppercase tracking-widest text-ink-muted">
            {project.clientName} · {project.year}
          </span>
        </div>

        <div className="lg:col-span-6">
          <h2 className="text-2xl font-medium tracking-tight text-ink transition-transform duration-300 group-hover:translate-x-1 sm:text-3xl">
            {project.title}
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary">
            {project.summary}
          </p>
        </div>

        <div className="flex items-center justify-between lg:col-span-3 lg:justify-end lg:gap-6">
          <span className="border border-border px-3 py-1 font-mono text-xs text-ink-secondary">
            {project.branchLabel}
          </span>
          <span className="font-mono text-sm text-ink">→</span>
        </div>
      </div>
    </Link>
  );
}