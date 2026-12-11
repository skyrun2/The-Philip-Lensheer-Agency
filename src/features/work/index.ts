export { ProjectList } from "./components/project-list";
export { ProjectCard } from "./components/project-card";
export { ProjectDetails } from "./components/project-details";
export {
  getProjects,
  getFeaturedProjects,
  getProjectBySlug,
} from "./services/project-service";
export type { Project, ProjectMetric } from "./types/project-types";
export { workFeatureConfig } from "./feature-config";