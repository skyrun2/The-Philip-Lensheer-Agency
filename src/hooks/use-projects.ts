"use client";

import { useQuery } from "@tanstack/react-query";
import { getProjects, getProjectBySlug } from "@/features/work";

export function useProjects(branchFilter?: string) {
  return useQuery({
    queryKey: ["projects", branchFilter ?? "all"],
    queryFn: () => getProjects(branchFilter),
  });
}

export function useProject(slug: string) {
  return useQuery({
    queryKey: ["project", slug],
    queryFn: () => getProjectBySlug(slug),
    enabled: Boolean(slug),
  });
}