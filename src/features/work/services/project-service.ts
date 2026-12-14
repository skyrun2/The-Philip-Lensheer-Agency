import { fetchCmsProjects, type CmsProjectPayload } from "@/features/cms";
import type { Project } from "../types/project-types";

function mapCmsProject(payload: CmsProjectPayload): Project {
  return {
    id: payload.id,
    slug: payload.slug,
    title: payload.title,
    clientName: payload.client_name,
    branchSlug: payload.branch_slug,
    branchLabel: payload.branch_label,
    subServices: payload.sub_services ?? [],
    year: payload.year,
    summary: payload.summary,
    challenge: payload.challenge,
    outcome: payload.outcome,
    imageUrl: payload.image_url,
    metrics: payload.metrics,
    isFeatured: payload.is_featured,
  };
}

export async function getProjects(branchFilter?: string): Promise<Project[]> {
  const payloads = await fetchCmsProjects();
  const projects = payloads.map(mapCmsProject);

  if (!branchFilter) {
    return projects;
  }

  return projects.filter((project) => project.branchSlug === branchFilter);
}

export async function getFeaturedProjects(): Promise<Project[]> {
  const projects = await getProjects();
  return projects.filter((project) => project.isFeatured);
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const projects = await getProjects();
  return projects.find((project) => project.slug === slug) ?? null;
}