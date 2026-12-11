import type { Metadata } from "next";
import { getProjects, ProjectList } from "@/features/work";

export const metadata: Metadata = {
  title: "Our Work",
  description: "Selected client projects across Build, Brand, and AI.",
};

export default async function OurWorkPage() {
  const projects = await getProjects();
  return <ProjectList projects={projects} />;
}