import Link from "next/link";
import { cn } from "@/utils/cn";
import type { Project } from "../types/project-types";

interface ProjectCardProps {
  project: Project;
  isStaggeredRight?: boolean;
}

export function ProjectCard({
  project,
  isStaggeredRight = false,
}: ProjectCardProps) {
  return (
    <Link
      href={`/our-work/${project.slug}`}
      className={cn(
        "group block focus:outline-none",
        isStaggeredRight && "md:mt-24 lg:mt-32",
      )}
    >
      {/* Rounded Media Container With Top-Right Notch Cutout Tab on Hover */}
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-border bg-surface-elevated">
        <img
          src={project.imageUrl}
          alt={`${project.clientName} — ${project.title}`}
          loading="lazy"
          className="h-full w-full object-cover grayscale transition-all duration-700 ease-out group-hover:scale-[1.03] group-hover:grayscale-0"
        />

        {/* Subtle Dark Vignette on Hover for Contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-ink/0 transition-colors duration-500 group-hover:bg-ink/10"
        />

        {/* Top-Right Integrated Notch Tab With Inner Scoop Fillets & Deliverable Pills */}
        {project.subServices.length > 0 && (
          <div
            aria-label="Deliverables completed on this project"
            className="pointer-events-none absolute top-0 right-0 z-20 flex -translate-y-full items-center gap-2 rounded-bl-3xl bg-canvas pt-2.5 pr-3.5 pb-3 pl-4 opacity-0 transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
          >
            {/* Left Concave Scoop Fillet Blending Tab Into Top Edge */}
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="pointer-events-none absolute top-0 -left-6 h-6 w-6 text-canvas"
              fill="currentColor"
            >
              <path d="M24 0H0C13.2548 0 24 10.7452 24 24V0Z" />
            </svg>

            {/* Bottom-Right Concave Scoop Fillet Blending Tab Into Right Edge */}
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="pointer-events-none absolute -bottom-6 right-0 h-6 w-6 text-canvas"
              fill="currentColor"
            >
              <path d="M24 0H0C13.2548 0 24 10.7452 24 24V0Z" />
            </svg>

            {project.subServices.map((service) => (
              <span
                key={service}
                className="rounded-lg border border-border bg-surface-elevated px-3 py-1 font-sans text-xs font-medium tracking-tight text-ink"
              >
                {service}
              </span>
            ))}
          </div>
        )}

        {/* Center-Bottom Circular Monochrome Arrow Indicator */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-5 left-1/2 z-20 flex h-12 w-12 -translate-x-1/2 translate-y-3 scale-90 items-center justify-center rounded-full bg-canvas text-ink opacity-0 shadow-md transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:scale-100 group-focus-visible:opacity-100"
        >
          <span className="font-mono text-base leading-none">↗</span>
        </div>
      </div>

      {/* Editorial Metadata Below Card (Year · Client + Headline) */}
      <div className="mt-4 px-1">
        <div className="flex items-center gap-2 font-mono text-xs tracking-wide text-ink-muted">
          <span>{project.year}</span>
          <span aria-hidden="true">·</span>
          <span>{project.clientName}</span>
        </div>

        <h2 className="mt-1.5 font-sans text-xl font-medium leading-snug tracking-tight text-ink transition-transform duration-300 group-hover:translate-x-1 sm:text-2xl">
          {project.title}
        </h2>
      </div>
    </Link>
  );
}