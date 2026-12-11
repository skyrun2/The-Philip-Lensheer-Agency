"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getServiceBranches,
  getServiceBranchBySlug,
} from "@/features/services";

export function useServiceBranches() {
  return useQuery({
    queryKey: ["services", "branches"],
    queryFn: getServiceBranches,
  });
}

export function useServiceBranch(branchSlug: string) {
  return useQuery({
    queryKey: ["services", "branch", branchSlug],
    queryFn: () => getServiceBranchBySlug(branchSlug),
    enabled: Boolean(branchSlug),
  });
}