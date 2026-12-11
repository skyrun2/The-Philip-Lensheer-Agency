import {
  HomeFeaturedWork,
  HomeFocusSection,
  HomeHero,
  HomeServicesPreview,
  HomeTestimonialsSection,
} from "@/features/home";
import { getServiceBranches } from "@/features/services";
import { getFeaturedProjects } from "@/features/work";

export default async function HomePage() {
  const [branches, featuredProjects] = await Promise.all([
    getServiceBranches(),
    getFeaturedProjects(),
  ]);

  return (
    <>
      <HomeHero />
      <HomeServicesPreview branches={branches} />
      <HomeFocusSection />
      <HomeFeaturedWork projects={featuredProjects} />
      <HomeTestimonialsSection />
    </>
  );
}