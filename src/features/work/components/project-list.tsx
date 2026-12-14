"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { EditorialReveal } from "@/components/shared/editorial-reveal";
import type { WorkSubServiceFilter } from "@/constants/work-constants";
import type { Project } from "../types/project-types";
import { ProjectCard } from "./project-card";
import { WorkSearchFilter } from "./work-search-filter";

interface ProjectListProps {
  projects: Project[];
}

export function ProjectList({ projects }: ProjectListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubService, setSelectedSubService] =
    useState<WorkSubServiceFilter>("All");

  const filteredProjects = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return projects.filter((project) => {
      const matchesSubService =
        selectedSubService === "All" ||
        project.subServices.some(
          (service) =>
            service.toLowerCase() === selectedSubService.toLowerCase(),
        );

      if (!matchesSubService) return false;
      if (!normalizedQuery) return true;

      return (
        project.title.toLowerCase().includes(normalizedQuery) ||
        project.clientName.toLowerCase().includes(normalizedQuery) ||
        project.summary.toLowerCase().includes(normalizedQuery) ||
        project.branchLabel.toLowerCase().includes(normalizedQuery) ||
        project.subServices.some((service) =>
          service.toLowerCase().includes(normalizedQuery),
        )
      );
    });
  }, [projects, searchQuery, selectedSubService]);

  return (
    <section className="mx-auto max-w-(--spacing-container) px-6 py-24 lg:px-12">
      {/* Header & Interactive "I want to see..." Sub-Service Search Bar */}
      <div className="flex flex-col justify-between gap-10 border-b border-border pb-14 lg:flex-row lg:items-end">
        <EditorialReveal>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-ink-muted">
            Selected Work · TPLA Archive
          </p>
          <h1 className="mt-4 max-w-3xl text-5xl font-medium tracking-tight text-ink sm:text-7xl">
            Work
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-secondary">
            A curated index of flagship websites, brand identities, mobile
            products, and applied AI systems shipped with our partners.
          </p>
        </EditorialReveal>

        <div className="flex flex-col items-start gap-3 lg:items-end">
          <WorkSearchFilter
            searchQuery={searchQuery}
            selectedSubService={selectedSubService}
            onSearchQueryChange={setSearchQuery}
            onSelectSubService={setSelectedSubService}
          />
          <p className="font-mono text-xs tracking-wider text-ink-muted">
            Showing {filteredProjects.length} of {projects.length} Case Studies
            {selectedSubService !== "All" ? ` · ${selectedSubService}` : ""}
          </p>
        </div>
      </div>

      {/* Staggered 2-Column Editorial Case Study Grid */}
      {filteredProjects.length > 0 ? (
        <div className="mt-16 grid grid-cols-1 gap-x-10 gap-y-16 md:grid-cols-2 lg:mt-20 lg:gap-x-14 lg:gap-y-20">
          {filteredProjects.map((project, index) => (
            <EditorialReveal key={project.id} delaySeconds={(index % 2) * 0.08}>
              <ProjectCard
                project={project}
                isStaggeredRight={index % 2 === 1}
              />
            </EditorialReveal>
          ))}
        </div>
      ) : (
        <div className="mt-16 rounded-3xl border border-border bg-surface p-12 text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
            No Matching Case Studies
          </p>
          <h2 className="mt-3 text-2xl font-medium tracking-tight text-ink">
            No projects matched your current filter.
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
            Clear your search query or choose another sub-service from the{" "}
            <span className="text-ink">“I want to see...”</span> menu.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedSubService("All");
            }}
            className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-canvas transition-opacity hover:opacity-85"
          >
            <span>Reset Filters</span>
          </button>
        </div>
      )}

      {/* Bottom Closing Callout */}
      <div className="mt-28 border-t border-border pt-14">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
              Have a project in mind?
            </p>
            <h2 className="mt-2 text-3xl font-medium tracking-tight text-ink sm:text-4xl">
              Let’s build something remarkable together.
            </h2>
          </div>

          <Link
            href="/contact"
            className="inline-flex items-center gap-2.5 self-start rounded-full bg-ink px-6 py-3.5 text-sm font-medium tracking-tight text-canvas transition-opacity hover:opacity-85 sm:self-auto"
          >
            <span>Start a Project</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}