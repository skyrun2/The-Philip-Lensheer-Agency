export interface ProjectMetric {
  label: string;
  value: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  clientName: string;
  branchSlug: string;
  branchLabel: string;
  subServices: string[];
  year: string;
  summary: string;
  challenge: string;
  outcome: string;
  imageUrl: string;
  metrics: ProjectMetric[];
  isFeatured: boolean;
}